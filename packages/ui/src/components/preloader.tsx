import {
  Droplets,
  Hammer,
  PaintRoller,
  Ruler,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { LOGO_HOUSE_PATH, LOGO_ROOF_PATH } from "./logo";
import type { CSSProperties } from "react";
import { PreloaderController } from "./preloader-controller";

type PreloaderProps = {
  label: string;
  brand?: string;
};

const RING =
  "M44 2H58A28 28 0 0 1 86 30V58A28 28 0 0 1 58 86H30A28 28 0 0 1 2 58V30A28 28 0 0 1 30 2Z";
const TOOLS: LucideIcon[] = [Wrench, Zap, Droplets, PaintRoller, Hammer, Ruler];
const SPARKS = 10;

// Marks the overlay active before first paint; without JS it stays hidden.
const BOOT_SCRIPT = "document.documentElement.dataset.preloader='active'";

const v = (vars: Record<string, string | number>) => vars as CSSProperties;

export function Preloader({
  label,
  brand = "e-usta",
}: PreloaderProps) {
  return (
    <>
      <script
        dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }}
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
                <svg viewBox="0 0 24 24" width="64" height="64">
                  <path
                    className="em-pl-roof"
                    d={LOGO_ROOF_PATH}
                    pathLength={1}
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="2.3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    className="em-pl-house"
                    d={LOGO_HOUSE_PATH}
                    fill="var(--fg)"
                    fillRule="evenodd"
                  />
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
