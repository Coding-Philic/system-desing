import {
  Activity,
  Bookmark,
  Cpu,
  Flame,
  FolderOpen,
  Gauge,
  Plus,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Trash2,
  Users,
  Wand2,
  Zap,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DiagramStage } from '@/components/diagram/DiagramStage';
import { isBuildIntentPrompt } from '@/engine/agentArchitect';
import { analyzeArchitecture } from '@/engine/architectureAnalyzer';
import {
  callGroqMentor,
  type GroqModelId,
  runArchitectAgent,
} from '@/services/groqMentor';
import { useStudioStore } from '@/store/studioStore';
import type { DiagramEdge, DiagramNode, NodeKind } from '@/types/scene';
import type { MentorMode, ReadWriteMix } from '@/types/studio';
import { AiMentorPanel } from './AiMentorPanel';

interface PaletteTemplate {
  kind: NodeKind;
  label: string;
  subLabel: string;
  tierX: number;
}

const COMPONENT_PALETTE: PaletteTemplate[] = [
  { kind: 'client', label: 'Client App', subLabel: 'Web / Desktop', tierX: 140 },
  { kind: 'mobile', label: 'Mobile Users', subLabel: 'iOS / Android', tierX: 150 },
  { kind: 'dns', label: 'Geo DNS', subLabel: 'Anycast Routing', tierX: 220 },
  { kind: 'cdn', label: 'Edge CDN', subLabel: 'Tiles & Static', tierX: 230 },
  { kind: 'loadbalancer', label: 'Load Balancer', subLabel: 'L7 Reverse Proxy', tierX: 330 },
  { kind: 'gateway', label: 'API Gateway', subLabel: 'Auth + WebSocket', tierX: 345 },
  { kind: 'lock', label: 'Rate Limiter', subLabel: 'Token Bucket', tierX: 350 },
  { kind: 'server', label: 'App Server', subLabel: 'Stateless API', tierX: 475 },
  { kind: 'service', label: 'Microservice', subLabel: 'Domain Logic', tierX: 485 },
  { kind: 'worker', label: 'Stream Worker', subLabel: 'Async Consumer', tierX: 635 },
  { kind: 'cache', label: 'Redis Cache', subLabel: 'In-Memory RAM', tierX: 635 },
  { kind: 'stream', label: 'Kafka Stream', subLabel: 'Distributed Log', tierX: 635 },
  { kind: 'queue', label: 'Message Queue', subLabel: 'Retry & DLQ', tierX: 635 },
  { kind: 'database', label: 'Primary DB', subLabel: 'Durable Storage', tierX: 845 },
  { kind: 'replica', label: 'Read Replica', subLabel: 'Read Scaling', tierX: 850 },
  { kind: 'storage', label: 'Object Storage', subLabel: 'S3 Media / Blobs', tierX: 845 },
  { kind: 'registry', label: 'Registry / ZK', subLabel: 'Service Discovery', tierX: 480 },
];

function formatCompact(n: number): string {
  if (n >= 1_000_000_000) {
    return `${(n / 1_000_000_000).toFixed(n % 1_000_000_000 === 0 ? 0 : 1)}B`;
  }
  if (n >= 1_000_000) {
    return `${(n / 1_000_000).toFixed(n % 1_000_000 === 0 ? 0 : 1)}M`;
  }
  if (n >= 1_000) {
    return `${(n / 1_000).toFixed(n % 1_000 === 0 ? 0 : 1)}K`;
  }
  return String(n);
}

export function SystemStudioPage() {
  const zones = useStudioStore((s) => s.zones);
  const nodes = useStudioStore((s) => s.nodes);
  const edges = useStudioStore((s) => s.edges);
  const traffic = useStudioStore((s) => s.traffic);
  const memory = useStudioStore((s) => s.memory);
  const mentorMode = useStudioStore((s) => s.mentorMode);
  const messages = useStudioStore((s) => s.messages);
  const lastAgentTrace = useStudioStore((s) => s.lastAgentTrace);
  const lastCapacityReport = useStudioStore((s) => s.lastCapacityReport);
  const groqApiKey = useStudioStore((s) => s.groqApiKey);
  const groqModel = useStudioStore((s) => s.groqModel);
  const savedProjects = useStudioStore((s) => s.savedProjects);

  const setScene = useStudioStore((s) => s.setScene);
  const setTraffic = useStudioStore((s) => s.setTraffic);
  const setGoalMemory = useStudioStore((s) => s.setGoalMemory);
  const setMentorMode = useStudioStore((s) => s.setMentorMode);
  const applyAgentDesign = useStudioStore((s) => s.applyAgentDesign);
  const addMessage = useStudioStore((s) => s.addMessage);
  const setGroqApiKey = useStudioStore((s) => s.setGroqApiKey);
  const setGroqModel = useStudioStore((s) => s.setGroqModel);
  const saveCurrentProject = useStudioStore((s) => s.saveCurrentProject);
  const loadProject = useStudioStore((s) => s.loadProject);
  const clearCanvas = useStudioStore((s) => s.clearCanvas);

  const [loadingReply, setLoadingReply] = useState(false);
  const [saveName, setSaveName] = useState('');
  const [savedDrawerOpen, setSavedDrawerOpen] = useState(false);
  const lastCriticalSigRef = useRef<string>('');

  const analysis = useMemo(
    () => analyzeArchitecture(nodes, edges, traffic, memory),
    [nodes, edges, traffic, memory],
  );

  // Merge transient stress simulation indicators into nodes sent to DiagramStage
  const displayNodes = useMemo(() => {
    if (!traffic.simulating) return nodes;
    return nodes.map((n) => {
      const stress = analysis.nodeStressMap[n.id];
      if (!stress) return n;
      return {
        ...n,
        status: stress.status,
        subLabel: stress.subLabel ?? n.subLabel,
      };
    });
  }, [nodes, traffic.simulating, analysis.nodeStressMap]);

  // Proactively push critical crash alerts into mentor log when they newly appear
  useEffect(() => {
    const criticalAlerts = analysis.alerts.filter((a) => a.severity === 'critical');
    const sig = criticalAlerts.map((a) => a.id).sort().join('|');
    if (!sig) {
      lastCriticalSigRef.current = '';
      return;
    }
    if (sig !== lastCriticalSigRef.current && nodes.length > 0) {
      lastCriticalSigRef.current = sig;
      const top = criticalAlerts[0];
      addMessage({
        role: 'alert',
        severity: 'critical',
        text: `ALERT — ${top.title}: ${top.diagnosis}\nInstruction: ${top.instruction}`,
      });
    }
  }, [analysis.alerts, nodes.length, addMessage]);

  const handleCanvasChange = useCallback(
    (nextNodes: DiagramNode[], nextEdges: DiagramEdge[]) => {
      const prevById = new Map(nodes.map((n) => [n.id, n]));
      const sanitizedNodes = nextNodes.map((n) => {
        const old = prevById.get(n.id);
        const stress = analysis.nodeStressMap[n.id];
        if (!traffic.simulating || !stress || !old) return n;
        return {
          ...n,
          status: n.status === stress.status ? old.status : n.status,
          subLabel: n.subLabel === stress.subLabel ? old.subLabel : n.subLabel,
        };
      });
      setScene(sanitizedNodes, nextEdges);
    },
    [nodes, traffic.simulating, analysis.nodeStressMap, setScene],
  );

  const handleAddComponent = (tpl: PaletteTemplate) => {
    const sameKindCount = nodes.filter((n) => n.type === tpl.kind).length;
    const nearbyTierCount = nodes.filter(
      (n) => Math.abs(n.x - tpl.tierX) < 95,
    ).length;

    const ySlots = [280, 175, 385, 130, 440];
    const y = ySlots[nearbyTierCount % ySlots.length];
    const x = Math.min(900, Math.max(100, tpl.tierX + (sameKindCount % 3) * 28));

    const label =
      sameKindCount > 0 ? `${tpl.label} ${sameKindCount + 1}` : tpl.label;

    const newNode: DiagramNode = {
      id: `studio-${tpl.kind}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      type: tpl.kind,
      label,
      subLabel: tpl.subLabel,
      x,
      y,
      status: 'healthy',
    };

    setScene([...nodes, newNode], edges);
  };

  const handleSetGoal = async (goalText: string) => {
    const updatedMemory = setGoalMemory(goalText);
    addMessage({
      role: 'user',
      text: `Goal: I want to design ${goalText}`,
    });

    setLoadingReply(true);
    try {
      const reply = await callGroqMentor({
        apiKey: groqApiKey,
        model: groqModel,
        memory: updatedMemory,
        nodes,
        edges,
        traffic,
        analysis: analyzeArchitecture(nodes, edges, traffic, updatedMemory),
        history: messages,
        userMessage: goalText,
        mode: 'goal-capture',
      });
      addMessage({ role: 'assistant', text: reply });
    } finally {
      setLoadingReply(false);
    }
  };

  const handleRunAgent = async (promptText: string) => {
    setMentorMode('agent');
    addMessage({
      role: 'user',
      text: `Agent Architect: ${promptText}`,
    });

    setLoadingReply(true);
    try {
      const design = await runArchitectAgent({
        apiKey: groqApiKey,
        model: groqModel,
        prompt: promptText,
        existingNodes: nodes,
        existingEdges: edges,
        history: messages,
      });

      applyAgentDesign(design);
      addMessage({
        role: 'assistant',
        text: `${design.explanation}\n\n• Deployed **${design.nodes.length} nodes**, **${design.edges.length} directed edges**, & **${design.zones.length} resilience zones** (${formatCompact(design.traffic.activeUsers)} users @ ${formatCompact(design.traffic.targetQps)} QPS)\n• Model / Engine: **${design.modelUsed}**`,
      });
    } finally {
      setLoadingReply(false);
    }
  };

  const handleSendChat = async (text: string) => {
    // When in Agent mode OR user explicitly asks to build/architect an end-to-end system, run the Autonomous Agent!
    if (mentorMode === 'agent' && isBuildIntentPrompt(text)) {
      await handleRunAgent(text);
      return;
    }
    if (isBuildIntentPrompt(text)) {
      await handleRunAgent(text);
      return;
    }

    addMessage({ role: 'user', text });
    setLoadingReply(true);
    try {
      const reply = await callGroqMentor({
        apiKey: groqApiKey,
        model: groqModel,
        memory,
        nodes,
        edges,
        traffic,
        analysis,
        history: messages,
        userMessage: text,
        mode: 'chat',
      });
      addMessage({ role: 'assistant', text: reply });
    } finally {
      setLoadingReply(false);
    }
  };

  const handleReviewNow = () => {
    addMessage({ role: 'user', text: 'Review my current architecture for bottlenecks and missing services.' });
    setLoadingReply(true);
    void callGroqMentor({
      apiKey: groqApiKey,
      model: groqModel,
      memory,
      nodes,
      edges,
      traffic,
      analysis,
      history: messages,
      userMessage: 'Review my current architecture for bottlenecks and missing services.',
      mode: 'chat',
    })
      .then((reply) => addMessage({ role: 'assistant', text: reply }))
      .finally(() => setLoadingReply(false));
  };

  const criticalAlert = analysis.alerts.find((a) => a.severity === 'critical');

  const syntheticStepSpec = useMemo(
    () => ({
      step: 1,
      title: memory.goalPrompt
        ? `${memory.goalPrompt} — Freeform Studio`
        : 'Custom System Architecture Canvas',
      summary:
        nodes.length === 0
          ? 'Drop components below OR ask the AI Agent to architect a billion-user system automatically.'
          : `${nodes.length} components · ${edges.length} connections · ${formatCompact(traffic.activeUsers)} users @ ${formatCompact(traffic.targetQps)} QPS`,
      paragraphs: [memory.domainSummary],
      zones,
      nodes,
      edges,
      callouts: [],
      metrics:
        nodes.length > 0
          ? [
              {
                label: 'Score',
                value: `${analysis.score}/100`,
                tone:
                  analysis.status === 'crashing'
                    ? ('bad' as const)
                    : analysis.status === 'degraded'
                      ? ('warn' as const)
                      : ('good' as const),
              },
              {
                label: 'Write QPS',
                value: formatCompact(analysis.effectiveWriteQps),
                tone: 'neutral' as const,
              },
              {
                label: 'Est. P99',
                value: `${analysis.estimatedP99Ms} ms`,
                tone:
                  analysis.estimatedP99Ms > 300
                    ? ('bad' as const)
                    : analysis.estimatedP99Ms > 120
                      ? ('warn' as const)
                      : ('good' as const),
              },
            ]
          : undefined,
    }),
    [
      memory.goalPrompt,
      memory.domainSummary,
      zones,
      nodes,
      edges,
      traffic.activeUsers,
      traffic.targetQps,
      analysis.score,
      analysis.status,
      analysis.effectiveWriteQps,
      analysis.estimatedP99Ms,
    ],
  );

  const statusBadge =
    analysis.status === 'crashing'
      ? { label: 'CRASH RISK', cls: 'bg-rose-500/15 text-rose-400 border-rose-500/40' }
      : analysis.status === 'degraded'
        ? { label: 'DEGRADED', cls: 'bg-amber-500/15 text-amber-400 border-amber-500/40' }
        : analysis.status === 'healthy'
          ? { label: 'HEALTHY', cls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/40' }
          : { label: 'EMPTY', cls: 'bg-elevated text-txtMuted border-borderSubtle' };

  return (
    <div
      data-testid="system-studio-page"
      className="mx-auto max-w-[1600px] space-y-4 px-4 py-4 sm:px-6"
    >
      {/* Top Workload & Scale Control Strip */}
      <section className="rounded-2xl border border-borderStrong bg-surface p-4 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-accent/15 px-2.5 py-0.5 text-[11px] font-semibold text-accent">
                <Sparkles className="h-3 w-3" />
                System Design Studio (2D + 3D)
              </span>
              <span
                data-testid="studio-status-badge"
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${statusBadge.cls}`}
              >
                <Activity className="h-3 w-3" />
                {statusBadge.label}
              </span>
              {analysis.status !== 'empty' && (
                <span className="rounded-full border border-borderSubtle bg-elevated px-2.5 py-0.5 font-mono text-[11px] font-semibold text-txtPrimary">
                  Score {analysis.score}/100 · P99 ~{analysis.estimatedP99Ms}ms
                </span>
              )}
            </div>
            <h1 className="mt-1 text-lg font-bold text-txtPrimary sm:text-xl">
              {memory.goalPrompt
                ? `Designing: ${memory.goalPrompt}`
                : 'Build Manually or Let the AI Agent Architect for Billions'}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="studio-quick-agent-netflix"
              disabled={loadingReply}
              onClick={() => void handleRunAgent('Build Netflix end-to-end for 2 billion users')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-400/50 bg-indigo-500/15 px-3 py-1.5 text-xs font-semibold text-accent transition hover:bg-indigo-500/25 disabled:opacity-50"
            >
              <Wand2 className="h-3.5 w-3.5" />
              Agent: Build Netflix (2B)
            </button>

            <button
              type="button"
              onClick={handleReviewNow}
              disabled={loadingReply}
              className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-3 py-1.5 text-xs font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Ask AI Review
            </button>

            <button
              type="button"
              onClick={() => setSavedDrawerOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-borderSubtle bg-elevated px-3 py-1.5 text-xs font-medium text-txtPrimary transition hover:border-accent"
            >
              <FolderOpen className="h-3.5 w-3.5" />
              Blueprints ({savedProjects.length})
            </button>

            {nodes.length > 0 && (
              <button
                type="button"
                data-testid="studio-clear-canvas"
                onClick={clearCanvas}
                className="inline-flex items-center gap-1 rounded-xl border border-borderSubtle bg-surface px-3 py-1.5 text-xs font-medium text-rose-400 transition hover:bg-rose-500/10"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Save / Load Blueprints Drawer */}
        {savedDrawerOpen && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-borderSubtle bg-base/60 p-3 text-xs">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                saveCurrentProject(saveName);
                setSaveName('');
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={saveName}
                onChange={(e) => setSaveName(e.target.value)}
                placeholder={memory.goalPrompt || 'Blueprint name...'}
                className="rounded-lg border border-borderStrong bg-surface px-2.5 py-1.5 text-xs text-txtPrimary placeholder:text-txtMuted"
              />
              <button
                type="submit"
                disabled={nodes.length === 0}
                className="inline-flex items-center gap-1 rounded-lg bg-accent px-3 py-1.5 font-semibold text-white disabled:opacity-40"
              >
                <Bookmark className="h-3.5 w-3.5" />
                Save Design
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-1.5">
              {savedProjects.length === 0 ? (
                <span className="text-txtMuted">No saved blueprints yet.</span>
              ) : (
                savedProjects.map((proj) => (
                  <button
                    key={proj.id}
                    type="button"
                    onClick={() => loadProject(proj.id)}
                    className="rounded-lg border border-borderSubtle bg-surface px-2.5 py-1 text-[11px] font-medium text-txtPrimary hover:border-accent"
                  >
                    {proj.name} ({proj.nodes.length} nodes)
                  </button>
                ))
              )}
            </div>
          </div>
        )}

        {/* Scale Controls: Users (up to 3B!), Throughput QPS (up to 3M!), Read/Write Mix, Pattern */}
        <div className="grid grid-cols-1 gap-3 border-t border-borderSubtle pt-3 md:grid-cols-2 xl:grid-cols-4">
          {/* Active Users (DAU up to 3B) */}
          <div className="rounded-xl border border-borderSubtle bg-base/50 px-3 py-2 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-txtPrimary">
                <Users className="h-3.5 w-3.5 text-accent" />
                Number of Users
              </span>
              <span
                data-testid="studio-users-value"
                className="font-mono font-bold text-accent"
              >
                {formatCompact(traffic.activeUsers)}
              </span>
            </div>
            <input
              type="range"
              data-testid="studio-users-slider"
              min={0}
              max={3_000_000_000}
              step={10_000}
              value={traffic.activeUsers}
              onChange={(e) =>
                setTraffic({ activeUsers: Number(e.target.value) })
              }
              className="w-full accent-indigo-500"
            />
            <div className="flex justify-between text-[10px] text-txtMuted">
              {[500_000, 50_000_000, 1_000_000_000, 2_500_000_000].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setTraffic({ activeUsers: v })}
                  className="hover:text-txtPrimary"
                >
                  {formatCompact(v)}
                </button>
              ))}
            </div>
          </div>

          {/* Throughput QPS (up to 3M QPS) */}
          <div className="rounded-xl border border-borderSubtle bg-base/50 px-3 py-2 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-txtPrimary">
                <Gauge className="h-3.5 w-3.5 text-amber-400" />
                Throughput (QPS)
              </span>
              <span
                data-testid="studio-qps-value"
                className="font-mono font-bold text-amber-400"
              >
                {traffic.targetQps.toLocaleString()} QPS
              </span>
            </div>
            <input
              type="range"
              data-testid="studio-qps-slider"
              min={0}
              max={3_000_000}
              step={500}
              value={traffic.targetQps}
              onChange={(e) =>
                setTraffic({ targetQps: Number(e.target.value) })
              }
              className="w-full accent-amber-500"
            />
            <div className="flex justify-between text-[10px] text-txtMuted">
              {[5_000, 25_000, 500_000, 2_000_000].map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setTraffic({ targetQps: q })}
                  className="hover:text-txtPrimary"
                >
                  {formatCompact(q)}
                </button>
              ))}
            </div>
          </div>

          {/* Read / Write Mix */}
          <div className="rounded-xl border border-borderSubtle bg-base/50 px-3 py-2 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-txtPrimary">
                <Cpu className="h-3.5 w-3.5 text-sky-400" />
                Workload Mix
              </span>
              <span className="font-mono text-[10px] text-txtSecondary">
                {formatCompact(analysis.effectiveReadQps)}R /{' '}
                {formatCompact(analysis.effectiveWriteQps)}W
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1">
              {(
                [
                  { id: 'read-heavy', label: 'Read Heavy' },
                  { id: 'balanced', label: 'Balanced' },
                  { id: 'write-heavy', label: 'Write Heavy' },
                ] as { id: ReadWriteMix; label: string }[]
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  data-testid={`studio-mix-${m.id}`}
                  onClick={() => setTraffic({ readWriteMix: m.id })}
                  className={`rounded-lg px-2 py-1.5 text-[11px] font-semibold transition ${
                    traffic.readWriteMix === m.id
                      ? 'bg-accent text-white'
                      : 'border border-borderSubtle bg-surface text-txtSecondary hover:text-txtPrimary'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Spike & Live Stress Overlay */}
          <div className="rounded-xl border border-borderSubtle bg-base/50 px-3 py-2 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-txtPrimary">
                <Flame className="h-3.5 w-3.5 text-rose-400" />
                Load Pattern & Stress
              </span>
              <span className="text-[10px] text-txtSecondary">
                {traffic.pattern === 'spike' ? '3x Burst' : 'Steady'}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                data-testid="studio-pattern-spike"
                onClick={() =>
                  setTraffic({
                    pattern: traffic.pattern === 'spike' ? 'steady' : 'spike',
                  })
                }
                className={`inline-flex items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-semibold transition ${
                  traffic.pattern === 'spike'
                    ? 'bg-rose-500 text-white'
                    : 'border border-borderSubtle bg-surface text-txtSecondary hover:text-txtPrimary'
                }`}
              >
                <Zap className="h-3 w-3" />
                {traffic.pattern === 'spike' ? 'Spike: ON (3x)' : 'Traffic Spike'}
              </button>

              <button
                type="button"
                onClick={() => setTraffic({ simulating: !traffic.simulating })}
                className={`rounded-lg px-2 py-1.5 text-[11px] font-semibold transition ${
                  traffic.simulating
                    ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-400'
                    : 'border border-borderSubtle bg-surface text-txtSecondary'
                }`}
              >
                {traffic.simulating ? 'Live Crash FX: ON' : 'Crash FX: OFF'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Split Workspace: Canvas + Component Dock (left) & Groq AI Architect (right) */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_410px]">
        <div className="space-y-3 min-w-0">
          {/* Component Quick-Drop Palette */}
          <div className="rounded-2xl border border-borderStrong bg-surface px-3.5 py-2.5 shadow-sm">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-txtPrimary">
                Add or Customize Components on Canvas
              </span>
              <span className="text-[11px] text-txtMuted">
                Click any element to place it, drag 3D/2D nodes, pull arrows to connect, click arrows to flip direction
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {COMPONENT_PALETTE.map((item) => (
                <button
                  key={item.kind}
                  type="button"
                  data-testid={`studio-add-${item.kind}`}
                  onClick={() => handleAddComponent(item)}
                  className="inline-flex items-center gap-1 rounded-lg border border-borderSubtle bg-elevated px-2.5 py-1 text-[11px] font-medium text-txtPrimary transition hover:border-accent hover:bg-accent/10"
                  title={`Add ${item.label} (${item.subLabel})`}
                >
                  <Plus className="h-3 w-3 text-accent" />
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Live Critical Alert Strip above Diagram */}
          {criticalAlert && (
            <div
              role="alert"
              data-testid="studio-critical-banner"
              className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-rose-500/50 bg-rose-500/10 px-4 py-3 text-xs text-txtPrimary"
            >
              <div className="flex items-start gap-2.5">
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
                <div className="space-y-0.5">
                  <div className="font-bold text-rose-300">
                    {criticalAlert.title}
                  </div>
                  <p className="text-txtSecondary">{criticalAlert.diagnosis}</p>
                  <p className="font-semibold text-txtPrimary">
                    Fix: {criticalAlert.instruction}
                  </p>
                </div>
              </div>
              {nodes.length > 0 && (
                <button
                  type="button"
                  onClick={clearCanvas}
                  className="inline-flex items-center gap-1 rounded-lg border border-rose-500/40 bg-rose-500/10 px-2.5 py-1 text-[11px] font-medium text-rose-300 hover:bg-rose-500/20"
                >
                  <Trash2 className="h-3 w-3" />
                  Reset Canvas
                </button>
              )}
            </div>
          )}

          {/* Shared 3D Isometric / 2D Interactive Diagram Stage */}
          <DiagramStage
            lessonSlug="studio-freeform"
            lessonTitle={
              memory.goalPrompt
                ? `Studio: ${memory.goalPrompt}`
                : 'System Design Studio'
            }
            stepSpec={syntheticStepSpec}
            accentColor="#6366F1"
            interactive={true}
            controlledScene={{
              nodes: displayNodes,
              edges,
              onChange: handleCanvasChange,
              onReset: clearCanvas,
              hasCustomEdits: nodes.length > 0 || edges.length > 0,
            }}
            emptyHint="Switch to AI Agent (Auto-Build) to generate a complete Netflix / Uber billion-user system, or build node-by-node in Coach Mode!"
            stageHeightClass="h-[540px] sm:h-[600px]"
          />
        </div>

        {/* Right Sticky Groq AI Mentor / Agent Panel */}
        <div className="xl:sticky xl:top-20 xl:h-[calc(100vh-6.5rem)]">
          <AiMentorPanel
            memory={memory}
            mentorMode={mentorMode}
            analysis={analysis}
            messages={messages}
            lastAgentTrace={lastAgentTrace}
            lastCapacityReport={lastCapacityReport}
            groqApiKey={groqApiKey}
            groqModel={groqModel}
            loadingReply={loadingReply}
            onChangeMode={(m: MentorMode) => setMentorMode(m)}
            onSetGoal={(g) => void handleSetGoal(g)}
            onRunAgent={(p) => void handleRunAgent(p)}
            onSendChat={(t) => void handleSendChat(t)}
            onSetGroqApiKey={setGroqApiKey}
            onSetGroqModel={(m: GroqModelId) => setGroqModel(m)}
          />
        </div>
      </div>
    </div>
  );
}
