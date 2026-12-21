# Global navigation: header, dropdowns, mobile menu, footer

Status: review proof, December 18, 2026. Not deployed.

Sources: TCC Global Navigation Developer Brief (approved hierarchy) and the navigation
refinement brief (dark dropdowns, ampersands, "The Collective", footer lockup, Cookie Preferences).

## Single source of truth
`src/app/lib/navigation.ts` holds every header, mobile and footer label and destination.
Change labels there only; the header, mobile drawer and footer all read from it.

| Group | Label | Destination |
| --- | --- | --- |
| Services | Employer Brand & Candidate Experience | /employer-brand |
| Services | Recruitment Marketing & Talent Attraction | /recruitment-marketing |
| Services | Recruitment Technology & Analytics | /technology-analytics |
| Services | Fractional & Interim Leadership | /fractional |
| Services | All Services | /capabilities |
| The Collective | About the Collective | /about |
| The Collective | Our Approach | /our-approach |
| The Collective | Meet the Founder | /about#founder (anchor to add) |
| The Collective | Join the Collective | /about#join-the-collective (section to add) |
| Direct | Insights | /insights |
| CTA | Book a Clarity Call | /contact |

The parent menu is labeled "The Collective", so its overview link reads "About the Collective"
to avoid two identical labels. The footer uses the same wording.

## Tokens added (`src/styles/theme.css`)
| Token | Value | Source |
| --- | --- | --- |
| --tcc-nav-bg | #0D2A36 | Approved header/footer midnight blue (unchanged) |
| --tcc-nav-panel | #0A1E2A | Brand/Core/Navy |
| --tcc-nav-border | rgba(232,236,240,0.12) | Light Gray at 12% |
| --tcc-nav-text | #E8ECF0 | Light Gray |
| --tcc-nav-text-strong | #FFFFFF | Brand/Core/White |
| --tcc-nav-text-muted | #B8C4CC | Border/Strong |
| --tcc-nav-accent | #117C92 | Brand/Core/Accent Teal |
| --tcc-nav-accent-hover | #0E5A6A | Live-site deep teal |
| --tcc-nav-accent-light | #89D2DD | Live-site teal for text on dark |
| --tcc-nav-hover-bg | rgba(17,124,146,0.16) | Accent Teal at 16% |
| --tcc-nav-focus | #89D2DD | Focus ring |
| --tcc-nav-radius | 4px | Minimal rounding |

## Component classes (`src/styles/theme.css`)
`.tcc-nav-bar`, `.tcc-nav-link` (data-active and aria-expanded states), `.tcc-nav-cta`, `.tcc-nav-panel`,
`.tcc-nav-item` (aria-current state), `.tcc-nav-overview`, `.tcc-nav-divider`, `.tcc-footer`,
`.tcc-footer-heading`, `.tcc-footer-link`, `.tcc-footer-muted`, `.tcc-footer-icon`, `.tcc-footer-utility`.
All transitions are disabled under prefers-reduced-motion.

## Contrast (WCAG 2.2 AA)
| Pair | Ratio |
| --- | --- |
| Nav text #E8ECF0 on #0D2A36 | 12.6:1 |
| Menu text #E8ECF0 on panel #0A1E2A | 14.4:1 |
| Teal text #89D2DD on #0D2A36 | 8.8:1 |
| Muted text #B8C4CC on #0D2A36 | 8.4:1 |
| CTA white on #117C92 | 4.9:1 |
| Active underline / CTA edge #117C92 on #0D2A36 (non-text) | 3.1:1 |
Previous footer values that failed: social icons #0D7377 (2.7:1), legal links #888888 (4.2:1).
axe-core (WCAG 2.0–2.2 A/AA rules) found no violations in the header, open menus, mobile menu or footer.

## Other shared-component changes
- Header background is now solid #0D2A36 on every page and scroll position, including /scorecard (previously transparent there).
- Logo: `public/brand/tcc-signature-horizontal-white-teal.svg` (approved dark-background variant, white ampersand)
  replaces the teal-ampersand header variant for legibility; teal ampersand on #0D2A36 was 3.9:1.
- Footer brand text replaced with the same lockup; social icons standardized to 20 px Lucide line icons.
- Cookie Preferences reopens the HubSpot consent banner with `_hsp.push(['showBanner'])`.
- Breadcrumbs read "Services" and use the menu labels; the hub eyebrow reads "Services".
- Tracking: header CTA keeps `data-cta-label="lets_connect"`; the gtag event adds `cta_text: book_a_clarity_call`.
  Every nav link carries `data-nav-location` (header, mobile_menu, footer).

## Type and logo sizes (updated Dec 21, 2026)

Reduced at Candice's request. Header: nav links 13px, Book a Clarity Call 13px in a 36px-tall button, dropdown items 13.5px, "All Services" 13px, logo 16 / 18 / 20px tall (mobile / sm / lg). Mobile menu: groups 1rem, links 0.9375rem, logo 16px. Footer: headings 10px, links 13px, tagline 14px, location and utility links 12px, logo 16px. Colors and contrast unchanged.
