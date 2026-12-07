import { MOD_STATUS_TONE, type MyMasterProfile, type SessionUser } from '@e-master/api';
import { Button, StatusBadge } from '@e-master/ui';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { MasterProfileForm } from '@/features/edit-master-profile/master-profile-form';
import { BusyToggle } from '@/features/toggle-busy/busy-toggle';
import { ROUTES } from '@/shared/routes';

function StatusNote({ profile }: { profile: MyMasterProfile | null }) {
  const t = useTranslations();
  if (!profile) return <span>{t('profile.statusNew')}</span>;
  const reason = profile.rejection
    ? [t(`rejectReasons.${profile.rejection.reason}`), profile.rejection.comment].filter(Boolean).join(' — ')
    : '';
  const note = {
    PENDING: t('profile.statusPending'),
    ACTIVE: t('profile.statusActive'),
    REJECTED: t('profile.statusRejected', { reason }),
    BLOCKED: t('profile.statusBlocked'),
  }[profile.status];
  return (
    <>
      <StatusBadge label={t(`modStatus.${profile.status}`)} tone={MOD_STATUS_TONE[profile.status]} />
      <span>{note}</span>
    </>
  );
}

export function MasterDashboard({ viewer, profile }: { viewer: SessionUser; profile: MyMasterProfile | null }) {
  const t = useTranslations('profile');

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="font-mono text-[11px] tracking-[.06em] text-accent-text">{t('masterEyebrow')}</div>
          <h1 className="m-0 mt-1.5 font-display text-[clamp(22px,3vw,32px)] font-semibold tracking-[-0.04em]">{t('title')}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-[13px] text-fg-2">
            <StatusNote profile={profile} />
          </div>
        </div>
        {profile && (
          <Button asChild variant="outline" size="sm" className="h-9 font-medium">
            <Link href={ROUTES.master(viewer.id)}>{t('preview')}</Link>
          </Button>
        )}
      </div>
      <MasterProfileForm
        profile={profile}
        name={viewer.name}
        phone={viewer.phone}
        header={profile && profile.status !== 'BLOCKED' ? <BusyToggle busy={profile.busy} /> : null}
      />
    </>
  );
}
