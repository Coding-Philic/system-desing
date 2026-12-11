import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { LessonMeta } from '@/types/curriculum';

interface EntitlementState {
  openAccessMode: boolean; // Allows toggling between full open clone and Free+Pro preview
  proUnlocked: boolean;
  setOpenAccessMode: (enabled: boolean) => void;
  unlockProDemo: () => void;
  canAccessStep: (lesson: LessonMeta, step: number) => boolean;
}

export const useEntitlementStore = create<EntitlementState>()(
  persist(
    (set, get) => ({
      openAccessMode: true,
      proUnlocked: false,
      setOpenAccessMode: (openAccessMode) => set({ openAccessMode }),
      unlockProDemo: () => set({ proUnlocked: true }),
      canAccessStep: (lesson, step) => {
        const state = get();
        if (state.openAccessMode || state.proUnlocked) return true;
        if (lesson.tier === 'free') return true;
        return step <= 2; // Steps 1–2 are free previews for Pro lessons
      },
    }),
    { name: 'dts-entitlement-v1' },
  ),
);
