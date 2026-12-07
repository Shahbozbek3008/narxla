import { createBrowserRouter } from 'react-router';
import { DashboardPage } from '@/pages/dashboard/dashboard-page';
import { LoginPage } from '@/pages/login/login-page';
import { NotFoundPage } from '@/pages/not-found/not-found-page';
import { RecordsPage } from '@/pages/records/records-page';
import { ROUTES } from '@/shared/config/routes';
import { GuestOnly, RequireSession } from './guards';
import { RouteError } from './route-error';

export const router = createBrowserRouter([
  {
    path: ROUTES.login,
    element: (
      <GuestOnly>
        <LoginPage />
      </GuestOnly>
    ),
    errorElement: <RouteError />,
  },
  {
    element: <RequireSession />,
    errorElement: <RouteError />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: ROUTES.list('masters'), element: <RecordsPage key="masters" kind="masters" /> },
      { path: ROUTES.list('jobs'), element: <RecordsPage key="jobs" kind="jobs" /> },
      { path: ROUTES.list('reports'), element: <RecordsPage key="reports" kind="reports" /> },
      { path: ROUTES.list('users'), element: <RecordsPage key="users" kind="users" /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
