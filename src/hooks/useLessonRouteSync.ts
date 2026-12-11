import { useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getLessonBySlug } from '@/content/registry';
import { useProgressStore } from '@/store/progressStore';
import { usePlayerStore } from '@/store/playerStore';

export function useLessonRouteSync(lessonSlug: string | undefined, stepParam: string | undefined) {
  const navigate = useNavigate();
  const lesson = getLessonBySlug(lessonSlug);
  const lastStepByLesson = useProgressStore((s) => s.lastStepByLesson);
  const recordStepVisit = useProgressStore((s) => s.recordStepVisit);
  const pause = usePlayerStore((s) => s.pause);

  const parsed = stepParam ? Number.parseInt(stepParam, 10) : NaN;
  const total = lesson?.totalSteps ?? 1;

  let resolvedStep = 1;
  if (lesson) {
    if (!Number.isNaN(parsed)) {
      resolvedStep = Math.min(Math.max(parsed, 1), total);
    } else {
      const saved = lastStepByLesson[lesson.slug];
      resolvedStep = saved ? Math.min(Math.max(saved, 1), total) : 1;
    }
  }

  // Normalize missing or out-of-range step URLs cleanly (e.g. #/unique-ids -> #/unique-ids/1)
  useEffect(() => {
    if (!lesson) return;
    if (stepParam === undefined || Number.isNaN(parsed) || parsed !== resolvedStep) {
      navigate(`/${lesson.slug}/${resolvedStep}`, { replace: true });
    }
  }, [lesson, stepParam, parsed, resolvedStep, navigate]);

  // Persist visited step
  useEffect(() => {
    if (!lesson) return;
    recordStepVisit(lesson.slug, resolvedStep, lesson.totalSteps);
  }, [lesson, resolvedStep, recordStepVisit]);

  // Pause playback when switching lessons
  useEffect(() => {
    pause();
  }, [lessonSlug, pause]);

  const goToStep = useCallback(
    (target: number, options?: { replace?: boolean; keepPlaying?: boolean }) => {
      if (!lesson) return;
      if (!options?.keepPlaying) pause();
      const clamped = Math.min(Math.max(target, 1), lesson.totalSteps);
      navigate(`/${lesson.slug}/${clamped}`, { replace: options?.replace ?? false });
    },
    [lesson, navigate, pause],
  );

  return {
    lesson,
    currentStep: resolvedStep,
    goToStep,
  };
}
