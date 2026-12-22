import { previewReceipt } from "../lib/previewReceipt";
import { optionalTracking } from "../lib/leadCapture";
import { useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { trackEvent } from "../lib/analytics";
import {
  COMPANY_SIZE_OPTIONS,
  ROLE_OPTIONS,
  TIMELINE_OPTIONS,
  SERVICE_INTEREST_OPTIONS,
  PAGE_SERVICE_INTEREST,
  readAttribution,
  type Option,
  type ServicePage,
} from "../lib/leadCapture";

type Status = "form" | "submitting" | "sent" | "partner" | "error";

interface ServiceInquiryProps {
  servicePage: ServicePage;
  /** Optional page-specific line under the heading. */
  intro?: string;
}

const labelStyle = {
  fontFamily: "var(--font-sans)",
  fontSize: "0.875rem",
  fontWeight: 600,
  color: "#0A1220",
} as const;

const fieldClass =
  "mt-2 w-full rounded border border-gray-300 bg-white px-4 py-3 text-[0.9375rem] text-[#0A1220] focus:border-[#117C92] focus:outline-none focus:ring-2 focus:ring-[#117C92]/30";

function SelectField({
  id,
  label,
  options,
  value,
  onChange,
}: {
  id: string;
  label: string;
  options: Option[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label htmlFor={id} style={labelStyle}>
        {label}
      </label>
      <select
        id={id}
        name={id}
        required
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={fieldClass}
        style={{ fontFamily: "var(--font-sans)" }}
      >
        <option value="">Select</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export function ServiceInquiry({ servicePage, intro }: ServiceInquiryProps) {
  const partner = servicePage === "/partner";
  const diagnostic = servicePage === "/attraction-diagnostic";
  const impliedInterest = PAGE_SERVICE_INTEREST[servicePage];
  const [status, setStatus] = useState<Status>("form");
  const [diagnosticCode, setDiagnosticCode] = useState("");
  const pending = useRef(false);
  const [started, setStarted] = useState(false);
  const [values, setValues] = useState({
    name: "",
    email: "",
    company: "",
    companySize: "",
    role: partner ? "agency-consultant" : "",
    timeline: "",
    needHelp: impliedInterest || "",
    message: "",
    website: "",
  });
  const set = (key: keyof typeof values) => (value: string) => {
    if (!started) {
      setStarted(true);
      trackEvent("contact_form_started", { form_location: servicePage });
    }
    setValues((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending.current || values.website) return;
    pending.current = true;
    let mappingStatus: string;
    setDiagnosticCode(previewReceipt());
    setStatus("submitting");
    try {
      const { gclid, campaign_id, ad_id, utms } = readAttribution();
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ optionalTracking: optionalTracking(), ...values, servicePage, gclid, campaignId: campaign_id, adId: ad_id, utms }),
      });
      const receipt = await response.json().catch(() => null);
      setDiagnosticCode(previewReceipt(response.status, receipt));
      if (!response.ok || receipt?.ok !== true) throw new Error("submit failed");
      mappingStatus = receipt.mappingStatus;
    } catch {
      pending.current = false;
      setStatus("error");
      trackEvent("contact_form_failed", { form_location: servicePage });
      return;
    }

    // Analytics failures must never prompt a second submission after acceptance.
    setStatus(!partner && values.role === "agency-consultant" ? "partner" : "sent");
    // No personal data goes to analytics: bands and page only.
    trackEvent("contact_form_submitted", {
      event_category: "Form",
      event_label: partner ? "Partner brief" : diagnostic ? "Attraction Diagnostic" : "Service inquiry",
      inquiry_type: partner || (servicePage === "/contact" && values.role === "agency-consultant") ? "partner" : diagnostic ? "diagnostic" : "employer",
      service_page: servicePage, service_interest: values.needHelp,
      mapping_status: mappingStatus,
      form_location: servicePage,
      company_size_band: values.companySize,
      role: values.role,
      timeline: values.timeline,
    });
  };

  return (
    <section id="inquiry" className="py-20 md:py-28" style={{ backgroundColor: "#F8F9FA" }}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-5 gap-12 lg:gap-16">
        <div className="lg:col-span-2 min-w-0">
          <p
            className="mb-4"
            style={{
              fontFamily: "var(--font-sans)",
              fontSize: "0.8125rem",
              fontWeight: 600,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              color: "#117C92",
            }}
          >
            Connect
          </p>
          <h2
            className="mb-5"
            style={{
              fontFamily: "var(--font-serif)",
              fontSize: "clamp(1.75rem, 3vw, 2.25rem)",
              fontWeight: 600,
              lineHeight: 1.25,
              color: "#0A1220",
            }}
          >
            {partner ? "Discuss a client brief" : diagnostic ? "Discuss the Diagnostic" : "Where do you need support?"}
          </h2>
          <p className="mb-8" style={{ fontFamily: "var(--font-sans)", fontSize: "1rem", lineHeight: 1.65, color: "#4B5563" }}>
            {intro ||
              "Tell us what’s happening in your hiring process and what you’d like to change."}
          </p>
          <ul className="space-y-4" style={{ fontFamily: "var(--font-sans)", fontSize: "0.9375rem", lineHeight: 1.6, color: "#4B5563" }}>
            <li className="flex gap-3">
              <span aria-hidden="true" style={{ color: "#117C92" }}>—</span>
              <span>A senior practitioner will review your inquiry.</span>
            </li>
            <li className="flex gap-3">
              <span aria-hidden="true" style={{ color: "#117C92" }}>—</span>
              <span>{partner || values.role === "agency-consultant" ? "We’ll follow up with you directly by email." : "Expect a reply within one business day."}</span>
            </li>
            <li><a href="mailto:hello@thompsoncollective.co" className="underline text-[#0E5A6A] break-all" onClick={() => trackEvent("email_click", {form_location: servicePage})}>hello@thompsoncollective.co</a></li>
          </ul>
        </div>

        <div
          className="lg:col-span-3 min-w-0 bg-white p-6 sm:p-8"
          style={{ borderTop: "3px solid #117C92", borderRadius: "9px", boxShadow: "0 1px 3px rgba(10,18,32,0.06)" }}
        >
          {diagnosticCode && status !== "submitting" && <p className="mb-3 text-xs text-slate-600">Preview QA · {diagnosticCode}</p>}
          {(status === "form" || status === "submitting" || status === "error") && (
            <form id="contact-form" onSubmit={handleSubmit} className="space-y-5" noValidate={false}>
              {/* Honeypot */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="inquiry-website">Website</label>
                <input
                  id="inquiry-website"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={values.website}
                  onChange={(event) => setValues((current) => ({ ...current, website: event.target.value }))}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="inquiry-name" style={labelStyle}>Name</label>
                  <input id="inquiry-name" name="name" required autoComplete="name" maxLength={150}
                    value={values.name} onChange={(event) => set("name")(event.target.value)} className={fieldClass} />
                </div>
                <div>
                  <label htmlFor="inquiry-email" style={labelStyle}>Work email</label>
                  <input id="inquiry-email" name="email" type="email" required autoComplete="email" maxLength={254}
                    value={values.email} onChange={(event) => set("email")(event.target.value)} className={fieldClass} />
                </div>
                <div>
                  <label htmlFor="inquiry-company" style={labelStyle}>Company</label>
                  <input id="inquiry-company" name="company" required autoComplete="organization" maxLength={200}
                    value={values.company} onChange={(event) => set("company")(event.target.value)} className={fieldClass} />
                </div>
                <SelectField id="inquiry-size" label="Company size" options={COMPANY_SIZE_OPTIONS}
                  value={values.companySize} onChange={set("companySize")} />
                <SelectField id="inquiry-role" label="Your role" options={ROLE_OPTIONS}
                  value={values.role} onChange={set("role")} />
                <SelectField id="inquiry-timeline" label="Timeline" options={TIMELINE_OPTIONS}
                  value={values.timeline} onChange={set("timeline")} />
              </div>

              {!impliedInterest && (
                <SelectField id="inquiry-interest" label="What would you like to discuss?" options={SERVICE_INTEREST_OPTIONS}
                  value={values.needHelp} onChange={set("needHelp")} />
              )}

              <div>
                <label htmlFor="inquiry-message" style={labelStyle}>
                  {partner ? "Brief, client visibility and timing" : diagnostic ? "What decision should the Diagnostic inform?" : "What needs solving?"} <span className="font-normal text-gray-500">(optional)</span>
                </label>
                <textarea id="inquiry-message" name="message" rows={3} maxLength={4000}
                  value={values.message} onChange={(event) => set("message")(event.target.value)} className={fieldClass} />
              </div>

              {status === "error" && (
                <p role="alert" className="text-sm" style={{ color: "#9F1239", fontFamily: "var(--font-sans)" }}>
                  The form didn't go through. Try again, or{" "}
                  <a href="mailto:hello@thompsoncollective.co" className="underline">
                    email us
                  </a>
                  .
                </p>
              )}

              <button
                type="submit"
                disabled={status === "submitting"}
                className="w-full rounded text-white transition-opacity disabled:opacity-60"
                style={{
                  minHeight: "56px",
                  fontFamily: "var(--font-sans)",
                  fontSize: "1.0625rem",
                  fontWeight: 600,
                  background: "linear-gradient(180deg, #117C92, #0E5A6A)",
                }}
                data-cta-label="send_inquiry"
                data-cta-destination="/api/contact"
                data-cta-type="primary"
                data-cta-location="service_inquiry"
              >
                {status === "submitting" ? "Sending…" : partner ? "Send client brief" : "Send inquiry"}
              </button>
              <p className="text-xs text-gray-500" style={{ fontFamily: "var(--font-sans)" }}>
                We use HubSpot to manage your inquiry. See our{" "}
                <Link to="/privacy" className="underline">privacy policy</Link>.
              </p>
            </form>
          )}

          {status === "sent" && (
            <p role="status" className="text-lg font-medium text-[#0A1220]">
              {partner ? "We received your brief. We’ll follow up with you directly by email." : "Thank you for reaching out. We’ll reply within one business day."}
            </p>
          )}

          {status === "partner" && (
            <div aria-live="polite" style={{ fontFamily: "var(--font-sans)", color: "#0A1220" }}>
              <h3 className="mb-3" style={{ fontFamily: "var(--font-serif)", fontSize: "1.5rem", fontWeight: 600 }}>
                We received your inquiry. We’ll follow up with you directly by email.
              </h3>
              <p className="mb-4" style={{ color: "#4B5563", lineHeight: 1.65 }}>
                Agencies and consultants work with us through our partner program, which is set up for referrals and
                shared delivery.
              </p>
              <Link to="/partner" className="underline text-[#0E5A6A]">
                See how agency partnerships work
              </Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
