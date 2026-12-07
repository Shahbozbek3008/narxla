'use client';

import type { Media } from '@e-master/api';
import { cn, Lightbox } from '@e-master/ui';
import { useTranslations } from 'next-intl';
import { useMemo, useRef, useState, type UIEvent } from 'react';
import { coverStyle, toLightbox } from '@/shared/media';

const GRID_LIMIT = 3;

export function JobPhotos({ media }: { media: Media[] }) {
  const t = useTranslations();
  const [index, setIndex] = useState<number | null>(null);
  const [slide, setSlide] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const items = useMemo(() => toLightbox(media), [media]);
  const extra = media.length - GRID_LIMIT;

  const onScroll = (event: UIEvent<HTMLDivElement>) => {
    const element = event.currentTarget;
    setSlide(Math.round(element.scrollLeft / element.clientWidth));
  };

  if (media.length === 0) return null;

  return (
    <>
      <div className="md:hidden">
        <div ref={track} onScroll={onScroll} className="scrollbar-none -mx-4 flex snap-x snap-mandatory overflow-x-auto">
          {media.map((item, position) => (
            <button
              key={item.id}
              type="button"
              aria-label={`${t('ui.gallery')} ${position + 1}`}
              onClick={() => setIndex(position)}
              style={coverStyle(item)}
              className="aspect-[4/3] w-full shrink-0 snap-center bg-s3 bg-cover bg-center"
            />
          ))}
        </div>
        {media.length > 1 && (
          <div className="mt-2 flex justify-center gap-1.5">
            {media.map((item, position) => (
              <span key={item.id} className={cn('size-1.5 rounded-full transition-colors', position === slide ? 'bg-fg' : 'bg-line-2')} />
            ))}
          </div>
        )}
      </div>
      <div className="hidden grid-cols-3 gap-1.5 md:grid">
        {media.slice(0, GRID_LIMIT).map((item, position) => (
          <button
            key={item.id}
            type="button"
            aria-label={`${t('ui.gallery')} ${position + 1}`}
            onClick={() => setIndex(position)}
            style={coverStyle(item)}
            className="relative aspect-[4/3] cursor-zoom-in overflow-hidden rounded-lg border border-line bg-s3 bg-cover bg-center"
          >
            {position === GRID_LIMIT - 1 && extra > 0 && (
              <span className="absolute inset-0 grid place-items-center bg-black/50 text-lg font-semibold text-white">{t('job.more', { count: extra })}</span>
            )}
          </button>
        ))}
      </div>
      <Lightbox items={items} index={index} onIndexChange={setIndex} />
    </>
  );
}
