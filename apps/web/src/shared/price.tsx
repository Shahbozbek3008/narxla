import { formatNumber, type PriceUnit } from '@e-master/api';
import { cn } from '@e-master/ui';
import { useTranslations } from 'next-intl';

type PriceProps = { value: number; unit: PriceUnit; size?: 'sm' | 'md' | 'lg'; className?: string };

const SIZES = {
  sm: { affix: 'text-xs', value: 'font-semibold' },
  md: { affix: 'text-xs', value: 'text-base font-semibold' },
  lg: { affix: 'text-[13px]', value: 'font-display text-[28px] font-semibold tracking-[-0.04em]' },
};

export function usePriceLabels() {
  const t = useTranslations();
  return {
    from: t('common.priceFrom'),
    per: (unit: PriceUnit) => t('common.currencyPer', { unit: t(`units.${unit}`) }),
    text: (value: number, unit: PriceUnit) => `${t('common.priceFrom')} ${formatNumber(value)} ${t('common.currencyPer', { unit: t(`units.${unit}`) })}`,
  };
}

export function Price({ value, unit, size = 'md', className }: PriceProps) {
  const labels = usePriceLabels();
  const style = SIZES[size];
  return (
    <span className={cn('whitespace-nowrap', className)}>
      <span className={cn('text-fg-3', style.affix)}>{labels.from} </span>
      <span className={cn('tnum', style.value)}>{formatNumber(value)}</span>
      <span className={cn('text-fg-3', style.affix)}> {labels.per(unit)}</span>
    </span>
  );
}
