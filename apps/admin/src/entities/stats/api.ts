import { useQuery } from '@tanstack/react-query';
import { adminApi } from '@/shared/api/client';
import { queryKeys } from '@/shared/api/query-keys';

export const useStats = () => useQuery({ queryKey: queryKeys.stats, queryFn: () => adminApi.stats() });

export const useQueue = () => useQuery({ queryKey: queryKeys.queue, queryFn: () => adminApi.queue() });
