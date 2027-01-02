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
// ?demo (only where there's no real key), the page stays the clickable demo exactly as before.
// Price rule: the host keeps their full price (e.g. $12). Players paying in the app add one
// service fee on top (svcFee, e.g. $1.10). PayID stays at the host's price.

(function () {
  const C = window.CAMPA_CONFIG || {};
  const LIVE = (C.trialGames && C.trialGames.length) ? C.trialGames : (C.trialGameId ? [{ gid: C.trialGameId, app: 8 }] : []);
  // Stripe sends people back to ?game=<database id>&paid=1. The app's links use its own
  // id, so swap it before the page reads the address.
  const q = new URLSearchParams(location.search);
  const back = LIVE.find((e) => e.gid === q.get("game"));
  if (back) {
    const paid = q.get("paid");
    history.replaceState(null, "", location.pathname + "?game=" + back.app + (paid != null ? "&paid=" + encodeURIComponent(paid) : ""));
  }
  window.CampaLive = { pending: q.get("paid") };
  // A copied game isn't in the list above: its number comes from the database, so it's opened once that has loaded.
  if (!back && /^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(q.get("game") || "")) window.CampaLive.back = q.get("game").toLowerCase();
})();

window.addEventListener("load", function () {
  const C = window.CAMPA_CONFIG || {};
  /* Several live games (16 Dec 2026). The code below works on one game at a time: GID and
     APP_ID point at the game that's open. Opening another live game switches to it and loads
     it; the others are loaded in the background so their cards show real dates and numbers. */
  const LIVE = (C.trialGames && C.trialGames.length) ? C.trialGames.slice()
    : (C.trialGameId ? [{ gid: C.trialGameId, app: typeof TRIAL_GAME !== "undefined" ? TRIAL_GAME : 8 }] : []);
  let GID = LIVE.length ? LIVE[0].gid : null;
  if (!window.CampaAuth || !CampaAuth.live || !CampaAuth.db || !GID) return;
  const db = CampaAuth.db;
  const L = window.CampaLive;
  let APP_ID = LIVE[0].app;
  const isLiveApp = (id) => LIVE.some((e) => e.app === id);
  window.__campaLiveApps = LIVE.map((e) => e.app);

  /* Problems and steps for the Campa admin (Joseph Spanti, 29 Dec 2026, BACKLOG 420, Board 3 option C and Board 4
     option B). A problem is what went wrong, the screen, the game, and the kind of phone and browser: no names.
     A step is one of three on the way to paying (opened a game, tapped Pay & play, chose a way to pay), counted
     once a visit for each game. Both go to Campa's own database, and only the Campa admin can read them back.
     Nothing here may ever throw or wait: a failure is dropped. */
  const uaBits = () => { const u = navigator.userAgent || "";
    return { device: /iPhone/.test(u) ? "iPhone" : /iPad/.test(u) ? "iPad" : /Android/.test(u) ? "Android" : /Macintosh/.test(u) ? "Mac" : /Windows/.test(u) ? "Windows" : "Other",
      browser: /Edg/.test(u) ? "Edge" : /SamsungBrowser/.test(u) ? "Samsung Internet" : /FxiOS|Firefox/.test(u) ? "Firefox" : /CriOS|Chrome\//.test(u) ? "Chrome" : /Safari/.test(u) ? "Safari" : "Other" }; };
  const shownGid = () => { try { if (typeof current !== "undefined" && current && !document.getElementById("screen-game").classList.contains("hidden")) { const e = LIVE.find((x) => x.app === current.id); return e ? e.gid : null; } } catch (e) {} return null; };
  const inTour = () => { try { return typeof tourMock !== "undefined" && !!tourMock; } catch (e) { return false; } };
  window.__campaProblemFlush = () => { try { const q = window.__campaProblems || [], u = uaBits();
    while (q.length) { const p = q.shift(); if (inTour()) continue;
      db.rpc("report_problem", { p_kind: p.kind, p_what: p.what, p_screen: p.screen || null, p_game: shownGid(), p_device: u.device, p_browser: u.browser }).then(() => {}, () => {}); } } catch (e) {} };
  window.__campaProblemFlush();
  const stepSeen = new Set();
  const step = (s, method, gid) => { try { gid = gid || shownGid() || GID; if (!who || !gid || inTour()) return;
    const k = s + "|" + gid + "|" + (method || ""); if (stepSeen.has(k)) return; stepSeen.add(k);
    db.rpc("count_step", { p_step: s, p_game: gid, p_method: method || null }).then(() => {}, () => {}); } catch (e) {} };
  /* A warning the player saw that says something didn't work is a problem. With Join and pay open it's a payment
     problem, which always alerts the admin. Opening a live game's page is the first step. */
  try {
    if (typeof window.toast === "function" && !window.toast._adm) { const t0 = window.toast;
      const w = function (m, kind) { try { if (kind === "warn" && /didn.t|couldn.t|can.t|failed|went wrong|try again/i.test(String(m))) { const pb = document.getElementById("payBg");
        window.campaProblem(pb && !pb.classList.contains("hidden") ? "payment" : "warn", String(m).replace(/<[^>]+>/g, "")); } } catch (e) {} return t0.apply(this, arguments); };
      w._adm = 1; window.toast = w; }
    if (typeof window.renderDetail === "function" && !window.renderDetail._adm) { const r0 = window.renderDetail;
      const w = function () { const out = r0.apply(this, arguments); try { setTimeout(() => { const g = shownGid(); if (g) step("open_game", null, g); }, 0); } catch (e) {} return out; };
      w._adm = 1; window.renderDetail = w; }
  } catch (e) {}

  const WORDS = {
    not_a_host: "Only hosts of this game can be Paid to. Add them as a co-host first.",
    payee_needs_payid: "They need to add their PayID in Settings › Get paid first.",
    payee_needs_card: "They need to set up card payments in Settings › Get paid first.",
    cant_remove_creator: "The person who made the game can't be removed.",
    too_many_hosts: "A game can have up to 5 co-hosts.",
    not_your_group: "Only hosts of this group can give credit.",
    card_not_found: "That card isn't saved any more. Pick another way to pay.",
    game_full: "Sorry, someone just took the last spot. Join the waitlist and you'll hear if one opens.",
    host_not_ready: "Card payments aren't switched on for this game yet. Pay by PayID instead.",
    game_started: "This game has already started.",
    spots_open: "There are still spots open, so you can join now instead.",
    profile_missing: "Finish setting up your profile first, then join.",
    game_not_found: "This game isn't running any more.",
    two_step_needed: "Finish two-step sign-in first, in Settings, Campa admin.",
    removed_by_host: "The host has removed you from this game, so you can't rejoin it.",
    cant_remove_host: "Hosts can't be removed. Take them off as a co-host first.",
    not_signed_in: "Please sign in again.",
    cant_message: "You can message people in games you host, and reply to anyone who has messaged you.",
    message_too_long: "That's a long one. Keep it under 1000 letters.",
    everyone_hosts_only: "Only hosts can use @everyone.",
    chat_not_found: "That chat isn't there any more.",
    message_gone: "That message has been deleted.",
    not_your_message: "You can only delete your own messages.",
    cant_deliver: "That message couldn't be sent.",
    you_blocked_them: "You've blocked this person. Unblock them in Settings, Privacy and blocking, to message them.",
    cant_block: "Couldn't change that. Try again.", cant_follow: "Couldn't follow them. Try again.",
    bad_report: "Couldn't send that report. Try again.",
    too_many_reports: "That's a lot of reports in one day. Try again tomorrow, or call 000 in an emergency.",
    too_many_messages: "That's a lot of messages at once. Try again in a few minutes.",
    card_not_offered: "This game doesn't take card payments.",
    payid_not_offered: "This game doesn't take PayID.",
    offline: "No internet connection. Check your connection and try again.",
    server: "Something went wrong on our side. Try again.",
    remainder_too_small: "The rest is under 50c. Pay it by PayID instead.",
    credit_already_used: "You've already spent that credit, so it can't be refunded. Ask the host.",
    bad_amount: "Credit can be $1 to $50.",
    main_host_only: "Only the main host can change who players pay.",
    not_your_game: "Only the host can do that.",
    poll_closed: "This poll has closed.",
    poll_join_first: "Join the game to vote.",
    poll_missing: "That poll has been removed.",
    poll_question_missing: "Add a question.",
    poll_options_count: "A poll needs 2 to 6 options.",
    not_unpaid: "That player has already paid, or isn't paying by PayID.",
    bad_policy: "Pick credit, refund or the player's choice.",
    players_have_spots: "A player already has a spot under the current rule, so this game can't change to no money back.",
    free_spot: "A host's free spot has nothing to pay or refund.",
    too_few_spots: "There are more players in than that. Spots can't go below the number already in.",
    bad_spots: "Spots can be 2 to 200.",
    bad_time: "Pick a time that hasn't passed yet.",
    bad_title: "The name needs 2 to 60 letters.",
    bad_price: "The price can be $0 to $200.",
    price_locked: "Someone has already paid, so the price can't change now.",
    bad_description: "Keep the description under 300 letters.",
    game_cancelled: "This game has been cancelled.",
    pick_credit_or_refund: "Choose credit or a refund.",
    nothing_to_refund: "That player hasn't paid, so there's nothing to refund.",
    no_card_payment: "Couldn't find that card payment. Try again, or contact Campa.",
    too_far: "Pick a date in the next 8 weeks.",
    already_copied: "There's already a copy of this game on that day and time.",
    /* Players post their own games (Joseph Spanti, 1 Jan 2027, BACKLOG 470). */
    already_posted: "You've already posted this game for that day and time.",
    too_many_games: "That's a lot of new games in one day. Try again tomorrow.",
    needs_stripe_check: "Paid games need card payments set up first, in Get paid. Or make it free.",
    needs_payid: "Add your PayID in Get paid first, or untick Bank transfer.",
    bad_place: "That place couldn't be used. Pick another one.",
    too_many_copies: "That's a lot of new games in one day. Try again tomorrow.",
    no_way_to_pay: "The game you're copying has no way to pay set up, so the copy has to be free.",
    bad_details: "Something in the form couldn't be saved. Check the venue and cover, then try again.",
    bad_night: "How the night runs couldn't be saved. Check each row, then try again.",
    /* Money holes (29 Dec 2026): what the server now refuses. */
    not_a_cohost: "They aren't a co-host of this game.",
    not_yourself: "You can't do that for your own spot. Another host can.",
    has_credit_instead: "They already have this money back as Campa credit, so it can't be refunded as well.",
    cancel_after_start: "The game has started, so only Campa can cancel it now. Email hello@playcampa.com.",
    remove_after_start: "The game has started, so a paid player can't be removed with credit now. Email hello@playcampa.com if you need to.",
    spot_gone: "That payment came through after your spot had gone, so Campa will refund it to your card.",
    admin_only: "Card payments are set up by Campa.",
    /* Delete a game (BACKLOG 450, 30 Dec 2026): what the server refuses. */
    has_players: "Someone has a spot in this game now, so it can't be deleted. Cancel it instead.",
    refund_owing: "A refund for this game is still to send, so it can't be deleted yet.",
    generic: "Something went wrong. Try again.",
  };
  const word = (e) => {
    const m = String((e && (e.code || e.message)) || e || "");
    const k = Object.keys(WORDS).find((w) => m.includes(w));
    /* A request that never got a readable answer is only "no internet" when the phone says it's offline.
       Online, it means Campa's server failed (Joseph Spanti, 23 Dec 2026). */
    return WORDS[k || (/fetch|network/i.test(m) ? (navigator.onLine === false ? "offline" : "server") : "generic")];
  };

  let adminMe = null, adminFor = null, adminTwoStep = false;
  /* Last names (pen test 417, Joseph Spanti, 29 Dec 2026): other people's full last names can't be read any more,
     only last_initial, which every list shows anyway ("Sam K."). Until that SQL has run the old column still works. */
  let LN = "last_name", lnAsked = false;
  async function nameCols() {
    if (lnAsked) return LN; lnAsked = true;
    const r = await db.from("profiles").select("last_initial").limit(1).then((x) => x, () => ({ error: true }));
    if (r && !r.error) LN = "last_name:last_initial";
    return LN;
  }
  let who = null, row = null, list = [], isHostLive = false, payid = null, hostAcct = null, loaded = false;
  let playerRows = null, myNote = null, courtDraft = null;
  /* Polls on live games (Joseph, 24 Dec 2026). They switch on by themselves when the game's poll loads without an error. */
  let pollsOn = false;
  let myCredit = 0, hostFirst = "the host", credList = [], credGifts = [];
  /* Who gave a player credit, newest first (26 Dec 2026, design 3): "Given by Cameron S. · $15", or "Given by you". */
  const giftLine = (uid) => {
    const gs = credGifts.filter((x) => x.user_id === uid); if (!gs.length) return "Credit to use";
    const g0 = gs[0], by = g0.giver_is_me ? "you" : `${g0.giver_first || "a host"}${g0.giver_initial ? " " + g0.giver_initial + "." : ""}`;
    return `Given by ${by} · ${money(g0.amount_cents / 100)}${gs.length > 1 ? ` and ${gs.length - 1} more` : ""}`;
  };   // credit (13 Dec 2026)
  // Co-hosts and group credit (14 Dec 2026): several hosts per game, one of them "Paid to".
  const peopleIn = {}; // who is in each of your games, for Community › People
  const inAll = {}; // everyone booked into each live game and its weekday, for the nights people play (23 Dec 2026)
  const inGame = {}, bookedAt = {}; let liveGroup = null; // who is in each live game, when you joined, and the group, for the chats (21 Dec 2026)
  let campaPaysCard = false, hostsList = [], groupName = "Social Tennis Gold Coast", payeeId = null;
  /* Campa as Paid to, as other hosts see it: never the admin's name (BACKLOG 443, 29 Dec 2026). */
  const CAMPA_HOST = { user_id: null, first_name: "Campa", last_name: "", is_creator: false, is_payee: true, has_payid: false, card_ready: true };

  async function fn(name, body) {
    if (name === "pay-for-game" && body && body.mode === "in_app") step("start_pay", "card", body.game_id);
    const { data: { session } } = await db.auth.getSession();
    const res = await fetch(`${C.supabaseUrl}/functions/v1/${name}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: C.supabasePublishableKey, Authorization: `Bearer ${session ? session.access_token : ""}` },
      body: JSON.stringify(body || {}),
    });
    const out = await res.json().catch(() => ({}));
    if (res.status >= 500 && name === "pay-for-game" && body && body.mode === "in_app") { try { window.campaProblem("payment", "Campa's payment step failed (" + res.status + ")"); } catch (e) {} }
    if (!res.ok) throw Object.assign(new Error(out.message || out.error || "generic"), { code: out.error });
    return out;
  }

  /* Names typed by players are shown in many places, some of them built as HTML. Characters
     that could turn a name into code are taken out here, where names enter the app
     (security audit, Joseph Spanti, 15 Dec 2026). An apostrophe becomes ’ so O'Brien still reads right. */
  const safe = (t) => String(t == null ? "" : t).replace(/[<>"`\\&]/g, "").replace(/'/g, "\u2019").trim();
  const nameOf = (b) => {
    if (who && b.user_id === who.id) return "You";
    const p = b.profiles || {};
    const f = safe(p.first_name), l = safe(p.last_name);
    return `${f || "Player"} ${l.slice(0, 1).toUpperCase()}${l ? "." : ""}`.trim();
  };
  const holding = (b) => b.status === "pending" && b.hold_expires_at && new Date(b.hold_expires_at) > new Date();

  /* Pull the game and its bookings, then copy them into the app's own game.
     Faster start (Joseph Spanti, 18 Dec 2026, TRIAL): everything for a game is fetched in two rounds
     instead of one request after another, the signed-in user comes from the saved session instead of
     a server call each time, and syncAll fetches every live game at the same time, then applies them
     one by one. Same data, same rules; only the waiting is shorter. */
  async function whoNow() {
    const { data } = await db.auth.getSession();
    who = data && data.session && data.session.user;
    if (!who) { const { data: u } = await db.auth.getUser(); who = u && u.user; }
    /* Campa admin (Joseph Spanti, 24 Dec 2026, option A): asked once per account. An admin can manage every game
       but is never shown as a host. */
    if (who && adminFor !== who.id) {
      const r = await db.rpc("campa_admin_me").then((x) => x, () => ({ error: true }));
      if (!r.error) { adminFor = who.id; adminMe = r.data && r.data.admin ? r.data : null; adminTwoStep = !!(r.data && r.data.two_step); window.campaAdmin = adminMe; drawAdminBox(); }
    }
    if (who) await nameCols();
    if (who && pgOn === null) pgCheck();
    return who;
  }
  /* Players' own games switch on by themselves once the 1 Jan 2027 database change has been run (its places list is
     there to read), so releasing dev before then can't show a + that fails or open card set-up on the old server code. */
  let pgOn = null;
  /* The + shows for players once their own games are on, and for hosts of a group game now (Joseph Spanti, 2 Jan 2027). */
  function plusShow() {
    const on = !!pgOn || !!hostBase(), b = document.getElementById("createBtn");
    if (b) { b.hidden = !on; b.style.display = on ? "" : "none"; }
  }
  function pgCheck() {
    pgOn = false;
    db.from("places").select("id").limit(1).then((r) => {
      pgOn = !!(r && !r.error); L.playerGamesOn = pgOn;
      plusShow();
      if (pgOn) loadPlaces();
    }, () => { pgOn = false; });
  }
  /* Bookings come through game_bookings (access rules check, Joseph Spanti, 26 Dec 2026): everyone sees who's in,
     but how someone paid, credit, refunds and check-ins only come back for your own spot, or for every spot if you
     host the game. Until that SQL has run, the old direct read still works, so nothing breaks in between. */
  async function bookingsFor(gid) {
    const r = await db.rpc("game_bookings", { p_game: gid }).then((x) => x, () => ({ error: true }));
    if (r && !r.error && Array.isArray(r.data)) {
      return { data: r.data.map((b) => Object.assign(b, { profiles: { first_name: b.first_name, last_name: b.last_name, tennis_level: b.tennis_level } })), error: null };
    }
    return db.from("bookings").select("id,user_id,status,pay_method,paid,hold_expires_at,created_at,credit_used_cents,refund_requested,refunded_at,checked_in,not_received_at,profiles(first_name,last_name,tennis_level)").eq("game_id", gid).order("created_at");
  }
  async function fetchGame(gid, _again) {
    const [{ data: g, error: ge }, { data: bk, error: be }, hlR, cR, haR, hbR] = await Promise.all([
      db.from("games").select("*").eq("id", gid).maybeSingle(),
      bookingsFor(gid),
      db.rpc("game_host_list", { p_game: gid }).then((r) => r, () => ({ data: null })),
      db.rpc("my_game_credit", { p_game: gid }).then((r) => r, () => ({ data: null })),
      db.from("host_accounts").select("*").eq("user_id", who.id).maybeSingle().then((r) => r, () => ({ data: undefined })),
      db.rpc("game_hosted_by", { p_game: gid }).then((r) => r, () => ({ data: null })),
    ]);
    /* A deleted game (Joseph Spanti, 30 Dec 2026, BACKLOG 450): the database no longer gives its row to anyone, so a
       clean answer with no game means a host deleted it. A failed request is never read that way. */
    if (who && !ge && (!g || g.deleted_at)) { dropGame(gid); return null; }
    if (ge || be || !g) return null;
    /* Not received (Joseph, 17 Dec 2026): a flagged PayID spot whose time is up goes back to the
       waitlist the next time anyone opens the game. The server only applies the rule. */
    const due = (bk || []).some((b) => b.release_due || (b.not_received_at && b.status === "in" && !b.paid && Date.now() >= new Date(b.not_received_at).getTime() + (g.unpaid_hours || 24) * 36e5));
    if (due && !_again && !(sync._released || (sync._released = new Set())).has(gid)) {
      sync._released.add(gid);
      try { await db.rpc("release_unpaid", { p_game: gid }); } catch (e) {}
      return fetchGame(gid, true);
    }
    /* Weekly repeat (15 Dec 2026): a repeating game that finished 4+ hours ago moves on a
       week the first time anyone opens the app. The server does the move and is a no-op
       otherwise. */
    if (g.repeat_weekly && g.starts_at && !g.cancelled && Date.now() > new Date(g.starts_at).getTime() + 4 * 36e5 && !_again && !(sync._rolled || (sync._rolled = new Set())).has(gid)) {
      sync._rolled.add(gid);
      try { await db.rpc("roll_game_forward", { p_game: gid }); } catch (e) {}
      return fetchGame(gid, true);
    }
    /* The Campa admin comes back to other hosts with no id and the name Campa, only when Campa is Paid to for card money
       (BACKLOG 443, 29 Dec 2026, "Campa, not your name"). It's never listed as a host. */
    const hlRaw = (hlR && !hlR.error && hlR.data) || [];
    const campaPays = hlRaw.some((x) => !x.user_id && x.is_payee);
    const hl = hlRaw.filter((x) => x.user_id);
    /* The admin account is only a host once two-step sign-in is done (pen test 411, 29 Dec 2026). */
    const host = !adminTwoStep && (g.host_id === who.id || hl.some((x) => x.user_id === who.id) || !!adminMe);
    const payee = g.payee_id || g.host_id;
    const [hpR, grR, plR, ntR, clR, cgR, gnR, poR] = await Promise.all([
      db.from("profiles").select(`first_name,${LN}`).eq("id", payee).maybeSingle().then((r) => r, () => ({ data: null })),
      g.group_id ? db.from("groups").select("name").eq("id", g.group_id).maybeSingle().then((r) => r, () => ({ data: null })) : Promise.resolve({ data: null }),
      host ? db.rpc("host_player_list", { p_game: gid }).then((r) => r, () => ({ data: null })) : Promise.resolve({ data: null }),
      host ? Promise.resolve({ data: null }) : db.from("booking_notes").select("body").eq("game_id", gid).eq("user_id", who.id).maybeSingle().then((r) => r, () => ({ data: null })),
      host ? db.rpc("host_credit_list").then((r) => r, () => ({ data: null })) : Promise.resolve({ data: null }),
      host ? db.rpc("host_credit_gifts").then((r) => { credGifts = (r && !r.error && r.data) || []; return r; }, () => ({ data: null })) : Promise.resolve({ data: null }),
      /* Gender for Ask Campa's women together / mixed doubles, hosts only (Joseph Spanti, 24 Dec 2026). */
      host ? db.rpc("host_game_genders", { p_game: gid }).then((r) => r, () => ({ data: null })) : Promise.resolve({ data: null }),
      /* The poll. Errors (no polls tables yet) mean no polls on live games, so nothing breaks before the SQL is run. */
      db.rpc("game_poll", { p_game: gid }).then((r) => r, () => ({ error: true })),
      /* Profile photos of everyone in the game, and a cover from the host's phone (Joseph Spanti, 25 Dec 2026).
         Never holds the game up more than 1.5 seconds, and does nothing before the photos SQL has run. */
      window.CampaPhotos ? CampaPhotos.learn((bk || []).map((b) => ({ id: b.user_id, name: nameOf(b) }))
        .concat(hl.map((x) => ({ id: x.user_id, name: nameOf({ user_id: x.user_id, profiles: x }) }))), [g.cover_photo]).catch(() => {}) : null,
    ]);
    return { g, bk: bk || [], hl, campaPays, host, payee, c: cR && cR.data, ha: haR && haR.data, hp: hpR && hpR.data, gr: grR && grR.data, pl: plR && plR.data, nt: ntR && ntR.data, cl: clR && clR.data, gn: gnR && gnR.data, po: poR || { error: true }, hb: hbR && !hbR.error && Array.isArray(hbR.data) ? hbR.data : null };
  }
  function applyGame(d) {
    const g = d.g;
    row = g; list = d.bk;
    payeeId = d.payee;
    hostsList = d.hl; campaPaysCard = !!d.campaPays;
    isHostLive = d.host;
    if (typeof GENDER !== "undefined") (d.gn || []).forEach((r) => { if (r && r.user_id) GENDER[r.user_id] = r.gender === "woman" ? "w" : r.gender === "man" ? "m" : ""; });
    window.__campaIsHost = isHostLive; window.__campaLiveOn = true;
    const ag = games.find((x) => x.id === APP_ID);
    if (!ag) return false;
    /* Hidden games (pen test 413, 29 Dec 2026): the database's games.listed says which games are hidden. */
    if (typeof g.listed === "boolean" && typeof LATER !== "undefined") { if (g.listed) LATER.delete(APP_ID); else LATER.add(APP_ID); }
    // Keep names unique on screen (two "Sam K." become "Sam K." and "Sam K. 2").
    const seen = {};
    list.forEach((b) => { let n = nameOf(b); seen[n] = (seen[n] || 0) + 1; if (seen[n] > 1) n += " " + seen[n]; b._n = n; });
    const going = list.filter((b) => b.status === "in" || holding(b));
    ag.in = going.map((b) => b._n);
    ag.wait = list.filter((b) => b.status === "waitlist").map((b) => b._n);
    ag.maybe = [];
    const mine = list.find((b) => who && b.user_id === who.id);
    const wasHost = !!ag.liveHost;
    ag.liveHost = !!d.host; // kept per game, so a host still sees their own later games (21 Dec 2026)
    if (wasHost !== !!d.host) setTimeout(plusShow, 0);
    ag.liveMain = !!(who && g.host_id === who.id); // the game's main host: only they (and the Campa admin) see the test game (29 Dec 2026)
    if (wasHost !== ag.liveHost && typeof window.trialWelcome === "function") { try { window.trialWelcome(); } catch (e) {} } // a host's welcome alert shows their own night (24 Dec 2026)
    if (wasHost !== ag.liveHost && typeof renderNeedsYou === "function") { try { renderNeedsYou(); if (typeof updateNBadge === "function") updateNBadge(); } catch (e) {} } // host alerts are drawn before we know who hosts (21 Dec 2026)
    ag.mine = !mine ? null : (mine.status === "in" || holding(mine)) ? "in" : mine.status === "waitlist" ? "wait" : mine.status === "cancelled" ? "out" : null;
    ag.cap = g.capacity;
    ag.cancelled = !!g.cancelled;
    /* A player's own game (BACKLOG 470): no group, and whether Campa has checked it yet. */
    ag.player = !!g.player_game; ag.review = g.review || null;
    ag._admin = !!adminMe; // the Campa admin sees a waiting player game with Show it and Hide it
    if (g.title) ag.title = g.title;
    if (g.description) ag.desc = g.description;
    /* How the night runs, once a host has set it in Edit game or Duplicate game (22 Dec 2026). */
    if (g.details && typeof nightOk === "function" && nightOk(g.details.night)) ag.night = g.details.night;
    /* Finishes, level, vibe and cover, once a host has changed them in Edit game (23 Dec 2026). */
    if (g.details && typeof g.details === "object") {
      const det = g.details;
      if (det.dur >= 15 && det.dur <= 720) ag.dur = Math.round(det.dur);
      if (typeof det.level === "string" && det.level && safe(det.level).slice(0, 60) !== ag.level) { ag.level = safe(det.level).slice(0, 60); delete ag.lvl; }
      if (/^[a-z]{2,20}$/.test(det.vibe || "")) ag.vibe = det.vibe;
      if (Array.isArray(det.photos)) {
        const ps = det.photos.filter((x) => x && /^img\/ev\/[a-z0-9_-]{1,60}\.webp$/.test(x.src || "")).slice(0, 5)
          .map((x) => +x.w > 0 ? { src: x.src, w: +x.w, px: +x.px || 0, py: +x.py || 0 } : { src: x.src });
        ag.photos = ps.length ? ps : null; ag.photo = null; ag.img = null;
      }
    }
    /* A cover the host picked from their phone (Joseph Spanti, 25 Dec 2026). Shows in place of Campa's photos while it's set. */
    ag._coverPath = g.cover_photo || null;
    { const cu = g.cover_photo && window.CampaPhotos ? CampaPhotos.url(g.cover_photo) : null;
      if (cu) { ag.photos = [{ src: cu }]; ag.photo = null; ag.img = null; ag._coverUrl = cu; } else ag._coverUrl = null; }
    /* The date and time come from the server, so a moved or repeated game shows its real day.
       The app's calendar counts days from this week's Monday (real date, 17 Dec 2026). */
    if (g.starts_at) {
      const loc = new Date(new Date(g.starts_at).toLocaleString("en-US", { timeZone: "Australia/Brisbane" }));
      const diff = Math.round((new Date(loc.getFullYear(), loc.getMonth(), loc.getDate()) - new Date(AY, AM, AD)) / 864e5);
      ag.day = ((diff % 7) + 7) % 7; ag.week = Math.floor(diff / 7);   // past weeks too, so played games stay in the calendar
      const hh = loc.getHours(), mm = loc.getMinutes();
      ag.time = `${hh % 12 || 12}:${String(mm).padStart(2, "0")}${hh < 12 ? "am" : "pm"}`;
    }
    const p = payOf(ag);
    p.mode = "venue"; p.amt = g.price_cents / 100;
    p.paid = going.filter((b) => b.paid).map((b) => b._n);
    p.pending = going.filter((b) => !b.paid).map((b) => b._n);
    p.how = mine && mine.pay_method;
    /* A card, Apple Pay or Google Pay payment that was started but not finished, for example because the app was
       closed halfway (Joseph Spanti, 26 Dec 2026, design 1 option A). The game page offers Finish paying until the hold runs out. */
    p.hold = mine && mine.status === "pending" && !mine.paid && ["card", "apple", "google"].includes(mine.pay_method) && holding(mine)
      ? { until: mine.hold_expires_at, credit: (mine.credit_used_cents || 0) > 0 } : null;
    /* Receipt for a finished card, Apple Pay or Google Pay payment (Joseph Spanti, 27 Dec 2026, option A). */
    p.receipt = mine && mine.paid && ["card", "apple", "google"].includes(mine.pay_method)
      ? { id: mine.id, at: mine.paid_at || mine.created_at, method: mine.pay_method, credit: mine.credit_used_cents || 0, price: g.price_cents } : null;
    p.takesCard = !!g.accepts_card; p.takesPayid = !!g.accepts_payid;
    // Credit belongs to the group; players pay the "Paid to" host, so that's the name they see.
    myCredit = typeof d.c === "number" ? d.c : 0; window.LIVE_CREDIT = myCredit;
    document.querySelectorAll("[data-mycredit]").forEach((x) => { x.textContent = money(creditTotal()); });
    const hp = d.hp;
    if (hp) hostFirst = safe(hp.first_name) || hostFirst;
    window.LIVE_PAYEE_NAME = payeeId === who.id ? "you" : (hp && safe(hp.first_name)) || null;
    ag._payee = window.LIVE_PAYEE_NAME;   // each game remembers who gets paid (16 Dec 2026)
    /* Send note to host messages the host who made the game (24 Dec 2026). */
    const hc = hostsList.find((h) => h.is_creator) || hostsList.find((h) => h.user_id === g.host_id) || hostsList[0];
    /* Hosted by: the real hosts, main host first, never the Campa admin (24 Dec 2026). Until a host has signed up,
       the names written into the app stay. A name the app knows ("Cameron", "James D.") keeps its photo. */
    ag._admin = !!adminMe;
    /* A real host of this game (main host or co-host, not the Campa admin's own access) plays free (BACKLOG 448). */
    /* Late drop-outs are the host's choice for each game (Joseph Spanti, 30 Dec 2026, BACKLOG 449). */
    ag.lateNone = g.late_dropout === "none";
    /* The Payment for this game sheet reads the host's real drop-out choice (Joseph, 1 Jan 2027, audit 2). */
    ag.dropPolicy = g.dropout_policy || null; ag.dropHrs = g.credit_cutoff_hours || 24;
    ag.playsFree = g.price_cents > 0 && !!who && (g.host_id === who.id || hostsList.some((h) => h.user_id === who.id));
    if (d.hb && d.hb.length) {
      const known = typeof FACE_SRC === "object" ? Object.keys(FACE_SRC) : [];
      const nm = (h) => { const f = safe(h.f), l = safe(h.l).slice(0, 1).toUpperCase(); const k = known.find((n) => { const [a, b] = n.split(" "); return a === f && (!b || !l || b[0] === l); }); return k || (l ? `${f} ${l}.` : f) || "Host"; };
      const names = [...new Set(d.hb.map(nm))];
      /* Cameron first while James is away (Joseph, 29 Dec 2026). Only the order shown changes, never who hosts. */
      const ci = names.indexOf("Cameron"); if (ci > 0) names.unshift(...names.splice(ci, 1));
      ag.poster = names[0]; ag.hosts = names.slice(1).map((n) => ({ n, st: "yes" }));
    }
    /* Bank transfers go to the main host's PayID (or the waiting host invite's), so players see the main host's name
       there, as the pay sheet does, never the hidden Campa admin's, who is only Paid to for card money (Joseph Spanti, 29 Dec 2026). */
    {
      const bankTo = g.host_id === who.id && !adminMe ? "you" : (ag.poster ? String(ag.poster).split(" ")[0] : "") || null;
      window.LIVE_PAYEE_NAME = bankTo; ag._payee = bankTo;
    }
    /* Wording for players names the main host they see ("Cameron lets you choose"), never the hidden Campa admin,
       who is the game's host in the database (Joseph Spanti, 29 Dec 2026, BACKLOG 435). */
    /* The Campa admin sees the same wording as players, so a check from his account matches what they see (Joseph Spanti, 30 Dec 2026). */
    if (ag.poster) hostFirst = String(ag.poster).split(" ")[0] || hostFirst;
    ag._hostDm = hc && hc.user_id !== who.id ? { id: hc.user_id, gid: g.id, name: `${safe(hc.first_name) || "Host"} ${hc.last_name ? safe(hc.last_name).slice(0, 1).toUpperCase() + "." : ""}`.trim() } : null;
    if (d.gr && d.gr.name) groupName = safe(d.gr.name);
    if (payid === null && g.accepts_payid) { const want = GID; db.rpc("game_payid", { p_game: want }).then((q) => { if (q && !q.error && q.data && GID === want) payid = q.data; }).catch(() => {}); }
    pollsOn = !d.po.error;
    ag.poll = pollsOn ? pollFrom(d.po.data) : null;
    if (isHostLive) { playerRows = d.pl || []; credList = d.cl || []; }
    else { myNote = d.nt ? d.nt.body : null; }
    /* Community › People: who is in this game, if it's yours (21 Dec 2026). */
    {
      const inIt = !!mine && mine.status !== "cancelled", hosts = new Set([g.host_id, ...d.hl.map((x) => x.user_id)]), rows = {};
      if (d.host || inIt) {
        d.hl.forEach((x) => { rows[x.user_id] = `${safe(x.first_name) || "Host"} ${x.last_name ? safe(x.last_name).slice(0, 1).toUpperCase() + "." : ""}`.trim(); });
        list.forEach((b) => { if (b.status === "in" || b.status === "waitlist" || holding(b)) rows[b.user_id] = b._n; });
        delete rows[who.id];
      }
      if (g.starts_at && !g.cancelled) inAll[g.id] = { day: new Date(new Date(g.starts_at).toLocaleString("en-US", { timeZone: "Australia/Brisbane" })).getDay(),
        ids: list.filter((b) => b.status === "in" || holding(b)).map((b) => b.user_id) };
      else delete inAll[g.id];
      peopleIn[g.id] = Object.keys(rows).map((id) => ({ id, name: rows[id], game: ag.title, host: hosts.has(id), can: !!d.host || hosts.has(id) }));
      hostIdsBy[g.id] = [...hosts].filter(Boolean);
    }
    /* Game and group chats: who can be mentioned with @. Everyone sees who is in a game, so this doesn't depend on being in it. */
    if (g.group_id && ag.group) liveGroup = { id: g.group_id, key: "grp-" + ag.group };
    bookedAt[g.id] = mine && mine.created_at ? new Date(mine.created_at).getTime() : 0;
    inGame[g.id] = {};
    d.hl.forEach((x) => { inGame[g.id][x.user_id] = nameOf({ user_id: x.user_id, profiles: x }); });
    list.forEach((b) => { if (b.status === "in" || b.status === "waitlist" || holding(b)) inGame[g.id][b.user_id] = nameOf(b); });
    applyDraw(ag);
    loaded = true;
    // Everyone signed in can become a host, so Settings > Get paid needs their own row.
    if (d.ha !== undefined) hostAcct = d.ha || null;
    return true;
  }
  /* A reload that set off before a booking changed can land after it and put the old answer back, so
     Pay & play asked "Drop out?" (Joseph Spanti, 21 Dec 2026). Those late ones are thrown away. */
  let loadNo = 0, oldTo = 0;
  async function sync() {
    const no = ++loadNo;
    if (!(await whoNow())) return false;
    const d = await fetchGame(GID);
    if (!d || no <= oldTo) return false;
    return applyGame(d);
  }
  const onGame = () => typeof current !== "undefined" && current && current.id === APP_ID && !document.getElementById("screen-game").classList.contains("hidden");
  /* Switch the live code to another game (16 Dec 2026). Clears everything that belongs to
     one game so nothing leaks from one to the next. */
  function switchTo(appId) {
    const e = LIVE.find((x) => x.app === appId);
    if (!e || (e.gid === GID && e.app === APP_ID)) return false;
    GID = e.gid; APP_ID = e.app;
    row = null; list = []; payid = null; playerRows = null; myNote = null; courtDraft = null; loaded = false;
    hostsList = []; campaPaysCard = false; myCredit = 0; payeeId = null; credGifts = [];
    try { courtEditing = false; swapPick = null; seeRound = 0; } catch (x) {}
    /* A host's own courts come back with the game (21 Dec 2026): they were dropped on every switch between live games. */
    try { courtDraft = JSON.parse(localStorage.getItem(draftKey()) || "null"); } catch (x) { courtDraft = null; }
    return true;
  }
  /* Games hosts have duplicated (Joseph Spanti, 22 Dec 2026, TRIAL). A copy is a row in the database with a number of
     its own (5001 and up), used in its links. It isn't written into the app, so it starts from the game it was copied
     from ("root": photos, place, key points), then takes what the host changed. After that it's a live game like any
     other. If the database doesn't have the columns yet, none of this runs and nothing is asked for. */
  const ROOTS = {}, ROOT_APP = {};
  LIVE.forEach((e) => { const g = games.find((x) => x.id === e.app); if (g) { ROOTS[e.gid] = Object.assign({}, g); ROOT_APP[e.gid] = e.app; } });
  /* Deleted games (Joseph Spanti, 30 Dec 2026, BACKLOG 450). A host can delete a game nobody has a spot in. It leaves
     the app for everyone: taken out of the games here, so Home, Calendar, Previous games, chats and alerts drop it, and
     a link to it opens "This game was removed". Its row stays in the database. The phone remembers which games have
     gone, so one written into the app (the first Sundays) doesn't flash up before the database has answered; if Campa
     ever brings one back, the phone forgets it and it shows again the next time the app opens. ROOTS keeps what a
     deleted game looked like, so games copied from it still find their photos and key points. */
  const goneMem = () => { try { const v = JSON.parse(localStorage.getItem("campa.gamesGone") || "[]"); return Array.isArray(v) ? v : []; } catch (x) { return []; } };
  const goneSet = (m) => { try { localStorage.setItem("campa.gamesGone", JSON.stringify(m.slice(-60))); } catch (x) {} };
  function dropGame(gid, mine) {
    const i = LIVE.findIndex((e) => e.gid === gid); if (i < 0) return false;
    const app = LIVE[i].app;
    LIVE.splice(i, 1);
    { const k = window.__campaLiveApps.indexOf(app); if (k >= 0) window.__campaLiveApps.splice(k, 1); }
    { const m = goneMem(); if (!m.includes(gid)) { m.push(gid); goneSet(m); } }
    delete peopleIn[gid]; delete inAll[gid]; delete inGame[gid];
    if (GID === gid) { if (LIVE.length) switchTo(LIVE[0].app); else { row = null; list = []; loaded = false; } }
    try { if (typeof dropGameLocal === "function") dropGameLocal(app, !!mine); } catch (x) {}
    return true;
  }
  { const was = goneMem().filter((gid) => LIVE.some((e) => e.gid === gid));
    was.forEach((gid) => dropGame(gid));
    if (was.length) db.from("games").select("id").in("id", was).then((r) => {
      if (r && !r.error && r.data && r.data.length) goneSet(goneMem().filter((gid) => !r.data.some((x) => x.id === gid)));
    }, () => {}); }
  let copiesOn = false;
  try { copiesOn = localStorage.getItem("campa.copies") === "1"; } catch (x) {}
  const setCopies = (on) => { copiesOn = on; try { if (on) localStorage.setItem("campa.copies", "1"); else localStorage.removeItem("campa.copies"); } catch (x) {} };
  let copiesRead = false;
  /* Coming copies, and played ones from the last 60 days for Previous games, each with its players. */
  async function newCopies() {
    const { data, error } = await db.from("games").select("*").gte("app_no", 5001).gte("starts_at", new Date(Date.now() - 60 * 864e5).toISOString()).order("app_no").limit(200);
    if (error) { if (/app_no/.test(error.message || "")) setCopies(false); return []; }
    const rows = (data || []).filter((r) => !LIVE.some((e) => e.gid === r.id));
    const got = await Promise.all(rows.map((r) => fetchGame(r.id).catch(() => null)));
    copiesRead = got.every(Boolean);
    return rows.map((r, i) => ({ r, d: got[i] })).filter((x) => x.d);
  }
  function addCopy(r) {
    const no = r.app_no, det = r.details && typeof r.details === "object" ? r.details : {};
    /* The game it was copied from may have been deleted since, so this looks at what Campa remembers of it, not at the games showing. */
    const rootGid = ROOTS[det.root] ? det.root : ROOTS[r.copied_from] ? r.copied_from : null;
    /* A player's own game has no game to start from (BACKLOG 470): it starts from a plain tennis game with no group,
       no photos or key points of its own, and the host's name, then takes what the host set. */
    const from = rootGid ? ROOTS[rootGid] : r.player_game ? playerBase(r) : null;
    if (!from || !Number.isInteger(no) || no < 5001 || LIVE.some((e) => e.gid === r.id) || games.some((g) => g.id === no)) return false;
    const say = (t, n) => safe(t).slice(0, n), g = Object.assign({}, from, { id: no, in: [], wait: [], maybe: [], noreply: [], mine: null });
    if (det.place && det.place.name) {
      const name = say(det.place.name, 120), street = say(det.place.street, 120);
      g.place = { custom: true, name, street, address: street ? `${name}, ${street}` : name };
      g.venue = (r.player_game && typeof placeSuburb === "function" ? placeSuburb(say(det.place.area, 120)) : say(det.place.area, 120)) || name;
    }
    if (det.level && say(det.level, 60) !== from.level) { g.level = say(det.level, 60); delete g.lvl; }
    if (/^[a-z]{2,20}$/.test(det.vibe || "")) g.vibe = det.vibe;
    if (det.dur >= 15 && det.dur <= 720) g.dur = Math.round(det.dur);
    if (typeof nightOk === "function" && nightOk(det.night)) g.night = det.night;
    if (Array.isArray(det.photos)) {
      const ps = det.photos.filter((x) => x && /^img\/ev\/[a-z0-9_-]{1,60}\.webp$/.test(x.src || "")).slice(0, 5)
        .map((x) => +x.w > 0 ? { src: x.src, w: +x.w, px: +x.px || 0, py: +x.py || 0 } : { src: x.src });
      g.photos = ps.length ? ps : null; g.photo = null; g.img = null;
    }
    if (rootGid) KNOW_OF[no] = KNOW_OF[ROOT_APP[rootGid]];
    PAY[no] = { mode: "venue", amt: r.price_cents / 100, pending: [] };
    games.push(g); LIVE.push({ gid: r.id, app: no }); window.__campaLiveApps.push(no); ROOTS[r.id] = Object.assign({}, g); ROOT_APP[r.id] = no;
    return true;
  }
  function playerBase(r) {
    return { sport: "tennis", group: "", player: true, review: r.review || null, maybe: [], wait: [], mine: null, in: [], noreply: [],
      title: safe(r.title || "Tennis").slice(0, 60), vibe: "social", level: "All levels", cap: r.capacity || 8, dur: 120,
      poster: r.host_id && who && r.host_id === who.id ? "You" : "", hosts: [], desc: "", day: 0, week: 0, time: "",
      venue: "", place: null, photos: [{ src: "img/ev/st-tennis-7.webp" }], photo: null, img: null };
  }
  /* A link to a copied game, or coming back from paying for one, opens it once it's here. */
  function openLate() {
    if (L.back) { const e = LIVE.find((x) => x.gid === L.back); if (e) { L.back = null; stack = []; goTab("home"); openGame(e.app); return; } }
    if (typeof linkLate === "undefined" || !linkLate || LINK_GAME < 5001 || !copiesRead) return;
    linkLate = false;
    if (stack.length || tab !== "home") return; // they've already gone somewhere else
    if (!openLinkedGame()) { linkLate = false; toast(WORDS.game_not_found, "warn"); }
  }
  /* Load every live game once, so each card shows its real date, numbers and your status,
     then come back to the one that's open. */
  let syncingAll = false;
  /* The background reload of every game waits while the pay sheet is open, and never clears the open game when its own
     reload failed, so someone part way through paying keeps the game they're paying for (Joseph Spanti, 26 Dec 2026). */
  const payOpenNow = () => { const p = document.getElementById("payPop"); return !!(p && !p.classList.contains("hidden")); };
  async function syncAll() {
    if (syncingAll || payOpenNow()) return; syncingAll = true;
    const no = ++loadNo;
    const keep = APP_ID;
    try {
      if (!(await whoNow())) return;
      // Every live game at once, then each is copied into the app in turn (18 Dec 2026).
      // Copies played over a day ago don't change, so they're only read the first time.
      const soon = copiesOn ? newCopies().catch(() => []) : null;
      const set = LIVE.filter((e) => { const g = e.app > 5000 && e.app !== keep && games.find((x) => x.id === e.app); return !(g && isGone(g)); });
      const all = await Promise.all(set.map((e) => fetchGame(e.gid).catch(() => null)));
      let fresh = soon ? await soon : [];
      if (!soon && all.some((d) => d && "app_no" in d.g)) { setCopies(true); fresh = await newCopies().catch(() => []); }
      if (no <= oldTo || payOpenNow()) return;
      const k0 = set.findIndex((e) => e.app === keep);
      if (k0 >= 0 && !all[k0]) return;
      fresh.forEach(({ r, d }) => { if (addCopy(r)) { set.push(LIVE[LIVE.length - 1]); all.push(d); } });
      set.forEach((e, i) => { if (e.app === keep || !all[i]) return; switchTo(e.app); try { applyGame(all[i]); } catch (x) {} });
      switchTo(keep);
      const k = set.findIndex((e) => e.app === keep);
      if (k >= 0 && all[k]) { try { applyGame(all[k]); } catch (x) {} }
    } finally { switchTo(keep); syncingAll = false; }
    try { plusShow(); } catch (x) {}
    /* A different live game was opened while they were all reloading: load that one now. It used to stay on "One moment,
       loading this game…" until it was opened again (22 Dec 2026). */
    try { if (current && isLiveApp(current.id) && current.id !== APP_ID && !document.getElementById("screen-game").classList.contains("hidden")) window.renderDetail(); } catch (x) {}
    try { if (typeof renderHome === "function" && !onGame()) renderHome(); } catch (x) {}
    try { renderPeople(); } catch (x) {}
    /* Redraw the open game too, so anything changed during the reload shows (17 Dec 2026). */
    try { if (onGame() && loaded && document.getElementById("payPop").classList.contains("hidden")) render(); } catch (x) {}
  }
  async function refresh(now) { if (syncingAll && !now) return; if (await sync()) { try { if (onGame() && document.getElementById("payPop").classList.contains("hidden")) render(); } catch (e) {} } }

  /* ------------------------------------------------------------- Player actions */
  const origReply = window.reply;
  window.reply = function (v) {
    const g = typeof current !== "undefined" && current;
    if (g && isLiveApp(g.id) && (g.id !== APP_ID || !loaded)) { toast("One moment, loading this game…"); return; }
    if (!g || g.id !== APP_ID || !loaded) return origReply.apply(this, arguments);
    liveReply(v, g);
  };
  window.reply._from = null;
  Object.defineProperty(window.reply, "_from", { get: () => origReply._from, set: (x) => { origReply._from = x; }, configurable: true });

  async function liveReply(v, g) {
    if (v === "msghost") return origReply(v);
    const mine = list.find((b) => b.user_id === who.id);
    const inNow = g.mine === "in";
    if (v === "leavewait") return act(() => db.rpc("cancel_booking", { p_game: GID }), "You left the waitlist.", undefined, "Leaving the waitlist");
    if ((v === "out" || v === "maybe" || v === "in") && inNow) {
      const cut0 = (row && row.credit_cutoff_hours) || 24;
      const early = row && Date.now() < new Date(row.starts_at).getTime() - cut0 * 36e5;
      /* Credit or a refund is only a choice when money was paid. A spot paid fully with Campa credit comes back as
         credit, so no refund is offered (Joseph Spanti, 29 Dec 2026, BACKLOG 436). */
      const paidM = !!mine && mine.paid && !hostFree(mine, row);   // a host's free spot has no money to give back
      const choice = row && row.dropout_policy === "choice" && paidM && early;
      const cashIn = !!mine && mine.pay_method !== "credit" && cashOf(mine, row) > 0;
      const askWay = choice && cashIn;
      /* Late from a full game: the money comes back only if someone from the waitlist takes the spot and pays
         (Joseph Spanti, 21 Dec 2026). The database decides, and its answer is what the screen says. */
      const paidLate = row && paidM && mine.status === "in" && row.price_cents > 0 && !early;
      const goLate = async (want) => {
        try {
          const r = await wait("Dropping out", async () => {
            const { data, error } = await db.rpc("cancel_booking", { p_game: GID, p_want: want });
            if (error) throw error;
            await settle(); return data;
          });
          toast(r && r.way === "waiting" ? `You've dropped out. If someone from the waitlist takes your spot, ${r.as === "refund" ? `${hostFirst} will be asked to refund you` : `your ${money(r.cents / 100)} comes back as Campa credit`}.`
            : r && r.cents > 0 ? `You've dropped out. ${money(r.cents / 100)} is back as Campa credit for your next game.`
            : "You've dropped out. There's no credit or refund.", "warn");
        } catch (e) { toast(word(e), "warn"); }
      };
      if (paidLate) {
        try {
          const terms = await wait("One moment", async () => {
            const { data, error } = await db.rpc("my_dropout_terms", { p_game: GID });
            if (error && error.code === "PGRST202") return null; // not in the database yet: ask the plain way
            if (error) throw error; return data;
          });
          if (g.id !== APP_ID) return;
          if (terms && terms.paid && terms.late) return lateDropSheet({ terms, host: hostFirst, starts: row.starts_at, cut: cut0, go: goLate });
        } catch (e) { return toast(word(e), "warn"); }
      }
      const go = async (want) => {
        if (askWay && !want) return chooseWay();
        try {
          if (want || (row && row.dropout_policy === "refund" && paidM && early)) {
            const r = await wait("Dropping out", async () => {
              const { data, error } = await db.rpc("cancel_booking", { p_game: GID, p_want: want || "refund" });
              if (error) throw error;
              await settle(); return data;
            });
            if (r && r.way === "refund") return toast(`You've dropped out. ${hostFirst} has been asked to refund ${money(r.cents / 100)}.`, "warn");
            return toast(r && r.cents > 0 ? `You've dropped out. ${money(r.cents / 100)} is back as Campa credit for your next game.` : "You've dropped out. Thanks for letting everyone know.", "warn");
          }
          const back = await wait("Dropping out", async () => {
            const { data, error } = await db.rpc("cancel_booking", { p_game: GID });
            if (error) throw error;
            await settle(); return data;
          });
          const cut = (row && row.credit_cutoff_hours) || 24;
          toast(back > 0 ? `You've dropped out. ${money(back / 100)} is back as Campa credit for your next game.`
            : paidM ? `You've dropped out. It's within ${cut} hours of the start, so there's no credit or refund.`
            : "You've dropped out. Thanks for letting everyone know.", "warn");
        } catch (e) { toast(word(e), "warn"); }
      };
      const chooseWay = () => {
        payOpener = document.activeElement;
        document.getElementById("payTitle").textContent = "Credit or a refund?";
        document.getElementById("payBody").innerHTML = `<p style="font-size:var(--text-sm);margin:0 0 16px">${esc(hostFirst)} lets you choose. Campa credit can be used on your next game.</p><button class="btn btn-primary btn-block" id="cwCredit">Credit for another night</button><button class="btn btn-secondary btn-block" id="cwRefund">Refund my money</button>`;
        document.getElementById("cwCredit").onclick = () => { closePay(); go("credit"); };
        document.getElementById("cwRefund").onclick = () => { closePay(); go("refund"); };
        document.getElementById("payBg").classList.remove("hidden"); document.getElementById("payPop").classList.remove("hidden");
      };
      const amtS = row ? money(row.price_cents / 100) : "";
      const why = paidM && early && row.price_cents > 0
        ? (askWay ? `It's more than ${cut0} hours away, so you choose Campa credit or a refund next.`
          : row.dropout_policy === "refund" ? `It's more than ${cut0} hours away, so ${esc(hostFirst)} will be asked to refund your ${amtS}.`
          : `It's more than ${cut0} hours away, so your ${amtS} comes back as Campa credit for your next game.`)
        /* A held bank transfer spot: the money went straight to the host, so say how to get it back (Joseph, 29 Dec 2026, option A). */
        : mine && !mine.paid && mine.pay_method === "payid" && row && row.price_cents > 0
          ? `Already sent your ${amtS}? Message ${esc((g && g.poster ? String(g.poster).split(" ")[0] : "") || hostFirst)} from this game's chat to get it back.` : "";
      const dropGo = () => go(choice && !cashIn ? "credit" : undefined);
      if (typeof inlineDrop === "function") inlineDrop(dropGo, g, why); else if (confirm("Drop out of this game? Your spot goes to someone else.")) go();
      return;
    }
    if (v === "maybe") { toast("Maybe isn't used in this trial. Tap I'm in when you're sure."); return; }
    if (v === "out") return origReply(v);
    if (v === "in" || v === "pay") {
      const me = list.find((b) => who && b.user_id === who.id);
      if (me && me.status === "removed") return toast(WORDS.removed_by_host, "warn");
      if (g.in.length >= g.cap) return act(() => db.rpc("join_waitlist", { p_game: GID }), "You're on the waitlist. You'll be told if a spot opens. You only pay if you get one.", undefined, "Joining the waitlist");
      /* A host takes their spot with I'm playing: no pay sheet, nothing to pay (BACKLOG 448). The method "host" is
         refused by a database that doesn't know hosts play free yet, and then the host pays like a player, as before. */
      if (g.playsFree && v === "in" && !(me && (me.status === "in" || holding(me)))) {
        try {
          await wait("Saving your spot", async () => {
            const { error } = await db.rpc("claim_spot", { p_game: GID, p_method: "host", p_use_credit: false });
            if (error) throw error;
            await settle();
          });
          try { replyFx("in"); } catch (e) {}
          toast("You're playing. As a host, there's nothing for you to pay.");
          return;
        } catch (e) { if (!/bad_method/.test(String((e && e.message) || ""))) return toast(word(e), "warn"); }
      }
      openLivePay(g);
    }
  }
  /* A faded screen with a wheel while something saves, so it never looks frozen. Loading rule (Joseph Spanti,
     21 Dec 2026): dots in buttons and on the opening screen, grey outlines where a form or list is coming,
     the wheel only when the whole screen waits. Never two together. */
  function busy(label) {
    const o = document.createElement("div");
    o.className = "lbusy"; o.setAttribute("role", "status"); o.setAttribute("aria-live", "polite");
    o.innerHTML = `<span class="lbspin" aria-hidden="true"></span><span class="lblab">${esc(label)}</span><span class="lbslow"></span>`;
    document.body.appendChild(o);
    requestAnimationFrame(() => o.classList.add("on"));
    const slow = setTimeout(() => { o.lastChild.textContent = SLOW; }, 8000);
    return () => { clearTimeout(slow); o.classList.remove("on"); o.classList.add("lbgone"); setTimeout(() => o.remove(), 200); };
  }
  const SLOW = "Still working. Your connection looks slow.";
  /* Every wait on the server shows it's working (Joseph Spanti, 21 Dec 2026). Quick ones, under a
     third of a second, show nothing, so the screen never flashes. A second tap can't get through.
     `el` is a button that says so itself, for quick repeated jobs like ticking people in. */
  async function wait(label, job, el) {
    if (el) {
      const was = el.innerHTML; el.disabled = true; el.setAttribute("aria-busy", "true"); el.textContent = label + "…";
      try { return await job(); }
      finally { if (el.isConnected) { el.innerHTML = was; el.disabled = false; el.removeAttribute("aria-busy"); } }
    }
    if (document.querySelector(".lbusy:not(.lbgone)")) return job();
    const shield = document.createElement("div"); shield.className = "lbusy"; document.body.appendChild(shield);
    let done = null; const t = setTimeout(() => { done = busy(label); shield.remove(); }, 300);
    try { return await job(); }
    finally { clearTimeout(t); shield.remove(); if (done) done(); }
  }
  window.__campaWait = wait;
  const skSay = (t) => `<span class="sr-only" role="status">${esc(t)}</span>`;
  const skRows = (t, n) => `<div class="skload">${skSay(t)}${`<div class="skrow" aria-hidden="true"><i class="sk av"></i><div><i class="sk l1"></i><i class="sk l2"></i></div></div>`.repeat(n)}</div>`;
  const skFields = (t, n) => `<div class="cskel">${skSay(t)}${`<i class="sk cl" aria-hidden="true"></i><i class="sk cf" aria-hidden="true"></i>`.repeat(n)}</div>`;
  /* Anything else still loading after 8 seconds (a card form, a busy button) gets a note, once. */
  const slowSeen = new WeakMap();
  setInterval(() => {
    if (document.hidden) return;
    document.querySelectorAll(".lpskel, .cskel, .skload, #lpWalletLoad, button .ldots").forEach((x) => {
      if (!x.getClientRects().length) { slowSeen.delete(x); return; }
      const at = slowSeen.get(x);
      if (at === undefined) slowSeen.set(x, Date.now());
      else if (at && Date.now() - at > 8000) { slowSeen.set(x, 0); toast(SLOW); const ic = document.querySelector("#toast .ticon"); if (ic) ic.innerHTML = '<svg class="i sm" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>'; }
    });
  }, 1000);
  const relUntil = (t) => { const h = Math.round((t - Date.now()) / 36e5); if (h <= 0) return "soon"; if (h < 24) return `in ${h} hour${h === 1 ? "" : "s"}`; const d = new Date(t); return "on " + d.toLocaleDateString("en-AU", { weekday: "short", day: "numeric", month: "short" }) + " at " + d.toLocaleTimeString("en-AU", { hour: "numeric", minute: "2-digit" }).toLowerCase(); };
  /* Host actions (Undo payment, Confirm, Not received) used to look like they did nothing when the
     background reload of all games was running: the change saved, but the screen was not redrawn,
     so Paid stayed Paid (Joseph Spanti, 17 Dec 2026). Now each action waits for that reload to finish,
     then reloads and redraws this game. */
  // Signing up can make someone a host (22 Dec 2026), so sign-up asks for every game again.
  /* Finish paying: the same Join and pay sheet. claim_spot keeps the spot already held, so nothing is let go first. */
  /* Campa credit history (27 Dec 2026, option A). Empty until the credit history SQL has been run. */
  /* Receipt and alert emails come from the campa-emails Edge Function. Off until it's deployed (TO-DO), so the app
     doesn't offer Email me a copy before it can send one. */
  const EMAILS_LIVE = true;   /* On 29 Dec 2026: campa-emails deployed, RESEND_API_KEY saved, receipt trigger run, a test alert email delivered. */
  L.emailsLive = () => EMAILS_LIVE;
  /* Settings › Alerts (Joseph Spanti, 29 Dec 2026, option A): the Emails switch and the kinds switched off come from
     my_profile into ALERTS (index.html), and the Alerts page saves each switch here. alert_prefs is empty until the
     alert choices SQL has run, which reads as everything on. */
  const alertChoices = async () => {
    const A = window.ALERTS; if (!A) return;
    const { data: u } = await db.auth.getUser(); const id = u && u.user && u.user.id; if (!id) return;
    const r = await db.rpc("my_profile").then((x) => x, () => ({}));
    if (r && r.data && typeof r.data.email_alerts === "boolean") A.email = r.data.email_alerts;
    if (r && r.data && r.data.alert_prefs && typeof r.data.alert_prefs === "object") A.prefs = Object.assign({}, r.data.alert_prefs);
    try { alertSummary(); } catch (e) {}
    /* Only once someone is signed in: without these the switches still move, as in the demo. */
    L.saveEmailAlerts = (on) => db.rpc("set_my_email_alerts", { p_on: !!on }).then((x) => !x.error, () => false);
    L.saveAlertPref = (kind, on) => db.rpc("set_my_alert_pref", { p_kind: kind, p_on: !!on }).then((x) => !x.error, () => false);
  };
  alertChoices();
  try { db.auth.onAuthStateChange((ev) => { if (ev === "SIGNED_IN") setTimeout(alertChoices, 0); }); } catch (e) {}   /* signing in without a reload */
  L.emailReceipt = (bookingId) => fn("campa-emails", { type: "receipt_copy", id: bookingId }).then(() => true, () => false);
  L.creditHistory = async () => { if (!who) return []; const r = await db.rpc("my_credit_history").then((x) => x, () => ({ error: 1 })); return r && !r.error && Array.isArray(r.data) ? r.data : []; };
  L.finishPay = (g) => { if (!g || g.id !== APP_ID || !loaded) return false; openLivePay(g); return true; };
  L.recheck = async () => { try { await waitForSync(); await syncAll(); openLate(); await loadAlerts(); } catch (x) {} };
  const waitForSync = async () => { for (let i = 0; i < 100 && syncingAll; i++) await new Promise((r) => setTimeout(r, 100)); };
  /* After a booking changes: drop reloads already on their way, then load it fresh without waiting for them. */
  const settle = async () => { oldTo = loadNo; await refresh(true); };
  /* Marking a transfer paid or not paid offers Undo in the message for 5 seconds (option C, Joseph Spanti, 24 Dec 2026). */
  async function markPaidUndo(id, to, name, el, quiet) {
    const nm = String(name || "Their").replace(/\.$/, "");
    const msg = quiet ? "Undone." : to ? `${nm}'s payment confirmed.` : `${nm} marked as not paid.`;
    const ok = await act(() => db.rpc("host_mark_paid", { p_booking: id, p_paid: to }), msg, null, null, el);
    if (ok && !quiet && typeof toastUndo === "function") toastUndo(msg, () => markPaidUndo(id, !to, name, null, true));
  }
  async function act(call, msg, tone, label, el) {
    try { await wait(label || "Saving", async () => { await waitForSync(); const { error } = await call(); if (error) throw error; await settle(); }, el); toast(msg, tone); return true; }
    catch (e) { toast(word(e), "warn"); return false; }
  }

  /* The pay sheet: card through Stripe, or PayID. Uses the app's own sheet and styles. */
  const origOpenPay = window.openPay;
  window.openPay = function (g, mode) {
    if (g && isLiveApp(g.id) && (g.id !== APP_ID || !loaded) && mode !== "info") { toast("One moment, loading this game…"); return; }
    if (!g || g.id !== APP_ID || !loaded || mode === "info") return origOpenPay.apply(this, arguments);
    openLivePay(g);
  };
  const svcFee = (base) => base > 0 ? Math.round(base * 0.0665 + 30) : 0;
  /* When a host cancels, card players get the game and the service fee back, as credit or as a card refund;
     bank transfer players get the game price (Joseph Spanti, 26 Dec 2026, option A). Card players paid the
     fee on the part they paid by card, the price less any credit used. */
  /* Hosts play free in their own games (Joseph Spanti, 30 Dec 2026, BACKLOG 448): the database saves a host's spot
     as free and paid, whatever the game's price. It is never counted as money, a payment to check or a refund. */
  const hostFree = (b, g) => !!b && b.pay_method === "free" && !!g && g.price_cents > 0;
  const cashOf = (b, g) => Math.max(0, ((g && g.price_cents) || 0) - ((b && b.credit_used_cents) || 0));
  const cancelFeeOf = (b, g) => b && b.paid && b.pay_method === "card" && g && g.cancelled ? svcFee(cashOf(b, g)) : 0;
  const APPLE_I = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M16.4 12.6c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.1-2.8.9-3.5.9s-1.8-.9-3-.8C7 7.4 5.6 8.3 4.8 9.7c-1.6 2.8-.4 6.9 1.2 9.1.8 1.1 1.7 2.3 2.8 2.3 1.1 0 1.6-.7 3-.7s1.8.7 3 .7 2-1.1 2.7-2.2c.9-1.3 1.2-2.5 1.2-2.6-.1 0-2.3-.9-2.3-3.7ZM14.2 5.8c.6-.8 1-1.8.9-2.8-.9 0-2 .6-2.6 1.4-.6.7-1.1 1.7-.9 2.7 1 .1 2-.5 2.6-1.3Z"/></svg>';
  const GOOGLE_I = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="#4285F4" d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3Z"/><path fill="#34A853" d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22Z"/><path fill="#FBBC05" d="M6.4 14c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V7.4H3.1a10 10 0 0 0 0 9.2L6.4 14Z"/><path fill="#EA4335" d="M12 6c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 3.1 7.4L6.4 10C7.2 7.7 9.4 6 12 6Z"/></svg>';
  /* Saved cards (Joseph Spanti, 1 Jan 2027, BACKLOG 496). Stripe keeps each player's cards on a Stripe customer made the
     first time they tick Save this card for next time; campa-cards lists them, removes one and sets the usual one.
     Campa only ever sees the brand, the last 4 digits and the expiry. Until campa-cards answers, the app behaves as
     before: no saved cards and no Save box (L.cardsOn), so the app can go live before or after the server. Each time the
     pay sheet opens it asks again until it has an answer, so an app left open doesn't need a reload (2 Jan 2027). */
  let cardCache = null, cardAsk = null;
  const lastKey = () => "campaLastPay:" + ((who && who.id) || "");
  function cardsFetch() {
    if (cardAsk) return cardAsk;
    cardAsk = fn("campa-cards", { action: "list" }).then((r) => { cardCache = (r && r.cards) || []; L.cardsOn = true; cardAsk = null; cardsRowSync(); return cardCache; },
      (e) => { cardAsk = null; if (cardCache === null) cardCache = []; throw e; });
    return cardAsk;
  }
  if (typeof Cards !== "undefined") Object.assign(Cards, {
    live: true,
    all: () => (inTour() ? [] : cardCache || []),
    load: () => cardsFetch(),
    usual: (c) => fn("campa-cards", { action: "usual", card: c.id }).then((r) => { cardCache = (r && r.cards) || cardCache; cardsRowSync(); }),
    remove: (c) => fn("campa-cards", { action: "remove", card: c.id }).then((r) => { cardCache = (r && r.cards) || (cardCache || []).filter((x) => x.id !== c.id); cardsRowSync(); }),
    last: () => { if (inTour()) return ""; try { return localStorage.getItem(lastKey()) || ""; } catch (e) { return ""; } },
    setLast: (k) => { try { localStorage.setItem(lastKey(), k); } catch (e) {} },
  });
  /* Settings › Add a card, signed in: Stripe's own card boxes, saved with a SetupIntent. Nothing is charged. */
  if (typeof VIEWS !== "undefined") VIEWS.addcard = () => ({ title: "Add a card",
    html: `<div id="acBox" class="lpcard">${payLoad("Loading the secure card form")}<div id="acIn" class="cwait"></div></div><p class="lpsafe"><svg class="i sm" viewBox="0 0 24 24"><rect width="16" height="11" x="4" y="11" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg><span>Your card details go straight to Stripe, Campa's payment partner. Campa never sees or stores your card number.</span></p>
      <p class="hint" id="acErr" role="alert" style="color:#B42318;font-weight:500;margin:12px 0 0;text-align:left" hidden></p><div class="vfoot"><button class="btn btn-primary btn-block" id="acGo" disabled>Save card</button></div>`,
    async after() {
      const go = document.getElementById("acGo"), er = document.getElementById("acErr"), showErr = (m) => { er.textContent = m; er.hidden = false; };
      let out, stripe, els;
      try {
        [out] = await Promise.all([fn("campa-cards", { action: "setup" }), loadStripe()]);
        if (!go.isConnected) return;
        stripe = window.Stripe(C.stripePublishableKey, { locale: "en-AU" });
        els = stripe.elements({ clientSecret: out.client_secret, appearance: STRIPE_LOOK, fonts: STRIPE_FONTS, loader: "never" });
      } catch (e) { const k = document.querySelector("#acBox .lpload"); if (k) k.remove(); showErr(word(e)); return; }
      const card = els.create("payment", { layout: { type: "tabs" }, wallets: { applePay: "never", googlePay: "never", link: "never" }, paymentMethodOrder: ["card"],
        business: { name: "Campa" }, terms: { card: "never" }, fields: { billingDetails: { address: { country: "never", postalCode: "never" } } } });
      card.on("ready", () => setTimeout(() => { const k = document.querySelector("#acBox .lpload"), c = document.getElementById("acIn"); if (k) k.remove(); if (c) { c.classList.remove("cwait"); c.classList.add("cin"); } go.disabled = false; }, 550));
      card.on("change", () => { er.hidden = true; });
      card.on("loaderror", () => showErr("Couldn't load the card form. Check your connection and try again."));
      card.mount("#acIn");
      go.onclick = async () => {
        go.disabled = true; go.textContent = "Saving…"; er.hidden = true;
        let res;
        try {
          const sub = await els.submit();
          res = sub && sub.error ? { error: sub.error } : await stripe.confirmSetup({ elements: els, redirect: "if_required",
            confirmParams: { return_url: `${location.origin}${location.pathname}`, payment_method_data: { billing_details: { address: { country: "AU", postal_code: "" } } } } });
        } catch (e) { res = { error: { message: word(e) } }; }
        if (res.error) { go.disabled = false; go.textContent = "Save card"; showErr(res.error.type === "validation_error" ? "Check the card details above." : (res.error.message || WORDS.generic)); return; }
        cardCache = null;
        await cardsFetch().catch(() => {});
        if (typeof pop === "function") pop();
        toast("Card saved.");
      };
    } });

  async function openLivePay(g, opt) {
    opt = opt || {};
    if (!opt.chooser) payOpener = document.activeElement;
    /* The sheet draws straight away (Joseph, 15 Dec 2026): credit and the PayID are already
       loaded with the game, so nothing waits on the server here. Saved cards come in a moment later if they weren't ready. */
    const price = row.price_cents, t = document.getElementById("payTitle"), b = document.getElementById("payBody"), f = document.getElementById("payFoot"), pop = document.getElementById("payPop");
    /* Bank transfer names the game's main host, as "Hosted by" does: the money goes to their PayID, and the Campa
       admin is never shown to players (Joseph Spanti, 25 Dec 2026). */
    const org = (g && g.poster ? String(g.poster).split(" ")[0] : "") || hostFirst;
    t.textContent = "Pay & play"; pop._game = g;
    if (row.accepts_card) { loadStripe().catch(() => {}); if (!L.cardsOn && !cardAsk) cardsFetch().then(() => { if (here() && !(L.card && L.card.paying)) draw(); }, () => {}); }
    const ua = navigator.userAgent || "";
    let apple = false; try { apple = !!(window.ApplePaySession && ApplePaySession.canMakePayments && ApplePaySession.canMakePayments()); } catch (e) {}
    const google = !apple && /Android/i.test(ua);
    /* One-tap Apple Pay and Google Pay (option B, Joseph Spanti, 23 Dec 2026): the wallet's own button sits at the
       top of Pay & play, ready to tap, and opens the phone's sheet straight away. The spot is held and the payment
       set up after Face ID, so there's no second screen. Card and PayID sit under "or pay another way". */
    const wal = row.accepts_card && price > 0 ? (apple ? "apple" : google ? "google" : null) : null;
    const walName = wal === "apple" ? "Apple Pay" : "Google Pay";
    /* Pay & play as agreed on 1 Jan 2027 (Joseph Spanti, BACKLOG 496, as MAIN): Card, then Bank transfer (PayID), each with
       one short line and its total. Nothing is picked the first time; after that the way you paid last, if this game takes
       it. A game that only takes bank transfer says so, with Bank transfer already picked. */
    const only = !row.accepts_card && !!row.accepts_payid;
    /* Campa credit is a switch, as Uber Eats does it, on to start with (Joseph Spanti, 22 Dec 2026).
       When credit covers the whole game nothing below is picked, and picking one turns the switch off, so the credit
       is kept. When it covers part, the rest is paid below. */
    const fullCr = price > 0 && myCredit >= price;
    const remembered = () => { const k = Cards.last(); return only ? "payid" : (k === "card" && row.accepts_card) || (k === "payid" && row.accepts_payid) ? k : null; };
    let useCredit = myCredit > 0;
    let pm = remembered(); if (fullCr && pm !== "payid") pm = null;
    let fail = "", walFail = false, cardId = null;
    const card = () => { const cs = Cards.all(); return L.cardsOn ? cs.find((c) => c.id === cardId) || cs[0] || null : null; };
    step("tap_pay", null, GID);   // Pay & play opened for this game
    const Q = { el: null, amt: 0, base: 0 };   // the wallet button's amount, kept in step with the credit switch
    const rest = () => Math.max(0, price - (useCredit ? Math.min(myCredit, price) : 0));
    const isCardish = (k) => k === "card" || k === "apple" || k === "google";
    const here = () => pop._game === g && !pop.classList.contains("hidden") && document.getElementById("lpGo") === go;
    b.innerHTML = `<div class="lpv"><div class="th">${ico(g.sport)}${pic(g)}</div><div class="main"><b>${esc(g.title)}</b><span>${longDate(g)} · ${g.time} · ${esc(g.venue)}</span><span>${money(price / 100)} a spot</span></div></div>
      ${myCredit > 0 ? `<button type="button" class="lcredit" role="switch" id="lpCredit" aria-checked="true"><span class="pmic">$</span><span class="pmt"><b>Use my Campa credit</b><small id="lpCreditSub"></small></span><span class="lsw" aria-hidden="true"><i></i></span></button>` : ""}
      <div id="lpMethods"><p class="lphead" id="lpRestHead" hidden></p>${only ? `<p class="payonly">Bank transfer only<small>${money(price / 100)}, no service fee</small></p>` : ""}${wal ? `<div id="lpWal" class="lpwal"><div id="lpWalWarn"></div><div class="lpexpress"><div id="lpQuickLoad">${payLoad(`Loading ${walName}`, 1)}</div><div id="lpQuickIn" class="cwait"></div></div><p class="hint lpwalnote" id="lpWalNote"></p><div class="lpor" id="lpWalOr">or pay another way</div></div>` : ""}<div class="paymethods" role="radiogroup" aria-label="Pay with" id="lpRows"></div>
      <div class="lpsum" id="lpSum" hidden></div>
      <div id="lpPayid" class="hidden"></div></div>`;
    f.innerHTML = `<p class="hint" id="lpErr" role="alert" style="color:#B42318;font-weight:500;margin:0 0 8px;text-align:left" hidden></p><button class="btn btn-primary btn-block" id="lpGo"></button>`;
    f.classList.remove("hidden");
    pop.classList.add("pop-split");
    const go = document.getElementById("lpGo");
    const showErr = (m) => { const er = document.getElementById("lpErr"); if (er) { er.textContent = m; er.hidden = false; } };
    const draw = async () => {
      const r = rest(), covered = r === 0 && price > 0, c = card(), bad = pm === "card" && c && cardExpired(c);
      const cr = document.getElementById("lpCredit");
      if (cr) {
        cr.setAttribute("aria-checked", String(useCredit));
        document.getElementById("lpCreditSub").textContent = useCredit
          ? (covered ? `${money(Math.min(myCredit, price) / 100)} of your ${money(myCredit / 100)} covers this game` : `${money(myCredit / 100)} off, ${money(r / 100)} left to pay`)
          : `You have ${money(myCredit / 100)}. Turn on to use it.`;
      }
      document.getElementById("lpMethods").hidden = price === 0;
      const rh = document.getElementById("lpRestHead");
      rh.hidden = !useCredit || price === 0;
      rh.textContent = covered ? "Or pay another way and keep your credit" : `Pay the other ${money(r / 100)} with`;
      /* With the credit covering the game, the other ways show the full price they'd cost. */
      const base = covered ? price : r;
      document.getElementById("lpRows").innerHTML = payRowsHTML({ pm, covered, only, card: !!row.accepts_card, payid: !!row.accepts_payid, c, fail, org, cardAmt: base + svcFee(base), payidAmt: base });
      const er = document.getElementById("lpErr"); if (er) er.hidden = true;
      const box = document.getElementById("lpPayid");
      box.classList.toggle("hidden", covered || pm !== "payid");
      if (wal) {
        /* With the credit covering the game, the wallet pays the full price and the credit is kept. */
        const wf = svcFee(base), wAmt = base + wf;
        const ww = document.getElementById("lpWalWarn"); if (ww) ww.innerHTML = walFail ? walWarnHTML(walName) : "";
        const note = document.getElementById("lpWalNote");
        if (note) note.textContent = covered
          ? `${money(wAmt / 100)} in total (${money(base / 100)} plus ${money(wf / 100)} service fee). Your credit stays for later.`
          : `${money(wAmt / 100)} in total (${money(base / 100)} plus ${money(wf / 100)} service fee)`;   // one line, no "You're in straight away" (Joseph Spanti, 30 Dec 2026)
        const or = document.getElementById("lpWalOr"); if (or) or.hidden = covered;
        if (Q.el && Q.amt !== wAmt) { try { Q.el.update({ amount: wAmt }); } catch (e) {} }
        Q.amt = wAmt; Q.base = base;
      }
      const fee = svcFee(r), total = r + fee;
      const sum = document.getElementById("lpSum");
      sum.hidden = covered || !isCardish(pm) || bad || fail === "card";
      if (!sum.hidden) sum.innerHTML = `<div><span>Game</span><b>${money(price / 100)}</b></div>${useCredit && r < price ? `<div><span>Paid with Campa credit</span><b>${money((price - r) / 100)}</b></div>` : ""}<div><span>Service fee</span><b>${money(fee / 100)}</b></div><div class="tot"><span>Total</span><b>${money(total / 100)}</b></div>${row.accepts_payid ? "<p>Paying by PayID instead has no service fee.</p>" : ""}`;
      go.textContent = covered ? "Play with credit" : !pm ? "Choose a way to pay" : pm === "payid" ? `I've sent ${money(r / 100)}` : bad ? "Choose another card" : fail === "card" ? `Try ${money(total / 100)} again` : `Pay ${money(total / 100)} and join`;
      go.disabled = !covered && !pm;
      b.querySelectorAll("[data-lpm]").forEach((x) => x.onclick = async () => {
        if (fullCr && rest() === 0) useCredit = false;
        pm = x.dataset.lpm; if (pm !== fail) fail = ""; walFail = false;
        await draw();
        const y = b.querySelector(`[data-lpm="${pm}"]`);
        /* Picking Bank transfer scrolls down to show it ticked, with its PayID box under it (Joseph Spanti, 30 Dec 2026, option C). */
        if (y) { y.focus({ preventScroll: true }); if (pm === "payid" && typeof payScrollTo === "function") payScrollTo(y); }
      });
      const ed = document.getElementById("lpEdit"); if (ed) ed.onclick = () => cardChooser(chooser);
      const w = b.querySelector(".paywarn");
      if (w) requestAnimationFrame(() => { const a = w.getBoundingClientRect(), q = b.getBoundingClientRect(); if (a.top < q.top || a.bottom > q.bottom - 90) b.scrollTop += a.top - q.top - 12; });
      if (!covered && pm === "payid") {
        if (payid === null) { box.innerHTML = payLoad("Getting the PayID", 1); const q = await db.rpc("game_payid", { p_game: GID }); payid = (q && q.data) || ""; }
        const ref = `${(typeof me !== "undefined" && me.first) || ""} ${(typeof me !== "undefined" && me.last) || ""}`.trim() || "Your name";
        box.innerHTML = payid
          ? `<div class="bankbox payidbox"><div data-hold="${(r / 100).toFixed(2)}" data-what="Amount"><span>Amount</span><b>${money(r / 100)}</b></div><div class="bkrow" data-hold="${esc(payid)}" data-what="PayID"><span>PayID</span><b>${esc(payid).replace("@", "<wbr>@")}</b></div><div class="bkrow" data-hold="${esc(ref)}" data-what="Reference"><span>Reference</span><b>${esc(ref)}</b></div></div>
             <p class="hint" style="margin:8px 0 0">Hold the amount, PayID or reference to copy it. Pay in your bank app, then tap I've sent ${money(r / 100)} below. ${esc(org)} confirms your spot once the money arrives.</p>`
          : `<p class="hint">${esc(org)} hasn't added a PayID yet. Pay by card, or check back soon.</p>`;
        if (!payid) go.disabled = true;
        if (window.holdCopy) window.holdCopy(box); else if (typeof holdCopy === "function") holdCopy(box);
      }
      if (typeof payMore === "function") requestAnimationFrame(payMore);
    };
    /* Choose a card: picking one only uses it for this game. Paying with it makes it the usual card. */
    const chooser = {
      cur: () => { const c = card(); return c && c.id; }, here,
      pick: (c) => { cardId = c ? c.id : null; pm = "card"; fail = ""; draw(); },
      add: () => { pm = "card"; draw(); newCardPay(true); },
      changed: () => { if (cardId && !Cards.all().some((c) => c.id === cardId)) cardId = null; draw(); },
    };
    const crb = document.getElementById("lpCredit"); if (crb) crb.onclick = () => { useCredit = !useCredit; if (fullCr && useCredit && pm !== "payid") pm = null; else if (!useCredit && !pm) pm = remembered(); draw(); };
    /* A spot held by a card that was declined is let go before paying another way. */
    const letGo = async () => { if (L.card && L.card.live && !L.card.paying && !L.card.done) await releaseCard(); };
    /* A new card: hold the spot, then Stripe's card boxes on the next screen, with Save this card for next time. */
    /* fromChooser: + Add a new card in Choose a card, so Back on the card step goes back to Choose a card (Joseph, 3 Jan 2027). */
    async function newCardPay(fromChooser) {
      go.disabled = true; go.textContent = "Holding your spot…";
      try {
        const [out] = await Promise.all([
          fn("pay-for-game", { game_id: GID, use_credit: useCredit, mode: "in_app" }),
          loadStripe().catch(() => null),
        ]);
        if (out.already_in) { closePay(); await wait("Updating the game", settle); toast(out.paid_with_credit ? "You're in, paid with credit." : "You're already in."); return; }
        if (out.url) { location.href = out.url; return; }   // older server: Stripe's page
        if (!out.client_secret) throw new Error("generic");
        fail = "";
        await cardStep(g, out, "card", fromChooser);
      } catch (e) { go.disabled = false; await draw(); showErr(word(e)); }
    }
    /* A saved card pays straight away, on Campa's own Stripe account. Stripe asks the bank for a check (3D Secure) in its
       own window if the bank wants one. A declined card keeps the spot held and says so above Card (Joseph Spanti, 1 Jan 2027). */
    async function savedPay(c) {
      const x = document.getElementById("payClose"), r = rest(), want = r + svcFee(r);
      go.disabled = true; go.textContent = L.card && L.card.live ? "Paying…" : "Holding your spot…";
      const [out] = await Promise.all([
        fn("pay-for-game", { game_id: GID, use_credit: useCredit, mode: "in_app", saved: true }),
        loadStripe(),
      ]);
      if (out.already_in) { closePay(); await wait("Updating the game", settle); toast(out.paid_with_credit ? "You're in, paid with credit." : "You're already in."); return; }
      if (!out.client_secret) throw new Error("generic");
      /* A host still on their own Stripe account can't take Campa's saved cards: their card boxes come on the next screen. */
      if (out.account) { await cardStep(g, out, "card"); return; }
      L.card = { live: true, paying: true, done: false, saved: true };
      if (out.amount !== want) {
        L.card.paying = false; await wait("Letting go of your spot", releaseCard); await draw();
        showErr(`The total is now ${money(out.amount / 100)}. Check it and try again.`); return;
      }
      go.textContent = "Paying…"; if (x) x.disabled = true; payGuard = () => false;
      const stripe = window.Stripe(C.stripePublishableKey, { locale: "en-AU" });
      let res;
      try { res = await stripe.confirmCardPayment(out.client_secret, { payment_method: c.id }); }
      catch (e) { console.error("Saved card payment:", e && e.message); res = { error: { message: word(e) } }; }
      payGuard = null;
      if (res.error) {
        L.card.paying = false; if (x) x.disabled = false;
        if (res.error.type === "card_error") { fail = "card"; await draw(); }
        else { await draw(); showErr(res.error.message || WORDS.generic); }
        return;
      }
      L.card.done = true; L.card.live = false;
      Cards.setLast("card"); cardId = null;
      cardCache = [c, ...(cardCache || []).filter((y) => y.id !== c.id)];   // paying with a card makes it the usual one
      go.textContent = "Confirming your spot…";
      let ok = false;
      for (let i = 0; i < 6 && !ok; i++) {
        try { ok = !!(await fn("pay-for-game", { game_id: GID, verify: true })).paid; } catch (e) {}
        if (!ok) await sleep(1500);
      }
      L.card.paying = false; if (x) x.disabled = false;
      closePay(); await wait("Updating the game", settle);
      try { replyFx("in"); } catch (e) {}
      toast(ok ? "Paid. You're going. Your receipt is in your email." : "Payment received. Your spot will show as paid shortly.");
    }
    go.onclick = async () => {
      go.disabled = true;
      const covered = rest() === 0 && price > 0;
      step("start_pay", covered ? "credit" : pm === "payid" ? "payid" : pm ? "card" : null, GID);
      try {
        if (covered) {
          await letGo();
          go.textContent = "Joining…";
          const { data: bk, error } = await db.rpc("claim_spot", { p_game: GID, p_method: pm || "payid", p_use_credit: true });
          if (error) throw error;
          closePay(); await wait("Updating the game", settle);
          try { replyFx("in"); } catch (e) {}
          toast(bk && bk.pay_method === "credit" ? "You're in, paid with credit." : "You're in.");
          return;
        }
        if (isCardish(pm)) {
          const c = card();
          if (c && cardExpired(c)) { go.disabled = false; cardChooser(chooser); return; }
          if (c) { await savedPay(c); return; }
          await newCardPay();
          return;
        }
        await letGo();
        go.textContent = "Holding your spot…";
        const { error } = await db.rpc("claim_spot", { p_game: GID, p_method: "payid", p_use_credit: useCredit });
        if (error) throw error;
        Cards.setLast("payid");
        closePay(); await wait("Updating the game", settle);
        try { replyFx("in"); } catch (e) {}
        toast(`Spot held. ${org} confirms once your ${money(rest() / 100)} arrives.`);
      } catch (e) {
        if (L.card && L.card.saved && L.card.paying) L.card.paying = false;
        const x = document.getElementById("payClose"); if (x) x.disabled = false;
        /* The card was removed somewhere else: load the list again so it goes from the sheet. */
        if (String((e && (e.code || e.message)) || "").includes("card_not_found")) { cardCache = null; cardId = null; await cardsFetch().catch(() => {}); }
        go.disabled = false; await draw(); showErr(word(e));
      }
    };
    /* The wallet button at the top. If this phone can't use it, it goes, and nothing below is picked (30 Dec 2026). */
    const quickOff = () => {
      const w = document.getElementById("lpWal"); if (w) w.hidden = true;
      if (typeof payMore === "function") requestAnimationFrame(payMore);
    };
    async function quickWallet() {
      const mine = document.getElementById("lpQuickIn");
      try { await loadStripe(); } catch (e) { quickOff(); return; }
      if (!mine || !mine.isConnected) return;
      // Model B: the payment is on Campa's own Stripe account, so no stripeAccount.
      const stripe = window.Stripe(C.stripePublishableKey, { locale: "en-AU" });
      const els = stripe.elements({ mode: "payment", amount: Q.amt, currency: "aud", paymentMethodTypes: ["card"], appearance: STRIPE_LOOK, loader: "never" });
      Q.el = els;
      const express = els.create("expressCheckout", {
        buttonHeight: 48, buttonTheme: { applePay: "black", googlePay: "black" },
        buttonType: { applePay: "plain", googlePay: "plain" },
        paymentMethods: { applePay: wal === "apple" ? "always" : "never", googlePay: wal === "google" ? "always" : "never", link: "never", paypal: "never", amazonPay: "never", klarna: "never" },
      });
      let answered = false, drawn = false, redrawn = false;   // redrawn: also set once the button is tapped, so it's never redrawn mid-payment
      const answer = (pmx) => {
        if (answered || pmx === undefined) return;
        answered = true;
        const v = pmx && pmx[wal === "apple" ? "applePay" : "googlePay"];
        if (!(v === true || !!(v && v.available))) { quickOff(); return; }
        const l = document.getElementById("lpQuickLoad"); if (l) l.remove();
        mine.classList.remove("cwait"); mine.classList.add("cin");
        if (typeof payMore === "function") setTimeout(payMore, 300);   // the wallet button changes the height
        /* Stripe can say a wallet is ready and then never draw its button, so it goes if it hasn't drawn by 5 seconds.
           Once it has drawn it stays: on iPhone Stripe's box can shrink for a moment when the sheet changes, which used to
           take Apple Pay away as soon as Card or Bank transfer was tapped (Joseph Spanti, 30 Dec 2026). If it shrinks after
           drawing, it's drawn again, once. */
        try {
          new ResizeObserver(() => {
            if (!mine.isConnected) return;
            if (mine.getBoundingClientRect().height >= 30) { drawn = true; return; }
            if (!drawn || redrawn || (L.card && (L.card.paying || L.card.live))) return;
            redrawn = true; drawn = false;
            try { express.unmount(); express.mount("#lpQuickIn"); } catch (e) {}
          }).observe(mine);
        } catch (e) {}
        setTimeout(() => { if (mine.isConnected && !drawn && mine.getBoundingClientRect().height < 30 && !(L.card && L.card.paying)) quickOff(); }, 5000);
      };
      express.on("availablepaymentmethodschange", (ev) => answer(ev ? ev.paymentMethods : undefined));
      express.on("ready", (ev) => answer(ev ? ev.availablePaymentMethods : undefined));
      express.on("loaderror", () => { answered = true; quickOff(); });
      /* The phone's sheet shows the game and the service fee, adding up to what's charged. */
      express.on("click", (ev) => {
        redrawn = true;
        if (L.card && (L.card.paying || (L.card.live && !L.card.saved))) return;
        const partial = rest() > 0 && useCredit && rest() < price;
        ev.resolve({ lineItems: [{ name: partial ? `${g.title}, ${longDate(g)} (after your credit)` : `${g.title}, ${longDate(g)}`, amount: Q.base }, { name: "Service fee", amount: Q.amt - Q.base }] });
      });
      /* After Face ID: hold the spot and set up the payment, then take it. Every way out answers the wallet. */
      express.on("confirm", async (ev) => {
        const failW = () => { try { ev.paymentFailed({ reason: "fail" }); } catch (e) {} };
        if (L.card && (L.card.paying || (L.card.live && !L.card.saved))) { failW(); return; }
        fail = ""; walFail = false;
        const covered = rest() === 0, want = Q.amt;
        const x = document.getElementById("payClose"), er = document.getElementById("lpErr");
        const showErr = (m) => { if (er) { er.textContent = m; er.hidden = false; } };
        L.card = { live: true, paying: true, done: false };
        go.disabled = true; if (x) x.disabled = true;
        const unlock = () => { L.card.paying = false; if (x) x.disabled = false; };
        let out;
        try {
          const sub = await els.submit(); if (sub && sub.error) throw sub.error;
          out = await fn("pay-for-game", { game_id: GID, use_credit: covered ? false : useCredit, mode: "in_app" });
        } catch (e) {
          failW(); unlock(); L.card.live = false;
          if (String((e && (e.code || e.message)) || "").includes("game_full")) {
            closePay(); await wait("Updating the game", settle);
            toast("The last spot went while you were paying, so you weren't charged. Join the waitlist to get the next one.", "warn");
            return;
          }
          await draw(); showErr(word(e)); return;
        }
        if (out.already_in) {
          failW(); unlock(); L.card.live = false;
          closePay(); await wait("Updating the game", settle);
          toast(out.paid_with_credit ? "You're in, paid with credit." : "You're already in.");
          return;
        }
        if (!out.client_secret || out.account || out.amount !== want) {
          failW(); unlock();
          /* A host still on their own Stripe account: their payment can't be taken here, so the wallet comes on the next screen. */
          if (out.client_secret && out.account) { await cardStep(g, out, wal); return; }
          await wait("Letting go of your spot", releaseCard); await draw();
          showErr(out.amount && out.amount !== want ? `The total is now ${money(out.amount / 100)}. Check it and try again.` : WORDS.generic);
          return;
        }
        let res;
        try {
          res = await stripe.confirmPayment({ elements: els, clientSecret: out.client_secret, redirect: "if_required",
            confirmParams: { return_url: `${location.origin}${location.pathname}?game=${GID}&paid=1` } });
        } catch (e) { console.error("Wallet payment:", e && e.message); res = { error: { message: word(e) } }; }
        if (res.error) {
          failW(); unlock();
          /* The warning sits above the wallet's button (Joseph Spanti, 1 Jan 2027). */
          await wait("Letting go of your spot", releaseCard); walFail = res.error.type === "card_error"; await draw();
          if (!walFail) showErr(res.error.message || WORDS.generic);
          return;
        }
        L.card.done = true; L.card.live = false;
        go.textContent = "Confirming your spot…";
        let ok = false;
        for (let i = 0; i < 6 && !ok; i++) {
          try { ok = !!(await fn("pay-for-game", { game_id: GID, verify: true })).paid; } catch (e) {}
          if (!ok) await sleep(1500);
        }
        unlock();
        closePay(); await wait("Updating the game", settle);
        try { replyFx("in"); } catch (e) {}
        toast(ok ? "Paid. You're going. Your receipt is in your email." : "Payment received. Your spot will show as paid shortly.");
      });
      express.mount("#lpQuickIn");
      /* Slow connections: a note at 10 seconds, and Card instead at 30. */
      setTimeout(() => { const l = document.getElementById("lpQuickLoad"); if (!answered && l) { const t = l.querySelector(".lpload span:last-child"); if (t) t.textContent = `Still loading ${walName}. A slow connection can take a little longer.`; } }, 10000);
      setTimeout(() => { if (!answered && mine.isConnected) { answered = true; quickOff(); } }, 30000);
    }
    const drawn = draw();
    if (wal) quickWallet();
    document.getElementById("payBg").classList.remove("hidden");
    pop.classList.remove("hidden"); pop.focus({ preventScroll: true });
    /* Back from a new card added in Choose a card: Choose a card again, over Pay & play. */
    if (opt.chooser) Promise.resolve(drawn).then(() => { if (here() && Cards.all().length) cardChooser(chooser, -1); });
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
    try { const r = await fn("pay-for-game", { game_id: GID, release: true }); await settle(); return r; }
    catch (e) { await settle(); return null; }
  }
  new MutationObserver(() => {
    const pop = document.getElementById("payPop");
    if (pop && pop.classList.contains("hidden") && L.card && L.card.live && !L.card.paying) wait("Letting go of your spot", releaseCard);
  }).observe(document.getElementById("payPop"), { attributes: true, attributeFilter: ["class"] });

  /* While the payment parts load: a spinning wheel with words saying what's loading, the same size as the
     real form so nothing jumps. A grey outline alone wasn't clear enough for paying (Joseph Spanti, 22 Dec 2026). */
  const payLoad = (t, small) => `<div class="lpload${small ? " sm" : ""}" role="status"><span class="lbspin" aria-hidden="true"></span><span>${esc(t)}</span></div>`;
  const CARD_SKEL = `<div id="lpSkel">${payLoad("Loading the secure card form")}</div>`;
  async function cardStep(g, out, via, fromChooser) {
    const b = document.getElementById("payBody"), f = document.getElementById("payFoot");
    const amt = out.amount, cr = out.credit_used || 0;
    const fee = out.fee != null ? out.fee : 0, base = out.base != null ? out.base : amt;
    const wallet = via === "apple" || via === "google";
    L.card = { live: true, paying: false, done: false };
    b.innerHTML = `<div class="lpv"><div class="th">${ico(g.sport)}${pic(g)}</div><div class="main"><b>${esc(g.title)}</b><span>${longDate(g)} · ${g.time} · ${esc(g.venue)}</span><span>${money(amt / 100)}${fee ? ` including ${money(fee / 100)} service fee` : ""}${cr > 0 ? `, after ${money(cr / 100)} credit` : ""}</span></div></div>
      ${wallet ? `<div id="lpExpress" class="lpexpress"><div id="lpWalletLoad">${payLoad(`Loading ${via === "apple" ? "Apple Pay" : "Google Pay"}`, 1)}</div><div id="lpExpressIn" class="cwait"></div></div>` : ""}
      ${wallet ? `<button type="button" class="lpcardlink" id="lpUseCard">Pay by card instead</button>` : ""}
      <div id="lpCard" class="lpcard${wallet ? " lpcwait" : ""}">${CARD_SKEL}<div id="lpCardIn" class="cwait"></div></div>
      ${!wallet && L.cardsOn && !out.account ? `<label class="checkrow lpsave"><input type="checkbox" id="lpSave"> Save this card for next time</label>` : ""}
      <p class="lpsafe"><svg class="i sm" viewBox="0 0 24 24"><rect width="16" height="11" x="4" y="11" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg><span>Your card details go straight to Stripe, Campa's payment partner. Campa never sees or stores your card number.</span></p>`;
    f.innerHTML = `<p class="hint" id="lpErr" role="alert" style="color:#B42318;font-weight:500;margin:0 0 8px;text-align:left" hidden></p><button class="btn btn-primary btn-block" id="lpGo" disabled>Pay ${money(amt / 100)} and join</button><p class="hint">Your spot is held while you pay.</p>`;
    const go = document.getElementById("lpGo"), er = document.getElementById("lpErr"), x = document.getElementById("payClose");
    const showErr = (m) => { er.textContent = m; er.hidden = false; };
    /* Back top left, Close top right (Joseph Spanti, 26 Dec 2026, design 2 option A). Back lets go of the held spot and
       shows the ways to pay again, or Choose a card if the card was added from there (Joseph, 3 Jan 2027: "can it go back to
       the last view?"). Close asks first; tapping outside and Escape do nothing while the card step is open. */
    payBackTo(async () => {
      if (L.card.paying || L.card.leaving) return;
      /* Letting go of the spot takes a few seconds, so say so: Back fades and Pay turns pale with
         "Letting go of your spot", like "Holding your spot" on the way in (Joseph, 29 Dec 2026). */
      L.card.leaving = true; payGuard = null;
      const bk = document.getElementById("payBack"); if (bk) bk.disabled = true;
      go.disabled = true; go.textContent = "Letting go of your spot…"; er.hidden = true;
      const note = f.querySelector("p.hint:not(#lpErr)"); if (note) note.textContent = "Taking you back to the ways to pay.";
      if (x) x.disabled = true;
      await releaseCard();
      if (x) x.disabled = false;
      if (bk) bk.disabled = false; payBackTo(null);
      openLivePay(g, { chooser: !!fromChooser });
    });
    payGuard = () => {
      if (L.card.paying) return false;
      if (!L.card.live || L.card.done) return true;
      payLeaveAsk(() => closePay());
      return false;
    };
    const formShown = () => { const k = document.getElementById("lpSkel"), c = document.getElementById("lpCardIn"); if (k) k.remove(); if (c) { c.classList.remove("cwait"); c.classList.add("cin"); } };
    try { await loadStripe(); } catch (e) { const k = document.getElementById("lpSkel"); if (k) k.remove(); const w = document.getElementById("lpExpress"); if (w) w.hidden = true; showErr(WORDS.offline); return; }
    // Model B hosts: the payment is on Campa's own Stripe account, so no stripeAccount.
    const stripe = window.Stripe(C.stripePublishableKey, out.account ? { stripeAccount: out.account, locale: "en-AU" } : { locale: "en-AU" });
    const elements = stripe.elements({ clientSecret: out.client_secret, appearance: STRIPE_LOOK, fonts: STRIPE_FONTS, loader: "never" });
    let wElements = null;
    /* Chose Apple Pay or Google Pay: its button is the main thing, card stays one tap away.
       Chose Card: just the card boxes. If the wallet isn't set up on this phone, the card
       boxes show instead. */
    const cardBox = () => document.getElementById("lpCard");
    const showCard = () => { const c = cardBox(); if (c) { c.classList.remove("lpcwait"); c.inert = false; } const u = document.getElementById("lpUseCard"); if (u) u.hidden = true; const fb = document.getElementById("lpGo"); if (fb) fb.hidden = false; };
    if (wallet) { const fb = document.getElementById("lpGo"); if (fb) fb.hidden = true; cardBox().inert = true; }
    if (wallet) {
      /* The wallet has its own Stripe group (22 Dec 2026): sharing one with the empty card form made Stripe check
         that form when Google Pay or Apple Pay was confirmed, fail, and leave Google waiting (CALLBACK_TIMED_OUT). */
      wElements = stripe.elements({ clientSecret: out.client_secret, appearance: STRIPE_LOOK, loader: "never" });
      const express = wElements.create("expressCheckout", {
        buttonHeight: 48, buttonTheme: { applePay: "black", googlePay: "black" },
        buttonType: { applePay: "plain", googlePay: "plain" },
        /* No layout setting (22 Dec 2026): this layout (one column, two rows, overflow never) stopped Stripe
           ever answering, so Apple Pay and Google Pay always said they didn't load.
           Only the wallet the player picked (Joseph Spanti, 23 Dec 2026): Stripe also offers Google Pay in Safari
           on an iPhone, so asking for both showed Google Pay after someone chose Apple Pay. */
        paymentMethods: { applePay: via === "apple" ? "always" : "never", googlePay: via === "google" ? "always" : "never", link: "never", paypal: "never", amazonPay: "never", klarna: "never" },
      });
      const wname = via === "apple" ? "Apple Pay" : "Google Pay";
      let answered = false;
      const noWallet = (msg) => { if (answered) return; answered = true; const w = document.getElementById("lpExpress"); if (w) w.hidden = true; showCard(); if (msg) toast(msg, "warn"); };
      const uc = document.getElementById("lpUseCard"); if (uc) uc.onclick = () => answered ? showCard() : noWallet("");   // works while the wallet is still loading
      /* Stripe says which wallets this phone can use, in either event (newer Stripe uses the second). */
      const answer = (pm) => {
        if (answered || pm === undefined) return;
        /* Only this wallet counts: Stripe also reports Link, which Campa turns off. */
        const v = pm && pm[wname === "Apple Pay" ? "applePay" : "googlePay"];
        const any = v === true || !!(v && v.available);
        if (!any) return noWallet(`${wname} isn't set up on this phone, so pay by card here.`);
        answered = true;
        const wl = document.getElementById("lpWalletLoad"); if (wl) wl.remove();
        const w = document.getElementById("lpExpressIn"); if (w) { w.classList.remove("cwait"); w.classList.add("cin"); }
        /* Stripe can say a wallet is ready and then never draw its button. If none shows in 5 seconds, go to the card form. */
        setTimeout(() => {
          const w2 = document.getElementById("lpExpressIn");
          if (!w2 || !mineIn || !mineIn.isConnected || !L.card.live || L.card.paying || w2.getBoundingClientRect().height >= 30) return;
          const x = document.getElementById("lpExpress"); if (x) x.hidden = true; showCard(); toast(`${wname} didn't load, so pay by card here.`, "warn");
        }, 5000);
      };
      express.on("availablepaymentmethodschange", (ev) => answer(ev ? ev.paymentMethods : undefined));
      express.on("ready", (ev) => answer(ev ? ev.availablePaymentMethods : undefined));
      express.on("loaderror", () => noWallet(`${wname} didn't load, so pay by card here.`));
      express.on("confirm", (ev) => pay(ev));
      express.mount("#lpExpressIn");
      // Never leave someone waiting with nothing to press.
      const mineIn = document.getElementById("lpExpressIn");
      /* Slow connections get longer (30 seconds), with a note at 10, and Pay by card instead is there all along. */
      setTimeout(() => { const wl = document.getElementById("lpWalletLoad"); if (!answered && wl) { const t = wl.querySelector(".lpload span:last-child"); if (t) t.textContent = `Still loading ${wname}. A slow connection can take a little longer.`; } }, 10000);
      setTimeout(() => { if (!answered && mineIn && mineIn.isConnected && L.card.live && !L.card.paying) noWallet(`${wname} didn't load, so pay by card here.`); }, 30000);
    }
    const card = elements.create("payment", {
      layout: { type: "tabs" },
      wallets: { applePay: "never", googlePay: "never", link: "never" },
      paymentMethodOrder: ["card"],
      business: { name: "Campa" },   // card money is paid to Campa, never the host (DECISIONS, 22 Dec 2026)
      terms: { card: "never" },      // no Stripe small print jumping in when Save this card is ticked (BACKLOG 496)
      /* Stripe guesses the country and sometimes says United Kingdom, which then asks for a postcode. */
      /* No Country box (Joseph Spanti, 21 Dec 2026): Stripe guessed it from the internet connection, and a wrong guess
         asked for a postcode. Stripe reads where a card is from by its number. pay() sends Australia instead. */
      fields: { billingDetails: { address: { country: "never", postalCode: "never" } } },
    });
    /* Stripe says ready just before its boxes fade in, so the outline stays a moment longer. */
    /* The wheel stays until the boxes are really drawn (Joseph, 29 Dec 2026): on a first visit Stripe said ready while its
       frame was still 2 pixels tall, so the wheel went and the space sat blank for seconds. Its frame grows to full
       height once the boxes are drawn. After 20 seconds the form shows whatever happens, so nobody waits for ever. */
    card.on("ready", () => {
      const t0 = Date.now();
      const tick = () => {
        if (!go.isConnected || L.card.leaving) return;
        const fr = document.querySelector("#lpCardIn iframe");
        if ((fr && fr.getBoundingClientRect().height >= 100) || Date.now() - t0 > 20000)
          setTimeout(() => { if (go.isConnected && !L.card.leaving) { formShown(); L.card.ready = true; if (!L.card.saving) go.disabled = false; } }, 550);
        else setTimeout(tick, 150);
      };
      tick();
    });
    card.on("change", () => { er.hidden = true; });
    /* Save this card for next time starts off (Joseph Spanti, 1 Jan 2027). Ticking it tells the payment to keep the card
       with Stripe, straight away, so Pay has nothing to wait for. */
    let saveReq = Promise.resolve();
    const sv = document.getElementById("lpSave");
    if (sv) sv.onchange = () => {
      const want = sv.checked; L.card.saving = true; go.disabled = true;
      saveReq = fn("pay-for-game", { game_id: GID, set_save: true, save_card: want })
        .then(() => elements.fetchUpdates().catch(() => {}), (e) => { sv.checked = !want; showErr(word(e)); })
        .finally(() => { L.card.saving = false; if (L.card.ready && !L.card.paying && !L.card.done) go.disabled = false; });
    };
    card.on("loaderror", () => { const k = document.getElementById("lpSkel"); if (k) k.remove(); showErr("Couldn't load the card form. Check your connection and try again."); });
    card.mount("#lpCardIn");

    /* ev is the wallet's confirm event: Google Pay and Apple Pay wait for an answer, so every way out answers it. */
    async function pay(ev) {
      const w = !!(ev && typeof ev.paymentFailed === "function");
      const fail = () => { if (w) { try { ev.paymentFailed({ reason: "fail" }); } catch (e) {} } };
      if (L.card.paying || L.card.done) { fail(); return; }
      const els = w && wElements ? wElements : elements;
      L.card.paying = true; er.hidden = true;
      go.disabled = true; go.textContent = "Paying…"; if (x) x.disabled = true;
      const back = document.getElementById("payBack"); if (back) back.disabled = true;
      let res;
      try {
        if (!w) await saveReq;
        /* Stripe needs the form submitted first, or it refuses every payment (Joseph Spanti, 21 Dec 2026). */
        const sub = await els.submit();
        const ret = `${location.origin}${location.pathname}?game=${GID}&paid=1`;
        res = sub && sub.error ? { error: sub.error } : await stripe.confirmPayment({
          elements: els, clientSecret: out.client_secret, redirect: "if_required",
          /* The wallet sends its own billing details; the card form has no Country box, so Australia goes with it. */
          confirmParams: w ? { return_url: ret } : { return_url: ret,
            payment_method_data: { billing_details: { address: { country: "AU", postal_code: "" } } } },
        });
      } catch (e) { console.error("Card payment:", e && e.message); res = { error: { message: word(e) } }; }
      if (res.error) {
        fail();
        L.card.paying = false; if (x) x.disabled = false; if (back) back.disabled = false;
        go.disabled = false; go.textContent = `Pay ${money(amt / 100)} and join`;
        showErr(res.error.type === "validation_error" ? "Check the card details above." : (res.error.message || WORDS.generic));
        return;
      }
      L.card.done = true; L.card.live = false;
      if (!w) { Cards.setLast("card"); if (sv && sv.checked) cardCache = null; }   // a newly saved card shows next time
      go.textContent = "Confirming your spot…";
      let ok = false;
      for (let i = 0; i < 6 && !ok; i++) {
        try { ok = !!(await fn("pay-for-game", { game_id: GID, verify: true })).paid; } catch (e) {}
        if (!ok) await sleep(1500);
      }
      L.card.paying = false; if (x) x.disabled = false;
      closePay(); await wait("Updating the game", settle);
      try { replyFx("in"); } catch (e) {}
      toast(ok ? "Paid. You're going. Your receipt is in your email." : "Payment received. Your spot will show as paid shortly.");
    }
    go.onclick = () => pay();
  }


  /* ------------------------------------------------------------- Courts (15 Dec 2026)
     The host builds a court draw by level, then Share courts locks it and tells everyone
     going. Until then players see "Courts coming soon". Draws are saved by user id, so
     each phone shows its own name as You. Hosts and co-hosts also get See more: every
     player's level, payment, check-in and note. */
  const going = () => list.filter((b) => b.status === "in" || holding(b));
  const lvNum = (s) => { const i = (typeof LEVELS !== "undefined" ? LEVELS : []).indexOf(s); return i >= 0 ? i + 1 : 3; };
  const lvName = (s) => s || "Level not set";
  const nmOf = (id) => { const b = list.find((x) => x.user_id === id); return b ? b._n : "Player"; };
  const draftKey = () => "campaCourtDraft:" + GID;
  try { courtDraft = JSON.parse(localStorage.getItem(draftKey()) || "null"); } catch (e) { courtDraft = null; }
  function buildDraw(shuffle) {
    const ids = going().map((b) => b.user_id), keep = {};
    ids.forEach((id) => { const b = list.find((x) => x.user_id === id); keep[id] = LEVEL[id]; LEVEL[id] = lvNum(b && b.profiles && b.profiles.tennis_level) + (shuffle ? Math.random() * 0.9 : 0); });
    const pl = planTeams({ id: "draw", sport: "tennis", in: ids, night: (agNow() || {}).night });
    ids.forEach((id) => { if (keep[id] === undefined) delete LEVEL[id]; else LEVEL[id] = keep[id]; });
    return { rounds: pl.rounds, bench: pl.bench, built: new Date().toISOString() };
  }
  const shared = () => !!(row && row.courts_shared_at && row.court_draw);
  /* Hosts work on their own copy. Once courts are shared, edits stay with the host until
     Share changes, so players keep seeing the last shared courts (MAIN 7.29). A copy made
     before the latest share is replaced by what was shared. */
  const sameDraw = (a, b) => !!a && !!b && JSON.stringify([a.rounds, a.bench || []]) === JSON.stringify([b.rounds, b.bench || []]);
  const saveDraft = () => { try { localStorage.setItem(draftKey(), JSON.stringify(courtDraft)); } catch (e) {} };
  const agNow = () => games.find((x) => x.id === APP_ID);
  /* The server's poll in the shape the game page draws: each option lists who picked it, "You" for your own pick.
     When the host hides who voted, the other picks are blank stand-ins, so the totals still count right. */
  function pollFrom(p) {
    if (!p || !Array.isArray(p.options) || p.options.length < 2) return null;
    const mine = new Set((p.mine || []).map(Number)), names = Array.isArray(p.names) ? p.names : null;
    const opts = p.options.map((t, i) => {
      const by = mine.has(i) ? ["You"] : [];
      if (p.show && names) (names[i] || []).forEach((n) => by.push(safe(n) || "Player"));
      else for (let k = by.length; k < (+(p.counts || [])[i] || 0); k++) by.push(`\u2063${i}.${k}`);
      return { t: safe(t), by };
    });
    let closes = null;
    if (p.closes_at) {
      const c = new Date(p.closes_at), tz = { timeZone: "Australia/Brisbane" };
      const wd = c.toLocaleDateString("en-AU", Object.assign({ weekday: "short" }, tz));
      const hm = c.toLocaleTimeString("en-AU", Object.assign({ hour: "numeric", minute: "2-digit", hour12: true }, tz)).replace(/\s/g, "").toLowerCase();
      closes = `${wd} ${hm}`;
    }
    return { q: safe(p.question), opts, multi: !!p.multi, show: !!p.show, closes, voters: +p.voters || 0, live: true };
  }
  /* 5:00pm Brisbane time (no daylight saving, so +10:00) the day before the game starts. */
  function pollCloses() {
    if (!row || !row.starts_at) return null;
    const b = new Date(new Date(row.starts_at).getTime() + 10 * 36e5);
    return new Date(Date.UTC(b.getUTCFullYear(), b.getUTCMonth(), b.getUTCDate() - 1, 7, 0)).toISOString();
  }
  L.pollLive = (g) => !!(g && g.id === APP_ID && loaded && pollsOn);
  L.pollSave = async (g, f) => {
    if (!L.pollLive(g)) return;
    const ok = await act(() => db.rpc("host_set_poll", { p_game: GID, p_question: f.q, p_options: f.opts, p_multi: !!f.multi, p_show: !!f.show, p_closes: f.close ? pollCloses() : null }),
      f.had ? "Poll updated." : "Poll posted. Players can vote on the game page.", undefined, f.had ? "Saving the poll" : "Posting the poll");
    if (ok) closeShare();
  };
  L.pollRemove = (g) => { if (L.pollLive(g)) act(() => db.rpc("host_remove_poll", { p_game: GID }), "Poll removed.", undefined, "Removing the poll"); };
  /* A vote shows straight away, then the server's answer replaces it. */
  L.pollVote = async (g, i) => {
    const P = g.poll; if (!P || !L.pollLive(g)) return;
    const was = P.opts.some((o) => o.by.includes("You")), o = P.opts[i]; if (!o) return;
    const had = o.by.includes("You");
    if (!P.multi) P.opts.forEach((x) => { x.by = x.by.filter((n) => n !== "You"); });
    if (had) o.by = o.by.filter((n) => n !== "You"); else o.by.unshift("You");
    const now = P.opts.some((x) => x.by.includes("You")); P.voters += (now ? 1 : 0) - (was ? 1 : 0);
    if (typeof haptic === "function") haptic("tap");
    renderDetail();
    try { await waitForSync(); const { error } = await db.rpc("vote_poll", { p_game: GID, p_option: i }); if (error) throw error; }
    catch (e) { toast(word(e), "warn"); }
    await settle();
  };
  /* Courts open for the host by themselves once 4 are in, and the host's moves stay when someone joins or drops out
     (Joseph Spanti, 21 Dec 2026). `auto` marks a draft the host hasn't touched: that one is simply balanced again.
     Only runs on a list that has really loaded, so a dropped connection can never empty a host's courts. */
  function keepDraft() {
    const ag = agNow(); if (!isHostLive || !loaded || !row || row.cancelled || !ag || hasEnded(ag) || window.__liveCourtEdit === APP_ID) return;
    const ids = going().map((b) => b.user_id), n = ids.length;
    if (!courtDraft) { if (n >= 4) { courtDraft = Object.assign(buildDraw(false), { auto: true, base: null }); saveDraft(); } return; }
    /* The number of rounds changed in Edit game (How the night runs, 22 Dec 2026): start the courts again by level. */
    if (typeof nightRounds === "function" && courtDraft.rounds && courtDraft.rounds.length !== nightRounds(ag) && n >= 4) { courtDraft = Object.assign(buildDraw(false), { auto: true, base: null }); saveDraft(); return; }
    if (!n || (n < 4 && !shared())) return;
    const key = [...ids].sort().join("|"), rk = (cs, ri) => [...cs.flatMap((c) => [...(c.A || []), ...(c.B || [])]), ...((courtDraft.bench || [])[ri] || [])].sort().join("|");
    if (courtDraft.rounds.length && courtDraft.rounds.every((cs, ri) => rk(cs, ri) === key)) return;
    if (courtDraft.auto && !shared()) courtDraft = Object.assign(buildDraw(false), { auto: true, base: null });
    else fitPlan(courtDraft, ids, 4, lvOfId);
    saveDraft();
  }
  /* New tag: kept on this phone by player, so it shows until the host has seen that player once, then never again. */
  const seenKey = () => "campaCourtSeen:" + GID;
  const seenIds = () => { try { const a = JSON.parse(localStorage.getItem(seenKey()) || "null"); return Array.isArray(a) ? a : null; } catch (e) { return null; } };
  let newShow = null;
  function newIds() {
    const ids = going().map((b) => b.user_id), v = (agNow() || {})._cvisit || 0;
    let seen = seenIds(); if (!seen) { seen = ids; try { localStorage.setItem(seenKey(), JSON.stringify(ids)); } catch (e) {} }
    if (!newShow || newShow.gid !== GID || newShow.v !== v) newShow = { gid: GID, v, ids: new Set() };
    ids.forEach((id) => { if (id !== who.id && !seen.includes(id)) newShow.ids.add(id); });
    return newShow.ids;
  }
  function markSeen() { const a = new Set(seenIds() || []); going().forEach((b) => a.add(b.user_id)); try { localStorage.setItem(seenKey(), JSON.stringify([...a])); } catch (e) {} }
  window.__liveCourtNews = (g) => g && g.id === APP_ID && loaded && isHostLive ? new Set([...newIds()].map(nmOf)) : null;
  window.__liveCourtSeen = (g) => { if (!g || g.id !== APP_ID || !isHostLive) return false; markSeen(); return true; };
  function hostDraft() {
    if (shared() && (!courtDraft || courtDraft.base !== row.courts_shared_at)) {
      courtDraft = { rounds: JSON.parse(JSON.stringify(row.court_draw.rounds)), bench: JSON.parse(JSON.stringify(row.court_draw.bench || [])), base: row.courts_shared_at };
      saveDraft();
    }
    keepDraft();
    return courtDraft;
  }
  const drawNow = () => isHostLive ? hostDraft() : (shared() ? row.court_draw : null);
  const changedSinceShare = () => shared() && !!courtDraft && !sameDraw(courtDraft, row.court_draw);
  let courtEditing = false, swapPick = null, seeRound = 0;
  /* The two players just swapped stay light green until the next tap (Joseph Spanti, 23 Dec 2026). */
  let swapLit = new Set();
  /* The app's own court map reads teamPlan; give it the draw in on-screen names. */
  function applyDraw(ag) {
    /* Never swap the courts out from under someone: the live game being edited, or a test game that's open. */
    if (window.__liveCourtEdit === APP_ID) return;
    if (typeof teamPlan !== "undefined" && teamPlan && teamPlan.gid !== APP_ID) { if (typeof current !== "undefined" && current && current.id === teamPlan.gid) return; const o = games.find((x) => x.id === teamPlan.gid); if (o) o.draftPlan = teamPlan; }
    const d = drawNow();
    if (!d || !Array.isArray(d.rounds)) { if (typeof teamPlan !== "undefined" && teamPlan && teamPlan.gid === APP_ID) teamPlan = null; return; }
    const N = (a) => (a || []).map(nmOf);
    teamPlan = { gid: APP_ID, roster: [...ag.in].sort().join("|"), rounds: d.rounds.map((cs) => cs.map((c) => ({ A: N(c.A), B: N(c.B) }))),
      bench: (d.bench || []).map(N), per: 4, spare: 0, edited: true };
  }
  function courtLines(d, ri, mineOnly, edit) {
    const cs = (d.rounds[ri] || []), meId = who && who.id;
    /* Edit courts (MAIN 7.29): tap one player, then another in the same round, to swap them,
       including with someone sitting out. */
    const pl = (id, ci, sd, k) => edit ? `<button type="button" class="lcpl${swapPick === `${ri}|${ci}|${sd}|${k}` ? " sel" : ""}${swapLit.has(`${ri}|${ci}|${sd}|${k}`) ? " lit" : ""}" data-sw="${ri}|${ci}|${sd}|${k}">${esc(nmOf(id))}</button>` : esc(nmOf(id));
    const side = (a, ci, sd) => (a || []).length ? (a || []).map((id, k) => pl(id, ci, sd, k)).join(edit ? "" : " & ") : "–";
    const bn = (d.bench || [])[ri] || [];
    return cs.map((c, ci) => {
      const me = [...(c.A || []), ...(c.B || [])].includes(meId);
      if (mineOnly && !me) return "";
      return `<div class="lcrow${me ? " me" : ""}${edit ? " edit" : ""}"><span class="lcnum">${ci + 1}</span><span class="lcnames">${side(c.A, ci, "A")} <i>v</i> ${side(c.B, ci, "B")}</span></div>`;
    }).join("") + (bn.length ? `<div class="lcrow bench${edit ? " edit" : ""}"><span class="lcnum">–</span><span class="lcnames">Sitting out: ${edit ? bn.map((id, k) => pl(id, -1, "bench", k)).join("") : esc(bn.map(nmOf).join(", "))}</span></div>` : "");
  }
  function swapPlayers(a, b) {
    const d = courtDraft, ref = (k) => { const [ri, ci, sd, i] = k.split("|"); const arr = sd === "bench" ? d.bench[+ri] : d.rounds[+ri][+ci][sd]; return [arr, +i, +ri]; };
    const [x, i, r1] = ref(a), [y, j, r2] = ref(b);
    if (r1 !== r2) { toast("Swap players within the same round."); return; }
    [x[i], y[j]] = [y[j], x[i]];
    try { localStorage.setItem(draftKey(), JSON.stringify(d)); } catch (e) {}
  }
  /* Courts the MAIN way (Joseph, 17 Dec 2026): a round switch, each court as a card with the
     two sides and their levels, your own court open and the rest folded away, then who's
     sitting out. Hosts change them on MAIN's Edit courts screen, with Ask Campa. */
  let viewRound = 0, viewMatch = 0;
  const lvOfId = (id) => { const b = list.find((x) => x.user_id === id); return lvNum(b && b.profiles && b.profiles.tennis_level); };
  function teamsBlock(d, ag, host) {
    const meId = who && who.id, rounds = d.rounds || [];
    if (viewRound >= rounds.length) viewRound = 0;
    const rt = (ri) => { try { return roundTime(ag, ri); } catch (e) { return ""; } };
    const cname = (ci) => { try { return courtName(ag, ci); } catch (e) { return "Court " + (ci + 1); } };
    const fresh = host ? newIds() : new Set();
    const chip = (id) => `<span class="plr${id === meId ? " me" : ""}">${courtFace(nmOf(id))}<span class="pn">${esc(nmOf(id))}</span><i>${lvOfId(id)}</i>${fresh.has(id) ? NEWTAG : ""}</span>`;
    const side = (a) => `<div class="side">${(a || []).map(chip).join("")}${host ? '<span class="plrgap">Open spot</span>'.repeat(Math.max(0, 2 - (a || []).length)) : ""}</div>`;
    const sum = (a) => (a || []).reduce((t, id) => t + lvOfId(id), 0);
    let h = `<div class="teams lteams">`;
    if (rounds.length > 1) h += `<div class="rseg" role="tablist" aria-label="Rounds">${rounds.map((_, ri) => `<button type="button" role="tab" data-lround="${ri}" aria-selected="${ri === viewRound}">Round ${ri + 1}<small>${rt(ri)}</small></button>`).join("")}</div>`;
    /* Wednesday's Round 1: three matches with the same partner (Joseph Spanti, 22 Dec 2026). */
    const mn = typeof matchesIn === "function" ? matchesIn(ag, viewRound) : 1, pr = mn > 1;
    if (viewMatch >= mn) viewMatch = 0;
    if (pr) h += `<div class="rseg mseg" role="tablist" aria-label="Matches in Round ${viewRound + 1}">${Array.from({ length: mn }, (_, m) => `<button type="button" role="tab" data-lmatch="${m}" aria-selected="${m === viewMatch}">Match ${m + 1}<small>${(() => { try { return matchTime(ag, viewRound, m); } catch (e) { return ""; } })()}</small></button>`).join("")}</div>`;
    const cs = pr ? matchCourts(ag, viewRound, rounds[viewRound] || [], viewMatch) : (rounds[viewRound] || []);
    const myCi = host ? -1 : cs.findIndex((c) => [...(c.A || []), ...(c.B || [])].includes(meId));
    let lead = "", more = "";
    cs.forEach((c, ci) => {
      const body = `<div class="court${ci === myCi ? " mine" : ""}"><div class="courthd"><b>${esc(cname(ci))}${ci === myCi ? " · You" : ""}</b><span>Levels ${sum(c.A)} v ${sum(c.B)}</span></div>
        <div class="courtgrid">${CTL("tennis")}${side(c.A)}${side(c.B)}</div></div>`;
      /* Hosts see every court (Joseph Spanti, 24 Dec 2026). Players see their own, or the first. */
      if (host || ci === myCi || (myCi < 0 && ci < 1)) lead += body; else more += body;
    });
    h += lead;
    if (more) { const n = cs.length - 1; const w = n === 1 ? "court" : "courts"; h += `<details class="morecourts"><summary><span class="mcmore">See ${n} more ${w}</span><span class="mcless">Hide ${n} ${w}</span><svg class="i sm mcchev" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary>${more}</details>`; }
    const bn = (d.bench || [])[viewRound] || [];
    /* Nobody can move players here, so an empty bench isn't shown (Joseph, 18 Dec 2026). */
    if (bn.length) h += `<div class="bench"><p class="courtlab">Sitting out this round${bn.length > 1 ? ", in order" : ""}</p><div class="benchrow">${bn.length ? bn.map(chip).join("") : '<span class="benchnil">Everybody is on</span>'}</div></div>`;
    if (!host && myCi < 0 && bn.includes(meId)) h += `<p class="rule">You sit out this round. You're first on next round.</p>`;
    h += `<p class="rule">${pr ? esc(nightRule(ag, viewRound)) : "Partners rotate each round, so nobody plays with the same partner twice."}</p></div>`;
    return h;
  }
  /* Edit courts opens MAIN's screen: Ask Campa, drag or tap to swap, Undo, Cancel or Save.
     Saving keeps the change as the host's draft; players see it once it's shared. */
  let lvKeep = null;
  function enterCourtEdit() {
    const ag = games.find((x) => x.id === APP_ID); if (!ag) return;
    const d = courtDraft || buildDraw(false);
    courtDraft = d; courtDraft.base = courtDraft.base === undefined ? (row.courts_shared_at || null) : courtDraft.base;
    lvKeep = {}; going().forEach((b) => { const n = nmOf(b.user_id); lvKeep[n] = LEVEL[n]; LEVEL[n] = lvOfId(b.user_id); });
    const N = (a) => (a || []).map(nmOf);
    teamPlan = { gid: APP_ID, roster: [...ag.in].sort().join("|"), rounds: d.rounds.map((cs) => cs.map((c) => ({ A: N(c.A), B: N(c.B) }))), bench: (d.bench || []).map(N), per: 4, spare: 0, edited: !d.auto };
    teamRound = viewRound; teamEdit = false; window.__liveCourtEdit = APP_ID; document.body.classList.add("liveedit");
    current = ag; push({ type: "editcourts" });
  }
  function endCourtEdit() {
    if (lvKeep) { Object.entries(lvKeep).forEach(([n, v]) => { if (v === undefined) delete LEVEL[n]; else LEVEL[n] = v; }); lvKeep = null; }
    window.__liveCourtEdit = null; document.body.classList.remove("liveedit");
  }
  window.__onCourtEditEnd = function (g, save) {
    if (!g || g.id !== APP_ID || window.__liveCourtEdit !== APP_ID) return false;
    if (save && teamPlan) {
      const was = courtDraft, idOf = {}; list.forEach((b) => { idOf[nmOf(b.user_id)] = b.user_id; });
      const I = (a) => (a || []).map((n) => idOf[n]).filter(Boolean);
      courtDraft = { rounds: teamPlan.rounds.map((cs) => cs.map((c) => ({ A: I(c.A), B: I(c.B) }))), bench: (teamPlan.bench || []).map(I), base: row.courts_shared_at || null };
      if (was && was.auto && sameDraw(was, courtDraft)) courtDraft.auto = true;
      saveDraft();
    }
    endCourtEdit();
    setTimeout(() => { try { renderDetail(); } catch (e) {} if (save) toast(changedSinceShare() ? "Saved. Players still see the old courts until you share the changes." : shared() ? "No changes to share." : "Saved. Share the courts when you're ready."); }, 380);
    return true;
  };
  /* Hosts see Manage game first, then the Courts line and title with the courts box, the same order as the TEST games (Joseph Spanti, 23 Dec 2026). */
  function courtsUnderManage() {
    const lh = document.getElementById("liveHost"), lc = document.getElementById("liveCourts");
    if (lh && lc && lh.parentNode === lc.parentNode && isHostLive) lh.after(lc);
  }
  /* Players by court (Joseph Spanti, 24 Dec 2026, option B): grouped by court for the round picked, then
     Sitting out, then anyone going who isn't on the courts yet. Each row has the level, payment, any note,
     a Check in button that presses in, and the three-dot menu (Remove from game is in there). */
  function byCourtHTML() {
    const ag = games.find((x) => x.id === APP_ID); if (ag) applyDraw(ag);
    const d = !shared() && going().length < 4 ? null : drawNow();
    const rt = (ri) => { try { return roundTime(ag, ri); } catch (e) { return ""; } };
    const rows = playerRows || [], byId = {}; rows.forEach((r) => byId[r.user_id] = r);
    const hostIds = new Set([row.host_id, ...hostsList.map((x) => x.user_id)]);
    const ini = (t) => esc(String(t || "?").replace(/[^A-Za-z]/g, "").slice(0, 2).toUpperCase() || "?");
    const TICK = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
    const prow = (id) => { const r = byId[id]; if (!r) return ""; const nm = nmOf(id), host = hostIds.has(r.user_id);
      const m = r.pay_method === "card" ? "Card" : r.pay_method === "credit" ? "Credit" : r.pay_method === "free" ? "Free" : "PayID";
      const pay = hostFree(r, row) ? "Host, free" : r.paid ? `Paid · ${m}` : host ? "Host" : r.pay_method === "payid" ? "To check · PayID" : `Paying · ${m}`;
      const on = !!r.checked_in;
      return hmPlayer({ st: "all", name: nm, open: host ? "" : `data-lckeb="${r.booking_id}"`, keb: !host,
        face: `<span class="lhav">${ini(r.first_name ? r.first_name + (r.last_name || "") : nm)}</span>`,
        sub: `${esc(lvName(r.tennis_level))} · <span class="nw">${pay}</span>`,
        btn: `<button type="button" class="btn btn-sm hmok lcchk2${on ? " paidon" : ""}" data-lcchk="${r.booking_id}" data-to="${!on}" data-n="${esc(nm)}" aria-pressed="${on}" aria-label="${esc(nm)} ${on ? "is here. Tap to undo check-in" : "check in"}">${on ? TICK + "Here" : "Check in"}</button>`,
        after: (host ? '<span class="lcgap" aria-hidden="true"></span>' : "") + (r.note ? `<p class="hmpnote">“${esc(r.note)}”</p>` : "") }); };
    const box = (ids) => `<div class="hmbox hmlist">${ids.map(prow).join("")}</div>`;
    let body = '<p class="hmlead">Level, payment, check-in and notes for each court. Only you and your co-hosts see this.</p>';
    if (d && d.rounds.length) {
      if (seeRound >= d.rounds.length) seeRound = 0;
      const placed = new Set();
      if (d.rounds.length > 1) body += `<div class="hmseg" role="group" aria-label="Round">${d.rounds.map((_, ri) => `<button type="button" data-seer="${ri}" aria-pressed="${ri === seeRound}">Round ${ri + 1}</button>`).join("")}</div>`;
      (d.rounds[seeRound] || []).forEach((c, ci) => { const ids = [...(c.A || []), ...(c.B || [])]; ids.forEach((x) => placed.add(x));
        body += `<h3 class="hmsec">Court ${ci + 1} · Round ${seeRound + 1}${rt(seeRound) ? " · " + esc(rt(seeRound)) : ""}</h3>` + box(ids); });
      const bn = (d.bench || [])[seeRound] || []; bn.forEach((x) => placed.add(x));
      if (bn.length) body += `<h3 class="hmsec">Sitting out</h3>` + box(bn);
      const rest = rows.filter((r) => !placed.has(r.user_id)).map((r) => r.user_id);
      if (rest.length) body += `<h3 class="hmsec">Not on the courts yet</h3><p class="hmlead">Joined after the courts were made.</p>` + box(rest);
    } else body += rows.length ? box(rows.map((r) => r.user_id)) : '<p class="hmnone">Nobody is going yet.</p>';
    return body;
  }
  /* Check in presses in, and the message offers Undo for 5 seconds (Undo rule, 24 Dec 2026). */
  async function setHere(id, on, name, el, quiet) {
    const msg = quiet ? "Undone." : on ? `${String(name || "They").replace(/\.$/, "")} checked in.` : "Check-in removed.";
    const ok = await act(() => db.rpc("host_set_checked_in", { p_booking: id, p_on: on }), msg, undefined, "Saving", el);
    if (ok && !quiet && typeof toastUndo === "function") toastUndo(msg, () => setHere(id, !on, name, null, true));
  }
  function openByCourt() {
    const html = byCourtHTML(), cur = document.querySelector('#shareBody .hmsheet[data-hmk="bycourt"]');
    if (cur && hmSheetOpen("bycourt") && cur.dataset.src === html) return;
    hmSheet("bycourt", "Players by court", html, (root) => {
      root.querySelectorAll("[data-seer]").forEach((x) => x.onclick = () => { seeRound = +x.dataset.seer; openByCourt(); });
      root.querySelectorAll("[data-lcchk]").forEach((x) => x.onclick = () => setHere(x.dataset.lcchk, x.dataset.to === "true", x.dataset.n, x));
      root.querySelectorAll("[data-lckeb]").forEach((x) => x.onclick = () => playerMenu(list.find((y) => String(y.id) === x.dataset.lckeb)));
    });
    const n = document.querySelector('#shareBody .hmsheet[data-hmk="bycourt"]'); if (n) n.dataset.src = html;
  }
  function courtsPanel() {
    const d0 = document.getElementById("detail"); if (!d0) return;
    const old = document.getElementById("liveCourts"); if (old) old.remove();
    if (row.cancelled) return;
    const mine = list.find((b) => b.user_id === who.id), imIn = mine && (mine.status === "in" || holding(mine));
    if (!isHostLive && !imIn) return;
    const ag = games.find((x) => x.id === APP_ID); applyDraw(ag);
    const sh = shared(), d = isHostLive && !sh && going().length < 4 ? null : drawNow(), ico = (p) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
    const COURT = ico('<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 12h16"/><path d="M12 3v18"/>');
    const SPARKI = ico('<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/>');
    const rt = (ri) => { try { return roundTime(ag, ri); } catch (e) { return ""; } };
    let h = `<div class="drule"></div><h2 class="dsec">Courts</h2>`;
    if (!isHostLive) {
      if (!sh) h += `<div class="lccard"><span class="lcic">${COURT}</span><div class="main"><b>Courts coming soon</b><span>The host is still setting the courts. You’ll get an alert with your court and who you’re playing with.</span></div></div>`;
      else {
        h += teamsBlock(d, ag, false);
        h += `<button type="button" class="btn btn-secondary btn-block" id="lcMap" style="margin-top:12px">Court map</button>`;
      }
      /* The old Note to the host card is gone: Send note to host in Let the host know replaces it. Notes already saved still show to hosts (Joseph, 24 Dec 2026). */
    } else {
      const n = going().length, chg = changedSinceShare();
      const TICK = ico('<path d="M20 6 9 17l-5-5"/>');
      if (sh && !chg) h += `<div class="lcstatus"><span class="lcbadge">${TICK}Shared with everyone playing</span></div>`;
      else if (chg) h += `<div class="lcwarn">The courts have changed since you shared them. Players still see the old courts until you share the changes.</div>`;
      else if (d) h += `<div class="lcstatus"><span>Only you can see these until you share them.</span></div>`;
      if (d) h += teamsBlock(d, ag, true);
      else h += `<div class="lccard"><span class="lcic">${COURT}</span><div class="main"><b>No courts yet</b><span>${n >= 4 ? "This game is over." : `${n} of 4 players going. Courts show here once 4 are in, already sorted by level.`}</span></div></div>`;
      h += `<div class="lcbtns">`;
      /* One row of round buttons, as on the TEST games: Edit courts, Court map, then Share on the right in the dark
         circle until the courts are shared, and again when they change. Rebuild by level sits below only once the host
         has moved someone (Joseph Spanti, 23 Dec 2026, option A). */
      if (d) {
        const ci = (p) => `<i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg></i>`;
        const cb = (id, cls, p, label) => `<button type="button" class="cbb${cls}" id="${id}">${ci(p)}<span>${label}</span></button>`;
        h += `<div class="cbrow">`
          + cb("lcEdit", "", '<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/>', "Edit courts")
          + cb("lcMap", "", '<path d="M9 4.5 3.5 6.5v13l5.5-2 6 2 5.5-2v-13l-5.5 2-6-2z"/><path d="M9 4.5v13M15 6.5v13"/>', "Court map")
          + (!sh || chg ? cb("lcShare", " pri", '<path d="M12 15V3.5"/><path d="M7.5 8 12 3.5 16.5 8"/><path d="M5 12.5V19a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19v-6.5"/>', chg && sh ? "Share changes" : "Share courts") : cb("lcShared", " pri done", '<path d="M20 6 9 17l-5-5"/>', "Shared"))
          + `</div>`;
        if (!hasEnded(ag) && !sameDraw(d, buildDraw(false))) h += `<button type="button" class="btn btn-secondary btn-block" id="lcRebuild" style="margin-top:12px">Rebuild by level</button>`;
      }
      h += `</div>`;
      /* Players by court (Joseph Spanti, 24 Dec 2026, option B, replaces the See more box): a Manage-style row
         with no arrow that opens a pop-up, so the page stays short on a 92-player Sunday. */
      h += hmW2Row("data-lcbyc", "users", "Players by court", "Level, payment, check-in and notes");
    }
    const sec = document.createElement("section"); sec.id = "liveCourts"; sec.innerHTML = h;
    const anchor = d0.querySelector("#seeAll") || d0.querySelector(".estate-row");
    if (anchor) anchor.after(sec); else d0.appendChild(sec);
    courtsUnderManage();
    const $ = (id) => document.getElementById(id);
    if ($("lcShared")) $("lcShared").onclick = () => { try { haptic("tap"); } catch (e) {} toast("Already shared. Change the courts with Edit courts to share again."); };
    if ($("lcMap")) $("lcMap").onclick = () => { applyDraw(ag); try { openCourtMap(ag, 0); } catch (e) { console.error(e); } };
    if ($("lcRebuild")) $("lcRebuild").onclick = () => { const was = JSON.stringify(courtDraft); courtDraft = Object.assign(buildDraw(false), { base: row.courts_shared_at || null, auto: !shared() }); saveDraft(); renderDetail();
      const gid = GID; toastUndo("Courts rebuilt by level.", () => { if (GID !== gid) return; courtDraft = JSON.parse(was); saveDraft(); renderDetail(); }); };
    if (isHostLive && d) watchCourts(sec, markSeen);
    if ($("lcShuffle")) $("lcShuffle").onclick = () => { courtDraft = buildDraw(true); courtDraft.base = row.courts_shared_at || null; localStorage.setItem(draftKey(), JSON.stringify(courtDraft)); renderDetail(); toast("Shuffled. Levels stay close on each court."); };
    /* Only players whose court changed hear about it (Joseph, 15 Dec 2026). A player's "court"
       is, for each round, which court they're on, who's with them and who they're against, or
       sitting out. The server works out the same thing and sends the notices. */
    const courtSig = (d, u) => !d || !d.rounds ? "" : d.rounds.map((rnd, ri) => {
      const ci = rnd.findIndex((c) => (c.A || []).includes(u) || (c.B || []).includes(u));
      if (ci < 0) return ((d.bench || [])[ri] || []).includes(u) ? "b" : "-";
      const c = rnd[ci], inA = (c.A || []).includes(u);
      return `${ci + 1}:${[...((inA ? c.A : c.B) || [])].sort().join(",")}/${[...((inA ? c.B : c.A) || [])].sort().join(",")}`;
    }).join("|");
    if ($("lcShare")) $("lcShare").onclick = async () => {
      const again = shared();
      const draw = { rounds: courtDraft.rounds, bench: courtDraft.bench || [] };
      const hs = new Set([row.host_id, ...hostsList.map((x) => x.user_id)]);
      const players = going().filter((b) => !hs.has(b.user_id));
      const told = again ? players.filter((b) => courtSig(row.court_draw, b.user_id) !== courtSig(draw, b.user_id)).length : players.length;
      const who = told === 1 ? "1 player" : `${told} players`;
      const shareMsg = again ? (told ? `The ${who} whose court changed will get a notice.` : "Nobody's court changed, so no one gets a notice.") : `The ${who} going will get a notice.`;
      if (!(await askBox(again ? "Share the changes?" : "Share the courts?", esc(shareMsg), again ? "Share changes" : "Share courts", "Not yet", false))) return;
      try {
        const n = await wait("Sharing the courts", async () => {
          const { data, error } = await db.rpc("host_share_courts", { p_game: GID, p_draw: draw });
          if (error) throw error;
          await settle(); return data;
        });
        const k = typeof n === "number" ? n : told, kw = k === 1 ? "1 player" : `${k} players`;
        toast(again ? (k ? `Changes shared. ${kw} whose court changed ${k === 1 ? "has" : "have"} been told.` : "Changes shared. Nobody's court changed, so no one was told.") : `Courts shared. ${kw} ${k === 1 ? "has" : "have"} been told.`);
      } catch (e) { toast(word(e), "warn"); }
    };
    if ($("lcEdit")) $("lcEdit").onclick = enterCourtEdit;
    sec.querySelectorAll("[data-lround]").forEach((x) => x.onclick = () => { viewRound = +x.dataset.lround; renderDetail(); });
    sec.querySelectorAll("[data-lmatch]").forEach((x) => x.onclick = () => { viewMatch = +x.dataset.lmatch; renderDetail(); });
    if ($("lcDone")) $("lcDone").onclick = () => { courtEditing = false; swapPick = null; swapLit = new Set(); renderDetail(); toast(changedSinceShare() ? "Saved. Players still see the old courts until you share the changes." : shared() ? "No changes." : "Saved. Share the courts when you're ready."); };
    sec.querySelectorAll("[data-sw]").forEach((x) => x.onclick = () => {
      const k = x.dataset.sw;
      if (!swapPick) { swapPick = k; swapLit = new Set(); renderDetail(); return; }
      if (swapPick === k) { swapPick = null; renderDetail(); return; }
      if (swapPick.split("|")[0] === k.split("|")[0]) swapLit = new Set([swapPick, k]);
      swapPlayers(swapPick, k); swapPick = null; renderDetail();
      /* Light green for a moment, then back to white (Joseph Spanti, 24 Dec 2026). */
      if (swapLit.size) { const was = swapLit; setTimeout(() => { if (swapLit !== was) return; swapLit = new Set(); document.querySelectorAll("#liveCourts .lcpl.lit").forEach((x) => { x.classList.add("litfade"); x.classList.remove("lit"); }); }, 600); }
    });
    const byc = sec.querySelector("[data-lcbyc]"); if (byc) byc.onclick = openByCourt;
    /* A Players by court pop-up that's open is redrawn with the new numbers, keeping the round and place. */
    if (isHostLive && hmSheetOpen("bycourt")) openByCourt();
    /* Players get a notice the first time they see newly shared courts. */
    if (!isHostLive && sh) {
      const k = "campaCourtsSeen:" + GID;
      if (localStorage.getItem(k) !== row.courts_shared_at) {
        localStorage.setItem(k, row.courts_shared_at);
        setTimeout(() => toast("Courts are out. Your court is under Courts on this page."), 400);
        const l = document.getElementById("nList");
        if (l && !l.querySelector('[data-courtsout]')) l.insertAdjacentHTML("afterbegin", `<button class="row" data-kind="game" data-open="${APP_ID}" data-courtsout="1" role="status"><div class="sicon">${COURT}</div><div class="main"><b>Courts are out</b><span>${esc(ag.title)} · see your court and who you're playing with</span></div><span class="ntime">now</span><span class="unreaddot" aria-label="Unread"></span></button>`);
      }
    }
  }

  /* ------------------------------------------------------------- Host panel */
  const origDetail = window.renderDetail;
  /* The host's panel is added after the page is drawn, so for a moment the page is shorter. When the game reloaded in
     the background, that threw a host who was reading Payments back up the page (22 Dec 2026). */
  let drawn = null;
  const pageOf = (el) => { for (let e = el; e; e = e.parentElement) if (/auto|scroll/.test(getComputedStyle(e).overflowY)) return e; return null; };
  window.renderDetail = function () {
    const same = typeof current !== "undefined" && current && drawn === current.id, box = same && pageOf(document.getElementById("detail")), was = box ? box.scrollTop : 0;
    /* Opening a different live game switches to it, loads it, then draws it again. */
    if (typeof current !== "undefined" && current && isLiveApp(current.id) && current.id !== APP_ID && !syncingAll) {
      const want = current.id;
      switchTo(want);
      sync().then(() => { if (current && current.id === want && APP_ID === want) window.renderDetail(); }).catch(() => {});
    }
    const r = origDetail.apply(this, arguments);
    try { if (loaded && current && current.id === APP_ID) { courtsPanel(); if (isHostLive) hostPanel(); playerNote(); } } catch (e) { console.error(e); }
    drawn = current ? current.id : null;
    if (box && box.scrollTop !== was) box.scrollTop = was;
    return r;
  };
  /* A player's own credit / refund note when the host cancels. */
  function playerNote() {
    const d = document.getElementById("detail"); if (!d) return;
    const old = document.getElementById("liveNote"); if (old) old.remove();
    const mine = list.find((b) => b.user_id === who.id);
    if (mine && mine.status === "removed") {
      const rs = document.createElement("section"); rs.id = "liveNote";
      rs.innerHTML = `<div class="list"><div class="row"><div class="main"><b>You've been removed from this game</b><span>${esc(hostFirst)} removed you, so you can't rejoin it. Anything you paid is back as Campa credit for your next game.</span></div></div></div>`;
      const an = d.querySelector(".urgent-card"); if (an) an.after(rs); else d.prepend(rs);
      return;
    }
    if (!row.cancelled || !mine || !mine.paid || mine.status === "cancelled") return;
    const fee = cancelFeeOf(mine, row), cashPaid = cashOf(mine, row) + fee;
    const sec = document.createElement("section"); sec.id = "liveNote";
    sec.innerHTML = `<div class="list"><div class="row"><div class="main"><b>${mine.refund_requested ? "Refund asked for" : "Game cancelled. You have credit."}</b><span>${mine.refund_requested
      ? `${esc(hostFirst)} has been told and will refund ${money(cashPaid / 100)} to you.`
      : fee ? `${money((row.price_cents + fee) / 100)} Campa credit is in your account: the ${money(row.price_cents / 100)} game and the ${money(fee / 100)} fee. You can ask for a refund to your card instead.`
      : `${money(row.price_cents / 100)} is back as Campa credit for your next game.`}</span></div></div></div>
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
    /* Who still has to be checked comes first, then card payments under way, then everyone who has paid.
       Within each, the order they joined (Joseph Spanti, 19 Dec 2026, TRIAL). */
    const isFree = (b) => hostFree(b, row);
    const payRank = (b) => b.paid ? 2 : b.pay_method === "payid" ? 0 : 1;
    const rows = going.slice().sort((a, b) => payRank(a) - payRank(b));
    /* Players keeps each row in place while the pop-up is open, so Confirm and Paid can be undone straight away (Joseph Spanti, 24 Dec 2026). */
    const stOf = (b) => isFree(b) ? "free" : b.paid ? "paid" : b.pay_method === "payid" ? "check" : "wait";
    const heldRows = () => { if (typeof hmHold !== "function") return rows;
      const h = hmHold("l" + GID, rows.map((b) => b.id), Object.fromEntries(rows.map((b) => [b.id, stOf(b)])));
      return h.sort(rows, (b) => b.id).map((b) => Object.assign(b, { _fst: h.st(b.id) })); };
    const ready = hostAcct && hostAcct.no_dashboard && hostAcct.charges_enabled;
    const refunds = list.filter((b) => b.refund_requested && !b.refunded_at && b.paid && notMe(b));
    const sec = document.createElement("section");
    sec.id = "liveHost"; sec.className = "livehost";
    const ico = (d) => `<svg class="i" viewBox="0 0 24 24">${d}</svg>`;
    const I = {
      card: ico('<rect width="20" height="14" x="2" y="5" rx="2"/><path d="M2 10h20"/>'),
      payid: ico('<rect width="14" height="20" x="5" y="2" rx="2"/><path d="M12 18h.01"/>'),
      give: ico('<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5"/>'),
      refund: ico('<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>'),
      x: ico('<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>'),
      hosts: ico('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'),
      kebab: ico('<circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/>'),
      search: ico('<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>'),
    };
    const TK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
    const cash = (b) => b.pay_method === "credit" ? 0 : row.price_cents - (b.credit_used_cents || 0);
    /* Hosts playing free take a spot but aren't money: they're left out of the ring, Collected and Paid (BACKLOG 448). */
    const payers = going.filter((b) => !isFree(b)), freeN = going.length - payers.length;
    const paidList = payers.filter((b) => b.paid);
    const collected = paidList.reduce((t, b) => t + cash(b), 0);
    const toCheck = going.filter((b) => !b.paid && b.pay_method === "payid").length;
    const left = Math.max(0, (row.capacity || 0) - going.length);
    const pct = going.length ? Math.round((paidList.length / going.length) * 100) : 0;
    const ini = (n) => esc(String(n || "?").trim().slice(0, 1).toUpperCase());
    const hName = (h) => h.user_id === who.id ? "You" : `${h.first_name || "Host"} ${h.last_name ? h.last_name + "." : ""}`.trim();
    const payee = campaPaysCard ? CAMPA_HOST : hostsList.find((h) => h.is_payee);
    /* One host who isn't you (the Campa admin looking at Cameron's game) is named, never "Just you" (Joseph, 2 Jan 2027). */
    const soleOther = hostsList.length === 1 && hostsList[0].user_id !== who.id ? hName(hostsList[0]) : "";
    const hostsSub = hostsList.length > 1 ? `${hostsList.map(hName).join(", ")} · Players pay ${payee ? (payee.user_id === who.id ? "you" : hName(payee)) : hostFirst}` : soleOther ? `${soleOther} · Players pay ${payee ? (payee.user_id === who.id ? "you" : hName(payee)) : hostFirst}` : "Just you. Add a co-host for when you're away.";
    const cardSub = ready ? "On · paid out Mondays" : hostAcct && hostAcct.no_dashboard && hostAcct.details_submitted ? "Being checked" : "Not set up";
    /* The host area as a short summary (Joseph Spanti, 23 Dec 2026, option D): the money card, Message all players,
       then one Settings-style box. Each row opens a pop-up with everything for that part; a player opens their own. */
    const nm1 = (b) => String(b._n || "").replace(/\.$/, "");
    /* To do's line over refunds says who sends them: Campa sends card refunds, the host sends bank transfer ones
       (real payment run-through, 29 Dec 2026). */
    const todoLead = () => { const c = refunds.filter((b) => b.pay_method === "card").length, t = refunds.length - c;
      return !t ? "Tap Refund and Campa sends it back to their card." : !c ? "Send each one, then mark it."
        : "Tap Refund for card payments. Send bank transfers yourself, then mark them."; };
    const jobs = [];
    refunds.forEach((b) => { const amt = cashOf(b, row) + cancelFeeOf(b, row), card = b.pay_method === "card";
      jobs.push({ short: `Refund ${nm1(b)}`, html: hmJob(I.refund.replace('class="i"', 'class="i srowic"'), `Refund ${esc(b._n || "")} ${money(amt / 100)}`, card ? "Goes back to their card." : "They asked for a refund. Send it by bank transfer, then mark it.",
        `<button type="button" class="btn btn-sm hmok" data-lrefund="${b.id}">${card ? "Refund" : "Mark refunded"}</button>`) }); });
    const checking = going.filter((b) => !b.paid && b.pay_method === "payid" && notMe(b));
    if (checking.length) { const ns = checking.map(nm1), who2 = ns.length > 2 ? `${ns.slice(0, 2).join(", ")} and ${ns.length - 2} more` : ns.join(" and ");
      jobs.push({ short: `${checking.length} transfer${checking.length === 1 ? "" : "s"} to check`, html: hmJob(HM_I.bank, `${checking.length} transfer${checking.length === 1 ? "" : "s"} to check`, `${esc(who2)} paid by PayID. Confirm once it's in your account.`,
        `<button type="button" class="btn btn-secondary btn-sm" data-hmgo="check">Check</button>`) }); }
    const waitN = list.filter((b) => b.status === "waitlist").length;
    /* Needs you lists every job on its own row, refunds first, then each transfer to check (23 Dec 2026). */
    const needRows = [
      ...refunds.map((b) => { const amt = cashOf(b, row) + cancelFeeOf(b, row), card = b.pay_method === "card";
        return hmNeedRow("$", `Refund ${esc(b._n || "")} ${money(amt / 100)}`, card ? "Goes back to their card" : "They asked. Send it, then mark it",
          `<button type="button" class="btn btn-sm hmok" data-lrefund="${b.id}">${card ? "Refund" : "Mark refunded"}</button>`); }),
      ...checking.map((b) => hmNeedRow("$", `${esc(nm1(b))} paid ${money((row.price_cents - (b.credit_used_cents || 0)) / 100)}`,
        b.not_received_at ? `PayID · not received, spot released ${relUntil(new Date(b.not_received_at).getTime() + (row.unpaid_hours || 24) * 36e5)}` : "PayID · check it arrived",
        `<button type="button" class="btn btn-sm hmok" data-lmark="${b.id}" data-to="true">Confirm</button>`)),
    ];
    const payTo = payee ? (payee.user_id === who.id ? "you" : hName(payee)) : hostFirst;
    const ways = [row.accepts_payid && "PayID", row.accepts_card && "card"].filter(Boolean).join(" and ") || "No way to pay chosen yet";
    /* With Campa as Paid to, card money goes to Campa and bank transfers to the main host, so the row says both. */
    const bankName = window.LIVE_PAYEE_NAME === "you" ? "you" : window.LIVE_PAYEE_NAME || hostFirst;
    const paySub = campaPaysCard && row.accepts_card ? (row.accepts_payid ? `Card to Campa · PayID to ${bankName}` : "Card · paid to Campa") : `${ways} · paid to ${payTo}`;
    const polName = { credit: "They get Campa credit", refund: "They get a refund", choice: "Their choice of credit or a refund" }[row.dropout_policy];
    const credTotal = credList.reduce((t, c) => t + (c.balance_cents || 0), 0);
    const credSub = !credList.length ? "Nobody has credit to use" : credList.length === 1 ? `${esc(credList[0].first_name)} ${esc((credList[0].last_name || "").slice(0, 1))}. has ${money(credList[0].balance_cents / 100)} to use` : `${credList.length} players have ${money(credTotal / 100)} to use`;
    const hNames = hostsList.map(hName), hostsLine = hNames.length > 1 ? hNames.slice(0, -1).join(", ") + " and " + hNames[hNames.length - 1] : soleOther || "Just you";
    /* Manage game as a Wise-style summary (Joseph Spanti, 23 Dec 2026, W2). Helpers are in index.html. */
    const owed = payers.reduce((t, b) => t + cash(b), 0), jobsN = refunds.length + checking.length;
    const checkAmt = going.filter((b) => !b.paid && b.pay_method === "payid").reduce((t, b) => t + cash(b), 0);
    const o = { got: collected / 100, owed: owed / 100, paid: paidList.length, inN: payers.length, freeN, toCheck, checkAmt: checkAmt / 100, waitN, left, cap: row.capacity || 0, cancelled: row.cancelled };
    /* V1 with H1 (Joseph Spanti, 23 Dec 2026): each row says only what the summary and stats don't, with an apricot count when it needs you. */
    sec.innerHTML = `${hmW2Top(o)}
      ${hmW2Row(`data-hm="players"${toCheck ? ' data-hmfil="check"' : ""}`, "users", "Players", hmPlayersSub(o), "", toCheck)}
      ${hmW2Row('data-hm="pay"', "bank", "Payments", esc(paySub))}
      ${hmW2Row(`data-hm="${refunds.length ? "todo" : "drop"}"`, "undo", "Drop-outs", `${polName || "Not chosen yet, they get credit"}${refunds.length ? ` · ${refunds.length} refund${refunds.length === 1 ? "" : "s"} to send` : `, up to ${row.credit_cutoff_hours || 24} hours before${row.late_dropout === "none" ? ". After that, no money back" : ""}`}`, "", refunds.length)}
      ${credList.length ? hmW2Row('data-hm="credit"', "gift", "Campa credit", credSub) : ""}
      ${row.cancelled ? "" : hmW2Row(`data-lhost="repeat" role="switch" aria-checked="${!!row.repeat_weekly}"`, "repeat", "Repeat every week", row.repeat_weekly ? "On. Next week’s game opens once this one is over." : "Off", '<span class="lsw" aria-hidden="true"><i></i></span>')}
      ${hmW2Row('data-lhost="hosts"', "host", "Hosts", esc(hostsLine))}
      ${credList.length ? "" : hmDash('data-hm="give"', "gift", "Give someone credit", "Nobody has Campa credit yet")}
      ${hostsList.length > 1 ? "" : hmDash('data-lhost="hosts"', "host", "Add a co-host", "They can confirm payments and edit the game")}
      ${pollsOn && !row.cancelled && !(agNow() || {}).poll ? hmDash('data-lhost="poll"', "poll", "Add a poll", "Ask players a quick question") : ""}
      ${hmTail(o)}
      ${row.cancelled ? '<p class="hint" style="margin:16px 0 0"><b>Game cancelled.</b> Everyone who paid got credit. Anyone can ask for a refund instead.</p>' : '<button type="button" class="hmcx" data-lhost="cancel">Cancel this game</button>'}`;
    d.appendChild(sec);
    courtsUnderManage();
    /* The pop-ups. Each is drawn fresh from the latest data, so a refresh can redraw one that's open. */
    const SHEETS = {
      todo: () => [checking.length && !refunds.length ? "Confirm payments" : "To do", needRows.length ? `<p class="hmlead">${checking.length ? "Confirm each transfer once it's in your account." : todoLead()}</p><div class="hmneed">${needRows.join("")}</div>`
        : '<p class="hmnone">Nothing needs you right now. Refunds people ask for and transfers to check show here.</p>'],
      players: () => ["Players", `${hmTotals([[going.length, "Going", "all"], [paidList.length, "Paid", "paid"], [toCheck, "To check", "check"], [waitN, "Waiting", waitN ? "wl" : ""]])}
        ${going.length >= 10 ? `<label class="search lhsearch">${I.search}<input type="search" class="hmq" placeholder="Search ${going.length} players" aria-label="Search players" autocomplete="off"></label>` : ""}
        ${rows.length ? `<div class="hmbox hmlist">${heldRows().map((b) => {
          const how = b.pay_method === "credit" ? "Campa credit" : b.pay_method === "card" ? "Card" : "PayID";
          const extra = b.credit_used_cents > 0 && b.pay_method !== "credit" ? ` · ${money(b.credit_used_cents / 100)} credit` : "";
          const free = isFree(b), st = free ? "free" : b.paid ? "paid" : b.pay_method === "payid" ? "check" : "wait";
          const word2 = !b.paid && b.pay_method === "payid" && b.not_received_at ? '<em class="ptag bad">Not received</em>' : "";
          return hmPlayer({ st: b._fst || st, name: b._n, open: `data-lkeb="${b.id}"`, face: `<span class="lhav">${ini(b._n)}</span>`, sub: free ? "Host, free" : `${money(row.price_cents / 100)} · ${how}${extra}${word2}`,
            btn: free ? "" : st === "check" && notMe(b) ? `<button type="button" class="btn btn-sm hmok" data-lmark="${b.id}" data-to="true">Confirm</button>` : st === "check" ? "" : b.paid ? (b.pay_method === "payid" ? `<button type="button" class="btn btn-sm hmok paidon" data-lmark="${b.id}" data-to="false" aria-pressed="true" aria-label="${esc(b._n)} has paid. Tap to mark as not paid">${typeof LH_TK === "string" ? LH_TK : ""}Paid</button>` : '<em class="ptag">Paid</em>') : '<em class="ptag chk">Paying</em>', keb: b.user_id !== who.id,
            after: b.not_received_at && !b.paid ? `<p class="lhnr">Their spot is released ${relUntil(new Date(b.not_received_at).getTime() + (row.unpaid_hours || 24) * 36e5)} unless it arrives.</p>` : "" });
        }).join("")}${list.filter((b) => b.status === "waitlist").sort((x, y) => String(x.created_at || "").localeCompare(String(y.created_at || ""))).map((b, i) => hmPlayer({ st: "wl", name: b._n, open: "", face: `<span class="lhav">${ini(b._n)}</span>`, sub: `${wlOrd(i + 1)} on the waitlist`, keb: false })).join("")}<p class="hmnone hidden">No player matches that.</p></div>` : '<p class="hmnone">Nobody has joined yet. Players show here as they join.</p>'}`],
      credit: () => ["Campa credit", credList.length ? `<p class="hmlead">Credit people have to use on a future game.</p><div class="hmbox">${credList.map((c) => `<div class="lhtx"><span class="lhav">${ini(c.first_name)}</span><div class="main"><b>${esc(c.first_name)} ${esc((c.last_name || "").slice(0, 1))}.</b><span>${esc(giftLine(c.user_id))}</span></div><div class="lhright"><b>${money(c.balance_cents / 100)}</b></div></div>`).join("")}</div><p class="hint">To give someone credit, open them in Players.</p>`
        : hmCreditEmpty()],
      pay: () => ["Payments", `<div class="hmbox">
        <button type="button" class="lhset" data-lhost="hosts"><span class="lhic sm">${I.hosts}</span><div class="main"><b>Players pay ${esc(payTo)}</b><span>Hosts and Paid to</span></div>${edBtn()}</button>
        ${adminMe ? `<button type="button" class="lhset" data-lhost="card2"><span class="lhic sm">${I.card}</span><div class="main"><b>Card payments</b><span>${cardSub}</span></div>${edBtn(cardSub === "Not set up" ? "Set up" : "Edit")}</button>`
          : /* Hosts don't set up card payments: card, Apple Pay and Google Pay go through Campa, which pays them their share (24 Dec 2026). */
          `<div class="lhset"><span class="lhic sm">${I.card}</span><div class="main"><b>Card payments</b><span>Through Campa · paid out Mondays</span></div></div>`}
        <button type="button" class="lhset" data-lhost="payid2"><span class="lhic sm">${I.payid}</span><div class="main"><b>Your PayID</b><span class="mono">${hostAcct && hostAcct.payid ? esc(hostAcct.payid) : "Not set"}</span></div>${edBtn(hostAcct && hostAcct.payid ? "Edit" : "Add")}</button>
        ${youGetRow(row.price_cents / 100)}
        </div>${youGetPanel(row.price_cents / 100)}<p class="hint">${row.accepts_payid ? "Bank transfer players stay held until you tap Confirm. " : ""}Card payments are paid out on Mondays. Your PayID is the same for all your games.</p>`],
      drop: () => ["When someone drops out", hmPolicy(row.dropout_policy, "data-lpol", row.credit_cutoff_hours || 24, "Not chosen yet. Until you choose, they get credit.", row.late_dropout === "none" ? "none" : "waitlist", "data-llate")],
    };
    /* Give someone credit: pick a player, then Give [name] credit (Joseph Spanti, 24 Dec 2026). */
    const openGive = () => hmGivePick(going.filter((b) => !who || b.user_id !== who.id).map((b) => ({ id: b.user_id, name: b._n, face: `<span class="lhav">${ini(b._n)}</span>`,
      sub: isFree(b) ? "Host, free" : `${money(row.price_cents / 100)} · ${b.paid ? "Paid" : b.pay_method === "payid" ? "To check" : "Paying"}` })), (r) => giveCreditTo(r.id, r.name));
    const openHost = (k, f) => { if (k === "give") return openGive(); const s = SHEETS[k]; if (!s) return; const [t, h] = s(); hmSheet(k, t, h, bind);
      if (f) { const c = document.querySelector(`#shareBody [data-hmf="${f}"]`); if (c) c.click(); } };
    L.hostOpen = openHost;
    /* Everything here works the same on the page and in a pop-up. */
    function bind(root) {
      /* Confirm and Paid both offer Undo in the message for 5 seconds (option C, Joseph Spanti, 24 Dec 2026). */
      root.querySelectorAll("[data-lmark]").forEach((x) => x.onclick = () => { const b = list.find((r) => String(r.id) === x.dataset.lmark); markPaidUndo(x.dataset.lmark, x.dataset.to === "true", b ? nm1(b) : "", x); });
      /* Late drop-outs: money back if the spot is filled from the waitlist, or no money back (BACKLOG 449). */
      root.querySelectorAll("[data-llate]").forEach((x) => x.onclick = () => {
        const k = x.dataset.llate; if (x.getAttribute("aria-pressed") === "true") return;
        act(() => db.rpc("host_set_late_dropout", { p_game: GID, p_rule: k }), k === "none" ? "Saved. Late drop-outs get no money back." : "Saved. Late drop-outs get money back if the spot is filled from the waitlist.");
      });
      root.querySelectorAll("[data-lpol]").forEach((x) => x.onclick = () => {
        const k = x.dataset.lpol, names = { credit: "Players get credit for a future night.", refund: "Players get their money back. You'll be told who to refund.", choice: "Players choose credit or a refund." };
        root.querySelectorAll("[data-lpol]").forEach((y) => y.setAttribute("aria-pressed", String(y === x)));
        act(() => db.rpc("host_set_dropout_policy", { p_game: GID, p_policy: k }), names[k]);
      });
      root.querySelectorAll('[data-lhost="payid2"]').forEach((x) => x.onclick = () => { closeShare(); setPayid(); });
      root.querySelectorAll('[data-lhost="card2"]').forEach((x) => x.onclick = () => { closeShare(); push({ type: "getpaid" }); });
      root.querySelectorAll('[data-lhost="hosts"]').forEach((x) => x.onclick = () => openHostsSheet());
      root.querySelectorAll("[data-lkeb]").forEach((x) => x.onclick = () => playerMenu(list.find((y) => y.id === x.dataset.lkeb)));
      root.querySelectorAll("[data-lrefund]").forEach((x) => x.onclick = () => doRefund(list.find((b) => b.id === x.dataset.lrefund)));
      root.querySelectorAll("[data-hmgo]").forEach((x) => x.onclick = () => openHost("players", x.dataset.hmgo));
      root.querySelectorAll("[data-hmgive]").forEach((x) => x.onclick = openGive);
    }
    bind(sec);
    sec.querySelectorAll("[data-hm]:not([data-lhost])").forEach((x) => x.onclick = () => openHost(x.dataset.hm, x.dataset.hmfil));
    hmShareBind(sec);
    const ma = sec.querySelector('[data-lhost="msgall"]'); if (ma) ma.onclick = () => hmMessageAll(APP_ID);
    const pl = sec.querySelector('[data-lhost="poll"]'); if (pl) pl.onclick = () => { const a = agNow(); if (a) openPollSheet(a); };
    const cx = sec.querySelector('[data-lhost="cancel"]'); if (cx) cx.onclick = cancelGame;
    const rp = sec.querySelector('[data-lhost="repeat"]');
    /* The page switch works like the one in the ⋮ Manage game menu (Joseph Spanti, 31 Dec 2026, option A, replaces the
       spinner of 15 Dec): it flips straight away, saves without covering the screen, and the message offers Undo for 5 seconds. */
    if (rp) rp.onclick = async () => {
      if (rp._busy) return;
      const on = !row.repeat_weekly;
      rp.setAttribute("aria-checked", String(on));
      rp._busy = true;
      try { await L.setRepeat(on, true); }
      finally { rp._busy = false; if (rp.isConnected) rp.setAttribute("aria-checked", String(!!row.repeat_weekly)); }
    };
    /* A pop-up that's open is redrawn with the new numbers, keeping the host's filter, search and place. */
    const open = document.querySelector("#shareBody .hmsheet");
    if (open && hmSheetOpen(open.dataset.hmk) && SHEETS[open.dataset.hmk]) { const [t, h] = SHEETS[open.dataset.hmk]();
      if (open.dataset.src !== h) { hmSheet(open.dataset.hmk, t, h, bind); const n = document.querySelector("#shareBody .hmsheet"); if (n) n.dataset.src = h; } }
  }
  /* Refunds inside Campa (Joseph Spanti, 14 Dec 2026). Card: back to the player's card, and
     the host's share comes back from the host's Stripe balance. PayID: the host sends it by
     bank transfer, then records it here. If the game is still on, the player's spot is freed. */
  /* Money holes (29 Dec 2026): the server only lets a host refund a player still in a game that's on, or one who
     asked for a refund, never someone who already has the money back as credit, and never their own spot (the
     Campa admin can). A host can't mark their own payment either. The app offers only what the server allows. */
  function notMe(b) { return !b || b.user_id !== who.id || !!adminMe; }
  function canRefund(b) {
    return !!b && b.paid && !b.refunded_at && b.pay_method !== "credit" && !hostFree(b, row) && notMe(b)
      && (b.refund_requested || (b.status === "in" && !row.cancelled));
  }
  async function doRefund(b) {
    if (!b) return;
    const amt = cashOf(b, row) + cancelFeeOf(b, row);
    const card = b.pay_method === "card";
    const msg = card
      ? `Refund ${money(amt / 100)} to ${b._n.replace(/\.$/, "")}'s card?${row.cancelled ? "" : " Their spot will be given up."} This can't be undone.`
      : `Have you sent ${money(amt / 100)} to ${b._n.replace(/\.$/, "")} by bank transfer? Recording it lets them know.${row.cancelled ? "" : " Their spot will be given up."}`;
    if (!(await askBox(card ? "Refund this player?" : "Record the refund?", esc(msg), card ? "Refund " + money(amt / 100) : "Yes, I've sent it", "Not now", card))) return;
    try {
      const out = await wait(card ? "Refunding" : "Saving", async () => { const o = await fn("pay-for-game", { game_id: GID, refund_booking: b.id }); await settle(); return o; });
      toast(out.already ? "Already refunded." : card ? `${money((out.amount || amt) / 100)} refunded to their card.` : "Refund recorded.");
    } catch (e) { toast(word(e), "warn"); }
  }
  async function refundPlayer() {
    const paid = list.filter((b) => canRefund(b) && b.user_id !== who.id);
    if (!paid.length) { toast("Nobody has paid yet, so there's nothing to refund.", "warn"); return; }
    const pick = prompt("Who are you refunding? Type the number:\n" + paid.map((b, i) => `${i + 1}. ${b._n} (${b.pay_method === "card" ? "card" : "PayID"}, ${money((row.price_cents - (b.credit_used_cents || 0)) / 100)})`).join("\n"), "1");
    if (pick == null) return;
    const b = paid[parseInt(pick, 10) - 1]; if (!b) { toast("Pick a number from the list.", "warn"); return; }
    await doRefund(b);
  }
  /* The three-dot menu for one player (Joseph Spanti, 17 Dec 2026): every action that is about that player. */
  function playerMenu(b) {
    if (!b) return;
    const back = hmBackHere((k, f) => k === "bycourt" ? openByCourt() : L.hostOpen && L.hostOpen(k, f));
    const ico = (d) => `<svg class="i" viewBox="0 0 24 24">${d}</svg>`;
    const how = b.pay_method === "credit" ? "Campa credit" : b.pay_method === "card" ? "Card" : "PayID";
    const st = b.paid ? "Paid" : b.pay_method === "payid" ? (b.not_received_at ? "Not received" : "To check") : "Paying";
    const amt = cashOf(b, row) + cancelFeeOf(b, row);
    const acts = [
      b.pay_method === "payid" && !b.paid && b.status === "in" && !row.cancelled && notMe(b) ? ["paid", "Mark as paid", "The transfer has arrived", ico('<circle cx="12" cy="12" r="10"/><path d="m8 12 3 3 5-6"/>')] : null,
      dmReady && b.user_id !== who.id ? ["msg", "Message", "Just the two of you", ico('<path d="M21 11.5a8.4 8.4 0 0 1-12.2 7.5L3 21l2-5.8A8.4 8.4 0 1 1 21 11.5z"/>')] : null,
      b.user_id !== who.id ? ["give", "Give credit", "Campa credit for a future game", ico('<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5"/>')] : null,
      canRefund(b) ? ["refund", `Refund ${money(amt / 100)}`, b.pay_method === "card" ? "Back to their card" : "You send it by bank transfer, then record it", ico('<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>')] : null,
      b.pay_method === "payid" && b.paid ? ["unpaid", "Mark as not paid", "If the transfer didn't arrive", ico('<circle cx="12" cy="12" r="10"/><path d="M8 12h8"/>')] : null,
      b.pay_method === "payid" && !b.paid && b.status === "in" ? (b.not_received_at ? ["nrundo", "Undo not received", "Tell them their spot is safe", ico('<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>')]
        : ["nr", "Payment not received", `Reminds them; their spot is released after ${row.unpaid_hours || 24} hours`, ico('<circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/>')]) : null,
      ["remove", "Remove from game", "Their spot goes to the waitlist", ico('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M17 11h6"/>'), 1],
    ].filter(Boolean);
    document.getElementById("shareTitle").textContent = b._n;
    shareBackTo(back);
    document.getElementById("shareBody").innerHTML = `${hostFree(b, row) ? payLine("Free", "Nothing to pay", "Host, free") : payLine(money(row.price_cents / 100), how, st)}<div class="lhsheet">${acts.map((a) => `<button type="button" class="act${a[4] ? " red" : ""}" data-pa="${a[0]}"><span class="ic">${a[3]}</span><span>${a[1]}<small>${a[2]}</small></span></button>`).join("")}</div>`;
    document.querySelectorAll("#shareBody [data-pa]").forEach((x) => x.onclick = () => { const a = x.dataset.pa; closeShare();
      if (a === "msg") { dmGame[b.user_id] = GID; openMsgPop("dm-" + b.user_id, b._n); }
      else if (a === "paid") markPaidUndo(b.id, true, b._n);
      else if (a === "give") giveCreditTo(b.user_id, b._n);
      else if (a === "refund") doRefund(b);
      else if (a === "unpaid") markPaidUndo(b.id, false, b._n);
      else if (a === "nrundo") act(() => db.rpc("host_flag_not_received", { p_booking: b.id, p_on: false }), "Undone. They've been told their spot is safe.");
      else if (a === "nr") { const hrs = row.unpaid_hours || 24; confirmBox("Payment not received?", `${esc(b._n)} will be told you haven't received their ${money(row.price_cents / 100)}. If it still hasn't arrived in ${hrs} hours, their spot goes to the waitlist.`, "Send reminder",
          () => act(() => db.rpc("host_flag_not_received", { p_booking: b.id, p_on: true }), `Reminder sent. Their spot is released in ${hrs} hours unless it arrives.`)); }
      else if (a === "remove") { const paid = !!b.paid;
        askBox(`Remove ${esc(b._n)}?`, esc(`Remove ${b._n} from this game?\n\n${paid ? `They paid, so ${money(row.price_cents / 100)} goes back to them as credit. ` : ""}They'll be told, and can't rejoin this game.${row.capacity ? " Anyone on the waitlist hears a spot has opened." : ""}`).replace(/\n/g, "<br>"), "Remove player", "Keep them", true).then((yes) => { if (!yes) return;
        act(() => db.rpc("host_remove_player", { p_booking: b.id }), `${b._n} removed.${paid ? ` ${money(row.price_cents / 100)} is back with them as credit.` : ""}`); }); }
    });
    document.getElementById("shareBg").classList.remove("hidden"); document.getElementById("sharePop").classList.remove("hidden");
  }
  /* Campa's own pop-up, and the player gets an alert with the host's message (21 Dec 2026, option B). It only closes
     once the credit is given. The page refreshes after that, so a slow refresh can't look like a failure and be tried twice. */
  function giveCreditTo(id, name) {
    creditSheet({ name, price: row.price_cents / 100, give: async (cents, msg, el) => {
      const group = row.group_id;
      try {
        await wait("Saving", async () => {
          await waitForSync();
          const { error } = await db.rpc("host_give_credit", { p_player: id, p_cents: cents, p_note: null, p_group: group, p_message: msg || null });
          if (error) throw error;
        }, el);
      } catch (e) { return word(e); }
      toast(`${money(cents / 100)} credit given to ${String(name).replace(/\.$/, "")}. They'll get an alert.`);
      settle().catch(() => {});
    } });
  }
  async function cancelGame() {
    const pr = row.price_cents || 0, back = pr > 0 && row.accepts_card
      ? `Card players get ${money((pr + svcFee(pr)) / 100)} back as Campa credit (the game and the service fee)${row.accepts_payid ? `, bank transfer players ${money(pr / 100)}` : ""}. Anyone can ask for a refund instead.`
      : "Everyone who paid gets it back as Campa credit, and can ask for a refund instead.";
    if (!(await askBox("Cancel this game?", `${back} Players get an alert. This can't be undone.`, "Cancel game", "Keep the game", true))) return;
    try {
      const n = await wait("Cancelling the game", async () => {
        const { data, error } = await db.rpc("host_cancel_game", { p_game: GID });
        if (error) throw error;
        await settle(); return data;
      });
      toast(`Game cancelled. ${n || 0} paid player${n === 1 ? "" : "s"} got credit.`, "warn");
    } catch (e) { toast(word(e), "warn"); }
  }
  /* Delete game, in the three-dot Manage game menu only (Joseph Spanti, 30 Dec 2026, BACKLOG 450): for the game's hosts and the Campa admin, only while
     nobody has a spot (in, holding a spot while paying, or waiting) and no refund is still to send. It shows once the
     database has the delete step (games.deleted_at). The database checks again, so a spot taken a moment ago still
     stops it. A cancelled game people were in keeps their spots on record, so it can't be deleted. */
  const canDelete = () => !!row && "deleted_at" in row && isHostLive
    && !list.some((b) => b.status === "in" || b.status === "waitlist" || holding(b) || (b.refund_requested && !b.refunded_at));
  async function deleteGame() {
    const ag = agNow(), gid = GID; if (!ag || !canDelete()) return;
    if (!(await askDeleteGame(ag))) return;
    try {
      await wait("Deleting the game", async () => {
        await waitForSync();
        const { error } = await db.rpc("host_delete_game", { p_game: gid });
        if (error) throw error;
      });
      dropGame(gid, true); toast("Game deleted.");
    } catch (e) { toast(word(e), "warn"); settle().catch(() => {}); }
  }
  /* The TEST games' Payments edits the same PayID (Joseph Spanti, 24 Dec 2026). */
  L.setPayid = (after) => setPayid(after);
  function setPayid(after) {
    payidSheet({ now: (hostAcct && hostAcct.payid) || "", save: async (val, el) => {
      try {
        await wait("Saving", async () => {
          await waitForSync();
          const { error } = await db.rpc("host_set_payid", { p_payid: val });
          if (error) throw error;
          payid = null; hostAcct = { ...(hostAcct || {}), payid: val, payid_from_invite: false };
        }, el);
      } catch (e) { return word(e); }
      toast("PayID saved. Players paying by bank transfer will see it.");
      settle().catch(() => {});
      if (typeof after === "function") after();
    } });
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
              fontFamily: "Inter", fontSizeBase: "16px", spacingUnit: "8px",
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
              // Fields and buttons the same size as Campa's own (Joseph, 17 Dec 2026): 48px
              // fields with 12px padding and a mid-grey border, 48px pill buttons, 14px bold labels.
              inputFieldPaddingX: "12px", inputFieldPaddingY: "12px", formPlaceholderTextColor: "#6A6D6B",
              buttonPaddingX: "20px", buttonPaddingY: "12px", buttonLabelFontSize: "16px", buttonLabelFontWeight: "600",
              labelMdFontSize: "14px", bodyMdFontSize: "16px", bodySmFontSize: "14px",
            },
          },
    });
    return L.connect;
  }
  const gpState = () => !hostAcct || !hostAcct.stripe_account_id || !hostAcct.no_dashboard ? "none"
    : !hostAcct.details_submitted ? "started" : !hostAcct.charges_enabled ? "checking" : "on";
  // The wallet's Hosting tab (index.html) shows this host's real set-up, read fresh each time.
  window.LIVE_PAYOUT = { get st() { return gpState(); }, get payid() { return (hostAcct && hostAcct.payid) || ""; } };
  const SHIELD = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/></svg>';
  const TK = '<svg class="tick" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
  /* Stripe's forms take a few seconds to open (Joseph, 17 Dec 2026: a blank screen, then a
     lone spinner). A grey outline of the form shows straight away, and the real form fades
     in once it has drawn, so the screen is never empty. */
  const CONNECT_SKEL = (tag) => tag === "notification-banner" ? "" : `<div class="cskel"><span class="sr-only" role="status">${tag === "account-onboarding" ? "Loading Stripe\u2019s secure form" : "Loading"}</span>${[0, 1, 2, 3].map((i) => `<i class="sk cl"></i><i class="sk cf${i === 3 ? " half" : ""}"></i>`).join("")}<i class="sk cb"></i></div>`;
  function mountConnect(boxId, tag, setup) {
    const box = document.getElementById(boxId); if (!box) return;
    if (!C.stripePublishableKey) { box.innerHTML = '<p class="hint">Card payments aren\u2019t switched on yet.</p>'; return; }
    box.innerHTML = CONNECT_SKEL(tag);
    loadConnect().then(() => {
      const el = connectInst().create(tag);
      if (setup) setup(el);
      const b2 = document.getElementById(boxId); if (!b2) return;
      if (tag === "notification-banner") { b2.replaceChildren(el); return; }
      const hold = document.createElement("div"); hold.className = "cwait"; hold.appendChild(el); b2.appendChild(hold);
      let shown = false;
      const show = () => { if (shown) return; shown = true; try { ro.disconnect(); } catch (e) {} const b3 = document.getElementById(boxId); if (!b3) return; b3.querySelectorAll(".cskel").forEach((x) => x.remove()); hold.classList.remove("cwait"); hold.classList.add("cin"); };
      // Drawn = the form has grown past a loading strip.
      const ro = new ResizeObserver(() => { if (el.getBoundingClientRect().height > 180) setTimeout(show, 150); });
      ro.observe(el);
      try { el.setOnLoadError && el.setOnLoadError(() => { show(); }); } catch (e) {}
      setTimeout(show, 15000);
    }).catch(() => { const b2 = document.getElementById(boxId); if (b2) b2.innerHTML = `<p class="hint" style="color:#B42318">${WORDS.offline}</p>`; });
  }
  const origGetpaid = VIEWS.getpaid;
  /* Hosts (Joseph, 14 Dec 2026): co-hosts can manage players and payments, e.g. while the
     host is away, and any host can switch who players pay ("Paid to"). */
  async function hostAct(call, msg, reopen) {
    try { await wait("Saving", async () => { const { error } = await call(); if (error) throw error; await sync(); }); toast(msg); if (reopen) openHostsSheet(); else if (stack.length && stack[stack.length - 1].type === "hosts") route(); }
    catch (e) { toast(word(e), "warn"); }
  }
  /* Edit game (Joseph, 17 Dec 2026): hosts change the name, day and time, spots, price and
     description. Spots can't go below the players already in, and the price is locked once
     anyone has paid. A new time sends everyone booked in an alert. The place stays as set,
     because the map and courts are built around it. */
  const bne = (iso) => { const d = new Date(new Date(iso).getTime() + 10 * 36e5); return { date: d.toISOString().slice(0, 10), time: d.toISOString().slice(11, 16) }; };
  const egAg = () => games.find((x) => x.id === APP_ID);
  /* Edit game opens the same page as New game and Duplicate game (Joseph Spanti, 23 Dec 2026, option A), filled in from
     the game, with the group and venue fixed. The older short form below is only used if that page can't be drawn. */
  VIEWS.editgame = function (v) {
    if (!row) return { title: "Edit game", html: skFields("Loading the game", 4) };
    const ag0 = egAg();
    if (v && ag0 && typeof VIEWS["create-game"] === "function") {
      if (!v._a) {
        const inNow = list.filter((b) => b.status === "in").length, anyPaid = list.some((b) => b.paid);
        const names = hostsList.map((h) => h.user_id === who.id ? "You" : nameOf({ user_id: h.user_id, profiles: h })).sort((a, b) => (b === "You") - (a === "You"));
        v._a = { type: "create-game", groupname: ag0.group, dKnow: knowOf(ag0),
          edit: Object.assign({}, ag0, { id: undefined, hosts: undefined }),
          liveEdit: { words: WORDS, hosts: names.join(", "), repeats: false, inNow, minCap: Math.max(2, inNow), priceLocked: anyPaid, cents: row.price_cents, pay: payOf(ag0),
            save: (f) => saveEdit(f, inNow, anyPaid) } };
      }
      return VIEWS["create-game"](v._a);
    }
    const inNow = list.filter((b) => b.status === "in").length;
    const anyPaid = list.some((b) => b.paid);
    const w = bne(row.starts_at), today = bne(new Date().toISOString()).date;
    const price = (row.price_cents / 100).toFixed(2).replace(/\.00$/, "");
    return {
      title: "Edit game",
      html: `<p class="gplead">Changes show for everyone straight away. If you change the day or time, everyone booked in gets an alert.</p>
        <label class="field"><span>Game title</span><input id="egTitle" maxlength="60" autocomplete="off" value="${esc(row.title || "")}"></label>
        <div class="egrow">
          <label class="field"><span>Day</span><input id="egDate" type="date" min="${today}" value="${w.date}"></label>
          <label class="field"><span>Start time</span><input id="egTime" type="time" step="900" value="${w.time}"></label>
        </div>
        <div class="egrow">
          <label class="field"><span>Spots</span><input id="egCap" type="number" inputmode="numeric" min="${Math.max(2, inNow)}" max="200" value="${row.capacity}"></label>
          <label class="field"><span>Price per player</span><span class="egmoney"><i>$</i><input id="egPrice" type="text" inputmode="decimal" maxlength="6" value="${price}"${anyPaid ? " disabled" : ""}></span></label>
        </div>
        <p class="hint">${inNow} ${inNow === 1 ? "player is" : "players are"} in, so spots can't go below ${Math.max(2, inNow)}.${anyPaid ? " The price is locked because someone has already paid." : ""}</p>
        ${kpHTML()}
        <p class="hint" id="egCount"></p>
        ${row.venue ? `<p class="hint">Where it's played: ${esc(row.venue)}</p>` : ""}
        ${egAg() && typeof nightFormHTML === "function" ? nightFormHTML(egAg().night) : ""}
        <button type="button" class="btn btn-primary" id="egSave" style="width:100%;margin-top:16px">Save changes</button>`,
      after() {
        const $ = (id) => document.getElementById(id), c = $("egCount");
        /* The main text and items are saved together as the description, which holds 1,500 letters (150 words fit well inside it). */
        let K = null;
        const over = () => kpText(K.read()).length - 1500;
        const cnt = () => { const o = over(); c.textContent = o > 0 ? `${o} letter${o === 1 ? "" : "s"} too long. Shorten the main text or an item.` : ""; };
        K = kpWire(knowOf(current), cnt); cnt(); $("kpList").addEventListener("input", cnt);
        const nb = $("nightBox");
        if (nb) nightWire(nb, () => { const [h, m] = ($("egTime").value || "18:00").split(":").map(Number); return { time: t12(h * 60 + m), dur: (egAg() || {}).dur || 90 }; });
        if (nb) $("egTime").addEventListener("change", () => nb.dispatchEvent(new Event("change")));
        $("egSave").onclick = async () => {
          const title = $("egTitle").value.trim(), cap = parseInt($("egCap").value, 10);
          const pr = $("egPrice").value.trim().replace(/^\$/, ""), cents = Math.round(parseFloat(pr) * 100);
          if (title.length < 2) return toast(WORDS.bad_title, "warn");
          if (!$("egDate").value || !$("egTime").value) return toast(WORDS.bad_time, "warn");
          if (!(cap >= 2 && cap <= 200)) return toast(WORDS.bad_spots, "warn");
          if (cap < inNow) return toast(WORDS.too_few_spots, "warn");
          if (!anyPaid && !(/^\d{1,3}(\.\d{1,2})?$/.test(pr) && cents <= 20000)) return toast(WORDS.bad_price, "warn");
          if (K.check()) return;
          if (over() > 0) { cnt(); c.scrollIntoView({ block: "center", behavior: "smooth" }); return toast(WORDS.bad_description, "warn"); }
          /* How the night runs: all of it or none of it. A game that already has a night can't be emptied here. */
          let night = null;
          if (nb) { const nr = nightRead(nb), had = !!(egAg() && egAg().night);
            if (nr.miss) return fieldError(nr.miss, "Choose this to set out how the night runs.");
            if (!nr.night && had) return fieldError(nb.querySelector('[data-night="r"]'), "Choose how the night runs.");
            if (nr.night && JSON.stringify(nr.night) !== JSON.stringify((egAg() || {}).night || null)) night = nr.night; }
          const iso = new Date(`${$("egDate").value}T${$("egTime").value}:00+10:00`).toISOString();
          if (new Date(iso).getTime() <= Date.now()) return toast(WORDS.bad_time, "warn");
          const moved = new Date(iso).getTime() !== new Date(row.starts_at).getTime();
          const args = { p_game: GID, p_title: title, p_starts_at: iso, p_venue: null, p_capacity: cap,
            p_price_cents: anyPaid ? null : cents, p_dropout_policy: null, p_description: kpText(K.read()) };
          const go = async () => {
            const done = busy("Saving");
            try {
              const { error } = await db.rpc("host_edit_game", args); if (error) throw error;
              if (night) { const r2 = await db.rpc("host_set_night", { p_game: GID, p_night: night }); if (r2.error) throw r2.error; const ag = egAg(); if (ag) ag.night = night; }
              await sync();
              toast(moved ? "Saved. Everyone booked in has been told the new time." : "Saved.");
              if (stack.length && stack[stack.length - 1].type === "editgame") { stack.pop(); route(); }
            } catch (e) { toast(word(e), "warn"); } finally { done(); }
          };
          if (moved && inNow) confirmBox("Change the time?", `The ${inNow} ${inNow === 1 ? "player" : "players"} booked in will get an alert with the new day and time.`, "Save and tell them", go);
          else go();
        };
      },
    };
  };
  /* Saving Edit game: the main fields, then How the night runs, then Finishes, level, vibe and cover. If the last
     step isn't in the database yet, everything else still saves and the host is told. */
  /* Only Campa's own photos (img/ev) go in a game's details; the database refuses anything else. */
  const campaOnly = (ps) => ps.filter((p) => /^img\/ev\//.test(noIll(p.src || ""))).map((p) => { const o = { src: noIll(p.src) }; if (+p.w > 0) { o.w = +p.w; o.px = +p.px || 0; o.py = +p.py || 0; } return o; });
  function saveEdit(f, inNow, anyPaid) {
    const ag = egAg() || {};
    const moved = new Date(f.startsAt).getTime() !== new Date(row.starts_at).getTime();
    const args = { p_game: GID, p_title: f.title, p_starts_at: f.startsAt, p_venue: null, p_capacity: f.cap,
      p_price_cents: anyPaid ? null : f.cents, p_dropout_policy: null, p_description: f.desc };
    const night = f.night && JSON.stringify(f.night) !== JSON.stringify(ag.night || null) ? f.night : null;
    const det = {};
    if (f.dur >= 15 && f.dur <= 720 && f.dur !== (ag.dur || 90)) det.dur = f.dur;
    if (f.level && f.level !== ag.level) det.level = String(f.level).slice(0, 60);
    if (/^[a-z]{2,20}$/.test(f.vibe || "") && f.vibe !== (typeof vibeOf === "function" ? vibeOf(ag) : ag.vibe)) det.vibe = f.vibe;
    /* A cover from the host's phone goes in its own box (games.cover_photo, 25 Dec 2026); Campa's own photos stay in details. */
    const ph0 = f.photos && f.photos[0];
    let cover; // undefined: unchanged, null: take the phone cover off, object: a new phone photo
    if (f.photos) {
      if (ph0 && /^(data|blob):/.test(ph0.src || "")) cover = ph0;
      else if (!(ph0 && ag._coverUrl && ph0.src === ag._coverUrl) && ag._coverPath) cover = null;
      det.photos = campaOnly(f.photos);
    }
    const go = async () => {
      const done = busy("Saving"); let later = false;
      try {
        const { error } = await db.rpc("host_edit_game", args); if (error) throw error;
        if (night) { const r2 = await db.rpc("host_set_night", { p_game: GID, p_night: night }); if (r2.error) throw r2.error; ag.night = night; }
        if (Object.keys(det).length) {
          const r3 = await db.rpc("host_set_details", { p_game: GID, p_details: det });
          if (r3.error) { if (r3.error.code === "PGRST202" || /host_set_details/.test(r3.error.message || "")) later = true; else throw r3.error; }
        }
        if (cover !== undefined && window.CampaPhotos) { try { await CampaPhotos.saveCover(GID, cover); } catch (e) { later = true; } }
        await sync();
        toast(later ? "Saved. Finishes, level and cover will save soon: try again later." : moved ? "Saved. Everyone booked in has been told the new time." : "Saved.", later ? "warn" : undefined);
        if (stack.length && stack[stack.length - 1].type === "editgame") { stack.pop(); route(); }
      } catch (e) { toast(word(e), "warn"); } finally { done(); }
    };
    if (moved && inNow) confirmBox("Change the time?", `The ${inNow} ${inNow === 1 ? "player" : "players"} booked in will get an alert with the new day and time.`, "Save and tell them", go);
    else go();
  }
  /* Manage game, from the three dots on a live game (Joseph Spanti, 22 Dec 2026, TRIAL): only for its hosts, and only
     what really saves. Guests, reminders, attendance and photos stay out until they do. Polls show once the polls SQL is in (24 Dec 2026). */
  /* Repeat every week from the ⋮ Manage game menu (Joseph Spanti, 30 Dec 2026, option A): the switch has already flipped,
     it saves without covering the screen, and the message offers Undo for 5 seconds. */
  const menuRepeat = (v) => { const sw = document.querySelector('#shareBody [data-gmo="repeat"]'); if (sw) sw.setAttribute("aria-checked", String(v)); };
  async function setRepeat(on, undoable) {
    menuRepeat(on);
    try { await waitForSync(); const { error } = await db.rpc("host_set_repeat", { p_game: GID, p_on: on }); if (error) throw error; await settle(); }
    catch (e) { menuRepeat(!on); toast(word(e), "warn"); return false; }
    const m = on ? "Repeats every week. Next week’s game opens once this one is over." : "Repeat turned off.";
    if (undoable) toastUndo(m, () => setRepeat(!on, false)); else toast(m);
    return true;
  }
  L.setRepeat = setRepeat;
  L.repeatOn = () => !!(row && row.repeat_weekly);
  L.hostMenu = (g) => {
    if (!g || !g.liveHost || g.id !== APP_ID || !loaded || !isHostLive) return null;
    const on = !row.cancelled;
    /* The same names, order and icons as the host area on the page (Joseph Spanti, 23 Dec 2026). */
    const m = HM_MENU({ cancelled: !on, poll: g.poll }, { dup: copiesOn, poll: pollsOn, del: canDelete(), repeat: !!row.repeat_weekly });
    /* The Campa admin can hide or show any player's game from here too (BACKLOG 470). */
    if (adminMe && row.player_game && Array.isArray(m)) m.push(row.review === "hidden" || (!row.listed && row.review === "waiting") ? ["adminshow", "Show this game"] : ["adminhide", "Hide this game", true]);
    return m;
  };
  L.hostDo = (k, g) => {
    if (!g || g.id !== APP_ID || !loaded) { toast("One moment, loading this game…"); return; }
    if (k === "edit") push({ type: "editgame" });
    else if (k === "hosts") openHostsSheet();
    else if (k === "cancel") cancelGame();
    else if (k === "delete") deleteGame();
    else if (k === "adminshow") L.adminShow(g, true);
    else if (k === "adminhide") confirmBox("Hide this game?", "Players can't find or join it. The host is told it isn't showing.", "Hide it", () => L.adminShow(g, false), true);
    else if (k === "msg") hmMessageAll(APP_ID);
    else if (k === "poll" && pollsOn) openPollSheet(g);
    else if (k === "players" && L.hostOpen) L.hostOpen("players");
    else if (k === "credit" && L.hostOpen) L.hostOpen("give");
    else if (["pay", "drop"].includes(k) && L.hostOpen) L.hostOpen(k);
    else if (k === "dup") {
      const names = hostsList.map((h) => h.user_id === who.id ? "You" : nameOf({ user_id: h.user_id, profiles: h })).sort((a, b) => (b === "You") - (a === "You"));
      push({ type: "create-game", dupOf: g.id, groupname: g.group, dKnow: knowOf(g),
        edit: Object.assign({}, g, { id: undefined, in: [], maybe: [], wait: [], hosts: undefined }),
        liveDup: { words: WORDS, hosts: names.join(", "), repeats: !!row.repeat_weekly && !row.cancelled, post: (f) => postCopy(row, hostsList, f) } });
    }
  };
  /* Players post their own games (Joseph Spanti, 1 Jan 2027, BACKLOG 470). The + on Home opens New game with this:
     the places on Campa's list, whether this player has finished the Stripe check (paid games need it, decision 5
     option B), and Post, which saves through player_post_game. A host's first game, and any game at a place new to
     Campa, waits for the Campa admin's OK; until then only the host (and the admin) sees it. */
  let placesList = null, placesAt = 0;
  function loadPlaces() {
    if (placesList && Date.now() - placesAt < 10 * 60e3) return;
    placesAt = Date.now();
    db.from("places").select("id,name,street,area,status").order("name").limit(300).then((r) => {
      placesList = r && !r.error && r.data ? r.data.filter((p) => p.status === "ok").map((p) => ({ id: p.id, name: safe(p.name), street: safe(p.street || ""), area: safe(p.area || "") })) : [];
    }, () => { placesList = []; });
  }
  L.places = () => { loadPlaces(); return placesList || []; };
  const stripeReady = () => !!(hostAcct && hostAcct.stripe_account_id && hostAcct.charges_enabled && hostAcct.payouts_enabled && hostAcct.funds_flow === "held");
  /* A host's new game from the + (Joseph Spanti, 2 Jan 2027): the database copies the settings of a group game this person
     hosts (group, hosts, Paid to, ways to pay, drop-out rules) through host_duplicate_game, and everything else comes from
     the New game page. The group's latest showing game is used, never a hidden or cancelled one. */
  function hostBase() {
    if (!copiesOn || !who) return null;
    const hid = (g) => typeof LATER !== "undefined" && LATER.has(g.id);
    const c = games.filter((g) => g.liveHost && !g.player && !g.cancelled && !g.test && g.group && !hid(g) && LIVE.some((e) => e.app === g.id));
    if (!c.length) return null;
    c.sort((a, b) => ((b.week || 0) * 7 + (b.day || 0)) - ((a.week || 0) * 7 + (a.day || 0)) || b.id - a.id);
    return c[0];
  }
  L.hostNew = () => {
    const b = hostBase(); if (!b) return null;
    const e = LIVE.find((x) => x.app === b.id);
    const hs = [...new Set([b.poster, ...(b.hosts || []).filter((h) => h && !h.hide && h.st !== "pending").map((h) => h.n)].filter(Boolean))];
    return { words: WORDS, hostNew: true, base: b, hosts: hs.length ? hs.join(", ") : "You", repeats: false, post: (f) => postCopy({ id: e.gid }, [], f, true) };
  };
  L.playerNew = () => { if (!pgOn) return null; loadPlaces(); return { words: WORDS, hosts: "You", player: true, stripeReady, post: postPlayerGame }; };
  async function postPlayerGame(f) {
    const p = f.placeRef || {};
    const place = p.id ? { id: p.id } : { google_place_id: String(p.gid || "").slice(0, 300), name: safe(p.name).slice(0, 80), street: safe(p.street || "").slice(0, 120),
      area: safe(p.area || "").slice(0, 120), ...(typeof p.lat === "number" && typeof p.lng === "number" ? { lat: p.lat, lng: p.lng } : {}) };
    const det = { level: f.level, vibe: f.vibe, dur: f.dur };
    if (f.photos) det.photos = campaOnly(f.photos);
    const ph0 = f.photos && f.photos[0], cover = ph0 && /^(data|blob):/.test(ph0.src || "") ? ph0 : undefined;
    let nightLater = false, coverLater = false, waiting = false;
    try {
      const app = await wait("Posting your game", async () => {
        const { data, error } = await db.rpc("player_post_game", { p_title: f.title, p_starts_at: f.startsAt, p_capacity: f.cap, p_price_cents: f.cents,
          p_accepts_card: !!f.card, p_accepts_payid: !!f.bank, p_place: place, p_description: f.desc, p_details: det });
        if (error) { if (/already_posted/.test(error.message || "")) { await waitForSync(); await syncAll(); } throw error; }
        const r = Array.isArray(data) ? data[0] : data;
        waiting = r.review === "waiting";
        if (f.night) { const r2 = await db.rpc("host_set_night", { p_game: r.id, p_night: f.night }); if (!r2.error) r.details = Object.assign({}, r.details || {}, { night: f.night }); else nightLater = true; }
        if (cover !== undefined && window.CampaPhotos) { try { await CampaPhotos.saveCover(r.id, cover); } catch (e) { coverLater = true; } }
        const d = (await fetchGame(r.id).catch(() => null)) || { g: r, bk: [], hl: [], host: true, payee: r.host_id };
        await waitForSync();
        setCopies(true); addCopy(r); switchTo(r.app_no); applyGame(d);
        return r.app_no;
      });
      renderHome(); try { renderPeople(); } catch (x) {}
      stack.pop(); push({ type: "game", id: app });
      if (waiting) { toast(PG_WAIT_MSG); return; }
      toast(nightLater ? "Game posted. How the night runs didn't save: set it in Edit game." : coverLater ? "Game posted. The cover from your phone didn't save: add it in Edit game." : "Game posted. Share it so people can join.", nightLater || coverLater ? "warn" : undefined);
      setTimeout(() => { if (current && current.id === app) openShare({ type: "game", id: app }); }, 500);
    } catch (e) { toast(word(e), "warn"); }
  }
  /* The Campa admin shows or hides any player's game from the strip on its page (BACKLOG 470). */
  L.adminShow = async (g, show) => {
    const e = LIVE.find((x) => x.app === g.id); if (!e) return;
    try {
      await wait(show ? "Showing the game" : "Hiding the game", async () => {
        const { error } = await db.rpc("admin_show_game", { p_game: e.gid, p_show: show }); if (error) throw error;
        g.review = show ? "ok" : "hidden"; if (show) LATER.delete(g.id); else LATER.add(g.id);
        if (row && e.gid === GID) { row.review = g.review; row.listed = show; }
      });
      toast(show ? "Game shown. The host has been told." : "Game hidden. The host has been told.");
      try { window.renderDetail(); renderHome(); } catch (x) {}
    } catch (err) { toast(word(err), "warn"); }
  };
  /* Post game: the database makes the copy, with its hosts and nobody in it, then the app adds it and opens it. */
  /* fresh: a host's new game from the + (2 Jan 2027). Nothing of the group's game shows unless the host kept it: no cover
     chosen means a tennis photo, not the group game's. */
  async function postCopy(src, hosts, f, fresh) {
    let nightLater = false;
    const det = { place: { name: f.place.name.slice(0, 120), street: f.place.street.slice(0, 120), area: f.place.area.slice(0, 120) }, level: f.level, vibe: f.vibe, dur: f.dur };
    if (f.photos) det.photos = campaOnly(f.photos);
    else if (fresh) det.photos = [{ src: "img/ev/st-tennis-7.webp" }];
    /* The copy keeps a phone cover: a new one from this phone, or the same file if it's in this host's own folder (25 Dec 2026). */
    const ph0 = f.photos && f.photos[0], srcAg = fresh ? {} : games.find((x) => x.id === APP_ID) || {};
    const cover = ph0 && /^(data|blob):/.test(ph0.src || "") ? ph0
      : ph0 && srcAg._coverUrl && ph0.src === srcAg._coverUrl && who && String(srcAg._coverPath || "").indexOf(who.id + "/") === 0 ? srcAg._coverPath : undefined;
    let coverLater = false;
    try {
      const app = await wait("Posting your game", async () => {
        const { data, error } = await db.rpc("host_duplicate_game", { p_game: src.id, p_title: f.title, p_starts_at: f.startsAt, p_capacity: f.cap,
          p_price_cents: f.cents, p_venue: det.place.name.slice(0, 80), p_description: f.desc, p_details: det });
        // It may have been posted just before the connection dropped, so bring it in and say so.
        if (error) { if (/already_copied/.test(error.message || "")) { await waitForSync(); await syncAll(); } throw error; }
        const r = Array.isArray(data) ? data[0] : data;
        /* How the night runs goes on the new game in a second step. If it fails the game is still posted, and the host can set it in Edit game. */
        if (f.night) { const r2 = await db.rpc("host_set_night", { p_game: r.id, p_night: f.night }); if (!r2.error) r.details = Object.assign({}, r.details || {}, { night: f.night }); else nightLater = true; }
        if (cover !== undefined && window.CampaPhotos) {
          try {
            if (typeof cover === "string") { const r4 = await db.rpc("host_set_cover", { p_game: r.id, p_path: cover }); if (r4.error) throw r4.error; }
            else await CampaPhotos.saveCover(r.id, cover);
          } catch (e) { coverLater = true; }
        }
        const d = (await fetchGame(r.id).catch(() => null)) || { g: r, bk: [], hl: hosts, host: true, payee: r.payee_id || r.host_id };
        await waitForSync();
        addCopy(r); switchTo(r.app_no); applyGame(d);
        return r.app_no;
      });
      renderHome(); try { renderPeople(); } catch (x) {}
      stack.pop(); push({ type: "game", id: app });
      toast(nightLater ? "Game posted. How the night runs didn't save: set it in Edit game." : coverLater ? "Game posted. The cover from your phone didn't save: add it in Edit game." : "Game posted. Share it to your group.", nightLater || coverLater ? "warn" : undefined);
      setTimeout(() => { if (current && current.id === app) openShare({ type: "game", id: app }); }, 500);
    } catch (e) { toast(fresh && /already_copied/.test((e && e.message) || "") ? "Your group already has a game at that day and time. Pick another time." : word(e), "warn"); }
  }
  /* Hosts, option A (Joseph Spanti, 24 Dec 2026, BOTH): two jobs, two sections. Paid to shows who players pay, with Edit
     and a warning when they have no PayID; Hosts lists who can run the game, with Remove in each row's three-dot menu;
     Add a co-host is the dashed card Manage game uses, and opens the search. */
  /* Hosts comes up from the bottom like the other Manage rows, not as its own page (Joseph, 24 Dec 2026, BOTH).
     Edit and the three-dot menus slide in, with Back to Hosts. */
  function openHostsSheet(dir) {
    const v = VIEWS.hosts({ sheet: true }), pop = document.getElementById("sharePop");
    if (pop.classList.contains("hidden")) shareOpener = document.activeElement;
    shareBackTo(null);
    document.getElementById("shareTitle").textContent = "Hosts";
    document.getElementById("shareBody").innerHTML = `<div class="lhosts" data-k="hosts">${v.html}</div>`;
    document.getElementById("shareBg").classList.remove("hidden"); pop.classList.remove("hidden");
    if (dir) shareSlide(dir);
    v.after();
  }
  VIEWS.hosts = function (opts) {
    const sh = !!(opts && opts.sheet);
    const me = who && who.id;
    const nm = (h) => h.user_id === me ? "You" : `${h.first_name || "Host"} ${h.last_name ? h.last_name + "." : ""}`.trim();
    const av = (h) => `<span class="lhav">${esc((h.first_name || "?").slice(0, 1).toUpperCase())}</span>`;
    const role = (h) => !h.user_id ? "Card payments, paid out to hosts on Mondays" : h.is_creator ? "Made the game" : "Co-host";
    const pay = campaPaysCard ? CAMPA_HOST : hostsList.find((h) => h.is_payee) || hostsList.find((h) => h.is_creator);
    /* Bank transfers use the main host's own PayID, else a waiting host invite's, else the Paid to's (25 Dec 2026), so warn only when there is none. */
    const mainH = hostsList.find((h) => h.is_creator);
    const noPayid = !!(pay && row && row.accepts_payid && !payid && !pay.has_payid && !(mainH && mainH.has_payid));
    const payRow = pay ? `<div class="lhtx">${av(pay)}<div class="main"><b>${esc(nm(pay))}</b><span${noPayid ? ' class="ptno"' : ""}>${noPayid ? "No PayID yet" : esc(role(pay))}</span></div>${hostsList.length > 1 && pay.user_id && (adminMe || (mainH && mainH.user_id === me)) ? '<button type="button" class="btn btn-secondary btn-sm" id="ptEdit" aria-label="Edit who players pay">Edit</button>' : ""}</div>` : "";
    /* Only the main host, or the Campa admin, changes Paid to (Joseph Spanti, 26 Dec 2026, design 3 option A). */
    const ptOnly = pay && pay.user_id && hostsList.length > 1 && !adminMe && !(mainH && mainH.user_id === me) ? `<p class="hint" style="margin:8px 2px 0">Only ${mainH ? esc(nm(mainH)) : "the main host"} can change who players pay.</p>` : "";
    const warn = !noPayid ? "" : pay.user_id === me
      ? `<button type="button" class="ptwarn" id="ptGetpaid">${LH_WARN}<span>Add your PayID in Settings, Get paid, so players can pay you by bank transfer.</span></button>`
      : `<div class="ptwarn">${LH_WARN}<span>${esc(nm(pay.user_id || !mainH ? pay : mainH))} hasn't added a PayID yet, so players can't pay by bank transfer.</span></div>`;
    const rows = hostsList.map((h) => `<div class="lhtx">${av(h)}<div class="main"><b>${esc(nm(h))}</b><span>${esc(role(h))}</span></div>${!h.is_creator ? `<button type="button" class="lhkeb" data-hkeb="${h.user_id}" aria-haspopup="dialog" aria-label="More for ${esc(nm(h))}">${LH_I.kebab}</button>` : ""}</div>`).join("");
    return {
      title: "Hosts",
      html: `<h2 class="sec" style="margin-top:0">Paid to</h2>
        <div class="lhcard" style="margin-top:0">${payRow || skRows("Loading hosts", 1)}</div>${ptOnly}${warn}
        <h2 class="sec" style="margin-top:22px">Hosts</h2>
        <div class="lhcard" style="margin-top:0">${rows || skRows("Loading hosts", 2)}</div>
        <h2 class="sec" style="margin-top:22px">Add a co-host</h2>
        <label class="search" style="margin:0"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg><input id="hsQ" type="search" autocomplete="off" placeholder="Search by name" aria-label="Search everyone on Campa by name" maxlength="40"></label>
        <div id="hsRes"></div>`,
      after() {
        const ed = document.getElementById("ptEdit");
        if (ed) ed.onclick = () => {
          if (!sh) shareOpener = ed; document.getElementById("shareTitle").textContent = "Paid to";
          document.getElementById("shareBody").innerHTML = `<p class="hint" style="margin:0 0 6px">Players who join from now pay this host. Anyone who's already paid stays paid to who they paid.</p>
            <div class="lhcard ptpick" style="margin-top:0">${hostsList.map((h) => `<label class="lhset">${av(h)}<div class="main"><b>${esc(nm(h))}</b><span>${esc(role(h))}${row.accepts_payid && !h.has_payid ? " · No PayID yet" : ""}</span></div><input type="radio" name="ptPick" value="${h.user_id}"${h === pay ? " checked" : ""} aria-label="Players pay ${esc(nm(h) === "You" ? "you" : nm(h))}"></label>`).join("")}</div>
            <button type="button" class="btn btn-primary btn-block" id="ptSave" style="margin-top:16px">Save</button>`;
          document.getElementById("ptSave").onclick = () => {
            const v = (document.querySelector('[name="ptPick"]:checked') || {}).value; closeShare();
            const h = hostsList.find((x) => x.user_id === v); if (!h || h === pay) { if (sh) openHostsSheet(-1); return; }
            hostAct(() => db.rpc("host_set_payee", { p_game: GID, p_user: h.user_id }), `Players now pay ${nm(h) === "You" ? "you" : nm(h).replace(/\.$/, "")}.`, sh);
          };
          document.getElementById("shareBg").classList.remove("hidden"); document.getElementById("sharePop").classList.remove("hidden");
          if (sh) { shareBackTo(() => openHostsSheet()); shareSlide(1); }
        };
        const gp = document.getElementById("ptGetpaid"); if (gp) gp.onclick = () => { if (sh) closeShare(); push({ type: "getpaid" }); };
        document.querySelectorAll("[data-hkeb]").forEach((k) => k.onclick = () => {
          const h = hostsList.find((x) => x.user_id === k.dataset.hkeb); if (!h) return;
          const self = h.user_id === me;
          personMenu(nm(h), [{ t: self ? "Stop hosting" : "Remove as co-host", s: self ? "You won't see this game's payments any more" : "They won't be able to manage this game", red: true,
            ic: PM_I('<circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/>'),
            go: () => confirmBox(self ? "Stop hosting?" : `Remove ${esc(nm(h))}?`, self ? `You won't see ${esc(row.title)}'s players or payments any more.` : `${esc(nm(h))} won't be able to manage ${esc(row.title)} any more.${h.is_payee ? " Players will pay the person who made the game again." : ""}`, self ? "Stop hosting" : "Remove", async () => {
              await hostAct(() => db.rpc("host_remove_cohost", { p_game: GID, p_user: h.user_id }), self ? "You've stopped hosting this game." : `${nm(h)} removed.`, sh && !self);
              if (self && sh) route();
              else if (self && stack.length && stack[stack.length - 1].type === "hosts") { stack.pop(); route(); }
            }, true) }], sh ? shareOpener : k);
          if (sh) { shareBackTo(() => openHostsSheet()); shareSlide(1); }
        });
        /* Add a co-host (option B, Joseph 24 Dec 2026): a search field, then up to three of this
           game's players in dotted rows with + Add. Typing searches everyone on Campa. */
        const q = document.getElementById("hsQ"), res = document.getElementById("hsRes");
        const isHost = (u) => u === row.host_id || hostsList.some((h) => h.user_id === u);
        const dot = (ppl, sub) => ppl.map((x) => `<div class="hsrow"><span class="lhav">${esc((x.f || "?").slice(0, 1).toUpperCase())}</span><div class="main"><b>${esc(x.n)}</b><span>${esc(sub)}</span></div><button type="button" class="btn btn-outline btn-sm hsadd" data-add="${x.id}" data-n="${esc(x.n)}" aria-label="Add ${esc(x.n)} as a co-host">+ Add</button></div>`).join("");
        const wire = () => res.querySelectorAll("[data-add]").forEach((b) => b.onclick = () => {
          confirmBox(`Make ${esc(b.dataset.n)} a co-host?`, `They'll be able to manage ${esc(row.title)}'s players and payments.`, "Make co-host", () => {
            q.value = "";
            hostAct(() => db.rpc("host_add_cohost", { p_game: GID, p_user: b.dataset.add }), `${b.dataset.n} is now a co-host.`, sh);
          });
        });
        const sugg = () => {
          const ppl = going().filter((b) => b.user_id && !isHost(b.user_id) && !(who && b.user_id === who.id)).slice(0, 3)
            .map((b) => ({ id: b.user_id, f: (b.profiles || {}).first_name, n: nameOf(b) }));
          res.innerHTML = ppl.length ? `<h3 class="hsl">Playing in this game</h3>${dot(ppl, "Playing")}` : '<p class="hint" style="margin-top:10px">Players in this game show here. Anyone else on Campa, search by name.</p>';
          wire();
        };
        sugg();
        let tm = 0, seq = 0;
        q.oninput = () => {
          clearTimeout(tm);
          const v = q.value.trim();
          if (v.length < 2) { seq++; sugg(); return; }
          tm = setTimeout(async () => {
            const my = ++seq;
            res.innerHTML = skRows("Searching", 2);
            let data = null, bad = null;
            try { const q2 = await db.rpc("find_people", { p_query: v }); data = q2.data; bad = q2.error; } catch (e) { bad = e; }
            if (my !== seq) return;
            if (bad) { res.innerHTML = `<p class="hint">${esc(word(bad))}</p>`; return; }
            const ppl = (data || []).filter((x) => !isHost(x.user_id)).map((x) => ({ id: x.user_id, f: x.first_name, n: `${x.first_name} ${x.last_initial ? x.last_initial + "." : ""}`.trim() }));
            res.innerHTML = ppl.length ? `<h3 class="hsl">On Campa</h3>${dot(ppl, "Add as co-host")}` : '<p class="hint" style="margin-top:10px">No one found. Ask them to sign up first.</p>';
            wire();
          }, 250);
        };
      },
    };
  };
  VIEWS.getpaid = function (v) {
    if (!loaded) return origGetpaid.apply(this, arguments);
    const st = gpState(), price = (row && row.price_cents) || 1200;
    const rowsOn = [["payouts", "Payouts", "What's coming to your bank, and past payouts"],
      ["payments", "Payments", "Every player payment. Refund from here."],
      ["account", "Bank and details", "Change your bank account, name or address"]];
    const top = st === "on"
      ? `<div class="walletcard"><span>Card payments</span><b>On</b><small>Paid out every Monday to your bank · <span class="gpst">Payouts on</span></small></div>`
      : st === "checking"
      ? `<div class="walletcard"><span>Card payments</span><b>Checking</b><small>Stripe is checking your details, usually within minutes. We'll switch card payments on as soon as it's done.</small></div>`
      : `<p class="gplead">Let players pay you by card, Apple Pay or Google Pay when they join. ${adminMe ? "Money goes to your bank every Monday." : "Campa holds the money until the game is played, then pays it to your bank on the Monday after."} Stripe, Campa's payment partner, checks your identity, as the law requires. About 5 minutes, all inside Campa.</p>
         <ul class="gptick">${[["Your legal name and date of birth", "As on your photo ID"], ["Your home address", ""], ["Your bank BSB and account number", "Where your payouts go"], ["Photo ID, only if Stripe asks", ""]].map(([a, b2]) => `<li>${TK}<span>${a}${b2 ? `<small>${b2}</small>` : ""}</span></li>`).join("")}</ul>
         <button type="button" class="btn btn-primary btn-block" id="gpSetup">${st === "started" ? "Carry on setting up" : "Set up card payments"}</button>`;
    /* Hosts set up only their PayID: card, Apple Pay and Google Pay go through Campa, which pays hosts their share.
       The card set-up stays for the Campa admin and anyone who has already started it (option B, Joseph Spanti, 25 Dec 2026). */
    /* Every host can set up card payments now (Joseph Spanti, 1 Jan 2027, BACKLOG 470, decision 5 option B): a player's own
       paid game needs it. Their card money is held by Campa until the game is played (decision 4 option A). The PayID-only
       page below stays for nobody, kept for reference until the live test shows the new one works. */
    if (!pgOn && st === "none" && !adminMe) return {
      title: "Get paid",
      html: `<p class="gplead">Players paying by bank transfer send your price straight to your PayID. You tick them off in Manage game.</p>
        <h2 class="sec">Your PayID</h2>
        <div class="list"><button type="button" class="row" id="gpPayid"><div class="main"><b>Your PayID</b><span>${hostAcct && hostAcct.payid ? esc(hostAcct.payid) : "Not set"}</span></div>${edBtn(hostAcct && hostAcct.payid ? "Edit" : "Add")}</button></div>
        ${hostAcct && hostAcct.payid && hostAcct.payid_from_invite ? '<p class="hint" style="margin-top:8px">Added by Campa from your host invite. Check it and Edit it if it has changed.</p>' : ""}
        <p class="hint" style="margin-top:10px">Card, Apple Pay and Google Pay go through Campa. You still get the full $15 from each player, paid out on Mondays.</p>`,
      after() {
        document.getElementById("gpPayid").onclick = () => setPayid(() => { if (stack.length && stack[stack.length - 1].type === "getpaid") route(); });
      },
    };
    return {
      title: "Get paid",
      html: `${st !== "none" ? '<div id="gpBanner" class="gpbanner"></div>' : ""}${top}
        ${st === "on" || st === "checking" ? `<h2 class="sec">Card payments</h2><div class="list">${rowsOn.map(([k, t, d]) => `<button type="button" class="row" data-gps="${k}"><div class="main"><b>${t}</b><span>${d}</span></div></button>`).join("")}</div>` : ""}
        ${payWays(price / 100)}
        <h2 class="sec">Bank transfer (PayID)</h2>
        <div class="list"><button type="button" class="row" id="gpPayid"><div class="main"><b>Your PayID</b><span>${hostAcct && hostAcct.payid ? esc(hostAcct.payid) : "Not set"}</span></div>${edBtn(hostAcct && hostAcct.payid ? "Edit" : "Add")}</button></div>
        <div class="gpsecure" style="margin-top:16px">${SHIELD}<span>Your bank and ID details go straight to Stripe. Campa never sees or stores them, and there's no separate Stripe login.</span></div>`,
      after() {
        const su = document.getElementById("gpSetup"); if (su) su.onclick = () => push({ type: "stripe", c: "onboarding" });
        document.querySelectorAll("[data-gps]").forEach((x) => x.onclick = () => push({ type: "stripe", c: x.dataset.gps }));
        document.getElementById("gpPayid").onclick = () => setPayid(() => { if (stack.length && stack[stack.length - 1].type === "getpaid") route(); });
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
        <div id="gpConnect" class="gpconnect"></div>`,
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
  /* Campa admin (Joseph Spanti, 24 Dec 2026, option A). A host alert copied to the admin says which game it's about,
     so the nights can be told apart, and who it went to. */
  function adminLine(app, to) {
    const g = app != null && games.find((x) => x.id === app);
    const when = g && typeof dateLabel === "function" && Number.isInteger(g.week) ? dateLabel(g.week * 7 + g.day) : "";
    return `<span class="nfor">${esc([g ? g.title : "", when].filter(Boolean).join(" · ") || "A TRIAL game")}<small> · for ${esc(safe(to))}</small></span>`;
  }
  /* Settings › Campa admin: only the admin sees it. Alerts on or off, and which games. */
  const ADM_IC = '<svg class="i srowic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/></svg>';
  const admGames = () => LIVE.map((e) => games.find((x) => x.id === e.app) && { gid: e.gid, g: games.find((x) => x.id === e.app) }).filter((x) => x && !x.g.cancelled);
  function admSub() {
    const m = (adminMe && adminMe.muted) || [], all = admGames(), on = all.filter((x) => !m.includes(x.gid)).length;
    return on === all.length ? "All TRIAL games" : on ? `${on} of ${all.length} games` : "No games";
  }
  async function admSave(alerts, muted) {
    const r = await db.rpc("campa_admin_set", { p_alerts: alerts, p_muted: muted }).then((x) => x, () => ({ error: true }));
    if (r.error || !r.data) { toast("That didn't save. Check your connection and try again.", "warn"); return false; }
    adminMe = r.data; window.campaAdmin = adminMe; return true;
  }
  function drawAdminBox() {
    try { if (window.syncGetPaid) syncGetPaid(); } catch (x) {}
    const tab = document.getElementById("tab-settings"), old = document.getElementById("adminSet");
    if (!adminMe) drawAdmTabs();
    if (!adminMe && !adminTwoStep) { if (old) old.remove(); return; }
    if (!tab) return;
    const box = old || document.createElement("div");
    box.id = "adminSet";
    /* Two-step sign-in for the Campa admin (pen test 411, Joseph Spanti, 29 Dec 2026): until the code from an
       authenticator app is typed on this phone, the admin account is a normal player. */
    if (adminTwoStep) {
      box.innerHTML = `<button type="button" class="admhub" id="admTwoStep"><span class="main"><b>Admin hub</b><small>Opens after the code from your authenticator app</small></span><span class="admcnt">Enter code</span></button>`;
      if (!old) { const first = tab.querySelector(".set-group"); if (first) first.parentNode.insertBefore(box, first); else tab.appendChild(box); }
      box.querySelector("#admTwoStep").onclick = openTwoStep;
      return;
    }
    /* The Admin hub (Joseph Spanti, 29 Dec 2026, Board 3 option C): one dark card that opens everything you look up.
       Admin alerts and Games moved into it. */
    const np = document.querySelectorAll("#tab-notifications [data-admprob] .unreaddot").length;
    box.innerHTML = `<button type="button" class="admhub" id="admHub"><span class="main"><b>Admin hub</b><small id="admHubSub">Numbers, problems and admin alerts</small></span>${np ? `<span class="admcnt">${np} new</span>` : ""}</button>`;
    if (!old) { const first = tab.querySelector(".set-group"); if (first) first.parentNode.insertBefore(box, first); else tab.appendChild(box); }
    box.querySelector("#admHub").onclick = () => push({ type: "adminhub" });
    admNumbers().then((d) => { const sub = document.getElementById("admHubSub"); if (d && sub) sub.textContent = `${d.paid_week} paid this week`; });
    drawAdmTabs();
  }
  /* ---- Alerts › Admin tab: things that happen. Problems and the admin's copies of host alerts. ---- */
  const ADM_WARN = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2.5 20h19Z"/><path d="M12 10v4.5M12 17.5h.01"/></svg>';
  let admTab = "yours";
  function admTabPaint() {
    const sc = document.getElementById("tab-notifications"), bar = document.getElementById("nAdmTabs"); if (!sc || !bar) return;
    sc.classList.toggle("admtab-yours", admTab === "yours"); sc.classList.toggle("admtab-admin", admTab === "admin");
    bar.querySelectorAll("[data-ntab]").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.ntab === admTab)));
    const n = sc.querySelectorAll(":scope > .list [data-adm] .unreaddot").length, dot = bar.querySelector(".tdot");
    if (dot) { dot.textContent = n > 99 ? "99+" : n; dot.classList.toggle("hidden", !n); }
    const em = document.getElementById("nAdmEmpty"); if (em) em.classList.toggle("hidden", admTab !== "admin" || !!sc.querySelector(":scope > .list [data-adm]"));
  }
  function drawAdmTabs() {
    const sc = document.getElementById("tab-notifications"); if (!sc) return;
    let bar = document.getElementById("nAdmTabs");
    if (!adminMe) { if (bar) bar.remove(); const e = document.getElementById("nAdmEmpty"); if (e) e.remove(); sc.classList.remove("admtab-yours", "admtab-admin"); return; }
    if (!bar) {
      const head = sc.querySelector(".pagehead"); if (!head) return;
      head.insertAdjacentHTML("afterend", `<div class="ttabs seg3" id="nAdmTabs" role="tablist" aria-label="Alerts sections"><button type="button" role="tab" data-ntab="yours" aria-selected="true">Yours</button><button type="button" role="tab" data-ntab="admin" aria-selected="false">Admin <span class="tdot hidden"></span></button></div><p class="hint hidden" id="nAdmEmpty">Nothing here yet. Problems in the app and your copies of host alerts show here.</p>`);
      bar = document.getElementById("nAdmTabs");
      bar.addEventListener("click", (e) => { const b = e.target.closest("[data-ntab]"); if (!b) return; admTab = b.dataset.ntab; admTabPaint(); });
      sc.addEventListener("click", (e) => { const r = e.target.closest("[data-admprob]"); if (r && !e.target.closest(".sa")) push({ type: "adminprobs" }); });
      if (typeof window.updateNBadge === "function" && !window.updateNBadge._adm) { const u0 = window.updateNBadge; const w = function () { const o = u0.apply(this, arguments); try { admTabPaint(); } catch (e) {} return o; }; w._adm = 1; window.updateNBadge = w; }
      loadAlerts();   // rows drawn before the admin was known get their Admin mark
    }
    admTabPaint();
  }
  /* ---- Settings › Admin hub: things you look up. Numbers, Problems, Admin alerts. ---- */
  let admNumP = null, admNumAt = 0;
  function admNumbers(fresh) {
    if (!adminMe) return Promise.resolve(null);
    if (!admNumP || fresh || Date.now() - admNumAt > 60000) { admNumAt = Date.now(); admNumP = db.rpc("admin_numbers").then((r) => (r && !r.error && r.data) || null, () => null); }
    return admNumP;
  }
  const ADM_GOAL = 2800;   // Campa's first goal: paid spots a week (DECISIONS, 24 Dec 2026)
  const admWeekCard = (d) => `<div class="admcard"><span class="admbig">${d ? Number(d.paid_week) || 0 : "–"}</span><div class="main">Paid spots this week<div class="admbar"><i style="width:${d ? Math.min(100, (Number(d.paid_week) || 0) / ADM_GOAL * 100) : 0}%"></i></div>Goal ${ADM_GOAL.toLocaleString("en-AU")} a week</div></div>`;
  const admWhen = (t) => { try { return new Date(t).toLocaleDateString("en-AU", { weekday: "short", day: "numeric", month: "short", timeZone: "Australia/Brisbane" }).replace(",", ""); } catch (e) { return ""; } };
  const admTime = (t) => { try { const d = new Date(t), today = new Date().toDateString() === d.toDateString();
    return (today ? "Today" : admWhen(t)) + " " + d.toLocaleTimeString("en-AU", { hour: "numeric", minute: "2-digit" }).replace(" ", "").toLowerCase(); } catch (e) { return ""; } };
  const admNotYet = `<p class="hint">This isn't set up yet. It starts once Campa's database step for the Admin hub has been run.</p>`;
  const subBtn = 'style="width:100%;border-left:0;border-right:0;border-top:0;background:none;text-align:left;cursor:pointer"';
  if (typeof VIEWS !== "undefined") {
    VIEWS.adminhub = () => ({ title: "Admin hub", html: adminMe ? `<div id="admHubNum">${admWeekCard(null)}</div>
      <div class="set-group">
        <button type="button" class="toggle" id="admGoNum" ${subBtn}><svg class="i srowic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 20v-6M9 20V8M15 20v-9M21 20V4"/></svg><span>Numbers<small>Sign-ups, joins and where people stop</small></span></button>
        <button type="button" class="toggle" id="admGoProb" ${subBtn}><svg class="i srowic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2.5 20h19Z"/><path d="M12 10v4.5M12 17.5h.01"/></svg><span>Problems<small id="admProbSub">What went wrong in the app, last 7 days</small></span></button>
      </div>
      <div class="set-group">
        <div class="toggle">${ADM_IC}<span>Admin alerts<small>Every host alert for every TRIAL game</small></span><button type="button" class="switch" role="switch" id="admAlerts" aria-label="Admin alerts" aria-checked="${adminMe.alerts !== false}"></button></div>
        <div class="toggle"><svg class="i srowic" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg><span>Games<small id="admSub">${esc(admSub())}</small></span><button type="button" class="btn btn-secondary btn-sm" id="admGames">Edit</button></div>
        <div class="toggle"><svg class="i srowic" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg><span>Two-step sign-in<small>Done on this phone</small></span></div>
      </div>
      <p class="admnote">Only you see this. Hosts and players never see you as a host.</p>` : `<p class="hint">Only the Campa admin can open this.</p>`,
      after: () => { if (!adminMe) return;
        const sw = document.getElementById("admAlerts");
        sw.onclick = async () => { const on = sw.getAttribute("aria-checked") !== "true"; sw.setAttribute("aria-checked", String(on));
          if (!(await admSave(on, null))) sw.setAttribute("aria-checked", String(!on)); else toast(on ? "Admin alerts on" : "Admin alerts off"); };
        document.getElementById("admGames").onclick = openAdminGames;
        document.getElementById("admGoNum").onclick = () => push({ type: "adminnums" });
        document.getElementById("admGoProb").onclick = () => push({ type: "adminprobs" });
        admNumbers().then((d) => { const el = document.getElementById("admHubNum"); if (el && d) el.innerHTML = admWeekCard(d); });
      } });
    /* Numbers (Board 4 option B): what happened, and where people stop. Test accounts and the admin never count. */
    VIEWS.adminnums = () => ({ title: "Numbers", html: `<div id="admNums"><p class="hint">Loading...</p></div>`,
      after: () => { admNumbers(true).then((d) => { const el = document.getElementById("admNums"); if (!el) return;
        if (!d) { el.innerHTML = admNotYet; return; }
        const st = d.steps || {}, top = Math.max(1, Number(st.opened) || 0, Number(st.tapped) || 0, Number(st.got) || 0), wd = (n) => Math.round((Number(n) || 0) / top * 150);
        const gs = d.games || [], pid = gs.reduce((a, g) => a + (Number(g.payid) || 0), 0), card = gs.reduce((a, g) => a + (Number(g.card) || 0), 0), cr = gs.reduce((a, g) => a + (Number(g.credit) || 0), 0);
        const other = Math.max(0, (Number(st.left) || 0) - (Number(st.left_card) || 0) - (Number(st.left_payid) || 0));
        el.innerHTML = `${admWeekCard(d)}
          <div class="adm3"><div><b>${Number(d.signed_up) || 0}</b><small>Signed up</small></div><div><b>${Number(d.joined) || 0}</b><small>Joined a game</small></div><div><b>${Number(d.paid) || 0}</b><small>Paid</small></div></div>
          <div class="admitem"><b>Where people stop</b><small style="margin-bottom:8px">This week, nobody named</small>
            ${st.since ? `<div class="admfun"><i style="width:${wd(st.opened)}px"></i><span>${Number(st.opened) || 0} opened a game</span></div>
            <div class="admfun"><i style="width:${wd(st.tapped)}px"></i><span>${Number(st.tapped) || 0} tapped Pay &amp; play</span></div>
            <div class="admfun"><i style="width:${wd(st.got)}px"></i><span>${Number(st.got) || 0} got a spot</span></div>
            <small style="margin-top:8px">${Number(st.left) ? `<span class="admw">${st.left} left at the pay sheet</span><br>${[st.left_card ? st.left_card + " had picked card" : "", st.left_payid ? st.left_payid + " bank transfer" : "", other ? other + " hadn't picked" : ""].filter(Boolean).join(" · ")}` : "Nobody has left at the pay sheet."}</small>
            <small>Counting since ${esc(admWhen(st.since))}.</small>` : `<small>Nothing counted yet. It starts with the next player who opens a game.</small>`}</div>
          <h2 class="sec">By game</h2>
          ${gs.length ? gs.map((g) => `<div class="admitem"><b>${esc(admWhen(g.starts_at))}</b><small>${esc(g.title || "")}</small><small>${Number(g.spots) || 0} of ${Number(g.capacity) || 0} spots · ${Number(g.paid) || 0} paid · ${money((Number(g.collected_cents) || 0) / 100)} collected</small></div>`).join("") : `<p class="hint">No games this week.</p>`}
          <h2 class="sec">How they paid</h2>
          <div class="set-group"><div class="admpay"><span>Bank transfer (PayID)</span><b>${pid}</b></div><div class="admpay"><span>Card, Apple Pay, Google Pay</span><b>${card}</b></div>${cr ? `<div class="admpay"><span>Campa credit</span><b>${cr}</b></div>` : ""}</div>
          <p class="admnote">Test accounts and you aren't counted. A bank transfer counts as paid once the host confirms it.</p>`; }); } });
    /* Problems: the last 7 days, one row for each problem, payment problems first. No names. */
    VIEWS.adminprobs = () => ({ title: "Problems", html: `<div id="admProbs"><p class="hint">Loading...</p></div>`,
      after: () => { if (!adminMe) return;
        db.rpc("admin_problems").then((r) => (r && !r.error && r.data) || null, () => null).then((list) => { const el = document.getElementById("admProbs"); if (!el) return;
          if (!list) { el.innerHTML = admNotYet; return; }
          if (!list.length) { el.innerHTML = `<p class="hint">Nothing has gone wrong in the last 7 days.</p>`; return; }
          const gname = (gid) => { const e = LIVE.find((x) => x.gid === gid), g = e && games.find((x) => x.id === e.app); return g ? g.title : ""; };
          el.innerHTML = `<p class="hint" style="margin:0 0 12px">Things that went wrong in the app in the last 7 days. Nobody is named.</p>` + list.map((p) => `<div class="admitem"><b>${esc(p.what || "")}</b>
            <small><span class="admw">${Number(p.people) || 1} ${Number(p.people) === 1 ? "person" : "people"}</span>${Number(p.times) > Number(p.people) ? ` · ${p.times} times` : ""} · ${esc([p.device, p.browser].filter(Boolean).join(", "))}</small>
            <small>${esc([p.screen, p.game_id ? gname(p.game_id) : ""].filter(Boolean).join(" · "))}</small>
            <small>${p.first_at && p.first_at !== p.last_at ? "First " + esc(admTime(p.first_at)) + " · last " + esc(admTime(p.last_at)) : esc(admTime(p.last_at))}${p.kind === "payment" ? " · while paying" : ""}</small></div>`).join("") +
            `<p class="admnote">Kept for 30 days, then deleted.</p>`; }); } });
  }
  async function openTwoStep() {
    const pop = document.getElementById("sharePop"); if (!pop) return;
    if (pop.classList.contains("hidden")) shareOpener = document.activeElement;
    shareBackTo(null);
    const body = document.getElementById("shareBody");
    document.getElementById("shareTitle").textContent = "Two-step sign-in";
    body.innerHTML = `<p class="hint" style="margin:0 0 12px">Loading...</p>`;
    document.getElementById("shareBg").classList.remove("hidden"); pop.classList.remove("hidden");
    const fail = (m) => { body.innerHTML = `<p class="hint" style="margin:0 0 12px">${esc(m)}</p>`; };
    const f = await db.auth.mfa.listFactors().then((x) => x, () => ({ error: true }));
    if (!f || f.error) return fail("That didn't load. Check your connection and try again.");
    let factor = (f.data.totp || []).find((x) => x.status === "verified"), setup = null;
    if (!factor) {
      // A set-up that was never finished is started again.
      for (const x of (f.data.all || []).filter((x) => x.factor_type === "totp" && x.status !== "verified")) { try { await db.auth.mfa.unenroll({ factorId: x.id }); } catch (e) {} }
      const e = await db.auth.mfa.enroll({ factorType: "totp", friendlyName: "Campa admin" }).then((x) => x, () => ({ error: true }));
      if (!e || e.error || !e.data) return fail("Two-step sign-in couldn't start. Try again.");
      factor = e.data; setup = e.data.totp;
    }
    body.innerHTML = (setup ? `<p class="hint" style="margin:0 0 12px">Scan this with your iPhone's Passwords app (Add verification code) or an authenticator app. Then type the 6-digit code it shows.</p>
        <div style="display:flex;justify-content:center;margin:0 0 10px"><img alt="Two-step sign-in code to scan" src="${esc(setup.qr_code)}" width="180" height="180" style="background:#fff;border-radius:12px"></div>
        <p class="admnote" style="text-align:center">Can't scan? Type this key instead:<br><b style="user-select:all;-webkit-user-select:all;letter-spacing:.04em">${esc(setup.secret)}</b></p>`
      : `<p class="hint" style="margin:0 0 12px">Type the 6-digit code your authenticator app shows for Campa.</p>`) +
      `<label class="field"><span>Code</span><input type="text" id="admCode" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="123456"></label>
      <button type="button" class="btn btn-primary btn-block" id="admCodeGo" style="margin-top:12px">${setup ? "Turn on" : "Confirm"}</button>`;
    const inp = document.getElementById("admCode"), go = document.getElementById("admCodeGo");
    /* Turn on stays pale until all 6 digits are in (Joseph Spanti, 29 Dec 2026). */
    const ready = () => { const d = (inp.value || "").replace(/\D/g, "").length !== 6; go.disabled = d; go.setAttribute("aria-disabled", String(d)); };
    inp.addEventListener("input", ready); inp.addEventListener("change", ready); ready();
    go.onclick = async () => {
      const code = (inp.value || "").replace(/\D/g, "");
      if (code.length !== 6) { toast("Type the 6-digit code.", "warn"); return; }
      go.disabled = true;
      const r = await db.auth.mfa.challengeAndVerify({ factorId: factor.id, code }).then((x) => x, () => ({ error: true }));
      if (!r || r.error) { go.disabled = false; toast("That code didn't work. Check the time on your phone and try the newest code.", "warn"); return; }
      toast("Two-step sign-in done");
      setTimeout(() => location.reload(), 600);   // admin tools load with the stronger sign-in
    };
    setTimeout(() => { try { inp.focus(); } catch (e) {} }, 50);
  }
  function openAdminGames() {
    const pop = document.getElementById("sharePop"); if (!pop) return;
    if (pop.classList.contains("hidden")) shareOpener = document.activeElement;
    shareBackTo(null);
    const m = (adminMe && adminMe.muted) || [];
    document.getElementById("shareTitle").textContent = "Admin alerts";
    document.getElementById("shareBody").innerHTML = `<p class="admnote" style="margin:0 0 10px">Alerts come for the games switched on.</p><div class="set-group">${admGames().map(({ gid, g }) =>
      `<div class="toggle"><span>${esc(g.title)}<small>${esc(typeof dateLabel === "function" && Number.isInteger(g.week) ? dateLabel(g.week * 7 + g.day) : "")}</small></span><button type="button" class="switch" role="switch" data-admg="${esc(gid)}" aria-label="${esc(g.title)}" aria-checked="${!m.includes(gid)}"></button></div>`).join("")}</div>`;
    document.getElementById("shareBg").classList.remove("hidden"); pop.classList.remove("hidden");
    document.querySelectorAll("#shareBody [data-admg]").forEach((sw) => { sw.onclick = async () => {
      const on = sw.getAttribute("aria-checked") !== "true", cur = (adminMe && adminMe.muted) || [];
      const next = on ? cur.filter((x) => x !== sw.dataset.admg) : [...new Set([...cur, sw.dataset.admg])];
      sw.setAttribute("aria-checked", String(on));
      if (!(await admSave(null, next))) sw.setAttribute("aria-checked", String(!on));
      const sub = document.getElementById("admSub"); if (sub) sub.textContent = admSub();
    }; });
  }
  // Kept for older callers: opens Get paid.
  function openOnboarding() { closePay(); push({ type: "getpaid" }); }

  /* ------------------------------------------------------------- Report and Block */
  /* Real reports and blocks (Joseph Spanti, 22 Dec 2026, TRIAL). A report is saved in the database and alerts Joseph. Block is
     saved with your account, so it's the same on every phone. The database stops messages both ways and any alerts from
     theirs. What they've written is hidden here. */
  let blockedBy = new Map(), blockOwner = null;
  async function loadBlocks() {
    if (!who) return; const me = who.id;
    if (blockOwner !== me) { blockOwner = me; blockedBy = new Map(); }
    try {
      const { data, error } = await db.from("blocks").select(`blocked_id,person:profiles!blocks_blocked_id_fkey(first_name,${LN})`).order("created_at", { ascending: true });
      if (error || !data || !who || who.id !== me) return;
      blockedBy = new Map(data.map((x) => [x.blocked_id, nameOf({ user_id: x.blocked_id, profiles: x.person })]));
    } catch (e) {}
  }
  window.__campaSafety = {
    blocks: () => [...blockedBy].map(([id, name]) => ({ id, name })),
    async block(id, name, on) {
      let bad = null;
      try { const { error } = await db.rpc("set_block", { p_user: id, p_on: on }); bad = error || null; } catch (e) { bad = e; }
      if (bad) { toast(word(bad), "warn"); return false; }
      if (on) blockedBy.set(id, name || "Player"); else blockedBy.delete(id);
      const k = "dm-" + id;
      if (on) { const open = dmOpenKey() === k; delete chats[k]; if (open) closeSheet(); document.querySelectorAll("#nList [data-msgchat][data-nid]").forEach((r) => { const n = r.dataset.from; if (n === id) (r.closest(".swipe") || r).remove(); }); updateNBadge(); }
      else loadMessages();
      if (chatState === "on") { const o = openChat(); chatKeys().forEach(buildChat); if (o) drawChat(o); updateMsgBadge(); }
      toast(on ? `${name} is blocked. You can't message each other, and you won't see what they write.` : `${name} is unblocked.`);
      return true;
    },
    /* Answers true once the report is saved. */
    async report(kind, reason, details, ref, name) {
      const e = ref.game != null ? LIVE.find((x) => x.app === ref.game) : null, sample = ref.game != null && !e ? games.find((x) => x.id === ref.game) : null;
      const grp = ref.group && liveGroup && liveGroup.key === "grp-" + ref.group;
      if ((kind === "message" && !ref.message && !ref.dm) || (sample && sample.test)) return true; // a test chat or test game: nothing in it is real
      try {
        const { error } = await db.rpc("send_report", { p_kind: kind, p_reason: reason, p_details: details || null, p_user: ref.user || null, p_game: e ? e.gid : null,
          p_group: grp ? liveGroup.id : null, p_chat_message: ref.message || null, p_direct_message: ref.dm || null, p_about: sample ? sample.title : ref.group || null });
        if (error) throw error;
        return true;
      } catch (x) { toast(word(x), "warn"); return false; }
    },
  };

  /* ------------------------------------------------------------- Messages */
  /* Real messages between a game's hosts and its players (Joseph Spanti, 21 Dec 2026). The host starts one from the
     three-dot menu in Payments, and the player gets an alert and can reply. The database only ever hands over your own
     messages. They're read every 20 seconds, or every 5 while one of these chats is open. */
  let dmReady = false, dmBusy = false, dmOwner = null;
  const dmGame = {}, dmIdOf = (k) => k.slice(3);
  /* Community › People: Following, then Your groups, then Recommended (Joseph Spanti, 23 Dec 2026, option A).
     Everyone who signs up is in the group, so Your groups is everyone. Recommended picks out people at your level
     you haven't played with yet. Each person shows once: Following first, then Recommended, then Your groups. */
  let everyone = null, follows = new Set(), followsOn = false, pplBusy = false;
  const hostIdsBy = {};
  /* The group's Members tab: everyone signed up to TRIAL, as People shows them, so test accounts stay hidden the same way.
     Hosts read as on the game pages ("Cameron", "James D."), and only hosts the game pages name, so the hidden Campa
     admin never shows as a host (Joseph, 1 Jan 2027, audit 1). null until the list has loaded. */
  const knownName = (p) => { const f = safe(p.first_name), l = safe(p.last_name).slice(0, 1).toUpperCase(), known = typeof FACE_SRC === "object" ? Object.keys(FACE_SRC) : [];
    const k = known.find((n) => { const [a, b] = n.split(" "); return a === f && (!b || !l || b[0] === l); }); return k || (l ? `${f} ${l}.` : f) || "Player"; };
  window.__campaMembers = () => {
    if (!everyone || !who) return null;
    const hostIds = new Set();
    LIVE.forEach((e) => {
      const ag = games.find((x) => x.id === e.app); if (!ag || (typeof isLater === "function" && isLater(ag))) return;
      const named = [ag.poster, ...(ag.hosts || []).map((h) => h.n)].filter(Boolean);
      (hostIdsBy[e.gid] || []).forEach((id) => { const p = everyone.find((q) => q.id === id); if (p && named.includes(knownName(p))) hostIds.add(id); });
    });
    return everyone.map((p) => p.id === who.id ? "You" : hostIds.has(p.id) ? knownName(p) : dmName(p)).concat(everyone.some((p) => p.id === who.id) ? [] : ["You"]);
  };
  async function loadPeople() {
    if (pplBusy || !who) return; pplBusy = true;
    try {
      const me = who.id;
      const [p, f] = await Promise.all([db.from("profiles").select(`id,first_name,${LN},tennis_level`).limit(2000), db.from("follows").select("followee_id").limit(600)]);
      if (!who || who.id !== me) return;
      if (!p.error && Array.isArray(p.data)) everyone = p.data;
      /* Everyone's own photo, for People (Joseph, 2 Jan 2027). Never holds the list up: it draws again once they're in. */
      if (everyone && window.CampaPhotos) CampaPhotos.learn(everyone.filter((q) => q.id !== me).map((q) => ({ id: q.id, name: dmName(q) }))).then(() => { try { renderPeople(); } catch (x) {} }, () => {});
      followsOn = !f.error; if (!f.error) follows = new Set((f.data || []).map((r) => r.followee_id));
      try { renderPeople(); } catch (x) {}
      try { if (window.refreshGroupMembers) window.refreshGroupMembers(); } catch (x) {}
    } catch (e) {} finally { pplBusy = false; }
  }
  const NIGHTS = ["Sundays", "Mondays", "Tuesdays", "Wednesdays", "Thursdays", "Fridays", "Saturdays"];
  window.__campaPeople = () => {
    const by = {};
    /* Games hidden from you (Sun 17, the Wednesdays) give no View game row and no night, as they're off Home (Joseph, 1 Jan 2027). */
    const hid = (e) => { const ag = games.find((x) => x.id === e.app); return !!ag && typeof isLater === "function" && isLater(ag); };
    const shown = LIVE.filter((e) => !hid(e)), shownGids = new Set(shown.map((e) => e.gid));
    shown.forEach((e) => (peopleIn[e.gid] || []).forEach((p) => {
      const x = by[p.id] = by[p.id] || { id: p.id, name: p.name, games: [], host: false, can: false, gid: null };
      if (!x.games.some((y) => y.id === e.app)) x.games.push({ title: p.game, id: e.app });
      if (p.host) x.host = true;
      if (p.can && !x.can) { x.can = true; x.gid = e.gid; }
    }));
    Object.values(by).forEach((x) => { x.shared = true; });
    const meRow = everyone && who && everyone.find((p) => p.id === who.id), myLevel = meRow && meRow.tennis_level;
    (everyone || []).forEach((p) => {
      if (!who || p.id === who.id) return;
      const x = by[p.id] = by[p.id] || { id: p.id, name: dmName(p), games: [], host: false, can: false, gid: null, shared: false };
      x.level = safe(p.tennis_level).slice(0, 30) || null;
    });
    /* Hosts read as on the game pages ("Cameron"), so their photo shows and a tap opens their host page (Joseph, 2 Jan 2027). */
    Object.values(by).forEach((x) => { if (!x.host) return; const p = (everyone || []).find((q) => q.id === x.id); if (p) x.name = knownName(p); });
    Object.values(by).forEach((x) => {
      const days = [...new Set(Object.entries(inAll).filter(([gid, g]) => shownGids.has(gid) && g.ids.includes(x.id)).map(([, g]) => g.day))].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7));
      x.nights = days.map((d) => NIGHTS[d]);
      x.follow = follows.has(x.id); x.canFollow = followsOn;
      x.sec = x.follow ? "f" : myLevel && x.level === myLevel && !x.shared ? "r" : "g";
    });
    return Object.values(by);
  };
  window.__campaFollow = async (id, on, name) => {
    try { const { error } = await db.rpc("set_follow", { p_user: id, p_on: !!on }); if (error) throw error; }
    catch (e) { toast(word(e), "warn"); return false; }
    if (on) follows.add(id); else follows.delete(id);
    return true; // the page says so, with Undo
  };
  window.__campaDmGame = (id, gid) => { dmGame[id] = gid; };
  window.__campaDmReady = () => dmReady;
  window.__campaDmLoad = () => loadMessages();
  const dmName = (p) => p ? `${p.first_name || "Player"} ${String(p.last_name || "").slice(0, 1).toUpperCase()}`.trim() + (p.last_name ? "." : "") : "Player";
  /* The app's clock runs on Gold Coast time, so message times are moved to match it. */
  const dmTs = (t) => new Date(t).getTime() + Math.round((NOW_BNE().getTime() - Date.now()) / 6e4) * 6e4;
  const dmOpenKey = () => (typeof sheetKey !== "undefined" && realDM(sheetKey) && !document.getElementById("sheet").classList.contains("hidden")) ? sheetKey : null;
  async function loadMessages() {
    if (dmBusy || !who) return; dmBusy = true;
    try {
      const me = who.id;
      const { data, error } = await db.from("direct_messages")
        .select(`id,sender_id,recipient_id,game_id,body,created_at,read_at,sender:profiles!direct_messages_sender_id_fkey(first_name,${LN}),recipient:profiles!direct_messages_recipient_id_fkey(first_name,${LN})`)
        .order("id", { ascending: false }).limit(300);
      if (error || !data || !who || who.id !== me) return;
      /* Someone else signed in on this phone: never leave the last person's messages behind. */
      if (dmOwner && dmOwner !== me) Object.keys(chats).filter(realDM).forEach((k) => delete chats[k]);
      dmOwner = me; dmReady = true;
      const by = {};
      data.slice().reverse().forEach((m) => { const mine = m.sender_id === me, o = mine ? m.recipient_id : m.sender_id; (by[o] = by[o] || { rows: [], name: dmName(mine ? m.recipient : m.sender) }).rows.push(m); });
      if (window.CampaPhotos) await CampaPhotos.learn(Object.keys(by).map((o) => ({ id: o, name: by[o].name })));
      const open = dmOpenKey(); let redraw = false;
      Object.keys(by).forEach((o) => {
        if (blockedBy.has(o)) { delete chats["dm-" + o]; return; }
        const k = "dm-" + o, c = ensureChat(k), t = by[o], last = t.rows[t.rows.length - 1].id, waiting = c.msgs.filter((m) => m.sending);
        c.title = t.name; c.dm = true; c._stamped = 1;
        if (!dmGame[o]) { const g = t.rows.filter((m) => m.game_id).pop(); if (g) dmGame[o] = g.game_id; }
        if (k === open && c._last !== last) redraw = true;
        c._last = last;
        c.msgs = t.rows.map((m) => ({ id: m.id, who: m.sender_id === me ? "You" : t.name, text: m.body, ts: dmTs(m.created_at) })).concat(waiting);
        c.unread = k === open && !document.hidden ? 0 : t.rows.filter((m) => m.recipient_id === me && !m.read_at).length;
      });
      if (redraw && document.getElementById("msgMenu").classList.contains("hidden")) showChat(open, true);
      updateMsgBadge();
    } catch (e) {} finally { dmBusy = false; }
  }
  window.__campaDmOpen = (key) => {
    if (!dmReady || !realDM(key)) return;
    const o = dmIdOf(key);
    db.rpc("mark_messages_read", { p_from: o }).then(() => {}, () => {});
  };
  /* From an open chat, or with a title from the pop-up, which shows nothing but the outcome. Answers true once it's sent. */
  window.__campaDmSend = async (key, text, title) => {
    const c = ensureChat(key), o = dmIdOf(key), m = { who: "You", text, ts: NOW_BNE().getTime(), sending: true };
    c.dm = true; c._stamped = 1; if (title) c.title = title; c.msgs.push(m);
    if (!title) showChat(key, true);
    let bad = null;
    try { const { error } = await db.rpc("send_message", { p_to: o, p_body: text, p_game: dmGame[o] || null }); bad = error || null; } catch (e) { bad = e; }
    if (bad) {
      c.msgs = c.msgs.filter((x) => x !== m);
      const i = document.getElementById("sheetIn");
      if (!title && dmOpenKey() === key) { showChat(key, true); if (!i.value) { i.value = text; if (window.sheetInFit) sheetInFit(); } }
      updateMsgBadge(); toast(word(bad), "warn"); return false;
    }
    m.sending = false; updateMsgBadge();
    loadMessages();
    return true;
  };

  /* ------------------------------------------------------------- Game and group chats */
  /* Real chats for each live game and for the group (Joseph Spanti, 21 Dec 2026). Only people mentioned with @ get an
     alert, and only hosts can use @everyone. The database checks both. Everyone else sees the number on Community.
     Read with the messages above, and again every 5 seconds while one is open; after the first load, only what changed. */
  let chatState = "loading", chatBusy = null, chatSince = null, chatOwner = null;
  const chatRows = new Map(), chatRead = {}, chatDrawn = {};
  const saved = (k) => { try { return new Set(JSON.parse(localStorage.getItem(`campa.${k}.${who && who.id}`) || "[]")); } catch (e) { return new Set(); } };
  const save = (k, set) => { try { localStorage.setItem(`campa.${k}.${who && who.id}`, JSON.stringify([...set].slice(-300))); } catch (e) {} };
  let starred = new Set(), mutedChats = new Set();
  /* The app's chat key to the database's ids, and back. */
  const chatAt = (key) => {
    if (liveGroup && key === liveGroup.key) return { group: liveGroup.id, id: liveGroup.id };
    const e = String(key || "").startsWith("game-") && LIVE.find((x) => x.app === +key.slice(5));
    return e ? { game: e.gid, id: e.gid } : null;
  };
  const chatKeyOf = (m) => m.group_id ? (liveGroup && liveGroup.id === m.group_id ? liveGroup.key : null) : ((e) => e ? "game-" + e.app : null)(LIVE.find((x) => x.gid === m.game_id));
  const chatKeys = () => [...LIVE.map((e) => "game-" + e.app), ...(liveGroup ? [liveGroup.key] : [])];
  const rowsOf = (key) => { const at = chatAt(key); return at ? [...chatRows.values()].filter((m) => (m.group_id || m.game_id) === at.id && !blockedBy.has(m.sender_id)).sort((a, b) => a.id - b.id) : []; };
  /* Everyone in a chat, or who has written in it, with one name each: two people called Sam K. become "Sam K." and "Sam K. 2". */
  function chatFolk(key) {
    const at = chatAt(key), by = {}; if (!at) return [];
    (at.group ? Object.values(inGame) : [inGame[at.game] || {}]).forEach((x) => Object.assign(by, x));
    rowsOf(key).forEach((m) => { if (!by[m.sender_id]) by[m.sender_id] = nameOf({ user_id: m.sender_id, profiles: m.sender }); });
    if (who) delete by[who.id];
    blockedBy.forEach((n, id) => { delete by[id]; });
    const seen = {};
    return Object.keys(by).map((id) => ({ id, name: by[id] })).sort((a, b) => a.name.localeCompare(b.name) || (a.id < b.id ? -1 : 1))
      .map((x) => { const k = x.name.toLowerCase(); seen[k] = (seen[k] || 0) + 1; return seen[k] > 1 ? { id: x.id, name: x.name + " " + seen[k] } : x; });
  }
  let myName = "";
  const chatHost = (key) => {
    const at = chatAt(key); if (!at) return false;
    const on = (e) => { const g = games.find((x) => x.id === e.app); return !!(g && g.liveHost); };
    return at.group ? LIVE.some(on) : LIVE.some((e) => e.gid === at.game && on(e));
  };
  const openChat = () => (typeof sheetKey !== "undefined" && sheetKey && chatAt(sheetKey) && !document.getElementById("sheet").classList.contains("hidden")) ? sheetKey : null;
  function buildChat(key) {
    const c = ensureChat(key), me = who.id, folk = {}, waiting = c.msgs.filter((m) => m.sending), at = chatAt(key), rows = rowsOf(key);
    chatFolk(key).forEach((p) => { folk[p.id] = p.name; });
    const by = (id) => id === me ? "You" : folk[id] || "Player";
    c._stamped = 1; c.muted = mutedChats.has(at.id);
    c.msgs = rows.map((m) => {
      const re = m.reply_to && chatRows.get(m.reply_to), react = {};
      Object.keys(m.reactions || {}).forEach((e) => { const l = m.reactions[e] || []; react[e] = { n: l.length, mine: l.includes(me) }; });
      return { id: m.id, sid: m.sender_id === me ? null : m.sender_id, who: by(m.sender_id), text: m.body, ts: dmTs(m.created_at), deleted: !!m.deleted_at, everyone: m.everyone, toMe: (m.mentions || []).includes(me),
        star: starred.has(m.id), react, reply: re && !blockedBy.has(re.sender_id) ? { id: re.id, who: by(re.sender_id), text: re.deleted_at ? "Message deleted" : re.body } : undefined };
    }).concat(waiting);
    const pin = rows.filter((m) => m.pinned_at).sort((a, b) => (a.pinned_at < b.pinned_at ? 1 : -1))[0];
    if (pin) c.pinned = { who: by(pin.sender_id), text: pin.body, by: "a host" }; else delete c.pinned;
    /* New since you last read it. Someone who has never opened it starts from when they joined, not from the first message ever. */
    const read = chatRead[at.id], since = Math.max(who.created_at ? new Date(who.created_at).getTime() : 0, (at.game && bookedAt[at.game]) || 0);
    c.unread = (key === openChat() && !document.hidden) || !chatJoined(key) ? 0
      : rows.filter((m) => m.sender_id !== me && !m.deleted_at && (read != null ? m.id > read : new Date(m.created_at).getTime() > since)).length;
    return c;
  }
  /* Draws a chat again without moving someone who has scrolled up to read. */
  function drawChat(key) {
    const b = document.getElementById("sheetBody"), low = b.scrollHeight - b.scrollTop - b.clientHeight < 80, top = b.scrollTop;
    showChat(key, true); if (!low) b.scrollTop = top;
  }
  function chatsChanged() {
    const open = openChat();
    chatKeys().forEach(buildChat);
    if (open && document.getElementById("msgMenu").classList.contains("hidden")) {
      const rows = rowsOf(open), sig = rows.length + "|" + rows.reduce((a, m) => (m.updated_at > a ? m.updated_at : a), "") + "|" + chatFolk(open).length;
      if (chatDrawn[open] !== sig) { chatDrawn[open] = sig; drawChat(open); return; }
      window.__campaChat.open(open); // seen while the phone was asleep
    }
    updateMsgBadge();
  }
  const putRow = (m) => { if (m && m.id) { const old = chatRows.get(m.id); chatRows.set(m.id, Object.assign({}, m, { sender: m.sender || (old && old.sender) })); } };
  function loadChats() {
    if (chatBusy) return chatBusy;
    if (!who || chatState === "off") return Promise.resolve();
    return (chatBusy = (async () => {
      try {
        const me = who.id;
        if (chatOwner !== me) { chatOwner = me; chatRows.clear(); chatSince = null; Object.keys(chatRead).forEach((k) => delete chatRead[k]); starred = saved("starred"); mutedChats = saved("mutedChats"); chatState = "loading"; }
        let q = db.from("chat_messages").select(`id,game_id,group_id,sender_id,body,reply_to,mentions,everyone,reactions,pinned_at,created_at,updated_at,deleted_at,sender:profiles!chat_messages_sender_id_fkey(first_name,${LN})`);
        /* Ten seconds of overlap, so two messages saved at the same moment can't slip past each other. */
        q = chatSince ? q.gte("updated_at", new Date(new Date(chatSince).getTime() - 1e4).toISOString()).order("updated_at", { ascending: true }).limit(500) : q.order("id", { ascending: false }).limit(500);
        const [{ data, error }, rd, pr] = await Promise.all([q, db.from("chat_reads").select("chat_id,last_id"), myName ? null : db.from("profiles").select(`first_name,${LN}`).eq("id", me).maybeSingle()]);
        if (!who || who.id !== me) return;
        if (error) { if (/PGRST205|42P01/.test(error.code || "")) { chatState = "off"; updateMsgBadge(); } return; } // the database step hasn't been run
        (data || []).forEach((m) => { putRow(m); if (!chatSince || m.updated_at > chatSince) chatSince = m.updated_at; });
        if (rd && rd.data) rd.data.forEach((x) => { chatRead[x.chat_id] = Math.max(chatRead[x.chat_id] || 0, x.last_id); });
        if (pr && pr.data) myName = nameOf({ user_id: null, profiles: pr.data });
        const first = chatState !== "on"; chatState = "on";
        if (first) chatKeys().forEach((k) => { delete chatDrawn[k]; });
        chatsChanged();
      } catch (e) {} finally { chatBusy = null; }
    })());
  }
  /* Reactions, pins and deletes: shown straight away, put back if the database says no. */
  async function chatDo(key, call, msg) {
    let out = null;
    try { out = await call(); } catch (e) { out = { error: e }; }
    if (out.error) { chatsChanged(); if (openChat() === key) drawChat(key); toast(word(out.error), "warn"); return false; }
    putRow(out.data); buildChat(key);
    if (openChat() === key) drawChat(key); else updateMsgBadge();
    if (msg) toast(msg);
    return true;
  }
  window.__campaChat = {
    real: (key) => chatState !== "off" && !!chatAt(key),
    ready: () => chatState === "on",
    host: chatHost,
    me: () => myName,
    people: chatFolk,
    /* Reading a chat clears its number here and on your other phones, and any alert that brought you to it. */
    open(key) {
      if (chatState !== "on") return;
      const at = chatAt(key), rows = rowsOf(key), last = rows.length ? rows[rows.length - 1].id : 0;
      document.querySelectorAll("#nList [data-msgchat]").forEach((r) => { if (r.dataset.msgchat !== key) return; const d = r.querySelector(".unreaddot"); if (d) { d.remove(); const w = r.closest(".swipe"); if (w) swipeActs(w); updateNBadge(); } });
      if (!last || document.hidden || (chatRead[at.id] || 0) >= last) return;
      chatRead[at.id] = last;
      db.rpc("mark_chat_read", { p_game: at.game || null, p_group: at.group || null, p_last: last }).then(() => {}, () => {});
    },
    /* Answers with the message's id once it's sent, or null. */
    async send(key, text, o = {}) {
      const c = ensureChat(key), at = chatAt(key), names = o.names || [], ids = chatFolk(key).filter((p) => names.includes(p.name)).map((p) => p.id);
      const m = { who: "You", text, ts: NOW_BNE().getTime(), sending: true, everyone: names.includes("everyone"), reply: o.reply || undefined };
      c._stamped = 1; c.msgs.push(m);
      if (openChat() === key) showChat(key, true);
      let out;
      try { out = await db.rpc("send_chat_message", { p_game: at.game || null, p_group: at.group || null, p_body: text, p_reply: (o.reply && o.reply.id) || null, p_mentions: ids, p_everyone: m.everyone }); } catch (e) { out = { error: e }; }
      c.msgs = c.msgs.filter((x) => x !== m);
      if (out.error || !out.data) {
        const i = document.getElementById("sheetIn");
        if (openChat() === key) { if (!o.quiet && !i.value) { i.value = text; if (window.sheetInFit) sheetInFit(); if (o.reply && !replyTo) replyTo = o.reply; } showChat(key, true); } else updateMsgBadge();
        toast(word(out.error), "warn"); return null;
      }
      putRow(out.data); chatRead[at.id] = Math.max(chatRead[at.id] || 0, out.data.id);
      buildChat(key); if (openChat() === key) showChat(key, true); else updateMsgBadge();
      if (!o.quiet && openChat() === key) { const got = out.data.mentions || []; mentionToast(out.data.everyone ? ["everyone"] : chatFolk(key).filter((p) => got.includes(p.id)).map((p) => p.name)); }
      loadChats();
      return out.data.id;
    },
    react: (key, m, emoji) => chatDo(key, () => db.rpc("react_chat_message", { p_id: m.id, p_emoji: emoji })),
    pin: (key, m, on) => chatDo(key, () => db.rpc("pin_chat_message", { p_id: m.id, p_on: on }), on ? "Pinned to the top of this chat for everyone." : "Unpinned."),
    del: (key, m, msg) => chatDo(key, () => db.rpc("delete_chat_message", { p_id: m.id }), msg || "Message deleted."),
    /* Stars and mutes are yours alone, so they stay on this phone. */
    star(m) { if (m.star) starred.add(m.id); else starred.delete(m.id); save("starred", starred); },
    mute(key, on) { const at = chatAt(key); if (on) mutedChats.add(at.id); else mutedChats.delete(at.id); save("mutedChats", mutedChats); },
  };
  /* The sample group chat never shows to someone signed in. */
  LIVE.forEach((e) => { const g = games.find((x) => x.id === e.app), c = g && chats["grp-" + g.group]; if (c) { c.msgs = []; c.unread = 0; delete c.pinned; } });

  /* ------------------------------------------------------------- Alerts */
  /* Alerts from your games (Joseph, 17 Dec 2026): what the server sends you (not received,
     spot released, refunds, courts and so on) shows at the top of Alerts, unread until you
     open it or swipe it read. Reading one marks it read on the server too. */
  const AL = {
    not_received: "Payment not received", payment_ok: "Payment confirmed", released: "Spot released",
    refund_requested: "Refund asked for", refunded: "Refund sent", spot_open: "A spot opened",
    game_review: "Game to check", game_shown: "Your game is up", game_hidden: "Game not showing",
    courts: "Courts are out", spot_filled: "Your money's coming back", removed: "Removed from a game", credit: "Credit added", cancelled: "Game cancelled", report: "New report",
    host_added: "You're a host", cohost_added: "You're a co-host", payee_changed: "Players now pay you",
    // The database's own names for these, and the two host alerts that came with phone alerts (29 Dec 2026).
    game_cancelled: "Game cancelled", game_changed: "Game changed", courts_shared: "Courts are out",
    transfer_check: "Bank transfer to check", dropped_out: "Someone dropped out",
    card_refund_due: "Card payment to refund", card_problem: "Card refund needed",
  };
  const BELL = '<svg class="i" viewBox="0 0 24 24"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>';
  const ago = (t) => { const m = Math.max(0, Math.round((Date.now() - new Date(t).getTime()) / 6e4)); return m < 1 ? "now" : m < 60 ? m + "m" : m < 1440 ? Math.round(m / 60) + "h" : Math.round(m / 1440) + "d"; };
  const toRead = new Set(); let readT = null;
  const flushRead = () => { const ids = [...toRead]; toRead.clear(); if (ids.length) db.rpc("mark_alerts_read", { p_ids: ids }).then(() => {}, () => {}); };
  let alertsWired = false;
  // Alerts deleted on this device stay deleted: the list is read again from the database, which has no delete yet.
  /* Each one is kept with when it was deleted: it sits in Trash for 30 days, then it's gone for good (Joseph Spanti,
     27 Dec 2026, UX writing audit 17). 0 means Empty trash removed it. An old list of ids counts as deleted now. */
  const goneIds = (() => { try { const v = JSON.parse(localStorage.getItem("campa.alertsGone") || "{}"); return new Map(Array.isArray(v) ? v.map((id) => [String(id), Date.now()]) : Object.entries(v)); } catch (e) { return new Map(); } })();
  const goneSave = () => { try { localStorage.setItem("campa.alertsGone", JSON.stringify(Object.fromEntries([...goneIds].slice(-200)))); } catch (e) {} };
  goneSave();
  window.__campaAlertGone = (id, gone) => { if (gone === "forever") goneIds.set(String(id), 0); else if (gone) goneIds.set(String(id), Date.now()); else goneIds.delete(String(id)); goneSave(); };
  const inTrash = (id) => { const at = goneIds.get(String(id)); return at && Date.now() - at < 30 * 864e5 ? at : null; };
  const put = (n, html) => { if (goneIds.has(String(n.id))) { const at = inTrash(n.id); if (at && typeof trashAdd === "function") trashAdd({ nid: String(n.id), html, at }); return; } addNote(html); };
  async function loadAlerts() {
    const l = document.getElementById("nList"); if (!l || !who) return;
    const { data, error } = await db.from("notifications").select("*").order("created_at", { ascending: false }).limit(40);
    if (error || !data) return;
    /* A message that was deleted takes its alert with it. */
    l.querySelectorAll("[data-msgchat][data-nid]").forEach((r) => { if (data.length < 40 && !data.some((n) => String(n.id) === r.dataset.nid)) { (r.closest(".swipe") || r).remove(); updateNBadge(); } });
    const appFor = (gid) => (LIVE.find((e) => e.gid === gid) || {}).app;
    data.slice().reverse().forEach((n) => {
      if (n.kind === "message") return; // messages live in Community, not here as well (21 Dec 2026)
      const have = l.querySelector(`[data-nid="${n.id}"]`);
      if (have) { const t = have.querySelector(".ntime"); if (t) { t.dataset.t = ago(n.created_at); t.innerHTML = agoHTML(t.dataset.t); }
        if (n.kind === "problem") { const sb = have.querySelector("[data-admsub]"), at = (n.body || "").indexOf("\n"); if (sb && at >= 0) sb.textContent = n.body.slice(at + 1); }
        return; }
      /* Someone mentioned you: the game or group's photo with an @, and tapping it opens that chat (21 Dec 2026). */
      if (n.kind === "mention") {
        const m = chatRows.get(n.chat_message_id), key = n.game_id ? (appFor(n.game_id) ? "game-" + appFor(n.game_id) : null) : liveGroup && liveGroup.key;
        if (!key) return;
        const o = key.startsWith("game-") ? games.find((x) => "game-" + x.id === key) : groups.find((x) => "grp-" + x.name === key), f = m && chatFolk(key).find((p) => p.id === m.sender_id);
        put(n, `<button class="row" data-kind="${n.game_id ? "game" : "group"}" data-imp="2" data-msgchat="${esc(key)}" data-from="${esc(n.from_user || "")}" data-nid="${esc(n.id)}"><div class="nthumb"><div class="gthumb">${o ? pic(o) : ""}</div><span class="nbadge nat" aria-hidden="true">@</span></div><div class="main"><b>${esc(f ? f.name : "Someone")} ${m && m.everyone ? "messaged everyone" : "mentioned you"}</b><span>${esc(n.body || "")}</span></div><span class="ntime">${ago(n.created_at)}</span>${n.read ? "" : '<span class="unreaddot" aria-label="Unread"></span>'}</button>`);
        return;
      }
      /* A host gave you credit: who and how much, their message under it, and tapping it opens your credit (21 Dec 2026). */
      if (n.kind === "credit" && (n.body || "").includes("\n")) {
        const at = n.body.indexOf("\n");
        put(n, `<button class="row" data-kind="game" data-openwallet data-nid="${esc(n.id)}"><div class="sicon">${LH_I.give}</div><div class="main"><b>${esc(n.body.slice(0, at))}</b><span>${esc(n.body.slice(at + 1))}</span></div><span class="ntime">${ago(n.created_at)}</span>${n.read ? "" : '<span class="unreaddot" aria-label="Unread"></span>'}</button>`);
        return;
      }
      /* Something went wrong in the app (Joseph Spanti, 29 Dec 2026): one alert for each problem, for the Campa admin
         only, in the Admin tab. Its count is kept up to date, and tapping it opens Problems. */
      if (n.kind === "problem") {
        if (!adminMe) return;
        const at = (n.body || "").indexOf("\n"), t = at < 0 ? n.body || "" : n.body.slice(0, at), sub = at < 0 ? "" : n.body.slice(at + 1);
        put(n, `<button class="row" data-kind="game" data-imp="1" data-adm="1" data-admprob data-nid="${esc(n.id)}"><div class="sicon admwarn">${ADM_WARN}</div><div class="main"><b>${esc(t)}</b><span data-admsub>${esc(sub)}</span><span class="nfor">Campa admin<small> · Problem</small></span></div><span class="ntime">${ago(n.created_at)}</span>${n.read ? "" : '<span class="unreaddot" aria-label="Unread"></span>'}</button>`);
        return;
      }
      const app = appFor(n.game_id), title = AL[n.kind] || (n.kind ? n.kind.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase()) : "Campa");
      put(n, `<button class="row" data-kind="game"${app ? ` data-open="${app}"` : ""}${n.kind === "report" ? ' data-ctx="Campa"' : ""}${(n.copy_for || n.kind === "game_review") && adminMe ? ' data-adm="1"' : ""} data-nid="${esc(n.id)}"><div class="sicon">${BELL}</div><div class="main"><b>${esc(title)}</b><span>${esc(n.body || "")}</span>${n.copy_for ? adminLine(app, n.copy_for) : ""}</div><span class="ntime">${ago(n.created_at)}</span>${n.read ? "" : '<span class="unreaddot" aria-label="Unread"></span>'}</button>`);
    });
    if (!alertsWired) {
      alertsWired = true;
      new MutationObserver((ms) => {
        for (const m of ms) for (const r of m.removedNodes) {
          if (r.nodeType === 1 && r.classList && r.classList.contains("unreaddot")) {
            const row = m.target.closest && m.target.closest("[data-nid]");
            if (row) { toRead.add(row.dataset.nid); clearTimeout(readT); readT = setTimeout(flushRead, 800); }
          }
        }
      }).observe(l, { childList: true, subtree: true });
    }
  }

  /* ------------------------------------------------------------- Start-up */
  // Wait until someone is signed in, then load, handle a return from Stripe, and keep
  // the list fresh while the app is open.
  let started = false;
  // The splash waits for this first load of live data, so the page isn't drawn twice (14 Dec 2026).
  let liveReady; window.__campaLiveP = new Promise((r) => { liveReady = r; });
  // Home waits under a skeleton until every live game has loaded and Home has been drawn
  // with them (Joseph, 17 Dec 2026), so nothing redraws once it's showing.
  let liveSettled; window.__campaSettledP = new Promise((r) => { liveSettled = r; });
  const startLive = async () => {
    if (started) return;
    const { data } = await db.auth.getSession();
    if (!data || !data.session || started) return;
    started = true; clearInterval(tick);
    // One round for every game, the open one included (18 Dec 2026): it used to load the open game, then all again.
    try { await syncAll(); try { if (onGame()) render(); } catch (x) {} } catch (x) {} finally { L.late = openLate; try { openLate(); } catch (x) {} liveReady(); liveSettled(); try { if (window.syncGetPaid) syncGetPaid(); } catch (x) {} }
    loadBlocks().then(() => Promise.all([loadMessages(), loadChats()])).then(loadAlerts).catch(() => {});
    loadPeople();
    /* Back from paying for a copied game: wait for that game, not the one the app starts on. */
    if (L.pending != null && L.back !== undefined) {
      if (L.back === null && current && isLiveApp(current.id)) { if (current.id !== APP_ID) switchTo(current.id); await refresh(true); }
      else { toast(L.pending === "1" ? "Payment received. Your spot will show as paid shortly." : "Payment cancelled. You haven't been charged."); L.pending = null; history.replaceState(null, "", location.pathname); }
    }
    if (L.pending === "1") {
      await wait("Confirming your spot", async () => {
        for (let i = 0; i < 10; i++) { await refresh(); const m = list.find((b) => b.user_id === who.id); if (m && m.paid) break; await new Promise((r) => setTimeout(r, 2000)); }
      });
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
    setInterval(() => { if (!document.hidden) { refresh(); loadBlocks().then(() => Promise.all([loadMessages(), loadChats()])).then(loadAlerts).catch(() => {}); } }, 20000);
    setInterval(() => { if (document.hidden) return; if (dmOpenKey()) loadMessages(); if (openChat()) loadChats(); }, 5000);
    setInterval(() => { if (!document.hidden) { syncAll(); loadPeople(); } }, 90000);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) refresh(); });
  };
  const tick = setInterval(startLive, 800);
  startLive();
});
