"use client";

import { useEffect } from "react";
import { PRELOADER_SEEN_KEY } from "../lib/preloader";

const MIN_VISIBLE_MS = 1500; // from navigation start: long enough for the tools to gather on fast loads
const MAX_WAIT_MS = 8000; // never hold the user longer than this
const CONVERGE_MS = 640; // tools spiral into the mark
const IMPACT_MS = 420; // mark pulse + shockwave + sparks
const HANDOFF_MS = 820; // mark flies into the header logo while the page reveals
const TILT_DEG = 12;

const wait = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, Math.max(0, ms)));

export function PreloaderController() {
  useEffect(() => {
    const root = document.documentElement;
    const el = document.getElementById("em-preloader");
    const stage = el?.querySelector<HTMLElement>(".em-pl-stage");
    const scene = el?.querySelector<HTMLElement>(".em-pl-scene");
    const mark = el?.querySelector<HTMLElement>(".em-pl-mark");
    if (!el || !stage || !scene || !mark || root.dataset.preloader !== "active")
      return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let disposed = false;
    let leaving = false;
    let pointerFrame = 0;
    let progressFrame = 0;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const later = (ms: number, fn: () => void) =>
      timers.push(setTimeout(fn, ms));

    /* ── pointer ── */
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(pointerFrame);
      pointerFrame = requestAnimationFrame(() => {
        const nx = e.clientX / window.innerWidth - 0.5;
        const ny = e.clientY / window.innerHeight - 0.5;
        el.style.setProperty("--mx", `${e.clientX}px`);
        el.style.setProperty("--my", `${e.clientY}px`);
        el.style.setProperty("--px", nx.toFixed(3));
        el.style.setProperty("--py", ny.toFixed(3));
        el.style.setProperty("--ry", `${(nx * TILT_DEG).toFixed(2)}deg`);
        el.style.setProperty("--rx", `${(-ny * TILT_DEG).toFixed(2)}deg`);
        el.dataset.pointer = "on";
      });
    };
    const onLeave = () => {
      for (const prop of ["--rx", "--ry"]) el.style.setProperty(prop, "0deg");
      for (const prop of ["--px", "--py"]) el.style.setProperty(prop, "0");
      delete el.dataset.pointer;
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") target = 100;
    };
    const unbind = () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("keydown", onKey);
    };

    let current =
      Number.parseFloat(getComputedStyle(stage).getPropertyValue("--em-p")) ||
      0;
    let target = Math.max(current, 45); // hydrated
    stage.style.setProperty("--em-p", String(Math.round(current)));
    el.dataset.state = "js";

    const tick = () => {
      if (disposed) return;
      if (target < 100) target = Math.min(94, target + 0.04); // keep creeping while we wait
      current += (target - current) * (target === 100 ? 0.14 : 0.06);
      if (target === 100 && 100 - current < 0.6) current = 100;
      stage.style.setProperty("--em-p", String(Math.round(current)));
      if (current >= 100) {
        finale();
        return;
      }
      progressFrame = requestAnimationFrame(tick);
    };

    const markSeen = () => {
      try {
        sessionStorage.setItem(PRELOADER_SEEN_KEY, "1");
      } catch {}
    };

    const done = () => {
      delete root.dataset.plHandoff;
      root.dataset.preloader = "done";
    };

    const fadeOut = () => {
      root.dataset.preloader = "exit";
      later(reduced ? 0 : 600, done);
    };

    const handoff = () => {
      const dest = document
        .querySelector<HTMLElement>("header [data-logo-mark]")
        ?.getBoundingClientRect();
      if (
        !dest ||
        dest.width === 0 ||
        dest.bottom <= 0 ||
        dest.top >= window.innerHeight
      ) {
        fadeOut();
        return;
      }

      scene.style.transition = "none";
      scene.style.transform = "none";
      const from = mark.getBoundingClientRect();
      const dx = dest.left + dest.width / 2 - (from.left + from.width / 2);
      const dy = dest.top + dest.height / 2 - (from.top + from.height / 2);
      const scale = dest.width / from.width;

      root.dataset.plHandoff = "";
      root.dataset.preloader = "exit";
      el.dataset.phase = "handoff";
      requestAnimationFrame(() => {
        mark.style.transform = `translate(${dx}px, ${dy}px) scale(${scale})`;
      });
      later(HANDOFF_MS, done);
    };

    const finale = () => {
      if (leaving) return;
      leaving = true;
      unbind();
      onLeave();
      markSeen();

      if (reduced) {
        fadeOut();
        return;
      }
      el.dataset.phase = "converge";
      later(CONVERGE_MS, () => {
        el.dataset.phase = "impact";
        later(IMPACT_MS, handoff);
      });
    };

    if (reduced) {
      target = 100;
      current = 100;
    }

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("keydown", onKey);
    progressFrame = requestAnimationFrame(tick);

    const loaded =
      document.readyState === "complete"
        ? Promise.resolve()
        : new Promise<void>((resolve) =>
            window.addEventListener("load", () => resolve(), { once: true }),
          );
    const fonts = (document.fonts?.ready ?? Promise.resolve()).then(() => {
      target = Math.max(target, 78);
    });

    Promise.race([
      Promise.all([loaded, fonts, wait(MIN_VISIBLE_MS - performance.now())]),
      wait(MAX_WAIT_MS),
    ]).then(() => {
      target = 100;
    });

    return () => {
      disposed = true;
      unbind();
      cancelAnimationFrame(pointerFrame);
      cancelAnimationFrame(progressFrame);
      timers.forEach(clearTimeout);
    };
  }, []);

  return null;
}
