import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { DiagramEdge, DiagramNode } from '@/types/scene';

export interface StepSceneOverride {
  nodes: DiagramNode[];
  edges: DiagramEdge[];
}

interface CanvasStoreState {
  overrides: Record<string, StepSceneOverride>;
  setStepOverride: (key: string, override: StepSceneOverride) => void;
  resetStepOverride: (key: string) => void;
  resetAllOverrides: () => void;
}

export function makeCanvasKey(lessonSlug: string, step: number): string {
  return `${lessonSlug}:${step}`;
}

export const useCanvasStore = create<CanvasStoreState>()(
  persist(
    (set) => ({
      overrides: {},
      setStepOverride: (key, override) =>
        set((s) => ({
          overrides: { ...s.overrides, [key]: override },
        })),
      resetStepOverride: (key) =>
        set((s) => {
          const next = { ...s.overrides };
          delete next[key];
          return { overrides: next };
        }),
      resetAllOverrides: () => set({ overrides: {} }),
    }),
    { name: 'dts-canvas-overrides-v1' },
  ),
);
