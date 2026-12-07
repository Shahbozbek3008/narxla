'use client';

import { formatPhone, MASKED_PHONE, phoneHref, type JobDetail } from '@e-master/api';
import { Button, PathIcon } from '@e-master/ui';
import { useTranslations } from 'next-intl';
import { useAuth } from '@/features/auth';
import { JobOwnerActions } from '@/features/manage-job/job-owner-actions';
import { CONTACT_CARD_ID } from '@/shared/anchors';
import { ICONS } from '@/shared/icons';

const directionsUrl = ({ lat, lng }: JobDetail['location']) => `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

export function JobContactCard({ job }: { job: JobDetail }) {
  const t = useTranslations();
  const { openAuth } = useAuth();

  return (
    <div id={CONTACT_CARD_ID} className="sheen flex scroll-mt-24 flex-col gap-3 rounded-xl border border-line-2 bg-s1 p-4 shadow-2">
      <div className="flex justify-between gap-3">
        <span className="text-[13px] text-fg-3">{t('job.owner')}</span>
        <span className="text-sm font-medium">{job.ownerName ?? t('common.user')}</span>
      </div>
      {job.isOwner ? (
        <JobOwnerActions jobId={job.id} title={job.title} active={job.status === 'ACTIVE'} />
      ) : job.contact ? (
        <>
          <div className="tnum text-lg font-semibold">{formatPhone(job.contact.phone)}</div>
          <Button asChild variant="glow" size="lg" className="h-[46px]">
            <a href={phoneHref(job.contact.phone)}>
              <PathIcon d={ICONS.phone} size={16} strokeWidth={1.75} />
              {t('job.call')}
            </a>
          </Button>
          <Button asChild variant="outline" size="lg" className="h-[42px] text-sm font-medium">
            <a href={directionsUrl(job.location)} target="_blank" rel="noreferrer">
              {t('job.directions')}
            </a>
          </Button>
        </>
      ) : (
        <>
          <div className="tnum text-lg font-semibold tracking-[.06em] text-fg-3">{MASKED_PHONE}</div>
          <Button variant="primary" size="lg" className="h-[46px]" onClick={() => openAuth()}>
            <PathIcon d={ICONS.lock} size={16} strokeWidth={1.75} />
            {t('job.reveal')}
          </Button>
        </>
      )}
    </div>
  );
}
