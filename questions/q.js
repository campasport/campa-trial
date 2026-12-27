/* Campa questionnaire engine. Prepared for Joseph Spanti, 17 Dec 2026.
   One question per screen, saved on the phone as you go, sent to Campa's database at the end.
   Answers go through submit_questionnaire(), which can only add or update a response:
   nobody can read responses back through the app. */
(function () {
  "use strict";
  const FORM = document.body.dataset.form === "player" ? "player" : "organiser";
  const CFG = window.CAMPA_CONFIG || {};
  const KEY = "campaQ:" + FORM;
  const EMAIL = "joseph@campasport.com.au";

  /* ---------------------------------------------------------------- Questions */
  const PHOTO = "Got a photo or screenshot? Add it here, or text it to Joseph. It helps a lot.";
  const ORG = [
    { s: "You and your groups", id: "setup", q: "Sketch your setup for me: which nights run, who runs each one, whose bank account the money goes into, and who takes over when someone is away?", h: "Is there a hierarchy (a lead organiser, an organiser for each night, helpers)? Who has the final say on rules, prices and new nights?", ask: "Whose bank account should your night's money go into on Campa? If it isn't yours, add their name too, so I can set them up to get paid.", askField: "Whose bank account…", photo: "A photo of a hand sketch is perfect. Add it here, or text it to Joseph." },
    { s: "You and your groups", id: "players", q: "Roughly how many players come in a month, and how many are regulars?", h: "Do people play more than one night?" },
    { s: "Your game week", id: "week", q: "Take last week's night. List every step from first thinking about it to getting home, and star the ones you'd happily never do again.", h: "Roughly how long each took, and what you used: notes, spreadsheet, group chat, bank app.", photo: PHOTO },
    { s: "Getting players in", id: "waitlist", q: "In this scenario, a game is full and a number of people have joined the waiting list. Then a spot opens up. Who should get it?", t: "choice", o: ["Whoever joined the waitlist first", "Everyone on the waitlist is told, first to claim it", "Not sure"], h: "Some people may have changed plans or forgotten by then.", more: "Anything to add?" },
    { s: "Getting players in", id: "find_players", q: "How do new players find you now, and what has worked best?", h: "Word of mouth, Facebook, Instagram, something else." },
    { s: "Getting players in", id: "social", q: "Which of these would your players use?", t: "multi", o: ["Sharing a game to bring friends along", "A profile with games played", "Milestones and achievements", "Seeing who else is going before they book", "Photos and results after the night", "All of the above", "None, keep it simple"], more: "Anything else they'd love?" },
    { s: "Money", id: "paid_check", q: "Walk me through how you check who has paid and chase those who haven't.", h: "Including which app you open." },
    { s: "Money", id: "pay_order", q: "Which ways to pay matter most to your players? Put them in order, most important first.", t: "rank", o: ["Card", "Apple Pay", "Google Pay", "PayID (bank transfer)", "Past refund/credit"], h: "Think about what your players use today, and what they would like to use.", more: "Any you don't need? Anything else?" },
    { s: "Money", id: "fee_shown", q: "If players could also pay by card, how should the card fee work?", t: "choice", o: ["Players see $15, and the fee is added when they pay ($16.30). You get $15", "Players see $16.30 from the start, fee included. You get $15", "Players see and pay $15, and the fee comes out of your share. You get about $13.70", "Not sure, let's talk"], h: "Right now players pay you by PayID, with no fee. Paying by card, Apple Pay or Google Pay has a small fee, about $1.30 on a $15 game.", more: "Why? How do you think your players would feel about each?" },
    { s: "On the night", id: "draw", q: "How do you work out who plays who, how many rounds there are, and who sits out when numbers are odd?", h: "What makes a good draw for you: even levels, mixing people up, keeping friends together?", photo: "A photo of last week's draw helps. Add it here, or text it to Joseph." },
    { s: "On the night", id: "on_the_spot", q: "When a night might not go ahead, because not enough players sign up, it rains, or people are late or don't show, what do you do, and how do you let everyone know?", h: "Should Campa cancel a game by itself if too few sign up? If so, how many players, and how long before the start?" },
    { s: "On the night", id: "competition", q: "Would your players be interested in tournaments or competition play?", h: "Have you had any feedback from players either way?", t: "choice", o: ["Yes, now and then", "Maybe", "No, keep it purely social"], more: "Have players said they want more competition, or that they like it relaxed and casual?" },
    { s: "Messages and alerts", id: "phone_alerts", q: "Which alerts should go to your players' phones?", h: "The rest would still show in Campa, under Alerts.", t: "multi", o: ["The game is cancelled or moved", "A spot opens and they're on the waitlist", "Delays on the day", "Their court or partner changes", "A reminder before the game", "A reminder to pay", "New games they can book", "New messages in the game chat", "All of the above"], ask: "Do your regular group messages help remind people to book? Which alerts would annoy them?", more: "Type your answer here…" },
    { s: "Trying Campa", id: "try_player", q: "Open app.campasport.com.au and have a look around. What did you like, and what didn't you like?", h: "Home shows three kinds of games:", kinds: ["live", "test", "preview"], sign: "Not signed up yet? Tap Get started and use the email you gave Joseph. That's what makes you a host, so your test game shows.", warn: "Only try things in your test game. The live games are real: joining one takes real money, and changes reach real players.", link: "https://app.campasport.com.au" },
    { s: "Trying Campa", id: "get_paid", q: "In the app, go to Settings, then Get paid, and check your PayID, or add it if it isn't there. Was anything unclear?", h: "If Campa added it from your invite, check it's right. Only you can change it. PayID is where players send money by bank transfer, straight to you. Card, Apple Pay and Google Pay go through Campa. You still get the full $15 from each player, paid out on Mondays.", warn: "This is where your players' money goes. If your night's money goes into someone else's account, skip this and I'll set them up instead." },
    { s: "Trying Campa", id: "try_host_sun", only: ["james", "cameron"], q: "Practise in your Sunday test game", card: "/img/q/test-sunday.jpg", cardAlt: "The Sunday test game card, marked TEST ONLY", cap: "Find this card on Home, under Test games. Only hosts can see it.", link: "https://app.campasport.com.au/?game=3001", linkText: "Open your Sunday test game", sign: "If Campa asks, sign up or sign in first. Your test game opens straight after.", h: "Tap anything you like. The players are samples, no money moves and nothing is saved, so you can't break it.", warn: "Stay in this test game. Your live Sunday game is real: changes there reach real players, and joining it takes real money.", tasks: ["Mark a few people paid", "Build the courts and move players around", "Share the courts"], after: "How did it go? What felt easy, and what felt slow or confusing?" },
    { s: "Trying Campa", id: "try_host_wed", only: "cameron", q: "Practise in your Wednesday test game", card: "/img/q/test-wednesday.jpg", cardAlt: "The Wednesday test game card, marked TEST ONLY", cap: "Find this card on Home, under Test games. Only hosts can see it.", link: "https://app.campasport.com.au/?game=3002", linkText: "Open your Wednesday test game", sign: "If Campa asks, sign up or sign in first. Your test game opens straight after.", h: "Tap anything you like. The players are samples, no money moves and nothing is saved, so you can't break it.", warn: "Stay in this test game. Your live Wednesday game is real: changes there reach real players, and joining it takes real money.", tasks: ["Mark a few people paid", "Build the courts and move players around", "Share the courts"], after: "How did it go? What felt easy, and what felt slow or confusing?" },
    { s: "Trying Campa", id: "features", q: "Campa already does all of these. Which would help your nights most?", t: "multi", o: ["Court map showing each player's partner and opponents", "Quick notes to the organiser (“Running late”, “Need a racquet”)", "Check-in on the night", "Singles partner posts", "Automatic credit for drop-outs", "Co-hosts", "Repeat a game every week"], more: "Any extras that would help?" },
    { s: "Trying Campa", id: "switch", q: "Have you tried other apps or tools for this, and are there any apps or brands you love? What would make your group switch fully to Campa, and what would stop you?", h: "What do you like about them?", photo: "Screenshots welcome. Add them here, or text them to Joseph." },
    { s: "Sunday set-up", id: "sun_cohosts", only: ["james", "cameron"], q: "Who else should be a co-host for Sunday, able to mark payments and share courts?", h: "If they're happy to share it, add the email they'll sign up with, and I'll set them up the same way as you." },
    { s: "Wednesday set-up", id: "wed_cohosts", only: "cameron", q: "Who else should be a co-host for Wednesday, able to mark payments and share courts?", h: "If they're happy to share it, add the email they'll sign up with, and I'll set them up the same way as you." },
    { s: "Your night's settings", id: "dropout_policy", q: "When someone drops out early enough, what should they get?", t: "choice", o: ["Credit for a future night", "A refund from me", "Their choice"], h: "You can set this differently for each night." },
    { s: "Your night's settings", id: "late_payid", q: "Someone drops out with less than 24 hours to go, and a player from the waitlist takes their spot and pays. How should a player who paid you by PayID get their money back?", t: "choice", o: ["The player receives Campa credit for the game, done automatically", "I send it back to their bank myself", "Not sure, let's talk"], h: "The first player gets the game price back. Card players lose only the service fee." },
    { s: "Your night's settings", id: "unpaid_hours", q: "A player says they've paid by PayID, but the money hasn't reached you. How long should they keep their spot before it goes to the waitlist?", h: "Card, Apple Pay and Google Pay players pay when they book, so this is only for PayID.", t: "choice", o: ["12 hours", "24 hours", "48 hours", "Until the day before"], more: "Or something else?" },
    { s: "Your ideas", id: "one_thing", q: "If Campa could only do one thing perfectly, what should it be? And is anything missing that would help you or your players?", h: "Any other features you'd love, even if they sound small or a bit wild?" },
    { s: "Your ideas", id: "more_sports", q: "Would you use Campa for other sports, events or coaching sessions?", t: "choice", o: ["Yes", "Maybe", "No, just tennis"], more: "Why or why not?" },
    { s: "Anything else", id: "players_say", q: "What do players ask or say most?", h: "The questions you get every week (“Is it on?”, “Is there a spot?”, “Did you get my money?”), and what they love or complain about." },
    { s: "Anything else", id: "comments", q: "Do you have any more feedback after using the app, or anything that would help shape it better around you and your players?", h: "Write as much as you like." },
  ];
  const PLAYER = [
    { s: "You", id: "found", q: "How did you first find these tennis nights, and how long have you been playing with the group?" },
    { s: "Booking", id: "booking", q: "How do you find out a night is on and get your spot now?", h: "What's annoying or easy to miss about it?" },
    { s: "Paying", id: "paying", q: "How do you usually pay?", h: "Has anything ever gone wrong, like paying the wrong amount, forgetting, or not knowing if it arrived?" },
    { s: "Booking", id: "missed_out", q: "Have you ever missed out on a spot, or had to drop out?", h: "What happened?" },
    { s: "You", id: "more_often", q: "What would make you play more often?" },
    { s: "Ideas", id: "useful", q: "Which of these would you find useful?", t: "multi", o: ["A reminder before the game", "A message when a spot opens", "Seeing who else is going", "Seeing your court and partner before you arrive", "Paying by card in the app"] },
    { s: "Ideas", id: "competition", q: "Do you prefer purely social tennis, or would you join a tournament or competition night now and then?", t: "choice", o: ["Purely social", "Competition now and then", "Both equally"] },
    { s: "Ideas", id: "more_sports", q: "Would you like to find other sports, events or coaching sessions in the same app?", t: "choice", o: ["Yes", "Maybe", "No, keep it to tennis"], more: "Why?" },
    { s: "Ideas", id: "loved_apps", q: "Are there any apps you use and love, for sport or anything else?", h: "What do you like about them?" },
    { s: "Anything else", id: "anything", q: "Anything else you'd like to say, or anything you'd change about the nights?" },
  ];
  /* The three headings on TRIAL's Home, in the app's own order and words (Joseph Spanti, 21 Dec 2026) */
  const KINDS = {
    live: ["Live games", "The real January nights. Players book and pay real money for these, so look but don't join or change them."],
    test: ["Test games", "Just for you and the other hosts. This is where you try things out and get used to the app. Nothing in them is real."],
    preview: ["Preview games", "Examples of the group's other nights, so you can picture the whole week on Campa. Nobody can join them."],
  };
  const WHO = [
    { v: "james", l: "James", sub: "Sunday social tennis" },
    { v: "cameron", l: "Cameron", sub: "Sunday social tennis and Wednesday social doubles" },
  ];

  /* ------------------------------------------------------------------- State */
  let st = load() || { v: 1, client: rid(), who: "", a: {}, step: 0, sent: false };
  function rid() { const b = new Uint8Array(12); (crypto || window.msCrypto).getRandomValues(b); return Array.from(b, (x) => x.toString(16).padStart(2, "0")).join(""); }
  function load() { try { const s = JSON.parse(localStorage.getItem(KEY)); return s && s.v === 1 ? s : null; } catch (e) { return null; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* private mode: answers live in memory only */ } }

  const qs = () => (FORM === "player" ? PLAYER : ORG).filter((q) => !q.only || [].concat(q.only).includes(st.who));
  /* Steps: 0 intro, [1 who], questions, review, done */
  function steps() {
    const list = [{ k: "intro" }];
    if (FORM === "organiser") list.push({ k: "who" });
    qs().forEach((q) => list.push({ k: "q", q }));
    list.push({ k: "review" }, { k: "done" });
    return list;
  }
  const answered = (q) => { const v = st.a[q.id]; if (!v) return false; if (v.f && v.f.length) return true; if (v.e && v.e.trim()) return true; if (Array.isArray(v.c)) return v.c.length > 0 || !!(v.t && v.t.trim()); return !!((v.c && v.c.length) || (v.t && v.t.trim())); };

  /* ------------------------------------------------------------------ Render */
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const I = {
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
    open: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6"/><path d="M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    tick: '<svg class="tick" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>',
    cam: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>',
    ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    grip: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 9h14M5 15h14"/></svg>',
    up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
    list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/></svg>',
    skip: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4l10 8-10 8V4zM19 5v14"/></svg>',
    done: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>',
  };
  let dir = 1;
  function go(n, d) { dir = d || (n >= st.step ? 1 : -1); st.step = Math.max(0, Math.min(n, steps().length - 1)); save(); render(); window.scrollTo(0, 0); }

  function render() {
    const S = steps(), step = S[st.step] || S[0], stage = $("#stage");
    const qList = qs(), qi = step.k === "q" ? qList.indexOf(step.q) : -1;
    $("#back").hidden = st.step === 0 || step.k === "done";
    $("#count").textContent = qi >= 0 ? `${qi + 1} of ${qList.length}` : "";
    const pct = step.k === "intro" ? 0 : step.k === "who" ? 3 : step.k === "q" ? Math.round(((qi + 1) / (qList.length + 1)) * 100) : 100;
    $("#bar").style.width = pct + "%";
    $("#bar").parentElement.setAttribute("aria-valuenow", pct);
    let html = "";
    if (step.k === "intro") html = introHTML();
    else if (step.k === "who") html = whoHTML();
    else if (step.k === "q") html = qHTML(step.q, qi, qList);
    else if (step.k === "review") html = reviewHTML(qList);
    else html = doneHTML();
    /* Back to the summary (Joseph Spanti, 22 Dec 2026): once someone has seen the summary, every question
       shows an Answers summary button after OK, Skip and press Enter, so they don't have to click through. */
    if (step.k === "review" && !st.seenReview) { st.seenReview = true; save(); }
    stage.innerHTML = `<section class="screen${dir < 0 ? " back-anim" : ""}" aria-live="polite">${html}</section>`;
    wire(step);
  }

  function introHTML() {
    const n = qs().length, started = Object.keys(st.a).length > 0 && !st.sent;
    const org = FORM === "organiser";
    return `<div class="hero" style="background-image:url('/img/tennis.webp')"><span class="tag">Social Tennis Gold Coast · Campa trial</span></div>
      <h1>${org ? "Help shape how Campa runs your nights" : "Help shape Campa"}</h1>
      <p class="lead">${org
        ? "Campa is the app you'll be trialling in January. Your answers decide what gets built first, so it saves you real time on game weeks."
        : "Campa is a new app for booking and running social tennis nights. A few quick questions about how you play now."}</p>
      <div class="facts"><span>${I.clock}About ${org ? "20" : "5"} minutes</span><span>${I.list}${n} questions</span><span>${I.skip}Skip any</span></div>
      <div class="resume"><span>${started
        ? "<b>Welcome back.</b> Your answers are saved on this phone. Open this same link on this phone to pick up where you left off."
        : "Your answers save on this phone as you go. To finish later, open this same link on this phone."}</span></div>
      <p class="hint">Short answers are fine, and real examples beat general ones. If typing is a pain, text Joseph a voice note instead.</p>
      <div class="actions"><button class="btn btn-primary btn-big" id="go">${started ? "Continue" : "Start"}</button></div>`;
  }
  function whoHTML() {
    return `<div class="sec">First up</div><h2>Who's filling this in?</h2>
      <p class="hint">You'll only see the set-up questions for your nights.</p>
      <div class="body opts" role="radiogroup" aria-label="Who's filling this in">${WHO.map((w, i) => `<button type="button" class="opt" role="radio" data-who="${w.v}" aria-checked="${st.who === w.v}"><span class="key">${"AB"[i]}</span><span>${esc(w.l)}<span class="sub">${esc(w.sub)}</span></span>${I.tick}</button>`).join("")}</div>
      <div class="actions"><button class="btn btn-primary" id="next" ${st.who ? "" : "disabled"}>OK ${I.ok}</button></div>`;
  }
  function qHTML(q, qi, list) {
    const v = st.a[q.id] || {}, secQs = list.filter((x) => x.s === q.s), si = secQs.indexOf(q);
    let input = "";
    if (q.t === "choice" || q.t === "multi") {
      const multi = q.t === "multi", sel = multi ? v.c || [] : v.c;
      input = `<div class="opts" role="${multi ? "group" : "radiogroup"}" aria-label="${esc(q.q)}">${q.o.map((o, i) => {
        const on = multi ? sel.includes(o) : sel === o;
        return `<button type="button" class="opt" ${multi ? `aria-pressed="${on}"` : `role="radio" aria-checked="${on}"`} data-o="${esc(o)}"><span class="key">${String.fromCharCode(65 + i)}</span><span>${esc(o)}</span>${I.tick}</button>`;
      }).join("")}</div>${multi ? '<p class="multi-note">Pick as many as you like.</p>' : ""}
      ${q.ask ? `<p class="lead ask" id="ask">${esc(q.ask)}</p>` : ""}
      ${q.more ? `<textarea class="field" id="more" rows="1"${q.ask ? ' aria-labelledby="ask"' : ""} placeholder="${esc(q.more)}">${esc(v.t || "")}</textarea>` : ""}`;
    } else if (q.t === "rank") {
      input = `<ol class="opts ranks" id="ranks" aria-label="${esc(q.q)}">${rankRows(q)}</ol><p class="multi-note">Drag to move, or tap an arrow to move one up.</p><p class="vh" id="rankSay" role="status"></p>
      ${q.more ? `<textarea class="field" id="more" rows="1" placeholder="${esc(q.more)}">${esc(v.t || "")}</textarea>` : ""}`;
    } else {
      input = `<textarea class="field" id="txt" rows="1" placeholder="Type your answer here…">${esc(v.t || "")}</textarea>`;
      /* Bank account and email (Joseph Spanti, 24 Dec 2026): its own box, sent as its own answer. */
      if (q.askField) input += `<p class="lead ask" id="ask">${esc(q.ask)}</p><textarea class="field" id="txt2" rows="1" aria-labelledby="ask" placeholder="${esc(q.askField)}">${esc(v.e || "")}</textarea>`;
    }
    const last = qi === list.length - 1;
    return `<div class="qwrap"><div class="qbody">
      <div class="sec">${esc(q.s)}${secQs.length > 1 ? ` · ${si + 1} of ${secQs.length}` : ""}</div>
      <h2 id="qh">${esc(q.q)}</h2>
      ${q.link && !q.card ? `<a class="openlink" href="${q.link}" target="_blank" rel="noopener">Open the app in a new tab ${I.open}</a>` : ""}
      ${q.card ? `<a class="openlink" href="${q.link}" target="_blank" rel="noopener">${esc(q.linkText || "Open your test game")} ${I.open}</a>
      ${q.sign ? `<p class="hint">${esc(q.sign)}</p>` : ""}
      <figure class="tcard"><img src="${q.card}" alt="${esc(q.cardAlt || "")}" width="631" height="490"><figcaption>${esc(q.cap || "")}</figcaption></figure>` : ""}
      ${q.h ? `<p class="lead">${esc(q.h)}</p>` : ""}
      ${q.kinds ? `<dl class="kinds">${q.kinds.map((k) => `<div${k === "test" ? ' class="on"' : ""}><dt>${esc(KINDS[k][0])}</dt><dd>${esc(KINDS[k][1])}</dd></div>`).join("")}</dl>` : ""}
      ${q.warn ? `<p class="warn" role="note"><b>Real, not a test.</b> ${esc(q.warn)}</p>` : ""}
      ${q.tasks ? `<p class="lead">Things to try:</p><ol class="tasks">${q.tasks.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>` : ""}
      ${q.after ? `<p class="lead${q.card ? " ask" : ""}">${esc(q.after)}</p>` : ""}
      ${q.sign && !q.card ? `<p class="hint">${esc(q.sign)}</p>` : ""}
      ${q.photo ? `<p class="hint">${I.cam}<span>${esc(q.photo)}</span></p>` : ""}
      <div class="body">${input}${q.photo ? upHTML(q) : ""}</div>
      <div class="actions"><button class="btn btn-primary" id="next">${last ? "Review" : "OK"} ${last ? I.next : I.ok}</button>${answered(q) ? "" : '<button class="btn btn-ghost" id="skip">Skip</button>'}${st.seenReview ? `<button type="button" class="btn-sum" id="toSum">${I.list}<span class="sum-w">Answers summary</span><span class="sum-n">Summary</span></button>` : ""}</div>
      </div></div>`;
  }
  /* Put in order (Joseph Spanti, 21 Dec 2026): drag a row, tap its arrow, or use the up and down keys on the arrow.
     The order is saved when it changes, or on OK if they're happy with it as it is. Skip saves nothing. */
  const rankOf = (q) => { const c = ((st.a[q.id] || {}).c || []).filter((o) => q.o.includes(o)); return c.concat(q.o.filter((o) => !c.includes(o))); };
  function rankRows(q) {
    return rankOf(q).map((o, i) => `<li class="opt rank" data-r="${esc(o)}"><span class="key">${i + 1}</span><span class="rtx">${esc(o)}${q.sub && q.sub[o] ? `<span class="sub">${esc(q.sub[o])}</span>` : ""}</span><button type="button" class="rup" aria-label="Move ${esc(o)} up"${i ? "" : " disabled"}>${I.up}</button><span class="grip" aria-hidden="true">${I.grip}</span></li>`).join("");
  }
  function wireRank(q) {
    const box = $("#ranks"); if (!box) return;
    const rows = () => [...box.children];
    const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
    /* Put the rows in the new order and slide each one from where it was. */
    const place = (order, from, focus) => {
      const old = {}; rows().forEach((r) => { old[r.dataset.r] = from && from[r.dataset.r] != null ? from[r.dataset.r] : r.getBoundingClientRect().top; });
      setAns(q.id, { c: order }); box.innerHTML = rankRows(q); refreshSkip(q); hook();
      rows().forEach((r) => { const d = old[r.dataset.r] - r.getBoundingClientRect().top; if (d && !calm && r.animate) r.animate([{ transform: `translateY(${d}px)` }, { transform: "none" }], { duration: 200, easing: "cubic-bezier(.2,.8,.2,1)" }); });
      if (focus) { const r = rows().find((x) => x.dataset.r === focus), b = r && $(".rup", r); if (b) (b.disabled ? $(".rup", rows()[1]) : b).focus({ preventScroll: true }); $("#rankSay").textContent = `${focus} is now number ${order.indexOf(focus) + 1}`; }
    };
    const shift = (o, by) => { const a = rankOf(q), i = a.indexOf(o), n = i + by; if (n < 0 || n >= a.length) return; a.splice(i, 1); a.splice(n, 0, o); place(a, null, o); };
    function hook() {
      rows().forEach((row) => {
        const b = $(".rup", row), o = row.dataset.r;
        b.onclick = () => shift(o, -1);
        b.onkeydown = (e) => { if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); shift(o, e.key === "ArrowUp" ? -1 : 1); } };
        row.onpointerdown = (e) => {
          if (e.button || e.target.closest(".rup")) return;
          if (e.pointerType !== "mouse" && !e.target.closest(".grip")) return;   /* on a phone the handle drags, so the page still scrolls */
          e.preventDefault();
          const all = rows(), i = all.indexOf(row), tops = all.map((r) => r.offsetTop), hs = all.map((r) => r.offsetHeight), y0 = e.clientY, step = hs[i] + 10;
          const min = tops[0] - tops[i], max = tops[all.length - 1] + hs[all.length - 1] - tops[i] - hs[i];
          let to = i, dy = 0;
          row.classList.add("drag"); box.classList.add("moving"); try { row.setPointerCapture(e.pointerId); } catch (x) {}
          row.onpointermove = (m) => {
            dy = Math.max(min, Math.min(max, m.clientY - y0)); row.style.transform = `translateY(${dy}px)`;
            const top = tops[i] + dy, bot = top + hs[i]; to = i;
            all.forEach((r, k) => { if (k === i) return; const mid = tops[k] + hs[k] / 2; let t = 0;
              if (k < i && top < mid) { t = step; to = Math.min(to, k); } else if (k > i && bot > mid) { t = -step; to = Math.max(to, k); }
              r.style.transform = t ? `translateY(${t}px)` : ""; });
          };
          const end = (ev) => {
            row.onpointermove = row.onpointerup = row.onpointercancel = null; box.classList.remove("moving");
            const from = {}; all.forEach((r) => { from[r.dataset.r] = r.getBoundingClientRect().top; });
            const a = rankOf(q); if (ev.type === "pointerup" && to !== i) { a.splice(i, 1); a.splice(to, 0, o); place(a, from); $("#rankSay").textContent = `${o} is now number ${to + 1}`; }
            else { row.classList.remove("drag"); all.forEach((r) => { r.style.transform = ""; }); }
          };
          row.onpointerup = row.onpointercancel = end;
        };
      });
    }
    hook();
  }
  /* Photo upload (Joseph Spanti, 21 Dec 2026): pictures go straight to Campa's private storage, which can only be added to,
     never read back through the app. Up to 3 per question, 10 MB each. */
  const UPMAX = 3, previews = {}, upErr = {};
  function upHTML(q) {
    const f = (st.a[q.id] || {}).f || [];
    return `<div class="ups"><div class="upl">${f.map((x, i) => `<span class="upc">${previews[x.p] ? `<img src="${previews[x.p]}" alt="">` : I.cam}<span>${esc(x.n)}</span><button type="button" class="upx" data-upx="${i}" aria-label="Remove ${esc(x.n)}">×</button></span>`).join("")}</div>
      ${f.length < UPMAX ? `<label class="upbtn">${I.cam}<span id="upLbl">${f.length ? "Add another photo" : "Add a photo"}</span><input type="file" id="upf" accept="image/*,application/pdf" ${UPMAX - f.length > 1 ? "multiple" : ""} hidden></label>` : ""}
      <p class="uperr" id="uperr" role="alert">${esc(upErr[q.id] || "")}</p></div>`;
  }
  async function upload(q, files) {
    const lbl = $("#upLbl"); upErr[q.id] = "";
    const have = ((st.a[q.id] || {}).f || []).slice();
    for (const file of [...files].slice(0, UPMAX - have.length)) {
      if (file.size > 10 * 1024 * 1024) { upErr[q.id] = `${file.name} is over 10 MB. Try a smaller photo, or text it to Joseph.`; continue; }
      if (lbl) lbl.innerHTML = 'Uploading<span class="ldots" aria-hidden="true"><i></i><i></i><i></i></span>';
      const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 5) || "jpg";
      const path = `${FORM}/${st.client}/${q.id}-${Date.now()}-${have.length + 1}.${ext}`;
      try {
        if (!CFG.supabaseUrl || !CFG.supabasePublishableKey) throw new Error("not_configured");
        const r = await fetch(CFG.supabaseUrl.replace(/\/$/, "") + "/storage/v1/object/questionnaire/" + path, {
          method: "POST", headers: { apikey: CFG.supabasePublishableKey, Authorization: "Bearer " + CFG.supabasePublishableKey, "Content-Type": file.type || "application/octet-stream", "x-upsert": "false" }, body: file });
        if (!r.ok) throw new Error("http_" + r.status);
        try { previews[path] = URL.createObjectURL(file); } catch (e) {}
        have.push({ p: path, n: String(file.name).slice(0, 60) }); setAns(q.id, { f: have });
      } catch (e) { upErr[q.id] = "That photo didn't upload. Check your connection and try again, or text it to Joseph."; }
    }
    render(); refreshSkip(q);
  }
  function reviewHTML(list) {
    const secs = [];
    list.forEach((q) => { let s = secs.find((x) => x.s === q.s); if (!s) secs.push((s = { s: q.s, qs: [] })); s.qs.push(q); });
    const total = list.filter(answered).length;
    return `<div class="sec">Answers summarised</div><h2>Ready to send?</h2>
      <p class="lead">You've answered ${total} of ${list.length}. Tap a section to go back and add more, or send them now.</p>
      <div class="review">${secs.map((s) => { const n = s.qs.filter(answered).length; return `<button type="button" data-jump="${esc(s.qs[0].id)}"><b>${esc(s.s)}</b><span class="n${n === s.qs.length ? " full" : ""}">${n} of ${s.qs.length}</span></button>`; }).join("")}</div>
      <div id="err"></div>
      <div class="actions"><button class="btn btn-primary btn-big" id="send" ${total ? "" : "disabled"}>Send my answers</button></div>`;
  }
  function doneHTML() {
    const name = (WHO.find((w) => w.v === st.who) || {}).l;
    return `<div class="done-ico">${I.done}</div><h1>Thanks${name ? ", " + esc(name) : ""}. That's really helpful.</h1>
      <p class="lead">${FORM === "organiser" ? "I'll go through your answers and be in touch before the first trial night." : "Your answers will help shape how Campa works for the group."}</p>
      <p class="sign">If anything comes to mind later, or you'd rather talk it through, reach out any time at <a href="mailto:${EMAIL}">${EMAIL}</a>.<br><br>Thanks for your help,<br>Joseph Spanti</p>
      <div class="actions"><button class="btn btn-ghost" id="edit" style="padding-left:0">Change my answers</button></div>`;
  }

  /* -------------------------------------------------------------------- Wire */
  function grow(t) { t.style.height = "auto"; t.style.height = Math.max(t.scrollHeight + 3, t.id === "more" ? 44 : 52) + "px"; }
  function setAns(id, patch) { st.a[id] = Object.assign({}, st.a[id] || {}, patch); save(); }
  function nextStep() { go(st.step + 1, 1); }
  function wire(step) {
    const go_ = $("#go"); if (go_) { go_.onclick = () => go(st.step + 1, 1); go_.focus({ preventScroll: true }); }
    if (step.k === "who") {
      document.querySelectorAll("[data-who]").forEach((b) => b.onclick = () => {
        const changed = st.who && st.who !== b.dataset.who; st.who = b.dataset.who;
        if (changed) ["sun_cohosts", "wed_cohosts"].forEach((k) => delete st.a[k]);
        save(); render(); setTimeout(nextStep, 260);
      });
      $("#next").onclick = nextStep;
    }
    if (step.k === "q") {
      const q = step.q, t = $("#txt"), more = $("#more"), t2 = $("#txt2");
      if (t2) { grow(t2); t2.oninput = () => { grow(t2); setAns(q.id, { e: t2.value }); refreshSkip(q); }; }
      [t, more].forEach((el) => { if (!el) return; grow(el); el.oninput = () => { grow(el); setAns(q.id, { t: el.value }); refreshSkip(q); }; });
      const upf = $("#upf"); if (upf) upf.onchange = () => { if (upf.files && upf.files.length) upload(q, upf.files); };
      document.querySelectorAll("[data-upx]").forEach((b) => b.onclick = () => { const f = ((st.a[q.id] || {}).f || []).slice(); f.splice(+b.dataset.upx, 1); setAns(q.id, { f }); render(); refreshSkip(q); });
      if (t && matchMedia("(hover:hover)").matches) t.focus({ preventScroll: true });
      document.querySelectorAll("[data-o]").forEach((b) => b.onclick = () => {
        const o = b.dataset.o;
        if (q.t === "multi") { const c = new Set((st.a[q.id] || {}).c || []); c.has(o) ? c.delete(o) : c.add(o); setAns(q.id, { c: [...c] }); b.setAttribute("aria-pressed", c.has(o)); }
        else { setAns(q.id, { c: o }); document.querySelectorAll("[data-o]").forEach((x) => x.setAttribute("aria-checked", x === b)); b.classList.remove("blink"); void b.offsetWidth; b.classList.add("blink"); if (!q.more) setTimeout(nextStep, 420); }
        refreshSkip(q);
      });
      if (q.t === "rank") wireRank(q);
      $("#next").onclick = () => { if (q.t === "rank") setAns(q.id, { c: rankOf(q) }); nextStep(); };
      const sk = $("#skip"); if (sk) sk.onclick = nextStep;
    }
    const ts = $("#toSum"); if (ts) ts.onclick = () => { if (step.k === "q" && step.q.t === "rank") setAns(step.q.id, { c: rankOf(step.q) }); go(steps().findIndex((x) => x.k === "review"), 1); };
    if (step.k === "review") {
      document.querySelectorAll("[data-jump]").forEach((b) => b.onclick = () => { const S = steps(); go(S.findIndex((x) => x.k === "q" && x.q.id === b.dataset.jump), -1); });
      $("#send").onclick = send;
    }
    if (step.k === "done") { $("#edit").onclick = () => { st.sent = false; go(steps().findIndex((x) => x.k === "review"), -1); }; }
  }
  function refreshSkip(q) { const sk = $("#skip"); if (sk && answered(q)) sk.remove(); }

  /* Keyboard: Enter moves on (Cmd or Ctrl + Enter inside a text box), letters pick an option. */
  document.addEventListener("keydown", (e) => {
    const S = steps(), step = S[st.step];
    if (e.key === "Enter" && e.target.closest && e.target.closest(".rup")) return;   /* Enter on an arrow moves that row */
    if (e.key === "Enter" && (e.target.tagName !== "TEXTAREA" || e.metaKey || e.ctrlKey)) { const b = $("#next") || $("#go") || $("#send"); if (b && !b.disabled) { e.preventDefault(); b.click(); } return; }
    if (e.target.tagName === "TEXTAREA" || e.metaKey || e.ctrlKey || e.altKey || !step || (step.k !== "q" && step.k !== "who")) return;
    const k = e.key.toUpperCase(); if (k.length !== 1 || k < "A" || k > "Z") return;
    const opts = document.querySelectorAll("[data-o],[data-who]"), o = opts[k.charCodeAt(0) - 65]; if (o) { e.preventDefault(); o.click(); }
  });
  $("#back").onclick = () => go(st.step - 1, -1);

  /* -------------------------------------------------------------------- Send */
  let sending = false;
  async function send() {
    if (sending) return; sending = true;
    const b = $("#send"), err = $("#err"); b.innerHTML = 'Sending<span class="ldots" aria-hidden="true"><i></i><i></i><i></i></span>'; b.disabled = true; err.innerHTML = "";
    const answers = qs().filter(answered).flatMap((q) => { const v = st.a[q.id], out = [{ id: q.id, section: q.s, question: q.q, choice: v.c || null, text: (v.t || "").trim() || null, files: (v.f || []).map((x) => x.p) }];
      if (q.askField && v.e && v.e.trim()) out.push({ id: q.id + "_money", section: q.s, question: q.ask, choice: null, text: v.e.trim(), files: [] });
      return out; });
    const who = (WHO.find((w) => w.v === st.who) || {}).l || null;
    try {
      if (!CFG.supabaseUrl || !CFG.supabasePublishableKey) throw new Error("not_configured");
      const r = await fetch(CFG.supabaseUrl.replace(/\/$/, "") + "/rest/v1/rpc/submit_questionnaire", {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: CFG.supabasePublishableKey, Authorization: "Bearer " + CFG.supabasePublishableKey },
        body: JSON.stringify({ p_form: FORM, p_client: st.client, p_respondent: who, p_answers: answers }),
      });
      if (!r.ok) throw new Error("http_" + r.status);
      st.sent = true; save(); go(steps().length - 1, 1);
    } catch (e) {
      err.innerHTML = `<div class="err" role="alert">That didn't send. Your answers are still saved on this phone, so check your connection and try again. If it keeps happening, email <a href="mailto:${EMAIL}" style="color:inherit">${EMAIL}</a>.</div>`;
      b.disabled = false; b.textContent = "Try again";
    } finally { sending = false; }
  }

  /* Already sent on this phone: open on the thank-you screen. */
  if (st.sent) st.step = steps().length - 1;
  render();
})();
