'use client';

import { ALL_DISTRICTS, type CatalogPage, type MasterSummary, type MastersQuery } from '@e-master/api';
import { BlurFade, Button, EmptyState, notify, staggerDelay } from '@e-master/ui';
import { useTranslations } from 'next-intl';
import { useState, useTransition } from 'react';
import { Link } from '@/i18n/navigation';
import { MasterCard } from '@/entities/master/master-card';
import { MasterCallButton } from '@/features/contact-master/master-call-button';
import { loadMastersAction } from '@/server/actions/misc';
import { activeFilterCount, filtersToSearch } from '@/shared/filters';
import { useRegion } from '@/shared/region';
import { ROUTES } from '@/shared/routes';
import { useErrorMessage } from '@/shared/use-error-message';

type MastersGridProps = { initial: CatalogPage<MasterSummary>; query: MastersQuery };

const PAGE_STAGGER = 12;

export function MastersGrid({ initial, query }: MastersGridProps) {
  const t = useTranslations();
  const { district: savedDistrict } = useRegion();
  const errorMessage = useErrorMessage();
  const [items, setItems] = useState(initial.items);
  const [cursor, setCursor] = useState(initial.nextCursor);
  const [pending, startTransition] = useTransition();

  const loadMore = () =>
    startTransition(async () => {
      if (!cursor) return;
      const result = await loadMastersAction({ ...query, cursor });
      if (!result.ok) {
        notify(errorMessage(result));
        return;
      }
      setItems((current) => [...current, ...result.data.items]);
      setCursor(result.data.nextCursor);
    });

  if (items.length === 0) {
    const filtered = activeFilterCount({ category: query.category ?? null, district: query.district ?? ALL_DISTRICTS, q: query.q }) > 0;
    return (
      <EmptyState className="mt-5 flex flex-col items-center gap-4">
        {t('masters.empty')}
        {filtered && (
          <Button asChild variant="secondary" size="md">
            <Link href={`${ROUTES.masters}${filtersToSearch({ district: ALL_DISTRICTS }, savedDistrict)}`}>{t('common.resetFilters')}</Link>
          </Button>
        )}
      </EmptyState>
    );
  }

  return (
    <>
      <div className="mt-5 grid grid-cols-[repeat(auto-fill,minmax(min(100%,290px),1fr))] gap-3 md:gap-4">
        {items.map((master, index) => (
          <BlurFade key={master.id} inView delay={staggerDelay(index % PAGE_STAGGER)}>
            <MasterCard master={master} action={<MasterCallButton masterId={master.id} name={master.name} />} />
          </BlurFade>
        ))}
      </div>
      {cursor && (
        <div className="mt-6 flex justify-center">
          <Button variant="secondary" size="lg" loading={pending} onClick={loadMore} className="w-full font-medium md:w-auto">
            {t('common.showMore')}
          </Button>
        </div>
      )}
    </>
  );
}
