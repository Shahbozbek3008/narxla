'use client';

import { formatDuration, type Media } from '@e-master/api';
import { Lightbox, PathIcon } from '@e-master/ui';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import { ICONS } from '@/shared/icons';
import { MediaCarousel } from '@/shared/media-carousel';
import { coverStyle, toLightbox } from '@/shared/media';

type MediaGalleryProps = { media: Media[]; className?: string };

export function MediaGallery({ media, className }: MediaGalleryProps) {
  const t = useTranslations('ui');
  const [index, setIndex] = useState<number | null>(null);
  const items = useMemo(() => toLightbox(media), [media]);

  return (
    <div className={className}>
      <MediaCarousel media={media} onOpen={setIndex} className="md:hidden" />
      <div className="hidden gap-2 md:grid md:grid-cols-[repeat(auto-fill,minmax(min(100%,160px),1fr))]">
        {media.map((item, position) => (
          <button
            key={item.id}
            type="button"
            aria-label={`${t('gallery')} ${position + 1}`}
            onClick={() => setIndex(position)}
            style={coverStyle(item)}
            className="relative grid aspect-[4/3] cursor-zoom-in place-items-center rounded-lg border border-line bg-s3 bg-cover bg-center text-white"
          >
            {item.kind === 'VIDEO' && (
              <>
                <PathIcon d={ICONS.video} size={28} />
                {item.duration !== null && (
                  <span className="tnum absolute right-1.5 bottom-1.5 flex h-5 items-center rounded px-1.5 text-[11px] text-white [background:rgba(0,0,0,.6)]">
                    {formatDuration(item.duration)}
                  </span>
                )}
              </>
            )}
          </button>
        ))}
      </div>
      <Lightbox items={items} index={index} onIndexChange={setIndex} />
    </div>
  );
}
