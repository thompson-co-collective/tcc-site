import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { openCookiePreferences } from "../components/GlobalFooter";
import { HomeLink } from "./HomeDialogs";

export function HomeHeader() {
  const [menu, setMenu] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  function close() {
    setMobile(false);
    setMenu(null);
  }

  function openWithArrow(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key !== "ArrowDown") return;
    event.preventDefault();
    const button = event.currentTarget;
    setMenu(button.getAttribute("aria-controls"));
    requestAnimationFrame(() => button.nextElementSibling?.querySelector("a")?.focus());
  }

  useEffect(() => {
    const query = window.matchMedia("(max-width:970px)");
    function outside(event: PointerEvent) {
      if (!headerRef.current?.contains(event.target as Node)) close();
    }
    document.addEventListener("pointerdown", outside);
    query.addEventListener("change", close);
    return () => {
      document.removeEventListener("pointerdown", outside);
      query.removeEventListener("change", close);
    };
  }, []);

  return (
    <header ref={headerRef} onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) close();
      }} onClick={event => {
        if ((event.target as HTMLElement).closest("a")) close();
      }} onKeyDown={event => {
        if (event.key !== "Escape") return;
        if (menu) {
          headerRef.current?.querySelector<HTMLButtonElement>(`[aria-controls="${menu}"]`)?.focus();
          setMenu(null);
        } else if (mobile) {
          headerRef.current?.querySelector<HTMLButtonElement>(".mobile")?.focus();
          close();
        }
      }}>
      <div className="wrap bar">
        <a className="logo" href="#top" aria-label="Thompson &amp; Co Collective home">
          <img src="/assets/home-v2/signature.svg" width="2400" height="180" alt="" /></a>
        <button className="mobile" type="button" aria-expanded={mobile} aria-controls="nav" onClick={() => { setMobile(!mobile); setMenu(null); }}>Menu <i></i></button>
        <nav onFocus={event => {
          if (menu && !event.target.closest("nav > div")?.contains(document.getElementById(menu))) setMenu(null);
      }} className={mobile ? "open" : undefined} id="nav" aria-label="Main navigation">
          <div>
            <button className="trigger" type="button" aria-expanded={menu === "service-menu"} aria-controls="service-menu"
              onClick={() => setMenu(menu === "service-menu" ? null : "service-menu")}
              onKeyDown={openWithArrow}>Services</button>
            <div className="dropdown" id="service-menu" hidden={menu !== "service-menu"}>
              <HomeLink panel="employer-brand" placement={mobile ? "mobile_menu" : "header"}>Employer Brand<span aria-hidden="true">&nbsp;| </span><span className="sr">and </span>Candidate Experience</HomeLink>
              <HomeLink panel="recruitment-marketing" placement={mobile ? "mobile_menu" : "header"}>Recruitment Marketing<span aria-hidden="true">&nbsp;| </span><span className="sr">and </span>Talent Attraction</HomeLink>
              <HomeLink panel="technology-analytics" placement={mobile ? "mobile_menu" : "header"}>Recruitment Technology &amp; Analytics</HomeLink>
              <HomeLink panel="fractional" placement={mobile ? "mobile_menu" : "header"}>Fractional &amp; Interim Leadership</HomeLink>
              <Link to="/capabilities" className="all">All Services <ArrowRight className="arrow" aria-hidden="true" /></Link>
            </div>
          </div>
          <div>
            <button className="trigger" type="button" aria-expanded={menu === "about-menu"} aria-controls="about-menu"
              onClick={() => setMenu(menu === "about-menu" ? null : "about-menu")}
              onKeyDown={openWithArrow}>About Us</button>
            <div className="dropdown" id="about-menu" hidden={menu !== "about-menu"}>
              <Link to="/about">The Collective</Link>
              <Link to="/our-approach">Our Approach</Link>
              <HomeLink panel="founder" placement={mobile ? "mobile_menu" : "header"}>Meet the Founder</HomeLink>
              <HomeLink panel="join" placement={mobile ? "mobile_menu" : "header"}>Join the Collective</HomeLink>
            </div>
          </div>
          <Link to="/insights">Insights</Link>
          <HomeLink panel="contact" className="btn teal" placement={mobile ? "mobile_menu" : "header"}>Connect <span aria-hidden="true"><ArrowUpRight className="arrow" aria-hidden="true" /></span></HomeLink>
        </nav>
      </div>
    </header>
  );
}

export function HomeFooter() {
  return (
    <footer className="midnight">
      <div className="wrap">
        <a className="logo" href="#top" aria-label="Thompson &amp; Co Collective home">
          <img src="/assets/home-v2/signature.svg" width="2400" height="180" alt="" /></a>
        <div className="footlinks">
          <div>
            <h2>Services</h2>
            <HomeLink panel="employer-brand" placement="footer">Employer Brand<span aria-hidden="true">&nbsp;| </span><span className="sr">and </span>Candidate Experience</HomeLink>
            <HomeLink panel="recruitment-marketing" placement="footer">Recruitment Marketing<span aria-hidden="true">&nbsp;| </span><span className="sr">and </span>Talent Attraction</HomeLink>
            <HomeLink panel="technology-analytics" placement="footer">Recruitment Technology &amp; Analytics</HomeLink>
            <HomeLink panel="fractional" placement="footer">Fractional &amp; Interim Leadership</HomeLink>
            <HomeLink panel="diagnostic" placement="footer">Attraction Diagnostic</HomeLink>
            <Link to="/capabilities">All Services</Link>
          </div>
          <div>
            <h2>Company</h2>
            <Link to="/about">The Collective</Link>
            <Link to="/our-approach">Our Approach</Link>
            <HomeLink panel="founder" placement="footer">Meet the Founder</HomeLink>
            <HomeLink panel="partner" placement="footer">Agency Partners</HomeLink>
            <HomeLink panel="contact" placement="footer">Contact</HomeLink>
          </div>
          <div>
            <h2>Insights &amp; Resources</h2>
            <Link to="/insights">Insights</Link>
            <HomeLink panel="baseline" placement="footer">Talent Attraction Baseline</HomeLink>
          </div>
          <div>
            <h2><HomeLink panel="join" placement="footer">Join the Collective</HomeLink></h2>
            <HomeLink panel="bench" placement="footer">Join the Bench</HomeLink>
            <HomeLink panel="careers" placement="footer">Available Positions</HomeLink>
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
