export type Theme = 'dark' | 'light';

export const THEME_COOKIE = 'em-theme';

export const resolveTheme = (value: string | undefined | null): Theme => (value === 'light' ? 'light' : 'dark');
