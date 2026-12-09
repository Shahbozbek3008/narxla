import { BlurFade, Button, PageTitle } from '@e-master/ui';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { ROUTES } from '@/shared/routes';

export default async function NotFound() {
  const t = await getTranslations('notFound');

  return (
    <BlurFade className="mx-auto max-w-[480px] py-[clamp(48px,10vw,120px)] text-center">
      <div className="font-mono text-xs tracking-[.06em] text-accent-text">404</div>
      <PageTitle className="mt-3">{t('title')}</PageTitle>
      <p className="m-0 mt-2 text-fg-2">{t('text')}</p>
      <Button asChild size="lg" className="mt-6">
        <Link href={ROUTES.home}>{t('home')}</Link>
      </Button>
    </BlurFade>
  );
}
