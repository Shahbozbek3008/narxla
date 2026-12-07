'use client';

import { LOCALES, type Locale } from '@e-master/i18n';
import { cn } from '@e-master/ui';
import { useLocale, useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { setLocaleAction } from '@/server/actions/locale';

export function LocaleSwitcher({ className }: { className?: string }) {
  const t = useTranslations('common');
  const locale = useLocale();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const next: Locale = LOCALES[(LOCALES.indexOf(locale) + 1) % LOCALES.length]!;

  return (
    <button
      type="button"
      disabled={pending}
      aria-label={t('language')}
      title={t('language')}
      onClick={() =>
        startTransition(async () => {
          await setLocaleAction(next);
          router.refresh();
        })
      }
      className={cn(
        'grid h-[34px] min-w-[34px] shrink-0 place-items-center rounded-lg border border-line px-2 font-mono text-[11px] font-medium tracking-[.06em] text-fg-2 uppercase transition-colors hover:border-line-2 hover:text-fg disabled:opacity-45',
        className,
      )}
    >
      {locale}
    </button>
  );
}
