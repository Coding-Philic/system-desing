import { Database, Layers } from 'lucide-react';
import { useState } from 'react';

export function BTreeVsLSMViz() {
  const [writes, setWrites] = useState(3);
  const [compactions, setCompactions] = useState(0);

  const memtableFill = writes % 4;
  const sstables = Math.floor(writes / 4);

  return (
    <div dir="ltr" className="rounded-xl border border-borderSubtle bg-surface p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-txtSecondary">
          Write Path Comparison: B-Tree Random I/O vs LSM Sequential Flush
        </h4>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setWrites((w) => w + 1)}
            className="rounded-lg bg-accent px-3 py-1.5 text-xs font-medium text-white hover:opacity-90"
          >
            Insert Key-Value ({writes})
          </button>
          {sstables >= 2 && (
            <button
              type="button"
              onClick={() => {
                setWrites((w) => Math.max(1, w - 4));
                setCompactions((c) => c + 1);
              }}
              className="rounded-lg border border-borderStrong bg-elevated px-3 py-1.5 text-xs font-medium text-txtPrimary hover:border-accent"
            >
              Run Compaction ({compactions})
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-borderSubtle bg-diagram p-3">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-sky-400">
            <Database className="h-3.5 w-3.5" />
            B-Tree Engine (In-Place Pages)
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {[0, 1, 2, 3].map((p) => (
              <div
                key={p}
                className={`rounded border p-1.5 text-center font-mono text-[10px] ${
                  writes % 4 === p
                    ? 'border-sky-400 bg-sky-500/20 text-sky-300'
                    : 'border-borderSubtle bg-surface text-txtSecondary'
                }`}
              >
                Page {p + 1}
              </div>
            ))}
          </div>
          <p className="mt-2 text-[11px] text-txtSecondary">
            Locates target leaf page & mutates in place (random disk I/O + occasional page splits).
          </p>
        </div>

        <div className="rounded-lg border border-borderSubtle bg-diagram p-3">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
            <Layers className="h-3.5 w-3.5" />
            LSM-Tree (WAL + MemTable → SSTables)
          </div>
          <div className="space-y-1.5 font-mono text-[10px]">
            <div className="flex items-center justify-between rounded border border-emerald-500/40 bg-emerald-500/10 px-2 py-1 text-emerald-400">
              <span>RAM MemTable</span>
              <span>{memtableFill}/4 entries</span>
            </div>
            <div className="flex flex-wrap gap-1">
              {Array.from({ length: Math.min(6, Math.max(1, sstables)) }).map((_, idx) => (
                <span
                  key={idx}
                  className="rounded border border-borderStrong bg-surface px-1.5 py-0.5 text-txtPrimary"
                >
                  SST-{idx + 1}
                </span>
              ))}
            </div>
          </div>
          <p className="mt-2 text-[11px] text-txtSecondary">
            Appends sequentially to WAL + MemTable, flushing immutable sorted SSTables.
          </p>
        </div>
      </div>
    </div>
  );
}
