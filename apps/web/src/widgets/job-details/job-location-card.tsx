'use client';

import type { JobDetail } from '@e-master/api';
import { PathIcon } from '@e-master/ui';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';
import { ICONS } from '@/shared/icons';
import { useDistrictName } from '@/shared/use-district-names';
import { MapView, type MapMarker } from '@/widgets/map/map-view';

export function JobLocationCard({ job }: { job: JobDetail }) {
  const t = useTranslations();
  const districtName = useDistrictName();
  const markers = useMemo<MapMarker[]>(
    () => [{ id: job.id, point: job.location, approximate: job.approximate, active: true, label: job.approximate ? t('jobs.approximateArea') : undefined }],
    [job, t],
  );

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-s1">
      <div className="relative isolate h-[220px] bg-s2">
        <MapView markers={markers} fitKey={`${job.id}:${job.approximate}`} zoom={job.approximate ? 13 : 15} />
      </div>
      <div className="flex items-start gap-2.5 border-t border-line px-4 py-3">
        <PathIcon d={ICONS.pin} size={16} className="mt-[3px] shrink-0 text-fg-2" />
        <div className="text-sm leading-[21px]">
          <div className="font-medium">{job.address ?? t('districts.suffix', { name: districtName(job.district) })}</div>
          <div className="text-xs text-fg-3">{job.address ? t('job.addressExact') : t('job.addressHidden')}</div>
        </div>
      </div>
    </div>
  );
}
