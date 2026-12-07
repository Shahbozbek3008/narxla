import type { AdminKind } from '@e-master/api';
import { FormInput, PathIcon, Segmented } from '@e-master/ui';
import { useEffect } from 'react';
import { Controller, FormProvider, useForm } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import { STATUS_FILTERS } from '@/entities/record';

import { ALL_STATUSES, type ToolbarValues } from './toolbar-values';

type RecordsToolbarProps = {
  kind: AdminKind;
  values: ToolbarValues;
  counts: Partial<Record<string, number>>;
  onChange: (values: ToolbarValues) => void;
};

const SEARCH_ICON = 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.35-4.35';
const SEARCH_DEBOUNCE_MS = 300;
const SEARCH_MAX = 80;

export function RecordsToolbar({ kind, values, counts, onChange }: RecordsToolbarProps) {
  const t = useTranslations('admin');
  const form = useForm<ToolbarValues>({ values });

  useEffect(() => {
    let timer = 0;
    const unsubscribe = form.subscribe({
      formState: { values: true },
      callback: ({ values: next, name }) => {
        if (!name) return;
        window.clearTimeout(timer);
        timer = window.setTimeout(() => onChange(next), name === 'q' ? SEARCH_DEBOUNCE_MS : 0);
      },
    });
    return () => {
      unsubscribe();
      window.clearTimeout(timer);
    };
  }, [form, onChange]);

  const options = [
    { value: ALL_STATUSES, label: t('list.all'), count: counts.ALL ?? 0 },
    ...STATUS_FILTERS[kind].map((value) => ({ value, label: t(`statusFilter.${value}`), count: counts[value] ?? 0 })),
  ];

  return (
    <FormProvider {...form}>
      <form role="search" onSubmit={(event) => event.preventDefault()} className="mt-4 flex flex-wrap items-center gap-2">
        <FormInput<ToolbarValues, 'q'>
          name="q"
          type="search"
          clearable
          aria-label={t('list.search')}
          placeholder={t('list.search')}
          maxLength={SEARCH_MAX}
          prefix={<PathIcon d={SEARCH_ICON} size={15} className="text-fg-3" />}
          fieldClassName="flex-[1_1_240px] max-w-[360px]"
          className="h-[38px] bg-s1 pr-10 pl-8 text-sm [&::-webkit-search-cancel-button]:hidden"
        />
        <Controller
          control={form.control}
          name="status"
          render={({ field }) => (
            <Segmented label={t('list.statusFilter')} value={field.value} options={options} onChange={field.onChange} size="sm" className="max-w-full" />
          )}
        />
      </form>
    </FormProvider>
  );
}
