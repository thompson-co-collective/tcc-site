import { companyBands } from "../../src/app/lib/crm.js";
/**
 * POST /api/baseline-readout
 *
 * Delivers the Talent Attraction Baseline Alignment Readout.
 * The result is recomputed here from the raw answers with the same engine and versioned
 * methodology files the page uses, so the emailed Readout can't drift from (or be altered by) the client.
 *
 * Versioned percentage fields never write into historical scores.
 * Only retry explicit validation failures and preserve marketing consent.
 */
import { evaluate, MethodologyError, type BaselineResult } from "../../src/app/lib/baseline/engine";
import {
  RULES,
  COPY,
  DIMENSIONS,
  QUESTIONS,
  ANSWERS,
  MOVE_LABEL,
  dimName,
  explanationText,
  patternViews,
  phaseTitle,
  pct,
  visibilityText,
} from "../../src/app/lib/baseline/rules";
import { COMPANY_SIZE_OPTIONS, ROLE_OPTIONS } from "../../src/app/lib/leadCapture";

interface Env {
  RESEND_API_KEY?: string;
  /** Optional: a HubSpot marketing subscription type ID. When set, consent also subscribes the contact. */
  HUBSPOT_MARKETING_SUBSCRIPTION_TYPE_ID?: string;
}

/** The exact wording shown next to the checkbox. Keep in step with BaselinePage.tsx. */
export const CONTACT_CONSENT_TEXT =
  "Yes, Thompson & Co Collective may contact me about my results and related services, and send occasional insights by email. This is optional, and I can unsubscribe or withdraw consent at any time.";

function consentOptions(env: Env) {
  const id = Number(env.HUBSPOT_MARKETING_SUBSCRIPTION_TYPE_ID || 0);
  if (!id) return null;
  return {
    consent: {
      consentToProcess: true,
      text: "Thompson & Co Collective will use the information you provide to send your Alignment Readout and, with your permission, to contact you.",
      communications: [{ value: true, subscriptionTypeId: id, text: CONTACT_CONSENT_TEXT }],
    },
  };
}

const HUBSPOT_PORTAL_ID = "244175001";
const HUBSPOT_FORM_ID = "f6b76910-d408-4fba-b6a6-cf17b1f845e6";
const PAGE_URL = "https://thompsoncollective.co/talent-attraction-baseline";
const SITE = "https://thompsoncollective.co";

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}

function getCookie(request: Request, name: string) {
  for (const entry of (request.headers.get("Cookie") || "").split(";")) {
    const [key, ...parts] = entry.trim().split("=");
    if (key === name) return decodeURIComponent(parts.join("="));
  }
  return "";
}

const esc = (v: unknown) =>
  String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);

const clean = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/* ----------------------------------------------------------------- email */

function readoutEmail(r: BaselineResult) {
  const bands = COPY.bands as Record<string, { name: string; short: string; definition: string }>;
  const band = r.band_shown ? bands[r.band_shown] : null;
  const explanation = explanationText(r);
  const patterns = patternViews(r);
  const ink = "#0A1220";
  const body = "#4B5563";
  const teal = "#0E7185";
  const rule = "#DBE4E8";
  const h2 = `font-family:Georgia,serif;font-size:21px;font-weight:normal;color:${ink};margin:36px 0 12px`;
  const p = `font-size:15px;line-height:1.6;color:${body};margin:0 0 12px`;
  const label = `font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:${teal};font-weight:bold`;

  const dimRows = DIMENSIONS.map((d) => {
    const x = r.dimensions[d.key];
    const state = { established: "Established", developing: "Developing", limited: "Limited" }[x.state];
    return `<tr><td style="padding:10px 0;border-top:1px solid ${rule};font-size:15px;color:${ink}">${esc(d.name)}</td>
<td style="padding:10px 0;border-top:1px solid ${rule};font-size:15px;color:${ink};text-align:right">${x.low}/6</td>
<td style="padding:10px 0 10px 16px;border-top:1px solid ${rule};font-size:14px;color:${body}">${state}${x.unverified ? ` · up to ${x.high}/6 if confirmed` : ""}</td></tr>`;
  }).join("");

  const patternHtml = patterns
    .map(
      (pt) => `<div style="border:1px solid ${rule};padding:20px;margin:0 0 12px">
<div style="${label}">${esc(pt.name)}${pt.certainty === "potential" ? ` · ${esc(COPY.potential_label)}` : ""}</div>
<div style="font-family:Georgia,serif;font-size:18px;color:${ink};margin:8px 0">${esc(pt.headline)}</div>
<p style="${p}">${esc(pt.meaning)}</p>
${pt.certainty === "potential" ? `<p style="${p}">${esc(COPY.potential_line)}</p>` : ""}
${pt.start ? `<p style="${p}"><strong style="color:${ink}">Where to start:</strong> ${esc(pt.start)}</p>` : ""}
</div>`,
    )
    .join("");

  const phaseHtml = r.phases
    .map((ph) => {
      const moves = ph.moves
        .map((m) => {
          const q = QUESTIONS.find((x) => x.id === m.question)!;
          const lib = RULES.library.entries[m.question];
          const ans = ANSWERS.find((a) => a.value === m.answer)!.label;
          return `<div style="padding:16px 0;border-top:1px solid ${rule}">
<div style="${label}">${m.checkpoint ? "Evidence checkpoint" : MOVE_LABEL[m.kind]} · ${esc(dimName(m.dimension))} · Q${q.number}</div>
<div style="font-size:16px;line-height:1.5;color:${ink};margin:6px 0 8px;font-weight:bold">${esc(m.text)}</div>
<p style="${p}"><strong style="color:${ink}">Why it matters:</strong> ${esc(lib.why)}</p>
<p style="${p}"><strong style="color:${ink}">What good looks like:</strong> ${esc(lib.good)}</p>
<p style="font-size:13px;line-height:1.5;color:#6B7280;margin:0">You answered “${esc(ans)}” to: ${esc(q.text)}</p>
</div>`;
        })
        .join("");
      const empty =
        ph.moves.length === 0
          ? `<p style="${p}">Every capability is confirmed. Keep each one demonstrable through changes in leadership, budget and market, and extend it to new role families.</p>`
          : "";
      return `<div style="margin:24px 0 0"><div style="font-size:13px;color:${body}">${esc(ph.label)}</div>
<div style="font-family:Georgia,serif;font-size:19px;color:${ink};margin:2px 0 6px">${esc(phaseTitle(ph))}</div>${moves}${empty}</div>`;
    })
    .join("");

  const answersHtml = DIMENSIONS.map(
    (d) => `<div style="margin:0 0 14px"><div style="font-size:14px;font-weight:bold;color:${ink}">${esc(d.name)}</div>
${QUESTIONS.filter((q) => q.dimension === d.key)
  .map((q) => `<div style="font-size:13px;line-height:1.5;color:${body}">Q${q.number}. ${esc(q.text)} <strong style="color:${ink}">${esc(ANSWERS.find((a) => a.value === r.answers[q.id])!.label)}</strong></div>`)
  .join("")}</div>`,
  ).join("");

  const html = `<!doctype html><html><body style="margin:0;padding:32px 16px;background:#F5F7F8;color:${ink};font-family:Arial,Helvetica,sans-serif">
<div style="max-width:640px;margin:auto;background:#FFFFFF;border:1px solid ${rule}">
<div style="background:#0D2A36;padding:28px 36px;color:#FFFFFF">
<div style="font-size:12px;letter-spacing:2px;color:#89D2DD">THOMPSON &amp; CO COLLECTIVE</div>
<div style="font-family:Georgia,serif;font-size:28px;margin:14px 0 4px">Your Alignment Readout</div>
<div style="font-size:13px;color:#B8C4CC">Talent Attraction Baseline · methodology v${esc(r.methodology_version)} · based on your responses</div>
</div>
<div style="padding:32px 36px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
<td style="vertical-align:top"><div style="font-family:Georgia,serif;font-size:48px;color:${ink};line-height:1">${pct(r.score_pct)}%</div>
<div style="font-size:13px;color:${body};margin-top:6px">Alignment Score${r.score_high_pct > r.score_pct ? ` · could be as high as ${pct(r.score_high_pct)}%` : ""}</div></td>
<td style="vertical-align:top;text-align:right"><div style="font-family:Georgia,serif;font-size:24px;color:${ink}">${band ? esc(band.name) : "Not classified yet"}</div>
<div style="font-size:13px;color:${body}">${band ? esc(band.short) : ""}</div></td></tr></table>
${explanation ? `<p style="${p};margin-top:20px;color:${ink}">${esc(explanation)}</p>` : ""}
<p style="${p}">${esc(visibilityText(r))}</p>
${r.critical_blind_spots && r.visibility !== "insufficient" ? `<p style="${p}">${esc(COPY.critical_blind_spots.replace("[N]", String(r.not_sure_count)))}</p>` : ""}
${band ? `<p style="${p}"><strong style="color:${ink}">${esc(band.name)}:</strong> ${esc(band.definition)}</p>` : ""}

<h2 style="${h2}">Your profile by dimension</h2>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${dimRows}</table>

${patternHtml ? `<h2 style="${h2}">What your profile shows</h2>${patternHtml}` : ""}

<h2 style="${h2}">Your 90-day plan</h2>
<p style="${p}">${esc((COPY.plan_headers as Record<string, string>)[r.mode])}</p>
${phaseHtml}

<div style="background:#EAF4F6;padding:24px;margin:36px 0 0">
<div style="font-family:Georgia,serif;font-size:19px;color:${ink};margin:0 0 8px">Your answers show where you stand. Evidence shows why.</div>
<p style="${p}">${esc(COPY.self_report_distinction)}</p>
<p style="margin:16px 0 0"><a href="${SITE}/contact" style="display:inline-block;background:#117C92;color:#FFFFFF;text-decoration:none;padding:12px 20px;font-size:15px;font-weight:bold">Connect</a></p>
</div>

<h2 style="${h2}">Your answers</h2>
${answersHtml}
<p style="font-size:12px;line-height:1.5;color:#596770;border-top:1px solid ${rule};padding-top:18px;margin-top:28px">You requested this Readout at thompsoncollective.co/talent-attraction-baseline. It isn't a marketing subscription. The Baseline reflects self-reported capabilities; it can't establish that an outcome is happening or what caused it.</p>
</div></div></body></html>`;

  const text = [
    "Your Alignment Readout — Talent Attraction Baseline (Thompson & Co Collective)",
    `Alignment Score: ${pct(r.score_pct)}%${r.score_high_pct > r.score_pct ? ` (could be as high as ${pct(r.score_high_pct)}%)` : ""}`,
    band ? `Stage: ${band.name} — ${band.short}` : "Stage: not classified yet",
    explanation || "",
    visibilityText(r),
    "",
    "YOUR PROFILE",
    ...DIMENSIONS.map((d) => `${d.name}: ${r.dimensions[d.key].low}/6`),
    "",
    ...(patterns.length ? ["WHAT YOUR PROFILE SHOWS", ...patterns.map((pt) => `${pt.name}: ${pt.headline} ${pt.meaning}${pt.start ? ` Where to start: ${pt.start}` : ""}`), ""] : []),
    "YOUR 90-DAY PLAN",
    (COPY.plan_headers as Record<string, string>)[r.mode],
    ...r.phases.flatMap((ph) => [`${ph.label}: ${phaseTitle(ph)}`, ...ph.moves.map((m) => `- ${m.text}`)]),
    "",
    COPY.self_report_distinction,
    `Connect: ${SITE}/contact`,
    "",
    "You requested this Readout at thompsoncollective.co/talent-attraction-baseline. It isn't a marketing subscription.",
  ].join("\n");

  return { html, text };
}

/* --------------------------------------------------------------- HubSpot */

async function submitHubSpot(fieldSets: { name: string; value: string }[][], context: Record<string, string>, legal: unknown) {
  let last: Response | null = null;
  for (const fields of fieldSets) {
    const res = await fetch(`https://api.hsforms.com/submissions/v3/integration/submit/${HUBSPOT_PORTAL_ID}/${HUBSPOT_FORM_ID}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        submittedAt: String(Date.now()),
        fields: fields.filter((f) => f.value !== "").map((f) => ({ objectTypeId: "0-1", ...f })),
        context,
        // Keep consent intact on a mapping retry.
        ...(legal ? { legalConsentOptions: legal } : {}),
      }),
    });
    if (res.ok) return { ok: true as const, level: fieldSets.indexOf(fields) };
    last = res;
    if (res.status !== 400) break; // only property/field rejections are worth retrying with fewer fields
    try {
      const data = (await res.json()) as { errors?: { errorType?: string; message?: string }[] };
      console.warn("HubSpot rejected Baseline fields, retrying with fewer", {
        errors: (data.errors || []).map((e) => ({ errorType: e.errorType || null })),
      });
    } catch {
      /* ignore */
    }
  }
  return { ok: false as const, status: last?.status ?? 0 };
}

/* ---------------------------------------------------------------- handler */

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  try {
    if (!(request.headers.get("Content-Type") || "").includes("application/json")) {
      return json({ error: "Unsupported request format." }, 415);
    }
    const body = (await request.json()) as Record<string, unknown>;
    if (clean(body.website)) return json({ ok: false }); // honeypot

    const email = clean(body.email, 254).toLowerCase();
    const role = clean(body.role, 60);
    const size = clean(body.company_size, 60);
    // Reject overlong IDs instead of collapsing distinct assessments to the same prefix.
    const assessmentId = clean(body.assessment_id, 81);
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: "Please check your email address." }, 400);
    if (!ROLE_OPTIONS.some((o) => o.value === role) || !COMPANY_SIZE_OPTIONS.some((o) => o.value === size)) {
      return json({ error: "Please choose your role and company size." }, 400);
    }
    if (clean(body.methodology_version, 10) !== RULES.questions.methodology_version) {
      return json({ error: "This Readout was created with an earlier version of the Baseline. Please retake it." }, 409);
    }

    let result: BaselineResult;
    try {
      result = evaluate((body.answers || {}) as Record<string, string>, RULES);
    } catch (err) {
      if (err instanceof MethodologyError) return json({ error: "Your answers were incomplete. Please finish all 15 questions." }, 400);
      throw err;
    }

    const optional = body.optionalTracking === true;
    const attribution = (optional && body.attribution || {}) as { gclid?: string; campaign_id?: string; ad_id?: string; utms?: Record<string, string> };
    const utms = attribution.utms || {};
    const context: Record<string, string> = { pageName: "Talent Attraction Baseline – Thompson & Co Collective", pageUri: PAGE_URL };
    const hutk = getCookie(request, "hubspotutk");
    const ip = request.headers.get("CF-Connecting-IP") || "";
    if (optional && hutk) context.hutk = hutk;
    if (optional && ip) context.ipAddress = ip;

    if (!/^[a-zA-Z0-9_-]{1,80}$/.test(assessmentId)) return json({error:"Please reopen your profile before requesting the Readout."},400);
    const existing = [
      { name: "email", value: email },
      { name: "tcc_role", value: role },
      { name: "tcc_company_size", value: companyBands.get(size)! },
      { name: "tcc_google_click_id", value: clean(attribution.gclid) },
      { name: "tcc_campaign_id", value: clean(attribution.campaign_id) },
      { name: "tcc_ad_id", value: clean(attribution.ad_id) },
      { name: "tcc_latest_utm_source", value: clean(utms.utm_source) },
      { name: "tcc_latest_utm_medium", value: clean(utms.utm_medium) },
      { name: "tcc_latest_utm_campaign", value: clean(utms.utm_campaign) },
    ];
    // Permission to contact: only an explicit, unticked-by-default checkbox records consent.
    const consented = body.contact_consent === true;
    const assessment = [
      {name: "tcc_baseline_score_pct", value: String(pct(result.score_pct))},
      {name: "tcc_baseline_version", value: String(result.methodology_version)},
      {name: "tcc_baseline_assessment_id", value: assessmentId},
      {name: "tcc_baseline_band", value: result.band_shown || "not_classified"},
    ];
    // Keep the result together. A rejected optional campaign field must not discard it.
    const required = existing.filter(({name}) => ["email", "tcc_role", "tcc_company_size"].includes(name));
    const hasAttribution = existing.some(f => !required.includes(f) && f.value !== "");
    const attempts = [
      { status: "full", fields: [...existing, ...assessment] },
      ...(hasAttribution ? [{ status: "assessment_without_attribution", fields: [...required, ...assessment] }] : []),
      { status: "qualification_only", fields: existing },
      ...(hasAttribution ? [{ status: "qualification_only", fields: required }] : []),
    ];
    const hs = await submitHubSpot(attempts.map(a => a.fields), context, consented ? consentOptions(env) : null);
    if (!hs.ok) {
      console.error("HubSpot Baseline submission failed", { status: hs.status });
      return json({
        error: "Your Readout request could not be saved.",
        ...(new URL(request.url).hostname.endsWith(".tcc-site-dv9.pages.dev") ? { providerStatus: hs.status } : {}),
      }, 502);
    }
    const mappingStatus = attempts[hs.level].status;
    if (hs.level) console.error("Baseline mapping incomplete", {mappingStatus});

    if (!env.RESEND_API_KEY) {
      console.error("Readout delivery unavailable: RESEND_API_KEY missing");
      return json({ saved: true, mappingStatus, error: "Your request was saved, but your Readout could not be sent." }, 503);
    }
    const content = readoutEmail(result);
    const mail = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: "Thompson & Co Collective <results@insights.thompsoncollective.co>",
        to: [email],
        reply_to: "hello@thompsoncollective.co",
        subject: "Your Alignment Readout: Talent Attraction Baseline",
        html: content.html,
        text: content.text,
      }),
    });
    if (!mail.ok) {
      console.error("Readout email failed", { status: mail.status });
      return json({ saved: true, mappingStatus, error: "Your request was saved, but your Readout could not be sent." }, 502);
    }
    return json({ ok: true, emailSent: true, mappingStatus });
  } catch (error) {
    console.error("Baseline Readout handler failed", { message: error instanceof Error ? error.message : "unknown" });
    return json({ error: "Your Readout could not be sent." }, 500);
  }
};

export const onRequest: PagesFunction = async () => json({ error: "Method not allowed." }, 405);
