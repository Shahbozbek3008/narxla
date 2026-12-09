import { Link } from "@/i18n/navigation";
import { ICONS } from "@/shared/icons";
import { coverStyle } from "@/shared/media";
import { Price } from "@/shared/price";
import { ROUTES } from "@/shared/routes";
import { useDistrictNames } from "@/shared/use-district-names";
import {
  avatarColor,
  initialsOf,
  type MasterSummary,
  type Service,
} from "@e-master/api";
import { Avatar, Badge, cn, MagicCard, PathIcon } from "@e-master/ui";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { MasterRating } from "./master-rating";

type MasterCardProps = {
  master: MasterSummary;
  compact?: boolean;
  /** Primary action rendered in the top-right corner (e.g. the call button from features). */
  action?: ReactNode;
  /** Optional extra row under the price list (e.g. a strip of work photos in the hero scene). */
  footer?: ReactNode;
};

/**
 * Catalog card: identity on top, availability/experience chips, then a short price list
 * with dotted leaders. The whole card is clickable via a stretched link on the name,
 * so the action button stays a separate, valid interactive element.
 */
export function MasterCard({
  master,
  compact = false,
  action,
  footer,
}: MasterCardProps) {
  const t = useTranslations();
  const districtNames = useDistrictNames();
  const cover = master.thumbs[0];
  // Narrow (compact) columns can't fit service names next to prices — show the starting price only.
  const services = compact ? [] : (master.services?.slice(0, 3) ?? []);
  const rows: Service[] = services.length
    ? services
    : [
        {
          id: "base",
          title: t("masters.basePrice"),
          price: master.priceFrom,
          unit: master.priceUnit,
        },
      ];

  return (
    <MagicCard
      className="h-full rounded-xl shadow-1 transition-[box-shadow,translate] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-2"
      surfaceClassName="sheen"
      contentClassName="h-full"
    >
      <article
        className={cn(
          "group relative flex h-full flex-col",
          compact ? "p-3.5" : "p-3.5 md:p-4",
        )}
      >
        {/* Compact cards live in narrow (2-up mobile) columns: thumb + action share the top row
            and the identity text gets the full card width underneath. */}
        <header
          className={cn(
            "flex",
            compact ? "flex-col gap-2.5" : "items-start gap-3 md:gap-3.5",
          )}
        >
          <span
            className={cn(
              "flex items-start justify-between gap-2",
              !compact && "contents",
            )}
          >
            <span
              style={coverStyle(cover)}
              className={cn(
                "relative grid shrink-0 place-items-center overflow-hidden rounded-[10px] bg-s3 bg-cover bg-center text-white ring-1 ring-line ring-inset",
                compact ? "size-14" : "size-[68px] md:size-[76px]",
              )}
            >
              {cover ? (
                cover.kind === "VIDEO" && <PathIcon d={ICONS.video} size={18} />
              ) : (
                <Avatar
                  initials={initialsOf(master.name)}
                  color={avatarColor(master.id)}
                  className="size-full rounded-none text-xl"
                />
              )}
            </span>
            {compact && action}
          </span>

          <span
            className={cn("flex min-w-0 flex-1 flex-col", !compact && "pt-0.5")}
          >
            <Link
              href={ROUTES.master(master.id)}
              className={cn(
                "truncate font-semibold text-fg outline-none hover:text-fg",
                // stretched link: the whole card is the hit area
                "after:absolute after:inset-0 after:rounded-xl after:content-[''] focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-accent",
                compact ? "text-sm" : "text-sm md:text-[15px]",
              )}
            >
              {master.name}
            </Link>
            {master.rating !== undefined && (
              <MasterRating
                rating={master.rating}
                size={compact ? "sm" : "md"}
                className="my-0.5"
              />
            )}
            <span
              className={cn(
                "truncate text-fg-2",
                compact ? "text-xs" : "text-xs md:text-[13px]",
              )}
            >
              {t(`categories.${master.category}`)}
            </span>
            <span className="mt-1 flex min-w-0 items-center gap-1 text-xs text-fg-3">
              <PathIcon d={ICONS.pin} size={12} className="shrink-0" />
              <span className="truncate">
                {districtNames(master.districts)}
              </span>
            </span>
          </span>

          {!compact && action}
        </header>

        <div
          className={cn(
            "flex flex-wrap items-center gap-1.5",
            compact ? "mt-2.5 mb-3" : "mt-2.5 mb-3 md:mt-3 md:mb-3.5",
          )}
        >
          {master.busy ? (
            <Badge tone="muted">{t("masters.busy")}</Badge>
          ) : (
            <Badge tone="ok">
              <span
                aria-hidden
                className="size-1.5 animate-pulse-ok rounded-full bg-ok"
              />
              {t("masters.available")}
            </Badge>
          )}
          <Badge tone="neutral">
            {t("common.experience", { years: master.experience })}
          </Badge>
        </div>

        <ul
          className={cn(
            "m-0 flex list-none flex-col border-t border-line p-0",
            compact ? "gap-1.5 pt-2.5" : "gap-1.5 pt-2.5 md:gap-2 md:pt-3",
          )}
        >
          {compact ? (
            <li className="text-xs leading-5 md:text-[13px]">
              <Price
                value={master.priceFrom}
                unit={master.priceUnit}
                size="sm"
                className="whitespace-normal"
              />
            </li>
          ) : (
            rows.map((service) => (
              <li
                key={service.id}
                className="flex items-baseline gap-2 text-xs leading-5 md:text-[13px]"
              >
                <span className="min-w-0 truncate text-fg-2">
                  {service.title}
                </span>
                <span
                  aria-hidden
                  className="min-w-4 flex-1 translate-y-[-4px] border-b border-dotted border-line-2"
                />
                <Price
                  value={service.price}
                  unit={service.unit}
                  size="sm"
                  className="text-xs md:text-[13px]"
                />
              </li>
            ))
          )}
        </ul>
        {footer}
      </article>
    </MagicCard>
  );
}
