'use client';

import { phoneHref, type Contact } from '@e-master/api';
import { Button, PathIcon } from '@e-master/ui';
import { useTranslations } from 'next-intl';
import { useAuth } from '@/features/auth';
import { ICONS } from '@/shared/icons';

type ContactBarProps = { caption: string; headline: string; contact: Contact | null };

export function ContactBar({ caption, headline, contact }: ContactBarProps) {
  const t = useTranslations('master');
  const { openAuth } = useAuth();

  return (
    <div className="fixed inset-x-0 bottom-0 z-[60] flex items-center gap-3 border-t border-line bg-nav px-4 pt-2.5 pb-[calc(10px+env(safe-area-inset-bottom))] backdrop-blur-[16px] backdrop-saturate-[180%] md:hidden">
      <div className="min-w-0 flex-1">
        <div className="truncate text-xs text-fg-3">{caption}</div>
        <div className="tnum truncate font-display text-[17px] leading-[22px] font-semibold tracking-[-0.02em]">{headline}</div>
      </div>
      {contact ? (
        <>
          {contact.telegram && (
            <Button asChild variant="secondary" size="lg" className="size-11 px-0">
              <a href={`https://t.me/${contact.telegram}`} target="_blank" rel="noreferrer" aria-label={t('telegram', { username: contact.telegram })}>
                <PathIcon d={ICONS.telegram} size={17} strokeWidth={1.75} stroke="#2AABEE" />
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
