'use client';

import { DEFAULT_JOB_SORT, JOB_SORTS, type JobSort } from '@e-master/api';
import { cn, ResponsiveSelect } from '@e-master/ui';
import { ArrowDownUp, ChevronDown } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useOptimistic } from 'react';
import type { CatalogFilters } from '@/shared/filters';
import { useApplyFilters } from './use-apply-filters';

export function SortSelect({ filters, className }: { filters: CatalogFilters; className?: string }) {
  const t = useTranslations('filters');
  const apply = useApplyFilters(filters);
  const [current, setCurrent] = useOptimistic(filters.sort);
  const options = JOB_SORTS.map((value) => ({ value, label: t(`sorts.${value}`) }));

  return (
    <ResponsiveSelect<JobSort>
      caption={t('sort')}
      value={current}
      resetValue={DEFAULT_JOB_SORT}
      options={options}
      align="end"
      onValueChange={(sort) => apply({ sort }, () => setCurrent(sort))}
      renderTrigger={({ current: option, open }) => (
        <button
          type="button"
          className={cn('flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-2 text-sm text-fg-2 transition-colors hover:bg-s2 hover:text-fg', className)}
        >
          <ArrowDownUp size={14} strokeWidth={1.75} className="text-fg-3" />
          <span className="font-medium text-fg">{option?.label}</span>
          <ChevronDown size={14} strokeWidth={1.75} className={cn('text-fg-3 transition-transform duration-200', open && 'rotate-180')} />
        </button>
      )}
    />
  );
}
