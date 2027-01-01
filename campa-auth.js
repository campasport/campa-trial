// Campa trial: sign-up and sign-in against Supabase (campasport / campa-trial).
// Prepared for Joseph Spanti, 12 Dec 2026.
//
// Email plus a 6-digit code to confirm it's them, then a password for next time
// (password added 13 Dec 2026 at Joseph's request; a code still works if it's forgotten). The sign-up screens are the trial page's own;
// this file only gives them a real backend. Profiles are saved through the
// save_profile() rule function (migration 20261212010000_signup_profiles.sql).
//
// Live only when campa-config.js has a key, supabase-js has loaded, and the page is
// not running inside the claude.ai preview (which blocks outside connections).
// Otherwise every screen behaves exactly as the demo did.
(function () {
  const C = window.CAMPA_CONFIG || {};
  const inPreview = /(^|\.)claude\.ai$|claudeusercontent\.com$/.test(location.hostname);
  const hasKey = !!C.supabasePublishableKey && !/PASTE_/.test(C.supabasePublishableKey);
  // ?demo only works without the real key (the sandbox, the phone apps' demo build). On the live app it does
  // nothing: nobody gets into the trial without signing in (Joseph, 27 Dec 2026).
  const forcedDemo = !hasKey && /[?&]demo\b/.test(location.search);
  const live = !!(hasKey && !inPreview && !forcedDemo && window.supabase && window.supabase.createClient);

  const db = live ? window.supabase.createClient(C.supabaseUrl, C.supabasePublishableKey, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
  }) : null;

  // Plain words for every error a player can hit during sign-up.
  const WORDS = {
    rate: "Too many codes asked for. Wait a minute, then try again.",
    not_authorised: "Sign-in emails aren't working. Email us and we'll sort it out: hello@playcampa.com",
    bad_code: "That code didn't work. Check the latest email, or send a new code.",
    expired: "That code didn't work or has run out. Check the latest email, or send a new code.",
    offline: "No internet connection. Check your connection and try again.",
    server: "Something went wrong on our side. Try again.",
    not_signed_in: "You've been signed out. Put your email in again.",
    name_missing: "Add your first and last name.",
    name_chars: "Names can only use letters, spaces, hyphens and apostrophes.",
    handle_format: "Handles are 3 to 20 letters, numbers, full stops or underscores.",
    handle_reserved: "That handle is reserved. Try another.",
    handle_taken: "That handle was just taken. Try another.",
    dob_missing: "Add your date of birth.",
    dob_future: "That date hasn't happened yet.",
    under_age: "You need to be 18 or older to use Campa.",
    dob_locked: "Your date of birth is already saved and can't be changed.",
    bad_level: "Pick a level from the list.",
    host_has_games: "You run or get paid for upcoming games. Ask Campa to hand them over to another host, then try again.",
    paid_upcoming: "You've paid for an upcoming game. Drop out of it first so your credit or refund is sorted, then come back.",
    bad_gender: "Pick one of the options, or skip it.",
    terms_missing: "Agree to the terms to carry on.",
    bad_login: "That email and password don't match. Try again, or email yourself a code instead.",
    weak_password: "Use at least 8 characters for your password.",
    leaked_password: "That password is too common or has been in a data leak. Try another.",
    same_password: "That's your current password. Pick a new one, or carry on with it.",
    email_taken: "That email is already on another Campa account. Use a different one.",
    bad_email: "Check the email address.",
    same_email: "That's already your email.",
    bad_codes: "Those codes didn't work. Check the latest email at each address, or send new codes.",
    captcha: "Campa couldn't check this is a person. Try again in a moment.",
    generic: "Something went wrong. Try again.",
  };
  function authErr(e) {
    if (!e) return "generic";
    if (typeof e === "string") return WORDS[e] ? e : "generic";
    if (/captcha/i.test(String(e.code || "") + " " + String(e.message || ""))) return "captcha";
    const c = String(e.code || ""), m = String(e.message || "").toLowerCase();
    if (/invalid_credentials/.test(c) || /invalid login credentials/.test(m)) return "bad_login";
    /* Same password first: Supabase's "New password should be different from the old password" also contains
       "password should be", so it was read as too short and the Set a new password screen got stuck (23 Dec 2026). */
    if (/same_password/.test(c) || /different from the old/.test(m)) return "same_password";
    /* Leaked or common passwords (BACKLOG 447, Joseph Spanti, 29 Dec 2026): with Prevent use of leaked passwords on,
       Supabase refuses one with code weak_password and reason "pwned" ("Password is known to be weak and easy to
       guess"). That isn't about length, so it gets its own words. Short passwords keep the 8-character line. */
    const why = [].concat((e.reasons) || (e.weak_password && e.weak_password.reasons) || []).map(String);
    if (why.includes("pwned") || /known to be weak|easy to guess|pwned|leak/.test(m)) return "leaked_password";
    if (/weak_password/.test(c) || /password should be at least|password is known/.test(m)) return "weak_password";
    /* Change your email (25 Dec 2026): before the "invalid" check below, which would read these as a bad code. */
    if (/email_exists/.test(c) || /already been registered|already registered/.test(m)) return "email_taken";
    if (/email_address_invalid|validation_failed/.test(c) || /unable to validate email|invalid format/.test(m)) return "bad_email";
    if (e.status === 429 || /rate_limit/.test(c) || /rate limit|security purposes/.test(m)) return "rate";
    if (/not_authorized/.test(c) || /not authorized/.test(m)) return "not_authorised";
    if (/otp_expired/.test(c) || /expired/.test(m)) return "expired";
    /* Only "no internet" when the phone says it's offline; online, Campa's server failed (Joseph Spanti, 23 Dec 2026). */
    if (/failed to fetch|network/.test(m)) return navigator.onLine === false ? "offline" : "server";
    if (/token|otp|invalid/.test(c + m)) return "bad_code";
    return "generic";
  }
  function rpcErr(e) {
    const m = String((e && e.message) || "");
    const k = Object.keys(WORDS).find((w) => m.includes(w));
    if (k) return k;
    return /failed to fetch|network/i.test(m) ? (navigator.onLine === false ? "offline" : "server") : "generic";
  }

  /* Bot check (pen test 412, Joseph Spanti, 29 Dec 2026). Once campa-config.js has a Cloudflare Turnstile site key
     (turnstileSiteKey) and CAPTCHA is on in Supabase, sending a code and signing in with a password carry a check
     that a person is asking, so nobody can flood inboxes with codes or try passwords in bulk. Most people see
     nothing; Cloudflare only shows its small box when it's unsure. Without a key nothing changes. */
  const TS_KEY = String(C.turnstileSiteKey || "").trim();
  let tsLoad = null;
  function tsScript() {
    if (window.turnstile) return Promise.resolve();
    if (tsLoad) return tsLoad;
    tsLoad = new Promise((ok, no) => {
      const s = document.createElement("script");
      s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"; s.async = true;
      s.onload = () => ok(); s.onerror = () => { tsLoad = null; no("offline"); };
      document.head.appendChild(s);
    });
    return tsLoad;
  }
  /* The check shows in Campa's own sheet from the bottom, never floating over the heading, and a failed check says
     why with Try again and the email to write to (Joseph Spanti, 29 Dec 2026, option B on both boards, BACKLOG 434).
     The sheet is built once, above the sign-in screen. While Cloudflare decides by itself it stays out of sight
     (not display:none, so the check can load), and it only comes up if a tick is needed. */
  function botSheet(title, body) {
    let bg = document.getElementById("botBg"), pop = document.getElementById("botPop");
    if (!pop) {
      const host = (document.getElementById("payPop") || document.body.firstElementChild).parentElement;
      bg = document.createElement("div"); bg.id = "botBg"; bg.className = "sheet-bg";
      pop = document.createElement("div"); pop.id = "botPop"; pop.className = "share-pop"; pop.tabIndex = -1;
      pop.setAttribute("role", "dialog"); pop.setAttribute("aria-modal", "true"); pop.setAttribute("aria-labelledby", "botTitle");
      pop.innerHTML = '<div class="sheet-grip" aria-hidden="true"></div><div class="share-head"><h2 id="botTitle"></h2></div>'
        + '<div class="popbody" id="botBody"></div><button type="button" id="botX" aria-label="Close" tabindex="-1" hidden></button>';
      host.append(bg, pop);
      bg.onclick = () => document.getElementById("botX").click();
      pop.addEventListener("keydown", (e) => { if (e.key === "Escape") document.getElementById("botX").click(); });
    }
    document.getElementById("botTitle").textContent = title;
    document.getElementById("botBody").innerHTML = body;
    bg.classList.remove("hidden"); pop.classList.remove("hidden");
    return { bg, pop, x: document.getElementById("botX") };
  }
  const botWait = (on) => ["botBg", "botPop"].forEach((i) => { const e = document.getElementById(i); if (e) e.classList.toggle("bot-wait", on); });
  function botHide() {
    ["botBg", "botPop"].forEach((i) => { const e = document.getElementById(i); if (e) e.classList.add("hidden"); });
    botWait(false); const b = document.getElementById("botBody"); if (b) b.innerHTML = "";
  }
  async function botCheck() {
    if (!TS_KEY) return undefined;
    await tsScript();
    return new Promise((ok, no) => {
      const sh = botSheet("One quick check", '<p class="bot-say">Tick the box so we know you\u2019re a person.</p><div id="tsBox"></div>'
        + '<button type="button" class="btn btn-secondary btn-block" id="botNo">Cancel</button>');
      botWait(true);
      let id = null, fin = false;
      const done = (fn, v) => { if (fin) return; fin = true; try { if (id !== null) window.turnstile.remove(id); } catch (e) {} botHide(); fn(v); };
      sh.x.onclick = document.getElementById("botNo").onclick = () => done(no, "cancelled");
      try {
        id = window.turnstile.render(document.getElementById("tsBox"), {
          sitekey: TS_KEY, appearance: "interaction-only", action: "signin", theme: "light", size: "flexible",
          "before-interactive-callback": () => { if (fin) return; botWait(false); try { sh.pop.focus({ preventScroll: true }); } catch (e) {} },
          callback: (t) => done(ok, t), "error-callback": () => done(no, "captcha"), "timeout-callback": () => done(no, "captcha"),
        });
      } catch (e) { done(no, "captcha"); }
    });
  }
  /* The check failed: say why it can happen and what to do next. Try again runs the same step again. */
  function botFail(retry) {
    const sh = botSheet("We couldn\u2019t check you\u2019re a person",
      '<p class="bot-say">This can happen with a VPN, an ad blocker or private browsing. Turn it off and try again.</p>'
      + '<button type="button" class="btn btn-primary btn-block" id="botAgain">Try again</button>'
      + '<a class="btn btn-secondary btn-block" style="text-decoration:none" href="mailto:hello@playcampa.com?subject=' + encodeURIComponent("Can't sign in to Campa") + '">Email hello@playcampa.com</a>');
    sh.x.onclick = botHide;
    document.getElementById("botAgain").onclick = () => { botHide(); if (typeof retry === "function") retry(); };
    try { sh.pop.focus({ preventScroll: true }); } catch (e) {}
  }

  const api = {
    live,
    db,
    WORDS,
    botFail,
    async sendCode(email) {
      const captchaToken = await botCheck();
      const { error } = await db.auth.signInWithOtp({ email, options: { shouldCreateUser: true, captchaToken } });
      if (error) throw authErr(error);
    },
    async verifyCode(email, token) {
      const { data, error } = await db.auth.verifyOtp({ email, token, type: "email" });
      if (error || !data || !data.session) throw authErr(error);
      return data.session;
    },
    async signInPassword(email, password) {
      const captchaToken = await botCheck();
      const { data, error } = await db.auth.signInWithPassword({ email, password, options: { captchaToken } });
      if (error || !data || !data.session) throw authErr(error);
      return data.session;
    },
    async setPassword(password) {
      const { error } = await db.auth.updateUser({ password, data: { has_password: true } });
      if (error) throw authErr(error);
    },
    /* Change your email (Joseph Spanti, 25 Dec 2026, option A). Supabase emails a code to the new address
       and, with Secure email change on, one to the current address. Both have to be typed. */
    async changeEmail(newEmail) {
      const { error } = await db.auth.updateUser({ email: newEmail });
      if (error) throw authErr(error);
    },
    async confirmEmailChange(newEmail, oldEmail, codeNew, codeOld) {
      /* Each code is tried against the address it was sent to, then the other one, so codes typed
         in the wrong boxes still work. A wrong pairing just fails; only a lost connection stops early.
         Whether it worked is read back from Supabase at the end, not guessed from the replies. */
      const tryCode = async (code, emails) => {
        for (const email of emails) {
          const { error } = await db.auth.verifyOtp({ email, token: code, type: "email_change" });
          if (!error) return true;
          const k = authErr(error);
          if (k === "offline" || k === "rate") throw k;
        }
        return false;
      };
      await tryCode(codeNew, [newEmail, oldEmail]);
      await tryCode(codeOld, [oldEmail, newEmail]);
      const { data, error } = await db.auth.getUser();
      if (error) throw authErr(error);
      const now = String((data && data.user && data.user.email) || "").toLowerCase();
      if (now !== newEmail.toLowerCase()) throw "bad_codes";
      return now;
    },
    hasPassword(session) {
      const u = session && session.user; return !!(u && u.user_metadata && u.user_metadata.has_password);
    },
    async session() {
      const { data } = await db.auth.getSession();
      return data && data.session;
    },
    async myProfile() {
      const { data, error } = await db.rpc("my_profile");
      if (error) throw rpcErr(error);
      /* Settings › Email shows the email you sign in with. The profile keeps a copy from sign-up, which
         went stale when an email changed (the admin account still showed the old campasport.com.au one,
         BACKLOG 437, 29 Dec 2026), so the sign-in's own email wins. */
      if (data) {
        try {
          const { data: sd } = await db.auth.getSession();
          const e = sd && sd.session && sd.session.user && sd.session.user.email;
          if (e) data.email = e;
        } catch (e) {}
      }
      return data || null;
    },
    async handleStatus(h) {
      const { data, error } = await db.rpc("handle_status", { p_handle: h });
      if (error) throw rpcErr(error);
      return data;
    },
    async saveProfile(p) {
      const { data, error } = await db.rpc("save_profile", {
        p_first_name: p.first, p_last_name: p.last, p_handle: p.handle,
        p_tennis_level: p.level || null, p_dob: p.dob, p_gender: p.gender || null,
        p_terms_version: p.terms,
      });
      if (error) throw rpcErr(error);
      return data;
    },
    /* Your profile: change your first name, last name or gender after sign-up (Joseph Spanti, 31 Dec 2026, BACKLOG 465).
       save_profile is the sign-up save. It is sent again with everything else exactly as saved now, so only what changed
       changes; the date of birth can't change and the terms stay as accepted. */
    async updateBasics(ch) {
      const cur = await api.myProfile();
      if (!cur) throw "not_signed_in";
      return api.saveProfile({
        first: "first" in ch ? ch.first : cur.first_name, last: "last" in ch ? ch.last : cur.last_name,
        handle: cur.handle, level: cur.tennis_level, dob: cur.date_of_birth,
        gender: "gender" in ch ? (ch.gender || null) : cur.gender, terms: cur.terms_version,
      });
    },
    /* Your sports and levels (Joseph Spanti, 24 Dec 2026). Needs "Campa TRIAL your sports 24 Dec 2026.sql". */
    async mySports() {
      const { data, error } = await db.rpc("my_sports");
      if (error) throw rpcErr(error);
      return data || {};
    },
    async setSport(sport, level, info) {
      const { data, error } = await db.rpc("set_my_sport", { p_sport: sport, p_level: level, p_info: info || null });
      if (error) throw rpcErr(error);
      return data || {};
    },
    // Phone alerts stop for this phone first, so the next person to sign in doesn't get yours (29 Dec 2026).
    async signOut() { try { if (window.CampaPush) await CampaPush.disable(); } catch (e) {} await db.auth.signOut(); },
    /* Campa credit in cents, for the Delete account warning (25 Dec 2026). Needs
       "Campa TRIAL delete account keeps records 25 Dec 2026.sql"; null until that has run. */
    async creditTotal() {
      const { data, error } = await db.rpc("my_credit_total");
      if (error) return null;
      return typeof data === "number" ? data : 0;
    },
    /* Delete account (17 Dec 2026): removes the sign-in and everything tied to it. */
    async deleteAccount() {
      /* Saved cards go too (BACKLOG 496): Stripe deletes the player's customer and every card on it. Not fatal: a player with
         no saved cards has nothing there, and an older server without campa-cards just says no. */
      try { await db.functions.invoke("campa-cards", { body: { action: "forget" } }); } catch (e) {}
      const { error } = await db.rpc("delete_my_account");
      if (error) throw rpcErr(error);
      try { await db.auth.signOut({ scope: "local" }); } catch (e) {}
    },
  };
  window.CampaAuth = api;
})();

// ---------------------------------------------------------------------------
// Glue between the sign-up screens and CampaAuth. These read the page's own
// globals (ob, me, obRender, toast...) when they run, after the page has loaded.
// ---------------------------------------------------------------------------
/* A sign-in or sign-up error, in plain words. When sign-in emails aren't working, the email sits on its own line and
   can be tapped, and the message stays long enough to use it (Joseph Spanti, 27 Dec 2026, UX writing audit 21). */
function obSayErr(k, retry) {
  /* Cancel on the bot check sheet says nothing more; a failed check gets its own sheet (29 Dec 2026, BACKLOG 434). */
  if (k === "cancelled") return;
  if (k === "captcha" && CampaAuth.botFail) { CampaAuth.botFail(retry); return; }
  toast(CampaAuth.WORDS[k] || CampaAuth.WORDS.generic, "warn");
  if (k !== "not_authorised") return;
  const t = document.getElementById("toast"), m = t && t.querySelector(".tmsg");
  if (!m) return;
  m.innerHTML = 'Sign-in emails aren\'t working.<br>Email us and we\'ll sort it out:<br><a href="mailto:hello@playcampa.com" style="color:inherit;font-weight:700">hello@playcampa.com</a>';
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 10000);
}
function obStepIdx(k) { return obSteps().indexOf(k); }

/* Busy state on the screen's Continue button, so nobody taps twice. */
function obBusy(on, label) {
  ob._busy = on;
  const b = document.querySelector('#onb [data-ob="next"].btn-primary, #onb [data-ob="notifyOk"].btn-primary');
  if (!b) return;
  if (on) { b.dataset.label = b.innerHTML; b.textContent = label; b.disabled = true; b.setAttribute("aria-busy", "true"); }
  else { if (b.dataset.label) b.innerHTML = b.dataset.label; b.disabled = false; b.removeAttribute("aria-busy"); }
}

/* Copy a saved profile into the app's "me". */
function applyProfile(p) {
  if (!p) return;
  me.name = `${p.first_name} ${p.last_name}`.trim();
  me.first = p.first_name; me.last = p.last_name;
  me.email = p.email || me.email; me.user = p.handle;
  { const se = document.getElementById("setEmail"); if (se && me.email) se.textContent = me.email; }
  if (p.gender) me.gender = p.gender;
  if (p.date_of_birth) me.dob = p.date_of_birth;
  if (p.tennis_level && typeof LEVELS !== "undefined") {
    const i = LEVELS.indexOf(p.tennis_level);
    if (i >= 0) me.levels = Object.assign({}, me.levels, { tennis: i + 1 });
  }
  /* Other sports saved to the account come in after the profile (Joseph Spanti, 24 Dec 2026). */
  /* Only once the database has my_sports does Add a sport save to the account; before, it stays on the phone as it always did. */
  if (CampaAuth.live) CampaAuth.mySports().then((l) => { window.__campaSportsDB = true; applySports(l); }).catch(() => {});
  document.querySelectorAll('[data-view="profile"].avatar,[data-view="profile"] .avatar').forEach((i) => {
    const im = i.querySelector("img"); i.textContent = myIni(); if (im) i.appendChild(im);
  });
}

function applySports(list) {
  if (!list || typeof list !== "object") return;
  Object.entries(list).forEach(([k, v]) => {
    if (!v || !(v.l >= 1 && v.l <= 5)) return;
    const info = Object.assign({}, v.i || {});
    if (/^c_/.test(k) && info.name && typeof addCustomSport === "function") addCustomSport(info.name);
    delete info.name;
    me.levels[k] = v.l; if (Object.keys(info).length) me.info[k] = info;
  });
  if (typeof syncMe === "function") syncMe();
  if (typeof stack !== "undefined" && stack.length && stack[stack.length - 1].type === "profile" && typeof route === "function") route();
}

function obIntoApp(p, welcome) {
  applyProfile(p); closeOnboarding(); stack = []; goTab("home"); openLinkedGame();
  if (welcome) setTimeout(() => toast(`Welcome back, ${p.first_name}.`), 300);
  // A phone that can get alerts but hasn't been asked is asked once, after the welcome (29 Dec 2026).
  if (welcome) setTimeout(() => { try { alertAskOnce(); } catch (e) {} }, 2200);
}

/* Email screen, Continue: send a real code. */
async function obAuthSend(resend) {
  const email = String(ob.email || "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { toast("Check your email address.", "warn"); return; }
  ob.email = email;
  const rb = resend && document.querySelector('#onb [data-ob="resend"]'), rt = rb && rb.innerHTML;
  if (!resend) obBusy(true, "Sending code…");
  else if (rb) { rb.disabled = true; rb.textContent = "Sending code…"; }
  try {
    await CampaAuth.sendCode(email);
    if (resend) { toast("New code sent."); return; }
    ob._busy = false; ob.step = obStepIdx("code"); obRender();
  } catch (k) {
    obBusy(false); obSayErr(k, () => obAuthSend(resend));
  } finally { if (rb && rb.isConnected) { rb.disabled = false; rb.innerHTML = rt; } }
}

/* Code screen, Continue: check the code, then into the app or on with sign-up. */
async function obAuthVerify() {
  const boxes = [...document.querySelectorAll("#onb .onb-code input")];
  const code = boxes.map((c) => c.value).join("");
  if (!/^\d{6}$/.test(code)) return;
  obBusy(true, "Checking…");
  try {
    const sess = await CampaAuth.verifyCode(ob.email, code);
    const p = await CampaAuth.myProfile();
    const needPw = ob.pwReset || !CampaAuth.hasPassword(sess);
    ob._busy = false;
    if (p && !needPw) { obIntoApp(p, true); return; }
    if (p) { ob._pwThen = p; ob.step = obStepIdx("pw"); obRender(); return; }
    if (ob.returning) toast("No account for that email yet, so let's set one up.");
    ob.returning = false; ob.step = obStepIdx(needPw ? "pw" : "terms"); obRender();
  } catch (k) {
    obBusy(false);
    boxes.forEach((c) => (c.value = "")); if (boxes[0]) boxes[0].focus();
    const b = document.querySelector('#onb [data-ob="next"].btn-primary'); if (b) b.disabled = true;
    obSayErr(k);
  }
}

/* Sign-in screen (I already have an account): email and password. */
async function obAuthPassword() {
  const email = String(ob.email || "").trim().toLowerCase();
  const pw = (document.getElementById("obPw") || {}).value || "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { toast("Check your email address.", "warn"); return; }
  if (!pw) { toast("Put in your password, or email yourself a code instead.", "warn"); return; }
  ob.email = email;
  obBusy(true, "Signing in…");
  try {
    await CampaAuth.signInPassword(email, pw);
    const p = await CampaAuth.myProfile();
    ob._busy = false;
    if (p) { obIntoApp(p, true); return; }
    ob.returning = false; ob.step = obStepIdx("terms"); obRender();
  } catch (k) {
    obBusy(false); obSayErr(k, obAuthPassword);
  }
}

/* Password screen: save it, then into the app (returning) or on with sign-up (new). */
async function obAuthSetPw() {
  const pw = (document.getElementById("obPw") || {}).value || "";
  if (pw.length < 8) { toast(CampaAuth.WORDS.weak_password, "warn"); return; }
  /* Confirm password (Joseph, 29 Dec 2026): both boxes must be the same before anything is saved. */
  const pw2 = document.getElementById("obPw2");
  if (pw2 && pw2.value !== pw) { toast("Those two passwords don't match. Check them and try again.", "warn"); return; }
  obBusy(true, "Saving…");
  try {
    try { await CampaAuth.setPassword(pw); }
    catch (k) { if (k !== "same_password") throw k; }
    ob._busy = false; ob.pwReset = false;
    toast("Password saved. Use it with your email next time.");
    if (ob._pwThen) { const p = ob._pwThen; ob._pwThen = null; obIntoApp(p, true); return; }
    ob.returning = false; ob.step = obStepIdx("terms"); obRender();
  } catch (k) {
    obBusy(false); obSayErr(k);
  }
}

/* Leaving the last step before "You're in": save the profile before the "You're in" screen,
   so that screen only ever shows once everything is stored. */
async function obAuthSave() {
  const d = ob.dob || {};
  const dob = ob.dobSet && d.y && d.m && d.d ? `${d.y}-${String(d.m).padStart(2, "0")}-${String(d.d).padStart(2, "0")}` : null;
  obBusy(true, "Saving…");
  try {
    const p = await CampaAuth.saveProfile({
      first: ob.first, last: ob.last, handle: ob.user,
      level: (ob.levels && ob.levels[TRIAL_SPORT]) || null,
      dob, gender: ob.gender || null, terms: TERMS_VER,
    });
    applyProfile(p); ob._saved = true; ob._busy = false;
    // Set up as a host by email? They are one now, so ask again while the last screen shows (22 Dec 2026).
    try { ob._hosting = window.CampaLive && CampaLive.recheck ? CampaLive.recheck() : null; } catch (x) {}
    ob.step = Math.min(ob.step + 1, obSteps().length - 1); obRender();
  } catch (k) {
    obBusy(false);
    const to = STEP_FOR_KEY(k);
    if (to) { ob.step = obStepIdx(to); obRender(); }
    obSayErr(k);
  }
}
function STEP_FOR_KEY(k) {
  return ({ not_signed_in: "email", name_missing: "name", name_chars: "name", handle_format: "name", handle_reserved: "name",
    handle_taken: "name", dob_missing: "dob", dob_future: "dob", under_age: "dob", dob_locked: "dob",
    bad_level: "level", bad_gender: "gender", terms_missing: "terms" })[k];
}

/* Name screen: is the handle free? Asked once typing pauses. */
let _hTimer = 0, _hSeq = 0;
function obHandleCheck(v, un, hint, btn) {
  clearTimeout(_hTimer); const seq = ++_hSeq;
  _hTimer = setTimeout(async () => {
    let st;
    try { st = await CampaAuth.handleStatus(v); } catch (k) { st = k === "offline" ? "offline" : "error"; }
    if (seq !== _hSeq || un.value !== v) return;
    const msg = { ok: `@${v} is available.`, taken: `@${v} is taken.`, reserved: "That one is reserved. Try another.",
      format: "Letters, numbers, full stops and underscores only.", offline: CampaAuth.WORDS.offline }[st] || CampaAuth.WORDS.generic;
    const good = st === "ok";
    hint.textContent = msg; hint.className = "hint unhint " + (good ? "good" : "bad");
    ob.user = good ? v : "";
    const f = document.getElementById("obFirst"), l = document.getElementById("obLast");
    const okAll = good && f && l && f.value.trim() && l.value.trim();
    const b = btn(); if (b) { b.disabled = !okAll; b.setAttribute("aria-disabled", String(!okAll)); }
  }, 350);
}

/* Opening the page: signed in already? Straight into the app. Signed in but sign-up
   unfinished? Pick up at the terms screen. Otherwise the normal intro. */
async function campaBoot() {
  let s = null, p = null;
  try { s = await CampaAuth.session(); if (s) p = await CampaAuth.myProfile(); } catch (e) { s = null; }
  if (s && p) { window.__campaSignedIn = true; obIntoApp(p, false); return; }
  openOnboarding();
  if (s) { ob.email = s.user.email || ""; ob.step = obStepIdx(CampaAuth.hasPassword(s) ? "terms" : "pw"); obRender(); }
}

/* Settings, Sign out. */
document.addEventListener("click", async (e) => {
  const b = e.target.closest && e.target.closest("[data-signout]"); if (!b) return;
  e.preventDefault(); e.stopPropagation();
  if (!CampaAuth.live) { toast("Would sign you out."); return; }
  const out = async () => { await CampaAuth.signOut(); location.reload(); await new Promise(() => {}); };
  if (window.__campaWait) window.__campaWait("Signing out", out); else out();
}, true);

/* Delete account, for real in TRIAL (Joseph Spanti, 17 Dec 2026). The screen stays the same;
   the final confirm now deletes the account on the server, signs out and starts afresh. */
document.addEventListener("DOMContentLoaded", function () {
  if (typeof VIEWS === "undefined" || !VIEWS.deleteacct) return;
  const base = VIEWS.deleteacct;
  VIEWS.deleteacct = function (v) {
    const view = base(v), after0 = view.after;
    view.after = function () {
      if (after0) after0.apply(this, arguments);
      if (!CampaAuth.live) return;
      const go = document.getElementById("delGo"); if (!go) return;
      /* Credit warning with the real amount, and the kept-records line only once the database keeps them. */
      const kept = document.getElementById("delKept"); if (kept) kept.hidden = true;
      CampaAuth.creditTotal().then((c) => {
        if (c === null) return;
        if (kept) kept.hidden = false;
        const box = document.getElementById("delCredit"), amt = document.getElementById("delCreditAmt");
        if (box && amt) { amt.textContent = money2(c / 100); box.hidden = !(c > 0); }
      }, () => {});
      go.onclick = () => confirmBox("Delete your account?",
        "This removes your profile, bookings, credit and alerts for good. It cannot be undone.",
        "Delete my account", async () => {
          go.disabled = true; go.textContent = "Deleting…";
          try {
            await CampaAuth.deleteAccount();
            toast("Your account has been deleted.");
            try { localStorage.clear(); sessionStorage.clear(); } catch (e) {}
            setTimeout(() => location.replace(location.pathname), 1400);
          } catch (k) {
            go.disabled = false; go.textContent = "Delete my account";
            obSayErr(k);
          }
        }, true);
    };
    return view;
  };
});
