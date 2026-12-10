'use client';

import type { Category } from '@e-master/api';
import { cn } from '@e-master/ui';
import { useTranslations } from 'next-intl';
import { useOptimistic } from 'react';
import type { CatalogFilters } from '@/shared/filters';
import { filterPill } from './filter-pill';
import { ALL_CATEGORIES, useCategoryOptions, type CategoryValue } from './use-catalog-options';
import { useApplyFilters } from './use-apply-filters';

type CategoryChipsProps = { filters: CatalogFilters; counts: Record<Category, number>; className?: string };

export function CategoryChips({ filters, counts, className }: CategoryChipsProps) {
  const t = useTranslations();
  const apply = useApplyFilters(filters);
  const options = useCategoryOptions(counts);
  const [current, setCurrent] = useOptimistic<CategoryValue>(filters.category ?? ALL_CATEGORIES);

  const select = (value: CategoryValue) => apply({ category: value === ALL_CATEGORIES ? null : value }, () => setCurrent(value));

  const visible = options.filter((option) => option.value === ALL_CATEGORIES || option.value === current || (option.count ?? 0) > 0);

  return (
    <div role="group" aria-label={t('filters.category')} className={className}>
      {visible.map((option) => {
        const selected = option.value === current;
        const state = !selected ? 'idle' : option.value === ALL_CATEGORIES ? 'current' : 'applied';
        return (
          <button key={option.value} type="button" aria-pressed={selected} onClick={() => select(option.value)} className={filterPill(state)}>
            <span className={cn(!selected && 'text-fg-3')}>{option.icon}</span>
            {option.value === ALL_CATEGORIES ? t('common.all') : option.label}
            <span className={cn('tnum', selected ? 'opacity-70' : 'text-fg-3')}>{option.count}</span>
          </button>
        );
      })}
    </div>
  );
}
