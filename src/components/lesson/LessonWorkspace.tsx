import { Bookmark, CheckCircle2, Clock, Columns2, Rows2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { loadLessonContent } from '@/content/loader';
import { getAdjacentLessons, getModuleById } from '@/content/registry';
import { usePlaybackEngine } from '@/engine/usePlaybackEngine';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { useLessonRouteSync } from '@/hooks/useLessonRouteSync';
import { useSwipeNavigation } from '@/hooks/useSwipeNavigation';
import { useEntitlementStore } from '@/store/entitlementStore';
import { usePlayerStore } from '@/store/playerStore';
import { usePreferencesStore } from '@/store/preferencesStore';
import { useProgressStore } from '@/store/progressStore';
import type { LessonContent } from '@/types/scene';
import { NotFoundPage } from '../common/NotFoundPage';
import { DiagramStage } from '../diagram/DiagramStage';
import { WidgetSlot } from '../widgets/WidgetSlot';
import { LessonFooterNav } from './LessonFooterNav';
import { NarrativePanel } from './NarrativePanel';
import { PlaybackBar } from './PlaybackBar';
import { ProGateOverlay } from './ProGateOverlay';

export function LessonWorkspace({ onOpenSearch }: { onOpenSearch: () => void }) {
  const { lessonSlug, stepParam } = useParams();
  const navigate = useNavigate();
  const { lesson, currentStep, goToStep } = useLessonRouteSync(lessonSlug, stepParam);

  const [content, setContent] = useState<LessonContent | null>(null);
  const [loading, setLoading] = useState(true);
  const prevStepRef = useRef<number | null>(null);

  const togglePlay = usePlayerStore((s) => s.togglePlay);
  const toggleTheme = usePreferencesStore((s) => s.toggleTheme);
  const splitMode = usePreferencesStore((s) => s.splitMode);
  const setSplitMode = usePreferencesStore((s) => s.setSplitMode);
  const completedLessons = useProgressStore((s) => s.completedLessons);
  const bookmarkedLessons = useProgressStore((s) => s.bookmarkedLessons);
  const toggleBookmark = useProgressStore((s) => s.toggleBookmark);
  const canAccessStep = useEntitlementStore((s) => s.canAccessStep);

  useEffect(() => {
    let cancelled = false;
    if (!lesson) {
      setLoading(false);
      return;
    }
    setLoading(true);
    loadLessonContent(lesson.slug)
      .then((data) => {
        if (!cancelled) {
          setContent(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [lesson]);

  useEffect(() => {
    if (lesson) {
      document.title = `${lesson.title} (Step ${currentStep}/${lesson.totalSteps}) — Designed to Scale`;
    }
  }, [lesson, currentStep]);

  const hasAccess = lesson ? canAccessStep(lesson, currentStep) : false;

  usePlaybackEngine({
    currentStep,
    totalSteps: lesson?.totalSteps ?? 1,
    stepDurationMs:
      content?.steps[currentStep - 1]?.durationMs ??
      content?.defaultStepDurationMs ??
      4500,
    canAdvance: Boolean(lesson && canAccessStep(lesson, currentStep + 1)),
    onAdvance: (next) => goToStep(next, { replace: true, keepPlaying: true }),
  });

  const { prev, next } = lesson ? getAdjacentLessons(lesson.slug) : { prev: undefined, next: undefined };

  useKeyboardShortcuts({
    onPrevStep: () => goToStep(currentStep - 1),
    onNextStep: () => goToStep(currentStep + 1),
    onTogglePlay: togglePlay,
    onResetStep: () => goToStep(1),
    onToggleTheme: toggleTheme,
    onOpenSearch,
    onPrevLesson: () => prev && navigate(`/${prev.slug}/1`),
    onNextLesson: () => next && navigate(`/${next.slug}/1`),
  });

  const swipe = useSwipeNavigation(
    () => goToStep(currentStep - 1),
    () => goToStep(currentStep + 1),
  );

  if (!lesson) {
    return <NotFoundPage />;
  }

  const mod = getModuleById(lesson.moduleId);
  const stepSpec = content?.steps[currentStep - 1];
  const prevStepSpec =
    prevStepRef.current !== null && content
      ? content.steps[prevStepRef.current - 1]
      : undefined;
  prevStepRef.current = currentStep;

  const isCompleted = Boolean(completedLessons[lesson.slug]);
  const isBookmarked = Boolean(bookmarkedLessons[lesson.slug]);
  const progressPct = Math.round((currentStep / lesson.totalSteps) * 100);

  return (
    <div {...swipe} className="mx-auto w-full max-w-[1160px] space-y-4 px-4 py-4 sm:px-6 sm:py-6">
      {/* Top Progress Line */}
      <div className="h-1 w-full overflow-hidden rounded-full bg-borderSubtle">
        <div
          className="h-full transition-all duration-300"
          style={{ width: `${progressPct}%`, backgroundColor: mod.accentHex }}
        />
      </div>

      {/* Lesson Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold"
              style={{
                backgroundColor: `${mod.accentHex}20`,
                color: mod.accentHex,
              }}
            >
              <span>{mod.icon}</span>
              <span>{mod.name}</span>
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-txtSecondary">
              <Clock className="h-3.5 w-3.5" />
              {lesson.estimatedMinutes} min
            </span>
            <span className="rounded bg-elevated px-2 py-0.5 font-mono text-[11px] text-txtSecondary">
              #{lesson.number} / 40
            </span>
            {isCompleted && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-400">
                <CheckCircle2 className="h-3 w-3" />
                Completed
              </span>
            )}
          </div>
          <h1 className="mt-1.5 font-sans text-2xl font-bold tracking-tight text-txtPrimary sm:text-3xl">
            {lesson.title}
          </h1>
          <p className="mt-0.5 text-sm text-txtSecondary">{lesson.shortDesc}</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSplitMode(splitMode === 'stacked' ? 'split' : 'stacked')}
            title="Toggle stacked / side-by-side layout"
            className="hidden items-center gap-1.5 rounded-lg border border-borderSubtle bg-surface px-2.5 py-1.5 text-xs font-medium text-txtSecondary transition hover:border-borderStrong hover:text-txtPrimary xl:inline-flex"
          >
            {splitMode === 'stacked' ? (
              <>
                <Columns2 className="h-3.5 w-3.5" />
                Split View
              </>
            ) : (
              <>
                <Rows2 className="h-3.5 w-3.5" />
                Stacked View
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => toggleBookmark(lesson.slug)}
            aria-label="Toggle lesson bookmark"
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
              isBookmarked
                ? 'border-amber-500/50 bg-amber-500/10 text-amber-400'
                : 'border-borderSubtle bg-surface text-txtSecondary hover:border-borderStrong hover:text-txtPrimary'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" fill={isBookmarked ? 'currentColor' : 'none'} />
            <span>{isBookmarked ? 'Saved' : 'Save'}</span>
          </button>
        </div>
      </div>

      {loading || !content || !stepSpec ? (
        <div className="space-y-4">
          <div className="h-[380px] animate-pulse rounded-xl border border-borderSubtle bg-surface" />
          <div className="h-44 animate-pulse rounded-xl border border-borderSubtle bg-surface" />
        </div>
      ) : !hasAccess ? (
        <>
          <PlaybackBar
            currentStep={currentStep}
            totalSteps={lesson.totalSteps}
            steps={content.steps}
            accentColor={mod.accentHex}
            onStepChange={(s) => goToStep(s)}
          />
          <ProGateOverlay lesson={lesson} />
        </>
      ) : (
        <>
          <div
            className={
              splitMode === 'split'
                ? 'grid grid-cols-1 gap-4 xl:grid-cols-12 xl:items-start'
                : 'space-y-4'
            }
          >
            <div className={splitMode === 'split' ? 'space-y-3 xl:col-span-7' : 'space-y-3'}>
              <DiagramStage
                lessonSlug={lesson.slug}
                lessonTitle={lesson.title}
                stepSpec={stepSpec}
                prevStepSpec={prevStepSpec}
                viewBox={content.viewBox}
                accentColor={mod.accentHex}
                interactive
              />

              <PlaybackBar
                currentStep={currentStep}
                totalSteps={lesson.totalSteps}
                steps={content.steps}
                accentColor={mod.accentHex}
                onStepChange={(s) => goToStep(s)}
              />

              {stepSpec.customWidget && <WidgetSlot config={stepSpec.customWidget} />}
            </div>

            <div className={splitMode === 'split' ? 'xl:col-span-5' : ''}>
              <NarrativePanel stepSpec={stepSpec} accentColor={mod.accentHex} />
            </div>
          </div>
        </>
      )}

      {/* Subtle Keyboard Hints */}
      <div className="hidden items-center justify-between text-[11px] text-txtMuted sm:flex">
        <span>
          Shortcuts: <kbd className="rounded border border-borderSubtle px-1.5 py-0.5 font-mono">←</kbd>{' '}
          <kbd className="rounded border border-borderSubtle px-1.5 py-0.5 font-mono">→</kbd> Step •{' '}
          <kbd className="rounded border border-borderSubtle px-1.5 py-0.5 font-mono">Space</kbd> Play/Pause •{' '}
          <kbd className="rounded border border-borderSubtle px-1.5 py-0.5 font-mono">R</kbd> Restart •{' '}
          <kbd className="rounded border border-borderSubtle px-1.5 py-0.5 font-mono">T</kbd> Theme
        </span>
        <span className="font-mono">
          #/{lesson.slug}/{currentStep}
        </span>
      </div>

      <LessonFooterNav slug={lesson.slug} />
    </div>
  );
}
