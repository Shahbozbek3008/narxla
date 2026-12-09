'use client';

import { LOCALE_LABELS, LOCALES, type Locale } from '@e-master/i18n';
import { LocaleMenu } from '@e-master/ui';
import { useLocale, useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { useTransition } from 'react';
import { usePathname, useRouter } from '@/i18n/navigation';

const OPTIONS = LOCALES.map((value) => ({ value, label: LOCALE_LABELS[value] }));

export function LocaleSwitcher({ className }: { className?: string }) {
  const t = useTranslations('common');
  const locale = useLocale();
  const pathname = usePathname();
  const params = useSearchParams();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const change = (next: Locale) => {
    if (next === locale) return;
    const query = params.toString();
    startTransition(() => router.replace(query ? `${pathname}?${query}` : pathname, { locale: next, scroll: false }));
  };

  return <LocaleMenu value={locale} options={OPTIONS} onChange={change} label={t('language')} disabled={pending} className={className} />;
}
