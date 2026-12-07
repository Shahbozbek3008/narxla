import { Reveal } from '@e-master/ui';
import type { MasterSummary } from '@e-master/api';
import { useTranslations } from 'next-intl';
import { MasterCard } from '@/entities/master/master-card';
import { ROUTES } from '@/shared/routes';
import { SectionHeading } from './section-heading';

export function HomeMasters({ masters }: { masters: MasterSummary[] }) {
  const t = useTranslations('home');
  if (masters.length === 0) return null;

  return (
    <Reveal as="section" className="mt-[clamp(40px,8vw,104px)]">
      <SectionHeading eyebrow={t('mastersEyebrow')} title={t('mastersTitle')} link={{ href: ROUTES.masters, label: t('mastersAll') }} />
      <Reveal stagger className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {masters.map((master) => (
          <MasterCard key={master.id} master={master} compact />
        ))}
      </Reveal>
    </Reveal>
  );
}
