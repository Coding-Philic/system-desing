import { Minus, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';

const SAMPLE_KEYS = [
  { id: 'user:101', angle: 28 },
  { id: 'post:882', angle: 64 },
  { id: 'cart:19', angle: 112 },
  { id: 'feed:404', angle: 158 },
  { id: 'tok:77', angle: 205 },
  { id: 'img:512', angle: 254 },
  { id: 'sess:9', angle: 302 },
  { id: 'cfg:3', angle: 344 },
];

const SERVER_COLORS = ['#6366F1', '#34D399', '#F472B6', '#38BDF8', '#FBBF24'];

function polar(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

export function HashRingVisualizer() {
  const [serverCount, setServerCount] = useState(3);
  const [vnodesPerServer, setVnodesPerServer] = useState(2);

  const points = useMemo(() => {
    const out: { serverIdx: number; label: string; angle: number; color: string }[] = [];
    const baseAngles = [45, 165, 285, 108, 228];
    for (let s = 0; s < serverCount; s++) {
      for (let v = 0; v < vnodesPerServer; v++) {
        const angle = (baseAngles[s] + v * (137 / Math.max(1, vnodesPerServer)) + s * 17) % 360;
        out.push({
          serverIdx: s,
          label: v === 0 ? `S${s + 1}` : `S${s + 1}#${v + 1}`,
          angle,
          color: SERVER_COLORS[s % SERVER_COLORS.length],
        });
      }
    }
    return out.sort((a, b) => a.angle - b.angle);
  }, [serverCount, vnodesPerServer]);

  const keyAssignments = useMemo(() => {
    return SAMPLE_KEYS.map((k) => {
      const target = points.find((p) => p.angle >= k.angle) ?? points[0];
      return { ...k, target };
    });
  }, [points]);

  const counts = useMemo(() => {
    const map = Array.from({ length: serverCount }, () => 0);
    for (const k of keyAssignments) {
      if (k.target) map[k.target.serverIdx]++;
    }
    return map;
  }, [keyAssignments, serverCount]);

  return (
    <div dir="ltr" className="rounded-xl border border-borderSubtle bg-surface p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-txtSecondary">
            Consistent Hashing Ring Simulator
          </h4>
          <p className="text-xs text-txtSecondary">
            Add/remove servers or virtual nodes to observe clockwise key ownership.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 rounded-lg border border-borderSubtle bg-elevated px-2.5 py-1 text-xs">
            <span className="text-txtSecondary">Servers:</span>
            <button
              type="button"
              onClick={() => setServerCount((c) => Math.max(2, c - 1))}
              className="rounded p-0.5 hover:bg-surface"
              aria-label="Remove server"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="font-mono font-bold text-txtPrimary">{serverCount}</span>
            <button
              type="button"
              onClick={() => setServerCount((c) => Math.min(5, c + 1))}
              className="rounded p-0.5 hover:bg-surface"
              aria-label="Add server"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          <label className="flex items-center gap-2 rounded-lg border border-borderSubtle bg-elevated px-2.5 py-1 text-xs">
            <span className="text-txtSecondary">VNodes:</span>
            <input
              type="range"
              min={1}
              max={6}
              value={vnodesPerServer}
              onChange={(e) => setVnodesPerServer(Number(e.target.value))}
              className="w-20 accent-accent"
            />
            <span className="font-mono font-bold text-txtPrimary">{vnodesPerServer}</span>
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-2">
        <svg viewBox="0 0 260 260" className="mx-auto h-56 w-56">
          <circle
            cx={130}
            cy={130}
            r={92}
            fill="none"
            stroke="var(--border-strong)"
            strokeWidth={2}
            strokeDasharray="4 4"
          />
          {keyAssignments.map((k) => {
            const p = polar(130, 130, 92, k.angle);
            return (
              <g key={k.id}>
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={4.5}
                  fill={k.target?.color ?? '#94A3B8'}
                  stroke="var(--bg-surface)"
                  strokeWidth={1.5}
                />
              </g>
            );
          })}
          {points.map((pt, i) => {
            const p = polar(130, 130, 92, pt.angle);
            const lbl = polar(130, 130, 113, pt.angle);
            return (
              <g key={`${pt.label}-${i}`}>
                <rect
                  x={p.x - 6}
                  y={p.y - 6}
                  width={12}
                  height={12}
                  rx={3}
                  fill={pt.color}
                  stroke="var(--bg-surface)"
                  strokeWidth={1.5}
                />
                <text
                  x={lbl.x}
                  y={lbl.y + 3}
                  textAnchor="middle"
                  fontSize="9"
                  fontWeight="600"
                  fill={pt.color}
                  className="font-mono"
                >
                  {pt.label}
                </text>
              </g>
            );
          })}
          <text
            x={130}
            y={127}
            textAnchor="middle"
            fontSize="11"
            fontWeight="600"
            fill="var(--text-primary)"
          >
            Clockwise Walk →
          </text>
          <text
            x={130}
            y={143}
            textAnchor="middle"
            fontSize="10"
            fill="var(--text-secondary)"
            className="font-mono"
          >
            {points.length} ring points
          </text>
        </svg>

        <div className="space-y-2">
          <div className="text-xs font-semibold text-txtSecondary">
            Key Distribution ({SAMPLE_KEYS.length} sample keys):
          </div>
          {counts.map((count, idx) => (
            <div key={idx} className="space-y-1">
              <div className="flex justify-between font-mono text-xs">
                <span style={{ color: SERVER_COLORS[idx] }}>Server {idx + 1}</span>
                <span className="text-txtPrimary">
                  {count} keys ({Math.round((count / SAMPLE_KEYS.length) * 100)}%)
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-elevated">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${(count / SAMPLE_KEYS.length) * 100}%`,
                    backgroundColor: SERVER_COLORS[idx],
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
