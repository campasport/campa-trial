# TRIAL: campa-trial

Rules for this app only. The shared rules are in `../CLAUDE.md`.

- Product: **TRIAL**, the one-group web app for Social Tennis Gold Coast.
- Live: https://app.campasport.com.au, served by GitHub Pages from `main` (root, CNAME file in the repo).
- Back end: Supabase project campa-trial (ref pjpkhjuymcrnnnbaekot). The publishable key in `campa-config.js` is public by design. Secret keys never go in this repo.
- Payments: Stripe through Supabase Edge Functions. Test mode until Joseph says live.
- Real players use this app. Test with the joseph+test accounts and Stripe test cards, never with real players' bookings.
- Database changes go in a new dated migration file. Only one session at a time changes Supabase, and Joseph confirms each migration has run before a release that needs it.
- Google Maps key is limited to campasport.com.au addresses, so local previews show the picture map.
- Release notes: `CHANGELOG.md`. Build tags: `trial-bNN`.
