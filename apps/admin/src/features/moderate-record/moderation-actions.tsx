import type { AdminKind, AdminRecord } from '@e-master/api';
import { Button, cn } from '@e-master/ui';
import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { RejectDialog } from './reject-dialog';
import { useModeration } from './use-moderation';

type ModerationActionsProps<K extends AdminKind> = {
  kind: K;
  record: AdminRecord[K];
  size?: 'row' | 'panel';
  onDone?: () => void;
};

type ActionTone = 'primary' | 'secondary' | 'block' | 'activate';

const TONE: Record<ActionTone, string> = {
  primary: 'border border-accent bg-accent text-on-accent hover:bg-accent-h',
  secondary: 'border border-line-2 bg-transparent font-medium text-fg-2 hover:bg-s3 hover:text-fg',
  block: 'border border-line-2 bg-transparent text-bad hover:bg-bad-soft',
  activate: 'border border-line-2 bg-transparent text-ok hover:bg-ok-soft',
};

const nameOf = (kind: AdminKind, record: AdminRecord[AdminKind]) => {
  if (kind === 'jobs') return (record as AdminRecord['jobs']).title;
  if (kind === 'reports') return (record as AdminRecord['reports']).targetTitle;
  const named = record as AdminRecord['masters'] | AdminRecord['users'];
  return named.name ?? (record as AdminRecord['users']).phone;
};

export function ModerationActions<K extends AdminKind>({ kind, record, size = 'row', onDone }: ModerationActionsProps<K>) {
  const t = useTranslations('admin.actions');
  const moderation = useModeration();
  const [rejecting, setRejecting] = useState(false);
  const name = nameOf(kind, record);
  const status = record.status as string;

  const button = (tone: ActionTone, label: string, onClick: () => void, hotkey: string, grow = 1) => (
    <Button
      key={label}
      data-hotkey={size === 'panel' ? hotkey : undefined}
      size={size === 'row' ? 'xs' : 'md'}
      disabled={moderation.isPending}
      onClick={(event) => {
        event.stopPropagation();
        onClick();
      }}
      style={size === 'panel' ? { flex: grow } : undefined}
      className={cn('font-semibold', size === 'row' ? 'h-8 px-3' : 'h-[42px]', TONE[tone])}
    >
      {label}
      {size === 'panel' && (
        <kbd className="ml-1 hidden rounded border border-current/25 px-1 font-mono text-[10px] leading-4 uppercase opacity-60 min-[900px]:inline">
          {hotkey}
        </kbd>
      )}
    </Button>
  );

  const actions = (() => {
    if (kind === 'reports') {
      if (status !== 'OPEN') return [];
      const resolve = (blockTarget: boolean) => {
        moderation.mutate({ type: 'resolve', id: record.id, blockTarget, targetName: name });
        onDone?.();
      };
      return [
        button('secondary', t('resolveAndBlock'), () => resolve(true), 'b'),
        button('primary', t('resolve'), () => resolve(false), 'a', 1.4),
      ];
    }
    const moderate = (action: 'approve' | 'block' | 'activate') => {
      moderation.mutate({ type: 'moderate', kind, id: record.id, action });
      onDone?.();
    };
    if (status === 'PENDING') {
      const approve = button('primary', t('approve'), () => moderate('approve'), 'a', 1.4);
      return kind === 'users' ? [approve] : [button('secondary', t('reject'), () => setRejecting(true), 'r'), approve];
    }
    if (status === 'BLOCKED' || status === 'REJECTED') return [button('activate', t('activate'), () => moderate('activate'), 'a')];
    return [button('block', t('block'), () => moderate('block'), 'b')];
  })();

  if (actions.length === 0) return null;

  return (
    <>
      <div className={cn('flex gap-1.5', size === 'panel' && 'w-full gap-2')}>{actions}</div>
      {(kind === 'masters' || kind === 'jobs') && (
        <RejectDialog
          name={name}
          open={rejecting}
          pending={moderation.isPending}
          onOpenChange={setRejecting}
          onReject={(input) => {
            moderation.mutate({ type: 'reject', kind: kind as 'masters' | 'jobs', id: record.id, input });
            setRejecting(false);
            onDone?.();
          }}
        />
      )}
    </>
  );
}
