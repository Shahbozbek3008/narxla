import { ALL_DISTRICTS, districtName, getDistrict, regionName, type GeoLocale } from '@e-master/api';
import { useCallback } from 'react';
import { useLocale, useTranslations } from 'use-intl';

/**
 * District names come from the shared geography dictionary, not from messages. Moderators see records
 * from every region, so the region is always appended: "Marg‘ilon shahri (Farg‘ona)".
 */
export function useDistrictName() {
  const t = useTranslations('districts');
  const locale = useLocale() as GeoLocale;
  return useCallback(
    (slug: string) => {
      if (slug === ALL_DISTRICTS) return t('all');
      const district = getDistrict(slug);
      if (!district) return slug;
      const name = districtName(slug, locale);
      const label = district.kind === 'city' ? t('citySuffix', { name }) : name;
      return `${label} (${regionName(district.region, locale, 'short')})`;
    },
    [t, locale],
  );
}
