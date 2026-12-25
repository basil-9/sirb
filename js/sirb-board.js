// ============================================================================
// SIRB Cohort Leaderboard — منافسة الدفعة
// Points are derived from the student's own records every time they are read (one source of
// truth, nothing to double count): completed Focus Grove sessions, completed study tasks,
// submitted assignments, flashcard review sessions and unlocked achievements.
// A small public summary (no grades, no files, no unid) is written to Firestore collection
// `sirb_board`, one document per participant, keyed by a random board id that only the
// student's private progress record knows. Anonymous participants publish no name at all,
// and switching visibility starts a fresh board id so old and new entries can't be linked.
// Server-side recomputation + security rules are described in the delivery report.
// ============================================================================
const SP_PTS = { per5: 1, sessMax: 12, focusDayMax: 60, task: 5, taskDayMax: 10, taskMinAgeMs: 15 * 60000, assign: 10, cards: 4, cardsDayMax: 3, cardsMin: 10, ach: 15 };
const spBoard = { list: null, at: 0, loading: false, err: "", timer: 0, pubTimer: 0, lastPub: "" };

function spBoardData() {
  const d = spData();
  if (!d.board || typeof d.board !== "object") d.board = {};
  const b = d.board;
  if (!b.bid) b.bid = spRandId();
  if (!b.alias) b.alias = 1 + Math.floor(Math.random() * 998);
  if (b.vis !== "anon" && b.vis !== "name") b.vis = "name";
  if (!b.hist || typeof b.hist !== "object") b.hist = {};
  if (!b.taskAt || typeof b.taskAt !== "object") b.taskAt = {};
  if (!Array.isArray(b.cards)) b.cards = [];
  return b;
}
function spRandId() { const a = new Uint8Array(12); (window.crypto || {}).getRandomValues ? crypto.getRandomValues(a) : a.forEach((_, i) => { a[i] = Math.random() * 256; }); return [...a].map((x) => x.toString(16).padStart(2, "0")).join(""); }
function spMonthStart(ts) { const d = new Date(ts); return new Date(d.getFullYear(), d.getMonth(), 1).getTime(); }
function spMonthKey(ts) { const d = new Date(ts); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); }
function spAliasTxt(n) { return "طالب مجهول #" + String(n).padStart(3, "0"); }

// ---------- the ledger (why each point was given) ----------
function spMyTasks() {
  const unid = spUid();
  return (shared.studentTasks || []).filter((t) => t && (String(t.creatorUnid) === unid || (t.memberUnids || []).map(String).includes(unid)));
}
function spTaskDoneAt(t, B) {
  if (B.taskAt[t.id]) return B.taskAt[t.id];
  const log = userProgress.weeklyLog || {};   // older completions: the week they were logged in
  const wk = Object.keys(log).find((k) => log[k] && log[k].tasks && log[k].tasks["tsk_" + t.id]);
  return wk ? new Date(wk + "T12:00:00").getTime() : 0;
}
function spLedger() {
  if (!ui.currentUser) return [];
  const B = spBoardData(), unid = spUid(), out = [];
  const day = {};   // per-day caps
  const cap = (kind, ts, max, pts) => { const k = kind + spDayKey(ts || 0); const used = day[k] || 0; const give = Math.max(0, Math.min(pts, max - used)); day[k] = used + give; return give; };
  spSessions().slice().sort((a, b) => a.end - b.end).forEach((s) => {
    const raw = Math.min(SP_PTS.sessMax, Math.floor((+s.min || 0) / 5) * SP_PTS.per5);
    const pts = cap("f", s.end, SP_PTS.focusDayMax, raw);
    if (raw > 0) out.push({ id: "focus:" + s.id, k: "focus", pts, at: s.end, t: `جلسة تركيز ${s.min} د`, capped: pts < raw });
  });
  spMyTasks().filter((t) => (t.doneBy || []).map(String).includes(unid) || ((t.memberUnids || []).length <= 1 && t.done))
    .map((t) => ({ t, at: spTaskDoneAt(t, B) })).sort((a, b) => a.at - b.at).forEach(({ t, at }) => {
      if (t.createdAt && at && at - t.createdAt < SP_PTS.taskMinAgeMs) { out.push({ id: "task:" + t.id, k: "task", pts: 0, at, t: "مهمة أُنجزت مباشرة بعد إنشائها: " + t.title, note: "ما تنحسب" }); return; }
      const pts = at ? cap("t", at, SP_PTS.taskDayMax * SP_PTS.task, SP_PTS.task) : SP_PTS.task;
      out.push({ id: "task:" + t.id, k: "task", pts, at, t: "مهمة دراسية: " + (t.title || ""), capped: pts < SP_PTS.task });
    });
  const asg = new Map(((typeof getVisibleTasksAndAssignments === "function" ? getVisibleTasksAndAssignments().assignments : shared.assignments) || []).map((a) => [a.id, a]));
  Object.keys(userProgress.submittedAssignments || {}).forEach((id) => {
    if (!userProgress.submittedAssignments[id] || !asg.has(id)) return;
    out.push({ id: "asg:" + id, k: "assign", pts: SP_PTS.assign, at: (userProgress.submittedAt || {})[id] || 0, t: "تسليم: " + (asg.get(id).title || "") });
  });
  B.cards.slice().sort((a, b) => a.at - b.at).forEach((c) => {
    const pts = cap("c", c.at, SP_PTS.cardsDayMax * SP_PTS.cards, SP_PTS.cards);
    out.push({ id: "cards:" + c.id, k: "cards", pts, at: c.at, t: `مراجعة ${c.n} بطاقات`, capped: pts < SP_PTS.cards });
  });
  const ach = spData().ach || {};
  Object.keys(ach).forEach((id) => { const a = SP_ACH.find((x) => x.id === id); if (a) out.push({ id: "ach:" + id, k: "ach", pts: SP_PTS.ach, at: ach[id] || 0, t: "إنجاز: " + a.t }); });
  const seen = new Set();
  return out.filter((x) => (seen.has(x.id) ? false : seen.add(x.id))).sort((a, b) => (b.at || 0) - (a.at || 0));
}
function spSum(L, from, to) { return L.reduce((n, x) => n + ((x.at >= from && x.at < to) ? x.pts : 0), 0); }
function spMyStats(now) {
  now = now || Date.now();
  const L = spLedger(), wk = spWeekStart(now), pwk = wk - 7 * 864e5, mo = spMonthStart(now);
  const pm = spMonthStart(mo - 864e5);
  const f = spFocusStats();
  const tasks = L.filter((x) => x.k === "task" && x.pts > 0).length + L.filter((x) => x.k === "assign").length;
  const inP = (k, a, b) => L.filter((x) => x.k === k && x.at >= a && x.at < b);
  const focusIn = (a, b) => spSessions().filter((s) => s.end >= a && s.end < b).reduce((n, s) => n + (s.min || 0), 0);
  return {
    L, total: L.reduce((n, x) => n + x.pts, 0),
    week: spSum(L, wk, Infinity), prevWeek: spSum(L, pwk, wk), month: spSum(L, mo, Infinity), prevMonth: spSum(L, pm, mo),
    tasks, weekTasks: inP("task", wk, Infinity).filter((x) => x.pts > 0).length + inP("assign", wk, Infinity).length,
    prevWeekTasks: inP("task", pwk, wk).filter((x) => x.pts > 0).length + inP("assign", pwk, wk).length,
    focusMin: f.minutes, weekFocus: focusIn(wk, Infinity), prevWeekFocus: focusIn(pwk, wk),
    badges: Object.entries(spData().ach || {}).sort((a, b) => b[1] - a[1]).map((x) => x[0]).slice(0, 6),
    wk, mo
  };
}

// ---------- the public summary ----------
function spCohort() { return String((ui.currentUser && (ui.currentUser.batch || (typeof BATCH_NAME !== "undefined" ? BATCH_NAME : ""))) || "").slice(0, 80); }
function spMyEntry() {
  const B = spBoardData(), S = spMyStats(), u = ui.currentUser || {};
  const anon = B.vis === "anon";
  const e = {
    v: 1, cohort: spCohort(), anon, alias: B.alias,
    wk: spDayKey(S.wk), wPts: S.week, pwPts: S.prevWeek, mo: spMonthKey(S.mo), mPts: S.month,
    total: S.total, tasks: S.tasks, focusMin: S.focusMin, badges: S.badges, updatedAt: Date.now()
  };
  if (!anon) { const parts = String(u.name || "").trim().split(/\s+/); e.name = parts.slice(0, 2).join(" ").slice(0, 40); }
  try { const au = firebase.auth().currentUser; if (au) e.uid = au.uid; } catch (x) {}
  return e;
}
function spBoardCloud() { return typeof cloud !== "undefined" && cloud.hasFirebase && cloud.db ? cloud.db : null; }
function spBoardPublish(force) {
  if (!ui.currentUser || isEffectiveAdmin() && !ui.currentUser.batch) return;
  const e = spMyEntry(), sig = JSON.stringify(Object.assign({}, e, { updatedAt: 0 }));
  if (!force && sig === spBoard.lastPub) return;
  spBoard.lastPub = sig;
  const db = spBoardCloud(); if (!db) return;
  const B = spBoardData();
  db.collection("sirb_board").doc(B.bid).set(e).catch((x) => console.warn("sp board publish", x && x.code));
}
function spBoardSoon() { clearTimeout(spBoard.pubTimer); spBoard.pubTimer = setTimeout(() => { spBoardPublish(); if (ui.page === "sp-hub" && (ui.spHubTab === "board" || ui.spHubTab === "me")) spBoardFetch(true); }, 2500); }
function spBoardSetVis(v) {
  const B = spBoardData();
  if (B.vis === v) return;
  const old = B.bid;
  B.vis = v; B.bid = spRandId(); B.alias = 1 + Math.floor(Math.random() * 998);   // a new identity: old and new entries can't be linked
  spSave();
  const db = spBoardCloud(); if (db) db.collection("sirb_board").doc(old).delete().catch(() => {});
  spBoard.lastPub = ""; spBoardPublish(true);
  spBoard.at = 0;
  showToast(v === "anon" ? "صرت مشارك مجهول: اسمك ما يظهر لزملائك" : "اسمك يظهر الحين في ترتيب الدفعة", "success");
  renderCurrentPage();
}
function spBoardFetch(force) {
  if (!ui.currentUser) return;
  if (!force && (spBoard.loading || Date.now() - spBoard.at < 45000)) return;
  const mine = Object.assign(spMyEntry(), { me: true });
  const db = spBoardCloud();
  if (!db) { spBoard.list = [mine]; spBoard.at = Date.now(); spBoard.err = "local"; return; }
  spBoard.loading = true;
  db.collection("sirb_board").where("cohort", "==", spCohort()).limit(400).get().then((snap) => {
    const B = spBoardData(), list = [];
    snap.forEach((doc) => { if (doc.id !== B.bid) { const x = doc.data(); if (x && x.v === 1) list.push(spCleanEntry(x)); } });
    list.push(mine);
    spBoard.list = list; spBoard.at = Date.now(); spBoard.err = "";
  }).catch((x) => { spBoard.list = spBoard.list && spBoard.list.length > 1 ? spBoard.list.filter((e) => !e.me).concat([mine]) : [mine]; spBoard.at = Date.now(); spBoard.err = "net"; console.warn("sp board", x && x.code); })
    .finally(() => { spBoard.loading = false; if (ui.page === "sp-hub" && (ui.spHubTab === "board" || ui.spHubTab === "me")) { spBoardRankCheck(); spKeepScroll(); } });
}
// only the fields the board shows are kept from other students' entries
function spCleanEntry(x) {
  const n = (v) => Math.max(0, Math.min(1e6, Math.round(+v || 0)));
  const e = { anon: !!x.anon, alias: n(x.alias) % 1000, wk: String(x.wk || ""), wPts: n(x.wPts), pwPts: n(x.pwPts), mo: String(x.mo || ""), mPts: n(x.mPts), total: n(x.total), tasks: n(x.tasks), focusMin: n(x.focusMin), badges: (Array.isArray(x.badges) ? x.badges : []).filter((b) => SP_ACH.some((a) => a.id === b)).slice(0, 6) };
  if (!e.anon && x.name) e.name = String(x.name).slice(0, 40);
  return e;
}
function spKeepScroll() { const y = window.scrollY; renderCurrentPage(); window.scrollTo(0, y); }
function spRanked(period) {
  const now = Date.now(), wk = spDayKey(spWeekStart(now)), mo = spMonthKey(now);
  const val = (e) => period === "week" ? (e.wk === wk ? e.wPts : 0) : period === "month" ? (e.mo === mo ? e.mPts : 0) : e.total;
  const list = (spBoard.list || []).map((e) => Object.assign({}, e, { p: val(e) }));
  list.sort((a, b) => b.p - a.p || b.total - a.total || a.alias - b.alias);
  let r = 0, last = null;
  list.forEach((e, i) => { if (e.p !== last) { r = i + 1; last = e.p; } e.rank = r; });
  return list;
}
function spBoardRankCheck() {
  const B = spBoardData(), wkKey = spDayKey(spWeekStart(Date.now()));
  const w = spRanked("week").find((e) => e.me), o = spRanked("all").find((e) => e.me);
  if (!w || !o || (spBoard.list || []).length < 2) return;
  const prev = B.hist[wkKey];
  B.hist[wkKey] = { w: w.p > 0 ? w.rank : null, o: o.rank, n: spBoard.list.length, p: w.p };
  const keys = Object.keys(B.hist).sort(); if (keys.length > 26) keys.slice(0, keys.length - 26).forEach((k) => delete B.hist[k]);
  spSave();
  if (prev && prev.w && w.p > 0 && w.rank < prev.w) spRankUp(`تقدمت للمركز ${w.rank} في ترتيب هذا الأسبوع`);
  else if (B.lastO && o.rank < B.lastO && o.p > 0) spRankUp(`تقدمت للمركز ${o.rank} في الترتيب العام`);
  B.lastO = o.rank;
}
function spRankUp(msg) {
  let el = document.getElementById("sp-rank-pop");
  if (!el) { el = document.createElement("div"); el.id = "sp-rank-pop"; el.setAttribute("role", "status"); el.setAttribute("aria-live", "polite"); document.body.appendChild(el); }
  el.innerHTML = `<span class="sp-rank-ic">${spIcon("trophy")}</span><span><b class="block text-sm">${msg}</b><span class="text-[11px] opacity-80">استمر، كل جلسة ومهمة تفرق</span></span>`;
  el.classList.remove("sp-on"); void el.offsetWidth; el.classList.add("sp-on");
  clearTimeout(spRankUp.t); spRankUp.t = setTimeout(() => el.classList.remove("sp-on"), 4200);
}

// ---------- activity hooks (records only; points are derived) ----------
(function () {
  if (typeof toggleStudentTaskDone === "function") {
    const base = toggleStudentTaskDone;
    toggleStudentTaskDone = function (taskId) {
      const r = base.apply(this, arguments);
      try {
        const t = (shared.studentTasks || []).find((x) => x.id === taskId), B = spBoardData();
        if (t && (t.doneBy || []).map(String).includes(spUid())) { if (!B.taskAt[taskId]) B.taskAt[taskId] = Date.now(); } else delete B.taskAt[taskId];
        spSave(); spBoardSoon();
      } catch (e) {}
      return r;
    };
  }
  if (typeof toggleAssignmentSubmitted === "function") {
    const base = toggleAssignmentSubmitted;
    toggleAssignmentSubmitted = function () { const r = base.apply(this, arguments); spBoardSoon(); return r; };
  }
  // a flashcard review session = flipping 10 different cards of a deck within 30 minutes
  if (typeof nurFlip === "function") {
    const base = nurFlip;
    nurFlip = function () {
      const r = base.apply(this, arguments);
      try {
        const el = document.getElementById("nur-flip"); if (!el || !el.classList.contains("nur-on")) return r;
        const now = Date.now(), s = spBoard.cs = spBoard.cs && now - spBoard.cs.t0 < 30 * 60000 && spBoard.cs.deck === ui.nurDeck ? spBoard.cs : { deck: ui.nurDeck, t0: now, seen: new Set() };
        s.seen.add(ui.nurCardI);
        if (s.seen.size >= SP_PTS.cardsMin) {
          const B = spBoardData(); B.cards.push({ id: genId("cs"), at: now, n: s.seen.size, deck: String(ui.nurDeck || "").slice(0, 30) });
          if (B.cards.length > 400) B.cards = B.cards.slice(-400);
          spBoard.cs = null; spSave(); spCheckAchievements(); spBoardSoon();
          showToast("أكملت جلسة مراجعة بطاقات (+" + SP_PTS.cards + " نقاط)", "success");
        }
      } catch (e) {}
      return r;
    };
  }
  if (typeof spGComplete === "function") {
    const base = spGComplete;
    spGComplete = function () { const r = base.apply(this, arguments); spBoardSoon(); return r; };
  }
})();

// ---------- views ----------
function spBoardPeriod(p) { ui.spBoardP = p; renderCurrentPage(); }
function spBoardAll() { ui.spBoardAll = !ui.spBoardAll; renderCurrentPage(); }
function spWho(e) { return e.anon ? spAliasTxt(e.alias) : (e.name || "طالب"); }
function spAvatar(e, big) {
  const cls = "sp-av" + (big ? " sp-av-lg" : "");
  if (e.anon) return `<span class="${cls} sp-av-anon" aria-hidden="true"><i class="fa-solid fa-user-secret"></i></span>`;
  const h = spHash(e.name || "") % 360;
  return `<span class="${cls}" style="--h:${h}" aria-hidden="true">${spEsc((e.name || "؟").trim().charAt(0))}</span>`;
}
function spBadgeIcons(ids) { return ids.slice(0, 4).map((id) => { const a = SP_ACH.find((x) => x.id === id); return a ? `<span class="sp-bdg" title="${spEsc(a.t)}">${spIcon(a.ic)}</span>` : ""; }).join(""); }
function spTrend(e) {
  const d = (e.wk === spDayKey(spWeekStart(Date.now())) ? e.wPts : 0) - e.pwPts;
  if (!e.pwPts && !d) return '<span class="text-muted">—</span>';
  return `<span class="sp-trend ${d >= 0 ? "sp-up" : "sp-dn"}"><i class="fa-solid fa-arrow-${d >= 0 ? "up" : "down"}"></i>${Math.abs(d)}</span>`;
}
function spBoardHTML() {
  if (!spBoard.list) spBoardFetch(true);
  else spBoardFetch(false);
  const p = ui.spBoardP || "week", B = spBoardData();
  const all = spRanked(p), me = all.find((e) => e.me) || {};
  const active = all.filter((e) => e.p > 0 || e.me);   // students with no points this period are not listed
  const top = active.slice(0, 3).filter((e) => e.p > 0);
  const rest = active.slice(top.length);
  const shown = ui.spBoardAll ? rest : rest.slice(0, 12);
  const meShown = top.includes(me) || shown.includes(me);
  const label = { week: "ترتيب هذا الأسبوع", month: "ترتيب هذا الشهر", all: "الترتيب العام" }[p];
  const pod = (e, place) => e ? `
    <div class="sp-pod sp-pod-${place} ${e.me ? "sp-pod-me" : ""}">
      <span class="sp-pod-medal">${place}</span>${spAvatar(e, true)}
      <div class="text-xs font-black truncate max-w-full mt-1.5">${spEsc(spWho(e))}${e.me ? ' <span class="sp-me-tag">أنت</span>' : ""}</div>
      <div class="sp-pod-pts tabular-nums">${e.p}<span> نقطة</span></div>
      <div class="sp-pod-bar"></div>
    </div>` : `<div class="sp-pod sp-pod-${place} sp-pod-empty"><span class="sp-pod-medal">${place}</span><div class="text-[11px] text-muted mt-2">المركز متاح</div><div class="sp-pod-bar"></div></div>`;
  const row = (e) => `
    <div class="sp-lb-row ${e.me ? "sp-lb-me" : ""}">
      <span class="sp-lb-rank tabular-nums">${e.rank}</span>
      ${spAvatar(e)}
      <span class="flex-1 min-w-0"><span class="block text-xs font-black truncate">${spEsc(spWho(e))}${e.me ? ' <span class="sp-me-tag">أنت</span>' : ""}</span>
        <span class="block text-[10.5px] text-muted font-bold">${e.tasks} مهمة • ${spMinTxt(e.focusMin)} تركيز</span></span>
      <span class="sp-lb-bdgs">${spBadgeIcons(e.badges || [])}</span>
      <span class="sp-lb-tr">${spTrend(e)}</span>
      <span class="sp-lb-pts tabular-nums">${e.p}<span>نقطة</span></span>
    </div>`;
  return `
    <section class="sp-lb space-y-4">
      <div class="bg-card border border-theme rounded-3xl p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div><div class="text-[11px] font-extrabold text-amber-400">${spEsc(spCohort())}</div><h3 class="font-black text-lg flex items-center gap-2">${spIcon("trophy", "text-amber-400")} ${label}</h3></div>
          <div class="flex gap-1.5" role="tablist" aria-label="فترة الترتيب">${[["week", "أسبوعي"], ["month", "شهري"], ["all", "عام"]].map(([k, l]) => `<button role="tab" aria-selected="${p === k}" onclick="spBoardPeriod('${k}')" class="sp-chip ${p === k ? "sp-chip-on" : ""}">${l}</button>`).join("")}</div>
        </div>
        ${spBoard.err === "local" ? `<div class="sp-note">${spIcon("bell")} الترتيب يحتاج اتصال المنصة بالسحابة لعرض زملائك. نقاطك محسوبة ومحفوظة، وتظهر لهم أول ما يتصل الموقع.</div>` : spBoard.err === "net" ? `<div class="sp-note">${spIcon("bell")} تعذر تحميل ترتيب الدفعة الحين — نحاول مرة ثانية تلقائياً.</div>` : ""}
        ${spBoard.loading && !spBoard.list ? `<div class="sp-lb-skel"><i></i><i></i><i></i></div>` : `
        <div class="sp-podium">${pod(top[1], 2)}${pod(top[0], 1)}${pod(top[2], 3)}</div>
        <div class="space-y-1.5">${shown.map(row).join("")}
          ${!meShown && me.rank ? `<div class="sp-lb-gap">…</div>${row(me)}` : ""}
          ${rest.length > 12 ? `<button onclick="spBoardAll()" class="w-full py-2 rounded-xl bg-soft border border-theme text-xs font-extrabold">${ui.spBoardAll ? "عرض أقل" : `عرض الكل (${rest.length})`}</button>` : ""}
          ${active.length <= 1 ? `<div class="sp-empty">${spEmptyArt("trophy")}<div class="font-black text-sm mt-2">المنافسة تبدأ مع أول نقاط</div><div class="text-[11px] text-muted mt-1">أكمل جلسة تركيز أو مهمة وتظهر هنا مع زملائك.</div></div>` : ""}
        </div>`}
        <div class="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted font-bold">
          <span>يتحدّث تلقائياً كل دقيقة • يظهر فقط طلاب ${spEsc(spCohort())} اللي عندهم نقاط في هذه الفترة</span>
          <button onclick="spHubTabSet('me')" class="text-emerald-400 font-black">إحصائياتي ←</button>
        </div>
      </div>
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        ${spPrivacyCardHTML()}
        ${spPointsRulesHTML()}
      </div>
    </section>`;
}
function spPrivacyCardHTML() {
  const B = spBoardData(), anon = B.vis === "anon";
  return `
    <div id="sp-privacy" class="bg-card border border-theme rounded-3xl p-5 space-y-3">
      <h3 class="font-black text-sm flex items-center gap-2"><i class="fa-solid fa-user-shield text-sky-400"></i> هويتك في المنافسة</h3>
      <div class="grid grid-cols-2 gap-2" role="radiogroup" aria-label="طريقة ظهورك">
        <button type="button" role="radio" aria-checked="${!anon}" onclick="spBoardSetVis('name')" class="sp-vis ${!anon ? "sp-vis-on" : ""}"><i class="fa-solid fa-id-card"></i><b>إظهار اسمي</b><span>اسمك الأول والثاني</span></button>
        <button type="button" role="radio" aria-checked="${anon}" onclick="spBoardSetVis('anon')" class="sp-vis ${anon ? "sp-vis-on" : ""}"><i class="fa-solid fa-user-secret"></i><b>مشارك مجهول</b><span>${spAliasTxt(B.alias)}</span></button>
      </div>
      <p class="text-[11px] text-muted leading-6">في الوضع المجهول نقاطك وترتيبك يحتسبون عادي، لكن اسمك ما يُرسل أصلاً للوحة الترتيب، فما يقدر أي زميل يعرفك. هويتك الحقيقية تبقى في سجلك الخاص فقط، ويقدر يطّلع عليها مسؤولو المنصة المخوّلون عند الحاجة التنظيمية. لما تغيّر الخيار تبدأ بهوية جديدة ما ترتبط بالقديمة.</p>
    </div>`;
}
function spPointsRulesHTML() {
  return `
    <div class="bg-card border border-theme rounded-3xl p-5 space-y-2.5">
      <h3 class="font-black text-sm flex items-center gap-2">${spIcon("target", "text-emerald-400")} كيف تنحسب النقاط</h3>
      <div class="sp-rules">
        <div><b>جلسة تركيز مكتملة</b><span>نقطة لكل 5 دقائق، حتى ${SP_PTS.sessMax} للجلسة و${SP_PTS.focusDayMax} باليوم</span></div>
        <div><b>مهمة دراسية منجزة</b><span>${SP_PTS.task} نقاط، حتى ${SP_PTS.taskDayMax} مهام باليوم. المهمة اللي تنشأ وتنقفل خلال ربع ساعة ما تنحسب</span></div>
        <div><b>تسليم أسايمنت</b><span>${SP_PTS.assign} نقاط لكل أسايمنت مرة وحدة</span></div>
        <div><b>جلسة مراجعة بطاقات</b><span>${SP_PTS.cards} نقاط عند قلب ${SP_PTS.cardsMin} بطاقات مختلفة، حتى ${SP_PTS.cardsDayMax} جلسات باليوم</span></div>
        <div><b>إنجاز جديد</b><span>${SP_PTS.ach} نقطة لكل إنجاز</span></div>
      </div>
      <p class="text-[11px] text-muted leading-6">ما فيه نقاط لفتح صفحة أو ضغط زر. كل نشاط ينحسب مرة وحدة، ولو ألغيت التسليم أو المهمة تنشال نقاطها. الدرجات والملفات والسجلات الأكاديمية ما تظهر لأحد.</p>
    </div>`;
}
function spHX(i, n) { const st = 280 / Math.max(1, n - 1); return spLang() === "en" ? 20 + i * st : 300 - i * st - 10; }
function spMeHTML() {
  if (!spBoard.list) spBoardFetch(true); else spBoardFetch(false);
  const S = spMyStats(), B = spBoardData();
  const rk = (p) => { const l = spRanked(p); const me = l.find((e) => e.me); const i = me ? l.indexOf(me) : -1; const above = i > 0 ? l.slice(0, i).reverse().find((e) => e.p > me.p) : null; return { me, n: l.length, gap: above ? above.p - me.p + 1 : 0, above }; };
  const W = rk("week"), M = rk("month"), O = rk("all");
  const cmp = (a, b, unit) => { const d = a - b; return `<span class="sp-trend ${d >= 0 ? "sp-up" : "sp-dn"}"><i class="fa-solid fa-arrow-${d >= 0 ? "up" : "down"}"></i>${Math.abs(d)}${unit || ""}</span> <span class="text-muted">عن الفترة السابقة</span>`; };
  const hk = Object.keys(B.hist).sort().slice(-8);
  const hv = hk.map((k) => B.hist[k]);
  const maxN = Math.max(2, ...hv.map((h) => h.n || 2));
  const hist = hk.length ? `<svg viewBox="0 0 320 120" class="w-full h-32" role="img" aria-label="تاريخ ترتيبك الأسبوعي">
      ${hv.map((h, i) => { if (!h.w) return ""; const x = spHX(i, hk.length); const y = 12 + (h.w - 1) / (maxN - 1) * 90; return `<circle cx="${x}" cy="${y}" r="5" fill="#E7C49E"/><text x="${x}" y="${y - 9}" text-anchor="middle" font-size="10" font-weight="800" fill="currentColor">${h.w}</text>`; }).join("")}
      <polyline fill="none" stroke="#E7C49E" stroke-width="2" stroke-opacity=".5" points="${hv.map((h, i) => h.w ? `${spHX(i, hk.length)},${12 + (h.w - 1) / (maxN - 1) * 90}` : "").filter(Boolean).join(" ")}"/>
      ${hk.map((k, i) => `<text x="${spHX(i, hk.length)}" y="116" text-anchor="middle" font-size="8.5" fill="currentColor" opacity=".6">${new Date(k + "T12:00").toLocaleDateString(spDateLoc(), { day: "numeric", month: "numeric" })}</text>`).join("")}
    </svg>` : `<p class="text-[11px] text-muted">ترتيبك ينحفظ كل أسبوع تفتح فيه المنافسة، ويظهر هنا.</p>`;
  const kinds = { focus: ["focus", "#7cbf5a"], task: ["task", "#86ADD8"], assign: ["book", "#E7C49E"], cards: ["cards", "#c4a7e7"], ach: ["trophy", "#f59e0b"] };
  return `
    <section class="space-y-4">
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
        ${[["trophy", W.me && W.me.p > 0 ? "#" + W.me.rank : "—", "ترتيبك هذا الأسبوع", W.n > 1 ? `من ${W.n}` : ""], ["chart", "#" + (O.me ? O.me.rank : 1), "الترتيب العام", O.n > 1 ? `من ${O.n}` : ""], ["target", S.total, "مجموع نقاطك", ""], ["focus", (S.focusMin / 60).toFixed(1), "ساعات التركيز", ""]]
          .map(([ic, v, l, sub]) => `<div class="sp-kpi"><span class="sp-ibox">${spIcon(ic)}</span><span><span class="block font-black text-lg tabular-nums">${v}</span><span class="block text-[11px] text-muted font-bold">${l} ${sub ? `<span class="opacity-70">${sub}</span>` : ""}</span></span></div>`).join("")}
      </div>
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div class="bg-card border border-theme rounded-3xl p-5 space-y-3 lg:col-span-2">
          <h3 class="font-black text-sm">أداؤك مقارنة بنفسك</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div class="sp-cmp"><div class="text-[11px] text-muted font-bold">نقاط هذا الأسبوع</div><div class="font-black text-2xl tabular-nums">${S.week}</div><div class="text-[11px] font-bold">${cmp(S.week, S.prevWeek)}</div></div>
            <div class="sp-cmp"><div class="text-[11px] text-muted font-bold">نقاط هذا الشهر</div><div class="font-black text-2xl tabular-nums">${S.month}</div><div class="text-[11px] font-bold">${cmp(S.month, S.prevMonth)}</div></div>
            <div class="sp-cmp"><div class="text-[11px] text-muted font-bold">تركيز هذا الأسبوع</div><div class="font-black text-2xl tabular-nums">${spMinTxt(S.weekFocus)}</div><div class="text-[11px] font-bold">${cmp(S.weekFocus, S.prevWeekFocus, " د")}</div></div>
            <div class="sp-cmp"><div class="text-[11px] text-muted font-bold">مهام وتسليمات هذا الأسبوع</div><div class="font-black text-2xl tabular-nums">${S.weekTasks}</div><div class="text-[11px] font-bold">${cmp(S.weekTasks, S.prevWeekTasks)}</div></div>
          </div>
          <div class="sp-next">${W.me && W.above ? `باقي لك <b>${W.gap}</b> نقطة وتتقدم للمركز ${W.above.rank} هذا الأسبوع` : W.me && W.me.rank === 1 && W.me.p > 0 ? "أنت في المركز الأول هذا الأسبوع — حافظ على مستواك" : "أول نقاطك هذا الأسبوع تدخلك الترتيب"}</div>
        </div>
        <div class="bg-card border border-theme rounded-3xl p-5 space-y-2">
          <h3 class="font-black text-sm">تاريخ ترتيبك الأسبوعي</h3>
          <div class="text-[11px] text-muted">المركز 1 فوق</div>
          ${hist}
          <div class="text-[11px] text-muted">أنجزت ${S.tasks} مهمة وتسليم إلى الآن</div>
        </div>
      </div>
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="bg-card border border-theme rounded-3xl p-5 space-y-2.5">
          <h3 class="font-black text-sm flex items-center gap-2">${spIcon("plan", "text-sky-400")} سجل النقاط</h3>
          <p class="text-[11px] text-muted">كل نقطة ومن وين جات، من سجلاتك نفسها.</p>
          <div class="space-y-1.5 max-h-96 overflow-y-auto">${S.L.slice(0, 40).map((x) => `
            <div class="sp-led"><span class="sp-ev-ic" style="--c:${kinds[x.k][1]}">${spIcon(kinds[x.k][0])}</span>
              <span class="flex-1 min-w-0"><span class="block text-xs font-bold truncate" dir="auto">${spEsc(x.t)}</span><span class="block text-[10.5px] text-muted">${x.at ? new Date(x.at).toLocaleDateString(spDateLoc(), { day: "numeric", month: "short" }) : "تاريخ غير مسجل"}${x.capped ? " • تجاوز الحد اليومي" : ""}${x.note ? " • " + spEsc(x.note) : ""}</span></span>
              <b class="tabular-nums ${x.pts ? "text-emerald-400" : "text-muted"}">+${x.pts}</b></div>`).join("") || `<div class="sp-empty">${spEmptyArt("trophy")}<div class="text-xs font-black mt-1">ما فيه نقاط بعد</div></div>`}</div>
        </div>
        <div class="space-y-4">${spAchievementsHTML(true)}</div>
      </div>
    </section>`;
}
// hub tabs
(function () {
  if (typeof spHubHTML !== "function") return;
  ui.spHubTab = "board";
  const base = spHubHTML;
  spHubHTML = function () {
    const t = ui.spHubTab;
    let html = base.apply(this, arguments);
    const tabs = [["board", "منافسة الدفعة", "fa-trophy"], ["me", "إحصائياتي", "fa-user-graduate"]].map(([k, l, ic]) => nurTabBtn(k, t, l, ic, "spHubTabSet")).join("");
    html = html.replace('<div class="flex flex-wrap gap-2" role="tablist">', '<div class="flex flex-wrap gap-2" role="tablist">' + tabs);
    if (t === "board" || t === "me") html = html.replace(/(<\/section>)[\s\S]*$/, "$1" + (t === "board" ? spBoardHTML() : spMeHTML()));
    return html;
  };
  SP_VIEWS["sp-hub"].html = spHubHTML;
})();
// refresh while the board is open; publish after login
setInterval(() => { if (ui.currentUser && ui.page === "sp-hub" && (ui.spHubTab === "board" || ui.spHubTab === "me") && !document.hidden) spBoardFetch(true); }, 60000);
SP_AFTER.push(() => { if (ui.currentUser && !spBoard.booted) { spBoard.booted = 1; (window.requestIdleCallback || setTimeout)(() => spBoardPublish(), { timeout: 4000 }); } if (!ui.currentUser) { spBoard.booted = 0; spBoard.list = null; spBoard.lastPub = ""; } });
