import { BlurFade, PathIcon, staggerDelay } from '@e-master/ui';
import { useTranslations } from 'next-intl';
import { ICONS } from '@/shared/icons';
import { SectionHeading } from './section-heading';

const STEPS = ['one', 'two', 'three'] as const;

export function HowItWorks() {
  const t = useTranslations('home');
  const columns = [
    { key: 'howOwnerSteps', title: t('howOwner'), icon: ICONS.home },
    { key: 'howMasterSteps', title: t('howMaster'), icon: ICONS.wrench },
  ] as const;

  return (
    <BlurFade as="section" inView className="mt-[clamp(40px,8vw,104px)]">
      <SectionHeading eyebrow={t('howEyebrow')} title={t('howTitle')} />
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {columns.map((column, index) => (
          <BlurFade key={column.key} inView delay={staggerDelay(index)} className="overflow-hidden rounded-2xl border border-line bg-s1">
            <h3 className="m-0 flex items-center gap-2.5 border-b border-line px-5 py-3.5 text-[15px] font-semibold">
              <PathIcon d={column.icon} size={18} className="text-accent-text" />
              {column.title}
            </h3>
            <ol className="m-0 list-none p-0">
              {STEPS.map((step, index) => (
                <li key={step} className="grid grid-cols-[28px_minmax(0,1fr)] gap-3 border-b border-line px-5 py-4 last:border-b-0">
                  <span className="pt-0.5 font-mono text-xs text-fg-3">{String(index + 1).padStart(2, '0')}</span>
                  <span>
                    <span className="block text-[15px] font-semibold">{t(`${column.key}.${step}.title`)}</span>
                    <span className="mt-0.5 block text-sm leading-[22px] text-fg-2">{t(`${column.key}.${step}.text`)}</span>
                  </span>
                </li>
              ))}
            </ol>
          </BlurFade>
        ))}
      </div>
    </BlurFade>
  );
}
