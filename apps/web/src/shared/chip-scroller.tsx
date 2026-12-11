'use client';

import { cn } from '@e-master/ui';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';

/**
 * A horizontal chip row that shows it scrolls: each edge fades only while there is more on that side,
 * and on pointer devices a round arrow sits on that edge (the Airbnb / YouTube category bar pattern).
 * Touch devices swipe; a short fade keeps the next chip half visible, which is the cue there.
 */
export function ChipScroller({ children, className }: { children: ReactNode; className?: string }) {
  const t = useTranslations('ui');
  const ref = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: false, end: false });

  const measure = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const start = el.scrollLeft > 1;
    const end = el.scrollLeft + el.clientWidth < el.scrollWidth - 1;
    setEdges((current) => (current.start === start && current.end === end ? current : { start, end }));
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Bring the picked chip into view without moving the page vertically.
    const picked = el.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (picked && picked.offsetLeft + picked.offsetWidth > el.clientWidth) {
      el.scrollLeft = picked.offsetLeft - el.clientWidth / 2 + picked.offsetWidth / 2;
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    for (const child of el.children) observer.observe(child);
    return () => observer.disconnect();
  }, [measure]);

  const scroll = (direction: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({ left: direction * el.clientWidth * 0.6, behavior: reduced ? 'auto' : 'smooth' });
  };

  const arrow = (direction: 1 | -1) => {
    const visible = direction === 1 ? edges.end : edges.start;
    const Icon = direction === 1 ? ChevronRight : ChevronLeft;
    return (
      <button
        type="button"
        tabIndex={-1}
        aria-hidden={!visible}
        aria-label={direction === 1 ? t('next') : t('previous')}
        onClick={() => scroll(direction)}
        className={cn(
          'absolute top-1/2 z-10 hidden size-8 -translate-y-1/2 place-items-center rounded-full border border-line-2 bg-s1 text-fg shadow-2 transition-[opacity,scale] duration-200 hover:bg-s2 active:scale-90 md:grid',
          direction === 1 ? 'right-0' : 'left-0',
          visible ? 'opacity-100' : 'pointer-events-none scale-90 opacity-0',
        )}
      >
        <Icon size={16} strokeWidth={2} />
      </button>
    );
  };

  return (
    <div className={cn('relative min-w-0', className)}>
      <div
        ref={ref}
        onScroll={measure}
        style={{
          maskImage: `linear-gradient(to right, transparent 0, #000 ${edges.start ? 'var(--fade)' : '0px'}, #000 calc(100% - ${edges.end ? 'var(--fade)' : '0px'}), transparent 100%)`,
        }}
        className="scrollbar-none flex items-center gap-2 overflow-x-auto [--fade:28px] md:[--fade:56px] overscroll-x-contain max-md:-mx-[clamp(16px,3vw,24px)] max-md:px-[clamp(16px,3vw,24px)]"
      >
        {children}
      </div>
      {arrow(-1)}
      {arrow(1)}
    </div>
  );
}
