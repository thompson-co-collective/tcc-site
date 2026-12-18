import { useEffect, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { CtaPair } from "./CtaPair";
import { SITE_URL } from "../seo/routeSeo";

/** Shared building blocks for /capabilities and the service pages. Production tokens only. */

export const INK = "#0A1220";
export const BODY = "#4B5563";
export const TEAL = "#117C92";
export const TEAL_DEEP = "#0E5A6A";

const HERO_BACKGROUND = `radial-gradient(ellipse 85% 65% at 68% 58%, rgba(17,124,146,0.14) 0%, rgba(17,124,146,0.08) 22%, rgba(17,124,146,0.03) 40%, rgba(17,124,146,0) 64%),
radial-gradient(ellipse 120% 90% at 50% -10%, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.015) 18%, rgba(255,255,255,0) 42%),
linear-gradient(135deg, #010308 0%, #02050b 18%, #040912 42%, #08131d 68%, #0d2a36 88%, #123f4c 100%)`;

export const DARK_BAND = "linear-gradient(135deg, #0A1220, #0E5A6A)";

/** Scrolls to a hash target (e.g. #book) after route render, offset for the fixed header. */
export function useHashScroll() {
  const location = useLocation();
  useEffect(() => {
    if (!location.hash) return;
    const id = location.hash.replace("#", "");
    const timer = setTimeout(() => {
      const element = document.getElementById(id);
      if (element) {
        const top = element.getBoundingClientRect().top + window.pageYOffset - 80;
        window.scrollTo({ top, behavior: "smooth" });
      }
    }, 100);
    return () => clearTimeout(timer);
  }, [location]);
}

/** Injects JSON-LD for the lifetime of the page, matching the pattern used on other pages. */
export function useJsonLd(schemas: object[]) {
  useEffect(() => {
    const nodes = schemas.map((schema) => {
      const script = document.createElement("script");
      script.type = "application/ld+json";
      script.text = JSON.stringify(schema);
      document.head.appendChild(script);
      return script;
    });
    return () => nodes.forEach((node) => node.remove());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

export function serviceSchema(path: string, name: string, description: string, serviceType: string) {
  return [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name,
      serviceType,
      description,
      url: `${SITE_URL}${path}`,
      areaServed: { "@type": "Country", name: "United States" },
      audience: {
        "@type": "BusinessAudience",
        audienceType: "CHROs, talent acquisition and employer brand leaders",
      },
      provider: {
        "@type": "ProfessionalService",
        name: "Thompson & Co Collective",
        url: SITE_URL,
        description: "Employer brand and recruitment marketing consulting",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Capabilities", item: `${SITE_URL}/capabilities` },
        { "@type": "ListItem", position: 2, name, item: `${SITE_URL}${path}` },
      ],
    },
  ];
}

export function Eyebrow({ children, light = false }: { children: ReactNode; light?: boolean }) {
  return (
    <p
      className="mb-4"
      style={{
        fontFamily: "var(--font-sans)",
        fontSize: "0.8125rem",
        fontWeight: 600,
        letterSpacing: "0.12em",
        textTransform: "uppercase",
        color: light ? "#89D2DD" : TEAL,
      }}
    >
      {children}
    </p>
  );
}

export function H2({ children, light = false, className = "" }: { children: ReactNode; light?: boolean; className?: string }) {
  return (
    <h2
      className={`mb-6 ${className}`}
      style={{
        fontFamily: "var(--font-serif)",
        fontSize: "clamp(1.75rem, 3vw, 2.375rem)",
        fontWeight: 600,
        lineHeight: 1.25,
        letterSpacing: "-0.01em",
        color: light ? "#FFFFFF" : INK,
      }}
    >
      {children}
    </h2>
  );
}

export function Body({ children, light = false, className = "" }: { children: ReactNode; light?: boolean; className?: string }) {
  return (
    <p
      className={className}
      style={{
        fontFamily: "var(--font-sans)",
        fontSize: "1.0625rem",
        lineHeight: 1.7,
        color: light ? "rgba(255,255,255,0.82)" : BODY,
      }}
    >
      {children}
    </p>
  );
}

interface ServiceHeroProps {
  eyebrow: string;
  breadcrumb?: string;
  title: ReactNode;
  lead: ReactNode;
  audience?: string;
}

export function ServiceHero({ eyebrow, breadcrumb, title, lead, audience }: ServiceHeroProps) {
  return (
    <section className="relative pt-28 pb-20 md:pt-36 md:pb-24 overflow-hidden" style={{ background: HERO_BACKGROUND, color: "white" }}>
      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {breadcrumb && (
          <nav aria-label="Breadcrumb" className="mb-8" style={{ fontFamily: "var(--font-sans)", fontSize: "0.8125rem" }}>
            <Link to="/capabilities" className="text-white/60 hover:text-white">
              Capabilities
            </Link>
            <span className="mx-2 text-white/40" aria-hidden="true">/</span>
            <span className="text-white/80" aria-current="page">{breadcrumb}</span>
          </nav>
        )}
        <Eyebrow light>{eyebrow}</Eyebrow>
        <h1
          className="mb-6 max-w-4xl"
          style={{
            fontFamily: "var(--font-serif)",
            fontSize: "clamp(2.5rem, 5vw, 3.75rem)",
            fontWeight: 600,
            lineHeight: 1.15,
            letterSpacing: "-0.02em",
          }}
        >
          {title}
        </h1>
        <p className="max-w-3xl mb-10 text-white/80" style={{ fontFamily: "var(--font-sans)", fontSize: "1.1875rem", lineHeight: 1.6 }}>
          {lead}
        </p>
        <CtaPair
          variant="light"
          cta1Label="Book a 20-minute clarity call"
          cta1To="#book"
          location="hero"
        />
        {audience && (
          <p className="mt-6 text-white/60" style={{ fontFamily: "var(--font-sans)", fontSize: "0.875rem" }}>
            {audience}
          </p>
        )}
      </div>
    </section>
  );
}

export function Section({
  children,
  tone = "white",
  id,
}: {
  children: ReactNode;
  tone?: "white" | "surface" | "dark";
  id?: string;
}) {
  const style =
    tone === "dark"
      ? { background: DARK_BAND, color: "white" }
      : { backgroundColor: tone === "surface" ? "#F8F9FA" : "#FFFFFF" };
  return (
    <section id={id} className="py-20 md:py-24" style={style}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">{children}</div>
    </section>
  );
}

/** Two-column opener: heading and argument on the left, signals on the right. */
export function SignalsBlock({
  eyebrow,
  heading,
  body,
  signals,
}: {
  eyebrow: string;
  heading: ReactNode;
  body: ReactNode;
  signals: string[];
}) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
      <div>
        <Eyebrow>{eyebrow}</Eyebrow>
        <H2>{heading}</H2>
        <Body>{body}</Body>
      </div>
      <div className="flex flex-col justify-center">
        <h3 className="mb-4" style={{ fontFamily: "var(--font-sans)", fontSize: "1rem", fontWeight: 600, color: INK }}>
          Signals we hear most often
        </h3>
        <ul>
          {signals.map((signal) => (
            <li
              key={signal}
              className="py-4 flex gap-4"
              style={{ borderTop: "1px solid #E5E7EB", fontFamily: "var(--font-sans)", fontSize: "1rem", lineHeight: 1.6, color: BODY }}
            >
              <span aria-hidden="true" style={{ color: TEAL, fontSize: "0.5rem", marginTop: "0.55rem" }}>◆</span>
              <span>{signal}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** A named piece of TCC intellectual property, explained in plain words. */
export function IpPanel({
  eyebrow,
  heading,
  body,
  items,
}: {
  eyebrow: string;
  heading: ReactNode;
  body: ReactNode;
  items: { name: string; text: string }[];
}) {
  return (
    <div>
      <Eyebrow light>{eyebrow}</Eyebrow>
      <H2 light className="max-w-3xl">{heading}</H2>
      <Body light className="max-w-3xl mb-12">{body}</Body>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {items.map((item) => (
          <div key={item.name} className="pt-6" style={{ borderTop: "1px solid rgba(137,210,221,0.4)" }}>
            <h3 className="mb-3" style={{ fontFamily: "var(--font-serif)", fontSize: "1.3125rem", fontWeight: 600, color: "#FFFFFF" }}>
              {item.name}
            </h3>
            <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.9375rem", lineHeight: 1.65, color: "rgba(255,255,255,0.78)" }}>
              {item.text}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export type Offer = { name: string; text: string; scope: string; tag?: string };

export function OfferGrid({ offers }: { offers: Offer[] }) {
  return (
    <div className={`grid grid-cols-1 md:grid-cols-2 ${offers.length === 3 ? "lg:grid-cols-3" : ""} gap-6`}>
      {offers.map((offer) => (
        <article
          key={offer.name}
          className="p-7 flex flex-col"
          style={{ backgroundColor: "#F8F9FA", borderTop: `3px solid ${TEAL}`, borderRadius: "9px" }}
        >
          {offer.tag && (
            <p className="mb-3" style={{ fontFamily: "var(--font-sans)", fontSize: "0.75rem", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: TEAL_DEEP }}>
              {offer.tag}
            </p>
          )}
          <h3 className="mb-3" style={{ fontFamily: "var(--font-serif)", fontSize: "1.375rem", fontWeight: 600, lineHeight: 1.3, color: INK }}>
            {offer.name}
          </h3>
          <p className="mb-5" style={{ fontFamily: "var(--font-sans)", fontSize: "0.9375rem", lineHeight: 1.65, color: BODY }}>
            {offer.text}
          </p>
          <p className="mt-auto pt-4" style={{ borderTop: "1px solid #E5E7EB", fontFamily: "var(--font-sans)", fontSize: "0.875rem", lineHeight: 1.6, color: BODY }}>
            <strong style={{ color: INK }}>Typical scope: </strong>
            {offer.scope}
          </p>
        </article>
      ))}
    </div>
  );
}

export type ProofItem = { label: string; title: string; text: string; caveat?: string; link?: { href: string; text: string } };

export function ProofGrid({ items }: { items: ProofItem[] }) {
  return (
    <div className={`grid grid-cols-1 ${items.length > 1 ? "md:grid-cols-2" : ""} gap-6`}>
      {items.map((item) => (
        <article key={item.title} className="p-7 bg-white" style={{ border: "1px solid #E5E7EB", borderRadius: "9px" }}>
          <p className="mb-3" style={{ fontFamily: "var(--font-sans)", fontSize: "0.75rem", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: TEAL_DEEP }}>
            {item.label}
          </p>
          <h3 className="mb-3" style={{ fontFamily: "var(--font-serif)", fontSize: "1.375rem", fontWeight: 600, lineHeight: 1.3, color: INK }}>
            {item.title}
          </h3>
          <p className="mb-4" style={{ fontFamily: "var(--font-sans)", fontSize: "0.9375rem", lineHeight: 1.65, color: BODY }}>
            {item.text}
          </p>
          {item.caveat && (
            <p className="mb-4" style={{ fontFamily: "var(--font-sans)", fontSize: "0.8125rem", lineHeight: 1.55, color: "#6B7280", fontStyle: "italic" }}>
              {item.caveat}
            </p>
          )}
          {item.link &&
            (item.link.href.startsWith("http") ? (
              <a href={item.link.href} target="_blank" rel="noopener noreferrer" className="underline text-[#0E5A6A] hover:text-[#117C92]" style={{ fontFamily: "var(--font-sans)", fontSize: "0.9375rem" }}>
                {item.link.text}
              </a>
            ) : (
              <Link to={item.link.href} className="underline text-[#0E5A6A] hover:text-[#117C92]" style={{ fontFamily: "var(--font-sans)", fontSize: "0.9375rem" }}>
                {item.link.text}
              </Link>
            ))}
        </article>
      ))}
    </div>
  );
}

export function FaqList({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="max-w-3xl">
      {items.map((item) => (
        <details key={item.q} className="group py-5" style={{ borderTop: "1px solid #E5E7EB" }}>
          <summary
            className="cursor-pointer list-none flex justify-between gap-6"
            style={{ fontFamily: "var(--font-sans)", fontSize: "1.0625rem", fontWeight: 600, color: INK }}
          >
            <span>{item.q}</span>
            <span aria-hidden="true" className="transition-transform group-open:rotate-45" style={{ color: TEAL }}>+</span>
          </summary>
          <p className="mt-3" style={{ fontFamily: "var(--font-sans)", fontSize: "1rem", lineHeight: 1.7, color: BODY }}>
            {item.a}
          </p>
        </details>
      ))}
    </div>
  );
}

export function HowWeWorkLine() {
  return (
    <p style={{ fontFamily: "var(--font-sans)", fontSize: "1rem", lineHeight: 1.7, color: BODY }}>
      Every engagement runs on the same operating principles: diagnostic first, purpose-built teams, embedded
      partnership, evidence by design and sustained stewardship.{" "}
      <Link to="/our-approach" className="underline text-[#0E5A6A] hover:text-[#117C92]">
        How we work
      </Link>
    </p>
  );
}
