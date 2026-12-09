import { BlurFade, Button, PathIcon } from '@e-master/ui';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { ICONS } from '@/shared/icons';
import { ROUTES } from '@/shared/routes';

export function MasterGate() {
  const t = useTranslations('postJob');

  return (
    <BlurFade className="mx-auto mt-10 max-w-[720px] rounded-2xl border border-line bg-s1 px-6 py-10 text-center">
      <span className="inline-grid size-11 place-items-center rounded-[10px] bg-accent-soft text-accent-text">
        <PathIcon d={ICONS.lock} size={20} strokeWidth={1.75} />
      </span>
      <h1 className="m-0 mt-3.5 font-display text-2xl font-semibold tracking-[-0.03em]">{t('gateMasterTitle')}</h1>
      <p className="mx-auto mt-1.5 mb-0 max-w-[380px] text-fg-2">{t('gateMasterText')}</p>
      <Button asChild variant="primary" size="lg" className="mt-[18px] h-11">
        <Link href={ROUTES.profile}>{t('gateMasterCta')}</Link>
      </Button>
    </BlurFade>
  );
}
