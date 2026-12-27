import React, { useRef, useState } from 'react';
import {
  SubstationDiagram,
  SubstationNode,
  SubstationConnection
} from '../../types/substation';
import { ProcessedTelemetryPoint } from '../../types/telemetry';
import { FaultClassificationResult } from '../../types/alerts';

interface SubstationCanvasProps {
  diagram: SubstationDiagram;
  currentPoint: ProcessedTelemetryPoint | null;
  activeFaults: FaultClassificationResult;
  isEditing: boolean;
  connectMode: boolean;
  connectSourceId: string | null;
  selectedNodeId: string | null;
  selectedConnectionId: string | null;
  onSelectNode: (nodeId: string | null) => void;
  onSelectConnection: (connId: string | null) => void;
  onMoveNode: (nodeId: string, x: number, y: number) => void;
  onConnectPickNode: (nodeId: string) => void;
}

export type LineSeverity = 'HEALTHY' | 'WARNING' | 'CRITICAL' | 'DEENERGIZED';

export const SubstationCanvas: React.FC<SubstationCanvasProps> = ({
  diagram,
  currentPoint,
  activeFaults,
  isEditing,
  connectMode,
  connectSourceId,
  selectedNodeId,
  selectedConnectionId,
  onSelectNode,
  onSelectConnection,
  onMoveNode,
  onConnectPickNode
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);

  // Determine overall severity of primary live telemetry stream
  const primaryFaultSeverity: LineSeverity = (() => {
    if (!currentPoint) return 'HEALTHY';
    if (activeFaults.detectedFaults.some(f => f.severity === 'CRITICAL') || currentPoint.status === 'CRITICAL') {
      return 'CRITICAL';
    }
    if (activeFaults.detectedFaults.some(f => f.severity === 'WARNING') || currentPoint.status === 'WARNING') {
      return 'WARNING';
    }
    if (currentPoint.current_A < 1.0) {
      return 'DEENERGIZED';
    }
    return 'HEALTHY';
  })();

  const liveJointIds = new Set(
    diagram.nodes
      .filter(n => n.type === 'joint' && n.telemetryBinding === 'primary_live')
      .map(n => n.id)
  );

  // Identify busbars directly connected to a faulted live joint (overload/critical path highlight)
  const affectedBusbarIds = new Set<string>();
  if (primaryFaultSeverity === 'CRITICAL' || primaryFaultSeverity === 'WARNING') {
    for (const conn of diagram.connections) {
      const touchesLive = liveJointIds.has(conn.fromId) || liveJointIds.has(conn.toId);
      if (!touchesLive) continue;
      const otherId = liveJointIds.has(conn.fromId) ? conn.toId : conn.fromId;
      const otherNode = diagram.nodes.find(n => n.id === otherId);
      if (otherNode?.type === 'busbar' && activeFaults.primaryFault?.faultCode === 'FLT_OVERLOAD') {
        affectedBusbarIds.add(otherNode.id);
      }
    }
  }

  const getNodeSeverity = (node: SubstationNode): LineSeverity => {
    if (node.type === 'joint' && node.telemetryBinding === 'primary_live') {
      return primaryFaultSeverity;
    }
    if (node.type === 'busbar' && affectedBusbarIds.has(node.id)) {
      return primaryFaultSeverity;
    }
    if (
      node.type === 'breaker' &&
      primaryFaultSeverity === 'CRITICAL' &&
      activeFaults.primaryFault?.faultCode === 'FLT_OVERLOAD'
    ) {
      return 'CRITICAL';
    }
    return currentPoint && currentPoint.current_A < 1.0 ? 'DEENERGIZED' : 'HEALTHY';
  };

  const getConnectionSeverity = (conn: SubstationConnection): LineSeverity => {
    if (liveJointIds.has(conn.fromId) || liveJointIds.has(conn.toId)) {
      return primaryFaultSeverity;
    }
    if (
      (affectedBusbarIds.has(conn.fromId) || affectedBusbarIds.has(conn.toId)) &&
      activeFaults.primaryFault?.faultCode === 'FLT_OVERLOAD'
    ) {
      return primaryFaultSeverity;
    }
    return currentPoint && currentPoint.current_A < 1.0 ? 'DEENERGIZED' : 'HEALTHY';
  };

  const toSvgCoords = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { x: 450, y: 240 };
    const rect = svg.getBoundingClientRect();
    const rawX = ((clientX - rect.left) / rect.width) * 900;
    const rawY = ((clientY - rect.top) / rect.height) * 480;
    // Snap to 10px grid and clamp inside safe margins
    const x = Math.max(55, Math.min(845, Math.round(rawX / 10) * 10));
    const y = Math.max(35, Math.min(445, Math.round(rawY / 10) * 10));
    return { x, y };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!isEditing || !draggingId || connectMode) return;
    const { x, y } = toSvgCoords(e.clientX, e.clientY);
    onMoveNode(draggingId, x, y);
  };

  const handlePointerUp = () => {
    if (draggingId) setDraggingId(null);
  };

  const getColorForSeverity = (sev: LineSeverity) => {
    switch (sev) {
      case 'CRITICAL':
        return { stroke: '#EF4444', glow: 'rgba(239, 68, 68, 0.35)', text: '#FCA5A5', badge: '#DC2626' };
      case 'WARNING':
        return { stroke: '#F59E0B', glow: 'rgba(245, 158, 11, 0.3)', text: '#FDE68A', badge: '#D97706' };
      case 'DEENERGIZED':
        return { stroke: '#64748B', glow: 'transparent', text: '#94A3B8', badge: '#475569' };
      case 'HEALTHY':
      default:
        return { stroke: '#10B981', glow: 'rgba(16, 185, 129, 0.25)', text: '#6EE7B7', badge: '#059669' };
    }
  };

  // Compute orthogonal SLD path between two nodes (smart vertical tap onto busbars)
  const buildConnectionPath = (from: SubstationNode, to: SubstationNode) => {
    let x1 = from.x;
    let y1 = from.y;
    let x2 = to.x;
    let y2 = to.y;

    if (from.type === 'busbar') {
      const halfW = (from.width || 420) / 2 - 20;
      x1 = Math.max(from.x - halfW, Math.min(from.x + halfW, to.x));
    }
    if (to.type === 'busbar') {
      const halfW = (to.width || 420) / 2 - 20;
      x2 = Math.max(to.x - halfW, Math.min(to.x + halfW, from.x));
    }

    const midY = Math.round((y1 + y2) / 2);
    const d =
      Math.abs(x1 - x2) < 4 || Math.abs(y1 - y2) < 4
        ? `M ${x1} ${y1} L ${x2} ${y2}`
        : `M ${x1} ${y1} L ${x1} ${midY} L ${x2} ${midY} L ${x2} ${y2}`;

    return { d, labelX: (x1 + x2) / 2, labelY: midY };
  };

  return (
    <div className="w-full bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden shadow-inner select-none relative">
      {/* Top Canvas Hint Bar */}
      <div className="px-3 py-2 bg-navy-900/90 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
        <div className="flex items-center gap-3 text-slate-300">
          <span className="font-bold text-copper-400">{diagram.code}</span>
          <span className="text-slate-400 hidden sm:inline">|</span>
          <span className="text-slate-400">{diagram.voltageLevel}</span>
        </div>

        <div className="flex items-center gap-3 text-[10px]">
          <span className="flex items-center gap-1 text-emerald-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400" /> Healthy Line
          </span>
          <span className="flex items-center gap-1 text-amber-400">
            <span className="w-2 h-2 rounded-full bg-amber-400" /> Warning
          </span>
          <span className="flex items-center gap-1 text-red-400">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" /> Line Fault
          </span>
        </div>
      </div>

      <div className="overflow-x-auto smooth-scroll">
        <svg
          ref={svgRef}
          viewBox="0 0 900 480"
          className={`w-full min-w-[680px] h-auto block ${
            isEditing && !connectMode ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'
          }`}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          onClick={() => {
            if (!connectMode) {
              onSelectNode(null);
              onSelectConnection(null);
            }
          }}
        >
          <defs>
            <pattern id="substationGrid" width="30" height="30" patternUnits="userSpaceOnUse">
              <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#1E293B" strokeWidth="0.7" />
            </pattern>
            <linearGradient id="copperBusGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#B45309" />
              <stop offset="50%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
          </defs>

          {/* Engineering Grid Background */}
          <rect x="0" y="0" width="900" height="480" fill="url(#substationGrid)" />

          {/* 1. Render Busbar & Feeder Line Connections */}
          {diagram.connections.map(conn => {
            const fromNode = diagram.nodes.find(n => n.id === conn.fromId);
            const toNode = diagram.nodes.find(n => n.id === conn.toId);
            if (!fromNode || !toNode) return null;

            const sev = getConnectionSeverity(conn);
            const colors = getColorForSeverity(sev);
            const isSelected = selectedConnectionId === conn.id;
            const { d, labelX, labelY } = buildConnectionPath(fromNode, toNode);
            const isFaulted = sev === 'CRITICAL' || sev === 'WARNING';

            return (
              <g
                key={conn.id}
                onClick={e => {
                  e.stopPropagation();
                  if (!connectMode) {
                    onSelectNode(null);
                    onSelectConnection(conn.id);
                  }
                }}
              >
                {/* Wide invisible hit target for easy touch selection */}
                <path d={d} fill="none" stroke="transparent" strokeWidth="18" />

                {/* Fault halo */}
                {(isFaulted || isSelected) && (
                  <path
                    d={d}
                    fill="none"
                    stroke={isSelected ? '#38BDF8' : colors.stroke}
                    strokeWidth={isSelected ? 10 : 9}
                    opacity={sev === 'CRITICAL' ? 0.38 : 0.25}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}

                {/* Base Conductor Line */}
                <path
                  d={d}
                  fill="none"
                  stroke={colors.stroke}
                  strokeWidth={isFaulted ? 4 : 3}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray={sev === 'DEENERGIZED' ? '6 6' : undefined}
                />

                {/* Animated Power Flow / Fault Surge overlay */}
                {sev !== 'DEENERGIZED' && (
                  <path
                    d={d}
                    fill="none"
                    stroke={sev === 'CRITICAL' ? '#FEF2F2' : '#FFFFFF'}
                    strokeOpacity={sev === 'CRITICAL' ? 0.75 : 0.35}
                    strokeWidth="2"
                    strokeDasharray="6 10"
                    strokeLinecap="round"
                  >
                    <animate
                      attributeName="stroke-dashoffset"
                      from="32"
                      to="0"
                      dur={sev === 'CRITICAL' ? '0.45s' : '1.4s'}
                      repeatCount="indefinite"
                    />
                  </path>
                )}

                {/* Line label or Fault Indicator pill */}
                {(conn.label || isFaulted) && (
                  <g transform={`translate(${labelX}, ${labelY})`}>
                    <rect
                      x={isFaulted ? -38 : -24}
                      y="-10"
                      width={isFaulted ? 76 : 48}
                      height="18"
                      rx="9"
                      fill={isFaulted ? colors.badge : '#0F172A'}
                      stroke={isSelected ? '#38BDF8' : colors.stroke}
                      strokeWidth="1.2"
                    />
                    <text
                      x="0"
                      y="2.5"
                      textAnchor="middle"
                      fontSize="9"
                      fontWeight="bold"
                      fontFamily="monospace"
                      fill="#FFFFFF"
                    >
                      {sev === 'CRITICAL'
                        ? '⚡ LINE FAULT'
                        : sev === 'WARNING'
                        ? '⚠ LINE WARN'
                        : conn.label}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* 2. Render Substation Nodes */}
          {diagram.nodes.map(node => {
            const sev = getNodeSeverity(node);
            const colors = getColorForSeverity(sev);
            const isSelected = selectedNodeId === node.id;
            const isConnectSource = connectSourceId === node.id;
            const isLiveJoint = node.type === 'joint' && node.telemetryBinding === 'primary_live';

            const handleNodeClick = (e: React.MouseEvent) => {
              e.stopPropagation();
              if (isEditing && connectMode) {
                onConnectPickNode(node.id);
                return;
              }
              onSelectConnection(null);
              onSelectNode(node.id);
            };

            const handleNodePointerDown = (e: React.PointerEvent) => {
              if (!isEditing || connectMode) return;
              e.stopPropagation();
              setDraggingId(node.id);
              onSelectConnection(null);
              onSelectNode(node.id);
            };

            // BUSBAR NODE
            if (node.type === 'busbar') {
              const busW = node.width || 480;
              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x}, ${node.y})`}
                  onClick={handleNodeClick}
                  onPointerDown={handleNodePointerDown}
                >
                  {(isSelected || isConnectSource || sev === 'CRITICAL') && (
                    <rect
                      x={-busW / 2 - 6}
                      y="-18"
                      width={busW + 12}
                      height="36"
                      rx="8"
                      fill="none"
                      stroke={isConnectSource ? '#38BDF8' : isSelected ? '#38BDF8' : '#EF4444'}
                      strokeWidth="2"
                      strokeDasharray={isConnectSource ? '5 3' : undefined}
                    />
                  )}
                  <rect
                    x={-busW / 2}
                    y="-12"
                    width={busW}
                    height="24"
                    rx="5"
                    fill={sev === 'CRITICAL' ? '#991B1B' : 'url(#copperBusGrad)'}
                    stroke={sev === 'CRITICAL' ? '#EF4444' : '#FBBF24'}
                    strokeWidth="2"
                  />
                  <text
                    x="0"
                    y="4"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="11"
                    fontWeight="bold"
                    fontFamily="monospace"
                  >
                    {node.label} {node.ratedAmps ? `(${node.ratedAmps}A)` : ''}
                  </text>
                </g>
              );
            }

            // SMART JOINT SENSOR NODE (Main Project Monitoring Point)
            if (node.type === 'joint') {
              const showLive = isLiveJoint && currentPoint;
              const faultCode = isLiveJoint ? activeFaults.primaryFault?.faultCode : null;

              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x}, ${node.y})`}
                  onClick={handleNodeClick}
                  onPointerDown={handleNodePointerDown}
                >
                  {/* Pulsing ring when Fault occurs */}
                  {(sev === 'CRITICAL' || sev === 'WARNING') && (
                    <rect
                      x="-70"
                      y="-30"
                      width="140"
                      height="60"
                      rx="12"
                      fill={colors.glow}
                      stroke={colors.stroke}
                      strokeWidth="2"
                    >
                      <animate
                        attributeName="opacity"
                        values="0.9;0.25;0.9"
                        dur={sev === 'CRITICAL' ? '0.8s' : '1.6s'}
                        repeatCount="indefinite"
                      />
                    </rect>
                  )}

                  {/* Selection highlight */}
                  {(isSelected || isConnectSource) && (
                    <rect
                      x="-69"
                      y="-29"
                      width="138"
                      height="58"
                      rx="11"
                      fill="none"
                      stroke="#38BDF8"
                      strokeWidth="2.5"
                      strokeDasharray={isConnectSource ? '5 3' : undefined}
                    />
                  )}

                  {/* Joint Card Body */}
                  <rect
                    x="-64"
                    y="-24"
                    width="128"
                    height="48"
                    rx="9"
                    fill="#0F172A"
                    stroke={colors.stroke}
                    strokeWidth="2"
                  />

                  {/* Bolted Copper Overlap Icon */}
                  <rect x="-56" y="-12" width="16" height="10" rx="2" fill="#D97706" />
                  <circle cx="-48" cy="-7" r="3" fill="#E2E8F0" />

                  <text
                    x="-34"
                    y="-6"
                    fill="#F8FAFC"
                    fontSize="10"
                    fontWeight="bold"
                    fontFamily="sans-serif"
                  >
                    {node.label.slice(0, 17)}
                  </text>

                  {showLive ? (
                    <text
                      x="0"
                      y="11"
                      textAnchor="middle"
                      fill={colors.text}
                      fontSize="9.5"
                      fontWeight="bold"
                      fontFamily="monospace"
                    >
                      {`JHI:${currentPoint.jhi}% ${currentPoint.tempJoint_C.toFixed(0)}°C ${
                        currentPoint.resistance_mOhm !== null
                          ? `${currentPoint.resistance_mOhm.toFixed(3)}mΩ`
                          : 'Low-I'
                      }`}
                    </text>
                  ) : (
                    <text
                      x="0"
                      y="11"
                      textAnchor="middle"
                      fill="#94A3B8"
                      fontSize="9"
                      fontFamily="monospace"
                    >
                      {isLiveJoint ? 'Waiting Stream...' : 'Healthy Bay (100%)'}
                    </text>
                  )}

                  {/* Active Fault Code Pill */}
                  {faultCode && (
                    <g transform="translate(0, -31)">
                      <rect
                        x="-48"
                        y="-9"
                        width="96"
                        height="16"
                        rx="8"
                        fill={colors.badge}
                      />
                      <text
                        x="0"
                        y="2"
                        textAnchor="middle"
                        fill="#FFFFFF"
                        fontSize="8.5"
                        fontWeight="bold"
                        fontFamily="monospace"
                      >
                        {faultCode}
                      </text>
                    </g>
                  )}
                </g>
              );
            }

            // STANDARD EQUIPMENT NODES (Incomer, Breaker, Feeder, Transformer)
            const shapeFill =
              node.type === 'incomer'
                ? '#0C4A6E'
                : node.type === 'breaker'
                ? sev === 'CRITICAL'
                  ? '#7F1D1D'
                  : '#1E293B'
                : node.type === 'transformer'
                ? '#312E81'
                : '#1E293B';

            const shapeStroke = isSelected || isConnectSource ? '#38BDF8' : colors.stroke;

            return (
              <g
                key={node.id}
                transform={`translate(${node.x}, ${node.y})`}
                onClick={handleNodeClick}
                onPointerDown={handleNodePointerDown}
              >
                <rect
                  x="-58"
                  y="-20"
                  width="116"
                  height="40"
                  rx="8"
                  fill={shapeFill}
                  stroke={shapeStroke}
                  strokeWidth={isSelected || isConnectSource ? 2.5 : 1.8}
                  strokeDasharray={isConnectSource ? '5 3' : undefined}
                />
                <text
                  x="0"
                  y="-2"
                  textAnchor="middle"
                  fill="#F8FAFC"
                  fontSize="10"
                  fontWeight="bold"
                >
                  {node.label.slice(0, 18)}
                </text>
                <text
                  x="0"
                  y="12"
                  textAnchor="middle"
                  fill={node.type === 'breaker' && sev === 'CRITICAL' ? '#FCA5A5' : '#94A3B8'}
                  fontSize="8.5"
                  fontFamily="monospace"
                >
                  {node.type === 'breaker'
                    ? sev === 'CRITICAL'
                      ? 'TRIP / OVERLOAD'
                      : 'CLOSED · ' + (node.specs || 'CB')
                    : node.specs || node.type.toUpperCase()}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
