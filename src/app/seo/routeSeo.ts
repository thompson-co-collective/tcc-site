import { recruitmentMarketingGuide } from "./recruitmentMarketingGuide";
import { recruitmentMarketingInsight } from "./recruitmentMarketingInsight";
import { HOME_HERO } from "./homeHero";

export const SITE_URL = "https://thompsoncollective.co";
export const SOCIAL_IMAGE_URL = `${SITE_URL}/logo.png`;

type SocialImage = {
  url: string;
  alt: string;
  width: number;
  height: number;
  type: string;
};

const DEFAULT_SOCIAL_IMAGE: SocialImage = {
  url: SOCIAL_IMAGE_URL,
  alt: "The Collective by Thompson & Co. wordmark",
  width: 1200,
  height: 630,
  type: "image/png",
};

export type RouteSeo = {
  title: string;
  description: string;
  robots?: string;
  ogType?: "website" | "article";
  socialImage?: SocialImage;
};

export const ROUTE_SEO: Record<string, RouteSeo> = {
  "/": {
    title: "Thompson & Co Collective – Employer Brand & Recruitment Marketing",
    description:
      "Senior employer brand and recruitment marketing consultants helping talent acquisition teams connect candidate experience, media investment and hiring outcomes.",
    socialImage: {
      url: `${SITE_URL}${HOME_HERO.socialImage}`,
      alt: HOME_HERO.imageDescription,
      width: 1200,
      height: 630,
      type: "image/jpeg",
    },
  },
  "/about": {
    title: "About | Thompson & Co Collective",
    description:
      "Meet founder Candice Thompson and the senior practitioners who lead recruitment media, employer brand and source-to-hire measurement for hiring teams.",
  },
  "/capabilities": {
    title: "Talent Attraction Services | Thompson & Co Collective",
    description:
      "Employer brand, talent attraction and analytics consulting, built as one system. Explore service areas, engagement models and ways to start.",
  },
  "/employer-brand": {
    title: "Employer Brand & EVP Consulting | Thompson & Co Collective",
    description:
      "Employer brand and EVP consulting grounded in evidence. Test what you promise candidates against what they experience before a rebrand or new messaging.",
  },
  "/recruitment-marketing": {
    title: "Recruitment Marketing Consulting | Thompson & Co Collective",
    description:
      "Recruitment marketing consulting built around hiring outcomes: media strategy, vendor governance and measurement to hires, not just applies.",
  },
  "/technology-analytics": {
    title: "Recruitment Technology & Analytics | Thompson & Co Collective",
    description:
      "Recruitment analytics and talent acquisition technology consulting: source-to-hire measurement, tech stack reviews and AI search visibility, connected to hiring outcomes.",
  },
  "/fractional": {
    title: "Fractional & Interim Talent Marketing | Thompson & Co Collective",
    description:
      "Fractional, interim and project-based employer brand and recruitment marketing leadership. Senior ownership embedded in your team without a permanent hire.",
  },
  "/our-approach": {
    title: "How We Work | Employer Brand Methodology | Thompson & Co Collective",
    description:
      "Our consulting methodology aligns EVP, messaging, candidate experience, and channel governance to drive measurable hiring performance.",
  },
  "/contact": {
    title: "Contact – Thompson & Co Collective",
    description:
      "Start a conversation about your talent attraction challenges. We respond within 1 business day with a clear next step.",
  },
  "/attraction-diagnostic": {
    title: "Attraction Diagnostic | Thompson & Co Collective",
    description:
      "A paid two-to-three-week review of your employer claims, channels and candidate journey. See what to fix first and where to invest.",
  },
  "/insights": {
    title: "Insights | The Collective POV | Thompson & Co Collective",
    description:
      "Perspectives, research, and practical guidance on employer brand, recruitment marketing, and talent attraction strategy.",
  },
  [recruitmentMarketingGuide.path]: {
    title: recruitmentMarketingGuide.title,
    description: recruitmentMarketingGuide.description,
    ogType: "article",
  },
  [recruitmentMarketingInsight.path]: {
    title: recruitmentMarketingInsight.headline,
    description: recruitmentMarketingInsight.description,
    ogType: "article",
  },
  "/insights/why-employer-brands-fail": {
    title: "Why Most Employer Brands Fail Before They Launch | Thompson & Co Collective",
    description:
      "How employer brands fail before launch, where narrative gaps emerge, and what to fix to improve candidate trust and conversion.",
    ogType: "article",
  },
  "/insights/job-board-strategy": {
    title: "The Quiet Collapse of the Job Board Strategy | Thompson & Co Collective",
    description:
      "How job boards capture candidate demand and how employer brand, career content, and candidate experience build interest before the application.",
    ogType: "article",
  },
  "/insights/talent-maturity-gap": {
    title: "Where Talent Attraction Plans and Practice Diverge | Thompson & Co Collective",
    description:
      "What the talent maturity gap reveals and how organizations can close structural gaps in employer brand and hiring performance.",
    ogType: "article",
  },
  "/insights/hidden-cost-bad-hiring": {
    title: "The Hidden Cost of Bad Hiring Decisions | Thompson & Co Collective",
    description:
      "A practical breakdown of the business impact of poor hiring decisions and how to reduce avoidable hiring risk.",
    ogType: "article",
  },
  "/insights/ai-search-optimization": {
    title: "Optimizing for AI Search: Answer Engine Optimization | Thompson & Co Collective",
    description:
      "How to optimize employer brand content for AI-assisted search and answer engines.",
    ogType: "article",
  },
  "/partner": {
    title: "Fractional Recruitment Marketing for Agency Partners | Thompson & Co Collective",
    description:
      "Add recruitment marketing expertise to your agency team through behind-the-scenes delivery, integrated support or a named senior specialist.",
  },
  "/privacy": {
    title: "Privacy Policy | Thompson & Co Collective",
    description:
      "How Thompson & Co Collective collects, uses, and protects your information across website and lead forms.",
  },
  "/terms": {
    title: "Terms of Use | Thompson & Co Collective",
    description:
      "Terms of use for accessing and using Thompson & Co Collective resources, tools, and website content.",
  },
  "/talent-attraction-baseline": {
    title: "Talent Attraction Baseline | Thompson & Co Collective",
    description:
      "A free, practitioner-built read on where your talent attraction system is aligned and where it drifts: 15 questions, five dimensions, an Alignment Profile and a dependency-led plan.",
  },
  "/sitemap": {
    title: "Sitemap | Thompson & Co Collective",
    description: "Browse Thompson & Co Collective pages and resources.",
    robots: "noindex,follow",
  },
};

export function getRouteSocialImage(seo: RouteSeo): SocialImage {
  return seo.socialImage ?? DEFAULT_SOCIAL_IMAGE;
}

export const INDEXABLE_ROUTES = Object.entries(ROUTE_SEO)
  .filter(([, seo]) => seo.robots !== "noindex,follow")
  .map(([route]) => route);

export const PRERENDER_ROUTES = Object.keys(ROUTE_SEO);

export function normalizePath(pathname: string) {
  if (!pathname || pathname === "/") return "/";
  return pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
}

export function canonicalUrl(pathname: string) {
  return new URL(normalizePath(pathname), `${SITE_URL}/`).toString();
}

export function resolveRouteSeo(pathname: string): {
  seo: RouteSeo;
  isMapped: boolean;
} {
  const normalizedPath = normalizePath(pathname);
  const exact = ROUTE_SEO[normalizedPath];
  if (exact) return { seo: exact, isMapped: true };

  return {
    isMapped: false,
    seo: {
      title: "Page Not Found | Thompson & Co Collective",
      description: "The requested page could not be found.",
      robots: "noindex,follow",
    },
  };
}
