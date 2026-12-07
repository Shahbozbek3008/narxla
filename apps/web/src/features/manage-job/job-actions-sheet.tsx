'use client';

import { JOB_LIFETIME_DAYS, type MyJob } from '@e-master/api';
import { Button, cn, notify, PathIcon, ResponsiveDialog } from '@e-master/ui';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useTransition, type ComponentProps, type ReactNode } from 'react';
import { closeJobAction, extendJobAction, removeJobAction } from '@/server/actions/jobs';
import type { ActionResult } from '@/server/result';
import { ICONS } from '@/shared/icons';
import { ROUTES } from '@/shared/routes';
import { useErrorMessage } from '@/shared/use-error-message';

type JobActionsSheetProps = { job: MyJob; open: boolean; onOpenChange: (open: boolean) => void };

type ActionRowProps = ComponentProps<'button'> & { icon: string; danger?: boolean; asLink?: string; children: ReactNode };

const rowClass = (danger?: boolean) =>
  cn(
    'flex h-12 w-full items-center gap-3 rounded-lg px-2 text-left text-[15px] transition-colors hover:bg-s3 focus-visible:bg-s3 focus-visible:outline-none disabled:opacity-50',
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

export function JobActionsSheet({ job, open, onOpenChange }: JobActionsSheetProps) {
  const t = useTranslations('profile');
  const tJob = useTranslations('job');
  const tCommon = useTranslations('common');
  const router = useRouter();
  const errorMessage = useErrorMessage();
  const [confirming, setConfirming] = useState(false);
  const [pending, startTransition] = useTransition();
  const active = job.status === 'ACTIVE';
  const editable = job.status === 'ACTIVE' || job.status === 'PENDING' || job.status === 'REJECTED';
  const extendable = job.status === 'ACTIVE' || job.status === 'EXPIRED';

  const run = <T,>(action: () => Promise<ActionResult<T>>, success: string) =>
    startTransition(async () => {
      const result = await action();
      if (!result.ok) {
        notify(errorMessage(result));
        return;
      }
      setConfirming(false);
      onOpenChange(false);
      notify(success);
      router.refresh();
    });

  const change = (value: boolean) => {
    if (!value) setConfirming(false);
    onOpenChange(value);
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
          <Button variant="danger" size="md" className="h-[42px]" disabled={pending} onClick={() => run(() => removeJobAction(job.id), t('removed'))}>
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
              <ActionRow icon={ICONS.check} disabled={pending} onClick={() => run(() => closeJobAction(job.id, 'FOUND'), t('closed'))}>
                {t('closeFound')}
              </ActionRow>
              <ActionRow icon={ICONS.close} disabled={pending} onClick={() => run(() => closeJobAction(job.id, 'NOT_NEEDED'), t('closed'))}>
                {t('closeNotNeeded')}
              </ActionRow>
            </>
          )}
          {extendable && (
            <ActionRow icon={ICONS.clock} disabled={pending} onClick={() => run(() => extendJobAction(job.id), t('extended'))}>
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
