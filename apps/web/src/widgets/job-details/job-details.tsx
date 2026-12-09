import { shortBudget, type JobDetail } from '@e-master/api';
import { BlockTitle, BlurFade, StatusBadge } from '@e-master/ui';
import { JOB_STATUS_TONE } from '@e-master/api';
import { useTranslations } from 'next-intl';
import { ReportButton } from '@/features/report/report-button';
import { relativeTime } from '@e-master/i18n';
import { BackLink } from '@/shared/back-link';
import { ROUTES } from '@/shared/routes';
import { useDistrictName } from '@/shared/use-district-names';
import { ContactBar } from '@/widgets/contact-bar/contact-bar';
import { JobContactCard } from '@/widgets/contact-card/job-contact-card';
import { JobLocationCard } from './job-location-card';
import { JobPhotos } from './job-photos';

export function JobDetails({ job, now }: { job: JobDetail; now: number }) {
  const t = useTranslations();
  const districtName = useDistrictName();
  const posted = relativeTime(job.createdAt, now);
  const budget = job.budget ?? t('common.negotiable');
  const facts = [
    { label: t('job.area'), value: job.area ?? '—' },
    { label: t('job.budget'), value: budget },
    { label: t('job.start'), value: job.start ?? t('common.negotiable') },
    { label: t('job.district'), value: districtName(job.district) },
  ];

  return (
    <BlurFade>
      <BackLink href={ROUTES.jobs}>{t('job.back')}</BackLink>
      <div className="mt-4 grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-[13px]">
              <span className="flex h-6 items-center rounded-md bg-accent-soft px-[9px] font-medium text-accent-text">
                {t(`categories.${job.category}`)}
              </span>
              <span className="text-fg-3">{t(posted.key, { count: posted.count })}</span>
              {job.isOwner && job.status !== 'ACTIVE' && (
                <StatusBadge label={t(`jobStatus.${job.status}`)} tone={JOB_STATUS_TONE[job.status]} />
              )}
            </div>
            <h1 className="m-0 mt-2.5 font-display text-[clamp(24px,3vw,30px)] leading-[1.2] font-semibold tracking-[-0.04em]">
              {job.title}
            </h1>
          </div>
          <JobPhotos media={job.media} />
          <div className="grid grid-cols-[repeat(auto-fit,minmax(140px,1fr))] overflow-hidden rounded-xl border border-line bg-s1">
            {facts.map((fact) => (
              <div key={fact.label} className="-mr-px -mb-px border-r border-b border-line px-4 py-3">
                <div className="text-xs text-fg-3">{fact.label}</div>
                <div className="text-[15px] font-semibold">{fact.value}</div>
              </div>
            ))}
          </div>
          {job.description && (
            <section>
              <BlockTitle>{t('job.whatToDo')}</BlockTitle>
              <p className="m-0 mt-2 max-w-[640px] whitespace-pre-line text-fg-2">{job.description}</p>
            </section>
          )}
        </div>
        <aside className="flex flex-col gap-3 lg:sticky lg:top-[84px]">
          <JobLocationCard job={job} />
          <JobContactCard job={job} />
          {!job.isOwner && <ReportButton subject={{ type: 'JOB', id: job.id, name: job.title }} />}
        </aside>
      </div>
      {!job.isOwner && (
        <ContactBar
          caption={`${districtName(job.district)} · ${t(`categories.${job.category}`)}`}
          headline={shortBudget(job.budget) ? t('job.budgetCaption', { budget }) : budget}
          contact={job.contact}
        />
      )}
    </BlurFade>
  );
}
