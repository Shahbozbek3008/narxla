import { BlurFade, staggerDelay } from '@e-master/ui';
import type { MasterSummary } from '@e-master/api';
import { useTranslations } from 'next-intl';
import { MasterCard } from '@/entities/master/master-card';
import { MasterCallButton } from '@/features/contact-master/master-call-button';
import { ROUTES } from '@/shared/routes';
import { SwipeRow } from '@/shared/swipe-row';
import { SectionHeading } from './section-heading';

export function HomeMasters({ masters }: { masters: MasterSummary[] }) {
  const t = useTranslations('home');
  if (masters.length === 0) return null;

  return (
    <BlurFade as="section" inView className="mt-[clamp(40px,8vw,104px)]">
      <SectionHeading eyebrow={t('mastersEyebrow')} title={t('mastersTitle')} link={{ href: ROUTES.masters, label: t('mastersAll') }} />
      {/* Mobile: a native swipe row bleeding to the screen edges, with the next card peeking in.
          The vertical padding keeps card shadows and the hover lift from being clipped by overflow. */}
      <SwipeRow
        label={t('mastersEyebrow')}
        dotsClassName="md:hidden"
        className="scrollbar-none -mx-[clamp(16px,3vw,24px)] mt-3 flex snap-x snap-mandatory scroll-px-[clamp(16px,3vw,24px)] gap-3 overflow-x-auto overscroll-x-contain px-[clamp(16px,3vw,24px)] py-2 md:mx-0 md:mt-5 md:grid md:grid-cols-2 md:overflow-visible md:p-0 lg:grid-cols-4"
      >
        {masters.map((master, index) => (
          <BlurFade key={master.id} inView delay={staggerDelay(index)} className="w-[78%] max-w-[300px] shrink-0 snap-start md:w-auto md:max-w-none">
            <MasterCard master={master} compact action={<MasterCallButton masterId={master.id} name={master.name} size="sm" />} />
          </BlurFade>
        ))}
      </SwipeRow>
    </BlurFade>
  );
}
