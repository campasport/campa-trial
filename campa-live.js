// Campa TRIAL: the Sunday game, for real. Prepared for Joseph Spanti, 13 Dec 2026.
//
// Connects the one playable game (Sunday social tennis, app id 8) to Supabase:
//   * who's going and the waitlist come from the database, for everyone
//   * Join: pay by card (Stripe's secure page: card, Apple Pay, Google Pay) or by PayID
//   * Drop out and Leave waitlist release the spot; the waitlist is told a spot opened
//   * the host sees a Payments panel: ticks PayID payers off, sets their PayID,
//     and sets up card payments with Stripe's own form, shown inside Campa
//
// Only runs when sign-up is live (CampaAuth.live). In the claude.ai preview, or with
// ?demo, the page stays the clickable demo exactly as before.
// Price rule: the host's round price (e.g. $12) is what players pay. Stripe's fee and
// Campa's 5% come out of it, on the host's side. Players never see a fee added on.

(function () {
  const C = window.CAMPA_CONFIG || {};
  const GID = C.trialGameId;
  // Stripe sends people back to ?game=<database id>&paid=1. The app's links use its own
  // id (8), so swap it before the page reads the address.
  const q = new URLSearchParams(location.search);
  if (GID && q.get("game") === GID) {
    const paid = q.get("paid");
    history.replaceState(null, "", location.pathname + "?game=8" + (paid != null ? "&paid=" + encodeURIComponent(paid) : ""));
  }
  window.CampaLive = { pending: q.get("paid") };
})();

window.addEventListener("load", function () {
  const C = window.CAMPA_CONFIG || {};
  const GID = C.trialGameId;
  if (!window.CampaAuth || !CampaAuth.live || !CampaAuth.db || !GID) return;
  const db = CampaAuth.db;
  const L = window.CampaLive;
  const APP_ID = typeof TRIAL_GAME !== "undefined" ? TRIAL_GAME : 8;

  const WORDS = {
    game_full: "Sorry, someone just took the last spot. Join the waitlist and you'll hear if one opens.",
    host_not_ready: "Card payments aren't switched on for this game yet. Pay by PayID instead.",
    game_started: "This game has already started.",
    not_signed_in: "Please sign in again.",
    card_not_offered: "This game doesn't take card payments.",
    payid_not_offered: "This game doesn't take PayID.",
    offline: "Can't reach Campa. Check your connection and try again.",
    generic: "Something went wrong. Try again.",
  };
  const word = (e) => {
    const m = String((e && (e.code || e.message)) || e || "");
    const k = Object.keys(WORDS).find((w) => m.includes(w));
    return WORDS[k || (/fetch|network/i.test(m) ? "offline" : "generic")];
  };

  let who = null, row = null, list = [], isHostLive = false, payid = null, hostAcct = null, loaded = false;

  async function fn(name, body) {
    const { data: { session } } = await db.auth.getSession();
    const res = await fetch(`${C.supabaseUrl}/functions/v1/${name}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: C.supabasePublishableKey, Authorization: `Bearer ${session ? session.access_token : ""}` },
      body: JSON.stringify(body || {}),
    });
    const out = await res.json().catch(() => ({}));
    if (!res.ok) throw Object.assign(new Error(out.message || out.error || "generic"), { code: out.error });
    return out;
  }

  const nameOf = (b) => {
    if (who && b.user_id === who.id) return "You";
    const p = b.profiles || {};
    return `${p.first_name || "Player"} ${(p.last_name || "").slice(0, 1).toUpperCase()}${p.last_name ? "." : ""}`.trim();
  };
  const holding = (b) => b.status === "pending" && b.hold_expires_at && new Date(b.hold_expires_at) > new Date();

  /* Pull the game and its bookings, then copy them into the app's own game 8. */
  async function sync() {
    const { data: u } = await db.auth.getUser();
    who = u && u.user;
    if (!who) return false;
    const [{ data: g, error: ge }, { data: bk, error: be }] = await Promise.all([
      db.from("games").select("*").eq("id", GID).maybeSingle(),
      db.from("bookings").select("id,user_id,status,pay_method,paid,hold_expires_at,created_at,profiles(first_name,last_name)").eq("game_id", GID).order("created_at"),
    ]);
    if (ge || be || !g) return false;
    row = g; list = bk || [];
    isHostLive = g.host_id === who.id;
    const ag = games.find((x) => x.id === APP_ID);
    if (!ag) return false;
    // Keep names unique on screen (two "Sam K." become "Sam K." and "Sam K. 2").
    const seen = {};
    list.forEach((b) => { let n = nameOf(b); seen[n] = (seen[n] || 0) + 1; if (seen[n] > 1) n += " " + seen[n]; b._n = n; });
    const going = list.filter((b) => b.status === "in" || holding(b));
    ag.in = going.map((b) => b._n);
    ag.wait = list.filter((b) => b.status === "waitlist").map((b) => b._n);
    ag.maybe = [];
    const mine = list.find((b) => who && b.user_id === who.id);
    ag.mine = !mine ? null : (mine.status === "in" || holding(mine)) ? "in" : mine.status === "waitlist" ? "wait" : mine.status === "cancelled" ? "out" : null;
    ag.cap = g.capacity;
    ag.cancelled = !!g.cancelled;
    const p = payOf(ag);
    p.mode = "venue"; p.amt = g.price_cents / 100;
    p.paid = going.filter((b) => b.paid).map((b) => b._n);
    p.pending = going.filter((b) => !b.paid).map((b) => b._n);
    p.how = mine && mine.pay_method;
    loaded = true;
    if (isHostLive) {
      const { data: h } = await db.from("host_accounts").select("*").eq("user_id", who.id).maybeSingle();
      hostAcct = h || null;
    }
    return true;
  }
  const onGame = () => typeof current !== "undefined" && current && current.id === APP_ID && !document.getElementById("screen-game").classList.contains("hidden");
  async function refresh() { if (await sync()) { try { if (onGame() && !document.querySelector("#rsvpBar.rconfirm, #detail .qconfirm") && document.getElementById("payPop").classList.contains("hidden")) render(); } catch (e) {} } }

  /* ------------------------------------------------------------- Player actions */
  const origReply = window.reply;
  window.reply = function (v) {
    const g = typeof current !== "undefined" && current;
    if (!g || g.id !== APP_ID || !loaded) return origReply.apply(this, arguments);
    liveReply(v, g);
  };
  window.reply._from = null;
  Object.defineProperty(window.reply, "_from", { get: () => origReply._from, set: (x) => { origReply._from = x; }, configurable: true });

  async function liveReply(v, g) {
    if (v === "msghost") return origReply(v);
    const mine = list.find((b) => b.user_id === who.id);
    const inNow = g.mine === "in";
    if (v === "leavewait") return act(() => db.rpc("cancel_booking", { p_game: GID }), "You left the waitlist.");
    if ((v === "out" || v === "maybe" || v === "in") && inNow) {
      const paidCard = mine && mine.paid && mine.pay_method === "card";
      const go = () => act(() => db.rpc("cancel_booking", { p_game: GID }),
        paidCard ? "You've dropped out. Refunds are up to the organiser." : "You've dropped out. Thanks for letting everyone know.", "warn");
      if (typeof inlineDrop === "function") inlineDrop(go); else if (confirm("Drop out of this game? Your spot goes to someone else.")) go();
      return;
    }
    if (v === "maybe") { toast("Maybe isn't used in this trial. Tap I'm in when you're sure."); return; }
    if (v === "out") return origReply(v);
    if (v === "in" || v === "pay") {
      if (g.in.length >= g.cap) return act(() => db.rpc("join_waitlist", { p_game: GID }), "You're on the waitlist. You'll be told if a spot opens. You only pay if you get one.");
      openLivePay(g);
    }
  }
  async function act(call, msg, tone) {
    try { const { error } = await call(); if (error) throw error; await refresh(); toast(msg, tone); }
    catch (e) { toast(word(e), "warn"); }
  }

  /* The pay sheet: card through Stripe, or PayID. Uses the app's own sheet and styles. */
  const origOpenPay = window.openPay;
  window.openPay = function (g, mode) {
    if (!g || g.id !== APP_ID || !loaded || mode === "info") return origOpenPay.apply(this, arguments);
    openLivePay(g);
  };
  async function openLivePay(g) {
    payOpener = document.activeElement;
    const amt = row.price_cents / 100, t = document.getElementById("payTitle"), b = document.getElementById("payBody"), f = document.getElementById("payFoot");
    const org = (groups.find((x) => x.name === g.group) || {}).organiser || "the organiser";
    t.textContent = "Join and pay";
    const methods = [];
    if (row.accepts_card) methods.push(["card", "Card, Apple Pay or Google Pay", "Pay on Stripe's secure page. You're in as soon as it goes through."]);
    if (row.accepts_payid) methods.push(["payid", "Bank transfer (PayID)", `Pay in your bank app. ${esc(org)} ticks you off when it lands.`]);
    let pm = methods[0] ? methods[0][0] : null;
    b.innerHTML = `<div class="lpv"><div class="th">${ico(g.sport)}${pic(g)}</div><div class="main"><b>${esc(g.title)}</b><span>${DAYS[g.day % 7]} ${g.time} · ${esc(g.venue)}</span><span>${money(amt)}, price includes fees</span></div></div>
      <div class="paymethods" role="radiogroup" aria-label="Pay with">${methods.map(([k, l, s]) => `<button type="button" role="radio" data-lpm="${k}" aria-checked="${k === pm}"><span class="pmic">${k === "card" ? '<svg class="i sm" viewBox="0 0 24 24"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>' : '<svg class="i sm" viewBox="0 0 24 24"><path d="M3 21h18M5 21V10M19 21V10M12 3 3 8h18Z"/><path d="M9 21v-7M15 21v-7"/></svg>'}</span><span class="pmt"><b>${l}</b><small>${s}</small></span></button>`).join("")}</div>
      <div id="lpPayid" class="hidden"></div>`;
    f.innerHTML = `<p class="hint" id="lpErr" role="alert" style="color:#B42318;font-weight:500;margin:0 0 8px;text-align:left" hidden></p><button class="btn btn-primary btn-block" id="lpGo"></button><p class="hint">Can't make it? Drop out in the app so someone else can play. Refunds are up to ${esc(org)}.</p>`;
    f.classList.remove("hidden");
    document.getElementById("payPop").classList.add("pop-split");
    const go = document.getElementById("lpGo");
    const draw = async () => {
      b.querySelectorAll("[data-lpm]").forEach((y) => y.setAttribute("aria-checked", y.dataset.lpm === pm));
      const er = document.getElementById("lpErr"); if (er) er.hidden = true;
      const box = document.getElementById("lpPayid");
      box.classList.toggle("hidden", pm !== "payid");
      go.textContent = pm === "payid" ? `I've sent ${money(amt)}` : `Pay ${money(amt)} and join`;
      go.disabled = !pm;
      if (pm === "payid") {
        if (payid === null) { box.innerHTML = '<p class="hint">Getting the PayID…</p>'; const r = await db.rpc("game_payid", { p_game: GID }); payid = (r && r.data) || ""; }
        const ref = `${(typeof me !== "undefined" && me.first) || ""} ${(typeof me !== "undefined" && me.last) || ""}`.trim() || "Your name";
        box.innerHTML = payid
          ? `<div class="bankbox payidbox"><div><span>Amount</span><b>${money(amt)}</b></div><div class="bkrow"><span>PayID</span><b>${esc(payid)}</b><button type="button" class="copybtn" data-lcopy="${esc(payid)}" aria-label="Copy PayID"><svg class="i" viewBox="0 0 24 24"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg></button></div><div><span>Reference</span><b>${esc(ref)}</b></div></div>
             <p class="hint" style="margin:8px 0 0">Pay in your bank app, then tap I've sent it. You're on the list straight away, marked unpaid until ${esc(org)} confirms.</p>`
          : `<p class="hint">${esc(org)} hasn't added a PayID yet. Pay by card, or check back soon.</p>`;
        if (!payid) go.disabled = true;
        box.querySelectorAll("[data-lcopy]").forEach((x) => x.onclick = () => { try { navigator.clipboard.writeText(x.dataset.lcopy); } catch (e) {} x.classList.add("done"); toast("PayID copied."); });
      }
    };
    b.querySelectorAll("[data-lpm]").forEach((x) => x.onclick = () => { pm = x.dataset.lpm; draw(); });
    go.onclick = async () => {
      go.disabled = true;
      try {
        if (pm === "card") {
          go.textContent = "Opening secure payment…";
          const out = await fn("pay-for-game", { game_id: GID });
          if (out.already_in) { closePay(); await refresh(); toast("You're already in."); return; }
          location.href = out.url; return;
        }
        go.textContent = "Holding your spot…";
        const { error } = await db.rpc("claim_spot", { p_game: GID, p_method: "payid" });
        if (error) throw error;
        closePay(); await refresh();
        try { replyFx("in"); } catch (e) {}
        toast(`You're in. ${org} will tick you off when your transfer lands.`);
      } catch (e) { go.disabled = false; await draw(); const er = document.getElementById("lpErr"); if (er) { er.textContent = word(e); er.hidden = false; } }
    };
    draw();
    document.getElementById("payBg").classList.remove("hidden");
    const pop = document.getElementById("payPop"); pop.classList.remove("hidden"); pop.focus({ preventScroll: true });
  }

  /* ------------------------------------------------------------- Host panel */
  const origDetail = window.renderDetail;
  window.renderDetail = function () {
    const r = origDetail.apply(this, arguments);
    try { if (loaded && isHostLive && current && current.id === APP_ID) hostPanel(); } catch (e) { console.error(e); }
    return r;
  };
  function hostPanel() {
    const d = document.getElementById("detail"); if (!d) return;
    const old = document.getElementById("liveHost"); if (old) old.remove();
    const going = list.filter((b) => b.status === "in" || holding(b));
    const ready = hostAcct && hostAcct.charges_enabled;
    const sec = document.createElement("section");
    sec.id = "liveHost"; sec.className = "livehost";
    sec.innerHTML = `<h2 class="sec">Payments <small style="font-weight:400;color:var(--text-tertiary)">only you see this</small></h2>
      <div class="list">${going.length ? going.map((b) => `<div class="row"><div class="main"><b>${esc(b._n)}</b><span>${b.pay_method === "card" ? (b.paid ? "Card · paid" : "Card · paying now") : b.paid ? "PayID · ticked off" : "PayID · not yet ticked"}</span></div>${b.pay_method === "payid" ? `<button type="button" class="btn ${b.paid ? "btn-secondary" : "btn-primary"}" data-lmark="${b.id}" data-to="${!b.paid}" style="min-height:40px;padding:6px 14px">${b.paid ? "Untick" : "Mark paid"}</button>` : ""}</div>`).join("") : '<div class="row"><div class="main"><span>Nobody has joined yet.</span></div></div>'}</div>
      <div class="list" style="margin-top:12px">
        <button type="button" class="row" data-lhost="card"><div class="main"><b>Card payments</b><span>${ready ? "On. Paid out to your bank every Monday." : hostAcct && hostAcct.details_submitted ? "Stripe is checking your details" : "Not set up. Tap to set up with Stripe."}</span></div></button>
        <button type="button" class="row" data-lhost="payid"><div class="main"><b>Your PayID</b><span>${hostAcct && hostAcct.payid ? esc(hostAcct.payid) : "Not set. Tap to add."}</span></div></button>
      </div>`;
    d.appendChild(sec);
    sec.querySelectorAll("[data-lmark]").forEach((x) => x.onclick = () => act(() => db.rpc("host_mark_paid", { p_booking: x.dataset.lmark, p_paid: x.dataset.to === "true" }), x.dataset.to === "true" ? "Marked paid." : "Unticked."));
    sec.querySelector('[data-lhost="payid"]').onclick = setPayid;
    sec.querySelector('[data-lhost="card"]').onclick = openOnboarding;
  }
  async function setPayid() {
    const v = prompt("Your PayID (mobile number, email or ABN) as your bank shows it", (hostAcct && hostAcct.payid) || "");
    if (v == null) return;
    const val = v.trim(); if (!val) return;
    payid = null;
    await act(() => db.rpc("host_set_payid", { p_payid: val }), "PayID saved. Players paying by bank transfer will see it.");
  }
  function openOnboarding() {
    if (!C.stripePublishableKey) { toast("Card set-up isn't switched on yet.", "warn"); return; }
    payOpener = document.activeElement;
    document.getElementById("payTitle").textContent = "Set up card payments";
    const b = document.getElementById("payBody");
    b.innerHTML = '<p class="hint" style="text-align:left;margin:0 0 12px">Stripe checks your ID and bank account so players can pay you by card. Your details go to Stripe, not Campa.</p><div id="lpConnect"><p class="hint">Loading Stripe…</p></div>';
    document.getElementById("payBg").classList.remove("hidden"); document.getElementById("payPop").classList.remove("hidden");
    const start = () => {
      try {
        L.connect = L.connect || window.StripeConnect.init({
          publishableKey: C.stripePublishableKey,
          fetchClientSecret: async () => (await fn("host-onboarding")).client_secret,
          locale: "en-AU",
          appearance: { overlays: "dialog", variables: { colorPrimary: "#287D6B", colorText: "#0E322B", borderRadius: "12px", fontFamily: "Inter" } },
        });
        const form = L.connect.create("account-onboarding");
        form.setOnExit(() => { closePay(); refresh(); toast("Thanks. Stripe will confirm when card payments are on."); });
        document.getElementById("lpConnect").replaceChildren(form);
      } catch (e) { console.error(e); toast(word(e), "warn"); }
    };
    if (window.StripeConnect && window.StripeConnect.init) return start();
    window.StripeConnect = window.StripeConnect || {}; window.StripeConnect.onLoad = start;
    if (!document.getElementById("stripeConnectJs")) {
      const s = document.createElement("script"); s.id = "stripeConnectJs"; s.async = true;
      s.src = "https://connect-js.stripe.com/v1.0/connect.js";
      s.onerror = () => toast("Couldn't load Stripe. Check your connection.", "warn");
      document.head.appendChild(s);
    }
  }

  /* ------------------------------------------------------------- Start-up */
  // Wait until someone is signed in, then load, handle a return from Stripe, and keep
  // the list fresh while the app is open.
  let started = false;
  const tick = setInterval(async () => {
    if (started) return;
    const { data } = await db.auth.getSession();
    if (!data || !data.session) return;
    started = true; clearInterval(tick);
    await refresh();
    if (L.pending === "1") {
      toast("Payment received. Confirming your spot…");
      for (let i = 0; i < 10; i++) { await refresh(); const m = list.find((b) => b.user_id === who.id); if (m && m.paid) break; await new Promise((r) => setTimeout(r, 2000)); }
      const m = list.find((b) => b.user_id === who.id);
      toast(m && m.paid ? "Paid. You're going. Stripe has emailed your receipt." : "Payment received. Your spot will show as paid shortly.");
    } else if (L.pending === "0") {
      const m = list.find((b) => b.user_id === who.id);
      if (m && m.status === "pending") { await db.rpc("cancel_booking", { p_game: GID }); await refresh(); }
      toast("Payment cancelled. You haven't been charged.", "warn");
    }
    if (L.pending != null) history.replaceState(null, "", location.pathname + "?game=" + APP_ID);
    setInterval(() => { if (!document.hidden) refresh(); }, 20000);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) refresh(); });
  }, 800);
});
