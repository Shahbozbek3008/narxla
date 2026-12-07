import { MOTION_SCRIPT, resolveTheme, THEME_COOKIE } from '@e-master/ui';
import type { Metadata, Viewport } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getTranslations } from 'next-intl/server';
import { Geist, Geist_Mono, Inter } from 'next/font/google';
import { cookies } from 'next/headers';
import type { ReactNode } from 'react';
import { getViewer } from '@/server/api';
import { MobileTabBar } from '@/widgets/mobile-tab-bar/mobile-tab-bar';
import { SiteFooter } from '@/widgets/site-footer/site-footer';
import { SiteHeader } from '@/widgets/site-header/site-header';
import { Providers } from './providers';
import './globals.css';

const geist = Geist({ subsets: ['latin'], variable: '--font-geist', weight: ['400', '500', '600', '700'] });
const inter = Inter({ subsets: ['latin', 'cyrillic'], variable: '--font-inter', weight: ['400', '500', '600'] });
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono', weight: ['400', '500'] });

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return {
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
    { media: '(prefers-color-scheme: dark)', color: '#0B0D12' },
    { media: '(prefers-color-scheme: light)', color: '#FAFAF8' },
  ],
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const [store, viewer, locale] = await Promise.all([cookies(), getViewer(), getLocale()]);
  const theme = resolveTheme(store.get(THEME_COOKIE)?.value);

  return (
    <html lang={locale} data-theme={theme} className={`${geist.variable} ${inter.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: MOTION_SCRIPT }} />
      </head>
      <body className="bg-bg pb-[72px] font-sans text-fg antialiased md:pb-0">
        <NextIntlClientProvider>
          <Providers viewer={viewer}>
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
