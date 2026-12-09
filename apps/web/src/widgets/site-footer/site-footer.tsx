'use client';

import { LogoMark } from '@e-master/ui';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { Link } from '@/i18n/navigation';
import { useAuthGate } from '@/features/auth';
import { ROUTES } from '@/shared/routes';

const LINK = 'text-left text-sm text-fg-2 transition-colors hover:text-fg';
const TELEGRAM_URL = 'https://t.me/emaster_uz';

function Column({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <b className="font-semibold">{title}</b>
      {children}
    </div>
  );
}

export function SiteFooter() {
  const t = useTranslations();
  const { goPostJob, goProfile } = useAuthGate();

  return (
    <div className="mt-[clamp(48px,7vw,88px)] border-t border-line bg-bg-2">
      <footer className="page-x grid grid-cols-2 gap-7 pt-8 text-sm min-[760px]:grid-cols-[2fr_1fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2">
            <LogoMark size={24} />
            <span className="font-display text-base font-semibold tracking-[-0.03em]">{t('common.brand')}</span>
          </div>
          <p className="m-0 mt-2.5 max-w-[300px] text-fg-3">{t('footer.tagline')}</p>
        </div>
        <Column title={t('footer.owners')}>
          <Link href={ROUTES.masters} className={LINK}>
            {t('nav.masters')}
          </Link>
          <button type="button" onClick={goPostJob} className={LINK}>
            {t('nav.postJob')}
          </button>
        </Column>
        <Column title={t('footer.masters')}>
          <Link href={ROUTES.jobs} className={LINK}>
            {t('nav.jobs')}
          </Link>
          <button type="button" onClick={() => goProfile('MASTER')} className={LINK}>
            {t('footer.openProfile')}
          </button>
        </Column>
        <Column title={t('footer.help')}>
          <a href={TELEGRAM_URL} target="_blank" rel="noreferrer" className={LINK}>
            {t('common.telegram')}
          </a>
          <Link href={ROUTES.terms} className={LINK}>
            {t('footer.terms')}
          </Link>
          <Link href={ROUTES.privacy} className={LINK}>
            {t('footer.privacy')}
          </Link>
        </Column>
        <div className="col-span-full border-t border-line pt-5 pb-2 text-[13px] text-fg-3">{t('footer.copyright', { year: 2026 })}</div>
      </footer>
    </div>
  );
}
