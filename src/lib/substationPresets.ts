import {
  SubstationDiagram,
  SubstationNode,
  SubstationConnection,
  SubstationTemplateKey
} from '../types/substation';

function buildTemplateGraph(template: SubstationTemplateKey): {
  nodes: SubstationNode[];
  connections: SubstationConnection[];
} {
  switch (template) {
    case 'single_busbar':
      return {
        nodes: [
          { id: 'n-inc', type: 'incomer', label: '11 kV Incomer Grid', x: 450, y: 55, ratedAmps: 400, specs: 'Grid Feed' },
          { id: 'n-cb1', type: 'breaker', label: 'Main VCB-01', x: 450, y: 140, ratedAmps: 400, specs: '11 kV VCB' },
          { id: 'n-bus', type: 'busbar', label: 'Main Copper Busbar (50x6mm)', x: 450, y: 225, width: 560, ratedAmps: 400, specs: 'Cu ETP Bus' },
          { id: 'n-j1', type: 'joint', label: 'Bolted Joint J1 (Bay A)', x: 220, y: 315, ratedAmps: 250, telemetryBinding: 'primary_live', specs: 'M10 @ 45 N·m' },
          { id: 'n-j2', type: 'joint', label: 'Bolted Joint J2 (Bay B)', x: 450, y: 315, ratedAmps: 250, telemetryBinding: 'standby_healthy', specs: 'M10 @ 45 N·m' },
          { id: 'n-j3', type: 'joint', label: 'Bolted Joint J3 (TX Bay)', x: 680, y: 315, ratedAmps: 250, telemetryBinding: 'standby_healthy', specs: 'M10 @ 45 N·m' },
          { id: 'n-f1', type: 'feeder', label: 'MCC Feeder 01', x: 220, y: 415, ratedAmps: 250, specs: 'Plant Load' },
          { id: 'n-f2', type: 'feeder', label: 'Chiller Feeder 02', x: 450, y: 415, ratedAmps: 200, specs: 'HVAC Bay' },
          { id: 'n-tx1', type: 'transformer', label: 'Aux TX-01 (415 V)', x: 680, y: 415, ratedAmps: 250, specs: '1000 kVA' }
        ],
        connections: [
          { id: 'c-1', fromId: 'n-inc', toId: 'n-cb1', label: 'L-INC', phase: '3PH' },
          { id: 'c-2', fromId: 'n-cb1', toId: 'n-bus', label: 'Bus Tap', phase: '3PH' },
          { id: 'c-3', fromId: 'n-bus', toId: 'n-j1', label: 'Line A1', phase: 'A' },
          { id: 'c-4', fromId: 'n-bus', toId: 'n-j2', label: 'Line B1', phase: 'B' },
          { id: 'c-5', fromId: 'n-bus', toId: 'n-j3', label: 'Line C1', phase: 'C' },
          { id: 'c-6', fromId: 'n-j1', toId: 'n-f1', label: 'Out A1', phase: 'A' },
          { id: 'c-7', fromId: 'n-j2', toId: 'n-f2', label: 'Out B1', phase: 'B' },
          { id: 'c-8', fromId: 'n-j3', toId: 'n-tx1', label: 'TX Feed', phase: 'C' }
        ]
      };

    case 'double_busbar':
      return {
        nodes: [
          { id: 'n-inc1', type: 'incomer', label: '33 kV Source A', x: 220, y: 55, ratedAmps: 630, specs: 'Line 1' },
          { id: 'n-inc2', type: 'incomer', label: '33 kV Source B', x: 680, y: 55, ratedAmps: 630, specs: 'Line 2' },
          { id: 'n-bus1', type: 'busbar', label: 'Main Busbar I', x: 450, y: 145, width: 580, ratedAmps: 630, specs: 'Primary Bus' },
          { id: 'n-j-coupler', type: 'joint', label: 'Bus Coupler Joint J1', x: 450, y: 220, ratedAmps: 250, telemetryBinding: 'primary_live', specs: 'M10 Coupler' },
          { id: 'n-cb-c', type: 'breaker', label: 'Coupler CB', x: 310, y: 220, ratedAmps: 400, specs: 'Tie CB' },
          { id: 'n-bus2', type: 'busbar', label: 'Transfer Busbar II', x: 450, y: 295, width: 580, ratedAmps: 630, specs: 'Reserve Bus' },
          { id: 'n-j-out1', type: 'joint', label: 'Feeder Joint J2', x: 240, y: 375, ratedAmps: 250, telemetryBinding: 'standby_healthy', specs: 'M10 Bay 1' },
          { id: 'n-tx1', type: 'transformer', label: 'Step-Down TX-1', x: 240, y: 440, ratedAmps: 250, specs: '33/11 kV' },
          { id: 'n-f2', type: 'feeder', label: 'Industrial Bay 02', x: 660, y: 410, ratedAmps: 250, specs: 'Feeder 2' }
        ],
        connections: [
          { id: 'c-1', fromId: 'n-inc1', toId: 'n-bus1', label: 'Src A', phase: '3PH' },
          { id: 'c-2', fromId: 'n-inc2', toId: 'n-bus1', label: 'Src B', phase: '3PH' },
          { id: 'c-3', fromId: 'n-bus1', toId: 'n-j-coupler', label: 'Tie Top', phase: 'A' },
          { id: 'c-4', fromId: 'n-j-coupler', toId: 'n-bus2', label: 'Tie Bot', phase: 'A' },
          { id: 'c-5', fromId: 'n-bus1', toId: 'n-cb-c', label: 'CB Top', phase: '3PH' },
          { id: 'c-6', fromId: 'n-cb-c', toId: 'n-bus2', label: 'CB Bot', phase: '3PH' },
          { id: 'c-7', fromId: 'n-bus2', toId: 'n-j-out1', label: 'Tap 1', phase: 'B' },
          { id: 'c-8', fromId: 'n-j-out1', toId: 'n-tx1', label: 'TX Line', phase: 'B' },
          { id: 'c-9', fromId: 'n-bus2', toId: 'n-f2', label: 'Out 2', phase: 'C' }
        ]
      };

    case 'ring_main':
      return {
        nodes: [
          { id: 'n-inc1', type: 'incomer', label: 'RMU North Feed', x: 200, y: 75, ratedAmps: 400, specs: 'Grid A' },
          { id: 'n-inc2', type: 'incomer', label: 'RMU South Feed', x: 700, y: 75, ratedAmps: 400, specs: 'Grid B' },
          { id: 'n-cb1', type: 'breaker', label: 'Ring CB-North', x: 200, y: 190, ratedAmps: 250, specs: 'SF6 RMU' },
          { id: 'n-cb2', type: 'breaker', label: 'Ring CB-South', x: 700, y: 190, ratedAmps: 250, specs: 'SF6 RMU' },
          { id: 'n-j-ring', type: 'joint', label: 'Ring Tie Joint J1', x: 450, y: 190, ratedAmps: 250, telemetryBinding: 'primary_live', specs: 'M10 Tie' },
          { id: 'n-bus', type: 'busbar', label: 'Ring Collector Bus', x: 450, y: 310, width: 520, ratedAmps: 400, specs: 'Copper Bus' },
          { id: 'n-tx', type: 'transformer', label: 'Distribution TX', x: 450, y: 415, ratedAmps: 250, specs: '11/0.415 kV' }
        ],
        connections: [
          { id: 'c-1', fromId: 'n-inc1', toId: 'n-cb1', label: 'In A', phase: '3PH' },
          { id: 'c-2', fromId: 'n-inc2', toId: 'n-cb2', label: 'In B', phase: '3PH' },
          { id: 'c-3', fromId: 'n-cb1', toId: 'n-j-ring', label: 'Ring L', phase: 'A' },
          { id: 'c-4', fromId: 'n-j-ring', toId: 'n-cb2', label: 'Ring R', phase: 'A' },
          { id: 'c-5', fromId: 'n-cb1', toId: 'n-bus', label: 'Leg A', phase: 'B' },
          { id: 'c-6', fromId: 'n-cb2', toId: 'n-bus', label: 'Leg B', phase: 'C' },
          { id: 'c-7', fromId: 'n-bus', toId: 'n-tx', label: 'TX Tap', phase: '3PH' }
        ]
      };

    case 'blank':
    default:
      return {
        nodes: [
          { id: 'n-bus', type: 'busbar', label: 'New Copper Busbar', x: 450, y: 210, width: 420, ratedAmps: 250, specs: 'Cu Bus' },
          { id: 'n-j1', type: 'joint', label: 'Monitored Joint J1', x: 450, y: 325, ratedAmps: 250, telemetryBinding: 'primary_live', specs: 'M10 @ 45 N·m' }
        ],
        connections: [
          { id: 'c-1', fromId: 'n-bus', toId: 'n-j1', label: 'Line 1', phase: 'A' }
        ]
      };
  }
}

export function createSubstationFromTemplate(
  template: SubstationTemplateKey,
  meta: {
    id?: string;
    name: string;
    code: string;
    voltageLevel: string;
    location: string;
  }
): SubstationDiagram {
  const { nodes, connections } = buildTemplateGraph(template);
  return {
    id: meta.id || `sub-${Date.now()}`,
    name: meta.name.trim() || 'New Substation',
    code: meta.code.trim().toUpperCase() || `SS-${Math.floor(100 + Math.random() * 900)}`,
    voltageLevel: meta.voltageLevel.trim() || '11 kV',
    location: meta.location.trim() || 'Main Switchyard',
    topology: template,
    nodes,
    connections,
    updatedAt: Date.now()
  };
}

export const DEFAULT_SUBSTATIONS: SubstationDiagram[] = [
  createSubstationFromTemplate('single_busbar', {
    id: 'sub-alpha-01',
    name: 'Substation Alpha — Switchyard Bay 1',
    code: 'SS-11KV-01',
    voltageLevel: '11 kV / 415 V',
    location: 'North Plant MCC'
  }),
  createSubstationFromTemplate('double_busbar', {
    id: 'sub-beta-02',
    name: 'Substation Beta — Double Busbar Tie',
    code: 'SS-33KV-02',
    voltageLevel: '33 kV / 11 kV',
    location: 'East Grid Tie-In'
  }),
  createSubstationFromTemplate('ring_main', {
    id: 'sub-gamma-03',
    name: 'Substation Gamma — Ring Main Unit',
    code: 'SS-RMU-03',
    voltageLevel: '11 kV Ring',
    location: 'Feeder Loop West'
  })
];
