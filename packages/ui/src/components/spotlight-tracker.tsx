'use client';

import { useEffect } from 'react';

const SPOTLIGHT = '[data-spotlight]';

export function SpotlightTracker() {
  useEffect(() => {
    let frame = 0;
    let pending: PointerEvent | null = null;

    const paint = () => {
      frame = 0;
      const target = pending?.target instanceof Element ? pending.target.closest<HTMLElement>(SPOTLIGHT) : null;
      if (!pending || !target) return;
      const rect = target.getBoundingClientRect();
      target.style.setProperty('--spot-x', `${pending.clientX - rect.left}px`);
      target.style.setProperty('--spot-y', `${pending.clientY - rect.top}px`);
    };

    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      pending = event;
      if (!frame) frame = requestAnimationFrame(paint);
    };

    document.addEventListener('pointermove', move, { passive: true });
    return () => {
      document.removeEventListener('pointermove', move);
      cancelAnimationFrame(frame);
    };
  }, []);

  return null;
}

export const MOTION_SCRIPT = "document.documentElement.dataset.motion=''";
