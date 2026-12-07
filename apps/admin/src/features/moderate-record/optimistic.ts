import type { AdminKind, AdminList, AdminListQuery, AdminRecord, QueueItem } from '@e-master/api';
import type { QueryClient, QueryKey } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api/query-keys';

export type ModerationTarget = { kind: AdminKind; id: string; status: string };

type Snapshot = [QueryKey, unknown][];

type AnyList = AdminList<AdminKind>;

const shift = (counts: AnyList['counts'], from: string, to: string) => {
  const next: Record<string, number | undefined> = { ...counts };
  next[from] = Math.max(0, (next[from] ?? 1) - 1);
  next[to] = (next[to] ?? 0) + 1;
  return next as AnyList['counts'];
};

const updateList = (list: AnyList, query: AdminListQuery<AdminKind> | undefined, { id, status }: ModerationTarget): AnyList => {
  const current = list.items.find((item) => item.id === id);
  if (!current) return list;
  const counts = shift(list.counts, current.status, status);
  const items =
    query?.status && query.status !== status
      ? list.items.filter((item) => item.id !== id)
      : list.items.map((item) => (item.id === id ? ({ ...item, status } as AdminRecord[AdminKind]) : item));
  return { items, counts };
};

export async function applyOptimistic(client: QueryClient, target: ModerationTarget): Promise<Snapshot> {
  const lists = { queryKey: [...queryKeys.records(target.kind), 'list'] };
  const record = queryKeys.record(target.kind, target.id);
  await Promise.all([
    client.cancelQueries(lists),
    client.cancelQueries({ queryKey: record }),
    client.cancelQueries({ queryKey: queryKeys.queue }),
  ]);

  const snapshot: Snapshot = [
    ...client.getQueriesData(lists),
    [record, client.getQueryData(record)],
    [queryKeys.queue, client.getQueryData(queryKeys.queue)],
  ];

  for (const [key, data] of client.getQueriesData<AnyList>(lists)) {
    if (data) client.setQueryData<AnyList>(key, updateList(data, key[3] as AdminListQuery<AdminKind> | undefined, target));
  }
  client.setQueryData<AdminRecord[AdminKind]>(record, (data) =>
    data ? ({ ...data, status: target.status } as AdminRecord[AdminKind]) : data,
  );
  client.setQueryData<QueueItem[]>(queryKeys.queue, (items) =>
    items?.filter((item) => !(item.kind === target.kind && item.id === target.id)),
  );

  return snapshot;
}

export const restoreSnapshot = (client: QueryClient, snapshot: Snapshot | undefined) =>
  snapshot?.forEach(([key, data]) => client.setQueryData(key, data));
