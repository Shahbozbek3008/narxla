import { CATEGORY_ICONS, shortBudget, type JobSummary } from '@e-master/api';
import { cn, PathIcon } from '@e-master/ui';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { relativeTime } from '@e-master/i18n';
import { coverStyle } from '@/shared/media';
import { ROUTES } from '@/shared/routes';
import { useDistrictName } from '@/shared/use-district-names';

type JobCardProps = { job: JobSummary; now: number; active?: boolean; onHover?: (id: string) => void };

export function JobCard({ job, now, active = false, onHover }: JobCardProps) {
  const t = useTranslations();
  const districtName = useDistrictName();
  const posted = relativeTime(job.createdAt, now);

  return (
    <Link
      href={ROUTES.job(job.id)}
      onMouseEnter={onHover ? () => onHover(job.id) : undefined}
      data-spotlight
      className={cn(
        'relative grid grid-cols-[76px_minmax(0,1fr)] gap-3.5 rounded-xl border p-3 text-left text-fg transition-[border-color,background-color,scale] duration-150 hover:text-fg active:scale-[.99]',
        active ? 'border-accent bg-accent-soft' : 'border-line bg-s1 hover:border-line-2',
      )}
    >
      <span style={coverStyle(job.cover)} className="relative grid aspect-square place-items-center rounded-lg bg-s3 bg-cover bg-center text-white">
        {!job.cover && <PathIcon d={CATEGORY_ICONS[job.category]} size={18} className="text-fg-3" />}
        {job.photoCount > 0 && (
          <span className="absolute right-1 bottom-1 flex h-[18px] items-center rounded px-[5px] text-[10px] leading-none text-white [background:rgba(0,0,0,.55)]">
            {t('common.photos', { count: job.photoCount })}
          </span>
        )}
      </span>
      <span className="flex min-w-0 flex-col gap-[3px]">
        <span className="flex justify-between gap-2 text-xs">
          <span className="font-medium text-accent-text">{t(`categories.${job.category}`)}</span>
          <span className="whitespace-nowrap text-fg-3">{t(posted.key, { count: posted.count })}</span>
        </span>
        <span className="text-[15px] leading-[21px] font-semibold">{job.title}</span>
        <span className="flex flex-wrap gap-1.5 text-[13px] text-fg-2">
          <span>{districtName(job.district)}</span>
          {job.area && (
            <>
              <span className="text-fg-3">·</span>
              <span>{job.area}</span>
            </>
          )}
          <span className="text-fg-3">·</span>
          <span className="font-semibold text-fg">{shortBudget(job.budget) ?? t('common.negotiable')}</span>
        </span>
      </span>
    </Link>
  );
}
