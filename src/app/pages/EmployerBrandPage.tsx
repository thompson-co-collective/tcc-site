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
  serviceSchema,
  useHashScroll,
  useJsonLd,
} from "../components/ServicePageKit";

const DESCRIPTION =
  "Employer brand and EVP consulting that tests what you promise candidates against what they experience, before any rebrand, messaging or activation.";

export default function EmployerBrandPage() {
  useHashScroll();
  const structured = useJsonLd(serviceSchema("/employer-brand", "Employer Brand & EVP Consulting", DESCRIPTION, "Employer brand consulting"));

  return (
    <main id="main-content">
      {structured}
      <ServiceHero
        breadcrumb="Employer Brand & Candidate Experience"
        eyebrow="Employer Brand"
        title="Employer brand and EVP consulting grounded in evidence."
        lead="Understand where your employer promise and the candidate experience diverge. Validate what is credible before you invest in a rebrand, new messaging or activation."
        audience="For CHROs, talent acquisition and employer brand leaders at mid-market and enterprise employers."
      />

      <Section>
        <SignalsBlock
          eyebrow="When to call us"
          heading="Your employer promise has to survive the candidate experience."
          body="Candidates now check what you say against reviews, AI answers, recruiters and their first weeks on the job. When those sources disagree, a sharper tagline won't fix it. We find where the promise holds, where it doesn't, and what can be proven, then decide what to change."
          signals={[
            "Your EVP was written by leadership and never tested with employees or candidates.",
            "Offer declines or early attrition point back to something the brand promised.",
            "Search results, AI answers and review sites describe you differently than you describe yourself.",
            "A rebrand is planned, and nobody can yet say which claims will hold up.",
          ]}
        />
      </Section>

      <Section tone="dark">
        <IpPanel
          eyebrow="How we diagnose it"
          heading="We test every employer claim before it goes to market."
          body="Most employer brand work starts with creative. Ours starts by checking whether the promise is true, for whom and where. Three pieces of TCC methodology do that work."
          items={[
            {
              name: "Message-Reality Drift",
              text: "The gap between what the job ad, recruiter and careers site say and what candidates actually find. We map where it appears and where it costs you applicants and accepted offers.",
            },
            {
              name: "Truth Tiers",
              text: "Every claim is rated: current truth (verified today), commitment (in progress and timeboxed) or aspiration (not yet reliable as a promise). Only current truths are stated as fact.",
            },
            {
              name: "Proof Gate",
              text: "A claim moves from draft to market only with an evidence packet, a review and an approval, plus a set date to refresh it. That keeps the brand defensible after launch.",
            },
          ]}
        />
      </Section>

      <Section>
        <Eyebrow>What we deliver</Eyebrow>
        <H2 className="max-w-3xl">Start with the diagnosis. Scope the rest around what it finds.</H2>
        <Body className="max-w-3xl mb-12">
          The Attraction Diagnostic is the usual first step, though it isn't a prerequisite. If you already know the
          work, we scope it directly.
        </Body>
        <OfferGrid
          offers={[
            {
              tag: "Entry offer",
              name: "Attraction Diagnostic, employer brand lens",
              text: "A two-to-three-week evidence review of your employer promise, candidate experience and the claims you make in market.",
              scope: "Claim map with truth tiers, evidence inventory, candidate journey friction map and a prioritized plan.",
            },
            {
              name: "EVP and messaging",
              text: "Research with employees and candidates, turned into an EVP your leaders believe, candidates can verify and recruiters can repeat.",
              scope: "Research, EVP pillars with proof points, messaging architecture by audience, job ad standards.",
            },
            {
              name: "Activation and governance",
              text: "Carry the EVP into the places candidates judge you: careers content, job ads, review platforms and each step from apply to offer.",
              scope: "Activation plan, content and job ad governance, review platform response standards, refresh cadence.",
            },
          ]}
        />
      </Section>

      <Section tone="surface">
        <Eyebrow>Evidence</Eyebrow>
        <H2 className="max-w-3xl">Method you can inspect.</H2>
        <Body className="max-w-3xl mb-10">
          We separate proof of method from proof of results, and we label each. The case below is founder work completed
          at a prior agency.
        </Body>
        <ProofGrid
          items={[
            {
              label: "Founder case · prior agency work · anonymized",
              title: "Repositioning a Fortune 50 retailer as a technology employer",
              text: "For a new Charlotte technology hub, technical candidates saw a retailer, not a tech employer. The work began with market evidence: a snapshot of 117 employers competing for software engineers, 26 for data scientists and 20 for UX/UI talent. Focus groups and market research shaped a four-pillar associate value proposition, followed by a six-market launch plan with separate awareness and conversion scorecards.",
              caveat: "The launch plan was a proposal (about $239K); this case reports planning and method, not hiring outcomes.",
              link: { href: "https://candice.thompsoncollective.co/tech-hub/", text: "Read the full case" },
            },
            {
              label: "Practitioner experience",
              title: "Built inside enterprise employer brand programs",
              text: "TCC's founder spent more than 13 years in recruitment marketing and employer brand, most recently leading client strategy for Fortune 50 and Fortune 500 retail and supply chain employers, with seven direct reports and matrixed delivery teams.",
              link: { href: "/about", text: "About the collective" },
            },
          ]}
        />
      </Section>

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
                  q: "Do you produce creative?",
                  a: "Yes. Specialists from the collective produce careers content, social creative and campaign assets, held to the EVP and its evidence. If you already have a creative agency, we brief and govern its work instead.",
                },
                {
                  q: "Will you replace our agency?",
                  a: "Usually not. We often work alongside agencies, giving them a tested EVP and clear claim standards so their work lands on proof rather than aspiration.",
                },
                {
                  q: "How long does EVP work take?",
                  a: "It depends on how much research already exists and how many audiences you hire for. We scope it after the diagnostic or our first conversation, with milestones stated up front.",
                },
                {
                  q: "What does the first step cost?",
                  a: "The first conversation is free. The Attraction Diagnostic is a fixed-scope paid engagement, priced once we understand your role families and access.",
                },
              ]}
            />
            <p className="mt-8" style={{ fontFamily: "var(--font-sans)", fontSize: "0.9375rem", color: "#4B5563" }}>
              Related:{" "}
              <Link to="/insights/why-employer-brands-fail" className="underline text-[#0E5A6A]">
                Why employer brands fail
              </Link>
              {" · "}
              <Link to="/recruitment-marketing" className="underline text-[#0E5A6A]">
                Recruitment marketing consulting
              </Link>
            </p>
          </div>
        </div>
      </Section>

      <ServiceInquiry
        servicePage="/employer-brand"
        intro="Tell us what you're promising candidates and where you suspect it doesn't hold. We’ll use that context to decide whether a diagnostic, EVP work or nothing at all is the right next step."
      />
    </main>
  );
}
