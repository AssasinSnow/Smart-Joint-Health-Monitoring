export type SubstationNodeType =
  | 'incomer'
  | 'busbar'
  | 'breaker'
  | 'isolator'
  | 'ct'
  | 'pt'
  | 'earth'
  | 'joint'
  | 'feeder'
  | 'transformer';

export type TelemetryBindingMode = 'primary_live' | 'standby_healthy';

export type BusColorTier = 'cyan' | 'magenta' | 'blue' | 'green' | 'copper';

export type SubstationTemplateKey =
  | 'scada_multi_bus'
  | 'single_busbar'
  | 'double_busbar'
  | 'ring_main'
  | 'blank';

export interface SubstationNode {
  id: string;
  type: SubstationNodeType;
  label: string;
  codeNum?: string;
  x: number;
  y: number;
  width?: number;
  ratedAmps?: number;
  colorTier?: BusColorTier;
  telemetryBinding?: TelemetryBindingMode;
  specs?: string;
}

export interface SubstationConnection {
  id: string;
  fromId: string;
  toId: string;
  label?: string;
  phase?: '3PH' | 'A' | 'B' | 'C';
}

export interface SubstationDiagram {
  id: string;
  name: string;
  code: string;
  voltageLevel: string;
  location: string;
  topology: SubstationTemplateKey;
  nodes: SubstationNode[];
  connections: SubstationConnection[];
  updatedAt: number;
}
