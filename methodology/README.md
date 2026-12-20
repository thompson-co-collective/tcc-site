# Talent Attraction Baseline methodology

TCC intellectual property. The JSON in each version folder is the single source of truth for every
implementation: the website page, the Readout endpoint and the tests all read it. Never define a rule in code.

- `v4.1/questions.json` — 15 questions (q01–q15), dimensions, answer scale, "For a Yes" rubrics, gates
- `v4.1/scoring-rules.json` — bands, dimension states, structural floor, Compounding eligibility, visibility status
- `v4.1/patterns.json` — pattern conditions, priority, intervention dimension, overlay
- `v4.1/sequencing-rules.json` — dependency order, phases, move limits, modes
- `v4.1/insight-library.json` — the 75 approved entries (why, good, first, verification, next move)
- `v4.1/copy.json` — approved pattern, band, visibility, explanation and plan-header copy
- `v4.1/validation-profiles.json` — the 20 shared fixtures (P01–P12 practitioner, P13–P20 edge cases)

Engine: `src/app/lib/baseline/engine.ts`. Tests: `npm run test:methodology` (also runs first in `npm run build`,
so a failing fixture blocks the deploy). Source: "Talent Attraction Baseline — methodology specification v4.1".

Release governance: a methodology change needs a new version folder, a CHANGELOG entry, updated fixtures and
practitioner sign-off. Stored results carry the version they were scored under.
