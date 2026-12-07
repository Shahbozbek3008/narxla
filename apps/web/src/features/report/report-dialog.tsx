'use client';

import { REPORT_REASONS, type ReportReason, type ReportTarget } from '@e-master/api';
import { Button, Form, FormRadioGroup, FormTextarea, notify, ResponsiveDialog } from '@e-master/ui';
import { useTranslations } from 'next-intl';
import { useTransition } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { reportAction } from '@/server/actions/misc';
import { useErrorMessage } from '@/shared/use-error-message';

export type ReportSubject = { type: ReportTarget; id: string; name: string };

type ReportValues = { reason: ReportReason | null; comment: string };

type ReportDialogProps = { subject: ReportSubject; open: boolean; onOpenChange: (open: boolean) => void };

const EMPTY: ReportValues = { reason: null, comment: '' };

export function ReportDialog({ subject, open, onOpenChange }: ReportDialogProps) {
  const t = useTranslations();
  const errorMessage = useErrorMessage();
  const [pending, startTransition] = useTransition();
  const form = useForm<ReportValues>({ defaultValues: EMPTY });
  const reason = useWatch({ control: form.control, name: 'reason' });

  const close = (value: boolean) => {
    if (!value) form.reset(EMPTY);
    onOpenChange(value);
  };

  const submit = ({ reason: picked, comment }: ReportValues) =>
    startTransition(async () => {
      if (!picked) return;
      const result = await reportAction({ targetType: subject.type, targetId: subject.id, reason: picked, comment: comment.trim() || null });
      if (!result.ok) {
        notify(errorMessage(result));
        return;
      }
      close(false);
      notify(t('report.sent'));
    });

  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={close}
      title={t('report.title')}
      description={t('report.description', { name: subject.name })}
      className="md:p-[22px]"
    >
      <Form form={form} onSubmit={submit}>
        <FormRadioGroup<ReportValues, 'reason', ReportReason>
          name="reason"
          tone="bad"
          rules={{ required: t('errors.REASON_REQUIRED') }}
          aria-label={t('report.title')}
          fieldClassName="mt-4"
          options={REPORT_REASONS.map((value) => ({ value, label: t(`reportReasons.${value}`) }))}
        />
        <FormTextarea<ReportValues, 'comment'>
          name="comment"
          rows={3}
          maxLength={500}
          placeholder={t('report.commentPlaceholder')}
          aria-label={t('report.commentPlaceholder')}
          fieldClassName="mt-3"
          className="text-sm leading-[22px] md:text-sm"
        />
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Button variant="outline" size="md" className="h-[42px]" onClick={() => close(false)}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" variant="danger" size="md" disabled={pending} aria-disabled={!reason} className="h-[42px] aria-disabled:opacity-45">
            {t('report.submit')}
          </Button>
        </div>
      </Form>
    </ResponsiveDialog>
  );
}
