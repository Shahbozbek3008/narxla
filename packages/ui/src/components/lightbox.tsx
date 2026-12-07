'use client';

import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Dialog as DialogPrimitive } from 'radix-ui';
import { useEffect, useRef, type KeyboardEvent, type TouchEvent } from 'react';
import { cn } from '../lib/cn';
import { useUiText } from '../lib/ui-text';

export type LightboxItem = { kind: 'PHOTO' | 'VIDEO'; url: string; posterUrl: string | null };

type LightboxProps = {
  items: LightboxItem[];
  index: number | null;
  onIndexChange: (index: number | null) => void;
};

const SWIPE_THRESHOLD = 40;

export function Lightbox({ items, index, onIndexChange }: LightboxProps) {
  const text = useUiText();
  const touchStart = useRef(0);
  const count = items.length;
  const current = index === null ? null : items[index];
  const move = (delta: number) => index !== null && onIndexChange((index + delta + count) % count);

  useEffect(() => {
    if (index === null) return;
    for (const offset of [1, -1]) {
      const neighbour = items[(index + offset + count) % count];
      if (neighbour?.kind === 'PHOTO') new Image().src = neighbour.url;
    }
  }, [index, items, count]);

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowRight') move(1);
    if (event.key === 'ArrowLeft') move(-1);
  };

  const onTouchStart = (event: TouchEvent) => {
    touchStart.current = event.touches[0]?.clientX ?? 0;
  };

  const onTouchEnd = (event: TouchEvent) => {
    const delta = (event.changedTouches[0]?.clientX ?? 0) - touchStart.current;
    if (Math.abs(delta) > SWIPE_THRESHOLD) move(delta < 0 ? 1 : -1);
  };

  const navButton = 'absolute top-1/2 -mt-6 hidden size-12 place-items-center rounded-full bg-white/12 text-white backdrop-blur-sm hover:bg-white/24 md:grid';

  return (
    <DialogPrimitive.Root open={current !== null && current !== undefined} onOpenChange={(open) => !open && onIndexChange(null)}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Content
          onKeyDown={onKeyDown}
          className="fixed inset-0 z-[2050] flex flex-col bg-black/94 outline-none data-[state=closed]:animate-overlay-out data-[state=open]:animate-overlay-in"
        >
          <DialogPrimitive.Title className="sr-only">{text.gallery}</DialogPrimitive.Title>
          <DialogPrimitive.Description className="sr-only">Galereya</DialogPrimitive.Description>
          <div className="flex h-14 shrink-0 items-center justify-between pr-3 pl-5 text-white">
            <span className="text-sm font-medium tnum">
              {(index ?? 0) + 1} / {count}
            </span>
            <DialogPrimitive.Close aria-label={text.close} className="grid size-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20">
              <X size={20} strokeWidth={1.75} />
            </DialogPrimitive.Close>
          </div>
          <div onTouchStart={onTouchStart} onTouchEnd={onTouchEnd} className="relative flex min-h-0 flex-1 items-center justify-center px-[clamp(8px,6vw,80px)]">
            {current?.kind === 'VIDEO' ? (
              <video key={current.url} src={current.url} poster={current.posterUrl ?? undefined} controls playsInline className="max-h-full max-w-full" />
            ) : (
              current && <img key={current.url} src={current.url} alt="" className="max-h-full max-w-full object-contain" />
            )}
            {count > 1 && (
              <>
                <button type="button" aria-label={text.previous} onClick={() => move(-1)} className={cn(navButton, 'left-[clamp(8px,2vw,24px)]')}>
                  <ChevronLeft size={22} strokeWidth={2} />
                </button>
                <button type="button" aria-label={text.next} onClick={() => move(1)} className={cn(navButton, 'right-[clamp(8px,2vw,24px)]')}>
                  <ChevronRight size={22} strokeWidth={2} />
                </button>
              </>
            )}
          </div>
          <div className="scrollbar-none flex shrink-0 justify-center gap-2 overflow-x-auto px-4 pt-3.5 pb-[calc(14px+env(safe-area-inset-bottom))]">
            {items.map((item, itemIndex) => (
              <button
                key={`${item.url}-${itemIndex}`}
                type="button"
                aria-label={`${text.gallery} ${itemIndex + 1}`}
                onClick={() => onIndexChange(itemIndex)}
                style={{ backgroundImage: `url(${item.posterUrl ?? item.url})` }}
                className={cn(
                  'h-12 w-14 shrink-0 rounded-md bg-[#222] bg-cover bg-center transition-opacity',
                  itemIndex === index ? 'opacity-100 shadow-[0_0_0_2px_var(--accent)]' : 'opacity-50',
                )}
              />
            ))}
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
