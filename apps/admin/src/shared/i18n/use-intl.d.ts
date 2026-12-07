import type { AdminMessages, Locale } from '@e-master/i18n';

declare module 'use-intl' {
  interface AppConfig {
    Locale: Locale;
    Messages: AdminMessages;
  }
}
