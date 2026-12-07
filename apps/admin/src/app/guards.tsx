import { Logo } from '@e-master/ui';
import { Navigate, useLocation, useSearchParams } from 'react-router';
import type { ReactNode } from 'react';
import { useSession } from '@/entities/session';
import { ROUTES, safeNext } from '@/shared/config/routes';
import { AdminLayout } from '@/widgets/admin-shell/admin-layout';

function Splash() {
  return (
    <div className="grid min-h-dvh place-items-center">
      <Logo className="animate-pulse" />
    </div>
  );
}

export function RequireSession() {
  const { data: session, isPending } = useSession();
  const location = useLocation();
  if (isPending) return <Splash />;
  if (!session) {
    const next = `${location.pathname}${location.search}`;
    return <Navigate to={`${ROUTES.login}?next=${encodeURIComponent(next)}`} replace />;
  }
  return <AdminLayout session={session} />;
}

export function GuestOnly({ children }: { children: ReactNode }) {
  const { data: session, isPending } = useSession();
  const [params] = useSearchParams();
  if (isPending) return <Splash />;
  if (session) return <Navigate to={safeNext(params.get('next'))} replace />;
  return children;
}
