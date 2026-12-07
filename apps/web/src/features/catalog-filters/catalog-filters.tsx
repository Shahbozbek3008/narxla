'use client';

import { ALL_CATEGORIES_ICON, ALL_DISTRICTS, CATEGORY_ICONS, type Category } from '@e-master/api';
import { cn, Form, FormInput, FormSelect, PathIcon } from '@e-master/ui';
import { useTranslations } from 'next-intl';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useTransition } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { filtersToSearch, type CatalogFilters as Filters } from '@/shared/filters';
import { ICONS } from '@/shared/icons';
import { ALL_CATEGORIES, useCategoryOptions, useDistrictOptions, useShortLabel, type CategoryValue } from './use-catalog-options';

type FilterValues = { q: string; district: string; category: CategoryValue };

type CatalogFiltersProps = {
  filters: Filters;
  counts: Record<Category, number>;
  searchable?: boolean;
};

const SEARCH_DELAY = 300;

const toValues = (filters: Filters): FilterValues => ({ q: filters.q, district: filters.district, category: filters.category ?? ALL_CATEGORIES });

const toFilters = (values: FilterValues): Filters => ({
  q: values.q,
  district: values.district,
  category: values.category === ALL_CATEGORIES ? null : values.category,
});

export function CatalogFilters({ filters, counts, searchable = false }: CatalogFiltersProps) {
  const t = useTranslations('filters');
  const router = useRouter();
  const pathname = usePathname();
  const [, startTransition] = useTransition();
  const form = useForm<FilterValues>({ values: toValues(filters) });
  const values = useWatch({ control: form.control });
  const categoryOptions = useCategoryOptions(counts);
  const districtOptions = useDistrictOptions();
  const shortLabel = useShortLabel();
  const href = `${pathname}${filtersToSearch(toFilters({ ...toValues(filters), ...values }))}`;
  const current = `${pathname}${filtersToSearch(filters)}`;

  useEffect(() => {
    if (href === current) return;
    const delay = values.q !== filters.q ? SEARCH_DELAY : 0;
    const timer = window.setTimeout(() => startTransition(() => router.replace(href, { scroll: false })), delay);
    return () => window.clearTimeout(timer);
  }, [href, current, values.q, filters.q, router]);

  const category = values.category ?? ALL_CATEGORIES;

  return (
    <Form
      form={form}
      onSubmit={() => undefined}
      role="search"
      className={cn(
        'grid grid-cols-2 gap-2',
        searchable ? 'mt-5 md:grid-cols-[minmax(0,1fr)_240px_max-content]' : 'mt-4 md:grid-cols-[max-content_max-content]',
      )}
    >
      {searchable && (
        <FormInput<FilterValues, 'q'>
          name="q"
          type="search"
          maxLength={80}
          placeholder={t('searchPlaceholder')}
          aria-label={t('search')}
          prefix={<PathIcon d={ICONS.search} size={16} className="text-fg-3" />}
          fieldClassName="col-span-full md:col-span-1"
          className="h-[38px] rounded-[9px] bg-s1 pl-[34px] text-base focus:shadow-none md:h-[42px] md:rounded-[10px] md:pl-9 md:text-[15px] [&::-webkit-search-cancel-button]:hidden"
        />
      )}
      <FormSelect<FilterValues, 'district', string>
        name="district"
        caption={t('district')}
        resetValue={ALL_DISTRICTS}
        options={districtOptions}
        icon={<PathIcon d={ICONS.pin} size={15} />}
        display={shortLabel}
        className={searchable ? undefined : 'md:min-w-[180px]'}
      />
      <FormSelect<FilterValues, 'category', CategoryValue>
        name="category"
        caption={t('category')}
        resetValue={ALL_CATEGORIES}
        options={categoryOptions}
        icon={<PathIcon d={category === ALL_CATEGORIES ? ALL_CATEGORIES_ICON : CATEGORY_ICONS[category]} size={15} />}
        display={shortLabel}
        align={searchable ? 'end' : 'start'}
        className={searchable ? undefined : 'md:min-w-[180px]'}
      />
    </Form>
  );
}
