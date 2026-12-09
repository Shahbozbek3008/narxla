'use client';

import { Button } from '@e-master/ui';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Link } from '@/i18n/navigation';
import { ROUTES } from '@/shared/routes';
import { CloseJobDialog } from './close-job-dialog';

type JobOwnerActionsProps = { jobId: string; title: string; active: boolean };

export function JobOwnerActions({ jobId, title, active }: JobOwnerActionsProps) {
  const t = useTranslations('job');
  const [closing, setClosing] = useState(false);

  return (
    <>
      <div className="text-[13px] text-fg-3">{t('ownerActions')}</div>
      <div className="grid grid-cols-2 gap-2">
        <Button variant="outline" size="lg" className="h-[42px] text-sm font-medium" disabled={!active} onClick={() => setClosing(true)}>
          {t('close')}
        </Button>
        <Button asChild variant="secondary" size="lg" className="h-[42px] text-sm font-medium">
          <Link href={ROUTES.editJob(jobId)}>{t('edit')}</Link>
        </Button>
      </div>
      <CloseJobDialog jobId={jobId} title={title} open={closing} onOpenChange={setClosing} />
    </>
  );
}
