import { ArrowRight, Check, Globe2, Layers, Lock, Play, RotateCcw, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ALL_LESSONS, MODULES, getLessonBySlug } from '@/content/registry';
import { tUi } from '@/i18n/languages';
import { useEntitlementStore } from '@/store/entitlementStore';
import { usePreferencesStore } from '@/store/preferencesStore';
import { useProgressStore } from '@/store/progressStore';
import type { LessonStepSpec } from '@/types/scene';
import { DiagramStage } from '../diagram/DiagramStage';

const HERO_PREVIEW_STEPS: LessonStepSpec[] = [
  {
    step: 1,
    title: 'Single Server Baseline',
    summary: 'Traffic arrives at one server.',
    paragraphs: [],
    nodes: [
      { id: 'c', type: 'browser', x: 180, y: 270, label: 'Clients', subLabel: '12,000 QPS', status: 'healthy' },
      { id: 's1', type: 'server', x: 520, y: 270, label: 'App Server', subLabel: 'CPU 98%', status: 'overloaded', highlighted: true },
      { id: 'db', type: 'database', x: 820, y: 270, label: 'Primary DB', status: 'healthy' },
    ],
    edges: [
      { id: 'e1', from: 'c', to: 's1', label: 'HTTPS', tone: 'warn', packet: { color: 'warn' } },
      { id: 'e2', from: 's1', to: 'db', label: 'SQL', tone: 'default' },
    ],
    metrics: [{ label: 'P99 Latency', value: '680 ms', tone: 'bad' }],
  },
  {
    step: 2,
    title: 'Add Load Balancer + Cache',
    summary: 'Load balancer distributes traffic and Redis absorbs hot reads.',
    paragraphs: [],
    nodes: [
      { id: 'c', type: 'browser', x: 120, y: 270, label: 'Clients', subLabel: '12,000 QPS', status: 'healthy' },
      { id: 'lb', type: 'loadbalancer', x: 340, y: 270, label: 'L7 Load Balancer', status: 'healthy', highlighted: true },
      { id: 's1', type: 'server', x: 560, y: 170, label: 'App Node 1', status: 'healthy' },
      { id: 's2', type: 'server', x: 560, y: 370, label: 'App Node 2', status: 'healthy' },
      { id: 'cache', type: 'cache', x: 820, y: 170, label: 'Redis Cache', subLabel: '94% Hit', status: 'healthy' },
      { id: 'db', type: 'database', x: 820, y: 370, label: 'Primary DB', status: 'healthy' },
    ],
    edges: [
      { id: 'e1', from: 'c', to: 'lb', label: 'TLS 1.3', tone: 'active', packet: { color: 'req' } },
      { id: 'e2', from: 'lb', to: 's1', tone: 'success', packet: { color: 'res' } },
      { id: 'e3', from: 'lb', to: 's2', tone: 'success', packet: { color: 'res' } },
      { id: 'e4', from: 's1', to: 'cache', label: '< 1 ms', tone: 'success', packet: { color: 'res' } },
      { id: 'e5', from: 's2', to: 'db', label: '6% Miss', tone: 'default', dashed: true },
    ],
    metrics: [{ label: 'P99 Latency', value: '18 ms', tone: 'good' }],
  },
];

export function LandingPage() {
  const locale = usePreferencesStore((s) => s.locale);
  const completedLessons = useProgressStore((s) => s.completedLessons);
  const lastVisitedLesson = useProgressStore((s) => s.lastVisitedLesson);
  const lastStepByLesson = useProgressStore((s) => s.lastStepByLesson);
  const resetProgress = useProgressStore((s) => s.resetProgress);
  const openAccessMode = useEntitlementStore((s) => s.openAccessMode);
  const proUnlocked = useEntitlementStore((s) => s.proUnlocked);

  const [previewIdx, setPreviewIdx] = useState(0);

  useEffect(() => {
    document.title = 'Designed to Scale — Visual System Design Course';
    const id = window.setInterval(() => {
      setPreviewIdx((i) => (i + 1) % HERO_PREVIEW_STEPS.length);
    }, 3400);
    return () => window.clearInterval(id);
  }, []);

  const resumeLesson = lastVisitedLesson ? getLessonBySlug(lastVisitedLesson) : undefined;
  const resumeStep = resumeLesson ? lastStepByLesson[resumeLesson.slug] ?? 1 : 1;
  const completedCount = ALL_LESSONS.filter((l) => completedLessons[l.slug]).length;

  return (
    <div className="mx-auto max-w-6xl space-y-12 px-4 py-8 sm:px-6 sm:py-12">
      {/* Hero Section */}
      <section className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-borderStrong bg-surface px-3 py-1 text-xs font-medium text-txtSecondary">
            <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
            <span>{tUi(locale, 'allModules')} • {tUi(locale, 'languages')}</span>
          </div>

          <h1 className="font-sans text-3xl font-extrabold tracking-tight text-txtPrimary sm:text-5xl sm:leading-[1.1]">
            {tUi(locale, 'heroTitle')}
          </h1>

          <p className="text-base leading-relaxed text-txtSecondary sm:text-lg">
            {tUi(locale, 'heroSubtitle')}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              to="/how-a-request-travels/1"
              className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:opacity-90"
            >
              <Play className="h-4 w-4" />
              {tUi(locale, 'startFree')}
            </Link>

            <Link
              to="/studio"
              data-testid="landing-studio-cta"
              className="inline-flex items-center gap-2 rounded-xl border border-indigo-400/50 bg-indigo-500/15 px-4 py-3 text-sm font-semibold text-accent transition hover:bg-indigo-500/25"
            >
              <Sparkles className="h-4 w-4" />
              <span>Design Own System (AI Studio)</span>
            </Link>

            <Link
              to="/unique-ids/8"
              className="inline-flex items-center gap-2 rounded-xl border border-borderStrong bg-surface px-4 py-3 text-sm font-semibold text-txtPrimary transition hover:bg-elevated"
            >
              <span>Jump to #/unique-ids/8</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {resumeLesson && (
            <div className="inline-flex items-center gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs">
              <span className="font-medium text-emerald-400">{tUi(locale, 'resumeLesson')}:</span>
              <Link
                to={`/${resumeLesson.slug}/${resumeStep}`}
                className="font-semibold text-txtPrimary underline decoration-emerald-400/50 underline-offset-4 hover:text-emerald-300"
              >
                {resumeLesson.title} (Step {resumeStep}/{resumeLesson.totalSteps}) →
              </Link>
            </div>
          )}
        </div>

        {/* Live Animated Preview */}
        <div className="space-y-2 lg:col-span-6">
          <DiagramStage
            lessonTitle="Live Architecture Preview"
            stepSpec={HERO_PREVIEW_STEPS[previewIdx]}
            prevStepSpec={HERO_PREVIEW_STEPS[(previewIdx + 1) % HERO_PREVIEW_STEPS.length]}
            accentColor="#6366F1"
          />
          <div className="flex items-center justify-between text-xs text-txtSecondary">
            <span>
              Auto-preview: Step {previewIdx + 1}/2 — {HERO_PREVIEW_STEPS[previewIdx].title}
            </span>
            <button
              type="button"
              onClick={() => setPreviewIdx((i) => (i + 1) % HERO_PREVIEW_STEPS.length)}
              className="font-medium text-accent hover:underline"
            >
              Toggle Step →
            </button>
          </div>
        </div>
      </section>

      {/* Highlights Strip */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-borderSubtle bg-surface p-5">
          <Layers className="h-5 w-5 text-indigo-400" />
          <h3 className="mt-3 font-semibold text-txtPrimary">Unified Animated Engine</h3>
          <p className="mt-1 text-xs leading-relaxed text-txtSecondary">
            Every lesson steps visually through requests, packets, queues, failures, and interactive widgets with Play/Pause &amp; Speed controls.
          </p>
        </div>
        <div className="rounded-2xl border border-borderSubtle bg-surface p-5">
          <Globe2 className="h-5 w-5 text-emerald-400" />
          <h3 className="mt-3 font-semibold text-txtPrimary">21 Languages &amp; RTL Ready</h3>
          <p className="mt-1 text-xs leading-relaxed text-txtSecondary">
            Switch languages &amp; Dark/Light themes from the header while keeping vector diagrams crisp and deep-link URLs shareable.
          </p>
        </div>
        <div className="rounded-2xl border border-borderSubtle bg-surface p-5">
          <Sparkles className="h-5 w-5 text-pink-400" />
          <h3 className="mt-3 font-semibold text-txtPrimary">Interactive Simulators</h3>
          <p className="mt-1 text-xs leading-relaxed text-txtSecondary">
            Experiment live with Snowflake 64-bit IDs, Consistent Hashing rings, Napkin Math estimators, Token Buckets, and Raft quorums.
          </p>
        </div>
      </section>

      {/* Complete 9-Module Curriculum */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-sans text-2xl font-bold text-txtPrimary">
              {tUi(locale, 'curriculum')} (9 Modules • 40 Lessons)
            </h2>
            <p className="text-sm text-txtSecondary">
              Completed {completedCount} of {ALL_LESSONS.length} lessons. Click any lesson to jump straight into its interactive storyboard.
            </p>
          </div>
          {completedCount > 0 && (
            <button
              type="button"
              onClick={resetProgress}
              className="inline-flex items-center gap-1.5 rounded-lg border border-borderSubtle bg-surface px-3 py-1.5 text-xs text-txtSecondary hover:text-txtPrimary"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {tUi(locale, 'resetProgress')}
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {MODULES.map((mod) => {
            const modDone = mod.lessons.filter((l) => completedLessons[l.slug]).length;
            return (
              <div
                key={mod.id}
                className="flex flex-col rounded-2xl border border-borderSubtle bg-surface p-5 transition hover:border-borderStrong"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="flex h-9 w-9 items-center justify-center rounded-xl text-lg"
                      style={{ backgroundColor: `${mod.accentHex}20` }}
                    >
                      {mod.icon}
                    </span>
                    <div>
                      <div className="font-mono text-[10px] uppercase tracking-wider text-txtMuted">
                        Module 0{mod.order}
                      </div>
                      <h3 className="font-sans text-base font-bold text-txtPrimary">
                        {mod.name}
                      </h3>
                    </div>
                  </div>
                  <span
                    className="rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold"
                    style={{
                      backgroundColor: `${mod.accentHex}18`,
                      color: mod.accentHex,
                    }}
                  >
                    {modDone}/{mod.lessons.length}
                  </span>
                </div>

                <p className="mt-2.5 text-xs leading-relaxed text-txtSecondary">
                  {mod.description}
                </p>

                <div className="mt-4 flex-1 space-y-1">
                  {mod.lessons.map((lesson) => {
                    const done = Boolean(completedLessons[lesson.slug]);
                    const locked = !openAccessMode && !proUnlocked && lesson.tier === 'pro';
                    return (
                      <Link
                        key={lesson.slug}
                        to={`/${lesson.slug}/1`}
                        className="flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs text-txtPrimary transition hover:bg-elevated"
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <span className="font-mono text-[10px] text-txtMuted">
                            {String(lesson.number).padStart(2, '0')}
                          </span>
                          <span className="truncate">{lesson.title}</span>
                        </span>
                        <span className="shrink-0">
                          {done ? (
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                          ) : locked ? (
                            <Lock className="h-3 w-3 text-txtMuted" />
                          ) : lesson.tier === 'free' ? (
                            <span className="rounded bg-indigo-500/15 px-1.5 py-0.5 text-[9px] font-semibold uppercase text-indigo-400">
                              Free
                            </span>
                          ) : (
                            <span className="font-mono text-[10px] text-txtMuted">
                              {lesson.totalSteps}s
                            </span>
                          )}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
