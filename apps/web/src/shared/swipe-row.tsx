'use client';

import { cn } from '@e-master/ui';
import { Children, useRef, useState, type ReactNode } from 'react';

type SwipeRowProps = {
  children: ReactNode;
  /** Classes for the scroll track (layout, gaps, breakpoint overrides such as turning into a grid). */
  className?: string;
  /** Classes for the dots row, e.g. `md:hidden` when the track stops scrolling at that breakpoint. */
  dotsClassName?: string;
  /** Accessible name prefix for each dot: "<label> 2 / 5". */
  label: string;
};

const MAX_DOTS = 10;

/**
 * Native scroll-snap row with pagination dots that follow the swipe — the same dots as
 * MediaCarousel. Children stay server-rendered; only the active index lives on the client.
 */
export function SwipeRow({ children, className, dotsClassName, label }: SwipeRowProps) {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const items = Children.toArray(children);

  const slides = () => [...(track.current?.children ?? [])] as HTMLElement[];

  const onScroll = () => {
    const element = track.current;
    const all = slides();
    if (!element || all.length === 0) return;
    // The last slides may never reach the snap edge — at the end of the track, the last one is active.
    if (element.scrollLeft + element.clientWidth >= element.scrollWidth - 2) return setActive(all.length - 1);
    const start = all[0]!.offsetLeft;
    const offsets = all.map((slide) => Math.abs(slide.offsetLeft - start - element.scrollLeft));
    setActive(offsets.indexOf(Math.min(...offsets)));
  };

  const goTo = (position: number) => {
    const all = slides();
    const slide = all[position];
    if (slide && track.current) track.current.scrollTo({ left: slide.offsetLeft - all[0]!.offsetLeft, behavior: 'smooth' });
  };

  return (
    <>
      <div ref={track} onScroll={onScroll} className={className}>
        {items}
      </div>
      {items.length > 1 && items.length <= MAX_DOTS && (
        <div className={cn('mt-1 flex justify-center gap-1', dotsClassName)}>
          {items.map((_, position) => (
            <button
              key={position}
              type="button"
              aria-label={`${label} ${position + 1} / ${items.length}`}
              aria-current={position === active}
              onClick={() => goTo(position)}
              className="grid h-4 place-items-center px-0.5"
            >
              <span
                className={cn(
                  'block h-1.5 rounded-full transition-[width,background-color] duration-300',
                  position === active ? 'w-4 bg-fg' : 'w-1.5 bg-line-2',
                )}
              />
            </button>
          ))}
        </div>
      )}
    </>
  );
}
