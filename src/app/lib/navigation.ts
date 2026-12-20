/**
 * Single source of truth for global header and footer links.
 * Labels and order follow the approved TCC Global Navigation Developer Brief and
 * the brand refinement brief (Dec 18, 2026): ampersands, not pipes, in service names.
 */

export type NavLink = { label: string; to: string };

export const SERVICES_MENU: NavLink[] = [
  { label: "Employer Brand & Candidate Experience", to: "/employer-brand" },
  { label: "Recruitment Marketing & Talent Attraction", to: "/recruitment-marketing" },
  { label: "Recruitment Technology & Analytics", to: "/technology-analytics" },
  { label: "Fractional & Interim Leadership", to: "/fractional" },
];
export const ALL_SERVICES: NavLink = { label: "All Services", to: "/capabilities" };

/** Parent label is "The Collective"; the overview link reads "About the Collective" to avoid a duplicate label. */
export const ABOUT_LABEL = "The Collective";
export const ABOUT_MENU: NavLink[] = [
  { label: "About the Collective", to: "/about" },
  { label: "Our Approach", to: "/our-approach" },
  { label: "Meet the Founder", to: "/about#founder" },
  { label: "Join the Collective", to: "/about#join-the-collective" },
];

export const INSIGHTS: NavLink = { label: "Insights", to: "/insights" };
export const PRIMARY_CTA: NavLink = { label: "Book a Clarity Call", to: "/contact" };

export const FOOTER_GROUPS: { heading: string; links: NavLink[] }[] = [
  {
    heading: "Services",
    links: [
      ...SERVICES_MENU,
      { label: "Attraction Diagnostic", to: "/attraction-diagnostic" },
      ALL_SERVICES,
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "About the Collective", to: "/about" },
      { label: "Our Approach", to: "/our-approach" },
      { label: "Meet the Founder", to: "/about#founder" },
      { label: "Agency Partners", to: "/partner" },
      { label: "Contact", to: "/contact" },
    ],
  },
  {
    heading: "Insights & Resources",
    links: [INSIGHTS, { label: "Talent Attraction Baseline", to: "/talent-attraction-baseline" }],
  },
  {
    heading: "Join the Collective",
    links: [
      { label: "Join the Bench", to: "/join-the-bench" },
      { label: "Available Positions", to: "/careers" },
    ],
  },
];

/** True when the current location matches a link destination (path and, if present, hash). */
export function isCurrent(link: NavLink, pathname: string, hash: string) {
  const [path, anchor] = link.to.split("#");
  const cleanPath = pathname.replace(/\/$/, "") || "/";
  if (cleanPath !== path) return false;
  return anchor ? hash === `#${anchor}` : !hash || !ABOUT_MENU.some((l) => l.to === `${path}${hash}`);
}
