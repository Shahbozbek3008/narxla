import { ICONS } from "@/shared/icons";
import { useRegion } from "@/shared/region";
import { useDistrictLabel, useDistrictName } from "@/shared/use-district-names";
import {
  ALL_CATEGORIES_ICON,
  ALL_DISTRICTS,
  CATEGORIES,
  CATEGORY_GROUP_OF,
  CATEGORY_ICONS,
  districtsOf,
  type Category,
} from "@e-master/api";
import { PathIcon, type SelectOption } from "@e-master/ui";
import { useTranslations } from "next-intl";
import { useMemo } from "react";

export const ALL_CATEGORIES = "ALL";

export type CategoryValue = Category | typeof ALL_CATEGORIES;

export function useCategoryOptions(
  counts?: Record<Category, number>,
): SelectOption<CategoryValue>[] {
  const t = useTranslations("categories");
  const tGroup = useTranslations("categoryGroups");
  return useMemo(() => {
    const total = counts
      ? Object.values(counts).reduce((sum, value) => sum + value, 0)
      : undefined;
    return [
      {
        value: ALL_CATEGORIES,
        label: t("all"),
        icon: <PathIcon d={ALL_CATEGORIES_ICON} size={15} />,
        count: total,
      },
      ...CATEGORIES.map((category) => ({
        value: category,
        label: t(category),
        icon: <PathIcon d={CATEGORY_ICONS[category]} size={15} />,
        count: counts?.[category],
        group: tGroup(CATEGORY_GROUP_OF[category]),
      })),
    ];
  }, [t, tGroup, counts]);
}

export function useDistrictOptions(): SelectOption<string>[] {
  const t = useTranslations("districts");
  const { region } = useRegion();
  const name = useDistrictName();
  const label = useDistrictLabel();
  return useMemo(
    () => [
      {
        value: ALL_DISTRICTS,
        label: t("all"),
        icon: <PathIcon d={ICONS.pin} size={15} />,
      },
      ...districtsOf(region).map((district) => ({
        value: district.slug,
        label:
          district.kind === "city" ? label(district.slug) : name(district.slug),
        icon: <PathIcon d={ICONS.pin} size={15} />,
      })),
    ],
    [t, region, name, label],
  );
}

export function useShortLabel() {
  const t = useTranslations("common");
  return <T extends string>(option: SelectOption<T> | undefined) =>
    !option || option.value === ALL_CATEGORIES || option.value === ALL_DISTRICTS
      ? t("all")
      : option.label;
}
