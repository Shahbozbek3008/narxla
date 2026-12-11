'use client';

import { JOB_LIFETIME_DAYS, type MyJob } from '@e-master/api';
import { Button, Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger, PathIcon, ResponsiveDialog } from '@e-master/ui';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Link } from '@/i18n/navigation';
import { ICONS } from '@/shared/icons';
import { ROUTES } from '@/shared/routes';
import type { JobCommand } from './use-job-commands';

type JobActionsMenuProps = { job: MyJob; onCommand: (command: JobCommand) => void };

/** The ⋯ on a job row opens a menu in place; only the irreversible delete asks again in a dialog. */
export function JobActionsMenu({ job, onCommand }: JobActionsMenuProps) {
  const t = useTranslations('profile');
  const tJob = useTranslations('job');
  const tCommon = useTranslations('common');
  const [confirming, setConfirming] = useState(false);
  const active = job.status === 'ACTIVE';
  const editable = job.status === 'ACTIVE' || job.status === 'PENDING' || job.status === 'REJECTED';
  const extendable = job.status === 'ACTIVE' || job.status === 'EXPIRED';
  const icon = (d: string) => <PathIcon d={d} size={16} strokeWidth={1.75} />;

  return (
    <>
      <Menu>
        <MenuTrigger
          aria-label={t('actions')}
          className="grid size-8 place-items-center rounded-md text-fg-3 transition-[background-color,color,scale] outline-none hover:bg-s3 hover:text-fg focus-visible:ring-2 focus-visible:ring-accent active:scale-90 data-[state=open]:bg-s3 data-[state=open]:text-fg"
        >
          <PathIcon d={ICONS.more} size={16} />
        </MenuTrigger>
        <MenuContent className="min-w-[220px]">
          {active && (
            <MenuItem asChild>
              <Link href={ROUTES.job(job.id)}>
                {icon(ICONS.eye)}
                {t('view')}
              </Link>
            </MenuItem>
          )}
          {editable && (
            <MenuItem asChild>
              <Link href={ROUTES.editJob(job.id)}>
                {icon(ICONS.wrench)}
                {tJob('edit')}
              </Link>
            </MenuItem>
          )}
          {active && (
            <>
              <MenuItem onSelect={() => onCommand({ type: 'close', reason: 'FOUND' })}>
                {icon(ICONS.check)}
                {t('closeFound')}
              </MenuItem>
              <MenuItem onSelect={() => onCommand({ type: 'close', reason: 'NOT_NEEDED' })}>
                {icon(ICONS.close)}
                {t('closeNotNeeded')}
              </MenuItem>
            </>
          )}
          {extendable && (
            <MenuItem onSelect={() => onCommand({ type: 'extend' })}>
              {icon(ICONS.clock)}
              {t('extend', { days: JOB_LIFETIME_DAYS })}
            </MenuItem>
          )}
          {(active || editable || extendable) && <MenuSeparator />}
          <MenuItem tone="danger" onSelect={() => setConfirming(true)}>
            {icon(ICONS.trash)}
            {t('remove')}
          </MenuItem>
        </MenuContent>
      </Menu>

      <ResponsiveDialog open={confirming} onOpenChange={setConfirming} title={t('removeConfirmTitle')} description={t('removeConfirmText')}>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Button variant="outline" size="md" className="h-[42px]" onClick={() => setConfirming(false)}>
            {tCommon('cancel')}
          </Button>
          <Button
            variant="danger"
            size="md"
            className="h-[42px]"
            onClick={() => {
              setConfirming(false);
              onCommand({ type: 'remove' });
            }}
          >
            {t('remove')}
          </Button>
        </div>
      </ResponsiveDialog>
    </>
  );
}
