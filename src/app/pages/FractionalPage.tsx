import { Link } from "react-router-dom";
import { ServiceInquiry } from "../components/ServiceInquiry";
import {
  Body,
  Eyebrow,
  FaqList,
  H2,
  HowWeWorkLine,
  IpPanel,
  ProofGrid,
  Section,
  ServiceHero,
  SignalsBlock,
  INK,
  BODY,
  TEAL,
  serviceSchema,
  useHashScroll,
  useJsonLd,
} from "../components/ServicePageKit";

const DESCRIPTION =
  "Fractional, interim and project-based employer brand and recruitment marketing leadership: senior ownership embedded in your team without a permanent hire.";

const MODELS = [
  {
    name: "Project-based",
    need: "A defined initiative or launch",
    scope: "Deliverables and milestones",
    commitment: "Set by the project",
    commercial: "Scoped project fee",
    completion: "Acceptance and handoff",
  },
  {
    name: "Interim",
    need: "A temporary gap in ownership",
    scope: "Operational responsibilities of the role",
    commitment: "A defined transition period",
    commercial: "Time-based engagement",
    completion: "Transition and documentation",
  },
  {
    name: "Fractional",
    need: "Recurring senior expertise",
    scope: "An agreed strategic and execution remit",
    commitment: "A recurring allocation",
    commercial: "Monthly commitment",
    completion: "Periodic scope and performance review",
  },
];

const ROWS: { key: keyof (typeof MODELS)[number]; label: string }[] = [
  { key: "need", label: "Best when you have" },
  { key: "scope", label: "Scope" },
  { key: "commitment", label: "Commitment" },
  { key: "commercial", label: "Commercial model" },
  { key: "completion", label: "How it ends" },
];

const STEPS = [
  { name: "First conversation", text: "We discuss the leadership gap, your priorities and what can’t wait." },
  { name: "Scoping conversation", text: "We agree the remit, who we report to and how success will be judged." },
  { name: "Written scope", text: "Responsibilities, cadence, success measures and a start date, in one document." },
  { name: "Embedded start", text: "We join your operating rhythm with your team, agencies and vendors." },
];

export default function FractionalPage() {
  useHashScroll();
  const structured = useJsonLd(
    serviceSchema(
      "/fractional",
      "Fractional & Interim Employer Brand and Recruitment Marketing Leadership",
      DESCRIPTION,
      "Fractional talent marketing leadership",
    ),
  );

  return (
    <main id="main-content">
      {structured}
      <ServiceHero
        breadcrumb="Fractional & Interim Leadership"
        eyebrow="Engagement model"
        title="Fractional employer brand and recruitment marketing leadership."
        lead="Senior ownership when your priorities can't wait for a permanent hire. Embedded expertise for leadership gaps, critical initiatives and ongoing execution."
        audience="Project-based · Interim · Fractional. Across Employer Brand, Talent Attraction and Technology & Analytics."
      />

      <Section>
        <SignalsBlock
          eyebrow="Who it's for"
          heading="When the work needs an owner before you can hire one."
          body="CHROs and talent acquisition leaders bring us in when employer brand or recruitment marketing has no senior owner, or when a priority needs more senior capacity than the team has. We add that capacity without adding another layer of management."
          signals={[
            "Your employer brand or recruitment marketing lead has left, and the search will take months.",
            "A launch, new location or hiring surge is coming with no senior owner.",
            "Headcount for a full-time role isn't approved, but the work is.",
            "Agencies and vendors need one accountable person on your side.",
          ]}
        />
      </Section>

      <Section tone="dark">
        <IpPanel
          eyebrow="The gap it closes"
          heading="Capability without an owner doesn't last."
          body="The Talent Attraction Baseline asks whether one named person owns employer brand and recruitment marketing, with a budget they control. When the answer is no, two patterns from the TCC framework tend to follow."
          items={[
            {
              name: "Fragile Ownership",
              text: "The employer brand is strong, but nobody owns it with authority and budget. What has been built may not survive the next reorganization.",
            },
            {
              name: "Foundation First",
              text: "Direction and accountability need attention before any downstream investment in media or content will pay off.",
            },
            {
              name: "What we provide",
              text: "A named, senior owner for the remit you define, working inside your team for as long as the gap or the priority lasts.",
            },
          ]}
        />
      </Section>

      <Section>
        <Eyebrow>Engagement models</Eyebrow>
        <H2 className="max-w-3xl">Three ways to engage. Choose by the need, not the label.</H2>
        <Body className="max-w-3xl mb-12">
          Each model can cover employer brand, talent attraction or analytics work. The scope is written down before we
          start, whichever you choose.
        </Body>

        {/* Desktop: comparison table */}
        <div className="hidden md:block overflow-hidden" style={{ border: "1px solid #E5E7EB", borderRadius: "9px" }}>
          <table className="w-full" style={{ fontFamily: "var(--font-sans)", fontSize: "0.9375rem", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ backgroundColor: "#F8F9FA" }}>
                <th scope="col" className="text-left p-5" style={{ width: "22%" }}>
                  <span className="sr-only">Attribute</span>
                </th>
                {MODELS.map((model) => (
                  <th key={model.name} scope="col" className="text-left p-5" style={{ borderTop: `3px solid ${TEAL}` }}>
                    <span style={{ fontFamily: "var(--font-serif)", fontSize: "1.3125rem", fontWeight: 600, color: INK }}>{model.name}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROWS.map((row) => (
                <tr key={row.key} style={{ borderTop: "1px solid #E5E7EB" }}>
                  <th scope="row" className="text-left p-5 align-top" style={{ fontWeight: 600, color: INK }}>
                    {row.label}
                  </th>
                  {MODELS.map((model) => (
                    <td key={model.name} className="p-5 align-top" style={{ color: BODY, lineHeight: 1.6 }}>
                      {model[row.key]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile: one card per model */}
        <div className="md:hidden space-y-6">
          {MODELS.map((model) => (
            <article key={model.name} className="p-6" style={{ backgroundColor: "#F8F9FA", borderTop: `3px solid ${TEAL}`, borderRadius: "9px" }}>
              <h3 className="mb-4" style={{ fontFamily: "var(--font-serif)", fontSize: "1.375rem", fontWeight: 600, color: INK }}>{model.name}</h3>
              <dl className="space-y-3" style={{ fontFamily: "var(--font-sans)", fontSize: "0.9375rem" }}>
                {ROWS.map((row) => (
                  <div key={row.key}>
                    <dt style={{ fontWeight: 600, color: INK }}>{row.label}</dt>
                    <dd style={{ color: BODY }}>{model[row.key]}</dd>
                  </div>
                ))}
              </dl>
            </article>
          ))}
        </div>
      </Section>

      <Section tone="surface">
        <Eyebrow>How it starts</Eyebrow>
        <H2 className="max-w-3xl">A written scope before day one.</H2>
        <Body className="max-w-3xl mb-12">
          We commit to a start date in the scope, once we understand the remit. We don't promise one before that.
        </Body>
        <ol className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {STEPS.map((step, index) => (
            <li key={step.name} className="pt-5" style={{ borderTop: `2px solid ${TEAL}` }}>
              <p className="mb-2" style={{ fontFamily: "var(--font-sans)", fontSize: "0.8125rem", fontWeight: 600, color: TEAL }}>
                Step {index + 1}
              </p>
              <h3 className="mb-2" style={{ fontFamily: "var(--font-serif)", fontSize: "1.25rem", fontWeight: 600, color: INK }}>
                {step.name}
              </h3>
              <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.9375rem", lineHeight: 1.6, color: BODY }}>{step.text}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section>
        <Eyebrow>Evidence</Eyebrow>
        <H2 className="max-w-3xl">Leadership experience inside enterprise programs.</H2>
        <Body className="max-w-3xl mb-10">
          Fractional work depends on judgment more than output. This is the experience behind it.
        </Body>
        <ProofGrid
          items={[
            {
              label: "Practitioner experience",
              title: "Led enterprise programs from inside the work",
              text: "TCC's founder led client strategy in recruitment marketing and employer brand for Fortune 50 and Fortune 500 retail and supply chain employers, managing seven direct reports and matrixed delivery teams, after more than a decade in recruitment marketing.",
              link: { href: "/about", text: "About the collective" },
            },
            {
              label: "The collective model",
              title: "Senior practitioners, assembled for the remit",
              text: "Rather than staffing a junior team, we assemble senior practitioners around the problem: one accountable lead, with specialists in media, analytics or creative brought in only when the scope calls for them.",
              link: { href: "/our-approach", text: "How we work" },
            },
          ]}
        />
      </Section>

      <Section tone="surface">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div>
            <Eyebrow>Questions</Eyebrow>
            <H2>Before we talk.</H2>
            <HowWeWorkLine />
          </div>
          <div className="lg:col-span-2">
            <FaqList
              items={[
                {
                  q: "Do we need a diagnostic first?",
                  a: "No. If the need is clear and urgent, we scope the fractional, interim or project engagement directly. The Attraction Diagnostic is an option, not a prerequisite.",
                },
                {
                  q: "Will you work alongside our agencies and vendors?",
                  a: "Yes. If it's in scope, the fractional or interim lead owns those relationships on your behalf, with clear accountability for each.",
                },
                {
                  q: "What happens when the engagement ends?",
                  a: "That depends on the model: project work ends with acceptance and handoff, interim with transition and documentation, and fractional with regular scope and performance reviews that decide whether it continues.",
                },
                {
                  q: "Is this only for large employers?",
                  a: "We work mainly with mid-market and enterprise talent teams, but fast-growing smaller employers with an urgent gap can be a strong fit. We’ll discuss fit in our first conversation.",
                },
              ]}
            />
            <p className="mt-8" style={{ fontFamily: "var(--font-sans)", fontSize: "0.9375rem", color: "#4B5563" }}>
              Related:{" "}
              <Link to="/employer-brand" className="underline text-[#0E5A6A]">Employer brand consulting</Link>
              {" · "}
              <Link to="/recruitment-marketing" className="underline text-[#0E5A6A]">Recruitment marketing consulting</Link>
            </p>
          </div>
        </div>
      </Section>

      <ServiceInquiry
        servicePage="/fractional"
        intro="Tell us what's uncovered and what can't wait. We’ll use that context to decide whether project, interim or fractional support fits, and what a first scope would include."
      />
    </main>
  );
}
