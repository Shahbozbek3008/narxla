'use client';

import { ALL_DISTRICTS } from '@e-master/api';
import { Button, cn, Form, FormSelect, PathIcon, Reveal, type SelectTriggerState } from '@e-master/ui';
import { ChevronDown } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useReducedMotion } from 'motion/react';
import { useRef, useState, type ComponentProps, type PointerEvent, type ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { ALL_CATEGORIES, useCategoryOptions, useDistrictOptions, type CategoryValue } from '@/features/catalog-filters/use-catalog-options';
import { filtersToSearch } from '@/shared/filters';
import { ICONS } from '@/shared/icons';
import { ROUTES } from '@/shared/routes';

type Mode = 'owner' | 'master';

type HeroValues = { category: CategoryValue; district: string };

const MODES: Mode[] = ['owner', 'master'];

const GLOW_FOLLOW = 0.3;

type HeroCellProps<T extends string> = ComponentProps<'button'> & { icon: ReactNode; state: SelectTriggerState<T> };

function HeroCell<T extends string>({ icon, state, className, ...props }: HeroCellProps<T>) {
  return (
    <button
      type="button"
      {...props}
      className={cn(
        'flex h-[46px] min-w-0 items-center gap-2.5 px-3.5 text-left text-sm font-medium text-fg transition-colors hover:bg-s2 sm:h-[54px] sm:text-[15px]',
        className,
      )}
    >
      <span className="shrink-0 text-fg-3">{icon}</span>
      <span className="flex-1 truncate">{state.current?.label}</span>
      <ChevronDown size={16} className={cn('shrink-0 text-fg-3 transition-transform', state.open && 'rotate-180')} />
    </button>
  );
}

export function HomeHero() {
  const t = useTranslations();
  const router = useRouter();
  const [mode, setMode] = useState<Mode>('owner');
  const categoryOptions = useCategoryOptions();
  const districtOptions = useDistrictOptions();
  const form = useForm<HeroValues>({ defaultValues: { category: ALL_CATEGORIES, district: ALL_DISTRICTS } });
  const glow = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  const moveGlow = (x: number, y: number) => {
    glow.current?.style.setProperty('--glow-x', `${x}px`);
    glow.current?.style.setProperty('--glow-y', `${y}px`);
  };

  const followPointer = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== 'mouse' || reducedMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    moveGlow((event.clientX - rect.left - rect.width / 2) * GLOW_FOLLOW, (event.clientY - rect.top - rect.height / 2) * GLOW_FOLLOW);
  };

  const submit = ({ category, district }: HeroValues) => {
    const search = filtersToSearch({ category: category === ALL_CATEGORIES ? null : category, district });
    router.push(`${mode === 'owner' ? ROUTES.masters : ROUTES.jobs}${search}`);
  };

  return (
    <Reveal
      as="section"
      stagger
      onPointerMove={followPointer}
      onPointerLeave={() => moveGlow(0, 0)}
      className="relative pt-[clamp(32px,7vw,88px)] pb-[clamp(40px,6vw,72px)] text-center"
    >
      <div
        ref={glow}
        aria-hidden
        className="pointer-events-none absolute -top-[140px] left-1/2 h-[560px] w-[min(960px,100vw)] -translate-x-1/2 bg-[radial-gradient(ellipse_at_center,var(--glow),transparent_62%)] transition-transform duration-[1.4s] ease-[cubic-bezier(.16,1,.3,1)] [transform:translate3d(var(--glow-x,0px),var(--glow-y,0px),0)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 -top-10 bottom-0 bg-[linear-gradient(var(--grid)_1px,transparent_1px),linear-gradient(90deg,var(--grid)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_20%,#000_20%,transparent_75%)]"
      />
      <div className="relative inline-flex h-7 items-center gap-2 rounded-full border border-line-2 bg-s1 px-3 text-[13px] text-fg-2">
        <span className="size-1.5 rounded-full bg-ok" />
        {t('home.badge')}
      </div>
      <h1 className="relative mx-auto mt-5 mb-0 max-w-[800px] font-display text-[clamp(36px,6.4vw,68px)] leading-[1.02] font-semibold tracking-[-0.05em] text-balance">
        {t('home.title')}
      </h1>
      <p className="relative mx-auto mt-[18px] mb-0 max-w-[560px] text-[clamp(16px,1.8vw,19px)] leading-[1.6] text-pretty text-fg-2">
        {t('home.lead')}
      </p>
      <div className="relative mx-auto mt-8 max-w-[680px] text-left">
        <div role="tablist" className="mb-3 flex justify-center gap-5">
          {MODES.map((item) => (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={mode === item}
              onClick={() => setMode(item)}
              className={cn(
                'relative pt-1 pb-2 text-sm font-medium transition-colors',
                mode === item ? 'text-fg' : 'text-fg-3 hover:text-fg-2',
              )}
            >
              {item === 'owner' ? t('home.modeOwner') : t('home.modeMaster')}
              <span
                className={cn(
                  'absolute inset-x-0 bottom-0 h-0.5 origin-center rounded-sm bg-accent transition-transform duration-300 ease-[cubic-bezier(.16,1,.3,1)]',
                  mode === item ? 'scale-x-100' : 'scale-x-0',
                )}
              />
            </button>
          ))}
        </div>
        <Form
          form={form}
          onSubmit={submit}
          className="grid overflow-hidden rounded-xl border border-line-2 bg-s1 shadow-2 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_auto]"
        >
          <FormSelect<HeroValues, 'category', CategoryValue>
            name="category"
            caption={t('filters.category')}
            title={t('filters.category')}
            resetValue={ALL_CATEGORIES}
            options={categoryOptions}
            aria-label={t('filters.category')}
            renderTrigger={(state) => <HeroCell icon={<PathIcon d={ICONS.wrench} size={18} />} state={state} />}
          />
          <FormSelect<HeroValues, 'district', string>
            name="district"
            caption={t('filters.district')}
            title={t('filters.district')}
            resetValue={ALL_DISTRICTS}
            options={districtOptions}
            aria-label={t('filters.district')}
            renderTrigger={(state) => (
              <HeroCell
                icon={<PathIcon d={ICONS.pin} size={18} />}
                state={state}
                className="border-t border-line sm:border-t-0 sm:border-l"
              />
            )}
          />
          <div className="border-t border-line p-1.5 sm:border-t-0">
            <Button type="submit" size="md" className="h-[42px] w-full px-[18px] text-[15px] font-semibold">
              {mode === 'owner' ? t('home.searchMasters') : t('home.searchJobs')}
            </Button>
          </div>
        </Form>
      </div>
    </Reveal>
  );
}
