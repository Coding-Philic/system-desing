import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface ProgressState {
  completedLessons: Record<string, boolean>;
  lastVisitedLesson: string | null;
  lastStepByLesson: Record<string, number>;
  bookmarkedLessons: Record<string, boolean>;
  markLessonComplete: (slug: string) => void;
  recordStepVisit: (slug: string, step: number, totalSteps: number) => void;
  toggleBookmark: (slug: string) => void;
  resetProgress: () => void;
}

export const useProgressStore = create<ProgressState>()(
  persist(
    (set) => ({
      completedLessons: {},
      lastVisitedLesson: null,
      lastStepByLesson: {},
      bookmarkedLessons: {},
      markLessonComplete: (slug) =>
        set((s) => ({
          completedLessons: { ...s.completedLessons, [slug]: true },
        })),
      recordStepVisit: (slug, step, totalSteps) =>
        set((s) => ({
          lastVisitedLesson: slug,
          lastStepByLesson: { ...s.lastStepByLesson, [slug]: step },
          completedLessons:
            step >= totalSteps
              ? { ...s.completedLessons, [slug]: true }
              : s.completedLessons,
        })),
      toggleBookmark: (slug) =>
        set((s) => ({
          bookmarkedLessons: {
            ...s.bookmarkedLessons,
            [slug]: !s.bookmarkedLessons[slug],
          },
        })),
      resetProgress: () =>
        set({
          completedLessons: {},
          lastVisitedLesson: null,
          lastStepByLesson: {},
          bookmarkedLessons: {},
        }),
    }),
    { name: 'dts-progress-v1' },
  ),
);
