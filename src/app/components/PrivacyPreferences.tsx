import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

type Preferences = { analytics: boolean; ads: boolean; email: boolean };
const essentialOnly: Preferences = { analytics: false, ads: false, email: false };
const optionalOn: Preferences = { analytics: true, ads: true, email: true };

declare global {
  interface Window {
    tccConsent?: {
      get: () => Preferences | null;
      gpc: boolean;
      isUS: boolean;
      ready: Promise<void>;
      save: (choice: Preferences) => boolean;
    };
  }
}

type ToggleProps = {
  id: string;
  title: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
};

function PreferenceToggle({ id, title, description, checked, disabled = false, onChange }: ToggleProps) {
  return (
    <label className={`flex min-h-11 items-center justify-between gap-3 py-2 ${disabled ? "cursor-not-allowed" : "cursor-pointer"}`}>
      <span className="min-w-0">
        <span id={`${id}-label`} className="block text-xs font-semibold text-white">{title}</span>
        <span id={`${id}-description`} className="mt-0.5 block text-xs leading-snug text-white/75">{description}</span>
      </span>
      <span className="relative flex h-11 w-11 shrink-0 items-center justify-center">
        <input
          type="checkbox"
          role="switch"
          className="peer sr-only"
          aria-labelledby={`${id}-label`}
          aria-describedby={`${id}-description`}
          checked={checked}
          disabled={disabled}
          onChange={e => onChange(e.target.checked)}
        />
        <span aria-hidden="true" className="relative h-6 w-10 rounded-full border border-white/40 bg-white/15 transition-colors after:absolute after:left-[3px] after:top-[3px] after:h-4 after:w-4 after:rounded-full after:bg-white after:transition-transform peer-checked:border-[#117C92] peer-checked:bg-[#117C92] peer-checked:after:translate-x-4 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#78C9D3] peer-disabled:opacity-50 motion-reduce:transition-none motion-reduce:after:transition-none" />
      </span>
    </label>
  );
}

const actionClass = "min-h-11 flex-1 rounded-md border border-[#78C9D3]/70 px-2 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#78C9D3]";

export function PrivacyPreferences() {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [choice, setChoice] = useState<Preferences>(essentialOnly);
  const [gpc, setGpc] = useState(false);
  const [bundled, setBundled] = useState(false);
  const [error, setError] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const api = window.tccConsent;
    if (!api) return;
    let disposed = false;
    function readPreferences(reopen = false) {
      if (disposed || !api) return;
      const existing = api.get();
      const initial = existing ?? (api.isUS && !api.gpc ? optionalOn : essentialOnly);
      const partial = Boolean(existing && (existing.analytics || existing.ads || existing.email) &&
        !(existing.analytics && existing.ads && existing.email));
      setGpc(api.gpc);
      // Keep granular choices for strict regions and preserve any prior partial opt-in.
      setBundled(api.gpc || (api.isUS && !partial));
      setChoice(initial);
      setError(false);
      setExpanded(reopen);
      setOpen(reopen || !existing);
      if (reopen) requestAnimationFrame(() => heading.current?.focus());
    }
    void (api.ready ?? Promise.resolve()).then(() => readPreferences());
    const reopen = () => { void (api.ready ?? Promise.resolve()).then(() => readPreferences(true)); };
    window.addEventListener("tcc:privacy-open", reopen);
    return () => {
      disposed = true;
      window.removeEventListener("tcc:privacy-open", reopen);
    };
  }, []);

  function save(value: Preferences) {
    const api = window.tccConsent;
    if (!api || !api.save(value)) {
      setError(true);
      setChoice(essentialOnly);
      return;
    }
    // Restart the page so newly permitted tags initialize once, and revoked
    // third-party tags are not left running in the current document.
    window.location.reload();
  }

  if (!open) return null;

  return (
    <aside
      aria-labelledby="tcc-privacy-heading"
      className="fixed bottom-3 right-3 z-[70] w-80 max-w-[calc(100vw_-_1.5rem)] max-h-[calc(100dvh_-_1.5rem)] overflow-y-auto rounded-lg border border-[#117C92]/50 bg-[#0A1628] p-3.5 text-white shadow-xl sm:bottom-5 sm:right-5 sm:max-h-[calc(100dvh_-_2.5rem)]"
      style={{ fontFamily: "var(--font-sans)" }}
    >
      <h2 ref={heading} tabIndex={-1} id="tcc-privacy-heading" className="mb-2 text-sm font-semibold">
        {expanded ? "Privacy preferences" : "Privacy choices"}
      </h2>

      <p className="text-xs leading-relaxed text-white/80">
        {gpc
          ? "Your browser's Global Privacy Control has disabled optional measurement."
          : "We use optional analytics and ad measurement, including sharing hashed form emails with Google to measure conversions."}
        {" "}<Link to="/privacy" className="text-[#BCE6EA] underline underline-offset-2">Privacy Policy</Link>
      </p>

      <div id="tcc-privacy-settings" hidden={!expanded}>
        <fieldset className="mt-3 divide-y divide-white/15 border-t border-white/15">
          <legend className="sr-only">Privacy preferences</legend>
          <PreferenceToggle id="tcc-required" title="Required" description="Essential security and site functionality." checked disabled onChange={() => {}} />
          {bundled ? (
            <PreferenceToggle
              id="tcc-optional"
              title="Optional"
              description={gpc ? "Disabled by Global Privacy Control." : "Analytics, ad measurement, and hashed email matching for conversion measurement only."}
              checked={choice.analytics && choice.ads && choice.email}
              disabled={gpc}
              onChange={enabled => setChoice(enabled ? optionalOn : essentialOnly)}
            />
          ) : (
            <>
              <PreferenceToggle id="tcc-analytics" title="Site analytics" description="Understand how the site is used." checked={choice.analytics} onChange={analytics => setChoice(prev => ({ ...prev, analytics }))} />
              <PreferenceToggle id="tcc-ads" title="Ad measurement" description="Measure whether ads lead to inquiries." checked={choice.ads} onChange={ads => setChoice(prev => ({ ...prev, ads, email: ads && prev.email }))} />
              <PreferenceToggle id="tcc-email" title="Email conversion matching" description={!choice.ads ? "Enable ad measurement to use this option." : "Share a hashed version of your submitted email with Google for conversion measurement only."} checked={choice.email} disabled={!choice.ads} onChange={email => setChoice(prev => ({ ...prev, email }))} />
            </>
          )}
        </fieldset>
        <p className="mt-2 text-xs leading-snug text-white/75">Optional measurement can be turned off. Change preferences in the footer. Saving refreshes the page.</p>
      </div>

      {error && <p role="alert" className="mt-3 text-xs leading-relaxed text-[#FECACA]">Your browser could not save preferences. Optional measurement remains denied.</p>}

      <div className="mt-3 flex">
        {expanded ? (
          <button type="button" className={actionClass} onClick={() => save(choice)}>Save preferences</button>
        ) : (
          <button
            type="button"
            className={actionClass}
            aria-expanded={expanded}
            aria-controls="tcc-privacy-settings"
            onClick={() => {
              setExpanded(true);
              requestAnimationFrame(() => heading.current?.focus());
            }}
          >
            Update preferences
          </button>
        )}
      </div>

      {error && <button type="button" className="mt-2 min-h-11 text-xs underline" onClick={() => setOpen(false)}>Continue with essential features</button>}
    </aside>
  );
}
