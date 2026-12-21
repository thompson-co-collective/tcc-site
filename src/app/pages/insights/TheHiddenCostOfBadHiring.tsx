
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";


export default function TheHiddenCostOfBadHiring() {
  return (
    <main id="main-content" className="pt-24 pb-20">
      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Link */}
        <Link 
          to="/insights" 
          className="inline-flex items-center gap-2 text-[#117C92] hover:text-[#0D7377] transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Insights
        </Link>

        {/* Article Header */}
        <header className="mb-12">
          <div className="text-sm font-medium text-[#117C92] uppercase tracking-wide mb-4">
            TALENT STRATEGY
          </div>
          <h1 
            className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6"
            style={{ 
              fontFamily: 'var(--font-serif)',
              lineHeight: 1.2,
              color: '#0A1220'
            }}
          >
            The Hidden Cost of Bad Hiring Decisions
          </h1>
          <p className="text-lg text-gray-600 leading-relaxed">
            Estimate the cost of reopening a role using your own recruiting, coverage and training expenses.
          </p>
          <div className="mt-6 text-sm text-gray-500">
            By Candice Thompson
          </div>
        </header>

        {/* Article Content */}
        <div className="prose prose-lg max-w-none">
          <h2>Build the estimate from costs you can verify</h2>
          <p>Start with the date the role reopened. Compare the additional cost of the second search with what you would have spent if the first placement had continued. Keep standard salary and routine onboarding outside the incremental total.</p>
          <h2>An illustrative example</h2>
          <p>Assume a team spends $1,200 on additional recruitment media, pays $1,800 for temporary coverage and repeats 30 hours of training at a loaded cost of $40 per hour.</p>
          <ul><li>Recruitment media and coverage total $3,000.</li><li>Repeated training costs 30 × $40, or $1,200.</li><li>Estimated incremental cost is $4,200 for this role.</li></ul>
          <p>These are hypothetical inputs. Substitute invoices, paid hours and the relevant labor rates. Keep opportunity costs separate where the same missed output is already covered by temporary staffing.</p>
          <h2>What should change?</h2>
          <p>Review the original posting, screening criteria, interview notes and first-month expectations. If a schedule requirement surfaced only after acceptance, fix the disclosure before reinvesting in the same media plan.</p>
        </div>

        {/* CTA */}
        <div className="mt-16">
          <p className="mt-10 mb-6"><a className="underline text-[#0E5A6A] font-semibold" href="/technology-analytics">Review source-to-hire measurement →</a></p>
        </div>
      </article>
    </main>
  );
}
