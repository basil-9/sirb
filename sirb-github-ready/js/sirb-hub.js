// ============================================================================
// لوحتي الدراسية — unified dashboard, analytics, planner, goals, library.
// Reads existing records directly (exams, assignments, tasks, lectures, clinical,
// question bank, cards, favourites, notes). Only personal plans and goals are new
// data, stored in the student's own progress. Nothing is copied between modules.
// ============================================================================
ui.spHubTab = ui.spHubTab || "overview";
function spHubTabSet(t) { ui.spHubTab = t; renderCurrentPage(); }

// ---------- unified event feed (read-through, never copied) ----------
function spExamTs(e) { try { return new Date(combineExamDateTimeISO(e.date, e.time)).getTime(); } catch (x) { return new Date((e.date || "") + "T09:00").getTime(); } }
function spDueTs(s) { if (!s) return NaN; const t = new Date(String(s).length <= 10 ? s + "T23:59" : s).getTime(); return t; }
function spFeed(fromTs, toTs) {
  const out = [], uid = spUid();
  (shared.exams || []).filter((e) => matchesSection(e.section)).forEach((e) => {
    const ts = spExamTs(e); if (ts >= fromTs && ts <= toTs) out.push({ k: "exam", id: e.id, ts, t: e.title, sub: `${e.kind || "اختبار"} • ${e.courseCode || ""} • ${e.hall || ""}`, go: "navigateTo('exams')", course: e.courseCode });
  });
  const { assignments, tasks } = getVisibleTasksAndAssignments();
  assignments.forEach((a) => {
    const ts = spDueTs(a.due); if (!(ts >= fromTs && ts <= toTs)) return;
    out.push({ k: "assign", id: a.id, ts, t: a.title, sub: `أسايمنت • ${a.courseCode || ""}`, done: !!userProgress.submittedAssignments[a.id], go: "navigateTo('tasks')", course: a.courseCode });
  });
  tasks.forEach((t) => {
    const ts = spDueTs(t.due); if (!(ts >= fromTs && ts <= toTs)) return;
    out.push({ k: "task", id: t.id, ts, t: t.title, sub: `مهمة • ${t.courseCode || ""}`, done: !!t.done || (t.doneBy || []).map(String).includes(uid), go: "navigateTo('tasks')", course: t.courseCode });
  });
  if (typeof spClinicalDaysVisible === "function") spClinicalDaysVisible().forEach((c) => {
    const ts = new Date(c.date + "T" + (c.start || "07:00")).getTime(); if (!(ts >= fromTs && ts <= toTs)) return;
    out.push({ k: "clinic", id: c.id, ts, t: `تدريب سريري — ${c.hospital || ""}`, sub: [c.dept, c.start && c.end ? c.start + "–" + c.end : ""].filter(Boolean).join(" • "), go: "spOpenClinical()" });
  });
  spData().plan.forEach((p) => {
    const ts = new Date(p.date + "T" + (p.time || "18:00")).getTime(); if (!(ts >= fromTs && ts <= toTs)) return;
    out.push({ k: "plan", id: p.id, ts, t: p.title, sub: `خطة مذاكرة • ${p.min || 0} د`, done: !!p.done, go: "ui.spHubTab='planner';navigateTo('sp-hub')", course: p.course });
  });
  return out.sort((a, b) => a.ts - b.ts);
}
const SP_KIND = { exam: ["اختبار", "exam", "#f59e0b"], assign: ["أسايمنت", "task", "#f43f5e"], task: ["مهمة", "task", "#a78bfa"], clinic: ["سريري", "steth", "#38bdf8"], plan: ["خطة", "plan", "#86ADD8"] };
function spWhen(ts) {
  const now = Date.now(), d0 = new Date(); d0.setHours(0, 0, 0, 0);
  const day = Math.floor((ts - d0.getTime()) / 864e5);
  const tm = new Date(ts).toLocaleTimeString(spLang() === "en" ? "en-US" : "ar-SA-u-nu-latn", { hour: "numeric", minute: "2-digit" });
  if (ts < now && day === 0) return "اليوم • " + tm;
  if (day === 0) return "اليوم • " + tm;
  if (day === 1) return "بكرة • " + tm;
  if (day < 0) return `متأخر ${-day} يوم`;
  if (day < 7) return SP_JS_DAYS[new Date(ts).getDay()] + " • " + tm;
  return new Date(ts).toLocaleDateString(spDateLoc(), { day: "numeric", month: "short" });
}
function spEventRow(e) {
  const K = SP_KIND[e.k];
  return `<button onclick="${e.go}" class="sp-ev w-full text-right ${e.done ? "opacity-60" : ""}">
    <span class="sp-ev-ic" style="--c:${K[2]}">${spIcon(K[1])}</span>
    <span class="flex-1 min-w-0"><span class="block text-xs font-black truncate ${e.done ? "line-through" : ""}">${spEsc(e.t)}</span><span class="block text-[11px] text-muted truncate">${spEsc(e.sub)}</span></span>
    <span class="text-[10px] font-black shrink-0 px-2 py-1 rounded-lg bg-soft border border-theme">${spWhen(e.ts)}</span></button>`;
}

// ---------- small SVG charts (no library) ----------
function spBars(data, o) {
  o = Object.assign({ h: 150, unit: "د", color: "url(#spbg)" }, o || {});
  const W = 600, H = o.h, pad = 22, n = data.length || 1, bw = (W - pad * 2) / n;
  const max = Math.max(1, ...data.map((d) => d.v));
  const bars = data.map((d, i) => {
    const x = spLang() === "en" ? pad + i * bw + bw * .18 : W - pad - (i + 1) * bw + bw * .18;   // RTL: first item on the right; LTR: on the left
    const h = Math.max(d.v ? 3 : 0, (H - 44) * d.v / max), y = H - 24 - h;
    return `<g class="sp-bar-g" style="--d:${i * 30}ms"><rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(bw * .64).toFixed(1)}" height="${h.toFixed(1)}" rx="6" fill="${o.color}"><title>${spEsc(d.l)}: ${d.v} ${o.unit}</title></rect>
      ${d.v ? `<text x="${(x + bw * .32).toFixed(1)}" y="${(y - 5).toFixed(1)}" text-anchor="middle" class="sp-ch-v">${d.v}</text>` : ""}
      <text x="${(x + bw * .32).toFixed(1)}" y="${H - 8}" text-anchor="middle" class="sp-ch-l">${spEsc(d.l)}</text></g>`;
  }).join("");
  return `<svg class="sp-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${spEsc(o.label || "")}">
    <defs><linearGradient id="spbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:rgb(var(--sp-gold))"/><stop offset="1" style="stop-color:rgb(var(--nur-e400))"/></linearGradient></defs>
    <line x1="${pad}" x2="${W - pad}" y1="${H - 24}" y2="${H - 24}" class="sp-ch-axis"/>${bars}</svg>`;
}
function spRing(pct, label, val, color) {
  const R = 34, C = 2 * Math.PI * R, p = Math.max(0, Math.min(1, pct));
  return `<div class="sp-ring"><svg viewBox="0 0 84 84" aria-hidden="true"><circle cx="42" cy="42" r="${R}" class="sp-ring-bg2"/>
    <circle cx="42" cy="42" r="${R}" class="sp-ring-fg2" style="stroke:${color || "#E7C49E"};stroke-dasharray:${C.toFixed(1)};stroke-dashoffset:${((1 - p) * C).toFixed(1)}"/></svg>
    <div class="sp-ring-c"><div class="font-black text-sm tabular-nums">${val}</div><div class="text-[10px] text-muted font-bold">${Math.round(p * 100)}%</div></div>
    <div class="text-[11px] font-extrabold text-center mt-1.5">${spEsc(label)}</div></div>`;
}
function spByDay(n) {
  const ss = spSessions(), out = [];
  for (let i = 0; i < n; i++) {
    const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (n - 1 - i));
    const k = spDayKey(d.getTime());
    out.push({ k, d, v: ss.filter((s) => spDayKey(s.end) === k).reduce((a, s) => a + s.min, 0), c: ss.filter((s) => spDayKey(s.end) === k).length });
  }
  return out;
}
function spByWeek(n) {
  const ss = spSessions(), out = [], w0 = spWeekStart(Date.now());
  for (let i = n - 1; i >= 0; i--) {
    const ws = w0 - i * 7 * 864e5, we = ws + 7 * 864e5;
    const inW = ss.filter((s) => s.end >= ws && s.end < we);
    out.push({ ws, v: inW.reduce((a, s) => a + s.min, 0), c: inW.length, days: new Set(inW.map((s) => spDayKey(s.end))).size, plan: spData().plan.filter((p) => p.done && p.doneAt >= ws && p.doneAt < we).length });
  }
  return out;
}

// ---------- overview (unified dashboard) ----------
function spOverviewHTML() {
  const d = spData(), f = spFocusStats(), now = Date.now();
  const { assignments, tasks } = getVisibleTasksAndAssignments(), uid = spUid();
  const pendA = assignments.filter((a) => !userProgress.submittedAssignments[a.id]);
  const pendT = tasks.filter((t) => !t.done && !(t.doneBy || []).map(String).includes(uid));
  const wk = spWeekStart(now);
  const doneWeek = assignments.filter((a) => userProgress.submittedAssignments[a.id] && (userProgress.submittedAt[a.id] || 0) >= wk).length + d.plan.filter((p) => p.done && p.doneAt >= wk).length;
  const exams14 = spFeed(now, now + 14 * 864e5).filter((e) => e.k === "exam");
  const d0 = new Date(); d0.setHours(0, 0, 0, 0);
  const today = spFeed(d0.getTime(), d0.getTime() + 864e5 - 1);
  const lects = WEEK_DAYS.includes(SP_JS_DAYS[new Date().getDay()]) ? spLecturesOf(SP_JS_DAYS[new Date().getDay()]) : [];
  const upcoming = spFeed(now, now + 30 * 864e5).filter((e) => !e.done).slice(0, 6);
  const week = spByDay(7).map((x) => ({ l: SP_JS_DAYS[x.d.getDay()].replace("ال", "").slice(0, 3), v: x.v }));
  const recent = SP_ACH.filter((a) => d.ach[a.id]).sort((a, b) => d.ach[b.id] - d.ach[a.id]).slice(0, 3);
  const kpi = (ic, v, l, sub, go) => `<button onclick="${go}" class="sp-kpi text-right"><span class="sp-ibox">${spIcon(ic)}</span><span><span class="block font-black text-lg tabular-nums leading-6">${v}</span><span class="block text-[11px] text-muted font-bold">${l}</span>${sub ? `<span class="block text-[10px] text-muted">${sub}</span>` : ""}</span></button>`;
  return `
    <section class="grid grid-cols-2 lg:grid-cols-4 gap-3">
      ${kpi("focus", spFmtMin(f.today.reduce((a, s) => a + s.min, 0)), "تركيز اليوم", f.today.length + " جلسة", "spGOpen()")}
      ${kpi("target", Math.round(f.weekMin / Math.max(1, +d.goals.min) * 100) + "%", "هدف الأسبوع", spFmtMin(f.weekMin) + " من " + spFmtMin(d.goals.min), "spHubTabSet('goals')")}
      ${kpi("task", pendA.length + pendT.length, "مهام وأسايمنتات مفتوحة", doneWeek + " منجزة هالأسبوع", "navigateTo('tasks')")}
      ${kpi("exam", exams14.length, "اختبارات خلال 14 يوم", exams14[0] ? spWhen(exams14[0].ts) : "ما فيه قريب", "navigateTo('exams')")}
    </section>
    <section class="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div class="lg:col-span-7 bg-card border border-theme rounded-3xl p-5 space-y-3">
        <h3 class="font-black text-base flex items-center gap-2">${spIcon("plan", "text-emerald-400")} يومك الدراسي</h3>
        ${lects.length || today.length ? `<div class="space-y-2">
          ${lects.map((x) => `<button onclick="spShowDay(${nurJ(SP_JS_DAYS[new Date().getDay()])})" class="sp-ev w-full text-right"><span class="sp-ev-ic" style="--c:#34d399">${spIcon("book")}</span><span class="flex-1 min-w-0"><span class="block text-xs font-black truncate">${spEsc(x.w.title || x.w.courseCode)}</span><span class="block text-[11px] text-muted">${spEsc(x.w.startTime)} — ${spEsc(x.w.endTime)} • ${spEsc(x.w.room || "")}</span></span><span class="text-[10px] font-black px-2 py-1 rounded-lg bg-soft border border-theme">محاضرة</span></button>`).join("")}
          ${today.map(spEventRow).join("")}</div>`
          : `<div class="sp-empty">${spEmptyArt("plan")}<div class="text-xs font-black mt-1">يومك فاضي — وقت مثالي لجلسة تركيز</div></div>`}
        <div class="flex flex-wrap gap-2 pt-1">
          <button onclick="spGStart({min:25});spGOpen()" class="btn-primary text-xs px-4 py-2.5"><i class="fa-solid fa-seedling"></i> جلسة تركيز 25 د</button>
          <button onclick="spHubTabSet('planner')" class="px-4 py-2.5 rounded-xl bg-soft border border-theme text-xs font-extrabold"><i class="fa-solid fa-plus ml-1"></i> أضف خطة مذاكرة</button>
        </div>
      </div>
      <div class="lg:col-span-5 bg-card border border-theme rounded-3xl p-5 space-y-3">
        <div class="flex items-center justify-between"><h3 class="font-black text-base flex items-center gap-2">${spIcon("chart", "text-amber-400")} تركيز آخر 7 أيام</h3><button onclick="spHubTabSet('analytics')" class="text-[11px] font-extrabold text-emerald-400">التفاصيل</button></div>
        ${spBars(week, { label: "دقائق التركيز لآخر 7 أيام", h: 150 })}
        <div class="grid grid-cols-3 gap-2 text-center">
          <div class="p-2 rounded-xl bg-soft border border-theme"><div class="font-black tabular-nums">${f.trees}</div><div class="text-[10px] text-muted font-bold">جلسة</div></div>
          <div class="p-2 rounded-xl bg-soft border border-theme"><div class="font-black tabular-nums">${f.streak}</div><div class="text-[10px] text-muted font-bold">يوم متتالي</div></div>
          <div class="p-2 rounded-xl bg-soft border border-theme"><div class="font-black tabular-nums">${spFmtMin(f.minutes)}</div><div class="text-[10px] text-muted font-bold">إجمالي</div></div>
        </div>
      </div>
    </section>
    <section class="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div class="lg:col-span-7 bg-card border border-theme rounded-3xl p-5 space-y-3">
        <h3 class="font-black text-base flex items-center gap-2">${spIcon("exam", "text-rose-400")} القادم خلال 30 يوم</h3>
        ${upcoming.length ? `<div class="space-y-2">${upcoming.map(spEventRow).join("")}</div>` : `<div class="sp-empty">${spEmptyArt("exam")}<div class="text-xs font-black mt-1">ما فيه مواعيد قادمة</div></div>`}
      </div>
      <div class="lg:col-span-5 bg-card border border-theme rounded-3xl p-5 space-y-3">
        <h3 class="font-black text-base flex items-center gap-2">${spIcon("trophy", "text-amber-400")} آخر إنجازاتك</h3>
        ${recent.length ? recent.map((a) => `<div class="flex items-center gap-3 p-2.5 rounded-2xl bg-soft border border-theme"><span class="sp-badge-ic" style="width:40px;height:40px">${spIcon(a.ic)}</span><div><div class="text-xs font-black">${spEsc(a.t)}</div><div class="text-[10px] text-muted">${spEsc(a.d)}</div></div></div>`).join("")
          : `<div class="sp-empty">${spEmptyArt("trophy")}<div class="text-xs font-black mt-1">أول إنجاز قريب — أكمل جلسة تركيز</div></div>`}
        <button onclick="spHubTabSet('goals')" class="w-full py-2 rounded-xl bg-soft border border-theme text-xs font-extrabold">الأهداف والإنجازات</button>
      </div>
    </section>`;
}

// ---------- analytics ----------
function spAnalyticsHTML() {
  const f = spFocusStats(), days = spByDay(14), weeks = spByWeek(8);
  const months = []; const ss = spSessions();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(); d.setDate(1); d.setHours(0, 0, 0, 0); d.setMonth(d.getMonth() - i);
    const e = new Date(d); e.setMonth(e.getMonth() + 1);
    months.push({ l: d.toLocaleDateString(spDateLoc(), { month: "short" }), v: ss.filter((s) => s.end >= d.getTime() && s.end < e.getTime()).reduce((a, s) => a + s.min, 0) });
  }
  // consistency heatmap (12 weeks, Sunday-first rows)
  const cells = spByDay(84);
  const active = cells.filter((c) => c.v > 0).length;
  const maxV = Math.max(1, ...cells.map((c) => c.v));
  const cell = (c) => `<span class="sp-hm" style="--a:${c.v ? (.25 + .75 * c.v / maxV).toFixed(2) : 0}" title="${c.k}: ${c.v} د"></span>`;
  const byCourse = {};
  ss.forEach((s) => { const k = s.course || "عام"; byCourse[k] = (byCourse[k] || 0) + s.min; });
  const cList = Object.entries(byCourse).sort((a, b) => b[1] - a[1]).slice(0, 6), cMax = Math.max(1, ...cList.map((x) => x[1]));
  let longest = 0, run = 0; cells.forEach((c) => { run = c.v ? run + 1 : 0; longest = Math.max(longest, run); });
  return `
    <section class="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <div class="bg-card border border-theme rounded-3xl p-5 space-y-2"><h3 class="font-black text-sm">التركيز اليومي — آخر 14 يوم (دقائق)</h3>
        ${spBars(days.map((x) => ({ l: String(x.d.getDate()), v: x.v })), { label: "دقائق التركيز اليومية" })}</div>
      <div class="bg-card border border-theme rounded-3xl p-5 space-y-2"><h3 class="font-black text-sm">النشاط الأسبوعي — آخر 8 أسابيع (دقائق)</h3>
        ${spBars(weeks.map((w) => ({ l: new Date(w.ws).toLocaleDateString(spDateLoc(), { day: "numeric", month: "numeric" }), v: w.v })), { label: "دقائق التركيز الأسبوعية" })}</div>
      <div class="bg-card border border-theme rounded-3xl p-5 space-y-2"><h3 class="font-black text-sm">الإنتاجية الشهرية — آخر 6 أشهر (دقائق)</h3>
        ${spBars(months, { label: "دقائق التركيز الشهرية" })}</div>
      <div class="bg-card border border-theme rounded-3xl p-5 space-y-2"><h3 class="font-black text-sm">جلسات التركيز المكتملة — أسبوعياً</h3>
        ${spBars(weeks.map((w) => ({ l: new Date(w.ws).toLocaleDateString(spDateLoc(), { day: "numeric", month: "numeric" }), v: w.c })), { label: "عدد الجلسات الأسبوعية", unit: "جلسة", color: "#86ADD8" })}</div>
    </section>
    <section class="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div class="lg:col-span-7 bg-card border border-theme rounded-3xl p-5 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2"><h3 class="font-black text-sm">الاستمرارية — آخر 12 أسبوع</h3>
          <span class="text-[11px] font-extrabold text-muted">${active} يوم نشط من 84 • أطول سلسلة ${longest} • الحالية ${f.streak}</span></div>
        <div class="sp-hm-grid" role="img" aria-label="خريطة الاستمرارية لآخر 12 أسبوع">${cells.map(cell).join("")}</div>
        <div class="flex items-center gap-1.5 text-[10px] text-muted justify-end">أقل <span class="sp-hm" style="--a:.25"></span><span class="sp-hm" style="--a:.6"></span><span class="sp-hm" style="--a:1"></span> أكثر</div>
      </div>
      <div class="lg:col-span-5 bg-card border border-theme rounded-3xl p-5 space-y-3">
        <h3 class="font-black text-sm">التركيز حسب المقرر</h3>
        ${cList.length ? cList.map(([k, v]) => `<div><div class="flex justify-between text-[11px] font-extrabold mb-1"><span>${spEsc(k)}</span><span class="text-muted">${spFmtMin(v)}</span></div><div class="sp-bar"><i style="width:${(v / cMax * 100).toFixed(0)}%"></i></div></div>`).join("")
          : '<p class="text-[11px] text-muted">اختر المقرر قبل جلسة التركيز ويظهر توزيعك هنا.</p>'}
        <p class="text-[10px] text-muted pt-2 border-t border-theme leading-5">المصدر: جلسات غابة التركيز المكتملة فقط. دقائق مؤقت البومودورو داخل صفحة المقرر محسوبة في بطاقتك (${spFmtMin(userProgress.focusMinutes || 0)}) ولا تُجمع هنا عشان ما تنحسب مرتين.</p>
      </div>
    </section>`;
}

// ---------- planner ----------
function spPlanAdd(ev) {
  ev.preventDefault();
  const v = (id) => (document.getElementById(id) || {}).value || "";
  const title = v("sp-pl-title").trim(), date = v("sp-pl-date");
  if (!title || !date) { showToast("اكتب عنوان الخطة وتاريخها", "error"); return; }
  const link = v("sp-pl-link");
  spData().plan.push({ id: genId("pl"), title: title.slice(0, 120), course: v("sp-pl-course"), date, time: v("sp-pl-time") || "", min: Math.max(5, Math.min(600, +v("sp-pl-min") || 50)), link, done: false, createdAt: Date.now() });
  spSave(); ui.spPlanDraft = null;
  showToast("أُضيفت خطة المذاكرة", "success");
  renderCurrentPage();
}
function spPlanToggle(id) {
  const p = spData().plan.find((x) => x.id === id); if (!p) return;
  p.done = !p.done; p.doneAt = p.done ? Date.now() : 0; spSave();
  if (p.done) spCheckAchievements();
  renderCurrentPage();
}
function spPlanDel(id) { spConfirm("تحذف هذه الخطة؟ جلسات التركيز المرتبطة فيها تبقى في غابتك.", "حذف", () => { const d = spData(); d.plan = d.plan.filter((x) => x.id !== id); spSave(); renderCurrentPage(); }); }
function spPlanFrom(kind, id) {
  const e = spFeed(0, 9e15).find((x) => x.k === kind && x.id === id);
  if (!e) return;
  const day = new Date(Math.max(Date.now(), e.ts - 2 * 864e5));
  ui.spPlanDraft = { title: (kind === "exam" ? "مراجعة: " : "إنجاز: ") + e.t, course: e.course || "", date: spDayKey(day.getTime()), link: kind + ":" + id };
  ui.spHubTab = "planner"; renderCurrentPage();
  setTimeout(() => { const el = document.getElementById("sp-pl-title"); if (el) { el.focus(); el.scrollIntoView({ block: "center", behavior: spMotionOff() ? "auto" : "smooth" }); } }, 60);
}
function spPlanFocusMin(id) { return spSessions().filter((s) => s.plan === id).reduce((a, s) => a + s.min, 0); }
function spPlannerHTML() {
  const d = spData(), dr = ui.spPlanDraft || {}, now = Date.now();
  const today = spDayKey(now), weekEnd = spDayKey(spWeekStart(now) + 7 * 864e5 - 1);
  const groups = { late: [], today: [], week: [], later: [], done: [] };
  d.plan.slice().sort((a, b) => (a.date + (a.time || "")).localeCompare(b.date + (b.time || ""))).forEach((p) => {
    if (p.done) groups.done.push(p); else if (p.date < today) groups.late.push(p); else if (p.date === today) groups.today.push(p); else if (p.date <= weekEnd) groups.week.push(p); else groups.later.push(p);
  });
  const courseOpts = (sel) => `<option value="">عام</option>${(shared.courses || []).map((c) => `<option value="${spEsc(c.code)}" ${sel === c.code ? "selected" : ""}>${spEsc(c.code)} — ${spEsc(c.name)}</option>`).join("")}<option value="CLINICAL" ${sel === "CLINICAL" ? "selected" : ""}>التدريب السريري</option>`;
  const src = spFeed(now, now + 45 * 864e5).filter((e) => e.k !== "plan" && !e.done).slice(0, 8);
  const linkOpts = `<option value="">بدون ربط</option>${src.map((e) => `<option value="${e.k}:${spEsc(e.id)}" ${dr.link === e.k + ":" + e.id ? "selected" : ""}>${SP_KIND[e.k][0]}: ${spEsc(e.t).slice(0, 50)}</option>`).join("")}`;
  const item = (p) => {
    const fm = spPlanFocusMin(p.id), pct = Math.min(100, Math.round(fm / Math.max(1, p.min) * 100));
    const c = (shared.courses || []).find((x) => x.code === p.course);
    return `<div class="sp-plan ${p.done ? "opacity-60" : ""}">
      <button onclick="spPlanToggle(${nurJ(p.id)})" class="sp-check ${p.done ? "sp-check-on" : ""}" aria-label="${p.done ? "إلغاء الإنجاز" : "تم الإنجاز"}" aria-pressed="${p.done}"><i class="fa-solid fa-check"></i></button>
      <div class="flex-1 min-w-0">
        <div class="text-xs font-black truncate ${p.done ? "line-through" : ""}">${spEsc(p.title)}</div>
        <div class="text-[11px] text-muted truncate">${p.course === "CLINICAL" ? "التدريب السريري" : (c ? spEsc(c.code) : "عام")} • ${spEsc(p.date)}${p.time ? " " + spEsc(p.time) : ""} • ${fm}/${p.min} د تركيز</div>
        <div class="sp-bar mt-1.5" style="height:6px"><i style="width:${pct}%"></i></div>
      </div>
      ${!p.done ? `<button onclick="spGStart({min:${Math.min(60, Math.max(15, p.min))},course:${nurJ(p.course === "CLINICAL" ? "" : p.course)},plan:${nurJ(p.id)}});spGOpen()" class="px-3 py-2 rounded-xl bg-emerald-500/15 text-emerald-400 text-[11px] font-extrabold shrink-0" title="ابدأ جلسة تركيز لهذه الخطة"><i class="fa-solid fa-seedling"></i></button>` : ""}
      <button onclick="spPlanDel(${nurJ(p.id)})" class="w-8 h-8 rounded-lg text-rose-400 shrink-0" aria-label="حذف الخطة"><i class="fa-solid fa-trash text-xs"></i></button>
    </div>`;
  };
  const grp = (k, t) => groups[k].length ? `<div class="space-y-2"><div class="text-[11px] font-black ${k === "late" ? "text-rose-400" : "text-amber-400"} pt-1">${t} (${groups[k].length})</div>${groups[k].map(item).join("")}</div>` : "";
  return `
    <section class="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div class="lg:col-span-7 bg-card border border-theme rounded-3xl p-5 space-y-3">
        <h3 class="font-black text-base flex items-center gap-2">${spIcon("plan", "text-emerald-400")} خططي</h3>
        ${d.plan.length ? grp("late", "متأخرة") + grp("today", "اليوم") + grp("week", "هذا الأسبوع") + grp("later", "لاحقاً") + (groups.done.length ? `<details class="pt-1"><summary class="text-[11px] font-black text-muted cursor-pointer">المنجزة (${groups.done.length})</summary><div class="space-y-2 mt-2">${groups.done.slice(-15).reverse().map(item).join("")}</div></details>` : "")
          : `<div class="sp-empty">${spEmptyArt("plan")}<div class="text-xs font-black mt-1">ابدأ بأول خطة مذاكرة</div><div class="text-[11px] text-muted mt-1">اربطها باختبار أو أسايمنت، وكل جلسة تركيز لها تنحسب تلقائياً.</div></div>`}
      </div>
      <div class="lg:col-span-5 space-y-5">
        <form onsubmit="spPlanAdd(event)" class="bg-card border border-theme rounded-3xl p-5 space-y-2.5">
          <h3 class="font-black text-sm flex items-center gap-2"><i class="fa-solid fa-plus text-amber-400"></i> خطة جديدة</h3>
          <input id="sp-pl-title" required maxlength="120" class="sirb-input text-xs" placeholder="مثال: مراجعة الوحدة 3" value="${spEsc(dr.title || "")}">
          <select id="sp-pl-course" class="sirb-input text-xs" aria-label="المقرر">${courseOpts(dr.course || "")}</select>
          <div class="grid grid-cols-3 gap-2">
            <input id="sp-pl-date" type="date" required class="sirb-input text-xs col-span-2" value="${spEsc(dr.date || today)}" aria-label="التاريخ">
            <input id="sp-pl-time" type="time" class="sirb-input text-xs" aria-label="الوقت (اختياري)">
          </div>
          <div class="grid grid-cols-2 gap-2">
            <input id="sp-pl-min" type="number" min="5" max="600" class="sirb-input text-xs" placeholder="هدف الدقائق" value="50" aria-label="هدف الدقائق">
            <select id="sp-pl-link" class="sirb-input text-xs" aria-label="ربط بموعد">${linkOpts}</select>
          </div>
          <button type="submit" class="btn-primary w-full justify-center text-xs py-2.5"><i class="fa-solid fa-check"></i> إضافة للمخطط</button>
        </form>
        <div class="bg-card border border-theme rounded-3xl p-5 space-y-2.5">
          <h3 class="font-black text-sm flex items-center gap-2">${spIcon("exam", "text-rose-400")} من مواعيد المنصة</h3>
          <p class="text-[11px] text-muted">تُقرأ مباشرة من الاختبارات والأسايمنتات والتدريب — اضغط + لتجهيز خطة لها.</p>
          ${src.length ? src.map((e) => `<div class="flex items-center gap-2">${spEventRow(e).replace("w-full", "flex-1 min-w-0")}<button onclick="spPlanFrom('${e.k}',${nurJ(e.id)})" class="w-9 h-9 rounded-xl bg-soft border border-theme shrink-0" aria-label="أضف خطة لهذا الموعد"><i class="fa-solid fa-plus text-xs"></i></button></div>`).join("") : '<div class="text-[11px] text-muted">ما فيه مواعيد قادمة خلال 45 يوم.</div>'}
        </div>
      </div>
    </section>`;
}

// ---------- goals ----------
function spGoalsSave(ev) {
  ev.preventDefault();
  const g = spData().goals;
  [["min", 30, 6000], ["sessions", 1, 200], ["plan", 0, 100], ["days", 1, 7]].forEach(([k, lo, hi]) => {
    const el = document.getElementById("sp-gl-" + k); if (el) g[k] = Math.max(lo, Math.min(hi, Math.round(+el.value || lo)));
  });
  spSave(); spCheckAchievements(); showToast("تم حفظ أهدافك الأسبوعية", "success"); renderCurrentPage();
}
function spGoalsHTML() {
  const d = spData(), g = d.goals, w = spByWeek(6), cur = w[w.length - 1];
  const hit = (x) => [x.v >= g.min, x.c >= g.sessions, x.plan >= g.plan, x.days >= g.days];
  return `
    <section class="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div class="lg:col-span-7 bg-card border border-theme rounded-3xl p-5 space-y-4">
        <h3 class="font-black text-base flex items-center gap-2">${spIcon("target", "text-amber-400")} أهداف هذا الأسبوع</h3>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
          ${spRing(cur.v / Math.max(1, g.min), "دقائق التركيز", spFmtMin(cur.v), "#E7C49E")}
          ${spRing(cur.c / Math.max(1, g.sessions), "الجلسات", cur.c + "/" + g.sessions, "#86ADD8")}
          ${spRing(g.plan ? cur.plan / g.plan : 1, "خطط منجزة", cur.plan + "/" + g.plan, "#34d399")}
          ${spRing(cur.days / Math.max(1, g.days), "أيام نشطة", cur.days + "/" + g.days, "#f59e0b")}
        </div>
        <div class="pt-2 border-t border-theme">
          <div class="text-[11px] font-black text-muted mb-2">آخر 6 أسابيع</div>
          <div class="grid grid-cols-6 gap-2 text-center">
            ${w.map((x) => { const h = hit(x), n = h.filter(Boolean).length; return `<div class="p-2 rounded-xl bg-soft border border-theme"><div class="text-[10px] text-muted">${new Date(x.ws).toLocaleDateString(spDateLoc(), { day: "numeric", month: "numeric" })}</div><div class="font-black text-sm ${n === 4 ? "text-emerald-400" : ""}">${n}/4</div></div>`; }).join("")}
          </div>
        </div>
      </div>
      <form onsubmit="spGoalsSave(event)" class="lg:col-span-5 bg-card border border-theme rounded-3xl p-5 space-y-3">
        <h3 class="font-black text-sm">عدّل أهدافك</h3>
        ${[["min", "دقائق التركيز في الأسبوع", g.min], ["sessions", "عدد جلسات التركيز", g.sessions], ["plan", "خطط مذاكرة منجزة", g.plan], ["days", "أيام نشطة (1–7)", g.days]].map(([k, l, v]) => `
          <label class="flex items-center justify-between gap-3 text-xs font-extrabold">${l}<input id="sp-gl-${k}" type="number" class="sirb-input text-xs" style="max-width:110px" value="${v}"></label>`).join("")}
        <button type="submit" class="btn-primary w-full justify-center text-xs py-2.5"><i class="fa-solid fa-check"></i> حفظ الأهداف</button>
        <p class="text-[11px] text-muted leading-5">الأسبوع يبدأ من الأحد. الأرقام تُحسب من جلسات غابة التركيز وخططك المنجزة فقط.</p>
      </form>
    </section>
    ${spAchievementsHTML(false)}`;
}

// ---------- personal study library ----------
function spCardsFromBank(code) {
  const qs = nurBank().filter((q) => q.courseCode === code && Array.isArray(q.options));
  if (!qs.length) { showToast("ما فيه أسئلة لهذا المقرر في البنك بعد", "error"); return; }
  const cards = nurP().cards, have = new Set(cards.filter((c) => c.src).map((c) => c.src));
  let n = 0;
  qs.forEach((q) => { if (have.has(q.id)) return; cards.push({ f: String(q.q).slice(0, 120), b: String(q.options[q.answer] || "").slice(0, 200), src: q.id, course: code }); n++; });
  nurSave();
  showToast(n ? `أُضيفت ${n} بطاقة لمكتبتك من بنك ${code}` : "كل أسئلة هذا المقرر موجودة في بطاقاتك من قبل", n ? "success" : "info");
  spCheckAchievements();
  renderCurrentPage();
}
function spLibraryHTML() {
  const cards = nurP().cards || [], bank = nurBank(), favs = typeof nurFavs === "function" ? nurFavs() : [];
  const notes = (typeof spNotes === "function") ? Object.entries(spNotes()) : [];
  const courses = shared.courses || [];
  return `
    <section class="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <div class="bg-card border border-theme rounded-3xl p-5 space-y-3">
        <h3 class="font-black text-base flex items-center gap-2">${spIcon("cards", "text-sky-400")} بطاقاتي وبنك الأسئلة حسب المقرر</h3>
        ${courses.map((c) => {
          const nq = bank.filter((q) => q.courseCode === c.code).length, nc = cards.filter((x) => x.course === c.code).length;
          return `<div class="p-3 rounded-2xl bg-soft border border-theme flex flex-wrap items-center gap-2">
            <div class="flex-1 min-w-[140px]"><div class="text-xs font-black">${spEsc(c.code)} — ${spEsc(c.name)}</div><div class="text-[11px] text-muted">${nq} سؤال في البنك • ${nc} بطاقة منه</div></div>
            <button onclick="ui.nurQCourse=${nurJ(c.code)};ui.nurStudyTab='qbank';navigateTo('study')" class="px-3 py-2 rounded-xl bg-card border border-theme text-[11px] font-extrabold">بنك الأسئلة</button>
            <button onclick="spCardsFromBank(${nurJ(c.code)})" class="px-3 py-2 rounded-xl bg-emerald-500/15 text-emerald-400 text-[11px] font-extrabold" ${nq ? "" : "disabled"}>بطاقات من الأسئلة</button>
          </div>`; }).join("")}
        <button onclick="ui.nurStudyTab='cards';ui.nurDeck='mine';navigateTo('study')" class="w-full py-2.5 rounded-xl bg-soft border border-theme text-xs font-extrabold">راجع بطاقاتي (${cards.length}) <i class="fa-solid fa-arrow-left mr-1"></i></button>
      </div>
      <div class="space-y-5">
        <div class="bg-card border border-theme rounded-3xl p-5 space-y-3">
          <h3 class="font-black text-base flex items-center gap-2"><i class="fa-solid fa-star text-amber-400"></i> المفضلة <span class="text-xs text-muted">(${favs.length})</span></h3>
          ${favs.length ? `<button onclick="ui.nurStudyTab='favs';navigateTo('study')" class="w-full py-2.5 rounded-xl bg-soft border border-theme text-xs font-extrabold">افتح المفضلة</button>` : '<p class="text-[11px] text-muted">اضغط النجمة جنب أي ملف أو مقطع في صفحة المقرر.</p>'}
        </div>
        <div class="bg-card border border-theme rounded-3xl p-5 space-y-3">
          <h3 class="font-black text-base flex items-center gap-2"><i class="fa-solid fa-note-sticky text-amber-400"></i> ملاحظاتي على المقررات</h3>
          ${notes.length ? notes.map(([cid, n]) => { const c = courses.find((x) => x.id === cid); return c ? `<button onclick="navigateTo('courses',${nurJ(cid)})" class="sp-ev w-full text-right"><span class="sp-ev-ic" style="--c:rgb(var(--sp-gold))">${spIcon("book")}</span><span class="flex-1 min-w-0"><span class="block text-xs font-black">${spEsc(c.code)} — ${spEsc(c.name)}</span><span class="block text-[11px] text-muted truncate">${spEsc(String(n.t).slice(0, 90))}</span></span></button>` : ""; }).join("") : '<p class="text-[11px] text-muted">اكتب ملاحظاتك أسفل صفحة أي مقرر وتوصل هنا.</p>'}
        </div>
      </div>
    </section>`;
}

// ---------- page ----------
function spHubHTML() {
  const t = ui.spHubTab;
  const tabs = [["overview", "الملخص", "fa-gauge-high"], ["analytics", "الإحصائيات", "fa-chart-column"], ["planner", "مخطط المذاكرة", "fa-calendar-check"], ["goals", "الأهداف والإنجازات", "fa-bullseye"], ["library", "مكتبتي", "fa-book-bookmark"]];
  const body = t === "analytics" ? spAnalyticsHTML() : t === "planner" ? spPlannerHTML() : t === "goals" ? spGoalsHTML() : t === "library" ? spLibraryHTML() : spOverviewHTML();
  return `
    <section class="bg-card border border-theme rounded-3xl p-4 lg:p-5">
      <div class="flex flex-wrap gap-2" role="tablist">${tabs.map(([k, l, ic]) => nurTabBtn(k, t, l, ic, "spHubTabSet")).join("")}</div>
    </section>
    ${body}`;
}
SP_VIEWS["sp-hub"] = { title: () => "لوحتي الدراسية", html: spHubHTML };
