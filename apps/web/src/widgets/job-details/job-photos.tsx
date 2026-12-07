'use client';

import type { Media } from '@e-master/api';
import { Lightbox } from '@e-master/ui';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import { coverStyle, toLightbox } from '@/shared/media';
import { MediaCarousel } from '@/shared/media-carousel';

const GRID_LIMIT = 3;

export function JobPhotos({ media }: { media: Media[] }) {
  const t = useTranslations();
  const [index, setIndex] = useState<number | null>(null);
  const items = useMemo(() => toLightbox(media), [media]);
  const extra = media.length - GRID_LIMIT;

  if (media.length === 0) return null;

  return (
    <>
      <MediaCarousel media={media} onOpen={setIndex} className="md:hidden" />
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
