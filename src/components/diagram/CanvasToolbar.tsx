import {
  Download,
  GitBranchPlus,
  MousePointer2,
  Plus,
  RotateCcw,
} from 'lucide-react';
import { useState } from 'react';
import type { NodeKind } from '@/types/scene';

export type StudioTool = 'select' | 'connect';

interface CanvasToolbarProps {
  tool: StudioTool;
  setTool: (tool: StudioTool) => void;
  hasCustomEdits: boolean;
  onAddNode: (kind: NodeKind, defaultLabel: string) => void;
  onResetCanvas: () => void;
  onExportSvg: () => void;
}

const QUICK_PALETTE: { kind: NodeKind; label: string; badge: string }[] = [
  { kind: 'server', label: 'App Server', badge: 'Compute' },
  { kind: 'database', label: 'Primary DB', badge: '3D Cylinder' },
  { kind: 'cache', label: 'Redis Cache', badge: 'RAM' },
  { kind: 'loadbalancer', label: 'Load Balancer', badge: 'L7 LB' },
  { kind: 'client', label: 'Client Laptop', badge: '3D User' },
  { kind: 'queue', label: 'Message Queue', badge: 'Buffer' },
  { kind: 'dns', label: 'DNS Resolver', badge: 'Lookup' },
  { kind: 'cdn', label: 'Edge CDN', badge: 'PoP' },
  { kind: 'lock', label: 'Auth / Lock', badge: 'Security' },
  { kind: 'storage', label: 'S3 Storage', badge: 'Blobs' },
];

export function CanvasToolbar({
  tool,
  setTool,
  hasCustomEdits,
  onAddNode,
  onResetCanvas,
  onExportSvg,
}: CanvasToolbarProps) {
  const [addOpen, setAddOpen] = useState(false);

  return (
    <div className="relative flex flex-wrap items-center justify-between gap-2 border-t border-borderSubtle bg-surface/90 px-3 py-2 text-xs backdrop-blur-sm">
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          data-testid="tool-select"
          onClick={() => setTool('select')}
          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-medium transition ${
            tool === 'select'
              ? 'border-accent bg-accent/15 text-accent'
              : 'border-borderSubtle bg-elevated text-txtSecondary hover:text-txtPrimary'
          }`}
        >
          <MousePointer2 className="h-3.5 w-3.5" />
          <span>Drag / Edit</span>
        </button>

        <button
          type="button"
          data-testid="tool-connect"
          onClick={() => setTool(tool === 'connect' ? 'select' : 'connect')}
          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-medium transition ${
            tool === 'connect'
              ? 'border-accent bg-accent text-white'
              : 'border-borderSubtle bg-elevated text-txtSecondary hover:text-txtPrimary'
          }`}
        >
          <GitBranchPlus className="h-3.5 w-3.5" />
          <span>{tool === 'connect' ? 'Click Source -> Target' : 'Connect Edge'}</span>
        </button>

        <div className="relative">
          <button
            type="button"
            data-testid="add-node-trigger"
            onClick={() => setAddOpen((o) => !o)}
            className="inline-flex items-center gap-1 rounded-lg border border-borderSubtle bg-elevated px-2.5 py-1 font-medium text-txtPrimary transition hover:border-accent"
          >
            <Plus className="h-3.5 w-3.5 text-accent" />
            <span>Add 3D Node</span>
          </button>

          {addOpen && (
            <div className="absolute bottom-9 left-0 z-30 w-64 rounded-xl border border-borderStrong bg-surface p-2 shadow-2xl">
              <div className="mb-1.5 px-1 text-[10px] font-semibold uppercase tracking-wider text-txtMuted">
                Drop Component onto Canvas
              </div>
              <div className="grid grid-cols-2 gap-1">
                {QUICK_PALETTE.map((item) => (
                  <button
                    key={item.kind}
                    type="button"
                    data-testid={`palette-add-${item.kind}`}
                    onClick={() => {
                      onAddNode(item.kind, item.label);
                      setAddOpen(false);
                    }}
                    className="flex flex-col rounded-lg border border-borderSubtle bg-elevated/60 px-2 py-1.5 text-start transition hover:border-accent hover:bg-elevated"
                  >
                    <span className="text-[11px] font-semibold text-txtPrimary">
                      {item.label}
                    </span>
                    <span className="font-mono text-[9.5px] text-txtMuted">
                      {item.badge}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        {hasCustomEdits && (
          <button
            type="button"
            data-testid="reset-canvas-btn"
            onClick={onResetCanvas}
            className="inline-flex items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-400 hover:bg-amber-500/20"
          >
            <RotateCcw className="h-3 w-3" />
            Reset Layout
          </button>
        )}

        <button
          type="button"
          onClick={onExportSvg}
          title="Download current diagram as SVG"
          className="inline-flex items-center gap-1 rounded-lg border border-borderSubtle bg-elevated px-2.5 py-1 text-[11px] font-medium text-txtSecondary hover:border-borderStrong hover:text-txtPrimary"
        >
          <Download className="h-3 w-3" />
          <span className="hidden sm:inline">Export SVG</span>
        </button>
      </div>
    </div>
  );
}
