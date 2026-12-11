import type { DiagramEdge, DiagramNode } from '@/types/scene';
import type { Point } from './pathGeometry';

export function projectIso(x: number, y: number): Point {
  const nx = x - 500;
  const ny = y - 280;
  return {
    x: Math.round(560 + nx * 0.68 + ny * 0.56),
    y: Math.round(330 - nx * 0.25 + ny * 0.72),
  };
}

export function unprojectIso(isoX: number, isoY: number): Point {
  const dx = isoX - 560;
  const dy = isoY - 330;
  const det = 0.68 * 0.72 - 0.56 * -0.25; // 0.6296
  const nx = (0.72 * dx - 0.56 * dy) / det;
  const ny = (0.25 * dx + 0.68 * dy) / det;
  return {
    x: Math.round(Math.min(960, Math.max(40, 500 + nx))),
    y: Math.round(Math.min(520, Math.max(40, 280 + ny))),
  };
}

export function clientToSvgPoint(
  svg: SVGSVGElement | null,
  clientX: number,
  clientY: number,
  viewBoxWidth: number,
  viewBoxHeight: number,
): Point {
  if (!svg) return { x: viewBoxWidth / 2, y: viewBoxHeight / 2 };
  if (typeof svg.getScreenCTM === 'function') {
    const ctm = svg.getScreenCTM();
    if (ctm) {
      const inv = ctm.inverse();
      return {
        x: clientX * inv.a + clientY * inv.c + inv.e,
        y: clientX * inv.b + clientY * inv.d + inv.f,
      };
    }
  }
  const rect = svg.getBoundingClientRect();
  const w = rect.width || viewBoxWidth;
  const h = rect.height || viewBoxHeight;
  return {
    x: ((clientX - rect.left) / w) * viewBoxWidth,
    y: ((clientY - rect.top) / h) * viewBoxHeight,
  };
}

export function projectZonePolygon(
  x: number,
  y: number,
  width: number,
  height: number,
): Point[] {
  return [
    projectIso(x, y),
    projectIso(x + width, y),
    projectIso(x + width, y + height),
    projectIso(x, y + height),
  ];
}

export interface IsoEdgeGeometry {
  pathD: string;
  labelPoint: Point;
  start: Point;
  end: Point;
}

function trimEndpoint(from: Point, to: Point, trimPx: number): Point {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  const clamped = Math.min(trimPx, len * 0.38);
  return {
    x: from.x + (dx / len) * clamped,
    y: from.y + (dy / len) * clamped,
  };
}

function getTrimRadius(kind: DiagramNode['type'], scale = 1): number {
  switch (kind) {
    case 'client':
    case 'browser':
    case 'mobile':
    case 'attacker':
      return 52 * scale;
    case 'database':
    case 'replica':
      return 44 * scale;
    case 'queue':
    case 'stream':
      return 54 * scale;
    default:
      return 48 * scale;
  }
}

export function computeIsoEdgeGeometry(
  edge: DiagramEdge,
  nodeMap: Map<string, DiagramNode>,
): IsoEdgeGeometry | null {
  const fromNode = nodeMap.get(edge.from);
  const toNode = nodeMap.get(edge.to);
  if (!fromNode || !toNode) return null;

  const pFrom = projectIso(fromNode.x, fromNode.y);
  const pTo = projectIso(toNode.x, toNode.y);

  const trimStart = getTrimRadius(fromNode.type, fromNode.scale ?? 1);
  const trimEnd = getTrimRadius(toNode.type, toNode.scale ?? 1);

  const dxOrig = toNode.x - fromNode.x;
  const dyOrig = toNode.y - fromNode.y;

  // Use crisp isometric grid elbow when nodes differ on both axes and curve isn't straight
  const useIsoElbow =
    edge.curve !== 'straight' &&
    Math.abs(dxOrig) > 35 &&
    Math.abs(dyOrig) > 35 &&
    !edge.curveOffset;

  if (useIsoElbow) {
    // Alternate elbow direction subtly if edge specifies curveOffset or orthogonal
    const elbow =
      edge.curve === 'orthogonal'
        ? projectIso(fromNode.x, toNode.y)
        : projectIso(toNode.x, fromNode.y);

    const start = trimEndpoint(pFrom, elbow, trimStart);
    const end = trimEndpoint(pTo, elbow, trimEnd);

    // Smooth rounded corner around the isometric elbow
    const v1x = start.x - elbow.x;
    const v1y = start.y - elbow.y;
    const v2x = end.x - elbow.x;
    const v2y = end.y - elbow.y;
    const l1 = Math.hypot(v1x, v1y) || 1;
    const l2 = Math.hypot(v2x, v2y) || 1;
    const r = Math.min(20, l1 * 0.35, l2 * 0.35);

    const c1 = { x: elbow.x + (v1x / l1) * r, y: elbow.y + (v1y / l1) * r };
    const c2 = { x: elbow.x + (v2x / l2) * r, y: elbow.y + (v2y / l2) * r };

    return {
      pathD: `M ${start.x} ${start.y} L ${c1.x} ${c1.y} Q ${elbow.x} ${elbow.y} ${c2.x} ${c2.y} L ${end.x} ${end.y}`,
      labelPoint: {
        x: (elbow.x + (start.x + end.x) / 2) / 2,
        y: (elbow.y + (start.y + end.y) / 2) / 2 - 12,
      },
      start,
      end,
    };
  }

  const start = trimEndpoint(pFrom, pTo, trimStart);
  const end = trimEndpoint(pTo, pFrom, trimEnd);

  if (edge.curve === 'straight' || (!edge.curveOffset && (Math.abs(dxOrig) <= 35 || Math.abs(dyOrig) <= 35))) {
    return {
      pathD: `M ${start.x} ${start.y} L ${end.x} ${end.y}`,
      labelPoint: { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 - 12 },
      start,
      end,
    };
  }

  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const dist = Math.hypot(dx, dy) || 1;
  const nx = -dy / dist;
  const ny = dx / dist;
  const offset = edge.curveOffset ?? 24;
  const ctrlX = (start.x + end.x) / 2 + nx * offset;
  const ctrlY = (start.y + end.y) / 2 + ny * offset;

  return {
    pathD: `M ${start.x} ${start.y} Q ${ctrlX} ${ctrlY} ${end.x} ${end.y}`,
    labelPoint: {
      x: 0.25 * start.x + 0.5 * ctrlX + 0.25 * end.x,
      y: 0.25 * start.y + 0.5 * ctrlY + 0.25 * end.y - 10,
    },
    start,
    end,
  };
}
