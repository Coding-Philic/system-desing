import type {
  DiagramEdge,
  DiagramNode,
  LessonStepSpec,
} from '@/types/scene';

export function node(
  id: string,
  type: DiagramNode['type'],
  x: number,
  y: number,
  label: string,
  extra?: Partial<Omit<DiagramNode, 'id' | 'type' | 'x' | 'y' | 'label'>>,
): DiagramNode {
  return { id, type, x, y, label, status: 'healthy', ...extra };
}

export function edge(
  id: string,
  from: string,
  to: string,
  extra?: Partial<Omit<DiagramEdge, 'id' | 'from' | 'to'>>,
): DiagramEdge {
  return { id, from, to, tone: 'default', ...extra };
}

export function step(spec: LessonStepSpec): LessonStepSpec {
  return spec;
}
