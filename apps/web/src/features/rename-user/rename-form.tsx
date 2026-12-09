'use client';

import { formatPhone } from '@e-master/api';
import { Button, Form, FormInput, Input, notify } from '@e-master/ui';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useMemo, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useRouter } from '@/i18n/navigation';
import { renameAction } from '@/server/actions/profile';
import { FormSection } from '@/shared/form-section';
import { useErrorMessage } from '@/shared/use-error-message';

const NAME_MAX = 60;

type RenameValues = { name: string };

export function RenameForm({ name, phone }: { name: string | null; phone: string }) {
  const t = useTranslations();
  const router = useRouter();
  const errorMessage = useErrorMessage();
  const [pending, startTransition] = useTransition();
  const schema = useMemo(() => z.object({ name: z.string().trim().min(1, t('profile.errorName')).max(NAME_MAX) }), [t]);
  const form = useForm<RenameValues>({ resolver: zodResolver(schema), defaultValues: { name: name ?? '' } });
  const dirty = form.formState.isDirty;

  const submit = (values: RenameValues) =>
    startTransition(async () => {
      const result = await renameAction(values.name.trim());
      if (!result.ok) {
        form.setError('name', { message: errorMessage(result) });
        return;
      }
      form.reset({ name: result.data.name ?? '' });
      notify(t('profile.renamed'));
      router.refresh();
    });

  return (
    <Form form={form} onSubmit={submit}>
      <FormSection columns className="mt-5">
        <FormInput<RenameValues, 'name'>
          name="name"
          label={t('profile.nameLabel')}
          maxLength={NAME_MAX}
          autoComplete="name"
          className={dirty ? 'pr-[92px]' : undefined}
          suffix={
            dirty && (
              <Button type="submit" size="sm" loading={pending} className="h-8">
                {t('common.save')}
              </Button>
            )
          }
        />
        <label className="flex flex-col gap-1.5">
          <span className="text-[13px] font-medium">{t('profile.phoneLabel')}</span>
          <Input value={formatPhone(phone)} readOnly className="tnum border-line bg-s2 text-fg-2" />
        </label>
      </FormSection>
    </Form>
  );
}
