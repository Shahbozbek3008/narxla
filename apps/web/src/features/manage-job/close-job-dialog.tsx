'use client';

import { Button, Form, FormRadioGroup, notify, ResponsiveDialog } from '@e-master/ui';
import { useTranslations } from 'next-intl';
import { useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { useRouter } from '@/i18n/navigation';
import { closeJobAction } from '@/server/actions/jobs';
import { useErrorMessage } from '@/shared/use-error-message';

type CloseReason = 'FOUND' | 'NOT_NEEDED';

type CloseValues = { reason: CloseReason };

type CloseJobDialogProps = { jobId: string; title: string; open: boolean; onOpenChange: (open: boolean) => void };

export function CloseJobDialog({ jobId, title, open, onOpenChange }: CloseJobDialogProps) {
  const t = useTranslations();
  const router = useRouter();
  const errorMessage = useErrorMessage();
  const [pending, startTransition] = useTransition();
  const form = useForm<CloseValues>({ defaultValues: { reason: 'FOUND' } });

  const submit = ({ reason }: CloseValues) =>
    startTransition(async () => {
      const result = await closeJobAction(jobId, reason);
      if (!result.ok) {
        notify(errorMessage(result));
        return;
      }
      onOpenChange(false);
      notify(t('profile.closed'));
      router.refresh();
    });

  return (
    <ResponsiveDialog open={open} onOpenChange={onOpenChange} title={t('job.close')} description={title}>
      <Form form={form} onSubmit={submit}>
        <FormRadioGroup<CloseValues, 'reason', CloseReason>
          name="reason"
          aria-label={t('job.close')}
          fieldClassName="mt-4"
          options={[
            { value: 'FOUND', label: t('profile.closeFound') },
            { value: 'NOT_NEEDED', label: t('profile.closeNotNeeded') },
          ]}
        />
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Button variant="outline" size="md" className="h-[42px]" onClick={() => onOpenChange(false)}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" size="md" loading={pending} className="h-[42px]">
            {t('job.close')}
          </Button>
        </div>
      </Form>
    </ResponsiveDialog>
  );
}
