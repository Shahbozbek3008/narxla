import { REJECT_REASONS, type RejectReason } from '@e-master/api';
import { Button, Form, FormRadioGroup, FormTextarea, ResponsiveDialog } from '@e-master/ui';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import { z } from 'zod';

const COMMENT_MAX = 300;

type RejectValues = { reason: RejectReason | null; comment: string };

type RejectDialogProps = {
  name: string;
  open: boolean;
  pending: boolean;
  onOpenChange: (open: boolean) => void;
  onReject: (input: { reason: RejectReason; comment: string | null }) => void;
};

export function RejectDialog({ name, open, pending, onOpenChange, onReject }: RejectDialogProps) {
  const t = useTranslations();
  const schema = useMemo(
    () =>
      z.object({
        reason: z
          .enum(REJECT_REASONS as [RejectReason, ...RejectReason[]], { error: t('admin.reject.errorReason') })
          .nullable()
          .refine((value) => value !== null, t('admin.reject.errorReason')),
        comment: z.string().trim().max(COMMENT_MAX),
      }),
    [t],
  );
  const form = useForm<RejectValues>({ resolver: zodResolver(schema), defaultValues: { reason: null, comment: '' } });
  const reason = useWatch({ control: form.control, name: 'reason' });
  const options = useMemo(() => REJECT_REASONS.map((value) => ({ value, label: t(`rejectReasons.${value}`) })), [t]);

  const change = (value: boolean) => {
    if (!value) form.reset();
    onOpenChange(value);
  };

  const submit = (values: RejectValues) => onReject({ reason: values.reason!, comment: values.comment.trim() || null });

  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={change}
      title={t('admin.reject.title')}
      description={t('admin.reject.description', { name })}
    >
      <Form form={form} onSubmit={submit} className="mt-3.5 flex flex-col gap-4">
        <FormRadioGroup<RejectValues, 'reason', RejectReason>
          name="reason"
          aria-label={t('admin.reject.reasons')}
          options={options}
          tone="bad"
        />
        <FormTextarea<RejectValues, 'comment'>
          name="comment"
          label={t('admin.reject.comment')}
          optional={t('ui.optional')}
          placeholder={t('admin.reject.commentPlaceholder')}
          maxLength={COMMENT_MAX}
          rows={2}
        />
        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" size="md" onClick={() => change(false)}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" variant="danger" size="md" loading={pending} className={reason ? undefined : 'opacity-45'}>
            {t('admin.actions.reject')}
          </Button>
        </div>
      </Form>
    </ResponsiveDialog>
  );
}
