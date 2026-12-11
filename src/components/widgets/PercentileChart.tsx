import { useState } from 'react';

export function PercentileChart() {
  const [utilization, setUtilization] = useState(55);

  const p50 = Math.round(8 + utilization * 0.14);
  const p95 = Math.round(20 + Math.pow(utilization / 22, 3.1));
  const p99 = Math.round(35 + Math.pow(utilization / 17.5, 4.1));

  return (
    <div dir="ltr" className="rounded-xl border border-borderSubtle bg-surface p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-txtSecondary">
            Queueing Saturation & Tail Latency Simulator
          </h4>
          <p className="text-xs text-txtSecondary">
            Drag server CPU/thread utilization toward 100% to observe the P99 hockey-stick spike.
          </p>
        </div>
        <label className="flex items-center gap-2 rounded-lg border border-borderSubtle bg-elevated px-3 py-1.5 text-xs">
          <span className="text-txtSecondary">Utilization:</span>
          <input
            type="range"
            min={15}
            max={98}
            value={utilization}
            onChange={(e) => setUtilization(Number(e.target.value))}
            className="w-28 accent-accent"
          />
          <span className="font-mono font-bold text-txtPrimary">{utilization}%</span>
        </label>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-lg border border-borderSubtle bg-diagram p-3">
          <div className="text-xs text-txtSecondary">P50 (Median)</div>
          <div className="mt-1 font-mono text-lg font-bold text-emerald-400">{p50} ms</div>
        </div>
        <div className="rounded-lg border border-borderSubtle bg-diagram p-3">
          <div className="text-xs text-txtSecondary">P95 Latency</div>
          <div className="mt-1 font-mono text-lg font-bold text-amber-400">{p95} ms</div>
        </div>
        <div className="rounded-lg border border-borderSubtle bg-diagram p-3">
          <div className="text-xs text-txtSecondary">P99 (Tail)</div>
          <div
            className={`mt-1 font-mono text-lg font-bold ${
              p99 > 400 ? 'text-rose-400' : 'text-sky-400'
            }`}
          >
            {p99} ms
          </div>
        </div>
      </div>
    </div>
  );
}
