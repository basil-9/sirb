// ============================================================================
// SIRB achievements — levels, weekly challenges, streak and collectible badges.
// Nothing here is a second record. Points, levels and challenges are recalculated
// from the student's own dated events (spLedger, spSessions, submissions, plans,
// completed content), so opening a page gives nothing, nothing counts twice, and
// undoing an action takes its points back. Stored extras are only: when each piece
// of content was really opened / finished, which challenges the week offered, and
// which celebrations were already shown.
// ============================================================================
const GM_CAT = { focus: ["التركيز", "#12A472", "#0A6B4B"], course: ["المقررات", "#2E7BFF", "#123F9C"], task: ["المهام", "#F0567A", "#A11C46"], review: ["المراجعة", "#9A6BFF", "#5427B5"], clinic: ["السريري", "#1CB9DA", "#0B6A8C"], chal: ["التحديات", "#F2A53A", "#9A5A0B"] };
const GM_TIER = { b: ["برونزية", "#F0B48A", "#A4602F"], s: ["فضية", "#F4F8FF", "#8FA2BD"], g: ["ذهبية", "#FFE9B0", "#C8912F"], d: ["ماسية", "#D8FBFF", "#4AA9D8"] };
const GM_LV = [[0, "ريشة"], [60, "جناح"], [150, "أول طيران"], [300, "محلّق"], [500, "مسافر"], [800, "رفيق السرب"], [1200, "كشّاف"], [1700, "دليل السرب"], [2400, "صقر"], [3300, "قائد السرب"]];
// category, tier and progress of every badge ([have, need]); the unlocking rule of the first eleven stays as it was
const GM_B = {
  seed: ["focus", "b", (c) => [c.f.trees, 1]], growing: ["focus", "b", (c) => [c.f.trees, 5]], builder: ["focus", "s", (c) => [c.f.trees, 25]], deep: ["focus", "s", (c) => [c.f.longest, 60]], streak7: ["focus", "g", (c) => [c.f.streak, 7]], goal1: ["focus", "s", (c) => [c.bestWeek, c.goalMin]],
  planner: ["task", "b", (c) => [c.planDone, 5]], reader: ["course", "b", (c) => [c.items, 10]], ontime: ["task", "b", (c) => [c.subs, 5]], clinic: ["clinic", "s", (c) => [c.skills, 10]], cards: ["review", "b", (c) => [c.cards, 20]]
};
const GM_NEW = [
  ["streak3", "بداية عادة", "ذاكر 3 أيام متتالية", "spark", "focus", "b", (c) => [c.f.streak, 3]],
  ["hours10", "عشر ساعات", "اجمع 10 ساعات تركيز", "focus", "focus", "s", (c) => [Math.floor(c.f.minutes / 60), 10]],
  ["tree1", "شجرتك الأولى", "أكمل أول شجرة في غابتك", "tree", "focus", "g", (c) => [c.f.minutes, SP_TREE_MIN]],
  ["streak30", "شهر كامل", "ذاكر 30 يوم متتالي", "spark", "focus", "d", (c) => [c.f.streak, 30]],
  ["hours50", "خمسين ساعة", "اجمع 50 ساعة تركيز", "focus", "focus", "d", (c) => [Math.floor(c.f.minutes / 60), 50]],
  ["half", "نصف الطريق", "أكمل نصف محتوى كل المقررات", "library", "course", "s", (c) => [c.allDone, Math.max(4, Math.ceil(c.allN / 2))]],
  ["course1", "مقرر مكتمل", "أكمل كل محتوى مقرر واحد", "book", "course", "g", (c) => [c.courses, 1]],
  ["course3", "ثلاثة مقررات", "أكمل كل محتوى 3 مقررات", "library", "course", "d", (c) => [c.courses, 3]],
  ["tasks10", "منجز المهام", "أنجز 10 مهام دراسية", "task", "task", "s", (c) => [c.tasks, 10]],
  ["early", "سابق الموعد", "سلّم 3 أسايمنتات قبل موعدها بيوم", "bell", "task", "s", (c) => [c.early, 3]],
  ["tasks40", "ما يتأخر", "أنجز 40 مهمة أو تسليم", "task", "task", "g", (c) => [c.tasks + c.subs, 40]],
  ["review10", "عشر مراجعات", "أكمل 10 جلسات مراجعة بطاقات", "cards", "review", "s", (c) => [c.revs, 10]],
  ["clinic20", "يد خبيرة", "أتقن 20 مهارة سريرية", "steth", "clinic", "g", (c) => [c.skills, 20]],
  ["chal1", "قبلت التحدي", "أكمل أول تحدي أسبوعي", "target", "chal", "b", (c) => [c.chal, 1]],
  ["week3", "أسبوع كامل", "أكمل تحديات أسبوع كلها", "trophy", "chal", "g", (c) => [c.bestChal, 3]],
  ["chal10", "عشر تحديات", "أكمل 10 تحديات أسبوعية", "target", "chal", "s", (c) => [c.chal, 10]]
];
GM_NEW.forEach(([id, t, d, ic, cat, tier, p]) => { SP_ACH.push({ id, t, d, ic, test: (c) => { const [h, n] = p(c); return h >= n; } }); GM_B[id] = [cat, tier, p]; });
const gmA = (id) => SP_ACH.find((a) => a.id === id);

// ---------- dated evidence for content: opened for real, then finished ----------
function gmD() {
  const d = spData(); if (!d.gm || typeof d.gm !== "object") d.gm = {}; const g = d.gm;
  if (!g.seen) { g.seen = {}; g.fin = {}; Object.keys(userProgress.completedItems || {}).forEach((k) => { if (userProgress.completedItems[k]) g.seen[k] = 1; }); }   // work finished before this update still counts
  if (!g.fin) g.fin = {}; if (!g.wk) g.wk = {}; if (!g.cel) g.cel = {}; if (!Array.isArray(g.show)) g.show = []; return g;
}
(function () {
  const a = trackItemView; trackItemView = function (id) { if (ui.currentUser) { const g = gmD(); if (!g.seen[id]) g.seen[id] = Date.now(); } return a.apply(this, arguments); };
  const b = toggleItemCompleted; toggleItemCompleted = function (id) {
    const g = ui.currentUser ? gmD() : null; if (g) { if (!userProgress.completedItems[id]) g.fin[id] = Date.now(); else delete g.fin[id]; }
    const r = b.apply(this, arguments); if (g) { gmCheck(); spBoardSoon(); } return r;
  };
})();
// a finished item counts only if it was opened at least a minute before
function gmTrusted(id) { const g = gmD(), s = g.seen[id]; return !!(userProgress.completedItems[id] && s && (s === 1 || !g.fin[id] || g.fin[id] - s >= 6e4)); }
const gmItems = (c) => (c.items || []).filter((i) => matchesSection(i.section));

// ---------- weekly challenges: three a week, the same three for the whole cohort ----------
const GM_CH = {
  f120: ["focus", "ركّز 120 دقيقة", 120, "د", (E) => E.ses.map((s) => [s.end, s.min])], f5: ["focus", "أكمل 5 جلسات تركيز", 5, "", (E) => E.ses.map((s) => [s.end, 1])],
  fd4: ["spark", "ركّز في 4 أيام مختلفة", 4, "", (E) => gmFirst(E.ses, (s) => spDayKey(s.end)).map((s) => [s.end, 1])], f45: ["tree", "جلستين تركيز، كل وحدة 45 دقيقة أو أكثر", 2, "", (E) => E.ses.filter((s) => s.min >= 45).map((s) => [s.end, 1])],
  w3: ["task", "أنجز 3 مهام أو تسليمات", 3, "", (E) => E.work.map((x) => [x.at, 1])], p2: ["plan", "أنجز خطتين من مخططك", 2, "", (E) => E.plan.map((p) => [p.doneAt, 1])], w1p1: ["target", "أنجز مهمة وخطة مذاكرة", 2, "", (E) => E.work.slice(0, 1).map((x) => [x.at, 1]).concat(E.plan.slice(0, 1).map((p) => [p.doneAt, 1]))],
  c3: ["cards", "أكمل 3 جلسات مراجعة بطاقات", 3, "", (E) => E.cards.map((c) => [c.at, 1])], i4: ["book", "افتح 4 محاضرات أو ملفات وأكملها", 4, "", (E) => E.items.map((at) => [at, 1])], cc2: ["library", "ركّز على مقررين مختلفين", 2, "", (E) => gmFirst(E.ses.filter((s) => s.course), (s) => s.course).map((s) => [s.end, 1])]
};
const GM_SETS = [["f120", "f5", "fd4", "f45"], ["w3", "p2", "w1p1"], ["c3", "i4", "cc2"]], GM_CHP = 15;
function gmFirst(L, k) { const s = new Set(); return L.filter((x) => (s.has(k(x)) ? false : s.add(k(x)))); }
function gmWeek(ws) {   // the week's set is fixed the first time the student sees that week
  const g = gmD(), k = spDayKey(ws); if (g.wk[k]) return g.wk[k]; const h = spHash("sirb-week:" + k); g.wk[k] = GM_SETS.map((s, i) => s[(h >>> (i * 5)) % s.length]);
  const ks = Object.keys(g.wk).sort(); if (ks.length > 60) ks.slice(0, ks.length - 60).forEach((x) => delete g.wk[x]); return g.wk[k];
}
function gmEvents(ws, base) {
  const we = new Date(ws); we.setDate(we.getDate() + 7); const e = we.getTime(), i = (t) => t >= ws && t < e, g = gmD(), by = (a, b) => a - b;
  return { ses: spSessions().filter((s) => i(s.end)).sort((a, b) => a.end - b.end), work: base.filter((x) => (x.k === "task" || x.k === "assign") && x.pts > 0 && i(x.at)).sort((a, b) => a.at - b.at), plan: spData().plan.filter((p) => p.done && i(p.doneAt) && p.doneAt - (p.createdAt || 0) >= SP_PTS.taskMinAgeMs).sort((a, b) => a.doneAt - b.doneAt), cards: spBoardData().cards.filter((c) => i(c.at)).sort((a, b) => a.at - b.at), items: Object.keys(g.fin).filter((x) => i(g.fin[x]) && gmTrusted(x)).map((x) => g.fin[x]).sort(by) };
}
function gmChallenges(ws, base) {
  const E = gmEvents(ws, base || gmLedger0()); return gmWeek(ws).map((id) => { const [ic, t, need, u, f] = GM_CH[id]; let have = 0, at = 0; f(E).forEach(([ts, n]) => { have += n; if (!at && have >= need) at = ts; }); return { id, ic, t, need, u, have: Math.min(have, need), at, done: !!at, ws }; });
}
const gmLedger0 = spLedger;
spLedger = function () {
  const L = gmLedger0.apply(this, arguments); if (!ui.currentUser) return L; L.forEach((x) => { if (x.k === "ach" && x.at < 10) x.at = 0; });   // reached before the update: counts in the total, not in this week
  Object.keys(gmD().wk).forEach((k) => gmChallenges(new Date(k + "T00:00:00").getTime(), L).forEach((c) => { if (c.done) L.push({ id: "chal:" + k + ":" + c.id, k: "chal", pts: GM_CHP, at: c.at, t: "تحدي الأسبوع: " + c.t }); }));
  return L.sort((a, b) => (b.at || 0) - (a.at || 0));
};

// ---------- achievements context, levels ----------
(function () {
  const base = spAchContext;
  spAchContext = function () {
    const c = base.apply(this, arguments), L = gmLedger0(), hits = {}; spSessions().forEach((s) => { const w = spWeekStart(s.end); hits[w] = (hits[w] || 0) + (s.min || 0); });
    c.goalMin = Math.max(1, +spData().goals.min || 0); c.bestWeek = Math.max(0, ...Object.values(hits));
    const cs = (shared.courses || []).map(gmItems).filter((x) => x.length); c.items = cs.flat().filter((i) => gmTrusted(i.id)).length; c.allN = cs.flat().length; c.allDone = c.items; c.courses = cs.filter((x) => x.length >= 3 && x.every((i) => gmTrusted(i.id))).length;
    c.tasks = L.filter((x) => x.k === "task" && x.pts > 0).length; c.revs = spBoardData().cards.length;
    c.subs = L.filter((x) => x.k === "assign").length; c.early = L.filter((x) => { if (x.k !== "assign" || !x.at) return false; const a = (shared.assignments || []).find((y) => "asg:" + y.id === x.id); return a && spDueTs(a.due) - x.at >= 864e5; }).length;
    const W = Object.keys(gmD().wk).map((k) => gmChallenges(new Date(k + "T00:00:00").getTime(), L).filter((x) => x.done).length); c.chal = W.reduce((a, b) => a + b, 0); c.bestChal = Math.max(0, ...W); return c;
  };
})();
function gmLevel(total) { let i = 0; GM_LV.forEach((l, k) => { if (total >= l[0]) i = k; }); const a = GM_LV[i], b = GM_LV[i + 1]; return { n: i + 1, name: a[1], from: a[0], next: b ? b[0] : 0, nextName: b ? b[1] : "", pct: b ? Math.round((total - a[0]) / (b[0] - a[0]) * 100) : 100, left: b ? b[0] - total : 0 }; }

// ---------- unlocking: once per event, quiet while a focus session is running ----------
const GM = { q: [], on: false, t: 0, f: "all" };
spCheckAchievements = function () { return gmCheck(); };
function gmCheck() {
  if (!ui.currentUser) return []; const d = spData(), g = gmD(), first = !g.init, fresh = []; gmWeek(spWeekStart(Date.now()));
  for (let r = 0; r < 3; r++) { const ctx = spAchContext(); let n = 0; SP_ACH.forEach((a) => { if (!d.ach[a.id] && a.test(ctx)) { d.ach[a.id] = first ? 1 : Date.now(); fresh.push(a); n++; } }); if (!n) break; }
  const ch = gmChallenges(spWeekStart(Date.now())).filter((c) => c.done && !g.cel[spDayKey(c.ws) + c.id]), lv = gmLevel(spLedger().reduce((n, x) => n + x.pts, 0));
  ch.forEach((c) => { g.cel[spDayKey(c.ws) + c.id] = 1; }); const up = lv.n > (g.lv || 1);
  if (first) { g.init = Date.now(); g.lv = lv.n; if (fresh.length || ch.length) GM.q.push({ k: "past", n: fresh.length, lv }); }
  else { ch.forEach((c) => GM.q.push({ k: "chal", c })); fresh.forEach((a) => GM.q.push({ k: "ach", a })); if (up) { g.lv = lv.n; GM.q.push({ k: "lv", lv }); } }
  if (first || fresh.length || ch.length || up) { spSave(); setTimeout(gmPump, 350); } return fresh;
}
function gmPump() {
  if (GM.on || !GM.q.length || !ui.currentUser) return; const a = spGA(); if (a && a.mode === "focus" && !a.paused) return;   // never interrupts studying
  const L = GM.q.splice(0), x = L.find((y) => y.k === "lv") || L.find((y) => y.k === "ach") || L[0], more = L.length - 1; GM.on = true;
  const T = x.k === "lv" ? ["مستوى جديد", x.lv.name, `وصلت المستوى ${x.lv.n}`] : x.k === "ach" ? ["شارة جديدة", x.a.t, x.a.d] : x.k === "chal" ? ["تحدي مكتمل", x.c.t, `+${GM_CHP} نقطة`] : ["رحلتك محسوبة", x.lv.name, `احتسبنا إنجازاتك السابقة: ${x.n} شارة`];
  let el = document.getElementById("gm-pop"); if (!el) { el = document.createElement("div"); el.id = "gm-pop"; el.setAttribute("role", "status"); el.setAttribute("aria-live", "polite"); document.body.appendChild(el); }
  el.innerHTML = `<button type="button" class="gm-pc" onclick="gmPopGo()"><span class="gm-pb">${x.k === "ach" ? gmBadge(x.a.id) : gmLvArt(x.k === "chal" ? 0 : x.lv.n, x.k === "chal" ? "target" : "")}</span><span class="min-w-0"><small>${T[0]}</small><b>${spEsc(T[1])}</b><span>${T[2]}</span>${more ? `<em>ومعها ${more} غيرها</em>` : ""}</span></button><canvas aria-hidden="true"></canvas>`;
  el.classList.remove("on"); void el.offsetWidth; el.classList.add("on"); if (!ngCalm() && !ngLow()) gmConfetti(el.querySelector("canvas"));
  clearTimeout(GM.t); GM.t = setTimeout(gmPopEnd, 5200);
}
function gmPopEnd() { const el = document.getElementById("gm-pop"); if (el) el.classList.remove("on"); clearTimeout(GM.t); GM.on = false; if (GM.q.length) setTimeout(gmPump, 700); }
function gmPopGo() { gmPopEnd(); ui.spHubTab = "ach"; navigateTo("sp-hub"); }
spCelebrate = function (a) { GM.q.push({ k: "ach", a }); gmPump(); };
function gmConfetti(cv) {   // 46 small pieces, 1.7 seconds, then nothing is left running
  const x = cv.getContext("2d"), W = cv.width = 420, H = cv.height = 240, C = ["#35D6F6", "#2E7BFF", "#E7C49E", "#12A472", "#F4F8FF"], P = Array.from({ length: 46 }, () => ({ x: W / 2 + (Math.random() - .5) * 60, y: 84, vx: (Math.random() - .5) * 8, vy: -2 - Math.random() * 5, r: Math.random() * 6, s: 3 + Math.random() * 5, c: C[Math.random() * 5 | 0] })), t0 = performance.now();
  (function f(t) { const k = (t - t0) / 1700; x.clearRect(0, 0, W, H); if (k >= 1 || !cv.isConnected) return; x.globalAlpha = Math.min(1, (1 - k) * 2.2); P.forEach((p) => { p.x += p.vx; p.y += p.vy; p.vy += .17; p.vx *= .985; p.r += .12; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2 * Math.abs(Math.cos(p.r)) + 1); x.restore(); }); requestAnimationFrame(f); })(t0);
}

// ---------- badge art: an original medal, two Sirb wings under a hexagon ----------
const GM_HEX = (r, cx, cy) => { let p = ""; for (let i = 0; i < 6; i++) { const a = (i * 60 - 90) * Math.PI / 180, b = ((i + 1) * 60 - 90) * Math.PI / 180, X = cx + Math.cos(a) * r, Y = cy + Math.sin(a) * r, x2 = cx + Math.cos(b) * r, y2 = cy + Math.sin(b) * r, k = .16; p += `${i ? "L" : "M"}${(X + (x2 - X) * k).toFixed(1)} ${(Y + (y2 - Y) * k).toFixed(1)}L${(x2 + (X - x2) * k).toFixed(1)} ${(y2 + (Y - y2) * k).toFixed(1)}Q${x2.toFixed(1)} ${y2.toFixed(1)} `; const c = ((i + 2) * 60 - 90) * Math.PI / 180, x3 = cx + Math.cos(c) * r, y3 = cy + Math.sin(c) * r; p += `${(x2 + (x3 - x2) * k).toFixed(1)} ${(y2 + (y3 - y2) * k).toFixed(1)}`; } return p + "Z"; };
const GM_H = [GM_HEX(46, 60, 56), GM_HEX(37, 60, 56)];
function gmSvg(ic, c1, c2, t1, t2, cls, txt) {
  const g = "g" + (gmSvg.n = (gmSvg.n || 0) + 1), wing = '<path d="M60 116 26 97 8 104 14 88 34 84z"/><path d="M60 116 94 97l18 7-6-16-20-4z"/>';
  return `<svg class="gm-b ${cls || ""}" viewBox="0 0 120 122" aria-hidden="true"><defs><linearGradient id="${g}m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${t1}"/><stop offset=".5" stop-color="${t2}"/><stop offset=".72" stop-color="${t1}"/><stop offset="1" stop-color="${t2}"/></linearGradient><radialGradient id="${g}e" cx=".35" cy=".25" r=".95"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient></defs>
    <g fill="url(#${g}m)" stroke="${t2}" stroke-width="1">${wing}</g><path d="${GM_H[0]}" fill="url(#${g}m)" stroke="${t2}" stroke-width="1.5"/><path d="${GM_H[1]}" fill="url(#${g}e)" stroke="rgba(0,0,0,.28)" stroke-width="2"/><path d="M28 44Q60 20 92 44 78 34 60 34T28 44Z" fill="#fff" opacity=".3"/>
    ${txt ? `<text x="60" y="70" text-anchor="middle" fill="#fff" font-size="38" font-weight="700" font-family="Alexandria, sans-serif">${txt}</text>` : `<g transform="translate(36 32) scale(2)" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${SP_ICONS[ic] || SP_ICONS.spark}</g>`}</svg>`;
}
function gmBadge(id, locked) { const a = gmA(id), [cat, tier] = GM_B[id], C = GM_CAT[cat], T = GM_TIER[tier]; return locked ? gmSvg(a.ic, "#51608a", "#27345c", "#8b99bd", "#4a5880", "lock") : gmSvg(a.ic, C[1], C[2], T[1], T[2]); }
function gmLvArt(n, ic) { const t = n > 8 ? "d" : n > 5 ? "g" : n > 2 ? "s" : "b", T = GM_TIER[ic ? "g" : t]; return gmSvg(ic || "spark", ic ? "#F2A53A" : "#2E7BFF", ic ? "#9A5A0B" : "#0B1E63", T[1], T[2], "", ic ? "" : n); }

// ---------- the page ----------
function gmProg(id, ctx) { const [h, n] = GM_B[id][2](ctx); return { h: Math.max(0, Math.min(h, n)), n, pct: Math.min(100, Math.round(h / n * 100)) }; }
function gmList(ctx) { const d = spData(); return SP_ACH.map((a) => ({ a, at: d.ach[a.id] || 0, p: gmProg(a.id, ctx), cat: GM_B[a.id][0], tier: GM_B[a.id][1] })).sort((x, y) => (y.at ? 1 : 0) - (x.at ? 1 : 0) || (x.at ? y.at - x.at : y.p.pct - x.p.pct)); }
const gmDate = (t) => (t < 10 ? "<span>قبل التحديث</span>" : `<span data-i18n-skip>${spFmtDate(t)}</span>`);
function gmCards(L) {
  let F = L.filter((x) => GM.f === "all" || (GM.f === "got" ? x.at : x.cat === GM.f)); const n = F.length, cut = !GM.all && n > 12; if (cut) F = F.filter((x) => x.at).concat(F.filter((x) => !x.at).sort((a, b) => b.p.pct - a.p.pct)).slice(0, 12);   // earned first, then the nearest
  return F.map((x) => `<button type="button" class="gm-c ${x.at ? "on" : ""} t-${x.tier}" data-gb="${x.a.id}" onclick="gmOpen('${x.a.id}')" aria-label="${spEsc(x.a.t)}"><span class="gm-art">${gmBadge(x.a.id, !x.at)}</span><b>${x.a.t}</b><small>${x.a.d}</small>${x.at ? `<em class="ok" >${gmDate(x.at)}</em>` : `<span class="gm-pr"><i style="width:${x.p.pct}%"></i></span><em data-i18n-skip>${x.p.h}/${x.p.n}</em>`}</button>`).join("") || `<div class="sp-empty">${spEmptyArt("trophy")}<div class="text-xs font-black mt-1">ما فيه شارات هنا بعد</div></div>` + (cut ? `<button type="button" class="gm-all" onclick="GM.all=true;gmFilter(GM.f)"><span>عرض كل الشارات</span> <b data-i18n-skip>${n}</b></button>` : "");
}
function gmFilter(f) { GM.f = f; const g = document.querySelector(".gm-grid"); if (!g) return; g.innerHTML = gmCards(gmList(spAchContext())); document.querySelectorAll(".gm-fl button").forEach((b) => { const on = b.dataset.f === f; b.classList.toggle("sp-chip-on", on); b.setAttribute("aria-pressed", String(on)); }); gm3Fill(); }
function gmStreak(f) {
  const w0 = spWeekStart(Date.now()), S = new Set(spSessions().map((s) => spDayKey(s.end))), td = spDayKey(Date.now());
  return `<div class="gm-st"><div><b><span data-i18n-skip>${f.streak}</span></b><span>${f.streak > 2 && f.streak < 11 ? "أيام" : "يوم"} <small>سلسلة المذاكرة</small></span></div><div class="gm-wk" aria-label="أيام هذا الأسبوع">${[0, 1, 2, 3, 4, 5, 6].map((i) => { const d = new Date(w0); d.setDate(d.getDate() + i); const k = spDayKey(d.getTime()), on = S.has(k); return `<span class="${on ? "on" : ""} ${k === td ? "td" : ""}" title="${SP_JS_DAYS[i]}"><i>${on ? '<svg viewBox="0 0 24 24"><path d="m6 12.500 4 4 8-9"/></svg>' : ""}</i><small>${SP_JS_DAYS[i].replace("ال", "").slice(0, 3)}</small></span>`; }).join("")}</div><p>${S.has(td) ? "ذاكرت اليوم، سلسلتك محفوظة" : f.streak ? "جلسة تركيز وحدة اليوم تحفظ سلسلتك" : "أول جلسة تركيز تبدأ سلسلتك"}</p></div>`;
}
function gmHTML() {
  gmCheck(); const ctx = spAchContext(), L = gmList(ctx), led = spLedger(), tot = led.reduce((n, x) => n + x.pts, 0), lv = gmLevel(tot), got = L.filter((x) => x.at).length, ws = spWeekStart(Date.now()), ch = gmChallenges(ws), left = Math.max(1, Math.ceil((ws + 7 * 864e5 - Date.now()) / 864e5)), wk = spSum(led, ws, Infinity);
  const near = L.filter((x) => !x.at && x.p.h > 0).slice(0, 3);
  const kinds = { focus: ["focus", "#12A472"], task: ["task", "#F0567A"], assign: ["book", "#2E7BFF"], cards: ["cards", "#9A6BFF"], ach: ["trophy", "#C8912F"], chal: ["target", "#F2A53A"] };
  return `<div class="gm"><section class="gm-top" style="background:var(--hero-bg)"><span class="hm-aur" aria-hidden="true"><i></i><i></i><i></i></span><div class="gm-lv"><span class="gm-lvb">${gmLvArt(lv.n)}</span><div class="min-w-0"><small><span>المستوى</span> <span data-i18n-skip>${lv.n}</span></small><h2>${lv.name}</h2><div class="gm-bar" role="progressbar" aria-valuenow="${lv.pct}" aria-valuemin="0" aria-valuemax="100" aria-label="التقدم للمستوى التالي"><i style="width:${lv.pct}%"></i></div><p>${lv.next ? `<span>باقي</span> <b data-i18n-skip>${lv.left}</b> <span>نقطة على مستوى</span> <b>${lv.nextName}</b>` : "وصلت أعلى مستوى"}</p></div></div>
      ${gmStreak(ctx.f)}<div class="gm-nums"><span><b data-i18n-skip>${tot}</b><small>مجموع نقاطك</small></span><span><b data-i18n-skip>${wk}</b><small>نقاط الأسبوع</small></span><span><b data-i18n-skip>${got}/${L.length}</b><small>الشارات</small></span></div></section>
    <section class="bg-card border border-theme rounded-3xl p-5"><div class="hm-h"><h3>${nvIcon("target")} تحديات الأسبوع</h3><small>${left === 1 ? "آخر يوم" : left === 2 ? "باقي يومين" : `باقي ${left} أيام`}</small></div><div class="gm-ch">${ch.map((c) => `<div class="${c.done ? "done" : ""}"><span class="gm-ci">${spIcon(c.ic)}</span><div class="min-w-0"><b>${c.t}</b><span class="gm-pr"><i style="width:${Math.round(c.have / c.need * 100)}%"></i></span><small>${c.done ? `<span>اكتمل</span>` : `<span data-i18n-skip>${c.have}/${c.need}</span> ${c.u ? `<span>${c.u}</span>` : ""}`}</small></div><em dir="ltr">+${GM_CHP}</em></div>`).join("")}</div><p class="gm-note">نفس التحديات لكل الدفعة، وتتجدد كل أحد. تنحسب من سجلاتك تلقائياً.</p></section>
    <section class="bg-card border border-theme rounded-3xl p-5"><div class="hm-h"><h3>${nvIcon("trophy")} شاراتك</h3><small>اضغط أي شارة لاستعراضها</small></div>${near.length ? `<p class="gm-near"><span>الأقرب لك:</span> ${near.map((x) => `<button type="button" onclick="gmOpen('${x.a.id}')">${x.a.t} <b data-i18n-skip>${x.p.pct}%</b></button>`).join("")}</p>` : ""}
      <div class="gm-fl" role="group" aria-label="تصفية الشارات">${[["all", "الكل"], ["got", "حصلت عليها"]].concat(Object.keys(GM_CAT).map((k) => [k, GM_CAT[k][0]])).map(([k, l]) => `<button type="button" class="sp-chip ${GM.f === k ? "sp-chip-on" : ""}" data-f="${k}" aria-pressed="${GM.f === k}" onclick="gmFilter('${k}')">${l}</button>`).join("")}</div><div class="gm-grid">${gmCards(L)}</div></section>
    <div class="hm-cols"><section class="bg-card border border-theme rounded-3xl p-5"><div class="hm-h"><h3>${nvIcon("cal")} سجل النقاط</h3><small data-i18n-skip>${led.length}</small></div><div class="gm-led">${led.slice(0, 40).map((x) => `<div class="sp-led"><span class="sp-ev-ic" style="--c:${kinds[x.k][1]}">${spIcon(kinds[x.k][0])}</span><span class="flex-1 min-w-0"><span class="block text-xs font-bold truncate" dir="auto">${spEsc(x.t)}</span><span class="block text-[11px] text-muted">${x.at ? spFmtDate(x.at) : "تاريخ غير مسجل"}${x.capped ? " • تجاوز الحد اليومي" : ""}${x.note ? " • " + spEsc(x.note) : ""}</span></span><b class="tabular-nums ${x.pts ? "text-emerald-400" : "text-muted"}" dir="ltr">+${x.pts}</b></div>`).join("") || `<div class="sp-empty">${spEmptyArt("trophy")}<div class="text-xs font-black mt-1">ما فيه نقاط بعد</div></div>`}</div></section>${spPointsRulesHTML()}</div></div>`;
}
// ---------- badge viewer ----------
function gmOpen(id) {
  const a = gmA(id), ctx = spAchContext(), at = spData().ach[id], p = gmProg(id, ctx), [cat, tier] = GM_B[id], g = gmD(), sh = g.show.includes(id); let m = document.getElementById("gm-view");
  if (!m) { m = document.createElement("div"); m.id = "gm-view"; m.className = "hidden fixed inset-0 z-[74] bg-black/70 backdrop-blur-sm items-center justify-center p-4"; m.onclick = (e) => { if (e.target === m) gmClose(); }; document.body.appendChild(m); document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !m.classList.contains("hidden")) gmClose(); }); }
  GM.back = document.activeElement;
  m.innerHTML = `<div class="gm-v bg-card border border-theme sp-pop" role="dialog" aria-modal="true" aria-labelledby="gm-vh"><button type="button" class="gm-x" onclick="gmClose()" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button><div class="gm-3d ${at ? "" : "lock"}" style="--g:${GM_CAT[cat][1]}">${gmBadge(id, !at)}</div><small><span>${GM_CAT[cat][0]}</span>${hmDot}<span>${GM_TIER[tier][0]}</span></small><h3 id="gm-vh">${a.t}</h3><p>${a.d}</p>
    ${at ? `<em class="ok"><span>حصلت عليها</span> ${gmDate(at)}</em><button type="button" class="btn-primary text-xs px-4 py-2.5" onclick="gmShow('${id}')" aria-pressed="${sh}">${sh ? "إزالة من واجهتي" : "اعرضها في واجهتي"}</button><p class="gm-note">واجهتك 3 شارات تظهر بجانبك في لوحة المنافسة، إذا كنت مشارك.</p>` : `<span class="gm-pr big"><i style="width:${p.pct}%"></i></span><em data-i18n-skip>${p.h}/${p.n}</em>`}</div>`;
  m.classList.remove("hidden"); m.classList.add("flex"); m.querySelector(".gm-x").focus({ preventScroll: true }); gm3View(m.querySelector(".gm-3d"), id, !!at);
}
function gmClose() { const m = document.getElementById("gm-view"); if (!m || m.classList.contains("hidden")) return; m.classList.add("hidden"); m.classList.remove("flex"); gm3Stop(); m.innerHTML = ""; if (GM.back && GM.back.isConnected) GM.back.focus({ preventScroll: true }); }
function gmShow(id) { const g = gmD(), i = g.show.indexOf(id); if (i >= 0) g.show.splice(i, 1); else { g.show.unshift(id); g.show = g.show.slice(0, 3); } spSave(); spBoardSoon(); showToast(i >= 0 ? "انشالت من واجهتك" : "صارت في واجهتك", "success"); gmOpen(id); }

// ---------- the same medals in real 3D (three.js, only while the page is open) ----------
const G3 = { p: null, r: null, geo: {}, raf: 0, cur: null, img: {} };
function gm3Load() {
  if (G3.p) return G3.p; if (ngLow() || !sp3Supported()) return (G3.p = Promise.reject(0));
  return (G3.p = import(SP3.url).then((T) => {
    const r = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power", preserveDrawingBuffer: true }); r.outputColorSpace = T.SRGBColorSpace; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.12; r.setClearColor(0, 0);
    const s = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 50); cam.position.set(0, 0, 7);
    const pm = new T.PMREMGenerator(r), env = new T.Scene(); env.background = new T.Color(0x6a7898);
    [[0, 7, 3, 0xffffff, 8, 3, 4], [-7, 2, 4, 0xdff0ff, 2.5, 7, 3.4], [7, 1, 4, 0xfff0d8, 2.5, 7, 3], [0, -7, 2, 0x1a2550, 9, 5, 1], [-3, 4, 7, 0xffffff, 1.2, 3, 3], [0, 0, 9, 0x39466c, 5, 5, 1]].forEach(([x, y, z, c, w, h, k]) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); });
    s.environment = pm.fromScene(env, .02).texture; pm.dispose(); const k = new T.DirectionalLight(0xffffff, 1.5); k.position.set(-3, 4, 6); s.add(k); Object.assign(G3, { T, r, s, cam }); return G3;
  }).catch((e) => { G3.p = Promise.reject(e); G3.p.catch(() => {}); throw e; }));
}
function gm3Icon(ic) {   // the line icon becomes polished rods
  const T = G3.T, box = document.createElementNS("http://www.w3.org/2000/svg", "svg"); box.innerHTML = SP_ICONS[ic] || SP_ICONS.spark; box.style.cssText = "position:absolute;width:0;height:0"; document.body.appendChild(box); const g = new T.Group(), ps = [];
  [...box.children].forEach((el) => {
    const d = el.getAttribute("d"), subs = []; if (d) { let pre = ""; d.match(/[Mm][^Mm]*/g).forEach((m) => { const p = document.createElementNS("http://www.w3.org/2000/svg", "path"); if (m[0] === "m" && pre) { const q = document.createElementNS("http://www.w3.org/2000/svg", "path"); q.setAttribute("d", pre); const e = q.getPointAtLength(1e6); m = m.replace(/^m\s*(-?[\d.]+)[\s,]*(-?[\d.]+)/, (_, x, y) => `M${e.x + +x} ${e.y + +y}`).replace(/^(M\S+ \S+)\s*(?=[-\d.])/, "$1l"); } p.setAttribute("d", m); pre = m; subs.push(p); }); } else subs.push(el);
    subs.forEach((p) => { let n = 0; try { n = p.getTotalLength(); } catch (e) {} if (n < .05) { const q = p.getPointAtLength(0); ps.push([q]); return; } const k = Math.max(2, Math.ceil(n / .55)), a = []; for (let i = 0; i <= k; i++) a.push(p.getPointAtLength(n * i / k)); ps.push(a); });
  });
  box.remove(); const S = .083, v = (q) => new T.Vector3((q.x - 12) * S, (12 - q.y) * S, 0), R = .082;
  ps.forEach((a) => { const P = a.map(v); if (P.length > 1) { const c = new T.CurvePath(); for (let i = 1; i < P.length; i++) c.add(new T.LineCurve3(P[i - 1], P[i])); g.add(new T.Mesh(new T.TubeGeometry(c, P.length * 2, R, 8))); } [P[0], P[P.length - 1]].forEach((q) => { const b = new T.Mesh(new T.SphereGeometry(R, 10, 8)); b.position.copy(q); g.add(b); }); }); return g;
}
function gm3Make(id, on) {
  const T = G3.T, [cat, tier] = GM_B[id], C = GM_CAT[cat], M = GM_TIER[tier], root = new T.Group(), hex = (r) => { const s = new T.Shape(), k = .16, V = []; for (let i = 0; i < 6; i++) { const a = (i * 60 + 90) * Math.PI / 180; V.push([Math.cos(a) * r, Math.sin(a) * r]); } V.forEach((p, i) => { const q = V[(i + 1) % 6], n = V[(i + 2) % 6], L = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; if (!i) s.moveTo(...L(p, q, k)); s.lineTo(...L(q, p, k)); s.quadraticCurveTo(...q, ...L(q, n, k)); }); return s; };
  const ex = (s, d, b) => { const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 5, curveSegments: 10 }); g.translate(0, 0, -d / 2); return g; };
  const metal = new T.MeshPhysicalMaterial({ color: on ? new T.Color(M[2]).lerp(new T.Color(M[1]), .3) : 0x5b6a92, metalness: 1, roughness: on ? .22 : .5, clearcoat: on ? .6 : 0, clearcoatRoughness: .2, envMapIntensity: on ? 1.5 : .7 }), enamel = new T.MeshPhysicalMaterial({ color: on ? new T.Color(C[1]).lerp(new T.Color(C[2]), .2) : 0x26345c, metalness: 0, roughness: .42, clearcoat: .8, clearcoatRoughness: .12, envMapIntensity: on ? .62 : .4 }), white = new T.MeshPhysicalMaterial({ color: on ? 0xffffff : 0x8391b8, metalness: on ? .15 : .4, roughness: .25, clearcoat: 1, envMapIntensity: .9 });
  const rim = hex(1.36); rim.holes.push(hex(1.1)); root.add(new T.Mesh(ex(rim, .3, .06), metal)); const plate = new T.Mesh(ex(hex(1.12), .1, .02), enamel); root.add(plate); const back = new T.Mesh(ex(hex(1.12), .04, .02), metal); back.position.z = -.12; root.add(back);
  const w = new T.Shape(); w.moveTo(0, -1.72); w.lineTo(1.0, -1.16); w.lineTo(1.52, -1.36); w.lineTo(1.34, -.9); w.lineTo(.76, -.8); w.lineTo(0, -1.2); w.closePath(); const wg = ex(w, .12, .045), a = new T.Mesh(wg, metal), b = new T.Mesh(wg, metal); a.position.z = b.position.z = -.12; b.scale.x = -1; root.add(a, b); metal.side = T.DoubleSide;
  if (tier === "d" || tier === "g") { const gem = new T.Mesh(new T.OctahedronGeometry(.2, 0), tier === "d" ? new T.MeshPhysicalMaterial({ color: on ? 0x9ff0ff : 0x5b6a92, metalness: .1, roughness: .05, clearcoat: 1, flatShading: true, envMapIntensity: 2 }) : metal); gem.position.set(0, 1.5, .02); gem.scale.y = 1.25; root.add(gem); }
  const ic = gm3Icon(gmA(id).ic); ic.traverse((o) => { if (o.isMesh) o.material = white; }); ic.position.z = .11; ic.scale.setScalar(.92); root.add(ic); root.position.y = .12; const h = new T.Group(); h.add(root); return h;
}
function gm3Free(o) { const ms = new Set(); o.traverse((m) => { if (m.isMesh) { m.geometry.dispose(); ms.add(m.material); } }); ms.forEach((m) => m.dispose()); }
function gm3Shot(id, on) {
  const k = id + on; if (G3.img[k]) return G3.img[k]; const o = gm3Make(id, on), c = document.createElement("canvas"); c.width = c.height = 208; o.rotation.set(-.06, -.26, 0); G3.s.add(o); G3.r.setPixelRatio(1); G3.r.setSize(208, 208, false); G3.cam.aspect = 1; G3.cam.updateProjectionMatrix(); G3.r.render(G3.s, G3.cam); c.getContext("2d").drawImage(G3.r.domElement, 0, 0); G3.s.remove(o); gm3Free(o); return (G3.img[k] = c);
}
function gm3Fill() {   // one medal per idle slice, so scrolling never stops
  if (!document.querySelector(".gm-grid")) return; gm3Load().then(() => {
    const step = () => { if (G3.raf) return setTimeout(step, 400); const b = [...document.querySelectorAll(".gm-c:not([data-g3])")].find((x) => x.offsetParent); if (!b || !G3.r) return; b.dataset.g3 = "1"; try { const c = gm3Shot(b.dataset.gb, b.classList.contains("on")), v = document.createElement("canvas"); v.width = v.height = 208; v.getContext("2d").drawImage(c, 0, 0); const h = b.querySelector(".gm-art"); h.appendChild(v); h.classList.add("d3"); } catch (e) { console.warn("sp badge", e); return; } (window.requestIdleCallback || setTimeout)(step, { timeout: 300 }); }; setTimeout(step, 650);
  }).catch(() => {});
}
function gm3Stop() { cancelAnimationFrame(G3.raf); G3.raf = 0; if (G3.cur) { G3.s.remove(G3.cur); gm3Free(G3.cur); G3.cur = null; } if (G3.r && G3.r.domElement.parentNode) G3.r.domElement.remove(); }
function gm3View(host, id, on) {
  gm3Load().then(() => {
    if (!host.isConnected) return; gm3Stop(); const o = G3.cur = gm3Make(id, on), el = G3.r.domElement, S = host.clientWidth || 260; G3.s.add(o); G3.r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); G3.r.setSize(S, S, false); G3.cam.aspect = 1; G3.cam.updateProjectionMatrix(); el.className = "gm-cv"; host.appendChild(el); host.classList.add("d3");
    let v = ngCalm() ? 0 : .16, x = null, y = 0, ry = -.5, rx = .1; const t0 = performance.now(), calm = ngCalm();
    el.onpointerdown = (e) => { x = e.clientX; y = e.clientY; try { el.setPointerCapture(e.pointerId); } catch (_) {} }; el.onpointermove = (e) => { if (x === null) return; v = (e.clientX - x) * .012; ry += v; rx = Math.max(-.6, Math.min(.6, rx + (e.clientY - y) * .006)); x = e.clientX; y = e.clientY; }; el.onpointerup = el.onpointercancel = () => { x = null; };
    const f = (t) => { if (!host.isConnected || !G3.cur) return gm3Stop(); G3.raf = requestAnimationFrame(f); if (x === null) { v *= .95; ry += v; if (!calm && Math.abs(v) < .004) ry += (Math.sin((t - t0) / 1500) * .5 - ((ry + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) + Math.PI) * .04; } o.rotation.set(rx, ry, 0); G3.r.render(G3.s, G3.cam); }; G3.raf = requestAnimationFrame(f);
  }).catch(() => {});
}
function gm3Drop() { if (!G3.r) return; gm3Stop(); G3.s.environment && G3.s.environment.dispose(); G3.r.dispose(); G3.r.forceContextLoss(); G3.r = null; G3.p = null; G3.s = null; }

// ---------- competition is opt-in: nothing leaves the student's record before a choice ----------
function gmJoined() { return spBoardData().join === true; }
(function () {
  const pub = spBoardPublish; spBoardPublish = function () { if (!ui.currentUser) return; const B = spBoardData(); if (B.join === true) return spBoard.srv ? undefined : pub.apply(this, arguments); if (!B.clr) { const db = spBoardCloud(); if (db) { B.clr = 1; spSave(); db.collection("sirb_board").doc(B.bid).delete().catch(() => {}); } } };   // entries published before consent existed are removed
  const vis = spBoardSetVis; spBoardSetVis = function (v) { const B = spBoardData(), was = B.join === true; B.join = true; B.at = B.at || Date.now(); if (was) return vis.apply(this, arguments); if (B.vis === v) B.vis = v === "anon" ? "name" : "anon"; return vis.apply(this, arguments); };
  const ent = spMyEntry; spMyEntry = function () { const e = ent.apply(this, arguments), g = gmD(), d = spData(); const s = g.show.filter((id) => d.ach[id]); e.badges = s.concat(e.badges.filter((b) => !s.includes(b))).slice(0, 6); e.lv = gmLevel(e.total).n; return e; };
  const cl = spCleanEntry; spCleanEntry = function (x) { const e = cl.apply(this, arguments); e.lv = Math.max(1, Math.min(GM_LV.length, Math.round(+x.lv || 0))) || 1; e.srv = x.srv === 1; return e; };
  const priv = spPrivacyCardHTML; spPrivacyCardHTML = function () {
    const j = gmJoined(), h = priv.apply(this, arguments);
    return j ? h.replace(/<\/div>\s*$/, `<button type="button" class="gm-leave" onclick="gmLeave()">الانسحاب من المنافسة وحذف مشاركتي</button></div>`) : h.replace(/aria-checked="true"/, 'aria-checked="false"').replace("sp-vis-on", "").replace("هويتك في المنافسة", "تبي تشارك في المنافسة؟").replace('<p class="text-[11px]', '<p class="gm-opt">المشاركة اختيارية. ما ينرسل أي شي عنك للوحة قبل ما تختار، وتقدر تنسحب متى ما تبي.</p><p class="text-[11px]');
  };
  const board = spBoardHTML; spBoardHTML = function () {
    const j = gmJoined(); let h = board.apply(this, arguments), srv = !!spBoard.srv;
    h = h.replace("إحصائياتي ←", "إحصائياتي");
    const note = `<div class="sp-note">${nvIcon("shield")} <span>${srv ? "النقاط موثّقة: محسوبة على الخادم، ولا تتعدل من جهاز الطالب." : "النقاط محسوبة من سجلات كل طالب على جهازه. التوثيق من الخادم ما تفعّل بعد، فاعتبر الترتيب ودّي."}</span></div>`;
    h = h.replace('<div class="sp-podium">', note + (j ? "" : '<div class="gm-prv">ترتيبك هنا يظهر لك وحدك، لأنك ما شاركت بعد.</div>') + '<div class="sp-podium">');
    if (!j) { const p = spPrivacyCardHTML(); h = h.replace(p, "").replace('<section class="sp-lb space-y-4">', '<section class="sp-lb space-y-4">' + p); } return h;
  };
  const who = spBadgeIcons; spBadgeIcons = function (ids) { return ids.slice(0, 3).map((id) => (GM_B[id] ? `<span class="gm-mini" title="${spEsc(gmA(id).t)}">${gmBadge(id)}</span>` : "")).join("") || who.call(this, []); };
  const rules = spPointsRulesHTML; spPointsRulesHTML = function () { return rules.apply(this, arguments).replace('<div><b>إنجاز جديد</b>', `<div><b>تحدي أسبوعي مكتمل</b><span>${GM_CHP} نقطة لكل تحدي، ثلاثة تحديات بالأسبوع</span></div><div><b>إنجاز جديد</b>`).replace("ما فيه نقاط لفتح صفحة أو ضغط زر.", "ما فيه نقاط لفتح صفحة أو ضغط زر."); };
  // when the server writes the board, its numbers replace the ones worked out on the device
  spBoardFetch = function (force) {
    if (!ui.currentUser) return; if (!force && (spBoard.loading || Date.now() - spBoard.at < 45000)) return; const mine = Object.assign(spMyEntry(), { me: true }), db = spBoardCloud(); if (!db) { spBoard.list = [mine]; spBoard.at = Date.now(); spBoard.err = "local"; return; }
    spBoard.loading = true; const uid = spUid();
    db.collection("sirb_board").where("cohort", "==", spCohort()).limit(400).get().then((snap) => {
      if (spUid() !== uid) return; const B = spBoardData(); let list = [], me = null; snap.forEach((doc) => { const x = doc.data(); if (!x || x.v !== 1) return; const e = spCleanEntry(x); if (doc.id === B.bid) me = e; else list.push(e); });
      spBoard.srv = list.some((e) => e.srv) || !!(me && me.srv); if (spBoard.srv) list = list.filter((e) => e.srv); list.push(spBoard.srv && me && me.srv ? Object.assign(me, { me: true }) : mine); spBoard.list = list; spBoard.at = Date.now(); spBoard.err = "";
    }).catch((x) => { spBoard.list = spBoard.list && spBoard.list.length > 1 ? spBoard.list.filter((e) => !e.me).concat([mine]) : [mine]; spBoard.at = Date.now(); spBoard.err = "net"; console.warn("sp board", x && x.code); }).finally(() => { spBoard.loading = false; if (ui.currentUser && ui.page === "sp-hub" && ui.spHubTab === "board") { spBoardRankCheck(); spKeepScroll(); } });
  };
})();
function gmLeave() { spConfirm("تنسحب من المنافسة؟ تنحذف مشاركتك من اللوحة، ونقاطك تبقى لك.", "انسحاب", () => { const B = spBoardData(), db = spBoardCloud(), old = B.bid; B.join = false; B.bid = spRandId(); B.clr = 1; spSave(); if (db) db.collection("sirb_board").doc(old).delete().catch(() => {}); spBoard.lastPub = ""; spBoard.at = 0; showToast("انسحبت من المنافسة وانحذفت مشاركتك", "success"); renderCurrentPage(); }); }

// ---------- one hub, fewer tabs: the summary moved to the command center, the two statistics tabs became one ----------
const GM_TABS = [["board", "منافسة الدفعة", "fa-trophy"], ["analytics", "تحليلاتي", "fa-chart-column"], ["planner", "مخطط المذاكرة", "fa-calendar-check"], ["goals", "أهدافي", "fa-bullseye"], ["library", "مكتبتي", "fa-book-bookmark"]];
const GM_ALIAS = { me: "analytics", overview: "analytics", ach: "analytics" };
spHubHTML = function () {
  const t = ui.spHubTab = GM_ALIAS[ui.spHubTab] || ui.spHubTab || "analytics", V = { board: spBoardHTML, analytics: spAnalyticsHTML, planner: spPlannerHTML, goals: spGoalsHTML, library: spLibraryHTML };
  return `<section class="bg-card border border-theme rounded-3xl p-4 lg:p-5"><div class="flex flex-wrap gap-2" role="tablist">${GM_TABS.map(([k, l, ic]) => nurTabBtn(k, t, l, ic, "spHubTabSet")).join("")}</div></section>${(V[t] || spAnalyticsHTML)()}`;
};
SP_VIEWS["sp-hub"].html = () => spHubHTML(); ui.spHubTab = "analytics";
spAchievementsHTML = () => "";   // the badges now live in one place
SP_AFTER.push(() => {
  if (!ui.currentUser) { GM.q = []; gmPopEnd(); gmClose(); GM.boot = 0; gm3Drop(); return; }
  if (!GM.boot) { GM.boot = 1; setTimeout(() => ui.currentUser && gmCheck(), 1500); } if (document.querySelector(".gm-grid")) { clearTimeout(G3.idle); gm3Fill(); } else if (G3.r) { clearTimeout(G3.idle); G3.idle = setTimeout(gm3Drop, 2e4); } if (GM.q.length) gmPump();
});
