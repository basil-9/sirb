// ============================================================================
// SIRB Premium layer — additive only. Everything here is prefixed "sp".
// It never replaces an existing function: it watches #main-content renders and
// adds visual polish + two student tools (Today panel, course notes).
// ============================================================================
const spState = { lastKey: "", flockRaf: 0, stats: { frames: 0, drawMs: 0 }, notesFocus: null, todayTimer: 0 };
function spMotionOff() {
  try { if (typeof nurReducedMotion === "function") return nurReducedMotion(); } catch (e) {}
  return !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
}
function spFinePointer() { return !!(window.matchMedia && matchMedia("(hover: hover) and (pointer: fine)").matches); }
function spHasAbs(el) {
  const all = el.querySelectorAll("*");
  for (let i = 0; i < all.length && i < 60; i++) { const p = getComputedStyle(all[i]).position; if (p === "absolute" || p === "fixed") return true; }
  return false;
}
// make el a positioning box only when that cannot move anything inside it
function spCanHost(el) {
  const pos = getComputedStyle(el).position;
  if (pos !== "static") return true;
  for (const ps of ["::before", "::after"]) { const q = getComputedStyle(el, ps); if (q.content !== "none" && (q.position === "absolute" || q.position === "fixed")) return false; }
  if (spHasAbs(el)) return false;
  el.style.position = "relative";
  return true;
}

// ---------------------------------------------------------------- 1) 3D flock on the login screen
function spFlockInit() {
  const view = document.getElementById("login-view");
  if (!view || document.getElementById("sp-flock")) return;
  const cv = document.createElement("canvas");
  cv.id = "sp-flock"; cv.setAttribute("aria-hidden", "true");
  view.insertBefore(cv, view.firstChild);
  const ctx = cv.getContext("2d");
  const COLORS = ["#ffb347", "#4cb8ff", "#7fd1ff"];
  const birds = [];
  const N = 78;
  for (let i = 0; i < N; i++) {
    const tier = i < 14 ? 0 : (i < 44 ? 1 : 2);
    birds.push({
      a: Math.random() * Math.PI * 2,
      r: 300 + tier * 120 + Math.random() * 90,
      y: (Math.random() - .5) * 260,
      sp: (0.10 + Math.random() * 0.06) * (tier === 0 ? 1.25 : 1),
      ph: Math.random() * Math.PI * 2,
      fl: 5 + Math.random() * 3,
      s: (tier === 0 ? 1.35 : tier === 1 ? 1.05 : .85) * (0.85 + Math.random() * .3),
      c: COLORS[tier]
    });
  }
  let W = 0, H = 0, dpr = 1, px = 0, py = 0, tx = 0, ty = 0;
  function size() {
    if (!visible()) return;
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = view.clientWidth; H = view.clientHeight;
    cv.width = Math.max(1, Math.round(W * dpr)); cv.height = Math.max(1, Math.round(H * dpr));
  }
  size();
  if (window.ResizeObserver) new ResizeObserver(size).observe(view); else window.addEventListener("resize", size);
  view.addEventListener("pointermove", (e) => {
    tx = (e.clientX / Math.max(1, W)) * 2 - 1; ty = (e.clientY / Math.max(1, H)) * 2 - 1;
    const card = view.querySelector(".max-w-md");
    if (card && spFinePointer() && !spMotionOff()) {
      card.classList.add("sp-card3d");
      card.style.transform = `perspective(1100px) rotateX(${(-ty * 3).toFixed(2)}deg) rotateY(${(tx * 4).toFixed(2)}deg)`;
    }
  }, { passive: true });
  view.addEventListener("pointerleave", () => { tx = ty = 0; const card = view.querySelector(".max-w-md"); if (card) card.style.transform = ""; });

  function project(x, y, z, yaw, pitch, f, cz) {
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    let X = x * cy - z * sy, Z = x * sy + z * cy;
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const Y = y * cp - Z * sp; Z = y * sp + Z * cp;
    const d = cz + Z;
    if (d < 60) return null;
    const k = f / d;
    return { x: W / 2 + X * k, y: H * .46 + Y * k, k, d };
  }
  function draw(tms) {
    const t0 = performance.now();
    const t = tms / 1000;
    px += (tx - px) * .05; py += (ty - py) * .05;
    const light = document.documentElement.getAttribute("data-theme") === "light";
    const yaw = t * .05 + px * .35, pitch = .42 + py * .12;
    const f = Math.min(W, H) * .95 + 200, cz = 1150;
    const k0 = f / cz, portrait = H > W * 1.15;
    const rs = portrait ? Math.min(1.2, (W * .62) / (420 * k0)) : Math.max(.45, Math.min(1, W / 1100));
    const ys = portrait ? (H * .5) / (175 * k0) : 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const pts = [];
    for (const b of birds) {
      const th = b.a + t * b.sp;
      const yy = b.y + Math.sin(t * .6 + b.ph) * 26 + Math.sin(th * 2 + b.ph) * 18;
      const R = b.r * rs, Y = yy * ys;
      const p = project(Math.cos(th) * R, Y, Math.sin(th) * R, yaw, pitch, f, cz);
      const q = project(Math.cos(th + .02) * R, Y, Math.sin(th + .02) * R, yaw, pitch, f, cz);
      if (p && q) pts.push({ b, p, q });
    }
    pts.sort((u, v) => v.p.d - u.p.d);
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    for (const { b, p, q } of pts) {
      let dx = q.x - p.x, dy = q.y - p.y; const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
      const sz = 11 * b.s * p.k * (portrait ? 2 : 1.25);
      const wing = .62 + .28 * Math.sin(t * b.fl + b.ph);
      const depth = Math.max(0, Math.min(1, (1500 - p.d) / 800));
      ctx.globalAlpha = (light ? .35 : .22) + depth * (light ? .5 : .68);
      ctx.strokeStyle = b.c;
      ctx.lineWidth = Math.max(1, 2.4 * b.s * p.k * (portrait ? 1.5 : 1));
      const bx = -dx, by = -dy;
      const c = Math.cos(wing), s = Math.sin(wing);
      ctx.beginPath();
      ctx.moveTo(p.x + (bx * c - by * s) * sz, p.y + (bx * s + by * c) * sz);
      ctx.lineTo(p.x, p.y);
      ctx.lineTo(p.x + (bx * c + by * s) * sz, p.y + (-bx * s + by * c) * sz);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    spState.stats.frames++; spState.stats.drawMs += performance.now() - t0;
  }
  // class/inline checks only: reading layout here would force a full page layout every frame
  function visible() { return !view.classList.contains("hidden") && view.style.display !== "none" && !document.hidden; }
  function loop(tms) {
    if (!visible()) { spState.flockRaf = 0; return; }
    draw(tms);
    spState.flockRaf = requestAnimationFrame(loop);
  }
  function start() {
    if (!visible()) {
      // release the canvas right away when the login screen is hidden (before the app paints)
      if (spState.flockRaf) { cancelAnimationFrame(spState.flockRaf); spState.flockRaf = 0; }
      if (cv.width > 1) { cv.width = 1; cv.height = 1; }
      return;
    }
    if (cv.width <= 1) size();
    if (spMotionOff()) { cancelAnimationFrame(spState.flockRaf); spState.flockRaf = 0; draw(8000); return; }
    if (!spState.flockRaf) spState.flockRaf = requestAnimationFrame(loop);
  }
  window.spFlockStart = start;
  new MutationObserver(start).observe(view, { attributes: true, attributeFilter: ["class", "style"] });
  document.addEventListener("visibilitychange", start);
  start();
}

// ---------------------------------------------------------------- 2) page enter + count-up
function spPageKey() { return [ui.page, ui.selectedCourseId || "", ui.page === "study" ? (ui.nurStudyTab || "") : ""].join("|"); }
function spAnimateEnter(main) {
  if (spMotionOff() || !Element.prototype.animate) return;
  const kids = main.children;
  for (let i = 0; i < kids.length && i < 12; i++) {
    kids[i].animate(
      [{ opacity: 0, transform: "translateY(14px) scale(.992)" }, { opacity: 1, transform: "none" }],
      { duration: 520, delay: Math.min(i, 8) * 55, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" }
    );
  }
  spState.enterAt = performance.now();
}
function spCountUp(main) {
  if (spMotionOff()) return;
  const hero = main.querySelector('section[style*="--hero-bg"]');
  if (!hero) return;
  hero.querySelectorAll(".grid-cols-3 > div > div:first-child").forEach((el) => {
    if (el.children.length) return;
    const txt = el.textContent.trim(), m = txt.match(/^(\d+)(%?)$/);
    if (!m) return;
    const end = +m[1]; if (!end) return;
    const t0 = performance.now(), dur = 750;
    (function step(n) {
      const k = Math.min(1, (n - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      if (!el.isConnected) return;
      el.textContent = (k < 1 ? Math.round(end * e) : end) + m[2];
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  });
}

// ---------------------------------------------------------------- 3) tilt + glare, hero parallax, ripple
function spMarkTilt(main) {
  const sel = [
    '#main-content > section.grid > button[onclick^="navigateTo("]',
    '#main-content div[role="button"][onclick="navigateTo(\'card\')"]',
    '#main-content [onclick^="navigateTo(\'courses\',"]'
  ];
  main.querySelectorAll(sel.join(",")).forEach((el) => { if (el.tagName !== "SECTION") el.dataset.spTilt = "1"; });
}
function spTiltBind() {
  const main = document.getElementById("main-content");
  if (!main || main.dataset.spTiltBound) return;
  main.dataset.spTiltBound = "1";
  let cur = null, raf = 0, ev = null;
  function apply() {
    raf = 0; if (!cur || !ev) return;
    const r = cur.getBoundingClientRect();
    const x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
    const max = r.width > 420 ? 3 : 7;
    cur.style.transform = `perspective(900px) rotateX(${((.5 - y) * max).toFixed(2)}deg) rotateY(${((x - .5) * max).toFixed(2)}deg) translateY(-2px)`;
    const g = cur.querySelector(":scope > .sp-glare");
    if (g) { g.style.setProperty("--sp-gx", (x * 100).toFixed(1) + "%"); g.style.setProperty("--sp-gy", (y * 100).toFixed(1) + "%"); }
  }
  function leave(el) {
    el.style.transform = ""; el.style.transition = "";
    const g = el.querySelector(":scope > .sp-glare");
    if (g) { g.classList.remove("sp-on"); setTimeout(() => g.remove(), 320); }
  }
  main.addEventListener("pointerover", (e) => {
    if (!spFinePointer() || spMotionOff()) return;
    const el = e.target.closest && e.target.closest("[data-sp-tilt]");
    if (el === cur) return;
    if (cur) leave(cur);
    cur = el;
    if (!el) return;
    el.style.transition = "transform .35s cubic-bezier(.2,.8,.2,1), border-color .2s, background .2s";
    if (spCanHost(el) && !el.querySelector(":scope > .sp-glare")) {
      const g = document.createElement("span"); g.className = "sp-glare"; g.setAttribute("aria-hidden", "true");
      el.appendChild(g); requestAnimationFrame(() => g.classList.add("sp-on"));
    }
  }, { passive: true });
  main.addEventListener("pointermove", (e) => { if (!cur) return; ev = e; if (!raf) raf = requestAnimationFrame(apply); }, { passive: true });
  main.addEventListener("pointerleave", () => { if (cur) leave(cur); cur = null; }, { passive: true });

  // hero: the NUR45 badge follows the pointer in 3D
  main.addEventListener("pointermove", (e) => {
    if (!spFinePointer() || spMotionOff()) return;
    const hero = e.target.closest && e.target.closest('section[style*="--hero-bg"]');
    const badge = hero && hero.querySelector(".sirb-hero-badge");
    if (!badge) return;
    const r = hero.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    badge.style.transition = "transform .25s ease-out";
    badge.style.transform = `perspective(600px) rotateY(${(x * 22).toFixed(1)}deg) rotateX(${(-y * 18).toFixed(1)}deg)`;
  }, { passive: true });
  main.addEventListener("pointerout", (e) => {
    const hero = e.target.closest && e.target.closest('section[style*="--hero-bg"]');
    if (!hero || hero.contains(e.relatedTarget)) return;
    const badge = hero.querySelector(".sirb-hero-badge");
    if (badge) badge.style.transform = "";
  }, { passive: true });
}
function spRippleBind() {
  document.addEventListener("pointerdown", (e) => {
    if (spMotionOff() || e.button > 0) return;
    const el = e.target.closest && e.target.closest(".btn-primary, .btn-accent, [data-sp-tilt], #nur-bottom-nav button");
    if (!el || el.disabled || !spCanHost(el)) return;
    const r = el.getBoundingClientRect();
    const d = Math.hypot(r.width, r.height) * 2;
    const w = document.createElement("span"); w.className = "sp-rwrap"; w.setAttribute("aria-hidden", "true");
    const s = document.createElement("span"); s.className = "sp-ripple";
    s.style.width = s.style.height = d + "px";
    s.style.left = (e.clientX - r.left - d / 2) + "px"; s.style.top = (e.clientY - r.top - d / 2) + "px";
    w.appendChild(s); el.appendChild(w);
    setTimeout(() => w.remove(), 650);
  }, { passive: true });
}

// ---------------------------------------------------------------- 4) scroll progress
function spProgressBind() {
  if (document.getElementById("sp-progress")) return;
  const bar = document.createElement("div"); bar.id = "sp-progress"; bar.setAttribute("aria-hidden", "true");
  document.body.appendChild(bar);
  let raf = 0;
  function upd() {
    raf = 0;
    const h = document.documentElement.scrollHeight - innerHeight;
    const on = typeof ui !== "undefined" && !!ui.currentUser && h > innerHeight * .4;
    bar.classList.toggle("sp-on", on && scrollY > 8);
    bar.style.transform = `scaleX(${on ? Math.min(1, Math.max(0, scrollY / h)).toFixed(4) : 0})`;
  }
  window.addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true });
  window.addEventListener("resize", () => { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true });
  spProgressBind.update = upd;
}

// ---------------------------------------------------------------- 5) "يومك الحين" — today panel on home
const SP_JS_DAYS = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
function spMin(s) {
  if (!s) return null;
  const t = String(s).replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d));
  const m = t.match(/(\d{1,2})\s*[:.]\s*(\d{2})/);
  if (!m) return null;
  let h = +m[1]; const mi = +m[2];
  const pm = /م|pm/i.test(t), am = /ص|am/i.test(t);
  if (pm && h < 12) h += 12;
  if (am && h === 12) h = 0;
  return h * 60 + mi;
}
function spDur(min) {
  min = Math.max(0, Math.round(min));
  const h = Math.floor(min / 60), m = min % 60;
  if (h && m) return `${h} س ${m} د`;
  if (h) return h === 1 ? "ساعة" : `${h} ساعات`;
  return m <= 1 ? "دقيقة" : `${m} دقيقة`;
}
function spLecturesOf(day) {
  return (shared.weeklySchedule || [])
    .filter((w) => w.day === day && matchesSection(w.section))
    .map((w) => ({ w, s: spMin(w.startTime), e: spMin(w.endTime) }))
    .filter((x) => x.s !== null)
    .map((x) => ({ ...x, e: x.e !== null && x.e > x.s ? x.e : x.s + 60 }))
    .sort((a, b) => a.s - b.s);
}
const spFmt = {};
function spDateCompute(now) {
  let g = "", h = "";
  try { spFmt.g = spFmt.g || new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-latn", { weekday: "long", day: "numeric", month: "long" }); g = spFmt.g.format(now); } catch (e) { g = SP_JS_DAYS[now.getDay()]; }
  try { spFmt.h = spFmt.h || new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura-nu-latn", { day: "numeric", month: "long", year: "numeric" }); h = spFmt.h.format(now); } catch (e) {}
  spFmt.key = now.toDateString(); spFmt.html = escapeHTML(g) + (h ? ` <span class="opacity-60">•</span> ${escapeHTML(h)}` : "");
}
// the calendar formatters are slow to build, so they are created after the page has painted
function spDateLine(now) {
  if (spFmt.key === now.toDateString()) return spFmt.html;
  const idle = window.requestIdleCallback || ((f) => setTimeout(f, 120));
  idle(() => {
    spDateCompute(new Date());
    document.querySelectorAll("[data-sp-date]").forEach((el) => { el.innerHTML = spFmt.html; });
  });
  return `<span data-sp-date>${escapeHTML(SP_JS_DAYS[now.getDay()])}</span>`;
}
function spTodayHTML(now) {
  now = now || new Date();
  const day = SP_JS_DAYS[now.getDay()];
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const isStudyDay = WEEK_DAYS.includes(day);
  const list = isStudyDay ? spLecturesOf(day) : [];
  const cur = list.find((x) => nowMin >= x.s && nowMin < x.e);
  const next = list.find((x) => x.s > nowMin);
  const lecTitle = (x) => `${escapeHTML(x.w.title || x.w.courseCode || "محاضرة")}`;
  const lecMeta = (x) => `<i class="fa-regular fa-clock ml-1"></i>${escapeHTML(x.w.startTime || "")} — ${escapeHTML(x.w.endTime || "")} • <i class="fa-solid fa-location-dot ml-1"></i>${escapeHTML(x.w.room || "غير محدد")}`;
  let body;
  if (cur) {
    const pct = Math.round(((nowMin - cur.s) / (cur.e - cur.s)) * 100);
    body = `
      <div class="flex items-center gap-2 text-[11px] font-black text-emerald-400"><span class="sp-live"></span> جارية الآن</div>
      <div class="font-black text-base mt-1.5">${lecTitle(cur)} <span class="text-[11px] font-extrabold text-amber-400 mr-1">${escapeHTML(cur.w.courseCode || "")}</span></div>
      <div class="text-[11px] text-muted mt-1">${lecMeta(cur)}</div>
      <div class="mt-3 sp-bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div>
      <div class="flex justify-between text-[11px] text-muted mt-1.5 font-bold"><span>مضى ${pct}%</span><span>باقي ${spDur(cur.e - nowMin)}</span></div>`;
  } else if (next) {
    body = `
      <div class="text-[11px] font-black text-amber-400"><i class="fa-solid fa-forward ml-1"></i> محاضرتك الجاية</div>
      <div class="font-black text-base mt-1.5">${lecTitle(next)} <span class="text-[11px] font-extrabold text-amber-400 mr-1">${escapeHTML(next.w.courseCode || "")}</span></div>
      <div class="text-[11px] text-muted mt-1">${lecMeta(next)}</div>
      <div class="mt-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-soft border border-theme text-xs font-black"><i class="fa-regular fa-hourglass-half text-emerald-400"></i> تبدأ بعد ${spDur(next.s - nowMin)}</div>`;
  } else {
    // first lecture of the coming study days
    let upcoming = null, upDay = "";
    for (let k = 1; k <= 7 && !upcoming; k++) {
      const d = SP_JS_DAYS[(now.getDay() + k) % 7];
      if (!WEEK_DAYS.includes(d)) continue;
      const l = spLecturesOf(d);
      if (l.length) { upcoming = l[0]; upDay = d; }
    }
    const head = !isStudyDay ? "إجازة نهاية الأسبوع، استمتع بوقتك"
      : (list.length ? "خلصت محاضرات اليوم، يعطيك العافية" : "ما عندك محاضرات اليوم");
    body = `
      <div class="font-black text-base">${head}</div>
      ${upcoming ? `<div class="text-[11px] text-muted mt-1.5">أول محاضرة يوم <b class="text-amber-400">${escapeHTML(upDay)}</b>: ${lecTitle(upcoming)} • ${escapeHTML(upcoming.w.startTime || "")} • ${escapeHTML(upcoming.w.room || "")}</div>` : ""}`;
  }
  const dots = list.length ? `
    <div class="flex items-center gap-2 mt-4 flex-wrap" aria-label="محاضرات اليوم">
      ${list.map((x) => `<span class="flex items-center gap-1.5 text-[10px] font-bold text-muted"><span class="sp-dot ${nowMin >= x.e ? "sp-done" : (x === cur ? "sp-now" : "")}"></span>${escapeHTML(x.w.startTime || "")}</span>`).join('<span class="w-4 h-px bg-current opacity-20"></span>')}
    </div>` : "";
  return `
    <section class="sp-today bg-card border border-theme rounded-3xl p-5" data-sp-today>
      <div class="relative flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 class="font-black text-base flex items-center gap-2"><i class="fa-solid fa-sun text-amber-400"></i> يومك الحين</h3>
          <p class="text-[11px] text-muted mt-0.5">${spDateLine(now)}</p>
        </div>
        ${isStudyDay ? `<button onclick="spShowDay(${nurJ(day)})" class="px-3 py-1.5 rounded-xl bg-soft border border-theme text-[11px] font-extrabold hover:border-emerald-500/60 transition"><i class="fa-regular fa-calendar-days ml-1 text-emerald-400"></i> جدول اليوم كامل</button>` : ""}
      </div>
      <div class="relative mt-3">${body}</div>
      ${dots}
    </section>`;
}
function spShowDay(day) {
  ui.weekDay = day;
  if (typeof HM !== "undefined") HM.fold = true;   // the week is folded on home: open it, then go to it
  if (ui.page !== "home") navigateTo("home"); else renderCurrentPage();
  setTimeout(() => {
    const btn = document.querySelector(`#main-content button[onclick="selectWeekDay('${day}')"]`), sec = btn && (btn.closest("details") || btn.closest("section"));
    if (sec) { if (sec.tagName === "DETAILS") sec.open = true; sec.scrollIntoView({ behavior: spMotionOff() ? "auto" : "smooth", block: "start" }); }
  }, 90);
}
function spInsertToday(main) {
  if (ui.page !== "home" || main.querySelector("[data-sp-today]")) return;
  const quick = [...main.children].find((c) => c.tagName === "SECTION" && c.classList.contains("grid") && c.querySelector('button[onclick="navigateTo(\'courses\')"]'));
  const anchor = quick || main.querySelector('section[style*="--hero-bg"]');
  if (anchor) anchor.insertAdjacentHTML("afterend", spTodayHTML());
}
function spTickToday() {
  const el = document.querySelector("#main-content [data-sp-today]");
  if (!el || document.hidden) return;
  const tmp = document.createElement("div"); tmp.innerHTML = spTodayHTML().trim();
  const fresh = tmp.firstElementChild;
  if (fresh && fresh.innerHTML !== el.innerHTML) el.innerHTML = fresh.innerHTML;
}

// ---------------------------------------------------------------- 6) course notes (private, autosaved)
function spNotes() { const p = nurP(); if (!p.notes || typeof p.notes !== "object") p.notes = {}; return p.notes; }
function spNotesHTML(cid) {
  const n = spNotes()[cid] || { t: "", at: 0 };
  const when = n.at ? new Date(n.at).toLocaleString("ar-SA-u-nu-latn", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) : "";
  return `
    <section class="sp-notes bg-card border border-theme rounded-3xl p-5 space-y-3" data-sp-notes="${escapeHTML(cid)}">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 class="font-black text-base flex items-center gap-2"><i class="fa-solid fa-note-sticky text-amber-400"></i> ملاحظاتي على المقرر</h3>
          <p class="text-[11px] text-muted mt-0.5">خاصة فيك، ما يشوفها أحد غيرك، وتنحفظ تلقائياً.</p>
        </div>
        <div class="flex items-center gap-2">
          <button type="button" onclick="spNotesCopy()" class="px-3 py-1.5 rounded-xl bg-soft border border-theme text-[11px] font-extrabold hover:border-emerald-500/60 transition"><i class="fa-regular fa-copy ml-1"></i> نسخ</button>
          <button type="button" onclick="spNotesClear()" class="px-3 py-1.5 rounded-xl bg-soft border border-theme text-[11px] font-extrabold hover:border-rose-500/60 transition"><i class="fa-regular fa-trash-can ml-1"></i> مسح</button>
        </div>
      </div>
      <textarea id="sp-notes-ta" class="sirb-input text-sm" maxlength="4000" placeholder="اكتب نقاط مهمة، أسئلة للدكتور، أو أشياء تبي تراجعها..." aria-label="ملاحظاتي على المقرر">${escapeHTML(n.t || "")}</textarea>
      <div class="flex justify-between text-[11px] text-muted font-bold">
        <span id="sp-notes-state">${when ? "آخر حفظ: " + escapeHTML(when) : "ما فيه ملاحظات بعد"}</span>
        <span><span id="sp-notes-count">${(n.t || "").length}</span>/4000</span>
      </div>
    </section>`;
}
function spInsertNotes(main) {
  if (ui.page !== "courses" || !ui.selectedCourseId || main.querySelector("[data-sp-notes]")) return;
  if (!(shared.courses || []).some((c) => c.id === ui.selectedCourseId)) return;
  main.insertAdjacentHTML("beforeend", spNotesHTML(ui.selectedCourseId));
  const ta = document.getElementById("sp-notes-ta");
  if (!ta) return;
  ta.addEventListener("input", spNotesInput);
  ta.addEventListener("focus", () => { spState.notesFocus = { cid: ui.selectedCourseId, s: ta.selectionStart, e: ta.selectionEnd }; });
  ta.addEventListener("blur", () => { setTimeout(() => { if (document.activeElement !== document.getElementById("sp-notes-ta")) spState.notesFocus = null; }, 0); });
  ta.addEventListener("keyup", () => { if (spState.notesFocus) { spState.notesFocus.s = ta.selectionStart; spState.notesFocus.e = ta.selectionEnd; } });
  // the page was re-rendered while typing (e.g. live sync): put the cursor back
  if (spState.notesFocus && spState.notesFocus.cid === ui.selectedCourseId) {
    const sel = spState.notesFocus;
    try { ta.setSelectionRange(sel.s, sel.e); } catch (e) {}
    ta.focus({ preventScroll: true });
    try { ta.setSelectionRange(sel.s, sel.e); } catch (e) {}
    spState.notesFocus = sel;
  }
}
function spNotesInput(e) {
  const ta = e.target, cid = ta.closest("[data-sp-notes]").getAttribute("data-sp-notes");
  const v = ta.value.slice(0, 4000);
  const notes = spNotes();
  if (v.trim()) notes[cid] = { t: v, at: Date.now() }; else delete notes[cid];
  if (spState.notesFocus) { spState.notesFocus.s = ta.selectionStart; spState.notesFocus.e = ta.selectionEnd; }
  const c = document.getElementById("sp-notes-count"); if (c) c.textContent = v.length;
  const st = document.getElementById("sp-notes-state"); if (st) st.textContent = "جاري الحفظ...";
  clearTimeout(spNotesInput._t);
  spNotesInput._t = setTimeout(() => {
    nurSave();
    const s2 = document.getElementById("sp-notes-state"); if (s2) s2.textContent = v.trim() ? "تم الحفظ" : "ما فيه ملاحظات بعد";
  }, 700);
}
function spNotesCopy() {
  const ta = document.getElementById("sp-notes-ta");
  if (!ta || !ta.value.trim()) { showToast("ما فيه ملاحظات تنسخها", "error"); return; }
  const done = () => showToast("تم نسخ الملاحظات", "success");
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ta.value).then(done, () => { ta.select(); document.execCommand("copy"); done(); });
  else { ta.select(); document.execCommand("copy"); done(); }
}
function spNotesClear() {
  const ta = document.getElementById("sp-notes-ta");
  if (!ta || !ta.value) return;
  if (!confirm("متأكد تبي تمسح ملاحظات هذا المقرر؟")) return;
  ta.value = ""; spNotesInput({ target: ta });
}

// ---------------------------------------------------------------- wiring
function spAfterRender() {
  if (typeof ui === "undefined" || !ui.currentUser) { spState.lastKey = ""; return; }
  const main = document.getElementById("main-content");
  if (!main) return;
  if (!spState.lastKey) {
    // first render after login: add the panel right after the first paint, with a soft fade
    requestAnimationFrame(() => setTimeout(() => {
      try {
        if (main.querySelector("[data-sp-today]")) return;
        spInsertToday(main);
        const el = main.querySelector("[data-sp-today]");
        if (el && el.animate && !spMotionOff()) el.animate([{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], { duration: 420, easing: "cubic-bezier(.2,.8,.2,1)" });
      } catch (e) { console.warn("sp today", e); }
    }, 0));
  } else {
    try { spInsertToday(main); } catch (e) { console.warn("sp today", e); }
  }
  try { spInsertNotes(main); } catch (e) { console.warn("sp notes", e); }
  try { spMarkTilt(main); } catch (e) {}
  const key = spPageKey();
  const changed = key !== spState.lastKey;
  if (changed) {
    const first = !spState.lastKey;   // first paint after login: keep it as light as the original
    spState.lastKey = key;
    if (!first) { spAnimateEnter(main); if (ui.page === "home") spCountUp(main); }
  }
  // hooks registered by the other sp modules
  if (typeof SP_AFTER !== "undefined") SP_AFTER.forEach((fn) => { try { fn(main, changed); } catch (e) { console.warn("sp hook", e); } });
  // the bar is recomputed on the next scroll; never read layout during a render
  const bar = document.getElementById("sp-progress");
  if (bar && key !== spState.barKey) { spState.barKey = key; bar.classList.remove("sp-on"); bar.style.transform = "scaleX(0)"; }
}
window.addEventListener("DOMContentLoaded", () => {
  try { spFlockInit(); } catch (e) { console.warn("sp flock", e); }
  spProgressBind(); spTiltBind(); spRippleBind();
  const main = document.getElementById("main-content");
  if (main && window.MutationObserver) new MutationObserver(spAfterRender).observe(main, { childList: true });
  spAfterRender();
  spState.todayTimer = setInterval(spTickToday, 30000);
  // warm the date formatters while the login screen is idle
  (window.requestIdleCallback || ((f) => setTimeout(f, 1500)))(() => { try { spDateCompute(new Date()); } catch (e) {} });
});
