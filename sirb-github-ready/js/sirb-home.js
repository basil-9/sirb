// ============================================================================
// SIRB home — the student's day at a glance.
// The original home renders first; this module rearranges and enriches it. Every
// number comes from the site's own records and every control calls an existing
// function. If anything here fails, the original home simply stays as it was.
// ============================================================================
const HM = { px: 0, py: 0, raf: 0 };

// ---------- small private log of study activity (inside the student's own progress) ----------
function hmLog(k, id) { try { const d = spData(); if (!Array.isArray(d.act)) d.act = []; const l = d.act[0]; if (l && l.k === k && l.id === id && Date.now() - l.at < 6e5) return; d.act.unshift({ k, id, at: Date.now() }); d.act = d.act.slice(0, 40); } catch (e) {} }
(function () {
  const a = trackItemView; trackItemView = function (id) { if (ui.currentUser) hmLog("open", id); return a.apply(this, arguments); };
  const b = toggleItemCompleted; toggleItemCompleted = function (id) { if (ui.currentUser && !userProgress.completedItems[id]) hmLog("done", id); return b.apply(this, arguments); };
})();
// tool usage stays on this device only: it just orders the shortcuts
function hmUse() { try { return JSON.parse(localStorage.getItem("sirb_use_" + spUid())) || {}; } catch (e) { return {}; } }
function hmUsed() {
  const x = NV_BY[arCur()]; const k = x && x.k + "|" + (ui.selectedCourseId || "");
  if (!x || HM.last === k) return; HM.last = k; if (!HM_TOOLS.includes(x.k)) return;
  try { const u = hmUse(); u[x.k] = (u[x.k] || 0) + 1; localStorage.setItem("sirb_use_" + spUid(), JSON.stringify(u)); } catch (e) {}
}
const HM_TOOLS = ["study:grove", "study:qbank", "study:cards", "hub:planner", "hub:board", "study:favs", "courses:clinical", "hub:library", "hub:analytics", "plan", "hub:goals"];

// ---------- pieces ----------
const hmDot = '<i class="hm-dot" aria-hidden="true"></i>';
function hmTxt(s) { return `<span data-i18n-skip>${spEsc(s)}</span>`; }
function hmLeft(ts) {   // short time left, as separate words so both languages read well
  const d = ts - Date.now(); if (!isFinite(d)) return ""; if (d <= 0) return "<span>فات موعده</span>";
  const h = d / 36e5; if (h < 1) return `<span>بعد</span> <span>${Math.max(1, Math.round(d / 6e4))} دقيقة</span>`; if (h < 24) return `<span>بعد</span> <span>${Math.round(h)} ساعة</span>`;
  const n = Math.max(1, Math.round((new Date(ts).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / 864e5)); return n === 1 ? "<span>بعد يوم</span>" : n === 2 ? "<span>بعد يومين</span>" : `<span>بعد</span> <span>${n} ${n <= 10 ? "أيام" : "يوم"}</span>`;
}
function hmCd(iso) { const c = formatCountdown(iso); return `<span class="hm-cd ${c.expired ? "bad" : c.urgent ? "hot" : ""}" data-countdown="${spEsc(iso)}">${spEsc(c.text)}</span>`; }
function hmBrief(c) {
  const out = [], now = new Date(), day = SP_JS_DAYS[now.getDay()], mn = now.getHours() * 60 + now.getMinutes();
  const l = WEEK_DAYS.includes(day) ? spLecturesOf(day).find((x) => x.e > mn) : null;
  if (l) out.push(`<button type="button" class="hm-chip" onclick="spShowDay(${nurJ(day)})">${nvIcon("cal")}<span><b>${l.s <= mn ? "محاضرة الآن" : "محاضرة اليوم"}</b> ${hmTxt((l.w.courseCode || l.w.title || "") + " " + (l.w.startTime || ""))}</span></button>`);
  if (c.exams[0]) out.push(`<button type="button" class="hm-chip" data-nv="exams">${nvIcon("exam")}<span><b>أقرب اختبار</b> ${hmTxt(c.exams[0].courseCode || "")} ${hmLeft(spExamTs(c.exams[0]))}</span></button>`);
  if (c.due[0]) out.push(`<button type="button" class="hm-chip ${c.hot ? "hot" : ""}" data-nv="tasks">${nvIcon("task")}<span><b>أقرب تسليم</b> ${hmTxt(c.due[0].c || "")} ${hmLeft(c.due[0].ts)}</span></button>`);
  if (out.length) out.push(`<button type="button" class="hm-chip hm-all" data-nv="cmd">${nvIcon("cmd")}<span><b>كل أولوياتك</b></span></button>`);
  return out.length ? out.join("") : `<span class="hm-calm">${nvIcon("star")}<span>ما عليك شي مستعجل، يوم ممتاز للمذاكرة بهدوء</span></span>`;
}
const HM_LOGO = `<svg viewBox="0 0 100 100" class="hm-flat" aria-hidden="true"><path d="M36 32 L50 20 L64 32" stroke="#ffb347" stroke-width="8"/><path d="M18 54 L31 43 L44 54M56 54 L69 43 L82 54" stroke="#4cb8ff" stroke-width="7"/><path d="M6 78 L17 69 L28 78M72 78 L83 69 L94 78" stroke="#7fd1ff" stroke-width="6"/></svg>`;

function hmHero(hero, c) {
  const g = hero.querySelector(":scope > .grid"), [text, badge, sum] = g.children;
  const h1 = text.querySelector("h1"), pill = text.firstElementChild, name = (ui.currentUser.name || "").trim().split(/\s+/)[0], hr = new Date().getHours();
  const tiles = sum.querySelector(".grid-cols-3"), p0 = tiles.firstElementChild, pct = Math.max(0, Math.min(100, parseInt(p0.textContent, 10) || 0));
  // greeting + brief (built first, so a surprise in the markup leaves the original untouched)
  const hi = document.createElement("div"); hi.className = "hm-hi"; hi.innerHTML = `<span>${hr >= 4 && hr < 12 ? "صباح الخير،" : "مساء الخير،"}</span> <b data-i18n-skip>${spEsc(name)}</b>`;
  const br = document.createElement("div"); br.className = "hm-brief"; br.innerHTML = hmBrief(c);
  const st = document.createElement("div"); st.className = "hm-stage"; st.setAttribute("aria-hidden", "true"); st.innerHTML = HM_LOGO; st.dataset.pct = pct;
  const ring = document.createElement("div"); ring.className = "hm-ring"; const R = 52, C = 2 * Math.PI * R;
  ring.innerHTML = `<svg viewBox="0 0 120 120" aria-hidden="true"><defs><linearGradient id="hmrg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:rgb(var(--nur-e300))"/><stop offset=".6" style="stop-color:rgb(var(--nur-e500))"/><stop offset="1" style="stop-color:rgb(var(--sp-gold))"/></linearGradient></defs><circle cx="60" cy="60" r="${R}" class="a"/><circle cx="60" cy="60" r="${R}" class="b" stroke="url(#hmrg)" stroke-dasharray="${C.toFixed(1)}" style="--full:${C.toFixed(1)};--off:${(C * (1 - pct / 100)).toFixed(1)};${pct ? "" : "opacity:0"}"/></svg>`;
  const aur = document.createElement("span"); aur.className = "hm-aur"; aur.setAttribute("aria-hidden", "true"); aur.innerHTML = "<i></i><i></i><i></i>";
  hero.classList.add("hm-hero"); hero.prepend(aur);
  const top = document.createElement("div"); top.className = "hm-top"; badge.classList.add("hm-badge"); top.append(badge, pill); text.prepend(top);
  top.after(hi); h1.classList.add("hm-tag"); h1.after(br); const p = text.querySelector(":scope > p"); if (p) p.classList.add("hm-desc");
  text.classList.add("hm-text"); g.insertBefore(st, sum); sum.classList.add("hm-sum");
  p0.classList.add("hm-pct"); ring.appendChild(p0); tiles.before(ring); tiles.classList.add("hm-two");
  hmSpin(st);
}
// drag (or swipe sideways) to turn the emblem
function hmSpin(st) {
  let x = null; st.addEventListener("pointerdown", (e) => { x = e.clientX; try { st.setPointerCapture(e.pointerId); } catch (_) {} });
  st.addEventListener("pointermove", (e) => { if (x === null || !NG.flock) return; NG.flock.spin = (NG.flock.spin || 0) + (e.clientX - x) * .012; x = e.clientX; });
  const end = () => { x = null; }; st.addEventListener("pointerup", end); st.addEventListener("pointercancel", end);
}
function hmQuick(q, c) {
  const by = (p) => q.querySelector(`button[onclick="navigateTo('${p}')"]`), add = (b, h) => { if (!b) return; b.classList.add("hm-f"); const oi = b.querySelector("i"); if (oi) oi.outerHTML = nvIcon({ courses: "book", exams: "exam", tasks: "task", card: "card" }[b.getAttribute("onclick").match(/'(\w+)'/)[1]]); const d = document.createElement("div"); d.className = "hm-fx"; d.innerHTML = h; b.appendChild(d); };
  const its = (shared.courses || []).flatMap((x) => (x.items || []).filter((i) => matchesSection(i.section))), done = its.filter((i) => userProgress.completedItems[i.id]).length;
  add(by("courses"), its.length ? `<div class="hm-line"><i style="width:${Math.round(done / its.length * 100)}%"></i></div><small><span>أكملت</span> <b data-i18n-skip>${done}/${its.length}</b> <span>من المحتوى</span></small>` : "<small>ما انرفع محتوى بعد</small>");
  const e = by("exams"), et = e && e.querySelector(".text-muted"); if (et) et.textContent = c.exams.length + " اختبارات قادمة";
  add(e, c.exams[0] ? `<b class="hm-n">${hmTxt(c.exams[0].title)}</b>${hmCd(combineExamDateTimeISO(c.exams[0].date, c.exams[0].time))}` : "<small>ما فيه اختبارات قادمة</small>");
  add(by("tasks"), c.due[0] ? `<b class="hm-n">${hmTxt(c.due[0].t)}</b>${c.due[0].due ? hmCd(c.due[0].due) : ""}` : "<small>خلصت كل مهامك</small>");
  const m = computeStudentMetrics(), T = CARD_TIERS, i = T.findIndex((t) => t.key === m.tier.key), nx = T[i + 1];
  add(by("card"), `<div class="hm-line gold"><i style="width:${nx ? Math.round(Math.max(0, m.pct - T[i].min) / (nx.min - T[i].min) * 100) : 100}%"></i></div><small>${nx ? `<span>التالي:</span> <span>${nx.label}</span>` : "وصلت أعلى مستوى"}</small>`);
  q.classList.add("hm-quick");
}
function hmTools() {
  const u = hmUse(), ks = HM_TOOLS.map((k, i) => ({ k, s: (u[k] || 0) * 100 - i })).sort((a, b) => b.s - a.s).slice(0, 6), used = Object.keys(u).length;
  return `<section class="hm-tools bg-card border border-theme rounded-3xl p-5"><div class="hm-h"><h3>${nvIcon("more")} اختصاراتك</h3><small>${used ? "مرتبة حسب استخدامك" : "تترتب تلقائياً حسب استخدامك"}</small></div><div class="hm-tg">${ks.map(({ k }) => nvTile(NV_BY[k])).join("")}</div></section>`;
}
const hmMon = (ts) => new Date(ts).toLocaleDateString(spDateLoc(), { month: "short" });
function hmAgo(ts) { const m = Math.round((Date.now() - ts) / 6e4); if (m < 2) return "الآن"; if (m < 60) return `قبل ${m} دقيقة`; if (m < 1440) return `قبل ${Math.round(m / 60)} ساعة`; const d = Math.round(m / 1440); return d < 30 ? `قبل ${d} يوم` : new Date(ts).toLocaleDateString(spDateLoc(), { day: "numeric", month: "short" }); }
function hmActivity() {
  const its = new Map(); (shared.courses || []).forEach((c) => (c.items || []).forEach((i) => its.set(i.id, { i, c }))); const ic = { focus: "tree", task: "task", assign: "exam", cards: "cards", ach: "trophy", chal: "target" }, go = { focus: "study:grove", task: "tasks", assign: "tasks", cards: "study:cards", chal: "hub:goals" };
  const L = spLedger().filter((x) => x.at > 0 && x.k !== "ach").map((x) => ({ at: x.at, ic: ic[x.k] || "star", h: `<span>${spEsc(x.t)}</span>`, nv: go[x.k] }));
  (spData().act || []).forEach((a) => { const f = its.get(a.id); if (!f || !matchesSection(f.i.section)) return; L.push({ at: a.at, ic: a.k === "done" ? "star" : f.i.type === "video" ? "play" : "file", h: `<span>${a.k === "done" ? "أكملت" : "فتحت"}</span> ${hmTxt(f.i.title)}`, js: `nurOpenItem(${nurJ(f.c.id)},${nurJ(f.i.id)})` }); });
  L.sort((a, b) => b.at - a.at);
  return `<div class="hm-act bg-card border border-theme rounded-3xl p-5"><div class="hm-h"><h3>${nvIcon("gauge")} آخر نشاط دراسي</h3><button type="button" class="hm-more" data-nv="hub:analytics"><span>إحصائياتي</span></button></div>${L.length ? `<div class="hm-tl">${L.slice(0, 4).map((x) => `<button type="button" ${x.nv ? `data-nv="${x.nv}"` : ""} onclick="${x.js ? x.js.replace(/"/g, "&quot;") : "void 0"}"><i>${nvIcon(x.ic)}</i><span class="t">${x.h}</span><small>${hmAgo(x.at)}</small></button>`).join("")}</div>` : `<div class="sp-empty">${spEmptyArt("focus")}<div class="text-xs text-muted">افتح ملف أو ابدأ جلسة تركيز، ويظهر نشاطك هنا</div></div>`}</div>`;
}
// urgent notices: full text on home, and the older ones one tap away
function hmUrgent() {
  const b = document.getElementById("urgent-banner"); if (!b) return; const home = ui.page === "home" && !!ui.currentUser; b.classList.toggle("hm-full", home);
  let x = document.getElementById("hm-ann"); const rest = home && !b.classList.contains("hidden") ? (shared.urgentAnnouncements || []).filter((a) => a && a.text && matchesSection(a.section)).slice(1, 6) : [];
  if (!rest.length) { if (x) x.remove(); return; }
  if (!x) { x = document.createElement("details"); x.id = "hm-ann"; b.after(x); }
  const h = `<summary>${nvIcon("horn")}<span>تنبيهات أخرى</span> <em data-i18n-skip>${rest.length}</em>${nvIcon("chev", "nv-c")}</summary>${rest.map((a) => { const L = SP_LEVELS[a.spLevel || "urgent"] || SP_LEVELS.urgent, n = (a.spAudio ? 1 : 0) + (a.spFiles || []).length; return `<div class="hm-an"><span class="sp-lvl-badge" style="--c:${L[1]}">${L[0]}</span><p data-i18n-skip>${a.spTitle ? `<b>${spEsc(a.spTitle)}</b> — ` : ""}${spEsc(a.text)}</p>${n ? `<button type="button" class="sp-play-chip" onclick="spVoiceOpen(${nurJ(a.id).replace(/"/g, "&quot;")})">${nvIcon(a.spAudio ? "play" : "file")} <span>${a.spAudio ? "استمع" : "المرفقات"}</span></button>` : ""}</div>`; }).join("")}`;
  if (x.dataset.h !== h) { const o = x.open; x.dataset.h = h; x.innerHTML = h; x.open = o; }
}

// ---------- put it together ----------
function hmBuild(main) {
  if (ui.page !== "home" || !ui.currentUser) return;
  const hero = main.querySelector(':scope > section[style*="--hero-bg"]'); if (!hero) return;
  const q = [...main.children].find((s) => s.tagName === "SECTION" && s.classList.contains("grid") && s.querySelector("button[onclick=\"navigateTo('courses')\"]"));
  if (!hero.dataset.hm) {
    hero.dataset.hm = "1"; const c = nvCounts();
    hmHero(hero, c); if (q) hmQuick(q, c);
    const last = main.lastElementChild, col = last && last.classList.contains("lg:grid-cols-2") ? last.firstElementChild : null, wk = main.querySelector(':scope > section button[onclick^="selectWeekDay"]');
    const ws = wk ? wk.closest("#main-content > section") : null;
    if (col) {   // activity sits beside the polls
      const t = document.createElement("div"); t.innerHTML = hmActivity();
      col.replaceWith(t.firstElementChild); last.classList.add("hm-last");
      if (!last.children[1] || !last.children[1].children.length) last.classList.add("one");
    }
    const tt = document.getElementById("page-title"); if (tt) tt.textContent = "الرئيسية";   // the greeting now lives in the hero
    const row = document.createElement("div"); row.className = "hm-cols hm-day"; row.innerHTML = ccPrio(ccPriorities(), 3);
    const al = row.querySelector(".cc-why"); if (al) { const m = document.createElement("button"); m.type = "button"; m.className = "hm-more"; m.dataset.nv = "cmd"; m.innerHTML = "<span>كل المواعيد</span>"; al.replaceWith(m); }
    const ph = row.querySelector("h3"); if (ph) ph.innerHTML = nvIcon("target") + " المطلوب منك";
    const anchor = q || hero;
    if (ws) { anchor.after(ws); ws.after(row); } else { anchor.after(row); }
    row.insertAdjacentHTML("afterend", hmTools());
  }
  const cont = main.querySelector(":scope > .nur-continue"), anchor = q || hero;
  if (cont && anchor && cont.previousElementSibling !== anchor) anchor.after(cont);
  const td = main.querySelector(":scope > [data-sp-today]"), row = main.querySelector(":scope > .hm-day"); if (td && row) row.append(td);
}
SP_AFTER.push((main) => {
  if (!ui.currentUser) { HM.last = null; const x = document.getElementById("hm-ann"); if (x) x.remove(); return; }
  try { if (main) hmBuild(main); } catch (e) { console.warn("sp home", e); }
  hmUrgent(); hmUsed();
});
// gentle parallax: pointer on desktop, scroll on phones
(function () {
  const paint = () => { HM.raf = 0; if (ui.page !== "home" || ngCalm() || ngLow()) return; const m = document.getElementById("main-content"); if (!m) return; m.style.setProperty("--px", HM.px.toFixed(3)); m.style.setProperty("--py", HM.py.toFixed(3)); };
  const ask = () => { if (!HM.raf) HM.raf = requestAnimationFrame(paint); };
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) document.addEventListener("pointermove", (e) => { if (ui.page !== "home") return; HM.px = e.clientX / innerWidth - .5; HM.py = e.clientY / innerHeight - .5; ask(); }, { passive: true });
  else window.addEventListener("scroll", () => { if (ui.page !== "home" || scrollY > 900) return; HM.py = Math.min(1, scrollY / 700); ask(); }, { passive: true });
})();
