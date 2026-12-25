// ============================================================================
// SIRB courses — premium cards, a shared-element transition into the course,
// and an organised lecture list. Works on the cards the app already renders:
// records, links, saving and the student's own order are used as they are.
// ============================================================================
Object.assign(NV_P, {
  pill: '<rect class="f" x="3" y="8.5" width="18" height="7" rx="3.5" transform="rotate(-40 12 12)"/><rect x="3" y="8.5" width="18" height="7" rx="3.5" transform="rotate(-40 12 12)"/><path d="m9.8 9.300 4.500 5.400"/>'.replace("9.300", "9.3").replace("4.500", "4.5"),
  heart: '<path class="f" d="M12 20S4 15.200 4 9.300A4.300 4.300 0 0 1 12 7a4.300 4.300 0 0 1 8 2.300C20 15.200 12 20 12 20z"/><path d="M12 20S4 15.200 4 9.300A4.300 4.300 0 0 1 12 7a4.300 4.300 0 0 1 8 2.300C20 15.200 12 20 12 20z"/><path d="M7 12.200h2.500l1.300-2.700 2 4.700 1.300-2H17"/>'.replace(/(\.\d)00/g, "$1"),
  aa: '<path d="M3 18 8 6l5 12M4.700 14h6.600"/><circle class="f" cx="17.500" cy="14.700" r="3.300"/><circle cx="17.500" cy="14.700" r="3.300"/><path d="M20.800 11.200V18"/>'.replace(/(\.\d)00/g, "$1"),
  flask: '<path class="f" d="M7 15h10l2 4.500H5z"/><path d="M9.500 3.500h5M10.500 3.500V9L5 18.500c-.6 1 .1 2 1.200 2h11.600c1.100 0 1.800-1 1.200-2L13.500 9V3.500M7.300 15h9.400"/>'.replace(/(\.\d)00/g, "$1"),
  baby: '<circle class="f" cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="8"/><path d="M9 11h.01M15 11h.01M9.500 15c1.500 1.200 3.500 1.200 5 0M10 4.200c0 1.500 1 2.300 2.300 2.300"/>'.replace(/(\.\d)00/g, "$1"),
  apple: '<path class="f" d="M12 8c-2-1.700-7-1-7 4 0 4.500 3 8.500 5 8.500 1 0 1.300-.5 2-.5s1 .5 2 .5c2 0 5-4 5-8.500 0-5-5-5.700-7-4z"/><path d="M12 8c-2-1.700-7-1-7 4 0 4.500 3 8.500 5 8.500 1 0 1.300-.5 2-.5s1 .5 2 .5c2 0 5-4 5-8.500 0-5-5-5.700-7-4zM12 8c0-2.500 1-4 3-4.500"/>'.replace(/(\.\d)00/g, "$1"),
  list: '<path d="M9 6h11M9 12h11M9 18h11"/><circle class="f" cx="4.500" cy="6" r="1.500"/><circle cx="4.500" cy="6" r="1"/><circle cx="4.500" cy="12" r="1"/><circle cx="4.500" cy="18" r="1"/>'.replace(/(\.\d)00/g, "$1"),
  clock: '<circle class="f" cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.500 2"/>'.replace(/(\.\d)00/g, "$1"),
  check: '<circle class="f" cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="8.500"/><path d="m8.200 12.300 2.600 2.600 5-5.600"/>'.replace(/(\.\d)00/g, "$1"),
  cmd: '<circle class="f" cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="4.300"/><path d="M12 12 18 6M12 1.800v2.500M12 19.700v2.500M1.800 12h2.500M19.700 12h2.500"/>'.replace(/(\.\d)00/g, "$1")
});
// ---------- identity: a stable colour pair and symbol for every course ----------
const CS_C = [["#1F5BE0", "#0A2468", "#7DB8FF", "#1557D6"], ["#0B8FA8", "#063A52", "#4FDDF7", "#0B6A8C"], ["#6A4BE0", "#261868", "#B9A6FF", "#5B37C9"], ["#A8742A", "#432A0F", "#E9CFA3", "#85590F"],
  ["#C8385E", "#4F1230", "#FF9BB0", "#B0234A"], ["#128560", "#073A2B", "#6FE3B5", "#0E6B4B"], ["#3C4FD0", "#141C60", "#A9B7FF", "#3445BE"], ["#9A3BA8", "#3D1449", "#EBA9F3", "#8B2A98"]];
const CS_I = [[/تشريح|فسيولوج|anatom/i, "heart"], [/أدوية|دواء|جرع|pharm/i, "pill"], [/مصطلح|لغة|إنجليز|term|english/i, "aa"], [/كيمي|مختبر|chem|lab/i, "flask"], [/أطفال|توليد|نساء|نمو|child|ped/i, "baby"], [/تغذي|nutri/i, "apple"], [/نفسي|تفكير|ذكاء|psych/i, "brain"], [/إحصاء|وبائ|بحث|stat/i, "stats"], [/قرآن|أسرة|قيم|أخلاق/i, "lib"], [/حرجة|طوارئ|crit|emerg/i, "heart"], [/قيادة|إدارة|lead/i, "crown"], [/تمريض|رعاية|صحي|nurs/i, "nurse"]];
function csHash(s) { let h = 7; for (const x of String(s)) h = (h * 31 + x.charCodeAt(0)) >>> 0; return h; }
function csPalette() {   // hash first, next free colour on a clash, so neighbours never share one
  const m = new Map(), used = new Set();
  (shared.courses || []).forEach((c) => { let k = csHash(c.code || c.id) % 8, n = 0; while (used.has(k) && n++ < 8) k = (k + 3) % 8; if (used.size >= 8) used.clear(); used.add(k); m.set(c.id, k); }); return m;
}
function csId(c, pal) { const k = c.id === "sp-clinical" ? 1 : (pal || csPalette()).get(c.id) || 0, p = CS_C[k], t = (c.name || "") + " " + (c.code || ""); return { p, ic: (CS_I.find((x) => x[0].test(t)) || [0, "book"])[1], css: `--c1:${p[0]};--c2:${p[1]};--ct:${p[2]};--cl:${p[3]}` }; }
function csArt(c, id) {
  const h = csHash(c.code || c.id), x = 40 + (h % 90), y = 10 + ((h >> 5) % 60), r = 34 + ((h >> 9) % 22); let s = "";
  for (let i = 0; i < 4; i++) s += `<circle cx="${x}" cy="${y}" r="${r + i * 24}" opacity="${(.34 - i * .07).toFixed(2)}"/>`;
  for (let i = 0; i < 3; i++) s += `<path d="M${232 + i * 24} ${(96 - i * 22) - ((h >> i) % 9)}l13-11 13 11" opacity="${(.5 - i * .12).toFixed(2)}" stroke-width="3"/>`;
  return `<svg class="cs-art" viewBox="0 0 320 120" preserveAspectRatio="xMidYMid slice" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${s}</svg><span class="cs-sym" aria-hidden="true">${nvIcon(id.ic)}</span>`;
}
// ---------- facts about one course, read from the existing records ----------
function csState(i) { return userProgress.completedItems[i.id] ? "done" : (userProgress.openedItems || {})[i.id] ? "open" : "new"; }
function csInfo(c) {
  const items = (c.items || []).filter((i) => matchesSection(i.section)), by = new Map(items.map((i) => [i.id, i])), ord = spOrdEffective(c).map((id) => by.get(id)).filter(Boolean);
  const done = items.filter((i) => csState(i) === "done").length, half = items.filter((i) => csState(i) === "open").length, act = (spData().act || []).find((a) => by.has(a.id)), l0 = nurP().last;
  const last = act ? by.get(act.id) : l0 && l0.cid === c.id ? by.get(l0.iid) : null, lastAt = act ? act.at : last ? l0.ts : 0, now = Date.now();
  const exam = (shared.exams || []).filter((e) => e.courseCode === c.code && matchesSection(e.section) && spExamTs(e) >= now).sort((a, b) => spExamTs(a) - spExamTs(b))[0] || null;
  const next = (last && csState(last) !== "done" ? last : null) || ord.find((i) => csState(i) === "open") || ord.find((i) => csState(i) === "new") || null;
  return { items: ord, n: items.length, done, left: items.length - done, last, lastAt, exam, next, pct: items.length ? Math.min(100, Math.round((done + half * .5) / items.length * 100)) : 0 };
}
const CS_T = { video: ["play", "مقطع"], collection: ["cards", "تجميع"], slide: ["file", "سلايد"], summary: ["file", "ملخص"] }, CS_S = { done: "مكتمل", open: "بدأت فيه", new: "ما بدأت" };
function csMark(s) { return `<span class="cs-mk ${s}" role="img" aria-label="${CS_S[s]}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m7.800 12.200 3 3 5.500-6.200"/></svg></span>`.replace(/(\.\d)00/g, "$1"); }
function csRing(p) { const C = 119.4; return `<span class="cs-ring"><svg viewBox="0 0 46 46" aria-hidden="true"><circle cx="23" cy="23" r="19"/><circle cx="23" cy="23" r="19" class="b" stroke-dasharray="${C}" style="--off:${(C * (1 - p / 100)).toFixed(1)};${p ? "" : "opacity:0"}"/></svg><b data-i18n-skip>${p}%</b></span>`; }
function csGoBtn(c, f, cls) {
  if (!f.n) return `<button type="button" class="cs-go ${cls || ""}" disabled><span>ما انرفع محتوى بعد</span></button>`;
  return f.next ? `<button type="button" class="cs-go ${cls || ""}" data-cs-go="${spEsc(c.id)}|${spEsc(f.next.id)}">${nvIcon("play")}<span>${f.done || f.last ? "تابع المذاكرة" : "ابدأ المذاكرة"}</span></button>` : `<button type="button" class="cs-go cs-all ${cls || ""}" data-cs-open="${spEsc(c.id)}">${nvIcon("check")}<span>راجع المقرر</span></button>`;
}
function csFacts(f) {
  return `<div class="cs-ft"><div><small>آخر ما شاهدت</small>${f.last ? `<b>${hmTxt(f.last.title)}</b>` : "<b class=\"o\">ما بدأت بعد</b>"}</div><div><small>الاختبار القادم</small>${f.exam ? `<b><span>${spEsc(f.exam.kind || "اختبار")}</span> ${hmLeft(spExamTs(f.exam))}</b>` : "<b class=\"o\">ما فيه اختبار قريب</b>"}</div></div>`;
}
function csRow(c, i) { const s = csState(i), t = CS_T[i.type] || ["file", "ملف"]; return `<button type="button" class="cs-li ${s}" data-cs-go="${spEsc(c.id)}|${spEsc(i.id)}">${csMark(s)}<span class="t">${hmTxt(i.title)}</span><small>${t[1]}</small>${nvIcon(t[0])}</button>`; }

// ---------- the grid ----------
function csGrid(main) {
  const first = main.querySelector('.grid > [onclick^="navigateTo(\'courses\',\'"]'), g = first && first.parentElement; if (!g || g.dataset.cs) return; g.dataset.cs = "1"; g.classList.add("cs-grid");
  const pal = csPalette(), all = { n: 0, d: 0 }; let hot = null;
  [...g.children].forEach((card) => {
    const m = (card.getAttribute("onclick") || "").match(/navigateTo\('courses','([^']*)'\)/), clin = card.classList.contains("sp-clin-card"), c = clin ? { id: "sp-clinical", name: "التدريب السريري", code: "" } : m && (shared.courses || []).find((x) => x.id === m[1]); if (!c) return;
    const id = csId(c, pal), body = card.firstElementChild, top = body.firstElementChild, foot = card.children[1], f = clin ? null : csInfo(c), cover = document.createElement("div");
    card.classList.add("cs-card"); card.dataset.cid = c.id; card.style.cssText += ";" + id.css; card.tabIndex = 0; card.setAttribute("aria-label", c.name);
    const pct = clin ? parseInt((foot.querySelector(".text-sky-400") || {}).textContent, 10) || 0 : f.pct;
    cover.className = "cs-cover"; cover.innerHTML = csArt(c, id) + csRing(pct); cover.prepend(top); card.prepend(cover); body.classList.add("cs-body"); foot.classList.add("cs-foot");
    if (clin) { foot.insertAdjacentHTML("afterend", `<div class="cs-act"><button type="button" class="cs-go" data-cs-open="sp-clinical">${nvIcon("nurse")}<span>افتح التدريب</span></button></div>`); return; }
    all.n += f.n; all.d += f.done; if (f.last && f.next && (!hot || f.lastAt > hot.f.lastAt)) hot = { c, f, id };
    foot.innerHTML = `<div class="cs-cnt"><span class="d">${csMark("done")}<b data-i18n-skip>${f.done}</b> <span>مكتملة</span></span><span>${csMark("new")}<b data-i18n-skip>${f.left}</b> <span>متبقية</span></span></div><div class="cs-line"><i style="width:${f.pct}%"></i></div>${csFacts(f)}`;
    const sel = card.querySelector(".sp-kind-sel"), act = document.createElement("div"); act.className = "cs-act";
    act.innerHTML = csGoBtn(c, f) + (f.n ? `<button type="button" class="cs-more" aria-expanded="false" aria-label="المحاضرات والملفات">${nvIcon("list")}<b data-i18n-skip>${f.n}</b>${nvIcon("chev", "nv-c")}</button>` : "");
    foot.after(act); const li = document.createElement("div"); li.className = "cs-ls"; li.inert = true; li.innerHTML = "<div></div>"; act.after(li); if (sel) card.appendChild(sel);
  });
  // the course opened last, one tap from where the student stopped
  if (all.n && (ui.spCourseFilter || "all") === "all") {
    const h = document.createElement("section"), p = Math.round(all.d / all.n * 100); h.className = "cs-head bg-card border border-theme rounded-3xl"; if (hot) h.style.cssText = hot.id.css;
    h.innerHTML = `<div class="cs-sum">${csRing(p)}<div><b>إنجازك في كل المقررات</b><small><span>أكملت</span> <b data-i18n-skip>${all.d}/${all.n}</b> <span>من المحتوى</span></small></div></div>${hot ? `<div class="cs-hot"><span class="cs-sym">${nvIcon(hot.id.ic)}</span><div class="min-w-0"><small>وقفت عند</small><b>${hmTxt(hot.f.next.title)}</b><small data-i18n-skip>${spEsc(hot.c.name)}</small></div>${csGoBtn(hot.c, hot.f)}</div>` : ""}`;
    (main.querySelector(".sp-cat-bar") || g).before(h);
  }
}
function csToggle(b) {
  const card = b.closest(".cs-card"), li = card.querySelector(".cs-ls"), o = !card.classList.contains("cs-op"), c = (shared.courses || []).find((x) => x.id === card.dataset.cid); if (!c) return;
  if (o && !li.dataset.f) { li.dataset.f = "1"; const f = csInfo(c); li.firstElementChild.innerHTML = f.items.slice(0, 8).map((i) => csRow(c, i)).join("") + (f.n > 8 ? `<button type="button" class="hm-more" data-cs-open="${spEsc(c.id)}"><span>عرض الكل</span> <span data-i18n-skip>(${f.n})</span></button>` : ""); }
  card.classList.toggle("cs-op", o); card.style.transform = ""; if (o) delete card.dataset.spTilt; else card.dataset.spTilt = "1";   // a long open card stays flat
  b.setAttribute("aria-expanded", String(o)); li.inert = !o;
}

// ---------- shared element transition: the card's cover becomes the course header ----------
const CS = { vt: false, cid: null, f: "all" };
(function () { const b = spAnimateEnter; spAnimateEnter = function () { if (!CS.vt) return b.apply(this, arguments); }; })();
function csName(card, on) { if (!card) return; const c = card.querySelector(".cs-cover"), t = card.querySelector("h3"); if (c) c.style.viewTransitionName = on ? "cs-cover" : ""; if (t) t.style.viewTransitionName = on ? "cs-title" : ""; }
function csCard(id) { return [...document.querySelectorAll("#main-content .cs-card")].find((x) => x.dataset.cid === id); }
function csOpen(id, card) {
  const go = () => (id === "sp-clinical" ? spOpenClinical() : navigateTo("courses", id));
  if (!document.startViewTransition || ngCalm() || ngLow() || document.hidden) return go();
  card = card || csCard(id); if (card) card.style.transform = ""; csName(card, true); CS.vt = true;
  const t = document.startViewTransition(async () => { go(); window.scrollTo({ top: 0, behavior: "instant" }); await Promise.resolve(); await Promise.resolve(); }); t.ready.catch(() => {}); t.finished.catch(() => {}).then(() => { CS.vt = false; });
}
function csBack() {
  const id = ui.selectedCourseId, go = () => navigateTo("courses", null);
  if (!document.startViewTransition || ngCalm() || ngLow() || document.hidden) return go();
  CS.vt = true; let k = null;
  const t = document.startViewTransition(async () => { go(); await Promise.resolve(); await Promise.resolve(); k = csCard(id); if (k) { const y = k.getBoundingClientRect().top + scrollY - 120; window.scrollTo({ top: Math.max(0, y > innerHeight * .5 ? y : 0), behavior: "instant" }); } csName(k, true); });
  t.ready.catch(() => {}); t.finished.catch(() => {}).then(() => { csName(k, false); CS.vt = false; });
}
document.addEventListener("click", (e) => {
  const t = e.target.closest ? e.target : null; if (!t || !ui.currentUser) return;
  const stop = () => { e.preventDefault(); e.stopPropagation(); }, go = t.closest("[data-cs-go]"), op = t.closest("[data-cs-open]"), mo = t.closest(".cs-more"), bk = t.closest(".cs-hero button[onclick^=\"navigateTo('courses', null)\"]");
  if (go) { stop(); const [c, i] = go.dataset.csGo.split("|"); nurOpenItem(c, i); } else if (op) { stop(); csOpen(op.dataset.csOpen); } else if (mo) { stop(); csToggle(mo); } else if (bk) { stop(); csBack(); }
  else { const card = t.closest(".cs-card"); if (card && !t.closest("button, select, a, input, label, .cs-ls")) { stop(); csOpen(card.dataset.cid, card); } }
}, true);
document.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && e.target.classList && e.target.classList.contains("cs-card")) { e.preventDefault(); e.stopPropagation(); csOpen(e.target.dataset.cid, e.target); } }, true);

// ---------- the course page ----------
function csView() { let v = null; try { v = localStorage.getItem("sirb_cview"); } catch (e) {} return v === "cards" ? "cards" : "list"; }
function csSet(k, v) { if (k === "view") { try { localStorage.setItem("sirb_cview", v); } catch (e) {} } else CS.f = v; const g = document.querySelector("#main-content .cs-items"); if (g) csPaint(g); }
function csPaint(g) {
  const v = csView(), n = { all: 0, new: 0, open: 0, done: 0 }; g.classList.toggle("cs-list", v === "list");
  [...g.children].forEach((k) => { const s = k.dataset.cs; if (!s) return; n.all++; n[s]++; }); if (!n[CS.f]) CS.f = "all";
  [...g.children].forEach((k) => k.classList.toggle("cs-hide", CS.f !== "all" && k.dataset.cs !== CS.f)); g.parentElement.classList.toggle("cs-filtered", CS.f !== "all");
  g.parentElement.querySelectorAll(".cs-bar [data-f]").forEach((b) => { const on = b.dataset.f === CS.f; b.classList.toggle("sp-chip-on", on); b.setAttribute("aria-pressed", String(on)); b.disabled = !n[b.dataset.f]; b.querySelector("em").textContent = n[b.dataset.f]; });
  g.parentElement.querySelectorAll(".cs-bar [data-v]").forEach((b) => { const on = b.dataset.v === v; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); });
}
function csPage(main) {
  const c = (shared.courses || []).find((x) => x.id === ui.selectedCourseId), head = main.firstElementChild; if (!c || !head || head.dataset.cs || !head.querySelector("#pomodoro-display")) return;
  const f = csInfo(c), id = csId(c);
  // opening a course on an empty tab: start on the first one that has content
  if (CS.cid !== c.id) { CS.cid = c.id; CS.f = "all"; if (f.n && !f.items.some((i) => i.type === ui.courseTab)) { const k = ["video", "slide", "summary", "collection"].find((t) => f.items.some((i) => i.type === t)); if (k) { ui.courseTab = k; renderCurrentPage(); return; } } }
  head.dataset.cs = "1"; const [tt, pomo] = head.children, h2 = head.querySelector("h2");
  head.className = "cs-hero"; head.style.cssText = id.css; main.style.setProperty("--ct", id.p[2]); main.style.setProperty("--cl", id.p[3]);
  const cov = document.createElement("div"); cov.className = "cs-cover"; cov.innerHTML = csArt(c, id); head.prepend(cov); tt.classList.add("cs-tt"); h2.classList.add("cs-h"); pomo.classList.add("cs-pomo");
  const inf = document.createElement("div"); inf.className = "cs-inf";
  inf.innerHTML = `${csRing(f.pct)}<div class="cs-cnt"><span class="d">${csMark("done")}<b data-i18n-skip>${f.done}</b> <span>مكتملة</span></span><span>${csMark("new")}<b data-i18n-skip>${f.left}</b> <span>متبقية</span></span></div>${csFacts(f)}${csGoBtn(c, f)}`; tt.after(inf);
  // tabs show how much of each kind is finished
  main.querySelectorAll('button[onclick^="ui.courseTab="]').forEach((b) => { const k = b.getAttribute("onclick").match(/'(\w+)'/)[1], x = f.items.filter((i) => i.type === k), d = x.filter((i) => csState(i) === "done").length; b.parentElement.classList.add("cs-tabs"); b.setAttribute("aria-pressed", String(ui.courseTab === k)); b.insertAdjacentHTML("beforeend", `<i class="cs-tl"><i style="width:${x.length ? d / x.length * 100 : 0}%"></i></i>`); });
  const btn = main.querySelector('.grid button[onclick^="openVideoModal("], .grid button[onclick^="openCourseFile("]'), g = btn && btn.closest(".grid"); if (!g || g.parentElement !== main) return;
  g.classList.add("cs-items");
  [...g.children].forEach((k) => {
    const iid = spCardId(k), it = f.items.find((i) => i.id === iid); if (!it) return; const s = csState(it); k.dataset.cs = s; k.classList.add("cs-it", it.type === "video" ? "cs-v" : "cs-d");
    const h4 = k.querySelector("h4"), m = document.createElement("span"); m.className = "cs-st"; m.innerHTML = csMark(s) + `<em class="cs-no" aria-hidden="true"></em>`; h4.parentElement.classList.contains("justify-between") ? h4.parentElement.parentElement.before(m) : h4.parentElement.before(m);
    if (it.type === "video") { const r = k.querySelector(".border-t.border-theme"), a = r && r.querySelector("button.btn-primary"); if (a) { const b = document.createElement("button"); b.type = "button"; b.className = "cs-ok" + (s === "done" ? " on" : ""); b.setAttribute("aria-pressed", String(s === "done")); b.setAttribute("aria-label", "تحديد كمكتمل"); b.title = "تحديد كمكتمل"; b.innerHTML = '<i class="fa-solid fa-check"></i>'; b.addEventListener("click", () => toggleItemCompleted(iid)); (r.querySelector(".nur-fav") || a).after(b); } }
  });
  const bar = document.createElement("div"); bar.className = "cs-bar";
  bar.innerHTML = `<div class="cs-fl" role="group" aria-label="تصفية حسب الحالة">${[["all", "الكل"], ["new", "ما بدأت"], ["open", "بدأت فيها"], ["done", "مكتملة"]].map(([k, l]) => `<button type="button" class="sp-chip" data-f="${k}" onclick="csSet('f','${k}')"><span>${l}</span> <em data-i18n-skip></em></button>`).join("")}</div><div class="cs-vw" role="group" aria-label="طريقة العرض"><button type="button" data-v="list" onclick="csSet('view','list')" aria-label="قائمة" title="قائمة">${nvIcon("list")}</button><button type="button" data-v="cards" onclick="csSet('view','cards')" aria-label="بطاقات" title="بطاقات">${nvIcon("more")}</button></div>`;
  (main.querySelector(".sp-ord-bar") || g).before(bar); csPaint(g);
}
SP_AFTER.push((main) => { if (!main || !ui.currentUser || ui.page !== "courses") { if (ui.page !== "courses") CS.cid = null; return; } try { if (!ui.selectedCourseId) { CS.cid = null; csGrid(main); } else csPage(main); } catch (e) { console.warn("sp courses", e); } });
