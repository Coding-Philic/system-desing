import type { DiagramEdge, DiagramNode, LessonStepSpec } from '@/types/scene';

export interface SceneDiff {
  addedNodeIds: Set<string>;
  failedNodeIds: Set<string>;
  addedEdgeIds: Set<string>;
}

export function diffScenes(
  prev: LessonStepSpec | undefined,
  next: LessonStepSpec,
): SceneDiff {
  if (!prev) {
    return {
      addedNodeIds: new Set(next.nodes.map((n) => n.id)),
      failedNodeIds: new Set(
        next.nodes.filter((n) => n.status === 'down' || n.status === 'overloaded').map((n) => n.id),
      ),
      addedEdgeIds: new Set(next.edges.map((e) => e.id)),
    };
  }

  const prevNodes = new Map<string, DiagramNode>(prev.nodes.map((n) => [n.id, n]));
  const prevEdges = new Map<string, DiagramEdge>(prev.edges.map((e) => [e.id, e]));

  const addedNodeIds = new Set<string>();
  const failedNodeIds = new Set<string>();
  const addedEdgeIds = new Set<string>();

  for (const n of next.nodes) {
    const old = prevNodes.get(n.id);
    if (!old) {
      addedNodeIds.add(n.id);
    }
    if (
      (n.status === 'down' || n.status === 'overloaded') &&
      old?.status !== n.status
    ) {
      failedNodeIds.add(n.id);
    }
  }

  for (const e of next.edges) {
    if (!prevEdges.has(e.id)) {
      addedEdgeIds.add(e.id);
    }
  }

  return { addedNodeIds, failedNodeIds, addedEdgeIds };
}
