import { useEffect } from 'react';

interface ShortcutHandlers {
  onPrevStep?: () => void;
  onNextStep?: () => void;
  onTogglePlay?: () => void;
  onResetStep?: () => void;
  onToggleTheme?: () => void;
  onOpenSearch?: () => void;
  onPrevLesson?: () => void;
  onNextLesson?: () => void;
}

export function useKeyboardShortcuts(handlers: ShortcutHandlers) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        target?.isContentEditable;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        handlers.onOpenSearch?.();
        return;
      }

      if (inInput) return;

      switch (e.key) {
        case 'ArrowLeft':
          e.preventDefault();
          handlers.onPrevStep?.();
          break;
        case 'ArrowRight':
          e.preventDefault();
          handlers.onNextStep?.();
          break;
        case ' ':
          e.preventDefault();
          handlers.onTogglePlay?.();
          break;
        case 'r':
        case 'R':
          if (!e.metaKey && !e.ctrlKey) {
            e.preventDefault();
            handlers.onResetStep?.();
          }
          break;
        case 't':
        case 'T':
          if (!e.metaKey && !e.ctrlKey) {
            e.preventDefault();
            handlers.onToggleTheme?.();
          }
          break;
        case '[':
          handlers.onPrevLesson?.();
          break;
        case ']':
          handlers.onNextLesson?.();
          break;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handlers]);
}
