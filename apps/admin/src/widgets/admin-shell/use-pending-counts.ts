import { useStats } from '@/entities/stats';
import type { NavKey } from '@/shared/config/nav';

export function usePendingCounts(): Partial<Record<NavKey, number>> {
  const { data } = useStats();
  if (!data) return {};
  return { masters: data.masters.pending, jobs: data.jobs.pending, reports: data.reports.open };
}
