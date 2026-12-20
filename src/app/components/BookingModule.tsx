import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { trackEvent } from "../lib/analytics";
import {
  COMPANY_SIZE_OPTIONS,
  ROLE_OPTIONS,
  TIMELINE_OPTIONS,
  SERVICE_INTEREST_OPTIONS,
  PAGE_SERVICE_INTEREST,
  CALENDLY_URL,
  calendarRoute,
  calendlyEmbedUrl,
  persistClickIds,
  readAttribution,
  type Option,
  type ServicePage,
} from "../lib/leadCapture";

type Status = "form" | "submitting" | "calendar" | "partner" | "error";

interface BookingModuleProps {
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

/**
 * Shared booking module: a short qualifying form, then the 20-minute clarity call
 * calendar inline. Used on /capabilities and every service page (anchor: #book).
 */
export function BookingModule({ servicePage, intro }: BookingModuleProps) {
  const impliedInterest = PAGE_SERVICE_INTEREST[servicePage];
  const [status, setStatus] = useState<Status>("form");
  const [started, setStarted] = useState(false);
  const [values, setValues] = useState({
    name: "",
    email: "",
    company: "",
    companySize: "",
    role: "",
    timeline: "",
    needHelp: impliedInterest || "",
    message: "",
    website: "",
  });
  const bookedRef = useRef(false);

  useEffect(() => {
    persistClickIds();
  }, []);

  // Calendly posts scheduling events from its iframe; no Calendly script is loaded.
  useEffect(() => {
    if (status !== "calendar") return;
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== "https://calendly.com") return;
      const data = event.data as { event?: string } | undefined;
      if (data?.event === "calendly.event_scheduled" && !bookedRef.current) {
        bookedRef.current = true;
        trackEvent("clarity_call_booked", {
          form_location: servicePage,
          company_size_band: values.companySize,
          role: values.role,
        });
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [status, servicePage, values.companySize, values.role]);

  const set = (key: keyof typeof values) => (value: string) => {
    if (!started) {
      setStarted(true);
      trackEvent("contact_form_started", { form_location: servicePage });
    }
    setValues((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus("submitting");
    const { gclid, campaign_id, ad_id, utms } = readAttribution();

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, servicePage, gclid, campaignId: campaign_id, adId: ad_id, utms }),
      });
      if (!response.ok) throw new Error("submit failed");

      // No personal data goes to analytics: bands and page only.
      trackEvent("contact_form_submitted", {
        event_category: "Form",
        event_label: "Booking module",
        form_location: servicePage,
        company_size_band: values.companySize,
        role: values.role,
        timeline: values.timeline,
      });
      setStatus(calendarRoute(values.role));
    } catch {
      setStatus("error");
    }
  };

  return (
    <section id="book" className="py-20 md:py-28" style={{ backgroundColor: "#F8F9FA" }}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-5 gap-12 lg:gap-16">
        <div className="lg:col-span-2">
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
            Clarity call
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
            Book a 20-minute clarity call.
          </h2>
          <p className="mb-8" style={{ fontFamily: "var(--font-sans)", fontSize: "1rem", lineHeight: 1.65, color: "#4B5563" }}>
            {intro ||
              "Tell us where things stand. We'll use the call to understand the problem and tell you plainly whether we're the right fit."}
          </p>
          <ul className="space-y-4" style={{ fontFamily: "var(--font-sans)", fontSize: "0.9375rem", lineHeight: 1.6, color: "#4B5563" }}>
            <li className="flex gap-3">
              <span aria-hidden="true" style={{ color: "#117C92" }}>—</span>
              <span>Twenty minutes with a senior practitioner. No sales pitch.</span>
            </li>
            <li className="flex gap-3">
              <span aria-hidden="true" style={{ color: "#117C92" }}>—</span>
              <span>Pick a time right after the form, or we reply within one business day.</span>
            </li>
            <li className="flex gap-3">
              <span aria-hidden="true" style={{ color: "#117C92" }}>—</span>
              <span>
                Not ready to talk?{" "}
                <Link
                  to="/talent-attraction-baseline"
                  className="underline text-[#0E5A6A] hover:text-[#117C92]"
                  data-cta-label="get_your_baseline"
                  data-cta-destination="/talent-attraction-baseline"
                  data-cta-type="secondary"
                  data-cta-location="booking_module"
                >
                  Get your baseline
                </Link>{" "}
                first.
              </span>
            </li>
          </ul>
        </div>

        <div
          className="lg:col-span-3 bg-white p-6 sm:p-8"
          style={{ borderTop: "3px solid #117C92", borderRadius: "9px", boxShadow: "0 1px 3px rgba(10,18,32,0.06)" }}
        >
          {(status === "form" || status === "submitting" || status === "error") && (
            <form onSubmit={handleSubmit} className="space-y-5" noValidate={false}>
              {/* Honeypot */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="booking-website">Website</label>
                <input
                  id="booking-website"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={values.website}
                  onChange={(event) => setValues((current) => ({ ...current, website: event.target.value }))}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="booking-name" style={labelStyle}>Name</label>
                  <input id="booking-name" name="name" required autoComplete="name" maxLength={150}
                    value={values.name} onChange={(event) => set("name")(event.target.value)} className={fieldClass} />
                </div>
                <div>
                  <label htmlFor="booking-email" style={labelStyle}>Work email</label>
                  <input id="booking-email" name="email" type="email" required autoComplete="email" maxLength={254}
                    value={values.email} onChange={(event) => set("email")(event.target.value)} className={fieldClass} />
                </div>
                <div>
                  <label htmlFor="booking-company" style={labelStyle}>Company</label>
                  <input id="booking-company" name="company" required autoComplete="organization" maxLength={200}
                    value={values.company} onChange={(event) => set("company")(event.target.value)} className={fieldClass} />
                </div>
                <SelectField id="booking-size" label="Company size" options={COMPANY_SIZE_OPTIONS}
                  value={values.companySize} onChange={set("companySize")} />
                <SelectField id="booking-role" label="Your role" options={ROLE_OPTIONS}
                  value={values.role} onChange={set("role")} />
                <SelectField id="booking-timeline" label="Timeline" options={TIMELINE_OPTIONS}
                  value={values.timeline} onChange={set("timeline")} />
              </div>

              {!impliedInterest && (
                <SelectField id="booking-interest" label="What would you like to discuss?" options={SERVICE_INTEREST_OPTIONS}
                  value={values.needHelp} onChange={set("needHelp")} />
              )}

              <div>
                <label htmlFor="booking-message" style={labelStyle}>
                  What needs solving? <span className="font-normal text-gray-500">(optional)</span>
                </label>
                <textarea id="booking-message" name="message" rows={3} maxLength={4000}
                  value={values.message} onChange={(event) => set("message")(event.target.value)} className={fieldClass} />
              </div>

              {status === "error" && (
                <p role="alert" className="text-sm" style={{ color: "#9F1239", fontFamily: "var(--font-sans)" }}>
                  The form didn't go through. Try again, or{" "}
                  <a href={CALENDLY_URL} target="_blank" rel="noopener noreferrer" className="underline">
                    book the call directly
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
                data-cta-label="schedule_clarity_call"
                data-cta-destination="calendly_inline"
                data-cta-type="primary"
                data-cta-location="booking_module"
              >
                {status === "submitting" ? "Sending…" : "Continue to scheduling"}
              </button>
              <p className="text-xs text-gray-500" style={{ fontFamily: "var(--font-sans)" }}>
                Your information is handled in accordance with our{" "}
                <Link to="/privacy" className="underline">privacy policy</Link>.
              </p>
            </form>
          )}

          {status === "calendar" && (
            <div>
              <p className="mb-4" style={{ fontFamily: "var(--font-sans)", fontSize: "1rem", color: "#0A1220" }} aria-live="polite">
                Thank you, {values.name.split(" ")[0] || "and welcome"}. Pick a time for your 20-minute clarity call.
              </p>
              <iframe
                title="Schedule a 20-minute clarity call"
                src={calendlyEmbedUrl(values.name, values.email)}
                className="w-full"
                style={{ height: "700px", border: 0 }}
              />
            </div>
          )}

          {status === "partner" && (
            <div aria-live="polite" style={{ fontFamily: "var(--font-sans)", color: "#0A1220" }}>
              <h3 className="mb-3" style={{ fontFamily: "var(--font-serif)", fontSize: "1.5rem", fontWeight: 600 }}>
                Thanks — we'll reply within one business day.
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
