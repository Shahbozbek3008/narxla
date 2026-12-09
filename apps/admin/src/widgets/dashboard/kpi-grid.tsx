import type { AdminKind, AdminStats } from '@e-master/api';
import { BlurFade, cn, NumberTicker, Skeleton, staggerDelay } from '@e-master/ui';
import { Link } from 'react-router';
import { useTranslations } from 'use-intl';
import { ROUTES } from '@/shared/config/routes';

export function KpiGrid({ stats }: { stats: AdminStats | undefined }) {
  const t = useTranslations('admin.dashboard');

  const items: { kind: AdminKind; value: number; note: string; alert?: boolean }[] = stats
    ? [
        { kind: 'masters', value: stats.masters.total, note: t('pending', { count: stats.masters.pending }) },
        { kind: 'jobs', value: stats.jobs.total, note: t('pending', { count: stats.jobs.pending }) },
        { kind: 'reports', value: stats.reports.open, note: t('open'), alert: stats.reports.open > 0 },
        { kind: 'users', value: stats.users.total, note: t('blocked', { count: stats.users.blocked }) },
      ]
    : [];

  return (
    <div className="sheen mt-5 grid grid-cols-2 overflow-hidden rounded-xl border border-line bg-s1 min-[760px]:grid-cols-4">
      {stats
        ? items.map((item, index) => (
            <BlurFade key={item.kind} delay={staggerDelay(index)} className="-mr-px -mb-px border-r border-b border-line">
              <Link to={ROUTES.list(item.kind)} className="block h-full px-[18px] py-4 text-fg transition-colors hover:bg-s2 hover:text-fg">
                <div className="font-mono text-[11px] tracking-[.06em] text-fg-3">{t(`kpi.${item.kind}`)}</div>
                <div className={cn('tnum mt-1.5 font-display text-[26px] font-semibold tracking-[-0.03em]', item.alert && 'text-warn')}>
                  <NumberTicker value={item.value} />
                </div>
                <div className="mt-0.5 text-xs text-fg-3">{item.note}</div>
              </Link>
            </BlurFade>
          ))
        : [0, 1, 2, 3].map((slot) => (
            <div key={slot} className="-mr-px -mb-px border-r border-b border-line px-[18px] py-4">
              <Skeleton className="h-[72px]" />
            </div>
          ))}
    </div>
  );
}
