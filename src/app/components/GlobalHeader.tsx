import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { SiteLink } from "./SiteDialogs";

export function GlobalHeader() {
  const location = useLocation();
  const [menu, setMenu] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  function close() {
    setMobile(false);
    setMenu(null);
  }

  useEffect(() => { close(); }, [location]);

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
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) close();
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
        <Link className="logo" to="/" aria-label="Thompson &amp; Co Collective home">
          <img src="/assets/home-v2/signature.svg" width="2400" height="180" alt="" />
        </Link>
        <button className="mobile" type="button" aria-expanded={mobile} aria-controls="nav" onClick={() => { setMobile(!mobile); setMenu(null); }}>Menu <i></i></button>
        <nav onFocus={event => {
          if (menu && !event.target.closest("nav > div")?.contains(document.getElementById(menu))) setMenu(null);
      }} className={mobile ? "open" : undefined} id="nav" aria-label="Main navigation">
          <div>
            <button className="trigger" type="button" aria-expanded={menu === "service-menu"} aria-controls="service-menu"
              onClick={() => setMenu(menu === "service-menu" ? null : "service-menu")}
              onKeyDown={openWithArrow}>Services</button>
            <div className="dropdown" id="service-menu" hidden={menu !== "service-menu"}>
              <SiteLink panel="employer-brand" placement={mobile ? "mobile_menu" : "header"}>Employer Brand<span aria-hidden="true">&nbsp;| </span><span className="sr">and </span>Candidate Experience</SiteLink>
              <SiteLink panel="recruitment-marketing" placement={mobile ? "mobile_menu" : "header"}>Recruitment Marketing<span aria-hidden="true">&nbsp;| </span><span className="sr">and </span>Talent Attraction</SiteLink>
              <SiteLink panel="technology-analytics" placement={mobile ? "mobile_menu" : "header"}>Recruitment Technology &amp; Analytics</SiteLink>
              <SiteLink panel="fractional" placement={mobile ? "mobile_menu" : "header"}>Fractional &amp; Interim Leadership</SiteLink>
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
              <SiteLink panel="founder" placement={mobile ? "mobile_menu" : "header"}>Meet the Founder</SiteLink>
              <SiteLink panel="join" placement={mobile ? "mobile_menu" : "header"}>Join the Collective</SiteLink>
            </div>
          </div>
          <Link to="/insights">Insights</Link>
          <SiteLink panel="contact" className="btn teal" placement={mobile ? "mobile_menu" : "header"}>Connect <span aria-hidden="true"><ArrowUpRight className="arrow" aria-hidden="true" /></span></SiteLink>
        </nav>
      </div>
    </header>
  );
}
