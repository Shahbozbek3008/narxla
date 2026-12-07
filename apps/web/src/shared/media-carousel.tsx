'use client';

import { formatDuration, type Media } from '@e-master/api';
import { cn, PathIcon } from '@e-master/ui';
import { useTranslations } from 'next-intl';
import { useRef, useState, type PointerEvent } from 'react';
import { ICONS } from '@/shared/icons';
import { coverStyle } from '@/shared/media';

type MediaCarouselProps = { media: Media[]; onOpen: (index: number) => void; className?: string };

const MAX_DOTS = 10;
const TRACK_PADDING = 16;
const DRAG_START_PX = 6;
const SWIPE_PX = 40;
const SNAP_RESTORE_MS = 500;

type DragState = { x: number; left: number; from: number; moved: boolean };

export function MediaCarousel({ media, onOpen, className }: MediaCarouselProps) {
  const t = useTranslations('ui');
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const drag = useRef<DragState | null>(null);
  const suppressClick = useRef(false);

  const slides = () => [...(track.current?.children ?? [])] as HTMLElement[];

  const onScroll = () => {
    const element = track.current;
    if (!element) return;
    const offsets = slides().map((slide) => Math.abs(slide.offsetLeft - TRACK_PADDING - element.scrollLeft));
    setActive(offsets.indexOf(Math.min(...offsets)));
  };

  const goTo = (position: number) => {
    const slide = slides()[position];
    if (slide) track.current?.scrollTo({ left: slide.offsetLeft - TRACK_PADDING, behavior: 'smooth' });
  };

  const startDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' || event.button !== 0 || !track.current) return;
    drag.current = { x: event.clientX, left: track.current.scrollLeft, from: active, moved: false };
  };

  const moveDrag = (event: PointerEvent<HTMLDivElement>) => {
    const state = drag.current;
    const element = track.current;
    if (!state || !element) return;
    const delta = event.clientX - state.x;
    if (!state.moved) {
      if (Math.abs(delta) < DRAG_START_PX) return;
      state.moved = true;
      element.setPointerCapture(event.pointerId);
      element.style.scrollSnapType = 'none';
      element.dataset.dragging = '';
    }
    element.scrollLeft = state.left - delta;
  };

  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    const state = drag.current;
    const element = track.current;
    drag.current = null;
    if (!state?.moved || !element) return;
    suppressClick.current = true;
    delete element.dataset.dragging;
    const delta = event.clientX - state.x;
    const step = delta <= -SWIPE_PX ? 1 : delta >= SWIPE_PX ? -1 : 0;
    goTo(Math.min(Math.max(state.from + step, 0), media.length - 1));
    window.setTimeout(() => element.style.removeProperty('scroll-snap-type'), SNAP_RESTORE_MS);
  };

  return (
    <div className={cn('relative', className)}>
      <div
        ref={track}
        onScroll={onScroll}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={(event) => {
          if (!suppressClick.current) return;
          suppressClick.current = false;
          event.preventDefault();
          event.stopPropagation();
        }}
        className="scrollbar-none -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-2 overflow-x-auto overscroll-x-contain px-4 select-none [@media(pointer:fine)]:cursor-grab data-dragging:cursor-grabbing"
      >
        {media.map((item, position) => (
          <button
            key={item.id}
            type="button"
            aria-label={`${t('gallery')} ${position + 1}`}
            onClick={() => onOpen(position)}
            style={coverStyle(item)}
            className={cn(
              'relative grid aspect-[4/3] shrink-0 snap-start place-items-center overflow-hidden rounded-xl border border-line bg-s3 bg-cover bg-center text-white transition-[scale,opacity] duration-300 active:scale-[.98]',
              media.length > 1 ? 'w-[86%]' : 'w-full',
              position !== active && 'opacity-70',
            )}
          >
            {item.kind === 'VIDEO' && (
              <>
                <span className="grid size-12 place-items-center rounded-full bg-black/45 backdrop-blur-sm">
                  <PathIcon d={ICONS.video} size={22} />
                </span>
                {item.duration !== null && (
                  <span className="tnum absolute right-2 bottom-2 flex h-5 items-center rounded px-1.5 text-[11px] [background:rgba(0,0,0,.6)]">
                    {formatDuration(item.duration)}
                  </span>
                )}
              </>
            )}
          </button>
        ))}
      </div>
      {media.length > 1 && (
        <>
          <span className="tnum pointer-events-none absolute top-2 right-[calc(14%+8px)] flex h-6 items-center rounded-full px-2 text-xs font-medium text-white [background:rgba(0,0,0,.55)]">
            {active + 1} / {media.length}
          </span>
          {media.length <= MAX_DOTS && (
            <div className="mt-2.5 flex justify-center gap-1">
              {media.map((item, position) => (
                <button
                  key={item.id}
                  type="button"
                  aria-label={`${t('gallery')} ${position + 1}`}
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
      )}
    </div>
  );
}
