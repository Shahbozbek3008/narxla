'use client';

import { Button, cn, PathIcon, Reveal } from '@e-master/ui';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useAuthGate } from '@/features/auth';
import { ICONS } from '@/shared/icons';
import { ROUTES } from '@/shared/routes';

const cardClass = 'relative flex flex-col gap-3.5 rounded-2xl bg-s1 p-[clamp(20px,3vw,28px)]';

export function RoleCards() {
  const t = useTranslations('home');
  const { goPostJob, goProfile } = useAuthGate();

  return (
    <Reveal as="section" stagger className="grid gap-4 md:grid-cols-2">
      <div data-spotlight className={cn(cardClass, 'sheen border border-line-2 shadow-2')}>
        <span className="grid size-11 place-items-center rounded-[10px] bg-accent-soft text-accent-text">
          <PathIcon d={ICONS.home} size={20} />
        </span>
        <div>
          <h2 className="m-0 font-display text-[22px] font-semibold tracking-[-0.03em]">{t('ownerCardTitle')}</h2>
          <p className="m-0 mt-1.5 text-sm/[1.5] text-fg-2 md:text-[15px]/[1.5]">{t('ownerCardText')}</p>
        </div>
        <div className="mt-auto flex flex-wrap gap-2">
          <Button asChild size="lg">
            <Link href={ROUTES.masters}>{t('ownerCardPrimary')}</Link>
          </Button>
          <Button variant="outline" size="lg" className="px-4 font-medium" onClick={goPostJob}>
            {t('ownerCardSecondary')}
          </Button>
        </div>
      </div>
      <div data-spotlight className={cn(cardClass, 'border border-line')}>
        <span className="grid size-11 place-items-center rounded-[10px] bg-s3 text-fg">
          <PathIcon d={ICONS.wrench} size={20} />
        </span>
        <div>
          <h2 className="m-0 font-display text-[22px] font-semibold tracking-[-0.03em]">{t('masterCardTitle')}</h2>
          <p className="m-0 mt-1.5 text-sm/[1.5] text-fg-2 md:text-[15px]/[1.5]">{t('masterCardText')}</p>
        </div>
        <div className="mt-auto flex flex-wrap gap-2">
          <Button asChild variant="inverse" size="lg">
            <Link href={ROUTES.jobs}>{t('masterCardPrimary')}</Link>
          </Button>
          <Button variant="outline" size="lg" className="px-4 font-medium" onClick={() => goProfile('MASTER')}>
            {t('masterCardSecondary')}
          </Button>
        </div>
      </div>
    </Reveal>
  );
}
