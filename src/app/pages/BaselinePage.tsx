import { previewReceipt } from "../lib/previewReceipt";
import { optionalTracking } from "../lib/leadCapture";
import { ConnectLink } from "../components/SiteDialogs";
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, Lock, RotateCcw } from "lucide-react";
import { evaluate, type AnswerValue, type BaselineResult, type DimKey } from "../lib/baseline/engine";
import {
  ANSWERS,
  COPY,
  DIMENSIONS,
  METHODOLOGY_VERSION,
  MOVE_LABEL,
  QUESTIONS,
  RULES,
  dimName,
  explanationText,
  pct,
  patternViews,
  phaseTitle,
  visibilityText,
} from "../lib/baseline/rules";
import { trackEvent } from "../lib/analytics";
import { COMPANY_SIZE_OPTIONS, ROLE_OPTIONS, readAttribution } from "../lib/leadCapture";
import { Body, Eyebrow, H2, HERO_BACKGROUND, DARK_BAND, useJsonLd } from "../components/ServicePageKit";
import {
  AlignmentMark,
  BAND_ORDER,
  BODY,
  BandProgression,
  INK,
  Pill,
  ProfileBars,
  RULE,
  TEAL,
  TEAL_LIGHT,
  useCountUp,
  useDimensionValues,
  usePrefersReducedMotion,
} from "../components/baseline/BaselineParts";
import { SITE_URL } from "../seo/routeSeo";

export const BASELINE_PATH = "/talent-attraction-baseline";
const STORE_KEY = `tcc_baseline_v${METHODOLOGY_VERSION}`;
const PAGE = BASELINE_PATH;
/** Shown beside the consent checkbox; the Readout endpoint keeps the same wording. */
const CONTACT_CONSENT_TEXT =
  "Yes, Thompson & Co Collective may contact me about my results and related services, and send occasional insights by email. This is optional, and I can unsubscribe or withdraw consent at any time.";

type Stage = "intro" | "assessment" | "results";
interface Saved {
  answers: Record<string, AnswerValue>;
  step: number;
  completed: boolean;
  assessmentId?: string;
  completedAt?: string;
}

const DESCRIPTION =
  "A free, practitioner-built read on how your talent attraction system works together: 15 questions across five dimensions, an Alignment Profile on screen, and a dependency-led first 30 days.";

function load(): Saved | null {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    return raw ? (JSON.parse(raw) as Saved) : null;
  } catch {
    return null;
  }
}
function save(s: Saved) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(s));
  } catch {
    /* storage unavailable: the assessment still works for this visit */
  }
}
function clear() {
  try {
    localStorage.removeItem(STORE_KEY);
  } catch {
    /* ignore */
  }
}
function markOnce(action:string,id:string) {
  const key = "tcc_baseline_last_" + action;
  try {
    if (localStorage.getItem(key) === id) return false;
    localStorage.setItem(key, id);
  } catch { /* A ref still guards one page lifecycle. */ }
  return true;
}
function newId() {
  try {
    return crypto.randomUUID();
  } catch {
    return `a-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }
}

const sans = { fontFamily: "var(--font-sans)" } as const;
const serif = { fontFamily: "var(--font-serif)" } as const;

function scrollTop() {
  if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "auto" });
}

export default function BaselinePage() {
  const [stage, setStage] = useState<Stage>("intro");
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>({});
  const [step, setStep] = useState(0);
  const [assessmentId, setAssessmentId] = useState<string>("");
  const [saved, setSaved] = useState<Saved | null>(null);
  const startedRef = useRef(false);

  const structured = useJsonLd([
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: "Talent Attraction Baseline",
      url: `${SITE_URL}${BASELINE_PATH}`,
      description: DESCRIPTION,
      isPartOf: { "@type": "WebSite", name: "Thompson & Co Collective", url: SITE_URL },
      about: ["Talent attraction", "Employer brand", "Recruitment marketing", "Candidate experience"],
      publisher: { "@id": SITE_URL + "/#organization", "@type": "ProfessionalService", name: "Thompson & Co Collective", url: SITE_URL },
    },
  ]);

  // Restore a saved assessment (client only).
  useEffect(() => {
    const s = load();
    if (s && Object.keys(s.answers || {}).length) setSaved(s);
  }, []);

  const result = useMemo<BaselineResult | null>(() => {
    if (stage !== "results") return null;
    try {
      return evaluate(answers, RULES);
    } catch {
      return null;
    }
  }, [stage, answers]);

  const begin = useCallback((resume?: Saved) => {
    if (resume) {
      setAnswers(resume.answers);
      if (resume.completed) {
        setAssessmentId(resume.assessmentId || newId());
        setStage("results");
      } else {
        setStep(Math.min(resume.step || 0, DIMENSIONS.length - 1));
        setStage("assessment");
      }
      startedRef.current = true;
    } else {
      clear();
      setAnswers({});
      setStep(0);
      setStage("assessment");
      startedRef.current = false;
    }
    scrollTop();
  }, []);

  const answer = (qid: string, value: AnswerValue) => {
    const next = { ...answers, [qid]: value };
    setAnswers(next);
    save({ answers: next, step, completed: false });
    if (!startedRef.current) {
      startedRef.current = true;
      trackEvent("audit_started", { methodology_version: METHODOLOGY_VERSION, page: PAGE });
    }
  };

  const goStep = (n: number) => {
    setStep(n);
    save({ answers, step: n, completed: false });
    scrollTop();
  };

  const finish = () => {
    const id = newId();
    setAssessmentId(id);
    save({ answers, step, completed: true, assessmentId: id, completedAt: new Date().toISOString() });
    setStage("results");
    scrollTop();
  };

  // Analytics for a valid completion (no personal data).
  const trackedRef = useRef("");
  useEffect(() => {
    if (!result || trackedRef.current === assessmentId) return;
    trackedRef.current = assessmentId;
    if (!assessmentId || !markOnce("completed", assessmentId)) return;
    const d = result.dimensions;
    trackEvent("audit_completed", {
      assessment_id: assessmentId,
      methodology_version: result.methodology_version,
      alignment_score: pct(result.score_pct),
      band: result.band_shown || "not_classified",
      confidence_status: result.visibility,
      response_coverage: Math.round(result.coverage * 100),
      dim_strategy: d.S.low,
      dim_promise: d.P.low,
      dim_reach: d.R.low,
      dim_experience: d.X.low,
      dim_evidence: d.E.low,
      primary_pattern: result.patterns_shown[0]?.id || "none",
      plan_mode: result.mode,
      page: PAGE,
    });
  }, [result, assessmentId]);

  return (
    <main id="main-content" className="tcc-baseline">
      {structured}
      {stage === "intro" && <Intro onStart={() => begin()} saved={saved} onResume={() => saved && begin(saved)} />}
      {stage === "assessment" && (
        <Assessment
          step={step}
          answers={answers}
          onAnswer={answer}
          onBack={() => (step === 0 ? (setStage("intro"), scrollTop()) : goStep(step - 1))}
          onNext={() => (step === DIMENSIONS.length - 1 ? finish() : goStep(step + 1))}
        />
      )}
      {stage === "results" && result && (
        <Results result={result} assessmentId={assessmentId} onRestart={() => begin()} onEdit={() => { setStep(0); setStage("assessment"); scrollTop(); }} />
      )}
    </main>
  );
}

/* ------------------------------------------------------------------ Intro */

function StartButton({ onClick, location, children = "Get your baseline", light = true }: { onClick: () => void; location: string; children?: string; light?: boolean }) {
  return (
    <button
      type="button"
      onClick={() => {
        trackEvent("cta_click", { cta_label: "get_your_baseline", cta_location: location, page: PAGE });
        onClick();
      }}
      data-cta-label="get_your_baseline"
      data-cta-destination={`${BASELINE_PATH}#start`}
      data-cta-type="primary"
      className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-md transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
      style={{
        ...sans,
        fontSize: "1rem",
        fontWeight: 600,
        background: light ? "#FFFFFF" : TEAL,
        color: light ? INK : "#FFFFFF",
      }}
    >
      {children}
      <ArrowRight size={18} aria-hidden="true" />
    </button>
  );
}

function BaselineConnect({ light = true, location }: { light?: boolean; location: string }) {
  return (
    <ConnectLink placement={location}
      data-cta-type="secondary"
      onClick={() => trackEvent("cta_click", { cta_label: "lets_connect", cta_location: location, page: PAGE })}
      className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-md border transition-colors whitespace-nowrap"
      style={{ ...sans, fontSize: "1rem", fontWeight: 600, borderColor: light ? "rgba(255,255,255,0.45)" : TEAL, color: light ? "#FFFFFF" : TEAL }}
    >
      Connect
    </ConnectLink>
  );
}

function Intro({ onStart, saved, onResume }: { onStart: () => void; saved: Saved | null; onResume: () => void }) {
  const answeredCount = saved ? Object.keys(saved.answers).length : 0;
  return (
    <>
      <section className="relative pt-28 pb-20 md:pt-36 md:pb-24 overflow-hidden" style={{ background: HERO_BACKGROUND, color: "white" }}>
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-[1.35fr_1fr] gap-12 lg:gap-16 items-center">
          <div>
            <Eyebrow light>Talent Attraction Baseline · Free</Eyebrow>
            <h1 className="mb-6" style={{ ...serif, fontSize: "clamp(2.5rem, 5vw, 3.75rem)", fontWeight: 600, lineHeight: 1.12, letterSpacing: "-0.02em" }}>
              Where your talent attraction system is aligned, and where it drifts.
            </h1>
            <p className="mb-8 text-white/80 max-w-2xl" style={{ ...sans, fontSize: "1.1875rem", lineHeight: 1.6 }}>
              {COPY.hero_line}
            </p>
            {saved && answeredCount > 0 && (
              <div className="mb-6 rounded-md px-4 py-3 flex flex-wrap items-center gap-3" style={{ background: "rgba(137,210,221,0.12)", border: "1px solid rgba(137,210,221,0.35)" }}>
                <span className="text-white/90" style={{ ...sans, fontSize: "0.9375rem" }}>
                  {saved.completed ? "Your last Alignment Profile is saved in this browser." : `You've answered ${answeredCount} of 15 questions.`}
                </span>
                <button type="button" onClick={onResume} className="underline underline-offset-4" style={{ ...sans, fontSize: "0.9375rem", fontWeight: 600, color: TEAL_LIGHT }}>
                  {saved.completed ? "View your profile" : "Pick up where you left off"}
                </button>
              </div>
            )}
            <div className="flex flex-col sm:flex-row gap-4" id="start">
              <StartButton onClick={onStart} location="hero" />
              <BaselineConnect location="hero" />
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-white/70" style={{ ...sans, fontSize: "0.875rem" }}>
              {["15 questions, five dimensions", "Your profile on screen, no email needed", "Answers stay in your browser"].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <Check size={14} aria-hidden="true" style={{ color: TEAL_LIGHT }} />
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="hidden lg:block">
            <div className="rounded-lg p-8" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.12)" }}>
              <div className="flex items-center justify-between mb-6">
                <span className="text-white/70" style={{ ...sans, fontSize: "0.8125rem", letterSpacing: "0.1em", textTransform: "uppercase" }}>
                  The five dimensions
                </span>
                <AlignmentMark values={[4, 4, 4, 4, 4]} size={72} />
              </div>
              <ol className="space-y-4">
                {DIMENSIONS.map((d, i) => (
                  <li key={d.key} className="flex gap-4 items-baseline">
                    <span style={{ ...sans, fontSize: "0.75rem", fontWeight: 600, color: TEAL_LIGHT }}>{String(i + 1).padStart(2, "0")}</span>
                    <div>
                      <div style={{ ...serif, fontSize: "1.125rem", fontWeight: 600 }}>{d.name}</div>
                      <div className="text-white/70" style={{ ...sans, fontSize: "0.875rem" }}>{d.headline.replace(/\.$/, "")}</div>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 md:py-24 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12">
            <Eyebrow>What it measures</Eyebrow>
            <H2>Five dimensions, weighted equally, read in the order they depend on each other.</H2>
            <Body>
              Set direction, make a credible promise, reach the right people, deliver the experience, and prove it. Each dimension has three questions. The
              score says where you stand; the order of the plan follows what each capability depends on.
            </Body>
          </div>
          <div className="grid gap-px rounded-lg overflow-hidden md:grid-cols-5" style={{ background: RULE, border: `1px solid ${RULE}` }}>
            {DIMENSIONS.map((d) => (
              <div key={d.key} className="bg-white p-6">
                <div style={{ ...serif, fontSize: "1.25rem", fontWeight: 600, color: INK }}>{d.name}</div>
                <div className="mt-1 mb-4" style={{ ...sans, fontSize: "0.875rem", fontWeight: 600, color: TEAL }}>{d.headline.replace(/\.$/, "")}</div>
                <ul className="space-y-2">
                  {QUESTIONS.filter((q) => q.dimension === d.key).map((q) => (
                    <li key={q.id} style={{ ...sans, fontSize: "0.875rem", lineHeight: 1.55, color: BODY }}>
                      {q.text}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 md:py-24" style={{ background: "#F8F9FA" }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-10">
            <Eyebrow>The progression model</Eyebrow>
            <H2>Four stages, earned through structure, not arithmetic.</H2>
            <Body>
              A high score can't buy a stage on its own. Aligned needs every dimension above a minimum, and Compounding needs every capability confirmed,
              Strategy &amp; Ownership and Evidence well established, and five critical capabilities in place.
            </Body>
          </div>
          <BandProgression />
        </div>
      </section>

      <section className="py-20 md:py-24 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-12 lg:gap-16">
          <div>
            <Eyebrow>How to answer</Eyebrow>
            <H2>Answer for what you could show, not what you believe.</H2>
            <Body className="mb-6">
              Multi-part questions need every part in place for a Yes. If you don't know, say so: Not sure is reported as a blind spot rather than scored as a
              weakness, and confirming it becomes your first move.
            </Body>
            <ul>
              {ANSWERS.map((a) => (
                <li key={a.value} className="flex items-baseline justify-between gap-6 py-3" style={{ borderTop: `1px solid ${RULE}`, ...sans }}>
                  <span style={{ fontSize: "1rem", fontWeight: 600, color: INK }}>{a.label}</span>
                  <span style={{ fontSize: "0.875rem", color: BODY }}>{a.value === "not_sure" ? "Blind spot, verified first" : `${a.points} ${a.points === 1 ? "point" : "points"}`}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <Eyebrow>What you get</Eyebrow>
            <H2>A profile now. Depth when you want it.</H2>
            <ol className="space-y-px rounded-lg overflow-hidden" style={{ background: RULE, border: `1px solid ${RULE}` }}>
              {[
                ["Alignment Profile", "Free, on screen", "Your score, stage, dimension profile, patterns and first 30 days."],
                ["Alignment Readout", "Free, by email", "All three phases of the 90-day plan, with why each move matters and what good looks like."],
                ["First conversation", "Free", "Where to intervene first, with a senior practitioner."],
                ["Attraction Diagnostic", "Paid, 2–3 weeks", "What is actually happening, tested against evidence, and what needs to change."],
              ].map(([name, cost, text], i) => (
                <li key={name} className="bg-white p-5 flex gap-4">
                  <span style={{ ...sans, fontSize: "0.75rem", fontWeight: 600, color: TEAL, minWidth: "1.5rem" }}>{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <div className="flex flex-wrap items-baseline gap-x-3">
                      <span style={{ ...serif, fontSize: "1.125rem", fontWeight: 600, color: INK }}>{name}</span>
                      <span style={{ ...sans, fontSize: "0.8125rem", color: BODY }}>{cost}</span>
                    </div>
                    <p className="mt-1" style={{ ...sans, fontSize: "0.9375rem", lineHeight: 1.6, color: BODY }}>{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="py-20 md:py-24" style={{ background: DARK_BAND, color: "white" }}>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex justify-center mb-6">
            <AlignmentMark values={[5, 4, 4, 5, 4]} size={64} />
          </div>
          <H2 light>Start with an honest baseline.</H2>
          <Body light className="mb-8 max-w-2xl mx-auto">
            {COPY.self_report_distinction}
          </Body>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <StartButton onClick={onStart} location="page_end" />
            <BaselineConnect location="page_end" />
          </div>
          <p className="mt-8 text-white/60" style={{ ...sans, fontSize: "0.8125rem" }}>
            Methodology v{METHODOLOGY_VERSION}. No benchmarks against other employers are shown until there is enough data to support them.
          </p>
        </div>
      </section>
    </>
  );
}

/* ------------------------------------------------------------- Assessment */

function Assessment({
  step,
  answers,
  onAnswer,
  onBack,
  onNext,
}: {
  step: number;
  answers: Record<string, AnswerValue>;
  onAnswer: (q: string, v: AnswerValue) => void;
  onBack: () => void;
  onNext: () => void;
}) {
  const dim = DIMENSIONS[step];
  const qs = QUESTIONS.filter((q) => q.dimension === dim.key);
  const done = qs.every((q) => answers[q.id]);
  const total = Object.keys(answers).length;
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    headingRef.current?.focus();
  }, [step]);

  return (
    <>
      <section className="pt-24 pb-8 md:pt-28 md:pb-10" style={{ background: HERO_BACKGROUND, color: "white" }}>
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-5" style={sans}>
            <span className="text-white/70" style={{ fontSize: "0.8125rem", letterSpacing: "0.1em", textTransform: "uppercase" }}>
              Talent Attraction Baseline
            </span>
            <span className="text-white/70" style={{ fontSize: "0.8125rem" }} aria-live="polite">
              {total} of 15 answered
            </span>
          </div>
          <ol className="grid grid-cols-5 gap-2" aria-label="Progress">
            {DIMENSIONS.map((d, i) => {
              const answered = QUESTIONS.filter((q) => q.dimension === d.key && answers[q.id]).length;
              const state = i < step ? "done" : i === step ? "current" : "todo";
              return (
                <li key={d.key} aria-current={state === "current" ? "step" : undefined}>
                  <div className="h-1 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.16)" }}>
                    <div className="h-full rounded-full" style={{ width: `${(answered / 3) * 100}%`, background: TEAL_LIGHT, transition: "width 250ms ease-out" }} />
                  </div>
                  <span
                    className="mt-2 hidden sm:block"
                    style={{ ...sans, fontSize: "0.75rem", fontWeight: state === "current" ? 600 : 400, color: state === "current" ? "#FFFFFF" : "rgba(255,255,255,0.6)" }}
                  >
                    {d.name}
                  </span>
                  <span className="sr-only">{`${d.name}: ${answered} of 3 answered`}</span>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <section className="py-10 md:py-14 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <p style={{ ...sans, fontSize: "0.8125rem", fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: TEAL }}>
            Step {step + 1} of 5
          </p>
          <h1 ref={headingRef} tabIndex={-1} className="mt-2 outline-none" style={{ ...serif, fontSize: "clamp(2rem, 4vw, 2.75rem)", fontWeight: 600, color: INK, lineHeight: 1.15 }}>
            {dim.name}
          </h1>
          <p className="mt-2 mb-10" style={{ ...sans, fontSize: "1.0625rem", color: BODY }}>
            {dim.headline}
            {step === 0 && " Answer for what you could show a colleague. Not sure is a finding, not a failure."}
          </p>

          <div className="space-y-10">
            {qs.map((q) => (
              <fieldset key={q.id} className="m-0 p-0 border-0">
                <legend className="mb-2" style={{ ...serif, fontSize: "1.3125rem", fontWeight: 600, lineHeight: 1.35, color: INK }}>
                  <span className="mr-2" style={{ ...sans, fontSize: "0.875rem", fontWeight: 600, color: TEAL }}>
                    Q{q.number}
                  </span>
                  {q.text}
                </legend>
                <p className="mb-4" style={{ ...sans, fontSize: "0.9375rem", lineHeight: 1.55, color: BODY }}>
                  <span style={{ fontWeight: 600, color: INK }}>For a Yes: </span>
                  {q.for_a_yes}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2" role="radiogroup" aria-label={`Q${q.number} answer`}>
                  {ANSWERS.map((a) => {
                    const checked = answers[q.id] === a.value;
                    const unsure = a.value === "not_sure";
                    return (
                      <label
                        key={a.value}
                        className="tcc-baseline-option relative flex items-center gap-3 rounded-md px-4 py-3 cursor-pointer transition-colors"
                        style={{
                          ...sans,
                          border: `1px ${unsure && !checked ? "dashed" : "solid"} ${checked ? TEAL : "#CBD5DB"}`,
                          background: checked ? "#EAF4F6" : "#FFFFFF",
                          color: INK,
                        }}
                      >
                        <input
                          type="radio"
                          name={q.id}
                          value={a.value}
                          checked={checked}
                          onChange={() => onAnswer(q.id, a.value)}
                          className="tcc-baseline-radio"
                        />
                        <span style={{ fontSize: "0.9375rem", fontWeight: checked ? 600 : 500 }}>{a.label}</span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            ))}
          </div>

          <div className="mt-12 pt-6 flex items-center justify-between gap-4" style={{ borderTop: `1px solid ${RULE}` }}>
            <button type="button" onClick={onBack} className="inline-flex items-center gap-2 px-4 py-3 rounded-md" style={{ ...sans, fontSize: "0.9375rem", fontWeight: 600, color: BODY }}>
              <ArrowLeft size={16} aria-hidden="true" />
              {step === 0 ? "Overview" : "Back"}
            </button>
            <div className="flex items-center gap-4">
              {!done && (
                <span className="hidden sm:inline" style={{ ...sans, fontSize: "0.875rem", color: BODY }}>
                  Answer all three to continue
                </span>
              )}
              <button
                type="button"
                onClick={onNext}
                disabled={!done}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-md transition-colors disabled:cursor-not-allowed"
                style={{ ...sans, fontSize: "1rem", fontWeight: 600, background: done ? TEAL : "#E5E7EB", color: done ? "#FFFFFF" : "#6B7280" }}
              >
                {step === DIMENSIONS.length - 1 ? "See my profile" : `Next: ${DIMENSIONS[step + 1].name}`}
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>
          </div>
          <p className="mt-6" style={{ ...sans, fontSize: "0.8125rem", color: "#6B7280" }}>
            Your answers are saved in this browser so you can come back. Nothing is sent anywhere unless you ask for your Readout.
          </p>
        </div>
      </section>
    </>
  );
}

/* ---------------------------------------------------------------- Results */

function Results({ result, assessmentId, onRestart, onEdit }: { result: BaselineResult; assessmentId: string; onRestart: () => void; onEdit: () => void }) {
  const reduced = usePrefersReducedMotion();
  const [settled, setSettled] = useState(false);
  const [reveal, setReveal] = useState(false);
  useEffect(() => {
    if (reduced) {
      setSettled(true);
      setReveal(true);
      return;
    }
    const a = requestAnimationFrame(() => setSettled(true));
    const b = setTimeout(() => setReveal(true), 900);
    return () => {
      cancelAnimationFrame(a);
      clearTimeout(b);
    };
  }, [reduced]);

  const values = useDimensionValues(result);
  const score = useCountUp(pct(result.score_pct), reveal && !reduced);
  const bands = COPY.bands as Record<string, { name: string; short: string; definition: string; objective: string }>;
  const band = result.band_shown ? bands[result.band_shown] : null;
  const explanation = explanationText(result);
  const patterns = patternViews(result);
  const first = result.phases[0];
  const later = result.phases.slice(1);
  const provisional = result.visibility === "provisional" || result.visibility === "limited";
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => headingRef.current?.focus(), []);

  return (
    <>
      {/* Profile */}
      <section className="pt-28 pb-16 md:pt-32 md:pb-20" style={{ background: HERO_BACKGROUND, color: "white" }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-[1.1fr_1fr] gap-12 lg:gap-16 items-start">
          <div>
            <Eyebrow light>Your Alignment Profile</Eyebrow>
            <h1 ref={headingRef} tabIndex={-1} className="sr-only">
              Your Alignment Profile
            </h1>
            <div className="flex items-end gap-6 flex-wrap">
              <div>
                <div aria-hidden="true" style={{ ...serif, fontSize: "clamp(4rem, 9vw, 6rem)", fontWeight: 600, lineHeight: 1, letterSpacing: "-0.03em" }}>
                  {score}
                  <span style={{ fontSize: "0.5em", color: TEAL_LIGHT }}>%</span>
                </div>
                <p className="sr-only">
                  Alignment Score {pct(result.score_pct)} percent{result.score_high_pct > result.score_pct ? `, possibly up to ${pct(result.score_high_pct)} percent` : ""}.
                </p>
                <div className="mt-2 text-white/70" style={{ ...sans, fontSize: "0.875rem" }}>
                  Alignment Score
                  {result.score_high_pct > result.score_pct && <span> · could be as high as {pct(result.score_high_pct)}%</span>}
                </div>
              </div>
              <div className="pb-3" style={{ opacity: settled ? 1 : 0, transition: "opacity 400ms ease-out 500ms" }}>
                <AlignmentMark values={values} settled={settled} size={92} label={`Profile shape: ${DIMENSIONS.map((d) => `${d.name} ${result.dimensions[d.key as DimKey].low} of 6`).join(", ")}`} />
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              {band ? (
                <>
                  <span style={{ ...serif, fontSize: "2rem", fontWeight: 600 }}>{band.name}</span>
                  <span className="text-white/80" style={{ ...sans, fontSize: "1rem" }}>
                    {band.short}
                  </span>
                  {provisional && <Pill tone="outline">{result.visibility === "provisional" ? "Provisional" : "Limited visibility"}</Pill>}
                </>
              ) : (
                <span style={{ ...serif, fontSize: "1.75rem", fontWeight: 600 }}>Not classified yet</span>
              )}
              {result.critical_blind_spots && <Pill tone="dark">Critical Blind Spots</Pill>}
            </div>

            {explanation && (
              <p className="mt-5 max-w-xl" style={{ ...sans, fontSize: "1.0625rem", lineHeight: 1.6, color: "#FFFFFF" }}>
                {explanation}
              </p>
            )}
            <p className="mt-3 max-w-xl text-white/75" style={{ ...sans, fontSize: "0.9375rem", lineHeight: 1.6 }}>
              {visibilityText(result)}
            </p>
            {result.critical_blind_spots && result.visibility !== "insufficient" && (
              <p className="mt-3 max-w-xl text-white/75" style={{ ...sans, fontSize: "0.9375rem", lineHeight: 1.6 }}>
                {COPY.critical_blind_spots.replace("[N]", String(result.not_sure_count))}
              </p>
            )}
            {band && (
              <p className="mt-6 text-white/60" style={{ ...sans, fontSize: "0.8125rem" }}>
                Based on your responses · Methodology v{result.methodology_version}
              </p>
            )}
          </div>

          <div className="rounded-lg p-6 md:p-8" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.12)" }}>
            <div className="flex items-baseline justify-between mb-6">
              <h2 style={{ ...sans, fontSize: "0.8125rem", fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(255,255,255,0.8)" }}>By dimension</h2>
              <span className="text-white/60" style={{ ...sans, fontSize: "0.75rem" }}>
                Points out of 6
              </span>
            </div>
            <ProfileBars result={result} dark reveal={reveal} stagger={!reduced} />
            {result.not_sure_count > 0 && (
              <p className="mt-6 flex items-center gap-2 text-white/65" style={{ ...sans, fontSize: "0.8125rem" }}>
                <span aria-hidden="true" className="inline-block w-6 h-2 rounded-full" style={{ background: `repeating-linear-gradient(135deg, ${TEAL_LIGHT}55 0 4px, transparent 4px 8px)` }} />
                What unconfirmed answers could add
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Patterns + stage */}
      {patterns.length > 0 && (
        <section className="py-16 md:py-20 bg-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <Eyebrow>What your profile shows</Eyebrow>
            <H2 className="max-w-3xl">{patterns[0].headline}</H2>
            <div className={`grid gap-6 ${patterns.length > 1 ? "lg:grid-cols-2" : ""}`}>
              {patterns.map((p) => (
                <article key={p.id} className="rounded-lg p-6 md:p-8" style={{ border: `1px solid ${RULE}`, background: "#FFFFFF" }}>
                  <div className="flex flex-wrap items-center gap-2 mb-4">
                    <Pill>{p.name}</Pill>
                    {p.certainty === "potential" && <Pill tone="amber">{COPY.potential_label}</Pill>}
                  </div>
                  {patterns.length > 1 && <h3 className="mb-3" style={{ ...serif, fontSize: "1.375rem", fontWeight: 600, color: INK }}>{p.headline}</h3>}
                  <p style={{ ...sans, fontSize: "1.0625rem", lineHeight: 1.7, color: BODY }}>{p.meaning}</p>
                  {p.certainty === "potential" && <p className="mt-3" style={{ ...sans, fontSize: "0.9375rem", lineHeight: 1.6, color: BODY }}>{COPY.potential_line}</p>}
                  {p.start && (
                    <div className="mt-6 pt-5" style={{ borderTop: `1px solid ${RULE}` }}>
                      <div style={{ ...sans, fontSize: "0.75rem", fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: TEAL }}>Where to start</div>
                      <p className="mt-2" style={{ ...sans, fontSize: "1rem", lineHeight: 1.6, color: INK, fontWeight: 500 }}>{p.start}</p>
                    </div>
                  )}
                </article>
              ))}
            </div>
            {band && (
              <div className="mt-14">
                <h3 className="mb-4" style={{ ...sans, fontSize: "0.8125rem", fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: BODY }}>
                  Where {band.name} sits in the progression
                </h3>
                <BandProgression current={result.band_shown} compact />
              </div>
            )}
          </div>
        </section>
      )}

      {/* First 30 days */}
      <section className="py-16 md:py-20" style={{ background: "#F8F9FA" }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <Eyebrow>Your first 30 days</Eyebrow>
            <H2>{first ? phaseTitle(first) : "Protect what's working"}</H2>
            <Body className="mb-10">{(COPY.plan_headers as Record<string, string>)[result.mode]}</Body>
          </div>
          {first && (
            <ol className="grid gap-4 md:grid-cols-2">
              {first.moves.map((m, i) => {
                const q = QUESTIONS.find((x) => x.id === m.question)!;
                return (
                  <li key={m.question} className="rounded-lg bg-white p-6 md:p-7 flex flex-col" style={{ border: `1px solid ${RULE}` }}>
                    <div className="flex flex-wrap items-center gap-2 mb-4">
                      <span style={{ ...sans, fontSize: "0.75rem", fontWeight: 600, color: TEAL }}>{String(i + 1).padStart(2, "0")}</span>
                      <Pill>{m.checkpoint ? "Evidence checkpoint" : MOVE_LABEL[m.kind]}</Pill>
                      <span style={{ ...sans, fontSize: "0.8125rem", color: BODY }}>
                        {dimName(m.dimension)} · Q{q.number}
                      </span>
                    </div>
                    <p style={{ ...serif, fontSize: "1.25rem", fontWeight: 600, lineHeight: 1.4, color: INK }}>{m.text}</p>
                    <p className="mt-4 pt-4" style={{ ...sans, fontSize: "0.875rem", lineHeight: 1.6, color: BODY, borderTop: `1px solid ${RULE}` }}>
                      Because you answered <strong style={{ color: INK }}>{ANSWERS.find((a) => a.value === m.answer)!.label}</strong> to: {q.text}
                    </p>
                  </li>
                );
              })}
            </ol>
          )}
          {later.length > 0 && (
            <div className="mt-8 grid gap-4 md:grid-cols-2">
              {later.map((p) => (
                <div key={p.id} className="rounded-lg p-6 flex items-start gap-4" style={{ border: `1px dashed #CBD5DB`, background: "rgba(255,255,255,0.6)" }}>
                  <Lock size={18} aria-hidden="true" style={{ color: TEAL, marginTop: 3, flexShrink: 0 }} />
                  <div>
                    <div style={{ ...sans, fontSize: "0.8125rem", fontWeight: 600, color: BODY }}>{p.label}</div>
                    <div style={{ ...serif, fontSize: "1.125rem", fontWeight: 600, color: INK }}>{phaseTitle(p)}</div>
                    <div className="mt-1" style={{ ...sans, fontSize: "0.875rem", color: BODY }}>
                      {p.moves.length} {p.moves.length === 1 ? "move" : "moves"}, in your Alignment Readout
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <ReadoutRequest result={result} assessmentId={assessmentId} />

      {/* Next step */}
      <section className="py-16 md:py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-[1.2fr_1fr] gap-12 items-start">
          <div className="min-w-0">
            <Eyebrow>The next step</Eyebrow>
            <H2>Your answers show where you stand. Evidence shows why.</H2>
            <Body className="mb-8">{COPY.self_report_distinction}</Body>
            <div className="flex flex-col sm:flex-row gap-4">
              <BaselineConnect light={false} location="results" />
              <Link
                to="/attraction-diagnostic"
                className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-md"
                style={{ ...sans, fontSize: "1rem", fontWeight: 600, color: TEAL }}
              >
                About the Attraction Diagnostic
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>
          <div className="rounded-lg p-6 min-w-0" style={{ border: `1px solid ${RULE}` }}>
            <h3 className="mb-4" style={{ ...sans, fontSize: "0.8125rem", fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: BODY }}>Your answers</h3>
            <ul className="space-y-4">
              {DIMENSIONS.map((d) => (
                <li key={d.key}>
                  <div style={{ ...sans, fontSize: "0.9375rem", fontWeight: 600, color: INK }}>{d.name}</div>
                  <ul className="mt-1 space-y-1">
                    {QUESTIONS.filter((q) => q.dimension === d.key).map((q) => (
                      <li key={q.id} className="flex justify-between gap-4" style={{ ...sans, fontSize: "0.8125rem", color: BODY }}>
                        <span className="truncate min-w-0" title={q.text}>Q{q.number}. {q.text}</span>
                        <span className="shrink-0" style={{ color: INK, fontWeight: 500 }}>{shortAnswer(result.answers[q.id])}</span>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
            <div className="mt-6 pt-5 flex flex-wrap gap-4" style={{ borderTop: `1px solid ${RULE}` }}>
              <button type="button" onClick={onEdit} className="inline-flex items-center gap-2" style={{ ...sans, fontSize: "0.875rem", fontWeight: 600, color: TEAL }}>
                Change answers
              </button>
              <button type="button" onClick={onRestart} className="inline-flex items-center gap-2" style={{ ...sans, fontSize: "0.875rem", fontWeight: 600, color: BODY }}>
                <RotateCcw size={14} aria-hidden="true" />
                Start over
              </button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function shortAnswer(v: AnswerValue) {
  return { yes: "Yes", partly: "Partly", no: "No", not_sure: "Not sure" }[v];
}

/* ------------------------------------------------------------ Readout form */

const PERSONAL_DOMAINS = /@(gmail|googlemail|yahoo|hotmail|outlook|live|icloud|me|aol|proton|protonmail)\./i;

function ReadoutRequest({ result, assessmentId }: { result: BaselineResult; assessmentId: string }) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [size, setSize] = useState("");
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");
  const [diagnosticCode, setDiagnosticCode] = useState("");
  const personal = PERSONAL_DOMAINS.test(email);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (website || status === "sending") return;
    setStatus("sending");
    setError("");
    setDiagnosticCode(previewReceipt());
    let savedRequest = false;
    try {
      const attribution = readAttribution();
      const res = await fetch("/api/baseline-readout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ optionalTracking: optionalTracking(),
          email,
          role,
          company_size: size,
          contact_consent: consent,
          website,
          assessment_id: assessmentId,
          methodology_version: result.methodology_version,
          answers: result.answers,
          attribution,
        }),
      });
      const receipt = await res.json().catch(() => null);
      setDiagnosticCode(previewReceipt(res.status, receipt));
      const data = receipt || {};
      savedRequest = data.saved === true;
      if ((data.saved || (res.ok && data.ok)) && markOnce("identified", assessmentId)) trackEvent("audit_email_captured", {
        mapping_status: data.mappingStatus,
        delivery: data.emailSent ? "sent" : "pending",
        assessment_id: assessmentId,
        methodology_version: result.methodology_version,
        alignment_score: pct(result.score_pct),
        band: result.band_shown || "not_classified",
        company_size_band: size,
        contact_consent: consent ? "yes" : "no",
        page: PAGE,
      });
      if (!res.ok || !data.emailSent) throw new Error(data.error || "Readout delivery failed");
      setStatus("sent");
    } catch (err) {
      setStatus("error");
      setError(savedRequest
        ? "We saved your request but couldn’t send the email. Contact hello@thompsoncollective.co for help with your Readout."
        : "We couldn't send your Readout just now. Please try again, or contact us and we'll walk you through it.");
      trackEvent("audit_email_capture_failed", { page: PAGE, reason: "request_failed" });
    }
  };

  const field = { ...sans, fontSize: "1rem", color: INK, background: "#FFFFFF", border: "1px solid #CBD5DB" } as const;
  const label = { ...sans, fontSize: "0.875rem", fontWeight: 600, color: "#FFFFFF" } as const;

  return (
    <section id="readout" className="py-16 md:py-20" style={{ background: DARK_BAND, color: "white" }}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-12 lg:gap-16 items-start">
        <div>
          <Eyebrow light>Alignment Readout</Eyebrow>
          <H2 light>Get the full 90-day plan.</H2>
          <Body light className="mb-6">
            Your Readout carries every phase of the plan, in the order your capabilities depend on, with the reasoning a senior practitioner would give you.
          </Body>
          <ul className="space-y-3">
            {[
              "All three phases, days 1–90, with every move",
              "Why each move matters, and what good looks like",
              "Your profile, patterns and classification, explained",
              "Your answers by dimension, to share with your team",
            ].map((t) => (
              <li key={t} className="flex gap-3 text-white/85" style={{ ...sans, fontSize: "1rem" }}>
                <Check size={18} aria-hidden="true" style={{ color: TEAL_LIGHT, marginTop: 3, flexShrink: 0 }} />
                {t}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-lg p-6 md:p-8" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.14)" }}>
          {diagnosticCode && status !== "sending" && <p className="mb-3 text-xs text-white">Preview QA · {diagnosticCode}</p>}
          {status === "sent" ? (
            <div role="status">
              <div className="flex items-center gap-3 mb-3">
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-full" style={{ background: TEAL }}>
                  <Check size={18} aria-hidden="true" />
                </span>
                <span style={{ ...serif, fontSize: "1.5rem", fontWeight: 600 }}>Your Readout is on its way.</span>
              </div>
              <p className="text-white/80" style={{ ...sans, fontSize: "1rem", lineHeight: 1.6 }}>
                It's going to {email}. If it hasn't arrived in a few minutes, check your spam folder.
              </p>
            </div>
          ) : (
            <form onSubmit={submit} noValidate={false}>
              <div className="space-y-5">
                <div>
                  <label htmlFor="readout-email" style={label}>Work email</label>
                  <input id="readout-email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-2 w-full rounded-md px-4 py-3" style={field} />
                  {personal && (
                    <p className="mt-2 text-white/70" style={{ ...sans, fontSize: "0.8125rem" }}>
                      A work email helps us connect your Readout to your organization. A personal address works too.
                    </p>
                  )}
                </div>
                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="readout-role" style={label}>Your role</label>
                    <select id="readout-role" required value={role} onChange={(e) => setRole(e.target.value)} className="mt-2 w-full rounded-md px-3 py-3" style={field}>
                      <option value="">Select</option>
                      {ROLE_OPTIONS.map((o) => (
                        <option key={o.value} value={o.value}>{o.label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="readout-size" style={label}>Company size</label>
                    <select id="readout-size" required value={size} onChange={(e) => setSize(e.target.value)} className="mt-2 w-full rounded-md px-3 py-3" style={field}>
                      <option value="">Select</option>
                      {COMPANY_SIZE_OPTIONS.map((o) => (
                        <option key={o.value} value={o.value}>{o.label}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="readout-website">Website</label>
                  <input id="readout-website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
                </div>
                <div className="flex items-start gap-3">
                  <input
                    id="readout-consent"
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    aria-describedby="readout-consent-terms"
                    className="mt-0.5 w-4 h-4 shrink-0 cursor-pointer"
                    style={{ accentColor: TEAL }}
                  />
                  <div>
                    <label htmlFor="readout-consent" className="cursor-pointer" style={{ ...sans, fontSize: "0.8125rem", color: "rgba(255,255,255,0.85)", lineHeight: 1.55 }}>
                      {CONTACT_CONSENT_TEXT}
                    </label>
                    <p id="readout-consent-terms" className="mt-1" style={{ ...sans, fontSize: "0.75rem", color: "rgba(255,255,255,0.65)", lineHeight: 1.5 }}>
                      Your Readout is sent either way.{" "}
                      <Link to="/privacy#email-consent" className="underline underline-offset-2 text-white/85">
                        How we use your consent
                      </Link>
                    </p>
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={status === "sending"}
                  data-cta-label="request_alignment_readout"
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-md"
                  style={{ ...sans, fontSize: "1rem", fontWeight: 600, background: "#FFFFFF", color: INK, opacity: status === "sending" ? 0.7 : 1 }}
                >
                  {status === "sending" ? "Sending…" : "Send my Readout"}
                  {status !== "sending" && <ArrowRight size={18} aria-hidden="true" />}
                </button>
                {status === "error" && (
                  <p role="alert" style={{ ...sans, fontSize: "0.875rem", color: "#FFD7A8" }}>
                    {error}
                  </p>
                )}
                <p className="text-white/65" style={{ ...sans, fontSize: "0.8125rem", lineHeight: 1.5 }}>
                  Your information is handled in accordance with our{" "}
                  <Link to="/privacy" className="underline underline-offset-2 text-white/85">
                    privacy policy
                  </Link>
                  .
                </p>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

// Re-exported for tests and the sitemap page.
export { BAND_ORDER };
