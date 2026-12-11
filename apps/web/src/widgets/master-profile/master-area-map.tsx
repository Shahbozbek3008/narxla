'use client';

import { ALL_DISTRICTS, getDistrict, getRegion, type MasterDetail } from '@e-master/api';
import { PathIcon } from '@e-master/ui';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';
import { ICONS } from '@/shared/icons';
import { useRegion } from '@/shared/region';
import { useDistrictName } from '@/shared/use-district-names';
import { MapView, type MapMarker } from '@/widgets/map/map-view';

const SINGLE_ZOOM = 12;

/** Where the master works: one tag per district centre; "whole region" gets a single tag on the region centre. */
export function MasterAreaMap({ master }: { master: MasterDetail }) {
  const t = useTranslations('master');
  const districtName = useDistrictName();
  const { region } = useRegion();

  const markers = useMemo<MapMarker[]>(
    () =>
      master.districts.flatMap((slug) => {
        const point = slug === ALL_DISTRICTS ? getRegion(region).center : getDistrict(slug)?.center;
        return point ? [{ id: slug, point, label: districtName(slug), icon: ICONS.pin }] : [];
      }),
    [master.districts, region, districtName],
  );

  if (markers.length === 0) return null;

  return (
    <section aria-label={t('factAreas')} className="overflow-hidden rounded-xl border border-line bg-s1">
      <div className="flex items-center gap-2 border-b border-line px-4 py-3">
        <PathIcon d={ICONS.pin} size={16} strokeWidth={1.75} className="shrink-0 text-fg-3" />
        <h2 className="m-0 text-sm font-semibold">{t('factAreas')}</h2>
      </div>
      <div className="relative isolate h-[240px] bg-s2">
        <MapView markers={markers} fitKey={`${master.id}:${master.districts.join(',')}`} zoom={SINGLE_ZOOM} />
      </div>
    </section>
  );
}
