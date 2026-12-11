import { useRef } from 'react';

export function useSwipeNavigation(onPrev: () => void, onNext: () => void) {
  const startX = useRef<number | null>(null);
  const startY = useRef<number | null>(null);

  return {
    onTouchStart: (e: React.TouchEvent) => {
      startX.current = e.touches[0]?.clientX ?? null;
      startY.current = e.touches[0]?.clientY ?? null;
    },
    onTouchEnd: (e: React.TouchEvent) => {
      if (startX.current === null || startY.current === null) return;
      const endX = e.changedTouches[0]?.clientX ?? startX.current;
      const endY = e.changedTouches[0]?.clientY ?? startY.current;
      const dx = endX - startX.current;
      const dy = endY - startY.current;
      startX.current = null;
      startY.current = null;

      if (Math.abs(dx) > 54 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        if (dx < 0) onNext();
        else onPrev();
      }
    },
  };
}
