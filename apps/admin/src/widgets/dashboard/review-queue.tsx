import type { QueueItem } from '@e-master/api';
import { relativeTime } from '@e-master/i18n';
import { blurFadeItem, Button, COLLAPSE_EXIT, MonoTag, Skeleton } from '@e-master/ui';
import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { useTranslations } from 'use-intl';
import { useQueue } from '@/entities/stats';
import { useDistrictName } from '@/shared/lib/use-district-name';
import { useNow } from '@/shared/lib/use-now';
import { useReviewTarget } from '@/shared/lib/use-review-target';

function useQueueText() {
  const t = useTranslations();
  const districtName = useDistrictName();
  const now = useNow();
  return (item: QueueItem) => {
    const ago = relativeTime(item.createdAt, now);
    const when = t(ago.key, { count: ago.count });
    if (item.kind === 'masters') {
      return {
        title: item.name,
        subtitle: `${t(`categories.${item.category}`)} · ${item.districts.map(districtName).join(', ')}`,
      };
    }
    if (item.kind === 'jobs')
      return { title: item.title, subtitle: `${item.ownerName} · ${districtName(item.district)} · ${when}` };
    return { title: item.targetTitle, subtitle: `${t(`reportReasons.${item.reason}`)} · ${when}` };
  };
}

export function ReviewQueue() {
  const t = useTranslations('admin');
  const { data: queue, isPending } = useQueue();
  const { open } = useReviewTarget();
  const describe = useQueueText();

  return (
    <section>
      <h2 className="m-0 mt-7 font-display text-[17px] font-semibold tracking-[-0.02em]">{t('dashboard.queue')}</h2>
      <div className="mt-3 overflow-hidden rounded-xl border border-line bg-s1">
        {isPending ? (
          <div className="flex flex-col gap-3 p-4">
            <Skeleton className="h-10" />
            <Skeleton className="h-10" />
          </div>
        ) : queue && queue.length > 0 ? (
          <ul className="m-0 list-none p-0">
            <AnimatePresence>
              {queue.map((item, index) => {
                const text = describe(item);
                return (
                  <m.li
                    {...blurFadeItem(index)}
                    key={`${item.kind}:${item.id}`}
                    layout="position"
                    exit={COLLAPSE_EXIT}
                    className="flex flex-wrap items-center gap-3 overflow-hidden border-b border-line px-4 py-3 last:border-b-0"
                  >
                    <MonoTag>{t(`kinds.${item.kind}`)}</MonoTag>
                    <div className="min-w-0 flex-[1_1_200px]">
                      <div className="font-semibold">{text.title}</div>
                      <div className="text-xs text-fg-3">{text.subtitle}</div>
                    </div>
                    <Button
                      variant="outline"
                      size="xs"
                      data-row={`${item.kind}:${item.id}`}
                      className="h-[30px] font-medium"
                      onClick={() => open({ kind: item.kind, id: item.id })}
                    >
                      {t('dashboard.view')}
                    </Button>
                  </m.li>
                );
              })}
            </AnimatePresence>
          </ul>
        ) : (
          <div className="p-7 text-center text-fg-3">{t('dashboard.queueEmpty')}</div>
        )}
      </div>
    </section>
  );
}
