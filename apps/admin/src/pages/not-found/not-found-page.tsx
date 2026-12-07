import { Button } from '@e-master/ui';
import { Link } from 'react-router';
import { useTranslations } from 'use-intl';
import { ROUTES } from '@/shared/config/routes';

export function NotFoundPage() {
  const t = useTranslations('admin.notFound');

  return (
    <div className="py-20 text-center">
      <div className="font-mono text-xs tracking-[.06em] text-accent-text">404</div>
      <h1 className="m-0 mt-3 font-display text-2xl font-semibold tracking-[-0.03em]">{t('title')}</h1>
      <Button asChild size="lg" className="mt-6">
        <Link to={ROUTES.dashboard}>{t('home')}</Link>
      </Button>
    </div>
  );
}
