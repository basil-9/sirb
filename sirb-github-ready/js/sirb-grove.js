// ============================================================================
// SIRB FOCUS GROVE — غابة التركيز
// Timestamp-based focus timer + procedurally grown "3D-lit" tree + personal forest.
// Independent from the existing course Pomodoro (it never touches ui.pomodoro,
// userProgress.focusMinutes or userProgress.pomodoroSessions).
// ============================================================================
const SP_DUR = [15, 25, 30, 45, 50, 60];
const SP_BREAK = { short: 5, long: 15 };
const SP_VARIETY = {
  bloom: { n: "شجيرة الزهر", leaf: ["#f7a8c4", "#f38fb3", "#ffd1e1"], trunk: ["#5b3a2a", "#8a5a3c"], kind: "round" },
  sidr: { n: "السدرة", leaf: ["#5fae6e", "#3f8f57", "#9ad48f"], trunk: ["#4e3426", "#7a5238"], kind: "round" },
  pine: { n: "الصنوبرة", leaf: ["#2f7d6b", "#245f56", "#5fb39b"], trunk: ["#4a3326", "#6e4b35"], kind: "pine" },
  palm: { n: "النخلة", leaf: ["#7cbf5a", "#4f9a46", "#b5de7d"], trunk: ["#8a6a45", "#b38b5b"], kind: "palm" }
};
function spVarietyFor(min) { return min >= 60 ? "palm" : min >= 45 ? "pine" : min >= 25 ? "sidr" : "bloom"; }
const SP_MSG = [
  "كل دقيقة تركيز بذرة لنجاحك",
  "البذرة بدأت تنبت… خلّك معها",
  "نبتتك تكبر مع كل فكرة تفهمها",
  "صارت شجرة صغيرة، كمّل بنفس الهدوء",
  "الأغصان تمتد… قربت توصل",
  "شجرتك اكتملت، يعطيك العافية"
];
const spG = { tick: 0, raf: 0, hiddenAt: 0, booted: "", lastStage: -1, view: null, forestCache: {} };

// ---------- engine ----------
function spGA() { return spData().grove.active || null; }
function spGRemain(a, now) {
  now = now || Date.now();
  const spent = now - a.start - (a.pausedMs || 0) - (a.paused ? now - a.paused : 0);
  return Math.max(0, a.dur - spent);
}
function spGProgress(a, now) { return a ? Math.min(1, 1 - spGRemain(a, now) / a.dur) : 0; }
function spGStage(g) { return g >= 1 ? 5 : g >= .6 ? 4 : g >= .38 ? 3 : g >= .2 ? 2 : g >= .08 ? 1 : 0; }
function spGStart(opt) {
  opt = opt || {};
  const d = spData();
  if (d.grove.active && d.grove.active.mode === "focus") { showToast("عندك جلسة شغالة الحين", "info"); spGOpen(); return; }
  const mode = opt.mode || "focus";
  const min = Math.max(1, Math.min(180, Math.round(+opt.min || (mode === "focus" ? (d.grove.pref && d.grove.pref.min) || 25 : SP_BREAK[mode] || 5))));
  const v = spVarietyFor(min);
  d.grove.active = {
    id: genId("gs"), mode, min, dur: min * 60000, start: Date.now(), paused: 0, pausedMs: 0,
    v, seed: Math.floor(Math.random() * 1e9), course: opt.course || (d.grove.pref && d.grove.pref.course) || "", plan: opt.plan || ""
  };
  if (mode === "focus") { d.grove.pref = Object.assign({}, d.grove.pref, { min }); }
  spSave(); spGEnsureTick(); spGRefresh(true);
}
function spGPause() { const a = spGA(); if (!a || a.paused) return; a.paused = Date.now(); spSave(); spGRefresh(true); }
function spGResume() { const a = spGA(); if (!a || !a.paused) return; a.pausedMs += Date.now() - a.paused; a.paused = 0; spSave(); spGEnsureTick(); spGRefresh(true); }
function spGEnd() {
  const a = spGA(); if (!a) return;
  const isBreak = a.mode !== "focus";
  spConfirm(isBreak ? "تنهي الاستراحة الحين؟" : "تنهي الجلسة قبل وقتها؟ دقائقها ما راح تنحسب لشجرتك.", isBreak ? "إنهاء الاستراحة" : "إنهاء الجلسة", () => {
    spData().grove.active = null; spSave(); spGRefresh(true);
    if (!isBreak) showToast("انتهت الجلسة بدون احتساب — جرّب جلسة أقصر المرة الجاية", "info");
  });
}
function spGReset() {
  const a = spGA(); if (!a) return;
  spConfirm("تعيد المؤقت من البداية بنفس المدة؟", "إعادة", () => {
    a.start = Date.now(); a.paused = 0; a.pausedMs = 0; spSave(); spGEnsureTick(); spGRefresh(true);
  });
}
function spGComplete(a, credit) {
  const d = spData();
  d.grove.active = null;
  if (a.mode === "focus" && credit !== false) {
    if (!d.grove.sessions.some((s) => s.id === a.id)) {   // never double count
      d.grove.sessions.push({ id: a.id, start: a.start, end: a.start + a.dur + (a.pausedMs || 0), min: a.min, v: a.v, seed: a.seed, course: a.course || "", plan: a.plan || "", ok: true });
    }
    spData().grove.justPlanted = a.id;
  }
  spSave();
  try { playChime(); } catch (e) {}
  if (a.mode === "focus" && credit !== false) {
    const Jn = spJourney();
    showToast(Jn.justDone ? `اكتملت شجرتك رقم ${Jn.done.length} وانضمت لغابتك` : `أضفت ${a.min} دقيقة لشجرتك`, "success");
    ui.spTreePrev = null; ui.spTreeDone = null;
    spCheckAchievements();
  } else if (a.mode !== "focus") showToast("خلصت الاستراحة، جاهز للجلسة الجاية؟", "info");
  spGRefresh(true);
}
function spGEnsureTick() {
  if (spG.tick) return;
  spG.tick = setInterval(() => {
    const a = spGA();
    if (!a || !ui.currentUser) { clearInterval(spG.tick); spG.tick = 0; spGPill(); return; }
    if (!a.paused && spGRemain(a) <= 0) { clearInterval(spG.tick); spG.tick = 0; spGComplete(a); return; }
    spGRefresh(false);
  }, 1000);
}
// called after login / reload
function spGBoot() {
  if (!ui.currentUser || spG.booted === spUid()) return;
  spG.booted = spUid();
  const a = spGA();
  if (!a) return;
  if (!a.paused && spGRemain(a) <= 0) {
    // ended while the page was closed: let the student decide, never assume
    if (a.mode !== "focus") { spData().grove.active = null; spSave(); return; }
    spConfirm(`جلسة التركيز (${a.min} دقيقة) خلص وقتها وأنت برا الموقع. تبي نحسبها لشجرتك؟`, "نعم احسبها", () => spGComplete(a, true), () => spGComplete(a, false), "لا");
    return;
  }
  spGEnsureTick(); spGPill();
}
document.addEventListener("visibilitychange", () => {
  const a = typeof ui !== "undefined" && ui.currentUser ? spGA() : null;
  if (!a || a.mode !== "focus" || a.paused) { spG.hiddenAt = 0; return; }
  if (document.hidden) { spG.hiddenAt = Date.now(); return; }
  const away = spG.hiddenAt ? Date.now() - spG.hiddenAt : 0;
  spG.hiddenAt = 0;
  if (away > 15000 && spGRemain(a) > 0) {
    spConfirm(`رجعت؟ المؤقت استمر وأنت برا (${Math.max(1, Math.round(away / 60000))} دقيقة تقريباً). تكمل الجلسة ولا توقفها مؤقتاً؟`, "أكمل", () => {}, () => spGPause(), "إيقاف مؤقت");
  }
});

// ---------- small confirm dialog (non-blocking, RTL, keyboard friendly) ----------
function spConfirm(text, okLabel, onOk, onNo, noLabel) {
  let m = document.getElementById("sp-confirm");
  if (!m) { m = document.createElement("div"); m.id = "sp-confirm"; m.className = "hidden fixed inset-0 z-[80] bg-black/60 backdrop-blur-sm items-center justify-center p-4"; document.body.appendChild(m); }
  m.innerHTML = `<div class="w-full max-w-sm bg-card border border-theme rounded-3xl p-5 space-y-4 shadow-2xl sp-pop" role="alertdialog" aria-modal="true">
      <p class="text-sm font-extrabold leading-7">${spEsc(text)}</p>
      <div class="flex gap-2 justify-end">
        <button type="button" data-no class="px-4 py-2.5 rounded-xl bg-soft border border-theme text-xs font-extrabold">${spEsc(noLabel || "تراجع")}</button>
        <button type="button" data-ok class="btn-primary text-xs px-4 py-2.5">${spEsc(okLabel || "تأكيد")}</button>
      </div></div>`;
  const close = () => { m.classList.add("hidden"); m.classList.remove("flex"); };
  m.querySelector("[data-ok]").onclick = () => { close(); onOk && onOk(); };
  m.querySelector("[data-no]").onclick = () => { close(); onNo && onNo(); };
  m.onclick = (e) => { if (e.target === m) { close(); onNo && onNo(); } };
  m.classList.remove("hidden"); m.classList.add("flex");
  setTimeout(() => { const b = m.querySelector("[data-ok]"); b && b.focus(); }, 30);
}

// ---------- procedural tree (2D canvas, lit like a 3D object) ----------
function spRng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function spTreeModel(v, seed) {
  const r = spRng(seed), V = SP_VARIETY[v] || SP_VARIETY.sidr;
  const branches = [], maxD = V.kind === "pine" ? 3 : 4;
  function grow(parent, depth, ang, len, birth) {
    const b = { p: parent, d: depth, a: ang, l: len, birth, w: Math.max(1.2, 9 * Math.pow(.66, depth)), ph: r() * 6.28 };
    branches.push(b);
    if (depth >= maxD) return;
    const kids = depth === 0 ? 3 : 2 + (r() < .45 ? 1 : 0);
    for (let k = 0; k < kids; k++) {
      const spread = (V.kind === "pine" ? .5 : .62) + r() * .25;
      const a = (k - (kids - 1) / 2) * spread + (r() - .5) * .25;
      grow(b, depth + 1, a, len * (.66 + r() * .14), birth + .14 + r() * .06);
    }
  }
  grow(null, 0, 0, 1, 0);
  const leaves = [];
  branches.forEach((b, i) => {
    if (b.d < 2) return;
    const n = b.d === maxD ? 3 : 1;
    for (let k = 0; k < n; k++) leaves.push({ b: i, o: .55 + r() * .45, dx: (r() - .5) * 14, dy: (r() - .5) * 12, s: .7 + r() * .6, c: Math.floor(r() * 3), birth: .45 + r() * .4 });
  });
  const fronds = []; for (let k = 0; k < 9; k++) fronds.push({ a: -2.6 + k * .65 + (r() - .5) * .2, l: .8 + r() * .35, birth: .3 + k * .07 });
  return { V, v, branches, leaves, fronds, r };
}
function spShade(hex, k) {
  const n = parseInt(hex.slice(1), 16); let R = n >> 16, G = (n >> 8) & 255, B = n & 255;
  R = Math.max(0, Math.min(255, Math.round(R + (k > 0 ? (255 - R) * k : R * k))));
  G = Math.max(0, Math.min(255, Math.round(G + (k > 0 ? (255 - G) * k : G * k))));
  B = Math.max(0, Math.min(255, Math.round(B + (k > 0 ? (255 - B) * k : B * k))));
  return `rgb(${R},${G},${B})`;
}
function spBlob(ctx, x, y, rad, col) {
  const gr = ctx.createRadialGradient(x - rad * .35, y - rad * .4, rad * .1, x, y, rad);
  gr.addColorStop(0, spShade(col, .35)); gr.addColorStop(.6, col); gr.addColorStop(1, spShade(col, -.35));
  ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, rad, 0, 6.2832); ctx.fill();
}
// g: 0..1 growth, t: seconds (sway), unit: size of 1 trunk length in px
function spDrawTree(ctx, M, x0, y0, unit, g, t, calm) {
  const V = M.V, sway = calm ? 0 : 1;
  ctx.save();
  // ground shadow
  ctx.fillStyle = "rgba(0,0,0,.22)"; ctx.beginPath(); ctx.ellipse(x0, y0 + 2, unit * (.25 + .55 * Math.min(1, g * 1.2)), unit * .08, 0, 0, 6.2832); ctx.fill();
  if (g < .08) { // seed
    const k = Math.max(.35, g / .08);
    const gr = ctx.createRadialGradient(x0 - 3, y0 - 6, 1, x0, y0 - 4, 9 * k);
    gr.addColorStop(0, "#e9c58f"); gr.addColorStop(1, "#7a5232");
    ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(x0, y0 - 4, 8 * k, 6 * k, -.4, 0, 6.2832); ctx.fill();
    ctx.restore(); return;
  }
  if (g < .2) { // sprout
    const k = (g - .08) / .12, h = unit * .22 * k, bend = Math.sin(t * 1.4) * 3 * sway;
    ctx.strokeStyle = "#6fb36a"; ctx.lineWidth = 3; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x0, y0 - 2); ctx.quadraticCurveTo(x0 + 4, y0 - h * .6, x0 + bend, y0 - h); ctx.stroke();
    ctx.fillStyle = "#8fd07f";
    [[-1, -.5], [1, .5]].forEach(([s, rot]) => { ctx.save(); ctx.translate(x0 + bend, y0 - h); ctx.rotate(rot + s * .3); ctx.beginPath(); ctx.ellipse(s * 7 * k, -2, 7 * k, 3.6 * k, 0, 0, 6.2832); ctx.fill(); ctx.restore(); });
    ctx.restore(); return;
  }
  const gx = Math.min(1, (g - .2) / .8), gt = 1 - Math.pow(1 - gx, 1.7);   // wood grows early, slows near the end
  const gl = Math.min(1, Math.max(0, (g - .26) / .74));   // foliage growth
  if (V.kind === "palm") { spDrawPalm(ctx, M, x0, y0, unit, gt, gl, t, sway); ctx.restore(); return; }
  const pos = new Array(M.branches.length);
  const segs = [];
  M.branches.forEach((b, i) => {
    const local = Math.min(1, Math.max(0, (gt - b.birth * .6) / .3));
    if (local <= 0) { pos[i] = null; return; }
    const par = b.p ? pos[M.branches.indexOf(b.p)] : { x: x0, y: y0, a: -Math.PI / 2, w: b.w * (.4 + .6 * gt) };
    if (!par) { pos[i] = null; return; }
    const wind = sway * Math.sin(t * .9 + b.ph) * .045 * b.d;
    const a = par.a + b.a + wind;
    const L = unit * .42 * b.l * local * (V.kind === "pine" && b.d > 0 ? .75 : 1);
    const x1 = par.x + Math.cos(a) * L, y1 = par.y + Math.sin(a) * L;
    const w1 = b.w * (.35 + .65 * gt) * .62;
    pos[i] = { x: x1, y: y1, a, w: w1, local };
    segs.push([par.x, par.y, par.w, x1, y1, w1, b.d]);
  });
  // wood: lit from top-left (lighter right edge in RTL world looks natural with sun on the left)
  segs.forEach(([xa, ya, wa, xb, yb, wb, dd]) => {
    if (V.kind === "pine" && dd > 0) return;   // pine: only the trunk shows, the cone covers the rest
    const dx = xb - xa, dy = yb - ya, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    const gr = ctx.createLinearGradient(xa - nx * wa, ya - ny * wa, xa + nx * wa, ya + ny * wa);
    gr.addColorStop(0, spShade(V.trunk[1], .25)); gr.addColorStop(.45, V.trunk[1]); gr.addColorStop(1, V.trunk[0]);
    ctx.fillStyle = gr; ctx.beginPath();
    ctx.moveTo(xa + nx * wa, ya + ny * wa); ctx.lineTo(xb + nx * wb, yb + ny * wb); ctx.lineTo(xb - nx * wb, yb - ny * wb); ctx.lineTo(xa - nx * wa, ya - ny * wa);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(xb, yb, wb, 0, 6.2832); ctx.fill();
  });
  if (V.kind === "pine") {
    const top = pos.reduce((m, p) => (p && p.y < m.y ? p : m), { y: y0, x: x0 });
    const H = (y0 - top.y) * 1.1 + unit * .25 * gl;
    for (let k = 0; k < 4; k++) {
      const f = k / 4, ty = y0 - H * (.25 + f * .72), wdt = unit * (.42 - f * .08) * gl * (1 - f * .45);
      if (wdt < 2) continue;
      const sx = sway * Math.sin(t * .8 + k) * 2;
      const gr = ctx.createLinearGradient(x0 - wdt, 0, x0 + wdt, 0);
      gr.addColorStop(0, spShade(V.leaf[0], .25)); gr.addColorStop(.5, V.leaf[0]); gr.addColorStop(1, V.leaf[1]);
      ctx.fillStyle = gr; ctx.beginPath();
      ctx.moveTo(x0 + sx, ty - unit * .28 * gl); ctx.lineTo(x0 + wdt + sx * 1.5, ty + unit * .1); ctx.quadraticCurveTo(x0, ty + unit * .16, x0 - wdt + sx * 1.5, ty + unit * .1);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore(); return;
  }
  // foliage clusters, back to front
  const L = [];
  M.leaves.forEach((lf) => {
    const p = pos[lf.b]; if (!p) return;
    const k = Math.min(1, Math.max(0, (gl - lf.birth * .35) / .35)); if (k <= 0) return;
    L.push({ x: p.x + lf.dx + sway * Math.sin(t * 1.2 + lf.dx) * 1.5, y: p.y + lf.dy, r: unit * .085 * lf.s * k * (V.kind === "round" ? 1.15 : 1), c: V.leaf[lf.c] });
  });
  L.sort((a, b) => a.y - b.y);
  L.forEach((l) => spBlob(ctx, l.x, l.y, l.r, l.c));
  if (g >= 1 && M.v === "bloom") { // blossoms when complete
    ctx.fillStyle = "#fff3f8";
    L.forEach((l, i) => { if (i % 3 === 0) { ctx.beginPath(); ctx.arc(l.x + l.r * .3, l.y - l.r * .2, Math.max(1.4, l.r * .18), 0, 6.2832); ctx.fill(); } });
  }
  if (g >= 1 && M.v === "sidr") {
    ctx.fillStyle = "#e7c49e";
    L.forEach((l, i) => { if (i % 4 === 1) { ctx.beginPath(); ctx.arc(l.x - l.r * .3, l.y + l.r * .3, Math.max(1.5, l.r * .16), 0, 6.2832); ctx.fill(); } });
  }
  ctx.restore();
}
function spDrawPalm(ctx, M, x0, y0, unit, gt, gl, t, sway) {
  const V = M.V, H = unit * 1.05 * gt, segN = Math.max(2, Math.round(10 * gt));
  const bend = unit * .12 * gt, pts = [];
  for (let k = 0; k <= segN; k++) { const f = k / segN; pts.push([x0 + Math.sin(f * 1.3) * bend + sway * Math.sin(t * .7) * f * 2, y0 - H * f, unit * .05 * (1 - f * .4) + 2]); }
  const gr = ctx.createLinearGradient(x0 - unit * .06, 0, x0 + unit * .06, 0);
  gr.addColorStop(0, spShade(V.trunk[1], .25)); gr.addColorStop(.5, V.trunk[1]); gr.addColorStop(1, V.trunk[0]);
  ctx.fillStyle = gr; ctx.beginPath();
  pts.forEach(([px, py, w], i) => (i ? ctx.lineTo(px + w, py) : ctx.moveTo(px + w, py)));
  for (let i = pts.length - 1; i >= 0; i--) ctx.lineTo(pts[i][0] - pts[i][2], pts[i][1]);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = spShade(V.trunk[0], -.2); ctx.lineWidth = 1.2;
  pts.forEach(([px, py, w], i) => { if (i && i < pts.length - 1) { ctx.beginPath(); ctx.moveTo(px - w, py); ctx.quadraticCurveTo(px, py + 3, px + w, py); ctx.stroke(); } });
  const x = pts[pts.length - 1][0], y = pts[pts.length - 1][1];
  M.fronds.forEach((fr) => {
    const k = Math.min(1, Math.max(0, (gl - fr.birth * .7) / .4)); if (k <= 0) return;
    const a = fr.a + sway * Math.sin(t * 1.1 + fr.a) * .06, len = unit * .5 * fr.l * k;
    const ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len + len * .35;
    const cx = x + Math.cos(a) * len * .5, cy = y + Math.sin(a) * len * .5 - len * .12;
    ctx.strokeStyle = V.leaf[1]; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(cx, cy, ex, ey); ctx.stroke();
    for (let j = 1; j < 9; j++) {
      const s = j / 9, px = (1 - s) * (1 - s) * x + 2 * (1 - s) * s * cx + s * s * ex, py = (1 - s) * (1 - s) * y + 2 * (1 - s) * s * cy + s * s * ey;
      const ll = len * .2 * (1 - s * .5);
      ctx.strokeStyle = j % 2 ? V.leaf[0] : V.leaf[2]; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(a + 1.2) * ll, py + Math.sin(a + 1.2) * ll + ll * .4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(a - 1.2) * ll, py + Math.sin(a - 1.2) * ll + ll * .4); ctx.stroke();
    }
  });
  if (gl >= 1) { ctx.fillStyle = "#c98a2f"; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.arc(x - 8 + (k % 3) * 7, y + 6 + Math.floor(k / 3) * 6, 3.4, 0, 6.2832); ctx.fill(); } }
}

// ---------- the living stage (orb) ----------
function spLowPower() { return (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) || (navigator.deviceMemory && navigator.deviceMemory <= 2); }
function spGStageStart() {
  const cv = document.getElementById("sp-grove-cv");
  if (!cv) { spGStageStop(); return; }
  const ctx = cv.getContext && cv.getContext("2d");
  if (!ctx) { const fb = document.createElement("div"); fb.className = "sp-grove-fallback"; fb.innerHTML = spIcon("tree"); cv.replaceWith(fb); return; }
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const S = cv.clientWidth || 300;
  cv.width = Math.round(S * dpr); cv.height = Math.round(S * dpr);
  const a = spGA();
  const seed = spTreeSeed(0), v = "sidr";
  const M = spTreeModel(v, seed);
  const low = spLowPower(), N = low ? 8 : 16;
  const motes = Array.from({ length: N }, (_, i) => ({ x: Math.random(), y: Math.random(), s: .4 + Math.random(), p: Math.random() * 6 }));
  // static backdrop (hills) drawn once
  const bg = document.createElement("canvas"); bg.width = cv.width; bg.height = cv.height;
  const b = bg.getContext("2d"); b.scale(dpr, dpr);
  const light = document.documentElement.getAttribute("data-theme") === "light";
  const sky = b.createLinearGradient(0, 0, 0, S);
  sky.addColorStop(0, light ? "#dbe9f7" : "#16314f"); sky.addColorStop(.62, light ? "#f4e6cf" : "#1f4a58"); sky.addColorStop(1, light ? "#cfe3c4" : "#1c3b34");
  b.fillStyle = sky; b.fillRect(0, 0, S, S);
  const sun = b.createRadialGradient(S * .26, S * .24, 2, S * .26, S * .24, S * .34);
  sun.addColorStop(0, "rgba(255,226,170,.32)"); sun.addColorStop(1, "rgba(255,226,170,0)");
  b.fillStyle = sun; b.fillRect(0, 0, S, S);
  [[.66, light ? "#b9d3b0" : "#24493f", .05], [.74, light ? "#9cc095" : "#1d3f35", .08]].forEach(([h, c, amp], li) => {
    b.fillStyle = c; b.beginPath(); b.moveTo(0, S);
    for (let x = 0; x <= S; x += 6) b.lineTo(x, S * h + Math.sin(x / S * 6.3 + li * 2) * S * amp * .5 + Math.sin(x / S * 17 + li) * S * .01);
    b.lineTo(S, S); b.closePath(); b.fill();
  });
  // small distant trees
  b.fillStyle = light ? "rgba(70,120,80,.45)" : "rgba(10,30,26,.55)";
  for (let k = 0; k < 9; k++) { const x = S * (.06 + k * .11), y = S * (.7 + (k % 3) * .02); b.beginPath(); b.moveTo(x, y - S * .07); b.lineTo(x + S * .025, y); b.lineTo(x - S * .025, y); b.fill(); }
  const ground = b.createRadialGradient(S / 2, S * .86, 4, S / 2, S * .86, S * .42);
  ground.addColorStop(0, light ? "#a6cf8f" : "#3d7a4f"); ground.addColorStop(1, "rgba(0,0,0,0)");
  b.fillStyle = ground; b.beginPath(); b.ellipse(S / 2, S * .86, S * .42, S * .1, 0, 0, 6.2832); b.fill();
  spGStageStop();
  const calm = spMotionOff();
  let last = 0;
  const fpsMs = low ? 50 : 33;
  function frame(ts) {
    if (!document.getElementById("sp-grove-cv") || !ui.currentUser) { spGStageStop(); return; }
    if (!calm) spG.raf = requestAnimationFrame(frame);
    if (!calm && ts - last < fpsMs) return;
    last = ts;
    const t = ts / 1000, A = spGA();
    const g = Math.max(.02, spTreeViewInfo(spJourney()).g);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(bg, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // light shafts
    if (!calm) { ctx.globalAlpha = .07 + .03 * Math.sin(t * .4); ctx.fillStyle = "#fff4d6"; ctx.beginPath(); ctx.moveTo(S * .2, 0); ctx.lineTo(S * .36, 0); ctx.lineTo(S * .62, S); ctx.lineTo(S * .42, S); ctx.fill(); ctx.globalAlpha = 1; }
    spDrawTree(ctx, M, S / 2, S * .86, S * .44, g, t, calm);
    // floating particles
    ctx.fillStyle = light ? "rgba(120,90,40,.35)" : "rgba(255,236,190,.55)";
    motes.forEach((m) => {
      const y = ((m.y - t * .012 * m.s) % 1 + 1) % 1, x = m.x + Math.sin(t * .5 + m.p) * .02;
      ctx.globalAlpha = .35 + .35 * Math.sin(t + m.p); ctx.beginPath(); ctx.arc(x * S, y * S * .85, 1.3 * m.s, 0, 6.2832); ctx.fill();
    });
    ctx.globalAlpha = 1;
  }
  if (calm) { frame(8000); spG.calmTimer = setInterval(() => frame(8000), 1000); }
  else spG.raf = requestAnimationFrame(frame);
}
function spGStageStop() { if (spG.raf) cancelAnimationFrame(spG.raf); spG.raf = 0; if (spG.calmTimer) clearInterval(spG.calmTimer); spG.calmTimer = 0; }
document.addEventListener("visibilitychange", () => { if (document.hidden) spGStageStop(); else if (document.getElementById("sp-grove-cv")) spGStageStart(); });

// ---------- live DOM updates (no re-render while running) ----------
function spGFmt(ms) { const s = Math.ceil(ms / 1000), m = Math.floor(s / 60); return String(m).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); }
function spGRefresh(full) {
  spGPill();
  const root = document.getElementById("sp-grove");
  if (!root) return;
  if (full) { const keep = window.scrollY; renderCurrentPage(); window.scrollTo(0, keep); return; }
  const a = spGA(); if (!a) return;
  const g = spGProgress(a), rem = spGRemain(a);
  const t = document.getElementById("sp-g-time"); if (t) t.textContent = spGFmt(rem);
  const ring = document.getElementById("sp-g-ring"); if (ring) ring.style.strokeDashoffset = String(Math.round((1 - g) * 1000) / 1000 * ring.dataset.c);
  if (a.mode === "focus") {
    const J = spJourney(), st = J.stageNow;
    if (st !== spG.lastStage) {
      spG.lastStage = st;
      const msg = document.getElementById("sp-g-msg"); if (msg) msg.textContent = SP_MSG[st];
      const lab = document.getElementById("sp-g-stage"); if (lab) lab.textContent = `${SP_STAGES[st].n} • المرحلة ${st + 1} من 6`;
    }
    const pe = document.querySelector("#sp-tree3d .sp-tree-pend");
    if (pe && ui.spTreePrev == null && ui.spTreeDone == null) { const tx = spPendingTxt(J); pe.textContent = tx; pe.hidden = !tx; }
    if (!ui.spTreePrev && ui.spTreeDone == null) spTreeRender(J);
  }
}
function spGPill() {
  let p = document.getElementById("sp-g-pill");
  const a = typeof ui !== "undefined" && ui.currentUser ? spGA() : null;
  const onGrove = !!document.getElementById("sp-grove");
  if (!a || onGrove) { if (p) p.classList.remove("sp-on"); return; }
  if (!p) {
    p = document.createElement("button"); p.id = "sp-g-pill"; p.type = "button";
    p.setAttribute("aria-label", "الرجوع لغابة التركيز"); p.onclick = spGOpen;
    document.body.appendChild(p);
  }
  const g = spGProgress(a);
  p.innerHTML = `<span class="sp-g-pill-ring" style="--p:${Math.round(g * 100)}">${spIcon(a.mode === "focus" ? "tree" : "focus")}</span><span class="tabular-nums font-black">${spGFmt(spGRemain(a))}</span>${a.paused ? '<span class="text-[10px] opacity-70">موقف</span>' : ""}`;
  p.classList.add("sp-on");
}
function spGOpen() { ui.nurStudyTab = "grove"; navigateTo("study"); }

// ---------- views ----------
function spGPick(min) { const d = spData(); d.grove.pref = Object.assign({}, d.grove.pref, { min }); spSave(); renderCurrentPage(); }
function spGCustom() {
  const el = document.getElementById("sp-g-custom"); const v = Math.round(+(el && el.value));
  if (!v || v < 5 || v > 180) { showToast("اختر مدة بين 5 و 180 دقيقة", "error"); return; }
  spGPick(v);
}
function spGSetCourse(code) { const d = spData(); d.grove.pref = Object.assign({}, d.grove.pref, { course: code }); spSave(); }
function spGroveHTML() {
  const d = spData(), a = spGA(), pref = d.grove.pref || {}, sel = pref.min || 25;
  const f = spFocusStats();
  const R = 140, C = 2 * Math.PI * R;
  const g = a ? spGProgress(a) : (d.grove.justPlanted ? 1 : 0);
  const focus = !a || a.mode === "focus";
  const J = spJourney(), spJ = spTreeViewInfo(J);
  const st = J.stageNow;
  spG.lastStage = st;
  const planted = d.grove.justPlanted ? spSessions().find((s) => s.id === d.grove.justPlanted) : null;
  const courseOpts = (shared.courses || []).map((c) => `<option value="${spEsc(c.code)}" ${pref.course === c.code ? "selected" : ""}>${spEsc(c.code)} — ${spEsc(c.name)}</option>`).join("");
  const varietyName = SP_VARIETY[a && a.mode === "focus" ? a.v : spVarietyFor(sel)].n;
  let controls;
  if (!a) controls = `
      <button onclick="spGStart({min:${sel}})" class="btn-primary text-sm px-6 py-3"><i class="fa-solid fa-seedling"></i> ابدأ الزراعة (${sel} دقيقة)</button>`;
  else controls = `
      ${a.paused ? `<button onclick="spGResume()" class="btn-primary text-sm px-5 py-3"><i class="fa-solid fa-play"></i> استئناف</button>` : `<button onclick="spGPause()" class="btn-primary text-sm px-5 py-3"><i class="fa-solid fa-pause"></i> إيقاف مؤقت</button>`}
      <button onclick="spGReset()" class="px-4 py-3 rounded-2xl bg-soft border border-theme text-xs font-extrabold"><i class="fa-solid fa-rotate-left ml-1"></i> إعادة</button>
      <button onclick="spGEnd()" class="px-4 py-3 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-extrabold"><i class="fa-solid fa-stop ml-1"></i> إنهاء</button>`;
  const breakCard = (!a && planted) ? `
    <div class="sp-glass rounded-2xl p-4 space-y-3 text-center sp-pop">
      <div class="font-black">${J.justDone ? `اكتملت شجرتك رقم ${J.done.length} وانضمت لغابتك` : `شجرتك كبرت ${planted.min} دقيقة`}</div>
      <div class="text-[11px] text-muted">خذ استراحة قصيرة قبل الجلسة الجاية (اختياري)</div>
      <div class="flex flex-wrap justify-center gap-2">
        <button onclick="spGStart({mode:'short'})" class="px-3 py-2 rounded-xl bg-soft border border-theme text-xs font-extrabold">استراحة قصيرة 5 د</button>
        <button onclick="spGStart({mode:'long'})" class="px-3 py-2 rounded-xl bg-soft border border-theme text-xs font-extrabold">استراحة طويلة 15 د</button>
        <button onclick="spData().grove.justPlanted='';spSave();renderCurrentPage()" class="px-3 py-2 rounded-xl text-xs font-extrabold text-muted">تخطي</button>
      </div>
    </div>` : "";
  return `
    <section id="sp-grove" class="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div class="lg:col-span-7 sp-grove-stage rounded-3xl p-5 lg:p-6 flex flex-col items-center gap-4 ${a && a.mode !== "focus" ? "sp-break" : ""}">
        <div class="w-full flex items-center justify-between gap-2">
          <div class="flex items-center gap-2 font-black">${spIcon("tree", "text-emerald-300")} غابة التركيز</div>
          <span id="sp-g-stage" class="px-2.5 py-1 rounded-full bg-white/10 text-[11px] font-black">${a && a.mode !== "focus" ? (a.mode === "short" ? "استراحة قصيرة" : "استراحة طويلة") : `${SP_STAGES[st].n} • المرحلة ${st + 1} من 6`}</span>
        </div>
        <div id="sp-tree3d" class="sp-tree3d" data-mode="${spJ.mode}">
          <canvas id="sp-grove-cv" class="sp-tree2d" role="img" aria-label="${spEsc(spJ.aria)}"></canvas>
          <div class="sp-tree-badge ${spJ.mode === "current" ? "" : "sp-tree-badge-prev"}">${spJ.badge}</div>
          <div class="sp-tree-pend" ${spJ.pendingTxt ? "" : "hidden"}>${spJ.pendingTxt}</div>
          <div class="sp-tree-load" ${SP3.ok || SP3.failed ? "hidden" : ""}>يجهّز المشهد ثلاثي الأبعاد…</div>
          ${spJ.mode !== "current" ? `<button type="button" onclick="spTreeBack()" class="sp-tree-back">${spIcon("tree")} شجرتي الحالية</button>` : ""}
        </div>
        ${spTimelineHTML()}
        <div class="flex items-center justify-center gap-4 w-full">
          <svg class="sp-mini-ring" viewBox="0 0 300 300" aria-hidden="true">
            <circle cx="150" cy="150" r="${R}" class="sp-ring-bg"/>
            <circle id="sp-g-ring" data-c="${C.toFixed(1)}" cx="150" cy="150" r="${R}" class="sp-ring-fg" stroke-dasharray="${C.toFixed(1)}" style="stroke-dashoffset:${((1 - g) * C).toFixed(1)}"/>
          </svg>
        <div class="text-center" aria-live="off">
          <div id="sp-g-time" class="sp-g-time tabular-nums">${a ? spGFmt(spGRemain(a)) : spGFmt(sel * 60000)}</div>
          <div id="sp-g-msg" class="text-xs font-extrabold opacity-90 mt-1">${a && a.mode !== "focus" ? "خذ نفس، اشرب ماء، وحرّك جسمك" : (a ? SP_MSG[st] : (planted ? `أضفت ${planted.min} دقيقة لشجرتك` : `جلسة ${sel} دقيقة تضيف ${sel} دقيقة لنمو شجرتك`))}</div>
          ${a && a.paused ? '<div class="text-[11px] mt-1 text-amber-300 font-black">موقف مؤقتاً</div>' : ""}
        </div>
        </div>
        <div class="flex flex-wrap items-center justify-center gap-2">${controls}</div>
        ${breakCard}
      </div>
      <div class="lg:col-span-5 space-y-5">
        <div class="bg-card border border-theme rounded-3xl p-5 space-y-3 ${a ? "opacity-60 pointer-events-none" : ""}" ${a ? 'aria-disabled="true"' : ""}>
          <h3 class="font-black text-sm flex items-center gap-2">${spIcon("focus", "text-amber-400")} مدة الجلسة</h3>
          <div class="grid grid-cols-3 gap-2">
            ${SP_DUR.map((m) => `<button onclick="spGPick(${m})" class="sp-chip ${sel === m ? "sp-chip-on" : ""}">${m} د</button>`).join("")}
          </div>
          <div class="flex gap-2">
            <input id="sp-g-custom" type="number" min="5" max="180" inputmode="numeric" class="sirb-input text-xs" placeholder="مدة مخصصة (5–180)" value="${SP_DUR.includes(sel) ? "" : sel}">
            <button onclick="spGCustom()" class="px-4 rounded-xl bg-soft border border-theme text-xs font-extrabold shrink-0">تعيين</button>
          </div>
          <select class="sirb-input text-xs" onchange="spGSetCourse(this.value)" aria-label="المقرر (اختياري)">
            <option value="">بدون مقرر محدد</option>${courseOpts}
          </select>
          <p class="text-[11px] text-muted leading-6">شجرتك تكبر بدقائق التركيز المكتملة فقط: ${SP_TREE_MIN} دقيقة تكمّل شجرة وتنقلها لغابتك. إذا طلعت من الصفحة يذكّرك المؤقت ويخليك تقرر، وما يخرب شجرتك.</p>
        </div>
        <div class="grid grid-cols-2 gap-3">
          ${[["tree", "الأشجار المكتملة", J.done.length], ["focus", "دقائق التركيز", f.minutes], ["spark", "سلسلة الأيام", f.streak + " يوم"], ["chart", "هذا الأسبوع", spFmtMin(f.weekMin)]].map(([ic, l, v]) => `
            <div class="bg-card border border-theme rounded-2xl p-3.5 flex items-center gap-3">
              <span class="sp-ibox">${spIcon(ic)}</span><div><div class="font-black text-base tabular-nums">${v}</div><div class="text-[11px] text-muted font-bold">${l}</div></div>
            </div>`).join("")}
        </div>
        <button onclick="ui.spHubTab='analytics';navigateTo('sp-hub')" class="w-full py-2.5 rounded-xl bg-soft border border-theme text-xs font-extrabold">إحصائيات المذاكرة كاملة <i class="fa-solid fa-arrow-left mr-1"></i></button>
      </div>
    </section>
    ${spTreesHTML(J)}
    ${spForestHTML()}
    ${spAchievementsHTML(true)}`;
}

// ---------- personal forest ----------
function spForestRange(r) { ui.spForestRange = r; renderCurrentPage(); }
function spForestHTML() {
  const r = ui.spForestRange || "all";
  const now = Date.now();
  const all = spSessions();
  const list = all.filter((s) => r === "all" ? true : r === "week" ? s.end >= spWeekStart(now) : s.end >= now - 30 * 864e5);
  return `
    <section class="bg-card border border-theme rounded-3xl p-5 space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h3 class="font-black text-base flex items-center gap-2">${spIcon("focus", "text-emerald-400")} سجل الجلسات <span class="text-xs text-muted font-bold">(${all.length} جلسة)</span></h3>
        <div class="flex gap-1.5">${[["week", "الأسبوع"], ["month", "30 يوم"], ["all", "الكل"]].map(([k, l]) => `<button onclick="spForestRange('${k}')" class="sp-chip ${r === k ? "sp-chip-on" : ""}">${l}</button>`).join("")}</div>
      </div>
      ${list.length ? `<div class="sp-forest-wrap"><canvas id="sp-forest-cv" class="sp-forest-cv" role="img" aria-label="سجل جلساتك: ${list.length} جلسة"></canvas><div id="sp-forest-tip" class="sp-forest-tip" hidden></div></div>
      <p class="text-[11px] text-muted">كل جلسة مكتملة لها غرسة صغيرة هنا. مرّر أو اضغط عليها لتعرف متى كانت.</p>` :
      `<div class="sp-empty">${spEmptyArt("tree")}<div class="font-black text-sm mt-2">ما فيه جلسات مكتملة بعد</div><div class="text-[11px] text-muted mt-1">أكمل جلسة تركيز وتظهر هنا.</div></div>`}
    </section>`;
}
function spForestDraw() {
  const cv = document.getElementById("sp-forest-cv"); if (!cv) return;
  const r = ui.spForestRange || "all", now = Date.now();
  const list = spSessions().filter((s) => r === "all" ? true : r === "week" ? s.end >= spWeekStart(now) : s.end >= now - 30 * 864e5).slice(-120);
  const dpr = Math.min(window.devicePixelRatio || 1, 2), W = cv.clientWidth || 600;
  const cols = W < 480 ? 6 : 10, rows = Math.max(2, Math.ceil(list.length / cols));
  const tw = W / (cols + 1), th = tw * .5, H = Math.round(rows * th + tw * 2.1 + 20);
  cv.style.height = H + "px"; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  const ctx = cv.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const light = document.documentElement.getAttribute("data-theme") === "light";
  // soft ground
  const ox = W / 2, oy = tw * 1.85;
  const gg = ctx.createRadialGradient(W / 2, oy + rows * th / 2, 10, W / 2, oy + rows * th / 2, W * .6);
  gg.addColorStop(0, light ? "#cfe3c4" : "#24473c"); gg.addColorStop(1, light ? "rgba(207,227,196,0)" : "rgba(36,71,60,0)");
  ctx.fillStyle = gg; ctx.beginPath(); ctx.ellipse(W / 2, oy + rows * th / 2, W * .52, rows * th / 2 + th, 0, 0, 6.2832); ctx.fill();
  const spots = [];
  list.forEach((s, i) => {
    const c = i % cols, rr = Math.floor(i / cols);
    const cr = cols - 1 - c;   // first tree on the right (RTL)
    const x = W / 2 + (cr - (cols - 1) / 2) * tw * .92 + (rr % 2 ? -tw * .25 : 0), y = oy + rr * th + (c % 2) * th * .15;
    spots.push({ s, x, y });
  });
  spots.sort((a, b) => a.y - b.y).forEach(({ s, x, y }) => {
    const key = s.v + ":" + s.seed + ":" + Math.round(tw);
    let bmp = spG.forestCache[key];
    if (!bmp) {
      bmp = document.createElement("canvas"); const sz = Math.round(tw * 2);
      bmp.width = sz * dpr; bmp.height = sz * dpr; const b = bmp.getContext("2d"); b.scale(dpr, dpr);
      spDrawTree(b, spTreeModel(s.v, s.seed), sz / 2, sz * .94, sz * .42, 1, 0, true);
      spG.forestCache[key] = bmp;
    }
    const sz = bmp.width / dpr;
    ctx.drawImage(bmp, x - sz / 2, y - sz * .92, sz, sz);
  });
  cv._spots = spots;
  if (!cv._bound) {
    cv._bound = true;
    const tip = document.getElementById("sp-forest-tip");
    const pick = (e) => {
      const rc = cv.getBoundingClientRect(), px = e.clientX - rc.left, py = e.clientY - rc.top;
      let best = null, bd = 1e9;
      (cv._spots || []).forEach((p) => { const d = Math.hypot(p.x - px, (p.y - tw * .45) - py); if (d < bd) { bd = d; best = p; } });
      const tp = document.getElementById("sp-forest-tip");
      if (!best || bd > tw * .8) { tp.hidden = true; return; }
      const c = (shared.courses || []).find((x) => x.code === best.s.course);
      tp.innerHTML = `<b>${spEsc(SP_VARIETY[best.s.v].n)}</b><br>${best.s.min} دقيقة • ${new Date(best.s.end).toLocaleDateString(spDateLoc(), { day: "numeric", month: "short" })}${c ? "<br>" + spEsc(c.code) : ""}`;
      tp.style.left = Math.min(rc.width - 140, Math.max(4, best.x - 60)) + "px"; tp.style.top = Math.max(0, best.y - tw * 1.5) + "px"; tp.hidden = false;
    };
    cv.addEventListener("pointermove", pick); cv.addEventListener("pointerdown", pick);
    cv.addEventListener("pointerleave", () => { if (tip) tip.hidden = true; });
  }
}

// ---------- achievements view ----------
function spAchievementsHTML(compact) {
  const d = spData();
  spCheckAchievements(true);
  const list = compact ? SP_ACH.slice(0, 5) : SP_ACH;
  const got = SP_ACH.filter((a) => d.ach[a.id]).length;
  return `
    <section class="bg-card border border-theme rounded-3xl p-5 space-y-3">
      <div class="flex items-center justify-between gap-2">
        <h3 class="font-black text-base flex items-center gap-2">${spIcon("trophy", "text-amber-400")} إنجازاتي</h3>
        <span class="text-xs font-black text-muted">${got} / ${SP_ACH.length}</span>
      </div>
      <div class="grid grid-cols-2 ${compact ? "md:grid-cols-5" : "md:grid-cols-3 lg:grid-cols-4"} gap-3">
        ${list.map((a) => { const on = !!d.ach[a.id]; return `
          <div class="sp-badge ${on ? "sp-badge-on" : ""}" title="${spEsc(a.d)}">
            <span class="sp-badge-ic">${spIcon(a.ic)}</span>
            <div class="text-xs font-black mt-2">${spEsc(a.t)}</div>
            <div class="text-[10px] text-muted mt-0.5 leading-4">${spEsc(a.d)}</div>
            ${on ? `<div class="text-[10px] font-bold text-emerald-400 mt-1">${new Date(d.ach[a.id]).toLocaleDateString(spDateLoc(), { day: "numeric", month: "short" })}</div>` : '<div class="text-[10px] font-bold text-muted mt-1"><i class="fa-solid fa-lock ml-1"></i>مقفل</div>'}
          </div>`; }).join("")}
      </div>
      ${compact ? `<button onclick="ui.spHubTab='goals';navigateTo('sp-hub')" class="text-xs font-extrabold text-emerald-400">كل الإنجازات والأهداف <i class="fa-solid fa-arrow-left mr-1"></i></button>` : ""}
    </section>`;
}

// ---------- study tab integration (same pattern as the existing favourites tab) ----------
(function () {
  const base = nurStudyHTML;
  nurStudyHTML = function () {
    let html = base.apply(this, arguments);
    const btn = nurTabBtn("grove", ui.nurStudyTab, "غابة التركيز", "fa-seedling", "nurSetStudyTab");
    html = html.replace(/(<div class="flex flex-wrap gap-2">)/, "$1" + btn);
    if (ui.nurStudyTab === "grove") html = html.replace(/<\/section>\s*[\s\S]*$/, "</section>" + spGroveHTML());
    return html;
  };
})();
// after every render: start/stop the stage + draw the forest
function spGAfterRender() {
  if (!ui.currentUser) { spGStageStop(); return; }
  spGBoot();
  const host = document.getElementById("sp-tree3d");
  if (host) spTree3DMount(host); else spGStageStop();
  if (document.getElementById("sp-trees")) spTreesThumbs();
  if (document.getElementById("sp-forest-cv")) spForestDraw();
  spGPill();
}

SP_AFTER.push(spGAfterRender);

// ============================================================================
// Tree journey: one tree grows from the student's verified (completed) focus minutes.
// Derived on every read from grove.sessions — nothing extra is stored, so it can never drift
// from the session record or double count. SP_TREE_MIN minutes complete a tree; it then joins
// the forest and a new seed is planted. Previews only change what is drawn.
// ============================================================================
const SP_TREE_MIN = 600;
const SP_STAGES = [
  { k: "seed", s: "بذرة", n: "بذرة", d: "بذرة صغيرة في التربة", min: 0, g: 0 },
  { k: "sprout", s: "نبتة", n: "نبتة", d: "ساق طرية تطلع من التربة", min: 25, g: .2 },
  { k: "young", s: "شتلة", n: "شتلة", d: "ساق خضراء بأوراق جديدة", min: 75, g: .32 },
  { k: "growing", s: "نامية", n: "شجرة نامية", d: "الجذع والأغصان صارت واضحة", min: 175, g: .56 },
  { k: "mature", s: "ناضجة", n: "شجرة ناضجة", d: "تاج كثيف من الأوراق", min: 350, g: .74 },
  { k: "full", s: "مكتملة", n: "شجرة مكتملة", d: "شجرة كاملة بتفاصيلها وزهرها", min: SP_TREE_MIN, g: 1 }
];
function spGFromMin(m) {
  m = Math.max(0, Math.min(SP_TREE_MIN, m));
  for (let i = 1; i < SP_STAGES.length; i++) {
    const a = SP_STAGES[i - 1], b = SP_STAGES[i];
    if (m <= b.min) return a.g + (b.g - a.g) * (m - a.min) / (b.min - a.min);
  }
  return 1;
}
function spStageOfMin(m) { let i = 0; SP_STAGES.forEach((s, k) => { if (m >= s.min) i = k; }); return i; }
function spHash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function spTreeSeed(k) { return (spHash("sirb-tree:" + spUid()) + k * 7919) % 1000003 + 1; }
function spTreeEnv(k) { return (spHash("sirb-env:" + spUid()) + k) % 997; }
function spJourney() {
  const ss = spSessions().slice().sort((a, b) => a.end - b.end);
  const done = []; let cur = { min: 0, ids: [], start: 0, stageAt: [] }, total = 0;
  ss.forEach((s) => {
    let m = Math.max(0, +s.min || 0); total += m;
    while (m > 0) {
      const take = Math.min(m, SP_TREE_MIN - cur.min), before = cur.min;
      cur.min += take; m -= take;
      if (!cur.ids.includes(s.id)) cur.ids.push(s.id);
      if (!cur.start) cur.start = s.start || s.end;
      SP_STAGES.forEach((st, i) => { if (i && before < st.min && cur.min >= st.min) cur.stageAt[i] = s.end; });
      if (cur.min >= SP_TREE_MIN) {
        done.push({ k: done.length, min: SP_TREE_MIN, sessions: cur.ids.length, start: cur.start, end: s.end, stageAt: cur.stageAt, lastId: s.id });
        cur = { min: 0, ids: [], start: 0, stageAt: [] };
      }
    }
  });
  // minutes of the running session are shown as pending growth, never credited
  const a = spGA();
  const pending = a && a.mode === "focus" ? Math.min(SP_TREE_MIN - cur.min, spGProgress(a) * a.min) : 0;
  const shown = cur.min + pending;
  const jp = spData().grove.justPlanted;
  return {
    done, cur, total, pending, shown, stage: spStageOfMin(cur.min), stageNow: spStageOfMin(shown),
    gNow: spGFromMin(cur.min), gShown: spGFromMin(shown), k: done.length,
    justDone: !!(jp && done.length && done[done.length - 1].lastId === jp && cur.min === 0)
  };
}
function spPendingTxt(J) { return J.pending >= .05 ? `+${Math.floor(J.pending)} د تنمو الآن — تنحسب عند إكمال الجلسة` : ""; }
function spMinTxt(m) { m = Math.ceil(m); return m >= 60 ? (Math.floor(m / 60) + " س" + (m % 60 ? " " + (m % 60) + " د" : "")) : m + " د"; }
// what the stage shows right now
function spTreeViewInfo(J) {
  if (ui.spTreeDone != null && J.done[ui.spTreeDone]) {
    const t = J.done[ui.spTreeDone];
    return { mode: "done", g: 1, tree: spTreeSeed(t.k), env: spTreeEnv(t.k), badge: `شجرة مكتملة رقم ${t.k + 1} • ${spFmtDate(t.end)}`, aria: `شجرتك المكتملة رقم ${t.k + 1}`, pendingTxt: "" };
  }
  if (ui.spTreePrev != null && SP_STAGES[ui.spTreePrev]) {
    const st = SP_STAGES[ui.spTreePrev], need = st.min - J.cur.min;
    return { mode: "preview", g: st.g, tree: spTreeSeed(J.k), env: spTreeEnv(J.k),
      badge: need > 0 ? `معاينة: ${st.n} • تحتاج ${spMinTxt(need)} تركيز` : `معاينة: ${st.n} • وصلتها`,
      aria: `معاينة مرحلة ${st.n}، لا تغيّر شجرتك`, pendingTxt: "" };
  }
  const st = SP_STAGES[J.stageNow];
  return { mode: "current", g: J.gShown, tree: spTreeSeed(J.k), env: spTreeEnv(J.k),
    badge: `شجرتك الآن: ${st.n} • ${Math.floor(J.cur.min)} / ${SP_TREE_MIN} د`, aria: `شجرتك الحالية في مرحلة ${st.n}`, pendingTxt: spPendingTxt(J) };
}
function spFmtDate(ts) { return new Date(ts).toLocaleDateString(spDateLoc(), { day: "numeric", month: "short", year: "numeric" }); }
function spTreePreview(i) { ui.spTreeDone = null; ui.spTreePrev = ui.spTreePrev === i ? null : i; spGRefresh(true); }
function spTreeBack() { ui.spTreePrev = null; ui.spTreeDone = null; spGRefresh(true); }
function spTreeOpen(k) {
  ui.spTreePrev = null; ui.spTreeDone = k; spGRefresh(true);
  const h = document.getElementById("sp-tree3d"); if (h) h.scrollIntoView({ behavior: spMotionOff() ? "auto" : "smooth", block: "center" });
}
function spTimelineHTML() {
  const J = spJourney(), cur = J.stage, prev = ui.spTreePrev;
  const next = SP_STAGES[cur + 1];
  const need = next ? next.min - J.cur.min : 0;
  return `
    <div class="sp-tl w-full" role="group" aria-label="مراحل نمو الشجرة">
      <div class="sp-tl-track"><i style="width:${(J.gNow * 100).toFixed(1)}%"></i></div>
      <div class="sp-tl-row">
        ${SP_STAGES.map((s, i) => `<button type="button" onclick="spTreePreview(${i})" class="sp-tl-dot ${i < cur ? "sp-tl-past" : i === cur ? "sp-tl-cur" : "sp-tl-fut"} ${prev === i ? "sp-tl-sel" : ""}" aria-pressed="${prev === i}" title="${spEsc(s.d)}">
          <span class="sp-tl-ic">${i < cur ? '<i class="fa-solid fa-check"></i>' : i + 1}</span><span class="sp-tl-n">${s.s}</span><span class="sp-tl-m">${s.min ? spMinTxt(s.min) : "البداية"}</span></button>`).join("")}
      </div>
      <div class="sp-tl-note">${next ? `المرحلة الجاية «${next.n}» بعد <b>${spMinTxt(need)}</b> تركيز (تقريباً ${need <= 25 ? "جلسة وحدة" : Math.ceil(need / 25) + " جلسة"} 25 د)` : "شجرتك وصلت آخر مرحلة"} • اضغط أي مرحلة لمعاينتها، والمعاينة ما تغيّر شجرتك.</div>
    </div>`;
}
// ---------- completed trees (the forest) ----------
function spTreesHTML(J) {
  const left = SP_TREE_MIN - J.cur.min;
  return `
    <section id="sp-trees" class="bg-card border border-theme rounded-3xl p-5 space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h3 class="font-black text-base flex items-center gap-2">${spIcon("tree", "text-emerald-400")} غابتي <span class="text-xs text-muted font-bold">(${J.done.length} شجرة مكتملة)</span></h3>
        <span class="text-[11px] text-muted font-bold">الشجرة الجاية تكتمل بعد ${spMinTxt(left)}</span>
      </div>
      ${J.done.length ? `<div class="sp-trees-grid">${J.done.slice().reverse().map((t) => `
        <button type="button" class="sp-tcard ${ui.spTreeDone === t.k ? "sp-tcard-on" : ""}" onclick="spTreeOpen(${t.k})" aria-label="افتح الشجرة رقم ${t.k + 1}">
          <span class="sp-tthumb" data-tk="${t.k}">${spIcon("tree")}</span>
          <span class="block text-xs font-black mt-2">الشجرة رقم ${t.k + 1}</span>
          <span class="block text-[11px] text-muted">اكتملت ${spFmtDate(t.end)}</span>
          <span class="block text-[11px] text-muted">${t.sessions} جلسة • ${spMinTxt(t.min)}</span>
        </button>`).join("")}</div>
        ${ui.spTreeDone != null && J.done[ui.spTreeDone] ? spTreeHistoryHTML(J.done[ui.spTreeDone]) : ""}` :
      `<div class="sp-empty">${spEmptyArt("tree")}<div class="font-black text-sm mt-2">أول شجرة مكتملة تنضم هنا</div><div class="text-[11px] text-muted mt-1">كل ${SP_TREE_MIN} دقيقة تركيز مكتملة تكمّل شجرة. باقي لك ${spMinTxt(left)}.</div></div>`}
    </section>`;
}
function spTreeHistoryHTML(t) {
  return `<div class="sp-thist"><div class="text-xs font-black mb-2">رحلة الشجرة رقم ${t.k + 1}</div>
    ${SP_STAGES.map((s, i) => `<div class="sp-thist-row"><span class="sp-thist-dot"></span><span class="flex-1 text-[11px] font-bold">${s.n}</span><span class="text-[11px] text-muted tabular-nums">${i === 0 ? spFmtDate(t.start) : t.stageAt[i] ? spFmtDate(t.stageAt[i]) : "—"}</span></div>`).join("")}
    <div class="text-[11px] text-muted mt-2">${t.sessions} جلسة تركيز مكتملة • ${spMinTxt(t.min)}</div></div>`;
}
function spTreesThumbs() {
  if (!SP3.ok) return;
  const J = spJourney();
  document.querySelectorAll("#sp-trees .sp-tthumb[data-tk]").forEach((el) => {
    if (el.dataset.done) return;
    const k = +el.dataset.tk;
    sp3Thumb(spTreeSeed(k), spTreeEnv(k), 1, 192).then((url) => { if (!el.isConnected) return; el.dataset.done = "1"; el.innerHTML = `<img src="${url}" alt="" loading="lazy">`; }).catch(() => {});
  });
  void J;
}
// ---------- 3D stage ----------
function spTreeRender(J) {
  if (!SP3.ok) return;
  const v = spTreeViewInfo(J || spJourney());
  sp3Show({ g: v.g, tree: v.tree, env: v.env });
}
function spTree3DMount(host) {
  const fallback = () => { if (!document.getElementById("sp-grove-cv")) return; spGStageStart(); const l = host.querySelector(".sp-tree-load"); if (l) l.hidden = true; };
  if (SP3.failed) { fallback(); return; }
  if (!SP3.ok) {
    fallback();   // the 2D tree shows while the 3D scene loads
    sp3Load().then(() => { const h = document.getElementById("sp-tree3d"); if (h) spTree3DMount(h); }).catch(() => fallback());
    return;
  }
  spGStageStop();
  const l = host.querySelector(".sp-tree-load"); if (l) l.hidden = true;
  const v = spTreeViewInfo(spJourney());
  const first = SP3.cur.tree < 0;
  sp3Attach(host);
  SP3.r.domElement.setAttribute("aria-label", v.aria);
  sp3Show({ g: v.g, tree: v.tree, env: v.env, instant: first });
  if (document.getElementById("sp-trees")) spTreesThumbs();
}
