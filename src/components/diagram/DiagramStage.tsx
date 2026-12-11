import { AnimatePresence, motion } from 'framer-motion';
import { Box, Maximize2, Square, ZoomIn, ZoomOut } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { diffScenes } from '@/engine/diffScenes';
import {
  clientToSvgPoint,
  computeIsoEdgeGeometry,
  projectIso,
  projectZonePolygon,
  unprojectIso,
} from '@/engine/isometric';
import { computeEdgeGeometry } from '@/engine/pathGeometry';
import { makeCanvasKey, useCanvasStore } from '@/store/canvasStore';
import { usePlayerStore } from '@/store/playerStore';
import { usePreferencesStore } from '@/store/preferencesStore';
import type {
  DiagramEdge,
  DiagramNode,
  LessonStepSpec,
  NodeKind,
  NodeStatus,
} from '@/types/scene';
import { CanvasInspector } from './CanvasInspector';
import { CanvasToolbar, type StudioTool } from './CanvasToolbar';
import { IsometricNode } from './IsometricNode';
import { NodeIcon } from './NodeIcon';

export interface ControlledScene {
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  onChange: (nodes: DiagramNode[], edges: DiagramEdge[]) => void;
  onReset?: () => void;
  hasCustomEdits?: boolean;
}

interface DiagramStageProps {
  lessonSlug?: string;
  lessonTitle: string;
  stepSpec: LessonStepSpec;
  prevStepSpec?: LessonStepSpec;
  viewBox?: string;
  accentColor: string;
  interactive?: boolean;
  controlledScene?: ControlledScene;
  emptyHint?: string;
  stageHeightClass?: string;
}

const STATUS_COLOR: Record<NodeStatus, string> = {
  healthy: 'var(--status-healthy)',
  leader: '#818CF8',
  follower: '#38BDF8',
  degraded: 'var(--status-warn)',
  overloaded: 'var(--status-warn)',
  down: 'var(--status-error)',
};

const EDGE_TONE_COLOR_2D: Record<string, string> = {
  default: 'var(--border-strong)',
  active: 'var(--packet-req)',
  success: 'var(--status-healthy)',
  warn: 'var(--status-warn)',
  error: 'var(--status-error)',
};

const EDGE_TONE_COLOR_3D_LIGHT: Record<string, string> = {
  default: '#44403C',
  active: '#1C1917',
  success: '#1C1917',
  warn: '#B45309',
  error: '#DC2626',
};

const EDGE_TONE_COLOR_3D_DARK: Record<string, string> = {
  default: '#64748B',
  active: '#38BDF8',
  success: '#34D399',
  warn: '#FBBF24',
  error: '#F87171',
};

const PACKET_COLOR: Record<string, string> = {
  req: 'var(--packet-req)',
  res: 'var(--packet-res)',
  err: 'var(--packet-err)',
  warn: 'var(--packet-warn)',
};

type DragState =
  | {
    kind: 'node';
    nodeId: string;
    startClientX: number;
    startClientY: number;
    startSvgX: number;
    startSvgY: number;
    origScreenX: number;
    origScreenY: number;
    moved: boolean;
  }
  | {
    kind: 'edge-bend';
    edgeId: string;
    startClientY: number;
    startOffset: number;
    moved: boolean;
  }
  | {
    kind: 'connect-drag';
    fromNodeId: string;
    pointerX: number;
    pointerY: number;
  };

export function DiagramStage({
  lessonSlug = 'preview',
  lessonTitle,
  stepSpec,
  prevStepSpec,
  viewBox = '0 0 1000 560',
  accentColor,
  interactive = false,
  controlledScene,
  emptyHint,
  stageHeightClass = 'h-[360px] sm:h-[420px] lg:h-[460px]',
}: DiagramStageProps) {
  const zoom = usePlayerStore((s) => s.zoom);
  const setZoom = usePlayerStore((s) => s.setZoom);
  const viewMode = usePlayerStore((s) => s.viewMode);
  const setViewMode = usePlayerStore((s) => s.setViewMode);
  const hoveredNodeId = usePlayerStore((s) => s.hoveredNodeId);
  const setHoveredNodeId = usePlayerStore((s) => s.setHoveredNodeId);
  const theme = usePreferencesStore((s) => s.theme);
  const isDark = theme === 'dark';

  const canvasKey = makeCanvasKey(lessonSlug, stepSpec.step);
  const override = useCanvasStore((s) => s.overrides[canvasKey]);
  const setStepOverride = useCanvasStore((s) => s.setStepOverride);
  const resetStepOverride = useCanvasStore((s) => s.resetStepOverride);

  const svgRef = useRef<SVGSVGElement>(null);
  const [tool, setTool] = useState<StudioTool>('select');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  const [connectFromId, setConnectFromId] = useState<string | null>(null);
  const [pointerSvg, setPointerSvg] = useState<{ x: number; y: number } | null>(null);
  const [dragState, setDragState] = useState<DragState | null>(null);
  const dragRef = useRef<DragState | null>(null);

  // Live working copy during pointer drags so 60fps stays smooth
  const [draftScene, setDraftScene] = useState<{
    nodes: DiagramNode[];
    edges: DiagramEdge[];
  } | null>(null);
  const draftRef = useRef<{
    nodes: DiagramNode[];
    edges: DiagramEdge[];
  } | null>(null);

  // Reset transient selection when changing lessons or steps
  useEffect(() => {
    setSelectedNodeId(null);
    setSelectedEdgeId(null);
    setConnectFromId(null);
    dragRef.current = null;
    draftRef.current = null;
    setDragState(null);
    setDraftScene(null);
  }, [canvasKey]);

  const activeNodes =
    draftScene?.nodes ?? controlledScene?.nodes ?? override?.nodes ?? stepSpec.nodes;
  const activeEdges =
    draftScene?.edges ?? controlledScene?.edges ?? override?.edges ?? stepSpec.edges;

  const is3D = viewMode === '3d';
  const activeViewBox = is3D ? '0 0 1120 640' : viewBox;
  const vbWidth = is3D ? 1120 : 1000;
  const vbHeight = is3D ? 640 : 560;

  const edgeColors = is3D
    ? isDark
      ? EDGE_TONE_COLOR_3D_DARK
      : EDGE_TONE_COLOR_3D_LIGHT
    : EDGE_TONE_COLOR_2D;

  const diff = useMemo(
    () => diffScenes(prevStepSpec, stepSpec),
    [prevStepSpec, stepSpec],
  );

  const nodeMap = useMemo(
    () => new Map<string, DiagramNode>(activeNodes.map((n) => [n.id, n])),
    [activeNodes],
  );

  const projectedNodes = useMemo(() => {
    const mapped = activeNodes.map((n) => {
      const p = is3D ? projectIso(n.x, n.y) : { x: n.x, y: n.y };
      return { node: n, px: p.x, py: p.y };
    });
    if (is3D) {
      mapped.sort((a, b) => a.py - b.py);
    }
    return mapped;
  }, [activeNodes, is3D]);

  const commitScene = useCallback(
    (nextNodes: DiagramNode[], nextEdges: DiagramEdge[]) => {
      if (!interactive) return;
      if (controlledScene) {
        controlledScene.onChange(nextNodes, nextEdges);
      } else {
        setStepOverride(canvasKey, { nodes: nextNodes, edges: nextEdges });
      }
    },
    [interactive, controlledScene, setStepOverride, canvasKey],
  );

  const addCustomEdge = useCallback(
    (fromId: string, toId: string) => {
      if (fromId === toId) return;
      const newEdge: DiagramEdge = {
        id: `custom-edge-${Date.now()}`,
        from: fromId,
        to: toId,
        label: 'Custom Link',
        tone: 'active',
        curve: 'curved',
        packet: { color: 'req' },
      };
      const nextEdges = [...activeEdges, newEdge];
      commitScene(activeNodes, nextEdges);
      setSelectedNodeId(null);
      setSelectedEdgeId(newEdge.id);
      setConnectFromId(null);
      setTool('select');
    },
    [activeNodes, activeEdges, commitScene],
  );

  const handleNodePointerDown = (
    e: React.PointerEvent<SVGGElement>,
    targetNode: DiagramNode,
  ) => {
    if (!interactive) return;
    e.stopPropagation();

    if (tool === 'connect') {
      if (!connectFromId) {
        setConnectFromId(targetNode.id);
        setSelectedNodeId(targetNode.id);
        setSelectedEdgeId(null);
      } else {
        addCustomEdge(connectFromId, targetNode.id);
      }
      return;
    }

    const pt = clientToSvgPoint(svgRef.current, e.clientX, e.clientY, vbWidth, vbHeight);
    const screenPos = is3D
      ? projectIso(targetNode.x, targetNode.y)
      : { x: targetNode.x, y: targetNode.y };

    const initialDraft = { nodes: activeNodes, edges: activeEdges };
    const nextDrag: DragState = {
      kind: 'node',
      nodeId: targetNode.id,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startSvgX: pt.x,
      startSvgY: pt.y,
      origScreenX: screenPos.x,
      origScreenY: screenPos.y,
      moved: false,
    };
    draftRef.current = initialDraft;
    dragRef.current = nextDrag;
    setDraftScene(initialDraft);
    setDragState(nextDrag);
  };

  const handleStartConnectPort = (
    e: React.PointerEvent<SVGGElement>,
    fromNode: DiagramNode,
  ) => {
    if (!interactive) return;
    e.stopPropagation();
    const pt = clientToSvgPoint(svgRef.current, e.clientX, e.clientY, vbWidth, vbHeight);
    const nextDrag: DragState = {
      kind: 'connect-drag',
      fromNodeId: fromNode.id,
      pointerX: pt.x,
      pointerY: pt.y,
    };
    setConnectFromId(fromNode.id);
    dragRef.current = nextDrag;
    setDragState(nextDrag);
  };

  const handleSvgPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!interactive) return;
    const pt = clientToSvgPoint(svgRef.current, e.clientX, e.clientY, vbWidth, vbHeight);

    if (tool === 'connect' && connectFromId) {
      setPointerSvg(pt);
    }

    const activeDrag = dragRef.current;
    if (!activeDrag) return;

    if (activeDrag.kind === 'connect-drag') {
      const updated: DragState = { ...activeDrag, pointerX: pt.x, pointerY: pt.y };
      dragRef.current = updated;
      setDragState(updated);
      return;
    }

    if (activeDrag.kind === 'node') {
      const movedDist = Math.hypot(
        e.clientX - activeDrag.startClientX,
        e.clientY - activeDrag.startClientY,
      );
      const dx = pt.x - activeDrag.startSvgX;
      const dy = pt.y - activeDrag.startSvgY;
      const newScreenX = activeDrag.origScreenX + dx;
      const newScreenY = activeDrag.origScreenY + dy;

      const logical = is3D
        ? unprojectIso(newScreenX, newScreenY)
        : {
          x: Math.round(Math.min(940, Math.max(60, newScreenX))),
          y: Math.round(Math.min(500, Math.max(60, newScreenY))),
        };

      if (movedDist >= 4 && !activeDrag.moved) {
        const updated: DragState = { ...activeDrag, moved: true };
        dragRef.current = updated;
        setDragState(updated);
      }

      const base = draftRef.current ?? { nodes: activeNodes, edges: activeEdges };
      const nextDraft = {
        ...base,
        nodes: base.nodes.map((n) =>
          n.id === activeDrag.nodeId ? { ...n, x: logical.x, y: logical.y } : n,
        ),
      };
      draftRef.current = nextDraft;
      setDraftScene(nextDraft);
      return;
    }

    if (activeDrag.kind === 'edge-bend') {
      const dyPx = e.clientY - activeDrag.startClientY;
      const nextOffset = Math.max(
        -95,
        Math.min(95, Math.round(activeDrag.startOffset + dyPx * 0.7)),
      );
      const moved = Math.abs(dyPx) >= 3 || activeDrag.moved;
      if (moved !== activeDrag.moved) {
        const updated: DragState = { ...activeDrag, moved };
        dragRef.current = updated;
        setDragState(updated);
      }
      const base = draftRef.current ?? { nodes: activeNodes, edges: activeEdges };
      const nextDraft = {
        ...base,
        edges: base.edges.map((ed) =>
          ed.id === activeDrag.edgeId
            ? { ...ed, curve: 'curved' as const, curveOffset: nextOffset }
            : ed,
        ),
      };
      draftRef.current = nextDraft;
      setDraftScene(nextDraft);
    }
  };

  const handleSvgPointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!interactive) return;
    const activeDrag = dragRef.current;
    if (!activeDrag) return;

    const latestDraft = draftRef.current;
    dragRef.current = null;
    draftRef.current = null;

    if (activeDrag.kind === 'connect-drag') {
      const pt = clientToSvgPoint(svgRef.current, e.clientX, e.clientY, vbWidth, vbHeight);
      let target: DiagramNode | undefined;
      let bestDist = 62;
      for (const { node, px, py } of projectedNodes) {
        if (node.id === activeDrag.fromNodeId) continue;
        const d = Math.hypot(pt.x - px, pt.y - py);
        if (d < bestDist) {
          bestDist = d;
          target = node;
        }
      }
      if (target) {
        addCustomEdge(activeDrag.fromNodeId, target.id);
      } else {
        setConnectFromId(null);
      }
      setDragState(null);
      return;
    }

    if (activeDrag.kind === 'node') {
      if (!activeDrag.moved) {
        setSelectedNodeId(activeDrag.nodeId);
        setSelectedEdgeId(null);
      } else if (latestDraft) {
        commitScene(latestDraft.nodes, latestDraft.edges);
        setSelectedNodeId(activeDrag.nodeId);
        setSelectedEdgeId(null);
      }
      setDraftScene(null);
      setDragState(null);
      return;
    }

    if (activeDrag.kind === 'edge-bend') {
      if (activeDrag.moved && latestDraft) {
        commitScene(latestDraft.nodes, latestDraft.edges);
      }
      setSelectedEdgeId(activeDrag.edgeId);
      setSelectedNodeId(null);
      setDraftScene(null);
      setDragState(null);
    }
  };

  const handleUpdateNode = (id: string, patch: Partial<DiagramNode>) => {
    const nextNodes = activeNodes.map((n) => (n.id === id ? { ...n, ...patch } : n));
    commitScene(nextNodes, activeEdges);
  };

  const handleDuplicateNode = (id: string) => {
    const orig = nodeMap.get(id);
    if (!orig) return;
    const copy: DiagramNode = {
      ...orig,
      id: `${orig.id}-copy-${Date.now().toString().slice(-4)}`,
      x: Math.min(920, orig.x + 80),
      y: Math.min(480, orig.y + 70),
      label: `${orig.label} (2)`,
    };
    commitScene([...activeNodes, copy], activeEdges);
    setSelectedNodeId(copy.id);
    setSelectedEdgeId(null);
  };

  const handleDeleteNode = (id: string) => {
    const nextNodes = activeNodes.filter((n) => n.id !== id);
    const nextEdges = activeEdges.filter((e) => e.from !== id && e.to !== id);
    commitScene(nextNodes, nextEdges);
    setSelectedNodeId(null);
  };

  const handleUpdateEdge = (id: string, patch: Partial<DiagramEdge>) => {
    const nextEdges = activeEdges.map((ed) => (ed.id === id ? { ...ed, ...patch } : ed));
    commitScene(activeNodes, nextEdges);
  };

  const handleReverseEdge = (id: string) => {
    const nextEdges = activeEdges.map((ed) =>
      ed.id === id ? { ...ed, from: ed.to, to: ed.from } : ed,
    );
    commitScene(activeNodes, nextEdges);
  };

  const handleDeleteEdge = (id: string) => {
    const nextEdges = activeEdges.filter((ed) => ed.id !== id);
    commitScene(activeNodes, nextEdges);
    setSelectedEdgeId(null);
  };

  const handleAddNode = (kind: NodeKind, defaultLabel: string) => {
    const offset = (activeNodes.length % 5) * 35;
    const newNode: DiagramNode = {
      id: `custom-${kind}-${Date.now().toString().slice(-4)}`,
      type: kind,
      x: 420 + offset,
      y: 230 + offset,
      label: defaultLabel,
      status: 'healthy',
      highlighted: true,
    };
    commitScene([...activeNodes, newNode], activeEdges);
    setSelectedNodeId(newNode.id);
    setSelectedEdgeId(null);
    setTool('select');
  };

  const handleExportSvg = () => {
    if (!svgRef.current) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svgRef.current);
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${lessonSlug}-step-${stepSpec.step}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const hoveredNode = hoveredNodeId ? nodeMap.get(hoveredNodeId) : undefined;
  const selectedNode = selectedNodeId ? nodeMap.get(selectedNodeId) : undefined;
  const selectedEdge = selectedEdgeId
    ? activeEdges.find((e) => e.id === selectedEdgeId)
    : undefined;
  const isoPatternId = `iso-grid-${isDark ? 'dark' : 'light'}`;

  const connectSourcePoint = useMemo(() => {
    if (!connectFromId) return null;
    const src = nodeMap.get(connectFromId);
    if (!src) return null;
    return is3D ? projectIso(src.x, src.y) : { x: src.x, y: src.y };
  }, [connectFromId, nodeMap, is3D]);

  const activeRubberTarget =
    dragState?.kind === 'connect-drag'
      ? { x: dragState.pointerX, y: dragState.pointerY }
      : pointerSvg;

  return (
    <div
      dir="ltr"
      data-testid="diagram-stage"
      data-view-mode={viewMode}
      className={`${is3D ? 'bg-[var(--bg-diagram)]' : 'diagram-grid-bg'
        } relative w-full overflow-hidden rounded-xl border border-borderSubtle shadow-[var(--shadow-stage)]`}
    >
      {/* Top-Left Live Metrics / Telemetry Pills */}
      {stepSpec.metrics && stepSpec.metrics.length > 0 && (
        <div className="pointer-events-none absolute left-3 top-3 z-10 flex flex-wrap gap-2">
          {stepSpec.metrics.map((m, idx) => {
            const toneClass =
              m.tone === 'good'
                ? 'border-emerald-500/45 bg-emerald-500/12 text-emerald-500 dark:text-emerald-400'
                : m.tone === 'warn'
                  ? 'border-amber-500/45 bg-amber-500/12 text-amber-600 dark:text-amber-400'
                  : m.tone === 'bad'
                    ? 'border-rose-500/45 bg-rose-500/12 text-rose-600 dark:text-rose-400'
                    : 'border-borderStrong bg-surface/90 text-txtPrimary';
            return (
              <div
                key={`${m.label}-${idx}`}
                className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs shadow-sm backdrop-blur-sm ${toneClass}`}
              >
                <span className="font-medium opacity-85">{m.label}:</span>
                <span className="font-mono font-bold">{m.value}</span>
              </div>
            );
          })}
        </div>
      )}

      {/* Top-Right 3D/2D & Zoom Controls */}
      <div className="absolute right-3 top-3 z-10 flex items-center gap-1.5">
        <div className="flex items-center rounded-lg border border-borderSubtle bg-surface/95 p-0.5 shadow-sm backdrop-blur-sm">
          <button
            type="button"
            data-testid="mode-3d"
            onClick={() => setViewMode('3d')}
            className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold transition ${is3D
                ? 'bg-accent text-white shadow-sm'
                : 'text-txtSecondary hover:text-txtPrimary'
              }`}
          >
            <Box className="h-3 w-3" />
            3D
          </button>
          <button
            type="button"
            data-testid="mode-2d"
            onClick={() => setViewMode('2d')}
            className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold transition ${!is3D
                ? 'bg-accent text-white shadow-sm'
                : 'text-txtSecondary hover:text-txtPrimary'
              }`}
          >
            <Square className="h-3 w-3" />
            2D
          </button>
        </div>

        <div className="flex items-center gap-0.5 rounded-lg border border-borderSubtle bg-surface/95 p-1 shadow-sm backdrop-blur-sm">
          <button
            type="button"
            onClick={() => setZoom(zoom - 0.15)}
            aria-label="Zoom out diagram"
            className="rounded p-1 text-txtSecondary transition hover:bg-elevated hover:text-txtPrimary"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            aria-label="Reset diagram zoom"
            className="rounded px-1.5 py-0.5 font-mono text-[11px] text-txtSecondary transition hover:bg-elevated hover:text-txtPrimary"
          >
            {Math.round(zoom * 100)}%
          </button>
          <button
            type="button"
            onClick={() => setZoom(zoom + 0.15)}
            aria-label="Zoom in diagram"
            className="rounded p-1 text-txtSecondary transition hover:bg-elevated hover:text-txtPrimary"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            aria-label="Fit diagram"
            className="rounded p-1 text-txtSecondary transition hover:bg-elevated hover:text-txtPrimary"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Responsive Interactive SVG Canvas */}
      <div
        className={`relative flex w-full items-center justify-center overflow-hidden ${stageHeightClass}`}
      >
        {activeNodes.length === 0 && emptyHint && (
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center p-6">
            <div className="max-w-md rounded-2xl border border-dashed border-borderStrong bg-surface/85 p-5 text-center shadow-lg backdrop-blur-sm">
              <p className="text-sm font-semibold text-txtPrimary">{emptyHint}</p>
              <p className="mt-1 text-xs text-txtSecondary">
                Use the component dock above or click &ldquo;Add 3D Node&rdquo; below to place your first service.
              </p>
            </div>
          </div>
        )}
        <svg
          ref={svgRef}
          viewBox={activeViewBox}
          preserveAspectRatio="xMidYMid meet"
          onPointerMove={handleSvgPointerMove}
          onPointerUp={handleSvgPointerUp}
          onPointerDown={() => {
            if (!interactive) return;
            setSelectedNodeId(null);
            setSelectedEdgeId(null);
            if (tool === 'connect' && connectFromId) {
              setConnectFromId(null);
            }
          }}
          className="h-full w-full touch-none select-none transition-transform duration-200 ease-out"
          style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}
          role="img"
          aria-label={`${lessonTitle} — Step ${stepSpec.step}: ${stepSpec.title}`}
        >
          <defs>
            <pattern
              id={isoPatternId}
              width="64"
              height="36"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 0 18 L 32 0 L 64 18 L 32 36 Z"
                fill="none"
                stroke="var(--iso-grid)"
                strokeWidth="1"
              />
            </pattern>

            {Object.entries(edgeColors).map(([tone, color]) => (
              <marker
                key={tone}
                id={`arrow-${tone}-${viewMode}`}
                viewBox="0 0 10 10"
                refX="8.5"
                refY="5"
                markerWidth="6.5"
                markerHeight="6.5"
                orient="auto-start-reverse"
              >
                <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill={color} />
              </marker>
            ))}
          </defs>

          {is3D && (
            <rect
              x="0"
              y="0"
              width="1120"
              height="640"
              fill={`url(#${isoPatternId})`}
            />
          )}

          {/* 1. Zones Layer */}
          <AnimatePresence>
            {stepSpec.zones?.map((zone) => {
              const stroke =
                zone.tone === 'danger'
                  ? 'var(--status-error)'
                  : zone.tone === 'success'
                    ? 'var(--status-healthy)'
                    : zone.tone === 'region'
                      ? accentColor
                      : 'var(--zone-stroke)';

              if (is3D) {
                const pts = projectZonePolygon(zone.x, zone.y, zone.width, zone.height);
                const pointsStr = pts.map((p) => `${p.x},${p.y}`).join(' ');
                return (
                  <motion.g
                    key={zone.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <polygon
                      points={pointsStr}
                      fill="var(--zone-fill)"
                      stroke={stroke}
                      strokeWidth={1.6}
                      strokeDasharray="6 4"
                    />
                    <g transform={`translate(${pts[0].x + 14}, ${pts[0].y + 4})`}>
                      <rect
                        x={0}
                        y={-12}
                        width={Math.max(80, zone.label.length * 7.5 + 18)}
                        height={20}
                        rx={6}
                        fill="var(--bg-surface)"
                        stroke={stroke}
                        strokeWidth={1}
                      />
                      <text
                        x={9}
                        y={2}
                        fill="var(--text-primary)"
                        fontSize="11"
                        fontWeight="600"
                        className="select-none font-mono"
                      >
                        {zone.label}
                      </text>
                    </g>
                  </motion.g>
                );
              }

              return (
                <motion.g
                  key={zone.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <rect
                    x={zone.x}
                    y={zone.y}
                    width={zone.width}
                    height={zone.height}
                    rx={14}
                    fill="var(--zone-fill)"
                    stroke={stroke}
                    strokeWidth={1.5}
                    strokeDasharray="6 4"
                  />
                  <text
                    x={zone.x + 14}
                    y={zone.y + 22}
                    fill="var(--text-secondary)"
                    fontSize="12"
                    fontWeight="600"
                    className="select-none font-mono"
                  >
                    {zone.label}
                  </text>
                </motion.g>
              );
            })}
          </AnimatePresence>

          {/* 2. Edges, Bend Handles & Moving Packets Layer */}
          <AnimatePresence>
            {activeEdges.map((edge) => {
              const geom = is3D
                ? computeIsoEdgeGeometry(edge, nodeMap)
                : computeEdgeGeometry(edge, nodeMap);
              if (!geom) return null;
              const tone = edge.tone ?? 'default';
              const isEdgeSelected = interactive && selectedEdgeId === edge.id;
              const strokeColor = isEdgeSelected ? '#6366F1' : edgeColors[tone];
              const isNew = diff.addedEdgeIds.has(edge.id);

              return (
                <motion.g
                  key={edge.id}
                  data-testid={`diagram-edge-${edge.id}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  onPointerDown={(e) => {
                    if (!interactive) return;
                    e.stopPropagation();
                    setSelectedEdgeId(edge.id);
                    setSelectedNodeId(null);
                  }}
                  className={interactive ? 'cursor-pointer' : undefined}
                >
                  {/* Wide invisible hit target for easy edge selection */}
                  {interactive && (
                    <path
                      d={geom.pathD}
                      fill="none"
                      stroke="transparent"
                      strokeWidth={16}
                    />
                  )}

                  <motion.path
                    d={geom.pathD}
                    fill="none"
                    stroke={strokeColor}
                    strokeWidth={
                      isEdgeSelected
                        ? 3.2
                        : tone === 'active' || tone === 'error'
                          ? 2.2
                          : 1.8
                    }
                    strokeDasharray={edge.dashed ? '6 5' : undefined}
                    className={
                      edge.dashed && tone !== 'default' ? 'edge-flow-animated' : undefined
                    }
                    markerEnd={`url(#arrow-${tone}-${viewMode})`}
                    markerStart={
                      edge.bidirectional ? `url(#arrow-${tone}-${viewMode})` : undefined
                    }
                    initial={isNew && edge.animate !== 'none' ? { opacity: 0 } : false}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.3, ease: 'easeOut' }}
                  />

                  {edge.label && (
                    <g transform={`translate(${geom.labelPoint.x}, ${geom.labelPoint.y})`}>
                      <rect
                        x={-Math.max(36, edge.label.length * 3.8 + 12)}
                        y={-11}
                        width={Math.max(72, edge.label.length * 7.6 + 24)}
                        height={21}
                        rx={10.5}
                        fill="var(--bg-surface)"
                        stroke={
                          isEdgeSelected
                            ? '#6366F1'
                            : tone === 'error'
                              ? 'var(--status-error)'
                              : is3D
                                ? 'var(--iso-ink)'
                                : 'var(--border-subtle)'
                        }
                        strokeWidth={isEdgeSelected ? 1.8 : 1.3}
                      />
                      <text
                        textAnchor="middle"
                        y={3}
                        fill={
                          tone === 'error' ? 'var(--status-error)' : 'var(--text-primary)'
                        }
                        fontSize="10.5"
                        fontWeight="600"
                        className="select-none font-mono"
                      >
                        {edge.label}
                      </text>
                    </g>
                  )}

                  {/* Draggable Midpoint Bend Handle when Edge Selected */}
                  {isEdgeSelected && (
                    <g
                      transform={`translate(${geom.labelPoint.x}, ${geom.labelPoint.y + (edge.label ? 20 : 0)
                        })`}
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        const initialDraft = { nodes: activeNodes, edges: activeEdges };
                        const nextDrag: DragState = {
                          kind: 'edge-bend',
                          edgeId: edge.id,
                          startClientY: e.clientY,
                          startOffset: edge.curveOffset ?? 0,
                          moved: false,
                        };
                        draftRef.current = initialDraft;
                        dragRef.current = nextDrag;
                        setDraftScene(initialDraft);
                        setDragState(nextDrag);
                      }}
                      className="cursor-ns-resize"
                    >
                      <circle
                        r={8}
                        fill="#6366F1"
                        stroke="#FFFFFF"
                        strokeWidth={1.8}
                      />
                      <text
                        textAnchor="middle"
                        y={3.5}
                        fill="#FFFFFF"
                        fontSize="10"
                        fontWeight="700"
                      >
                        ↕
                      </text>
                    </g>
                  )}

                  {edge.packet && (
                    <g>
                      <circle
                        r={5.5}
                        fill={PACKET_COLOR[edge.packet.color ?? 'req']}
                        stroke="var(--bg-diagram)"
                        strokeWidth={1.6}
                      >
                        <animateMotion
                          dur="1.6s"
                          repeatCount={edge.packet.loop === false ? '1' : 'indefinite'}
                          keyPoints={edge.packet.reverse ? '1;0' : '0;1'}
                          keyTimes="0;1"
                          calcMode="linear"
                          path={geom.pathD}
                        />
                      </circle>
                    </g>
                  )}
                </motion.g>
              );
            })}
          </AnimatePresence>

          {/* Rubber-band preview line when drawing a new edge */}
          {connectSourcePoint && activeRubberTarget && (
            <line
              x1={connectSourcePoint.x}
              y1={connectSourcePoint.y}
              x2={activeRubberTarget.x}
              y2={activeRubberTarget.y}
              stroke="#6366F1"
              strokeWidth={2.2}
              strokeDasharray="6 4"
            />
          )}

          {/* 3. Nodes Layer (3D Isometric by default, or 2D Flat) */}
          <AnimatePresence>
            {projectedNodes.map(({ node, px, py }) => {
              const isAdded = diff.addedNodeIds.has(node.id);
              const isFailed = diff.failedNodeIds.has(node.id);
              const isDraggingThis =
                dragState?.kind === 'node' && dragState.nodeId === node.id;
              const isSelected = interactive && selectedNodeId === node.id;
              const isConnSource = interactive && connectFromId === node.id;

              if (is3D) {
                return (
                  <IsometricNode
                    key={node.id}
                    node={node}
                    isoX={px}
                    isoY={py}
                    isDark={isDark}
                    isAdded={isAdded}
                    isFailed={isFailed}
                    isSelected={isSelected}
                    isConnectingSource={isConnSource}
                    isDragging={isDraggingThis}
                    interactive={interactive}
                    accentColor={accentColor}
                    onPointerDown={(e) => handleNodePointerDown(e, node)}
                    onStartConnect={(e) => handleStartConnectPort(e, node)}
                    onHoverStart={() => setHoveredNodeId(node.id)}
                    onHoverEnd={() => setHoveredNodeId(null)}
                  />
                );
              }

              const s = node.scale ?? 1;
              const status = node.status ?? 'healthy';
              const statusColor = STATUS_COLOR[status];
              const borderStroke = isSelected
                ? '#6366F1'
                : node.highlighted
                  ? accentColor
                  : status === 'down'
                    ? 'var(--status-error)'
                    : status === 'overloaded' || status === 'degraded'
                      ? 'var(--status-warn)'
                      : 'var(--border-strong)';

              return (
                <motion.g
                  key={node.id}
                  data-testid={`flat-node-${node.id}`}
                  initial={
                    isAdded
                      ? { opacity: 0, scale: 0.78, x: node.x, y: node.y }
                      : { opacity: 1, scale: s, x: node.x, y: node.y }
                  }
                  animate={{ opacity: 1, scale: s, x: node.x, y: node.y }}
                  exit={{ opacity: 0, scale: 0.75 }}
                  transition={
                    isDraggingThis
                      ? { duration: 0 }
                      : { type: 'spring', stiffness: 280, damping: 26 }
                  }
                  onPointerDown={(e) => handleNodePointerDown(e, node)}
                  onMouseEnter={() => setHoveredNodeId(node.id)}
                  onMouseLeave={() => setHoveredNodeId(null)}
                  className={`${interactive ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'
                    } ${isFailed ? 'node-shake' : ''}`}
                >
                  {(node.highlighted || isSelected) && (
                    <rect
                      x={-61}
                      y={-38}
                      width={122}
                      height={76}
                      rx={14}
                      fill="none"
                      stroke={isSelected ? '#6366F1' : accentColor}
                      strokeWidth={2}
                      strokeDasharray={isSelected ? '5 3' : undefined}
                      opacity={isSelected ? 0.9 : 0.45}
                    />
                  )}
                  <rect
                    x={-55}
                    y={-32}
                    width={110}
                    height={64}
                    rx={11}
                    fill="var(--node-fill)"
                    stroke={borderStroke}
                    strokeWidth={node.highlighted || isSelected ? 2.2 : 1.5}
                  />
                  <circle
                    cx={42}
                    cy={-20}
                    r={4}
                    fill={statusColor}
                    className={
                      status === 'overloaded' || status === 'down'
                        ? 'status-pulse'
                        : undefined
                    }
                  />
                  <g transform="translate(0, -10)">
                    <NodeIcon
                      kind={node.type}
                      color={
                        status === 'down'
                          ? 'var(--status-error)'
                          : node.highlighted
                            ? accentColor
                            : 'var(--text-primary)'
                      }
                    />
                  </g>
                  <text
                    x={0}
                    y={15}
                    textAnchor="middle"
                    fill="var(--text-primary)"
                    fontSize="11.5"
                    fontWeight="600"
                    className="select-none"
                  >
                    {node.label.length > 18 ? `${node.label.slice(0, 16)}…` : node.label}
                  </text>
                  {node.subLabel && (
                    <text
                      x={0}
                      y={27}
                      textAnchor="middle"
                      fill={
                        status === 'down'
                          ? 'var(--status-error)'
                          : status === 'overloaded' || status === 'degraded'
                            ? 'var(--status-warn)'
                            : 'var(--text-secondary)'
                      }
                      fontSize="9.5"
                      className="select-none font-mono"
                    >
                      {node.subLabel}
                    </text>
                  )}
                </motion.g>
              );
            })}
          </AnimatePresence>

          {/* 4. Callouts Layer */}
          <AnimatePresence>
            {stepSpec.callouts?.map((c, idx) => {
              const pos = is3D ? projectIso(c.x, c.y) : { x: c.x, y: c.y };
              const bg =
                c.tone === 'danger'
                  ? 'rgba(239,68,68,0.16)'
                  : c.tone === 'warn'
                    ? 'rgba(245,158,11,0.16)'
                    : c.tone === 'success'
                      ? 'rgba(34,197,94,0.16)'
                      : 'var(--bg-surface)';
              const border =
                c.tone === 'danger'
                  ? 'var(--status-error)'
                  : c.tone === 'warn'
                    ? 'var(--status-warn)'
                    : c.tone === 'success'
                      ? 'var(--status-healthy)'
                      : accentColor;
              const boxW = Math.min(760, Math.max(240, c.text.length * 6.5 + 34));
              return (
                <motion.g
                  key={`callout-${stepSpec.step}-${idx}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transform={`translate(${pos.x}, ${Math.min(595, pos.y)})`}
                >
                  <rect
                    x={-boxW / 2}
                    y={-16}
                    width={boxW}
                    height={30}
                    rx={12}
                    fill={bg}
                    stroke={border}
                    strokeWidth={1.4}
                  />
                  <text
                    textAnchor="middle"
                    y={3}
                    fill="var(--text-primary)"
                    fontSize="11.5"
                    fontWeight="600"
                    className="select-none"
                  >
                    {c.text}
                  </text>
                </motion.g>
              );
            })}
          </AnimatePresence>
        </svg>

        {/* Hover Tooltip Bar */}
        {hoveredNode && !dragState && (
          <div className="pointer-events-none absolute bottom-3 left-3 z-10 rounded-lg border border-borderStrong bg-surface/95 px-3 py-1.5 text-xs shadow-lg backdrop-blur-sm">
            <span className="font-semibold text-txtPrimary">{hoveredNode.label}</span>
            {hoveredNode.subLabel && (
              <span className="ml-2 font-mono text-txtSecondary">
                • {hoveredNode.subLabel}
              </span>
            )}
            {interactive && (
              <span className="ml-2 text-txtMuted">(Drag to move • Click to edit)</span>
            )}
          </div>
        )}
      </div>

      {/* Interactive Node / Edge Inspector Panel */}
      {interactive && (selectedNode || selectedEdge) && (
        <CanvasInspector
          selectedNode={selectedNode}
          selectedEdge={selectedEdge}
          onUpdateNode={handleUpdateNode}
          onDuplicateNode={handleDuplicateNode}
          onDeleteNode={handleDeleteNode}
          onUpdateEdge={handleUpdateEdge}
          onReverseEdge={handleReverseEdge}
          onDeleteEdge={handleDeleteEdge}
          onClose={() => {
            setSelectedNodeId(null);
            setSelectedEdgeId(null);
          }}
        />
      )}

      {/* Interactive Studio Toolbar */}
      {interactive && (
        <CanvasToolbar
          tool={tool}
          setTool={(t) => {
            setTool(t);
            setConnectFromId(null);
          }}
          hasCustomEdits={
            controlledScene ? Boolean(controlledScene.hasCustomEdits) : Boolean(override)
          }
          onAddNode={handleAddNode}
          onResetCanvas={() => {
            if (controlledScene?.onReset) {
              controlledScene.onReset();
            } else {
              resetStepOverride(canvasKey);
            }
            setSelectedNodeId(null);
            setSelectedEdgeId(null);
            setConnectFromId(null);
          }}
          onExportSvg={handleExportSvg}
        />
      )}

      {/* Screen-Reader Accessibility Summary */}
      <div className="sr-only" aria-live="polite">
        {lessonTitle}, Step {stepSpec.step}: {stepSpec.title}. {stepSpec.summary}
      </div>
    </div>
  );
}
