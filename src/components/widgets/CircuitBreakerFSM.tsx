import { RotateCcw } from 'lucide-react';
import { useState } from 'react';

type BreakerState = 'CLOSED' | 'OPEN' | 'HALF_OPEN';

export function CircuitBreakerFSM() {
  const [state, setState] = useState<BreakerState>('CLOSED');
  const [failures, setFailures] = useState(0);
  const [log, setLog] = useState('Healthy downstream — forwarding all requests normally.');

  const sendSuccess = () => {
    if (state === 'OPEN') {
      setLog('Circuit OPEN — failing fast in 0ms without calling downstream.');
      return;
    }
    setFailures(0);
    setState('CLOSED');
    setLog('200 OK — circuit CLOSED (failure counter reset to 0).');
  };

  const sendFailure = () => {
    if (state === 'OPEN') {
      setLog('Circuit OPEN — failing fast locally (downstream protected!).');
      return;
    }
    if (state === 'HALF_OPEN') {
      setState('OPEN');
      setLog('Canary probe failed -> tripped back to OPEN!');
      return;
    }
    const next = failures + 1;
    setFailures(next);
    if (next >= 3) {
      setState('OPEN');
      setLog('Failure threshold (3/3) reached -> Circuit tripped OPEN!');
    } else {
      setLog(`Downstream timeout (${next}/3 failures before tripping).`);
    }
  };

  const triggerCooldown = () => {
    setState('HALF_OPEN');
    setLog('Cooldown elapsed -> HALF-OPEN: sending limited canary probe.');
  };

  const reset = () => {
    setState('CLOSED');
    setFailures(0);
    setLog('Reset to CLOSED state.');
  };

  const pillClass = (s: BreakerState) => {
    const active = state === s;
    const base = 'rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold transition ';
    if (!active) return base + 'border-borderSubtle bg-diagram text-txtMuted opacity-60';
    if (s === 'CLOSED') return base + 'border-emerald-500 bg-emerald-500/15 text-emerald-400';
    if (s === 'OPEN') return base + 'border-rose-500 bg-rose-500/15 text-rose-400';
    return base + 'border-amber-500 bg-amber-500/15 text-amber-400';
  };

  return (
    <div dir="ltr" className="rounded-xl border border-borderSubtle bg-surface p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-txtSecondary">
          Interactive Circuit Breaker State Machine
        </h4>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={sendSuccess}
            className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-400 hover:bg-emerald-500/20"
          >
            Simulate OK Call
          </button>
          <button
            type="button"
            onClick={sendFailure}
            className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-2.5 py-1 text-xs font-medium text-rose-400 hover:bg-rose-500/20"
          >
            Simulate Timeout
          </button>
          {state === 'OPEN' && (
            <button
              type="button"
              onClick={triggerCooldown}
              className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-400 hover:bg-amber-500/20"
            >
              Expire Cooldown →
            </button>
          )}
          <button
            type="button"
            onClick={reset}
            aria-label="Reset circuit breaker"
            className="rounded-lg border border-borderSubtle bg-elevated p-1 text-txtSecondary hover:text-txtPrimary"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className={pillClass('CLOSED')}>CLOSED ({failures}/3)</span>
        <span className="text-txtMuted">→</span>
        <span className={pillClass('OPEN')}>OPEN (Fail-Fast)</span>
        <span className="text-txtMuted">→</span>
        <span className={pillClass('HALF_OPEN')}>HALF-OPEN (Probe)</span>
      </div>

      <div className="mt-3 rounded-lg bg-elevated px-3 py-2 font-mono text-xs text-txtPrimary">
        {log}
      </div>
    </div>
  );
}
