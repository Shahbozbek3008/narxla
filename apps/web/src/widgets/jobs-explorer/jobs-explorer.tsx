'use client';

import { shortBudget, type CatalogPage, type JobSummary, type JobsQuery } from '@e-master/api';
import { BlurFade, Button, cn, EmptyState, notify, PathIcon, staggerDelay } from '@e-master/ui';
import { useTranslations } from 'next-intl';
import { useMemo, useState, useTransition } from 'react';
import { loadJobsAction } from '@/server/actions/misc';
import { useErrorMessage } from '@/shared/use-error-message';
import { Link, useRouter } from '@/i18n/navigation';
import { JobCard } from '@/entities/job/job-card';
import { useAuth } from '@/features/auth';
import { ICONS } from '@/shared/icons';
import { ROUTES } from '@/shared/routes';
import { useRegion } from '@/shared/region';
import { useDistrictName } from '@/shared/use-district-names';
import { MapNotice } from '@/widgets/map/map-notice';
import { MapView, type MapMarker } from '@/widgets/map/map-view';

type View = 'list' | 'map';

const PAGE_STAGGER = 12;

type JobsExplorerProps = { initial: CatalogPage<JobSummary>; query: JobsQuery; now: number; district: string; filtered: boolean };

export function JobsExplorer({ initial, query, now, district, filtered }: JobsExplorerProps) {
  const t = useTranslations();
  const errorMessage = useErrorMessage();
  const [jobs, setJobs] = useState(initial.items);
  const [cursor, setCursor] = useState(initial.nextCursor);
  const [pending, startTransition] = useTransition();
  const { region } = useRegion();
  const districtName = useDistrictName(region);
  const router = useRouter();
  const { viewer, openAuth } = useAuth();
  const [view, setView] = useState<View>('list');
  const [selected, setSelected] = useState<string | null>(null);

  const markers = useMemo<MapMarker[]>(
    () =>
      jobs.map((job) => ({
        id: job.id,
        point: job.location,
        label: shortBudget(job.budget) ?? t('common.negotiable'),
        approximate: job.approximate,
        active: job.id === selected,
      })),
    [jobs, selected, t],
  );

  const fitKey = `${jobs.map((job) => job.id).join(',')}:${!!viewer}`;

  const loadMore = () =>
    startTransition(async () => {
      if (!cursor) return;
      const result = await loadJobsAction({ ...query, cursor });
      if (!result.ok) {
        notify(errorMessage(result));
        return;
      }
      setJobs((current) => [...current, ...result.data.items]);
      setCursor(result.data.nextCursor);
    });

  const toggle = () => {
    setView((current) => (current === 'list' ? 'map' : 'list'));
    window.scrollTo({ top: 0 });
  };

  return (
    <>
      <div className="mt-4 grid items-start gap-4 md:grid-cols-[360px_minmax(0,1fr)] xl:grid-cols-[440px_minmax(0,1fr)]">
        <div className={cn('min-w-0 flex-col gap-2 md:flex', view === 'list' ? 'flex' : 'hidden')}>
          <div className="text-[13px] text-fg-3">{t('jobs.count', { count: initial.total, district: districtName(district) })}</div>
          {jobs.map((job, index) => (
            <BlurFade key={job.id} delay={staggerDelay(index % PAGE_STAGGER)}>
              <JobCard job={job} now={now} active={job.id === selected} onHover={setSelected} />
            </BlurFade>
          ))}
          {cursor && (
            <Button variant="secondary" size="lg" loading={pending} onClick={loadMore} className="mt-2 w-full font-medium">
              {t('common.showMore')}
            </Button>
          )}
          {jobs.length === 0 && (
            <EmptyState className="flex flex-col items-center gap-4 py-10">
              {t('jobs.empty')}
              {filtered && (
                <Button asChild variant="secondary" size="md">
                  <Link href={ROUTES.jobs}>{t('common.resetFilters')}</Link>
                </Button>
              )}
            </EmptyState>
          )}
        </div>
        <div
          className={cn(
            'relative isolate h-[calc(100dvh-300px)] min-h-[320px] overflow-hidden rounded-xl border border-line bg-s2 md:sticky md:top-[84px] md:block md:h-[calc(100vh-220px)]',
            view === 'map' ? 'block' : 'hidden',
          )}
        >
          <MapView
            markers={markers}
            fitKey={fitKey}
            followActive
            onMarkerHover={setSelected}
            onMarkerClick={(id) => router.push(ROUTES.job(id))}
          />
          {!viewer && (
            <MapNotice placement="top">
              {t('jobs.approximateNote')}
              <button type="button" onClick={() => openAuth()} className="text-xs font-semibold text-accent-text">
                {t('jobs.approximateCta')}
              </button>
            </MapNotice>
          )}
        </div>
      </div>
      <button
        type="button"
        onClick={toggle}
        className="fixed bottom-[calc(74px+env(safe-area-inset-bottom))] left-1/2 z-[58] flex h-11 -translate-x-1/2 items-center gap-2 rounded-full bg-fg px-[18px] text-sm font-semibold text-bg shadow-[0_10px_28px_rgba(0,0,0,.45)] active:scale-[.96] md:hidden"
      >
        <PathIcon d={view === 'list' ? ICONS.map : ICONS.list} size={16} strokeWidth={1.75} />
        {view === 'list' ? t('jobs.showMap') : t('jobs.showList')}
      </button>
    </>
  );
}
