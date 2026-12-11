'use client';

import { phoneHref, type Contact } from '@e-master/api';
import { Button, cn, PathIcon } from '@e-master/ui';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { useAuth } from '@/features/auth';
import { CONTACT_CARD_ID } from '@/shared/anchors';
import { ICONS } from '@/shared/icons';

type ContactBarProps = { caption: string; headline: string; contact: Contact | null };

const HANDOFF_MARGIN = '0px 0px -64px 0px';

function useCardInView() {
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const card = document.getElementById(CONTACT_CARD_ID);
    if (!card) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry?.isIntersecting ?? false), { rootMargin: HANDOFF_MARGIN });
    observer.observe(card);
    return () => observer.disconnect();
  }, []);

  return inView;
}

export function ContactBar({ caption, headline, contact }: ContactBarProps) {
  const t = useTranslations('master');
  const { openAuth } = useAuth();
  const hidden = useCardInView();

  return (
    <div
      aria-hidden={hidden || undefined}
      inert={hidden}
      className={cn(
        'fixed inset-x-0 bottom-0 z-[60] flex items-center gap-3 border-t border-line bg-nav px-4 pt-2.5 pb-[calc(10px+env(safe-area-inset-bottom))] backdrop-blur-[16px] backdrop-saturate-[180%] transition-[translate,opacity] duration-300 ease-[cubic-bezier(.16,1,.3,1)] md:hidden',
        hidden && 'pointer-events-none translate-y-full opacity-0',
      )}
    >
      <div className="min-w-0 flex-1">
        <div className="truncate text-xs text-fg-3">{caption}</div>
        <div className="tnum truncate font-display text-[17px] leading-[22px] font-semibold tracking-[-0.02em]">{headline}</div>
      </div>
      {contact ? (
        <>
          {contact.telegram && (
            <Button asChild variant="secondary" size="lg" className="size-11 px-0">
              <a href={`https://t.me/${contact.telegram}`} target="_blank" rel="noreferrer" aria-label={t('telegram', { username: contact.telegram })}>
                <PathIcon d={ICONS.telegram} size={17} strokeWidth={1.75} className="text-telegram" />
              </a>
            </Button>
          )}
          <Button asChild size="lg">
            <a href={phoneHref(contact.phone)}>
              <PathIcon d={ICONS.phone} size={16} strokeWidth={1.75} />
              {t('callShort')}
            </a>
          </Button>
        </>
      ) : (
        <Button size="lg" onClick={() => openAuth()}>
          {t('revealPhone')}
        </Button>
      )}
    </div>
  );
}
