'use client';

import { avatarColor, formatPhone, initialsOf, type SessionUser } from '@e-master/api';
import { Menu, MenuContent, MenuItem, MenuLabel, MenuSeparator, MenuTrigger } from '@e-master/ui';
import { LogOut, UserRound } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { useLogout } from '@/features/logout/use-logout';
import { ROUTES } from '@/shared/routes';

/** The avatar in the header opens this menu instead of jumping straight to the profile. */
export function UserMenu({ viewer }: { viewer: SessionUser }) {
  const t = useTranslations('nav');
  const { logout, pending } = useLogout();
  const initials = initialsOf(viewer.name ?? viewer.phone.slice(-2));

  return (
    <Menu>
      <MenuTrigger
        aria-label={t('account')}
        title={t('account')}
        style={{ background: avatarColor(viewer.id) }}
        className="grid size-[34px] place-items-center rounded-full text-xs leading-none font-semibold text-white ring-offset-2 ring-offset-bg transition-shadow outline-none hover:ring-2 hover:ring-line-2 focus-visible:ring-2 focus-visible:ring-accent data-[state=open]:ring-2 data-[state=open]:ring-line-2"
      >
        {initials}
      </MenuTrigger>
      <MenuContent className="w-[232px]">
        <MenuLabel className="flex items-center gap-2.5">
          <span
            aria-hidden
            style={{ background: avatarColor(viewer.id) }}
            className="grid size-8 shrink-0 place-items-center rounded-full text-[11px] leading-none font-semibold text-white"
          >
            {initials}
          </span>
          <span className="flex min-w-0 flex-col">
            {viewer.name && <span className="truncate text-sm font-semibold text-fg">{viewer.name}</span>}
            <span className="tnum truncate text-xs text-fg-3">{formatPhone(viewer.phone)}</span>
          </span>
        </MenuLabel>
        <MenuSeparator />
        <MenuItem asChild>
          <Link href={ROUTES.profile}>
            <UserRound size={16} strokeWidth={1.75} />
            {t('myProfile')}
          </Link>
        </MenuItem>
        <MenuItem tone="danger" disabled={pending} onSelect={logout}>
          <LogOut size={16} strokeWidth={1.75} />
          {t('logout')}
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}
