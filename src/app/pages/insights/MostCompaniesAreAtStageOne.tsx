
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";


export default function MostCompaniesAreAtStageOne() {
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
            Where Talent Attraction Plans and Practice Diverge
          </h1>
          <p className="text-lg text-gray-600 leading-relaxed">
            Compare what leadership believes is in place with the decisions, evidence and follow-through a hiring team can show.
          </p>
          <div className="mt-6 text-sm text-gray-500">
            By Candice Thompson
          </div>
        </header>

        {/* Article Content */}
        <div className="prose prose-lg max-w-none">
          <h2>Test one hiring priority</h2>
          <p>Choose a role that has stayed open across several recruiting cycles. Ask the recruiting lead, hiring manager and media partner what has changed since the last cycle. Ask each to show the record behind the answer.</p>
          <h2>Compare three decisions</h2>
          <p><strong>Where did the budget move?</strong> Reconcile the channel report to qualified applicants and hires. A lower cost per application can hide a shortage of qualified candidates.</p>
          <p><strong>What could a candidate verify?</strong> Find one claim about schedule, advancement or flexibility in the posting. Compare it with the hiring manager’s explanation and the offer.</p>
          <p><strong>Who can act?</strong> Identify who can change the posting or reallocate spend, what evidence they need and when the decision will be reviewed.</p>
          <h2>Record the gaps</h2>
          <p>The Talent Attraction Baseline uses 15 questions across five dimensions. Choose “Not sure” where evidence is missing. The profile reflects the answers you supplied. A paid Diagnostic can test them against actual materials and data.</p>
        </div>

        {/* CTA */}
        <div className="mt-16">
          <p className="mt-10 mb-6"><a className="underline text-[#0E5A6A] font-semibold" href="/baseline">Start the free Baseline →</a></p>
        </div>
      </article>
    </main>
  );
}
