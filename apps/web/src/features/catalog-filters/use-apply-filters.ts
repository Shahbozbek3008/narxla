'use client';

import { useIntlRouter as useRouter, usePathname } from '@/i18n/navigation';
import { filtersToSearch, type CatalogFilters } from '@/shared/filters';
import { useCatalogTransition } from './catalog-transition';

export function useApplyFilters(filters: CatalogFilters) {
  const router = useRouter();
  const pathname = usePathname();
  const { start } = useCatalogTransition();

  return (patch: Partial<CatalogFilters>, optimistic?: () => void) =>
    start(() => {
      optimistic?.();
      router.replace(`${pathname}${filtersToSearch({ ...filters, ...patch })}`, { scroll: false });
    });
}
