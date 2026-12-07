'use client';

import { JOB_LIFETIME_DAYS, JOB_STATUS_TONE, type MyJob } from '@e-master/api';
import { Button, PathIcon, StatusBadge } from '@e-master/ui';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useState } from 'react';
import { JobActionsSheet } from '@/features/manage-job/job-actions-sheet';
import { relativeTime } from '@/i18n/relative-time';
import { ICONS } from '@/shared/icons';
import { ROUTES } from '@/shared/routes';
import { useDistrictName } from '@/shared/use-district-names';

function MyJobRow({ job, now, onActions }: { job: MyJob; now: number; onActions: () => void }) {
  const t = useTranslations();
  const districtName = useDistrictName();
  const posted = relativeTime(job.createdAt, now);

  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-line px-4 py-3.5 last:border-b-0">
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
      <StatusBadge label={t(`jobStatus.${job.status}`)} tone={JOB_STATUS_TONE[job.status]} />
      <button
        type="button"
        aria-label={t('profile.actions')}
        onClick={onActions}
        className="grid size-8 place-items-center rounded-md text-fg-3 transition-colors hover:bg-s3 hover:text-fg"
      >
        <PathIcon d={ICONS.more} size={16} />
      </button>
    </li>
  );
}

export function MyJobs({ jobs, now }: { jobs: MyJob[]; now: number }) {
  const t = useTranslations('profile');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = jobs.find((job) => job.id === selectedId) ?? null;

  return (
    <section className="mt-7">
      <div className="flex items-center justify-between gap-3">
        <h2 className="m-0 font-display text-lg font-semibold tracking-[-0.02em]">{t('myJobs')}</h2>
        <Button asChild size="sm" className="h-9 text-[13px] font-semibold">
          <Link href={ROUTES.postJob}>{t('newJob')}</Link>
        </Button>
      </div>
      <div className="mt-3 overflow-hidden rounded-xl border border-line bg-s1">
        {jobs.length === 0 ? (
          <div className="px-4 py-7 text-center text-sm text-fg-3">{t('noJobs')}</div>
        ) : (
          <ul className="m-0 list-none p-0">
            {jobs.map((job) => (
              <MyJobRow key={job.id} job={job} now={now} onActions={() => setSelectedId(job.id)} />
            ))}
          </ul>
        )}
      </div>
      <p className="m-0 mt-2 text-xs text-fg-3">{t('jobsNote', { days: JOB_LIFETIME_DAYS })}</p>
      {selected && <JobActionsSheet job={selected} open={selectedId !== null} onOpenChange={(open) => !open && setSelectedId(null)} />}
    </section>
  );
}
