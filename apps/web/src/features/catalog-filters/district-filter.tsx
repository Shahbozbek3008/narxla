'use client';

import { ALL_DISTRICTS } from '@e-master/api';
import { cn, PathIcon, ResponsiveSelect } from '@e-master/ui';
import { ChevronDown } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useOptimistic } from 'react';
import type { CatalogFilters } from '@/shared/filters';
import { ICONS } from '@/shared/icons';
import { filterPill } from './filter-pill';
import { useDistrictOptions } from './use-catalog-options';
import { useApplyFilters } from './use-apply-filters';

export function DistrictFilter({ filters, className }: { filters: CatalogFilters; className?: string }) {
  const t = useTranslations();
  const apply = useApplyFilters(filters);
  const options = useDistrictOptions();
  const [current, setCurrent] = useOptimistic(filters.district);

  return (
    <ResponsiveSelect<string>
      caption={t('filters.district')}
      value={current}
      resetValue={ALL_DISTRICTS}
      options={options}
      align="end"
      onValueChange={(district) => apply({ district }, () => setCurrent(district))}
      renderTrigger={({ current: option, active, open }) => (
        <button type="button" className={filterPill(active ? 'applied' : 'idle', cn('max-w-[220px]', className))}>
          <PathIcon d={ICONS.pin} size={15} className={cn(!active && 'text-fg-3')} />
          <span className="truncate">{active ? option?.label : t('districts.all')}</span>
          <ChevronDown size={14} strokeWidth={1.75} className={cn('shrink-0 transition-transform duration-200', !active && 'text-fg-3', open && 'rotate-180')} />
        </button>
      )}
    />
  );
}
