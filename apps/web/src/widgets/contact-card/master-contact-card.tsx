'use client';

import { formatPhone, MASKED_PHONE, phoneHref, type MasterDetail } from '@e-master/api';
import { Button, MonoLabel, PathIcon } from '@e-master/ui';
import { useTranslations } from 'next-intl';
import { useAuth } from '@/features/auth';
import { ReportButton } from '@/features/report/report-button';
import { CONTACT_CARD_ID } from '@/shared/anchors';
import { ICONS } from '@/shared/icons';
import { Price } from '@/shared/price';

export function MasterContactCard({ master }: { master: MasterDetail }) {
  const t = useTranslations('master');
  const { openAuth } = useAuth();
  const contact = master.contact;

  return (
    <aside id={CONTACT_CARD_ID} className="sheen flex scroll-mt-24 flex-col gap-3.5 rounded-xl border border-line-2 bg-s1 p-[18px] shadow-2 lg:sticky lg:top-[84px]">
      <Price value={master.priceFrom} unit={master.priceUnit} size="lg" />
      {contact ? (
        <>
          <div className="rounded-[10px] border border-line bg-ok-soft p-3.5">
            <MonoLabel className="text-ok">{t('phoneCaption')}</MonoLabel>
            <div className="tnum mt-1 text-lg font-semibold">{formatPhone(contact.phone)}</div>
          </div>
          <Button asChild variant="glow" size="lg" className="h-[46px]">
            <a href={phoneHref(contact.phone)}>
              <PathIcon d={ICONS.phone} size={16} strokeWidth={1.75} />
              {t('call')}
            </a>
          </Button>
          {contact.telegram && (
            <Button asChild variant="outline" size="lg" className="h-[42px] text-sm font-medium">
              <a href={`https://t.me/${contact.telegram}`} target="_blank" rel="noreferrer">
                <PathIcon d={ICONS.telegram} size={15} strokeWidth={1.75} className="text-telegram" />
                {t('telegram', { username: contact.telegram })}
              </a>
            </Button>
          )}
        </>
      ) : (
        <>
          <div className="rounded-[10px] border border-line bg-s2 p-3.5">
            <MonoLabel>{t('phoneCaption')}</MonoLabel>
            <div className="tnum mt-1 text-lg font-semibold tracking-[.06em] text-fg-3">{MASKED_PHONE}</div>
          </div>
          <Button variant="glow" size="lg" className="h-[46px]" onClick={() => openAuth()}>
            <PathIcon d={ICONS.lock} size={16} strokeWidth={1.75} />
            {t('revealPhone')}
          </Button>
          <p className="m-0 text-center text-xs leading-[18px] text-fg-3">{t('revealHint')}</p>
        </>
      )}
      <ReportButton subject={{ type: 'MASTER', id: master.id, name: master.name }} />
    </aside>
  );
}
