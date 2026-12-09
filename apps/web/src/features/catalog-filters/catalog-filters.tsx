'use client';

import { ALL_CATEGORIES_ICON, ALL_DISTRICTS, CATEGORY_ICONS, type Category } from '@e-master/api';
import { cn, Form, FormInput, FormSelect, PathIcon } from '@e-master/ui';
import { useTranslations } from 'next-intl';
import { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useIntlRouter as useRouter, usePathname } from '@/i18n/navigation';
import { filtersToSearch, type CatalogFilters as Filters } from '@/shared/filters';
import { ICONS } from '@/shared/icons';
import { useCatalogTransition } from './catalog-transition';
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
  const { start: startTransition } = useCatalogTransition();
  const form = useForm<FilterValues>({ values: toValues(filters) });
  const values = useWatch({ control: form.control });
  const categoryOptions = useCategoryOptions(counts);
  const districtOptions = useDistrictOptions();
  const shortLabel = useShortLabel();
  useEffect(() => {
    let timer = 0;
    const unsubscribe = form.subscribe({
      formState: { values: true },
      callback: ({ values: next, name }) => {
        if (!name) return;
        window.clearTimeout(timer);
        const href = `${pathname}${filtersToSearch(toFilters(next))}`;
        timer = window.setTimeout(() => startTransition(() => router.replace(href, { scroll: false })), name === 'q' ? SEARCH_DELAY : 0);
      },
    });
    return () => {
      unsubscribe();
      window.clearTimeout(timer);
    };
  }, [form, pathname, router, startTransition]);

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
          clearable
          placeholder={t('searchPlaceholder')}
          aria-label={t('search')}
          prefix={<PathIcon d={ICONS.search} size={16} className="text-fg-3" />}
          fieldClassName="col-span-full md:col-span-1"
          className="h-[38px] rounded-[9px] bg-s1 pl-[34px] text-base focus:shadow-none md:h-[42px] md:rounded-[10px] md:pl-9 md:text-[15px] pr-10 [&::-webkit-search-cancel-button]:hidden"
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
