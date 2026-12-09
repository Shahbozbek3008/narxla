import { BlurFade, Button, Form, FormInput, Logo } from '@e-master/ui';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import { z } from 'zod';
import { useSignIn } from '@/entities/session';
import { useErrorMessage } from '@/shared/lib/use-error-message';

type SignInValues = { email: string; password: string };

export function SignInForm() {
  const t = useTranslations('admin');
  const errorMessage = useErrorMessage();
  const signIn = useSignIn();
  const schema = useMemo(
    () => z.object({ email: z.string().trim().email(t('login.errorEmail')), password: z.string().min(1, t('login.errorPassword')) }),
    [t],
  );
  const form = useForm<SignInValues>({ resolver: zodResolver(schema), defaultValues: { email: '', password: '' } });

  const submit = (values: SignInValues) =>
    signIn.mutate(values, {
      onError: (error) => form.setError('password', { message: errorMessage(error) }),
    });

  return (
    <BlurFade className="sheen w-full max-w-[380px] rounded-2xl border border-line-2 bg-s1 p-7 shadow-3">
      <Logo badge={t('badge')} />
      <h1 className="m-0 mt-5 font-display text-[22px] font-semibold tracking-[-0.03em]">{t('login.title')}</h1>
      <p className="m-0 mt-1 text-fg-2">{t('login.lead')}</p>
      <Form form={form} onSubmit={submit} noValidate className="mt-[18px] flex flex-col gap-3">
        <FormInput<SignInValues, 'email'>
          name="email"
          type="email"
          label={t('login.email')}
          autoComplete="username"
          autoFocus
          className="h-[42px]"
        />
        <FormInput<SignInValues, 'password'>
          name="password"
          type="password"
          label={t('login.password')}
          autoComplete="current-password"
          className="h-[42px]"
        />
        <Button type="submit" size="lg" block loading={signIn.isPending} className="mt-1 rounded-lg">
          {t('login.submit')}
        </Button>
      </Form>
      <p className="m-0 mt-3 text-center text-xs text-fg-3">{t('login.twoFactor')}</p>
    </BlurFade>
  );
}
