import type { AdminKind, AdminListQuery } from '@e-master/api';

export const queryKeys = {
  session: ['session'] as const,
  stats: ['stats'] as const,
  queue: ['queue'] as const,
  records: (kind: AdminKind) => ['records', kind] as const,
  list: <K extends AdminKind>(kind: K, query: AdminListQuery<K>) => ['records', kind, 'list', query] as const,
  record: (kind: AdminKind, id: string) => ['records', kind, 'item', id] as const,
};
