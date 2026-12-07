'use client';

import { maskPhoneInput, phoneDigits } from '@e-master/api';
import { FormInput, FormRadioGroup, PathIcon } from '@e-master/ui';
import { useFormatter, useTranslations } from 'next-intl';
import { ICONS } from '@/shared/icons';
import type { SignUpRole } from './auth-context';
import { CODE_LENGTH, PHONE_LENGTH, type AuthValues } from './auth-form';

export function PhoneStep() {
  const t = useTranslations();
  return (
    <FormInput<AuthValues, 'phone'>
      name="phone"
      rules={{ validate: (value) => phoneDigits(value).length === PHONE_LENGTH || t('errors.INVALID_PHONE') }}
      format={(value) => maskPhoneInput(String(value ?? ''))}
      parse={maskPhoneInput}
      prefix="+998"
      autoFocus
      inputMode="tel"
      autoComplete="tel-national"
      placeholder="90 123 45 67"
      aria-label={t('auth.phoneLabel')}
      fieldClassName="mt-[18px]"
      className="tnum h-12 rounded-[10px] pl-[58px] text-base md:text-base"
    />
  );
}

type CodeStepProps = { resendIn: number; onResend: () => void; onChangePhone: () => void };

export function CodeStep({ resendIn, onResend, onChangePhone }: CodeStepProps) {
  const t = useTranslations('auth');
  const tErrors = useTranslations('errors');
  const format = useFormatter();
  const minutes = Math.floor(resendIn / 60);
  const seconds = resendIn % 60;

  return (
    <div className="mt-[18px]">
      <FormInput<AuthValues, 'code'>
        name="code"
        rules={{ validate: (value) => value.length === CODE_LENGTH || tErrors('INVALID_CODE') }}
        parse={(raw) => raw.replace(/\D/g, '').slice(0, CODE_LENGTH)}
        autoFocus
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={CODE_LENGTH}
        placeholder="••••••"
        aria-label={t('codeLabel')}
        className="h-[52px] rounded-[10px] text-center font-display text-2xl font-semibold tracking-[.4em] md:text-2xl"
      />
      <div className="mt-2.5 flex items-center justify-between text-[13px] text-fg-3">
        <button type="button" onClick={onChangePhone} className="transition-colors hover:text-fg">
          {t('changePhone')}
        </button>
        {resendIn > 0 ? (
          <span className="tnum">{t('resendIn', { time: `${minutes}:${format.number(seconds, { minimumIntegerDigits: 2 })}` })}</span>
        ) : (
          <button type="button" onClick={onResend} className="font-medium text-accent-text">
            {t('resend')}
          </button>
        )}
      </div>
    </div>
  );
}

export function RoleStep() {
  const t = useTranslations('auth');
  return (
    <FormRadioGroup<AuthValues, 'role', SignUpRole>
      name="role"
      variant="card"
      aria-label={t('roleLabel')}
      fieldClassName="mt-4"
      options={[
        { value: 'USER', label: t('roleUser'), description: t('roleUserHint'), icon: <PathIcon d={ICONS.home} size={18} /> },
        { value: 'MASTER', label: t('roleMaster'), description: t('roleMasterHint'), icon: <PathIcon d={ICONS.wrench} size={18} /> },
      ]}
    />
  );
}
