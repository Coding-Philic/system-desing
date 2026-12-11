import { useState } from 'react';

export function CapacityCalculator() {
  const [dauMillion, setDauMillion] = useState(10);
  const [actionsPerDay, setActionsPerDay] = useState(20);
  const [payloadKb, setPayloadKb] = useState(4);
  const [peakMultiplier, setPeakMultiplier] = useState(3);

  const dailyReqs = dauMillion * 1_000_000 * actionsPerDay;
  const avgQps = Math.round(dailyReqs / 100_000); // ~86,400 rounded to 10^5
  const peakQps = avgQps * peakMultiplier;
  const serversNeeded = Math.max(2, Math.ceil(peakQps / 1500));
  const dailyGb = (dailyReqs * payloadKb) / (1024 * 1024);
  const fiveYearTb = (dailyGb * 365 * 5) / 1024;
  const egressMbps = (peakQps * payloadKb * 8) / 1000;

  return (
    <div dir="ltr" className="rounded-xl border border-borderSubtle bg-surface p-4">
      <div className="mb-3">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-txtSecondary">
          Interactive Napkin Math Capacity Estimator
        </h4>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="rounded-lg border border-borderSubtle bg-elevated p-2.5 text-xs">
          <div className="flex justify-between">
            <span className="text-txtSecondary">DAU</span>
            <span className="font-mono font-bold text-txtPrimary">{dauMillion}M</span>
          </div>
          <input
            type="range"
            min={1}
            max={100}
            value={dauMillion}
            onChange={(e) => setDauMillion(Number(e.target.value))}
            className="mt-2 w-full accent-accent"
          />
        </label>

        <label className="rounded-lg border border-borderSubtle bg-elevated p-2.5 text-xs">
          <div className="flex justify-between">
            <span className="text-txtSecondary">Req / User / Day</span>
            <span className="font-mono font-bold text-txtPrimary">{actionsPerDay}</span>
          </div>
          <input
            type="range"
            min={2}
            max={100}
            value={actionsPerDay}
            onChange={(e) => setActionsPerDay(Number(e.target.value))}
            className="mt-2 w-full accent-accent"
          />
        </label>

        <label className="rounded-lg border border-borderSubtle bg-elevated p-2.5 text-xs">
          <div className="flex justify-between">
            <span className="text-txtSecondary">Avg Payload</span>
            <span className="font-mono font-bold text-txtPrimary">{payloadKb} KB</span>
          </div>
          <input
            type="range"
            min={1}
            max={50}
            value={payloadKb}
            onChange={(e) => setPayloadKb(Number(e.target.value))}
            className="mt-2 w-full accent-accent"
          />
        </label>

        <label className="rounded-lg border border-borderSubtle bg-elevated p-2.5 text-xs">
          <div className="flex justify-between">
            <span className="text-txtSecondary">Peak Factor</span>
            <span className="font-mono font-bold text-txtPrimary">{peakMultiplier}x</span>
          </div>
          <input
            type="range"
            min={1}
            max={6}
            value={peakMultiplier}
            onChange={(e) => setPeakMultiplier(Number(e.target.value))}
            className="mt-2 w-full accent-accent"
          />
        </label>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
        <div className="rounded-lg border border-borderSubtle bg-diagram p-2.5">
          <div className="text-[11px] text-txtSecondary">Avg QPS</div>
          <div className="mt-0.5 font-mono text-base font-bold text-indigo-400">
            {avgQps.toLocaleString()}
          </div>
        </div>
        <div className="rounded-lg border border-borderSubtle bg-diagram p-2.5">
          <div className="text-[11px] text-txtSecondary">Peak QPS</div>
          <div className="mt-0.5 font-mono text-base font-bold text-sky-400">
            {peakQps.toLocaleString()}
          </div>
        </div>
        <div className="rounded-lg border border-borderSubtle bg-diagram p-2.5">
          <div className="text-[11px] text-txtSecondary">App Servers</div>
          <div className="mt-0.5 font-mono text-base font-bold text-emerald-400">
            ~{serversNeeded} nodes
          </div>
        </div>
        <div className="rounded-lg border border-borderSubtle bg-diagram p-2.5">
          <div className="text-[11px] text-txtSecondary">5-Yr Storage</div>
          <div className="mt-0.5 font-mono text-base font-bold text-pink-400">
            {fiveYearTb.toFixed(1)} TB
          </div>
        </div>
        <div className="rounded-lg border border-borderSubtle bg-diagram p-2.5">
          <div className="text-[11px] text-txtSecondary">Peak Egress</div>
          <div className="mt-0.5 font-mono text-base font-bold text-amber-400">
            {egressMbps.toFixed(0)} Mbps
          </div>
        </div>
      </div>
    </div>
  );
}
