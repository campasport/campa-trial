// Campa TRIAL: photos from your phone, saved to your account. Prepared for Joseph Spanti, 25 Dec 2026.
//
// Every photo button opens the phone's own photos (never a pretend camera roll). You move and zoom
// the photo into its shape, the phone makes it small, and it's saved to your account:
//   * round photo: profiles.photo   * banner: profiles.banner   * a live game's cover: games.cover_photo
// Your photo then shows wherever your name shows, to people signed in to Campa (Joseph, 25 Dec 2026,
// options B and A). Needs "Campa TRIAL photos 25 Dec 2026.sql". Until that has run, photos still work
// on the phone and the app says they'll save later. In the demo (?demo) nothing leaves the phone.
(function () {
  const BUCKET = "photos";
  const HOUR = 36e5;
  const urls = {};                 // file path -> { url, exp }
  const asked = {};                // account id -> time we last asked for their photo
  let uid = null, ready = true;    // ready turns false if the database hasn't got the photo boxes yet
  const mine = { photo: null, banner: null };   // saved paths of your own photos

  const db = () => (window.CampaAuth && CampaAuth.live && CampaAuth.db) ? CampaAuth.db : null;
  const own = (p) => !!p && !/^img\//.test(p);
  const missing = (e) => !!e && (e.code === "PGRST202" || e.code === "42703" || /set_my_photo|host_set_cover|photo|bucket/i.test(e.message || ""));

  /* 1. The phone's camera or its own photos (Joseph, 25 Dec 2026: Campa's sheet first, then straight in).
     source "camera" opens the camera straight away (the front one for your own photo). source "photos" opens
     the phone's photos: in the App Store and Google Play apps straight away (window.CampaPhone.pickPhotos);
     on the website Android goes straight in too, and iPhone shows its small menu first, because Safari
     never lets a website open the photos directly. */
  let input = null;
  function pickFiles(o, cb) {
    o = o || {};
    const app = window.CampaPhone && CampaPhone.pickPhotos;
    if (app) {
      app({ source: o.source, front: !!o.front, max: o.max || 1 })
        .then((fs) => { if (fs && fs.length) cb(fs); })
        .catch(() => toast(o.source === "camera" ? "Campa couldn't open your camera. Check Campa is allowed in your phone's Settings." : "Campa couldn't open your photos. Try again.", "warn"));
      return;
    }
    if (!input) {
      input = document.createElement("input");
      input.type = "file"; input.accept = "image/*"; input.hidden = true; input.setAttribute("aria-hidden", "true");
      document.body.appendChild(input);
    }
    if (o.source === "camera") input.setAttribute("capture", o.front ? "user" : "environment"); else input.removeAttribute("capture");
    input.multiple = (o.max || 1) > 1 && o.source !== "camera"; input.value = "";
    input.onchange = () => { const fs = [...(input.files || [])]; input.value = ""; if (fs.length) cb(fs); };
    input.click();
  }
  /* Opens a picked file and makes it no bigger than 1600px, so moving and zooming stays smooth. */
  function readFile(f) {
    return new Promise((res, rej) => {
      if (f.type && !/^image\//.test(f.type)) return rej("type");
      if (f.size > 25 * 1024 * 1024) return rej("big");
      const u = URL.createObjectURL(f), im = new Image();
      im.onload = () => {
        const k = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement("canvas");
        c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
        c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
        URL.revokeObjectURL(u); res(c.toDataURL("image/jpeg", 0.9));
      };
      im.onerror = () => { URL.revokeObjectURL(u); rej("open"); };
      im.src = u;
    });
  }
  /* choose({ shape: "circle" | "banner", max, source: "camera" | "photos", front }, done): pick, then move and
     zoom, then done(list of { src, w, px, py }). */
  function choose(o, done) {
    o = o || {};
    pickFiles(o, async (fs) => {
      try {
        const list = await Promise.all(fs.slice(0, o.max || 1).map(readFile));
        openCrop(list, (l) => done && done(l), 0, { round: o.shape === "circle" });
      } catch (e) {
        toast(e === "big" ? "That photo is over 25 MB. Choose a smaller one." : e === "type" ? "Choose a photo (JPG, PNG or HEIC)." : "That photo could not be opened. Try another.", "warn");
      }
    });
  }
  /* The moved and zoomed photo as a small JPEG: round photo 480px square (about 50 KB),
     banner or cover 1200px wide (about 150 KB). */
  function render(ph, ratio, width, q) {
    return new Promise((res, rej) => {
      const im = new Image();
      im.onload = () => {
        const W = width, H = Math.round(width / ratio), c = document.createElement("canvas"), x = c.getContext("2d");
        c.width = W; c.height = H; x.fillStyle = "#fff"; x.fillRect(0, 0, W, H);
        const r = im.naturalWidth / im.naturalHeight, set = +ph.w > 0;
        const w = set ? W * ph.w / 100 : (r > ratio ? H * r : W), h = w / r;
        const cx = W * (set ? +ph.px : 50) / 100, cy = H * (set ? +ph.py : 50) / 100;
        x.drawImage(im, cx - w / 2, cy - h / 2, w, h);
        const url = c.toDataURL("image/jpeg", q);
        c.toBlob((b) => b ? res({ blob: b, url }) : rej("render"), "image/jpeg", q);
      };
      im.onerror = () => rej("open");
      im.src = ph.src;
    });
  }
  const face = (ph) => render(ph, 1, 480, 0.85);
  const wide = (ph) => render(ph, typeof BANNER_R !== "undefined" ? BANNER_R : 364 / 154, 1200, 0.82);

  /* 2. The private photo store. Links to see a photo last two hours and are asked for in one go. */
  async function myId() {
    if (uid) return uid;
    const d = db(); if (!d) return null;
    const { data } = await d.auth.getSession();
    uid = data && data.session && data.session.user ? data.session.user.id : null;
    return uid;
  }
  async function upload(prefix, blob) {
    const d = db(), id = await myId(); if (!d || !id) throw "signed_out";
    const path = `${id}/${prefix}-${Date.now()}.jpg`;
    const { error } = await d.storage.from(BUCKET).upload(path, blob, { contentType: "image/jpeg", upsert: false, cacheControl: "31536000" });
    if (error) { if (missing(error) || /not found/i.test(error.message || "")) ready = false; throw error; }
    return path;
  }
  function binLater(path) {
    const d = db(); if (!d || !own(path)) return;
    d.storage.from(BUCKET).remove([path]).catch(() => {});
  }
  async function sign(paths) {
    const d = db(), now = Date.now();
    const need = [...new Set(paths.filter((p) => own(p) && !(urls[p] && urls[p].exp > now + 10 * 6e4)))];
    if (d && need.length) {
      try {
        const { data, error } = await d.storage.from(BUCKET).createSignedUrls(need, 7200);
        if (!error && data) data.forEach((x) => { if (x && x.signedUrl && x.path) urls[x.path] = { url: x.signedUrl, exp: now + 2 * HOUR }; });
      } catch (e) {}
    }
  }
  const url = (p) => !p ? null : !own(p) ? p : (urls[p] && urls[p].url) || null;

  /* 3. Faces: the app draws a face by name (FACE_SRC), so a known photo shows wherever that name shows. */
  function setFace(name, u) {
    if (typeof FACE_SRC !== "object" || !name) return;
    if (u) FACE_SRC[name] = u; else delete FACE_SRC[name];
  }
  const ME = () => (typeof me === "object" && me) ? me : {};
  function showMine() {
    const u = url(mine.photo);
    setFace("You", u); setFace(ME().name, u);
    if (typeof me === "object" && me) me.cover = url(mine.banner) || null;
    redrawMine();
  }
  function redrawMine() {
    try {
      const bn = document.getElementById("pfEdBan"); if (bn && typeof pfBanHTML === "function") bn.innerHTML = pfBanHTML();
      const w = document.getElementById("pfCover"); if (w && typeof pfCoverHTML === "function") w.innerHTML = pfCoverHTML();
      document.querySelectorAll('[data-view="profile"].avatar,[data-view="profile"] .avatar').forEach((a) => {
        const u = url(mine.photo); let im = a.querySelector("img");
        if (u) { if (!im) { im = document.createElement("img"); im.className = "face"; im.alt = ""; a.appendChild(im); } im.src = u; }
        else if (im) im.remove();
      });
      if (typeof stack !== "undefined" && stack.length && /^(profile|me)$/.test(stack[stack.length - 1].type) && typeof route === "function") route();
    } catch (e) {}
  }
  /* After signing in: your own photo and banner. */
  async function loadMine() {
    const d = db(); if (!d || !(await myId())) return;
    const { data, error } = await d.from("profiles").select("photo,banner").eq("id", uid).maybeSingle();
    if (error) { if (missing(error)) ready = false; return; }
    mine.photo = (data && data.photo) || null; mine.banner = (data && data.banner) || null;
    await sign([mine.photo, mine.banner]);
    showMine();
  }
  /* Other people: learn([{ id, name }], [paths]) looks up photos for ids not asked about in the last hour,
     then gets links for those photos and any other paths (a game's cover). Never waits more than 1.5 seconds. */
  async function learn(people, paths) {
    const d = db(); if (!d || !ready) return;
    const job = (async () => {
      const now = Date.now(), ids = [...new Set((people || []).map((p) => p && p.id).filter((id) => id && !(asked[id] > now - HOUR)))];
      let rows = [];
      if (ids.length) {
        ids.forEach((id) => { asked[id] = now; });
        const { data, error } = await d.from("profiles").select("id,photo").in("id", ids).not("photo", "is", null);
        if (error) { if (missing(error)) ready = false; ids.forEach((id) => delete asked[id]); }
        else rows = data || [];
        rows.forEach((r) => { learn.paths[r.id] = r.photo; });
      }
      const all = (people || []).map((p) => p && learn.paths[p.id]).concat(paths || []);
      await sign(all);
      (people || []).forEach((p) => { if (p && p.name && p.name !== "You" && learn.paths[p.id]) setFace(p.name, url(learn.paths[p.id])); });
    })().catch(() => {});
    await Promise.race([job, new Promise((r) => setTimeout(r, 1500))]);
  }
  learn.paths = {};

  /* 4. Saving your own photos. kind "photo" or "banner"; what is a JPEG blob, a stock path (img/ev/..), a saved path, or null. */
  async function saveMine(kind, what) {
    const d = db();
    if (!d) return null;
    let path = what;
    if (what && typeof what === "object") path = await upload(kind === "photo" ? "face" : "banner", what);
    const { error } = await d.rpc("set_my_photo", { p_kind: kind, p_path: path || null });
    if (error) { if (what && typeof what === "object") binLater(path); if (missing(error)) ready = false; throw error; }
    const old = mine[kind]; mine[kind] = path || null;
    await sign([path]);
    return { path, old };
  }
  /* Undo for 5 seconds, then the old file is cleared out of the store. */
  function settle(kind, res, msg, undoMsg) {
    showMine();
    let undone = false;
    toastUndo(msg, async () => {
      undone = true;
      try { await saveMine(kind, res ? res.old : null); } catch (e) {}
      if (!db()) mine[kind] = res ? res.old : null;
      showMine(); toast(undoMsg);
    });
    if (res && own(res.old) && res.old !== res.path) setTimeout(() => { if (!undone && mine[kind] !== res.old) binLater(res.old); else if (undone && own(res.path)) binLater(res.path); }, 7000);
    else if (res && own(res.path)) setTimeout(() => { if (undone) binLater(res.path); }, 7000);
  }
  async function setPhoto(ph) {
    const before = mine.photo;
    try {
      const pic = await face(ph);
      if (!db()) { mine.photo = pic.url; urls[pic.url] = { url: pic.url, exp: Infinity }; settle("photo", { path: pic.url, old: before }, "Profile photo saved.", "Profile photo put back."); return; }
      const res = await saveMine("photo", pic.blob);
      settle("photo", res, "Profile photo saved.", "Profile photo put back.");
    } catch (e) { later(e); }
  }
  async function setBanner(ph) {
    const before = mine.banner;
    try {
      const pic = typeof ph === "string" ? null : await wide(ph);
      if (!db()) { const u = pic ? pic.url : ph; mine.banner = u; if (pic) urls[u] = { url: u, exp: Infinity }; settle("banner", { path: u, old: before }, "Banner photo saved.", "Banner put back."); return; }
      const res = await saveMine("banner", pic ? pic.blob : ph);
      settle("banner", res, "Banner photo saved.", "Banner put back.");
    } catch (e) { later(e); }
  }
  async function clear(kind) {
    const before = mine[kind];
    try {
      if (!db()) { mine[kind] = null; settle(kind, { path: null, old: before }, kind === "photo" ? "Profile photo removed." : "Back to your sport photo.", "Put back."); return; }
      const res = await saveMine(kind, null);
      settle(kind, res, kind === "photo" ? "Profile photo removed." : "Back to your sport photo.", "Put back.");
    } catch (e) { later(e); }
  }
  function later(e) {
    if (!ready) toast("Photos will save once Campa's update is in. Try again soon.", "warn");
    else toast(e && e.message && /network|fetch/i.test(e.message) ? "No internet connection. Check your connection and try again." : "That photo didn't save. Try again.", "warn");
  }

  /* 5. A live game's cover from the host's phone (games.cover_photo). Edit game calls this. */
  async function saveCover(gameId, ph) {
    const d = db(); if (!d) return null;
    let path = null;
    if (ph) { const pic = await wide(ph); path = await upload("cover", pic.blob); }
    const { error } = await d.rpc("host_set_cover", { p_game: gameId, p_path: path });
    if (error) { if (path) binLater(path); if (missing(error)) ready = false; throw error; }
    await sign([path]);
    return path;
  }

  /* 6. Sign-up's Add photo: kept on the phone until the account is saved, then saved with it. */
  let signupPic = null;
  async function signupPick(source) {
    choose({ shape: "circle", source: source || "photos", front: source === "camera" }, async (l) => {
      try {
        signupPic = await face(l[0]);
        if (typeof ob === "object") ob.photoUrl = signupPic.url;
        const b = document.getElementById("obPhoto");
        if (b) { b.classList.add("has"); b.innerHTML = `<img src="${signupPic.url}" alt="Your photo">`; b.setAttribute("aria-label", "Change your photo"); }
        if (!db()) { mine.photo = signupPic.url; urls[signupPic.url] = { url: signupPic.url, exp: Infinity }; }
      } catch (e) { toast("That photo could not be opened. Try another.", "warn"); }
    });
  }
  async function afterSignup() {
    if (!signupPic || !db()) { if (signupPic) showMine(); return; }
    const pic = signupPic; signupPic = null;
    try { await saveMine("photo", pic.blob); showMine(); } catch (e) { later(e); }
  }

  /* 7. Delete account: your photo files go first, then the account as before. */
  function wrapDelete() {
    if (!window.CampaAuth || !CampaAuth.deleteAccount || CampaAuth.deleteAccount._photos) return;
    const base = CampaAuth.deleteAccount;
    CampaAuth.deleteAccount = async function () {
      const d = db();
      try {
        if (d && (await myId())) {
          const { data } = await d.storage.from(BUCKET).list(uid, { limit: 1000 });
          if (data && data.length) await d.storage.from(BUCKET).remove(data.map((f) => `${uid}/${f.name}`));
        }
      } catch (e) {}
      return base.apply(this, arguments);
    };
    CampaAuth.deleteAccount._photos = true;
  }

  window.CampaPhotos = { choose, setPhoto, setBanner, clear, saveCover, learn, url, sign, loadMine, signupPick, afterSignup,
    has: (k) => !!mine[k], get ready() { return ready; } };

  /* Sign-up's Add photo opens the same two choices as your profile photo: Take a photo or Choose a photo. */
  function photoSheet(title, intro, rows, opener) {
    shareOpener = opener || document.activeElement;
    document.getElementById("shareTitle").textContent = title;
    if (typeof shareBackTo === "function") shareBackTo(null);
    document.getElementById("shareBody").innerHTML = `<p class="hint" style="margin:0 0 12px">${intro}</p><div class="list">` +
      rows.map((r) => `<button type="button" class="row" data-obp="${r.key}"><div class="main"><b>${r.title}</b><span>${r.sub}</span></div></button>`).join("") + "</div>";
    document.getElementById("shareBg").classList.remove("hidden");
    const p = document.getElementById("sharePop"); p.classList.remove("hidden"); p.focus({ preventScroll: true });
  }
  document.addEventListener("click", (e) => {
    if (!e.target.closest) return;
    const ob = e.target.closest("#obPhoto");
    if (ob) {
      e.preventDefault();
      photoSheet("Your photo", "Players see it next to your name.", [
        { key: "camera", title: "Take a photo", sub: "With your camera" },
        { key: "photos", title: ob.classList.contains("has") ? "Choose another photo" : "Choose a photo", sub: "From your photos" },
      ], ob);
      return;
    }
    const r = e.target.closest("[data-obp]");
    if (r) { if (typeof closeShare === "function") closeShare(); signupPick(r.dataset.obp); }
  });

  /* Hooks into the sign-in code (campa-auth.js, loaded just before), which calls these by name. */
  wrapDelete();
  if (typeof applyProfile === "function") {
    const base = applyProfile;
    window.applyProfile = function (p) { const r = base.apply(this, arguments); uid = null; loadMine().catch(() => {}); return r; };
  }
  if (typeof obAuthSave === "function") {
    const base = obAuthSave;
    window.obAuthSave = async function () { const r = await base.apply(this, arguments); if (typeof ob === "object" && ob._saved) afterSignup(); return r; };
  }
})();
