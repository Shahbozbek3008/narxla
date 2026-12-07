import type { AdminKind, AdminRecord } from '@e-master/api';
import { Lightbox, SidePanel, Skeleton } from '@e-master/ui';
import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { statusMessageKey, useRecord } from '@/entities/record';
import { ModerationActions } from '@/features/moderate-record';
import { useRecordDetails } from './record-facts';
import { useReviewTarget } from '@/shared/lib/use-review-target';

const mediaOf = (kind: AdminKind, record: AdminRecord[AdminKind]) =>
  kind === 'masters' || kind === 'jobs' ? (record as AdminRecord['masters'] | AdminRecord['jobs']).media : [];

function ReviewBody<K extends AdminKind>({ kind, record }: { kind: K; record: AdminRecord[K] }) {
  const details = useRecordDetails()(kind, record);
  const media = mediaOf(kind, record);
  const [index, setIndex] = useState<number | null>(null);

  return (
    <>
      <div>
        <h2 className="m-0 font-display text-xl font-semibold tracking-[-0.03em]">{details.title}</h2>
        <p className="m-0 mt-0.5 text-fg-2">{details.subtitle}</p>
        {details.rejection && <p className="m-0 mt-2 text-[13px] text-bad">{details.rejection}</p>}
      </div>
      {media.length > 0 && (
        <div className="grid grid-cols-3 gap-1.5">
          {media.map((item, position) => (
            <button
              key={item.id}
              type="button"
              aria-label={`${position + 1} / ${media.length}`}
              onClick={() => setIndex(position)}
              style={{ backgroundImage: `url("${item.kind === 'VIDEO' ? (item.posterUrl ?? '') : item.url}")` }}
              className="aspect-square cursor-zoom-in rounded-lg border border-line bg-s3 bg-cover bg-center"
            />
          ))}
        </div>
      )}
      <dl className="m-0 overflow-hidden rounded-[10px] border border-line">
        {details.facts.map((fact) => (
          <div key={fact.label} className="flex justify-between gap-3 border-b border-line px-3.5 py-2.5 last:border-b-0">
            <dt className="text-fg-3">{fact.label}</dt>
            <dd className="m-0 text-right">
              {fact.href ? (
                <a href={fact.href} target="_blank" rel="noreferrer" className="text-accent-text underline-offset-2 hover:underline">
                  {fact.value}
                </a>
              ) : (
                fact.value
              )}
            </dd>
          </div>
        ))}
      </dl>
      {details.description && <p className="m-0 whitespace-pre-line text-fg-2">{details.description}</p>}
      <Lightbox items={media.map((item) => ({ kind: item.kind, url: item.url, posterUrl: item.posterUrl }))} index={index} onIndexChange={setIndex} />
    </>
  );
}

export function ReviewPanel() {
  const t = useTranslations();
  const { target, close } = useReviewTarget();
  const { data: record, isPending } = useRecord(target?.kind ?? 'masters', target?.id ?? null);
  const kind = target?.kind ?? 'masters';
  const label = record ? `${t(`admin.kinds.${kind}`)} · ${t(statusMessageKey(kind, record.status) as never).toUpperCase()}` : t(`admin.kinds.${kind}`);

  return (
    <SidePanel
      open={target !== null}
      onOpenChange={(open) => !open && close()}
      label={label}
      title={record ? ('title' in record ? record.title : 'name' in record ? (record.name ?? '') : record.targetTitle) : t('admin.review.loading')}
      footer={record ? <ModerationActions kind={kind} record={record} size="panel" onDone={close} /> : undefined}
    >
      {record ? (
        <ReviewBody kind={kind} record={record} />
      ) : isPending ? (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-7 w-2/3" />
          <Skeleton className="aspect-[3/1] w-full" />
          <Skeleton className="h-40 w-full" />
        </div>
      ) : (
        <p className="m-0 text-fg-3">{t('admin.list.empty')}</p>
      )}
    </SidePanel>
  );
}
