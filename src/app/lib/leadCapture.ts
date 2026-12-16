/**
 * Shared lead-capture configuration for the booking module.
 *
 * Values here must match functions/api/contact.js and the HubSpot property options
 * (tcc_company_size, tcc_role, tcc_project_timeline, tcc_service_interest, tcc_service_page).
 * The Talent Attraction Baseline uses the same role and company-size values.
 *
 * Calendar eligibility is deliberately separate from sales qualification:
 * every employer sees the calendar; qualification is reviewed by a person in HubSpot
 * (tcc_lead_qualification) and is never decided by this file.
 */

export type Option = { value: string; label: string };

export const COMPANY_SIZE_OPTIONS: Option[] = [
  { value: "under-200", label: "Under 200 employees" },
  { value: "200-500", label: "200–500" },
  { value: "501-2000", label: "501–2,000" },
  { value: "2001-5000", label: "2,001–5,000" },
  { value: "5001-plus", label: "5,001+" },
];

export const ROLE_OPTIONS: Option[] = [
  { value: "executive-leadership", label: "Executive / Business Leadership" },
  { value: "hr-people-talent", label: "HR / People / Talent" },
  { value: "marketing-communications", label: "Marketing / Communications" },
  { value: "technology-operations", label: "Technology / Operations" },
  { value: "agency-consultant", label: "Agency / Consultant" },
  { value: "other", label: "Other" },
];

export const TIMELINE_OPTIONS: Option[] = [
  { value: "within-30-days", label: "Within 30 days" },
  { value: "this-quarter", label: "This quarter" },
  { value: "next-quarter-or-later", label: "Next quarter or later" },
  { value: "researching", label: "Researching for now" },
];

export const SERVICE_INTEREST_OPTIONS: Option[] = [
  { value: "employer-brand", label: "Employer Brand & EVP" },
  { value: "talent-attraction", label: "Talent Attraction & Recruitment Marketing" },
  { value: "technology-analytics", label: "Technology & Analytics" },
  { value: "fractional-interim-project", label: "Fractional / Interim Support" },
  { value: "other-not-sure", label: "Not Sure Yet" },
];

export type ServicePage =
  | "/capabilities"
  | "/employer-brand"
  | "/recruitment-marketing"
  | "/technology-analytics"
  | "/fractional";

/** The service interest a page implies, so service pages don't ask for it. */
export const PAGE_SERVICE_INTEREST: Record<ServicePage, string | null> = {
  "/capabilities": null,
  "/employer-brand": "employer-brand",
  "/recruitment-marketing": "talent-attraction",
  "/technology-analytics": "technology-analytics",
  "/fractional": "fractional-interim-project",
};

export const CALENDLY_URL = "https://calendly.com/thompsonco/20min";

export type CalendarRoute = "calendar" | "partner";

/** Who sees the calendar after submitting. Only agencies and consultants are routed elsewhere. */
export function calendarRoute(role: string): CalendarRoute {
  return role === "agency-consultant" ? "partner" : "calendar";
}

/** Click identifiers from the Google Ads final URL taxonomy, persisted on landing. */
const CLICK_PARAMS = ["gclid", "campaign_id", "ad_id"] as const;
type ClickParam = (typeof CLICK_PARAMS)[number];
const CLICK_STORE_KEY = "tcc_click_ids";
const UTM_STORE_KEY = "tcc_attribution_utms";
const UTM_PARAMS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"] as const;

export type Attribution = Record<ClickParam, string> & { utms: Record<string, string> };

function readStoredClickIds(): Partial<Record<ClickParam, string>> {
  try {
    return JSON.parse(sessionStorage.getItem(CLICK_STORE_KEY) || "{}");
  } catch {
    return {};
  }
}

/** Persist gclid, campaign_id and ad_id on landing so they survive navigation to the form. */
export function persistClickIds() {
  if (typeof window === "undefined") return;
  try {
    const params = new URLSearchParams(window.location.search);
    const stored = readStoredClickIds();
    let changed = false;
    for (const key of CLICK_PARAMS) {
      const value = params.get(key);
      if (value) {
        stored[key] = value.slice(0, 200);
        changed = true;
      }
    }
    if (changed) sessionStorage.setItem(CLICK_STORE_KEY, JSON.stringify(stored));
    // Capture UTMs directly as well as accepting the GTM-persisted values.
    const incomingUtms: Record<string, string> = {};
    for (const key of UTM_PARAMS) {
      const value = params.get(key);
      if (value) incomingUtms[key] = value.slice(0, 200);
    }
    if (Object.keys(incomingUtms).length) sessionStorage.setItem(UTM_STORE_KEY, JSON.stringify(incomingUtms));
  } catch {
    /* storage unavailable: attribution falls back to HubSpot's own tracking */
  }
}

/** Click ids (URL first, then session) plus UTMs persisted by the site-wide utm_persisted tag. */
export function readAttribution(): Attribution {
  const empty: Attribution = { gclid: "", campaign_id: "", ad_id: "", utms: {} };
  if (typeof window === "undefined") return empty;
  try {
    const params = new URLSearchParams(window.location.search);
    const stored = readStoredClickIds();
    const result: Attribution = { ...empty, utms: {} };
    for (const key of CLICK_PARAMS) {
      result[key] = params.get(key) || stored[key] || "";
    }
    const utmStore = JSON.parse(sessionStorage.getItem(UTM_STORE_KEY) || "{}");
    for (const key of UTM_PARAMS) {
      const value = params.get(key) || utmStore[key];
      if (typeof value === "string" && value) result.utms[key] = value.slice(0, 200);
    }
    return result;
  } catch {
    return empty;
  }
}

export function calendlyEmbedUrl(name: string, email: string) {
  const params = new URLSearchParams({
    embed_domain: typeof window !== "undefined" ? window.location.hostname : "thompsoncollective.co",
    embed_type: "Inline",
    hide_gdpr_banner: "1",
    name,
    email,
  });
  return `${CALENDLY_URL}?${params.toString()}`;
}
