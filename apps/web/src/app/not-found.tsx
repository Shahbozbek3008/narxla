import { Button, PageTitle } from '@e-master/ui';
import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { ROUTES } from '@/shared/routes';

export default async function NotFound() {
  const t = await getTranslations('notFound');

  return (
    <div className="mx-auto max-w-[480px] animate-screen-in py-[clamp(48px,10vw,120px)] text-center">
      <div className="font-mono text-xs tracking-[.06em] text-accent-text">404</div>
      <PageTitle className="mt-3">{t('title')}</PageTitle>
      <p className="m-0 mt-2 text-fg-2">{t('text')}</p>
      <Button asChild size="lg" className="mt-6">
        <Link href={ROUTES.home}>{t('home')}</Link>
      </Button>
    </div>
  );
}
