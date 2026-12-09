import { avatarColor, formatNumber, initialsOf, type MasterSummary } from '@e-master/api';
import { Avatar, Badge, cn, MagicCard, PathIcon } from '@e-master/ui';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { useDistrictNames } from '@/shared/use-district-names';
import { ICONS } from '@/shared/icons';
import { coverStyle } from '@/shared/media';
import { ROUTES } from '@/shared/routes';

type MasterCardProps = { master: MasterSummary; compact?: boolean };

export function MasterCard({ master, compact = false }: MasterCardProps) {
  const t = useTranslations();
  const districtNames = useDistrictNames();
  const per = t('common.currencyPer', { unit: t(`units.${master.priceUnit}`) });

  return (
    <MagicCard
      className={cn(
        'h-full rounded-xl transition-[box-shadow,translate] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-2',
        !compact && 'shadow-1',
      )}
      surfaceClassName={compact ? undefined : 'sheen'}
    >
      <Link
        href={ROUTES.master(master.id)}
        className="group relative flex h-full flex-col overflow-hidden rounded-[inherit] text-fg hover:text-fg"
      >
        <span className="grid w-full grid-cols-3 gap-0.5">
          {[0, 1, 2].map((slot) => {
            const media = master.thumbs[slot];
            return (
              <span
                key={slot}
                style={coverStyle(media)}
                className="grid aspect-square place-items-center bg-s3 bg-cover bg-center text-white"
              >
                {media?.kind === 'VIDEO' && <PathIcon d={ICONS.video} size={compact ? 16 : 18} />}
              </span>
            );
          })}
        </span>
        {master.busy && (
          <Badge tone="overlay" className="absolute top-2 right-2">
            {t('masters.busy')}
          </Badge>
        )}
        <span className={cn('flex flex-col', compact ? 'gap-2 px-3.5 pt-3 pb-3.5' : 'gap-2.5 px-4 pt-3.5 pb-4')}>
          <span className={cn('flex items-center', compact ? 'gap-2.5' : 'gap-3')}>
            <Avatar initials={initialsOf(master.name)} color={avatarColor(master.id)} size={compact ? 34 : 40} />
            <span className="min-w-0">
              <span className={cn('block truncate font-semibold', compact ? 'text-sm' : 'text-[15px]')}>{master.name}</span>
              <span className={cn('block text-fg-2', compact ? 'text-xs' : 'text-[13px]')}>{t(`categories.${master.category}`)}</span>
            </span>
          </span>
          {!compact && (
            <span className="flex items-center gap-1.5 text-[13px] text-fg-3">
              <PathIcon d={ICONS.pin} size={13} className="shrink-0" />
              <span className="truncate">{districtNames(master.districts)}</span>
            </span>
          )}
          {compact ? (
            <span className="border-t border-line pt-2 text-[13px]">
              <span className="text-fg-3">{t('common.priceFrom')} </span>
              <b className="tnum font-semibold">{formatNumber(master.priceFrom)}</b>
              <span className="text-fg-3"> {per}</span>
            </span>
          ) : (
            <span className="flex items-baseline justify-between gap-2 border-t border-line pt-2.5">
              <span>
                <span className="text-xs text-fg-3">{t('common.priceFrom')} </span>
                <span className="tnum text-base font-semibold">{formatNumber(master.priceFrom)}</span>
                <span className="text-xs text-fg-3"> {per}</span>
              </span>
              <span className="text-xs text-fg-3">{t('common.experience', { years: master.experience })}</span>
            </span>
          )}
        </span>
      </Link>
    </MagicCard>
  );
}
