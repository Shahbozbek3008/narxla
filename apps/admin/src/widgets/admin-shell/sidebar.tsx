import type { AdminSession } from '@e-master/api';
import { cn, Logo, PathIcon } from '@e-master/ui';
import { NavLink } from 'react-router';
import { useTranslations } from 'use-intl';
import { ProfileMenu } from '@/features/profile-menu/profile-menu';
import { NAV_ITEMS } from '@/shared/config/nav';
import { ROUTES } from '@/shared/config/routes';
import { usePendingCounts } from './use-pending-counts';

export function Sidebar({ session }: { session: AdminSession }) {
  const t = useTranslations('admin');
  const counts = usePendingCounts();

  return (
    <aside className="sticky top-0 flex h-dvh flex-col border-r border-line bg-bg-2 px-2.5 py-3.5">
      <div className="px-2 pt-1 pb-[18px]">
        <Logo size="sm" badge={t('badge')} className="[&>span:last-child]:ml-auto" />
      </div>
      <nav aria-label={t('nav.label')} className="flex flex-col gap-px">
        {NAV_ITEMS.map((item) => {
          const count = counts[item.key] ?? 0;
          return (
            <NavLink
              key={item.key}
              to={item.href}
              end={item.href === ROUTES.dashboard}
              className={({ isActive }) =>
                cn(
                  'flex h-9 items-center gap-2.5 rounded-md px-2.5 text-sm transition-colors hover:bg-s3 hover:text-fg',
                  isActive ? 'bg-s3 text-fg' : 'text-fg-2',
                )
              }
            >
              <PathIcon d={item.icon} size={16} />
              <span className="flex-1">{t(`nav.${item.key}`)}</span>
              {count > 0 && (
                <span aria-label={t('nav.pending', { count })} className="grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1.5 text-[11px] font-semibold leading-none text-on-accent">
                  {count}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>
      <div className="mt-auto">
        <ProfileMenu session={session} />
      </div>
    </aside>
  );
}
