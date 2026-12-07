const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

export type RelativeTime =
  | { key: 'time.minutesAgo'; count: number }
  | { key: 'time.hoursAgo'; count: number }
  | { key: 'time.yesterday'; count: number }
  | { key: 'time.daysAgo'; count: number };

export function relativeTime(iso: string, now: number): RelativeTime {
  const diff = now - new Date(iso).getTime();
  if (diff < HOUR) return { key: 'time.minutesAgo', count: Math.max(1, Math.round(diff / MINUTE)) };
  if (diff < DAY) return { key: 'time.hoursAgo', count: Math.round(diff / HOUR) };
  if (diff < 2 * DAY) return { key: 'time.yesterday', count: 1 };
  return { key: 'time.daysAgo', count: Math.floor(diff / DAY) };
}
