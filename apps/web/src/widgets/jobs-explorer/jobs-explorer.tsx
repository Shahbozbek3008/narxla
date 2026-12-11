'use client';

import { ALL_DISTRICTS, CATEGORY_ICONS, shortBudget, type CatalogPage, type JobSummary, type JobsQuery } from '@e-master/api';
import { BlurFade, Button, cn, EmptyState, notify, PathIcon, Segmented, staggerDelay } from '@e-master/ui';
import { X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useMemo, useState, useTransition } from 'react';
import { Link } from '@/i18n/navigation';
import { JobCard } from '@/entities/job/job-card';
import { JobRow } from '@/entities/job/job-row';
import { useAuth } from '@/features/auth';
import { DistrictFilter } from '@/features/catalog-filters/district-filter';
import { CatalogResults } from '@/features/catalog-filters/catalog-transition';
import { CategoryChips } from '@/features/catalog-filters/category-chips';
import { SortSelect } from '@/features/catalog-filters/sort-select';
import { loadJobsAction } from '@/server/actions/misc';
import { activeFilterCount, filtersToSearch, type CatalogFilters } from '@/shared/filters';
import { ICONS } from '@/shared/icons';
import { useRegion } from '@/shared/region';
import { ROUTES } from '@/shared/routes';
import { useDistrictName } from '@/shared/use-district-names';
import { useErrorMessage } from '@/shared/use-error-message';
import { MapNotice } from '@/widgets/map/map-notice';
import { MapView, type MapMarker } from '@/widgets/map/map-view';

type View = 'list' | 'map';

const PAGE_STAGGER = 12;

type JobsExplorerProps = { initial: CatalogPage<JobSummary>; query: JobsQuery; filters: CatalogFilters; now: number };

export function JobsExplorer({ initial, query, filters, now }: JobsExplorerProps) {
  const t = useTranslations();
  const errorMessage = useErrorMessage();
  const { viewer, openAuth } = useAuth();
  const { region, district: savedDistrict } = useRegion();
  const districtName = useDistrictName(region);
  const [jobs, setJobs] = useState(initial.items);
  const [cursor, setCursor] = useState(initial.nextCursor);
  const [loading, startLoading] = useTransition();
  const [mobileView, setMobileView] = useState<View>('list');
  const [desktopView, setDesktopView] = useState<View>('map');
  const [selected, setSelected] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const previewJob = jobs.find((job) => job.id === preview);

  useEffect(() => {
    if (!preview) return;
    const closeOnEscape = (event: KeyboardEvent) => event.key === 'Escape' && setPreview(null);
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [preview]);

  const markers = useMemo<MapMarker[]>(
    () =>
      jobs.map((job) => ({
        id: job.id,
        point: job.location,
        label: shortBudget(job.budget) ?? t('common.negotiable'),
        icon: CATEGORY_ICONS[job.category],
        approximate: job.approximate,
        active: job.id === (selected ?? preview),
      })),
    [jobs, selected, preview, t],
  );

  const fitKey = `${jobs.map((job) => job.id).join(',')}:${!!viewer}`;
  const mapOpen = desktopView === 'map';

  const loadMore = () =>
    startLoading(async () => {
      if (!cursor) return;
      const result = await loadJobsAction({ ...query, cursor });
      if (!result.ok) {
        notify(errorMessage(result));
        return;
      }
      setJobs((current) => [...current, ...result.data.items]);
      setCursor(result.data.nextCursor);
    });

  const toggleMobileView = () => {
    setMobileView((current) => (current === 'list' ? 'map' : 'list'));
    window.scrollTo({ top: 0 });
  };

  return (
    <>
      <div className="mt-1.5 flex items-center justify-between gap-3">
        <p className="m-0 min-w-0 text-sm text-fg-2 md:text-[15px]">
          {t.rich('jobs.count', {
            count: initial.total,
            district: districtName(filters.district),
            b: (chunks) => <strong className="font-semibold text-fg">{chunks}</strong>,
          })}
        </p>
        <SortSelect filters={filters} className="-mr-2" />
      </div>

      <div className="sticky top-[53px] z-30 mt-3 bg-bg py-2.5 shadow-[0_0_0_100vmax_var(--bg)] [clip-path:inset(0_-100vmax)] md:top-[61px]">
        <div className="scrollbar-none -mx-[clamp(16px,3vw,24px)] flex items-center gap-2 overflow-x-auto px-[clamp(16px,3vw,24px)] max-md:[mask-image:linear-gradient(to_right,#000_calc(100%-24px),transparent)]">
          <DistrictFilter filters={filters} className="md:order-1 md:ml-auto" />
          <span aria-hidden className="h-5 w-px shrink-0 bg-line-2 md:hidden" />
          <CategoryChips filters={filters} counts={initial.categoryCounts} className="contents" />
          <Segmented<View>
            label={t('jobs.layout')}
            value={desktopView}
            onChange={setDesktopView}
            size="sm"
            className="hidden shrink-0 md:order-2 md:flex"
            options={[
              { value: 'list', label: <span className="sr-only">{t('jobs.showList')}</span>, icon: <PathIcon d={ICONS.list} size={16} /> },
              { value: 'map', label: <span className="sr-only">{t('jobs.map')}</span>, icon: <PathIcon d={ICONS.map} size={16} /> },
            ]}
          />
        </div>
      </div>

      <CatalogResults className="mt-5">
        <div className={cn('grid items-start gap-5', mapOpen && 'md:grid-cols-2 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]')}>
          <div className={cn('@container min-w-0', mobileView === 'map' && 'hidden md:block')}>
            {jobs.length > 0 ? (
              <div className="grid gap-4 @[34rem]:grid-cols-2 @4xl:grid-cols-3 @6xl:grid-cols-4">
                {jobs.map((job, index) => (
                  <BlurFade key={job.id} delay={staggerDelay(index % PAGE_STAGGER)} className="h-full">
                    <JobCard job={job} now={now} active={job.id === selected} onHover={setSelected} />
                  </BlurFade>
                ))}
              </div>
            ) : (
              <EmptyState className="flex flex-col items-center gap-4 py-16">
                {t('jobs.empty')}
                {activeFilterCount(filters) > 0 && (
                  <Button asChild variant="secondary" size="md">
                    <Link href={`${ROUTES.jobs}${filtersToSearch({ district: ALL_DISTRICTS }, savedDistrict)}`}>{t('common.resetFilters')}</Link>
                  </Button>
                )}
              </EmptyState>
            )}
            {cursor && (
              <div className="mt-6 flex justify-center">
                <Button variant="secondary" size="lg" loading={loading} onClick={loadMore} className="w-full font-medium md:w-auto md:min-w-[220px]">
                  {t('common.showMore')}
                </Button>
              </div>
            )}
          </div>

          <div
            className={cn(
              'relative isolate h-[calc(100dvh-300px)] min-h-[320px] overflow-hidden rounded-xl border border-line bg-s2 md:sticky md:top-[133px] md:h-[clamp(400px,calc(100dvh-220px),580px)]',
              mobileView === 'map' ? 'block' : 'hidden',
              mapOpen ? 'md:block' : 'md:hidden',
            )}
          >
            <MapView
              markers={markers}
              fitKey={fitKey}
              followActive
              onMarkerHover={setSelected}
              onMarkerClick={setPreview}
              onMapClick={() => setPreview(null)}
            />
            {!viewer && (
              <MapNotice placement="top">
                {t('jobs.approximateNote')}
                <button type="button" onClick={() => openAuth()} className="text-xs font-semibold text-accent-text">
                  {t('jobs.approximateCta')}
                </button>
              </MapNotice>
            )}
            {previewJob && (
              <div key={previewJob.id} className="absolute inset-x-3 top-[84px] z-[1000] animate-pop-in md:top-[68px] md:right-[60px] md:left-4">
                <div className="relative rounded-xl shadow-3">
                  <JobRow job={previewJob} now={now} />
                  <button
                    type="button"
                    aria-label={t('ui.close')}
                    onClick={() => setPreview(null)}
                    className="absolute -top-2.5 -right-2.5 grid size-7 place-items-center rounded-full border border-line-2 bg-s1 text-fg-2 shadow-2 transition-colors hover:text-fg"
                  >
                    <X size={14} strokeWidth={2} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </CatalogResults>

      <button
        type="button"
        onClick={toggleMobileView}
        className="fixed bottom-[calc(74px+env(safe-area-inset-bottom))] left-1/2 z-[58] flex h-11 -translate-x-1/2 items-center gap-2 rounded-full bg-fg px-[18px] text-sm font-semibold text-bg shadow-[0_10px_28px_rgba(0,0,0,.45)] active:scale-[.96] md:hidden"
      >
        <PathIcon d={mobileView === 'list' ? ICONS.map : ICONS.list} size={16} strokeWidth={1.75} />
        {mobileView === 'list' ? t('jobs.showMap') : t('jobs.showList')}
      </button>
    </>
  );
}
