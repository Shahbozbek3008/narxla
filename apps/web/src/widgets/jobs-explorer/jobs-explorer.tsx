'use client';

import { ALL_DISTRICTS, CATEGORY_ICONS, shortBudget, type CatalogPage, type JobSummary, type JobsQuery } from '@e-master/api';
import { BlurFade, Button, cn, EmptyState, notify, PathIcon, Segmented, staggerDelay } from '@e-master/ui';
import { useTranslations } from 'next-intl';
import { useCallback, useMemo, useState, useTransition } from 'react';
import { Link } from '@/i18n/navigation';
import { JobCard } from '@/entities/job/job-card';
import { useAuth } from '@/features/auth';
import { DistrictFilter } from '@/features/catalog-filters/district-filter';
import { CatalogResults } from '@/features/catalog-filters/catalog-transition';
import { CategoryChips } from '@/features/catalog-filters/category-chips';
import { SortSelect } from '@/features/catalog-filters/sort-select';
import { loadJobsAction } from '@/server/actions/misc';
import { activeFilterCount, filtersToSearch, type CatalogFilters } from '@/shared/filters';
import { ChipScroller } from '@/shared/chip-scroller';
import { ICONS } from '@/shared/icons';
import { useRegion } from '@/shared/region';
import { ROUTES } from '@/shared/routes';
import { useDistrictName } from '@/shared/use-district-names';
import { useErrorMessage } from '@/shared/use-error-message';
import { JobMapPreview } from '@/widgets/map/job-map-preview';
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
  const closePreview = useCallback(() => setPreview(null), []);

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
        <div className="hidden md:block">
          <SortSelect filters={filters} className="-mr-2" />
        </div>
      </div>

      {/* Mobile: the district and the sort get their own row, so the chip row below can use the full width. */}
      <div className="mt-3 flex items-center justify-between gap-3 md:hidden">
        <DistrictFilter filters={filters} className="min-w-0" />
        <SortSelect filters={filters} className="-mr-2 shrink-0" />
      </div>

      <div className="sticky top-[53px] z-30 mt-3 bg-bg py-2.5 shadow-[0_0_0_100vmax_var(--bg)] [clip-path:inset(0_-100vmax)] md:top-[61px]">
        {/* Chips scroll on their own; the district filter and the list/map switch stay pinned at the right on desktop.
            On mobile the row is chips only, edge to edge (the switch is a floating button there). */}
        <div className="flex items-center gap-2">
          <ChipScroller className="flex-1">
            <CategoryChips filters={filters} counts={initial.categoryCounts} className="contents" />
          </ChipScroller>
          <DistrictFilter filters={filters} className="hidden md:flex" />
          <Segmented<View>
            label={t('jobs.layout')}
            value={desktopView}
            onChange={setDesktopView}
            size="sm"
            className="hidden shrink-0 md:flex"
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
              onMapClick={closePreview}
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
              <JobMapPreview
                key={previewJob.id}
                job={previewJob}
                now={now}
                onClose={closePreview}
                className="inset-x-3 top-[84px] md:top-[68px] md:right-[60px] md:left-4"
              />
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
