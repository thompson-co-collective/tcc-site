import { Link } from "react-router-dom";
import { SiteLink } from "./SiteDialogs";

import { useEffect, useRef, useState } from "react";
import { optionalTracking } from "../lib/leadCapture";

export function GlobalFooter() {
  const dialog=useRef<HTMLDialogElement>(null);
  const [ask,setAsk]=useState(false);
  const [top,setTop]=useState(false);
  useEffect(()=>{
    const update = () => setTop((window.matchMedia("(max-width:899px), (max-height:639px)").matches || (window.scrollY < 40 && !location.hash)) && !document.querySelector(".tcc-baseline"));
    update();
    window.addEventListener("scroll",update,{passive:true});
    return ()=>window.removeEventListener("scroll",update);
  },[]);
  const [optional,setOptional]=useState(false);
  const [warning,setWarning]=useState(false);
  useEffect(() => {
    try { setAsk(!localStorage.getItem("tcc_optional")); } catch { setAsk(true); }
    setOptional(optionalTracking());
  },[]);
  function openCookiePreferences() {setOptional(ask || optionalTracking()); dialog.current?.showModal();}
  function save(enabled:boolean) {
    try {
      localStorage.setItem("tcc_optional",enabled?"yes":"no");
      if (!enabled) {
        sessionStorage.removeItem("tcc_click_ids");
        sessionStorage.removeItem("tcc_attribution_utms");
        for (const item of document.cookie.split(";")) {
          const key = item.split("=")[0].trim();
          if (/^(_ga($|_)|_gid$|_gcl_|_fbp$|hubspotutk$|__hs)/.test(key)) {
            for (const domain of ["","; Domain=thompsoncollective.co"]) document.cookie=key+"=; Max-Age=0; Path=/"+domain;
          }
        }
      }
    } catch { setWarning(true); return; }
    setAsk(false);
    dialog.current?.close();
    location.reload();
  }
  return (
    <>
      {ask && <aside className={top ? "cookie-note first-visit" : "cookie-note"} aria-label="Cookie choices">
        <span>Optional cookies help us measure visits and campaign results.</span>
        <button onClick={openCookiePreferences}>Update preferences</button>
        <button onClick={()=>save(true)}>Accept optional</button>
        {warning && <span role="alert">Storage is unavailable. Optional tags stay off.</span>}
      </aside>}
      <dialog className="cookie-settings" ref={dialog} aria-labelledby="cookie-title">
        <h2 id="cookie-title">Cookie preferences</h2>
        <label>Required <input type="checkbox" role="switch" checked disabled /></label>
        <label>Optional analytics and advertising <input type="checkbox" role="switch" checked={optional} onChange={e=>setOptional(e.target.checked)} /></label>
        <p>Saving refreshes this page. You can change your choices in the footer.</p>
        <a href="/privacy">Privacy policy</a>
        <button onClick={()=>save(optional)}>Save preferences</button>
        <button onClick={()=>dialog.current?.close()}>Cancel</button>
        {warning && <p role="alert">Your browser could not save this choice.</p>}
      </dialog>
    <footer className="midnight">
      <div className="wrap">
        <Link className="logo" to="/" aria-label="Thompson &amp; Co Collective home">
          <img src="/assets/home-v2/signature.svg" width="2400" height="180" alt="" />
        </Link>
        <div className="footlinks">
          <div>
            <h2>Services</h2>
            <SiteLink panel="employer-brand" placement="footer">Employer Brand &amp; Candidate Experience</SiteLink>
            <SiteLink panel="recruitment-marketing" placement="footer">Recruitment Marketing &amp; Talent Attraction</SiteLink>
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
    </footer></>
  );
}
