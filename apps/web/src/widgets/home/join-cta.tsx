'use client';

import { BlurFade, Eyebrow, PathIcon, SectionTitle, ShimmerButton } from '@e-master/ui';
import { useTranslations } from 'next-intl';
import { useAuthGate } from '@/features/auth';
import { ICONS } from '@/shared/icons';

const PERKS = ['free', 'map', 'direct'] as const;

export function JoinCta() {
  const t = useTranslations('home');
  const { goProfile } = useAuthGate();

  return (
    <BlurFade
      as="section"
      inView
      className="relative mt-[clamp(40px,8vw,104px)] grid items-center gap-6 overflow-hidden rounded-[20px] border border-line-2 bg-s1 p-[clamp(28px,5vw,56px)] md:grid-cols-2"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -top-[200px] -right-[160px] h-[460px] w-[600px] bg-[radial-gradient(ellipse_at_center,var(--glow),transparent_62%)]"
      />
      <div className="relative">
        <Eyebrow>{t('joinEyebrow')}</Eyebrow>
        <SectionTitle className="mt-2.5">{t('joinTitle')}</SectionTitle>
        <p className="m-0 mt-3.5 max-w-[440px] text-fg-2">{t('joinText')}</p>
      </div>
      <div className="relative flex flex-col items-start gap-2.5">
        {PERKS.map((perk) => (
          <span key={perk} className="flex items-center gap-2.5 text-[15px]">
            <PathIcon d={ICONS.check} size={18} strokeWidth={2} className="text-accent-text" />
            {t(`joinPerks.${perk}`)}
          </span>
        ))}
        <ShimmerButton className="mt-2.5 h-[46px] px-5 text-[15px]" onClick={() => goProfile('MASTER')}>
          {t('joinCta')}
        </ShimmerButton>
      </div>
    </BlurFade>
  );
}
