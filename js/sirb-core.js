// ============================================================================
// SIRB ecosystem core — shared data model, router hook, achievements, icons.
// Additive only: every name starts with "sp". Student data lives inside the
// existing per-student progress object (userProgress.nur.sp) so it follows the
// student's existing ownership, storage and sync. Nothing here edits records
// that belong to existing features.
// ============================================================================

// ---------- shared student data (one place, no copies) ----------
function spData() {
  const p = nurP();
  if (!p.sp || typeof p.sp !== "object") p.sp = {};
  const d = p.sp;
  if (!d.grove || typeof d.grove !== "object") d.grove = {};
  if (!Array.isArray(d.grove.sessions)) d.grove.sessions = [];
  if (!d.ach || typeof d.ach !== "object") d.ach = {};
  if (!Array.isArray(d.plan)) d.plan = [];
  if (!d.goals || typeof d.goals !== "object") d.goals = { min: 300, sessions: 8, plan: 5, days: 4 };
  if (!d.order || typeof d.order !== "object") d.order = {};
  if (!d.skill || typeof d.skill !== "object") d.skill = {};
  return d;
}
function spSave() { try { nurSave(); } catch (e) {} }
function spUid() { return (ui && ui.currentUser) ? String(ui.currentUser.unid) : ""; }
function spDayKey(ts) { const d = new Date(ts); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
function spWeekStart(ts) { const d = new Date(ts); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - d.getDay()); return d.getTime(); } // weeks start on Sunday
function spFmtMin(m) { m = Math.round(m || 0); const h = Math.floor(m / 60), r = m % 60; return h ? (r ? `${h}س ${r}د` : `${h}س`) : `${r}د`; }
function spEsc(s) { return escapeHTML(String(s == null ? "" : s)); }

// completed focus sessions are the single source for every focus statistic
function spSessions() { return spData().grove.sessions.filter((s) => s && s.ok); }
function spFocusStats(now) {
  now = now || Date.now();
  const ss = spSessions();
  const wk = spWeekStart(now);
  const days = new Set(ss.map((s) => spDayKey(s.end)));
  let streak = 0;
  const cur = new Date(now); cur.setHours(12, 0, 0, 0);
  if (!days.has(spDayKey(cur.getTime()))) cur.setDate(cur.getDate() - 1); // today not done yet: count from yesterday
  while (days.has(spDayKey(cur.getTime()))) { streak++; cur.setDate(cur.getDate() - 1); }
  const week = ss.filter((s) => s.end >= wk);
  return {
    trees: ss.length,
    minutes: ss.reduce((a, s) => a + (s.min || 0), 0),
    today: ss.filter((s) => spDayKey(s.end) === spDayKey(now)),
    week, weekMin: week.reduce((a, s) => a + (s.min || 0), 0),
    weekDays: new Set(week.map((s) => spDayKey(s.end))).size,
    streak, longest: ss.reduce((a, s) => Math.max(a, s.min || 0), 0)
  };
}

// ---------- original icon set (one line style, brand colours) ----------
const SP_ICONS = {
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H19v-5"/><path d="M8 7.5h7M8 11h5"/>',
  focus: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2"/><path d="M9.5 2.5h5M12 2.5V5"/>',
  exam: '<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M9 3.5V2h6v1.5"/><path d="m8.5 12 2 2 4-4.5"/><path d="M8.5 17h7"/>',
  task: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="m3.5 6 1.2 1.2L7 5M3.5 12l1.2 1.2L7 11"/><circle cx="5" cy="18" r="1.4"/>',
  trophy: '<path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/><path d="M12 14v4M8.5 21h7M9.5 18h5"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  tree: '<path d="M12 21v-6"/><path d="M12 15c-4 0-6.5-2.4-6.5-5.4C5.5 6.4 8.4 3 12 3s6.5 3.4 6.5 6.6c0 3-2.5 5.4-6.5 5.4z"/><path d="M12 12.5 9.8 10.3M12 11l2.4-2.4"/>',
  chart: '<path d="M4 20h16"/><rect x="6" y="11" width="3" height="7" rx="1"/><rect x="11" y="7" width="3" height="11" rx="1"/><rect x="16" y="13" width="3" height="5" rx="1"/>',
  plan: '<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/><path d="M7.5 13.5h3v3h-3z"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.6"/>',
  steth: '<path d="M6 3v5a4 4 0 0 0 8 0V3"/><path d="M10 12v3a5 5 0 0 0 10 0v-1.5"/><circle cx="20" cy="11.5" r="2"/>',
  cards: '<rect x="3" y="7" width="13" height="14" rx="2.2"/><path d="M8 3.5h10.5A2.5 2.5 0 0 1 21 6v11"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M9 21h6"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
  grip: '<circle cx="9" cy="6" r="1.3"/><circle cx="15" cy="6" r="1.3"/><circle cx="9" cy="12" r="1.3"/><circle cx="15" cy="12" r="1.3"/><circle cx="9" cy="18" r="1.3"/><circle cx="15" cy="18" r="1.3"/>',
  library: '<path d="M4 4h4v16H4zM10 4h4v16h-4z"/><path d="m16 5 3.8-1 2.2 15.6-3.8 1z"/>'
};
function spIcon(name, cls) {
  const p = SP_ICONS[name] || SP_ICONS.spark;
  return `<svg class="sp-ic ${cls || ""}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
}

// ---------- achievements: computed from real activity, unlocked once ----------
const SP_ACH = [
  { id: "seed", t: "البذرة الأولى", d: "أكمل أول جلسة تركيز", ic: "tree", test: (c) => c.f.trees >= 1 },
  { id: "growing", t: "عقل ينمو", d: "أكمل 5 جلسات تركيز", ic: "tree", test: (c) => c.f.trees >= 5 },
  { id: "deep", t: "تركيز عميق", d: "أكمل جلسة مدتها 60 دقيقة", ic: "focus", test: (c) => c.f.longest >= 60 },
  { id: "builder", t: "باني الغابة", d: "أكمل 25 جلسة تركيز", ic: "tree", test: (c) => c.f.trees >= 25 },
  { id: "streak7", t: "الاستمرارية", d: "ذاكر 7 أيام متتالية", ic: "spark", test: (c) => c.f.streak >= 7 },
  { id: "goal1", t: "أسبوع منجز", d: "حقق هدف دقائق التركيز في أسبوع", ic: "target", test: (c) => c.goalHit },
  { id: "planner", t: "مخطط ذكي", d: "أنجز 5 خطط مذاكرة", ic: "plan", test: (c) => c.planDone >= 5 },
  { id: "reader", t: "قارئ نهم", d: "أكمل 10 ملفات أو مقاطع", ic: "book", test: (c) => c.items >= 10 },
  { id: "ontime", t: "في الموعد", d: "سلّم 5 أسايمنتات", ic: "task", test: (c) => c.subs >= 5 },
  { id: "clinic", t: "يد ماهرة", d: "أتقن 10 مهارات سريرية", ic: "steth", test: (c) => c.skills >= 10 },
  { id: "cards", t: "صانع البطاقات", d: "أنشئ 20 بطاقة مراجعة", ic: "cards", test: (c) => c.cards >= 20 }
];
function spAchContext() {
  const d = spData();
  const f = spFocusStats();
  const goalMin = Math.max(1, +d.goals.min || 0);
  const hits = {};
  spSessions().forEach((s) => { const w = spWeekStart(s.end); hits[w] = (hits[w] || 0) + (s.min || 0); });
  const skillsDone = Object.keys(nurP().skills || {}).length + Object.values(d.skill).filter((x) => x && x.s === "done" && !(nurP().skills || {})[x.id]).length;
  return {
    f,
    goalHit: Object.values(hits).some((m) => m >= goalMin),
    planDone: d.plan.filter((x) => x.done).length,
    items: Object.keys(userProgress.completedItems || {}).length,
    subs: Object.keys(userProgress.submittedAssignments || {}).filter((k) => userProgress.submittedAssignments[k]).length,
    skills: skillsDone,
    cards: (nurP().cards || []).length
  };
}
function spCheckAchievements(quiet) {
  if (!ui.currentUser) return [];
  const d = spData(), ctx = spAchContext(), fresh = [];
  SP_ACH.forEach((a) => { if (!d.ach[a.id] && a.test(ctx)) { d.ach[a.id] = Date.now(); fresh.push(a); } });
  if (fresh.length) { spSave(); if (!quiet) spCelebrate(fresh[0]); }
  return fresh;
}
function spCelebrate(a) {
  let el = document.getElementById("sp-ach-pop");
  if (!el) { el = document.createElement("div"); el.id = "sp-ach-pop"; el.setAttribute("role", "status"); el.setAttribute("aria-live", "polite"); document.body.appendChild(el); }
  el.innerHTML = `
    <div class="sp-ach-card" onclick="this.parentElement.classList.remove('sp-on')">
      <div class="sp-ach-badge"><span class="sp-ach-rays"></span>${spIcon(a.ic)}</div>
      <div><div class="text-[11px] font-black text-amber-300">إنجاز جديد</div><div class="font-black text-base">${spEsc(a.t)}</div><div class="text-[11px] opacity-80">${spEsc(a.d)}</div></div>
    </div>`;
  el.classList.remove("sp-on"); void el.offsetWidth; el.classList.add("sp-on");
  clearTimeout(spCelebrate._t); spCelebrate._t = setTimeout(() => el.classList.remove("sp-on"), 4200);
}

// ---------- router hook: new views render through the existing renderCurrentPage ----------
const SP_VIEWS = {};
const SP_AFTER = [];   // functions run after every render of #main-content   // page key -> { title, html }
(function () {
  const base = renderCurrentPage;
  renderCurrentPage = function () {
    if (ui.currentUser) {
      let v = SP_VIEWS[ui.page];
      if (ui.page === "courses" && ui.selectedCourseId && SP_VIEWS["course:" + ui.selectedCourseId]) v = SP_VIEWS["course:" + ui.selectedCourseId];
      if (v) {
        document.getElementById("page-title").textContent = v.title();
        document.getElementById("main-content").innerHTML = v.html();
        return;
      }
    }
    return base.apply(this, arguments);
  };
})();

// sidebar entry for the student hub (added next to the study tools, never replacing anything)
function spInjectNav() {
  const study = document.querySelector('#sidebar .nav-item[data-page="study"]');
  if (!study || document.querySelector('#sidebar .nav-item[data-page="sp-hub"]')) return;
  const b = document.createElement("button");
  b.className = "nav-item"; b.dataset.page = "sp-hub";
  b.setAttribute("onclick", "navigateTo('sp-hub')");
  b.innerHTML = `<span class="flex items-center gap-3"><i class="fa-solid fa-gauge-high w-5 text-center"></i> لوحتي الدراسية</span><span class="px-2 py-0.5 text-[10px] font-black rounded-full bg-amber-400/20 text-amber-300">جديد</span>`;
  // copy the inner layout of the neighbour so it matches exactly
  const ref = study.querySelector("span");
  if (ref && ref.className) b.firstElementChild.className = ref.className;
  study.insertAdjacentElement("afterend", b);
  if (ui.page === "sp-hub") b.classList.add("active");
}
window.addEventListener("DOMContentLoaded", () => { try { spInjectNav(); } catch (e) { console.warn("sp nav", e); } });

// ---------- original empty-state artwork ----------
function spEmptyArt(kind) {
  const ic = SP_ICONS[kind] || SP_ICONS.spark;
  return `<svg class="sp-empty-art" viewBox="0 0 120 90" aria-hidden="true">
    <defs><linearGradient id="spea-${kind}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:rgb(var(--nur-e400))"/><stop offset="1" style="stop-color:rgb(var(--sp-gold))"/></linearGradient></defs>
    <ellipse cx="60" cy="80" rx="38" ry="6" fill="currentColor" opacity=".08"/>
    <circle cx="60" cy="42" r="30" fill="url(#spea-${kind})" opacity=".16"/>
    <circle cx="96" cy="18" r="4" fill="#E7C49E" opacity=".55" class="sp-tw"/><circle cx="22" cy="26" r="3" fill="#86ADD8" opacity=".55" class="sp-tw2"/>
    <g transform="translate(42 24) scale(1.5)" fill="none" stroke="url(#spea-${kind})" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" class="sp-float">${ic}</g>
  </svg>`;
}
