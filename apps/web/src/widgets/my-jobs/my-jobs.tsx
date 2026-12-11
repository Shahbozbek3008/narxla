'use client';

import { JOB_LIFETIME_DAYS, JOB_STATUS_TONE, type MyJob } from '@e-master/api';
import { relativeTime } from '@e-master/i18n';
import { BlurFade, blurFadeItem, Button, COLLAPSE_EXIT, PathIcon, StatusBadge } from '@e-master/ui';
import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { JobActionsMenu } from '@/features/manage-job/job-actions-menu';
import { useJobCommands, type JobCommand } from '@/features/manage-job/use-job-commands';
import { ICONS } from '@/shared/icons';
import { ROUTES } from '@/shared/routes';
import { useDistrictName } from '@/shared/use-district-names';

function MyJobRow({ job, now, index, onCommand }: { job: MyJob; now: number; index: number; onCommand: (command: JobCommand) => void }) {
  const t = useTranslations();
  const districtName = useDistrictName();
  const posted = relativeTime(job.createdAt, now);

  return (
    <m.li
      {...blurFadeItem(index)}
      layout="position"
      exit={COLLAPSE_EXIT}
      className="flex flex-wrap items-center gap-x-3 gap-y-2 overflow-hidden border-b border-line px-4 py-3.5 last:border-b-0"
    >
      <div className="min-w-0 flex-[1_1_180px]">
        <div className="text-sm font-semibold">
          {job.status === 'ACTIVE' ? (
            <Link href={ROUTES.job(job.id)} className="hover:underline">
              {job.title}
            </Link>
          ) : (
            job.title
          )}
        </div>
        <div className="text-xs text-fg-3">
          {districtName(job.district)} · {t(posted.key, { count: posted.count })}
        </div>
        {job.rejection && (
          <div className="mt-1 text-xs text-bad">
            {t('profile.rejection', {
              reason: [t(`rejectReasons.${job.rejection.reason}`), job.rejection.comment].filter(Boolean).join(' — '),
            })}
          </div>
        )}
      </div>
      <m.span
        key={job.status}
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 500, damping: 28 }}
        className="inline-flex"
      >
        <StatusBadge label={t(`jobStatus.${job.status}`)} tone={JOB_STATUS_TONE[job.status]} />
      </m.span>
      <JobActionsMenu job={job} onCommand={onCommand} />
    </m.li>
  );
}

export function MyJobs({ jobs, now }: { jobs: MyJob[]; now: number }) {
  const t = useTranslations('profile');
  const { jobs: visibleJobs, run } = useJobCommands(jobs);

  return (
    <section className="mt-7">
      <div className="flex items-center justify-between gap-3">
        <h2 className="m-0 font-display text-lg font-semibold tracking-[-0.02em]">{t('myJobs')}</h2>
        <Button asChild size="sm" className="h-9 gap-1.5 text-[13px] font-semibold">
          <Link href={ROUTES.postJob}>
            <PathIcon d={ICONS.plus} size={14} strokeWidth={2.2} />
            {t('newJob')}
          </Link>
        </Button>
      </div>
      <div className="mt-3 overflow-hidden rounded-xl border border-line bg-s1">
        {visibleJobs.length === 0 ? (
          <BlurFade className="px-4 py-7 text-center text-sm text-fg-3">{t('noJobs')}</BlurFade>
        ) : (
          <ul className="m-0 list-none p-0">
            <AnimatePresence>
              {visibleJobs.map((job, index) => (
                <MyJobRow key={job.id} job={job} now={now} index={index} onCommand={(command) => run(job.id, command)} />
              ))}
            </AnimatePresence>
          </ul>
        )}
      </div>
      <p className="m-0 mt-2 text-xs text-fg-3">{t('jobsNote', { days: JOB_LIFETIME_DAYS })}</p>
    </section>
  );
}
