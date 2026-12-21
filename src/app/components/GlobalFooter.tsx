import { Link } from "react-router-dom";
import { Facebook, Instagram, Linkedin, Mail, Phone, Youtube } from "lucide-react";
import { FOOTER_GROUPS } from "../lib/navigation";

/**
 * Global footer. Link labels and order come from src/app/lib/navigation.ts (shared with the header).
 * Colors, type and states come from the --tcc-nav-* tokens and .tcc-footer-* classes in theme.css.
 */

const LOGO_SRC = "/brand/tcc-signature-horizontal-white-teal.svg";
const LOGO_RATIO = 16256.8749 / 1221.8;

const SOCIAL = [
  { label: "LinkedIn", href: "https://linkedin.com/company/thompson-co-collective", Icon: Linkedin, external: true },
  { label: "Instagram", href: "https://instagram.com/thompsoncollective", Icon: Instagram, external: true },
  { label: "Facebook", href: "https://facebook.com/thompsoncollective", Icon: Facebook, external: true },
  { label: "YouTube", href: "https://youtube.com/@thompsoncollective", Icon: Youtube, external: true },
  { label: "Email", href: "mailto:hello@thompsoncollective.co", Icon: Mail, external: false },
  { label: "Phone", href: "tel:+19804001254", Icon: Phone, external: false },
];

/** Reopens the HubSpot consent banner (HubSpot cookie banner API: _hsp.push(['showBanner'])). */
export function openCookiePreferences() {
  const w = window as unknown as { _hsp?: unknown[] };
  w._hsp = w._hsp || [];
  w._hsp.push(["showBanner"]);
}

export function GlobalFooter() {
  return (
    <footer role="contentinfo" className="tcc-footer">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10">
        <div className="grid grid-cols-2 md:grid-cols-12 gap-x-8 gap-y-10">
          {/* Brand */}
          <div className="col-span-2 md:col-span-12 lg:col-span-3">
            <Link to="/" className="tcc-nav-logo inline-block" aria-label="Thompson & Co Collective, home">
              <img
                src={LOGO_SRC}
                alt=""
                className="block h-[20px] w-auto"
                width={Math.round(20 * LOGO_RATIO)}
                height={20}
                loading="lazy"
              />
            </Link>
            <p
              className="mt-5"
              style={{
                fontFamily: "Georgia, serif",
                fontSize: "16px",
                fontStyle: "italic",
                lineHeight: 1.6,
                color: "var(--tcc-nav-text)",
              }}
            >
              The collective approach to talent attraction.
            </p>
            <p className="tcc-footer-muted mt-2">Charlotte, NC Metro</p>

            <ul className="mt-6 flex items-center gap-5" aria-label="Connect with Thompson & Co Collective">
              {SOCIAL.map(({ label, href, Icon, external }) => (
                <li key={label}>
                  <a
                    href={href}
                    className="tcc-footer-icon"
                    aria-label={label}
                    {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  >
                    <Icon strokeWidth={1.6} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Link groups */}
          {FOOTER_GROUPS.map((group) => (
            <nav
              key={group.heading}
              aria-label={group.heading}
              className={group.heading === "Services" ? "md:col-span-4 lg:col-span-3" : "md:col-span-4 lg:col-span-2"}
            >
              <h3 className="tcc-footer-heading">{group.heading}</h3>
              <ul className="space-y-2.5">
                {group.links.map((link) => (
                  <li key={link.to}>
                    <Link to={link.to} className="tcc-footer-link" data-nav-location="footer">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>

      {/* Utility bar */}
      <div style={{ borderTop: "1px solid var(--tcc-nav-border)" }}>
        {/* Extra bottom space on small screens keeps the floating Baseline button off the legal links. */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-24 md:pb-5 flex flex-col md:flex-row justify-between items-center gap-3">
          <p className="tcc-footer-muted" style={{ margin: 0 }}>
            © 2026 Thompson & Co Collective. All rights reserved.
          </p>
          <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 tcc-footer-muted">
            <li>
              <Link to="/privacy" className="tcc-footer-utility">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link to="/terms" className="tcc-footer-utility">
                Terms
              </Link>
            </li>
            <li>
              <button
                type="button"
                onClick={openCookiePreferences}
                className="tcc-footer-utility"
              >
                Cookie Preferences
              </button>
            </li>
            <li>
              <Link to="/sitemap" className="tcc-footer-utility">
                Sitemap
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
