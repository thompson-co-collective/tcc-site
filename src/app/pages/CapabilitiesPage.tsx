import { ConnectLink } from "../components/SiteDialogs";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { ServiceInquiry } from "../components/ServiceInquiry";
import {
  Body,
  Eyebrow,
  H2,
  INK,
  BODY,
  TEAL,
  TEAL_DEEP,
  Section,
  ServiceHero,
  useHashScroll,
} from "../components/ServicePageKit";

const SERVICE_AREAS = [
  {
    id: "employer-brand-evp",
    legacyId: "candidate-experience",
    name: "Employer Brand",
    covers: "EVP, positioning, messaging and candidate experience",
    text: "What you promise candidates, tested against what they experience, so every claim can be defended.",
    to: "/employer-brand",
    linkText: "Employer brand and EVP consulting",
  },
  {
    id: "recruitment-marketing",
    name: "Talent Attraction",
    covers: "Recruitment marketing, campaigns and media governance",
    text: "How you reach the right candidates, with spend judged on qualified candidates and hires rather than applications alone.",
    to: "/recruitment-marketing",
    linkText: "Recruitment marketing consulting",
  },
  {
    id: "technology-analytics-card",
    name: "Technology & Analytics",
    covers: "Attribution, intelligence and performance measurement",
    text: "What you can prove: tracking and reporting that connect investment to hiring outcomes.",
    to: "/technology-analytics",
    linkText: "Technology and analytics consulting",
  },
];

const SYSTEM = [
  { name: "Service areas", text: "Employer Brand, Talent Attraction, Technology & Analytics" },
  { name: "Connecting capabilities", text: "Recruitment marketing and media" },
  { name: "Signals", text: "Candidate behavior and funnel performance" },
  { name: "Evidence", text: "What the signals show, measured against a baseline" },
  { name: "Better decisions", text: "Where to invest, what to fix, what to stop" },
];

const ENTRY_POINTS = [
  { name: "Talent Attraction Baseline", cost: "Free · 15 questions", text: "An Alignment Profile across five dimensions, with your first 30 days.", to: "/talent-attraction-baseline", cta: "Get your baseline" },
  { name: "First conversation", cost: "Free", text: "A conversation with a senior practitioner about the problem and the right next step.", to: "/contact", cta: "Connect" },
  { name: "Attraction Diagnostic", cost: "Paid · 2–3 weeks", text: "An evidence review of your promise, channels and candidate journey, with a prioritized plan.", to: "/attraction-diagnostic", cta: "About the diagnostic" },
  { name: "Scoped engagement", cost: "Project · Interim · Fractional", text: "Strategy and execution, scoped to the problem and staffed with senior practitioners.", to: "/fractional", cta: "Engagement models" },
];

function EntryLink({ to, children }: { to: string; children: string }) {
  const className = "inline-flex items-center gap-1 underline text-[#0E5A6A] hover:text-[#117C92]";
  const style = { fontFamily: "var(--font-sans)", fontSize: "0.9375rem", fontWeight: 500 };
  return to === "/contact" ? (
    <ConnectLink placement="entry_points" className={className} style={style}>{children}</ConnectLink>
  ) : (
    <Link to={to} className={className} style={style}>
      {children}
    </Link>
  );
}

export default function CapabilitiesPage() {
  useHashScroll();

  return (
    <main id="main-content">
      <ServiceHero
        eyebrow="Services"
        title="Employer brand, talent attraction and analytics. Built as one system."
        lead="We connect what you promise candidates, how you reach them and what you can prove, from first search to accepted offer."
        audience="Senior-led consulting for CHROs, talent acquisition and employer brand leaders."
      />

      {/* Service areas */}
      <Section>
        <Eyebrow>Service areas</Eyebrow>
        <H2 className="max-w-3xl">Three service areas. One connected talent system.</H2>
        <Body className="max-w-3xl mb-12">
          Each area can be engaged on its own. Each works better when it shares evidence with the other two.
        </Body>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {SERVICE_AREAS.map((area) => (
            <article
              key={area.name}
              id={area.id}
              className="p-8 flex flex-col"
              style={{ backgroundColor: "#F8F9FA", borderTop: `3px solid ${TEAL}`, borderRadius: "9px", scrollMarginTop: "96px" }}
            >
              {area.legacyId && <span id={area.legacyId} aria-hidden="true" />}
              <h3 className="mb-2" style={{ fontFamily: "var(--font-serif)", fontSize: "1.625rem", fontWeight: 600, color: INK }}>
                {area.name}
              </h3>
              <p className="mb-5" style={{ fontFamily: "var(--font-sans)", fontSize: "0.875rem", fontWeight: 600, color: TEAL_DEEP }}>
                {area.covers}
              </p>
              <p className="mb-8" style={{ fontFamily: "var(--font-sans)", fontSize: "1rem", lineHeight: 1.65, color: BODY }}>
                {area.text}
              </p>
              <div className="mt-auto">
                {area.to.startsWith("#") ? (
                  <a href={area.to} className="inline-flex items-center gap-2 text-[#0E5A6A] hover:text-[#117C92]" style={{ fontFamily: "var(--font-sans)", fontWeight: 600 }}>
                    {area.linkText} <ArrowRight size={16} />
                  </a>
                ) : (
                  <Link to={area.to} className="inline-flex items-center gap-2 text-[#0E5A6A] hover:text-[#117C92]" style={{ fontFamily: "var(--font-sans)", fontWeight: 600 }}>
                    {area.linkText} <ArrowRight size={16} />
                  </Link>
                )}
              </div>
            </article>
          ))}
        </div>
      </Section>

      {/* How the system connects */}
      <Section tone="dark">
        <div className="mb-9 max-w-3xl text-white">
          <p className="text-lg">Fractional and interim leadership are ways to work across all three disciplines. If the brief is clear, we can scope it directly. The free Baseline and paid Diagnostic are optional.</p>
        </div>
        <Eyebrow light>How it connects</Eyebrow>
        <H2 light className="max-w-3xl">From services to decisions you can defend.</H2>
        <Body light className="max-w-3xl mb-12">
          Recruitment marketing and media connect the three service areas. Candidate behavior and funnel performance
          are the signals. Governance surrounds all of it, so evidence reaches the people making decisions.
        </Body>
        <ol className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {SYSTEM.map((step, index) => (
            <li key={step.name} className="relative pt-5" style={{ borderTop: "1px solid rgba(137,210,221,0.45)" }}>
              <h3 className="mb-2" style={{ fontFamily: "var(--font-serif)", fontSize: "1.1875rem", fontWeight: 600, color: "#FFFFFF" }}>
                {step.name}
              </h3>
              <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.875rem", lineHeight: 1.6, color: "rgba(255,255,255,0.75)" }}>{step.text}</p>
              {index < SYSTEM.length - 1 && (
                <ArrowRight aria-hidden="true" size={16} className="hidden md:block absolute -right-3 -top-2" style={{ color: "#89D2DD" }} />
              )}
            </li>
          ))}
        </ol>
      </Section>

      {/* Technology & Analytics */}
      <Section id="technology-analytics">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
          <div>
            <Eyebrow>Technology & Analytics</Eyebrow>
            <H2>The evidence layer under the other two.</H2>
            <Body>
              Employer brand and recruitment marketing decisions are only as good as the data behind them. We set up the
              tracking and reporting that show where candidates come from, where they drop and what turns into a hire,
              then report it in a form leadership can act on.
            </Body>
          </div>
          <ul className="flex flex-col justify-center">
            {[
              { name: "Source and attribution", text: "Source-to-hire tracking and attribution definitions your finance team will accept." },
              { name: "Funnel analytics", text: "Conversion by stage, time to decision and offer acceptance, measured against a baseline." },
              { name: "AI and search visibility", text: "What search engines and AI assistants are assembling about you as an employer." },
            ].map((item) => (
              <li key={item.name} className="py-5" style={{ borderTop: "1px solid #E5E7EB" }}>
                <h3 className="mb-1" style={{ fontFamily: "var(--font-sans)", fontSize: "1rem", fontWeight: 600, color: INK }}>{item.name}</h3>
                <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.9375rem", lineHeight: 1.6, color: BODY }}>{item.text}</p>
              </li>
            ))}
            <li className="pt-5" style={{ borderTop: "1px solid #E5E7EB" }}>
              <Link to="/technology-analytics" className="inline-flex items-center gap-2 text-[#0E5A6A] hover:text-[#117C92]" style={{ fontFamily: "var(--font-sans)", fontWeight: 600 }}>
                Technology and analytics consulting <ArrowRight size={16} />
              </Link>
            </li>
          </ul>
        </div>
      </Section>

      {/* Ways to start */}
      <Section tone="surface">
        <Eyebrow>Ways to start</Eyebrow>
        <H2 className="max-w-3xl">Start wherever fits. None of these is a prerequisite.</H2>
        <Body className="max-w-3xl mb-12">
          Some teams want a quick read first. Others already know the work and want it scoped. A leadership gap that
          can't wait can go straight to a fractional or interim conversation.
        </Body>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {ENTRY_POINTS.map((entry) => (
            <article key={entry.name} className="p-6 bg-white flex flex-col" style={{ border: "1px solid #E5E7EB", borderRadius: "9px" }}>
              <p className="mb-3" style={{ fontFamily: "var(--font-sans)", fontSize: "0.75rem", fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: TEAL_DEEP }}>
                {entry.cost}
              </p>
              <h3 className="mb-3" style={{ fontFamily: "var(--font-serif)", fontSize: "1.3125rem", fontWeight: 600, color: INK }}>
                {entry.name}
              </h3>
              <p className="mb-6" style={{ fontFamily: "var(--font-sans)", fontSize: "0.9375rem", lineHeight: 1.6, color: BODY }}>
                {entry.text}
              </p>
              <div className="mt-auto">
                <EntryLink to={entry.to}>{entry.cta}</EntryLink>
              </div>
            </article>
          ))}
        </div>
      </Section>

      {/* Methodology and proof */}
      <Section>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
          <div>
            <Eyebrow>Our methodology</Eyebrow>
            <H2>Every claim earns its place.</H2>
            <Body className="mb-6">
              Message-Reality Drift names the gap between what employers say and what candidates find. Truth Tiers rate
              each claim by the evidence behind it. The Proof Gate keeps unproven claims out of market. The same
              standard applies to our own work.
            </Body>
            <Link to="/our-approach" className="underline text-[#0E5A6A] hover:text-[#117C92]" style={{ fontFamily: "var(--font-sans)" }}>
              How we work
            </Link>
          </div>
          <div>
            <Eyebrow>Experience</Eyebrow>
            <H2>Senior practitioners, assembled for the problem.</H2>
            <Body className="mb-6">
              TCC's founder brings more than 13 years in recruitment marketing and employer brand, including client
              strategy for Fortune 50 and Fortune 500 employers. Each engagement is staffed with senior practitioners
              chosen for that problem.
            </Body>
            <Link to="/about" className="underline text-[#0E5A6A] hover:text-[#117C92]" style={{ fontFamily: "var(--font-sans)" }}>
              About the collective
            </Link>
          </div>
        </div>
      </Section>

      <Section tone="surface">
        <H2>How we can work together</H2>
        <div className="grid md:grid-cols-2 gap-8 mt-8">
          {[
            ["Defined project", "You need a media review, a campaign strategy or a career site assessment. We agree on scope, delivery dates and who takes over."],
            ["Fractional leadership", "You need recurring ownership. We lead strategy, investment decisions, vendor governance and reporting on an agreed schedule."],
            ["Interim leadership", "A vacancy or transition needs day-to-day coverage. We keep work moving and document decisions for the incoming lead."],
            ["Strategic advisory", "You want independent judgment on a technology purchase, proposed investment or change to your operating model."]
          ].map(([title,copy])=><div className="border-t border-[#117C92] pt-4" key={title}><h3 className="text-xl mb-3" style={{fontFamily:"var(--font-serif)"}}>{title}</h3><p>{copy}</p></div>)}
        </div>
      </Section>
      <ServiceInquiry servicePage="/capabilities" />
    </main>
  );
}
