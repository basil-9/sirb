// ============================================================================
// Visual layer + cross-feature links. Decorates what the existing pages render;
// never changes their content, order or behaviour.
// ============================================================================

// ---------- press feedback (scale composes with any existing transform) ----------
(function () {
  if (!Element.prototype.animate) return;
  let cur = null, anim = null;
  const SEL = "#app-shell button:not(:disabled), #app-shell [role='button'], .btn-primary, .btn-accent";
  document.addEventListener("pointerdown", (e) => {
    if (spMotionOff() || e.button > 0) return;
    const el = e.target.closest && e.target.closest(SEL);
    if (!el || el.classList.contains("sp-handle") || el.closest(".sp-drag-ghost")) return;
    cur = el; spVisual.lastPress = { el, at: Date.now() };
    const big = el.offsetWidth > 260;
    anim = el.animate([{ scale: 1 }, { scale: big ? .99 : .96 }], { duration: 110, easing: "cubic-bezier(.2,.8,.2,1)", fill: "forwards" });
  }, { passive: true });
  const up = () => {
    if (!cur) return;
    const el = cur, a = anim; cur = null;
    const back = el.animate([{ scale: big(el) ? .99 : .96 }, { scale: 1 }], { duration: 220, easing: "cubic-bezier(.3,1.6,.5,1)" });
    back.onfinish = () => { try { a && a.cancel(); } catch (x) {} };
    try { a && a.cancel(); } catch (x) {}
  };
  function big(el) { return el.offsetWidth > 260; }
  document.addEventListener("pointerup", up, { passive: true });
  document.addEventListener("pointercancel", up, { passive: true });
})();
const spVisual = { lastPress: null };

// success state on the button that triggered a success toast
(function () {
  const base = showToast;
  showToast = function (msg, type) {
    const r = base.apply(this, arguments);
    try {
      const lp = spVisual.lastPress;
      if (type === "success" && lp && Date.now() - lp.at < 2500 && lp.el.isConnected && !spMotionOff()) {
        lp.el.classList.remove("sp-ok"); void lp.el.offsetWidth; lp.el.classList.add("sp-ok");
        setTimeout(() => lp.el.classList.remove("sp-ok"), 900);
      }
    } catch (e) {}
    return r;
  };
})();

// ---------- hero: soft light sweep + two floating 3D orbs ----------
function spHeroDecor(main) {
  const hero = main.querySelector('section[style*="--hero-bg"]');
  if (!hero || hero.querySelector(".sp-hero-fx")) return;
  const fx = document.createElement("span");
  fx.className = "sp-hero-fx"; fx.setAttribute("aria-hidden", "true");
  fx.innerHTML = '<span class="sp-sheen"></span><span class="sp-orb3d sp-o1"></span><span class="sp-orb3d sp-o2"></span>';
  hero.insertBefore(fx, hero.firstChild);
}

// ---------- images: shimmer until loaded ----------
function spImgSkeleton(main) {
  main.querySelectorAll("img").forEach((img) => {
    if (img.dataset.spImg) return;
    img.dataset.spImg = "1";
    if (img.complete && img.naturalWidth) return;
    const box = img.parentElement;
    box.classList.add("sp-shimmer"); img.classList.add("sp-img-wait");
    const done = () => { box.classList.remove("sp-shimmer"); img.classList.remove("sp-img-wait"); };
    img.addEventListener("load", done, { once: true }); img.addEventListener("error", done, { once: true });
  });
}

// ---------- empty states: original illustration above the existing message ----------
function spEmptyDecor(main) {
  main.querySelectorAll(".text-center").forEach((el) => {
    if (el.dataset.spEmpty || el.closest(".sp-empty") || el.querySelector("button, input, select, textarea, a, canvas, img")) return;
    const t = el.textContent.trim();
    if (t.length > 140 || !/^(لا يوجد|لا توجد|لم ت|لم ي|ما عندك|ما فيه|لا يوجد)/.test(t.replace(/\s+/g, " "))) return;
    const cls = el.className;
    if (!/(p-5|p-6|p-8|p-10)/.test(cls)) return;
    el.dataset.spEmpty = "1";
    const kind = /مهم|أسايمنت|مهام/.test(t) ? "task" : /اختبار/.test(t) ? "exam" : /إشعار|تنبيه/.test(t) ? "bell" : /بطاق/.test(t) ? "cards" : /تدريب|مستشفى/.test(t) ? "steth" : /جدول/.test(t) ? "plan" : /مفضل/.test(t) ? "trophy" : "book";
    const icon = el.querySelector(":scope > i.text-2xl, :scope > i.text-3xl");
    if (icon) icon.classList.add("sp-hide-ic");
    el.insertAdjacentHTML("afterbegin", spEmptyArt(kind));
    el.classList.add("sp-empty-up");
  });
}

// ---------- links between features (course page → focus, planner, question bank, cards) ----------
function spCourseTools(main) {
  if (ui.page !== "courses" || !ui.selectedCourseId || ui.selectedCourseId === "sp-clinical") return;
  const c = (shared.courses || []).find((x) => x.id === ui.selectedCourseId);
  if (!c || main.querySelector(".sp-ctools")) return;
  const head = main.firstElementChild; if (!head) return;
  const nq = nurBank().filter((q) => q.courseCode === c.code).length;
  const nc = (nurP().cards || []).filter((x) => x.course === c.code).length;
  const fm = spSessions().filter((s) => s.course === c.code).reduce((a, s) => a + s.min, 0);
  const bar = document.createElement("div");
  bar.className = "sp-ctools";
  bar.innerHTML = `
    <span class="text-[11px] font-black text-muted flex items-center gap-1.5">${spIcon("spark", "text-amber-400")} أدوات المذاكرة لهذا المقرر</span>
    <div class="flex flex-wrap gap-1.5">
      <button type="button" class="sp-tool" onclick="spGSetCourse(${nurJ(c.code)});spGOpen()">${spIcon("tree")} جلسة تركيز ${fm ? `<b>${spFmtMin(fm)}</b>` : ""}</button>
      <button type="button" class="sp-tool" onclick="ui.spPlanDraft={title:'مذاكرة ${spEsc(c.code)}',course:${nurJ(c.code)}};ui.spHubTab='planner';navigateTo('sp-hub')">${spIcon("plan")} أضف للمخطط</button>
      <button type="button" class="sp-tool" onclick="ui.nurQCourse=${nurJ(c.code)};ui.nurStudyTab='qbank';navigateTo('study')">${spIcon("exam")} بنك الأسئلة <b>${nq}</b></button>
      <button type="button" class="sp-tool" onclick="spCardsFromBank(${nurJ(c.code)})" ${nq ? "" : "disabled"}>${spIcon("cards")} بطاقات من الأسئلة ${nc ? `<b>${nc}</b>` : ""}</button>
    </div>`;
  head.insertAdjacentElement("afterend", bar);
}

SP_AFTER.push((main) => { try { spHeroDecor(main); spImgSkeleton(main); spEmptyDecor(main); spCourseTools(main); } catch (e) { console.warn("sp visual", e); } });
