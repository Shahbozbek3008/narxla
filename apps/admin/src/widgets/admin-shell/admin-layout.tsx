import { BlurFade } from '@e-master/ui';
import type { AdminSession } from '@e-master/api';
import { Outlet, useLocation } from 'react-router';
import { useKeyboardShortcuts } from '@/features/keyboard-shortcuts';
import { useWideLayout } from '@/shared/lib/use-wide-layout';
import { Sidebar } from './sidebar';
import { TopBar } from './top-bar';

export function AdminLayout({ session }: { session: AdminSession }) {
  const wide = useWideLayout();
  const { pathname } = useLocation();
  useKeyboardShortcuts();

  return (
    <div className="grid min-h-dvh grid-cols-[minmax(0,1fr)] min-[900px]:grid-cols-[232px_minmax(0,1fr)]">
      {wide && <Sidebar session={session} />}
      <div className="min-w-0">
        <TopBar session={session} wide={wide} />
        <BlurFade as="main" key={pathname} className="max-w-[1120px] px-[clamp(16px,3vw,28px)] pt-[clamp(20px,3vw,32px)] pb-16">
          <Outlet />
        </BlurFade>
      </div>
    </div>
  );
}
