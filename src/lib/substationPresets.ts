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
    case 'scada_multi_bus':
      return {
        nodes: [
          // Top Incomer & Main HV Cyan Busbar
          { id: 's-inc1', type: 'incomer', label: 'HV Grid Incomer', codeNum: '15', x: 430, y: 38, ratedAmps: 630, colorTier: 'cyan', specs: '135.3 kV' },
          { id: 's-cb22', type: 'breaker', label: 'Main CB', codeNum: '22', x: 430, y: 98, ratedAmps: 630, colorTier: 'cyan', specs: '112 / 114' },
          { id: 's-inc2', type: 'incomer', label: 'Reserve Feed', codeNum: '48', x: 640, y: 68, ratedAmps: 400, colorTier: 'cyan', specs: 'Aux 11' },
          { id: 's-bus-hv', type: 'busbar', label: 'HV Main Busbar', codeNum: '135.3', x: 560, y: 155, width: 580, ratedAmps: 630, colorTier: 'cyan', specs: '135.3 kV' },

          // Left Branch: TR-1 -> Monitored Bolted Joint J1 -> Magenta Distribution Busbars (P, T1, T2)
          { id: 's-cb4', type: 'breaker', label: 'CB-4', codeNum: '4', x: 325, y: 205, ratedAmps: 250, colorTier: 'cyan', specs: '25.9' },
          { id: 's-tr1', type: 'transformer', label: 'TR-1', codeNum: 'TR-1', x: 325, y: 255, ratedAmps: 250, colorTier: 'cyan', specs: '135/13.9kV' },
          { id: 's-j1', type: 'joint', label: 'Busbar Joint J1', codeNum: 'J1', x: 325, y: 305, ratedAmps: 250, colorTier: 'magenta', telemetryBinding: 'primary_live', specs: 'M10 @ 45 N·m' },
          { id: 's-bus-p', type: 'busbar', label: 'Bus P', codeNum: '13.9', x: 215, y: 350, width: 350, ratedAmps: 400, colorTier: 'magenta', specs: '13.9 kV' },
          { id: 's-cb11', type: 'breaker', label: 'CB-11', codeNum: '11', x: 85, y: 392, ratedAmps: 200, colorTier: 'magenta', specs: 'AL-109' },
          { id: 's-cb13', type: 'breaker', label: 'CB-13', codeNum: '13', x: 165, y: 392, ratedAmps: 200, colorTier: 'magenta', specs: 'AL-106' },
          { id: 's-cb5', type: 'breaker', label: 'CB-5', codeNum: '5', x: 245, y: 392, ratedAmps: 200, colorTier: 'magenta', specs: 'AL-105' },
          { id: 's-cb8', type: 'breaker', label: 'CB-8', codeNum: '8', x: 335, y: 392, ratedAmps: 200, colorTier: 'magenta', specs: 'AL-102' },
          { id: 's-f109', type: 'feeder', label: 'AL-109', codeNum: '4.3', x: 85, y: 445, ratedAmps: 160, colorTier: 'magenta', specs: '0.5 MVAr' },
          { id: 's-f106', type: 'feeder', label: 'AL-106', codeNum: '6.1', x: 165, y: 445, ratedAmps: 160, colorTier: 'magenta', specs: '0.6 MVAr' },
          { id: 's-f105', type: 'feeder', label: 'AL-105', codeNum: '2.0', x: 245, y: 445, ratedAmps: 160, colorTier: 'magenta', specs: '0.2 MVAr' },
          { id: 's-f102', type: 'feeder', label: 'AL-102', codeNum: '1.2', x: 335, y: 445, ratedAmps: 160, colorTier: 'magenta', specs: '0.8 MVAr' },

          // Center Branch: TR-2 -> Blue Sub-Bus -> Feeders
          { id: 's-cb1', type: 'breaker', label: 'CB-1', codeNum: '1', x: 515, y: 205, ratedAmps: 250, colorTier: 'blue', specs: '5.3' },
          { id: 's-tr2', type: 'transformer', label: 'TR-2', codeNum: 'TR-2', x: 515, y: 255, ratedAmps: 250, colorTier: 'blue', specs: '5.1' },
          { id: 's-cb10', type: 'breaker', label: 'CB-10', codeNum: '10', x: 515, y: 305, ratedAmps: 250, colorTier: 'blue', specs: '8 / 10' },
          { id: 's-bus-blue', type: 'busbar', label: 'Sub Bus B', codeNum: '33.0', x: 545, y: 350, width: 200, ratedAmps: 250, colorTier: 'blue', specs: 'Blue Bus' },
          { id: 's-cb3', type: 'breaker', label: 'CB-3', codeNum: '3', x: 515, y: 395, ratedAmps: 160, colorTier: 'blue', specs: '14 / 16' },
          { id: 's-cb2', type: 'breaker', label: 'CB-2', codeNum: '2', x: 605, y: 395, ratedAmps: 160, colorTier: 'blue', specs: '10 / 12' },
          { id: 's-f3', type: 'feeder', label: 'Bay-3', codeNum: '3', x: 515, y: 445, ratedAmps: 125, colorTier: 'blue', specs: 'MCC 3' },
          { id: 's-f1', type: 'feeder', label: 'Bay-1', codeNum: '1', x: 605, y: 445, ratedAmps: 125, colorTier: 'blue', specs: 'MCC 1' },

          // Right Branch: Dual Breakers 17/18 -> Tie Isolator 82 -> TR-5/TR-4 -> Green Busbar (70.4) -> CB-19
          { id: 's-cb17', type: 'breaker', label: 'CB-17', codeNum: '17', x: 725, y: 205, ratedAmps: 400, colorTier: 'cyan', specs: '74 / 76' },
          { id: 's-cb18', type: 'breaker', label: 'CB-18', codeNum: '18', x: 830, y: 205, ratedAmps: 400, colorTier: 'cyan', specs: '78 / 80' },
          { id: 's-iso82', type: 'isolator', label: 'Tie 82', codeNum: '82', x: 778, y: 238, ratedAmps: 400, colorTier: 'green', specs: 'Tie Sw' },
          { id: 's-tr5', type: 'transformer', label: 'TR-5', codeNum: 'TR-5', x: 725, y: 278, ratedAmps: 250, colorTier: 'green', specs: '137.6' },
          { id: 's-tr4', type: 'transformer', label: 'TR-4', codeNum: 'TR-4', x: 830, y: 278, ratedAmps: 250, colorTier: 'green', specs: '134.6' },
          { id: 's-bus-green', type: 'busbar', label: 'Green Tie Bus', codeNum: '70.4', x: 778, y: 342, width: 175, ratedAmps: 400, colorTier: 'green', specs: '70.4 kV' },
          { id: 's-cb19', type: 'breaker', label: 'CB-19', codeNum: '19', x: 778, y: 392, ratedAmps: 250, colorTier: 'green', specs: '86 / 88' },
          { id: 's-f122', type: 'feeder', label: 'Out-122', codeNum: '14.7', x: 778, y: 445, ratedAmps: 250, colorTier: 'green', specs: '122 A' }
        ],
        connections: [
          { id: 'sc-1', fromId: 's-inc1', toId: 's-cb22', phase: '3PH' },
          { id: 'sc-2', fromId: 's-cb22', toId: 's-bus-hv', phase: '3PH' },
          { id: 'sc-3', fromId: 's-inc2', toId: 's-bus-hv', phase: '3PH' },
          // Left bay through live joint J1
          { id: 'sc-4', fromId: 's-bus-hv', toId: 's-cb4', label: '4', phase: 'A' },
          { id: 'sc-5', fromId: 's-cb4', toId: 's-tr1', phase: 'A' },
          { id: 'sc-6', fromId: 's-tr1', toId: 's-j1', label: 'Joint J1', phase: 'A' },
          { id: 'sc-7', fromId: 's-j1', toId: 's-bus-p', phase: 'A' },
          { id: 'sc-8', fromId: 's-bus-p', toId: 's-cb11', phase: 'A' },
          { id: 'sc-9', fromId: 's-cb11', toId: 's-f109', phase: 'A' },
          { id: 'sc-10', fromId: 's-bus-p', toId: 's-cb13', phase: 'A' },
          { id: 'sc-11', fromId: 's-cb13', toId: 's-f106', phase: 'A' },
          { id: 'sc-12', fromId: 's-bus-p', toId: 's-cb5', phase: 'A' },
          { id: 'sc-13', fromId: 's-cb5', toId: 's-f105', phase: 'A' },
          { id: 'sc-14', fromId: 's-bus-p', toId: 's-cb8', phase: 'A' },
          { id: 'sc-15', fromId: 's-cb8', toId: 's-f102', phase: 'A' },
          // Center bay
          { id: 'sc-16', fromId: 's-bus-hv', toId: 's-cb1', label: '6', phase: 'B' },
          { id: 'sc-17', fromId: 's-cb1', toId: 's-tr2', phase: 'B' },
          { id: 'sc-18', fromId: 's-tr2', toId: 's-cb10', phase: 'B' },
          { id: 'sc-19', fromId: 's-cb10', toId: 's-bus-blue', phase: 'B' },
          { id: 'sc-20', fromId: 's-bus-blue', toId: 's-cb3', phase: 'B' },
          { id: 'sc-21', fromId: 's-cb3', toId: 's-f3', phase: 'B' },
          { id: 'sc-22', fromId: 's-bus-blue', toId: 's-cb2', phase: 'B' },
          { id: 'sc-23', fromId: 's-cb2', toId: 's-f1', phase: 'B' },
          // Right bay
          { id: 'sc-24', fromId: 's-bus-hv', toId: 's-cb17', label: '74', phase: 'C' },
          { id: 'sc-25', fromId: 's-bus-hv', toId: 's-cb18', label: '78', phase: 'C' },
          { id: 'sc-26', fromId: 's-cb17', toId: 's-iso82', phase: 'C' },
          { id: 'sc-27', fromId: 's-cb18', toId: 's-iso82', phase: 'C' },
          { id: 'sc-28', fromId: 's-cb17', toId: 's-tr5', phase: 'C' },
          { id: 'sc-29', fromId: 's-cb18', toId: 's-tr4', phase: 'C' },
          { id: 'sc-30', fromId: 's-tr5', toId: 's-bus-green', label: '92', phase: 'C' },
          { id: 'sc-31', fromId: 's-tr4', toId: 's-bus-green', label: '84', phase: 'C' },
          { id: 'sc-32', fromId: 's-bus-green', toId: 's-cb19', label: '86', phase: 'C' },
          { id: 'sc-33', fromId: 's-cb19', toId: 's-f122', label: '88', phase: 'C' }
        ]
      };

    case 'single_busbar':
      return {
        nodes: [
          { id: 'n-inc', type: 'incomer', label: '11 kV Grid', codeNum: '15', x: 450, y: 50, ratedAmps: 400, colorTier: 'cyan', specs: '11.0 kV' },
          { id: 'n-cb1', type: 'breaker', label: 'VCB-01', codeNum: '01', x: 450, y: 125, ratedAmps: 400, colorTier: 'cyan', specs: 'Incomer CB' },
          { id: 'n-bus', type: 'busbar', label: 'Main Copper Busbar', codeNum: '11.0', x: 450, y: 205, width: 560, ratedAmps: 400, colorTier: 'cyan', specs: '50x6mm Cu' },
          { id: 'n-j1', type: 'joint', label: 'Bolted Joint J1', codeNum: 'J1', x: 220, y: 295, ratedAmps: 250, colorTier: 'magenta', telemetryBinding: 'primary_live', specs: 'M10 @ 45 N·m' },
          { id: 'n-j2', type: 'joint', label: 'Bolted Joint J2', codeNum: 'J2', x: 450, y: 295, ratedAmps: 250, colorTier: 'blue', telemetryBinding: 'standby_healthy', specs: 'M10 @ 45 N·m' },
          { id: 'n-j3', type: 'joint', label: 'Bolted Joint J3', codeNum: 'J3', x: 680, y: 295, ratedAmps: 250, colorTier: 'green', telemetryBinding: 'standby_healthy', specs: 'M10 @ 45 N·m' },
          { id: 'n-f1', type: 'feeder', label: 'Feeder 01', codeNum: 'F1', x: 220, y: 415, ratedAmps: 250, colorTier: 'magenta', specs: 'Plant MCC' },
          { id: 'n-f2', type: 'feeder', label: 'Feeder 02', codeNum: 'F2', x: 450, y: 415, ratedAmps: 200, colorTier: 'blue', specs: 'HVAC Bay' },
          { id: 'n-tx1', type: 'transformer', label: 'TR-01', codeNum: 'TR-1', x: 680, y: 415, ratedAmps: 250, colorTier: 'green', specs: '1000 kVA' }
        ],
        connections: [
          { id: 'c-1', fromId: 'n-inc', toId: 'n-cb1', label: 'L-INC', phase: '3PH' },
          { id: 'c-2', fromId: 'n-cb1', toId: 'n-bus', phase: '3PH' },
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
          { id: 'n-inc1', type: 'incomer', label: '33 kV Source A', codeNum: 'S1', x: 220, y: 50, ratedAmps: 630, colorTier: 'cyan', specs: 'Line 1' },
          { id: 'n-inc2', type: 'incomer', label: '33 kV Source B', codeNum: 'S2', x: 680, y: 50, ratedAmps: 630, colorTier: 'cyan', specs: 'Line 2' },
          { id: 'n-bus1', type: 'busbar', label: 'Main Busbar I', codeNum: '33.0', x: 450, y: 135, width: 580, ratedAmps: 630, colorTier: 'cyan', specs: 'Primary' },
          { id: 'n-j-coupler', type: 'joint', label: 'Coupler Joint J1', codeNum: 'J1', x: 520, y: 215, ratedAmps: 250, colorTier: 'magenta', telemetryBinding: 'primary_live', specs: 'M10 Coupler' },
          { id: 'n-cb-c', type: 'breaker', label: 'Coupler CB', codeNum: '19', x: 320, y: 215, ratedAmps: 400, colorTier: 'blue', specs: 'Tie CB' },
          { id: 'n-bus2', type: 'busbar', label: 'Transfer Busbar II', codeNum: '13.9', x: 450, y: 295, width: 580, ratedAmps: 630, colorTier: 'magenta', specs: 'Reserve' },
          { id: 'n-j-out1', type: 'joint', label: 'Feeder Joint J2', codeNum: 'J2', x: 240, y: 365, ratedAmps: 250, colorTier: 'green', telemetryBinding: 'standby_healthy', specs: 'M10 Bay 1' },
          { id: 'n-tx1', type: 'transformer', label: 'TR-01', codeNum: 'TR-1', x: 240, y: 435, ratedAmps: 250, colorTier: 'green', specs: '33/11 kV' },
          { id: 'n-f2', type: 'feeder', label: 'Bay 02', codeNum: 'F2', x: 660, y: 420, ratedAmps: 250, colorTier: 'magenta', specs: 'Feeder 2' }
        ],
        connections: [
          { id: 'c-1', fromId: 'n-inc1', toId: 'n-bus1', phase: '3PH' },
          { id: 'c-2', fromId: 'n-inc2', toId: 'n-bus1', phase: '3PH' },
          { id: 'c-3', fromId: 'n-bus1', toId: 'n-j-coupler', label: 'Tie Top', phase: 'A' },
          { id: 'c-4', fromId: 'n-j-coupler', toId: 'n-bus2', label: 'Tie Bot', phase: 'A' },
          { id: 'c-5', fromId: 'n-bus1', toId: 'n-cb-c', phase: '3PH' },
          { id: 'c-6', fromId: 'n-cb-c', toId: 'n-bus2', phase: '3PH' },
          { id: 'c-7', fromId: 'n-bus2', toId: 'n-j-out1', phase: 'B' },
          { id: 'c-8', fromId: 'n-j-out1', toId: 'n-tx1', phase: 'B' },
          { id: 'c-9', fromId: 'n-bus2', toId: 'n-f2', phase: 'C' }
        ]
      };

    case 'ring_main':
      return {
        nodes: [
          { id: 'n-inc1', type: 'incomer', label: 'RMU North', codeNum: 'N1', x: 210, y: 65, ratedAmps: 400, colorTier: 'cyan', specs: 'Grid A' },
          { id: 'n-inc2', type: 'incomer', label: 'RMU South', codeNum: 'S1', x: 690, y: 65, ratedAmps: 400, colorTier: 'cyan', specs: 'Grid B' },
          { id: 'n-cb1', type: 'breaker', label: 'CB-North', codeNum: '17', x: 210, y: 185, ratedAmps: 250, colorTier: 'blue', specs: 'SF6 RMU' },
          { id: 'n-cb2', type: 'breaker', label: 'CB-South', codeNum: '18', x: 690, y: 185, ratedAmps: 250, colorTier: 'blue', specs: 'SF6 RMU' },
          { id: 'n-j-ring', type: 'joint', label: 'Ring Tie Joint J1', codeNum: 'J1', x: 450, y: 185, ratedAmps: 250, colorTier: 'green', telemetryBinding: 'primary_live', specs: 'M10 Tie' },
          { id: 'n-bus', type: 'busbar', label: 'Ring Collector Bus', codeNum: '70.4', x: 450, y: 315, width: 520, ratedAmps: 400, colorTier: 'green', specs: 'Copper Bus' },
          { id: 'n-tx', type: 'transformer', label: 'TR-5', codeNum: 'TR-5', x: 450, y: 420, ratedAmps: 250, colorTier: 'green', specs: '11/0.415 kV' }
        ],
        connections: [
          { id: 'c-1', fromId: 'n-inc1', toId: 'n-cb1', phase: '3PH' },
          { id: 'c-2', fromId: 'n-inc2', toId: 'n-cb2', phase: '3PH' },
          { id: 'c-3', fromId: 'n-cb1', toId: 'n-j-ring', label: 'Ring L', phase: 'A' },
          { id: 'c-4', fromId: 'n-j-ring', toId: 'n-cb2', label: 'Ring R', phase: 'A' },
          { id: 'c-5', fromId: 'n-cb1', toId: 'n-bus', phase: 'B' },
          { id: 'c-6', fromId: 'n-cb2', toId: 'n-bus', phase: 'C' },
          { id: 'c-7', fromId: 'n-bus', toId: 'n-tx', phase: '3PH' }
        ]
      };

    case 'blank':
    default:
      return {
        nodes: [
          { id: 'n-bus', type: 'busbar', label: 'New Copper Busbar', codeNum: '11.0', x: 450, y: 200, width: 420, ratedAmps: 250, colorTier: 'cyan', specs: 'Cu Bus' },
          { id: 'n-j1', type: 'joint', label: 'Bolted Joint J1', codeNum: 'J1', x: 450, y: 315, ratedAmps: 250, colorTier: 'magenta', telemetryBinding: 'primary_live', specs: 'M10 @ 45 N·m' }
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
  createSubstationFromTemplate('scada_multi_bus', {
    id: 'sub-scada-00',
    name: 'Master SCADA — Multi-Voltage SLD',
    code: 'SS-SCADA-00',
    voltageLevel: '135 / 33 / 13.9 kV',
    location: 'Grid Tie Switchyard'
  }),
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
