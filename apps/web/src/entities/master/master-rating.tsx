import { formatRating, type Rating } from '@e-master/api';
import { cn, RatingStars } from '@e-master/ui';
import { useLocale, useTranslations } from 'next-intl';

type MasterRatingProps = {
  rating: Rating | null;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
};

const SIZES = {
  sm: { stars: 11, text: 'text-xs', value: 'font-semibold' },
  md: { stars: 12, text: 'text-xs', value: 'font-semibold' },
  lg: { stars: 16, text: 'text-sm', value: 'text-[15px] font-semibold' },
};

/** Stars + average + review count; a master without reviews yet gets a quiet placeholder. */
export function MasterRating({ rating, size = 'md', className }: MasterRatingProps) {
  const t = useTranslations('masters');
  const locale = useLocale();
  const style = SIZES[size];

  if (!rating || rating.count === 0) {
    return (
      <span className={cn('flex min-w-0 items-center gap-1.5 text-fg-3', style.text, className)}>
        <RatingStars value={0} size={style.stars} className="shrink-0" />
        <span className="truncate">{t('noReviews')}</span>
      </span>
    );
  }

  // Not Intl: server and browser ICU disagree for some locales (uz) and break hydration.
  const average = formatRating(rating.average, locale !== 'en');
  const reviews = t('reviews', { count: rating.count });
  return (
    <span role="img" aria-label={`${t('ratingLabel', { rating: average })}, ${reviews}`} className={cn('flex min-w-0 items-center gap-1.5', style.text, className)}>
      <RatingStars value={rating.average} size={style.stars} className="shrink-0" />
      <span className={cn('tnum text-fg', style.value)}>{average}</span>
      <span className="truncate text-fg-3">({reviews})</span>
    </span>
  );
}
