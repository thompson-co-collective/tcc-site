// Preview QA exposes only status codes and governed mapping states, never form values.
export function previewReceipt(http?: number, result?: {mappingStatus?: string; providerStatus?: number; issues?: string[]}) {
  if (typeof window === "undefined" || !window.location.hostname.endsWith(".tcc-site-dv9.pages.dev")) return "";
  const status = http ? "HTTP " + http : "No HTTP response";
  const mapping = result?.mappingStatus;
  return [
    status,
    http && !result ? "No JSON receipt" : "",
    result?.providerStatus ? "CRM " + result.providerStatus : "",
    Array.isArray(result?.issues) ? result.issues.join(" → ") : "",
    mapping && ["full", "message_fallback", "qualification_only", "assessment_without_attribution"].includes(mapping) ? mapping : "",
  ].filter(Boolean).join(" · ");
}
