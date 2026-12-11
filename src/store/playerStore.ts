import { create } from 'zustand';

export type PlaybackSpeed = 0.5 | 1 | 1.5 | 2;
export type DiagramDimension = '3d' | '2d';

interface PlayerState {
  isPlaying: boolean;
  speed: PlaybackSpeed;
  zoom: number;
  viewMode: DiagramDimension;
  hoveredNodeId: string | null;
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  setSpeed: (speed: PlaybackSpeed) => void;
  setZoom: (zoom: number) => void;
  setViewMode: (mode: DiagramDimension) => void;
  setHoveredNodeId: (id: string | null) => void;
}

export const usePlayerStore = create<PlayerState>((set) => ({
  isPlaying: false,
  speed: 1,
  zoom: 1,
  viewMode: '3d',
  hoveredNodeId: null,
  play: () => set({ isPlaying: true }),
  pause: () => set({ isPlaying: false }),
  togglePlay: () => set((s) => ({ isPlaying: !s.isPlaying })),
  setSpeed: (speed) => set({ speed }),
  setZoom: (zoom) => set({ zoom: Math.min(1.6, Math.max(0.75, zoom)) }),
  setViewMode: (viewMode) => set({ viewMode }),
  setHoveredNodeId: (hoveredNodeId) => set({ hoveredNodeId }),
}));
