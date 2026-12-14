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
    remainder_too_small: "The rest is under 50c. Pay it by PayID instead.",
    credit_already_used: "You've already spent that credit, so it can't be refunded. Ask the host.",
    bad_amount: "Credit can be $1 to $500.",
    not_your_game: "Only the host can do that.",
    nothing_to_refund: "That player hasn't paid, so there's nothing to refund.",
    no_card_payment: "Couldn't find that card payment. Try again, or contact Campa.",
    generic: "Something went wrong. Try again.",
  };
  const word = (e) => {
    const m = String((e && (e.code || e.message)) || e || "");
    const k = Object.keys(WORDS).find((w) => m.includes(w));
    return WORDS[k || (/fetch|network/i.test(m) ? "offline" : "generic")];
  };

  let who = null, row = null, list = [], isHostLive = false, payid = null, hostAcct = null, loaded = false;
  let myCredit = 0, hostFirst = "the organiser", credList = [];   // credit (13 Dec 2026)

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
      db.from("bookings").select("id,user_id,status,pay_method,paid,hold_expires_at,created_at,credit_used_cents,refund_requested,refunded_at,profiles(first_name,last_name)").eq("game_id", GID).order("created_at"),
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
    // Credit is with the game's host, by name.
    try {
      const [{ data: c }, { data: hp }] = await Promise.all([
        db.rpc("my_credit", { p_host: g.host_id }),
        db.from("profiles").select("first_name,last_name").eq("id", g.host_id).maybeSingle(),
      ]);
      myCredit = typeof c === "number" ? c : 0;
      if (hp) hostFirst = hp.first_name || hostFirst;
    } catch (e) { myCredit = 0; }
    loaded = true;
    if (isHostLive) {
      try { const { data: cl } = await db.rpc("host_credit_list"); credList = cl || []; } catch (e) { credList = []; }
    }
    // Everyone signed in can become a host, so Settings > Get paid needs their own row.
    try { const { data: h } = await db.from("host_accounts").select("*").eq("user_id", who.id).maybeSingle(); hostAcct = h || null; } catch (e) {}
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
      const go = async () => {
        try {
          const { data: back, error } = await db.rpc("cancel_booking", { p_game: GID });
          if (error) throw error;
          await refresh();
          const cut = (row && row.credit_cutoff_hours) || 24;
          toast(back > 0 ? `You've dropped out. ${money(back / 100)} is back as credit with ${hostFirst} for their next game.`
            : mine && mine.paid ? `You've dropped out. It's within ${cut} hours of the start, so there's no credit or refund.`
            : "You've dropped out. Thanks for letting everyone know.", "warn");
        } catch (e) { toast(word(e), "warn"); }
      };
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
    try { const { data: c } = await db.rpc("my_credit", { p_host: row.host_id }); if (typeof c === "number") myCredit = c; } catch (e) {}
    const price = row.price_cents, t = document.getElementById("payTitle"), b = document.getElementById("payBody"), f = document.getElementById("payFoot");
    const org = hostFirst;
    const cut = row.credit_cutoff_hours || 24;
    t.textContent = "Join and pay";
    const methods = [];
    if (row.accepts_card) methods.push(["card", "Card, Apple Pay or Google Pay", "Pay right here. You're in as soon as it goes through."]);
    if (row.accepts_payid) methods.push(["payid", "Bank transfer (PayID)", `Pay in your bank app. ${esc(org)} ticks you off when it lands.`]);
    let pm = methods[0] ? methods[0][0] : null;
    let useCredit = myCredit > 0;
    const rest = () => Math.max(0, price - (useCredit ? Math.min(myCredit, price) : 0));
    b.innerHTML = `<div class="lpv"><div class="th">${ico(g.sport)}${pic(g)}</div><div class="main"><b>${esc(g.title)}</b><span>${DAYS[g.day % 7]} ${g.time} · ${esc(g.venue)}</span><span>${money(price / 100)}, price includes fees</span></div></div>
      ${myCredit > 0 ? `<button type="button" class="lcredit" role="switch" id="lpCredit" aria-checked="true"><span class="pmic">$</span><span class="pmt"><b>Use my credit with ${esc(org)}</b><small id="lpCreditSub"></small></span><span class="lsw" aria-hidden="true"><i></i></span></button>` : ""}
      <div id="lpMethods"><p class="lphead" id="lpRestHead" hidden></p><div class="paymethods" role="radiogroup" aria-label="Pay with">${methods.map(([k, l, s2]) => `<button type="button" role="radio" data-lpm="${k}" aria-checked="${k === pm}"><span class="pmic">${k === "card" ? '<svg class="i sm" viewBox="0 0 24 24"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>' : '<svg class="i sm" viewBox="0 0 24 24"><path d="M3 21h18M5 21V10M19 21V10M12 3 3 8h18Z"/><path d="M9 21v-7M15 21v-7"/></svg>'}</span><span class="pmt"><b>${l}</b><small>${s2}</small></span></button>`).join("")}</div>
      <div id="lpPayid" class="hidden"></div></div>`;
    f.innerHTML = `<p class="hint" id="lpErr" role="alert" style="color:#B42318;font-weight:500;margin:0 0 8px;text-align:left" hidden></p><button class="btn btn-primary btn-block" id="lpGo"></button><p class="hint">Can't make it? Drop out at least ${cut} hours before and what you paid comes back as credit with ${esc(org)}.</p>`;
    f.classList.remove("hidden");
    document.getElementById("payPop").classList.add("pop-split");
    const go = document.getElementById("lpGo");
    const draw = async () => {
      const r = rest(), covered = r === 0;
      const cr = document.getElementById("lpCredit");
      if (cr) {
        cr.setAttribute("aria-checked", String(useCredit));
        document.getElementById("lpCreditSub").textContent = useCredit
          ? (covered ? `${money(Math.min(myCredit, price) / 100)} of your ${money(myCredit / 100)} covers this game` : `${money(myCredit / 100)} off, ${money(r / 100)} left to pay`)
          : `You have ${money(myCredit / 100)}. Turn on to use it.`;
      }
      document.getElementById("lpMethods").hidden = covered;
      const rh = document.getElementById("lpRestHead");
      rh.hidden = !(useCredit && !covered); rh.textContent = `Pay the other ${money(r / 100)} with`;
      b.querySelectorAll("[data-lpm]").forEach((y) => y.setAttribute("aria-checked", y.dataset.lpm === pm));
      const er = document.getElementById("lpErr"); if (er) er.hidden = true;
      const box = document.getElementById("lpPayid");
      box.classList.toggle("hidden", covered || pm !== "payid");
      go.textContent = covered ? "Join with credit" : pm === "payid" ? `I've sent ${money(r / 100)}` : `Pay ${money(r / 100)} and join`;
      go.disabled = !covered && !pm;
      if (!covered && pm === "payid") {
        if (payid === null) { box.innerHTML = '<p class="hint">Getting the PayID…</p>'; const q = await db.rpc("game_payid", { p_game: GID }); payid = (q && q.data) || ""; }
        const ref = `${(typeof me !== "undefined" && me.first) || ""} ${(typeof me !== "undefined" && me.last) || ""}`.trim() || "Your name";
        box.innerHTML = payid
          ? `<div class="bankbox payidbox"><div><span>Amount</span><b>${money(r / 100)}</b></div><div class="bkrow"><span>PayID</span><b>${esc(payid)}</b><button type="button" class="copybtn" data-lcopy="${esc(payid)}" aria-label="Copy PayID"><svg class="i" viewBox="0 0 24 24"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg></button></div><div><span>Reference</span><b>${esc(ref)}</b></div></div>
             <p class="hint" style="margin:8px 0 0">Pay in your bank app, then tap I've sent it. You're on the list straight away, marked unpaid until ${esc(org)} confirms.</p>`
          : `<p class="hint">${esc(org)} hasn't added a PayID yet. Pay by card, or check back soon.</p>`;
        if (!payid) go.disabled = true;
        box.querySelectorAll("[data-lcopy]").forEach((x) => x.onclick = () => { try { navigator.clipboard.writeText(x.dataset.lcopy); } catch (e) {} x.classList.add("done"); toast("PayID copied."); });
      }
    };
    b.querySelectorAll("[data-lpm]").forEach((x) => x.onclick = () => { pm = x.dataset.lpm; draw(); });
    const crb = document.getElementById("lpCredit"); if (crb) crb.onclick = () => { useCredit = !useCredit; draw(); };
    go.onclick = async () => {
      go.disabled = true;
      const covered = rest() === 0;
      try {
        if (covered) {
          go.textContent = "Joining…";
          const { data: bk, error } = await db.rpc("claim_spot", { p_game: GID, p_method: pm || "payid", p_use_credit: true });
          if (error) throw error;
          closePay(); await refresh();
          try { replyFx("in"); } catch (e) {}
          toast(bk && bk.pay_method === "credit" ? "You're in, paid with credit." : "You're in.");
          return;
        }
        if (pm === "card") {
          go.textContent = "Holding your spot…";
          const [out] = await Promise.all([
            fn("pay-for-game", { game_id: GID, use_credit: useCredit, mode: "in_app" }),
            loadStripe().catch(() => null),
          ]);
          if (out.already_in) { closePay(); await refresh(); toast(out.paid_with_credit ? "You're in, paid with credit." : "You're already in."); return; }
          if (out.url) { location.href = out.url; return; }   // older server: Stripe's page
          if (!out.client_secret) throw new Error("generic");
          await cardStep(g, out);
          return;
        }
        go.textContent = "Holding your spot…";
        const { error } = await db.rpc("claim_spot", { p_game: GID, p_method: "payid", p_use_credit: useCredit });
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

  /* ------------------------------------------------------------- In-app card payment
     (13 Dec 2026, Joseph: everything inside Campa, no Stripe pages.) Stripe's card boxes and
     the Apple Pay / Google Pay button sit inside Campa's own pay sheet, drawn in Campa's
     colours, type and shapes. Card numbers go straight from those boxes to Stripe. */
  const FONT_DIR = location.origin + location.pathname.replace(/[^/]*$/, "") + "fonts/";
  const STRIPE_FONTS = [["regular", 400], ["medium", 500], ["semibold", 600], ["bold", 700]]
    .map(([f, w]) => ({ family: "Inter", src: `url(${FONT_DIR}inter-${f}.woff)`, weight: String(w), style: "normal", display: "swap" }));
  const STRIPE_LOOK = {
    theme: "stripe",
    labels: "above",
    variables: {
      colorPrimary: "#287D6B", colorBackground: "#FFFFFF", colorText: "#021E19",
      colorTextSecondary: "#434643", colorTextPlaceholder: "#6A6D6B", colorDanger: "#BC3E2B",
      colorIcon: "#434643", fontFamily: "Inter, system-ui, sans-serif", fontSizeBase: "16px",
      fontWeightNormal: "400", fontWeightMedium: "600", spacingUnit: "4px", gridRowSpacing: "16px",
      gridColumnSpacing: "12px", borderRadius: "12px",
    },
    rules: {
      ".Label": { fontSize: "14px", fontWeight: "700", color: "#0E322B", marginBottom: "8px" },
      ".Input": { border: "1px solid #8A8C8B", boxShadow: "none", padding: "12px", fontSize: "16px", color: "#021E19" },
      ".Input:hover": { borderColor: "#434643" },
      ".Input:focus": { borderColor: "#287D6B", boxShadow: "0 0 0 3px rgba(40,125,107,.22)", outline: "none" },
      ".Input--invalid": { borderColor: "#BC3E2B", boxShadow: "none", color: "#021E19" },
      ".Error": { color: "#BC3E2B", fontSize: "13px", fontWeight: "500", marginTop: "6px" },
      ".Tab": { border: "1px solid #C5C7C7", boxShadow: "none" },
      ".Tab--selected": { borderColor: "#287D6B", backgroundColor: "#F0FDF9", boxShadow: "none" },
      ".Block": { border: "1px solid #C5C7C7", boxShadow: "none" },
    },
  };
  function loadStripe() {
    if (window.Stripe) return Promise.resolve();
    if (L.stripeLoad) return L.stripeLoad;
    L.stripeLoad = new Promise((ok, no) => {
      const s = document.createElement("script"); s.src = "https://js.stripe.com/v3/"; s.async = true;
      s.onload = () => ok(); s.onerror = () => { L.stripeLoad = null; no(new Error("offline")); };
      document.head.appendChild(s);
    });
    return L.stripeLoad;
  }
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  // Give the held spot back if the player goes back or closes the sheet before paying.
  async function releaseCard() {
    const c = L.card; if (!c || !c.live || c.done) return null;
    c.live = false;
    try { const r = await fn("pay-for-game", { game_id: GID, release: true }); await refresh(); return r; }
    catch (e) { await refresh(); return null; }
  }
  new MutationObserver(() => {
    const pop = document.getElementById("payPop");
    if (pop && pop.classList.contains("hidden") && L.card && L.card.live && !L.card.paying) releaseCard();
  }).observe(document.getElementById("payPop"), { attributes: true, attributeFilter: ["class"] });

  async function cardStep(g, out) {
    const b = document.getElementById("payBody"), f = document.getElementById("payFoot");
    const amt = out.amount, cr = out.credit_used || 0;
    L.card = { live: true, paying: false, done: false };
    b.innerHTML = `<div class="lpv"><div class="th">${ico(g.sport)}${pic(g)}</div><div class="main"><b>${esc(g.title)}</b><span>${DAYS[g.day % 7]} ${g.time} · ${esc(g.venue)}</span><span>${money(amt / 100)}${cr > 0 ? ` after ${money(cr / 100)} credit` : ", price includes fees"}</span></div></div>
      <button type="button" class="lpback" id="lpBack"><svg class="i sm" viewBox="0 0 24 24"><path d="m15 18-6-6 6-6"/></svg>Other ways to pay</button>
      <div id="lpExpress" class="lpexpress"></div>
      <div class="lpor" id="lpOr" hidden><span>or pay by card</span></div>
      <div id="lpCard" class="lpcard"><p class="hint" style="text-align:left">Loading the card form…</p></div>
      <p class="lpsafe"><svg class="i sm" viewBox="0 0 24 24"><rect width="16" height="11" x="4" y="11" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg><span>Your card details go straight to Stripe, Campa's payment partner. Campa never sees or stores your card number.</span></p>`;
    f.innerHTML = `<p class="hint" id="lpErr" role="alert" style="color:#B42318;font-weight:500;margin:0 0 8px;text-align:left" hidden></p><button class="btn btn-primary btn-block" id="lpGo" disabled>Pay ${money(amt / 100)} and join</button><p class="hint">Your spot is held while you pay.</p>`;
    const go = document.getElementById("lpGo"), er = document.getElementById("lpErr"), x = document.getElementById("payClose");
    const showErr = (m) => { er.textContent = m; er.hidden = false; };
    document.getElementById("lpBack").onclick = async () => {
      if (L.card.paying) return;
      document.getElementById("lpBack").disabled = true;
      await releaseCard();
      openLivePay(g);
    };
    try { await loadStripe(); } catch (e) { showErr(WORDS.offline); return; }
    // Model B hosts: the payment is on Campa's own Stripe account, so no stripeAccount.
    const stripe = window.Stripe(C.stripePublishableKey, out.account ? { stripeAccount: out.account, locale: "en-AU" } : { locale: "en-AU" });
    const elements = stripe.elements({ clientSecret: out.client_secret, appearance: STRIPE_LOOK, fonts: STRIPE_FONTS, loader: "never" });
    const express = elements.create("expressCheckout", {
      buttonHeight: 48, buttonTheme: { applePay: "black", googlePay: "black" },
      buttonType: { applePay: "plain", googlePay: "plain" },
      layout: { maxColumns: 1, maxRows: 2, overflow: "never" },
      paymentMethods: { applePay: "always", googlePay: "always", link: "never", paypal: "never", amazonPay: "never", klarna: "never" },
    });
    express.on("ready", (ev) => {
      const any = ev && ev.availablePaymentMethods && Object.values(ev.availablePaymentMethods).some(Boolean);
      document.getElementById("lpOr").hidden = !any;
      document.getElementById("lpExpress").hidden = !any;
    });
    express.on("confirm", () => pay());
    express.mount("#lpExpress");
    const card = elements.create("payment", {
      layout: { type: "tabs" },
      wallets: { applePay: "never", googlePay: "never", link: "never" },
      paymentMethodOrder: ["card"],
      business: { name: hostFirst },
    });
    card.on("ready", () => { go.disabled = false; });
    card.on("change", () => { er.hidden = true; });
    card.on("loaderror", () => showErr("Couldn't load the card form. Check your connection and try again."));
    card.mount("#lpCard");

    async function pay() {
      if (L.card.paying || L.card.done) return;
      L.card.paying = true; er.hidden = true;
      go.disabled = true; go.textContent = "Paying…"; if (x) x.disabled = true;
      const back = document.getElementById("lpBack"); if (back) back.disabled = true;
      let res;
      try {
        res = await stripe.confirmPayment({
          elements, clientSecret: out.client_secret, redirect: "if_required",
          confirmParams: { return_url: `${location.origin}${location.pathname}?game=${GID}&paid=1` },
        });
      } catch (e) { res = { error: { message: WORDS.offline } }; }
      if (res.error) {
        L.card.paying = false; if (x) x.disabled = false; if (back) back.disabled = false;
        go.disabled = false; go.textContent = `Pay ${money(amt / 100)} and join`;
        showErr(res.error.type === "validation_error" ? "Check the card details above." : (res.error.message || WORDS.generic));
        return;
      }
      L.card.done = true; L.card.live = false;
      go.textContent = "Confirming your spot…";
      let ok = false;
      for (let i = 0; i < 6 && !ok; i++) {
        try { ok = !!(await fn("pay-for-game", { game_id: GID, verify: true })).paid; } catch (e) {}
        if (!ok) await sleep(1500);
      }
      L.card.paying = false; if (x) x.disabled = false;
      closePay(); await refresh();
      try { replyFx("in"); } catch (e) {}
      toast(ok ? "Paid. You're going. Your receipt is in your email." : "Payment received. Your spot will show as paid shortly.");
    }
    go.onclick = pay;
  }

  /* ------------------------------------------------------------- Host panel */
  const origDetail = window.renderDetail;
  window.renderDetail = function () {
    const r = origDetail.apply(this, arguments);
    try { if (loaded && current && current.id === APP_ID) { if (isHostLive) hostPanel(); playerNote(); } } catch (e) { console.error(e); }
    return r;
  };
  /* A player's own credit / refund note when the host cancels. */
  function playerNote() {
    const d = document.getElementById("detail"); if (!d) return;
    const old = document.getElementById("liveNote"); if (old) old.remove();
    const mine = list.find((b) => b.user_id === who.id);
    if (!row.cancelled || !mine || !mine.paid || mine.status === "cancelled") return;
    const cashPaid = row.price_cents - (mine.credit_used_cents || 0);
    const sec = document.createElement("section"); sec.id = "liveNote";
    sec.innerHTML = `<div class="list"><div class="row"><div class="main"><b>${mine.refund_requested ? "Refund asked for" : "Game cancelled. You have credit."}</b><span>${mine.refund_requested
      ? `${esc(hostFirst)} has been told and will refund ${money(cashPaid / 100)} to you.`
      : `${money(row.price_cents / 100)} is back as credit with ${esc(hostFirst)} for their next game.`}</span></div></div></div>
      ${!mine.refund_requested && cashPaid > 0 ? `<button type="button" class="btn btn-secondary btn-block" id="lpRefund" style="margin-top:8px">Ask for a ${money(cashPaid / 100)} refund instead</button>` : ""}`;
    const anchor = d.querySelector(".urgent-card");
    if (anchor) anchor.after(sec); else d.prepend(sec);
    const rb = document.getElementById("lpRefund");
    if (rb) rb.onclick = () => act(() => db.rpc("request_refund", { p_game: GID }), `Done. ${hostFirst} has been asked to refund you.`);
  }
  function hostPanel() {
    const d = document.getElementById("detail"); if (!d) return;
    const old = document.getElementById("liveHost"); if (old) old.remove();
    const going = list.filter((b) => b.status === "in" || holding(b));
    const ready = hostAcct && hostAcct.no_dashboard && hostAcct.charges_enabled;
    const refunds = list.filter((b) => b.refund_requested && !b.refunded_at && b.paid);
    const sec = document.createElement("section");
    sec.id = "liveHost"; sec.className = "livehost";
    sec.innerHTML = `<h2 class="sec">Payments <small style="font-weight:400;color:var(--text-tertiary)">only you see this</small></h2>
      <div class="list">${going.length ? going.map((b) => `<div class="row"><div class="main"><b>${esc(b._n)}</b><span>${b.pay_method === "credit" ? "Credit · paid" : b.pay_method === "card" ? (b.paid ? "Card · paid" : "Card · paying now") : b.paid ? "PayID · ticked off" : "PayID · not yet ticked"}${b.credit_used_cents > 0 && b.pay_method !== "credit" ? ` · ${money(b.credit_used_cents / 100)} credit` : ""}</span></div>${b.pay_method === "payid" ? `<button type="button" class="btn ${b.paid ? "btn-secondary" : "btn-primary"}" data-lmark="${b.id}" data-to="${!b.paid}" style="min-height:40px;padding:6px 14px">${b.paid ? "Untick" : "Mark paid"}</button>` : ""}</div>`).join("") : '<div class="row"><div class="main"><span>Nobody has joined yet.</span></div></div>'}</div>
      <div class="list" style="margin-top:12px">
        <button type="button" class="row" data-lhost="card"><div class="main"><b>Card payments</b><span>${ready ? "On. Paid out every Monday. Manage in Get paid." : hostAcct && hostAcct.no_dashboard && hostAcct.details_submitted ? "Stripe is checking your details" : "Not set up. Tap to set up in Get paid."}</span></div></button>
        <button type="button" class="row" data-lhost="payid"><div class="main"><b>Your PayID</b><span>${hostAcct && hostAcct.payid ? esc(hostAcct.payid) : "Not set. Tap to add."}</span></div></button>
        <button type="button" class="row" data-lhost="give"><div class="main"><b>Give credit</b><span>Instead of a refund, or as a thank you. Only works on your games.</span></div></button>
        <button type="button" class="row" data-lhost="refund"><div class="main"><b>Refund a player</b><span>Card payments go back to their card. PayID: send it yourself, then record it here.</span></div></button>
      </div>
      ${refunds.length ? `<h2 class="sec" style="margin-top:16px">Refunds asked for</h2><div class="list">${refunds.map((b) => { const amt = row.price_cents - (b.credit_used_cents || 0); return `<div class="row"><div class="main"><b>${esc(b._n)}</b><span>${money(amt / 100)} · ${b.pay_method === "card" ? "goes back to their card" : "send by bank transfer first"}</span></div><button type="button" class="btn btn-primary" data-lrefund="${b.id}" style="min-height:40px;padding:6px 14px">${b.pay_method === "card" ? "Refund" : "Mark refunded"}</button></div>`; }).join("")}</div>` : ""}
      ${credList.length ? `<h2 class="sec" style="margin-top:16px">Credit you owe</h2><div class="list">${credList.map((c) => `<div class="row"><div class="main"><b>${esc(c.first_name)} ${esc((c.last_name || "").slice(0, 1))}.</b><span>${money(c.balance_cents / 100)} credit with you</span></div></div>`).join("")}</div>` : ""}
      <div class="list" style="margin-top:12px">
        ${row.cancelled ? '<div class="row"><div class="main"><b>Game cancelled</b><span>Everyone who paid got credit. Anyone can ask for a refund instead.</span></div></div>' : '<button type="button" class="row" data-lhost="cancel"><div class="main"><b style="color:#B42318">Cancel this game</b><span>Everyone who paid gets it back as credit, or can ask you for a refund.</span></div></button>'}
      </div>`;
    d.appendChild(sec);
    sec.querySelectorAll("[data-lmark]").forEach((x) => x.onclick = () => act(() => db.rpc("host_mark_paid", { p_booking: x.dataset.lmark, p_paid: x.dataset.to === "true" }), x.dataset.to === "true" ? "Marked paid." : "Unticked."));
    sec.querySelector('[data-lhost="payid"]').onclick = setPayid;
    sec.querySelector('[data-lhost="card"]').onclick = () => push({ type: "getpaid" });
    sec.querySelector('[data-lhost="give"]').onclick = giveCredit;
    const cx = sec.querySelector('[data-lhost="cancel"]'); if (cx) cx.onclick = cancelGame;
    sec.querySelector('[data-lhost="refund"]').onclick = refundPlayer;
    sec.querySelectorAll("[data-lrefund]").forEach((x) => x.onclick = () => doRefund(list.find((b) => b.id === x.dataset.lrefund)));
  }
  /* Refunds inside Campa (Joseph Spanti, 14 Dec 2026). Card: back to the player's card, and
     the host's share comes back from the host's Stripe balance. PayID: the host sends it by
     bank transfer, then records it here. If the game is still on, the player's spot is freed. */
  async function doRefund(b) {
    if (!b) return;
    const amt = row.price_cents - (b.credit_used_cents || 0);
    const card = b.pay_method === "card";
    const msg = card
      ? `Refund ${money(amt / 100)} to ${b._n.replace(/\.$/, "")}'s card?${row.cancelled ? "" : " Their spot will be given up."} This can't be undone.`
      : `Have you sent ${money(amt / 100)} to ${b._n.replace(/\.$/, "")} by bank transfer? Tap OK to record it.${row.cancelled ? "" : " Their spot will be given up."}`;
    if (!confirm(msg)) return;
    try {
      const out = await fn("pay-for-game", { game_id: GID, refund_booking: b.id });
      await refresh();
      toast(out.already ? "Already refunded." : card ? `${money(amt / 100)} refunded to their card.` : "Refund recorded.");
    } catch (e) { toast(word(e), "warn"); }
  }
  async function refundPlayer() {
    const paid = list.filter((b) => b.paid && !b.refunded_at && b.user_id !== who.id && b.pay_method !== "credit");
    if (!paid.length) { toast("Nobody has paid yet, so there's nothing to refund.", "warn"); return; }
    const pick = prompt("Who are you refunding? Type the number:\n" + paid.map((b, i) => `${i + 1}. ${b._n} (${b.pay_method === "card" ? "card" : "PayID"}, ${money((row.price_cents - (b.credit_used_cents || 0)) / 100)})`).join("\n"), "1");
    if (pick == null) return;
    const b = paid[parseInt(pick, 10) - 1]; if (!b) { toast("Pick a number from the list.", "warn"); return; }
    await doRefund(b);
  }
  async function giveCredit() {
    const people = {};
    list.filter((b) => b.user_id !== who.id).forEach((b) => { people[b.user_id] = b._n; });
    credList.forEach((c) => { people[c.user_id] = people[c.user_id] || `${c.first_name} ${(c.last_name || "").slice(0, 1)}.`; });
    const ids = Object.keys(people);
    if (!ids.length) { toast("Nobody to give credit to yet. Players show here once they've joined a game of yours.", "warn"); return; }
    const pick = prompt("Who gets the credit? Type the number:\n" + ids.map((id, i) => `${i + 1}. ${people[id]}`).join("\n"), "1");
    if (pick == null) return;
    const id = ids[parseInt(pick, 10) - 1]; if (!id) { toast("Pick a number from the list.", "warn"); return; }
    const amt = prompt(`How much credit for ${people[id]}? (e.g. 12)`, String(row.price_cents / 100));
    if (amt == null) return;
    const cents = Math.round(parseFloat(String(amt).replace(/[^0-9.]/g, "")) * 100);
    if (!(cents >= 100 && cents <= 50000)) { toast("Credit can be $1 to $500.", "warn"); return; }
    const note = prompt("Note for your records (optional)", "") || "";
    await act(() => db.rpc("host_give_credit", { p_player: id, p_cents: cents, p_note: note }), `${money(cents / 100)} credit given to ${people[id].replace(/\.$/, "")}.`);
  }
  async function cancelGame() {
    if (!confirm(`Cancel ${row.title}? Everyone who paid gets it back as credit with you, and can ask for a refund instead. This can't be undone.`)) return;
    try {
      const { data: n, error } = await db.rpc("host_cancel_game", { p_game: GID });
      if (error) throw error;
      await refresh(); toast(`Game cancelled. ${n || 0} paid player${n === 1 ? "" : "s"} got credit.`, "warn");
    } catch (e) { toast(word(e), "warn"); }
  }
  async function setPayid() {
    const v = prompt("Your PayID (mobile number, email or ABN) as your bank shows it", (hostAcct && hostAcct.payid) || "");
    if (v == null) return;
    const val = v.trim(); if (!val) return;
    payid = null;
    await act(() => db.rpc("host_set_payid", { p_payid: val }), "PayID saved. Players paying by bank transfer will see it.");
  }
  /* ------------------------------------------------------------- Get paid, inside Campa
     (Joseph Spanti, 14 Dec 2026.) Settings > Get paid is the host's home for card payments.
     Stripe's own screens (set-up form, payouts, payments, bank and details, notices) are shown
     inside Campa in Campa's style. Hosts have no Stripe login and never leave the app.
     The game's Card payments row opens this same page. */
  function loadConnect() {
    if (window.StripeConnect && window.StripeConnect.init) return Promise.resolve();
    if (L.connectLoad) return L.connectLoad;
    L.connectLoad = new Promise((ok, no) => {
      window.StripeConnect = window.StripeConnect || {};
      window.StripeConnect.onLoad = () => ok();
      const s = document.createElement("script"); s.id = "stripeConnectJs"; s.async = true;
      s.src = "https://connect-js.stripe.com/v1.0/connect.js";
      s.onload = () => { if (window.StripeConnect && window.StripeConnect.init) ok(); };
      s.onerror = () => { L.connectLoad = null; no(new Error("offline")); };
      document.head.appendChild(s);
    });
    return L.connectLoad;
  }
  function connectInst() {
    L.connect = L.connect || window.StripeConnect.init({
      publishableKey: C.stripePublishableKey,
      fetchClientSecret: async () => (await fn("host-onboarding")).client_secret,
      locale: "en-AU",
      // Drawn as Campa: Campa's type, greens, borders and corner shapes; pop-ups slide up as sheets.
      fonts: [["regular", 400], ["medium", 500], ["semibold", 600], ["bold", 700]].map(([f, w]) => ({ family: "Inter", src: `url(${FONT_DIR}inter-${f}.woff)`, weight: String(w) })),
          appearance: {
            overlays: "drawer",
            variables: {
              fontFamily: "Inter", fontSizeBase: "16px", spacingUnit: "10px",
              colorPrimary: "#287D6B", colorBackground: "#FFFFFF", colorText: "#021E19",
              colorSecondaryText: "#434643", colorBorder: "#C5C7C7", colorDanger: "#BC3E2B",
              offsetBackgroundColor: "#F9FBFC", formBackgroundColor: "#FFFFFF",
              formHighlightColorBorder: "#287D6B", formAccentColor: "#287D6B",
              actionPrimaryColorText: "#216053", actionSecondaryColorText: "#434643",
              buttonPrimaryColorBackground: "#287D6B", buttonPrimaryColorBorder: "#287D6B", buttonPrimaryColorText: "#FFFFFF",
              buttonSecondaryColorBackground: "#FFFFFF", buttonSecondaryColorBorder: "#C5C7C7", buttonSecondaryColorText: "#0E322B",
              badgeNeutralColorBackground: "#DFE1E2", badgeNeutralColorText: "#292C28",
              badgeSuccessColorBackground: "#C0F7EA", badgeSuccessColorText: "#19453D",
              badgeWarningColorBackground: "#FFF4D6", badgeWarningColorText: "#7A4B00",
              badgeDangerColorBackground: "#FBE4E0", badgeDangerColorText: "#8E2C1E",
              borderRadius: "12px", buttonBorderRadius: "9999px", formBorderRadius: "12px",
              badgeBorderRadius: "9999px", overlayBorderRadius: "20px",
              overlayBackdropColor: "rgba(2,30,25,.45)",
              headingXlFontWeight: "700", headingLgFontWeight: "700", headingMdFontWeight: "700",
              labelMdFontWeight: "700", bodyMdFontWeight: "400",
            },
          },
    });
    return L.connect;
  }
  const gpState = () => !hostAcct || !hostAcct.stripe_account_id || !hostAcct.no_dashboard ? "none"
    : !hostAcct.details_submitted ? "started" : !hostAcct.charges_enabled ? "checking" : "on";
  const CHEV = '<svg class="i" viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></svg>';
  const SHIELD = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/></svg>';
  const TK = '<svg class="tick" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
  // Money: Campa's 5% and Stripe's card fee (1.65% + 30c) come out of the host's round price.
  const takeHomeCents = (p) => p - Math.round(p * 0.05) - (Math.round(p * 0.0165) + 30);
  function mountConnect(boxId, tag, setup) {
    const box = document.getElementById(boxId); if (!box) return;
    if (!C.stripePublishableKey) { box.innerHTML = '<p class="hint">Card payments aren\u2019t switched on yet.</p>'; return; }
    loadConnect().then(() => {
      const el = connectInst().create(tag);
      if (setup) setup(el);
      if (document.getElementById(boxId)) document.getElementById(boxId).replaceChildren(el);
    }).catch(() => { const b2 = document.getElementById(boxId); if (b2) b2.innerHTML = `<p class="hint" style="color:#B42318">${WORDS.offline}</p>`; });
  }
  const origGetpaid = VIEWS.getpaid;
  VIEWS.getpaid = function (v) {
    if (!loaded) return origGetpaid.apply(this, arguments);
    const st = gpState(), price = (row && row.price_cents) || 1200;
    const fee5 = Math.round(price * 0.05), card = Math.round(price * 0.0165) + 30;
    const rowsOn = [["payouts", "Payouts", "What's coming to your bank, and past payouts"],
      ["payments", "Payments", "Every player payment. Refund from here."],
      ["account", "Bank and details", "Change your bank account, name or address"]];
    const top = st === "on"
      ? `<div class="walletcard"><span>Card payments</span><b>On</b><small>Paid out every Monday to your bank · <span class="gpst">Payouts on</span></small></div>`
      : st === "checking"
      ? `<div class="walletcard"><span>Card payments</span><b>Checking</b><small>Stripe is checking your details, usually within minutes. We'll switch card payments on as soon as it's done.</small></div>`
      : `<p class="gplead">Let players pay you by card, Apple Pay or Google Pay when they join. Money goes to your bank every Monday. Stripe, Campa's payment partner, checks your identity, as the law requires. About 5 minutes, all inside Campa.</p>
         <ul class="gptick">${[["Your legal name and date of birth", "As on your photo ID"], ["Your home address", ""], ["Your bank BSB and account number", "Where your payouts go"], ["Photo ID, only if Stripe asks", ""]].map(([a, b2]) => `<li>${TK}<span>${a}${b2 ? `<small>${b2}</small>` : ""}</span></li>`).join("")}</ul>
         <button type="button" class="btn btn-primary btn-block" id="gpSetup">${st === "started" ? "Carry on setting up" : "Set up card payments"}</button>`;
    return {
      title: "Get paid",
      html: `${st !== "none" ? '<div id="gpBanner" class="gpbanner"></div>' : ""}${top}
        ${st === "on" || st === "checking" ? `<h2 class="sec">Card payments</h2><div class="list">${rowsOn.map(([k, t, d]) => `<button type="button" class="row" data-gps="${k}"><div class="main"><b>${t}</b><span>${d}</span></div>${CHEV}</button>`).join("")}</div>` : ""}
        <h2 class="sec">What you get from a ${money(price / 100)} spot</h2>
        <div class="feelines"><div><span>Player pays</span><b>${money(price / 100)}</b></div><div><span>Campa booking fee (5%)</span><b>\u2212${money(fee5 / 100)}</b></div><div><span>Card fee (1.65% + 30c)</span><b>\u2212${money(card / 100)}</b></div><div class="t"><span>You get</span><b>${money(takeHomeCents(price) / 100)}</b></div></div>
        <h2 class="sec">Bank transfer (PayID)</h2>
        <div class="list"><button type="button" class="row" id="gpPayid"><div class="main"><b>Your PayID</b><span>${hostAcct && hostAcct.payid ? esc(hostAcct.payid) : "Not set. Tap to add."}</span></div>${CHEV}</button></div>
        <div class="gpsecure" style="margin-top:16px">${SHIELD}<span>Your bank and ID details go straight to Stripe. Campa never sees or stores them, and there's no separate Stripe login.</span></div>`,
      after() {
        const su = document.getElementById("gpSetup"); if (su) su.onclick = () => push({ type: "stripe", c: "onboarding" });
        document.querySelectorAll("[data-gps]").forEach((x) => x.onclick = () => push({ type: "stripe", c: x.dataset.gps }));
        document.getElementById("gpPayid").onclick = async () => { await setPayid(); if (stack.length && stack[stack.length - 1].type === "getpaid") route(); };
        if (st !== "none") mountConnect("gpBanner", "notification-banner", (el) => {
          try { el.setOnNotificationsChange(({ total }) => { const b2 = document.getElementById("gpBanner"); if (b2) b2.classList.toggle("on", total > 0); }); } catch (e) {}
        });
        // Status can change while away (Stripe finishes checking); refresh quietly.
        if (!v._synced) { v._synced = 1; sync().then(() => { if (stack.length && stack[stack.length - 1] === v && gpState() !== st) route(); }); }
      },
    };
  };
  VIEWS.stripe = function (v) {
    const T = { onboarding: "Set up card payments", payouts: "Payouts", payments: "Payments", account: "Bank and details" };
    const TAG = { onboarding: "account-onboarding", payouts: "payouts", payments: "payments", account: "account-management" };
    const c = TAG[v.c] ? v.c : "account";
    return {
      title: T[c],
      html: `${c === "onboarding" ? '<div class="lpcheck" role="note"><b>Check your name and date of birth</b><span>We\u2019ve filled these in from your Campa profile. They must match your photo ID exactly, so use your legal name, not a nickname. Tap Edit to change them.</span></div>' : ""}
        <div id="gpConnect" class="gpconnect"><p class="hint" style="text-align:left">Loading\u2026</p></div>`,
      after() {
        mountConnect("gpConnect", TAG[c], (el) => {
          if (c !== "onboarding") return;
          try { el.setCollectionOptions({ fields: "eventually_due", futureRequirements: "include" }); } catch (e) {}
          el.setOnExit(async () => {
            await sync();
            if (stack.length && stack[stack.length - 1].type === "stripe") { stack.pop(); route(); }
            const st = gpState();
            toast(st === "on" ? "Card payments are on." : "Thanks. Stripe is checking your details, usually within minutes.");
          });
        });
      },
    };
  };
  // Kept for older callers: opens Get paid.
  function openOnboarding() { closePay(); push({ type: "getpaid" }); }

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
    // Links in Stripe's emails to hosts open Get paid, or one of its pages (?gp=payouts).
    const gp = new URLSearchParams(location.search).get("gp");
    if (gp) {
      history.replaceState(null, "", location.pathname);
      try { stack = []; goTab("settings"); push({ type: "getpaid" }); if (gp !== "home") setTimeout(() => push({ type: "stripe", c: gp }), 400); } catch (e) {}
    }
    setInterval(() => { if (!document.hidden) refresh(); }, 20000);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) refresh(); });
  }, 800);
});
