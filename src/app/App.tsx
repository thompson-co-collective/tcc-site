import { SiteDialogs } from "./components/SiteDialogs";
import { recruitmentMarketingInsight } from "./seo/recruitmentMarketingInsight";
import { useEffect, lazy, Suspense } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { GlobalHeader } from "./components/GlobalHeader";
import { GlobalFooter } from "./components/GlobalFooter";
import { ExitIntentPopup } from "./components/ExitIntentPopup";
import { FloatingCTA } from "./components/FloatingCTA";
import { PageViewTracker } from "./components/PageViewTracker";
import { RouteMetaManager } from "./components/RouteMetaManager";
import HomePage from "./pages/HomePage";
import { persistClickIds } from "./lib/leadCapture";

// Lazy load pages for better performance
const ContactPage = lazy(() => import("./pages/ContactPage"));
const PartnerPage = lazy(() => import("./pages/PartnerPage"));
const CapabilitiesPage = lazy(() => import("./pages/CapabilitiesPage"));
const EmployerBrandPage = lazy(() => import("./pages/EmployerBrandPage"));
const RecruitmentMarketingPage = lazy(() => import("./pages/RecruitmentMarketingPage"));
const FractionalPage = lazy(() => import("./pages/FractionalPage"));
const TechnologyAnalyticsPage = lazy(() => import("./pages/TechnologyAnalyticsPage"));
const OurApproachPage = lazy(() => import("./pages/OurApproachPage"));
const AboutPage = lazy(() => import("./pages/AboutPage"));
const InsightsPage = lazy(() => import("./pages/InsightsPage"));
const PrivacyPage = lazy(() => import("./pages/PrivacyPage"));
const TermsPage = lazy(() => import("./pages/TermsPage"));
const SitemapPage = lazy(() => import("./pages/SitemapPage"));
const BaselinePage = lazy(() => import("./pages/BaselinePage"));
const AttractionDiagnosticPage = lazy(() => import("./pages/AttractionDiagnosticPage"));
const WhatIsRecruitmentMarketing = lazy(() => import("./pages/insights/WhatIsRecruitmentMarketing"));
const RecruitmentMarketingStrategy = lazy(() => import("./pages/insights/RecruitmentMarketingStrategy"));
const WhyEmployerBrandsFail = lazy(() => import("./pages/insights/WhyEmployerBrandsFail"));
const TheQuietCollapseOfJobBoardStrategy = lazy(() => import("./pages/insights/TheQuietCollapseOfJobBoardStrategy"));
const MostCompaniesAreAtStageOne = lazy(() => import("./pages/insights/MostCompaniesAreAtStageOne"));
const TheHiddenCostOfBadHiring = lazy(() => import("./pages/insights/TheHiddenCostOfBadHiring"));
const OptimizingForAISearch = lazy(() => import("./pages/insights/OptimizingForAISearch"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));

// Keep Google Ads click ids (gclid, campaign_id, ad_id) from the landing URL for later form submits.
function ClickIdPersistence() {
  useEffect(() => {
    persistClickIds();
  }, []);
  return null;
}

// Scroll to top on route change; when the URL has a #section, scroll to it once the
// (lazy-loaded) page has rendered it, leaving room for the fixed header.
function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }
    const id = hash === "#book" ? "inquiry" : decodeURIComponent(hash.slice(1));
    let tries = 0;
    let timer: ReturnType<typeof setTimeout>;
    const seek = () => {
      const el = document.getElementById(id);
      if (el) {
        window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 96, behavior: "auto" });
      } else if (tries++ < 40) {
        timer = setTimeout(seek, 50);
      } else {
        window.scrollTo(0, 0);
      }
    };
    seek();
    return () => clearTimeout(timer);
  }, [pathname, hash]);

  return null;
}

// Preserve campaign parameters and anchors on legacy client-side navigation.
function LegacyScorecardRedirect() {
  const { search, hash } = useLocation();
  return <Navigate to={{ pathname: "/talent-attraction-baseline", search, hash }} replace />;
}

// Skip link component
function SkipLink() {
  return (
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#0E5A6A] focus:text-white focus:rounded"
    >
      Skip to main content
    </a>
  );
}

// Loading component for lazy-loaded pages
function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#117C92]"></div>
    </div>
  );
}

export function AppContent() {
  const isHome = useLocation().pathname === "/";
  return (
    <HelmetProvider>
      <div id="top" className="min-h-screen bg-white">
        <SkipLink />
        <ScrollToTop />
        <ClickIdPersistence />
        <RouteMetaManager />
        <PageViewTracker />

        <SiteDialogs>
          <div className={`tcc-home site-header${isHome ? " site-header-home" : ""}`}>
            <GlobalHeader />
          </div>

        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/capabilities" element={<CapabilitiesPage />} />
            <Route path="/employer-brand" element={<EmployerBrandPage />} />
            <Route path="/recruitment-marketing" element={<RecruitmentMarketingPage />} />
            <Route path="/fractional" element={<FractionalPage />} />
            <Route path="/technology-analytics" element={<TechnologyAnalyticsPage />} />
            <Route path="/our-approach" element={<OurApproachPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/talent-attraction-baseline" element={<BaselinePage />} />
            <Route path="/scorecard" element={<LegacyScorecardRedirect />} />
            <Route path="/baseline" element={<LegacyScorecardRedirect />} />

            {/* Client-side fallbacks; Cloudflare issues 301s for direct requests. */}
            <Route path="/audit" element={<LegacyScorecardRedirect />} />
            <Route path="/talent-maturity-audit" element={<LegacyScorecardRedirect />} />

            <Route path="/attraction-diagnostic" element={<AttractionDiagnosticPage />} />
            <Route path="/insights" element={<InsightsPage />} />
            <Route path="/insights/what-is-recruitment-marketing" element={<WhatIsRecruitmentMarketing />} />
            <Route path={recruitmentMarketingInsight.path} element={<RecruitmentMarketingStrategy />} />
            <Route path={recruitmentMarketingInsight.legacyPath} element={<Navigate to={recruitmentMarketingInsight.path} replace />} />

            <Route
              path="/insights/why-employer-brands-fail"
              element={<WhyEmployerBrandsFail />}
            />

            <Route
              path="/insights/job-board-strategy"
              element={<TheQuietCollapseOfJobBoardStrategy />}
            />

            <Route
              path="/insights/talent-maturity-gap"
              element={<MostCompaniesAreAtStageOne />}
            />

            <Route
              path="/insights/hidden-cost-bad-hiring"
              element={<TheHiddenCostOfBadHiring />}
            />

            <Route
              path="/insights/ai-search-optimization"
              element={<OptimizingForAISearch />}
            />

            <Route path="/blog" element={<Navigate to="/insights" replace />} />
            <Route path="/partner" element={<PartnerPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/sitemap" element={<SitemapPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>

          <div className="tcc-home site-footer"><GlobalFooter /></div>
        </SiteDialogs>

        {!isHome && (
          <>
            <ExitIntentPopup />
            <FloatingCTA />
          </>
        )}
      </div>
    </HelmetProvider>
  );
}

export default function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}
