export type SubstationNodeType =
  | 'incomer'
  | 'busbar'
  | 'breaker'
  | 'joint'
  | 'feeder'
  | 'transformer';

export type TelemetryBindingMode = 'primary_live' | 'standby_healthy';

export type SubstationTemplateKey =
  | 'single_busbar'
  | 'double_busbar'
  | 'ring_main'
  | 'blank';

export interface SubstationNode {
  id: string;
  type: SubstationNodeType;
  label: string;
  x: number;
  y: number;
  width?: number;
  ratedAmps?: number;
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
