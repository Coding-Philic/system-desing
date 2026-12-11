import type { DiagramEdge, DiagramNode, PortSide } from '@/types/scene';

export interface Point {
  x: number;
  y: number;
}

const NODE_HALF_W = 54;
const NODE_HALF_H = 32;

function getPortPoint(node: DiagramNode, side: PortSide, target: Point): Point {
  const s = node.scale ?? 1;
  const hw = NODE_HALF_W * s;
  const hh = NODE_HALF_H * s;
  let resolved = side;
  if (resolved === 'auto') {
    const dx = target.x - node.x;
    const dy = target.y - node.y;
    if (Math.abs(dx) >= Math.abs(dy)) {
      resolved = dx >= 0 ? 'right' : 'left';
    } else {
      resolved = dy >= 0 ? 'bottom' : 'top';
    }
  }
  switch (resolved) {
    case 'top':
      return { x: node.x, y: node.y - hh };
    case 'bottom':
      return { x: node.x, y: node.y + hh };
    case 'left':
      return { x: node.x - hw, y: node.y };
    case 'right':
    default:
      return { x: node.x + hw, y: node.y };
  }
}

export interface EdgeGeometry {
  pathD: string;
  labelPoint: Point;
  start: Point;
  end: Point;
}

export function computeEdgeGeometry(
  edge: DiagramEdge,
  nodeMap: Map<string, DiagramNode>,
): EdgeGeometry | null {
  const fromNode = nodeMap.get(edge.from);
  const toNode = nodeMap.get(edge.to);
  if (!fromNode || !toNode) return null;

  const start = getPortPoint(fromNode, edge.fromPort ?? 'auto', {
    x: toNode.x,
    y: toNode.y,
  });
  const end = getPortPoint(toNode, edge.toPort ?? 'auto', {
    x: fromNode.x,
    y: fromNode.y,
  });

  const curve = edge.curve ?? 'curved';

  if (curve === 'straight') {
    return {
      pathD: `M ${start.x} ${start.y} L ${end.x} ${end.y}`,
      labelPoint: { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 - 10 },
      start,
      end,
    };
  }

  if (curve === 'orthogonal') {
    const midX = (start.x + end.x) / 2;
    return {
      pathD: `M ${start.x} ${start.y} L ${midX} ${start.y} L ${midX} ${end.y} L ${end.x} ${end.y}`,
      labelPoint: { x: midX, y: (start.y + end.y) / 2 - 8 },
      start,
      end,
    };
  }

  // Smooth quadratic bezier curve
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const dist = Math.hypot(dx, dy) || 1;
  const nx = -dy / dist;
  const ny = dx / dist;
  const offset = edge.curveOffset ?? (Math.abs(dy) < 25 ? -26 : 16);
  const ctrlX = (start.x + end.x) / 2 + nx * offset;
  const ctrlY = (start.y + end.y) / 2 + ny * offset;

  // Quadratic Bezier midpoint at t=0.5
  const midX = 0.25 * start.x + 0.5 * ctrlX + 0.25 * end.x;
  const midY = 0.25 * start.y + 0.5 * ctrlY + 0.25 * end.y;

  return {
    pathD: `M ${start.x} ${start.y} Q ${ctrlX} ${ctrlY} ${end.x} ${end.y}`,
    labelPoint: { x: midX, y: midY - 8 },
    start,
    end,
  };
}
