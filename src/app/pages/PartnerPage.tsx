import { ServiceInquiry } from "../components/ServiceInquiry";
import { Section, H2, Body, Eyebrow, HERO_BACKGROUND, FaqList } from "../components/ServicePageKit";
import { founder, founderBio } from "../lib/founder";
import { ConnectLink } from "../components/SiteDialogs";

const models = [
  ["Behind-the-scenes delivery", "We build a media recommendation, audit or reporting plan under your brand. Your team presents it and handles client communication."],
  ["Integrated specialist support", "We join account planning, work in your tools and own a defined part of delivery. Your account lead sets priorities and approves the work."],
  ["Named senior expertise", "Bring a specialist into a client workshop, investment review or leadership discussion. We agree on the remit and how you will introduce us in advance."],
];
const questions = [
  { q:"Who owns the client relationship?", a:"Your agency does. You decide who contacts the client, which meetings we attend and who approves recommendations." },
  { q:"Can you work in our existing systems?", a:"Yes. We agree on access, templates, review steps and reporting cadence with your team before starting." },
  { q:"Can you represent our agency?", a:"Yes. We can deliver under your brand or participate as an identified specialist. We settle introductions and communication boundaries before client contact." },
  { q:"How do you handle confidentiality?", a:"Start with an anonymized brief. Before exchanging sensitive material, we agree on confidentiality terms, permitted access, approved transfer methods and what happens to files at handoff." },
  { q:"Can we engage you for a project or recurring capacity?", a:"Both. A project has deliverables and an end date. For recurring work we agree on availability, decision rights, review dates and handoff responsibilities." },
  { q:"What do you need to assess availability?", a:"Share the discipline, first deadline, estimated workload, preferred level of client visibility and what your team will own. Leave out client names, candidate records and confidential documents." },
];
export default function PartnerPage() {
  return <main id="main-content">
    <section style={{background:HERO_BACKGROUND}} className="pt-36 pb-20 text-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Eyebrow light>For agencies &amp; consulting partners</Eyebrow>
        <h1 className="mt-5 max-w-3xl" style={{fontFamily:"var(--font-serif)",lineHeight:1.12,fontSize:"clamp(2.25rem,5vw,3.75rem)"}}>Your client relationship. Senior expertise where you need it.</h1>
        <p className="max-w-2xl text-lg mt-6">Bring us into a pitch, a recruitment media review or an account that needs more capacity. Your team sets the scope and decides how visible we are.</p>
        <ConnectLink placement="partner_hero" className="inline-block mt-8 rounded px-6 py-4 bg-white text-[#0E5A6A] font-semibold">Discuss a client brief</ConnectLink>
      </div>
    </section>
    <Section><H2>How would you like us to work with you?</H2>
      <div className="grid md:grid-cols-3 gap-8 mt-10">{models.map(([title,copy])=><div key={title} className="border-t border-[#117C92] pt-5">
        <h3 className="text-xl mb-3" style={{fontFamily:"var(--font-serif)"}}>{title}</h3><Body>{copy}</Body>
      </div>)}</div>
    </Section>
    <Section tone="surface"><div className="grid md:grid-cols-3 gap-10 items-center">
      <img src={founder.portrait} alt="Candice Thompson" loading="lazy" width="720" height="896" className="w-full max-w-xs rounded" />
      <div className="md:col-span-2"><Eyebrow>Prior agency experience</Eyebrow><H2>Who will review your brief?</H2>
      <Body>{founderBio}</Body><a href="/about#founder" className="underline text-[#0E5A6A] inline-block mt-5">Meet the founder</a></div>
    </div></Section>
    <Section><H2>Before you share a brief</H2><FaqList items={questions}/></Section>
    <ServiceInquiry servicePage="/partner" intro="Tell us what your team needs, the first deadline and whether you want us in front of the client. Please keep the brief anonymous." />
  </main>;
}
