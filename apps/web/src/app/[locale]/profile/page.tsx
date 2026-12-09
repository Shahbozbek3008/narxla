import { BlurFade } from '@e-master/ui';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { LogoutButton } from '@/features/logout/logout-button';
import { RenameForm } from '@/features/rename-user/rename-form';
import { getApi, getViewer } from '@/server/api';
import { redirectToSignIn } from '@/server/sign-in-redirect';
import { ROUTES } from '@/shared/routes';
import { MasterDashboard } from '@/widgets/master-dashboard/master-dashboard';
import { requestTime } from '@/server/clock';
import { MyJobs } from '@/widgets/my-jobs/my-jobs';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('profile');
  return { title: t('title'), robots: { index: false } };
}

export default async function ProfilePage() {
  const viewer = await getViewer();
  if (!viewer) return redirectToSignIn(ROUTES.profile);
  const [api, t] = await Promise.all([getApi(), getTranslations('profile')]);

  if (viewer.role === 'MASTER') {
    const profile = await api.profile.get();
    return (
      <BlurFade className="mx-auto max-w-[720px]">
        <MasterDashboard viewer={viewer} profile={profile} />
      </BlurFade>
    );
  }

  const jobs = viewer.role === 'USER' ? await api.jobs.mine() : null;
  return (
    <BlurFade className="mx-auto max-w-[720px]">
      <h1 className="m-0 font-display text-[clamp(22px,3vw,32px)] font-semibold tracking-[-0.04em]">{t('title')}</h1>
      <RenameForm name={viewer.name} phone={viewer.phone} />
      {jobs && <MyJobs jobs={jobs} now={requestTime()} />}
      <LogoutButton className="mt-5 text-sm text-fg-2" />
    </BlurFade>
  );
}
