import React, { useState, useEffect } from 'react';
import {
  Network,
  Plus,
  Pencil,
  Save,
  Trash2,
  Link2,
  Check,
  AlertTriangle,
  ShieldAlert,
  Lock,
  Activity,
  Zap,
  Thermometer,
  Scale,
  X,
  FlaskConical
} from 'lucide-react';
import { useJointStore } from '../store/useJointStore';
import { SubstationCanvas } from '../components/substation/SubstationCanvas';
import {
  BusColorTier,
  SubstationDiagram,
  SubstationNode,
  SubstationNodeType,
  SubstationTemplateKey
} from '../types/substation';
import { createSubstationFromTemplate } from '../lib/substationPresets';
import { SafetyBanner } from '../components/layout/SafetyBanner';
import { DemoScenarioType } from '../types/config';

export const SubstationsPage: React.FC = () => {
  const {
    substations,
    activeSubstationId,
    setActiveSubstation,
    saveSubstation,
    deleteSubstation,
    currentPoint,
    activeFaults,
    config,
    activeScenario,
    setDemoScenario,
    acknowledgeAlert,
    alerts,
    currentUser,
    logoutUser
  } = useJointStore();

  const isAdmin = currentUser?.role === 'admin';
  const savedSubstation =
    substations.find(s => s.id === activeSubstationId) || substations[0];

  const [isEditing, setIsEditing] = useState(false);
  const [draftDiagram, setDraftDiagram] = useState<SubstationDiagram>(savedSubstation);
  const [connectMode, setConnectMode] = useState(false);
  const [connectSourceId, setConnectSourceId] = useState<string | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [selectedConnectionId, setSelectedConnectionId] = useState<string | null>(null);
  const [saveToast, setSaveToast] = useState<string | null>(null);

  // Add Substation Modal state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newSubForm, setNewSubForm] = useState({
    name: '',
    code: '',
    voltageLevel: '11 kV / 415 V',
    location: '',
    topology: 'single_busbar' as SubstationTemplateKey
  });

  // Sync draft when switching substations or leaving edit mode
  useEffect(() => {
    if (!isEditing && savedSubstation) {
      setDraftDiagram(savedSubstation);
      setSelectedNodeId(null);
      setSelectedConnectionId(null);
      setConnectMode(false);
      setConnectSourceId(null);
    }
  }, [savedSubstation, isEditing]);

  // Ensure non-admins cannot stay in edit mode
  useEffect(() => {
    if (!isAdmin && isEditing) {
      setIsEditing(false);
      setConnectMode(false);
      setConnectSourceId(null);
    }
  }, [isAdmin, isEditing]);

  const activeDiagram = isEditing ? draftDiagram : savedSubstation;
  const selectedNode = activeDiagram.nodes.find(n => n.id === selectedNodeId) || null;
  const selectedConnection =
    activeDiagram.connections.find(c => c.id === selectedConnectionId) || null;

  const showToast = (msg: string) => {
    setSaveToast(msg);
    setTimeout(() => setSaveToast(null), 2500);
  };

  const handleStartEdit = () => {
    if (!isAdmin) return;
    setDraftDiagram(JSON.parse(JSON.stringify(savedSubstation)));
    setIsEditing(true);
    setConnectMode(false);
    setConnectSourceId(null);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setConnectMode(false);
    setConnectSourceId(null);
    setDraftDiagram(savedSubstation);
  };

  const handleSaveDiagram = async () => {
    if (!isAdmin) return;
    await saveSubstation(draftDiagram);
    setIsEditing(false);
    setConnectMode(false);
    setConnectSourceId(null);
    showToast('Substation busbar diagram saved!');
  };

  const handleAddNode = (type: SubstationNodeType) => {
    if (!isAdmin || !isEditing) return;
    const count = draftDiagram.nodes.filter(n => n.type === type).length + 1;
    const defaultLabels: Record<SubstationNodeType, string> = {
      busbar: `Bus ${count}`,
      joint: `Joint J${count}`,
      breaker: `CB-${count}`,
      isolator: `ISO-${count}`,
      ct: `CT-${count}`,
      pt: `PT-${count}`,
      earth: `ES-${count}`,
      incomer: `Grid Feed ${count}`,
      feeder: `AL-${100 + count}`,
      transformer: `TR-${count}`
    };

    const newNode: SubstationNode = {
      id: `n-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      type,
      label: defaultLabels[type],
      codeNum:
        type === 'busbar'
          ? '11.0kV'
          : type === 'ct' || type === 'pt' || type === 'earth' || type === 'breaker' || type === 'isolator' || type === 'transformer'
          ? defaultLabels[type]
          : `${count}`,
      x: 450,
      y: type === 'busbar' ? 220 : 120 + ((count * 40) % 240),
      width: type === 'busbar' ? 420 : undefined,
      ratedAmps: type === 'pt' || type === 'earth' ? 0 : 250,
      colorTier: type === 'joint' ? 'magenta' : 'cyan',
      telemetryBinding:
        type === 'joint'
          ? draftDiagram.nodes.some(n => n.telemetryBinding === 'primary_live')
            ? 'standby_healthy'
            : 'primary_live'
          : undefined,
      specs:
        type === 'joint'
          ? 'M10 45Nm'
          : type === 'ct'
          ? '250/5A'
          : type === 'pt'
          ? '11.0kV'
          : type === 'earth'
          ? 'Earth'
          : undefined
    };

    setDraftDiagram(prev => ({
      ...prev,
      nodes: [...prev.nodes, newNode]
    }));
    setSelectedNodeId(newNode.id);
    setSelectedConnectionId(null);
  };

  const handleMoveNode = (nodeId: string, x: number, y: number) => {
    setDraftDiagram(prev => ({
      ...prev,
      nodes: prev.nodes.map(n => (n.id === nodeId ? { ...n, x, y } : n))
    }));
  };

  const handleUpdateSelectedNode = (patch: Partial<SubstationNode>) => {
    if (!selectedNodeId) return;
    setDraftDiagram(prev => ({
      ...prev,
      nodes: prev.nodes.map(n => (n.id === selectedNodeId ? { ...n, ...patch } : n))
    }));
  };

  const handleDeleteSelectedNode = () => {
    if (!selectedNodeId) return;
    setDraftDiagram(prev => ({
      ...prev,
      nodes: prev.nodes.filter(n => n.id !== selectedNodeId),
      connections: prev.connections.filter(
        c => c.fromId !== selectedNodeId && c.toId !== selectedNodeId
      )
    }));
    setSelectedNodeId(null);
  };

  const handleConnectPickNode = (nodeId: string) => {
    if (!connectSourceId) {
      setConnectSourceId(nodeId);
      return;
    }
    if (connectSourceId === nodeId) {
      setConnectSourceId(null);
      return;
    }
    const alreadyExists = draftDiagram.connections.some(
      c =>
        (c.fromId === connectSourceId && c.toId === nodeId) ||
        (c.fromId === nodeId && c.toId === connectSourceId)
    );
    if (!alreadyExists) {
      const nextNum = draftDiagram.connections.length + 1;
      setDraftDiagram(prev => ({
        ...prev,
        connections: [
          ...prev.connections,
          {
            id: `c-${Date.now()}-${nextNum}`,
            fromId: connectSourceId,
            toId: nodeId,
            label: `L-${nextNum}`,
            phase: '3PH'
          }
        ]
      }));
    }
    setConnectSourceId(null);
    setConnectMode(false);
  };

  const handleDeleteSelectedConnection = () => {
    if (!selectedConnectionId) return;
    setDraftDiagram(prev => ({
      ...prev,
      connections: prev.connections.filter(c => c.id !== selectedConnectionId)
    }));
    setSelectedConnectionId(null);
  };

  const handleCreateSubstation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    const created = createSubstationFromTemplate(newSubForm.topology, {
      name: newSubForm.name || 'Custom Substation',
      code: newSubForm.code || `SS-${substations.length + 1}`,
      voltageLevel: newSubForm.voltageLevel || '11 kV',
      location: newSubForm.location || 'Switchyard'
    });
    await saveSubstation(created);
    setIsAddModalOpen(false);
    setNewSubForm({
      name: '',
      code: '',
      voltageLevel: '11 kV / 415 V',
      location: '',
      topology: 'single_busbar'
    });
    // Automatically open edit mode so Admin can customize line connections immediately
    setDraftDiagram(created);
    setIsEditing(true);
    showToast(`Added ${created.name}`);
  };

  const handleDeleteSubstation = async () => {
    if (!isAdmin || substations.length <= 1) return;
    await deleteSubstation(savedSubstation.id);
    setIsEditing(false);
    showToast('Substation removed');
  };

  const hasLiveFault =
    activeFaults.hasActiveFaults ||
    currentPoint?.status === 'CRITICAL' ||
    currentPoint?.status === 'WARNING';

  const quickFaultButtons: { key: DemoScenarioType; label: string }[] = [
    { key: 'PRISTINE', label: 'Normal' },
    { key: 'LOOSENING', label: 'Bolt Loose' },
    { key: 'OXIDATION', label: 'Oxidation' },
    { key: 'OVERLOAD', label: 'Overload' },
    { key: 'THERMAL_RUNAWAY', label: 'Thermal Fault' },
    { key: 'SENSOR_FAULT', label: 'Sensor Drop' }
  ];

  return (
    <div className="space-y-5">
      <SafetyBanner />

      {/* Save Toast */}
      {saveToast && (
        <div className="fixed bottom-20 lg:bottom-6 right-6 z-50 bg-navy-900 border border-emerald-500/40 text-emerald-300 px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 text-xs font-mono">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>{saveToast}</span>
        </div>
      )}

      {/* Header & Substation Switcher */}
      <div className="bg-white dark:bg-navy-800 rounded-2xl border border-slate-200 dark:border-navy-700 p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Network className="w-5 h-5 text-copper-500" />
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                Substation Busbar Connection &amp; Live Fault Map
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Select any substation diagram to inspect live bolted-joint telemetry, line faults, and diagnostic findings.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isAdmin ? (
              <>
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(true)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Substation</span>
                </button>

                {!isEditing ? (
                  <button
                    type="button"
                    onClick={handleStartEdit}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-copper-500 hover:bg-copper-600 text-white text-xs font-bold shadow-sm transition-colors"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edit Busbar Diagram</span>
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={handleSaveDiagram}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Save Diagram</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleCancelEdit}
                      className="px-3 py-2 rounded-xl bg-slate-200 dark:bg-navy-700 text-slate-700 dark:text-slate-200 text-xs font-semibold"
                    >
                      Cancel
                    </button>
                  </>
                )}
              </>
            ) : (
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-navy-900 border border-slate-200 dark:border-navy-700 text-slate-500 dark:text-slate-400 text-xs font-mono">
                  <Lock className="w-3.5 h-3.5" />
                  <span>View Only (Operator)</span>
                </span>
                <button
                  type="button"
                  onClick={() => logoutUser('admin')}
                  className="px-3 py-1.5 rounded-lg bg-copper-500 hover:bg-copper-600 text-white text-xs font-bold transition-colors"
                >
                  Admin Edit
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Substation Switcher Pills */}
        <div className="flex items-center gap-2 overflow-x-auto smooth-scroll pb-1">
          {substations.map(sub => {
            const isActive = sub.id === activeDiagram.id;
            const subHasLive = sub.nodes.some(
              n => n.type === 'joint' && n.telemetryBinding === 'primary_live'
            );
            const showFaultDot = subHasLive && hasLiveFault;

            return (
              <button
                key={sub.id}
                type="button"
                disabled={isEditing}
                onClick={() => setActiveSubstation(sub.id)}
                className={`flex-shrink-0 px-3.5 py-2 rounded-xl border text-left transition-all ${
                  isActive
                    ? 'bg-copper-500/10 border-copper-500 text-copper-700 dark:text-copper-300 shadow-sm'
                    : 'bg-slate-50 dark:bg-navy-900 border-slate-200 dark:border-navy-700 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-navy-600'
                } ${isEditing && !isActive ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      showFaultDot
                        ? 'bg-red-500 animate-ping'
                        : subHasLive
                        ? 'bg-emerald-500'
                        : 'bg-slate-400'
                    }`}
                  />
                  <span className="text-xs font-bold whitespace-nowrap">{sub.name}</span>
                </div>
                <div className="text-[10px] font-mono opacity-75 mt-0.5">
                  {sub.code} · {sub.voltageLevel} · {sub.nodes.length} nodes
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Admin Diagram Builder Toolbar */}
      {isAdmin && isEditing && (
        <div className="bg-navy-900 text-white rounded-2xl border border-copper-500/40 p-4 shadow-lg space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-mono font-bold text-copper-300 flex items-center gap-2">
              <Pencil className="w-4 h-4" />
              <span>DIAGRAM BUILDER MODE — Drag nodes to move, or connect lines between components</span>
            </div>
            {substations.length > 1 && (
              <button
                type="button"
                onClick={handleDeleteSubstation}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/40 text-xs font-semibold"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Substation</span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-mono text-slate-400 mr-1">Add Component:</span>
            {(
              [
                ['busbar', '+ Busbar'],
                ['joint', '+ Smart Joint'],
                ['breaker', '+ CB'],
                ['ct', '+ CT'],
                ['pt', '+ PT'],
                ['isolator', '+ ISO'],
                ['earth', '+ ES'],
                ['incomer', '+ Incomer'],
                ['feeder', '+ Feeder'],
                ['transformer', '+ TR']
              ] as [SubstationNodeType, string][]
            ).map(([t, label]) => (
              <button
                key={t}
                type="button"
                onClick={() => handleAddNode(t)}
                className="px-2.5 py-1.5 rounded-lg bg-navy-800 hover:bg-navy-700 border border-slate-700 text-xs font-semibold text-slate-200 transition-colors"
              >
                {label}
              </button>
            ))}

            <div className="h-5 w-px bg-slate-700 mx-1 hidden sm:block" />

            <button
              type="button"
              onClick={() => {
                setConnectMode(prev => !prev);
                setConnectSourceId(null);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                connectMode
                  ? 'bg-cyan-600 border-cyan-400 text-white animate-pulse'
                  : 'bg-navy-800 hover:bg-navy-700 border-slate-700 text-cyan-300'
              }`}
            >
              <Link2 className="w-3.5 h-3.5" />
              <span>
                {connectMode
                  ? connectSourceId
                    ? 'Tap Target Node...'
                    : 'Tap Source Node...'
                  : 'Connect Line'}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Main Content Grid: Interactive Busbar Diagram + Fault & Findings Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Left: Busbar Connection Canvas */}
        <div className="xl:col-span-8 space-y-4">
          <SubstationCanvas
            diagram={activeDiagram}
            currentPoint={currentPoint}
            activeFaults={activeFaults}
            isEditing={isEditing}
            connectMode={connectMode}
            connectSourceId={connectSourceId}
            selectedNodeId={selectedNodeId}
            selectedConnectionId={selectedConnectionId}
            onSelectNode={setSelectedNodeId}
            onSelectConnection={setSelectedConnectionId}
            onMoveNode={handleMoveNode}
            onConnectPickNode={handleConnectPickNode}
          />

          {/* Quick Fault Injection Strip (Demo Mode) */}
          {config.mode === 'demo' && (
            <div className="bg-white dark:bg-navy-800 rounded-xl border border-slate-200 dark:border-navy-700 p-3.5 flex flex-wrap items-center justify-between gap-2 shadow-sm">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-200">
                <FlaskConical className="w-4 h-4 text-purple-500" />
                <span>Test Line Fault Simulation:</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {quickFaultButtons.map(btn => (
                  <button
                    key={btn.key}
                    type="button"
                    onClick={() => setDemoScenario(btn.key)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono font-semibold border transition-colors ${
                      activeScenario === btn.key
                        ? 'bg-copper-500 text-white border-copper-500'
                        : 'bg-slate-50 dark:bg-navy-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-navy-700 hover:border-copper-500/50'
                    }`}
                  >
                    {btn.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Selected Node / Line Inspector (in Edit Mode) */}
          {isAdmin && isEditing && (selectedNode || selectedConnection) && (
            <div className="bg-white dark:bg-navy-800 rounded-xl border border-cyan-500/40 p-4 shadow-sm space-y-3">
              {selectedNode && (
                <>
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-mono font-bold uppercase text-cyan-600 dark:text-cyan-400">
                      Edit Selected Component ({selectedNode.type.toUpperCase()})
                    </h3>
                    <button
                      type="button"
                      onClick={handleDeleteSelectedNode}
                      className="flex items-center gap-1 text-xs text-red-500 hover:text-red-600 font-semibold"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove Node</span>
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                    <div>
                      <label className="text-slate-400 block mb-1">Label:</label>
                      <input
                        type="text"
                        value={selectedNode.label}
                        onChange={e => handleUpdateSelectedNode({ label: e.target.value })}
                        className="w-full rounded-lg bg-slate-50 dark:bg-navy-900 border border-slate-200 dark:border-navy-700 p-2 text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="text-slate-400 block mb-1">Equipment Tag / Value:</label>
                      <input
                        type="text"
                        value={selectedNode.codeNum ?? ''}
                        onChange={e => handleUpdateSelectedNode({ codeNum: e.target.value })}
                        placeholder="e.g. 135.3 or CB-4"
                        className="w-full rounded-lg bg-slate-50 dark:bg-navy-900 border border-slate-200 dark:border-navy-700 p-2 text-slate-900 dark:text-white font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-slate-400 block mb-1">Bus / Line Color:</label>
                      <select
                        value={selectedNode.colorTier || 'cyan'}
                        onChange={e =>
                          handleUpdateSelectedNode({ colorTier: e.target.value as BusColorTier })
                        }
                        className="w-full rounded-lg bg-slate-50 dark:bg-navy-900 border border-slate-200 dark:border-navy-700 p-2 text-slate-900 dark:text-white"
                      >
                        <option value="cyan">Cyan (HV Main)</option>
                        <option value="magenta">Magenta (Dist Bus)</option>
                        <option value="blue">Blue (Sub Bus)</option>
                        <option value="green">Green (Tie Bus)</option>
                        <option value="copper">Copper Accent</option>
                      </select>
                    </div>
                    {selectedNode.type === 'joint' ? (
                      <div>
                        <label className="text-slate-400 block mb-1">Telemetry Binding:</label>
                        <select
                          value={selectedNode.telemetryBinding || 'primary_live'}
                          onChange={e =>
                            handleUpdateSelectedNode({
                              telemetryBinding: e.target.value as 'primary_live' | 'standby_healthy'
                            })
                          }
                          className="w-full rounded-lg bg-slate-50 dark:bg-navy-900 border border-slate-200 dark:border-navy-700 p-2 text-slate-900 dark:text-white"
                        >
                          <option value="primary_live">Live ESP32 / Sim Stream</option>
                          <option value="standby_healthy">Standby Healthy Bay</option>
                        </select>
                      </div>
                    ) : selectedNode.type === 'busbar' ? (
                      <div>
                        <label className="text-slate-400 block mb-1">Busbar Width (px):</label>
                        <input
                          type="number"
                          min="160"
                          max="760"
                          step="20"
                          value={selectedNode.width ?? 420}
                          onChange={e =>
                            handleUpdateSelectedNode({ width: Number(e.target.value) })
                          }
                          className="w-full rounded-lg bg-slate-50 dark:bg-navy-900 border border-slate-200 dark:border-navy-700 p-2 text-slate-900 dark:text-white"
                        />
                      </div>
                    ) : (
                      <div>
                        <label className="text-slate-400 block mb-1">Specs:</label>
                        <input
                          type="text"
                          value={selectedNode.specs ?? ''}
                          onChange={e => handleUpdateSelectedNode({ specs: e.target.value })}
                          className="w-full rounded-lg bg-slate-50 dark:bg-navy-900 border border-slate-200 dark:border-navy-700 p-2 text-slate-900 dark:text-white"
                        />
                      </div>
                    )}
                  </div>
                </>
              )}

              {selectedConnection && (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs">
                    <span className="font-mono font-bold text-cyan-600 dark:text-cyan-400 uppercase block">
                      Selected Busbar Line Connection
                    </span>
                    <span className="text-slate-500 dark:text-slate-300">
                      Label: <strong>{selectedConnection.label || 'Unnamed Line'}</strong> · Phase:{' '}
                      {selectedConnection.phase || '3PH'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleDeleteSelectedConnection}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-500 text-xs font-bold"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Disconnect Line</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Live Line Fault & Project Findings Panel */}
        <div className="xl:col-span-4 space-y-4">
          {/* Live Telemetry Summary Card */}
          <div
            className={`rounded-2xl border p-4 shadow-sm ${
              hasLiveFault
                ? activeFaults.primaryFault?.severity === 'CRITICAL' ||
                  currentPoint?.status === 'CRITICAL'
                  ? 'bg-red-500/10 border-red-500/40'
                  : 'bg-amber-500/10 border-amber-500/40'
                : 'bg-white dark:bg-navy-800 border-slate-200 dark:border-navy-700'
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                {hasLiveFault ? (
                  <ShieldAlert className="w-5 h-5 text-red-500 animate-pulse" />
                ) : (
                  <Activity className="w-5 h-5 text-emerald-500" />
                )}
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Live Busbar Telemetry
                </h3>
              </div>
              <span
                className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded-full ${
                  currentPoint?.status === 'CRITICAL'
                    ? 'bg-red-500 text-white'
                    : currentPoint?.status === 'WARNING'
                    ? 'bg-amber-500 text-white'
                    : 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                }`}
              >
                {currentPoint ? `JHI ${currentPoint.jhi}% · ${currentPoint.status}` : 'CONNECTING'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs font-mono">
              <div className="p-2.5 rounded-xl bg-white/80 dark:bg-navy-900/80 border border-slate-200/70 dark:border-navy-700">
                <span className="text-[10px] text-slate-400 flex items-center gap-1">
                  <Zap className="w-3 h-3 text-copper-500" /> Resistance (R)
                </span>
                <span className="font-bold text-slate-900 dark:text-white text-sm">
                  {currentPoint?.resistanceStatusText ?? '--'}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-white/80 dark:bg-navy-900/80 border border-slate-200/70 dark:border-navy-700">
                <span className="text-[10px] text-slate-400 flex items-center gap-1">
                  <Activity className="w-3 h-3 text-cyan-500" /> Load / Vdrop
                </span>
                <span className="font-bold text-slate-900 dark:text-white text-sm">
                  {currentPoint
                    ? `${currentPoint.current_A.toFixed(0)}A · ${currentPoint.vDrop_mV.toFixed(1)}mV`
                    : '--'}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-white/80 dark:bg-navy-900/80 border border-slate-200/70 dark:border-navy-700">
                <span className="text-[10px] text-slate-400 flex items-center gap-1">
                  <Thermometer className="w-3 h-3 text-red-500" /> Joint Temp (ΔT)
                </span>
                <span className="font-bold text-slate-900 dark:text-white text-sm">
                  {currentPoint
                    ? `${currentPoint.tempJoint_C.toFixed(1)}°C (+${currentPoint.tempRise_C.toFixed(1)})`
                    : '--'}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-white/80 dark:bg-navy-900/80 border border-slate-200/70 dark:border-navy-700">
                <span className="text-[10px] text-slate-400 flex items-center gap-1">
                  <Scale className="w-3 h-3 text-emerald-500" /> Bolt Force (F)
                </span>
                <span className="font-bold text-slate-900 dark:text-white text-sm">
                  {currentPoint ? `${Math.round(currentPoint.force_N).toLocaleString()} N` : '--'}
                </span>
              </div>
            </div>
          </div>

          {/* Active Line Faults & Project Findings */}
          <div className="bg-white dark:bg-navy-800 rounded-2xl border border-slate-200 dark:border-navy-700 p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-copper-500" />
                <span>Line Fault &amp; Project Findings</span>
              </h3>
              <span className="text-[10px] font-mono text-slate-400">
                {activeFaults.detectedFaults.length} Active
              </span>
            </div>

            {activeFaults.detectedFaults.length === 0 ? (
              <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-700 dark:text-emerald-300">
                All busbar lines and monitored bolted joints are operating within nominal Holm contact limits.
              </div>
            ) : (
              <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                {activeFaults.detectedFaults.map(fault => (
                  <div
                    key={fault.id}
                    className={`p-3 rounded-xl border text-xs space-y-1.5 ${
                      fault.severity === 'CRITICAL'
                        ? 'bg-red-500/10 border-red-500/30'
                        : 'bg-amber-500/10 border-amber-500/30'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-bold text-[11px] text-slate-900 dark:text-white">
                        {fault.faultCode} · {fault.severity}
                      </span>
                      <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-navy-900/80 text-white">
                        {fault.triggerValue}
                      </span>
                    </div>
                    <div className="font-bold text-slate-800 dark:text-slate-100">{fault.title}</div>
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                      {fault.description}
                    </p>
                    <div className="text-[11px] text-copper-700 dark:text-copper-300 bg-white/60 dark:bg-navy-900/60 p-2 rounded-lg">
                      <strong>Finding / Action:</strong> {fault.recommendedAction}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Quick Acknowledge latest unacknowledged alert */}
            {alerts.some(a => !a.acknowledged) && (
              <button
                type="button"
                onClick={() => {
                  const first = alerts.find(a => !a.acknowledged);
                  if (first) acknowledgeAlert(first.id);
                }}
                className="w-full py-2 px-3 rounded-xl bg-navy-900 hover:bg-navy-800 dark:bg-navy-700 dark:hover:bg-navy-600 text-white text-xs font-bold transition-colors"
              >
                Acknowledge Active Line Alarm
              </button>
            )}
          </div>

          {/* Project Risk Indicators */}
          <div className="bg-white dark:bg-navy-800 rounded-2xl border border-slate-200 dark:border-navy-700 p-4 shadow-sm space-y-3">
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Diagnostic Risk Vectors
            </h3>
            {[
              { label: 'Bolt Loosening Risk', val: activeFaults.indicators.looseningRisk, color: 'bg-amber-500' },
              { label: 'Interfacial Oxidation Risk', val: activeFaults.indicators.oxidationRisk, color: 'bg-copper-500' },
              { label: 'Thermal Runaway Risk', val: activeFaults.indicators.thermalRunawayRisk, color: 'bg-red-500' }
            ].map(item => (
              <div key={item.label} className="space-y-1">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-600 dark:text-slate-300">{item.label}</span>
                  <span className="font-bold text-slate-900 dark:text-white">{item.val}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-navy-900 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${item.color}`}
                    style={{ width: `${Math.min(100, Math.max(0, item.val))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Add Substation Modal (Admin Only) */}
      {isAddModalOpen && isAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white dark:bg-navy-900 rounded-2xl border border-slate-200 dark:border-navy-700 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 bg-navy-950 text-white flex items-center justify-between border-b border-navy-800">
              <div className="flex items-center gap-2">
                <Network className="w-5 h-5 text-copper-400" />
                <h3 className="text-base font-bold">Add New Substation Diagram</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                aria-label="Close modal"
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubstation} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Substation Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Substation Delta — Feeder 04"
                  value={newSubForm.name}
                  onChange={e => setNewSubForm(f => ({ ...f, name: e.target.value }))}
                  className="w-full rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 p-2.5 text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Station Code
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. SS-11KV-04"
                    value={newSubForm.code}
                    onChange={e => setNewSubForm(f => ({ ...f, code: e.target.value }))}
                    className="w-full rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 p-2.5 text-slate-900 dark:text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Voltage Level
                  </label>
                  <input
                    type="text"
                    required
                    value={newSubForm.voltageLevel}
                    onChange={e => setNewSubForm(f => ({ ...f, voltageLevel: e.target.value }))}
                    className="w-full rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 p-2.5 text-slate-900 dark:text-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Location / Bay
                </label>
                <input
                  type="text"
                  placeholder="e.g. West Switchyard Bay 2"
                  value={newSubForm.location}
                  onChange={e => setNewSubForm(f => ({ ...f, location: e.target.value }))}
                  className="w-full rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 p-2.5 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Starting Busbar Connection Template
                </label>
                <select
                  value={newSubForm.topology}
                  onChange={e =>
                    setNewSubForm(f => ({
                      ...f,
                      topology: e.target.value as SubstationTemplateKey
                    }))
                  }
                  className="w-full rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-700 p-2.5 text-slate-900 dark:text-white"
                >
                  <option value="scada_multi_bus">Smart Joint Health Monitor — Multi-Voltage Busbar</option>
                  <option value="single_busbar">Single Busbar (3-Feeder Radial)</option>
                  <option value="double_busbar">Double Busbar (Main &amp; Transfer Coupler)</option>
                  <option value="ring_main">Ring Main Unit (Dual Incomer Loop)</option>
                  <option value="blank">Blank Custom Busbar Canvas</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-navy-800 text-slate-600 dark:text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-copper-500 hover:bg-copper-600 text-white font-bold"
                >
                  Create &amp; Edit Diagram
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
