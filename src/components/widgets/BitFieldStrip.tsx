import { RefreshCw } from 'lucide-react';
import { useState } from 'react';

interface BitFieldStripProps {
  activeSegment?: 'all' | 'sign' | 'ts' | 'dc' | 'wk' | 'seq';
}

interface SnowflakeParts {
  timestampOffsetMs: number;
  datacenterId: number;
  workerId: number;
  sequence: number;
  idBigInt: string;
}

const CUSTOM_EPOCH = 1704067200000; // 2024-01-01T00:00:00Z

function makeSnowflake(dc = 3, wk = 11, seq = 42): SnowflakeParts {
  const ts = Math.max(1, Date.now() - CUSTOM_EPOCH);
  const id =
    (BigInt(ts) << 22n) |
    (BigInt(dc & 0x1f) << 17n) |
    (BigInt(wk & 0x1f) << 12n) |
    BigInt(seq & 0xfff);
  return {
    timestampOffsetMs: ts,
    datacenterId: dc & 0x1f,
    workerId: wk & 0x1f,
    sequence: seq & 0xfff,
    idBigInt: id.toString(),
  };
}

export function BitFieldStrip({ activeSegment = 'all' }: BitFieldStripProps) {
  const [selected, setSelected] = useState<string>(activeSegment);
  const [parts, setParts] = useState<SnowflakeParts>(() => makeSnowflake(3, 11, 42));

  const segments = [
    {
      id: 'sign',
      bits: 1,
      widthPct: 6,
      label: 'Sign',
      color: '#64748B',
      binary: '0',
      detail: 'Always 0 so the 64-bit signed integer stays strictly positive.',
    },
    {
      id: 'ts',
      bits: 41,
      widthPct: 44,
      label: 'Timestamp (ms)',
      color: '#6366F1',
      binary: parts.timestampOffsetMs.toString(2).padStart(41, '0').slice(-41),
      detail: `${parts.timestampOffsetMs.toLocaleString()} ms since epoch (~69.7 yr range, time-sortable).`,
    },
    {
      id: 'dc',
      bits: 5,
      widthPct: 14,
      label: 'Datacenter',
      color: '#34D399',
      binary: parts.datacenterId.toString(2).padStart(5, '0'),
      detail: `DC #${parts.datacenterId} (supports up to 32 datacenters: 0–31).`,
    },
    {
      id: 'wk',
      bits: 5,
      widthPct: 14,
      label: 'Worker',
      color: '#38BDF8',
      binary: parts.workerId.toString(2).padStart(5, '0'),
      detail: `Worker #${parts.workerId} (supports 32 workers per DC = 1,024 nodes total).`,
    },
    {
      id: 'seq',
      bits: 12,
      widthPct: 22,
      label: 'Sequence',
      color: '#F472B6',
      binary: parts.sequence.toString(2).padStart(12, '0'),
      detail: `Seq #${parts.sequence} (up to 4,096 unique IDs per ms per worker).`,
    },
  ];

  const regenerate = () => {
    const nextDc = Math.floor(Math.random() * 8) + 1;
    const nextWk = Math.floor(Math.random() * 16) + 1;
    const nextSeq = (parts.sequence + 1) % 4096;
    setParts(makeSnowflake(nextDc, nextWk, nextSeq));
  };

  const activeInfo = segments.find((s) => s.id === (selected === 'all' ? activeSegment : selected));

  return (
    <div dir="ltr" className="rounded-xl border border-borderSubtle bg-surface p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-txtSecondary">
            Interactive 64-Bit Snowflake Anatomy
          </span>
          <div className="mt-0.5 font-mono text-sm font-semibold text-txtPrimary">
            ID: {parts.idBigInt}
          </div>
        </div>
        <button
          type="button"
          onClick={regenerate}
          className="inline-flex items-center gap-1.5 rounded-lg border border-borderStrong bg-elevated px-3 py-1.5 text-xs font-medium text-txtPrimary transition hover:border-accent"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Generate Snowflake ID
        </button>
      </div>

      {/* Interactive 64-bit strip */}
      <div className="flex w-full overflow-hidden rounded-lg border border-borderStrong">
        {segments.map((seg) => {
          const isLit =
            activeSegment === 'all' ||
            selected === seg.id ||
            (selected === 'all' && activeSegment === seg.id);
          return (
            <button
              key={seg.id}
              type="button"
              onClick={() => setSelected(seg.id)}
              style={{
                width: `${seg.widthPct}%`,
                borderColor: seg.color,
                backgroundColor: isLit ? `${seg.color}24` : 'transparent',
              }}
              className="group flex flex-col items-center justify-center border-r border-borderSubtle px-1.5 py-2.5 text-center transition last:border-r-0 hover:bg-elevated"
            >
              <span
                className="text-[11px] font-semibold"
                style={{ color: seg.color }}
              >
                {seg.label}
              </span>
              <span className="mt-0.5 font-mono text-[10px] text-txtSecondary">
                {seg.bits}b
              </span>
              <span className="mt-1 hidden max-w-full truncate font-mono text-[10px] text-txtPrimary sm:block">
                {seg.binary.length > 14 ? `${seg.binary.slice(0, 12)}…` : seg.binary}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-3 rounded-lg bg-elevated px-3 py-2 text-xs text-txtSecondary">
        {activeInfo ? (
          <>
            <strong className="text-txtPrimary">{activeInfo.label} ({activeInfo.bits} bits):</strong>{' '}
            {activeInfo.detail}
          </>
        ) : (
          'Click any bit segment above to inspect its binary range and capacity limit.'
        )}
      </div>
    </div>
  );
}
