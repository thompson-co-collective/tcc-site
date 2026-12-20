/**
 * Methodology regression tests for the Talent Attraction Baseline.
 * Runs before every build; exits 1 on any failure so a broken methodology never deploys.
 *
 *   node scripts/test-baseline-methodology.mjs
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { transform } from "esbuild";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const version = "v4.1";
const dir = path.join(root, "methodology", version);
const load = (f) => JSON.parse(readFileSync(path.join(dir, f), "utf8"));

// Compile the same engine module the site ships.
const src = readFileSync(path.join(root, "src/app/lib/baseline/engine.ts"), "utf8");
const { code } = await transform(src, { loader: "ts", format: "esm" });
const engine = await import("data:text/javascript;base64," + Buffer.from(code).toString("base64"));
const { evaluate, fromShorthand, MethodologyError } = engine;

const rules = {
  questions: load("questions.json"),
  scoring: load("scoring-rules.json"),
  patterns: load("patterns.json"),
  sequencing: load("sequencing-rules.json"),
  library: load("insight-library.json"),
};
const copy = load("copy.json");
const fixtures = load("validation-profiles.json");

const fails = [];
let passes = 0;
const check = (name, cond, detail = "") => {
  if (cond) passes++;
  else {
    fails.push(name);
    console.log(`FAIL ${name}${detail ? `  -> ${detail}` : ""}`);
  }
};

// 1. Shared fixtures
for (const p of fixtures.profiles) {
  const r = evaluate(fromShorthand(p.answers, rules), rules);
  const e = p.expected;
  const focus = r.phases.map((ph) => (ph.continued ? `${ph.focus}+` : ph.focus));
  const got = {
    score_pct: Math.round(r.score_pct),
    score_high_pct: Math.round(r.score_high_pct),
    band_shown: r.band_shown,
    visibility: r.visibility,
    reasons: r.reasons,
    patterns_shown: r.patterns_shown.map((x) => ({ id: x.id, certainty: x.id === "no_dominant_pattern" ? "none" : x.certainty })),
    critical_blind_spots: r.critical_blind_spots,
    mode: r.mode,
    phase_focus: focus,
  };
  const diff = {};
  for (const k of Object.keys(e)) {
    let exp = e[k];
    let act = got[k];
    if (k === "phase_focus") act = act.map((f, i) => (exp[i] && !exp[i].endsWith("+") ? f.replace(/\+$/, "") : f));
    if (JSON.stringify(exp) !== JSON.stringify(act)) diff[k] = { expected: exp, got: act };
  }
  check(`fixture ${p.id} ${p.name}`, Object.keys(diff).length === 0, JSON.stringify(diff));
}

// 2. Band boundaries with unrounded scores
const balanced = (pts) => {
  const order = [0, 3, 6, 9, 12, 1, 4, 7, 10, 13, 2, 5, 8, 11, 14];
  const a = Array(15).fill("N");
  for (let i = 0; i < Math.min(pts, 15); i++) a[order[i]] = "P";
  for (let i = 0; i < Math.max(pts - 15, 0); i++) a[order[i]] = "Y";
  return fromShorthand(a.join(""), rules);
};
for (const [pts, band] of [[8, "fragmented"], [9, "forming"], [16, "forming"], [17, "aligned"], [23, "aligned"]]) {
  const r = evaluate(balanced(pts), rules);
  check(`boundary ${pts} points -> ${band}`, r.band === band, r.band);
}

// 3. Each gate failed alone from an all-Yes profile -> Aligned, gate named, gate in plan
for (const g of rules.scoring.compounding_eligibility.gates) {
  const a = fromShorthand("Y".repeat(15), rules);
  a[g] = "partly";
  const r = evaluate(a, rules);
  const inPlan = r.phases.some((ph) => ph.moves.some((m) => m.question === g));
  check(`gate ${g} failed alone`, r.band === "aligned" && r.reasons.some((x) => x.type === "gate" && x.question === g && x.cause === "reported") && inPlan);
}

// 4. Invalid input never classifies
for (const bad of [{}, { q01: "maybe" }]) {
  let threw = false;
  try { evaluate(bad, rules); } catch (err) { threw = err instanceof MethodologyError; }
  check(`invalid input rejected ${JSON.stringify(bad)}`, threw);
}

// 5. Rule-file and copy consistency
const ids = rules.questions.questions.map((q) => q.id);
check("15 questions, 3 per dimension", ids.length === 15 && rules.questions.dimensions.every((d) => rules.questions.questions.filter((q) => q.dimension === d.key).length === 3));
check("75 library entries", ids.every((id) => Object.keys(rules.library.entries[id] || {}).length === 5));
check("every pattern has copy", rules.patterns.patterns.every((p) => p.special || copy.patterns[p.id]));
check("version stamped consistently", [rules.questions, rules.scoring, rules.patterns, rules.sequencing, rules.library, copy, fixtures].every((f) => f.methodology_version === "4.1"));

// 6. Invariants across random answer sets
let seed = 20261215;
const rand = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const vals = ["Y", "P", "N", "?"];
let invariantFail = "";
for (let i = 0; i < 20000 && !invariantFail; i++) {
  const code = Array.from({ length: 15 }, () => vals[Math.floor(rand() * 4)]).join("");
  const r = evaluate(fromShorthand(code, rules), rules);
  const r2 = evaluate(fromShorthand(code, rules), rules);
  const lows = Object.values(r.dimensions).map((d) => d.low);
  const qsInPlan = r.phases.flatMap((p) => p.moves.map((m) => m.question));
  if (JSON.stringify(r) !== JSON.stringify(r2)) invariantFail = `nondeterministic ${code}`;
  else if (r.band === "compounding" && (r.not_sure_count > 0 || lows.some((v) => v < 4))) invariantFail = `compounding without eligibility ${code}`;
  else if ((r.band === "aligned" || r.band === "compounding") && lows.some((v) => v < 2)) invariantFail = `aligned below floor ${code}`;
  else if (r.visibility === "insufficient" && (r.band_shown || r.patterns_shown.length)) invariantFail = `band at insufficient ${code}`;
  else if (new Set(qsInPlan).size !== qsInPlan.length) invariantFail = `question repeated ${code}`;
  else if (r.reasons.filter((x) => x.type === "gate").some((x) => !qsInPlan.includes(x.question))) invariantFail = `failed gate missing from plan ${code}`;
  else if (r.phases.length > 3 || r.phases.some((p) => p.moves.length === 0 && p.focus !== "sustain")) invariantFail = `bad phase shape ${code}`;
}
check("invariants hold across 20,000 random answer sets", !invariantFail, invariantFail);

console.log(`\nTalent Attraction Baseline methodology ${version}: ${passes} passed, ${fails.length} failed`);
if (fails.length) process.exit(1);
