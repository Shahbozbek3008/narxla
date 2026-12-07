import type { Media } from '@e-master/api';
import type { LightboxItem } from '@e-master/ui';
import type { CSSProperties } from 'react';

const DIM = 'linear-gradient(rgba(0,0,0,.4),rgba(0,0,0,.4))';

export const previewUrl = (media: Media) => (media.kind === 'VIDEO' ? (media.posterUrl ?? '') : media.url);

export function coverStyle(media: Media | null | undefined): CSSProperties {
  if (!media) return {};
  const image = `url("${previewUrl(media)}")`;
  return { backgroundImage: media.kind === 'VIDEO' ? `${DIM}, ${image}` : image };
}

export const largeUrl = (url: string) => url.replace('w=480', 'w=1600').replace('q=70', 'q=80');

export const toLightbox = (items: Media[]): LightboxItem[] =>
  items.map((media) => ({
    kind: media.kind,
    url: media.kind === 'VIDEO' ? media.url : largeUrl(media.url),
    posterUrl: media.posterUrl,
  }));
