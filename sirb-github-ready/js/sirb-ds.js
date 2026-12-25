// ============================================================================
// SIRB DESIGN SYSTEM — runtime: registers the Midnight theme in the existing
// gallery, and drives the shared loading / success / failure states.
// ============================================================================
(function () {
  // 1) Midnight joins the gallery first; Original, Ramadan and Winter stay as they were
  const old = Object.assign({}, NUR_SEASONS);
  Object.keys(NUR_SEASONS).forEach((k) => delete NUR_SEASONS[k]);
  NUR_SEASONS.midnight = { name: "سرب ميدنايت", desc: "هوية سرب: كحلي ليلي، أزرق كهربائي وسماوي، ولمسة ذهب شمبانيا.", icon: "fa-wand-magic-sparkles",
    thumb: { sb: "#0A1130", bg: "#060A1A", hero: "linear-gradient(120deg,#123A9C,#0A1130 55%,#0A78B5)", row: "#17224A", acc: "#3486FF" } };
  Object.assign(NUR_SEASONS, old);
  let s = null; try { s = localStorage.getItem("nur45_season"); } catch (e) {}
  nurSeasonState.saved = NUR_SEASONS[s] ? s : "midnight";

  const gal = nurRenderGallery;
  nurRenderGallery = function () {
    const r = gal.apply(this, arguments);
    const cards = [...document.querySelectorAll("#nur-theme-list .nur-theme-card")], keys = Object.keys(NUR_SEASONS);
    cards.forEach((c, i) => {   // the "default" label moves to the theme that is now the default
      const tag = c.querySelector("h4 + span"); 
      if (keys[i] === "original" && tag && !c.classList.contains("is-on")) tag.remove();
      if (keys[i] === "midnight" && !tag) c.querySelector("h4").insertAdjacentHTML("afterend", '<span class="px-2 py-0.5 rounded-full bg-soft border border-theme text-muted text-[10px] font-black">الافتراضي</span>');
    });
    return r;
  };
  const meta = document.querySelector('meta[name="theme-color"]');
  const paintBar = () => { if (meta) meta.content = getComputedStyle(document.documentElement).getPropertyValue("--bg-main").trim() || meta.content; };
  const ap = nurApplySeason; nurApplySeason = function () { const r = ap.apply(this, arguments); paintBar(); return r; };
  const th = applyTheme; applyTheme = function () { const r = th.apply(this, arguments); paintBar(); return r; };

  // 2) busy: shown on the pressed control only while the real async work is pending
  let press = { el: null, t: 0 };
  document.addEventListener("click", (e) => { const b = e.target.closest && e.target.closest("button, [type=submit]"); if (b) press = { el: b, t: Date.now() }; }, true);
  const track = (p) => {
    const b = Date.now() - press.t < 1200 ? press.el : null;
    if (!b || !p || typeof p.then !== "function") return p;
    const show = setTimeout(() => { b.setAttribute("data-ds-busy", ""); b.setAttribute("aria-busy", "true"); }, 180);
    const done = () => { clearTimeout(show); b.removeAttribute("data-ds-busy"); b.removeAttribute("aria-busy"); };
    p.then(done, done); return p;
  };
  const wrap = (f) => function () { return track(f.apply(this, arguments)); };
  uploadFileToCloud = wrap(uploadFileToCloud); addCourseContent = wrap(addCourseContent); saveTermScheduleImage = wrap(saveTermScheduleImage);
  quickUploadScheduleImage = wrap(quickUploadScheduleImage); broadcastUrgentAnnouncement = wrap(broadcastUrgentAnnouncement); sendTestRealPush = wrap(sendTestRealPush);
  openCourseFile = wrap(openCourseFile); downloadCourseFile = wrap(downloadCourseFile); nurProcessQFile = wrap(nurProcessQFile);
  downloadStudentCardImage = wrap(downloadStudentCardImage); shareCardNative = wrap(shareCardNative); openShareCardModal = wrap(openShareCardModal);

  // 3) failure ring on the pressed control when the app itself reports an error (success ring already exists)
  const toast = showToast;
  showToast = function (msg, type) {
    const r = toast.apply(this, arguments), b = press.el;
    if (type === "error" && b && b.isConnected && Date.now() - press.t < 1500) { b.classList.add("ds-no"); setTimeout(() => b.classList.remove("ds-no"), 900); }
    return r;
  };

  // 4) the shared student-card image is drawn with Cairo: make sure that font is ready first
  const card = renderStudentCardToDataURL;
  renderStudentCardToDataURL = async function () {
    try { if (document.fonts) await Promise.race([Promise.all(["700", "800", "900"].map((w) => document.fonts.load(w + " 24px Cairo", "سرب Aa1"))), new Promise((r) => setTimeout(r, 2500))]); } catch (e) {}
    return card.apply(this, arguments);
  };
})();
