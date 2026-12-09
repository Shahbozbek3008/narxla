'use client';

import { cn, FormSwitch, notify } from '@e-master/ui';
import { useTranslations } from 'next-intl';
import { useId, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { useRouter } from '@/i18n/navigation';
import { setBusyAction } from '@/server/actions/profile';
import { useErrorMessage } from '@/shared/use-error-message';

type BusyValues = { busy: boolean };

export function BusyToggle({ busy, className }: { busy: boolean; className?: string }) {
  const t = useTranslations('profile');
  const router = useRouter();
  const errorMessage = useErrorMessage();
  const id = useId();
  const [pending, startTransition] = useTransition();
  const form = useForm<BusyValues>({ values: { busy } });

  const change = (next: boolean) =>
    startTransition(async () => {
      const result = await setBusyAction(next);
      if (!result.ok) {
        form.setValue('busy', !next);
        notify(errorMessage(result));
        return;
      }
      notify(next ? t('busyOn') : t('busyOff'));
      router.refresh();
    });

  return (
    <div className={cn('flex items-center justify-between gap-4 rounded-xl border border-line bg-s1 p-[18px]', className)}>
      <div>
        <label htmlFor={id} className="text-[15px] font-semibold">
          {t('busyTitle')}
        </label>
        <p className="m-0 mt-0.5 text-[13px] text-fg-3">{t('busyText')}</p>
      </div>
      <FormSwitch<BusyValues, 'busy'> name="busy" control={form.control} id={id} disabled={pending} onCheckedChange={change} />
    </div>
  );
}
