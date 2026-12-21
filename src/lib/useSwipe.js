import { useRef } from 'react';

// Horizontal swipe detection: returns touch handlers to spread on an element.
export function useSwipe({ onLeft, onRight, threshold = 50 }) {
  const start = useRef(null);
  return {
    onTouchStart: e => { const t = e.touches[0]; start.current = { x: t.clientX, y: t.clientY }; },
    onTouchEnd: e => {
      if (!start.current) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - start.current.x;
      const dy = t.clientY - start.current.y;
      start.current = null;
      if (Math.abs(dx) < threshold || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      (dx < 0 ? onLeft : onRight)?.();
    },
  };
}
