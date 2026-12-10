'use client';

import type { Category } from '@e-master/api';
import { cn } from '@e-master/ui';
import { useTranslations } from 'next-intl';
import { useEffect, useOptimistic, useState } from 'react';
import type { CatalogFilters } from '@/shared/filters';
import { filterPill, type FilterPillState } from './filter-pill';
import { ALL_CATEGORIES, useCategoryOptions, type CategoryValue } from './use-catalog-options';
import { useApplyFilters } from './use-apply-filters';

const MAX_COUNT = 99;

const COUNTER: Record<FilterPillState, string> = {
  idle: 'bg-s3 text-fg-3',
  current: 'bg-line-2 text-fg-2',
  applied: 'bg-accent text-on-accent',
};

const lastCounts = new Map<CategoryValue, number>();

type CounterProps = { value: CategoryValue; count: number; state: FilterPillState };

function Counter({ value, count, state }: CounterProps) {
  const [changed] = useState(() => {
    const previous = lastCounts.get(value);
    return previous !== undefined && previous !== count;
  });

  useEffect(() => {
    lastCounts.set(value, count);
  }, [value, count]);

  return (
    <span
      className={cn(
        'ml-0.5 inline-flex h-5 min-w-5 items-center justify-center overflow-hidden rounded-full px-1.5 text-[11px] leading-none font-semibold tnum',
        COUNTER[state],
      )}
    >
      <span className={cn(changed && 'animate-count-tick')}>{count > MAX_COUNT ? `${MAX_COUNT}+` : count}</span>
    </span>
  );
}

type CategoryChipsProps = { filters: CatalogFilters; counts: Record<Category, number>; className?: string };

export function CategoryChips({ filters, counts, className }: CategoryChipsProps) {
  const t = useTranslations();
  const apply = useApplyFilters(filters);
  const options = useCategoryOptions(counts);
  const [current, setCurrent] = useOptimistic<CategoryValue>(filters.category ?? ALL_CATEGORIES);

  const select = (value: CategoryValue) => apply({ category: value === ALL_CATEGORIES ? null : value }, () => setCurrent(value));

  const [all, ...categories] = options;
  const visible = categories
    .filter((option) => option.value === current || (option.count ?? 0) > 0)
    .sort((a, b) => (b.count ?? 0) - (a.count ?? 0));

  return (
    <div role="group" aria-label={t('filters.category')} className={className}>
      {[all, ...visible].map((option) => {
        if (!option) return null;
        const isAll = option.value === ALL_CATEGORIES;
        const selected = option.value === current;
        const state: FilterPillState = !selected ? 'idle' : isAll ? 'current' : 'applied';
        return (
          <button key={option.value} type="button" aria-pressed={selected} onClick={() => select(option.value)} className={filterPill(state)}>
            {selected && <span className="animate-pop-in">{option.icon}</span>}
            {isAll ? t('common.all') : option.label}
            {!isAll && <Counter key={`${option.value}-${option.count ?? 0}`} value={option.value} count={option.count ?? 0} state={state} />}
          </button>
        );
      })}
    </div>
  );
}
