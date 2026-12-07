import type { AdminSession } from '@e-master/api';
import { PathIcon, ResponsiveSelect, ThemeToggle } from '@e-master/ui';
import { ChevronDown } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router';
import { useTranslations } from 'use-intl';
import { CommandPalette } from '@/features/command-palette';
import { ProfileMenu } from '@/features/profile-menu/profile-menu';
import { LocaleSwitch } from '@/features/switch-locale/locale-switch';
import { NAV_ITEMS, navKeyOf, type NavKey } from '@/shared/config/nav';
import { usePendingCounts } from './use-pending-counts';

type TopBarProps = { session: AdminSession; wide: boolean };

export function TopBar({ session, wide }: TopBarProps) {
  const t = useTranslations('admin.nav');
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const counts = usePendingCounts();
  const current = navKeyOf(pathname);
  const options = NAV_ITEMS.map((item) => ({ value: item.key, label: t(item.key), icon: <PathIcon d={item.icon} size={15} />, count: counts[item.key] || undefined }));

  return (
    <header className="sticky top-0 z-40 flex h-14 items-center gap-3 border-b border-line bg-nav px-[clamp(16px,3vw,28px)] backdrop-blur-[12px] backdrop-saturate-[180%]">
      {wide ? (
        <span className="text-sm font-medium">{t(current)}</span>
      ) : (
        <ResponsiveSelect<NavKey>
          caption={t('section')}
          title={t('section')}
          value={current}
          resetValue="dashboard"
          options={options}
          onValueChange={(key) => navigate(NAV_ITEMS.find((item) => item.key === key)!.href)}
          aria-label={t('section')}
          renderTrigger={({ current: option, open }) => (
            <button type="button" className="flex h-[34px] items-center gap-2 rounded-lg border border-line-2 bg-s1 px-2.5 text-[13px] font-medium">
              {option?.label}
              <ChevronDown size={14} className={open ? 'rotate-180 text-fg-3 transition-transform' : 'text-fg-3 transition-transform'} />
            </button>
          )}
        />
      )}
      <div className="ml-auto flex items-center gap-2">
        <CommandPalette wide={wide} />
        <LocaleSwitch />
        <ThemeToggle className="size-8" />
        {!wide && <ProfileMenu session={session} />}
      </div>
    </header>
  );
}
