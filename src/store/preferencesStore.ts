import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { SupportedLocale } from '@/i18n/languages';

export type ThemeMode = 'dark' | 'light';
export type SplitMode = 'stacked' | 'split';

interface PreferencesState {
  theme: ThemeMode;
  locale: SupportedLocale;
  sidebarCollapsed: boolean;
  splitMode: SplitMode;
  toggleTheme: () => void;
  setTheme: (theme: ThemeMode) => void;
  setLocale: (locale: SupportedLocale) => void;
  toggleSidebar: () => void;
  setSplitMode: (mode: SplitMode) => void;
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      theme: 'dark',
      locale: 'en',
      sidebarCollapsed: false,
      splitMode: 'stacked',
      toggleTheme: () =>
        set((s) => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),
      setTheme: (theme) => set({ theme }),
      setLocale: (locale) => set({ locale }),
      toggleSidebar: () =>
        set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setSplitMode: (splitMode) => set({ splitMode }),
    }),
    { name: 'dts-prefs-v1' },
  ),
);
