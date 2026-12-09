'use client';

import { shortBudget, type JobSummary } from '@e-master/api';
import { BlurFade, PathIcon } from '@e-master/ui';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';
import { useRouter } from '@/i18n/navigation';
import { useAuth } from '@/features/auth';
import { ICONS } from '@/shared/icons';
import { ROUTES } from '@/shared/routes';
import { MapNotice } from '@/widgets/map/map-notice';
import { MapView, type MapMarker } from '@/widgets/map/map-view';
import { SectionHeading } from './section-heading';

export function HomeJobsMap({ jobs }: { jobs: JobSummary[] }) {
  const t = useTranslations();
  const router = useRouter();
  const { viewer } = useAuth();

  const markers = useMemo<MapMarker[]>(
    () =>
      jobs.map((job) => ({
        id: job.id,
        point: job.location,
        label: shortBudget(job.budget) ?? t('common.negotiable'),
        approximate: job.approximate,
      })),
    [jobs, t],
  );

  return (
    <BlurFade as="section" inView className="mt-[clamp(40px,8vw,104px)]">
      <SectionHeading eyebrow={t('home.mapEyebrow')} title={t('home.mapTitle')} link={{ href: ROUTES.jobs, label: t('home.mapAll') }} />
      <div className="relative isolate mt-5 h-[340px] overflow-hidden rounded-2xl border border-line bg-s2 md:h-[440px]">
        <MapView markers={markers} fitKey={`home:${markers.length}:${!!viewer}`} onMarkerClick={(id) => router.push(ROUTES.job(id))} />
        {viewer ? (
          <div className="pointer-events-none absolute bottom-3 left-3 z-[500] flex max-w-[calc(100%-24px)] items-center gap-2 rounded-[10px] border border-line-2 bg-nav px-3 py-2 text-xs leading-4 shadow-2 backdrop-blur-[10px]">
            <PathIcon d={ICONS.pin} size={14} className="shrink-0 text-accent-text" />
            {t('home.mapNoteUser')}
          </div>
        ) : (
          <MapNotice placement="bottom">{t('home.mapNoteGuest')}</MapNotice>
        )}
      </div>
    </BlurFade>
  );
}
