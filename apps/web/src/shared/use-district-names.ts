import { ALL_DISTRICTS, isDistrict } from '@e-master/api';
import { useTranslations } from 'next-intl';
import { useCallback } from 'react';

export function useDistrictName() {
  const t = useTranslations('districts');
  return useCallback((slug: string) => (slug === ALL_DISTRICTS ? t('city') : isDistrict(slug) ? t(slug as never) : slug), [t]);
}

export function useDistrictNames() {
  const name = useDistrictName();
  return useCallback((slugs: string[]) => slugs.map(name).join(', '), [name]);
}
