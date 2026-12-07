import type { Locale } from '@e-master/i18n';
import { createContext, useContext } from 'react';

export const SetLocaleContext = createContext<(locale: Locale) => void>(() => undefined);

export const useSetLocale = () => useContext(SetLocaleContext);
