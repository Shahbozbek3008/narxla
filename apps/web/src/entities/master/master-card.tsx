import { avatarColor, formatRating, initialsOf, type MasterSummary, type Rating, type Service } from '@e-master/api';
import { Avatar, Badge, cn, MagicCard, PathIcon, RatingStars } from '@e-master/ui';
import { useLocale, useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { Link } from '@/i18n/navigation';
import { ICONS } from '@/shared/icons';
import { coverStyle } from '@/shared/media';
import { Price } from '@/shared/price';
import { ROUTES } from '@/shared/routes';
import { useDistrictNames } from '@/shared/use-district-names';

/** Stars + average + review count; a master without reviews yet gets a quiet placeholder. */
function RatingLine({ rating, compact }: { rating: Rating | null; compact: boolean }) {
  const t = useTranslations('masters');
  const locale = useLocale();

  if (!rating || rating.count === 0) {
    return (
      <span className="my-0.5 flex items-center gap-1.5 text-xs text-fg-3">
        <RatingStars value={0} size={compact ? 11 : 12} />
        {t('noReviews')}
      </span>
    );
  }

  const average = formatRating(rating.average, locale !== 'en');
  return (
    <span className="my-0.5 flex items-center gap-1.5 text-xs" role="img" aria-label={`${t('ratingLabel', { rating: average })}, ${t('reviews', { count: rating.count })}`}>
      <RatingStars value={rating.average} size={compact ? 11 : 12} />
      <span className="tnum font-semibold text-fg">{average}</span>
      <span className="truncate text-fg-3">({t('reviews', { count: rating.count })})</span>
    </span>
  );
}

type MasterCardProps = {
  master: MasterSummary;
  compact?: boolean;
  /** Primary action rendered in the top-right corner (e.g. the call button from features). */
  action?: ReactNode;
};

/**
 * Catalog card: identity on top, availability/experience chips, then a short price list
 * with dotted leaders. The whole card is clickable via a stretched link on the name,
 * so the action button stays a separate, valid interactive element.
 */
export function MasterCard({ master, compact = false, action }: MasterCardProps) {
  const t = useTranslations();
  const districtNames = useDistrictNames();
  const cover = master.thumbs[0];
  // Narrow (compact) columns can't fit service names next to prices — show the starting price only.
  const services = compact ? [] : (master.services?.slice(0, 3) ?? []);
  const rows: Service[] = services.length
    ? services
    : [{ id: 'base', title: t('masters.basePrice'), price: master.priceFrom, unit: master.priceUnit }];

  return (
    <MagicCard
      className="h-full rounded-xl shadow-1 transition-[box-shadow,translate] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-2"
      surfaceClassName="sheen"
      contentClassName="h-full"
    >
      <article className={cn('group relative flex h-full flex-col', compact ? 'p-3.5' : 'p-4')}>
        <header className={cn('flex items-start', compact ? 'gap-3' : 'gap-3.5')}>
          <span
            style={coverStyle(cover)}
            className={cn(
              'relative grid shrink-0 place-items-center overflow-hidden rounded-[10px] bg-s3 bg-cover bg-center text-white ring-1 ring-line ring-inset',
              compact ? 'size-16' : 'size-[76px]',
            )}
          >
            {cover ? (
              cover.kind === 'VIDEO' && <PathIcon d={ICONS.video} size={18} />
            ) : (
              <Avatar initials={initialsOf(master.name)} color={avatarColor(master.id)} className="size-full rounded-none text-xl" />
            )}
          </span>

          <span className="flex min-w-0 flex-1 flex-col pt-0.5">
            <Link
              href={ROUTES.master(master.id)}
              className={cn(
                'truncate font-semibold text-fg outline-none hover:text-fg',
                // stretched link: the whole card is the hit area
                "after:absolute after:inset-0 after:rounded-xl after:content-[''] focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-accent",
                compact ? 'text-sm' : 'text-[15px]',
              )}
            >
              {master.name}
            </Link>
            {master.rating !== undefined && <RatingLine rating={master.rating} compact={compact} />}
            <span className={cn('truncate text-fg-2', compact ? 'text-xs' : 'text-[13px]')}>{t(`categories.${master.category}`)}</span>
            <span className="mt-1 flex min-w-0 items-center gap-1 text-xs text-fg-3">
              <PathIcon d={ICONS.pin} size={12} className="shrink-0" />
              <span className="truncate">{districtNames(master.districts)}</span>
            </span>
          </span>

          {action}
        </header>

        <div className={cn('flex flex-wrap items-center gap-1.5', compact ? 'mt-2.5 mb-3' : 'mt-3 mb-3.5')}>
          {master.busy ? (
            <Badge tone="muted">{t('masters.busy')}</Badge>
          ) : (
            <Badge tone="ok">
              <span aria-hidden className="size-1.5 animate-pulse-ok rounded-full bg-ok" />
              {t('masters.available')}
            </Badge>
          )}
          <Badge tone="neutral">{t('common.experience', { years: master.experience })}</Badge>
        </div>

        <ul className={cn('m-0 flex list-none flex-col border-t border-line p-0', compact ? 'gap-1.5 pt-2.5' : 'gap-2 pt-3')}>
          {rows.map((service) => (
            <li key={service.id} className="flex items-baseline gap-2 text-[13px] leading-5">
              <span className="min-w-0 truncate text-fg-2">{service.title}</span>
              <span aria-hidden className="min-w-4 flex-1 translate-y-[-4px] border-b border-dotted border-line-2" />
              <Price value={service.price} unit={service.unit} size="sm" className="text-[13px]" />
            </li>
          ))}
        </ul>
      </article>
    </MagicCard>
  );
}
