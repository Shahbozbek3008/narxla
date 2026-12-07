import type { AdminKind, AdminRecord } from '@e-master/api';
import { useQueries } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { adminApi } from '@/shared/api/client';
import { queryKeys } from '@/shared/api/query-keys';
import { ADMIN_KINDS } from '@/shared/config/routes';

const DEBOUNCE_MS = 220;
const MIN_LENGTH = 2;
const PER_KIND = 4;

export type FoundRecord = { kind: AdminKind; record: AdminRecord[AdminKind] };

function useDebounced(value: string) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [value]);
  return debounced;
}

export function useRecordSearch(raw: string) {
  const q = useDebounced(raw.trim());
  const enabled = q.length >= MIN_LENGTH;

  return useQueries({
    queries: ADMIN_KINDS.map((kind) => ({
      queryKey: queryKeys.list(kind, { q }),
      queryFn: () => adminApi.list(kind, { q }),
      enabled,
      staleTime: 10_000,
    })),
    combine: (results) => ({
      searching: enabled && (results.some((result) => result.isFetching) || q !== raw.trim()),
      records: enabled
        ? results.flatMap((result, index) =>
            (result.data?.items ?? []).slice(0, PER_KIND).map((record): FoundRecord => ({ kind: ADMIN_KINDS[index]!, record })),
          )
        : [],
    }),
  });
}
