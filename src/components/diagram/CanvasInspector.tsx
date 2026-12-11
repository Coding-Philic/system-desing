import { ArrowLeftRight, Copy, Trash2, X } from 'lucide-react';
import type { DiagramEdge, DiagramNode, NodeKind, NodeStatus } from '@/types/scene';

interface CanvasInspectorProps {
  selectedNode?: DiagramNode;
  selectedEdge?: DiagramEdge;
  onUpdateNode: (id: string, patch: Partial<DiagramNode>) => void;
  onDuplicateNode: (id: string) => void;
  onDeleteNode: (id: string) => void;
  onUpdateEdge: (id: string, patch: Partial<DiagramEdge>) => void;
  onReverseEdge: (id: string) => void;
  onDeleteEdge: (id: string) => void;
  onClose: () => void;
}

const NODE_KINDS: { value: NodeKind; label: string }[] = [
  { value: 'server', label: 'Server / App' },
  { value: 'database', label: 'Database (3D Cylinder)' },
  { value: 'replica', label: 'Replica DB' },
  { value: 'cache', label: 'Cache / Redis' },
  { value: 'loadbalancer', label: 'Load Balancer' },
  { value: 'gateway', label: 'API Gateway' },
  { value: 'client', label: 'Laptop Client' },
  { value: 'browser', label: 'Browser' },
  { value: 'mobile', label: 'Mobile' },
  { value: 'queue', label: 'Queue / Conveyor' },
  { value: 'stream', label: 'Event Stream' },
  { value: 'dns', label: 'DNS Resolver' },
  { value: 'cdn', label: 'CDN Edge' },
  { value: 'storage', label: 'Object Storage' },
  { value: 'lock', label: 'Auth / Lock' },
  { value: 'registry', label: 'Registry' },
  { value: 'worker', label: 'Worker' },
  { value: 'service', label: 'Microservice' },
  { value: 'attacker', label: 'Attacker' },
];

const NODE_STATUSES: NodeStatus[] = [
  'healthy',
  'degraded',
  'overloaded',
  'down',
  'leader',
  'follower',
];

const EDGE_TONES: NonNullable<DiagramEdge['tone']>[] = [
  'default',
  'active',
  'success',
  'warn',
  'error',
];

export function CanvasInspector({
  selectedNode,
  selectedEdge,
  onUpdateNode,
  onDuplicateNode,
  onDeleteNode,
  onUpdateEdge,
  onReverseEdge,
  onDeleteEdge,
  onClose,
}: CanvasInspectorProps) {
  if (!selectedNode && !selectedEdge) return null;

  return (
    <div
      data-testid="canvas-inspector"
      className="border-t border-borderSubtle bg-surface/95 p-3 text-xs backdrop-blur-md"
    >
      {selectedNode && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-accent">
              Customize Node ({selectedNode.id})
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onDuplicateNode(selectedNode.id)}
                title="Duplicate node"
                className="rounded p-1 text-txtSecondary hover:bg-elevated hover:text-txtPrimary"
              >
                <Copy className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onDeleteNode(selectedNode.id)}
                title="Delete node"
                data-testid="delete-node-btn"
                className="rounded p-1 text-rose-400 hover:bg-rose-500/15"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close inspector"
                className="rounded p-1 text-txtSecondary hover:bg-elevated hover:text-txtPrimary"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
            <label className="space-y-1">
              <span className="block text-[10px] font-semibold uppercase text-txtSecondary">
                Label
              </span>
              <input
                type="text"
                data-testid="node-label-input"
                value={selectedNode.label}
                onChange={(e) =>
                  onUpdateNode(selectedNode.id, { label: e.target.value })
                }
                className="w-full rounded-lg border border-borderStrong bg-elevated px-2.5 py-1.5 text-xs text-txtPrimary focus:border-accent focus:outline-none"
              />
            </label>

            <label className="space-y-1">
              <span className="block text-[10px] font-semibold uppercase text-txtSecondary">
                Badge / Metric Tag
              </span>
              <input
                type="text"
                placeholder="e.g. CPU 42% • 5ms"
                value={selectedNode.subLabel ?? ''}
                onChange={(e) =>
                  onUpdateNode(selectedNode.id, {
                    subLabel: e.target.value || undefined,
                  })
                }
                className="w-full rounded-lg border border-borderStrong bg-elevated px-2.5 py-1.5 text-xs text-txtPrimary focus:border-accent focus:outline-none"
              />
            </label>

            <label className="space-y-1">
              <span className="block text-[10px] font-semibold uppercase text-txtSecondary">
                3D Component Type
              </span>
              <select
                data-testid="node-type-select"
                value={selectedNode.type}
                onChange={(e) =>
                  onUpdateNode(selectedNode.id, {
                    type: e.target.value as NodeKind,
                  })
                }
                className="w-full rounded-lg border border-borderStrong bg-elevated px-2 py-1.5 text-xs text-txtPrimary focus:border-accent focus:outline-none"
              >
                {NODE_KINDS.map((k) => (
                  <option key={k.value} value={k.value}>
                    {k.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1">
              <span className="block text-[10px] font-semibold uppercase text-txtSecondary">
                Status
              </span>
              <select
                value={selectedNode.status ?? 'healthy'}
                onChange={(e) =>
                  onUpdateNode(selectedNode.id, {
                    status: e.target.value as NodeStatus,
                  })
                }
                className="w-full rounded-lg border border-borderStrong bg-elevated px-2 py-1.5 text-xs text-txtPrimary focus:border-accent focus:outline-none"
              >
                {NODE_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </label>

            <div className="flex items-end gap-2">
              <label className="flex-1 space-y-1">
                <span className="flex justify-between text-[10px] font-semibold uppercase text-txtSecondary">
                  <span>Scale</span>
                  <span className="font-mono">{(selectedNode.scale ?? 1).toFixed(2)}x</span>
                </span>
                <input
                  type="range"
                  min={0.75}
                  max={1.45}
                  step={0.05}
                  value={selectedNode.scale ?? 1}
                  onChange={(e) =>
                    onUpdateNode(selectedNode.id, { scale: Number(e.target.value) })
                  }
                  className="w-full accent-accent"
                />
              </label>
              <button
                type="button"
                onClick={() =>
                  onUpdateNode(selectedNode.id, {
                    highlighted: !selectedNode.highlighted,
                  })
                }
                className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold ${
                  selectedNode.highlighted
                    ? 'border-accent bg-accent/15 text-accent'
                    : 'border-borderStrong bg-elevated text-txtSecondary'
                }`}
              >
                Glow
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedEdge && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-accent">
              Customize Edge ({selectedEdge.from} → {selectedEdge.to})
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onReverseEdge(selectedEdge.id)}
                title="Reverse arrow direction"
                className="inline-flex items-center gap-1 rounded px-2 py-1 text-txtSecondary hover:bg-elevated hover:text-txtPrimary"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" />
                <span>Flip</span>
              </button>
              <button
                type="button"
                onClick={() => onDeleteEdge(selectedEdge.id)}
                title="Delete edge"
                data-testid="delete-edge-btn"
                className="rounded p-1 text-rose-400 hover:bg-rose-500/15"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close inspector"
                className="rounded p-1 text-txtSecondary hover:bg-elevated hover:text-txtPrimary"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
            <label className="space-y-1">
              <span className="block text-[10px] font-semibold uppercase text-txtSecondary">
                Edge Label
              </span>
              <input
                type="text"
                data-testid="edge-label-input"
                placeholder="e.g. 15 ms • gRPC"
                value={selectedEdge.label ?? ''}
                onChange={(e) =>
                  onUpdateEdge(selectedEdge.id, {
                    label: e.target.value || undefined,
                  })
                }
                className="w-full rounded-lg border border-borderStrong bg-elevated px-2.5 py-1.5 text-xs text-txtPrimary focus:border-accent focus:outline-none"
              />
            </label>

            <label className="space-y-1">
              <span className="block text-[10px] font-semibold uppercase text-txtSecondary">
                Tone / Color
              </span>
              <select
                value={selectedEdge.tone ?? 'default'}
                onChange={(e) =>
                  onUpdateEdge(selectedEdge.id, {
                    tone: e.target.value as DiagramEdge['tone'],
                  })
                }
                className="w-full rounded-lg border border-borderStrong bg-elevated px-2 py-1.5 text-xs text-txtPrimary focus:border-accent focus:outline-none"
              >
                {EDGE_TONES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1">
              <span className="block text-[10px] font-semibold uppercase text-txtSecondary">
                Path Shape
              </span>
              <select
                value={selectedEdge.curve ?? 'curved'}
                onChange={(e) =>
                  onUpdateEdge(selectedEdge.id, {
                    curve: e.target.value as DiagramEdge['curve'],
                  })
                }
                className="w-full rounded-lg border border-borderStrong bg-elevated px-2 py-1.5 text-xs text-txtPrimary focus:border-accent focus:outline-none"
              >
                <option value="curved">Isometric / Curved</option>
                <option value="straight">Straight Line</option>
                <option value="orthogonal">Orthogonal Elbow</option>
              </select>
            </label>

            <label className="space-y-1">
              <span className="flex justify-between text-[10px] font-semibold uppercase text-txtSecondary">
                <span>Bend Offset</span>
                <span className="font-mono">{selectedEdge.curveOffset ?? 0}px</span>
              </span>
              <input
                type="range"
                min={-90}
                max={90}
                step={5}
                value={selectedEdge.curveOffset ?? 0}
                onChange={(e) =>
                  onUpdateEdge(selectedEdge.id, {
                    curve: 'curved',
                    curveOffset: Number(e.target.value),
                  })
                }
                className="mt-1.5 w-full accent-accent"
              />
            </label>

            <div className="flex flex-wrap items-end gap-1.5">
              <button
                type="button"
                onClick={() =>
                  onUpdateEdge(selectedEdge.id, { dashed: !selectedEdge.dashed })
                }
                className={`rounded-lg border px-2 py-1.5 text-[11px] font-semibold ${
                  selectedEdge.dashed
                    ? 'border-accent bg-accent/15 text-accent'
                    : 'border-borderStrong bg-elevated text-txtSecondary'
                }`}
              >
                Dashed
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdateEdge(selectedEdge.id, {
                    bidirectional: !selectedEdge.bidirectional,
                  })
                }
                className={`rounded-lg border px-2 py-1.5 text-[11px] font-semibold ${
                  selectedEdge.bidirectional
                    ? 'border-accent bg-accent/15 text-accent'
                    : 'border-borderStrong bg-elevated text-txtSecondary'
                }`}
              >
                2-Way
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdateEdge(selectedEdge.id, {
                    packet: selectedEdge.packet ? undefined : { color: 'req' },
                  })
                }
                className={`rounded-lg border px-2 py-1.5 text-[11px] font-semibold ${
                  selectedEdge.packet
                    ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-400'
                    : 'border-borderStrong bg-elevated text-txtSecondary'
                }`}
              >
                Packet
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
