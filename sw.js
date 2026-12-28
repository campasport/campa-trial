// Campa TRIAL: phone alerts. Prepared for Joseph Spanti, 29 Dec 2026.
//
// This small background file lets the phone show Campa's alerts on the lock screen while Campa
// is closed (Joseph, 29 Dec 2026, phone alerts options A). It only shows alerts and opens Campa
// when one is tapped. It doesn't keep copies of pages, so the app always loads fresh.

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data ? e.data.text() : "" }; }
  const title = d.title || "Campa";
  e.waitUntil(self.registration.showNotification(title, {
    body: d.body || "",
    icon: "/img/icon-192.png",
    badge: "/img/icon-192.png",
    tag: d.tag || undefined,
    data: { url: d.url || "/" },
  }));
});

// Tapping an alert opens Campa at the right place: the game, or Community's Messages.
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || "/", self.location.origin).href;
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const c of all) {
      if (new URL(c.url).origin !== self.location.origin) continue;
      try { await c.focus(); } catch (_) {}
      try { await c.navigate(url); return; } catch (_) {}
      return;
    }
    await self.clients.openWindow(url);
  })());
});
