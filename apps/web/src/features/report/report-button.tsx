'use client';

import { cn, PathIcon } from '@e-master/ui';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useAuth } from '@/features/auth';
import { ICONS } from '@/shared/icons';
import { ReportDialog, type ReportSubject } from './report-dialog';

export function ReportButton({ subject, className }: { subject: ReportSubject; className?: string }) {
  const t = useTranslations('master');
  const { viewer, openAuth } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => (viewer ? setOpen(true) : openAuth())}
        className={cn('flex items-center gap-1.5 self-center p-1.5 text-xs text-fg-3 transition-colors hover:text-bad', className)}
      >
        <PathIcon d={ICONS.flag} size={13} strokeWidth={1.75} />
        {t('report')}
      </button>
      {viewer && <ReportDialog subject={subject} open={open} onOpenChange={setOpen} />}
    </>
  );
}
