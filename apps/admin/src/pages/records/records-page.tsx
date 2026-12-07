import type { AdminKind, AdminListQuery } from '@e-master/api';
import { Button } from '@e-master/ui';
import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router';
import { useTranslations } from 'use-intl';
import { isStatusOf, useRecords } from '@/entities/record';
import { RecordsToolbar } from '@/features/records-toolbar/records-toolbar';
import { ALL_STATUSES, EMPTY_TOOLBAR, activeToolbarCount, type ToolbarValues } from '@/features/records-toolbar/toolbar-values';
import { useReviewTarget } from '@/shared/lib/use-review-target';
import { RecordsList } from '@/widgets/records-list/records-list';
import { ReviewPanel } from '@/widgets/review-panel/review-panel';

const PARAMS = { q: 'q', status: 'status' } as const;

export function RecordsPage<K extends AdminKind>({ kind }: { kind: K }) {
  const t = useTranslations('admin');
  const [params, setParams] = useSearchParams();
  const { open } = useReviewTarget();
  const rawStatus = params.get(PARAMS.status);
  const status = isStatusOf(kind, rawStatus) ? rawStatus : undefined;
  const q = params.get(PARAMS.q) ?? '';
  const query = useMemo<AdminListQuery<K>>(() => ({ status, q: q || undefined }), [status, q]);
  const { data, isPending } = useRecords(kind, query);
  const title = t(`nav.${kind as AdminKind}`);
  const values = useMemo<ToolbarValues>(() => ({ q, status: status ?? ALL_STATUSES }), [q, status]);

  const change = useCallback(
    (next: ToolbarValues) =>
      setParams(
        (current) => {
          const search = new URLSearchParams(current);
          if (next.q.trim()) search.set(PARAMS.q, next.q.trim());
          else search.delete(PARAMS.q);
          if (next.status !== ALL_STATUSES) search.set(PARAMS.status, next.status);
          else search.delete(PARAMS.status);
          return search;
        },
        { replace: true },
      ),
    [setParams],
  );

  return (
    <>
      <title>{`${title} · ${t('meta.title')}`}</title>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="m-0 font-display text-[clamp(24px,3vw,28px)] font-semibold tracking-[-0.04em]">{title}</h1>
        {data && <span className="text-[13px] text-fg-3">{t('list.count', { count: data.items.length })}</span>}
      </div>
      <RecordsToolbar key={kind} kind={kind} values={values} counts={data?.counts ?? {}} onChange={change} />
      <RecordsList
        kind={kind}
        records={data?.items}
        loading={isPending}
        onOpen={kind === 'users' ? undefined : (id) => open({ kind, id })}
        emptyAction={
          activeToolbarCount(values) > 0 && (
            <Button type="button" variant="secondary" size="md" onClick={() => change(EMPTY_TOOLBAR)}>
              {t('list.resetFilters')}
            </Button>
          )
        }
      />
      <ReviewPanel />
    </>
  );
}
