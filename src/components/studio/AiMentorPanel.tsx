import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cpu,
  Info,
  KeyRound,
  Send,
  ShieldAlert,
  Sparkles,
  Target,
  Wand2,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { GROQ_MODEL_OPTIONS, type GroqModelId } from '@/services/groqMentor';
import type {
  AlertSeverity,
  AnalysisResult,
  MentorMemory,
  MentorMessage,
  MentorMode,
} from '@/types/studio';

interface AiMentorPanelProps {
  memory: MentorMemory;
  mentorMode: MentorMode;
  analysis: AnalysisResult;
  messages: MentorMessage[];
  lastAgentTrace: string[];
  lastCapacityReport: string[];
  groqApiKey: string;
  groqModel: GroqModelId;
  loadingReply: boolean;
  onChangeMode: (mode: MentorMode) => void;
  onSetGoal: (goalText: string) => void;
  onRunAgent: (promptText: string) => void;
  onSendChat: (text: string) => void;
  onSetGroqApiKey: (key: string) => void;
  onSetGroqModel: (model: GroqModelId) => void;
}

const COACH_QUICK_GOALS = ['Google Maps', 'Uber', 'Google Translate', 'Google Meet'];

const AGENT_QUICK_SYSTEMS = [
  'Netflix',
  'Uber',
  'WhatsApp',
  'Google Maps',
  'YouTube',
];

const QUICK_QUESTIONS = [
  'Review my architecture',
  'Build Netflix for billions of users',
  'Check arrow directions',
];

const SEVERITY_STYLE: Record<
  AlertSeverity,
  { wrapper: string; badge: string; label: string }
> = {
  critical: {
    wrapper: 'border-rose-500/50 bg-rose-500/10 text-rose-100',
    badge: 'bg-rose-500 text-white',
    label: 'MISTAKE · CRASH RISK',
  },
  warning: {
    wrapper: 'border-amber-500/45 bg-amber-500/10 text-amber-100',
    badge: 'bg-amber-500 text-slate-950',
    label: 'WARNING',
  },
  info: {
    wrapper: 'border-indigo-400/35 bg-indigo-500/10 text-txtPrimary',
    badge: 'bg-indigo-500 text-white',
    label: 'GUIDANCE',
  },
  success: {
    wrapper: 'border-emerald-500/45 bg-emerald-500/10 text-emerald-100',
    badge: 'bg-emerald-500 text-slate-950',
    label: 'HEALTHY',
  },
};

function SeverityIcon({ severity }: { severity: AlertSeverity }) {
  if (severity === 'critical') return <ShieldAlert className="h-4 w-4 text-rose-400 shrink-0" />;
  if (severity === 'warning') return <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0" />;
  if (severity === 'success') return <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />;
  return <Info className="h-4 w-4 text-indigo-400 shrink-0" />;
}

export function AiMentorPanel({
  memory,
  mentorMode,
  analysis,
  messages,
  lastAgentTrace,
  lastCapacityReport,
  groqApiKey,
  groqModel,
  loadingReply,
  onChangeMode,
  onSetGoal,
  onRunAgent,
  onSendChat,
  onSetGroqApiKey,
  onSetGroqModel,
}: AiMentorPanelProps) {
  const [goalDraft, setGoalDraft] = useState(memory.goalPrompt);
  const [agentDraft, setAgentDraft] = useState('');
  const [chatDraft, setChatDraft] = useState('');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [checklistOpen, setChecklistOpen] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const hasGroqKey = Boolean(groqApiKey.trim() || import.meta.env.VITE_GROQ_API_KEY?.trim());

  useEffect(() => {
    setGoalDraft(memory.goalPrompt);
  }, [memory.goalPrompt]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' });
  }, [messages.length, loadingReply]);

  const handleGoalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = goalDraft.trim();
    if (!cleaned) return;
    onSetGoal(cleaned);
  };

  const handleAgentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = agentDraft.trim();
    if (!cleaned || loadingReply) return;
    setAgentDraft('');
    onRunAgent(cleaned);
  };

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = chatDraft.trim();
    if (!cleaned || loadingReply) return;
    setChatDraft('');
    onSendChat(cleaned);
  };

  const satisfiedCount = analysis.checklist.filter((c) => c.satisfied).length;
  const activeModelMeta =
    GROQ_MODEL_OPTIONS.find((m) => m.id === groqModel) ?? GROQ_MODEL_OPTIONS[0];

  return (
    <aside
      data-testid="ai-mentor-panel"
      className="flex h-full flex-col overflow-hidden rounded-2xl border border-borderStrong bg-surface shadow-sm"
    >
      {/* Header */}
      <div className="border-b border-borderSubtle bg-elevated/70 px-4 py-3 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-accent/15 text-accent">
              {mentorMode === 'agent' ? <Wand2 className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
            </span>
            <div>
              <div className="flex items-center gap-1.5">
                <h2 className="text-sm font-bold text-txtPrimary">Groq AI Architect</h2>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    hasGroqKey
                      ? 'bg-emerald-500/15 text-emerald-400'
                      : 'bg-indigo-500/15 text-indigo-400'
                  }`}
                >
                  {hasGroqKey ? activeModelMeta.label.split(' (')[0] : 'Smart Engine + BYOK'}
                </span>
              </div>
              <p className="text-[11px] text-txtSecondary">
                {mentorMode === 'agent'
                  ? 'Agent Mode: auto-designs verified billion-user systems'
                  : 'Coach Mode: remembers goal & catches crashes live'}
              </p>
            </div>
          </div>

          <button
            type="button"
            data-testid="groq-settings-toggle"
            onClick={() => setSettingsOpen((o) => !o)}
            className="inline-flex items-center gap-1 rounded-lg border border-borderSubtle bg-surface px-2.5 py-1.5 text-[11px] font-medium text-txtSecondary transition hover:text-txtPrimary"
            title="Configure Groq API Key & Model"
          >
            <KeyRound className="h-3.5 w-3.5" />
            <span>Model / Key</span>
          </button>
        </div>

        {/* Mode Switcher: Coach vs Agent Builder */}
        <div className="grid grid-cols-2 gap-1 rounded-xl border border-borderSubtle bg-base/80 p-1 text-xs">
          <button
            type="button"
            data-testid="mentor-mode-coach"
            onClick={() => onChangeMode('coach')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 font-semibold transition ${
              mentorMode === 'coach'
                ? 'bg-surface text-txtPrimary shadow-sm'
                : 'text-txtSecondary hover:text-txtPrimary'
            }`}
          >
            <Target className="h-3.5 w-3.5" />
            <span>Coach (I'll Build)</span>
          </button>
          <button
            type="button"
            data-testid="mentor-mode-agent"
            onClick={() => onChangeMode('agent')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 font-semibold transition ${
              mentorMode === 'agent'
                ? 'bg-accent text-white shadow-sm'
                : 'text-accent hover:bg-accent/10'
            }`}
          >
            <Wand2 className="h-3.5 w-3.5" />
            <span>AI Agent (Auto-Build)</span>
          </button>
        </div>
      </div>

      {/* Collapsible Groq Settings */}
      {settingsOpen && (
        <div className="space-y-2.5 border-b border-borderSubtle bg-base/70 px-4 py-3 text-xs">
          <div className="space-y-1">
            <label className="font-semibold text-txtPrimary flex items-center gap-1.5" htmlFor="groq-model-select">
              <Cpu className="h-3.5 w-3.5 text-accent" />
              Reasoning Model
            </label>
            <select
              id="groq-model-select"
              data-testid="groq-model-select"
              value={groqModel}
              onChange={(e) => onSetGroqModel(e.target.value as GroqModelId)}
              aria-label="Groq Model"
              className="w-full rounded-lg border border-borderSubtle bg-surface px-2.5 py-1.5 text-xs text-txtPrimary"
            >
              {GROQ_MODEL_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label} — {opt.tier}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="font-semibold text-txtPrimary" htmlFor="groq-key-input">
              Groq API Key (optional BYOK)
            </label>
            <input
              id="groq-key-input"
              data-testid="groq-key-input"
              type="password"
              value={groqApiKey}
              onChange={(e) => onSetGroqApiKey(e.target.value)}
              placeholder="gsk_... (stored locally in browser)"
              className="w-full rounded-lg border border-borderStrong bg-surface px-2.5 py-1.5 font-mono text-xs text-txtPrimary placeholder:text-txtMuted focus:border-accent focus:outline-none"
            />
          </div>
          <p className="text-[11px] text-txtMuted">
            Uses GPT-OSS 120B / Qwen 3.8 / Llama 3.3 70B when your key is set, plus our local self-verifying Principal Architect engine offline.
          </p>
        </div>
      )}

      {/* Mode-Specific Command Area */}
      {mentorMode === 'coach' ? (
        <div className="border-b border-borderSubtle bg-base/40 px-4 py-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-txtSecondary">
              <Target className="h-3.5 w-3.5 text-accent" />
              System Goal in Memory
            </span>
            {memory.goalPrompt ? (
              <span
                data-testid="studio-stored-goal"
                className="max-w-[180px] truncate rounded-full bg-accent/15 px-2.5 py-0.5 text-[11px] font-semibold text-accent"
              >
                {memory.goalPrompt}
              </span>
            ) : (
              <span className="text-[11px] text-txtMuted">Not set</span>
            )}
          </div>

          <form onSubmit={handleGoalSubmit} className="flex gap-1.5">
            <input
              type="text"
              data-testid="studio-goal-input"
              value={goalDraft}
              onChange={(e) => setGoalDraft(e.target.value)}
              placeholder="What are you building? (e.g. Google Maps)"
              className="min-w-0 flex-1 rounded-lg border border-borderStrong bg-surface px-2.5 py-1.5 text-xs text-txtPrimary placeholder:text-txtMuted focus:border-accent focus:outline-none"
            />
            <button
              type="submit"
              data-testid="studio-goal-submit"
              className="shrink-0 rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-white transition hover:opacity-90"
            >
              Remember
            </button>
          </form>

          <div className="flex flex-wrap gap-1.5">
            {COACH_QUICK_GOALS.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => {
                  setGoalDraft(g);
                  onSetGoal(g);
                }}
                className={`rounded-md border px-2 py-0.5 text-[11px] font-medium transition ${
                  memory.goalPrompt.toLowerCase() === g.toLowerCase()
                    ? 'border-accent bg-accent/15 text-accent'
                    : 'border-borderSubtle bg-surface text-txtSecondary hover:text-txtPrimary'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="border-b border-borderSubtle bg-indigo-500/5 px-4 py-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-accent">
              <Wand2 className="h-3.5 w-3.5" />
              Autonomous Architect Agent (Billions Scale)
            </span>
            {memory.goalPrompt && (
              <span
                data-testid="studio-stored-goal"
                className="max-w-[160px] truncate rounded-full bg-accent/15 px-2.5 py-0.5 text-[11px] font-semibold text-accent"
              >
                {memory.goalPrompt}
              </span>
            )}
          </div>

          <form onSubmit={handleAgentSubmit} className="flex gap-1.5">
            <input
              type="text"
              data-testid="agent-prompt-input"
              value={agentDraft}
              onChange={(e) => setAgentDraft(e.target.value)}
              placeholder="Describe any app (e.g. Netflix for 2B users)"
              className="min-w-0 flex-1 rounded-lg border border-accent/50 bg-surface px-2.5 py-1.5 text-xs text-txtPrimary placeholder:text-txtMuted focus:border-accent focus:outline-none"
            />
            <button
              type="submit"
              data-testid="agent-build-submit"
              disabled={loadingReply}
              className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
            >
              <Sparkles className="h-3 w-3" />
              <span>Auto-Build</span>
            </button>
          </form>

          <div className="flex flex-wrap gap-1.5">
            {AGENT_QUICK_SYSTEMS.map((sys) => (
              <button
                key={sys}
                type="button"
                data-testid={`agent-preset-${sys.toLowerCase().replace(/\s+/g, '-')}`}
                disabled={loadingReply}
                onClick={() => onRunAgent(`Build ${sys} for billions of users`)}
                className="rounded-md border border-indigo-400/35 bg-surface px-2 py-0.5 text-[11px] font-medium text-txtPrimary transition hover:border-accent hover:bg-accent/10 disabled:opacity-50"
              >
                + {sys}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Scrollable Body: Agent Verification + Alerts + Checklist + Chat */}
      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3">
        {/* Agent Verification Trace & Capacity Math (when generated) */}
        {(lastAgentTrace.length > 0 || lastCapacityReport.length > 0) && (
          <div
            data-testid="agent-verification-card"
            className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3 text-xs space-y-2"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-bold text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Agent Verification & Billion-Scale Spec
              </span>
              <span className="font-mono text-[10px] text-emerald-200/80">
                Verified Live
              </span>
            </div>
            {lastAgentTrace.map((step, i) => (
              <div key={i} className="text-[11px] leading-snug text-txtPrimary">
                • {step}
              </div>
            ))}
            {lastCapacityReport.length > 0 && (
              <div className="border-t border-emerald-500/25 pt-1.5 space-y-1">
                {lastCapacityReport.map((line, i) => (
                  <div key={i} className="font-mono text-[10px] text-txtSecondary">
                    - {line}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Live Alerts Feed */}
        <div className="space-y-2" data-testid="studio-alerts-list">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-txtSecondary">
              Live Watch Diagnostics ({analysis.alerts.length})
            </span>
            <span className="font-mono text-[11px] text-txtMuted">
              wQPS: {analysis.effectiveWriteQps.toLocaleString()}
            </span>
          </div>

          {analysis.alerts.map((alert) => {
            const st = SEVERITY_STYLE[alert.severity];
            return (
              <div
                key={alert.id}
                data-testid={`studio-alert-${alert.id}`}
                data-severity={alert.severity}
                className={`rounded-xl border p-3 text-xs space-y-1.5 ${st.wrapper}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-1.5 font-semibold text-txtPrimary">
                    <SeverityIcon severity={alert.severity} />
                    <span>{alert.title}</span>
                  </div>
                  <span
                    className={`shrink-0 rounded px-1.5 py-0.5 text-[9px] font-bold tracking-wide ${st.badge}`}
                  >
                    {st.label}
                  </span>
                </div>
                <p className="text-[11px] leading-relaxed text-txtSecondary">
                  {alert.diagnosis}
                </p>
                <p className="rounded-lg bg-base/60 px-2.5 py-1.5 text-[11px] font-medium text-txtPrimary">
                  Instruction: {alert.instruction}
                </p>
              </div>
            );
          })}
        </div>

        {/* Checklist */}
        <div className="rounded-xl border border-borderSubtle bg-base/40">
          <button
            type="button"
            onClick={() => setChecklistOpen((o) => !o)}
            className="flex w-full items-center justify-between px-3 py-2 text-left text-xs font-semibold text-txtPrimary"
          >
            <span>
              Recommended Pillars ({satisfiedCount}/{analysis.checklist.length})
            </span>
            {checklistOpen ? (
              <ChevronUp className="h-3.5 w-3.5 text-txtMuted" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5 text-txtMuted" />
            )}
          </button>
          {checklistOpen && (
            <div className="space-y-1.5 border-t border-borderSubtle px-3 py-2.5">
              {analysis.checklist.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start gap-2 text-[11px]"
                  title={item.reason}
                >
                  <CheckCircle2
                    className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                      item.satisfied ? 'text-emerald-400' : 'text-txtMuted/40'
                    }`}
                  />
                  <div>
                    <div
                      className={
                        item.satisfied
                          ? 'font-medium text-emerald-400 line-through'
                          : 'font-medium text-txtPrimary'
                      }
                    >
                      {item.label}
                    </div>
                    {!item.satisfied && (
                      <div className="text-[10px] text-txtMuted">{item.reason}</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Mentor & Agent Chat Messages */}
        <div className="space-y-2 pt-1">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-txtSecondary">
            <Sparkles className="h-3.5 w-3.5 text-accent" />
            Architect Chat & Watch Log
          </div>

          <div className="space-y-2" data-testid="mentor-messages">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`rounded-xl px-3 py-2 text-xs leading-relaxed whitespace-pre-wrap ${
                  m.role === 'user'
                    ? 'ml-6 border border-accent/30 bg-accent/15 text-txtPrimary'
                    : m.role === 'alert'
                      ? 'border border-rose-500/40 bg-rose-500/10 text-txtPrimary'
                      : 'mr-3 border border-borderSubtle bg-elevated text-txtPrimary'
                }`}
              >
                {m.text}
              </div>
            ))}
            {loadingReply && (
              <div className="mr-3 rounded-xl border border-borderSubtle bg-elevated px-3 py-2 text-xs text-txtMuted">
                {mentorMode === 'agent'
                  ? 'Architect Agent is synthesizing & verifying billion-user topology...'
                  : 'Groq AI Coach is analyzing your architecture...'}
              </div>
            )}
            <div ref={chatEndRef} />
          </div>
        </div>
      </div>

      {/* Chat Footer */}
      <div className="border-t border-borderSubtle bg-elevated/60 p-3 space-y-2">
        <div className="flex flex-wrap gap-1">
          {QUICK_QUESTIONS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => onSendChat(q)}
              disabled={loadingReply}
              className="rounded-md border border-borderSubtle bg-surface px-2 py-0.5 text-[10px] font-medium text-txtSecondary transition hover:border-accent hover:text-txtPrimary disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>

        <form onSubmit={handleChatSubmit} className="flex gap-1.5">
          <input
            type="text"
            data-testid="mentor-chat-input"
            value={chatDraft}
            onChange={(e) => setChatDraft(e.target.value)}
            placeholder={
              mentorMode === 'agent'
                ? 'e.g. Build Netflix / Uber / Stripe for 2B users...'
                : 'Ask Coach OR type "Build Netflix" to auto-architect...'
            }
            className="min-w-0 flex-1 rounded-lg border border-borderStrong bg-surface px-2.5 py-1.5 text-xs text-txtPrimary placeholder:text-txtMuted focus:border-accent focus:outline-none"
          />
          <button
            type="submit"
            data-testid="mentor-chat-submit"
            disabled={loadingReply || !chatDraft.trim()}
            className="inline-flex items-center justify-center rounded-lg bg-accent px-3 py-1.5 text-white transition hover:opacity-90 disabled:opacity-40"
            title="Send to AI Architect"
          >
            <Send className="h-3.5 w-3.5" />
          </button>
        </form>
      </div>
    </aside>
  );
}
