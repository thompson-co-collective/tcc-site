import { companyBands } from "../../src/app/lib/crm.js";
const HUBSPOT_PORTAL_ID = "244175001";
const HUBSPOT_FORM_ID = "8250ec16-527c-4b18-b8ab-acb1d53140ec";
const HUBSPOT_SUBMIT_URL = `https://api.hsforms.com/submissions/v3/integration/submit/${HUBSPOT_PORTAL_ID}/${HUBSPOT_FORM_ID}`;

const SERVICE_NEEDS = new Set([
  // Service areas and engagement models (service pages and the shared service inquiry form).
  "employer-brand",
  "talent-attraction",
  "technology-analytics",
  "fractional-interim-project",
  // Legacy /contact values, kept so the existing form keeps working.
  "talent-attraction-hiring",
  "employer-brand-positioning",
  "recruitment-marketing-advertising",
  "technology-data-analytics",
  "strategic-consulting-advisory",
  "other-not-sure",
]);

// Shared qualification values. Keep in sync with src/app/lib/leadCapture.ts.
const COMPANY_SIZES = new Set(["under-200", "200-500", "501-2000", "2001-5000", "5001-plus"]);
const ROLES = new Set([
  "executive-leadership",
  "hr-people-talent",
  "marketing-communications",
  "technology-operations",
  "agency-consultant",
  "other",
]);
const TIMELINES = new Set(["within-30-days", "this-quarter", "next-quarter-or-later", "researching"]);
const SERVICE_PAGES = new Set(["/capabilities", "/employer-brand", "/recruitment-marketing", "/technology-analytics", "/fractional", "/contact", "/partner", "/attraction-diagnostic"]);
// Preserve existing HubSpot service_need semantics; normalize new reporting separately.
const LEGACY_SERVICE_NEED = {
  "employer-brand": "employer-brand-positioning",
  "talent-attraction": "recruitment-marketing-advertising",
  "technology-analytics": "technology-data-analytics",
  "fractional-interim-project": "strategic-consulting-advisory",
};
const NORMALIZED_SERVICE_INTEREST = {
  "talent-attraction-hiring": "talent-attraction",
  "recruitment-marketing-advertising": "talent-attraction",
  "employer-brand-positioning": "employer-brand",
  "technology-data-analytics": "technology-analytics",
  "strategic-consulting-advisory": "fractional-interim-project",
};

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"];

function cleanToken(value, maxLength = 200) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

function parseName(fullName) {
  const parts = fullName.trim().split(/\s+/);

  if (parts.length === 1) {
    return { firstName: parts[0], lastName: "" };
  }

  return {
    firstName: parts.slice(0, -1).join(" "),
    lastName: parts.at(-1),
  };
}

function getCookie(request, name) {
  const cookies = request.headers.get("Cookie") || "";

  for (const cookie of cookies.split(";")) {
    const [cookieName, ...valueParts] = cookie.trim().split("=");
    if (cookieName === name) {
      return decodeURIComponent(valueParts.join("="));
    }
  }

  return "";
}

export async function onRequestPost({ request }) {
  try {
    const contentType = request.headers.get("Content-Type") || "";
    if (!contentType.includes("application/json")) {
      return jsonResponse({ error: "Unsupported request format." }, 415);
    }

    const body = await request.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const company = typeof body.company === "string" ? body.company.trim() : "";
    const needHelp = typeof body.needHelp === "string" ? body.needHelp.trim() : "";
    const message = typeof body.message === "string" ? body.message.trim() : "";
    const website = typeof body.website === "string" ? body.website.trim() : "";
    const companySize = cleanToken(body.companySize, 40);
    const role = cleanToken(body.role, 40);
    const timeline = cleanToken(body.timeline, 40);
    const servicePage = cleanToken(body.servicePage, 60);
    const optional = body.optionalTracking === true;
    const gclid = optional ? cleanToken(body.gclid, 200) : "";
    const campaignId = optional ? cleanToken(body.campaignId, 100) : "";
    const adId = optional ? cleanToken(body.adId, 100) : "";
    const utms = optional && body.utms && typeof body.utms === "object" ? body.utms : {};

    // Honeypot: legitimate visitors never see or fill this field.
    if (website) {
      return jsonResponse({ ok: false });
    }

    if (
      !name ||
      name.length > 150 ||
      !email ||
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !company ||
      company.length > 200 ||
      !SERVICE_NEEDS.has(needHelp) ||
      message.length > 4000 ||
      (companySize && !COMPANY_SIZES.has(companySize)) ||
      (role && !ROLES.has(role)) ||
      (timeline && !TIMELINES.has(timeline)) ||
      (servicePage && !SERVICE_PAGES.has(servicePage))
    ) {
      return jsonResponse({ error: "Please check the form fields and try again." }, 400);
    }

    const { firstName, lastName } = parseName(name);
    const fields = [
      { objectTypeId: "0-1", name: "firstname", value: firstName },
      { objectTypeId: "0-1", name: "email", value: email },
      { objectTypeId: "0-1", name: "company", value: company },
      { objectTypeId: "0-2", name: "name", value: company },
      { objectTypeId: "0-1", name: "service_need", value: LEGACY_SERVICE_NEED[needHelp] || needHelp },
    ];

    if (lastName) {
      fields.push({ objectTypeId: "0-1", name: "lastname", value: lastName });
    }

    const source = servicePage || "/contact";
    const subject = source === "/partner" || (source === "/contact" && role === "agency-consultant") ? "Agency brief" : source === "/attraction-diagnostic" ? "Paid Attraction Diagnostic" : "Employer inquiry";
    const brief = "[" + subject + " · " + source + "]\n" + message;
    if (brief) {
      fields.push({ objectTypeId: "0-1", name: "message", value: brief });
    }

    // Qualification and attribution fields. These HubSpot properties must exist before deploy.
    // If HubSpot rejects them, the inquiry is resubmitted with the same values written into the
    // message field, so neither the lead nor its qualification data is lost.
    const extendedFields = [];
    const pushExtended = (fieldName, value) => {
      if (value) extendedFields.push({ objectTypeId: "0-1", name: fieldName, value });
    };
    pushExtended("tcc_company_size", companyBands.get(companySize));
    pushExtended("tcc_role", role);
    pushExtended("tcc_project_timeline", timeline);
    pushExtended("tcc_service_interest", NORMALIZED_SERVICE_INTEREST[needHelp] || needHelp);
    // The form page URI and inquiry text both preserve the actual route.
    pushExtended("tcc_google_click_id", gclid);
    pushExtended("tcc_campaign_id", campaignId);
    pushExtended("tcc_ad_id", adId);
    // Reuse the existing governed latest-touch fields. First-touch fields remain write-once.
    for (const key of ["utm_source", "utm_medium", "utm_campaign"]) {
      pushExtended(`tcc_latest_${key}`, cleanToken(utms[key], 200));
    }

    const pagePath = servicePage || "/contact";
    // Preserve attribution supplied with the inquiry in the form page context.
    // Only allowlisted tracking parameters are forwarded; never arbitrary URL query data.
    const pageUri = new URL(pagePath, "https://thompsoncollective.co");
    for (const [key, value] of Object.entries({ gclid, campaign_id: campaignId, ad_id: adId })) {
      if (value) pageUri.searchParams.set(key, value);
    }
    for (const key of UTM_KEYS) {
      const value = cleanToken(utms[key], 200);
      if (value) pageUri.searchParams.set(key, value);
    }
    const hubspotContext = {
      pageName: subject === "Agency brief" ? "Agency brief | Thompson & Co Collective" : "Thompson & Co Collective",
      pageUri: pageUri.toString(),
    };
    const hubspotCookie = getCookie(request, "hubspotutk");
    const visitorIp = request.headers.get("CF-Connecting-IP") || "";

    if (optional && hubspotCookie) {
      hubspotContext.hutk = hubspotCookie;
    }

    if (optional && visitorIp) {
      hubspotContext.ipAddress = visitorIp;
    }

    const submit = (submittedFields) =>
      fetch(HUBSPOT_SUBMIT_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          submittedAt: String(Date.now()),
          fields: submittedFields,
          context: hubspotContext,
        }),
      });

    let mappingStatus = "full";
    let hubspotResponse = await submit([...fields, ...extendedFields]);

    if (hubspotResponse.status === 400 && extendedFields.length > 0) {
      // Never lose the inquiry because a qualification property is missing in HubSpot.
      console.error("HubSpot rejected extended fields; retrying with core fields", {
        status: hubspotResponse.status,
        fieldNames: extendedFields.map((field) => field.name),
      });
      const preserved = extendedFields.map((field) => `${field.name}: ${field.value}`).join("\n");
      const fallbackFields = fields.filter((field) => field.name !== "message");
      fallbackFields.push({
        objectTypeId: "0-1",
        name: "message",
        value: `${brief}\n[Qualification data: HubSpot mapping incomplete]\n${preserved}`.slice(0, 5000),
      });
      mappingStatus = "message_fallback";
      hubspotResponse = await submit(fallbackFields);
      if (hubspotResponse.ok) {
        console.error("HubSpot accepted fallback; qualification properties need mapping", {
          fieldNames: extendedFields.map((field) => field.name),
        });
      }
    }

    if (!hubspotResponse.ok) {
      // Log only validation metadata; never log submitted names, emails, or message text.
      let diagnostics = {};
      try {
        const errorBody = await hubspotResponse.json();
        diagnostics = {
          category: errorBody.category || null,
          errorType: errorBody.errorType || null,
          errors: Array.isArray(errorBody.errors)
            ? errorBody.errors.map((item) => ({
                errorType: item.errorType || null,
                fieldName: item.fieldName || item.name || null,
                // REQUIRED_FIELD messages identify schema fields; strip any email-like strings.
                detail: item.errorType === "REQUIRED_FIELD"
                  ? String(item.message || "").replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\\.[A-Z]{2,}/gi, "[redacted]").slice(0, 300)
                  : null,
              }))
            : [],
        };
      } catch {
        diagnostics = { parseError: true };
      }
      console.error("HubSpot form submission failed", {
        status: hubspotResponse.status,
        ...diagnostics,
      });
      return jsonResponse({
        error: "The form could not be submitted.",
        ...(new URL(request.url).hostname.endsWith(".tcc-site-dv9.pages.dev") ? { providerStatus: hubspotResponse.status } : {}),
      }, 502);
    }

    console.log("HubSpot contact form accepted", { status: hubspotResponse.status });
    return jsonResponse({ ok: true, mappingStatus });
  } catch (error) {
    console.error("Contact form handler failed", {
      message: error instanceof Error ? error.message : "Unknown error",
    });
    return jsonResponse({ error: "The form could not be submitted." }, 500);
  }
}

export function onRequest() {
  return jsonResponse({ error: "Method not allowed." }, 405);
}
