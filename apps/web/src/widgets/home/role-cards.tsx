'use client';

import { BlurFade, Button, MagicCard, PathIcon, staggerDelay } from '@e-master/ui';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { useAuthGate } from '@/features/auth';
import { ICONS } from '@/shared/icons';
import { ROUTES } from '@/shared/routes';

const contentClass = 'flex flex-col gap-3.5 p-[clamp(20px,3vw,28px)]';

export function RoleCards() {
  const t = useTranslations('home');
  const { goPostJob, goProfile } = useAuthGate();

  return (
    <section className="grid gap-4 md:grid-cols-2">
      <BlurFade inView>
        <MagicCard
          className="h-full rounded-2xl shadow-2"
          borderColor="var(--line-2)"
          surfaceClassName="sheen"
          contentClassName={contentClass}
        >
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
        </MagicCard>
      </BlurFade>
      <BlurFade inView delay={staggerDelay(1)}>
        <MagicCard className="h-full rounded-2xl" contentClassName={contentClass}>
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
        </MagicCard>
      </BlurFade>
    </section>
  );
}
