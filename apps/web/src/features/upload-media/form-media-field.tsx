'use client';

import type { Media } from '@e-master/api';
import { cn, Field, notify, PathIcon, useFormControl, type ControlProps, type FieldChrome } from '@e-master/ui';
import { useTranslations } from 'next-intl';
import { useRef, useState, type ChangeEvent, type ComponentProps } from 'react';
import type { FieldPath, FieldValues } from 'react-hook-form';
import { ICONS } from '@/shared/icons';
import { coverStyle } from '@/shared/media';
import { uploadFile } from '@/shared/upload';

export type MediaAdder = { label: string; accept: string; icon?: string };

export type FormMediaFieldProps<T extends FieldValues, N extends FieldPath<T>> = ControlProps<T, N> &
  FieldChrome &
  Omit<ComponentProps<'input'>, 'name' | 'value' | 'defaultValue' | 'disabled' | 'type' | 'multiple' | 'accept'> & {
    max: number;
    adders: MediaAdder[];
    layout?: 'row' | 'grid';
    removeLabel: string;
    fieldClassName?: string;
  };

const LAYOUT = {
  row: { list: 'flex flex-wrap gap-2', tile: 'size-[72px] shrink-0 text-[11px]' },
  grid: { list: 'grid grid-cols-[repeat(auto-fill,minmax(100px,1fr))] gap-2', tile: 'aspect-square text-xs' },
};

export function FormMediaField<T extends FieldValues, N extends FieldPath<T>>({
  name,
  control,
  rules,
  defaultValue,
  shouldUnregister,
  disabled,
  label,
  optional,
  hint,
  max,
  adders,
  layout = 'row',
  removeLabel,
  fieldClassName,
  id,
  ref,
  onChange,
  ...props
}: FormMediaFieldProps<T, N>) {
  const t = useTranslations('postJob');
  const picker = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(0);
  const { field, error, aria, ref: mergedRef } = useFormControl<T, N>(
    { name, control, rules, defaultValue, shouldUnregister, disabled },
    { id, ref, hasMessage: !!hint },
  );
  const items = (field.value as Media[] | undefined) ?? [];
  const room = max - items.length - uploading;
  const sizes = LAYOUT[layout];
  const tile = cn('relative overflow-hidden rounded-lg border border-line bg-s3 bg-cover bg-center', sizes.tile);

  const open = (adder: MediaAdder) => {
    if (!picker.current) return;
    picker.current.accept = adder.accept;
    picker.current.click();
  };

  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    onChange?.(event);
    const files = Array.from(event.target.files ?? []).slice(0, Math.max(room, 0));
    event.target.value = '';
    if (files.length === 0) return;
    setUploading((count) => count + files.length);
    const results = await Promise.all(files.map((file) => uploadFile(file).finally(() => setUploading((count) => count - 1))));
    const uploaded = results.filter((media): media is Media => media !== null);
    if (uploaded.length < files.length) notify(t('uploadError'));
    field.onChange([...((field.value as Media[] | undefined) ?? []), ...uploaded]);
    field.onBlur();
  };

  const remove = (mediaId: string) => {
    field.onChange(items.filter((item) => item.id !== mediaId));
    field.onBlur();
  };

  return (
    <Field group label={label} optional={optional} hint={hint} error={error} controlId={aria.id} className={fieldClassName}>
      <div className={sizes.list}>
        {items.map((item) => (
          <span key={item.id} style={coverStyle(item)} className={tile}>
            {item.kind === 'VIDEO' && <PathIcon d={ICONS.video} size={18} className="absolute inset-0 m-auto text-white" />}
            <button
              type="button"
              aria-label={removeLabel}
              disabled={field.disabled}
              onClick={() => remove(item.id)}
              className="absolute top-1 right-1 grid size-6 place-items-center rounded-full bg-black/60 text-white transition-colors hover:bg-black/80"
            >
              <PathIcon d={ICONS.close} size={12} strokeWidth={2} />
            </button>
          </span>
        ))}
        {Array.from({ length: uploading }, (_, index) => (
          <span key={`uploading-${index}`} role="status" aria-label={t('uploading')} className={cn(tile, 'animate-pulse')} />
        ))}
        {room > 0 &&
          adders.map((adder, index) => (
            <button
              key={adder.label}
              {...(index === 0 ? { ...aria, ref: mergedRef } : {})}
              type="button"
              disabled={field.disabled}
              onClick={() => open(adder)}
              className={cn(
                'flex cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-line-2 bg-transparent text-fg-3 transition-colors hover:border-fg-3 hover:text-fg',
                sizes.tile,
              )}
            >
              <PathIcon d={adder.icon ?? ICONS.plus} size={18} />
              {adder.label}
            </button>
          ))}
      </div>
      <input {...props} ref={picker} type="file" multiple hidden onChange={upload} />
    </Field>
  );
}
