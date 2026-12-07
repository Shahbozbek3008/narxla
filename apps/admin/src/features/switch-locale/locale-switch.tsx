import { LOCALES } from '@e-master/i18n';
import { cn } from '@e-master/ui';
import { useLocale, useTranslations } from 'use-intl';
import { useSetLocale } from '@/shared/i18n/locale-context';

export function LocaleSwitch({ className }: { className?: string }) {
  const setLocale = useSetLocale();
  const locale = useLocale();
  const t = useTranslations('common');
  const next = LOCALES[(LOCALES.indexOf(locale) + 1) % LOCALES.length]!;

  return (
    <button
      type="button"
      onClick={() => setLocale(next)}
      aria-label={t('language')}
      title={t('language')}
      className={cn(
        'grid h-8 min-w-8 place-items-center rounded-lg border border-line px-1.5 font-mono text-[11px] uppercase text-fg-2 transition-colors hover:border-line-2 hover:text-fg',
        className,
      )}
    >
      {locale}
    </button>
  );
}
