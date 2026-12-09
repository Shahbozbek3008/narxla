import { MESSAGES, resolveLocale, TIME_ZONE } from '@e-master/i18n';
import { getRequestConfig } from 'next-intl/server';

export default getRequestConfig(async ({ requestLocale }) => {
  const locale = resolveLocale(await requestLocale);
  return { locale, messages: MESSAGES[locale], timeZone: TIME_ZONE };
});
