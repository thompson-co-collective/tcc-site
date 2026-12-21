import { founder } from "../lib/founder";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { HOME_HERO } from "../seo/homeHero";
import { SITE_URL, ROUTE_SEO } from "../seo/routeSeo";
import { SiteLink } from "../components/SiteDialogs";

const faqs = [
  {
    "question": "What does Thompson & Co Collective do?",
    "answer": "Thompson & Co Collective is a senior-led talent attraction consultancy. We help talent acquisition and employer brand teams at mid-market and enterprise organizations align employer brand and candidate experience, recruitment marketing and media, and recruitment technology and analytics, through project, interim or fractional engagements."
  },
  {
    "question": "Can you work alongside our team or agency?",
    "answer": "Yes. We start by agreeing on who owns strategy, creative, media and reporting. We can lead a workstream, advise the people already responsible or provide specialist support directly to your agency."
  },
  {
    "question": "Can we start with a specific project?",
    "answer": "Yes. If you have a defined brief, we can agree on scope, milestones and a handoff directly. Examples include an EVP refresh, a launch media plan or an audit of source tracking."
  },
  {
    "question": "How do fractional and interim leadership differ?",
    "answer": "Fractional leadership provides recurring senior support on an agreed schedule. Interim leadership covers day-to-day responsibilities through a vacancy or transition, with a handoff to the incoming lead."
  },
  {
    "question": "Do we need an Attraction Diagnostic?",
    "answer": "No. If the brief is clear, we can scope the work directly. The free Talent Attraction Baseline gives you a self-assessment. The paid Attraction Diagnostic examines your actual materials, channels and candidate journey when the source of a problem is unclear."
  },
  {
    "question": "How are engagements priced?",
    "answer": "For a defined project, we agree on deliverables, milestones and a fee. Interim leadership is scoped to the responsibilities and transition period. Fractional support is based on the time and decisions you need someone to own each month."
  },
  {
    "question": "How will we measure progress?",
    "answer": "We establish a baseline by role, location or audience. A media review might compare cost per qualified applicant, interview progression and starts. For an employer brand launch, we would look first at reach and consideration among the people you need to hire."
  },
  {
    "question": "What stays with our team after launch?",
    "answer": "We agree on the handoff at the outset. Depending on the work, that can include a library of supported employer claims, channel decision rules or a reporting framework. Each needs a named owner and a date for review."
  },
  {
    "question": "What should I bring to our first conversation?",
    "answer": "Bring one decision you need to make and what prompted it. A hard-to-fill role, a budget question or a gap in leadership is enough to start. You can leave confidential data out of the first conversation."
  }
];

export default function HomePage() {
  return (
    <div className="tcc-home">
        <main id="main-content" tabIndex={-1}>
          {/* Prerendered structured data, derived from the same FAQ answers displayed below. */}
          <script type="application/ld+json" id="home-structured-data" dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "Organization",
                  "@id": `${SITE_URL}/#organization`,
                  name: "Thompson & Co Collective",
                  url: `${SITE_URL}/`,
                  logo: `${SITE_URL}/logo.png`,
                  description: ROUTE_SEO["/"].description,
                  founder: { "@type": "Person", name: "Candice Thompson" },
                  telephone: "+19804001254",
                  email: "hello@thompsoncollective.co",
                  sameAs: [
                    "https://linkedin.com/company/thompson-co-collective",
                    "https://instagram.com/thompsoncollective",
                    "https://facebook.com/thompsoncollective",
                    "https://youtube.com/@thompsoncollective",
                  ],
                },
                {
                  "@type": "WebSite",
                  "@id": `${SITE_URL}/#website`,
                  name: "Thompson & Co Collective",
                  url: `${SITE_URL}/`,
                  publisher: { "@id": `${SITE_URL}/#organization` },
                },
                {
                  "@type": "ImageObject",
                  "@id": `${SITE_URL}/#primaryimage`,
                  contentUrl: `${SITE_URL}${HOME_HERO.primaryImage}`,
                  width: HOME_HERO.desktop.width,
                  height: HOME_HERO.desktop.height,
                  caption: HOME_HERO.imageDescription,
                },
                {
                  "@type": ["WebPage", "FAQPage"],
                  "@id": `${SITE_URL}/#webpage`,
                  url: `${SITE_URL}/`,
                  name: ROUTE_SEO["/"].title,
                  description: ROUTE_SEO["/"].description,
                  isPartOf: { "@id": `${SITE_URL}/#website` },
                  about: { "@id": `${SITE_URL}/#organization` },
                  primaryImageOfPage: { "@id": `${SITE_URL}/#primaryimage` },
                  mainEntity: faqs.map((faq) => ({
                    "@type": "Question",
                    name: faq.question,
                    acceptedAnswer: { "@type": "Answer", text: faq.answer },
                  })),
                },
              ],
            }).replace(/</g, "\\u003c"),
          }} />
          <section id="talent-audit" className="hero midnight" aria-labelledby="home-hero-title">

            <picture className="tcc-home-hero__picture" aria-hidden="true">
              <source
                media={HOME_HERO.mobile.media}
                srcSet={HOME_HERO.mobile.srcSet}
                sizes={HOME_HERO.sizes}
                width={HOME_HERO.mobile.width}
                height={HOME_HERO.mobile.height}
                type="image/webp"
              />
              <img
                className="tcc-home-hero__image"
                src={HOME_HERO.desktop.src}
                srcSet={HOME_HERO.desktop.srcSet}
                sizes={HOME_HERO.sizes}
                width={HOME_HERO.desktop.width}
                height={HOME_HERO.desktop.height}
                alt=""
                loading="eager"
                decoding="async"
                {...{ fetchpriority: "high" }}
              />
            </picture>

            <div className="wrap">
              <div className="hero-text">
                <p className="label">Employer Brand &amp; Recruitment Marketing Consulting</p>
                <h1 id="home-hero-title">Talent. Brand. <br />Experience. <em>Aligned.</em></h1>
                <p className="intro">Our senior consultants help talent acquisition teams align employer brand, recruitment marketing and candidate experience, with the technology and measurement to understand what’s driving hires.</p>
                <div className="actions">
                  <SiteLink panel="contact" className="btn" placement="hero">Connect <span aria-hidden="true"><ArrowUpRight className="arrow" aria-hidden="true" /></span></SiteLink>
                  <SiteLink panel="baseline" className="btn outlined" placement="hero">Start the free Baseline <span aria-hidden="true"><ArrowRight className="arrow" aria-hidden="true" /></span></SiteLink>
                </div>
              </div>
            </div>
          </section>

          <section className="pad wrap" id="services">
            <p className="label">Our Services</p>
            <h2>Where does hiring lose momentum?</h2>
            <p className="lead">More applications won’t solve a credibility gap. A new careers site won’t fix a broken handoff.</p>
            <div className="cards">
              <SiteLink panel="employer-brand" className="card">
                <div className="icons">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/></svg><span aria-hidden="true"><ArrowUpRight className="arrow" aria-hidden="true" /></span>
                </div>
                <h3>Employer Brand &amp; Candidate Experience</h3>
                <p>Candidates hear one story and experience another when they apply.</p></SiteLink>
              <SiteLink panel="recruitment-marketing" className="card">
                <div className="icons">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".8" fill="currentColor"/></svg><span aria-hidden="true"><ArrowUpRight className="arrow" aria-hidden="true" /></span>
                </div>
                <h3>Recruitment Marketing &amp; Talent Attraction</h3>
                <p>Applications are coming in. Priority roles are still open.</p></SiteLink>
              <SiteLink panel="technology-analytics" className="card">
                <div className="icons">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg><span aria-hidden="true"><ArrowUpRight className="arrow" aria-hidden="true" /></span>
                </div>
                <h3>Recruitment Technology &amp; Analytics</h3>
                <p>Your media reports and ATS disagree about which sources led to hires.</p></SiteLink>
              <SiteLink panel="fractional" className="card">
                <div className="icons">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><circle cx="12" cy="7.5" r="3.5"/><path d="M5 20c.8-4 3.6-6 7-6s6.2 2 7 6"/></svg><span aria-hidden="true"><ArrowUpRight className="arrow" aria-hidden="true" /></span>
                </div>
                <h3>Fractional &amp; Interim Leadership</h3>
                <p>A vacancy or launch calls for someone senior to own the work.</p></SiteLink>
            </div>
            <p className="guide">Unsure where the problem starts?{" "}
              <SiteLink panel="diagnostic" className="link">Explore the Attraction Diagnostic <ArrowRight className="arrow" aria-hidden="true" /></SiteLink>
            </p>
          </section>

          <section className="pad midnight" id="work">
            <div className="wrap pair work">
              <div>
                <p className="label">Selected work &nbsp; / &nbsp; Technology hiring</p>
                <h2>They knew the retailer. <br />Did they see a future in tech there?</h2>
                <p className="lead">A Fortune 50 retailer was opening a technology hub. Engineers knew its stores. Research and employee focus groups helped the team explain the technology work behind them. The launch plan put awareness first.</p>
                <p className="credit">Prior agency work led by Candice Thompson.</p>
                <a className="link" href="https://candice.thompsoncollective.co/tech-hub/" target="_blank" rel="noopener noreferrer">Explore the technology hub case study <ArrowRight className="arrow" aria-hidden="true" /></a>
              </div>
              <figure className="chart">
                <h3>Proposed media allocation</h3>
                <p>Six launch markets</p>
                <div className="stats">
                  <div><b>80%</b>Employer <br />awareness
                  </div>
                  <div><b>20%</b>Direct <br />response
                  </div>
                </div>
                <div className="track" aria-hidden="true">
                </div>
                <figcaption>This was the recommended launch mix. Actual spend and hiring outcomes are unreported.</figcaption>
              </figure>
            </div>
          </section>

          <section className="pad wrap pair team" id="collective">
            <figure id="founder">
              <SiteLink panel="founder">
                <img loading="lazy" width="720" height="896" src={founder.portrait} alt="Candice Thompson, Founder and Principal Consultant, seated in a modern office wearing a tweed jacket" />
                <figcaption><b>Candice Thompson</b> Founder &amp; Principal Consultant</figcaption></SiteLink>
            </figure>
            <div>
              <p className="label">The Collective</p>
              <h2>Who leads the work?</h2>
              <p className="lead">Candice Thompson founded the Collective to give talent teams direct access to senior practitioners. We bring in independent specialists in employer brand, recruitment marketing and analytics as the work requires.</p>
              <dl>
                <div><dt>Project</dt><dd>A defined initiative with a clear handoff.</dd>
                </div>
                <div><dt>Interim</dt><dd>Day-to-day leadership through a transition.</dd>
                </div>
                <div><dt>Fractional</dt><dd>Ongoing senior ownership on a recurring schedule.</dd>
                </div>
                <div><dt>Advisory</dt><dd>Independent review of a technology choice, investment or operating plan.</dd></div>
              </dl>
              <SiteLink panel="fractional" className="link">Compare leadership options <ArrowRight className="arrow" aria-hidden="true" /></SiteLink>
            </div>
          </section>

          <section className="midnight experience">
            <div className="wrap">
              <h2 className="label">Founder experience in prior agency roles</h2>
              <div className="stats">
                <div><b>{founder.investment}</b>Annual recruitment <br />media managed
                </div>
                <div><b>{founder.reporting}</b>Reporting rows rebuilt <br />across 25 fields
                </div>
                <div><b>{founder.employers}</b>Retail and supply chain employers
                </div>
              </div>
            </div>
          </section>

          <section className="pad wrap pair agency" id="partners">
            <div>
              <p className="label">For agencies &amp; consulting partners</p>
              <h2>Bring senior expertise into the work you already own.</h2>
            </div>
            <div>
              <p className="lead">You retain the client relationship. We can work behind the scenes, alongside your account team or as a named specialist.</p>
              <SiteLink panel="partner" className="btn teal">Explore agency partnerships <span aria-hidden="true"><ArrowUpRight className="arrow" aria-hidden="true" /></span></SiteLink>
            </div>
          </section>

          <section className="pad wrap" id="approach">
            <p className="label">Our Approach</p>
            <h2>What can you stand behind?</h2>
            <div className="pair method">
              <div>
                <p className="quote">“Room to grow”</p>
                <p className="lead">Who has advanced, where and under what conditions?</p>
                <Link to="/our-approach#proof-standard" className="link">See our evidence standard <ArrowRight className="arrow" aria-hidden="true" /></Link>
              </div>
              <ol>
                <li>
                <h3>Discover</h3>Ask what advancement means for this role.</li>
                <li>
                <h3>Diagnose</h3>Check promotion records and eligibility.</li>
                <li>
                <h3>Activate</h3>Give recruiters a specific, supported example.</li>
                <li>
                <h3>Measure &amp; Optimize</h3>Review internal moves and candidate feedback.</li>
              </ol>
            </div>
          </section>

          <section className="pad" id="insights">
            <div className="wrap">
              <p className="label">Insights</p>
              <h2>The Collective POV</h2>
              <div className="pair articles">
                <Link to="/insights/recruitment-marketing-performance-beyond-cost-per-application" className="feature">
                  <img alt="" loading="lazy" width="800" height="284" src="/assets/home-v2/insight.svg"/>
                  <h3>Beyond Cost Per Application: Rethinking Recruitment Marketing Performance <ArrowUpRight className="arrow" aria-hidden="true" /></h3></Link>
                <div>
                  <Link to="/insights/why-employer-brands-fail">
                    <p className="label">Employer Brand</p>
                    <h3>Why Most Employer Brands Fail Before They Launch <ArrowUpRight className="arrow" aria-hidden="true" /></h3></Link>
                  <Link to="/insights/ai-search-optimization">
                    <p className="label">Technology &amp; Analytics</p>
                    <h3>Optimizing for AI Search: Answer Engine Optimization <ArrowUpRight className="arrow" aria-hidden="true" /></h3></Link>
                  <Link to="/insights" className="link">Explore all Insights <ArrowRight className="arrow" aria-hidden="true" /></Link>
                </div>
              </div>
            </div>
          </section>

          <section className="pad wrap pair faq" id="questions">
            <div id="faq">
              <p className="label">Common questions</p>
              <h2>Before <br /> we talk</h2>
            </div>
            <div>
              {faqs.map(({ question, answer }) => (
                <details key={question}>
                  <summary>{question}</summary>
                  <p>{answer.split(/(Talent Attraction Baseline|Attraction Diagnostic)/).map((part, i) => {
                    if (part === "Talent Attraction Baseline") return <SiteLink key={i} panel="baseline">{part}</SiteLink>;
                    if (part === "Attraction Diagnostic") return <SiteLink key={i} panel="diagnostic">{part}</SiteLink>;
                    return part;
                  })}</p>
                </details>
              ))}
            </div>
          </section>

          <section className="midnight closing pad">
            <img alt="" className="amp" loading="lazy" src="/assets/home-v2/ampersand.svg"/>
            <div className="wrap">
              <p className="label">Start a conversation</p>
              <h2>What hiring decision <br /> is on your desk?</h2>
              <p className="lead">Bring the question your team is working through. We’ll talk about what you know, what’s missing and which step makes sense.</p>
              <div className="actions">
                <SiteLink panel="contact" className="btn" placement="page_end">Connect <span aria-hidden="true"><ArrowUpRight className="arrow" aria-hidden="true" /></span></SiteLink>
                <SiteLink panel="baseline" className="btn outlined" placement="page_end">Start the free Baseline <span aria-hidden="true"><ArrowRight className="arrow" aria-hidden="true" /></span></SiteLink>
              </div>
            </div>
          </section>
        </main>
    </div>
  );
}
