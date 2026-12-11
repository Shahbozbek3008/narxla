'use client';

import { CATEGORY_ICONS, shortBudget, type JobSummary } from '@e-master/api';
import { BlurFade, PathIcon } from '@e-master/ui';
import { useTranslations } from 'next-intl';
import { useCallback, useMemo, useState } from 'react';
import { useAuth } from '@/features/auth';
import { ICONS } from '@/shared/icons';
import { ROUTES } from '@/shared/routes';
import { JobMapPreview } from '@/widgets/map/job-map-preview';
import { MapNotice } from '@/widgets/map/map-notice';
import { MapView, type MapMarker } from '@/widgets/map/map-view';
import { SectionHeading } from './section-heading';

/** Same pin behaviour as the jobs catalog: hover lights a pin, a click opens the job card, the card opens the job. */
export function HomeJobsMap({ jobs, now }: { jobs: JobSummary[]; now: number }) {
  const t = useTranslations();
  const { viewer } = useAuth();
  const [hovered, setHovered] = useState<string | null>(null);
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
        active: job.id === (hovered ?? preview),
      })),
    [jobs, hovered, preview, t],
  );

  return (
    <BlurFade as="section" inView className="mt-[clamp(40px,8vw,104px)]">
      <SectionHeading eyebrow={t('home.mapEyebrow')} title={t('home.mapTitle')} link={{ href: ROUTES.jobs, label: t('home.mapAll') }} />
      <div className="relative isolate mt-5 h-[340px] overflow-hidden rounded-2xl border border-line bg-s2 md:h-[440px]">
        <MapView
          markers={markers}
          fitKey={`home:${markers.length}:${!!viewer}`}
          onMarkerHover={setHovered}
          onMarkerClick={setPreview}
          onMapClick={closePreview}
        />
        {previewJob && (
          <JobMapPreview
            key={previewJob.id}
            job={previewJob}
            now={now}
            onClose={closePreview}
            className="inset-x-3 top-3 md:right-[60px] md:left-4 md:max-w-[560px]"
          />
        )}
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
