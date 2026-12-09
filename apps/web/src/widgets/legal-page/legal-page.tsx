import { BlurFade, PageTitle } from '@e-master/ui';
import { useTranslations } from 'next-intl';
import { BackLink } from '@/shared/back-link';
import { ROUTES } from '@/shared/routes';

export function LegalPage({ document }: { document: 'terms' | 'privacy' }) {
  const t = useTranslations();

  return (
    <BlurFade as="article" className="mx-auto max-w-[720px]">
      <BackLink href={ROUTES.home}>{t('common.back')}</BackLink>
      <PageTitle className="mt-4">{t(`footer.${document}`)}</PageTitle>
      <p className="m-0 mt-4 text-[15px] leading-[1.7] text-pretty text-fg-2">{t(`legal.${document}`)}</p>
    </BlurFade>
  );
}
