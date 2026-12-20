# Shared navigation and Connect

AppContent renders GlobalHeader, GlobalFooter and SiteDialogs once for all routes.
The shared controls use the homepage typography, wordmark and responsive menus.
Interior content keeps its existing styles. The logo returns to the homepage.

- Services opens four service summaries with links to their detail pages. All Services leads to /capabilities.
- About Us includes The Collective, Our Approach, Meet the Founder and Join the Collective.
- Insights links to /insights. The footer includes service, company, resource, practitioner, legal and cookie controls.
- Use ConnectLink for inline inquiry actions. The dialog offers Send a note and Use the contact form.
- The form action focuses the current service or contact form when available. Elsewhere it opens /contact. A normal link to /contact remains available for modified clicks.
- Keep the contact form and service inquiry submissions on /api/contact. Track lets_connect as intent and contact_form_submitted as a completed inquiry.
- The Baseline remains a separate secondary action. Only the preview branch is under review.

## Verification

Run npm run build. Check menus with Enter and Escape, focus return, the email recipient, local form focus, navigation to /contact, and the footer on desktop and mobile.
