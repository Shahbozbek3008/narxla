import type { AdminKind, AdminRecord } from '@e-master/api';
import { blurFadeItem, COLLAPSE_EXIT, Skeleton } from '@e-master/ui';
import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import type { ReactNode } from 'react';
import { useTranslations } from 'use-intl';
import { RecordStatusBadge, RecordVisualMark, useRecordSummary } from '@/entities/record';
import { ModerationActions } from '@/features/moderate-record';
import { useNow } from '@/shared/lib/use-now';

type RecordsListProps<K extends AdminKind> = {
  kind: K;
  records: AdminRecord[K][] | undefined;
  loading: boolean;
  onOpen?: (id: string) => void;
  emptyAction?: ReactNode;
};

export function RecordsList<K extends AdminKind>({ kind, records, loading, onOpen, emptyAction }: RecordsListProps<K>) {
  const t = useTranslations('admin.list');
  const summarize = useRecordSummary(useNow());

  return (
    <div className="mt-3 overflow-hidden rounded-xl border border-line bg-s1">
      {loading && !records ? (
        <div className="flex flex-col gap-3 p-4">
          {[0, 1, 2, 3].map((row) => (
            <Skeleton key={row} className="h-10" />
          ))}
        </div>
      ) : records && records.length > 0 ? (
        <ul className="m-0 list-none p-0">
          <AnimatePresence>
            {records.map((record, index) => {
              const summary = summarize(kind, record);
              return (
                <m.li
                  {...blurFadeItem(index)}
                  key={record.id}
                  layout="position"
                  exit={COLLAPSE_EXIT}
                  className="flex flex-wrap items-center gap-3 overflow-hidden border-b border-line px-4 py-3 transition-colors last:border-b-0 hover:bg-s2"
                >
                  <RecordVisualMark visual={summary.visual} />
                  {onOpen ? (
                    <button
                      type="button"
                      data-row={`${kind}:${record.id}`}
                      onClick={() => onOpen(record.id)}
                      className="min-w-0 rounded-md outline-offset-4 flex-[1_1_220px] text-left text-fg"
                    >
                      <span className="block font-semibold">{summary.title}</span>
                      <span className="block text-xs text-fg-3">{summary.subtitle}</span>
                    </button>
                  ) : (
                    <div className="min-w-0 flex-[1_1_220px]">
                      <div className="font-semibold">{summary.title}</div>
                      <div className="text-xs text-fg-3">{summary.subtitle}</div>
                    </div>
                  )}
                  <RecordStatusBadge kind={kind} status={record.status} />
                  <ModerationActions kind={kind} record={record} />
                </m.li>
              );
            })}
          </AnimatePresence>
        </ul>
      ) : (
        <div className="flex flex-col items-center gap-4 p-7 text-center text-fg-3">
          {t('empty')}
          {emptyAction}
        </div>
      )}
    </div>
  );
}
