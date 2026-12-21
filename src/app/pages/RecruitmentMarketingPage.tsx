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
import { recruitmentMarketingInsight } from "../seo/recruitmentMarketingInsight";

const DESCRIPTION =
  "Recruitment marketing consulting built around hiring outcomes: media strategy, vendor governance and measurement that shows where spend is working before you add budget.";

export default function RecruitmentMarketingPage() {
  useHashScroll();
  const structured = useJsonLd(
    serviceSchema("/recruitment-marketing", "Recruitment Marketing Consulting", DESCRIPTION, "Recruitment marketing consulting"),
  );

  return (
    <main id="main-content">
      {structured}
      <ServiceHero
        breadcrumb="Recruitment Marketing & Talent Attraction"
        eyebrow="Talent Attraction"
        title={
          <>
            Recruitment marketing built around hiring outcomes.
            <span className="block mt-3 text-white/70" style={{ fontSize: "0.6em", fontWeight: 400 }}>
              Media spend you can defend.
            </span>
          </>
        }
        lead="Identify where recruitment investment is working, where evidence is missing and what needs to change before you add budget."
        audience="For VPs of talent acquisition, CHROs and TA operations leaders at mid-market and enterprise employers."
      />

      <Section>
        <SignalsBlock
          eyebrow="When to call us"
          heading="More applicants is not the same as better hiring."
          body="When applications rise and hires don't, adding budget is rarely the first answer. We look at media, job content, the apply experience and measurement together, because the leak is usually where those meet."
          signals={[
            "Media spend keeps growing, and nobody can show which of it produces hires.",
            "Application volume looks healthy while qualified candidates and starts stay flat.",
            "Vendors and job boards renew on habit, not on performance.",
            "Job ads don't convert, or don't sound like the employer brand.",
          ]}
        />
      </Section>

      <Section tone="surface">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-12 items-start">
          <div className="lg:col-span-3">
            <Eyebrow>Our measurement philosophy</Eyebrow>
            <H2>Measure to hires, not just applies.</H2>
            <Body className="mb-5">
              Cost per application rewards volume. It can make a channel look efficient while it fills the funnel with
              people who never reach an interview. We judge channels and vendors on qualified candidates, hires and
              starts by source, and we set investment by that evidence.
            </Body>
            <Body>
              How far that measurement reaches depends on your ATS, your data and your integrations. Where the evidence
              stops, we say so, and we make closing that gap part of the plan.
            </Body>
          </div>
          <aside className="lg:col-span-2 p-7 bg-white" style={{ borderTop: `3px solid ${TEAL}`, borderRadius: "9px" }}>
            <p className="mb-3" style={{ fontFamily: "var(--font-sans)", fontSize: "0.75rem", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: TEAL }}>
              From the Insights library
            </p>
            <h3 className="mb-3" style={{ fontFamily: "var(--font-serif)", fontSize: "1.25rem", fontWeight: 600, lineHeight: 1.35, color: INK }}>
              {recruitmentMarketingInsight.headline}
            </h3>
            <p className="mb-4" style={{ fontFamily: "var(--font-sans)", fontSize: "0.9375rem", lineHeight: 1.6, color: BODY }}>
              {recruitmentMarketingInsight.summary}
            </p>
            <Link to={recruitmentMarketingInsight.path} className="underline text-[#0E5A6A] hover:text-[#117C92]" style={{ fontFamily: "var(--font-sans)", fontSize: "0.9375rem" }}>
              Read the article
            </Link>
          </aside>
        </div>
      </Section>

      <Section tone="dark">
        <IpPanel
          eyebrow="What we look for"
          heading="Two patterns we look for first."
          body="Both come from the TCC framework behind the Talent Attraction Baseline and the Attraction Diagnostic. Each has a different first move."
          items={[
            {
              name: "Spending Without Sight",
              text: "Media investment is active, but decisions about it aren't validated against performance. The first move is measurement, before any reallocation.",
            },
            {
              name: "Amplifying an Unproven Story",
              text: "Reach is strong, but the employer proposition behind it is weak or untested. More media spends faster on a message candidates won't trust. Fix the promise first.",
            },
            {
              name: "How we find them",
              text: "A channel reality check is part of every diagnostic: where spend and effort are going, set against what is producing qualified movement through the funnel.",
            },
          ]}
        />
      </Section>

      <Section>
        <Eyebrow>What we deliver</Eyebrow>
        <H2 className="max-w-3xl">Strategy, execution and oversight, scoped to what the evidence shows.</H2>
        <Body className="max-w-3xl mb-12">
          Start with a diagnostic, or bring a defined campaign or governance need and we'll scope it directly.
        </Body>
        <OfferGrid
          offers={[
            {
              tag: "Entry offer",
              name: "Attraction Diagnostic, media and performance lens",
              text: "A two-to-three-week review of where spend goes, what it produces and where the funnel leaks after the click.",
              scope: "Channel reality check, funnel baseline, candidate journey friction map and a prioritized plan.",
            },
            {
              name: "Campaign strategy and execution",
              text: "Attraction campaigns built around your hiring priorities and judged on the benchmarks set at the start.",
              scope: "Audience strategy, channel plan, job content, launch and review cadence.",
            },
            {
              name: "Media and vendor governance",
              text: "Senior oversight of your agencies, job boards and platforms, so budget follows performance rather than contract renewals.",
              scope: "Investment reviews, vendor scorecards, reallocation recommendations.",
            },
            {
              name: "Source-to-hire measurement",
              text: "The Technology & Analytics side of the work: tracking that connects spend to qualified candidates, hires and starts.",
              scope: "Source tracking, funnel reporting, attribution definitions your finance team will accept.",
            },
          ]}
        />
      </Section>

      <Section tone="surface">
        <Eyebrow>Evidence</Eyebrow>
        <H2 className="max-w-3xl">The experience behind the approach.</H2>
        <Body className="max-w-3xl mb-10">
          Both items below come from the founder's prior agency-side work. They show the scale and method behind our
          approach, not TCC-managed client spend.
        </Body>
        <ProofGrid
          items={[
            {
              label: "Practitioner experience",
              title: "A $16.3M annual recruitment media portfolio",
              text: "TCC's founder managed a $16.3M annual recruitment media portfolio in a prior agency-side role. That responsibility shapes how we approach investment governance and attribution.",
              link: { href: "/about", text: "About the collective" },
            },
            {
              label: "Founder case · prior agency work · anonymized",
              title: "Separate scorecards for awareness and response",
              text: "For a Fortune 50 retailer's technology hub launch, the media plan split budget between awareness and direct response, and judged each against its own scorecard, so awareness media was never graded as if it were an application campaign.",
              caveat: "Planning and measurement design; the case reports no hiring outcomes.",
              link: { href: "https://candice.thompsoncollective.co/tech-hub/", text: "Read the full case" },
            },
          ]}
        />
      </Section>
      <WorkExhibit type="media" />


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
                  q: "Will you replace our agency?",
                  a: "Not necessarily. Much of our work is governance: setting the measures, reviewing performance and holding agencies and vendors to them. Where execution support is needed, we scope it.",
                },
                {
                  q: "Do you need access to our ATS?",
                  a: "To measure to hires, we need source and stage data, either read-only access or regular exports. Without it, we measure as far as the data allows and show where the evidence stops.",
                },
                {
                  q: "What if our data is a mess?",
                  a: "That is common, and it is where the diagnostic starts. Establishing a usable baseline is often the first deliverable.",
                },
                {
                  q: "What does the first step cost?",
                  a: "The first conversation is free. The Attraction Diagnostic is a fixed-scope paid engagement, priced once we understand your role families, channels and data access.",
                },
              ]}
            />
            <p className="mt-8" style={{ fontFamily: "var(--font-sans)", fontSize: "0.9375rem", color: "#4B5563" }}>
              Related:{" "}
              <Link to="/insights/job-board-strategy" className="underline text-[#0E5A6A]">
                The quiet collapse of job board strategy
              </Link>
              {" · "}
              <Link to="/employer-brand" className="underline text-[#0E5A6A]">
                Employer brand and EVP consulting
              </Link>
            </p>
          </div>
        </div>
      </Section>

      <ServiceInquiry
        servicePage="/recruitment-marketing"
        intro="Bring what you know about your spend and your hires, even if it's incomplete. We’ll use that context to find where the evidence is thinnest and what to look at first."
      />
    </main>
  );
}
