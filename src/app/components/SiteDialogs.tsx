import { createContext, useContext, useEffect, useRef, useState, type ReactNode, type ComponentPropsWithoutRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { PAGE_SERVICE_INTEREST } from "../lib/leadCapture";
import { trackEvent } from "../lib/analytics";

type DialogContent = {
  href: string;
  label: string;
  title: ReactNode;
  intro: string;
  body?: ReactNode;
  actions: { text: string; href: string }[];
};

const panels = {
  "employer-brand": {
    href: "/employer-brand",
    label: "Services",
    title: <>Employer Brand<span aria-hidden="true">&nbsp;| </span><span className="sr"> and </span>Candidate Experience</>,
    intro: "Which parts of your employee value proposition can candidates see for themselves? We compare the claims in your job ads, recruiter conversations and careers content with what employees and applicants experience.",
    body: <p>A claims review with evidence by role and location, a map of candidate friction and agreed changes to messaging or process.</p>,
    actions: [
      { text: "Connect", href: "#contact" },
      { text: "Explore the evidence standard", href: "/our-approach#proof-standard" },
      { text: "Explore the full service", href: "/employer-brand" },
    ],
  },
  "recruitment-marketing": {
    href: "/recruitment-marketing",
    label: "Services",
    title: <>Recruitment Marketing<span aria-hidden="true">&nbsp;| </span><span className="sr"> and </span>Talent Attraction</>,
    intro: "Before moving budget, we separate audience fit from application friction. A low cost per application can conceal a higher cost per qualified applicant or start.",
    body: <p>A channel plan by role and market, a creative brief, and a review schedule for deciding what to expand, change or stop.</p>,
    actions: [
      { text: "Connect", href: "#contact" },
      { text: "Read the performance analysis", href: "/insights/recruitment-marketing-performance-beyond-cost-per-application" },
      { text: "Explore the full service", href: "/recruitment-marketing" },
    ],
  },
  "technology-analytics": {
    href: "/technology-analytics",
    label: "Services",
    title: <>Recruitment Technology & Analytics</>,
    intro: "We follow a candidate from first touch through the careers site, CRM, applicant tracking system and start date. We look for missing identifiers, conflicting source rules and reporting gaps.",
    body: <p>A map of where attribution breaks, definitions your teams agree on and a way to check source quality against hiring outcomes.</p>,
    actions: [
      { text: "Connect", href: "#contact" },
      { text: "Explore AI visibility", href: "/our-approach#ai-visibility" },
      { text: "Explore the full service", href: "/technology-analytics" },
    ],
  },
  "fractional": {
    href: "/fractional",
    label: "Leadership",
    title: <>Fractional & Interim Leadership</>,
    intro: "A temporary vacancy calls for a different commitment from a recurring gap in expertise. We agree on decision rights, reporting relationships and a handoff before work begins.",
    body: <><h3>Fractional</h3><p>A recurring commitment to lead strategy, media, technology or reporting while your team keeps day-to-day ownership.</p><h3>Interim</h3><p>Temporary responsibility for an open role or a transition, with a documented handoff to the incoming leader.</p><h3>Project</h3><p>For a defined launch or audit, agree on milestones and a clear end point.</p></>,
    actions: [
      { text: "Connect", href: "#contact" },
      { text: "Agency support", href: "#partner" },
      { text: "Explore the full service", href: "/fractional" },
    ],
  },
  "founder": {
    href: "#founder",
    label: "Meet the founder",
    title: <>Candice Thompson</>,
    intro: "Candice has worked inside enterprise talent teams, on the agency side and with recruitment technology providers. She founded Thompson & Co Collective to bring those perspectives to the same hiring decision.",
    body: <p>In a prior agency role, she led a team of seven across three enterprise accounts and managed an annual recruitment media portfolio of $16.3 million.</p>,
    actions: [
      { text: "Explore Candice’s portfolio", href: "https://candice.thompsoncollective.co/" },
      { text: "Connect", href: "#contact" },
    ],
  },
  "partner": {
    href: "/partner",
    label: "Agency partners",
    title: <>Your client. Your way of working.</>,
    intro: "Tell us where you need support and how visible you want us to be. We can join for a defined deliverable or stay involved across accounts.",
    body: <><h3>Behind the scenes</h3><p>We work under your brand, in your tools, with your team as the point of contact.</p><h3>Alongside your team</h3><p>We join planning and client reviews as your specialist. You keep the relationship.</p><h3>Named expert</h3><p>Bring us into a workshop, audit or executive discussion with an agreed remit.</p></>,
    actions: [
      { text: "Discuss a partner brief", href: "mailto:hello@thompsoncollective.co?subject=Agency%20partnership%20inquiry" },
      { text: "Connect", href: "#contact" },
      { text: "Visit the agency partner page", href: "/partner" },
    ],
  },
  "diagnostic": {
    href: "/attraction-diagnostic",
    label: "Paid engagement",
    title: <>Attraction Diagnostic</>,
    intro: "When hiring performance changes and the cause is unclear, we examine employer claims, media, candidate touchpoints and the evidence behind your reporting.",
    body: <p>A prioritized set of findings, a view of what each claim can support and a recommendation on where to invest first. A diagnostic is optional.</p>,
    actions: [
      { text: "View the full diagnostic", href: "/attraction-diagnostic" },
      { text: "Start the free Baseline", href: "#baseline" },
    ],
  },
  "join": {
    href: "#join",
    label: "Join the Collective",
    title: <>Work with us</>,
    intro: "Independent practitioners can express interest in future project or fractional assignments. Open positions follow a separate hiring process.",
    actions: [
      { text: "Join the Bench", href: "#bench" },
      { text: "Available Positions", href: "#careers" },
    ],
  },
  "bench": {
    href: "#bench",
    label: "Join the Bench",
    title: <>Independent practitioners</>,
    intro: "If you work in employer brand, recruitment marketing, candidate experience or recruitment technology, introduce yourself with your focus, availability and a link to your work.",
    body: <p>An introduction is an expression of interest in future projects. It does not guarantee an assignment.</p>,
    actions: [
      { text: "Introduce yourself", href: "mailto:hello@thompsoncollective.co?subject=Independent%20practitioner%20introduction" },
    ],
  },
  "careers": {
    href: "#careers",
    label: "Careers",
    title: <>Available Positions</>,
    intro: "Contact us about current openings. For future project or fractional work, introduce yourself through Join the Bench.",
    actions: [
      { text: "Ask about openings", href: "mailto:hello@thompsoncollective.co?subject=Current%20openings" },
      { text: "Join the Bench", href: "#bench" },
    ],
  },
  "contact": {
    href: "/contact",
    label: "Contact",
    title: <>Connect with Thompson &amp; Co Collective</>,
    intro: "Tell us about the hiring priority, the question about your recruitment investment or the gap on your team that prompted you to reach out.",
    body: <p>We’ll reply to arrange a conversation with Candice Thompson. You can leave confidential data out of your first note.</p>,
    actions: [
      { text: "Send a note", href: "mailto:hello@thompsoncollective.co?subject=Conversation%20request" },
      { text: "Use the contact form", href: "/contact" },
    ],
  },
  "baseline": {
    href: "/talent-attraction-baseline",
    label: "Free self-assessment",
    title: <>Talent Attraction Baseline</>,
    intro: "Answer 15 questions across five dimensions of talent attraction, from setting priorities to measuring hiring outcomes.",
    body: <p>See your Alignment Profile on screen and get priorities for the first 30 days. No email address is required to see the profile.</p>,
    actions: [
      { text: "Start the Baseline", href: "/talent-attraction-baseline" },
      { text: "Explore the diagnostic", href: "#diagnostic" },
    ],
  },
} satisfies Record<string, DialogContent>;

type Panel = keyof typeof panels;
type OpenPanel = (key: Panel, from: HTMLAnchorElement) => void;
const DialogContext = createContext<OpenPanel | null>(null);

function isPanel(key: string): key is Panel {
  return Object.prototype.hasOwnProperty.call(panels, key);
}

type TriggerProps = Omit<ComponentPropsWithoutRef<"a">, "href"> & {
  panel: Panel;
  children: ReactNode;
  className?: string;
  placement?: string;
};

export function SiteLink({ panel, children, className, placement, onClick, ...props }: TriggerProps) {
  const open = useContext(DialogContext);
  const primary = panel === "contact";
  const inHeader = placement === "header" || placement === "mobile_menu";
  const cta = placement && (primary || panel === "baseline");
  const label = primary ? "lets_connect" : "get_your_baseline";
  return (
    <a href={panels[panel].href} aria-haspopup="dialog" className={className}
      data-cta-label={cta ? label : undefined}
      data-cta-type={cta ? (primary ? "primary" : "secondary") : undefined}
      data-cta-destination={cta ? panels[panel].href : undefined}
      data-cta-location={cta ? placement : undefined}
      data-nav-location={placement}
      {...props}
      onClick={event => {
        onClick?.(event);
        if (!open || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        open(panel, event.currentTarget);
        if (primary && inHeader) {
          trackEvent("cta_primary_clicked", {
            event_category: "conversion", cta_location: placement, cta_label: "lets_connect", cta_text: "connect",
          });
        }
      }}>
      {children}
    </a>
  );
}

/** The same intent and tracking attributes apply to every primary inquiry CTA. */
export function ConnectLink({ children = "Connect", ...props }: Omit<TriggerProps, "panel" | "children"> & { children?: ReactNode }) {
  return <SiteLink panel="contact" placement="content" {...props}>{children}</SiteLink>;
}

function Action({ href, text, className }: { href: string; text: string; className: string }) {
  const key = href.slice(1);
  const content = <>{text} <ArrowUpRight aria-hidden="true" className="arrow" /></>;
  if (href.startsWith("#") && isPanel(key)) {
    return <SiteLink panel={key} placement="dialog" className={className}>{content}</SiteLink>;
  }
  if (href.startsWith("/")) return <Link className={className} to={href}>{content}</Link>;
  const external = href.startsWith("https:");
  return <a href={href} className={className} target={external ? "_blank" : undefined}
    rel={external ? "noopener noreferrer" : undefined}>{content}</a>;
}

export function SiteDialogs({ children }: { children: ReactNode }) {
  const [active, setActive] = useState<Panel | null>(null);
  const box = useRef<HTMLDialogElement>(null);
  const restore = useRef<HTMLElement | null>(null);
  const location = useLocation();
  const { hash } = location;
  const pathname = location.pathname.replace(/\/$/, "") || "/";
  const formAction = useRef(false);
  const current: DialogContent | null = active ? panels[active] : null;

  useEffect(() => {
    const key = hash.slice(1);
    restore.current = null;
    if (isPanel(key) && panels[key].href === hash) setActive(key);
    else box.current?.close();
  }, [location, hash]);

  useEffect(() => {
    const dialog = box.current;
    if (!active || !dialog) return;
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    dialog.querySelector("button")?.focus({ preventScroll: true });
  }, [active]);

  // Keep service context, attribution and partially entered values when a form is already on this page.
  const useLocalForm = pathname === "/contact" || Object.prototype.hasOwnProperty.call(PAGE_SERVICE_INTEREST, pathname);
  function goToForm() {
    formAction.current = true;
    box.current?.close();
  }

  const open: OpenPanel = (key, trigger) => {
    if (!active) {
      const header = trigger.closest("header");
      const mobile = header?.querySelector<HTMLElement>(".mobile[aria-expanded=true]");
      const parent = trigger.closest(".dropdown")?.previousElementSibling;
      restore.current = mobile || (parent instanceof HTMLElement ? parent : trigger);
    }
    setActive(key);
  };

  return (
    <DialogContext.Provider value={open}>
      {children}
      <div className="tcc-home">
      <dialog ref={box} aria-labelledby="site-dialog-title"
        onClick={event => {
          if (event.target !== event.currentTarget) return;
          const r = event.currentTarget.getBoundingClientRect();
          if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) {
            event.currentTarget.close();
          }
        }}
        onClose={() => {
          setActive(null);
          if (formAction.current) {
            formAction.current = false;
            const form = document.getElementById("contact-form");
            form?.scrollIntoView({ block: "start" });
            form?.querySelector<HTMLElement>("input:not([tabindex='-1']):not([type=hidden]), textarea")?.focus({ preventScroll: true });
          } else if (restore.current?.isConnected) {
            restore.current.focus({ preventScroll: true });
          }
          restore.current = null;
        }}>
        <button type="button" className="close" aria-label="Close dialog" onClick={() => box.current?.close()}>×</button>
        {current && (
          <div aria-live="polite">
            <p className="label">{current.label}</p>
            <h2 id="site-dialog-title">{current.title}</h2>
            <p>{current.intro}</p>
            {current.body}
            <div className="actions">
              {current.actions.map((action, i) =>
                action.href === "/contact" && useLocalForm && document.getElementById("contact-form")
                  ? <button key="contact-form" type="button" className="link" onClick={goToForm}>{action.text} <ArrowUpRight className="arrow" aria-hidden="true" /></button>
                  : <Action key={action.href} {...action} className={i === 0 ? "btn teal" : "link"} />
              )}
            </div>
          </div>
        )}
      </dialog>
      </div>
    </DialogContext.Provider>
  );
}
