# TRIAL: campa-trial

Rules for this app only. The shared rules are in `../CLAUDE.md`.

- Product: **TRIAL**, the one-group web app for Social Tennis Gold Coast.
- Live: https://app.campasport.com.au, served by GitHub Pages from `main` (root, CNAME file in the repo).
- Sandbox (test site): https://campa-trial-dev.pages.dev shows the `dev` branch on sample data.
- Back end: Supabase project campa-trial (ref pjpkhjuymcrnnnbaekot). The publishable key in `campa-config.js` is public by design. Secret keys never go in this repo.
- Payments: Stripe through Supabase Edge Functions. Live since trial-b191 (24 Dec 2026): real money, never test card or bank numbers.
- Real players use this app. Test with the joseph+test accounts and Stripe test cards, never with real players' bookings.
- Database changes go in a new dated migration file. Only one session at a time changes Supabase, and Joseph confirms each migration has run before a release that needs it.
- Google Maps key is limited to campasport.com.au addresses, so local previews show the picture map.
- Release notes: `CHANGELOG.md`. Build tags: `trial-bNN`.

## Working from a phone (online sessions, Mac off)

Use this section when `../CLAUDE.md` isn't there. On the Mac, follow the shared rules instead. Agreed with Joseph, 20 Dec 2026.

Start:
- Run `git fetch origin`, then work from the latest `dev`. Online sessions open on `main`, which is the live version.
- Commit as `campasport <hello@campasport.com.au>`. No other names, and no session links, in commits, code or page text.
- Only build what Joseph asked for. If a design choice isn't clear, ask. Say TRIAL in replies and commit messages.
- Plain language, Australian English, no em dashes. Keep replies short, with one next step.

What Joseph's words mean:
- He asks for a change: build it, check it, and put it live with the steps below. He doesn't have to say "go live" (20 Dec 2026). Don't stop at the sandbox first.
- "Release to sandbox": only then, merge into `dev` and push `dev`, and stop. It shows on https://campa-trial-dev.pages.dev a minute or two later.
- This lasts until Joseph says TRIAL is live with real people. From then on every change goes to the sandbox first, he checks it, then says to go live. The current rule is in `DECISIONS.md` in campa-hq.

Sign-in, payments and bookings:
- Before the first real game, these can go live too. Tell him the Mac will run the full test round next time Claude opens there.
- From the first real game, only prepare them on their own branch and leave them for the Mac. If Joseph says it's urgent, they can go to the sandbox and then live without waiting for the Mac.
- The sandbox runs on sample data, so it can't check real sign-in, payments or bookings. Say so.
- Anything stored in Supabase (for example game names) needs a step Joseph runs himself. Write it out for him in the chat, and wait until he says it has run before going live. Never ask for passwords, secret keys or card details.

Questionnaire (Joseph, 24 Dec 2026): `questions/` must match the app. If a change touches something it shows or names (the test game cards in `img/q`, Home's Live, Test and Preview games, Get started, Settings › Get paid, marking paid, building or sharing courts, the `?game=` links), update its pictures and words in the same change.

Checking: keep it light. One quick look at what changed at 390x844 in Chrome, with the console checked for errors. Say Safari wasn't checked.

Going live:
1. Check what else on `dev` isn't live yet. If Joseph hasn't mentioned it, tell him and ask first.
2. In `CHANGELOG.md`, move "Unreleased" under the next build number (one higher than the newest `trial-bNN` there), with the date and one plain line per change. Commit on `dev`.
3. Merge `dev` into `main`, never with force, and push both. Don't try to send a tag: the Mac adds it later.
4. Check https://app.campasport.com.au shows the change. It can take a few minutes.
5. Tell Joseph the build number and that it's live.

If GitHub refuses a push, push a `claude/` branch instead, open a pull request, and tell Joseph to tap Merge. Never say something is live until it shows on the live address.
