import { CATEGORY_ICONS, shortBudget, type JobSummary } from '@e-master/api';
import { cn, MagicCard, PathIcon } from '@e-master/ui';
import { useTranslations } from 'next-intl';
import { relativeTime } from '@e-master/i18n';
import { Link } from '@/i18n/navigation';
import { ICONS } from '@/shared/icons';
import { coverStyle } from '@/shared/media';
import { ROUTES } from '@/shared/routes';
import { useDistrictName } from '@/shared/use-district-names';

const FRESH_FOR = 24 * 60 * 60 * 1000;

type JobCardProps = { job: JobSummary; now: number; active?: boolean; onHover?: (id: string | null) => void };

export function JobCard({ job, now, active = false, onHover }: JobCardProps) {
  const t = useTranslations();
  const districtName = useDistrictName();
  const posted = relativeTime(job.createdAt, now);
  const fresh = now - Date.parse(job.createdAt) < FRESH_FOR;
  const budget = shortBudget(job.budget);

  return (
    <MagicCard
      className="h-full rounded-xl"
      contentClassName="flex"
      borderColor={active ? 'var(--accent)' : 'var(--line)'}
      surfaceClassName={cn(
        'transition-colors duration-150',
        active && 'bg-[linear-gradient(var(--accent-soft),var(--accent-soft)),linear-gradient(var(--s1),var(--s1))]',
      )}
    >
      <Link
        href={ROUTES.job(job.id)}
        onMouseEnter={onHover ? () => onHover(job.id) : undefined}
        onMouseLeave={onHover ? () => onHover(null) : undefined}
        className="group/job flex w-full flex-col rounded-[inherit] p-2 text-left text-fg hover:text-fg"
      >
        <span className="relative block aspect-[2/1] overflow-hidden rounded-lg bg-s3">
          {job.cover ? (
            <span
              style={coverStyle(job.cover)}
              className="absolute inset-0 bg-cover bg-center transition-transform duration-500 ease-out group-hover/job:scale-[1.04]"
            />
          ) : (
            <span className="absolute inset-0 grid place-items-center text-fg-3">
              <PathIcon d={CATEGORY_ICONS[job.category]} size={32} strokeWidth={1.25} />
            </span>
          )}
          <span className="absolute top-2 left-2 flex h-6 items-center gap-1.5 rounded-md bg-black/55 px-2 text-xs font-medium text-white backdrop-blur-sm">
            <PathIcon d={CATEGORY_ICONS[job.category]} size={13} />
            {t(`categories.${job.category}`)}
          </span>
          {fresh && (
            <span className="absolute top-2 right-2 flex h-6 items-center rounded-md bg-accent px-2 text-xs font-semibold text-on-accent">
              {t('jobs.fresh')}
            </span>
          )}
          {job.photoCount > 0 && (
            <span className="absolute right-2 bottom-2 flex h-6 items-center gap-1 rounded-md bg-black/55 px-2 text-xs text-white backdrop-blur-sm">
              <PathIcon d={ICONS.image} size={12} />
              {job.photoCount}
            </span>
          )}
        </span>
        <span className="flex flex-1 flex-col gap-3 px-1.5 pt-3 pb-1">
          <span className="flex flex-col gap-1.5">
            <span className="line-clamp-2 text-base leading-[22px] font-semibold tracking-[-0.01em]">{job.title}</span>
            <span className="flex min-w-0 items-center gap-1.5 text-[13px] text-fg-2">
              <PathIcon d={ICONS.pin} size={13} className="shrink-0 text-fg-3" />
              <span className="truncate">
                {districtName(job.district)}
                {job.area && <span className="text-fg-3"> · {job.area}</span>}
              </span>
            </span>
          </span>
          <span className="mt-auto flex items-baseline justify-between gap-3 border-t border-line pt-3">
            {budget ? (
              <span className="text-[17px] font-semibold tracking-[-0.01em] tnum">{budget}</span>
            ) : (
              <span className="text-sm font-medium text-fg-2">{t('common.negotiable')}</span>
            )}
            <span className="whitespace-nowrap text-xs text-fg-3">{t(posted.key, { count: posted.count })}</span>
          </span>
        </span>
      </Link>
    </MagicCard>
  );
}
