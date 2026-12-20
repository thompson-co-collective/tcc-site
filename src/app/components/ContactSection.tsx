import { ConnectLink } from "./SiteDialogs";

export function ContactSection() {
  return (
    <section
      id="contact"
      className="py-20 md:py-28 lg:py-32 text-white relative overflow-hidden"
      style={{
        background: `
          radial-gradient(600px 300px at 80% 20%, rgba(17,124,146,.3), transparent 70%),
          linear-gradient(135deg, #071524, #0a4050)
        `,
      }}
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <h2 className="mb-5 text-4xl md:text-5xl" style={{ fontFamily: "var(--font-serif)" }}>
          Where does your team need support?
        </h2>
        <p className="mb-8 max-w-2xl text-lg text-white/90">
          Share the client brief, the expertise you need and your timeline.
          We’ll follow up about fit, availability and how we’d work with your team.
        </p>
        <ConnectLink placement="partner_end" className="inline-flex items-center gap-3 rounded bg-white px-8 py-4 font-semibold text-[#0A1220]">
          Connect <span aria-hidden="true">↗</span>
        </ConnectLink>
      </div>
    </section>
  );
}
