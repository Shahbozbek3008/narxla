import { formatNumber, formatPhone, type AdminKind, type AdminRecord } from '@e-master/api';
import { useCallback } from 'react';
import { useFormatter, useTranslations } from 'use-intl';
import { useDistrictName } from '@/shared/lib/use-district-name';

export type Fact = { label: string; value: string; href?: string };

export type RecordDetails = { title: string; subtitle: string; description: string | null; facts: Fact[]; rejection: string | null };

const mapsUrl = ({ lat, lng }: { lat: number; lng: number }) => `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;

export function useRecordDetails() {
  const t = useTranslations();
  const format = useFormatter();
  const date = useCallback((iso: string) => format.dateTime(new Date(iso), { dateStyle: 'medium', timeStyle: 'short' }), [format]);
  const district = useDistrictName();
  const fact = useCallback(
    (key: Parameters<typeof t>[0] & `admin.review.facts.${string}`, value: string, href?: string): Fact => ({ label: t(key), value, href }),
    [t],
  );

  return useCallback(
    <K extends AdminKind>(kind: K, record: AdminRecord[K]): RecordDetails => {
      const rejectionOf = (rejection: AdminRecord['masters']['rejection']) =>
        rejection ? t('admin.review.rejection', { reason: [t(`rejectReasons.${rejection.reason}`), rejection.comment].filter(Boolean).join(' — ') }) : null;

      if (kind === 'masters') {
        const master = record as AdminRecord['masters'];
        const photos = master.media.filter((item) => item.kind === 'PHOTO').length;
        return {
          title: master.name,
          subtitle: t(`categories.${master.category}`),
          description: master.about || null,
          rejection: rejectionOf(master.rejection),
          facts: [
            fact('admin.review.facts.phone', formatPhone(master.phone)),
            fact('admin.review.facts.price', `${formatNumber(master.priceFrom)} ${t('common.currencyPer', { unit: t(`units.${master.priceUnit}`) })}`),
            fact('admin.review.facts.works', t('common.mediaCount', { photos, videos: master.media.length - photos })),
            fact('admin.review.facts.districts', master.districts.map(district).join(', ')),
            fact('admin.review.facts.reports', String(master.reportCount)),
            fact('admin.review.facts.created', date(master.createdAt)),
          ],
        };
      }
      if (kind === 'jobs') {
        const job = record as AdminRecord['jobs'];
        return {
          title: job.title,
          subtitle: `${t(`categories.${job.category}`)} · ${district(job.district)}`,
          description: job.description,
          rejection: rejectionOf(job.rejection),
          facts: [
            fact('admin.review.facts.owner', `${job.ownerName} · ${formatPhone(job.ownerPhone)}`),
            fact('admin.review.facts.address', job.address ?? '—'),
            fact('admin.review.facts.location', t('admin.review.openMap'), mapsUrl(job.location)),
            fact('admin.review.facts.budget', job.budget ?? t('common.negotiable')),
            fact('admin.review.facts.area', job.area ?? '—'),
            fact('admin.review.facts.ownerJobs', String(job.ownerJobCount)),
            fact('admin.review.facts.reports', String(job.reportCount)),
            fact('admin.review.facts.created', date(job.createdAt)),
          ],
        };
      }
      if (kind === 'reports') {
        const report = record as AdminRecord['reports'];
        return {
          title: report.targetTitle,
          subtitle: t(`reportReasons.${report.reason}`),
          description: report.comment,
          rejection: null,
          facts: [
            fact('admin.review.facts.targetType', t(`admin.review.targetTypes.${report.targetType}`)),
            fact('admin.review.facts.reporter', report.reporterName),
            fact('admin.review.facts.reason', t(`reportReasons.${report.reason}`)),
            fact('admin.review.facts.created', date(report.createdAt)),
          ],
        };
      }
      const user = record as AdminRecord['users'];
      return {
        title: user.name ?? formatPhone(user.phone),
        subtitle: t(`admin.roles.${user.role}`),
        description: null,
        rejection: null,
        facts: [fact('admin.review.facts.phone', formatPhone(user.phone)), fact('admin.review.facts.created', date(user.createdAt))],
      };
    },
    [t, date, district, fact],
  );
}
