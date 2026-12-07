import type { Media, MediaKind } from '@e-master/api';
import { presignAction } from '@/server/actions/misc';

export const mediaKindOf = (file: File): MediaKind => (file.type.startsWith('video/') ? 'VIDEO' : 'PHOTO');

export async function uploadFile(file: File): Promise<Media | null> {
  const ticket = await presignAction({ kind: mediaKindOf(file), contentType: file.type, size: file.size });
  if (!ticket.ok) return null;
  if (ticket.data.uploadUrl) {
    const response = await fetch(ticket.data.uploadUrl, { method: 'PUT', body: file, headers: { 'Content-Type': file.type } }).catch(() => null);
    if (!response?.ok) return null;
  }
  return ticket.data.media;
}
