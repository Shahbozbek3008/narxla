import { TIME_ZONE, ADMIN_MESSAGES, type Locale } from '@e-master/i18n';
import { MotionProvider, Toaster, UiTextProvider } from '@e-master/ui';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';
import { IntlProvider, useTranslations } from 'use-intl';
import { readLocale, writeLocale } from '@/shared/i18n/locale';
import { SetLocaleContext } from '@/shared/i18n/locale-context';

const createQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: { retry: 1, refetchOnWindowFocus: false, staleTime: 15_000 },
    },
  });

function UiTextBridge({ children }: { children: ReactNode }) {
  const t = useTranslations('ui');
  const value = {
    close: t('close'),
    clear: t('clear'),
    toggleTheme: t('toggleTheme'),
    previous: t('previous'),
    next: t('next'),
    gallery: t('gallery'),
    search: t('search'),
    noResults: t('noResults'),
  };
  return <UiTextProvider value={value}>{children}</UiTextProvider>;
}

export function AppProviders({ children }: { children: ReactNode }) {
  const [client] = useState(createQueryClient);
  const [locale, setLocale] = useState<Locale>(readLocale);

  const changeLocale = (next: Locale) => {
    writeLocale(next);
    setLocale(next);
  };

  return (
    <QueryClientProvider client={client}>
      <IntlProvider locale={locale} messages={ADMIN_MESSAGES[locale]} timeZone={TIME_ZONE}>
        <SetLocaleContext value={changeLocale}>
          <MotionProvider>
            <UiTextBridge>
              {children}
              <Toaster offset={24} mobileOffset={24} />
            </UiTextBridge>
          </MotionProvider>
        </SetLocaleContext>
      </IntlProvider>
    </QueryClientProvider>
  );
}
