'use client';

import { avatarColor, initialsOf, type City } from '@e-master/api';
import { Button, cn, Logo, PathIcon, ThemeToggle } from '@e-master/ui';
import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { useAuthGate } from '@/features/auth';
import { CityPicker } from '@/features/city-picker/city-picker';
import { LocaleSwitcher } from '@/features/locale-switcher/locale-switcher';
import { ICONS } from '@/shared/icons';
import { ROUTES } from '@/shared/routes';

export function SiteHeader({ city }: { city: City }) {
  const t = useTranslations('nav');
  const pathname = usePathname();
  const { viewer, openAuth, goPostJob } = useAuthGate();
  const tabs = [
    { href: ROUTES.masters, label: t('masters') },
    { href: ROUTES.jobs, label: t('jobs') },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-nav backdrop-blur-[12px] backdrop-saturate-[180%]">
      <div className="page-x flex h-[52px] items-center gap-2 md:h-[60px] md:gap-7">
        <div className="flex min-w-0 items-center gap-0.5 md:gap-3">
          <Link href={ROUTES.home} aria-label={t('home')} className="shrink-0">
            <Logo />
          </Link>
          {/* On mobile the picker lives above the page content (see layout) — the bar is too tight. */}
          <CityPicker initialCity={city} className="max-md:hidden" />
        </div>
        <nav aria-label={t('main')} className="hidden self-stretch md:flex">
          {tabs.map((tab) => {
            const active = pathname.startsWith(tab.href) && pathname !== ROUTES.postJob;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative flex items-center px-3 text-sm font-medium transition-colors duration-150 hover:text-fg',
                  active ? 'text-fg' : 'text-fg-2',
                )}
              >
                {tab.label}
                <span
                  aria-hidden
                  className={cn(
                    'absolute right-3 -bottom-px left-3 h-0.5 rounded-sm bg-accent transition-transform duration-300 ease-out',
                    active ? 'scale-x-100' : 'scale-x-0',
                  )}
                />
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          {viewer?.role !== 'MASTER' && (
            <Button size="sm" onClick={goPostJob} className="hidden gap-1.5 md:inline-flex">
              <PathIcon d={ICONS.plus} size={14} strokeWidth={2.2} />
              {t('postJob')}
            </Button>
          )}
          <LocaleSwitcher />
          <ThemeToggle />
          {viewer ? (
            <Link
              href={ROUTES.profile}
              aria-label={t('profile')}
              style={{ background: avatarColor(viewer.id) }}
              className="grid size-[34px] place-items-center rounded-full text-xs leading-none font-semibold text-white"
            >
              {initialsOf(viewer.name ?? viewer.phone.slice(-2))}
            </Link>
          ) : (
            <Button variant="secondary" size="sm" onClick={() => openAuth()} className="px-3.5 font-medium">
              {t('signIn')}
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
