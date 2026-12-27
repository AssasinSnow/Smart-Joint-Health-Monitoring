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
          // Top HV Incomer, Earth Switch, CB-22, CT-1, Reserve Feed, PT-1 & Main HV Busbar
          { id: 's-inc1', type: 'incomer', label: 'HV Incomer', codeNum: '15', x: 390, y: 34, ratedAmps: 630, colorTier: 'cyan', specs: '135.3kV' },
          { id: 's-es1', type: 'earth', label: 'ES-1', codeNum: 'ES-1', x: 470, y: 60, ratedAmps: 630, colorTier: 'cyan', specs: 'Earth' },
          { id: 's-cb22', type: 'breaker', label: 'CB-22', codeNum: 'CB-22', x: 390, y: 80, ratedAmps: 630, colorTier: 'cyan', specs: '112/114' },
          { id: 's-ct1', type: 'ct', label: 'CT-1', codeNum: 'CT-1', x: 390, y: 118, ratedAmps: 630, colorTier: 'cyan', specs: '600/5A' },
          { id: 's-inc2', type: 'incomer', label: 'Reserve Feed', codeNum: '48', x: 640, y: 45, ratedAmps: 400, colorTier: 'cyan', specs: 'Aux 11' },
          { id: 's-pt1', type: 'pt', label: 'PT-1', codeNum: 'PT-1', x: 790, y: 98, ratedAmps: 0, colorTier: 'cyan', specs: '135.3kV' },
          { id: 's-bus-hv', type: 'busbar', label: 'HV Main Bus', codeNum: '135.3kV', x: 540, y: 152, width: 610, ratedAmps: 630, colorTier: 'cyan', specs: '135.3 kV' },

          // Left Branch: CB-4 -> CT-2 -> TR-1 -> Live Joint J1 -> Bus P (Magenta) -> PT-2 & Feeders
          { id: 's-cb4', type: 'breaker', label: 'CB-4', codeNum: 'CB-4', x: 300, y: 196, ratedAmps: 250, colorTier: 'cyan', specs: '25.9A' },
          { id: 's-tr1', type: 'transformer', label: 'TR-1', codeNum: 'TR-1', x: 300, y: 244, ratedAmps: 250, colorTier: 'cyan', specs: '135/13.9' },
          { id: 's-ct2', type: 'ct', label: 'CT-2', codeNum: 'CT-2', x: 300, y: 282, ratedAmps: 250, colorTier: 'magenta', specs: '250/5A' },
          { id: 's-j1', type: 'joint', label: 'Joint J1', codeNum: 'J1', x: 300, y: 318, ratedAmps: 250, colorTier: 'magenta', telemetryBinding: 'primary_live', specs: 'M10 45Nm' },
          { id: 's-bus-p', type: 'busbar', label: 'Bus P', codeNum: '13.9kV', x: 205, y: 360, width: 300, ratedAmps: 400, colorTier: 'magenta', specs: '13.9 kV' },
          { id: 's-pt2', type: 'pt', label: 'PT-2', codeNum: 'PT-2', x: 85, y: 318, ratedAmps: 0, colorTier: 'magenta', specs: '13.9kV' },
          { id: 's-cb11', type: 'breaker', label: 'CB-11', codeNum: 'CB-11', x: 85, y: 402, ratedAmps: 200, colorTier: 'magenta', specs: '4.3' },
          { id: 's-cb13', type: 'breaker', label: 'CB-13', codeNum: 'CB-13', x: 160, y: 402, ratedAmps: 200, colorTier: 'magenta', specs: '6.1' },
          { id: 's-cb5', type: 'breaker', label: 'CB-5', codeNum: 'CB-5', x: 235, y: 402, ratedAmps: 200, colorTier: 'magenta', specs: '2.0' },
          { id: 's-cb8', type: 'breaker', label: 'CB-8', codeNum: 'CB-8', x: 315, y: 402, ratedAmps: 200, colorTier: 'magenta', specs: '1.2' },
          { id: 's-f109', type: 'feeder', label: 'AL-109', codeNum: '4.3A', x: 85, y: 446, ratedAmps: 160, colorTier: 'magenta', specs: '0.5 MVAr' },
          { id: 's-f106', type: 'feeder', label: 'AL-106', codeNum: '6.1A', x: 160, y: 446, ratedAmps: 160, colorTier: 'magenta', specs: '0.6 MVAr' },
          { id: 's-f105', type: 'feeder', label: 'AL-105', codeNum: '2.0A', x: 235, y: 446, ratedAmps: 160, colorTier: 'magenta', specs: '0.2 MVAr' },
          { id: 's-f102', type: 'feeder', label: 'AL-102', codeNum: '1.2A', x: 315, y: 446, ratedAmps: 160, colorTier: 'magenta', specs: '0.8 MVAr' },

          // Center Branch: CB-1 -> TR-2 -> CB-10 -> Sub Bus B (Blue) -> CB-3 & CB-2
          { id: 's-cb1', type: 'breaker', label: 'CB-1', codeNum: 'CB-1', x: 505, y: 196, ratedAmps: 250, colorTier: 'blue', specs: '5.3A' },
          { id: 's-tr2', type: 'transformer', label: 'TR-2', codeNum: 'TR-2', x: 505, y: 248, ratedAmps: 250, colorTier: 'blue', specs: '5.1' },
          { id: 's-cb10', type: 'breaker', label: 'CB-10', codeNum: 'CB-10', x: 505, y: 304, ratedAmps: 250, colorTier: 'blue', specs: '8/10' },
          { id: 's-bus-blue', type: 'busbar', label: 'Sub Bus B', codeNum: '33.0kV', x: 530, y: 360, width: 175, ratedAmps: 250, colorTier: 'blue', specs: '33.0 kV' },
          { id: 's-cb3', type: 'breaker', label: 'CB-3', codeNum: 'CB-3', x: 485, y: 402, ratedAmps: 160, colorTier: 'blue', specs: '14/16' },
          { id: 's-cb2', type: 'breaker', label: 'CB-2', codeNum: 'CB-2', x: 575, y: 402, ratedAmps: 160, colorTier: 'blue', specs: '10/12' },
          { id: 's-f3', type: 'feeder', label: 'Bay-3', codeNum: '3.0A', x: 485, y: 446, ratedAmps: 125, colorTier: 'blue', specs: 'MCC 3' },
          { id: 's-f1', type: 'feeder', label: 'Bay-1', codeNum: '1.0A', x: 575, y: 446, ratedAmps: 125, colorTier: 'blue', specs: 'MCC 1' },

          // Right Branch: CB-17 & CB-18 -> ISO-82 Tie -> TR-5 & TR-4 -> Tie Bus (Green) -> CT-3 -> CB-19 -> Out-122
          { id: 's-cb17', type: 'breaker', label: 'CB-17', codeNum: 'CB-17', x: 710, y: 196, ratedAmps: 400, colorTier: 'cyan', specs: '74/76' },
          { id: 's-cb18', type: 'breaker', label: 'CB-18', codeNum: 'CB-18', x: 825, y: 196, ratedAmps: 400, colorTier: 'cyan', specs: '78/80' },
          { id: 's-iso82', type: 'isolator', label: 'ISO-82', codeNum: 'ISO-82', x: 768, y: 230, ratedAmps: 400, colorTier: 'green', specs: 'Tie' },
          { id: 's-tr5', type: 'transformer', label: 'TR-5', codeNum: 'TR-5', x: 710, y: 274, ratedAmps: 250, colorTier: 'green', specs: '137.6' },
          { id: 's-tr4', type: 'transformer', label: 'TR-4', codeNum: 'TR-4', x: 825, y: 274, ratedAmps: 250, colorTier: 'green', specs: '134.6' },
          { id: 's-pt3', type: 'pt', label: 'PT-3', codeNum: 'PT-3', x: 845, y: 318, ratedAmps: 0, colorTier: 'green', specs: '70.4kV' },
          { id: 's-bus-green', type: 'busbar', label: 'Tie Bus', codeNum: '70.4kV', x: 768, y: 360, width: 175, ratedAmps: 400, colorTier: 'green', specs: '70.4 kV' },
          { id: 's-ct3', type: 'ct', label: 'CT-3', codeNum: 'CT-3', x: 768, y: 386, ratedAmps: 250, colorTier: 'green', specs: '122A' },
          { id: 's-cb19', type: 'breaker', label: 'CB-19', codeNum: 'CB-19', x: 768, y: 416, ratedAmps: 250, colorTier: 'green', specs: '86/88' },
          { id: 's-f122', type: 'feeder', label: 'Out-122', codeNum: '14.7A', x: 768, y: 446, ratedAmps: 250, colorTier: 'green', specs: '122 A' }
        ],
        connections: [
          { id: 'sc-1', fromId: 's-inc1', toId: 's-cb22', phase: '3PH' },
          { id: 'sc-1e', fromId: 's-cb22', toId: 's-es1', phase: '3PH' },
          { id: 'sc-2', fromId: 's-cb22', toId: 's-ct1', phase: '3PH' },
          { id: 'sc-2b', fromId: 's-ct1', toId: 's-bus-hv', phase: '3PH' },
          { id: 'sc-3', fromId: 's-inc2', toId: 's-bus-hv', phase: '3PH' },
          { id: 'sc-pt1', fromId: 's-pt1', toId: 's-bus-hv', phase: '3PH' },
          // Left bay through CT-2 & Live Joint J1
          { id: 'sc-4', fromId: 's-bus-hv', toId: 's-cb4', phase: 'A' },
          { id: 'sc-5', fromId: 's-cb4', toId: 's-tr1', phase: 'A' },
          { id: 'sc-6a', fromId: 's-tr1', toId: 's-ct2', phase: 'A' },
          { id: 'sc-6b', fromId: 's-ct2', toId: 's-j1', label: 'Joint J1', phase: 'A' },
          { id: 'sc-7', fromId: 's-j1', toId: 's-bus-p', phase: 'A' },
          { id: 'sc-pt2', fromId: 's-pt2', toId: 's-bus-p', phase: 'A' },
          { id: 'sc-8', fromId: 's-bus-p', toId: 's-cb11', phase: 'A' },
          { id: 'sc-9', fromId: 's-cb11', toId: 's-f109', phase: 'A' },
          { id: 'sc-10', fromId: 's-bus-p', toId: 's-cb13', phase: 'A' },
          { id: 'sc-11', fromId: 's-cb13', toId: 's-f106', phase: 'A' },
          { id: 'sc-12', fromId: 's-bus-p', toId: 's-cb5', phase: 'A' },
          { id: 'sc-13', fromId: 's-cb5', toId: 's-f105', phase: 'A' },
          { id: 'sc-14', fromId: 's-bus-p', toId: 's-cb8', phase: 'A' },
          { id: 'sc-15', fromId: 's-cb8', toId: 's-f102', phase: 'A' },
          // Center bay
          { id: 'sc-16', fromId: 's-bus-hv', toId: 's-cb1', phase: 'B' },
          { id: 'sc-17', fromId: 's-cb1', toId: 's-tr2', phase: 'B' },
          { id: 'sc-18', fromId: 's-tr2', toId: 's-cb10', phase: 'B' },
          { id: 'sc-19', fromId: 's-cb10', toId: 's-bus-blue', phase: 'B' },
          { id: 'sc-20', fromId: 's-bus-blue', toId: 's-cb3', phase: 'B' },
          { id: 'sc-21', fromId: 's-cb3', toId: 's-f3', phase: 'B' },
          { id: 'sc-22', fromId: 's-bus-blue', toId: 's-cb2', phase: 'B' },
          { id: 'sc-23', fromId: 's-cb2', toId: 's-f1', phase: 'B' },
          // Right bay
          { id: 'sc-24', fromId: 's-bus-hv', toId: 's-cb17', phase: 'C' },
          { id: 'sc-25', fromId: 's-bus-hv', toId: 's-cb18', phase: 'C' },
          { id: 'sc-26', fromId: 's-cb17', toId: 's-iso82', phase: 'C' },
          { id: 'sc-27', fromId: 's-cb18', toId: 's-iso82', phase: 'C' },
          { id: 'sc-28', fromId: 's-cb17', toId: 's-tr5', phase: 'C' },
          { id: 'sc-29', fromId: 's-cb18', toId: 's-tr4', phase: 'C' },
          { id: 'sc-30', fromId: 's-tr5', toId: 's-bus-green', phase: 'C' },
          { id: 'sc-31', fromId: 's-tr4', toId: 's-bus-green', phase: 'C' },
          { id: 'sc-pt3', fromId: 's-pt3', toId: 's-bus-green', phase: 'C' },
          { id: 'sc-32', fromId: 's-bus-green', toId: 's-ct3', phase: 'C' },
          { id: 'sc-32b', fromId: 's-ct3', toId: 's-cb19', phase: 'C' },
          { id: 'sc-33', fromId: 's-cb19', toId: 's-f122', phase: 'C' }
        ]
      };

    case 'single_busbar':
      return {
        nodes: [
          { id: 'n-inc', type: 'incomer', label: '11 kV Grid', codeNum: '15', x: 450, y: 40, ratedAmps: 400, colorTier: 'cyan', specs: '11.0 kV' },
          { id: 'n-cb1', type: 'breaker', label: 'CB-01', codeNum: 'CB-01', x: 450, y: 95, ratedAmps: 400, colorTier: 'cyan', specs: 'Incomer' },
          { id: 'n-ct1', type: 'ct', label: 'CT-1', codeNum: 'CT-1', x: 450, y: 145, ratedAmps: 400, colorTier: 'cyan', specs: '400/5A' },
          { id: 'n-pt1', type: 'pt', label: 'PT-1', codeNum: 'PT-1', x: 690, y: 145, ratedAmps: 0, colorTier: 'cyan', specs: '11.0kV' },
          { id: 'n-bus', type: 'busbar', label: 'Main Bus', codeNum: '11.0kV', x: 450, y: 205, width: 560, ratedAmps: 400, colorTier: 'cyan', specs: '50x6mm Cu' },
          { id: 'n-j1', type: 'joint', label: 'Joint J1', codeNum: 'J1', x: 220, y: 295, ratedAmps: 250, colorTier: 'magenta', telemetryBinding: 'primary_live', specs: 'M10 45Nm' },
          { id: 'n-j2', type: 'joint', label: 'Joint J2', codeNum: 'J2', x: 450, y: 295, ratedAmps: 250, colorTier: 'blue', telemetryBinding: 'standby_healthy', specs: 'M10 45Nm' },
          { id: 'n-j3', type: 'joint', label: 'Joint J3', codeNum: 'J3', x: 680, y: 295, ratedAmps: 250, colorTier: 'green', telemetryBinding: 'standby_healthy', specs: 'M10 45Nm' },
          { id: 'n-f1', type: 'feeder', label: 'Feeder 01', codeNum: 'F1', x: 220, y: 415, ratedAmps: 250, colorTier: 'magenta', specs: 'Plant MCC' },
          { id: 'n-f2', type: 'feeder', label: 'Feeder 02', codeNum: 'F2', x: 450, y: 415, ratedAmps: 200, colorTier: 'blue', specs: 'HVAC Bay' },
          { id: 'n-tx1', type: 'transformer', label: 'TR-01', codeNum: 'TR-1', x: 680, y: 415, ratedAmps: 250, colorTier: 'green', specs: '1000 kVA' }
        ],
        connections: [
          { id: 'c-1', fromId: 'n-inc', toId: 'n-cb1', label: 'L-INC', phase: '3PH' },
          { id: 'c-1b', fromId: 'n-cb1', toId: 'n-ct1', phase: '3PH' },
          { id: 'c-2', fromId: 'n-ct1', toId: 'n-bus', phase: '3PH' },
          { id: 'c-pt1', fromId: 'n-pt1', toId: 'n-bus', phase: '3PH' },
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
          { id: 'n-inc1', type: 'incomer', label: '33 kV Src A', codeNum: 'S1', x: 220, y: 45, ratedAmps: 630, colorTier: 'cyan', specs: 'Line 1' },
          { id: 'n-inc2', type: 'incomer', label: '33 kV Src B', codeNum: 'S2', x: 680, y: 45, ratedAmps: 630, colorTier: 'cyan', specs: 'Line 2' },
          { id: 'n-pt1', type: 'pt', label: 'PT-1', codeNum: 'PT-1', x: 450, y: 78, ratedAmps: 0, colorTier: 'cyan', specs: '33.0kV' },
          { id: 'n-bus1', type: 'busbar', label: 'Main Bus I', codeNum: '33.0kV', x: 450, y: 135, width: 580, ratedAmps: 630, colorTier: 'cyan', specs: 'Primary' },
          { id: 'n-j-coupler', type: 'joint', label: 'Joint J1', codeNum: 'J1', x: 520, y: 215, ratedAmps: 250, colorTier: 'magenta', telemetryBinding: 'primary_live', specs: 'M10 Coupler' },
          { id: 'n-cb-c', type: 'breaker', label: 'CB-19', codeNum: 'CB-19', x: 320, y: 215, ratedAmps: 400, colorTier: 'blue', specs: 'Tie CB' },
          { id: 'n-bus2', type: 'busbar', label: 'Transfer Bus II', codeNum: '13.9kV', x: 450, y: 295, width: 580, ratedAmps: 630, colorTier: 'magenta', specs: 'Reserve' },
          { id: 'n-ct1', type: 'ct', label: 'CT-1', codeNum: 'CT-1', x: 240, y: 334, ratedAmps: 250, colorTier: 'green', specs: '250/5A' },
          { id: 'n-j-out1', type: 'joint', label: 'Joint J2', codeNum: 'J2', x: 240, y: 375, ratedAmps: 250, colorTier: 'green', telemetryBinding: 'standby_healthy', specs: 'M10 Bay 1' },
          { id: 'n-tx1', type: 'transformer', label: 'TR-01', codeNum: 'TR-1', x: 240, y: 438, ratedAmps: 250, colorTier: 'green', specs: '33/11 kV' },
          { id: 'n-f2', type: 'feeder', label: 'Bay 02', codeNum: 'F2', x: 660, y: 420, ratedAmps: 250, colorTier: 'magenta', specs: 'Feeder 2' }
        ],
        connections: [
          { id: 'c-1', fromId: 'n-inc1', toId: 'n-bus1', phase: '3PH' },
          { id: 'c-2', fromId: 'n-inc2', toId: 'n-bus1', phase: '3PH' },
          { id: 'c-pt1', fromId: 'n-pt1', toId: 'n-bus1', phase: '3PH' },
          { id: 'c-3', fromId: 'n-bus1', toId: 'n-j-coupler', label: 'Tie Top', phase: 'A' },
          { id: 'c-4', fromId: 'n-j-coupler', toId: 'n-bus2', label: 'Tie Bot', phase: 'A' },
          { id: 'c-5', fromId: 'n-bus1', toId: 'n-cb-c', phase: '3PH' },
          { id: 'c-6', fromId: 'n-cb-c', toId: 'n-bus2', phase: '3PH' },
          { id: 'c-7a', fromId: 'n-bus2', toId: 'n-ct1', phase: 'B' },
          { id: 'c-7b', fromId: 'n-ct1', toId: 'n-j-out1', phase: 'B' },
          { id: 'c-8', fromId: 'n-j-out1', toId: 'n-tx1', phase: 'B' },
          { id: 'c-9', fromId: 'n-bus2', toId: 'n-f2', phase: 'C' }
        ]
      };

    case 'ring_main':
      return {
        nodes: [
          { id: 'n-inc1', type: 'incomer', label: 'RMU North', codeNum: 'N1', x: 210, y: 55, ratedAmps: 400, colorTier: 'cyan', specs: 'Grid A' },
          { id: 'n-inc2', type: 'incomer', label: 'RMU South', codeNum: 'S1', x: 690, y: 55, ratedAmps: 400, colorTier: 'cyan', specs: 'Grid B' },
          { id: 'n-cb1', type: 'breaker', label: 'CB-17', codeNum: 'CB-17', x: 210, y: 155, ratedAmps: 250, colorTier: 'blue', specs: 'SF6 RMU' },
          { id: 'n-cb2', type: 'breaker', label: 'CB-18', codeNum: 'CB-18', x: 690, y: 155, ratedAmps: 250, colorTier: 'blue', specs: 'SF6 RMU' },
          { id: 'n-j-ring', type: 'joint', label: 'Ring Joint J1', codeNum: 'J1', x: 450, y: 155, ratedAmps: 250, colorTier: 'green', telemetryBinding: 'primary_live', specs: 'M10 Tie' },
          { id: 'n-ct1', type: 'ct', label: 'CT-1', codeNum: 'CT-1', x: 210, y: 235, ratedAmps: 250, colorTier: 'green', specs: '250/5A' },
          { id: 'n-pt1', type: 'pt', label: 'PT-1', codeNum: 'PT-1', x: 690, y: 245, ratedAmps: 0, colorTier: 'green', specs: '70.4kV' },
          { id: 'n-bus', type: 'busbar', label: 'Ring Bus', codeNum: '70.4kV', x: 450, y: 315, width: 520, ratedAmps: 400, colorTier: 'green', specs: 'Copper Bus' },
          { id: 'n-tx', type: 'transformer', label: 'TR-5', codeNum: 'TR-5', x: 450, y: 420, ratedAmps: 250, colorTier: 'green', specs: '11/0.415 kV' }
        ],
        connections: [
          { id: 'c-1', fromId: 'n-inc1', toId: 'n-cb1', phase: '3PH' },
          { id: 'c-2', fromId: 'n-inc2', toId: 'n-cb2', phase: '3PH' },
          { id: 'c-3', fromId: 'n-cb1', toId: 'n-j-ring', label: 'Ring L', phase: 'A' },
          { id: 'c-4', fromId: 'n-j-ring', toId: 'n-cb2', label: 'Ring R', phase: 'A' },
          { id: 'c-5a', fromId: 'n-cb1', toId: 'n-ct1', phase: 'B' },
          { id: 'c-5b', fromId: 'n-ct1', toId: 'n-bus', phase: 'B' },
          { id: 'c-6', fromId: 'n-cb2', toId: 'n-bus', phase: 'C' },
          { id: 'c-pt1', fromId: 'n-pt1', toId: 'n-bus', phase: '3PH' },
          { id: 'c-7', fromId: 'n-bus', toId: 'n-tx', phase: '3PH' }
        ]
      };

    case 'blank':
    default:
      return {
        nodes: [
          { id: 'n-bus', type: 'busbar', label: 'Main Bus', codeNum: '11.0kV', x: 450, y: 190, width: 420, ratedAmps: 250, colorTier: 'cyan', specs: 'Cu Bus' },
          { id: 'n-cb1', type: 'breaker', label: 'CB-1', codeNum: 'CB-1', x: 450, y: 255, ratedAmps: 250, colorTier: 'cyan', specs: 'Feeder' },
          { id: 'n-ct1', type: 'ct', label: 'CT-1', codeNum: 'CT-1', x: 450, y: 300, ratedAmps: 250, colorTier: 'magenta', specs: '250/5A' },
          { id: 'n-j1', type: 'joint', label: 'Joint J1', codeNum: 'J1', x: 450, y: 350, ratedAmps: 250, colorTier: 'magenta', telemetryBinding: 'primary_live', specs: 'M10 45Nm' }
        ],
        connections: [
          { id: 'c-1', fromId: 'n-bus', toId: 'n-cb1', phase: 'A' },
          { id: 'c-2', fromId: 'n-cb1', toId: 'n-ct1', phase: 'A' },
          { id: 'c-3', fromId: 'n-ct1', toId: 'n-j1', label: 'Line 1', phase: 'A' }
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
    name: 'Smart Joint Health Monitor — Multi-Voltage Busbar',
    code: 'SS-SJM-00',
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
