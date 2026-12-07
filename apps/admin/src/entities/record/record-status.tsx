import type { AdminKind } from '@e-master/api';
import { StatusBadge } from '@e-master/ui';
import { useTranslations } from 'use-intl';
import { statusMessageKey, statusTone, type RecordStatus } from './model';

export function RecordStatusBadge({ kind, status }: { kind: AdminKind; status: RecordStatus }) {
  const t = useTranslations();
  return <StatusBadge label={t(statusMessageKey(kind, status) as never)} tone={statusTone(kind, status)} />;
}
