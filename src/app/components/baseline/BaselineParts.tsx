import { useEffect, useMemo, useState, type ReactNode } from "react";
import type { BaselineResult, DimKey } from "../../lib/baseline/engine";
import { COPY, DIMENSIONS, pct } from "../../lib/baseline/rules";

/** Shared visual pieces for the Talent Attraction Baseline. Production tokens only. */

export const INK = "#0A1220";
export const BODY = "#4B5563";
export const TEAL = "#117C92";
export const TEAL_LIGHT = "#89D2DD";
export const RULE = "#E5E7EB";

export const STATE_LABEL: Record<string, string> = { established: "Established", developing: "Developing", limited: "Limited" };
export const BAND_ORDER = ["fragmented", "forming", "aligned", "compounding"] as const;

export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener?.("change", on);
    return () => mq.removeEventListener?.("change", on);
  }, []);
  return reduced;
}

/**
 * The five-line alignment mark. Each line is one dimension; it settles at a height set by how far
 * that dimension sits from the profile's average, so a balanced profile ends up level and a
 * spread profile stays staggered. With `settled` false the lines sit at fixed offsets (the "before" state).
 */
export function AlignmentMark({
  values,
  settled = true,
  size = 120,
  dark = true,
  label,
}: {
  values: number[];
  settled?: boolean;
  size?: number;
  dark?: boolean;
  label?: string;
}) {
  const start = [-14, 10, -6, 16, -11];
  const mean = values.reduce((s, v) => s + v, 0) / values.length;
  const h = size * 0.62;
  const gap = size / 6;
  return (
    <svg
      width={size}
      height={size * 0.82}
      viewBox={`0 0 ${size} ${size * 0.82}`}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      {values.map((v, i) => {
        const offset = settled ? (mean - v) * (size / 40) : start[i] * (size / 120);
        return (
          <line
            key={i}
            x1={gap * (i + 1)}
            x2={gap * (i + 1)}
            y1={(size * 0.82 - h) / 2}
            y2={(size * 0.82 - h) / 2 + h}
            stroke={dark ? TEAL_LIGHT : TEAL}
            strokeWidth={2}
            strokeLinecap="round"
            style={{
              transform: `translateY(${offset}px)`,
              transition: "transform 900ms cubic-bezier(0.22, 1, 0.36, 1)",
              transitionDelay: `${i * 40}ms`,
            }}
            className="tcc-baseline-line"
          />
        );
      })}
    </svg>
  );
}

/** Counts a number up once, unless reduced motion is on. */
export function useCountUp(target: number, run: boolean, duration = 600) {
  const [value, setValue] = useState(run ? 0 : target);
  useEffect(() => {
    if (!run) {
      setValue(target);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / duration);
      setValue(Math.round(target * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, run, duration]);
  return value;
}

/** Five dimension bars: solid to the confirmed value, outlined up to what unverified answers could add. */
export function ProfileBars({ result, dark = false, reveal = true, stagger = true }: { result: BaselineResult; dark?: boolean; reveal?: boolean; stagger?: boolean }) {
  const track = dark ? "rgba(255,255,255,0.14)" : "#E8EEF1";
  const fill = dark ? TEAL_LIGHT : TEAL;
  const text = dark ? "#FFFFFF" : INK;
  const muted = dark ? "rgba(255,255,255,0.72)" : BODY;
  return (
    <ul className="space-y-5" aria-label="Your profile by dimension">
      {DIMENSIONS.map((d, i) => {
        const r = result.dimensions[d.key as DimKey];
        const lowPct = (r.low / 6) * 100;
        const highPct = (r.high / 6) * 100;
        return (
          <li key={d.key}>
            <div className="flex items-baseline justify-between gap-3 mb-2" style={{ fontFamily: "var(--font-sans)" }}>
              <span style={{ fontSize: "0.9375rem", fontWeight: 600, color: text }}>{d.name}</span>
              <span style={{ fontSize: "0.8125rem", color: muted }}>
                {STATE_LABEL[r.state]}
                {r.unverified > 0 && <span> · {r.unverified} unconfirmed</span>}
                <span className="sr-only">
                  , {r.low} of 6 points{r.unverified > 0 ? `, up to ${r.high} if confirmed` : ""}
                </span>
              </span>
            </div>
            <div className="relative h-2 rounded-full overflow-hidden" style={{ background: track }} aria-hidden="true">
              {r.high > r.low && (
                <div
                  className="absolute inset-y-0 left-0 rounded-full"
                  style={{
                    width: reveal ? `${highPct}%` : "0%",
                    background: `repeating-linear-gradient(135deg, ${fill}55 0 4px, transparent 4px 8px)`,
                    transition: "width 500ms ease-out",
                    transitionDelay: stagger ? `${150 + i * 90}ms` : "0ms",
                  }}
                />
              )}
              <div
                className="absolute inset-y-0 left-0 rounded-full"
                style={{
                  width: reveal ? `${Math.max(lowPct, r.low === 0 ? 0 : 2)}%` : "0%",
                  background: fill,
                  transition: "width 500ms ease-out",
                  transitionDelay: stagger ? `${i * 90}ms` : "0ms",
                }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** Fragmented → Forming → Aligned → Compounding, with the current band marked. */
export function BandProgression({ current, dark = false, compact = false }: { current?: string | null; dark?: boolean; compact?: boolean }) {
  const bands = COPY.bands as Record<string, { name: string; short: string; definition: string }>;
  return (
    <ol className={`grid grid-cols-2 ${compact ? "gap-2" : "gap-3 md:gap-4"} md:grid-cols-4`}>
      {BAND_ORDER.map((id, i) => {
        const on = current === id;
        const b = bands[id];
        return (
          <li
            key={id}
            aria-current={on ? "step" : undefined}
            className="relative rounded-md p-4 md:p-5"
            style={{
              background: on ? (dark ? "rgba(137,210,221,0.14)" : "#EAF4F6") : dark ? "rgba(255,255,255,0.04)" : "#FFFFFF",
              border: `1px solid ${on ? (dark ? TEAL_LIGHT : TEAL) : dark ? "rgba(255,255,255,0.14)" : RULE}`,
            }}
          >
            <div className="flex items-center gap-2 mb-2" style={{ fontFamily: "var(--font-sans)", fontSize: "0.75rem", fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: dark ? TEAL_LIGHT : on ? "#0E5A6A" : TEAL }}>
              <span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
              {on && <span>· You are here</span>}
            </div>
            <div style={{ fontFamily: "var(--font-serif)", fontSize: compact ? "1.125rem" : "1.375rem", fontWeight: 600, color: dark ? "#FFFFFF" : INK }}>{b.name}</div>
            <div className="mt-1" style={{ fontFamily: "var(--font-sans)", fontSize: "0.875rem", fontWeight: 600, color: dark ? "rgba(255,255,255,0.86)" : INK }}>{b.short}</div>
            {!compact && (
              <p className="mt-2" style={{ fontFamily: "var(--font-sans)", fontSize: "0.875rem", lineHeight: 1.6, color: dark ? "rgba(255,255,255,0.72)" : BODY }}>
                {b.definition}
              </p>
            )}
          </li>
        );
      })}
    </ol>
  );
}

export function Pill({ children, tone = "teal" }: { children: ReactNode; tone?: "teal" | "amber" | "dark" | "outline" }) {
  const styles: Record<string, React.CSSProperties> = {
    teal: { background: "#EAF4F6", color: "#0E5A6A" },
    amber: { background: "#FFF4DE", color: "#7A4A00" },
    dark: { background: "rgba(137,210,221,0.16)", color: TEAL_LIGHT },
    outline: { background: "transparent", color: "#FFFFFF", border: "1px solid rgba(255,255,255,0.4)" },
  };
  return (
    <span
      className="inline-flex items-center rounded-full px-3 py-1"
      style={{ fontFamily: "var(--font-sans)", fontSize: "0.75rem", fontWeight: 600, letterSpacing: "0.04em", ...styles[tone] }}
    >
      {children}
    </span>
  );
}

export function useDimensionValues(result: BaselineResult | null) {
  return useMemo(() => (result ? DIMENSIONS.map((d) => result.dimensions[d.key as DimKey].low) : [3, 3, 3, 3, 3]), [result]);
}

export const scoreLabel = (r: BaselineResult) => `${pct(r.score_pct)}%`;
