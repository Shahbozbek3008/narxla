import { useTranslations } from 'use-intl';
import { SignInForm } from '@/features/sign-in/sign-in-form';

export function LoginPage() {
  const t = useTranslations('admin');

  return (
    <div className="grid min-h-dvh place-items-center p-5">
      <title>{`${t('login.title')} · ${t('meta.title')}`}</title>
      <SignInForm />
    </div>
  );
}
