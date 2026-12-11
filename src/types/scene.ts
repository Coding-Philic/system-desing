export type NodeKind =
  | 'client'
  | 'browser'
  | 'mobile'
  | 'dns'
  | 'cdn'
  | 'loadbalancer'
  | 'gateway'
  | 'server'
  | 'worker'
  | 'database'
  | 'replica'
  | 'cache'
  | 'queue'
  | 'stream'
  | 'storage'
  | 'registry'
  | 'lock'
  | 'attacker'
  | 'service';

export type NodeStatus =
  | 'healthy'
  | 'degraded'
  | 'down'
  | 'overloaded'
  | 'leader'
  | 'follower';

export type PortSide = 'top' | 'right' | 'bottom' | 'left' | 'auto';

export interface DiagramZone {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
  tone?: 'neutral' | 'region' | 'shard' | 'danger' | 'success';
}

export interface DiagramNode {
  id: string;
  type: NodeKind;
  x: number; // Center X in 0..1000
  y: number; // Center Y in 0..560
  label: string;
  subLabel?: string;
  status?: NodeStatus;
  highlighted?: boolean;
  tooltip?: string;
  queueDepth?: number; // 0..100
  scale?: number; // Optional visual scaling (e.g., vertical scale-up)
}

export interface DiagramEdge {
  id: string;
  from: string;
  to: string;
  fromPort?: PortSide;
  toPort?: PortSide;
  label?: string;
  curve?: 'straight' | 'curved' | 'orthogonal';
  curveOffset?: number;
  dashed?: boolean;
  bidirectional?: boolean;
  tone?: 'default' | 'active' | 'error' | 'success' | 'warn';
  animate?: 'drawLine' | 'none';
  packet?: {
    label?: string;
    color?: 'req' | 'res' | 'err' | 'warn';
    loop?: boolean;
    reverse?: boolean;
  };
}

export interface DiagramMetric {
  label: string;
  value: string;
  tone?: 'neutral' | 'good' | 'warn' | 'bad';
}

export interface DiagramCallout {
  x: number;
  y: number;
  text: string;
  tone?: 'info' | 'warn' | 'danger' | 'success';
}

export type WidgetKind =
  | 'bit-field-strip'
  | 'hash-ring'
  | 'capacity-calculator'
  | 'percentile-chart'
  | 'token-bucket'
  | 'circuit-breaker'
  | 'btree-vs-lsm'
  | 'waterfall-trace'
  | 'raft-cluster';

export interface CustomWidgetConfig {
  kind: WidgetKind;
  props?: Record<string, unknown>;
}

export interface CodeSnippetSpec {
  language: string;
  title?: string;
  code: string;
}

export interface CalloutBox {
  type: 'tip' | 'warning' | 'tradeoff' | 'key';
  title: string;
  body: string;
}

export interface LessonStepSpec {
  step: number;
  title: string;
  summary: string;
  paragraphs: string[];
  bullets?: string[];
  callout?: CalloutBox;
  code?: CodeSnippetSpec;
  durationMs?: number;
  zones?: DiagramZone[];
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  metrics?: DiagramMetric[];
  callouts?: DiagramCallout[];
  customWidget?: CustomWidgetConfig;
}

export interface LessonContent {
  slug: string;
  viewBox?: string;
  defaultStepDurationMs?: number;
  steps: LessonStepSpec[];
}
