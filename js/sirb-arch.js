// ============================================================================
// SIRB structure — six sections, one place for every page.
//   الرئيسية · الدراسة · التقويم والمهام · المذاكرة والأدوات · مساحتي · الإدارة
// Routes, permissions and data stay exactly as they are: this file only decides
// where each existing page lives, and draws the section tabs, the breadcrumb,
// the way back and the settings page. Old links (cmd, sp-hub, card…) still open.
// ============================================================================
const AR_SEC = [
  { k: "home", l: "الرئيسية", b: "الرئيسية", ic: "home", s: ["home"] },
  { k: "edu", l: "الدراسة", b: "الدراسة", ic: "book", s: ["courses:all", "items:lec", "items:files", "plan", "courses:clinical"] },
  { k: "cal", l: "التقويم والمهام", b: "التقويم", ic: "cal", s: ["cmd", "exams", "exams:sch", "tasks", "hub:planner"] },
  { k: "tools", l: "المذاكرة والأدوات", b: "المذاكرة", ic: "brain", s: ["study:grove", "study:qbank", "study:cards", "study:favs", "hub:library"] },
  { k: "me", l: "مساحتي", b: "مساحتي", ic: "me", s: ["wallet:me", "card", "hub:analytics", "hub:goals", "hub:board", "settings"] },
  { k: "adm", l: "الإدارة", b: "الإدارة", ic: "crown", adm: 1, s: ["admin:requests", "admin:termCourses", "admin:content", "admin:exams", "admin:schedules", "admin:comms", "admin:leaders", "admin:cloud", "stats"] }
];
const AR = { pop: false, d: 0, k: "" }, AR_LEC = ["video", "slide"];
ui.arEx = ui.arEx || "list"; ui.arIt = ui.arIt || "lec";
(function () {
  const set = (k, o) => { const x = NV_BY[k]; if (x) Object.assign(x, o); }, add = (x) => { if (!NV_BY[x.k]) { NV_MAP.push(x); NV_BY[x.k] = x; } };
  NV_P.gear = '<circle class="f" cx="15" cy="7" r="2.3"/><circle class="f" cx="9" cy="12" r="2.3"/><circle class="f" cx="13" cy="17" r="2.3"/><path d="M4 7h8.700M17.300 7H20M4 12h2.700M11.300 12H20M4 17h6.700M15.300 17H20"/><circle cx="15" cy="7" r="2.3"/><circle cx="9" cy="12" r="2.3"/><circle cx="13" cy="17" r="2.3"/>'.replace(/(\.\d)00/g, "$1");
  add({ k: "exams:sch", l: "الجداول", ic: "plan", w: "جدول الاسبوع المحاضرات جدول الترم schedule timetable", go: () => { ui.arEx = "sch"; navigateTo("exams"); } });
  add({ k: "items:lec", l: "المحاضرات", ic: "play", w: "مقاطع سلايدات فيديو lectures videos slides", go: () => arItems("lec") });
  add({ k: "items:files", l: "ملفات المقررات", ic: "file", w: "ملخصات تجميعات ملفات files summaries", go: () => arItems("files") });
  add({ k: "settings", l: "الإعدادات", ic: "gear", w: "حساب مظهر لغة اشعارات خصوصية settings account", go: () => navigateTo("settings") });
  set("courses:all", { l: "مقرراتي", w: "مواد courses" }); set("cmd", { l: "المواعيد", ic: "cal", w: "مركز التحكم اولويات تايم لاين مواعيد تقويم calendar timeline priorities" });
  set("exams", { l: "الاختبارات", go: () => { ui.arEx = "list"; navigateTo("exams"); } }); ["exams:q", "exams:m", "exams:f"].forEach((k) => { const g = NV_BY[k] && NV_BY[k].go; if (g) NV_BY[k].go = () => { ui.arEx = "list"; g(); }; });
  set("wallet:me", { l: "نظرة عامة", ic: "me", w: "محفظة الطالب محفظتي مساحتي wallet overview" }); set("hub:analytics", { l: "إحصائياتي" });
  set("card", { go: () => wlGo("id"), w: "بطاقة الطالب انجازاتي مستوى جاهزية محفظتي card" });
  ["courses", "study", "sp-hub", "wallet", "wallet:courses", "wallet:id", "courses:theory", "admin", "exams:q", "exams:m", "exams:f"].forEach((k) => set(k, { in: 1 }));   // reached from inside a page: found by search, not listed twice in the menus
  HM_TOOLS.splice(0, HM_TOOLS.length, "study:grove", "study:qbank", "items:lec", "study:cards", "courses:clinical", "hub:planner", "study:favs", "items:files", "exams:sch", "plan", "hub:library", "hub:board", "hub:analytics", "hub:goals", "card");
})();
const arSec = (k) => AR_SEC.find((s) => s.k === k), arSubs = (s) => s.s.map((k) => NV_BY[k]).filter((x) => x && nvOk(x)), arOk = (s) => !s.adm || nvAdm();
// which entry is open right now
function arCur() {
  const p = ui.page;
  if (p === "clinical" || (p === "courses" && ui.selectedCourseId === "sp-clinical")) return "courses:clinical";
  if (p === "courses") return "courses:all"; if (p === "wallet") { const t = wlTab(); return t === "courses" ? "courses:all" : t === "id" ? "card" : "wallet:me"; }
  if (p === "items") return "items:" + ui.arIt; if (p === "exams") return ui.arEx === "sch" ? "exams:sch" : "exams"; if (p === "study") return "study:" + ui.nurStudyTab; if (p === "sp-hub") return "hub:" + (GM_ALIAS[ui.spHubTab] || ui.spHubTab || "analytics"); if (p === "admin") return "admin:" + ui.adminTab;
  return p;
}
const arOf = (k) => AR_SEC.find((s) => s.s.includes(k)) || AR_SEC[0];
function arGo(k) { const s = arSec(k); if (!s || !arOk(s)) return; const x = arSubs(s)[0]; if (x) nvGo(x.k); }
document.addEventListener("click", (e) => { const b = e.target.closest && e.target.closest("button[data-ar]"); if (b) arGo(b.dataset.ar); }, true);

// ---------- section tabs, breadcrumb and the way back ----------
const AR_SEG = { "courses:all": [["courses", "قائمة المقررات", "book"], ["wallet:courses", "محفظة المقررات", "wallet"]], card: [["wallet:id", "البطاقة", "card"], ["card:lv", "المستوى والمؤشرات", "gauge"]] };
NV_BY["card:lv"] = { k: "card:lv", l: "المستوى والمؤشرات", ic: "gauge", go: () => navigateTo("card") };
function arHead() {
  const main = document.getElementById("main-content"), hd = document.querySelector("header.sticky"); if (!main || !hd) return;
  let t = document.getElementById("ar-tabs"), c = document.getElementById("ar-crumb"), b = document.getElementById("ar-back");
  if (!t) { t = document.createElement("div"); t.id = "ar-tabs"; main.before(t); }
  if (!c) { c = document.createElement("button"); c.id = "ar-crumb"; c.type = "button"; document.getElementById("header-scope-pill").parentElement.prepend(c); }
  if (!b) { b = document.createElement("button"); b.id = "ar-back"; b.type = "button"; b.setAttribute("aria-label", "رجوع"); b.innerHTML = nvIcon("side"); b.onclick = arBack; hd.firstElementChild.prepend(b); }
  const on = !!ui.currentUser, k = arCur(), s = arOf(k), subs = arSubs(s), deep = ui.page === "courses" && ui.selectedCourseId && k === "courses:all", x = NV_BY[k];
  t.hidden = !on || s.k === "home" || s.k === "adm"; c.hidden = !on || s.k === "home"; b.hidden = !on || ui.page === "home"; document.documentElement.classList.toggle("ar-adm", on && nvAdm());
  if (!on) return;
  if (c.dataset.ar !== s.k) { c.dataset.ar = s.k; c.innerHTML = `<span>${s.l}</span>`; }
  if (!deep && s.k !== "home" && x && !(ui.page === "study" && ui.nurQuiz)) document.getElementById("page-title").textContent = x.l;
  const seg = deep ? null : AR_SEG[k], cur = ui.page === "wallet" ? "wallet:" + wlTab() : ui.page === "card" ? "card:lv" : "courses", n = nvCounts(), num = { exams: n.exams.length, tasks: n.due.length };
  const h = `<nav class="ar-tl" aria-label="${s.l}">${subs.map((y) => `<button type="button" data-nv="${y.k}" class="${y.k === k ? "on" : ""}" ${y.k === k ? 'aria-current="page"' : ""}>${nvIcon(y.ic)}<span>${y.l}</span>${num[y.k] ? `<em class="${y.k === "tasks" && n.hot ? "nv-hot" : ""}" data-i18n-skip>${num[y.k]}</em>` : ""}</button>`).join("")}</nav>${seg ? `<div class="ar-sg" role="group">${seg.map(([q, l, ic]) => `<button type="button" data-nv="${q}" class="${q === cur ? "on" : ""}" aria-pressed="${q === cur}">${nvIcon(ic)}<span>${l}</span></button>`).join("")}</div>` : ""}`;
  if (t.dataset.h !== h) { t.dataset.h = h; const l = t.querySelector(".ar-tl"), pos = l && t.dataset.s === s.k ? l.scrollLeft : null; t.dataset.s = s.k; t.innerHTML = h; const m = t.querySelector(".ar-tl"), o = m.querySelector(".on"); if (pos !== null) m.scrollLeft = pos; if (o) requestAnimationFrame(() => { const a = o.getBoundingClientRect(), z = m.getBoundingClientRect(); if (z.width && (a.left < z.left + 20 || a.right > z.right - 20)) m.scrollBy({ left: a.left + a.width / 2 - z.left - z.width / 2, behavior: ngCalm() || pos === null ? "auto" : "smooth" }); }); }
}

// ---------- the phone's own back button walks through the site instead of leaving it ----------
const AR_ST = ["page", "selectedCourseId", "courseTab", "spCourseFilter", "examFilter", "nurStudyTab", "spHubTab", "adminTab", "arEx", "arIt", "wlTab"];
const arSnap = () => { const o = {}; AR_ST.forEach((k) => { if (ui[k] !== undefined) o[k] = ui[k]; }); return o; }, arKey = () => arCur() + "|" + (ui.page === "wallet" ? wlTab() : ui.page) + "|" + (ui.selectedCourseId || "");
function arHist() {
  if (!ui.currentUser) { AR.k = ""; AR.d = 0; return; }
  const k = arKey(); if (k === AR.k) return; const first = !AR.k; AR.k = k; if (AR.pop) return;
  try { if (first) history.replaceState({ sirb: arSnap(), d: (AR.d = 0) }, ""); else history.pushState({ sirb: arSnap(), d: ++AR.d }, ""); } catch (e) {}
}
function arBack() { if (AR.d > 0) { try { history.back(); return; } catch (e) {} } const s = arOf(arCur()), f = arSubs(s)[0]; if (s.k !== "home" && f && f.k !== arCur()) nvGo(f.k); else navigateTo("home"); }
window.addEventListener("popstate", (e) => {
  const st = e.state && e.state.sirb; if (!st || !ui.currentUser) return;
  // an open window closes first; the page behind it stays
  const open = [...document.querySelectorAll('[id$="-modal"].fixed')].find((m) => !m.classList.contains("hidden") && m.getClientRects().length);
  if (open) { closeModal(open.id); try { history.pushState({ sirb: arSnap(), d: AR.d }, ""); } catch (x) {} return; }
  if (document.documentElement.classList.contains("fs-full") && typeof fsFull === "function") fsFull(false);
  AR.d = e.state.d || 0; AR.pop = true; try { AR_ST.forEach((k) => { ui[k] = k in st ? st[k] : k === "selectedCourseId" ? null : ui[k]; }); ui.nurQuiz = null; navigateTo(st.page, st.selectedCourseId === undefined ? null : st.selectedCourseId); } finally { AR.pop = false; }
});

// ---------- الدراسة: every lecture and file, across the courses ----------
function arItems(t) { ui.arIt = t; ui.arC = ui.arC && (shared.courses || []).some((c) => c.id === ui.arC) ? ui.arC : ""; ui.arQ = ""; navigateTo("items"); }
function arItemRows() {
  const lec = ui.arIt === "lec", q = nvNorm(ui.arQ || ""), pal = csPalette(); let n = 0;
  const h = (shared.courses || []).filter((c) => !ui.arC || c.id === ui.arC).map((c) => {
    const L = csInfo(c).items.filter((i) => AR_LEC.includes(i.type) === lec && (!q || nvNorm(i.title + " " + (i.meta || "") + " " + c.code).includes(q))); if (!L.length) return ""; n += L.length;
    return `<section class="ar-it bg-card border border-theme rounded-3xl p-4" style="${csId(c, pal).css}"><div class="hm-h"><h3><span class="cs-sym">${nvIcon(csId(c, pal).ic)}</span>${hmTxt(c.name)}</h3><button type="button" class="hm-more" data-cs-open="${spEsc(c.id)}"><span>افتح المقرر</span></button></div>${L.map((i) => `<div class="hm-row"><button type="button" class="cs-li" onclick="nurOpenItem(${nurJ(c.id).replace(/"/g, "&quot;")},${nurJ(i.id).replace(/"/g, "&quot;")})"><span class="nv-res-ic">${nvIcon((CS_T[i.type] || ["file"])[0])}</span><span class="cc-ut min-w-0"><b>${hmTxt(i.title)}</b><small><span>${(CS_T[i.type] || ["", "ملف"])[1]}</span>${i.meta ? hmDot + hmTxt(i.meta) : ""}</small></span></button><button type="button" class="hm-tick ${csState(i) === "done" ? "on" : ""}" onclick="toggleItemCompleted(${nurJ(i.id).replace(/"/g, "&quot;")})" aria-pressed="${csState(i) === "done"}" aria-label="تحديد كمكتمل"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 12.5 4 4 8-9"/></svg></button></div>`).join("")}</section>`;
  }).join("");
  return n ? h : `<div class="sp-empty bg-card border border-theme rounded-3xl p-8">${spEmptyArt("book")}<div class="text-sm font-black mt-1">${q || ui.arC ? "ما لقينا شي بهذا الاختيار" : lec ? "ما انرفعت محاضرات بعد" : "ما انرفعت ملفات بعد"}</div><div class="text-xs text-muted">${q || ui.arC ? "جرّب مقرر ثاني أو كلمة أقصر" : "أول ما يرفع الليدر شي يظهر هنا"}</div></div>`;
}
function arItemsHTML() {
  const cs = shared.courses || [];
  return `<div class="ar-items"><div class="ar-find"><label>${nvIcon("search")}<input type="search" value="${spEsc(ui.arQ || "")}" placeholder="${ui.arIt === "lec" ? "ابحث باسم المحاضرة" : "ابحث باسم الملف"}" aria-label="بحث" oninput="ui.arQ=this.value;arItemsPaint()"></label></div><div class="cc-fl" role="group" aria-label="المقرر">${[["", "الكل"]].concat(cs.map((c) => [c.id, c.code])).map(([id, l]) => `<button type="button" class="sp-chip ${(ui.arC || "") === id ? "sp-chip-on" : ""}" aria-pressed="${(ui.arC || "") === id}" ${id ? "data-i18n-skip" : ""} onclick="ui.arC='${spEsc(id)}';renderCurrentPage()">${spEsc(l)}</button>`).join("")}</div><div id="ar-list">${arItemRows()}</div></div>`;
}
function arItemsPaint() { const l = document.getElementById("ar-list"); if (l) l.innerHTML = arItemRows(); }
SP_VIEWS.items = { title: () => (ui.arIt === "lec" ? "المحاضرات" : "ملفات المقررات"), html: arItemsHTML };

// ---------- مساحتي: settings in one page ----------
function arRow(ic, t, d, act, extra) { return `<button type="button" class="ar-row ${extra || ""}" ${act}><span class="nv-res-ic">${nvIcon(ic)}</span><span class="min-w-0"><b>${t}</b>${d ? `<small>${d}</small>` : ""}</span>${nvIcon("side", "ar-ch")}</button>`; }
function arSettingsHTML() {
  const u = ui.currentUser, box = (t, h) => `<section class="ar-set"><h3>${t}</h3><div class="bg-card border border-theme rounded-3xl">${h}</div></section>`, th = TX_THEMES[nurCurrentSeason()] || TX_OLD[nurCurrentSeason()] || {}, dark = document.documentElement.dataset.theme !== "light";
  const np = typeof Notification === "undefined" ? "افتح الموقع من المتصفح أو أضفه للشاشة الرئيسية لتفعيلها" : Notification.permission === "granted" ? "مفعّلة على هذا الجهاز" : Notification.permission === "denied" ? "مقفلة من إعدادات المتصفح" : "تنبيهك بالإعلانات والمواعيد حتى والموقع مقفل", rem = Object.values(userProgress.examReminders || {}).filter(Boolean).length;
  return `<div class="ar-sets">
    ${box("الحساب", `<div class="ar-acc"><span class="wl-av" data-i18n-skip>${spEsc((u.name || "س").trim()[0])}</span><div class="min-w-0"><b data-i18n-skip>${spEsc(u.name)}</b><small>${spEsc(activeSection())}</small></div></div>${arRow("card", "بطاقتي", "عرض البطاقة وحفظها ومشاركتها", 'data-nv="wallet:id"')}${arRow("out", "تسجيل الخروج", "", 'data-nv="a:out"', "bad")}`)}
    ${box("الثيمات والمظهر", `${arRow("palette", "الثيمات وحجم الخط", (th.name || typeof th === "string") ? `<span>الثيم الحالي:</span> <span>${typeof th === "string" ? th : th.name}</span>` : "", 'data-nv="a:themes"')}${arRow("sun", "الوضع الفاتح والداكن", dark ? "الحالي: داكن" : "الحالي: فاتح", 'data-nv="a:mode"')}`)}
    ${box("تفضيلات الإشعارات", `${arRow("bell", "إشعارات الجوال", np, 'data-nv="a:push"')}${arRow("exam", "تذكيرات الاختبارات", rem ? `<span>مفعّلة على</span> <b data-i18n-skip>${rem}</b> <span>من اختباراتك</span>` : "فعّلها من زر التذكير على أي اختبار", 'data-nv="exams"')}`)}
    ${box("المساعدة", `${arRow("compass", "الجولة التعريفية", "شرح سريع لكل قسم", 'data-nv="a:tour"')}${arRow("gift", "وش الجديد؟", "", 'data-nv="a:new"')}${arRow("share", "مشاركة رابط الموقع", "", 'data-nv="a:share"')}`)}
    <div class="ar-wide">${spSettingsCardHTML()}</div></div>`;
}
SP_VIEWS.settings = { title: () => "الإعدادات", html: arSettingsHTML };

// ---------- each page keeps only what belongs to it (done in the same frame as the render) ----------
const arHide = (e) => { if (e) e.classList.add("ar-off"); };
function arTrim(main) {
  const kids = [...main.children], p = ui.page, has = (e, q) => !!e.querySelector(q);
  main.dataset.arp = p;
  if (p === "home") return;   // keep the full interactive quick workspace ("مساحتك التفاعلية السريعة") on Home
  if (p === "study") arHide(kids.find((s) => has(s, 'button[onclick^="nurSetStudyTab"]')));
  if (p === "sp-hub") arHide(kids.find((s) => has(s, 'button[onclick^="spHubTabSet"]')));
  if (p === "exams") { const sch = ui.arEx === "sch"; kids.forEach((s) => { const h = s.querySelector("h3, h2"), t = h ? h.textContent : "", isS = /جدول الترم|الجدول الأسبوعي/.test(t); if (isS !== sch) arHide(s); }); }
  if (p === "wallet" && wlTab() === "me") {   // the weekly streak card comes from the site's own home markup
    try { const t = document.createElement("template"); t.innerHTML = getHomeHTML(); const h = t.content.querySelector("[data-sb-hold]"), w = main.querySelector(".wl-p"); if (h && w && !w.querySelector("[data-sb-hold]")) { const d = document.createElement("div"); d.className = "ar-hold"; d.append(h); w.firstElementChild ? w.firstElementChild.append(d) : w.append(d); } } catch (e) {}
  }
  if (p === "tasks") arTasks(main);
  if (p === "courses" && !ui.selectedCourseId) {   // what is still open, right under the courses
    const q = kids[0] && kids[0].querySelector('button[onclick^="sbQuickStartFocus"]'); if (q) { const c = [...kids[0].children].find((x) => x.contains(q)); if (c) c.classList.add("cs-quick"); }
    if ((shared.courses || []).length && !main.querySelector(".cc-un")) { main.insertAdjacentHTML("beforeend", ccUnfinished()); const m = main.querySelector(".cc-un .hm-more"); if (m) { m.dataset.nv = "items:lec"; m.innerHTML = "<span>كل المحاضرات</span>"; } }
  }
}
// the new-task form folds, so the student's own tasks are what shows first
function arTasks(main) {
  const inp = main.querySelector('form, [id^="st-task"], [id*="task-title"]'), f = inp && inp.closest(".bg-card"); if (!f || f.closest("details")) return;
  const d = document.createElement("details"); d.className = "ar-fold bg-card border border-theme rounded-3xl"; d.open = !!AR.tf; d.innerHTML = `<summary>${nvIcon("task")}<b>إضافة مهمة جديدة</b>${nvIcon("chev", "nv-c")}</summary>`; d.ontoggle = () => { AR.tf = d.open; }; d.addEventListener("invalid", () => { d.open = true; }, true);
  const cls = [...f.classList].filter((c) => /col-span/.test(c)); f.replaceWith(d); d.classList.add(...cls); f.classList.remove("bg-card", "border", ...cls); d.append(f);
}
(function () {
  const base = renderCurrentPage;
  renderCurrentPage = function () { const r = base.apply(this, arguments), m = document.getElementById("main-content"); try { if (ui.currentUser && m) arTrim(m); arHead(); arHist(); } catch (e) { console.warn("sp structure", e); } return r; };
  const sh = renderAppShell; renderAppShell = function () { const r = sh.apply(this, arguments); if (!ui.currentUser) { try { arHead(); arHist(); } catch (e) {} } return r; };
})();
// the guided tour closes with the right address for reopening it
(function () { if (typeof nurTourRender !== "function") return; const b = nurTourRender; nurTourRender = function () { const r = b.apply(this, arguments); document.querySelectorAll("#nur-tour-modal span").forEach((e) => { const t = e.lastChild; if (t && t.nodeType === 3 && /تعيد فتح هذه الجولة/.test(t.data)) t.data = "تقدر تعيد فتح الجولة من «مساحتي» ثم «الإعدادات»"; }); return r; }; })();
SP_AFTER.push(() => { const u = ui.currentUser, e = document.getElementById("sidebar-subinfo"); if (u && e && u.unid && e.textContent.startsWith(u.unid + " • ")) e.textContent = e.textContent.slice(String(u.unid).length + 3); });
