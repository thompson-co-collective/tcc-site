import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { Link, useLocation } from "react-router-dom";
import { ChevronDown, Menu, X } from "lucide-react";
import {
  ABOUT_LABEL,
  ABOUT_MENU,
  ALL_SERVICES,
  INSIGHTS,
  PRIMARY_CTA,
  SERVICES_MENU,
  isCurrent,
  type NavLink,
} from "../lib/navigation";

type MenuId = "services" | "about";

// Approved dark-background variant (white ampersand) for legibility on the midnight header.
const LOGO_SRC = "/brand/tcc-signature-horizontal-white-teal.svg";
const LOGO_RATIO = 16256.8749 / 1221.8; // approved lockup viewBox

function trackCta(location: string) {
  const w = window as unknown as { gtag?: (...args: unknown[]) => void };
  w.gtag?.("event", "cta_primary_clicked", {
    event_category: "conversion",
    cta_location: location,
    cta_label: "lets_connect", // legacy key kept for reporting continuity
    cta_text: "book_a_clarity_call",
  });
}

export function GlobalHeader() {
  const location = useLocation();
  const [openMenu, setOpenMenu] = useState<MenuId | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileGroup, setMobileGroup] = useState<MenuId | null>(null);
  const navRef = useRef<HTMLDivElement>(null);
  const triggerRefs = { services: useRef<HTMLButtonElement>(null), about: useRef<HTMLButtonElement>(null) };
  const mobileToggleRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // A pointer that hovers then clicks should not close the menu it just opened.
  const openedByHover = useRef(false);

  // Reset all menus on navigation.
  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
    setMobileGroup(null);
  }, [location.pathname, location.hash]);

  // Desktop: outside click and Escape close the open menu.
  useEffect(() => {
    if (!openMenu) return;
    const onPointer = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) setOpenMenu(null);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        const current = openMenu;
        setOpenMenu(null);
        triggerRefs[current].current?.focus();
      }
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openMenu]);

  // Mobile drawer: lock scroll, focus the drawer, restore focus on close.
  useEffect(() => {
    if (!mobileOpen) return;
    document.body.style.overflow = "hidden";
    drawerRef.current?.querySelector<HTMLElement>("button, a")?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const toggle = mobileToggleRef.current;
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
      toggle?.focus();
    };
  }, [mobileOpen]);

  // Close the drawer if the viewport grows to the desktop layout.
  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px)");
    const onChange = () => query.matches && setMobileOpen(false);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  const trapFocus = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Tab" || !drawerRef.current) return;
    const focusable = Array.from(drawerRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"));
    if (focusable.length === 0) return;
    const first = focusable.at(0)!;
    const last = focusable.at(-1)!;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const hoverOpen = (id: MenuId) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    if (openMenu !== id) openedByHover.current = true;
    setOpenMenu(id);
  };
  const hoverClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpenMenu(null), 150);
  };

  const groupActive = (links: NavLink[]) => links.some((l) => isCurrent(l, location.pathname, location.hash));
  const servicesActive = groupActive([...SERVICES_MENU, ALL_SERVICES]);
  const aboutActive = groupActive(ABOUT_MENU);

  const dropdown = (id: MenuId, label: string, links: NavLink[], overview?: NavLink) => {
    const open = openMenu === id;
    const active = id === "services" ? servicesActive : aboutActive;
    return (
      <li className="relative" onMouseEnter={() => hoverOpen(id)} onMouseLeave={hoverClose}>
        <button
          ref={triggerRefs[id]}
          type="button"
          className="tcc-nav-link"
          data-active={active ? "true" : undefined}
          aria-expanded={open}
          aria-controls={`${id}-menu`}
          onClick={() => {
            if (open && openedByHover.current) {
              openedByHover.current = false;
              return;
            }
            openedByHover.current = false;
            setOpenMenu(open ? null : id);
          }}
        >
          {label}
          <ChevronDown size={14} aria-hidden="true" className={`opacity-80 transition-transform motion-reduce:transition-none ${open ? "rotate-180" : ""}`} />
        </button>
        {/* Always in the HTML so crawlers see the links; hidden until opened. */}
        <div id={`${id}-menu`} hidden={!open} className="absolute left-0 top-full pt-3">
          <div className="tcc-nav-panel">
            <ul>
              {links.map((link) => {
                const current = isCurrent(link, location.pathname, location.hash);
                return (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      className="tcc-nav-item"
                      aria-current={current ? "page" : undefined}
                      data-nav-location="header"
                    >
                      {link.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
            {overview && (
              <div className="tcc-nav-divider">
                <Link
                  to={overview.to}
                  className="tcc-nav-overview"
                  aria-current={isCurrent(overview, location.pathname, location.hash) ? "page" : undefined}
                  data-nav-location="header"
                >
                  {overview.label} <span aria-hidden="true">→</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      </li>
    );
  };

  const mobileGroupBlock = (id: MenuId, label: string, links: NavLink[], overview?: NavLink) => {
    const open = mobileGroup === id;
    return (
      <li style={{ borderBottom: "1px solid var(--tcc-nav-border)" }}>
        <button
          type="button"
          className="w-full flex items-center justify-between py-4 text-left"
          style={{ fontFamily: "var(--font-sans)", fontSize: "1rem", fontWeight: 500, minHeight: "48px", color: "var(--tcc-nav-text-strong)" }}
          aria-expanded={open}
          aria-controls={`mobile-${id}`}
          onClick={() => setMobileGroup(open ? null : id)}
        >
          {label}
          <ChevronDown size={20} aria-hidden="true" className={`transition-transform motion-reduce:transition-none ${open ? "rotate-180" : ""}`} />
        </button>
        <ul id={`mobile-${id}`} hidden={!open} className="pb-3">
          {[...links, ...(overview ? [overview] : [])].map((link) => {
            const current = isCurrent(link, location.pathname, location.hash);
            return (
              <li key={link.to}>
                <Link
                  to={link.to}
                  className={`block py-3 pl-4 ${current ? "font-semibold" : "hover:opacity-100"}`}
                  style={{
                    fontFamily: "var(--font-sans)",
                    fontSize: "0.9375rem",
                    color: current ? "var(--tcc-nav-text-strong)" : "var(--tcc-nav-text)",
                    borderLeft: current ? "2px solid var(--tcc-nav-accent-light)" : "2px solid transparent",
                    minHeight: "44px",
                  }}
                  aria-current={current ? "page" : undefined}
                  data-nav-location="mobile_menu"
                >
                  {link === overview ? `${link.label} →` : link.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </li>
    );
  };

  return (
    <>
      <header className="tcc-nav-bar fixed top-0 left-0 right-0 z-50">
        <div ref={navRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 lg:h-[72px] flex items-center justify-between gap-6">
          <Link to="/" className="tcc-nav-logo flex-shrink-0" aria-label="Thompson & Co Collective, home">
            <img
              src={LOGO_SRC}
              alt=""
              className="block h-[16px] sm:h-[18px] lg:h-[20px] w-auto"
              width={Math.round(20 * LOGO_RATIO)}
              height={20}
            />
          </Link>

          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-8">
              {dropdown("services", "Services", SERVICES_MENU, ALL_SERVICES)}
              {dropdown("about", ABOUT_LABEL, ABOUT_MENU)}
              <li>
                <Link
                  to={INSIGHTS.to}
                  className="tcc-nav-link"
                  data-active={location.pathname.startsWith("/insights") ? "true" : undefined}
                  aria-current={isCurrent(INSIGHTS, location.pathname, location.hash) ? "page" : undefined}
                  data-nav-location="header"
                >
                  {INSIGHTS.label}
                </Link>
              </li>
              <li>
                <Link
                  to={PRIMARY_CTA.to}
                  className="tcc-nav-cta"
                  data-cta-label="lets_connect"
                  data-cta-location="header"
                  data-cta-type="primary"
                  onClick={() => trackCta("header")}
                >
                  {PRIMARY_CTA.label}
                </Link>
              </li>
            </ul>
          </nav>

          <button
            ref={mobileToggleRef}
            type="button"
            className="lg:hidden p-2 text-white hover:bg-white/10 rounded"
            style={{ minHeight: "44px", minWidth: "44px" }}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            onClick={() => setMobileOpen((open) => !open)}
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </header>

      {mobileOpen && (
        <>
          <div className="fixed inset-0 bg-black/60 z-40 lg:hidden" onClick={() => setMobileOpen(false)} aria-hidden="true" />
          <div
            ref={drawerRef}
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            onKeyDown={trapFocus}
            className="fixed top-0 right-0 bottom-0 w-full sm:max-w-sm z-50 lg:hidden overflow-y-auto"
            style={{ background: "var(--tcc-nav-bg)" }}
          >
            <div className="flex justify-between px-4 h-16 items-center" style={{ borderBottom: "1px solid var(--tcc-nav-border)" }}>
              <img src={LOGO_SRC} alt="" aria-hidden="true" className="block h-[16px] w-auto" />
              <button
                type="button"
                className="p-2 text-white hover:bg-white/10 rounded"
                style={{ minHeight: "44px", minWidth: "44px" }}
                aria-label="Close menu"
                onClick={() => setMobileOpen(false)}
              >
                <X size={24} />
              </button>
            </div>
            <nav aria-label="Main" className="px-6 py-4">
              <ul>
                {mobileGroupBlock("services", "Services", SERVICES_MENU, ALL_SERVICES)}
                {mobileGroupBlock("about", ABOUT_LABEL, ABOUT_MENU)}
                <li style={{ borderBottom: "1px solid var(--tcc-nav-border)" }}>
                  <Link
                    to={INSIGHTS.to}
                    className="block py-4"
                    style={{ fontFamily: "var(--font-sans)", fontSize: "1rem", fontWeight: 500, minHeight: "48px", color: "var(--tcc-nav-text-strong)" }}
                    aria-current={isCurrent(INSIGHTS, location.pathname, location.hash) ? "page" : undefined}
                    data-nav-location="mobile_menu"
                  >
                    {INSIGHTS.label}
                  </Link>
                </li>
              </ul>
              <Link
                to={PRIMARY_CTA.to}
                className="tcc-nav-cta mt-6 w-full"
                style={{ minHeight: "48px", fontSize: "0.9375rem" }}
                data-cta-label="lets_connect"
                data-cta-location="mobile_menu"
                data-cta-type="primary"
                onClick={() => trackCta("mobile_menu")}
              >
                {PRIMARY_CTA.label}
              </Link>
            </nav>
          </div>
        </>
      )}
    </>
  );
}
