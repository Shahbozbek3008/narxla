import { REGION_COOKIE, resolveRegion } from '@e-master/api';
import { LOCALES } from '@e-master/i18n';
import { Preloader, PRELOADER_COOKIE, resolveTheme, THEME_COOKIE } from '@e-master/ui';
import type { Metadata, Viewport } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Geist, Geist_Mono, Inter } from 'next/font/google';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { CityPicker } from '@/features/city-picker/city-picker';
import { routing } from '@/i18n/routing';
import { getViewer } from '@/server/api';
import { readDistrict } from '@/server/region';
import { MobileTabBar } from '@/widgets/mobile-tab-bar/mobile-tab-bar';
import { SiteFooter } from '@/widgets/site-footer/site-footer';
import { SiteHeader } from '@/widgets/site-header/site-header';
import { Providers } from './providers';
import '../globals.css';

const geist = Geist({ subsets: ['latin'], variable: '--font-geist', weight: ['400', '500', '600', '700'] });
const inter = Inter({ subsets: ['latin', 'cyrillic'], variable: '--font-inter', weight: ['400', '500', '600'] });
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono', weight: ['400', '500'] });

type LayoutProps = { children: ReactNode; params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Omit<LayoutProps, 'children'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: hasLocale(routing.locales, locale) ? locale : routing.defaultLocale, namespace: 'meta' });
  return {
    alternates: { languages: Object.fromEntries(LOCALES.map((item) => [item, `/${item}`])) },
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
    title: { default: t('title'), template: '%s · e-master' },
    description: t('description'),
    openGraph: { siteName: 'e-master', type: 'website' },
  };
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#17212B' },
    { media: '(prefers-color-scheme: light)', color: '#FAFAF8' },
  ],
};

export default async function LocaleLayout({ children, params }: LayoutProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const [store, viewer, t] = await Promise.all([cookies(), getViewer(), getTranslations('ui.preloader')]);
  const theme = resolveTheme(store.get(THEME_COOKIE)?.value);
  const region = resolveRegion(store.get(REGION_COOKIE)?.value);
  const district = await readDistrict(region);

  return (
    <html lang={locale} data-theme={theme} className={`${geist.variable} ${inter.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <body className="bg-bg pb-[72px] font-sans text-fg antialiased md:pb-0">
        {!store.has(PRELOADER_COOKIE) && <Preloader label={t('label')} />}
        <NextIntlClientProvider>
          <Providers viewer={viewer} region={region} district={district}>
            {/* Mobile-only location strip above the header: the bar itself is too tight.
                Not sticky — it scrolls away and the header sticks to the top. */}
            <div className="border-b border-line bg-bg-2 md:hidden">
              <div className="page-x flex h-9 items-center">
                <CityPicker className="-ml-1.5 h-[30px] max-w-full text-[13px]" />
              </div>
            </div>
            <SiteHeader />
            <main className="page-x pt-[clamp(20px,3vw,32px)] pb-12">{children}</main>
            <SiteFooter />
            <MobileTabBar />
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
