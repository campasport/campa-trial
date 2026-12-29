// Campa trial: public connection settings. Prepared for Joseph Spanti, 12 Dec 2026.
//
// Both values are PUBLIC by design and safe in the app. Row level security and the
// rule functions protect the data, not this key.
//
// Publishable key added 12 Dec 2026 for the live trial at app.playcampa.com.
// Supabase, campa-trial, Project Settings, API Keys, "Publishable key" (starts sb_publishable_).
// Never paste the secret key (sb_secret_) or the service role key here.
//
// While the key below is still the placeholder, the page runs as the clickable demo,
// exactly as before. ?demo forces the demo only where there's no real key (sandbox, phone demo build).
window.CAMPA_CONFIG = {
  supabaseUrl: "https://pjpkhjuymcrnnnbaekot.supabase.co",
  supabasePublishableKey: "sb_publishable_5BzYJBNTqvcZkTGgl_JmCA_U6_-yOss",
  // Google Maps key (added 12 Dec 2026). Public by design: restrict it in Google Cloud to the
  // website app.playcampa.com/* and to the Maps Static API only. Leave empty to use the
  // built-in OpenStreetMap tile instead.
  googleMapsKey: "AIzaSyCbXKYC1iNwZtypSk56WDVLjzasEvfNPI0",
  // TRIAL Sunday game in the database (sql 20261213090000_sunday_game.sql).
  trialGameId: "c4a9f2d0-5e6b-4d3a-9b1e-20dec2026051",
  // TRIAL live games (16 Dec 2026): database id and the app's own id for each. The first is the
  // default. Sunday 10 Jan is the original game (app 8); 2003 was the Wednesday preview card.
  trialGames: [
    { gid: "c4a9f2d0-5e6b-4d3a-9b1e-20dec2026051", app: 8 },      // Sun 10 Jan, GCA Tennis
    { gid: "c4a9f2d0-5e6b-4d3a-9b1e-000000270117", app: 9 },      // Sun 17 Jan, GCA Tennis
    { gid: "c4a9f2d0-5e6b-4d3a-9b1e-000000270106", app: 2003 },   // Wed 6 Jan, Miami (hidden: first Wednesday is 13 Jan)
    { gid: "c4a9f2d0-5e6b-4d3a-9b1e-000000270113", app: 2006 },   // Wed 13 Jan, Miami (the live Wednesday)
  ],
  // Stripe publishable key (pk_test_ while testing, pk_live_ once live). Public by design.
  // Never the secret key (sk_) here. Empty = card set-up for hosts stays switched off.
  // Phone alerts (29 Dec 2026): the PUBLIC half of the sending keys Joseph makes. Public by design.
  // Its private half lives only in Supabase's secrets (VAPID_PRIVATE_KEY), never here or in GitHub.
  // Empty = the website doesn't offer phone alerts.
  vapidPublicKey: "BMtbWdASu3N-Vj697a3f44n7dDZUcUg3XxaDGVpX-5nU0iplBhiVlV5d3gwUWCsS8n3q5fa_HpOYksZMO1hFtT4",
  // Bot check on sending codes and password sign-in (pen test 412, 29 Dec 2026): the Cloudflare Turnstile SITE key
  // Joseph makes. Public by design. Its secret half goes only into Supabase › Authentication › Attack Protection.
  // Empty = no bot check. Add the key here and release BEFORE turning CAPTCHA on in Supabase, or sign-in stops.
  turnstileSiteKey: "0x4AAAAAAHHRm3Hg3D7CNDUD", // widget "Campa sign-in", hostname app.playcampa.com, Managed (29 Dec 2026)
  stripePublishableKey: "pk_live_51UlKTtAtOj0YFjsH1culvZAMfhoIuutKGABP19X2hWDbH38nv5hymfdmHQn2SeJZoMppmPOtjj4PMZA4hdCDUCdB00ZbnOMRZ5",
};
