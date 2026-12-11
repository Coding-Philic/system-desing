import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { tUi } from '@/i18n/languages';
import { usePlayerStore, type PlaybackSpeed } from '@/store/playerStore';
import { usePreferencesStore } from '@/store/preferencesStore';
import type { LessonStepSpec } from '@/types/scene';

interface PlaybackBarProps {
  currentStep: number;
  totalSteps: number;
  steps: LessonStepSpec[];
  accentColor: string;
  onStepChange: (step: number) => void;
}

const SPEEDS: PlaybackSpeed[] = [0.5, 1, 1.5, 2];

export function PlaybackBar({
  currentStep,
  totalSteps,
  steps,
  accentColor,
  onStepChange,
}: PlaybackBarProps) {
  const locale = usePreferencesStore((s) => s.locale);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const speed = usePlayerStore((s) => s.speed);
  const togglePlay = usePlayerStore((s) => s.togglePlay);
  const setSpeed = usePlayerStore((s) => s.setSpeed);
  const pause = usePlayerStore((s) => s.pause);

  const cycleSpeed = () => {
    const idx = SPEEDS.indexOf(speed);
    setSpeed(SPEEDS[(idx + 1) % SPEEDS.length]);
  };

  return (
    <div className="rounded-xl border border-borderSubtle bg-surface px-3 py-2.5 sm:px-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Left: Playback transport controls */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              pause();
              onStepChange(1);
            }}
            disabled={currentStep <= 1}
            aria-label={tUi(locale, 'reset')}
            title={`${tUi(locale, 'reset')} (R)`}
            className="rounded-lg border border-borderSubtle bg-elevated p-2 text-txtSecondary transition hover:text-txtPrimary disabled:opacity-40"
          >
            <RotateCcw className="h-4 w-4" />
          </button>

          <button
            type="button"
            data-testid="prev-step"
            onClick={() => onStepChange(currentStep - 1)}
            disabled={currentStep <= 1}
            aria-label={tUi(locale, 'prev')}
            className="inline-flex items-center gap-1 rounded-lg border border-borderSubtle bg-elevated px-2.5 py-2 text-xs font-medium text-txtPrimary transition hover:border-borderStrong disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
            <span className="hidden sm:inline">{tUi(locale, 'prev')}</span>
          </button>

          <button
            type="button"
            data-testid="play-pause"
            onClick={togglePlay}
            aria-label={isPlaying ? tUi(locale, 'pause') : tUi(locale, 'play')}
            title="Space"
            style={{ backgroundColor: accentColor }}
            className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:opacity-90"
          >
            {isPlaying ? (
              <>
                <Pause className="h-3.5 w-3.5" />
                <span>{tUi(locale, 'pause')}</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" />
                <span>{tUi(locale, 'play')}</span>
              </>
            )}
          </button>

          <button
            type="button"
            data-testid="next-step"
            onClick={() => onStepChange(currentStep + 1)}
            disabled={currentStep >= totalSteps}
            aria-label={tUi(locale, 'next')}
            className="inline-flex items-center gap-1 rounded-lg border border-borderSubtle bg-elevated px-2.5 py-2 text-xs font-medium text-txtPrimary transition hover:border-borderStrong disabled:opacity-40"
          >
            <span className="hidden sm:inline">{tUi(locale, 'next')}</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* Center: Step Timeline Scrubber Dots */}
        <div
          dir="ltr"
          className="order-last flex w-full items-center gap-1 sm:order-none sm:w-auto sm:flex-1 sm:justify-center sm:px-2"
          aria-label="Lesson step scrubber"
        >
          {steps.map((s) => {
            const active = s.step === currentStep;
            const visited = s.step < currentStep;
            return (
              <button
                key={s.step}
                type="button"
                onClick={() => onStepChange(s.step)}
                title={`Step ${s.step}: ${s.title}`}
                aria-label={`Jump to step ${s.step}: ${s.title}`}
                className="group relative flex flex-1 max-w-[26px] items-center justify-center py-2"
              >
                <span
                  className="block h-2 w-full rounded-full transition-all duration-200"
                  style={{
                    backgroundColor: active
                      ? accentColor
                      : visited
                        ? `${accentColor}88`
                        : 'var(--border-strong)',
                    transform: active ? 'scaleY(1.4)' : undefined,
                  }}
                />
              </button>
            );
          })}
        </div>

        {/* Right: Step Counter & Speed Pill */}
        <div className="flex items-center gap-2">
          <span
            data-testid="step-indicator"
            className="rounded-md bg-elevated px-2.5 py-1 font-mono text-xs font-medium text-txtPrimary"
          >
            {tUi(locale, 'stepOf', { current: currentStep, total: totalSteps })}
          </span>
          <button
            type="button"
            onClick={cycleSpeed}
            title="Cycle playback speed"
            className="rounded-md border border-borderSubtle bg-elevated px-2 py-1 font-mono text-xs font-semibold text-txtSecondary transition hover:border-borderStrong hover:text-txtPrimary"
          >
            {speed}x
          </button>
        </div>
      </div>
    </div>
  );
}
