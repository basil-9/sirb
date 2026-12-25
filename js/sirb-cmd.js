// ============================================================================
// SIRB command center (مركز التحكم) — one page that answers "what do I do now?".
// It stores nothing: exams, assignments, tasks, lectures, clinical days, study
// plans, notices and course progress are read live from their own records
// (spFeed, nvCounts, csInfo) and every button calls the feature that owns them.
// ============================================================================
ui.ccDay = null; ui.ccKind = "all";
const CC_DAY = 864e5, CC_K = { exam: ["اختبار", "exam", "#F2B65A", "#85590F"], assign: ["أسايمنت", "task", "#FF8296", "#C22747"], task: ["مهمة", "task", "#B9A6FF", "#5B37C9"], clinic: ["سريري", "nurse", "#4FDDF7", "#0B6A8C"], plan: ["خطة مذاكرة", "cal", "#7DB8FF", "#1557D6"], lec: ["محاضرة", "book", "#6FE3B5", "#0E6B4B"], read: ["محتوى", "file", "#7DB8FF", "#1557D6"] };
const ccCol = (k) => `--k:${CC_K[k][2]};--kl:${CC_K[k][3]}`, cc0 = (t) => new Date(t).setHours(0, 0, 0, 0);

// ---------- smart order: how close, how important, and why (shown to the student) ----------
function ccPriorities() {
  const now = Date.now(), out = [], close = (ts) => { const h = (ts - now) / 36e5; return h < 0 ? (h > -24 * 14 ? 100 : 55) : h < 24 ? 95 : h < 72 ? 80 : h < 168 ? 60 : h < 336 ? 40 : 18; };
  spFeed(now - 60 * CC_DAY, now + 30 * CC_DAY).forEach((e) => {
    if (e.done || (e.ts < now && e.k !== "assign" && e.k !== "task")) return; let s = close(e.ts), r = "";
    if (e.k === "exam") { const x = (shared.exams || []).find((y) => y.id === e.id) || {}; s += x.kind === "فاينل" ? 14 : x.kind === "ميد" ? 9 : 5; const c = (shared.courses || []).find((y) => y.code === e.course), f = c && csInfo(c); if (f && f.left && s > 45) { s += Math.round(6 * f.left / f.n); r = `<span>باقي عليك</span> <b data-i18n-skip>${f.left}</b> <span>من محتوى المقرر</span>`; } out.push({ e, s, r, c }); }
    else if (e.k === "clinic") { if (e.ts - now < 7 * CC_DAY) out.push({ e, s: s + 2, r }); }
    else if (e.k === "plan") { if (e.ts - now < 2 * CC_DAY) out.push({ e, s: s - 22, r }); }
    else out.push({ e, s: s + (e.k === "assign" ? 3 : 0), r });
  });
  return out.sort((a, b) => b.s - a.s || a.e.ts - b.e.ts);
}
function ccLevel(s) { return s >= 80 ? ["now", "عاجل"] : s >= 55 ? ["soon", "قريب"] : ["later", "لاحقاً"]; }
function ccTick(e) { return e.k === "assign" ? `toggleAssignmentSubmitted(${nurJ(e.id)})` : e.k === "task" ? `toggleStudentTaskDone(${nurJ(e.id)})` : e.k === "plan" ? `spPlanToggle(${nurJ(e.id)})` : ""; }
function ccPrio(P, n) {
  const top = P.slice(0, n || 5);
  const row = ({ e, s, r, c }, i) => { const L = ccLevel(s), t = ccTick(e), K = CC_K[e.k];
    return `<li class="cc-p ${L[0]}" style="${ccCol(e.k)};--d:${i * 60}ms"><span class="cc-n" data-i18n-skip>${i + 1}</span><button type="button" class="hm-main" onclick="${e.go.replace(/"/g, "&quot;")}"><span class="cc-tags"><em class="lv">${L[1]}</em><em class="kd">${nvIcon(K[1])}<span>${K[0]}</span></em><em class="cc-c" data-i18n-skip>${spEsc(e.course || "")}</em></span><b>${hmTxt(e.t)}</b><small><span>${hmLeft(e.ts)}</span>${r ? `<span class="cc-r">${r}</span>` : ""}</small></button>
      ${t ? `<button type="button" class="hm-tick" onclick="${t.replace(/"/g, "&quot;")}" aria-label="تحديد كمنجزة"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 12.5 4 4 8-9"/></svg></button>` : c ? `<button type="button" class="cc-go" data-cs-open="${spEsc(c.id)}"><span>ذاكر</span></button>` : ""}</li>`; };
  return `<section class="cc-prio bg-card border border-theme rounded-3xl p-5"><div class="hm-h"><h3>${nvIcon("target")} ابدأ من هنا</h3><details class="cc-why"><summary>كيف ترتبت؟</summary><p>الأقرب موعداً أولاً، والمتأخر فوق الكل. بعدها نوع الاختبار (النهائي ثم الميد ثم الكويز)، وكم باقي عليك من محتوى المقرر.</p></details></div>
    ${top.length ? `<ol>${top.map(row).join("")}</ol>` : `<div class="sp-empty">${spEmptyArt("target")}<div class="text-sm font-black mt-1">كل شي تحت السيطرة</div><div class="text-xs text-muted">ما عليك مواعيد خلال 30 يوم</div></div>`}</section>`;
}

// ---------- radar: every coming date on a tilted orbit, nearer to the centre = sooner ----------
function ccRadar(P) {
  const now = Date.now(), pts = P.filter((p) => p.e.ts - now < 14 * CC_DAY).slice(0, 8), R = [["اليوم", 27], ["3 أيام", 52], ["أسبوع", 76], ["أسبوعين", 100]];
  const rad = (ts) => { const d = Math.max(0, (ts - now) / CC_DAY); return d <= 1 ? 17 + 10 * d : d <= 3 ? 27 + 25 * (d - 1) / 2 : d <= 7 ? 52 + 24 * (d - 3) / 4 : 76 + 24 * (d - 7) / 7; };
  const urgent = P.filter((p) => p.s >= 80).length;
  return `<section class="cc-top" style="background:var(--hero-bg)"><span class="hm-aur" aria-hidden="true"><i></i><i></i><i></i></span>
    <div class="cc-say"><span class="cc-date" data-i18n-skip>${spEsc(new Date().toLocaleDateString(spDateLoc(), { weekday: "long", day: "numeric", month: "long" }))}</span><h1>${urgent ? (urgent === 1 ? "<span>عندك شي واحد يحتاجك الآن</span>" : urgent === 2 ? "<span>عندك شيئين تحتاجك الآن</span>" : `<b data-i18n-skip>${urgent}</b> <span>${urgent < 11 ? "أشياء تحتاجك الآن" : "شي يحتاجك الآن"}</span>`) : "<span>وضعك ممتاز، ما فيه شي عاجل</span>"}</h1>
      ${P[0] ? `<button type="button" class="cc-next" onclick="${P[0].e.go.replace(/"/g, "&quot;")}" style="${ccCol(P[0].e.k)}">${nvIcon(CC_K[P[0].e.k][1])}<span class="min-w-0"><small>الأهم الآن</small><b>${hmTxt(P[0].e.t)}</b><small>${hmLeft(P[0].e.ts)}</small></span></button>` : `<button type="button" class="cc-next" data-nv="study:grove" style="${ccCol("lec")}">${nvIcon("tree")}<span><b>ابدأ جلسة تركيز</b><small>وقت مناسب للمراجعة</small></span></button>`}</div>
    <div class="cc-rad" role="group" aria-label="رادار المواعيد خلال أسبوعين"><div class="cc-pl"><span class="cc-sw" aria-hidden="true"></span>${R.map(([l, r]) => `<i class="cc-or" style="--r:${r}"><em>${l}</em></i>`).join("")}<span class="cc-core" aria-hidden="true">${HM_LOGO}</span>
      ${pts.map((p, i) => { let g = (i * 137.5 + 40) % 360; if (g > 55 && g < 125) g += g < 90 ? -40 : 40; const a = g * Math.PI / 180, r = rad(p.e.ts) / 2; return `<button type="button" class="cc-pt ${ccLevel(p.s)[0]}" style="left:${(50 + Math.cos(a) * r).toFixed(1)}%;top:${(50 + Math.sin(a) * r).toFixed(1)}%;${ccCol(p.e.k)};--d:${i * 90}ms" onclick="${p.e.go.replace(/"/g, "&quot;")}" title="${spEsc(p.e.t)}" aria-label="${spEsc(p.e.t)}"><span>${nvIcon(CC_K[p.e.k][1])}</span></button>`; }).join("")}</div></div></section>`;
}

// ---------- pinned dates, timeline, day view ----------
function ccDates() {
  const now = Date.now(), L = spFeed(now, now + 60 * CC_DAY).filter((e) => e.k === "clinic" || (e.k === "exam" && ((shared.exams || []).find((x) => x.id === e.id) || {}).kind !== "كويز")).slice(0, 4); if (!L.length) return "";
  return `<section class="cc-dates" aria-label="المواعيد المهمة"><h3 class="cc-h">${nvIcon("star")} المواعيد المهمة</h3><div>${L.map((e) => { const n = Math.round((cc0(e.ts) - cc0(now)) / CC_DAY); return `<button type="button" style="${ccCol(e.k)}" onclick="${e.go}"><strong>${n ? `<b data-i18n-skip>${n}</b><small>${n > 2 && n < 11 ? "أيام" : "يوم"}</small>` : "<b class=\"t\">اليوم</b>"}</strong><span class="min-w-0"><b>${hmTxt(e.t)}</b><small data-i18n-skip>${spEsc(new Date(e.ts).toLocaleDateString(spDateLoc(), { weekday: "short", day: "numeric", month: "short" }))}</small></span></button>`; }).join("")}</div></section>`;
}
function ccDayItems(d0) {
  const day = SP_JS_DAYS[new Date(d0).getDay()], ls = WEEK_DAYS.includes(day) ? spLecturesOf(day).map((x) => ({ k: "lec", id: x.w.id, ts: d0 + x.s * 6e4, end: d0 + x.e * 6e4, t: x.w.title || x.w.courseCode, course: x.w.courseCode, room: x.w.room, go: `nurOpenMissed(${nurJ(x.w.id)})` })) : [];
  return ls.concat(spFeed(d0, d0 + CC_DAY - 1)).sort((a, b) => a.ts - b.ts);
}
function ccTimeline() {
  const t0 = cc0(Date.now()), sel = ui.ccDay && ui.ccDay >= t0 && ui.ccDay < t0 + 14 * CC_DAY ? ui.ccDay : t0, kind = ui.ccKind, days = [], ok = (e) => kind === "all" || e.k === kind;
  for (let i = 0; i < 14; i++) { const d = new Date(t0); d.setDate(d.getDate() + i); const ts = d.getTime(); days.push({ ts, L: ccDayItems(ts).filter(ok) }); }
  const cur = days.find((d) => cc0(d.ts) === cc0(sel)) || days[0], now = Date.now(), tm = (ts) => new Date(ts).toLocaleTimeString(spLang() === "en" ? "en-US" : "ar-SA-u-nu-latn", { hour: "numeric", minute: "2-digit" });
  return `<section class="cc-tl bg-card border border-theme rounded-3xl p-5"><div class="hm-h"><h3>${nvIcon("clock")} خطك الزمني</h3><small>14 يوم قادمة</small></div>
    <div class="cc-fl" role="group" aria-label="نوع الموعد">${[["all", "الكل"], ["exam", "اختبارات"], ["assign", "أسايمنتات"], ["task", "مهام"], ["lec", "محاضرات"], ["clinic", "سريري"], ["plan", "خطط"]].map(([k, l]) => `<button type="button" class="sp-chip ${kind === k ? "sp-chip-on" : ""}" aria-pressed="${kind === k}" onclick="ccSet('ccKind','${k}')">${l}</button>`).join("")}</div>
    <div class="cc-days" role="group" aria-label="الأيام">${days.map((d) => { const on = d === cur, D = new Date(d.ts), ev = d.L.filter((e) => e.k !== "lec" || kind === "lec"); return `<button type="button" class="${on ? "on" : ""} ${ev.some((e) => e.k === "exam") ? "ex" : ""}" aria-pressed="${on}" onclick="ccSet('ccDay',${d.ts})"><small>${d.ts === t0 ? "اليوم" : SP_JS_DAYS[D.getDay()]}</small><b data-i18n-skip>${D.getDate()}</b><span aria-hidden="true">${ev.slice(0, 4).map((e) => `<i style="${ccCol(e.k)}"></i>`).join("")}</span></button>`; }).join("")}</div>
    <div class="cc-day"><h4><span>جدول</span> <span data-i18n-skip>${spEsc(new Date(cur.ts).toLocaleDateString(spDateLoc(), { weekday: "long", day: "numeric", month: "long" }))}</span></h4>${cur.L.length ? cur.L.map((e) => { const K = CC_K[e.k], past = (e.end || e.ts) < now, live = e.end && e.ts <= now && e.end > now; return `<button type="button" class="cc-ev ${past || e.done ? "past" : ""} ${live ? "live" : ""}" style="${ccCol(e.k)}" onclick="${e.go.replace(/"/g, "&quot;")}"><time data-i18n-skip>${tm(e.ts)}</time><i>${nvIcon(K[1])}</i><span class="min-w-0"><b>${hmTxt(e.t)}</b><small><span>${live ? "جارية الآن" : K[0]}</span>${e.room ? hmDot + hmTxt(e.room) : ""}${e.done ? hmDot + "<span>منجزة</span>" : ""}</small></span></button>`; }).join("") : `<p class="cc-none">${nvIcon("sun")}<span>ما فيه شي بهذا اليوم</span></p>`}</div></section>`;
}
function ccSet(k, v) { ui[k] = v; const s = document.querySelector("#main-content .cc-tl"); if (!s) return; const x = s.querySelector(".cc-days").scrollLeft, t = document.createElement("div"); t.innerHTML = ccTimeline(); const n = t.firstElementChild; s.replaceChildren(...n.childNodes); s.querySelector(".cc-days").scrollLeft = x; const f = s.querySelector(k === "ccDay" ? ".cc-days .on" : ".cc-fl .sp-chip-on"); if (f) f.focus({ preventScroll: true }); }

// ---------- unfinished lectures, course progress, notices ----------
function ccUnfinished() {
  const L = []; (shared.courses || []).forEach((c) => { const f = csInfo(c), x = f.exam ? (spExamTs(f.exam) - Date.now()) / CC_DAY : 99; f.items.forEach((i, k) => { const s = csState(i); if (s !== "done") L.push({ c, i, s, w: (s === "open" ? 0 : 40) + Math.min(x, 60) + k * .1 }); }); }); L.sort((a, b) => a.w - b.w);
  return `<section class="cc-un bg-card border border-theme rounded-3xl p-5"><div class="hm-h"><h3>${nvIcon("play")} ما كمّلتها بعد</h3><button type="button" class="hm-more" data-nv="courses"><span>كل المقررات</span></button></div>${L.length ? L.slice(0, 5).map(({ c, i, s }) => `<div class="hm-row" style="${csId(c).css}"><button type="button" class="cs-li" data-cs-go="${spEsc(c.id)}|${spEsc(i.id)}">${csMark(s)}<span class="cc-ut min-w-0"><b>${hmTxt(i.title)}</b><small data-i18n-skip>${spEsc(c.code)}</small></span>${nvIcon((CS_T[i.type] || ["file"])[0])}</button><button type="button" class="hm-tick" onclick="toggleItemCompleted(${nurJ(i.id)})" aria-label="تحديد كمكتمل"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 12.5 4 4 8-9"/></svg></button></div>`).join("") + (L.length > 5 ? `<p class="cc-rest"><span>وباقي</span> <b data-i18n-skip>${L.length - 5}</b></p>` : "") : `<div class="sp-empty">${spEmptyArt("book")}<div class="text-xs text-muted">كملت كل المحتوى المتاح</div></div>`}</section>`;
}
function ccHTML() {
  const P = ccPriorities();
  return `<div class="cc">${ccRadar(P)}<div class="cc-g">${ccPrio(P)}${ccTimeline()}</div>${ccDates()}</div>`;
}
SP_VIEWS.cmd = { title: () => "المواعيد", html: ccHTML };
NV_ICON_OF.cmd = "cmd";
(function () { const x = { k: "cmd", l: "مركز التحكم", ic: "cmd", w: "اولويات تايم لاين مواعيد command center timeline priorities" }; NV_MAP.splice(1, 0, x); NV_BY.cmd = x; })();
SP_AFTER.push((main) => {
  if (!ui.currentUser) { ui.ccDay = null; ui.ccKind = "all"; return; }
  const b = document.getElementById("nav-cmd-badge"); if (b) { const n = ccPriorities().filter((p) => p.s >= 80).length; b.textContent = n; b.classList.toggle("nv-zero", !n); b.classList.add("nv-hot"); }
  if (ui.page === "cmd" && main) { const d = main.querySelector(".cc-days .on"); if (d && d.parentElement.scrollWidth > d.parentElement.clientWidth && ui.ccDay) d.parentElement.scrollLeft = d.offsetLeft - d.parentElement.clientWidth / 2; }
});
