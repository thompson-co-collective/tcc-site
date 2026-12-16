import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

type Preferences = { analytics: boolean; ads: boolean; email: boolean };
const essentialOnly: Preferences = { analytics: false, ads: false, email: false };

declare global {
  interface Window {
    tccConsent?: {
      get: () => Preferences | null;
      gpc: boolean;
      save: (choice: Preferences) => boolean;
    };
  }
}

export function PrivacyPreferences() {
  const [open, setOpen] = useState(false);
  const [choice, setChoice] = useState<Preferences>(essentialOnly);
  const [gpc, setGpc] = useState(false);
  const [error, setError] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const api = window.tccConsent;
    if (!api) return;
    setGpc(api.gpc);
    const existing = api.get();
    setChoice(existing ?? essentialOnly);
    setOpen(!existing);
    const reopen = () => {
      setChoice(api.get() ?? essentialOnly);
      setError(false);
      setOpen(true);
      requestAnimationFrame(() => heading.current?.focus());
    };
    window.addEventListener("tcc:privacy-open", reopen);
    return () => window.removeEventListener("tcc:privacy-open", reopen);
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
    <aside aria-labelledby="tcc-privacy-heading" className="fixed bottom-3 left-3 right-3 z-[70] max-h-[85vh] overflow-y-auto rounded-lg border border-[#117C92]/40 bg-[#0A1628] p-5 text-white shadow-2xl sm:bottom-6 sm:left-6 sm:right-auto sm:max-w-lg" style={{ fontFamily: "var(--font-sans)" }}>
      <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-[#78C9D3]">Thompson &amp; Co Collective</p>
      <h2 ref={heading} tabIndex={-1} id="tcc-privacy-heading" className="mb-2 text-xl font-semibold">Your privacy choices</h2>
      <p className="mb-4 text-sm leading-relaxed text-white/80">Essential features remain available. Choose whether to allow optional measurement. You can change your choices any time from our footer.</p>
      <fieldset className="space-y-3">
        <legend className="sr-only">Optional privacy preferences</legend>
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" className="mt-1 h-4 w-4 shrink-0 accent-[#117C92]" checked={choice.analytics} onChange={e => setChoice(prev => ({ ...prev, analytics: e.target.checked }))} />
          <span><strong>Site analytics</strong><span className="block text-white/75">Help us understand site usage and improve the experience.</span></span>
        </label>
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" className="mt-1 h-4 w-4 shrink-0 accent-[#117C92]" disabled={gpc} checked={choice.ads} onChange={e => setChoice(prev => ({ ...prev, ads: e.target.checked, email: e.target.checked && prev.email }))} />
          <span><strong>Advertising measurement</strong><span className="block text-white/75">Help us understand whether ads lead to inquiries.</span></span>
        </label>
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" className="mt-1 h-4 w-4 shrink-0 accent-[#117C92]" disabled={gpc || !choice.ads} checked={choice.email} onChange={e => setChoice(prev => ({ ...prev, email: e.target.checked }))} />
          <span><strong>Email-based conversion matching</strong><span className="block text-white/75">If enabled, allow a hashed version of your submitted email to be used by Google for conversion measurement, not personalized ads.</span></span>
        </label>
      </fieldset>
      {gpc && <p className="mt-3 text-xs text-[#BCE6EA]">Your browser's Global Privacy Control is active. Advertising options are disabled.</p>}
      <p className="mt-4 text-xs leading-relaxed text-white/75">Personalized advertising is not enabled by these choices. Saving reloads this page. <Link to="/privacy" className="underline text-[#BCE6EA]">Privacy Policy</Link></p>
      {error && <p role="alert" className="mt-3 text-sm text-[#FECACA]">Your browser could not save preferences. Optional measurement remains denied. You can continue using the site.</p>}
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className="flex-1 rounded border border-[#78C9D3] px-3 py-2 text-sm font-semibold text-white hover:bg-white/10 focus-visible:outline focus-visible:outline-2" onClick={() => save(essentialOnly)}>Essential only</button>
        <button type="button" className="flex-1 rounded border border-[#78C9D3] px-3 py-2 text-sm font-semibold text-white hover:bg-white/10 focus-visible:outline focus-visible:outline-2" onClick={() => save(choice)}>Save choices</button>
      </div>
      {error && <button type="button" className="mt-3 text-sm underline" onClick={() => setOpen(false)}>Continue with essential features</button>}
    </aside>
  );
}
