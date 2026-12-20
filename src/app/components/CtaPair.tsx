import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { ConnectLink } from "./SiteDialogs";

interface CtaPairProps {
  /** "light" = white primary button (for dark backgrounds); "dark" = teal primary button (for light backgrounds) */
  variant?: "light" | "dark";
  className?: string;
  layout?: "row" | "col";
  cta2Label?: string;
  cta2To?: string;
  /** Where the pair sits, for analytics (e.g. "hero", "page_end"). */
  location?: string;
}

export function CtaPair({
  variant = "light",
  className = "",
  layout = "row",
  cta2Label = "Get your baseline",
  cta2To = "/talent-attraction-baseline",
  location,
}: CtaPairProps) {
  const isLight = variant === "light";

  return (
    <div
      className={`flex ${layout === "row" ? "flex-col sm:flex-row" : "flex-col"} gap-4 ${className}`}
    >
      <ConnectLink
        placement={location || "content"}
        className="inline-flex items-center justify-center px-8 py-4 rounded transition-colors group"
        style={{
          minHeight: "56px",
          fontFamily: "var(--font-sans)",
          fontSize: "1.0625rem",
          fontWeight: 600,
          background: isLight ? "#fff" : "linear-gradient(115deg,#057e94,#006476)",
          color: isLight ? "#071220" : "#fff",
        }}
      >
        <span className="inline-flex items-center gap-2">
          Connect <ArrowUpRight size={18} aria-hidden="true" />
        </span>
      </ConnectLink>

      {/* CTA 2 — Ghost */}
      <Link
        to={cta2To}
        className="inline-flex items-center justify-center px-6 py-4 rounded transition-colors"
        style={{
          minHeight: "56px",
          fontFamily: "var(--font-sans)",
          fontSize: "1.0625rem",
          fontWeight: 500,
          ...(isLight
            ? {
                color: "rgba(255,255,255,0.9)",
                border: "2px solid rgba(255,255,255,0.35)",
                background: "transparent",
              }
            : {
                color: "#0E5A6A",
                border: "2px solid rgba(14,90,106,0.35)",
                background: "transparent",
              }),
          transition: "all 0.2s ease",
        }}
        data-cta-label="get_your_baseline"
        data-cta-destination={cta2To}
        data-cta-type="secondary"
        data-cta-location={location}
      >
        <span className="flex items-center gap-1">
          {cta2Label}
          <ArrowRight size={16} />
        </span>
      </Link>
    </div>
  );
}
