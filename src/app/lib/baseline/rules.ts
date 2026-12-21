/**
 * Loads the versioned Talent Attraction Baseline methodology for the website.
 * The JSON in /methodology/v4.1 is the single source of truth; nothing here redefines a rule.
 */
import questions from "../../../../methodology/v4.1/questions.json";
import scoring from "../../../../methodology/v4.1/scoring-rules.json";
import patterns from "../../../../methodology/v4.1/patterns.json";
import sequencing from "../../../../methodology/v4.1/sequencing-rules.json";
import library from "../../../../methodology/v4.1/insight-library.json";
import copyJson from "../../../../methodology/v4.1/copy.json";
import type { BaselineResult, DimKey, Phase, Reason, Rules } from "./engine";

export const RULES = { questions, scoring, patterns, sequencing, library } as unknown as Rules;
export const COPY = copyJson;
export const METHODOLOGY_VERSION = questions.methodology_version;

export const DIMENSIONS = RULES.questions.dimensions;
export const QUESTIONS = RULES.questions.questions;
export const ANSWERS = RULES.questions.answers;

export const dimName = (k: DimKey) => DIMENSIONS.find((d) => d.key === k)!.name;
const question = (id: string) => QUESTIONS.find((q) => q.id === id)!;

/** Fills [Placeholders] in approved copy. */
export function fill(template: string, vars: Record<string, string | number>) {
  return template.replace(/\[([^\]]+)\]/g, (m, key) => (key in vars ? String(vars[key]) : m));
}

export const pct = (n: number) => Math.round(n);

export function visibilityText(r: BaselineResult) {
  const t = (COPY.visibility as Record<string, string>)[r.visibility];
  return fill(t, { N: r.not_sure_count, X: pct(r.score_pct), Y: pct(r.score_high_pct) });
}

/** The first line of the result: why the band is what it is, in the approved wording. */
export function explanationText(r: BaselineResult): string | null {
  const E = COPY.explanations as Record<string, string>;
  const score = pct(r.score_pct);
  if (r.band === "compounding") return E.compounding;
  const first: Reason | undefined = r.reasons[0];
  if (!first) return null;
  if (first.type === "floor") return fill(E[`floor_${first.cause}`], { Score: score, Dimension: dimName(first.dimension) });
  if (first.type === "eligibility") {
    if (first.cause === "reported") return fill(E.eligibility_reported, { Score: score, Dimension: dimName(first.dimension) });
    return fill(E.unverified, { Score: score, N: r.not_sure_count });
  }
  if (first.type === "unverified") return fill(E.unverified, { Score: score, N: first.count });
  if (!("question" in first)) return null;
  return fill(E[`gate_${first.cause}`], { Score: score, "gate capability": question(first.question).gate_capability || "" });
}

export interface PatternView {
  id: string;
  name: string;
  certainty: "confirmed" | "potential";
  headline: string;
  meaning: string;
  start?: string;
}

export function patternViews(r: BaselineResult): PatternView[] {
  const band = r.band_shown || r.band;
  return r.patterns_shown.map((p) => {
    if (p.id === "even_development") {
      const c = (COPY.even_development as Record<string, { headline: string; meaning: string }>)[band];
      return { id: p.id, name: "Even Development", certainty: p.certainty, ...c };
    }
    if (p.id === "no_dominant_pattern") {
      return {
        id: p.id,
        name: "No dominant pattern",
        certainty: "confirmed",
        headline: COPY.no_dominant_pattern.headline,
        meaning: fill(COPY.no_dominant_pattern.meaning, { "Lowest dimension": dimName(r.lowest_dimension) }),
      };
    }
    const def = RULES.patterns.patterns.find((x) => x.id === p.id)!;
    const c = (COPY.patterns as Record<string, { headline: string; meaning: string; start: string }>)[p.id];
    return { id: p.id, name: def.name, certainty: p.certainty, ...c };
  });
}

export function phaseTitle(p: Phase) {
  if (p.focus === "gates") return "Compounding gates";
  if (p.focus === "sustain") return "Sustain and strengthen";
  if (p.focus === "verification") return "Verify what you couldn't confirm";
  return p.continued ? `${dimName(p.focus)}, continued` : dimName(p.focus);
}

export const MOVE_LABEL = { verification: "Verification move", first: "First move", next: "Next move" } as const;

export const ROLE_TO_PRIMARY = (r: BaselineResult) => r.patterns_shown[0]?.id || "";
