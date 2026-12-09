import { LOCALE_LABELS, LOCALES, type Locale } from '@e-master/i18n';
import { cn, LocaleMenu } from '@e-master/ui';
import { useLocale, useTranslations } from 'use-intl';
import { useSetLocale } from '@/shared/i18n/locale-context';

const OPTIONS = LOCALES.map((value) => ({ value, label: LOCALE_LABELS[value] }));

export function LocaleSwitch({ className }: { className?: string }) {
  const setLocale = useSetLocale();
  const locale = useLocale() as Locale;
  const t = useTranslations('common');

  return <LocaleMenu value={locale} options={OPTIONS} onChange={setLocale} label={t('language')} className={cn('h-8 min-w-8 px-1.5', className)} />;
}
