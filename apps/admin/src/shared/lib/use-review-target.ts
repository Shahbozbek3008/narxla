import type { AdminKind } from '@e-master/api';
import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router';
import { isAdminKind } from '@/shared/config/routes';

const REVIEW_PARAM = 'review';

export type ReviewTarget = { kind: AdminKind; id: string };

export function useReviewTarget() {
  const [params, setParams] = useSearchParams();
  const raw = params.get(REVIEW_PARAM);

  const target = useMemo<ReviewTarget | null>(() => {
    const [kind, id] = raw?.split(':') ?? [];
    return isAdminKind(kind) && id ? { kind, id } : null;
  }, [raw]);

  const update = useCallback(
    (next: ReviewTarget | null) =>
      setParams((current) => {
        const search = new URLSearchParams(current);
        if (next) search.set(REVIEW_PARAM, `${next.kind}:${next.id}`);
        else search.delete(REVIEW_PARAM);
        return search;
      }),
    [setParams],
  );

  return { target, open: update, close: useCallback(() => update(null), [update]) };
}
