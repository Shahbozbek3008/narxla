'use client';

import {
  ALL_DISTRICTS,
  DISTRICTS,
  districtsOf,
  REGION_SLUGS,
  regionName,
  type GeoLocale,
  type RegionSlug,
} from '@e-master/api';
import { cn, Form, FormInput, PathIcon, ResponsiveDialog, useIsMobile } from '@e-master/ui';
import { Check, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { useState, type ReactNode } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { usePathname, useRouter } from '@/i18n/navigation';
import { FILTER_KEYS } from '@/shared/filters';
import { ICONS } from '@/shared/icons';
import { useRegion } from '@/shared/region';
import { ROUTES } from '@/shared/routes';
import { useDistrictLabel, useDistrictName } from '@/shared/use-district-names';

type SearchValues = { q: string };

const SEARCH_ICON = 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.35-4.35';
const MAX_RESULTS = 40;
const CATALOGS: string[] = [ROUTES.masters, ROUTES.jobs];

const normalize = (value: string) => value.toLocaleLowerCase().replace(/[‘’ʻʼ'`]/g, '');

/**
 * Two-step location picker: region → its districts (as OLX/Uzum do). Region and district are the
 * visitor's site-wide location (cookies, RegionProvider): choosing one saves it and re-renders the
 * current page. Catalogues start their district filter from it, but their own filter (and clearing
 * it) lives in the URL and never changes this setting. Search spans
 * both levels: "Marg‘ilon" finds the city and selects region + district in one go.
 */
export function CityPicker({ className }: { className?: string }) {
  const t = useTranslations();
  const locale = useLocale() as GeoLocale;
  const mobile = useIsMobile();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const { region, district: savedDistrict, setLocation } = useRegion();
  const districtName = useDistrictName();
  const districtLabel = useDistrictLabel();
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<RegionSlug | null>(null);
  const form = useForm<SearchValues>({ defaultValues: { q: '' } });
  const query = normalize(useWatch({ control: form.control, name: 'q' }).trim());

  const onCatalog = CATALOGS.includes(pathname);
  // The header shows the saved location only; a catalogue's own district filter never changes it.
  const activeDistrict = savedDistrict;
  const label = (slug: string, kind: 'district' | 'city') => (kind === 'city' ? districtLabel(slug) : districtName(slug));

  const toggle = (next: boolean) => {
    setOpen(next);
    if (next) return;
    form.reset();
    setView(null);
  };

  // Picking a location only saves it: the visitor stays on this page, which re-renders for the new place.
  const apply = (nextRegion: RegionSlug, district: string) => {
    toggle(false);
    if (nextRegion === region && district === activeDistrict) return;

    if (onCatalog && params.has(FILTER_KEYS.district)) {
      // A catalogue opened from a shared link carries its own district: drop it so the saved one applies
      // (other filters are kept).
      const search = new URLSearchParams(params);
      search.delete(FILTER_KEYS.district);
      setLocation(nextRegion, district, { refresh: false });
      const qs = search.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    } else {
      setLocation(nextRegion, district);
    }
  };

  const regionResults = REGION_SLUGS.filter((slug) => normalize(regionName(slug, locale)).includes(query));
  const districtResults = query
    ? DISTRICTS.filter((district) => normalize(district.names[locale]).includes(query)).slice(0, MAX_RESULTS)
    : [];

  const buttonLabel =
    activeDistrict === ALL_DISTRICTS
      ? regionName(region, locale, 'short')
      : `${regionName(region, locale, 'short')} · ${districtName(activeDistrict)}`;

  return (
    <>
      <button
        type="button"
        onClick={() => toggle(true)}
        aria-haspopup="dialog"
        aria-label={t('cityPicker.label', { city: buttonLabel })}
        className={cn(
          'group flex h-[34px] max-w-[220px] min-w-0 items-center gap-1 rounded-lg px-1.5 text-sm font-medium text-fg-2 transition-colors hover:bg-s2 hover:text-fg md:gap-1.5 md:px-2',
          className,
        )}
      >
        <PathIcon d={ICONS.pin} size={15} className="shrink-0 text-fg-3 transition-colors group-hover:text-accent-text" />
        <span className="truncate">{buttonLabel}</span>
        <ChevronDown size={14} className="shrink-0 text-fg-3" />
      </button>

      <ResponsiveDialog open={open} onOpenChange={toggle} title={t('cityPicker.title')} className="md:max-w-[680px] md:p-7">
        <Form
          form={form}
          role="search"
          className="mt-4"
          onSubmit={() => {
            if (districtResults[0]) apply(districtResults[0].region, districtResults[0].slug);
            else if (regionResults[0]) apply(regionResults[0], ALL_DISTRICTS);
          }}
        >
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

        <div className="mt-4 max-h-[min(60vh,520px)] min-h-[180px] overflow-y-auto overscroll-contain pb-[max(16px,env(safe-area-inset-bottom))] md:pb-0">
          {query ? (
            regionResults.length + districtResults.length > 0 ? (
              <ul className="m-0 grid list-none gap-1 p-0 md:grid-cols-2">
                {regionResults.map((slug) => (
                  <Option key={slug} onClick={() => setView(slug)} trailing={<ChevronRight size={15} className="shrink-0 text-fg-3" />}>
                    <span className="truncate font-medium">{regionName(slug, locale)}</span>
                  </Option>
                ))}
                {districtResults.map((district) => (
                  <Option
                    key={district.slug}
                    selected={district.region === region && district.slug === activeDistrict}
                    onClick={() => apply(district.region, district.slug)}
                  >
                    <span className="flex min-w-0 flex-col leading-tight">
                      <span className="truncate">{label(district.slug, district.kind)}</span>
                      <span className="truncate text-xs text-fg-3">{regionName(district.region, locale)}</span>
                    </span>
                  </Option>
                ))}
              </ul>
            ) : (
              <p className="m-0 grid min-h-[180px] place-items-center text-sm text-fg-3">{t('cityPicker.empty')}</p>
            )
          ) : view ? (
            <>
              <div className="mb-2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setView(null)}
                  className="-ml-1.5 flex h-8 items-center gap-1 rounded-lg px-1.5 text-sm font-medium text-fg-2 transition-colors hover:bg-s2 hover:text-fg"
                >
                  <ChevronLeft size={16} />
                  {t('cityPicker.back')}
                </button>
                <span className="text-fg-3">/</span>
                <span className="truncate text-sm font-semibold">{regionName(view, locale)}</span>
              </div>
              <ul className="m-0 grid list-none grid-cols-2 gap-1 p-0 md:grid-cols-3">
                <Option
                  className="col-span-full"
                  selected={view === region && activeDistrict === ALL_DISTRICTS}
                  onClick={() => apply(view, ALL_DISTRICTS)}
                >
                  <span className="truncate font-medium">{t('districts.whole', { region: regionName(view, locale) })}</span>
                </Option>
                {districtsOf(view).map((district) => (
                  <Option
                    key={district.slug}
                    selected={view === region && district.slug === activeDistrict}
                    onClick={() => apply(view, district.slug)}
                  >
                    <span className="truncate">{label(district.slug, district.kind)}</span>
                  </Option>
                ))}
              </ul>
            </>
          ) : (
            <ul className="m-0 grid list-none grid-cols-2 gap-1 p-0 md:grid-cols-3">
              {REGION_SLUGS.map((slug) => (
                <Option
                  key={slug}
                  selected={slug === region}
                  onClick={() => setView(slug)}
                  trailing={<ChevronRight size={15} className="shrink-0 opacity-60" />}
                >
                  <span className="truncate">{regionName(slug, locale)}</span>
                </Option>
              ))}
            </ul>
          )}
        </div>
      </ResponsiveDialog>
    </>
  );
}

type OptionProps = { selected?: boolean; onClick: () => void; trailing?: ReactNode; className?: string; children: ReactNode };

function Option({ selected = false, onClick, trailing, className, children }: OptionProps) {
  return (
    <li className={className}>
      <button
        type="button"
        aria-pressed={selected}
        onClick={onClick}
        className={cn(
          'flex min-h-11 w-full items-center justify-between gap-2 rounded-lg px-3 py-1.5 text-left text-sm transition-colors',
          selected ? 'bg-accent-soft font-semibold text-accent-text' : 'text-fg hover:bg-s2',
        )}
      >
        {children}
        {trailing ?? (selected && <Check size={15} strokeWidth={2.5} className="shrink-0" />)}
      </button>
    </li>
  );
}
