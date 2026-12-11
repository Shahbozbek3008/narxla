'use client';

import { Button, Field, fieldMessageId, Input, useFormControl, type ControlProps } from '@e-master/ui';
import { X } from 'lucide-react';
import { useState, type KeyboardEvent } from 'react';
import type { FieldPath, FieldValues } from 'react-hook-form';

type FormSkillsFieldProps<T extends FieldValues, N extends FieldPath<T>> = ControlProps<T, N> & {
  label: string;
  hint: string;
  placeholder: string;
  addLabel: string;
  removeLabel: (skill: string) => string;
  max: number;
  maxLength: number;
  fieldClassName?: string;
};

const normalize = (raw: string) => raw.trim().replace(/\s+/g, ' ');

/** Free-text tags: type a word, press Enter or comma (or the button) to add; duplicates are ignored. */
export function FormSkillsField<T extends FieldValues, N extends FieldPath<T>>({
  label,
  hint,
  placeholder,
  addLabel,
  removeLabel,
  max,
  maxLength,
  fieldClassName,
  ...control
}: FormSkillsFieldProps<T, N>) {
  const { field, error, id, ref } = useFormControl<T, N>(control, { hasMessage: true });
  const [draft, setDraft] = useState('');
  const skills = (field.value as string[] | undefined) ?? [];
  const full = skills.length >= max;

  const commit = (next: string[]) => {
    field.onChange(next);
    field.onBlur();
  };

  const add = () => {
    const skill = normalize(draft);
    if (!skill || full) return;
    if (!skills.some((item) => item.toLowerCase() === skill.toLowerCase())) commit([...skills, skill]);
    setDraft('');
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      add();
    } else if (event.key === 'Backspace' && !draft && skills.length > 0) {
      commit(skills.slice(0, -1));
    }
  };

  return (
    <Field label={label} hint={hint} error={error} controlId={id} className={fieldClassName}>
      <div className="flex gap-2">
        <Input
          id={id}
          ref={ref}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          maxLength={maxLength}
          disabled={full}
          enterKeyHint="done"
          aria-invalid={error ? true : undefined}
          aria-describedby={fieldMessageId(id)}
          className="min-w-0 flex-1"
        />
        <Button type="button" variant="secondary" size="lg" onClick={add} disabled={full || !normalize(draft)}>
          {addLabel}
        </Button>
      </div>
      {skills.length > 0 && (
        <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0">
          {skills.map((skill) => (
            <li key={skill} className="flex h-8 items-center gap-1 rounded-full border border-line-2 bg-s2 pr-1 pl-3 text-[13px]">
              {skill}
              <button
                type="button"
                aria-label={removeLabel(skill)}
                onClick={() => commit(skills.filter((item) => item !== skill))}
                className="grid size-6 place-items-center rounded-full text-fg-3 transition-colors hover:bg-s3 hover:text-fg"
              >
                <X size={13} strokeWidth={2} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </Field>
  );
}
