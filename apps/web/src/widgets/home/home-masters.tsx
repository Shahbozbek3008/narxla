import { BlurFade, staggerDelay } from '@e-master/ui';
import type { MasterSummary } from '@e-master/api';
import { useTranslations } from 'next-intl';
import { MasterCard } from '@/entities/master/master-card';
import { MasterCallButton } from '@/features/contact-master/master-call-button';
import { ROUTES } from '@/shared/routes';
import { SectionHeading } from './section-heading';

export function HomeMasters({ masters }: { masters: MasterSummary[] }) {
  const t = useTranslations('home');
  if (masters.length === 0) return null;

  return (
    <BlurFade as="section" inView className="mt-[clamp(40px,8vw,104px)]">
      <SectionHeading eyebrow={t('mastersEyebrow')} title={t('mastersTitle')} link={{ href: ROUTES.masters, label: t('mastersAll') }} />
      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {masters.map((master, index) => (
          <BlurFade key={master.id} inView delay={staggerDelay(index)}>
            <MasterCard master={master} compact action={<MasterCallButton masterId={master.id} name={master.name} size="sm" />} />
          </BlurFade>
        ))}
      </div>
    </BlurFade>
  );
}
