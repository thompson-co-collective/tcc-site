# Navigation, inquiries and release checks

The integration branch is for review only. Main and the original preview are separate rollback points.

- GlobalHeader and GlobalFooter use ordinary navigable links. The shared SiteLink and ConnectLink exports in SiteDialogs.tsx retain historical analytics keys. There are no preview dialogs.
- Connect leads to /contact in the global navigation and on the homepage. Contextual Connect actions target #inquiry. #book remains a compatibility alias. The two special routes use “Discuss the Diagnostic” and “Discuss a client brief”.
- The homepage and footer provide agency entry points. Keep practitioner recruitment out of the sales funnel. Restore practitioner links only with their own intake and verified vacancy status.
- /baseline is the short CTA address. Preserve /talent-attraction-baseline as canonical and test all old redirects with campaign query strings on Cloudflare.
- The shared inquiry form posts to /api/contact. The partner and Diagnostic source travel in context.pageUri and message. Campaign, ad and size use portal values. A mapping_status other than full needs investigation. A delivery error after saved=true means HubSpot has already accepted the Readout.
- Set up tcc_baseline_score_pct (number, 0–100), tcc_baseline_band, tcc_baseline_version and tcc_baseline_assessment_id (text) on the approved target and include them in the Readout form. Do not repurpose historical score or maturity band fields. Do not backfill ambiguous records. Test both consent states and real form membership before sign-off.
- Optional tags require a saved choice. The production container remains disabled on non-production hosts. Check for any conflicting external banner or injected tags. Validate the GTM workspace against a test destination before rollout. Never use a production conversion for QA.
- npm ci and npm run build run the methodology, mocked provider contracts and static checks. Test deployed redirects, 404 responses, form delivery, accessibility and CRM fields independently. Verify reporting counts once per accepted request. The preview code still uses real provider endpoints when configured. Use intercepted requests or a dedicated test account for trials.
- A contact page view, CTA click and anonymous assessment are separate from an accepted inquiry. Review qualified opportunities and revenue in CRM. Keep bidding click-focused and require separate authorization before resuming campaigns.
