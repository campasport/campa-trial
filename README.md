# Campa TRIAL

The one-group trial web app for Social Tennis Gold Coast, live at **https://app.campasport.com.au**.

Prepared by Joseph Spanti, December 2026.

## What's here

- `index.html`: the whole app (screens, styles and demo data).
- `campa-config.js`: public connection settings for the Supabase project `campa-trial`. The publishable key is public by design; row level security and the database rule functions protect the data. Never put a secret or service role key in this file.
- `campa-auth.js`: sign-up and sign-in with an email and a 6-digit code.
- `fonts/`, `img/`: fonts and images.
- `CNAME`: tells GitHub Pages to serve the site at app.campasport.com.au.

## How it runs

- On app.campasport.com.au, sign-up and sign-in are live against Supabase.
- Add `?demo` to the address to force the clickable demo with sample data.
- Inside the claude.ai preview the page always runs as the demo, because the preview blocks outside connections.

## Publishing

GitHub Pages publishes the `main` branch from the repository root. Any push to `main` goes live within a minute or two.

This repository is the TRIAL only. The MAIN prototype is kept separately.
