// Verified against HubSpot contact enumerations 2026-12-21. Keep historical UI keys.
export const companyBands = new Map([
  ["under-200", "under-200"], ["200-500", "200–500"], ["501-2000", "501–2,000"],
  ["2001-5000", "2,001–5,000"], ["5001-plus", "5,001 plus"],
]);

// Keep submitted values, raw messages and provider payloads out of logs and receipts.
const schemaKeys = /\b(?:firstname|lastname|email|company|name|message|phone|service_need|audit_score|audit_maturity_band|tcc_role|tcc_company_size|tcc_project_timeline|tcc_service_interest|tcc_baseline_score_pct|tcc_baseline_version|tcc_baseline_band|tcc_baseline_assessment_id|tcc_google_click_id|tcc_campaign_id|tcc_ad_id|tcc_latest_utm_source|tcc_latest_utm_medium|tcc_latest_utm_campaign|pageUri|hutk|ipAddress|submittedAt|legalConsentOptions)\b/g;
export async function validationSummary(response) {
  try {
    const data = await response.json();
    const errors = Array.isArray(data.errors) && data.errors.length ? data.errors : [data];
    return [...new Set(errors.slice(0, 10).map(item => {
      const type = item.errorType || data.category || "REJECTED";
      const code = /^[A-Z][A-Z_]{1,60}$/.test(type) ? type : "REJECTED";
      const fields = [item.fieldName, item.name, item.message].join(" ").match(schemaKeys) || [];
      return [code, ...new Set(fields)].join(" ");
    }))].join(", ");
  } catch {
    return "NO_VALIDATION_DETAILS";
  }
}

// Removing fields cannot repair a required field, invalid identity or CAPTCHA setting.
export function terminalValidation(issue) {
  return /\b(FORM_HAS_RECAPTCHA_ENABLED|REQUIRED_FIELD|INVALID_EMAIL|BLOCKED_EMAIL|FORM_NOT_FOUND|FORM_CLOSED)\b/.test(issue);
}
