'use client';

import { BlurFade, cn, Eyebrow, SectionTitle } from '@e-master/ui';
import { Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useId, useState } from 'react';

const QUESTIONS = ['price', 'phone', 'review', 'address', 'publish'] as const;

type Question = (typeof QUESTIONS)[number];

export function Faq() {
  const t = useTranslations('home');
  const baseId = useId();
  const [open, setOpen] = useState<Question | null>(QUESTIONS[0]);

  return (
    <BlurFade
      as="section"
      inView
      className="mt-[clamp(40px,8vw,104px)] grid gap-[clamp(24px,5vw,64px)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]"
    >
      <div>
        <Eyebrow>{t('faqEyebrow')}</Eyebrow>
        <SectionTitle className="mt-2.5">{t('faqTitle')}</SectionTitle>
      </div>
      <div className="border-t border-line">
        {QUESTIONS.map((question) => {
          const expanded = open === question;
          const panelId = `${baseId}-${question}`;
          return (
            <div key={question} className="border-b border-line">
              <h3 className="m-0">
                <button
                  type="button"
                  aria-expanded={expanded}
                  aria-controls={panelId}
                  onClick={() => setOpen(expanded ? null : question)}
                  className="flex min-h-[60px] w-full items-center justify-between gap-4 py-4 text-left text-base font-medium text-fg"
                >
                  {t(`faq.${question}.q`)}
                  <Plus size={18} className={cn('shrink-0 text-fg-3 transition-transform duration-300', expanded && 'rotate-45')} />
                </button>
              </h3>
              <div
                id={panelId}
                role="region"
                className={cn(
                  'grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(.16,1,.3,1)]',
                  expanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
                )}
              >
                <div className="overflow-hidden">
                  <p className="m-0 pr-8 pb-[18px] text-[15px] leading-6 text-fg-2">{t(`faq.${question}.a`)}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </BlurFade>
  );
}
