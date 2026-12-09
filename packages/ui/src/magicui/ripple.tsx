'use client';

import { useCallback, useRef, useState, type CSSProperties, type PointerEvent } from 'react';

type RippleItem = { key: number; x: number; y: number; size: number };

type RippleState = { items: RippleItem[]; add: (event: PointerEvent<HTMLElement>) => void; remove: (key: number) => void };

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

export function useRipples(): RippleState {
  const [items, setItems] = useState<RippleItem[]>([]);
  const nextKey = useRef(0);

  const add = useCallback((event: PointerEvent<HTMLElement>) => {
    if (window.matchMedia(REDUCED_MOTION).matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    nextKey.current += 1;
    const ripple = { key: nextKey.current, x: event.clientX - rect.left - size / 2, y: event.clientY - rect.top - size / 2, size };
    setItems((current) => [...current, ripple]);
  }, []);

  const remove = useCallback((key: number) => setItems((current) => current.filter((ripple) => ripple.key !== key)), []);

  return { items, add, remove };
}

export function RippleLayer({
  ripples,
  duration = '600ms',
  color = 'currentColor',
}: {
  ripples: RippleState;
  duration?: string;
  color?: string;
}) {
  return (
    <span aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
      {ripples.items.map((ripple) => (
        <span
          key={ripple.key}
          onAnimationEnd={() => ripples.remove(ripple.key)}
          className="absolute animate-rippling rounded-full opacity-30"
          style={
            {
              width: ripple.size,
              height: ripple.size,
              top: ripple.y,
              left: ripple.x,
              backgroundColor: color,
              transform: 'scale(0)',
              '--duration': duration,
            } as CSSProperties
          }
        />
      ))}
    </span>
  );
}
