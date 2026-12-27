import React, { useRef, useState } from 'react';
import {
  SubstationDiagram,
  SubstationNode,
  SubstationConnection,
  BusColorTier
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

const TIER_PALETTE: Record<BusColorTier, { line: string; bar: string; text: string }> = {
  cyan: { line: '#0284C7', bar: '#00B8FF', text: '#38BDF8' },
  magenta: { line: '#DB2777', bar: '#F43F9E', text: '#F472B6' },
  blue: { line: '#2563EB', bar: '#3B82F6', text: '#60A5FA' },
  green: { line: '#16A34A', bar: '#22C55E', text: '#4ADE80' },
  copper: { line: '#D97706', bar: '#F59E0B', text: '#FBBF24' }
};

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

  const primaryFaultSeverity: LineSeverity = (() => {
    if (!currentPoint) return 'HEALTHY';
    if (
      activeFaults.detectedFaults.some(f => f.severity === 'CRITICAL') ||
      currentPoint.status === 'CRITICAL'
    ) {
      return 'CRITICAL';
    }
    if (
      activeFaults.detectedFaults.some(f => f.severity === 'WARNING') ||
      currentPoint.status === 'WARNING'
    ) {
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

  // Propagate fault highlight to busbars connected directly to a faulted live joint
  const affectedBusbarIds = new Set<string>();
  const affectedBreakerIds = new Set<string>();
  if (primaryFaultSeverity === 'CRITICAL' || primaryFaultSeverity === 'WARNING') {
    for (const conn of diagram.connections) {
      const touchesLive = liveJointIds.has(conn.fromId) || liveJointIds.has(conn.toId);
      if (!touchesLive) continue;
      const otherId = liveJointIds.has(conn.fromId) ? conn.toId : conn.fromId;
      const otherNode = diagram.nodes.find(n => n.id === otherId);
      if (otherNode?.type === 'busbar') {
        affectedBusbarIds.add(otherNode.id);
      }
      if (otherNode?.type === 'breaker') {
        affectedBreakerIds.add(otherNode.id);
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
    if (node.type === 'breaker' && affectedBreakerIds.has(node.id)) {
      return primaryFaultSeverity;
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

  const getConnectionPalette = (conn: SubstationConnection, from: SubstationNode, to: SubstationNode) => {
    const sev = getConnectionSeverity(conn);
    if (sev === 'CRITICAL') return { stroke: '#EF4444', faulted: true, sev };
    if (sev === 'WARNING') return { stroke: '#F59E0B', faulted: true, sev };
    if (sev === 'DEENERGIZED') return { stroke: '#475569', faulted: false, sev };

    const tier: BusColorTier = to.colorTier || from.colorTier || 'cyan';
    return { stroke: TIER_PALETTE[tier].line, faulted: false, sev };
  };

  const toSvgCoords = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { x: 450, y: 240 };
    const rect = svg.getBoundingClientRect();
    const rawX = ((clientX - rect.left) / rect.width) * 900;
    const rawY = ((clientY - rect.top) / rect.height) * 480;
    const x = Math.max(40, Math.min(860, Math.round(rawX / 5) * 5));
    const y = Math.max(25, Math.min(455, Math.round(rawY / 5) * 5));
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

  // Orthogonal SCADA tap routing
  const buildConnectionPath = (from: SubstationNode, to: SubstationNode) => {
    let x1 = from.x;
    const y1 = from.y;
    let x2 = to.x;
    const y2 = to.y;

    if (from.type === 'busbar') {
      const halfW = (from.width || 420) / 2 - 14;
      x1 = Math.max(from.x - halfW, Math.min(from.x + halfW, to.x));
    }
    if (to.type === 'busbar') {
      const halfW = (to.width || 420) / 2 - 14;
      x2 = Math.max(to.x - halfW, Math.min(to.x + halfW, from.x));
    }

    const midY = Math.round((y1 + y2) / 2);
    const d =
      Math.abs(x1 - x2) < 4 || Math.abs(y1 - y2) < 4
        ? `M ${x1} ${y1} L ${x2} ${y2}`
        : `M ${x1} ${y1} L ${x1} ${midY} L ${x2} ${midY} L ${x2} ${y2}`;

    return { d, x1, y1, x2, y2, labelX: (x1 + x2) / 2, labelY: midY };
  };

  return (
    <div className="w-full bg-[#02060B] rounded-2xl border border-slate-800 overflow-hidden shadow-2xl select-none relative">
      {/* Top SCADA Telemetry Legend */}
      <div className="px-3.5 py-2 bg-[#060D17] border-b border-slate-800/90 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
        <div className="flex items-center gap-2.5 text-slate-300">
          <span className="inline-block w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
          <span className="font-bold text-cyan-300">{diagram.code}</span>
          <span className="text-slate-600">|</span>
          <span className="text-slate-400">{diagram.voltageLevel}</span>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[10px]">
          <span className="flex items-center gap-1 text-[#00B8FF]">
            <span className="w-2.5 h-1 rounded-sm bg-[#00B8FF]" /> HV Bus
          </span>
          <span className="flex items-center gap-1 text-[#F472B6]">
            <span className="w-2.5 h-1 rounded-sm bg-[#F43F9E]" /> Dist Bus
          </span>
          <span className="flex items-center gap-1 text-[#4ADE80]">
            <span className="w-2.5 h-1 rounded-sm bg-[#22C55E]" /> Tie Bus
          </span>
          <span className="flex items-center gap-1 text-red-400">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" /> Fault Alarm
          </span>
        </div>
      </div>

      <div className="overflow-x-auto smooth-scroll">
        <svg
          ref={svgRef}
          viewBox="0 0 900 480"
          className={`w-full min-w-[700px] h-auto block ${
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
            <pattern id="scadaDots" width="24" height="24" patternUnits="userSpaceOnUse">
              <circle cx="1" cy="1" r="0.7" fill="#1E293B" opacity="0.65" />
            </pattern>
          </defs>

          {/* Deep SCADA Black-Navy Canvas */}
          <rect x="0" y="0" width="900" height="480" fill="#02060B" />
          <rect x="0" y="0" width="900" height="480" fill="url(#scadaDots)" />

          {/* 1. Render Thin Crisp SCADA Conductor Lines */}
          {diagram.connections.map(conn => {
            const fromNode = diagram.nodes.find(n => n.id === conn.fromId);
            const toNode = diagram.nodes.find(n => n.id === conn.toId);
            if (!fromNode || !toNode) return null;

            const { stroke, faulted, sev } = getConnectionPalette(conn, fromNode, toNode);
            const isSelected = selectedConnectionId === conn.id;
            const { d, x1, y1, x2, y2, labelX, labelY } = buildConnectionPath(fromNode, toNode);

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
                <path d={d} fill="none" stroke="transparent" strokeWidth="16" />

                {(faulted || isSelected) && (
                  <path
                    d={d}
                    fill="none"
                    stroke={isSelected ? '#38BDF8' : stroke}
                    strokeWidth={isSelected ? 7 : 6}
                    opacity={sev === 'CRITICAL' ? 0.4 : 0.28}
                    strokeLinecap="round"
                  />
                )}

                {/* Thin Crisp SCADA Line */}
                <path
                  d={d}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={faulted ? 2.8 : 1.75}
                  strokeLinecap="square"
                  strokeLinejoin="miter"
                  strokeDasharray={sev === 'DEENERGIZED' ? '4 4' : undefined}
                />

                {/* Animated surge pulse only when faulted or selected */}
                {faulted && (
                  <path
                    d={d}
                    fill="none"
                    stroke="#FFFFFF"
                    strokeOpacity="0.8"
                    strokeWidth="1.6"
                    strokeDasharray="4 10"
                  >
                    <animate
                      attributeName="stroke-dashoffset"
                      from="28"
                      to="0"
                      dur={sev === 'CRITICAL' ? '0.4s' : '1s'}
                      repeatCount="indefinite"
                    />
                  </path>
                )}

                {/* Busbar Tap Junction Dots */}
                {fromNode.type === 'busbar' && <circle cx={x1} cy={y1} r="2.6" fill={stroke} />}
                {toNode.type === 'busbar' && <circle cx={x2} cy={y2} r="2.6" fill={stroke} />}

                {/* Compact Fault Pill on Faulted Line */}
                {faulted && (
                  <g transform={`translate(${labelX}, ${labelY})`}>
                    <rect
                      x="-32"
                      y="-8"
                      width="64"
                      height="15"
                      rx="3"
                      fill={sev === 'CRITICAL' ? '#DC2626' : '#D97706'}
                      stroke="#FFFFFF"
                      strokeWidth="0.6"
                    />
                    <text
                      x="0"
                      y="2.5"
                      textAnchor="middle"
                      fontSize="8"
                      fontWeight="bold"
                      fontFamily="monospace"
                      fill="#FFFFFF"
                    >
                      {sev === 'CRITICAL' ? '⚡ FAULT' : '⚠ WARN'}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* 2. Render SCADA Symbols & Nodes */}
          {diagram.nodes.map(node => {
            const sev = getNodeSeverity(node);
            const tier: BusColorTier = node.colorTier || 'cyan';
            const palette = TIER_PALETTE[tier];
            const isSelected = selectedNodeId === node.id;
            const isConnectSource = connectSourceId === node.id;
            const isLiveJoint = node.type === 'joint' && node.telemetryBinding === 'primary_live';
            const isFaulted = sev === 'CRITICAL' || sev === 'WARNING';
            const faultStroke = sev === 'CRITICAL' ? '#EF4444' : '#F59E0B';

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

            // 1) THICK COLOR-CODED SCADA BUSBAR
            if (node.type === 'busbar') {
              const busW = node.width || 420;
              const barColor = isFaulted ? faultStroke : palette.bar;
              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x}, ${node.y})`}
                  onClick={handleNodeClick}
                  onPointerDown={handleNodePointerDown}
                >
                  {(isSelected || isConnectSource || isFaulted) && (
                    <rect
                      x={-busW / 2 - 4}
                      y="-9"
                      width={busW + 8}
                      height="18"
                      rx="3"
                      fill="none"
                      stroke={isConnectSource || isSelected ? '#38BDF8' : faultStroke}
                      strokeWidth="1.5"
                      strokeDasharray={isConnectSource ? '4 2' : undefined}
                    />
                  )}
                  <rect
                    x={-busW / 2}
                    y="-4.5"
                    width={busW}
                    height="9"
                    rx="1.5"
                    fill={barColor}
                  />
                  {/* Bus Name (Left) & SCADA Numeric Value (Right) */}
                  <text
                    x={-busW / 2 - 8}
                    y="3"
                    textAnchor="end"
                    fill={palette.text}
                    fontSize="9.5"
                    fontWeight="bold"
                    fontFamily="monospace"
                  >
                    {node.label.slice(0, 12)}
                  </text>
                  {node.codeNum && (
                    <text
                      x={busW / 2 + 8}
                      y="3.5"
                      textAnchor="start"
                      fill={isFaulted ? '#FCA5A5' : '#4ADE80'}
                      fontSize="10.5"
                      fontWeight="bold"
                      fontFamily="monospace"
                    >
                      {node.codeNum}
                    </text>
                  )}
                </g>
              );
            }

            // 2) IEC CIRCUIT BREAKER SQUARE (Solid Red Closed / Purple Standby / Open on Trip)
            if (node.type === 'breaker') {
              const isPurpleBay = tier === 'blue';
              const boxColor =
                sev === 'CRITICAL'
                  ? '#EF4444'
                  : sev === 'DEENERGIZED'
                  ? '#E2E8F0'
                  : isPurpleBay
                  ? '#9333EA'
                  : '#DC2626';
              const lineCol = isFaulted ? faultStroke : palette.line;

              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x}, ${node.y})`}
                  onClick={handleNodeClick}
                  onPointerDown={handleNodePointerDown}
                >
                  {/* Tiny IEC Isolator disconnect ticks above and below breaker */}
                  <line x1="0" y1="-16" x2="0" y2="-8" stroke={lineCol} strokeWidth="1.5" />
                  <line x1="-5" y1="-13" x2="5" y2="-13" stroke={lineCol} strokeWidth="1.2" />
                  <line x1="0" y1="8" x2="0" y2="16" stroke={lineCol} strokeWidth="1.5" />
                  <line x1="-5" y1="13" x2="5" y2="13" stroke={lineCol} strokeWidth="1.2" />

                  {(isSelected || isConnectSource) && (
                    <rect
                      x="-12"
                      y="-12"
                      width="24"
                      height="24"
                      rx="3"
                      fill="none"
                      stroke="#38BDF8"
                      strokeWidth="1.6"
                    />
                  )}

                  <rect
                    x="-7"
                    y="-7"
                    width="14"
                    height="14"
                    fill={sev === 'CRITICAL' ? '#02060B' : boxColor}
                    stroke={sev === 'CRITICAL' ? '#EF4444' : '#F8FAFC'}
                    strokeWidth={sev === 'CRITICAL' ? 2 : 0.8}
                  />

                  {/* Breaker Tag Number (right) & SCADA Telemetry (left) */}
                  <text
                    x="12"
                    y="3.5"
                    fill="#CBD5E1"
                    fontSize="9.5"
                    fontWeight="bold"
                    fontFamily="monospace"
                  >
                    {node.codeNum || node.label}
                  </text>
                  {node.specs && !node.specs.includes('/') && (
                    <text
                      x="-13"
                      y="3"
                      textAnchor="end"
                      fill="#38BDF8"
                      fontSize="9"
                      fontFamily="monospace"
                    >
                      {node.specs}
                    </text>
                  )}
                </g>
              );
            }

            // 3) ISOLATOR / TIE SWITCH SYMBOL
            if (node.type === 'isolator') {
              const lineCol = isFaulted ? faultStroke : palette.line;
              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x}, ${node.y})`}
                  onClick={handleNodeClick}
                  onPointerDown={handleNodePointerDown}
                >
                  {(isSelected || isConnectSource) && (
                    <circle cx="0" cy="0" r="14" fill="none" stroke="#38BDF8" strokeWidth="1.5" />
                  )}
                  <line x1="-14" y1="0" x2="-4" y2="0" stroke={lineCol} strokeWidth="1.8" />
                  <line x1="4" y1="0" x2="14" y2="0" stroke={lineCol} strokeWidth="1.8" />
                  <line x1="-4" y1="-6" x2="-4" y2="6" stroke="#E2E8F0" strokeWidth="1.8" />
                  <line x1="4" y1="-6" x2="4" y2="6" stroke="#E2E8F0" strokeWidth="1.8" />
                  <text
                    x="0"
                    y="-10"
                    textAnchor="middle"
                    fill="#CBD5E1"
                    fontSize="9"
                    fontWeight="bold"
                    fontFamily="monospace"
                  >
                    {node.codeNum || node.label}
                  </text>
                </g>
              );
            }

            // 4) TRANSFORMER DOUBLE-COIL SYMBOL (TR-1, TR-2, TR-4, TR-5)
            if (node.type === 'transformer') {
              const coilCol = isFaulted ? faultStroke : palette.text;
              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x}, ${node.y})`}
                  onClick={handleNodeClick}
                  onPointerDown={handleNodePointerDown}
                >
                  {(isSelected || isConnectSource) && (
                    <rect
                      x="-18"
                      y="-20"
                      width="36"
                      height="40"
                      rx="4"
                      fill="none"
                      stroke="#38BDF8"
                      strokeWidth="1.5"
                    />
                  )}
                  <circle cx="0" cy="-6" r="9" fill="#02060B" stroke={coilCol} strokeWidth="1.7" />
                  <circle cx="0" cy="6" r="9" fill="none" stroke="#818CF8" strokeWidth="1.7" />
                  <text
                    x="14"
                    y="3"
                    fill="#E2E8F0"
                    fontSize="9.5"
                    fontWeight="bold"
                    fontFamily="monospace"
                  >
                    {node.codeNum || node.label}
                  </text>
                  {node.specs && (
                    <text
                      x="-14"
                      y="3"
                      textAnchor="end"
                      fill="#4ADE80"
                      fontSize="9"
                      fontFamily="monospace"
                    >
                      {node.specs}
                    </text>
                  )}
                </g>
              );
            }

            // 5) INCOMER GRID SOURCE
            if (node.type === 'incomer') {
              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x}, ${node.y})`}
                  onClick={handleNodeClick}
                  onPointerDown={handleNodePointerDown}
                >
                  {(isSelected || isConnectSource) && (
                    <rect x="-24" y="-18" width="48" height="36" rx="4" fill="none" stroke="#38BDF8" strokeWidth="1.5" />
                  )}
                  <polygon points="0,-12 -6,-2 6,-2" fill="#F59E0B" />
                  <line x1="0" y1="-2" x2="0" y2="12" stroke={palette.line} strokeWidth="1.8" />
                  <text
                    x="12"
                    y="-2"
                    fill="#F8FAFC"
                    fontSize="9.5"
                    fontWeight="bold"
                    fontFamily="monospace"
                  >
                    {node.label.slice(0, 14)}
                  </text>
                  <text x="-12" y="4" textAnchor="end" fill="#38BDF8" fontSize="9" fontFamily="monospace">
                    {node.specs || 'GRID'}
                  </text>
                </g>
              );
            }

            // 6) FEEDER ARROW + STACKED SCADA NUMERIC READOUT
            if (node.type === 'feeder') {
              const col = isFaulted ? faultStroke : palette.text;
              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x}, ${node.y})`}
                  onClick={handleNodeClick}
                  onPointerDown={handleNodePointerDown}
                >
                  {(isSelected || isConnectSource) && (
                    <rect x="-26" y="-14" width="52" height="44" rx="4" fill="none" stroke="#38BDF8" strokeWidth="1.5" />
                  )}
                  <line x1="0" y1="-12" x2="0" y2="2" stroke={col} strokeWidth="1.8" />
                  <polygon points="0,8 -5,-1 5,-1" fill={col} />
                  <text
                    x="0"
                    y="19"
                    textAnchor="middle"
                    fill="#E2E8F0"
                    fontSize="9"
                    fontWeight="bold"
                    fontFamily="monospace"
                  >
                    {node.label}
                  </text>
                  {node.codeNum && (
                    <text
                      x="0"
                      y="29"
                      textAnchor="middle"
                      fill="#22D3EE"
                      fontSize="9"
                      fontWeight="bold"
                      fontFamily="monospace"
                    >
                      {node.codeNum}
                    </text>
                  )}
                </g>
              );
            }

            // 7) MONITORED BOLTED JOINT NODE (Inline Copper Lap + Live SCADA Telemetry & Fault Ring)
            const faultCode = isLiveJoint ? activeFaults.primaryFault?.faultCode : null;
            const ringColor = isFaulted ? faultStroke : '#10B981';

            return (
              <g
                key={node.id}
                transform={`translate(${node.x}, ${node.y})`}
                onClick={handleNodeClick}
                onPointerDown={handleNodePointerDown}
              >
                {isFaulted && (
                  <rect
                    x="-58"
                    y="-22"
                    width="116"
                    height="44"
                    rx="7"
                    fill={sev === 'CRITICAL' ? 'rgba(239,68,68,0.28)' : 'rgba(245,158,11,0.25)'}
                    stroke={faultStroke}
                    strokeWidth="2"
                  >
                    <animate
                      attributeName="opacity"
                      values="1;0.25;1"
                      dur={sev === 'CRITICAL' ? '0.65s' : '1.4s'}
                      repeatCount="indefinite"
                    />
                  </rect>
                )}

                {(isSelected || isConnectSource) && (
                  <rect
                    x="-56"
                    y="-20"
                    width="112"
                    height="40"
                    rx="6"
                    fill="none"
                    stroke="#38BDF8"
                    strokeWidth="2"
                    strokeDasharray={isConnectSource ? '4 2' : undefined}
                  />
                )}

                <rect
                  x="-52"
                  y="-17"
                  width="104"
                  height="34"
                  rx="5"
                  fill="#07111E"
                  stroke={ringColor}
                  strokeWidth="1.8"
                />

                {/* Copper bolted joint symbol */}
                <rect x="-46" y="-8" width="14" height="8" rx="1.5" fill="#D97706" />
                <circle cx="-39" cy="-4" r="2.2" fill="#F8FAFC" />

                <text x="-27" y="-3" fill="#F8FAFC" fontSize="9" fontWeight="bold" fontFamily="monospace">
                  {node.label.slice(0, 13)}
                </text>

                {isLiveJoint && currentPoint ? (
                  <text
                    x="0"
                    y="10"
                    textAnchor="middle"
                    fill={isFaulted ? '#FCA5A5' : '#4ADE80'}
                    fontSize="8.5"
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
                  <text x="0" y="10" textAnchor="middle" fill="#64748B" fontSize="8" fontFamily="monospace">
                    {isLiveJoint ? 'STREAMING...' : 'STANDBY OK'}
                  </text>
                )}

                {faultCode && (
                  <g transform="translate(0, -25)">
                    <rect
                      x="-44"
                      y="-7"
                      width="88"
                      height="14"
                      rx="3"
                      fill={sev === 'CRITICAL' ? '#DC2626' : '#D97706'}
                    />
                    <text
                      x="0"
                      y="2.5"
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize="8"
                      fontWeight="bold"
                      fontFamily="monospace"
                    >
                      {faultCode}
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
