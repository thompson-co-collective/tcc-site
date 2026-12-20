import { Link } from "react-router-dom";
import { SiteLink } from "./SiteDialogs";

/** Reopens the HubSpot consent banner (HubSpot cookie banner API: _hsp.push(['showBanner'])). */
export function openCookiePreferences() {
  const w = window as unknown as { _hsp?: unknown[] };
  w._hsp = w._hsp || [];
  w._hsp.push(["showBanner"]);
}

export function GlobalFooter() {
  return (
    <footer className="midnight">
      <div className="wrap">
        <Link className="logo" to="/" aria-label="Thompson &amp; Co Collective home">
          <img src="/assets/home-v2/signature.svg" width="2400" height="180" alt="" />
        </Link>
        <div className="footlinks">
          <div>
            <h2>Services</h2>
            <SiteLink panel="employer-brand" placement="footer">Employer Brand<span aria-hidden="true">&nbsp;| </span><span className="sr">and </span>Candidate Experience</SiteLink>
            <SiteLink panel="recruitment-marketing" placement="footer">Recruitment Marketing<span aria-hidden="true">&nbsp;| </span><span className="sr">and </span>Talent Attraction</SiteLink>
            <SiteLink panel="technology-analytics" placement="footer">Recruitment Technology &amp; Analytics</SiteLink>
            <SiteLink panel="fractional" placement="footer">Fractional &amp; Interim Leadership</SiteLink>
            <SiteLink panel="diagnostic" placement="footer">Attraction Diagnostic</SiteLink>
            <Link to="/capabilities">All Services</Link>
          </div>
          <div>
            <h2>Company</h2>
            <Link to="/about">The Collective</Link>
            <Link to="/our-approach">Our Approach</Link>
            <SiteLink panel="founder" placement="footer">Meet the Founder</SiteLink>
            <SiteLink panel="partner" placement="footer">Agency Partners</SiteLink>
            <SiteLink panel="contact" placement="footer">Connect</SiteLink>
          </div>
          <div>
            <h2>Insights &amp; Resources</h2>
            <Link to="/insights">Insights</Link>
            <SiteLink panel="baseline" placement="footer">Talent Attraction Baseline</SiteLink>
          </div>
          <div>
            <h2><SiteLink panel="join" placement="footer">Join the Collective</SiteLink></h2>
            <SiteLink panel="bench" placement="footer">Join the Bench</SiteLink>
            <SiteLink panel="careers" placement="footer">Available Positions</SiteLink>
          </div>
        </div>
        <div className="links">
          <div>
            <a href="mailto:hello@thompsoncollective.co">hello@thompsoncollective.co</a>
            <a href="tel:+19804001254">(980) 400-1254</a>
          </div>
          <div>
            <a href="https://linkedin.com/company/thompson-co-collective" target="_blank" rel="noopener noreferrer">LinkedIn</a>
            <a href="https://instagram.com/thompsoncollective" target="_blank" rel="noopener noreferrer">Instagram</a>
            <a href="https://facebook.com/thompsoncollective" target="_blank" rel="noopener noreferrer">Facebook</a>
            <a href="https://youtube.com/@thompsoncollective" target="_blank" rel="noopener noreferrer">YouTube</a>
          </div>
        </div>
        <div className="legal"><span>© 2026 Thompson &amp; Co Collective</span>
          <Link to="/privacy">Privacy</Link>
          <Link to="/terms">Terms</Link>
          <Link to="/sitemap">Sitemap</Link>
          <button type="button" onClick={openCookiePreferences}>Cookie preferences</button>
        </div>
      </div>
    </footer>
  );
}
