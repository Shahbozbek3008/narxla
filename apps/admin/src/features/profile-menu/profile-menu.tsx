import type { AdminSession } from '@e-master/api';
import { cn, Drawer, DrawerContent, DrawerTitle, notify, PathIcon, Popover, PopoverContent, PopoverTrigger, useIsMobile } from '@e-master/ui';
import { ChevronsUpDown } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { useTranslations } from 'use-intl';
import { useSignOut } from '@/entities/session';
import { ROUTES } from '@/shared/config/routes';

const ICONS = {
  user: 'M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  help: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01',
  logout: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9',
};

const ADMIN_AVATAR = '#5A3A3A';

function AdminAvatar({ className }: { className?: string }) {
  return (
    <span aria-hidden style={{ background: ADMIN_AVATAR }} className={cn('grid shrink-0 place-items-center rounded-full text-[11px] font-semibold leading-none text-white', className)}>
      AD
    </span>
  );
}

function MenuItem({ icon, danger, onSelect, children }: { icon: string; danger?: boolean; onSelect: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onSelect}
      className={cn(
        'flex h-9 w-full items-center gap-2.5 rounded-md px-2.5 text-left text-[13px] transition-colors',
        danger ? 'text-bad hover:bg-bad-soft' : 'text-fg hover:bg-s3',
      )}
    >
      <PathIcon d={icon} size={15} />
      {children}
    </button>
  );
}

export function ProfileMenu({ session }: { session: AdminSession }) {
  const t = useTranslations('admin.menu');
  const mobile = useIsMobile();
  const navigate = useNavigate();
  const signOut = useSignOut();
  const [open, setOpen] = useState(false);

  const soon = (item: string) => {
    setOpen(false);
    notify(t('soon', { item }));
  };

  const logout = () => {
    setOpen(false);
    signOut.mutate(undefined, { onSettled: () => navigate(ROUTES.login, { replace: true }) });
  };

  const content = (
    <div role="menu" aria-label={t('open')}>
      <div className="mb-1 border-b border-line px-2.5 pt-2 pb-2.5">
        <div className="text-[13px] font-semibold">{session.name || t('role')}</div>
        <div className="truncate text-xs text-fg-3">{session.email}</div>
      </div>
      <MenuItem icon={ICONS.user} onSelect={() => soon(t('security'))}>
        {t('security')}
      </MenuItem>
      <MenuItem icon={ICONS.help} onSelect={() => soon(t('help'))}>
        {t('help')}
      </MenuItem>
      <div className="mx-0.5 my-1 h-px bg-line" />
      <MenuItem icon={ICONS.logout} danger onSelect={logout}>
        {t('logout')}
      </MenuItem>
    </div>
  );

  if (mobile) {
    return (
      <>
        <button type="button" aria-label={t('open')} aria-haspopup="menu" onClick={() => setOpen(true)} className="rounded-full">
          <AdminAvatar className="size-8" />
        </button>
        <Drawer open={open} onOpenChange={setOpen}>
          <DrawerContent className="px-4 pb-[calc(16px+env(safe-area-inset-bottom))]">
            <DrawerTitle className="sr-only">{t('open')}</DrawerTitle>
            {content}
          </DrawerContent>
        </Drawer>
      </>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-haspopup="menu"
          className={cn(
            'mt-auto flex w-full items-center gap-2.5 rounded-[10px] border p-2 text-left text-fg transition-colors hover:bg-s2',
            open ? 'border-line-2 bg-s2' : 'border-transparent',
          )}
        >
          <AdminAvatar className="size-[30px]" />
          <span className="min-w-0 flex-1">
            <span className="block text-[13px] font-medium">{session.name || t('role')}</span>
            <span className="block truncate text-[11px] text-fg-3">{session.email}</span>
          </span>
          <ChevronsUpDown size={14} className="shrink-0 text-fg-3" />
        </button>
      </PopoverTrigger>
      <PopoverContent side="top" className="w-[212px]">
        {content}
      </PopoverContent>
    </Popover>
  );
}

export { AdminAvatar };
