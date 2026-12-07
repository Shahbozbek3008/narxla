import { ALL_CATEGORIES_ICON, ALL_DISTRICTS, CATEGORIES, CATEGORY_ICONS, DISTRICTS, type Category } from '@e-master/api';
import { PathIcon, type SelectOption } from '@e-master/ui';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';
import { ICONS } from '@/shared/icons';
import { useDistrictName } from '@/shared/use-district-names';

export const ALL_CATEGORIES = 'ALL';

export type CategoryValue = Category | typeof ALL_CATEGORIES;

export function useCategoryOptions(counts?: Record<Category, number>): SelectOption<CategoryValue>[] {
  const t = useTranslations('categories');
  return useMemo(() => {
    const total = counts ? Object.values(counts).reduce((sum, value) => sum + value, 0) : undefined;
    return [
      { value: ALL_CATEGORIES, label: t('all'), icon: <PathIcon d={ALL_CATEGORIES_ICON} size={15} />, count: total },
      ...CATEGORIES.map((category) => ({
        value: category,
        label: t(category),
        icon: <PathIcon d={CATEGORY_ICONS[category]} size={15} />,
        count: counts?.[category],
      })),
    ];
  }, [t, counts]);
}

export function useDistrictOptions(): SelectOption<string>[] {
  const t = useTranslations('districts');
  const name = useDistrictName();
  return useMemo(
    () => [
      { value: ALL_DISTRICTS, label: t('all'), icon: <PathIcon d={ICONS.pin} size={15} /> },
      ...DISTRICTS.map((district) => ({ value: district.slug, label: name(district.slug), icon: <PathIcon d={ICONS.pin} size={15} /> })),
    ],
    [t, name],
  );
}

export function useShortLabel() {
  const t = useTranslations('common');
  return <T extends string>(option: SelectOption<T> | undefined) =>
    !option || option.value === ALL_CATEGORIES || option.value === ALL_DISTRICTS ? t('all') : option.label;
}
