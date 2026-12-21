import { ROUTE_SEO, INDEXABLE_ROUTES } from "../seo/routeSeo";
import { ConnectLink } from "../components/SiteDialogs";
import { Link } from 'react-router-dom';
import { ExternalLink, CheckCircle } from 'lucide-react';

// Page status types
type PageStatus = 'live' | 'coming-soon';

interface PageInfo {
  path: string;
  title: string;
  description: string;
  status: PageStatus;
  children?: PageInfo[];
}

export default function SitemapPage() {
  // Sitemap structure - update as pages launch
  const sitemap: PageInfo[] = [
    {
      path: '/',
      title: 'Home',
      description: 'Thompson & Co Collective homepage',
      status: 'live',
    },
    {
      path: '/about',
      title: 'About',
      description: 'Our story, values, and team',
      status: 'live',
    },
    {
      path: '/capabilities',
      title: 'Capabilities',
      description: 'Our core service offerings',
      status: 'live',
      children: [
        {
          path: '/employer-brand',
          title: 'Employer Brand & Candidate Experience',
          description: 'EVP, positioning, messaging and candidate experience, grounded in evidence',
          status: 'live',
        },
        {
          path: '/recruitment-marketing',
          title: 'Recruitment Marketing & Talent Attraction',
          description: 'Campaigns, media governance and measurement built around hiring outcomes',
          status: 'live',
        },
        {
          path: '/technology-analytics',
          title: 'Recruitment Technology & Analytics',
          description: 'Attribution, intelligence and performance measurement',
          status: 'live',
        },
        {
          path: '/fractional',
          title: 'Fractional & Interim Leadership',
          description: 'Project-based, interim and fractional engagement models',
          status: 'live',
        },
      ],
    },
    {
      path: '/our-approach',
      title: 'Our Approach',
      description: 'How we work and what makes us different',
      status: 'live',
      children: [
        {
          path: '/attraction-diagnostic',
          title: 'Attraction Diagnostic',
          description: 'Paid evidence pass across narrative, channels, candidate experience, and credibility governance',
          status: 'live',
        },
        {
          path: '/our-approach#ai-visibility',
          title: 'AI & Visibility',
          description: 'Optimize for AI-powered search and discovery',
          status: 'live',
        },
      ],
    },
    {
      path: '/insights',
      title: 'Insights',
      children: INDEXABLE_ROUTES.filter(path=>path.startsWith("/insights/")).map(path=>({
        path, title: ROUTE_SEO[path].title.split(" | ")[0], description: ROUTE_SEO[path].description, status: "live" as const,
      })),
      description: 'Perspectives and thinking on talent attraction and employer brand',
      status: 'live',
    },
    {
      path: '/talent-attraction-baseline',
      title: 'Talent Attraction Baseline',
      description: 'Free self-assessment to establish a directional talent attraction baseline',
      status: 'live',
    },
    {
      path: '/contact',
      title: 'Connect',
      description: 'Get in touch with our team',
      status: 'live',
    },
    {
      path: '/partner',
      title: 'Agency Partners',
      description: 'Collaboration opportunities for agencies and consultants',
      status: 'live',
    },
  ];

  // Utility pages
  const utilityPages: PageInfo[] = [
    {
      path: '/privacy',
      title: 'Privacy Policy',
      description: 'How we handle your data',
      status: 'live',
    },
    {
      path: '/terms',
      title: 'Terms of Service',
      description: 'Terms and conditions',
      status: 'live',
    },
    {
      path: '/sitemap',
      title: 'Sitemap',
      description: 'Complete site structure',
      status: 'live',
    },
  ];

  const StatusBadge = ({ status }: { status: PageStatus }) => {
    if (status === 'live') {
      return (
        <span
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs"
          style={{
            backgroundColor: 'rgba(17, 124, 146, 0.1)',
            color: '#0E5A6A',
            fontFamily: 'var(--font-sans)',
            fontWeight: 600,
          }}
        >
          <CheckCircle size={12} />
          Live
        </span>
      );
    }
    return (
      <span
        className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs"
        style={{
          backgroundColor: 'rgba(170, 170, 170, 0.1)',
          color: '#888888',
          fontFamily: 'var(--font-sans)',
          fontWeight: 600,
        }}
      >
        Coming Soon
      </span>
    );
  };

  const PageItem = ({ page, isChild = false }: { page: PageInfo; isChild?: boolean }) => {
    const isExternal = page.path.startsWith('http');

    return (
      <div
        className={`${isChild ? 'ml-8' : ''}`}
        style={{
          borderLeft: isChild ? '2px solid #E5E5E5' : 'none',
          paddingLeft: isChild ? '1.5rem' : '0',
        }}
      >
        <div className="py-3 flex items-start justify-between gap-4 group">
          <div className="flex-1 min-w-0">
            {page.status === 'live' ? (
              isExternal ? (
                <a
                  href={page.path}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 group/link"
                >
                  <span
                    className="group-hover/link:text-[#0E5A6A] transition-colors"
                    style={{
                      fontFamily: 'var(--font-serif)',
                      fontSize: isChild ? '1rem' : '1.125rem',
                      fontWeight: 600,
                      color: '#0A1220',
                    }}
                  >
                    {page.title}
                  </span>
                  <ExternalLink
                    size={16}
                    className="text-gray-400 group-hover/link:text-[#0E5A6A] transition-colors"
                  />
                </a>
              ) : (
                <Link
                  to={page.path}
                  className="group/link"
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontSize: isChild ? '1rem' : '1.125rem',
                    fontWeight: 600,
                    color: '#0A1220',
                  }}
                >
                  <span className="group-hover/link:text-[#0E5A6A] transition-colors">
                    {page.title}
                  </span>
                </Link>
              )
            ) : (
              <span
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: isChild ? '1rem' : '1.125rem',
                  fontWeight: 600,
                  color: '#888888',
                }}
              >
                {page.title}
              </span>
            )}
            <p
              className="mt-1"
              style={{
                fontFamily: 'var(--font-sans)',
                fontSize: '0.875rem',
                color: '#666666',
                lineHeight: 1.5,
              }}
            >
              {page.description}
            </p>
            {page.path && !isChild && (
              <p
                className="mt-1"
                style={{
                  fontFamily: 'var(--font-mono, monospace)',
                  fontSize: '0.75rem',
                  color: '#0E5A6A',
                }}
              >
                {page.path}
              </p>
            )}
          </div>
          <StatusBadge status={page.status} />
        </div>
        {page.children && page.children.length > 0 && (
          <div className="mt-1">
            {page.children.map((child) => (
              <PageItem key={child.path} page={child} isChild />
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <main id="main-content" className="pt-32 pb-20 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-12">
          <h1
            className="mb-4"
            style={{
              fontSize: 'clamp(2rem, 5vw, 3rem)',
              fontWeight: 600,
              fontFamily: 'var(--font-serif)',
              color: '#0A1220',
              lineHeight: 1.2,
            }}
          >
            Sitemap
          </h1>
          <p
            style={{
              fontSize: '1.125rem',
              fontFamily: 'var(--font-sans)',
              color: '#666666',
              lineHeight: 1.6,
            }}
          >
            Complete overview of our website structure and available pages.
          </p>
        </div>

        <p className="mb-10 text-[#0E5A6A]">{INDEXABLE_ROUTES.length} public pages including {INDEXABLE_ROUTES.filter(path=>path.startsWith("/insights/")).length} articles</p>
        {/* Main Navigation Pages */}
        <section className="mb-12">
          <h2
            className="mb-6 pb-3 border-b-2"
            style={{
              fontSize: '1.5rem',
              fontWeight: 600,
              fontFamily: 'var(--font-serif)',
              color: '#0A1220',
              borderColor: '#E5E5E5',
            }}
          >
            Main Navigation
          </h2>
          <div className="space-y-2">
            {sitemap.map((page) => (
              <PageItem key={page.path} page={page} />
            ))}
          </div>
        </section>

        {/* Utility Pages */}
        <section>
          <h2
            className="mb-6 pb-3 border-b-2"
            style={{
              fontSize: '1.5rem',
              fontWeight: 600,
              fontFamily: 'var(--font-serif)',
              color: '#0A1220',
              borderColor: '#E5E5E5',
            }}
          >
            Utility Pages
          </h2>
          <div className="space-y-2">
            {utilityPages.map((page) => (
              <PageItem key={page.path} page={page} />
            ))}
          </div>
        </section>

        {/* CTA */}
        <div className="mt-16 text-center">
          <p
            className="mb-6"
            style={{
              fontFamily: 'var(--font-sans)',
              fontSize: '1.125rem',
              color: '#666666',
            }}
          >
            Have questions or need assistance navigating our site?
          </p>
          <ConnectLink placement="sitemap"
            className="inline-block px-8 py-3 rounded text-white transition-all hover:shadow-2xl hover:scale-105"
            style={{
              background: 'linear-gradient(135deg, #117C92, #0E5A6A)',
              boxShadow: '0 8px 24px rgba(17,124,146,.35)',
              fontFamily: 'var(--font-serif)',
              fontWeight: 600,
              fontSize: '1.0625rem',
            }}
          >
            Connect
          </ConnectLink>
        </div>
      </div>
    </main>
  );
}
