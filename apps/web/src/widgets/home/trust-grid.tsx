import { BlurFade, PathIcon, staggerDelay } from '@e-master/ui';
import { useTranslations } from 'next-intl';
import { ICONS } from '@/shared/icons';
import { SectionHeading } from './section-heading';

const ITEMS = [
  { key: 'verified', icon: ICONS.shield },
  { key: 'portfolio', icon: ICONS.image },
  { key: 'privacy', icon: ICONS.lock },
  { key: 'free', icon: ICONS.wallet },
] as const;

export function TrustGrid() {
  const t = useTranslations('home');

  return (
    <BlurFade as="section" inView className="mt-[clamp(40px,8vw,104px)]">
      <SectionHeading eyebrow={t('trustEyebrow')} title={t('trustTitle')} />
      <div className="mt-5 grid overflow-hidden rounded-2xl border border-line bg-s1 sm:grid-cols-2 lg:grid-cols-4">
        {ITEMS.map((item, index) => (
          <BlurFade key={item.key} inView delay={staggerDelay(index)} className="-mr-px -mb-px border-r border-b border-line p-[22px]">
            <PathIcon d={item.icon} size={22} className="text-accent-text" />
            <h3 className="m-0 mt-3.5 text-[15px] font-semibold">{t(`trust.${item.key}.title`)}</h3>
            <p className="m-0 mt-1 text-sm leading-[22px] text-fg-2">{t(`trust.${item.key}.text`)}</p>
          </BlurFade>
        ))}
      </div>
    </BlurFade>
  );
}
