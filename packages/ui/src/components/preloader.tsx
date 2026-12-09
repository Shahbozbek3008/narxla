import {
  Droplets,
  Hammer,
  PaintRoller,
  Ruler,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { CSSProperties } from "react";
import { PRELOADER_SEEN_KEY } from "../lib/preloader";
import { PreloaderController } from "./preloader-controller";

type PreloaderProps = {
  label: string;
  oncePerSession?: boolean;
  brand?: string;
};

const MARK = "M16.5 12.5H7.5M16.8 9A5.6 5.6 0 1 0 17 15.3";
const RING =
  "M44 2H58A28 28 0 0 1 86 30V58A28 28 0 0 1 58 86H30A28 28 0 0 1 2 58V30A28 28 0 0 1 30 2Z";
const TOOLS: LucideIcon[] = [Wrench, Zap, Droplets, PaintRoller, Hammer, Ruler];
const SPARKS = 10;

function bootScript(oncePerSession: boolean) {
  return `(function(){var d=document.documentElement;try{if(${oncePerSession}&&sessionStorage.getItem('${PRELOADER_SEEN_KEY}')){d.dataset.preloader='skip';return}}catch(e){}d.dataset.preloader='active'})()`;
}

const v = (vars: Record<string, string | number>) => vars as CSSProperties;

export function Preloader({
  label,
  oncePerSession = true,
  brand = "e-master",
}: PreloaderProps) {
  return (
    <>
      <script
        dangerouslySetInnerHTML={{ __html: bootScript(oncePerSession) }}
      />
      <div
        id="em-preloader"
        className="em-preloader"
        role="status"
        aria-live="polite"
        aria-label={label}
      >
        <div className="em-pl-grid" aria-hidden />
        <div className="em-pl-grid em-pl-grid--hi" aria-hidden />
        <div className="em-pl-spot" aria-hidden />

        <div className="em-pl-stage" aria-hidden>
          <div className="em-pl-scene">
            <div className="em-pl-orbit">
              {TOOLS.map((Icon, i) => (
                <span
                  key={i}
                  className="em-pl-slot"
                  style={v({
                    "--a": `${(360 / TOOLS.length) * i - 90}deg`,
                    "--i": i,
                    "--rr": i % 2 ? "1" : "0.86",
                  })}
                >
                  <span className="em-pl-upright">
                    <span className="em-pl-chip">
                      <Icon size={16} strokeWidth={2} />
                    </span>
                  </span>
                </span>
              ))}
            </div>

            <div className="em-pl-mark-wrap">
              <span className="em-pl-wave" />
              <span className="em-pl-burst">
                {Array.from({ length: SPARKS }, (_, i) => (
                  <span
                    key={i}
                    style={v({ "--a": `${(360 / SPARKS) * i}deg`, "--i": i })}
                  />
                ))}
              </span>
              <svg className="em-pl-ring" viewBox="0 0 88 88" fill="none">
                <path className="em-pl-ring-track" d={RING} />
                <path className="em-pl-ring-fill" d={RING} pathLength={100} />
              </svg>
              <span className="em-pl-mark">
                <svg
                  viewBox="0 0 24 24"
                  width="41"
                  height="41"
                  fill="none"
                  stroke="var(--on-accent)"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d={MARK} pathLength={1} />
                </svg>
              </span>
            </div>
          </div>

          <div className="em-pl-word">
            {brand.split("").map((char, i) => (
              <span key={i} style={v({ "--i": i })}>
                {char}
              </span>
            ))}
          </div>
        </div>

        <PreloaderController />
      </div>
    </>
  );
}
