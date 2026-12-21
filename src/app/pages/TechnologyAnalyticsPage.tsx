import { WorkExhibit } from "../components/WorkExhibit";
import { Link } from "react-router-dom";
import { ServiceInquiry } from "../components/ServiceInquiry";
import {
  Body,
  Eyebrow,
  FaqList,
  H2,
  HowWeWorkLine,
  IpPanel,
  OfferGrid,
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
  "Talent acquisition technology and analytics consulting: source-to-hire measurement, recruitment tech stack reviews and AI search visibility, connected to hiring outcomes.";

const CHAIN = [
  { name: "Media and channels", text: "Where the candidate came from" },
  { name: "Careers site", text: "What they saw and did" },
  { name: "CRM and ATS", text: "How far they progressed" },
  { name: "Hire and start", text: "What the investment produced" },
];

export default function TechnologyAnalyticsPage() {
  useHashScroll();
  const structured = useJsonLd(
    serviceSchema(
      "/technology-analytics",
      "Talent Acquisition Technology & Analytics Consulting",
      DESCRIPTION,
      "Recruitment analytics consulting",
    ),
  );

  return (
    <main id="main-content">
      {structured}
      <ServiceHero
        breadcrumb="Recruitment Technology & Analytics"
        eyebrow="Technology & Analytics"
        title={
          <>
            Talent acquisition technology and analytics, connected to hiring outcomes.
            <span className="block mt-3 text-white/70" style={{ fontSize: "0.6em", fontWeight: 400 }}>
              Evidence your leadership can act on.
            </span>
          </>
        }
        lead="Connect your media, careers site, CRM and ATS data so you can see where candidates come from, where they drop and what turns into a hire."
        audience="For VPs of talent acquisition, TA operations and HR technology leaders at mid-market and enterprise employers."
      />

      <Section>
        <SignalsBlock
          eyebrow="When to call us"
          heading="When there is more data than evidence."
          body="The tools are in place: an ATS, a CRM, a careers site, job distribution and analytics. What's missing is the thread between them. Without it, every budget conversation falls back on application counts and vendor reports."
          signals={[
            "Dashboards report applications and clicks, but not hires or starts by source.",
            "ATS source fields are full of catch-alls such as \"Job board\" or \"Other.\"",
            "Several tools overlap, and nobody can say which ones earn their cost.",
            "Search results and AI assistants describe your jobs and employer brand inaccurately.",
          ]}
        />
      </Section>

      <Section tone="surface">
        <Eyebrow>What connected measurement looks like</Eyebrow>
        <H2 className="max-w-3xl">One thread from first click to first day.</H2>
        <Body className="max-w-3xl mb-12">
          Each system records part of the candidate's path. We define how they connect, so a hire can be traced back to
          the channel, the content and the investment that produced it, as far as your data allows.
        </Body>
        <ol className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {CHAIN.map((step, index) => (
            <li key={step.name} className="relative p-6 bg-white" style={{ borderTop: `3px solid ${TEAL}`, borderRadius: "9px" }}>
              <h3 className="mb-2" style={{ fontFamily: "var(--font-serif)", fontSize: "1.25rem", fontWeight: 600, color: INK }}>
                {step.name}
              </h3>
              <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.9375rem", lineHeight: 1.6, color: BODY }}>{step.text}</p>
              {index < CHAIN.length - 1 && (
                <span aria-hidden="true" className="hidden md:block absolute top-1/2 -right-3 -translate-y-1/2" style={{ color: TEAL, fontSize: "1.25rem" }}>
                  →
                </span>
              )}
            </li>
          ))}
        </ol>
      </Section>

      <Section tone="dark">
        <IpPanel
          eyebrow="What we look for"
          heading="Data without a decision is overhead."
          body="Two patterns from the TCC framework behind the Talent Attraction Baseline describe what happens when measurement and action come apart."
          items={[
            {
              name: "Spending Without Sight",
              text: "Media investment is active, but the decisions about it aren't validated against performance. The first move is measurement, before any reallocation.",
            },
            {
              name: "Intelligence Without Activation",
              text: "The data exists, but nobody owns turning it into coordinated action. The first move is ownership and a review cadence, not another dashboard.",
            },
            {
              name: "Evidence by design",
              text: "One of our operating principles: measurement is designed into the work at the start, so results are judged against a baseline rather than reconstructed afterward.",
            },
          ]}
        />
      </Section>

      <Section>
        <Eyebrow>What we deliver</Eyebrow>
        <H2 className="max-w-3xl">Measurement, technology and visibility, scoped to the gaps.</H2>
        <div className="max-w-3xl mb-12 pl-6" style={{ borderLeft: `3px solid ${TEAL}` }}>
          <h3 className="mb-3" style={{ fontFamily: "var(--font-serif)", fontSize: "1.375rem", fontWeight: 600, color: INK }}>
            Vendor-agnostic. Evidence-led.
          </h3>
          <Body className="mb-4">
            Technology should serve your talent strategy, not dictate it. Our vendor-agnostic approach allows us to
            evaluate, recommend, integrate and optimize technology based on your business requirements, existing
            infrastructure and long-term objectives.
          </Body>
          <Body>
            We work alongside internal teams, technology providers and specialist partners to build solutions that fit
            your organization.
          </Body>
        </div>
        <OfferGrid
          offers={[
            {
              tag: "Entry offer",
              name: "Attraction Diagnostic, measurement lens",
              text: "A two-to-three-week review of what your systems capture today, where the trail breaks and what it would take to measure to hires.",
              scope: "Metrics baseline, data-flow gaps, channel reality check and a prioritized plan.",
            },
            {
              name: "Source-to-hire measurement",
              text: "The tracking, definitions and reporting that connect investment to qualified candidates, hires and starts.",
              scope: "Source and UTM standards, attribution definitions, funnel reporting and a review cadence.",
            },
            {
              name: "Talent tech stack review",
              text: "A practical look at the tools across your careers site, CRM, ATS, distribution and analytics: what each does, where they overlap and what goes unmeasured.",
              scope: "Tool inventory, data-flow map, overlap and gap findings, and recommendations for your vendors.",
            },
            {
              name: "AI and search visibility",
              text: "How search engines and AI assistants represent your jobs and your employer brand, and what to change so they get it right.",
              scope: "Visibility audit, job content and structured data guidance, and monitoring.",
            },
          ]}
        />
      </Section>

      <Section tone="surface">
        <Eyebrow>Evidence</Eyebrow>
        <H2 className="max-w-3xl">The experience behind the approach.</H2>
        <Body className="max-w-3xl mb-10">
          Both items describe the founder's credentials and prior agency-side work, not TCC client outcomes.
        </Body>
        <ProofGrid
          items={[
            {
              label: "Practitioner credentials",
              title: "Expertise across strategy, technology and measurement.",
              text: "TCC founder Candice Thompson brings more than 13 years of recruitment marketing and employer brand experience, supported by professional certifications in Google Analytics, Google Ads Search and HubSpot Revenue Operations.",
              link: { href: "/about", text: "About the collective →" },
            },
            {
              label: "Practitioner experience · prior agency work",
              title: "Measurement aligned to business objectives.",
              text: "For a Fortune 50 retailer's technology hub launch, separate awareness and conversion scorecards established a measurement framework aligned to distinct campaign objectives.",
              link: { href: "https://candice.thompsoncollective.co/tech-hub/", text: "Explore the approach →" },
            },
          ]}
        />
      </Section>
      <WorkExhibit type="attribution" />


      <Section>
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
                  q: "Can you help us select or implement recruitment technology?",
                  a: "Yes. We support technology evaluation, selection, integration planning, implementation and ongoing optimization. Our vendor-agnostic approach prioritizes the right solution for your organization, whether that involves your existing platforms, new technology or specialist partners.",
                },
                {
                  q: "Do you need access to our ATS and CRM?",
                  a: "Read-only access or regular exports are usually enough to start. Where tagging or configuration changes are needed, your team or vendor makes them with our specification.",
                },
                {
                  q: "Is this people analytics?",
                  a: "Our focus is talent attraction: from first impression to accepted offer and start. Workforce and retention analytics after hire are outside our scope.",
                },
                {
                  q: "What does the first step cost?",
                  a: "The first conversation is free. The Attraction Diagnostic is a fixed-scope paid engagement, priced once we understand your systems, data access and priority roles.",
                },
              ]}
            />
            <p className="mt-8" style={{ fontFamily: "var(--font-sans)", fontSize: "0.9375rem", color: "#4B5563" }}>
              Related:{" "}
              <Link to="/recruitment-marketing" className="underline text-[#0E5A6A]">
                Recruitment marketing consulting
              </Link>
              {" · "}
              <Link to="/insights/ai-search-optimization" className="underline text-[#0E5A6A]">
                Optimizing for AI search
              </Link>
            </p>
          </div>
        </div>
      </Section>

      <ServiceInquiry
        servicePage="/technology-analytics"
        intro="Tell us which systems you run and what you can't currently answer about your hiring. We’ll use that context to find where the measurement trail breaks first."
      />
    </main>
  );
}
