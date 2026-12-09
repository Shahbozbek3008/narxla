'use client';

import { CITIES, CITY_COOKIE, type City } from '@e-master/api';
import { cn, Form, FormInput, PathIcon, ResponsiveDialog, useIsMobile } from '@e-master/ui';
import { Check, ChevronDown } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { ICONS } from '@/shared/icons';

type SearchValues = { q: string };

const YEAR = 60 * 60 * 24 * 365;
const SEARCH_ICON = 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.35-4.35';

const normalize = (value: string) => value.toLocaleLowerCase().replace(/[‘’ʻʼ'`]/g, '');

export function CityPicker({ initialCity, className }: { initialCity: City; className?: string }) {
  const t = useTranslations();
  const mobile = useIsMobile();
  const [city, setCity] = useState(initialCity);
  const [open, setOpen] = useState(false);
  const form = useForm<SearchValues>({ defaultValues: { q: '' } });
  const query = normalize(useWatch({ control: form.control, name: 'q' }).trim());
  const cities = CITIES.filter((item) => !query || normalize(t(`cities.${item}`)).includes(query));
  const current = t(`cities.${city}`);

  const toggle = (next: boolean) => {
    setOpen(next);
    if (!next) form.reset();
  };

  const choose = (next: City) => {
    setCity(next);
    document.cookie = `${CITY_COOKIE}=${next}; path=/; max-age=${YEAR}; samesite=lax`;
    toggle(false);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => toggle(true)}
        aria-haspopup="dialog"
        aria-label={t('cityPicker.label', { city: current })}
        className={cn(
          'group flex h-[34px] max-w-[160px] min-w-0 items-center gap-1 rounded-lg px-1.5 md:gap-1.5 md:px-2 text-sm font-medium text-fg-2 transition-colors hover:bg-s2 hover:text-fg',
          className,
        )}
      >
        <PathIcon d={ICONS.pin} size={15} className="shrink-0 text-fg-3 transition-colors group-hover:text-accent-text" />
        <span className="truncate">{current}</span>
        <ChevronDown size={14} className="hidden shrink-0 text-fg-3 sm:block" />
      </button>
      <ResponsiveDialog open={open} onOpenChange={toggle} title={t('cityPicker.title')} className="md:max-w-[640px] md:p-7">
        <Form form={form} onSubmit={() => cities[0] && choose(cities[0])} role="search" className="mt-4">
          <FormInput<SearchValues, 'q'>
            name="q"
            type="search"
            clearable
            autoFocus={!mobile}
            autoComplete="off"
            aria-label={t('cityPicker.search')}
            placeholder={t('cityPicker.search')}
            prefix={<PathIcon d={SEARCH_ICON} size={15} className="text-fg-3" />}
            className="h-11 pr-10 pl-9 [&::-webkit-search-cancel-button]:hidden"
          />
        </Form>
        <div className="mt-4 min-h-[180px] pb-[max(16px,env(safe-area-inset-bottom))] md:pb-0">
          {cities.length > 0 ? (
            <ul className="m-0 grid list-none grid-cols-2 gap-1 p-0 md:grid-cols-3">
              {cities.map((item) => {
                const selected = item === city;
                return (
                  <li key={item}>
                    <button
                      type="button"
                      aria-pressed={selected}
                      onClick={() => choose(item)}
                      className={cn(
                        'flex h-11 w-full items-center justify-between gap-2 rounded-lg px-3 text-left text-sm transition-colors',
                        selected ? 'bg-accent-soft font-semibold text-accent-text' : 'text-fg hover:bg-s2',
                      )}
                    >
                      <span className="truncate">{t(`cities.${item}`)}</span>
                      {selected && <Check size={15} strokeWidth={2.5} className="shrink-0" />}
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="m-0 grid min-h-[180px] place-items-center text-sm text-fg-3">{t('cityPicker.empty')}</p>
          )}
        </div>
      </ResponsiveDialog>
    </>
  );
}
