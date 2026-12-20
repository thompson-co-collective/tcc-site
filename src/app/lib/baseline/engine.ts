/**
 * Talent Attraction Baseline — scoring, interpretation and sequencing engine.
 *
 * Every rule comes from the versioned methodology files in /methodology/<version>/.
 * This module holds no thresholds, copy or pattern conditions of its own: it reads them
 * from the rules object it is given, so the website and the tests share one definition.
 *
 * Governing principle: scoring determines where an organization stands;
 * strategic dependencies determine what it should do next.
 */

export type AnswerValue = "yes" | "partly" | "no" | "not_sure";
export type DimKey = "S" | "P" | "R" | "X" | "E";
export type Certainty = "confirmed" | "potential";

export interface Question {
  id: string;
  number: number;
  dimension: DimKey;
  text: string;
  gate: boolean;
  for_a_yes: string;
  gate_capability?: string;
}

export interface Rules {
  questions: {
    methodology_version: string;
    answers: { value: AnswerValue; label: string; points: number; definitive: boolean }[];
    dimensions: { key: DimKey; slug: string; name: string; headline: string; role: string }[];
    questions: Question[];
  };
  scoring: {
    max_points: number;
    dimension_max: number;
    bands: { id: string; name: string; min: number; max: number }[];
    dimension_states: { id: string; name: string; min: number }[];
    structural_floor: { applies_to: string[]; min_dimension_low: number; fallback_band: string };
    compounding_eligibility: {
      min_dimension: number;
      min_by_dimension: Partial<Record<DimKey, number>>;
      allow_not_sure: boolean;
      gates: string[];
      fallback_band: string;
    };
    visibility: { id: string; name: string; min_coverage: number }[];
    blind_spot_threshold: number;
  };
  patterns: {
    max_shown: number;
    patterns: {
      id: string;
      priority: number;
      name: string;
      conditions?: ({ dim: DimKey; op: ">=" | "<="; value: number } | { score_pct: "<"; value: number })[];
      special?: "even_development";
      max_spread?: number;
      intervenes: DimKey | null;
    }[];
    fallback: { id: string; name: string };
    overlay: { id: string; name: string; min_not_sure: number };
  };
  sequencing: {
    dependency_order: DimKey[];
    prerequisite_order: DimKey[];
    phases: { id: string; label: string }[];
    moves_per_phase: number;
    verification_moves_per_phase: number;
    answer_order: AnswerValue[];
    path_to_compounding_min_points: number;
  };
  library: { entries: Record<string, { why: string; good: string; first_move: string; verification_move: string; next_move: string }> };
}

export type Reason =
  | { type: "floor" | "eligibility"; dimension: DimKey; cause: "reported" | "unverified" }
  | { type: "unverified"; count: number }
  | { type: "gate"; question: string; cause: "reported" | "unverified" };

export interface DimensionResult {
  key: DimKey;
  name: string;
  low: number;
  high: number;
  state: string;
  unverified: number;
}

export interface Move {
  question: string;
  dimension: DimKey;
  answer: AnswerValue;
  kind: "verification" | "first" | "next";
  text: string;
  checkpoint?: boolean;
}

export interface Phase {
  id: string;
  label: string;
  focus: DimKey | "gates" | "sustain" | "verification";
  continued: boolean;
  moves: Move[];
}

export type Mode = "establish_visibility" | "build_alignment" | "path_to_compounding" | "sustain_and_strengthen";

export interface BaselineResult {
  methodology_version: string;
  answers: Record<string, AnswerValue>;
  dimensions: Record<DimKey, DimensionResult>;
  points_low: number;
  points_high: number;
  score_pct: number;
  score_high_pct: number;
  coverage: number;
  not_sure_count: number;
  numeric_band: string;
  band: string;
  band_shown: string | null;
  visibility: string;
  reasons: Reason[];
  patterns: { id: string; certainty: Certainty }[];
  patterns_shown: { id: string; certainty: Certainty }[];
  lowest_dimension: DimKey;
  critical_blind_spots: boolean;
  mode: Mode;
  phases: Phase[];
}

export class MethodologyError extends Error {}

const MOVE_KIND: Record<Exclude<AnswerValue, "yes">, Move["kind"]> = {
  not_sure: "verification",
  no: "first",
  partly: "next",
};
const MOVE_FIELD: Record<Move["kind"], "verification_move" | "first_move" | "next_move"> = {
  verification: "verification_move",
  first: "first_move",
  next: "next_move",
};

/** Validates input explicitly: an incomplete assessment never produces a classification. */
export function validateAnswers(answers: Record<string, string>, rules: Rules): Record<string, AnswerValue> {
  const allowed = new Set(rules.questions.answers.map((a) => a.value));
  const out: Record<string, AnswerValue> = {};
  for (const q of rules.questions.questions) {
    const v = answers[q.id];
    if (!v) throw new MethodologyError(`Missing answer for ${q.id}`);
    if (!allowed.has(v as AnswerValue)) throw new MethodologyError(`Invalid answer "${v}" for ${q.id}`);
    out[q.id] = v as AnswerValue;
  }
  const extra = Object.keys(answers).filter((k) => !out[k]);
  if (extra.length) throw new MethodologyError(`Unknown questions: ${extra.join(", ")}`);
  return out;
}

/** "YPN? …" shorthand used by the validation profiles. */
export function fromShorthand(code: string, rules: Rules): Record<string, AnswerValue> {
  const map: Record<string, AnswerValue> = { Y: "yes", P: "partly", N: "no", "?": "not_sure" };
  const chars = code.replace(/\s+/g, "").split("");
  if (chars.length !== rules.questions.questions.length) throw new MethodologyError("Shorthand must have 15 answers");
  const out: Record<string, AnswerValue> = {};
  rules.questions.questions.forEach((q, i) => {
    const v = map[chars[i]];
    if (!v) throw new MethodologyError(`Invalid shorthand "${chars[i]}"`);
    out[q.id] = v;
  });
  return out;
}

function points(rules: Rules, v: AnswerValue): number {
  return rules.questions.answers.find((a) => a.value === v)!.points;
}

export function evaluate(rawAnswers: Record<string, string>, rules: Rules): BaselineResult {
  const answers = validateAnswers(rawAnswers, rules);
  const qs = rules.questions.questions;
  const dims = rules.questions.dimensions;
  const S = rules.scoring;
  const maxAnswer = Math.max(...rules.questions.answers.map((a) => a.points));

  // ---- Measures
  const dimensions = {} as Record<DimKey, DimensionResult>;
  for (const d of dims) {
    const dq = qs.filter((q) => q.dimension === d.key);
    const low = dq.reduce((s, q) => s + points(rules, answers[q.id]), 0);
    const unverified = dq.filter((q) => answers[q.id] === "not_sure").length;
    const high = low + unverified * maxAnswer;
    const state = S.dimension_states.find((st) => low >= st.min)!.id;
    dimensions[d.key] = { key: d.key, name: d.name, low, high, state, unverified };
  }
  const keys = dims.map((d) => d.key);
  const pointsLow = keys.reduce((s, k) => s + dimensions[k].low, 0);
  const pointsHigh = keys.reduce((s, k) => s + dimensions[k].high, 0);
  const notSure = qs.filter((q) => answers[q.id] === "not_sure").length;
  const definitive = new Set(rules.questions.answers.filter((a) => a.definitive).map((a) => a.value));
  const coverage = qs.filter((q) => definitive.has(answers[q.id])).length / qs.length;
  const scorePct = (pointsLow / S.max_points) * 100; // unrounded for every rule
  const scoreHighPct = (pointsHigh / S.max_points) * 100;

  // ---- Classification
  const numericBand = S.bands.find((b) => pointsLow >= b.min && pointsLow <= b.max)!.id;
  let band = numericBand;
  const reasons: Reason[] = [];
  const floor = S.structural_floor;
  if (floor.applies_to.includes(band)) {
    const failing = keys.filter((k) => dimensions[k].low < floor.min_dimension_low);
    if (failing.length) {
      band = floor.fallback_band;
      for (const k of failing) {
        reasons.push({ type: "floor", dimension: k, cause: dimensions[k].high >= floor.min_dimension_low ? "unverified" : "reported" });
      }
    }
  }
  const elig = S.compounding_eligibility;
  if (band === "compounding") {
    const r: Reason[] = [];
    for (const k of keys) {
      const min = elig.min_by_dimension[k] ?? elig.min_dimension;
      if (dimensions[k].low < min) r.push({ type: "eligibility", dimension: k, cause: dimensions[k].high >= min ? "unverified" : "reported" });
    }
    if (!elig.allow_not_sure && notSure > 0) r.push({ type: "unverified", count: notSure });
    for (const g of elig.gates) {
      if (answers[g] !== "yes") r.push({ type: "gate", question: g, cause: answers[g] === "not_sure" ? "unverified" : "reported" });
    }
    if (r.length) {
      band = elig.fallback_band;
      reasons.push(...r);
    }
  }
  const visibility = S.visibility.find((v) => coverage >= v.min_coverage - 1e-9)!.id;
  const insufficient = visibility === "insufficient";

  // ---- Patterns, evaluated exactly across every feasible resolution of unverified answers
  const ranges = keys.map((k) => {
    const out: number[] = [];
    for (let v = dimensions[k].low; v <= dimensions[k].high; v++) out.push(v);
    return out;
  });
  const resolutions: Record<DimKey, number>[] = [];
  const build = (i: number, acc: Partial<Record<DimKey, number>>) => {
    if (i === keys.length) return void resolutions.push(acc as Record<DimKey, number>);
    for (const v of ranges[i]) build(i + 1, { ...acc, [keys[i]]: v });
  };
  build(0, {});

  const P = rules.patterns;
  const holds = (pat: Rules["patterns"]["patterns"][number], res: Record<DimKey, number>) =>
    (pat.conditions || []).every((c) => {
      if ("dim" in c) return c.op === ">=" ? res[c.dim] >= c.value : res[c.dim] <= c.value;
      const pct = (keys.reduce((s, k) => s + res[k], 0) / S.max_points) * 100;
      return pct < c.value;
    });
  const certainty = (test: (r: Record<DimKey, number>) => boolean): Certainty | null => {
    let some = false;
    let all = true;
    for (const r of resolutions) {
      if (test(r)) some = true;
      else all = false;
    }
    return all ? "confirmed" : some ? "potential" : null;
  };
  const patterns: { id: string; certainty: Certainty }[] = [];
  if (!insufficient) {
    for (const pat of [...P.patterns].sort((a, b) => a.priority - b.priority)) {
      if (pat.special === "even_development") {
        // Only when no other pattern applies under any resolution.
        if (patterns.length) continue;
        const c = certainty((r) => Math.max(...keys.map((k) => r[k])) - Math.min(...keys.map((k) => r[k])) <= (pat.max_spread ?? 1));
        if (c) patterns.push({ id: pat.id, certainty: c });
        continue;
      }
      const c = certainty((r) => holds(pat, r));
      if (c) patterns.push({ id: pat.id, certainty: c });
    }
  }
  const order = (p: { certainty: Certainty }) => (p.certainty === "confirmed" ? 0 : 1);
  const patternsShown = [...patterns].sort((a, b) => order(a) - order(b)).slice(0, P.max_shown);
  const dep = rules.sequencing.dependency_order;
  const lowestDimension = [...dep].sort((a, b) => dimensions[a].low - dimensions[b].low || dep.indexOf(a) - dep.indexOf(b))[0];
  if (!insufficient && patternsShown.length === 0) patternsShown.push({ id: P.fallback.id, certainty: "confirmed" });
  const blindSpots = notSure >= P.overlay.min_not_sure;

  // ---- Mode
  const allEstablished = keys.every((k) => dimensions[k].state === "established");
  let mode: Mode = "build_alignment";
  if (insufficient) mode = "establish_visibility";
  else if (band === "compounding") mode = "sustain_and_strengthen";
  else if (band === "aligned" && (pointsLow >= rules.sequencing.path_to_compounding_min_points || allEstablished)) mode = "path_to_compounding";

  const phases = sequence({ rules, answers, dimensions, patterns, band, mode, pointsLow, reasons });

  return {
    methodology_version: rules.questions.methodology_version,
    answers,
    dimensions,
    points_low: pointsLow,
    points_high: pointsHigh,
    score_pct: scorePct,
    score_high_pct: scoreHighPct,
    coverage,
    not_sure_count: notSure,
    numeric_band: numericBand,
    band,
    band_shown: insufficient ? null : band,
    visibility,
    reasons,
    patterns,
    patterns_shown: patternsShown,
    lowest_dimension: lowestDimension,
    critical_blind_spots: blindSpots,
    mode,
    phases,
  };
}

interface SeqInput {
  rules: Rules;
  answers: Record<string, AnswerValue>;
  dimensions: Record<DimKey, DimensionResult>;
  patterns: { id: string; certainty: Certainty }[];
  band: string;
  mode: Mode;
  pointsLow: number;
  reasons: Reason[];
}

type Item = { focus: Phase["focus"]; questions: string[] };

function sequence({ rules, answers, dimensions, patterns, band, mode, pointsLow }: SeqInput): Phase[] {
  const Q = rules.questions.questions;
  const seq = rules.sequencing;
  const qById = Object.fromEntries(Q.map((q) => [q.id, q]));
  const used = new Set<string>();
  const rank = (q: string) => {
    const a = answers[q];
    return [seq.answer_order.indexOf(a), qById[q].gate ? 0 : 1, qById[q].number];
  };
  const sortQs = (ids: string[]) =>
    [...ids].sort((a, b) => {
      const ra = rank(a);
      const rb = rank(b);
      for (let i = 0; i < ra.length; i++) if (ra[i] !== rb[i]) return ra[i] - rb[i];
      return 0;
    });
  const open = (dim: DimKey) => sortQs(Q.filter((q) => q.dimension === dim && answers[q.id] !== "yes").map((q) => q.id));
  const toMove = (id: string, checkpoint = false): Move => {
    const a = answers[id] as Exclude<AnswerValue, "yes">;
    const kind = MOVE_KIND[a];
    const m: Move = { question: id, dimension: qById[id].dimension, answer: a, kind, text: rules.library.entries[id][MOVE_FIELD[kind]] };
    if (checkpoint) m.checkpoint = true;
    return m;
  };
  const phaseSlots = seq.phases;
  const phases: Phase[] = [];
  const push = (focus: Phase["focus"], ids: string[], continued = false) => {
    const i = phases.length;
    phases.push({ id: phaseSlots[i].id, label: phaseSlots[i].label, focus, continued, moves: ids.map((id) => toMove(id)) });
    ids.forEach((id) => used.add(id));
  };

  // Establish Visibility: the whole plan is verification moves.
  if (mode === "establish_visibility") {
    const dimOrder: DimKey[] = [...seq.prerequisite_order, ...seq.dependency_order.filter((d) => !seq.prerequisite_order.includes(d))];
    const ids = dimOrder.flatMap((d) => sortQs(Q.filter((q) => q.dimension === d && answers[q.id] === "not_sure").map((q) => q.id)));
    for (let i = 0; i < phaseSlots.length && ids.length; i++) push("verification", ids.splice(0, seq.verification_moves_per_phase));
    return phases;
  }

  // Precedence items. Level 1 (verification before remediation) is the within-dimension answer order.
  const items: Item[] = [];
  const addDim = (d: DimKey) => {
    if (!items.some((it) => it.focus === d)) items.push({ focus: d, questions: [] });
  };
  // 2. Structural prerequisites
  for (const d of seq.prerequisite_order) if (dimensions[d].state === "limited") addDim(d);
  const floorMin = rules.scoring.structural_floor.min_dimension_low;
  for (const d of seq.dependency_order) if (dimensions[d].low < floorMin) addDim(d);
  // 3. Critical patterns (confirmed only), in priority order
  const patDefs = rules.patterns.patterns;
  for (const p of patterns) {
    const def = patDefs.find((x) => x.id === p.id);
    if (p.certainty === "confirmed" && def?.intervenes) addDim(def.intervenes);
  }
  const gatesIndex = items.length;
  // 5. Remaining capabilities: Limited, then Developing, dependency order with Evidence last
  const order5 = [...seq.dependency_order.filter((d) => d !== "E"), "E" as DimKey];
  for (const st of ["limited", "developing"]) for (const d of order5) if (dimensions[d].state === st) addDim(d);

  // Fill phases item by item.
  const gates = rules.scoring.compounding_eligibility.gates;
  const failedGates = () => sortQs(gates.filter((g) => answers[g] !== "yes" && !used.has(g)));
  const needGates = pointsLow >= seq.path_to_compounding_min_points && band !== "compounding";

  const queue: Item[] = [...items];
  let gatesPlaced = false;
  let idx = 0;
  while (phases.length < phaseSlots.length && idx <= queue.length) {
    if (needGates && !gatesPlaced && idx === gatesIndex) {
      gatesPlaced = true;
      const g = failedGates();
      if (g.length) {
        push("gates", g.slice(0, seq.moves_per_phase));
        continue;
      }
    }
    if (idx === queue.length) break;
    const it = queue[idx++];
    const ids = open(it.focus as DimKey).filter((id) => !used.has(id));
    if (!ids.length) continue;
    push(it.focus, ids.slice(0, seq.moves_per_phase));
  }
  // Gates that would fall outside the plan replace the last phase.
  if (needGates && failedGates().length && !gatesPlaced) {
    const last = phases.length < phaseSlots.length ? null : phases.pop()!;
    if (last) last.moves.forEach((m) => used.delete(m.question));
    push("gates", failedGates().slice(0, seq.moves_per_phase));
  }

  // 6. Sustain and strengthen: Partly answers become strengthening moves.
  if ((mode === "sustain_and_strengthen" || mode === "path_to_compounding") && phases.length < phaseSlots.length) {
    const partly = sortQs(Q.filter((q) => answers[q.id] === "partly" && !used.has(q.id)).map((q) => q.id));
    if (partly.length || mode === "sustain_and_strengthen") push("sustain", partly.slice(0, seq.moves_per_phase));
  }

  // Continuation: a dimension already in the plan with unaddressed answers continues into empty phases.
  while (phases.length < phaseSlots.length) {
    const inPlan: DimKey[] = [];
    for (const p of phases) {
      const ds = p.focus === "gates" ? p.moves.map((m) => m.dimension) : [p.focus];
      for (const d of ds) if (seq.dependency_order.includes(d as DimKey) && !inPlan.includes(d as DimKey)) inPlan.push(d as DimKey);
    }
    const next = inPlan.find((d) => open(d).some((id) => !used.has(id)));
    if (!next) break;
    push(next, open(next).filter((id) => !used.has(id)).slice(0, seq.moves_per_phase), true);
  }

  // Evidence throughout: a rotating checkpoint when Evidence isn't Established and isn't itself a phase.
  if (dimensions.E.state !== "established" && !phases.some((p) => p.focus === "E")) {
    const pool = open("E").filter((id) => !used.has(id));
    phases.forEach((p, i) => {
      if (pool.length === 0) return;
      const id = pool[i % pool.length];
      if (p.moves.some((m) => m.question === id) || phases.some((x) => x !== p && x.moves.some((m) => m.question === id))) return;
      p.moves.push(toMove(id, true));
    });
  }
  return phases;
}
