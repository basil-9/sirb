// ============================================================================
// Clinical training inside "مقرراتي".
// - Course categories (نظري / تدريب سريري) shown on the existing course grid.
// - A clinical training collection opened like any course (ui.selectedCourseId = "sp-clinical").
// Re-uses existing data: shared.nurRotations (weekly rotations), NUR_SKILLS + the student's
// existing skills record (userProgress.nur.skills = completed skills). New optional shared
// fields: shared.spClinicalDays (dated training days), shared.spClinical[section]
// (requirements, notes, supervisor) and shared.spCourseKinds (category overrides by admins).
// The old standalone "التدريب السريري" page is reached through My Courses now: its nav item is hidden
// (not deleted) and navigateTo("clinical") opens this collection, which carries everything it had
// (skills checklist, weekly rotations + admin form, quick reference) on the same records.
// ============================================================================
const SP_KINDS = { theory: ["نظري", "book", "#86ADD8"], clinical: ["تدريب سريري", "steth", "#38bdf8"] };
function spCourseKind(c) {
  const o = shared.spCourseKinds && shared.spCourseKinds[c.id];
  if (o === "practical") return "clinical";   // the separate practical category was folded into clinical training
  if (o && SP_KINDS[o]) return o;
  const n = (c.name || "") + " " + (c.code || "");
  if (/تدريب|clinical training|practicum|عملي|معمل|practical/i.test(n)) return "clinical";
  return "theory";
}
function spSetCourseKind(cid, kind) {
  if (!isEffectiveAdmin()) return;
  if (!shared.spCourseKinds || typeof shared.spCourseKinds !== "object") shared.spCourseKinds = {};
  shared.spCourseKinds[cid] = kind; persistShared(true); renderCurrentPage();
  showToast("تم تحديث تصنيف المقرر", "success");
}
function spCourseFilter(k) { ui.spCourseFilter = k; renderCurrentPage(); }
function spClinicalDaysVisible() { return (Array.isArray(shared.spClinicalDays) ? shared.spClinicalDays : []).filter((d) => d && matchesSection(d.section)); }
function spClinicalCfg() {   // merged config for the sections the student can see
  const all = shared.spClinical && typeof shared.spClinical === "object" ? shared.spClinical : {};
  const out = { req: [], ann: [], sup: [] };
  Object.keys(all).forEach((sec) => {
    if (!matchesSection(sec)) return;
    const c = all[sec] || {};
    (c.req || []).forEach((x) => out.req.push(Object.assign({ sec }, x)));
    (c.ann || []).forEach((x) => out.ann.push(Object.assign({ sec }, x)));
    if (c.sup && c.sup.name) out.sup.push(Object.assign({ sec }, c.sup));
  });
  out.ann.sort((a, b) => (b.at || 0) - (a.at || 0));
  return out;
}
function spOpenClinical() { navigateTo("courses", "sp-clinical"); }

// ---------- course grid: categories + clinical collection card ----------
function spCoursesGridEnhance(main) {
  if (ui.page !== "courses" || ui.selectedCourseId) return;
  const grid = main.querySelector('.grid > [onclick^="navigateTo(\'courses\',\'"]');
  if (!grid) return;
  const g = grid.parentElement;
  if (g.dataset.spCat) return;
  g.dataset.spCat = "1";
  let f = ui.spCourseFilter || "all"; const admin = isEffectiveAdmin();
  const cards = [...g.children];
  const counts = { theory: 0, clinical: 0 };
  if (!SP_KINDS[f]) f = ui.spCourseFilter = "all";
  cards.forEach((card) => {
    const m = (card.getAttribute("onclick") || "").match(/navigateTo\('courses','([^']*)'\)/);
    const c = m && (shared.courses || []).find((x) => x.id === m[1]);
    if (!c) return;
    const k = spCourseKind(c); counts[k]++;
    card.dataset.spKind = k;
    const K = SP_KINDS[k];
    const top = card.querySelector(".flex.items-center.justify-between");
    if (top && !top.querySelector(".sp-kind")) {
      const b = document.createElement("span");
      b.className = "sp-kind"; b.style.setProperty("--c", K[2]);
      b.innerHTML = spIcon(K[1]) + K[0];
      top.firstElementChild.insertAdjacentElement("afterend", b);
    }
    if (admin && !card.querySelector(".sp-kind-sel")) {
      const s = document.createElement("select");
      s.className = "sp-kind-sel sirb-input text-[11px]"; s.setAttribute("aria-label", "تصنيف المقرر (للإدارة)");
      s.innerHTML = Object.entries(SP_KINDS).map(([kk, v]) => `<option value="${kk}" ${kk === k ? "selected" : ""}>تصنيف: ${v[0]}</option>`).join("");
      s.addEventListener("click", (e) => e.stopPropagation());
      s.addEventListener("change", (e) => { e.stopPropagation(); spSetCourseKind(c.id, s.value); });
      card.appendChild(s);
    }
    if (f !== "all" && f !== k) card.style.display = "none";
  });
  // the clinical training collection lives with the courses
  const days = spClinicalDaysVisible(), rots = (shared.nurRotations || []).filter((r) => matchesSection(r.section));
  const done = Object.keys(nurP().skills || {}).length, total = NUR_SKILLS.reduce((a, x) => a + x.items.length, 0);
  if (f === "all" || f === "clinical") {
    const next = days.map((d) => ({ d, ts: new Date(d.date + "T" + (d.start || "07:00")).getTime() })).filter((x) => x.ts >= Date.now() - 864e5).sort((a, b) => a.ts - b.ts)[0];
    g.insertAdjacentHTML(f === "clinical" ? "afterbegin" : "beforeend", `
      <div onclick="spOpenClinical()" role="button" tabindex="0" onkeydown="if(event.key==='Enter')spOpenClinical()" class="sp-clin-card bg-card border border-theme rounded-3xl p-5 flex flex-col justify-between gap-4 cursor-pointer" data-sp-kind="clinical" data-sp-tilt="1">
        <div>
          <div class="flex items-center justify-between gap-2 mb-3">
            <span class="sp-kind" style="--c:#38bdf8">${spIcon("steth")}تدريب سريري</span>
            <span class="text-[11px] font-bold text-muted">${rots.length + days.length ? (days.length + " يوم • " + rots.length + " دورة") : "لم يُجدول بعد"}</span>
          </div>
          <h3 class="font-black text-base">التدريب السريري</h3>
          <p class="text-xs text-muted mt-1">${next ? "التدريب الجاي: " + spEsc(next.d.hospital || "") + " • " + spWhen(next.ts) : "الجدول، المستشفى، المتطلبات، والمهارات في مكان واحد"}</p>
        </div>
        <div class="space-y-2">
          <div class="flex items-center justify-between text-[11px] font-extrabold"><span class="text-muted">المهارات المتقنة ${done}/${total}</span><span class="text-sky-400">${total ? Math.round(done / total * 100) : 0}%</span></div>
          <div class="h-2 rounded-full bg-soft overflow-hidden"><div class="h-full rounded-full" style="width:${total ? done / total * 100 : 0}%;background:linear-gradient(270deg,#38bdf8,#86ADD8)"></div></div>
        </div>
      </div>`);
    counts.clinical++;
  }
  const bar = document.createElement("div");
  bar.className = "sp-cat-bar";
  bar.innerHTML = [["all", "الكل", "", cards.length + 1], ["theory", "نظري", "book", counts.theory], ["clinical", "تدريب سريري", "steth", f === "all" || f === "clinical" ? counts.clinical : counts.clinical + 1]]
    .map(([k, l, ic, n]) => `<button type="button" class="sp-chip ${f === k ? "sp-chip-on" : ""}" onclick="spCourseFilter('${k}')" aria-pressed="${f === k}">${ic ? spIcon(ic) + " " : ""}${l} <span class="opacity-70">${n}</span></button>`).join("");
  g.parentElement.insertBefore(bar, g);
}

// ---------- clinical collection page ----------
function spSkillState(id) {
  if ((nurP().skills || {})[id]) return { s: "done", at: nurP().skills[id] };
  return spData().skill[id] || { s: "none" };
}
function spSkillSet(id, s) {
  const p = nurP(), d = spData();
  if (s === "done") { p.skills[id] = todayISO(); delete d.skill[id]; }    // same record the existing clinical page uses
  else { delete p.skills[id]; if (s === "none") delete d.skill[id]; else d.skill[id] = { id, s, at: todayISO() }; }
  spSave(); spCheckAchievements(); renderCurrentPage();
}
function spClinView(v) { ui.spClinView = v; renderCurrentPage(); }
function spClinMonth(d) { const m = ui.spClinMonth ? new Date(ui.spClinMonth) : new Date(); m.setDate(1); m.setMonth(m.getMonth() + d); ui.spClinMonth = m.getTime(); renderCurrentPage(); }
function spRotDays(r) { return SP_JS_DAYS.map((d, i) => (String(r.days || "").includes(d.replace("ال", "")) ? i : -1)).filter((i) => i >= 0); }
function spClinAdmin(kind, ev) {
  if (ev) ev.preventDefault();
  if (!isEffectiveAdmin()) return;
  const v = (id) => ((document.getElementById(id) || {}).value || "").trim();
  const selEl = ev && ev.target && ev.target.querySelector("select[data-sec]");
  const sec = (selEl && selEl.value) || (ui.currentUser && ui.currentUser.section) || "الكل";
  if (!canManageSection(sec) && !isFounder()) { showToast("ما عندك صلاحية على هذه الشعبة", "error"); return; }
  if (kind === "day") {
    if (!v("sp-cl-date") || !v("sp-cl-h")) { showToast("اكتب التاريخ والمستشفى", "error"); return; }
    if (!Array.isArray(shared.spClinicalDays)) shared.spClinicalDays = [];
    shared.spClinicalDays.push({ id: genId("cd"), section: sec, date: v("sp-cl-date"), start: v("sp-cl-s"), end: v("sp-cl-e"), hospital: v("sp-cl-h").slice(0, 80), dept: v("sp-cl-d").slice(0, 60), notes: v("sp-cl-n").slice(0, 200), by: ui.currentUser.name });
  } else {
    if (!shared.spClinical || typeof shared.spClinical !== "object") shared.spClinical = {};
    const c = shared.spClinical[sec] = shared.spClinical[sec] || {};
    if (kind === "req") { if (!v("sp-cl-req")) return; (c.req = c.req || []).push({ id: genId("rq"), t: v("sp-cl-req").slice(0, 120) }); }
    if (kind === "ann") { if (!v("sp-cl-ann")) return; (c.ann = c.ann || []).unshift({ id: genId("ca"), t: v("sp-cl-ann").slice(0, 300), at: Date.now(), by: ui.currentUser.name }); c.ann = c.ann.slice(0, 20); }
    if (kind === "sup") c.sup = { name: v("sp-cl-sn").slice(0, 60), role: v("sp-cl-sr").slice(0, 60), contact: v("sp-cl-sc").slice(0, 60) };
  }
  persistShared(true); showToast("تم الحفظ", "success"); renderCurrentPage();
}
function spClinDel(kind, sec, id) {
  if (!isEffectiveAdmin()) return;
  spConfirm("تحذف هذا العنصر؟", "حذف", () => {
    if (kind === "day") shared.spClinicalDays = (shared.spClinicalDays || []).filter((d) => d.id !== id);
    else { const c = (shared.spClinical || {})[sec]; if (c) c[kind] = (c[kind] || []).filter((x) => x.id !== id); }
    persistShared(true); renderCurrentPage();
  });
}
// The pulse monitor and the quick IV calculator come from the site's own clinical page (one source, no second copy).
function spClinTools() {
  try {
    const t = document.createElement("template"); t.innerHTML = nurClinicalHTML();
    const h = [...t.content.querySelectorAll("[data-sb-ecg],[data-sb-iv]")].map((x) => x.outerHTML).join("");
    return h ? `<section class="sp-ctools grid grid-cols-1 md:grid-cols-2 gap-4">${h}</section>` : "";
  } catch (e) { return ""; }
}
function spClinicalHTML() {
  const admin = isEffectiveAdmin(), cfg = spClinicalCfg();
  const days = spClinicalDaysVisible().slice().sort((a, b) => (a.date + (a.start || "")).localeCompare(b.date + (b.start || "")));
  const rots = (shared.nurRotations || []).filter((r) => matchesSection(r.section));
  const today = todayISO();
  const upcoming = days.filter((d) => d.date >= today), past = days.filter((d) => d.date < today);
  const view = ui.spClinView || "list";
  const docs = [];
  (shared.courses || []).filter((c) => spCourseKind(c) === "clinical").forEach((c) => (c.items || []).filter((i) => matchesSection(i.section)).forEach((it) => docs.push({ c, it })));
  const total = NUR_SKILLS.reduce((a, x) => a + x.items.length, 0);
  const st = { done: 0, practiced: 0, again: 0 };
  NUR_SKILLS.forEach((g) => g.items.forEach((_, i) => { const s = spSkillState(nurSkillId(g.g, i)).s; if (st[s] !== undefined) st[s]++; }));
  const hospitals = [...new Set(days.map((d) => d.hospital).concat(rots.map((r) => r.hospital)).filter(Boolean))];
  const depts = [...new Set(days.map((d) => d.dept).concat(rots.map((r) => r.dept)).filter(Boolean))];
  const scope = admin ? `<select data-sec class="sirb-input text-xs" aria-label="الشعبة">${getAdminScopeOptionsHTML()}</select>` : "";
  // calendar
  const m0 = ui.spClinMonth ? new Date(ui.spClinMonth) : new Date(); m0.setDate(1); m0.setHours(0, 0, 0, 0);
  const dim = new Date(m0.getFullYear(), m0.getMonth() + 1, 0).getDate(), lead = m0.getDay();
  const rotDays = new Set(rots.flatMap(spRotDays));
  const cal = Array.from({ length: lead }, () => '<span></span>').join("") + Array.from({ length: dim }, (_, i) => {
    const dt = new Date(m0.getFullYear(), m0.getMonth(), i + 1), key = spDayKey(dt.getTime());
    const on = days.filter((d) => d.date === key);
    const weekly = rotDays.has(dt.getDay());
    return `<span class="sp-cal-d ${on.length ? "sp-cal-on" : ""} ${weekly && !on.length ? "sp-cal-wk" : ""} ${key === today ? "sp-cal-today" : ""}" title="${on.map((d) => spEsc(d.hospital + (d.start ? " " + d.start : ""))).join(" • ")}">${i + 1}</span>`;
  }).join("");
  const dayRow = (d) => `
    <div class="sp-ev"><span class="sp-ev-ic" style="--c:#38bdf8">${spIcon("steth")}</span>
      <span class="flex-1 min-w-0"><span class="block text-xs font-black">${spEsc(d.hospital)}${d.dept ? " — " + spEsc(d.dept) : ""}</span>
      <span class="block text-[11px] text-muted">${formatArabicDate(d.date)}${d.start ? " • " + spEsc(d.start) + (d.end ? "–" + spEsc(d.end) : "") : ""} • ${spEsc(d.section || "الكل")}</span>
      ${d.notes ? `<span class="block text-[11px] mt-1 leading-5">${spEsc(d.notes)}</span>` : ""}</span>
      ${admin && canManageSection(d.section) ? `<button onclick="spClinDel('day','',${nurJ(d.id)})" class="text-rose-400 text-xs px-1" aria-label="حذف"><i class="fa-solid fa-trash"></i></button>` : ""}</div>`;
  const skillBtn = (id, s, cur, l) => `<button onclick="spSkillSet(${nurJ(id)},'${cur === s ? "none" : s}')" class="sp-sk ${cur === s ? "sp-sk-" + s : ""}" aria-pressed="${cur === s}">${l}</button>`;
  return `
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div class="flex items-center gap-3">
        <button onclick="navigateTo('courses', null)" class="w-10 h-10 rounded-xl bg-card border border-theme flex items-center justify-center hover:border-emerald-500" aria-label="رجوع للمقررات"><i class="fa-solid fa-arrow-right"></i></button>
        <div><div class="text-xs font-extrabold text-sky-400">تدريب سريري • مرتبط بمقرراتك وجدولك</div><h2 class="text-xl font-black">التدريب السريري</h2></div>
      </div>
      <button onclick="ui.spHubTab='planner';navigateTo('sp-hub')" class="px-4 py-2.5 rounded-xl bg-soft border border-theme text-xs font-extrabold">${spIcon("plan")} أضف للمخطط</button>
    </div>
    <section class="grid grid-cols-2 lg:grid-cols-4 gap-3">
      <div class="sp-kpi"><span class="sp-ibox">${spIcon("plan")}</span><span><span class="block font-black text-base">${upcoming[0] ? spWhen(new Date(upcoming[0].date + "T" + (upcoming[0].start || "07:00")).getTime()) : "—"}</span><span class="block text-[11px] text-muted font-bold">التدريب الجاي</span></span></div>
      <div class="sp-kpi"><span class="sp-ibox">${spIcon("steth")}</span><span><span class="block font-black text-sm">${spEsc(hospitals.slice(0, 2).join("، ") || "—")}</span><span class="block text-[11px] text-muted font-bold">المستشفى / الموقع</span></span></div>
      <div class="sp-kpi"><span class="sp-ibox">${spIcon("book")}</span><span><span class="block font-black text-sm">${spEsc(depts.slice(0, 2).join("، ") || "—")}</span><span class="block text-[11px] text-muted font-bold">القسم / الدورة</span></span></div>
      <div class="sp-kpi"><span class="sp-ibox">${spIcon("trophy")}</span><span><span class="block font-black text-base tabular-nums">${st.done}/${total}</span><span class="block text-[11px] text-muted font-bold">مهارات متقنة</span></span></div>
    </section>
    ${spClinTools()}
    <section class="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div class="lg:col-span-7 bg-card border border-theme rounded-3xl p-5 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h3 class="font-black text-base flex items-center gap-2">${spIcon("plan", "text-sky-400")} جدول التدريب</h3>
          <div class="flex gap-1.5">${[["list", "قائمة"], ["cal", "تقويم"]].map(([k, l]) => `<button onclick="spClinView('${k}')" class="sp-chip ${view === k ? "sp-chip-on" : ""}">${l}</button>`).join("")}</div>
        </div>
        ${view === "cal" ? `
          <div class="flex items-center justify-between"><button onclick="spClinMonth(1)" class="sp-chip" aria-label="الشهر التالي"><i class="fa-solid fa-chevron-right"></i></button>
            <b class="text-sm">${m0.toLocaleDateString(spDateLoc(), { month: "long", year: "numeric" })}</b>
            <button onclick="spClinMonth(-1)" class="sp-chip" aria-label="الشهر السابق"><i class="fa-solid fa-chevron-left"></i></button></div>
          <div class="sp-cal">${SP_JS_DAYS.map((d) => `<span class="sp-cal-h">${d.replace("ال", "").slice(0, 3)}</span>`).join("")}${cal}</div>
          <div class="flex gap-3 text-[10px] text-muted"><span><span class="sp-cal-dot" style="background:#38bdf8"></span> يوم تدريب</span>${rotDays.size ? '<span><span class="sp-cal-dot" style="background:rgb(var(--nur-e400) / .35)"></span> دورة أسبوعية</span>' : ""}</div>` : `
          ${upcoming.length ? `<div class="space-y-2">${upcoming.map(dayRow).join("")}</div>` : ""}
          ${rots.length ? `<div class="text-[11px] font-black text-amber-400 pt-1">الدورات الأسبوعية</div><div class="space-y-2">${rots.map((r) => `<div class="sp-ev"><span class="sp-ev-ic" style="--c:rgb(var(--nur-e400))">${spIcon("steth")}</span><span class="flex-1 min-w-0"><span class="block text-xs font-black">${spEsc(r.hospital)}${r.dept ? " — " + spEsc(r.dept) : ""}</span><span class="block text-[11px] text-muted">${spEsc(r.days || "")}${r.time ? " • " + spEsc(r.time) : ""} • ${spEsc(r.section || "الكل")}</span>${r.notes ? `<span class="block text-[11px] mt-1">${spEsc(r.notes)}</span>` : ""}</span>${admin ? `<button onclick="nurDelRotation(${nurJ(r.id)})" class="text-rose-400 text-xs px-1" aria-label="حذف"><i class="fa-solid fa-trash"></i></button>` : ""}</div>`).join("")}</div>` : ""}
          ${!upcoming.length && !rots.length ? `<div class="sp-empty">${spEmptyArt("steth")}<div class="text-xs font-black mt-1">لم يُجدول التدريب لشعبتك بعد</div></div>` : ""}
          ${past.length ? `<details><summary class="text-[11px] font-black text-muted cursor-pointer">أيام سابقة (${past.length})</summary><div class="space-y-2 mt-2">${past.slice(-10).reverse().map(dayRow).join("")}</div></details>` : ""}`}
        ${admin ? `
          <form onsubmit="spClinAdmin('day',event)" class="space-y-2 pt-3 border-t border-theme">
            <div class="text-[11px] font-black text-amber-400"><i class="fa-solid fa-crown ml-1"></i> إضافة يوم تدريب (للإدارة)</div>
            ${scope}
            <div class="grid grid-cols-3 gap-2"><input id="sp-cl-date" type="date" required class="sirb-input text-xs" aria-label="التاريخ"><input id="sp-cl-s" type="time" class="sirb-input text-xs" aria-label="بداية المناوبة"><input id="sp-cl-e" type="time" class="sirb-input text-xs" aria-label="نهاية المناوبة"></div>
            <div class="grid grid-cols-2 gap-2"><input id="sp-cl-h" required maxlength="80" class="sirb-input text-xs" placeholder="المستشفى / الموقع"><input id="sp-cl-d" maxlength="60" class="sirb-input text-xs" placeholder="القسم / الدورة"></div>
            <input id="sp-cl-n" maxlength="200" class="sirb-input text-xs" placeholder="تعليمات (الزي، نقطة التجمع...)">
            <button type="submit" class="btn-primary w-full justify-center text-xs py-2.5"><i class="fa-solid fa-plus"></i> إضافة</button>
          </form>
          <form onsubmit="nurAddRotation(event)" class="space-y-2 pt-3 border-t border-theme">
            <div class="text-[11px] font-black text-amber-400"><i class="fa-solid fa-crown ml-1"></i> إضافة دورة أسبوعية (للإدارة)</div>
            ${isFounder() ? `<select id="nur-rot-sec" class="sirb-input text-xs" aria-label="الشعبة">${["الكل", ...ALL_SECTIONS].map((x) => `<option>${x}</option>`).join("")}</select>` : ""}
            <div class="grid grid-cols-2 gap-2"><input id="nur-rot-h" required maxlength="80" class="sirb-input text-xs" placeholder="المستشفى"><input id="nur-rot-d" maxlength="60" class="sirb-input text-xs" placeholder="القسم (مثال: الباطنة)"></div>
            <div class="grid grid-cols-2 gap-2"><input id="nur-rot-days" maxlength="60" class="sirb-input text-xs" placeholder="الأيام (مثال: الأحد والثلاثاء)"><input id="nur-rot-t" maxlength="40" class="sirb-input text-xs" placeholder="الوقت"></div>
            <input id="nur-rot-n" maxlength="160" class="sirb-input text-xs" placeholder="ملاحظات (الزي، نقطة التجمع...)">
            <button type="submit" class="w-full py-2.5 rounded-xl bg-soft border border-theme text-xs font-extrabold"><i class="fa-solid fa-plus"></i> إضافة الدورة</button>
          </form>` : ""}
      </div>
      <div class="lg:col-span-5 space-y-5">
        ${(cfg.ann.length || admin) ? `<div class="bg-card border border-theme rounded-3xl p-5 space-y-2.5">
          <h3 class="font-black text-sm flex items-center gap-2">${spIcon("bell", "text-amber-400")} إعلانات التدريب</h3>
          ${cfg.ann.map((a) => `<div class="p-3 rounded-2xl bg-soft border border-theme text-xs leading-6"><div class="flex justify-between gap-2"><span>${spEsc(a.t)}</span>${admin && canManageSection(a.sec) ? `<button onclick="spClinDel('ann',${nurJ(a.sec)},${nurJ(a.id)})" class="text-rose-400" aria-label="حذف"><i class="fa-solid fa-trash text-[11px]"></i></button>` : ""}</div><div class="text-[10px] text-muted mt-1">${spEsc(a.sec)} • ${new Date(a.at).toLocaleDateString(spDateLoc(), { day: "numeric", month: "short" })}</div></div>`).join("") || '<p class="text-[11px] text-muted">ما فيه إعلانات.</p>'}
          ${admin ? `<form onsubmit="spClinAdmin('ann',event)" class="flex gap-2">${scope.replace("data-sec", 'data-sec style="max-width:120px"')}<input id="sp-cl-ann" maxlength="300" class="sirb-input text-xs" placeholder="إعلان قصير"><button class="px-3 rounded-xl bg-soft border border-theme text-xs font-extrabold shrink-0">نشر</button></form>` : ""}
        </div>` : ""}
        ${(cfg.req.length || admin) ? `<div class="bg-card border border-theme rounded-3xl p-5 space-y-2.5">
          <h3 class="font-black text-sm flex items-center gap-2">${spIcon("task", "text-emerald-400")} متطلبات التدريب</h3>
          ${cfg.req.map((r) => `<div class="flex items-center gap-2 text-xs font-bold"><i class="fa-solid fa-circle-check text-emerald-400"></i><span class="flex-1">${spEsc(r.t)}</span>${admin && canManageSection(r.sec) ? `<button onclick="spClinDel('req',${nurJ(r.sec)},${nurJ(r.id)})" class="text-rose-400" aria-label="حذف"><i class="fa-solid fa-trash text-[11px]"></i></button>` : ""}</div>`).join("") || '<p class="text-[11px] text-muted">لم تُضف متطلبات بعد.</p>'}
          ${admin ? `<form onsubmit="spClinAdmin('req',event)" class="flex gap-2">${scope.replace("data-sec", 'data-sec style="max-width:120px"')}<input id="sp-cl-req" maxlength="120" class="sirb-input text-xs" placeholder="مثال: الزي الرسمي + البطاقة"><button class="px-3 rounded-xl bg-soft border border-theme text-xs font-extrabold shrink-0">إضافة</button></form>` : ""}
        </div>` : ""}
        ${(cfg.sup.length || admin) ? `<div class="bg-card border border-theme rounded-3xl p-5 space-y-2.5">
          <h3 class="font-black text-sm flex items-center gap-2">${spIcon("steth", "text-sky-400")} المشرف السريري</h3>
          ${cfg.sup.map((s) => `<div class="p-3 rounded-2xl bg-soft border border-theme text-xs"><b>${spEsc(s.name)}</b>${s.role ? " — " + spEsc(s.role) : ""}${s.contact ? `<div class="text-[11px] text-muted mt-1" dir="ltr">${spEsc(s.contact)}</div>` : ""}<div class="text-[10px] text-muted mt-1">${spEsc(s.sec)}</div></div>`).join("") || '<p class="text-[11px] text-muted">لم تُضف معلومات المشرف.</p>'}
          ${admin ? `<form onsubmit="spClinAdmin('sup',event)" class="space-y-2">${scope}<input id="sp-cl-sn" maxlength="60" class="sirb-input text-xs" placeholder="اسم المشرف"><div class="grid grid-cols-2 gap-2"><input id="sp-cl-sr" maxlength="60" class="sirb-input text-xs" placeholder="المسمى"><input id="sp-cl-sc" maxlength="60" class="sirb-input text-xs" placeholder="تواصل (اختياري)"></div><button class="w-full py-2 rounded-xl bg-soft border border-theme text-xs font-extrabold">حفظ معلومات المشرف</button></form>` : ""}
        </div>` : ""}
        ${docs.length ? `<div class="bg-card border border-theme rounded-3xl p-5 space-y-2.5">
          <h3 class="font-black text-sm flex items-center gap-2">${spIcon("book", "text-amber-400")} ملفات التدريب</h3>
          ${docs.slice(0, 12).map(({ c, it }) => `<button onclick="${it.type === "video" ? "openVideoModal" : "openCourseFile"}(${nurJ(c.id).replace(/&quot;/g, "'")},${nurJ(it.id).replace(/&quot;/g, "'")})" class="sp-ev w-full text-right"><span class="sp-ev-ic" style="--c:rgb(var(--sp-gold))">${spIcon("book")}</span><span class="flex-1 min-w-0"><span class="block text-xs font-black truncate">${spEsc(it.title)}</span><span class="block text-[11px] text-muted">${spEsc(c.code)}</span></span></button>`).join("")}
        </div>` : ""}
        <div class="bg-card border border-theme rounded-3xl p-5 space-y-3">
          <h3 class="font-black text-sm flex items-center gap-2"><i class="fa-solid fa-heart-pulse text-rose-400"></i> مرجع سريع</h3>
          <div class="grid grid-cols-2 gap-2 text-xs">
            ${NUR_DECKS.normals.cards.slice(0, 6).map((c) => `<div class="p-2.5 rounded-xl bg-soft border border-theme"><div class="text-[11px] text-muted font-bold">${c[0]}</div><div class="font-black mt-0.5">${c[1]}</div></div>`).join("")}
          </div>
          <p class="text-[11px] text-muted">قيم تقريبية للبالغين — اتبع المرجع المعتمد في مقررك وسياسة المستشفى.</p>
          <button onclick="ui.nurStudyTab='cards';ui.nurDeck='normals';navigateTo('study')" class="w-full py-2.5 rounded-xl bg-soft border border-theme text-xs font-extrabold">كل القيم كبطاقات مراجعة <i class="fa-solid fa-arrow-left mr-1"></i></button>
        </div>
      </div>
    </section>
    <section class="bg-card border border-theme rounded-3xl p-5 space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <h3 class="font-black text-base flex items-center gap-2">${spIcon("steth", "text-emerald-400")} قائمة المهارات السريرية</h3>
        <div class="flex gap-2 text-[11px] font-black"><span class="sp-sk sp-sk-done">أتقنتها ${st.done}</span><span class="sp-sk sp-sk-practiced">مارستها ${st.practiced}</span><span class="sp-sk sp-sk-again">تحتاج تدريب ${st.again}</span></div>
      </div>
      <div class="sp-bar" style="height:10px"><i style="width:${total ? st.done / total * 100 : 0}%"></i></div>
      <p class="text-[11px] text-muted">أنت تحدد حالة كل مهارة بنفسك، وما تتحول لـ«أتقنتها» إلا إذا اخترتها. «أتقنتها» تنحفظ في نفس سجل مهاراتك السابق.</p>
      ${NUR_SKILLS.map((g) => `<div class="space-y-1.5"><div class="text-xs font-black text-amber-400 pt-1">${g.g}</div>
        ${g.items.map((it, i) => { const id = nurSkillId(g.g, i), s = spSkillState(id); return `
          <div class="sp-skill"><span class="flex-1 text-xs font-extrabold">${it}${s.at ? `<span class="block text-[10px] text-muted font-bold mt-0.5">${s.s === "done" ? "أتقنتها" : s.s === "practiced" ? "مارستها" : "تحتاج تدريب"} • ${formatArabicDate(s.at)}</span>` : ""}</span>
            <span class="flex gap-1">${skillBtn(id, "practiced", s.s, "مارستها")}${skillBtn(id, "again", s.s, "تحتاج تدريب")}${skillBtn(id, "done", s.s, "أتقنتها")}</span></div>`; }).join("")}</div>`).join("")}
    </section>`;
}
SP_VIEWS["course:sp-clinical"] = { title: () => "مقرراتي", html: spClinicalHTML };
SP_VIEWS.clinical = SP_VIEWS["course:sp-clinical"];   // a restored/old "clinical" route shows the same collection
SP_AFTER.push((main) => { try { spCoursesGridEnhance(main); } catch (e) { console.warn("sp courses", e); } });
// courses nav stays highlighted while inside the clinical collection
SP_AFTER.push(() => { if (ui.page === "courses" || ui.page === "clinical") document.querySelectorAll(".nav-item").forEach((b) => b.classList.toggle("active", b.dataset.page === "courses")); });

// ---------- clinical training lives only inside My Courses ----------
// The old sidebar item stays in the markup (hidden by CSS) and its route opens the collection,
// so old links, the feature tour and the "افتح السريري" button all land in the same place.
(function () {
  if (typeof navigateTo !== "function" || navigateTo.__spClin) return;
  const base = navigateTo;
  navigateTo = function (page, courseId) {
    if (page === "clinical") return base.call(this, "courses", "sp-clinical");
    return base.apply(this, arguments);
  };
  navigateTo.__spClin = true;
})();
