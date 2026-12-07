import type { AdminKind, AdminListQuery } from '@e-master/api';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { adminApi } from '@/shared/api/client';
import { queryKeys } from '@/shared/api/query-keys';

export const useRecords = <K extends AdminKind>(kind: K, query: AdminListQuery<K>) =>
  useQuery({ queryKey: queryKeys.list(kind, query), queryFn: () => adminApi.list(kind, query), placeholderData: keepPreviousData });

export const useRecord = <K extends AdminKind>(kind: K, id: string | null) =>
  useQuery({ queryKey: queryKeys.record(kind, id ?? ''), queryFn: () => adminApi.get(kind, id!), enabled: id !== null });
