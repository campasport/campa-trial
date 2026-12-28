// Campa TRIAL: phone alerts (web push). Prepared for Joseph Spanti, 29 Dec 2026.
//
// Joseph chose all four recommended options on 29 Dec 2026: Campa asks only from the Get game
// alerts bar on games you're in, iPhone Safari is shown how to add Campa to the home screen, no
// doubles with email, and only the alerts that matter. This file does the real part on the live
// site: it asks the phone, saves where to send alerts (save_push_subscription) and takes it away
// again (remove_push_subscription, on switching off or signing out). The sender is the campa-push
// Edge Function in Supabase.
//
// Works on Android Chrome, computers, and iPhone (iOS 16.4 or later) once Campa is opened from the
// home screen. In the demo (no key), the page keeps its pretend question instead.

(function () {
  const C = window.CAMPA_CONFIG || {};
  const KEY = C.vapidPublicKey || "";
  const has = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
  const live = () => !!(window.CampaAuth && CampaAuth.live && CampaAuth.db);
  const P = (window.CampaPush = { on: false });

  P.live = live;
  P.keyed = () => !!KEY;
  // This phone can get alerts right now.
  P.possible = () => live() && !!KEY && has;
  P.blocked = () => has && Notification.permission === "denied";

  const bytes = (s) => {
    const b = (s + "=".repeat((4 - (s.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/");
    const raw = atob(b), out = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
    return out;
  };
  let reg = null;
  async function worker() {
    if (!reg) reg = await navigator.serviceWorker.register("/sw.js", { scope: "/" });
    await navigator.serviceWorker.ready;
    return reg;
  }
  async function save(sub) {
    const j = sub.toJSON();
    const { error } = await CampaAuth.db.rpc("save_push_subscription", {
      p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth, p_device: navigator.userAgent.slice(0, 200),
    });
    if (error) throw error;
  }

  // Must be called straight from a tap: iPhone only shows its question after one.
  P.enable = async () => {
    if (!P.possible()) return "unavailable";
    let perm;
    try { perm = await Notification.requestPermission(); } catch (e) { return "error"; }
    if (perm !== "granted") return perm === "denied" ? "denied" : "dismissed";
    try {
      const r = await worker();
      let sub = await r.pushManager.getSubscription();
      if (!sub) sub = await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(KEY) });
      await save(sub);
      P.on = true;
      return "on";
    } catch (e) {
      return "error";
    }
  };

  P.disable = async () => {
    P.on = false;
    if (!has || !live()) return;
    try {
      const r = await navigator.serviceWorker.getRegistration("/");
      const sub = r && (await r.pushManager.getSubscription());
      if (sub) {
        try { await CampaAuth.db.rpc("remove_push_subscription", { p_endpoint: sub.endpoint }); } catch (e) {}
        await sub.unsubscribe();
      }
    } catch (e) {}
  };

  // On opening Campa: are alerts already on for this phone? Saves the address again, so it stays
  // with whoever is signed in on this phone.
  P.check = async () => {
    if (!P.possible() || Notification.permission !== "granted") { P.on = false; return false; }
    try {
      const r = await worker();
      const sub = await r.pushManager.getSubscription();
      if (!sub) { P.on = false; return false; }
      await save(sub);
      P.on = true;
    } catch (e) { P.on = false; }
    return P.on;
  };

  // Tapping a message alert opens Community's Messages (?open=messages). A game alert uses
  // ?game=<id>, which the live code already opens.
  const q = new URLSearchParams(location.search);
  P.openAt = q.get("open");
  if (P.openAt) history.replaceState(null, "", location.pathname + location.search.replace(/[?&]open=[^&]*/, "").replace(/^&/, "?"));

  window.addEventListener("load", () => {
    if (!live()) return;
    const sync = () => P.check().then((on) => {
      if (typeof notifOn !== "undefined") notifOn = on;
      if (typeof render === "function") try { render(); } catch (e) {}
    });
    CampaAuth.db.auth.onAuthStateChange((ev) => { if (ev === "SIGNED_IN" || ev === "INITIAL_SESSION") sync(); });
    if (P.openAt === "messages") {
      const go = () => { try { goTab("groups"); commTab("g-msg"); } catch (e) {} };
      (window.__campaSettledP || Promise.resolve()).then(() => setTimeout(go, 300));
    }
  });
})();
