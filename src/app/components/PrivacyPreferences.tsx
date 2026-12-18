import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import "./PrivacyPreferences.css";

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
    <label className="tcc-privacy__row">
      <span className="tcc-privacy__row-text">
        <span id={`${id}-label`} className="tcc-privacy__row-title">{title}</span>
        <span id={`${id}-description`} className="tcc-privacy__row-description">{description}</span>
      </span>
      <span className="tcc-privacy__switch">
        <input
          type="checkbox"
          role="switch"
          className="sr-only"
          aria-labelledby={`${id}-label`}
          aria-describedby={`${id}-description`}
          checked={checked}
          disabled={disabled}
          onChange={e => onChange(e.target.checked)}
        />
        <span aria-hidden="true" className="tcc-privacy__track" />
      </span>
    </label>
  );
}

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
      className="tcc-privacy"
    >
      <h2 ref={heading} tabIndex={-1} id="tcc-privacy-heading" className="tcc-privacy__heading">
        {expanded ? "Privacy preferences" : "Privacy choices"}
      </h2>

      <p className="tcc-privacy__intro">
        {gpc
          ? "Your browser's Global Privacy Control has disabled optional measurement."
          : "We use optional analytics and ad measurement, including sharing hashed form emails with Google to measure conversions."}
        {" "}<Link to="/privacy" className="tcc-privacy__link">Privacy Policy</Link>
      </p>

      <div id="tcc-privacy-settings" hidden={!expanded}>
        <fieldset className="tcc-privacy__fields">
          <legend className="sr-only">Privacy preferences</legend>
          <PreferenceToggle id="tcc-required" title="Required" description="Essential site functionality. Always on." checked disabled onChange={() => {}} />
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
        <p className="tcc-privacy__note">Optional measurement can be turned off. Change preferences in the footer. Saving refreshes the page.</p>
      </div>

      {error && <p role="alert" className="tcc-privacy__error">Your browser could not save preferences. Optional measurement remains denied.</p>}

      <div className="tcc-privacy__actions">
        {expanded ? (
          <button type="button" className="tcc-privacy__action" onClick={() => save(choice)}><span>Save preferences</span><ArrowRight size={15} aria-hidden="true" /></button>
        ) : (
          <button
            type="button"
            className="tcc-privacy__action"
            aria-expanded={expanded}
            aria-controls="tcc-privacy-settings"
            onClick={() => {
              setExpanded(true);
              requestAnimationFrame(() => heading.current?.focus());
            }}
          >
            <span>Update preferences</span><ArrowRight size={15} aria-hidden="true" />
          </button>
        )}
      </div>

      {error && <button type="button" className="tcc-privacy__continue" onClick={() => setOpen(false)}>Continue with essential features</button>}
    </aside>
  );
}
