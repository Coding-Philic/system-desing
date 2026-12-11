import { Send, Zap } from 'lucide-react';
import { useEffect, useState } from 'react';

export function TokenBucketViz() {
  const CAPACITY = 8;
  const [tokens, setTokens] = useState(6);
  const [allowed, setAllowed] = useState(0);
  const [rejected, setRejected] = useState(0);
  const [lastStatus, setLastStatus] = useState<'200 OK' | '429 Too Many Requests' | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => {
      setTokens((t) => Math.min(CAPACITY, t + 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const sendRequests = (count: number) => {
    setTokens((prev) => {
      if (prev >= count) {
        setAllowed((a) => a + count);
        setLastStatus('200 OK');
        return prev - count;
      }
      const ok = prev;
      const drop = count - ok;
      setAllowed((a) => a + ok);
      setRejected((r) => r + drop);
      setLastStatus('429 Too Many Requests');
      return 0;
    });
  };

  return (
    <div dir="ltr" className="rounded-xl border border-borderSubtle bg-surface p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-txtSecondary">
            Interactive Token Bucket Limiter (Capacity: {CAPACITY}, Refill: 1/sec)
          </h4>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => sendRequests(1)}
            className="inline-flex items-center gap-1 rounded-lg border border-borderStrong bg-elevated px-3 py-1.5 text-xs font-medium text-txtPrimary hover:border-accent"
          >
            <Send className="h-3.5 w-3.5" />
            Send 1 Req
          </button>
          <button
            type="button"
            onClick={() => sendRequests(5)}
            className="inline-flex items-center gap-1 rounded-lg bg-accent px-3 py-1.5 text-xs font-medium text-white hover:opacity-90"
          >
            <Zap className="h-3.5 w-3.5" />
            Send 5x Burst
          </button>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex flex-1 gap-1.5 rounded-lg border border-borderSubtle bg-diagram p-2.5">
          {Array.from({ length: CAPACITY }).map((_, i) => (
            <div
              key={i}
              className={`h-7 flex-1 rounded transition-all duration-200 ${
                i < tokens
                  ? 'bg-emerald-500/80 shadow-sm shadow-emerald-500/30'
                  : 'border border-dashed border-borderStrong bg-transparent'
              }`}
            />
          ))}
        </div>
        <div className="space-y-0.5 font-mono text-xs">
          <div className="text-emerald-400">200 OK: {allowed}</div>
          <div className="text-rose-400">429 Drop: {rejected}</div>
          {lastStatus && (
            <div className={lastStatus.startsWith('200') ? 'text-emerald-400' : 'text-rose-400'}>
              Last: {lastStatus}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
