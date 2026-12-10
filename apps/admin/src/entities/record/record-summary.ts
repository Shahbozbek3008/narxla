import { avatarColor, initialsOf, type AdminKind, type AdminRecord } from '@e-master/api';
import { relativeTime } from '@e-master/i18n';
import { useTranslations } from 'use-intl';
import { useCallback } from 'react';
import { useDistrictName } from '@/shared/lib/use-district-name';

export type RecordVisual = { kind: 'avatar'; initials: string; color: string } | { kind: 'thumb'; url: string | null } | { kind: 'flag' };

export type RecordSummary = { title: string; subtitle: string; visual: RecordVisual };

export function useRecordSummary(now: number) {
  const t = useTranslations();
  const districtName = useDistrictName();
  const ago = useCallback((iso: string) => {
    const value = relativeTime(iso, now);
    return t(value.key, { count: value.count });
  }, [t, now]);
  const districts = useCallback((slugs: string[]) => slugs.map(districtName).join(', '), [districtName]);

  return useCallback(
    <K extends AdminKind>(kind: K, record: AdminRecord[K]): RecordSummary => {
      if (kind === 'masters') {
        const master = record as AdminRecord['masters'];
        return {
          title: master.name,
          subtitle: `${t(`categories.${master.category}`)} · ${districts(master.districts)}`,
          visual: { kind: 'avatar', initials: initialsOf(master.name), color: avatarColor(master.id) },
        };
      }
      if (kind === 'jobs') {
        const job = record as AdminRecord['jobs'];
        const cover = job.media[0];
        return {
          title: job.title,
          subtitle: `${job.ownerName} · ${districtName(job.district)} · ${ago(job.createdAt)}`,
          visual: { kind: 'thumb', url: cover ? (cover.kind === 'VIDEO' ? cover.posterUrl : cover.url) : null },
        };
      }
      if (kind === 'reports') {
        const report = record as AdminRecord['reports'];
        return {
          title: report.targetTitle,
          subtitle: `${t(`reportReasons.${report.reason}`)} · ${report.reporterName} · ${ago(report.createdAt)}`,
          visual: { kind: 'flag' },
        };
      }
      const user = record as AdminRecord['users'];
      const name = user.name ?? user.phone;
      return {
        title: name,
        subtitle: [user.phone, t(`admin.roles.${user.role}`), user.role === 'USER' ? t('admin.userJobs', { count: user.jobCount }) : null].filter(Boolean).join(' · '),
        visual: { kind: 'avatar', initials: initialsOf(name), color: avatarColor(user.id) },
      };
    },
    [t, ago, districts, districtName],
  );
}
