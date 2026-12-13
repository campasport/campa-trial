// Campa trial: public connection settings. Prepared for Joseph Spanti, 12 Dec 2026.
//
// Both values are PUBLIC by design and safe in the app. Row level security and the
// rule functions protect the data, not this key.
//
// Publishable key added 12 Dec 2026 for the live trial at app.campasport.com.au.
// Supabase, campa-trial, Project Settings, API Keys, "Publishable key" (starts sb_publishable_).
// Never paste the secret key (sb_secret_) or the service role key here.
//
// While the key below is still the placeholder, the page runs as the clickable demo,
// exactly as before. Add ?demo to any address to force the demo.
window.CAMPA_CONFIG = {
  supabaseUrl: "https://pjpkhjuymcrnnnbaekot.supabase.co",
  supabasePublishableKey: "sb_publishable_5BzYJBNTqvcZkTGgl_JmCA_U6_-yOss",
  // Google Maps key (added 12 Dec 2026). Public by design: restrict it in Google Cloud to the
  // website app.campasport.com.au/* and to the Maps Static API only. Leave empty to use the
  // built-in OpenStreetMap tile instead.
  googleMapsKey: "AIzaSyCbXKYC1iNwZtypSk56WDVLjzasEvfNPI0",
  // TRIAL Sunday game in the database (sql 20261213090000_sunday_game.sql).
  trialGameId: "c4a9f2d0-5e6b-4d3a-9b1e-20dec2026051",
  // Stripe publishable key (pk_test_ while testing, pk_live_ once live). Public by design.
  // Never the secret key (sk_) here. Empty = card set-up for hosts stays switched off.
  stripePublishableKey: "pk_test_51UlKTtAtOj0YFjsHmxwHpXzTgTbcQ7TWQJ6fy3WQ0DOiwWT1pF54FPzwkas8Rg9XcK6u6REM2PF0MvkKbSABlTSn00HzwzDkSr",
};
