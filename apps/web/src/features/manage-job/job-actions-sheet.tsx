'use client';

import { JOB_LIFETIME_DAYS, type MyJob } from '@e-master/api';
import { Button, cn, PathIcon, ResponsiveDialog } from '@e-master/ui';
import { useTranslations } from 'next-intl';
import { useState, type ComponentProps, type ReactNode } from 'react';
import { Link } from '@/i18n/navigation';
import { ICONS } from '@/shared/icons';
import { ROUTES } from '@/shared/routes';
import type { JobCommand } from './use-job-commands';

type JobActionsSheetProps = {
  job: MyJob;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCommand: (command: JobCommand) => void;
};

type ActionRowProps = ComponentProps<'button'> & { icon: string; danger?: boolean; asLink?: string; children: ReactNode };

const rowClass = (danger?: boolean) =>
  cn(
    'flex h-12 w-full items-center gap-3 rounded-lg px-2 text-left text-[15px] transition-[background-color,scale] duration-150 hover:bg-s3 focus-visible:bg-s3 focus-visible:outline-none active:scale-[.98] disabled:opacity-50',
    danger ? 'text-bad' : 'text-fg',
  );

function ActionRow({ icon, danger, asLink, children, className, ...props }: ActionRowProps) {
  const content = (
    <>
      <PathIcon d={icon} size={18} className={danger ? 'text-bad' : 'text-fg-2'} />
      {children}
    </>
  );
  if (asLink) {
    return (
      <Link href={asLink} className={cn(rowClass(danger), className)}>
        {content}
      </Link>
    );
  }
  return (
    <button type="button" {...props} className={cn(rowClass(danger), className)}>
      {content}
    </button>
  );
}

export function JobActionsSheet({ job, open, onOpenChange, onCommand }: JobActionsSheetProps) {
  const t = useTranslations('profile');
  const tJob = useTranslations('job');
  const tCommon = useTranslations('common');
  const [confirming, setConfirming] = useState(false);
  const active = job.status === 'ACTIVE';
  const editable = job.status === 'ACTIVE' || job.status === 'PENDING' || job.status === 'REJECTED';
  const extendable = job.status === 'ACTIVE' || job.status === 'EXPIRED';

  const change = (value: boolean) => {
    if (!value) setConfirming(false);
    onOpenChange(value);
  };

  const run = (command: JobCommand) => {
    change(false);
    onCommand(command);
  };

  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={change}
      title={confirming ? t('removeConfirmTitle') : t('actions')}
      description={confirming ? t('removeConfirmText') : job.title}
    >
      {confirming ? (
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Button variant="outline" size="md" className="h-[42px]" onClick={() => setConfirming(false)}>
            {tCommon('cancel')}
          </Button>
          <Button variant="danger" size="md" className="h-[42px]" onClick={() => run({ type: 'remove' })}>
            {t('remove')}
          </Button>
        </div>
      ) : (
        <div className="mt-3 flex flex-col">
          {active && (
            <ActionRow icon={ICONS.eye} asLink={ROUTES.job(job.id)}>
              {t('view')}
            </ActionRow>
          )}
          {editable && (
            <ActionRow icon={ICONS.wrench} asLink={ROUTES.editJob(job.id)}>
              {tJob('edit')}
            </ActionRow>
          )}
          {active && (
            <>
              <ActionRow icon={ICONS.check} onClick={() => run({ type: 'close', reason: 'FOUND' })}>
                {t('closeFound')}
              </ActionRow>
              <ActionRow icon={ICONS.close} onClick={() => run({ type: 'close', reason: 'NOT_NEEDED' })}>
                {t('closeNotNeeded')}
              </ActionRow>
            </>
          )}
          {extendable && (
            <ActionRow icon={ICONS.clock} onClick={() => run({ type: 'extend' })}>
              {t('extend', { days: JOB_LIFETIME_DAYS })}
            </ActionRow>
          )}
          <ActionRow icon={ICONS.trash} danger onClick={() => setConfirming(true)}>
            {t('remove')}
          </ActionRow>
        </div>
      )}
    </ResponsiveDialog>
  );
}
