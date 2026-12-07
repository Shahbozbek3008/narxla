import { useTranslations } from 'use-intl';
import { useStats } from '@/entities/stats';
import { KpiGrid } from '@/widgets/dashboard/kpi-grid';
import { ReviewQueue } from '@/widgets/dashboard/review-queue';
import { ReviewPanel } from '@/widgets/review-panel/review-panel';

export function DashboardPage() {
  const t = useTranslations('admin');
  const { data: stats } = useStats();

  return (
    <>
      <title>{`${t('nav.dashboard')} · ${t('meta.title')}`}</title>
      <h1 className="m-0 font-display text-[clamp(24px,3vw,28px)] font-semibold tracking-[-0.04em]">{t('dashboard.title')}</h1>
      <KpiGrid stats={stats} />
      <ReviewQueue />
      <ReviewPanel />
    </>
  );
}
