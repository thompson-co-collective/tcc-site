import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { PAGE_SERVICE_INTEREST } from "../lib/leadCapture";
import { trackEvent } from "../lib/analytics";

const paths = {
  "employer-brand": "/employer-brand",
  "recruitment-marketing": "/recruitment-marketing",
  "technology-analytics": "/technology-analytics",
  fractional: "/fractional", partner: "/partner", founder: "/about#founder",
  diagnostic: "/attraction-diagnostic", baseline: "/baseline", contact: "/contact",
};
type Panel = keyof typeof paths;
type TriggerProps = Omit<ComponentPropsWithoutRef<"a">, "href"> & {
  panel: Panel;
  children: ReactNode;
  className?: string;
  placement?: string;
};

export function SiteLink({ panel, children, className, placement, onClick, ...props }: TriggerProps) {
  const { pathname } = useLocation();
  const primary = panel === "contact";
  const inHeader = placement === "header" || placement === "mobile_menu";
  const here = pathname.replace(/\/$/, "") || "/";
  const local = primary && !inHeader && placement !== "footer" &&
    Object.prototype.hasOwnProperty.call(PAGE_SERVICE_INTEREST, here);
  const href = local ? "#inquiry" : paths[panel];
  const cta = placement && (primary || panel === "baseline");
  const label = primary ? "lets_connect" : "get_your_baseline";
  return (
    <a href={href} className={className}
      data-cta-label={cta ? label : undefined}
      data-cta-type={cta ? (primary ? "primary" : "secondary") : undefined}
      data-cta-destination={cta ? href : undefined}
      data-cta-location={cta ? placement : undefined}
      data-nav-location={placement}
      {...props}
      onClick={event => {
        onClick?.(event);
        if ( event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        if (local) {
          const heading = document.querySelector<HTMLElement>("#inquiry h2");
          if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
        }
        if (!primary && panel === "baseline") {
          trackEvent("cta_secondary_clicked", {cta_label:label, cta_location:placement, cta_destination:href});
        }
        if (primary && !onClick) {
          trackEvent("cta_primary_clicked", {
            event_category: "engagement", cta_destination: href, destination: href, cta_location: placement, cta_label: "lets_connect", cta_text: "connect",
          });
        }
      }}>
      {children}
    </a>
  );
}

/** The same intent and tracking attributes apply to every primary inquiry CTA. */
export function ConnectLink({ children = "Connect", ...props }: Omit<TriggerProps, "panel" | "children"> & { children?: ReactNode }) {
  return <SiteLink panel="contact" placement="content" {...props}>{children}</SiteLink>;
}
