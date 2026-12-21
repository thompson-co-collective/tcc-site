import { ServiceInquiry } from "../components/ServiceInquiry";
import { HERO_BACKGROUND } from "../components/ServicePageKit";

export default function ContactPage() {
  return <main id="main-content">
    <section className="pt-36 pb-16 text-white" style={{background:HERO_BACKGROUND}}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 style={{fontFamily:"var(--font-serif)", fontSize:"clamp(2.5rem,5vw,3.75rem)"}}>Connect</h1>
        <p className="text-lg mt-4 max-w-2xl">A specific project, an open leadership role or a question about what your media investment delivers? Start with the decision on your desk.</p>
        <a className="inline-block underline mt-6" href="/partner#inquiry">Representing an agency? Discuss a client brief</a>
      </div>
    </section>
    <ServiceInquiry servicePage="/contact" intro="Share the priority and timing. We’ll reply with a recommended next step. You can bring a defined brief directly or ask us to help determine where to start." />
  </main>;
}
