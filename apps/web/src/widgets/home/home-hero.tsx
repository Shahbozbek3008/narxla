"use client";

import {
  ALL_DISTRICTS,
  regionName,
  type GeoLocale,
  type JobSummary,
  type MasterSummary,
} from "@e-master/api";
import {
  AnimatedGridPattern,
  AnimatedShinyText,
  BlurFade,
  cn,
  Form,
  FormSelect,
  PathIcon,
  ShimmerButton,
  staggerDelay,
  TextAnimate,
  type SelectTriggerState,
} from "@e-master/ui";
import { ChevronDown } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useRegion } from "@/shared/region";
import { useState, type ComponentProps, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "@/i18n/navigation";
import {
  ALL_CATEGORIES,
  useCategoryOptions,
  useDistrictOptions,
  type CategoryValue,
} from "@/features/catalog-filters/use-catalog-options";
import { filtersToSearch } from "@/shared/filters";
import { ICONS } from "@/shared/icons";
import { ROUTES } from "@/shared/routes";
import { HeroShowcase } from "./hero-showcase";

type Mode = "owner" | "master";

type HeroValues = { category: CategoryValue; district: string };

const MODES: Mode[] = ["owner", "master"];

type HeroCellProps<T extends string> = ComponentProps<"button"> & {
  icon: ReactNode;
  state: SelectTriggerState<T>;
};

function HeroCell<T extends string>({
  icon,
  state,
  className,
  ...props
}: HeroCellProps<T>) {
  return (
    <button
      type="button"
      {...props}
      className={cn(
        "flex h-[46px] min-w-0 items-center gap-2.5 px-3.5 text-left text-sm font-medium text-fg transition-colors hover:bg-s2 sm:h-[54px] sm:text-[15px]",
        className,
      )}
    >
      <span className="shrink-0 text-fg-3">{icon}</span>
      <span className="flex-1 truncate">{state.current?.label}</span>
      <ChevronDown
        size={16}
        className={cn(
          "shrink-0 text-fg-3 transition-transform",
          state.open && "rotate-180",
        )}
      />
    </button>
  );
}

type HomeHeroProps = { master?: MasterSummary; job?: JobSummary; now: number };

export function HomeHero({ master, job, now }: HomeHeroProps) {
  const t = useTranslations();
  const locale = useLocale() as GeoLocale;
  const { region, district: savedDistrict } = useRegion();
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("owner");
  const categoryOptions = useCategoryOptions();
  const districtOptions = useDistrictOptions();
  const form = useForm<HeroValues>({
    // The search starts from the visitor's saved location; picking another district here only filters.
    defaultValues: { category: ALL_CATEGORIES, district: savedDistrict },
  });

  const submit = ({ category, district }: HeroValues) => {
    const search = filtersToSearch({
      category: category === ALL_CATEGORIES ? null : category,
      district,
    }, savedDistrict);
    router.push(`${mode === "owner" ? ROUTES.masters : ROUTES.jobs}${search}`);
  };

  return (
    // Below lg: centred single column (as before). From lg: copy + search on the left, live card scene on the right.
    <section className="relative grid items-center gap-x-10 pt-[clamp(32px,7vw,88px)] pb-[clamp(40px,6vw,72px)] text-center lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)] lg:pt-[clamp(40px,5vw,72px)] lg:text-left xl:grid-cols-[minmax(0,1fr)_minmax(0,500px)]">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-[140px] left-1/2 lg:left-[32%] h-[560px] w-[min(960px,100vw)] -translate-x-1/2 bg-[radial-gradient(ellipse_at_center,var(--glow),transparent_62%)]"
      />
      <AnimatedGridPattern
        width={64}
        height={64}
        numSquares={24}
        maxOpacity={0.12}
        duration={3}
        className="inset-x-0 -top-10 h-[calc(100%+40px)] stroke-[var(--grid)] text-accent [mask-image:radial-gradient(ellipse_60%_60%_at_50%_20%,#000_20%,transparent_75%)] [&_pattern_path]:stroke-[var(--grid)]"
      />
      <div className="relative min-w-0">
        <BlurFade className="relative inline-flex h-7 items-center gap-2 rounded-full border border-line-2 bg-s1 px-3 text-[13px]">
          <span className="size-1.5 animate-pulse-ok rounded-full bg-ok" />
          <AnimatedShinyText>
            {t("home.badge", { region: regionName(region, locale, "short") })}
          </AnimatedShinyText>
        </BlurFade>
        <h1 className="relative mx-auto mt-5 mb-0 max-w-[800px] font-display text-[clamp(36px,6.4vw,68px)] leading-[1.02] font-semibold tracking-[-0.05em] text-balance lg:mx-0 lg:max-w-[640px] lg:text-[clamp(44px,5vw,68px)]">
          <TextAnimate
            as="span"
            by="character"
            animation="blurIn"
            startOnView={false}
            delay={staggerDelay(1)}
            duration={0.9}
          >
            {t("home.title")}
          </TextAnimate>{" "}
          <TextAnimate
            as="span"
            by="character"
            animation="blurIn"
            startOnView={false}
            delay={staggerDelay(3)}
            duration={0.6}
            className="text-accent-text"
          >
            {t("home.titleAccent")}
          </TextAnimate>
        </h1>
        <BlurFade
          as="div"
          delay={staggerDelay(4)}
          className="relative mx-auto mt-[18px] mb-0 max-w-[560px] text-[clamp(16px,1.8vw,19px)] leading-[1.6] text-pretty text-fg-2 lg:mx-0"
        >
          <p className="m-0">{t("home.lead")}</p>
        </BlurFade>
        <BlurFade
          delay={staggerDelay(6)}
          className="relative mx-auto mt-8 max-w-[680px] text-left lg:mx-0 lg:max-w-[620px]"
        >
          <div
            role="tablist"
            className="mb-3 flex justify-center gap-5 lg:justify-start"
          >
            {MODES.map((item) => (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={mode === item}
                onClick={() => setMode(item)}
                className={cn(
                  "relative pt-1 pb-2 text-sm font-medium transition-colors",
                  mode === item ? "text-fg" : "text-fg-3 hover:text-fg-2",
                )}
              >
                {item === "owner" ? t("home.modeOwner") : t("home.modeMaster")}
                <span
                  className={cn(
                    "absolute inset-x-0 bottom-0 h-0.5 origin-center rounded-sm bg-accent transition-transform duration-300 ease-[cubic-bezier(.16,1,.3,1)]",
                    mode === item ? "scale-x-100" : "scale-x-0",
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
            <FormSelect<HeroValues, "category", CategoryValue>
              name="category"
              caption={t("filters.category")}
              title={t("filters.category")}
              resetValue={ALL_CATEGORIES}
              options={categoryOptions}
              searchable
              aria-label={t("filters.category")}
              renderTrigger={(state) => (
                <HeroCell
                  icon={<PathIcon d={ICONS.wrench} size={18} />}
                  state={state}
                />
              )}
            />
            <FormSelect<HeroValues, "district", string>
              name="district"
              caption={t("filters.district")}
              title={t("filters.district")}
              resetValue={ALL_DISTRICTS}
              options={districtOptions}
              aria-label={t("filters.district")}
              renderTrigger={(state) => (
                <HeroCell
                  icon={<PathIcon d={ICONS.pin} size={18} />}
                  state={state}
                  className="border-t border-line sm:border-t-0 sm:border-l"
                />
              )}
            />
            <div className="border-t border-line p-1.5 sm:border-t-0">
              <ShimmerButton
                type="submit"
                borderRadius="8px"
                className="h-[42px] w-full px-[18px] py-0 text-[15px]"
              >
                {mode === "owner"
                  ? t("home.searchMasters")
                  : t("home.searchJobs")}
              </ShimmerButton>
            </div>
          </Form>
        </BlurFade>
      </div>
      <div className="relative hidden lg:block">
        <HeroShowcase master={master} job={job} now={now} />
      </div>
    </section>
  );
}
