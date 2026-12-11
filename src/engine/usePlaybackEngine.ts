import { useEffect } from 'react';
import { usePlayerStore } from '@/store/playerStore';

interface UsePlaybackEngineOptions {
  currentStep: number;
  totalSteps: number;
  stepDurationMs?: number;
  canAdvance: boolean;
  onAdvance: (nextStep: number) => void;
}

export function usePlaybackEngine({
  currentStep,
  totalSteps,
  stepDurationMs = 4500,
  canAdvance,
  onAdvance,
}: UsePlaybackEngineOptions) {
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const speed = usePlayerStore((s) => s.speed);
  const pause = usePlayerStore((s) => s.pause);

  useEffect(() => {
    if (!isPlaying) return;
    if (currentStep >= totalSteps || !canAdvance) {
      pause();
      return;
    }

    const delay = Math.max(900, Math.round(stepDurationMs / speed));
    const timer = window.setTimeout(() => {
      onAdvance(currentStep + 1);
    }, delay);

    return () => window.clearTimeout(timer);
  }, [isPlaying, currentStep, totalSteps, stepDurationMs, speed, canAdvance, onAdvance, pause]);
}
