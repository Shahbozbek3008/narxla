'use client';

import { Form, FormSwitch, notify } from '@e-master/ui';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useId, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { setBusyAction } from '@/server/actions/profile';
import { useErrorMessage } from '@/shared/use-error-message';

type BusyValues = { busy: boolean };

export function BusyToggle({ busy }: { busy: boolean }) {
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
    <Form form={form} onSubmit={() => undefined}>
      <div className="flex items-center justify-between gap-4 rounded-xl border border-line bg-s1 p-[18px]">
        <div>
          <label htmlFor={id} className="text-[15px] font-semibold">
            {t('busyTitle')}
          </label>
          <p className="m-0 mt-0.5 text-[13px] text-fg-3">{t('busyText')}</p>
        </div>
        <FormSwitch<BusyValues, 'busy'> name="busy" id={id} disabled={pending} onCheckedChange={change} />
      </div>
    </Form>
  );
}
