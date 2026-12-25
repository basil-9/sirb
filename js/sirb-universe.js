// ============================================================================
// SIRB theme universe — engine. It sits on the existing gallery: the same
// functions (nurOpenThemes, nurPreviewSeason, nurSetSeason, nurEndPreview,
// nurToggleMotion, nurSetFont), the same saved keys and the same modal.
// New choices live in one extra local key (sirb_tx). Nothing here reads or
// writes accounts, permissions or shared data.
// ============================================================================
const TX = { cat: "all", raf: 0, gl: null, last: 0, slow: 0, t0: performance.now(), prev: null };
const txGet = () => { let o = {}; try { o = JSON.parse(localStorage.getItem("sirb_tx") || "{}") || {}; } catch (e) {} return Object.assign({ fav: [], accent: "", auto: false, bg: true, smartTime: false, smartFocus: false }, o, { fav: Array.isArray(o.fav) ? o.fav : [] }); };
let txS = txGet();
function txPut(o) { Object.assign(txS, o); try { localStorage.setItem("sirb_tx", JSON.stringify(txS)); } catch (e) {} }
const txMeta = (k) => TX_THEMES[k] || TX_OLD[k] || {}, txMode = () => document.documentElement.getAttribute("data-theme") || "dark";

// ---------- registration: the gallery holds exactly eight themes; every saved choice still resolves ----------
(function () {
  const mid = NUR_SEASONS.midnight; Object.keys(NUR_SEASONS).forEach((k) => delete NUR_SEASONS[k]); NUR_SEASONS.midnight = Object.assign(mid, { name: TX_OLD.midnight.name, desc: TX_OLD.midnight.desc });
  Object.keys(TX_THEMES).forEach((k) => { const t = TX_THEMES[k], v = txTokens(t, "dark"); NUR_SEASONS[k] = { name: t.name, desc: t.desc, icon: t.icon, thumb: { sb: v["--bg-sidebar"], bg: v["--bg-main"], hero: v["--hero-bg"], row: v["--bg-soft"], acc: v["--tx-1"] } }; });
  let s = null; try { s = localStorage.getItem("nur45_season"); if (TX_GONE[s]) { s = TX_GONE[s]; localStorage.setItem("nur45_season", s); } } catch (e) {} nurSeasonState.saved = NUR_SEASONS[s] ? s : "midnight";
  txS.fav = txS.fav.map((k) => TX_GONE[k] || k).filter((k, i, a) => NUR_SEASONS[k] && a.indexOf(k) === i);
})();
function txFont(k) { const f = (TX_THEMES[k] || {}).font; if (!f || document.getElementById("txf-" + k)) return; const l = document.createElement("link"); l.id = "txf-" + k; l.rel = "stylesheet"; l.href = `https://fonts.googleapis.com/css2?family=${f.replace(/ /g, "+")}:wght@500;600;700&display=swap`; document.head.appendChild(l); }
const txTitle = (k) => (spLang() === "en" ? txMeta(k).en || NUR_SEASONS[k].name : NUR_SEASONS[k].name);
(function () {
  const ap = nurApplySeason;
  nurApplySeason = function (key, animate) {
    if (!NUR_SEASONS[key]) key = "original"; const h = document.documentElement, go = (a) => { h.toggleAttribute("data-tx", !!TX_THEMES[key]); txFont(key); txAccent(); const q = ap.call(this, key, a); if (key === "original") h.setAttribute("data-season", "original"); return q; };
    if (!animate || ngCalm() || ngLow() || !document.startViewTransition || document.hidden) return go(animate && !ngCalm());
    h.style.setProperty("--vx", TX.x || "50%"); h.style.setProperty("--vy", TX.y || "30%"); h.classList.add("tx-vt"); let r; const v = document.startViewTransition(() => { r = go(false); }); v.finished.finally(() => h.classList.remove("tx-vt")); v.ready.catch(() => {}); return r;
  };
  document.addEventListener("pointerdown", (e) => { TX.x = e.clientX + "px"; TX.y = e.clientY + "px"; }, true);
})();
function txAccent() { let s = document.getElementById("tx-accent"); const css = txS.accent ? txAccentCss(txS.accent) : ""; if (!css) { if (s) s.remove(); } else { if (!s) { s = document.createElement("style"); s.id = "tx-accent"; } s.textContent = css; document.head.appendChild(s); } try { css ? localStorage.setItem("sirb_tx_css", css) : localStorage.removeItem("sirb_tx_css"); } catch (e) {} }

// ---------- light / dark / device, and the smart layer: neither ever rewrites the saved choice ----------
function txSetMode(m) { let keep = null; try { keep = localStorage.getItem("sirb_theme_pref"); } catch (e) {} if (txMode() !== m || ui.theme !== m) { applyTheme.raw(m); try { keep === null ? localStorage.removeItem("sirb_theme_pref") : localStorage.setItem("sirb_theme_pref", keep); } catch (e) {} } }
function txCtx() {
  const h = new Date().getHours(), c = [], a = typeof spGA === "function" && ui.currentUser ? spGA() : null; let want = null; const mq = matchMedia("(prefers-color-scheme: light)").matches;
  if (txS.smartTime) { if (h >= 20 || h < 5) { c.push("night"); want = "dark"; } else want = h < 17 ? "light" : "dark"; } else if (txS.auto) want = mq ? "light" : "dark";
  if (txS.smartFocus && a && a.mode === "focus" && !a.paused) c.push("focus"); const s = c.join(" "), el = document.documentElement; if ((el.dataset.txCtx || "") !== s) s ? (el.dataset.txCtx = s) : delete el.dataset.txCtx;
  if (want) txSetMode(want); else { let p = "dark"; try { p = localStorage.getItem("sirb_theme_pref") || "dark"; } catch (e) {} txSetMode(p === "light" ? "light" : "dark"); }
}
(function () {
  const raw = applyTheme; applyTheme = function (m) { txPut({ auto: false, smartTime: false }); const r = raw.apply(this, arguments); txUi(); return r; }; applyTheme.raw = function (m) { const r = raw(m); if (document.getElementById("nur-theme-modal") && !document.getElementById("nur-theme-modal").classList.contains("hidden")) nurRenderGallery(); txFxSoon(); return r; };   // a manual choice always wins
  window.addEventListener("DOMContentLoaded", () => { txS = txGet(); setTimeout(txCtx, 0); }); matchMedia("(prefers-color-scheme: light)").addEventListener("change", txCtx); setInterval(txCtx, 3e4);
})();
// the app itself applies the saved mode at start-up; that call is not a manual choice
(function () { const a = txGet(); let first = true; const w = applyTheme; applyTheme = function (m) { if (first) { first = false; if (a.auto || a.smartTime) { const r = applyTheme.raw(m); return r; } } return w.apply(this, arguments); }; applyTheme.raw = w.raw; })();

// ---------- animated backgrounds: one small shader (1/5 size) + one particle layer, about 30 frames a second ----------
const TX_FS = `precision mediump float;uniform vec2 r;uniform float t,m,l;uniform vec3 a,b,c;varying vec2 u;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float f2(vec2 p){return n(p)*.6+n(p*2.1+3.)*.28+n(p*4.3+7.)*.12;}
void main(){vec2 p=u;float A=r.x/r.y;vec2 q=vec2(p.x*A,p.y);vec3 k=vec3(0.);float o=0.;
if(m<.5){for(int i=0;i<3;i++){float z=float(i),y=.6+z*.13+.13*sin(q.x*(1.4+z*.5)+t*(.13+z*.04)+z*2.)+.09*f2(vec2(q.x*2.+t*.07,z*9.));float s=smoothstep(y-.02,y+.03,p.y),w=exp(-max(0.,p.y-y)*(4.6-z))*s*(.5+.5*n(vec2(q.x*9.+z*5.,t*.16)));k+=mix(a,b,clamp(z*.5+p.y-.45,0.,1.))*w;o+=w;}o*=.62;}
else if(m<1.5){vec2 w=q*4.;float s=0.;for(int i=0;i<3;i++){float z=float(i)+1.;w+=vec2(sin(w.y*1.3+t*.32*z),cos(w.x*1.2-t*.27*z))*.52;s+=1./(abs(sin(w.x+w.y+t*.2*z))*7.+.75);}s=pow(s/2.1,2.2);o=s*smoothstep(-.1,1.,p.y)*.7;float y=max(0.,1.-abs(q.x*.7-p.y*.4-.45+.1*sin(t*.12))*2.4);o+=y*p.y*.2;k=mix(a,vec3(1.),s*.3)*o;}
else if(m<2.5){float d=q.x*.5+p.y*.85+f2(q*1.2+t*.02)*.7,s=pow(.5+.5*sin(d*8.+t*.12),16.),z=pow(.5+.5*sin(d*5.-t*.08+2.),26.);o=s*.34+z*.5;k=mix(a,c,.4)*o;}
else if(m<3.5){float y=.42-p.y;if(y>.004){float z=.1/y;vec2 g=vec2((p.x-.5)*A*z*3.,z*2.+t*.35);vec2 e=abs(fract(g)-.5);float w=.02+.02*z;float s=max(smoothstep(.5-w,.5,e.x),smoothstep(.5-w,.5,e.y))*exp(-z*.2)*smoothstep(0.,.05,y);k=mix(b,a,p.x)*s;o=s*.75;}float g=exp(-abs(y)*22.);k+=mix(a,b,p.x)*g*.55;o+=g*.4;}
else if(m<4.5){float s=pow(.5+.5*sin((q.x*1.2+p.y*3.6+f2(q*vec2(1.4,3.)+t*.03)*2.2)*5.),3.);o=s*.2*smoothstep(1.,.0,p.y)+.3*exp(-distance(p,vec2(.82,.9))*3.);k=mix(a,c,p.y)*o;}
else if(m<5.5){vec2 s=vec2(.86*A,1.18),d=q-s;float an=atan(d.y,d.x),w=n(vec2(an*13.,t*.06))*n(vec2(an*31.+4.,t*.09));o=smoothstep(.12,.6,w)*exp(-length(d)*.95)*1.15;k=mix(c,a,.35)*o;float v=f2(vec2(q.x*1.6-t*.03,p.y*3.))*smoothstep(.5,.0,p.y)*.24;k+=b*v;o+=v;}
else if(m<6.5){vec2 w=q*2.6,i=floor(w);float d1=9.,d2=9.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++){vec2 g=i+vec2(x,y);float d=distance(w,g+.5+.42*sin(vec2(h(g),h(g+9.))*6.3+t*.1));if(d<d1){d2=d1;d1=d;}else if(d<d2)d2=d;}float e=1.-smoothstep(.0,.06,d2-d1);o=e*.16+.12*(1.-d1)*p.y;k=mix(a,vec3(1.),.45)*o;}
else{for(int i=0;i<3;i++){float z=float(i);vec2 s=vec2((.2+.3*z)*A+.14*sin(t*.09+z*2.),.72-.16*z+.12*cos(t*.07+z*3.));float d=exp(-distance(q,s)*2.6)*(.4+.06*sin(t*.5+z*4.));k+=(z<.5?a:z<1.5?b:c)*d;o+=d*.8;}}
o=clamp(o,0.,1.)*l;gl_FragColor=vec4(clamp(k*l,0.,1.),o);}`;
const TX_SH = { aurora: 0, water: 1, silk: 2, grid: 3, heat: 4, rays: 5, ice: 6, glow: 7 };
function txGl(cv) {
  const g = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: "low-power" }); if (!g) return null; const mk = (ty, s) => { const x = g.createShader(ty); g.shaderSource(x, s); g.compileShader(x); return x; }, p = g.createProgram();
  g.attachShader(p, mk(g.VERTEX_SHADER, "attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}")); g.attachShader(p, mk(g.FRAGMENT_SHADER, TX_FS)); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) return null; g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(p, 0, "p"); g.vertexAttribPointer(g.getAttribLocation(p, "p"), 2, g.FLOAT, false, 0, 0);
  const U = {}; "rtmlabc".split("").forEach((k) => { U[k] = g.getUniformLocation(p, k); }); return { g, U, cv };
}
const TX_P = {   // count, size, speed x/y, sway, opacity, shape
  stars: [70, [.5, 1.5], 0, 0, 0, .8, "dot", 1], dust: [34, [.7, 2.2], .05, -.13, .5, .7, "glow"], mote: [26, [.8, 2.4], .07, -.06, .6, .55, "glow"], fly: [24, [1.6, 3.2], .1, -.06, 1.5, .95, "glow", 1], data: [26, [1, 2], 0, -.9, 0, .75, "dash"], sand: [60, [.5, 1.5], .95, .05, .5, .5, "streak"], bubble: [30, [1.5, 6], .02, -.42, .9, .5, "ring"], lantern: [9, [13, 26], .05, -.17, .7, .85, "lantern"], snow: [90, [.8, 3.6], .12, .62, .7, .85, "dot"], petal: [24, [5, 10], .3, .48, 1.3, .8, "petal"]
};
function txSprite(kind, c, c2) {
  const s = document.createElement("canvas"), x = s.getContext("2d"); s.width = s.height = 64; const g = (a, b, r) => { const q = x.createRadialGradient(32, 32, 0, 32, 32, r); q.addColorStop(0, a); q.addColorStop(1, b); return q; }, A = (h, a) => h + Math.round(a * 255).toString(16).padStart(2, "0");
  if (kind === "glow") { const q = g("#ffffff", A(c, 0), 30); q.addColorStop(.16, c); q.addColorStop(.4, A(c, .3)); x.fillStyle = q; x.fillRect(0, 0, 64, 64); } else if (kind === "dot") { x.fillStyle = c; x.beginPath(); x.arc(32, 32, 28, 0, 7); x.fill(); }
  else if (kind === "ring") { x.strokeStyle = c; x.lineWidth = 4; x.beginPath(); x.arc(32, 32, 26, 0, 7); x.stroke(); x.fillStyle = A(c, .16); x.fill(); x.fillStyle = "#ffffffcc"; x.beginPath(); x.arc(23, 22, 5, 0, 7); x.fill(); } else if (kind === "petal") { const q = x.createLinearGradient(10, 10, 54, 54); q.addColorStop(0, c2); q.addColorStop(1, c); x.fillStyle = q; x.beginPath(); x.moveTo(32, 4); x.bezierCurveTo(62, 14, 56, 52, 32, 60); x.bezierCurveTo(8, 52, 2, 14, 32, 4); x.fill(); }
  else if (kind === "lantern") { x.fillStyle = g("#FFC76BAA", "#FFC76B00", 32); x.fillRect(0, 0, 64, 64); x.fillStyle = "#FFD98C"; x.strokeStyle = "#A8741F"; x.lineWidth = 1.6; x.beginPath(); x.moveTo(27, 20); x.lineTo(37, 20); x.lineTo(42, 29); x.lineTo(39, 43); x.lineTo(25, 43); x.lineTo(22, 29); x.closePath(); x.fill(); x.stroke(); x.beginPath(); x.moveTo(32, 20); x.lineTo(32, 43); x.moveTo(22, 29); x.lineTo(42, 29); x.moveTo(32, 13); x.lineTo(32, 20); x.stroke(); x.fillStyle = "#A8741F"; x.fillRect(27, 17, 10, 3); x.fillRect(27, 43, 10, 3); }
  else { x.fillStyle = c; x.fillRect(0, 26, 64, 12); } return s;
}
function txFxStop() { cancelAnimationFrame(TX.raf); TX.raf = 0; }
function txSky() { document.querySelectorAll("#main-content :is(.hm-hero, .cc-top, .gm-top)").forEach((h) => { if (h.querySelector(".tx-sky")) return; const d = document.createElement("span"); d.className = "tx-sky"; d.setAttribute("aria-hidden", "true"); d.innerHTML = '<b class="tx-moon"></b><i></i><i></i>'; const a = h.querySelector(":scope > .hm-aur"); a ? a.after(d) : h.prepend(d); }); }
const txFxSoon = () => { clearTimeout(txFxSoon.t); txFxSoon.t = setTimeout(() => nurStartFx(nurCurrentSeason()), 60); };
(function () {
  const old = nurStartFx;
  nurStartFx = function (key) {
    const t = TX_THEMES[key], fx = document.getElementById("nur-fx"); txFxStop(); if (!fx) return; if (fx.isConnected && !document.getElementById("tx-veil")) { const v = document.createElement("div"); v.id = "tx-veil"; v.setAttribute("aria-hidden", "true"); document.body.appendChild(v); }
    if (!t && !(key === "midnight" && txS.bg && !ngLow())) { txGlFree(); return old.apply(this, arguments); }
    cancelAnimationFrame(nurSeasonState.fxRaf); nurDecorHero(); if (!document.getElementById("tx-scene")) { fx.innerHTML = '<canvas></canvas><canvas></canvas><div id="tx-scene"><i></i><i></i></div>'; TX.gl = null; }
    const [c1, c2] = fx.querySelectorAll("canvas"), m = t || TX_OLD[key]; if (!txS.bg) { c1.classList.remove("on"); c2.classList.remove("on"); txGlFree(); return; }
    const W = innerWidth, H = innerHeight, L = txMode() === "light", low = ngLow(), col = (p, l) => txRgb(l, Math.min(.2, p[1] * 1.1), p[0]), lo = L ? .62 : .72; if (!TX.gl) { TX.gl = txGl(c1); if (TX.gl) c1.addEventListener("webglcontextlost", (e) => { e.preventDefault(); TX.gl = null; txFxStop(); }); }
    const G = TX.gl; if (G) { c1.width = Math.max(64, Math.round(W / 5)); c1.height = Math.max(64, Math.round(H / 5)); c1.style.cssText = "position:absolute;inset:0;width:100%;height:100%"; G.g.viewport(0, 0, c1.width, c1.height); const u = G.U, v = (n, r) => G.g.uniform3f(u[n], r[0] / 255, r[1] / 255, r[2] / 255); G.g.uniform2f(u.r, c1.width, c1.height); G.g.uniform1f(u.m, TX_SH[m.fx[0]]); G.g.uniform1f(u.l, t ? (L ? .34 : .44) : L ? .16 : .24); v("a", col(m.p, lo)); v("b", col(m.s, lo)); v("c", col(m.a, lo + .06)); }
    const S = TX_P[m.fx[1]], dpr = low ? 1 : Math.min(1.5, devicePixelRatio || 1); c2.width = W * dpr; c2.height = H * dpr; c2.style.cssText = "position:absolute;inset:0;width:100%;height:100%"; const x = c2.getContext("2d"); x.setTransform(dpr, 0, 0, dpr, 0, 0);
    const kc = { stars: L ? m.p : [m.p[0], .03], snow: L ? [235, .06] : [240, .01], fly: [95, .15], petal: [12, .1], sand: m.a, data: m.p, bubble: m.p, dust: m.a, mote: m.p }[m.fx[1]] || m.a, hex = txHex(txRgb(L ? (m.fx[1] === "snow" ? .8 : .66) : .9, kc[1], kc[0])), sp = txSprite(S[6], hex, txHex(txRgb(.93, .05, kc[0]))), n = Math.round(S[0] * Math.min(1, W / 1100 + .35) * (low ? .4 : 1) * (t ? 1 : .6)), R = Math.random;
    TX.P = Array.from({ length: n }, () => { const z = R(); return { x: R() * W, y: R() * H, z, s: S[1][0] + (S[1][1] - S[1][0]) * z * z, d: R() * 6.28, o: .35 + .65 * R(), a: R() * 6.28 }; }); TX.B = m.fx[2] ? { S: TX_P[m.fx[2]], sp: txSprite("dot", L ? "#7a5cb0" : "#fff3d6", "#fff"), P: Array.from({ length: Math.round(TX_P[m.fx[2]][0] * (low ? .4 : 1)) }, () => { const z = R(); return { x: R() * W, y: R() * H * .75, z, s: .5 + 1.1 * z * z, d: R() * 6.28, o: .35 + .65 * R(), a: R() * 6.28 }; }) } : null; Object.assign(TX, { S, sp, x2: x, W, H, L, on: key, slow: 0, n: 0 });
    requestAnimationFrame(() => { c1.classList.toggle("on", !!G); c2.classList.add("on"); }); txDraw(performance.now(), 0); if (!ngCalm() && !low) TX.raf = requestAnimationFrame(txFrame);
  };
})();
function txGlFree() { if (TX.gl) { const x = TX.gl.g.getExtension("WEBGL_lose_context"); TX.gl = null; if (x) x.loseContext(); const fx = document.getElementById("nur-fx"); if (fx && document.getElementById("tx-scene")) { const c = fx.querySelector("canvas"); c.replaceWith(document.createElement("canvas")); } } }
function txDraw(ts, dt) {
  const { S, x2: x, W, H, sp } = TX, t = (ts - TX.t0) / 1000 + 20, G = TX.gl; if (G && !(TX.n & 1)) { G.g.uniform1f(G.U.t, t); G.g.drawArrays(G.g.TRIANGLES, 0, 3); }
  x.clearRect(0, 0, W, H); if (TX.B) for (const p of TX.B.P) { p.d += .012 * dt * 60; p.x -= .02 * (.4 + p.z) * dt * 60; if (p.x < -4) p.x = W + 4; x.globalAlpha = (TX.L ? .35 : .85) * p.o * (.4 + .6 * Math.sin(p.d * 1.5 + p.a) ** 2); x.drawImage(TX.B.sp, p.x - p.s, p.y - p.s, p.s * 2, p.s * 2); }
  const k = dt * 60, base = S[5] * (TX.L ? .75 : 1); for (const p of TX.P) {
    const v = .35 + p.z * .8; p.d += .012 * k; p.x += (S[2] * v + Math.sin(p.d) * S[4] * .22) * k; p.y += S[3] * v * k; const m = p.s * 3; if (p.y < -m) { p.y = H + m; p.x = Math.random() * W; } else if (p.y > H + m) { p.y = -m; p.x = Math.random() * W; } if (p.x > W + m) p.x = -m; else if (p.x < -m) p.x = W + m;
    x.globalAlpha = base * p.o * (S[7] ? .45 + .55 * Math.sin(p.d * 1.7 + p.a) ** 2 : 1); const q = S[6], r = p.s * (q === "glow" ? 3.4 : 1);
    if (q === "petal") { x.save(); x.translate(p.x, p.y); x.rotate(p.a + Math.sin(p.d) * .9); x.scale(1, .45 + .55 * Math.abs(Math.cos(p.d * 1.3))); x.drawImage(sp, -r, -r, r * 2, r * 2); x.restore(); } else if (q === "dash") x.drawImage(sp, p.x, p.y, r * .9, r * 11); else if (q === "streak") x.drawImage(sp, p.x, p.y, r * 7, r * .8); else x.drawImage(sp, p.x - r, p.y - r, r * 2, r * 2); }
  x.globalAlpha = 1;
}
function txFrame(ts) {
  TX.raf = 0; if (document.hidden || ngCalm() || !TX.P) return; TX.raf = requestAnimationFrame(txFrame); const gap = ts - TX.last; if (gap < 31) return; TX.last = ts;
  if (document.querySelector("#sp-grove canvas.sp-tree-gl, #gm-view.flex, html.fs-full")) return;   // the 3D world has the graphics card to itself
  if (gap < 900) { TX.n++; TX.slow += gap > 70 ? 1 : 0; if (TX.n > 90) { if (TX.slow > 45) { txFxStop(); return; } TX.n = TX.slow = 0; } } txDraw(ts, Math.min(.06, gap / 1000));   // on a struggling device the scene simply holds still
}

// ---------- gallery ----------
const TX_STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/></svg>', TX_OKI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.500L19 7.5"/></svg>';
nurThumbHTML = function (k) {   // Sirb in miniature: the student's own name, exam and progress inside that theme
  const u = ui.currentUser, nm = u ? spEsc(String(u.name).trim().split(/\s+/)[0]) : "سرب", c = u ? nvCounts() : { exams: [], due: [] }, e = c.exams[0], cs = u ? (shared.courses || [])[0] : null, f = cs ? csInfo(cs) : null, m = txMode(), I = (n, l, o) => `<span class="${o ? "on" : ""}">${nvIcon(n)}<i style="font-style:normal">${l}</i></span>`;
  return `<div class="tx-mini tx-scope nur-thumb-x" data-season="${k}" data-theme="${m}" ${TX_THEMES[k] ? "data-tx" : ""} aria-hidden="true"><i class="bgx"></i><i class="sc"></i><div class="mn"><div class="hr"><b><span>أهلاً</span> <i data-i18n-skip>${nm}</i></b><small>خطوتك نحو النجاح تبدأ من هنا</small></div><div class="rw"><div class="cd"><b ${e ? "data-i18n-skip" : ""}>${e ? spEsc(e.title || e.courseCode) : "الاختبارات"}</b><small>${e ? hmLeft(spExamTs(e)) : "ما فيه اختبار قريب"}</small></div><div class="cd"><b ${cs ? "data-i18n-skip" : ""}>${cs ? spEsc(cs.name) : "مقرراتي"}</b><small data-i18n-skip>${f ? f.pct : 0}%</small><span class="pg"><i style="width:${f ? Math.max(6, f.pct) : 6}%"></i></span></div></div><div class="bt"><span>ابدأ الدراسة</span><em>غابة التركيز</em></div></div>
    <div class="sb"><b>${HM_LOGO}<span style="all:unset">سرب</span></b>${I("home", "الرئيسية", 1)}${I("book", "الدراسة")}${I("cal", "التقويم والمهام")}${I("brain", "المذاكرة")}${I("me", "مساحتي")}</div></div>`;
};
const TX_CATS = [["all", "كل الثيمات"], ["fav", "المفضلة"]];
const txIn = (k) => TX.cat === "all" || txS.fav.includes(k);
nurRenderGallery = function () {
  txShell(); const box = document.getElementById("nur-theme-list"); if (!box) return; const L = Object.keys(NUR_SEASONS).filter(txIn);
  box.innerHTML = L.map((k) => { const s = NUR_SEASONS[k], m = txMeta(k), on = nurSeasonState.saved === k, fv = txS.fav.includes(k);
    return `<article class="nur-theme-card ${on ? "is-on" : ""}" data-k="${k}">${on ? `<span class="tx-on">${TX_OKI} <span>الثيم النشط</span></span>` : k === "midnight" ? '<span class="tx-on tx-df">الافتراضي</span>' : ""}<button type="button" class="tx-fav" aria-pressed="${fv}" aria-label="${fv ? "إزالة من المفضلة" : "إضافة للمفضلة"}" onclick="txFav('${k}')">${TX_STAR}</button>${nurThumbHTML(k)}<div class="tx-info"><h4>${s.name} <small dir="ltr" data-i18n-skip>${spLang() === "en" ? "" : m.en || ""}</small></h4><p>${s.desc}</p><div class="tx-tg">${(m.tags || []).map((x) => `<span>${x}</span>`).join("")}</div><div class="tx-act"><button type="button" class="pv" onclick="nurPreviewSeason('${k}')">معاينة</button><button type="button" class="btn-primary" onclick="nurSetSeason('${k}')" ${on ? "disabled" : ""}>${on ? "مطبّق" : "تطبيق الثيم"}</button></div></div><i class="tx-lit" aria-hidden="true"></i></article>`; }).join("") || `<div class="sp-empty" style="grid-column:1/-1">${spEmptyArt("star")}<div class="text-sm font-black mt-1">ما عندك ثيمات مفضلة بعد</div><div class="text-xs text-muted">اضغط النجمة على أي ثيم يعجبك</div></div>`;
  const mt = document.getElementById("nur-motion-toggle"); if (mt) mt.checked = nurSeasonState.motion; txUi();
};
function txFav(k) { const f = txS.fav.includes(k) ? txS.fav.filter((x) => x !== k) : txS.fav.concat(k), y = document.querySelector("#nur-theme-modal > .bg-card").scrollTop; txPut({ fav: f }); nurRenderGallery(); document.querySelector("#nur-theme-modal > .bg-card").scrollTop = y; const b = document.querySelector(`[data-k="${k}"] .tx-fav`); if (b) b.focus({ preventScroll: true }); }
function txCat(c) { TX.cat = c; nurRenderGallery(); }
const TX_ACC = ["#2E7BFF", "#12A5C9", "#12A472", "#7C5CFF", "#D9468F", "#E0533D", "#D98324", "#B08D3C", "#64748B"];
function txShell() {   // the same modal, laid out as a full page; its original controls are moved, not copied
  const m = document.getElementById("nur-theme-modal"); if (!m || document.getElementById("tx-body")) return; const w = m.firstElementChild, list = document.getElementById("nur-theme-list"), mt = document.getElementById("nur-motion-toggle").closest("label"), fs = document.getElementById("nur-font-seg"), foot = fs.closest(".px-4"), tour = foot.querySelector('[onclick*="nurTourOpen"]'), org = foot.querySelector('[onclick*="original"]');
  w.firstElementChild.hidden = true; w.firstElementChild.style.display = "none"; const bar = document.createElement("div"); bar.id = "tx-bar"; bar.innerHTML = `<div><h3>عالم الثيمات</h3><p>عاين أي ثيم على الموقع قبل ما تطبقه، وارجع متى ما تبي</p></div><button type="button" onclick="closeModal('nur-theme-modal')" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button>`;
  const b = document.createElement("div"); b.id = "tx-body"; b.innerHTML = `<div class="min-w-0"><div class="tx-tabs" role="group" aria-label="مجموعات الثيمات"></div></div><aside id="tx-set" aria-label="تخصيص المظهر"><div class="tx-box"><h4>الوضع</h4><div class="tx-seg" id="tx-mode" role="group" aria-label="الوضع">${[["light", "فاتح"], ["dark", "داكن"], ["auto", "تلقائي"]].map(([k, l]) => `<button type="button" data-m="${k}" onclick="txPick('${k}')">${l}</button>`).join("")}</div><p class="tx-nt">التلقائي يتبع إعداد جهازك.</p></div>
    <div class="tx-box"><h4>لون التمييز</h4><div class="tx-sw" id="tx-acc" role="group" aria-label="لون التمييز"></div><p class="tx-nt">يغيّر الأزرار والروابط والمؤشرات، ويبقى شكل الثيم كما هو. درجته تتعدل تلقائياً عشان يبقى النص واضح.</p></div>
    <div class="tx-box" id="tx-fs"><h4>حجم الخط</h4></div><div class="tx-box" id="tx-mo"><h4>الحركة</h4><label class="fs-sw"><input type="checkbox" id="tx-bgt" onchange="txPut({bg:this.checked});nurStartFx(nurCurrentSeason())"><i></i><span>الخلفيات المتحركة<small>تتوقف لوحدها إذا كان جهازك بطيء</small></span></label></div>
    <div class="tx-box"><h4>الوضع الذكي</h4><label class="fs-sw"><input type="checkbox" id="tx-st" onchange="txSmart('smartTime',this.checked)"><i></i><span>يتكيف مع الوقت<small>فاتح بالنهار، داكن بالليل مع دفء خفيف للعين</small></span></label><label class="fs-sw"><input type="checkbox" id="tx-sf" onchange="txSmart('smartFocus',this.checked)"><i></i><span>يهدأ وقت التركيز<small>يخفف القوائم والخلفية أثناء جلسة التركيز</small></span></label><p class="tx-nt">اختياري، وما يغيّر الثيم المحفوظ عندك.</p></div><button type="button" id="tx-reset" onclick="txReset()">استعادة الإعدادات الأصلية</button></aside>`;
  w.append(bar, b); b.firstElementChild.append(list); fs.previousSibling && fs.parentElement; document.getElementById("tx-fs").append(fs); const mi = mt.querySelector("input"); mt.className = "fs-sw"; mt.textContent = ""; mi.className = ""; mt.append(mi, document.createElement("i")); mt.insertAdjacentHTML("beforeend", "<span>الحركات والانتقالات<small>تشمل كل الموقع</small></span>"); document.querySelector("#tx-mo h4").after(mt); foot.style.cssText = "max-width:1560px;width:100%;margin:0 auto;padding:0 22px 30px;justify-content:flex-start"; [...foot.childNodes].forEach((x) => { if (x !== tour && x !== org) x.remove(); }); w.append(foot); if (org) { org.setAttribute('onclick', "nurSetSeason('midnight')"); const t = [...org.childNodes].reverse().find((x) => x.nodeType === 3 && x.data.trim()); if (t) t.data = ' رجوع لثيم سِرب الأصلي'; } [tour, org].forEach((x) => { if (x) x.style.minHeight = '44px'; });
  list.addEventListener("pointermove", (e) => { const c = e.pointerType === "touch" || ngCalm() ? null : e.target.closest(".nur-theme-card"); if (!c) return; const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; c.style.setProperty("--ry", ((x - .5) * 9).toFixed(2) + "deg"); c.style.setProperty("--rx", ((.5 - y) * 7).toFixed(2) + "deg"); c.style.setProperty("--mx", x * 100 + "%"); c.style.setProperty("--my", y * 100 + "%"); }); list.addEventListener("pointerout", (e) => { const c = e.target.closest(".nur-theme-card"); if (c && !c.contains(e.relatedTarget)) { c.style.setProperty("--rx", "0deg"); c.style.setProperty("--ry", "0deg"); } });
  const pb = document.querySelector("#nur-preview-bar > div"), nx = (d, l) => `<button type="button" class="tx-nx" onclick="txStep(${d})" aria-label="${l}"><svg viewBox="0 0 24 24"><path d="${d < 0 ? "m9 5 7 7-7 7" : "m15 5-7 7 7 7"}"/></svg></button>`; pb.insertAdjacentHTML("afterbegin", nx(-1, "الثيم السابق")); pb.insertAdjacentHTML("beforeend", nx(1, "الثيم التالي") + '<button type="button" id="tx-tip" hidden></button>');
}
function txUi() {
  if (!document.getElementById("tx-body")) return; const h = document.documentElement, cur = txS.auto ? "auto" : txMode(); document.querySelector(".tx-tabs").innerHTML = TX_CATS.map(([k, l]) => `<button type="button" aria-pressed="${TX.cat === k}" onclick="txCat('${k}')">${l} <small data-i18n-skip>${k === "all" ? Object.keys(NUR_SEASONS).length : txS.fav.length}</small></button>`).join("");
  document.querySelectorAll("#tx-mode button").forEach((b) => b.setAttribute("aria-pressed", String(!txS.smartTime && b.dataset.m === cur))); const cs = txS.accent && !TX_ACC.includes(txS.accent); document.getElementById("tx-acc").innerHTML = `<button type="button" class="th" aria-pressed="${!txS.accent}" onclick="txColor('')">الأصلي</button>` + TX_ACC.map((c, i) => `<button type="button" style="--c:${c}" aria-pressed="${txS.accent === c}" aria-label="لون ${i + 1}" onclick="txColor('${c}')"></button>`).join("") + `<label aria-label="لون من اختيارك" ${cs ? 'aria-pressed="true"' : ""}><input type="color" value="${txS.accent || "#2E7BFF"}" onchange="txColor(this.value)"></label>`;
  document.getElementById("tx-bgt").checked = txS.bg; document.getElementById("tx-st").checked = txS.smartTime; document.getElementById("tx-sf").checked = txS.smartFocus;
}
function txPick(m) { if (m === "auto") { txPut({ auto: true, smartTime: false }); txCtx(); } else applyTheme(m); nurRenderGallery(); }
function txColor(c) { txPut({ accent: /^#[0-9a-f]{6}$/i.test(c) ? c : "" }); txAccent(); txUi(); }
function txSmart(k, v) { txPut({ [k]: !!v }); if (k === "smartTime" && v) txPut({ auto: false }); txCtx(); nurRenderGallery(); }
function txReset() { spConfirm("ترجع إعدادات المظهر الأصلية؟ الثيم واللون والوضع والخط والحركة ترجع كما كانت، والمفضلة تبقى.", "استعادة", () => { txPut({ accent: "", auto: false, bg: true, smartTime: false, smartFocus: false }); txAccent(); applyTheme("dark"); nurToggleMotion(true); nurSetFont("m"); txCtx(); nurSetSeason("midnight"); }); }
// preview on the real site: walk through the collection, then apply or go back
function txStep(d) { const L = Object.keys(NUR_SEASONS).filter(txIn), l = L.length ? L : Object.keys(NUR_SEASONS), i = l.indexOf(nurSeasonState.previewing); nurPreviewSeason(l[(i + d + l.length) % l.length]); }
(function () {
  const pv = nurPreviewSeason; nurPreviewSeason = function (k) { txShell(); if (!nurSeasonState.previewing) TX.pm = txMode(); const r = pv.apply(this, arguments); document.getElementById("nur-preview-name").textContent = txTitle(k); const t = document.getElementById("tx-tip"), m = TX_THEMES[k], w = m && (m.light ? "light" : "dark"); t.hidden = !m || w === txMode(); if (!t.hidden) { t.textContent = w === "light" ? "أجمل بالوضع الفاتح" : "أجمل بالوضع الداكن"; t.onclick = () => { txSetMode(w); t.hidden = true; TX.pw = w; }; } TX.pw = null; if (TX.pm && txMode() !== TX.pm) txSetMode(TX.pm); txEnter(); return r; };
  const en = nurEndPreview; nurEndPreview = function () { if (nurSeasonState.previewing && TX.pm && txMode() !== TX.pm) txSetMode(TX.pm); TX.pm = null; return en.apply(this, arguments); };   // going back also brings the mode back
  const st = nurSetSeason; nurSetSeason = function (k) { if (TX.pw && nurSeasonState.previewing === k) applyTheme(TX.pw); TX.pm = TX.pw = null; const r = st.apply(this, arguments); txEnter(); return r; };
})();
function txEnter() { const h = document.documentElement; h.classList.remove("tx-in"); if (ngCalm()) return; void h.offsetWidth; h.classList.add("tx-in"); clearTimeout(txEnter.t); txEnter.t = setTimeout(() => h.classList.remove("tx-in"), 1400); }
SP_AFTER.push((main) => { txSky(); txCtx(); const k = ui.currentUser ? ui.page + (ui.selectedCourseId || "") : ""; if (k !== TX.pg) { TX.pg = k; if (k && main && document.documentElement.hasAttribute("data-tx") && !(typeof CS === "object" && CS.vt)) txEnter(); } });
NV_MAP.forEach((x) => { if (x.k === "a:themes") { x.w += " ثيم لون خلفية مظهر theme accent color"; } });
