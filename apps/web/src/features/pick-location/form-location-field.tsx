'use client';

import { nearestDistrict, type GeoPoint } from '@e-master/api';
import { Button, cn, notify, PathIcon, useFormControl, type ControlProps } from '@e-master/ui';
import { useTranslations } from 'next-intl';
import { useMemo, useState, type ComponentProps } from 'react';
import type { FieldPath, FieldValues } from 'react-hook-form';
import { ICONS } from '@/shared/icons';
import { useDistrictName } from '@/shared/use-district-names';
import { MapView, type MapMarker } from '@/widgets/map/map-view';

const PIN_ZOOM = 15;

export type FormLocationFieldProps<T extends FieldValues, N extends FieldPath<T>> = ControlProps<T, N> &
  Omit<ComponentProps<'div'>, 'defaultValue' | 'onChange'> & {
    title: string;
    onPointChange?: (point: GeoPoint) => void;
  };

export function FormLocationField<T extends FieldValues, N extends FieldPath<T>>({
  name,
  control,
  rules,
  defaultValue,
  shouldUnregister,
  disabled,
  title,
  onPointChange,
  id,
  ref,
  className,
  ...props
}: FormLocationFieldProps<T, N>) {
  const t = useTranslations();
  const districtName = useDistrictName();
  const [focus, setFocus] = useState(0);
  const [locating, setLocating] = useState(false);
  const { field, error, aria, ref: mergedRef } = useFormControl<T, N>({ name, control, rules, defaultValue, shouldUnregister, disabled }, { id, ref });
  const point = field.value as GeoPoint | null;

  const markers = useMemo<MapMarker[]>(() => (point ? [{ id: 'pin', point, draggable: !field.disabled }] : []), [point, field.disabled]);

  const pick = (next: GeoPoint) => {
    if (field.disabled) return;
    field.onChange(next);
    field.onBlur();
    onPointChange?.(next);
  };

  const locate = () => {
    if (!navigator.geolocation) return notify(t('postJob.geoError'));
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocating(false);
        pick({ lat: coords.latitude, lng: coords.longitude });
        setFocus((value) => value + 1);
      },
      () => {
        setLocating(false);
        notify(t('postJob.geoError'));
      },
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  };

  const status = point
    ? t('postJob.pinSet', { district: t('districts.suffix', { name: districtName(nearestDistrict(point).slug) }) })
    : t('postJob.pinHint');

  return (
    <div {...props} className={cn('flex flex-col gap-3', className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <span id={`${aria.id}-title`} className="text-[15px] font-semibold">
          {title}
        </span>
        <span id={`${aria.id}-status`} aria-live="polite" className={cn('text-xs', error ? 'text-bad' : point ? 'text-ok' : 'text-fg-3')}>
          {error ?? status}
        </span>
      </div>
      <div
        {...aria}
        ref={mergedRef}
        tabIndex={-1}
        role="group"
        aria-labelledby={`${aria.id}-title`}
        aria-describedby={`${aria.id}-status`}
        className={cn(
          'relative isolate h-[240px] overflow-hidden rounded-[10px] border bg-s2 outline-none md:h-[280px]',
          error ? 'border-bad' : 'border-line',
        )}
      >
        <MapView markers={markers} fitKey={`pin:${focus}`} zoom={PIN_ZOOM} pickable onPick={pick} />
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={locating || field.disabled}
          onClick={locate}
          className="absolute bottom-3 left-3 z-[500] shadow-2"
        >
          <PathIcon d={ICONS.locate} size={14} />
          {t('postJob.myLocation')}
        </Button>
      </div>
    </div>
  );
}
