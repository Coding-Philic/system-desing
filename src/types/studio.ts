import type { DiagramEdge, DiagramNode, DiagramZone, NodeKind } from './scene';

export type SystemDomain =
  | 'maps'
  | 'uber'
  | 'translate'
  | 'meet'
  | 'chat'
  | 'feed'
  | 'video'
  | 'ecommerce'
  | 'custom';

export type MentorMode = 'coach' | 'agent';

export type GroqModelId =
  | 'openai/gpt-oss-120b'
  | 'qwen/qwen3.8-27b'
  | 'llama-3.3-70b-versatile'
  | 'openai/gpt-oss-20b'
  | 'llama-3.1-8b-instant';

export type ReadWriteMix = 'read-heavy' | 'balanced' | 'write-heavy';
export type TrafficPattern = 'steady' | 'spike';

export interface TrafficProfile {
  activeUsers: number;
  targetQps: number;
  readWriteMix: ReadWriteMix;
  pattern: TrafficPattern;
  simulating: boolean;
}

export interface ChecklistItem {
  id: string;
  label: string;
  kindHint: NodeKind;
  reason: string;
  satisfied: boolean;
}

export interface MentorMemory {
  goalPrompt: string;
  domain: SystemDomain;
  capturedAt: string | null;
  domainSummary: string;
}

export type AlertSeverity = 'critical' | 'warning' | 'info' | 'success';

export interface MentorAlert {
  id: string;
  severity: AlertSeverity;
  title: string;
  diagnosis: string;
  instruction: string;
  affectedNodeIds: string[];
  recommendedKind?: NodeKind;
}

export interface MentorMessage {
  id: string;
  role: 'user' | 'assistant' | 'alert';
  text: string;
  instruction?: string;
  severity?: AlertSeverity;
  timestamp: string;
}

export interface AnalysisResult {
  score: number;
  status: 'empty' | 'healthy' | 'degraded' | 'crashing';
  estimatedP99Ms: number;
  effectiveWriteQps: number;
  effectiveReadQps: number;
  alerts: MentorAlert[];
  checklist: ChecklistItem[];
  nodeStressMap: Record<string, { status: DiagramNode['status']; subLabel?: string }>;
}

export interface SavedStudioProject {
  id: string;
  name: string;
  goalPrompt: string;
  zones?: DiagramZone[];
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  traffic: TrafficProfile;
  updatedAt: string;
}

export interface AgentDesignResult {
  systemName: string;
  domain: SystemDomain;
  domainSummary: string;
  zones: DiagramZone[];
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  traffic: TrafficProfile;
  capacityReport: string[];
  verificationSteps: string[];
  explanation: string;
  modelUsed: string;
}
