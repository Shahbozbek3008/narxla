import type { AdminKind, ModerationAction, RejectInput } from '@e-master/api';
import { notify } from '@e-master/ui';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'use-intl';
import { adminApi } from '@/shared/api/client';
import { queryKeys } from '@/shared/api/query-keys';
import { useErrorMessage } from '@/shared/lib/use-error-message';
import { applyOptimistic, restoreSnapshot, type ModerationTarget } from './optimistic';

type Command =
  | { type: 'moderate'; kind: AdminKind; id: string; action: ModerationAction }
  | { type: 'reject'; kind: 'masters' | 'jobs'; id: string; input: RejectInput }
  | { type: 'resolve'; id: string; blockTarget: boolean; targetName: string };

const STATUS_AFTER: Record<ModerationAction, string> = { approve: 'ACTIVE', block: 'BLOCKED', activate: 'ACTIVE' };

const run = (command: Command) => {
  if (command.type === 'moderate') return adminApi.moderate(command.kind, command.id, command.action);
  if (command.type === 'reject') return adminApi.reject(command.kind, command.id, command.input);
  return adminApi.resolveReport(command.id, command.blockTarget);
};

const targetOf = (command: Command): ModerationTarget => {
  if (command.type === 'moderate') return { kind: command.kind, id: command.id, status: STATUS_AFTER[command.action] };
  if (command.type === 'reject') return { kind: command.kind, id: command.id, status: 'REJECTED' };
  return { kind: 'reports', id: command.id, status: 'RESOLVED' };
};

export function useModeration() {
  const t = useTranslations('admin.toasts');
  const client = useQueryClient();
  const errorMessage = useErrorMessage();

  return useMutation({
    mutationFn: run,
    onMutate: (command) => applyOptimistic(client, targetOf(command)),
    onSuccess: (_, command) => {
      if (command.type === 'moderate')
        notify(t(({ approve: 'approved', block: 'blocked', activate: 'activated' } as const)[command.action]));
      if (command.type === 'reject') notify(t('rejected'));
      if (command.type === 'resolve') notify(command.blockTarget ? t('targetBlocked', { name: command.targetName }) : t('resolved'));
    },
    onError: (error, _, snapshot) => {
      restoreSnapshot(client, snapshot);
      notify(errorMessage(error));
    },
    onSettled: () =>
      Promise.all([
        client.invalidateQueries({ queryKey: ['records'] }),
        client.invalidateQueries({ queryKey: queryKeys.stats }),
        client.invalidateQueries({ queryKey: queryKeys.queue }),
      ]),
  });
}
