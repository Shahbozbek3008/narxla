'use client';

import type { CatalogPage, MasterSummary, MastersQuery } from '@e-master/api';
import { Button, EmptyState, notify } from '@e-master/ui';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useState, useTransition } from 'react';
import { MasterCard } from '@/entities/master/master-card';
import { loadMastersAction } from '@/server/actions/misc';
import { ROUTES } from '@/shared/routes';
import { useErrorMessage } from '@/shared/use-error-message';

type MastersGridProps = { initial: CatalogPage<MasterSummary>; query: MastersQuery };

export function MastersGrid({ initial, query }: MastersGridProps) {
  const t = useTranslations();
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
    return (
      <EmptyState className="mt-5 flex flex-col items-center gap-4">
        {t('masters.empty')}
        <Button asChild variant="secondary" size="md">
          <Link href={ROUTES.masters}>{t('common.resetFilters')}</Link>
        </Button>
      </EmptyState>
    );
  }

  return (
    <>
      <div className="mt-5 grid grid-cols-[repeat(auto-fill,minmax(min(100%,290px),1fr))] gap-3 md:gap-4">
        {items.map((master) => (
          <MasterCard key={master.id} master={master} />
        ))}
      </div>
      {cursor && (
        <div className="mt-6 flex justify-center">
          <Button variant="secondary" size="lg" disabled={pending} onClick={loadMore} className="w-full font-medium md:w-auto">
            {t('common.showMore')}
          </Button>
        </div>
      )}
    </>
  );
}
