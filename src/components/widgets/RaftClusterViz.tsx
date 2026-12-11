import { Skull, Vote } from 'lucide-react';
import { useState } from 'react';

interface RaftNode {
  id: number;
  role: 'Leader' | 'Follower' | 'Dead';
}

export function RaftClusterViz() {
  const [term, setTerm] = useState(3);
  const [nodes, setNodes] = useState<RaftNode[]>([
    { id: 1, role: 'Leader' },
    { id: 2, role: 'Follower' },
    { id: 3, role: 'Follower' },
    { id: 4, role: 'Follower' },
    { id: 5, role: 'Follower' },
  ]);

  const aliveCount = nodes.filter((n) => n.role !== 'Dead').length;
  const hasQuorum = aliveCount >= 3;
  const leader = nodes.find((n) => n.role === 'Leader');

  const killLeader = () => {
    setNodes((prev) =>
      prev.map((n) => (n.role === 'Leader' ? { ...n, role: 'Dead' } : n)),
    );
  };

  const triggerElection = () => {
    if (!hasQuorum) return;
    setTerm((t) => t + 1);
    setNodes((prev) => {
      const alive = prev.filter((n) => n.role !== 'Dead');
      const nextLeaderId = alive[Math.floor(Math.random() * alive.length)]?.id;
      return prev.map((n) =>
        n.role === 'Dead'
          ? n
          : { ...n, role: n.id === nextLeaderId ? 'Leader' : 'Follower' },
      );
    });
  };

  const restoreAll = () => {
    setTerm(1);
    setNodes([
      { id: 1, role: 'Leader' },
      { id: 2, role: 'Follower' },
      { id: 3, role: 'Follower' },
      { id: 4, role: 'Follower' },
      { id: 5, role: 'Follower' },
    ]);
  };

  return (
    <div dir="ltr" className="rounded-xl border border-borderSubtle bg-surface p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-txtSecondary">
            5-Node Raft Consensus Cluster (Quorum = 3/5)
          </h4>
          <div className="mt-0.5 font-mono text-xs text-txtPrimary">
            Term #{term} • Alive: {aliveCount}/5 •{' '}
            {hasQuorum
              ? leader
                ? `Leader: Node ${leader.id}`
                : 'No Leader — Ready to Elect'
              : 'NO QUORUM — Cluster Halted (CP Safety)'}
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {leader && (
            <button
              type="button"
              onClick={killLeader}
              className="inline-flex items-center gap-1 rounded-lg border border-rose-500/40 bg-rose-500/10 px-2.5 py-1 text-xs font-medium text-rose-400 hover:bg-rose-500/20"
            >
              <Skull className="h-3.5 w-3.5" />
              Kill Leader
            </button>
          )}
          <button
            type="button"
            disabled={!hasQuorum}
            onClick={triggerElection}
            className="inline-flex items-center gap-1 rounded-lg bg-accent px-2.5 py-1 text-xs font-medium text-white disabled:opacity-40"
          >
            <Vote className="h-3.5 w-3.5" />
            Elect New Leader
          </button>
          <button
            type="button"
            onClick={restoreAll}
            className="rounded-lg border border-borderSubtle bg-elevated px-2.5 py-1 text-xs text-txtSecondary hover:text-txtPrimary"
          >
            Restore 5 Nodes
          </button>
        </div>
      </div>

      <div className="grid grid-cols-5 gap-2">
        {nodes.map((n) => (
          <button
            key={n.id}
            type="button"
            onClick={() =>
              setNodes((prev) =>
                prev.map((x) =>
                  x.id === n.id
                    ? { ...x, role: x.role === 'Dead' ? 'Follower' : 'Dead' }
                    : x,
                ),
              )
            }
            className={`rounded-lg border p-2.5 text-center transition ${
              n.role === 'Leader'
                ? 'border-indigo-400 bg-indigo-500/15 text-indigo-300'
                : n.role === 'Dead'
                  ? 'border-rose-500/40 bg-rose-500/10 text-rose-400 opacity-70'
                  : 'border-borderSubtle bg-diagram text-txtPrimary'
            }`}
          >
            <div className="font-mono text-xs font-bold">Node {n.id}</div>
            <div className="mt-0.5 text-[11px]">{n.role}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
