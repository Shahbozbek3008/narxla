'use client';

import { cn, PathIcon } from '@e-master/ui';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuthGate } from '@/features/auth';
import { ICONS } from '@/shared/icons';
import { isDetailRoute, ROUTES } from '@/shared/routes';

const TAB_CLASS = 'flex h-[58px] flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors';

const tone = (active: boolean) => (active ? 'text-accent-text' : 'text-fg-3');

function TabContent({ icon, label }: { icon: string; label: string }) {
  return (
    <>
      <PathIcon d={icon} size={21} strokeWidth={1.6} />
      {label}
    </>
  );
}

export function MobileTabBar() {
  const t = useTranslations('nav');
  const pathname = usePathname();
  const { viewer, goPostJob, goProfile } = useAuthGate();
  if (isDetailRoute(pathname)) return null;

  const onRoute = (href: string) => pathname.startsWith(href) && pathname !== ROUTES.postJob;

  return (
    <nav
      aria-label={t('bottom')}
      className="fixed inset-x-0 bottom-0 z-[60] flex border-t border-line bg-nav pb-[env(safe-area-inset-bottom)] backdrop-blur-[16px] backdrop-saturate-[180%] md:hidden"
    >
      <Link href={ROUTES.masters} className={cn(TAB_CLASS, tone(onRoute(ROUTES.masters)))}>
        <TabContent icon={ICONS.users} label={t('masters')} />
      </Link>
      <Link href={ROUTES.jobs} className={cn(TAB_CLASS, tone(onRoute(ROUTES.jobs)))}>
        <TabContent icon={ICONS.map} label={t('jobsShort')} />
      </Link>
      {viewer?.role !== 'MASTER' && (
        <button type="button" onClick={goPostJob} className={cn(TAB_CLASS, tone(pathname === ROUTES.postJob))}>
          <TabContent icon={ICONS.plus} label={t('postJob')} />
        </button>
      )}
      <button type="button" onClick={() => goProfile()} className={cn(TAB_CLASS, tone(pathname === ROUTES.profile))}>
        <TabContent icon={ICONS.user} label={viewer ? t('profile') : t('signIn')} />
      </button>
    </nav>
  );
}
