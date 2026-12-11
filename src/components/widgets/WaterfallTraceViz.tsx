interface WaterfallTraceVizProps {
  mode?: 'request' | 'otel';
}

export function WaterfallTraceViz({ mode = 'request' }: WaterfallTraceVizProps) {
  const spans =
    mode === 'otel'
      ? [
          { name: 'API Gateway (root span)', start: 0, width: 100, ms: '448 ms', color: '#6366F1' },
          { name: 'AuthService.verifyJWT', start: 3, width: 10, ms: '12 ms', color: '#34D399' },
          { name: 'OrderService.create', start: 14, width: 84, ms: '425 ms', color: '#38BDF8' },
          { name: 'InventoryService.lockStock (N+1 SQL!)', start: 18, width: 72, ms: '390 ms', color: '#EF4444' },
          { name: 'StripePayment.charge', start: 91, width: 7, ms: '24 ms', color: '#FBBF24' },
        ]
      : [
          { name: 'DNS Resolution (UDP)', start: 0, width: 14, ms: '15 ms', color: '#818CF8' },
          { name: 'TCP 3-Way Handshake', start: 14, width: 16, ms: '18 ms', color: '#38BDF8' },
          { name: 'TLS 1.3 Handshake', start: 30, width: 20, ms: '22 ms', color: '#34D399' },
          { name: 'LB + App Logic', start: 50, width: 16, ms: '16 ms', color: '#FBBF24' },
          { name: 'Primary DB SQL Query', start: 66, width: 22, ms: '24 ms', color: '#F472B6' },
          { name: 'HTTP 200 Stream Back', start: 88, width: 12, ms: '17 ms', color: '#2DD4BF' },
        ];

  return (
    <div dir="ltr" className="rounded-xl border border-borderSubtle bg-surface p-4">
      <div className="mb-3 flex items-center justify-between">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-txtSecondary">
          {mode === 'otel'
            ? 'Distributed Trace Waterfall (TraceID: 8f91a2c4)'
            : 'Cumulative Request Latency Breakdown (~112 ms Total)'}
        </h4>
        <span className="font-mono text-xs text-txtSecondary">0 ms ────────── End</span>
      </div>

      <div className="space-y-2">
        {spans.map((sp) => (
          <div key={sp.name} className="grid grid-cols-12 items-center gap-2 text-xs">
            <div className="col-span-5 truncate font-medium text-txtPrimary">{sp.name}</div>
            <div className="col-span-5 h-4 rounded bg-diagram p-0.5">
              <div
                className="h-full rounded transition-all duration-300"
                style={{
                  marginLeft: `${sp.start}%`,
                  width: `${sp.width}%`,
                  backgroundColor: sp.color,
                }}
              />
            </div>
            <div className="col-span-2 text-right font-mono text-[11px] text-txtSecondary">
              {sp.ms}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
