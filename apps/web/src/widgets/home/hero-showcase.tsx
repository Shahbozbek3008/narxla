"use client";

import type { JobSummary, MasterSummary } from "@e-master/api";
import { BlurFade, cn, staggerDelay } from "@e-master/ui";
import { Check, Megaphone, Phone } from "lucide-react";
import { AnimatePresence, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { useTranslations } from "next-intl";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
} from "react";
import { JobCard } from "@/entities/job/job-card";
import { MasterCard } from "@/entities/master/master-card";
import { MasterCallButton } from "@/features/contact-master/master-call-button";
import { coverStyle } from "@/shared/media";

type HeroShowcaseProps = {
  master?: MasterSummary;
  job?: JobSummary;
  now: number;
};

const TOAST_MS = 3600;
const TOASTS = [
  { key: "posted", icon: Megaphone, tone: "bg-accent-soft text-accent-text" },
  { key: "call", icon: Phone, tone: "bg-ok-soft text-ok" },
  { key: "agreed", icon: Check, tone: "bg-ok text-white" },
] as const;

/**
 * Right side of the hero: real catalog cards (a master and a job) floating as a small scene,
 * plus a cycling notification that tells the product story — post → a master calls → agreed.
 * Layers drift with the pointer at different depths (CSS vars, no re-render per move).
 */
export function HeroShowcase({ master, job, now }: HeroShowcaseProps) {
  const scene = useRef<HTMLDivElement>(null);

  const onMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || !scene.current) return;
    // Freeze the scene while a card is under the pointer: a card drifting away from the cursor
    // (or the cursor sitting on its edge) toggles :hover every frame and reads as jitter.
    if ((event.target as Element).closest("[data-hero-card]")) return;
    const rect = scene.current.getBoundingClientRect();
    scene.current.style.setProperty(
      "--px",
      String(((event.clientX - rect.left) / rect.width - 0.5) * 2),
    );
    scene.current.style.setProperty(
      "--py",
      String(((event.clientY - rect.top) / rect.height - 0.5) * 2),
    );
  };
  const onLeave = () => {
    scene.current?.style.setProperty("--px", "0");
    scene.current?.style.setProperty("--py", "0");
  };

  return (
    <div
      ref={scene}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="relative h-[460px] w-full [--px:0] [--py:0]"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-1/2 size-[420px] -translate-1/2 rounded-full bg-[radial-gradient(circle,var(--glow),transparent_65%)] opacity-70"
      />

      {master && (
        // Composition: the master card stands back and centre; the job card tilts over its photo
        // strip from the lower left; the notification overlaps the job card's right edge.
        <Layer depth={10} className="top-0 left-[10%] w-[364px] hover:z-30">
          <BlurFade delay={staggerDelay(3)} className="animate-float hover:[animation-play-state:paused]">
            <MasterCard
              master={master}
              action={
                <MasterCallButton masterId={master.id} name={master.name} />
              }
              footer={<PhotoStrip master={master} />}
            />
          </BlurFade>
        </Layer>
      )}

      {job && (
        <Layer
          depth={22}
          className="top-[276px] left-0 z-10 w-[352px] rotate-[4deg] hover:z-30"
        >
          <BlurFade
            delay={staggerDelay(5)}
            className="animate-float rounded-xl shadow-3 [animation-delay:-2.4s] hover:[animation-play-state:paused]"
          >
            <JobCard job={job} now={now} />
          </BlurFade>
        </Layer>
      )}

      <Layer depth={34} className="top-[372px] -right-2 z-20 w-[256px] -rotate-2 hover:z-30">
        <BlurFade
          delay={staggerDelay(7)}
          className="animate-float [animation-delay:-4.6s] hover:[animation-play-state:paused]"
        >
          <HeroToasts name={master?.name ?? ""} />
        </BlurFade>
      </Layer>
    </div>
  );
}

/** Work photos under the price list — the strip the job card overlaps, as on a real profile. */
function PhotoStrip({ master }: { master: MasterSummary }) {
  if (master.thumbs.length === 0) return null;
  return (
    <span aria-hidden className="-mr-3.5 mt-3 flex gap-2 overflow-hidden">
      {master.thumbs.map((media) => (
        <span
          key={media.id}
          style={coverStyle(media)}
          className="h-[58px] w-[92px] shrink-0 rounded-md bg-s3 bg-cover bg-center ring-1 ring-line ring-inset"
        />
      ))}
    </span>
  );
}

function Layer({
  depth,
  className,
  children,
}: {
  depth: number;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      data-hero-card
      style={
        {
          translate: `calc(var(--px) * ${depth}px) calc(var(--py) * ${depth}px)`,
        } as CSSProperties
      }
      className={cn(
        "absolute transition-[translate,rotate] duration-700 ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none",
        className,
      )}
    >
      {children}
    </div>
  );
}

function HeroToasts({ name }: { name: string }) {
  const t = useTranslations("home.heroToasts");
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (reduced) return;
    const timer = window.setInterval(
      () => setIndex((current) => (current + 1) % TOASTS.length),
      TOAST_MS,
    );
    return () => window.clearInterval(timer);
  }, [reduced]);

  const toast = TOASTS[index]!;
  const Icon = toast.icon;

  // Illustrative only — kept out of the accessibility tree so it doesn't announce every few seconds.
  return (
    <div aria-hidden className="relative h-[68px]">
      <AnimatePresence initial={false} mode="popLayout">
        <m.div
          key={toast.key}
          initial={{ opacity: 0, y: 14, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.98 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-x-0 top-0 flex items-center gap-3 overflow-hidden rounded-xl border border-line bg-s1/95 p-3 shadow-3 backdrop-blur-md"
        >
          <span
            className={cn(
              "grid size-9 shrink-0 place-items-center rounded-full",
              toast.tone,
            )}
          >
            <Icon size={17} strokeWidth={2.2} />
          </span>
          <span className="flex min-w-0 flex-col">
            <span className="truncate text-[13px] font-semibold text-fg">
              {t(`${toast.key}.title`)}
            </span>
            <span className="truncate text-xs text-fg-3">
              {t(`${toast.key}.text`, { name })}
            </span>
          </span>
          {!reduced && (
            <m.span
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: TOAST_MS / 1000, ease: "linear" }}
              className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-accent/60"
            />
          )}
        </m.div>
      </AnimatePresence>
    </div>
  );
}
