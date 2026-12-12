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
};
