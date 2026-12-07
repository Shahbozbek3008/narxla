'use client';

import type { MyJob } from '@e-master/api';
import { notify } from '@e-master/ui';
import { useTranslations } from 'next-intl';
import { useOptimistic, useTransition } from 'react';
import { closeJobAction, extendJobAction, removeJobAction } from '@/server/actions/jobs';
import { useErrorMessage } from '@/shared/use-error-message';

export type CloseReason = Parameters<typeof closeJobAction>[1];

export type JobCommand = { type: 'close'; reason: CloseReason } | { type: 'extend' } | { type: 'remove' };

type JobChange = { id: string; command: JobCommand };

const STATUS_AFTER = { close: 'CLOSED', extend: 'ACTIVE' } as const;

const SUCCESS_KEY = { close: 'closed', extend: 'extended', remove: 'removed' } as const;

const applyChange = (jobs: MyJob[], { id, command }: JobChange) =>
  command.type === 'remove'
    ? jobs.filter((job) => job.id !== id)
    : jobs.map((job) => (job.id === id ? { ...job, status: STATUS_AFTER[command.type] } : job));

const perform = (id: string, command: JobCommand) => {
  if (command.type === 'close') return closeJobAction(id, command.reason);
  if (command.type === 'extend') return extendJobAction(id);
  return removeJobAction(id);
};

export function useJobCommands(jobs: MyJob[]) {
  const t = useTranslations('profile');
  const errorMessage = useErrorMessage();
  const [optimisticJobs, applyOptimistic] = useOptimistic(jobs, applyChange);
  const [, startTransition] = useTransition();

  const run = (id: string, command: JobCommand) =>
    startTransition(async () => {
      applyOptimistic({ id, command });
      const result = await perform(id, command);
      notify(result.ok ? t(SUCCESS_KEY[command.type]) : errorMessage(result));
    });

  return { jobs: optimisticJobs, run };
}
