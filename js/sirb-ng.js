// ============================================================================
// SIRB Next-Gen — identity, motion and the 3D flock.
// Everything here is presentation: it reads the DOM the app renders and decorates it.
// No app function is replaced except openModal (wrapped: the original runs first).
// ============================================================================
const NG = { lastKey: null, io: null, pillOn: false, hero: null, flock: null };
function ngCalm() { try { return (typeof nurReducedMotion === "function" && nurReducedMotion()) || matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } }
function ngLow() { try { return (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) || (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.connection && navigator.connection.saveData); } catch (e) { return false; } }

// ---------- ambient layer ----------
function ngAmbient() {
  if (document.getElementById("ng-ambient")) return;
  const a = document.createElement("div"); a.id = "ng-ambient"; a.setAttribute("aria-hidden", "true");
  a.innerHTML = "<i></i><i></i><i></i><b></b>";
  document.body.insertBefore(a, document.body.firstChild);
  if (ngLow()) document.documentElement.classList.add("ng-low");
}

// ---------- opening: the Sirb mark draws itself (once per session) ----------
function ngIntro() {
  let seen = false; try { seen = sessionStorage.getItem("ng_intro") === "1"; sessionStorage.setItem("ng_intro", "1"); } catch (e) {}
  if (seen || ngCalm() || ngLow()) return;
  const el = document.createElement("div"); el.id = "ng-intro"; el.setAttribute("aria-hidden", "true");
  el.innerHTML = `<svg viewBox="0 0 100 100">
      <path class="ng-w" d="M36 32 L50 20 L64 32" fill="none" stroke="#ffb347" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
      <path class="ng-w" d="M18 54 L31 43 L44 54M56 54 L69 43 L82 54" fill="none" stroke="#4cb8ff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
      <path class="ng-w" d="M6 78 L17 69 L28 78M72 78 L83 69 L94 78" fill="none" stroke="#7fd1ff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
    </svg><div class="ng-name">سرب</div><div class="ng-sub">منصة دفعتك… كل يومك الجامعي في مكان واحد</div>`;
  const out = () => { if (!el.isConnected || el.classList.contains("ng-out")) return; el.classList.add("ng-out"); setTimeout(() => el.remove(), 650); };
  document.addEventListener("pointerdown", out, { once: true, capture: true });   // never blocks: any tap just fades it sooner
  document.addEventListener("keydown", out, { once: true, capture: true });
  document.body.appendChild(el);
  setTimeout(out, 1300);
}

// ---------- sidebar: group labels + sliding active pill ----------
function ngSidebar() {
  const nav = document.querySelector("#sidebar nav"); if (!nav) return;
  if (!nav.dataset.ng) {
    nav.dataset.ng = "1";
    const lab = (txt) => { const d = document.createElement("div"); d.className = "ng-group"; d.textContent = txt; d.setAttribute("aria-hidden", "true"); return d; };
    const c = nav.querySelector('.nav-item[data-page="courses"]'), k = nav.querySelector('.nav-item[data-page="card"]');
    if (c) c.before(lab("الدراسة"));
    if (k) k.before(lab("أدواتك وإنجازك"));
    const pill = document.createElement("span"); pill.id = "ng-pill"; pill.setAttribute("aria-hidden", "true"); nav.append(pill);
    document.documentElement.classList.add("ng-pill-on");
  }
  // measured two frames later, when the browser has already laid the page out (no forced layout)
  cancelAnimationFrame(ngSidebar.r); ngSidebar.r = requestAnimationFrame(() => { ngSidebar.r = requestAnimationFrame(ngPill); });
  clearTimeout(ngSidebar.t); ngSidebar.t = setTimeout(ngPill, 520);   // again once an opening or closing submenu has settled
}
document.addEventListener("transitionend", (e) => { if (e.target.closest && e.target.closest("#sidebar nav") && e.target.id !== "ng-pill" && /grid|height/.test(e.propertyName)) ngPill(); });
function ngPill() {
  const nav = document.querySelector("#sidebar nav"), pill = document.getElementById("ng-pill"); if (!nav || !pill) return;
  const act = [...nav.querySelectorAll(".nav-item.active")].find((b) => b.offsetParent);
  if (!act) { pill.style.opacity = "0"; return; }
  const nr = nav.getBoundingClientRect(), ar = act.getBoundingClientRect();
  const y = ar.top - nr.top + nav.scrollTop;
  pill.style.height = ar.height + "px"; pill.style.transform = `translateY(${y}px)`; pill.style.opacity = "1";
}

// ---------- pointer spotlight on cards (desktop) ----------
(function () {
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  let hot = null, raf = 0, ev = null;
  document.addEventListener("pointermove", (e) => {
    ev = e; if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      const t = ev.target && ev.target.closest ? ev.target.closest("#main-content .bg-card.border, #main-content .bg-card.rounded-3xl") : null;
      if (hot && hot !== t) hot.classList.remove("ng-hot");
      hot = t; if (!t) return;
      if (!t.classList.contains("ng-hot") && getComputedStyle(t).position === "static") t.style.position = "relative";
      const r = t.getBoundingClientRect();
      t.style.setProperty("--ng-mx", (ev.clientX - r.left) + "px"); t.style.setProperty("--ng-my", (ev.clientY - r.top) + "px");
      t.classList.add("ng-hot");
    });
  }, { passive: true });
})();

// ---------- modals: spring in ----------
function ngModalWatch() {
  document.querySelectorAll('[id$="-modal"]').forEach((m) => {
    if (m.__ng) return; m.__ng = true;
    let open = !m.classList.contains("hidden");
    new MutationObserver(() => {
      const now = !m.classList.contains("hidden");
      if (now && !open && !ngCalm()) {
        const panel = m.firstElementChild;
        if (panel && panel.animate) panel.animate([{ opacity: 0, transform: "translateY(16px) scale(.96)" }, { opacity: 1, transform: "none" }], { duration: 460, easing: "cubic-bezier(.34,1.36,.64,1)" });
        if (m.animate) m.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: "ease-out" });
      }
      open = now;
    }).observe(m, { attributes: true, attributeFilter: ["class"] });
  });
}

// ---------- page change: reveal below the fold, bars glide in ----------
function ngPageChanged(main) {
  const h = document.documentElement;
  h.classList.add("ng-enter"); clearTimeout(ngPageChanged.t); ngPageChanged.t = setTimeout(() => h.classList.remove("ng-enter"), 1300);
  if (ngCalm() || !("IntersectionObserver" in window)) return;
  if (NG.io) NG.io.disconnect();
  const vh = window.innerHeight;
  const cand = [...main.children, ...main.querySelectorAll(":scope > * > .grid > *, :scope > section > *, :scope > div > section")].slice(0, 80);
  const seen = new Set();
  NG.io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    const el = e.target; NG.io.unobserve(el);
    el.classList.add("ng-in");
    setTimeout(() => el.classList.remove("ng-rv", "ng-in"), 900);
  }), { rootMargin: "0px 0px -6% 0px" });
  cand.forEach((el) => {
    if (seen.has(el) || el.nodeType !== 1) return; seen.add(el);
    if ([...seen].some((p) => p !== el && p.contains(el) && p.classList.contains("ng-rv"))) return;
    const r = el.getBoundingClientRect();
    if (r.top > vh + 4 && r.height > 0) { el.classList.add("ng-rv"); NG.io.observe(el); }
  });
}

// ---------- the 3D flock in the home hero ----------
const NG_FLOCK_COLORS = [0xffb347, 0x4cb8ff, 0x7fd1ff];
function ngFlockMount() {
  if (ui.page !== "home") { ngFlockPause(); return; }
  const host = document.querySelector("#main-content > section:first-child");
  if (!host || !document.body.contains(host)) return;
  if (ngLow() || !(typeof sp3Supported === "function" && sp3Supported())) { ngFlockPause(); return; }
  host.classList.add("ng-hero-host");
  let box = host.querySelector(".ng-hero3d");
  if (!box) { box = document.createElement("div"); box.className = "ng-hero3d"; box.setAttribute("aria-hidden", "true"); host.prepend(box); }
  const go = () => import(typeof SP3 !== "undefined" ? SP3.url : "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js")
    .then((T) => { ngFlockInit(T); ngFlockAttach(box); }).catch(() => {});
  if (NG.flock) ngFlockAttach(box);
  else (window.requestIdleCallback || setTimeout)(go, { timeout: 2500 });
}
function ngFlockInit(T) {
  if (NG.flock) return;
  const small = window.innerWidth < 768;
  const r = new T.WebGLRenderer({ antialias: !small, alpha: true, powerPreference: "low-power" });
  r.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.25 : 1.6));
  r.outputColorSpace = T.SRGBColorSpace; r.toneMapping = T.ACESFilmicToneMapping; r.setClearColor(0x000000, 0);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(38, 2, .1, 100);
  cam.position.set(0, 0, 14);
  // a soft studio environment built in code, so the birds pick up real reflections
  const pm = new T.PMREMGenerator(r), env = new T.Scene();
  const sky = new T.Mesh(new T.SphereGeometry(20, 24, 16), new T.MeshBasicMaterial({ side: T.BackSide, vertexColors: true }));
  const sc = []; const sp = sky.geometry.attributes.position;
  for (let i = 0; i < sp.count; i++) { const y = sp.getY(i) / 20; const c = new T.Color().lerpColors(new T.Color(0x0b1626), new T.Color(0x9fc4ea), Math.max(0, y) * .9); sc.push(c.r, c.g, c.b); }
  sky.geometry.setAttribute("color", new T.Float32BufferAttribute(sc, 3)); env.add(sky);
  [[6, 8, 4, 0xffffff, 9], [-8, 3, 2, 0xffd9a0, 5], [0, -6, 6, 0x4cb8ff, 4]].forEach(([x, y, z, c, s]) => { const m = new T.Mesh(new T.PlaneGeometry(s, s), new T.MeshBasicMaterial({ color: c, side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); });
  scene.environment = pm.fromScene(env, .04).texture; pm.dispose();
  scene.add(new T.HemisphereLight(0xcfe3ff, 0x0b1626, .7));
  const sun = new T.DirectionalLight(0xffffff, 1.6); sun.position.set(4, 6, 8); scene.add(sun);
  // one wing = the logo's chevron arm, extruded and bevelled
  const wingShape = new T.Shape(); wingShape.moveTo(0, 0); wingShape.lineTo(1.15, -.62); wingShape.quadraticCurveTo(1.32, -.72, 1.4, -.6); wingShape.lineTo(.18, .2); wingShape.quadraticCurveTo(.05, .26, 0, .2); wingShape.closePath();
  const wingGeo = new T.ExtrudeGeometry(wingShape, { depth: .14, bevelEnabled: true, bevelThickness: .05, bevelSize: .05, bevelSegments: 3, curveSegments: 8 });
  wingGeo.translate(0, 0, -.07);
  const mats = NG_FLOCK_COLORS.map((c) => new T.MeshPhysicalMaterial({ color: c, metalness: .15, roughness: .22, clearcoat: 1, clearcoatRoughness: .15, envMapIntensity: 1.2 }));
  const birds = [], n = small ? 7 : 9;
  // a V formation like the logo, leader in front
  for (let i = 0; i < n; i++) {
    const row = Math.ceil(i / 2), side = i === 0 ? 0 : (i % 2 ? 1 : -1);
    const g = new T.Group(), inner = new T.Group();
    const m = mats[i === 0 ? 0 : i % 3 === 0 ? 0 : i % 2 ? 1 : 2];
    const L = new T.Mesh(wingGeo, m), Rw = new T.Mesh(wingGeo, m);
    Rw.scale.x = -1;   // mirrored right wing
    inner.add(L, Rw); inner.rotation.x = Math.PI / 2; g.add(inner);
    g.userData = { L, R: Rw, home: new T.Vector3(side * (row * 1.05 + .9), -row * .62 + 1.0, -row * .8), ph: i * .7, sp: 2.4 + (i % 3) * .3 };
    scene.add(g); birds.push(g);
  }
  const em = ngEmblem(T); scene.add(em.root);
  const key = new T.PointLight(0x35d6f6, 9, 30, 1.6), warm = new T.PointLight(0xffc98a, 18, 30, 1.6); scene.add(key, warm);
  NG.flock = { em, key, warm, T, r, scene, cam, birds, raf: 0, last: 0, t0: performance.now(), px: 0, py: 0, tx: 0, ty: 0, visible: true, host: null };
  window.addEventListener("pointermove", (e) => { const f = NG.flock; if (!f) return; f.tx = (e.clientX / window.innerWidth - .5); f.ty = (e.clientY / window.innerHeight - .5); }, { passive: true });
  window.addEventListener("resize", () => ngFlockSize());
  NG.flock.io = new IntersectionObserver((es) => { NG.flock.visible = es.some((x) => x.isIntersecting); if (NG.flock.visible) ngFlockKick(); });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) ngFlockKick(); });
}
// ---------- the Sirb emblem in real 3D: three bevelled tiers above a light platform ----------
function ngChevron(T, A, B, C, w, d) {   // one chevron of the logo, as a bevelled plate with round ends
  const h = w / 2, n = (p, q) => { const x = q[0] - p[0], y = q[1] - p[1], l = Math.hypot(x, y); return [-y / l, x / l]; };
  const n1 = n(A, B), n2 = n(B, C), a1 = Math.atan2(n1[1], n1[0]), a2 = Math.atan2(n2[1], n2[0]), s = new T.Shape();
  s.moveTo(A[0] + n1[0] * h, A[1] + n1[1] * h); s.lineTo(B[0] + n1[0] * h, B[1] + n1[1] * h); s.absarc(B[0], B[1], h, a1, a2, true); s.lineTo(C[0] + n2[0] * h, C[1] + n2[1] * h); s.absarc(C[0], C[1], h, a2, a2 - Math.PI, true);
  const k = h / Math.max(.25, Math.cos((a1 - a2) / 2)), am = (a1 + a2) / 2; s.lineTo(B[0] - Math.cos(am) * k, B[1] - Math.sin(am) * k); s.lineTo(A[0] - n1[0] * h, A[1] - n1[1] * h); s.absarc(A[0], A[1], h, a1 + Math.PI, a1, true);
  const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: 1.6, bevelSize: 1.1, bevelSegments: 5, curveSegments: 14 }); g.translate(0, 0, -d / 2); return g;
}
function ngEmblem(T) {
  const root = new T.Group(), logo = new T.Group(), base = new T.Group(), tiers = []; root.add(logo, base); const P = (x, y) => [x - 50, 49 - y];
  const mat = (c, e) => new T.MeshPhysicalMaterial({ color: c, emissive: c, emissiveIntensity: e, metalness: c === 0xff9a1f ? .05 : .38, roughness: .2, clearcoat: c === 0xff9a1f ? .55 : 1, clearcoatRoughness: .1, envMapIntensity: c === 0xff9a1f ? .45 : 1.25 });
  [[[[36, 32], [50, 20], [64, 32]], 8, 0xff9a1f, .78, 9, 5], [[[18, 54], [31, 43], [44, 54]], 7, 0x2f9dff, .24, 8, 0, 1], [[[6, 78], [17, 69], [28, 78]], 6, 0x5cc6ff, .22, 7, -5, 1]].forEach(([p, w, c, e, d, z, two]) => {
    const g = new T.Group(), m = mat(c, e); const add = (q) => g.add(new T.Mesh(ngChevron(T, P(...q[0]), P(...q[1]), P(...q[2]), w, d), m)); add(p); if (two) add(p.map(([x, y]) => [100 - x, y]).reverse()); g.position.z = z; logo.add(g); tiers.push(g);
  });
  // platform: light rings, a soft glow and a faint beam. The bright arc is the student's real readiness.
  const glow = (stops, w, h, rad) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"), g = rad ? x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2) : x.createLinearGradient(0, 0, 0, h); stops.forEach(([o, k]) => g.addColorStop(o, k)); x.fillStyle = g; x.fillRect(0, 0, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
  const L = (c, o, map) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, map: map || null, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false });
  const ring = (a, b, c, o, s, l) => { const m = new T.Mesh(new T.RingGeometry(a, b, 96, 1, s || 0, l || Math.PI * 2), L(c, o)); base.add(m); return m; };
  const disc = new T.Mesh(new T.PlaneGeometry(150, 150), L(0xffffff, .75, glow([[0, "rgba(255,255,255,.62)"], [.35, "rgba(255,255,255,.2)"], [1, "rgba(255,255,255,0)"]], 128, 128, true))); disc.position.z = -.5; base.add(disc);
  const r0 = ring(30, 30.7, 0x7fd1ff, .7), r1 = ring(44, 47, 0x3486ff, .16); const a1 = ring(52, 52.9, 0x35d6f6, .85, 0, 1.5), a2 = ring(56.5, 57.1, 0xffd79a, .75, 2, .9), arc = ring(44, 47, 0x35d6f6, .95, 0, .001);
  base.rotation.x = -Math.PI / 2; base.position.y = -40;
  const beam = new T.Mesh(new T.CylinderGeometry(40, 29, 62, 48, 1, true), L(0x4cb8ff, .2, glow([[0, "rgba(255,255,255,0)"], [1, "rgba(255,255,255,1)"]], 4, 64))); beam.material.side = T.BackSide; beam.position.y = -9; root.add(beam);
  const n = 34, pos = new Float32Array(n * 3), sd = []; for (let i = 0; i < n; i++) { const a = i * 2.399, r = 14 + (i * 7.3) % 30; sd.push([Math.cos(a) * r, Math.sin(a) * r, (i * 13.7) % 74, .5 + (i % 5) * .22]); }
  const pg = new T.BufferGeometry(); pg.setAttribute("position", new T.BufferAttribute(pos, 3)); const dust = new T.Points(pg, new T.PointsMaterial({ color: 0x9fe6ff, size: .045, transparent: true, opacity: .8, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })); dust.frustumCulled = false; root.add(dust);
  return { root, logo, base, tiers, a1, a2, arc, dust, sd, pct: -1, tint: [[disc, 0], [beam, 0], [r1, 0], [r0, 1], [a1, 1], [arc, 1], [dust, 1], [a2, 2]] };
}
// the platform's rings, glow and dust take the light of the chosen theme; the logo keeps its own colours
function ngTint(f) {
  const h = document.documentElement, sn = h.dataset.season || "midnight", k = sn + h.dataset.theme + (h.dataset.accent || "") + h.style.cssText.length; if (f.em.tk === k) return; f.em.tk = k;
  const s = getComputedStyle(h), v = (n, d) => { const a = (s.getPropertyValue(n).trim() || d).split(/\s+/).map(Number); return a.length === 3 && a.every((x) => x >= 0) ? a : d.split(" ").map(Number); };
  const own = sn === "midnight", C = own ? ["70 170 255", "80 214 246", "255 215 154"] : [v("--nur-e500", "70 170 255"), v("--nur-e300", "80 214 246"), v("--sp-gold", "255 215 154")]; const P = C.map((c) => (typeof c === "string" ? c.split(" ").map(Number) : c));
  f.em.tint.forEach(([m, i]) => m.material.color.setRGB(P[i][0] / 255, P[i][1] / 255, P[i][2] / 255, f.T.SRGBColorSpace)); f.key.color.setRGB(P[1][0] / 255, P[1][1] / 255, P[1][2] / 255, f.T.SRGBColorSpace);
}
function ngEmblemFrame(f, t) {
  ngTint(f); const E = f.em, U = f.unit || 3, cx = f.ax || 0, cy = f.ay || 0, k = U / 118; E.root.visible = true;
  const pct = +(f.stage.dataset.pct || 0); if (E.pct !== pct) { E.pct = pct; E.arc.geometry.dispose(); E.arc.geometry = new f.T.RingGeometry(44, 47, 96, 1, Math.PI / 2, Math.max(.001, pct / 100 * Math.PI * 2)); }
  f.spin = (f.spin || 0) * .975;   // a drag turns the emblem, then it eases back to face the student
  E.root.position.set(cx + f.px * .22 * U, cy + U * .03 - f.py * .12 * U, 0); E.root.scale.setScalar(k); E.root.rotation.set(.2 + f.py * .22, 0, 0);
  E.logo.rotation.set(-.12, Math.sin(t * .55) * .34 + f.px * .8 + f.spin, 0); E.logo.position.y = 9 + Math.sin(t * .9) * 1.6; E.logo.scale.setScalar(.86);
  E.tiers.forEach((g, i) => { g.position.y = Math.sin(t * 1.5 - i * .7) * 1.5; });
  E.a1.rotation.z = t * .5; E.a2.rotation.z = -t * .34;
  const p = E.dust.geometry.attributes.position; E.sd.forEach((s, i) => p.setXYZ(i, s[0], -40 + (s[2] + t * 7 * s[3]) % 74, s[1])); p.needsUpdate = true;
  f.key.position.set(cx - U * .7, cy + U * .1, U * .9); f.warm.position.set(cx + U * .5 * Math.cos(t * .4), cy + U * .7, U * .8);
  // the flock flies around the emblem: behind it, then in front of it
  const n = f.birds.length, sc = U * .105 / 2.8, ring = (th, i) => new f.T.Vector3(cx + Math.cos(th) * U * .46, cy + U * (.1 + .1 * Math.sin(th * 2 + i)) - Math.sin(th) * U * .1, Math.sin(th) * U * .46);
  f.birds.forEach((g, i) => { const u = g.userData, flap = Math.sin(t * u.sp * 1.6 + u.ph), th = t * .3 + i * (Math.PI * 2 / n); g.position.copy(ring(th, i)); g.lookAt(ring(th + .08, i)); g.scale.setScalar(sc * (i % 3 === 0 ? 1.15 : 1)); u.L.rotation.y = flap * .5; u.R.rotation.y = -flap * .5; });
}
function ngFlockAttach(box) {
  const f = NG.flock; if (!f) return;
  if (f.r.domElement.parentNode !== box) box.appendChild(f.r.domElement);
  f.host = box; box.parentElement.classList.add("hm-3d"); f.io.disconnect(); f.io.observe(box);
  ngFlockSize(); box.classList.add("ng-on");
  const img = box.parentElement && box.parentElement.querySelector("img");
  if (img && !img.complete) img.addEventListener("load", ngFlockSize, { once: true });
  setTimeout(ngFlockSize, 700);
  // keep the flock beside the text: right side in English, left side in Arabic
  f.side = document.documentElement.dir === "ltr" ? 1 : -1;
  ngFlockKick();
}
function ngFlockSize() {
  const f = NG.flock; if (!f || !f.host) return;
  const w = f.host.clientWidth || 600, h = f.host.clientHeight || 300;
  f.r.setSize(w, h, false); f.cam.aspect = w / h; f.cam.updateProjectionMatrix();
  f.narrow = w < 640;
  // the flock spreads its wings around the cohort emblem in the hero
  const img = f.host.parentElement && (f.host.parentElement.querySelector(".hm-stage") || f.host.parentElement.querySelector(".sirb-hero-badge, .nur45-badge, img"));
  if (img) {
    f.stage = img.classList.contains("hm-stage") ? img : null;
    const hr = f.host.getBoundingClientRect(), ir = img.getBoundingClientRect();
    const nx = ((ir.left + ir.width / 2 - hr.left) / hr.width) * 2 - 1, ny = -(((ir.top + ir.height / 2 - hr.top) / hr.height) * 2 - 1);
    f.cam.updateMatrixWorld();
    const v = new f.T.Vector3(nx, ny, .5).unproject(f.cam).sub(f.cam.position).normalize();
    const k = -f.cam.position.z / v.z; f.ax = f.cam.position.x + v.x * k; f.ay = f.cam.position.y + v.y * k;
    const iw = f.stage ? Math.min(ir.width, ir.height) : ir.width; f.unit = (iw / hr.width) * 2 * Math.tan(f.cam.fov * Math.PI / 360) * f.cam.position.z * f.cam.aspect;
  }
  ngFlockKick();
}
function ngFlockKick() { const f = NG.flock; if (f && !f.raf) f.raf = requestAnimationFrame(ngFlockFrame); }
function ngFlockPause() { const f = NG.flock; if (f && f.raf) { cancelAnimationFrame(f.raf); f.raf = 0; } }
function ngFlockFrame(ts) {
  const f = NG.flock; f.raf = 0;
  if (!f.r.domElement.isConnected || document.hidden || !f.visible || ui.page !== "home") return;
  const calm = ngCalm();
  if (!calm) f.raf = requestAnimationFrame(ngFlockFrame);
  if (!calm && ts - f.last < 33) return;   // ~30 fps is plenty for a background flock
  f.last = ts;
  const t = calm ? 2 : (ts - f.t0) / 1000;
  f.px += (f.tx - f.px) * .05; f.py += (f.ty - f.py) * .05;
  if (f.stage) { ngEmblemFrame(f, t); return f.r.render(f.scene, f.cam); }
  f.em.root.visible = false;
  // the flock circles the cohort emblem on a tilted ring: behind it, above it, around it
  const U = f.unit || 2.4, cx = f.ax || 0, cy = f.ay || 0, n = f.birds.length;
  const Rx = U * .78, Ry = U * .68, sc = U * .37 / 2.8;
  const ring = (th) => new f.T.Vector3(cx + Math.cos(th) * Rx + f.px * .25 * U, cy + Math.sin(th) * Ry - f.py * .2 * U, Math.sin(th + 1.2) * Rx * .55);
  f.birds.forEach((g, i) => {
    const u = g.userData, flap = Math.sin(t * u.sp * 1.6 + u.ph);
    const th = t * .32 + i * (Math.PI * 2 / n) + Math.sin(t * .5 + i) * .05;
    g.position.copy(ring(th)); g.lookAt(ring(th + .08));
    g.scale.setScalar(sc * (i % 3 === 0 ? 1.15 : 1));
    u.L.rotation.y = flap * .5; u.R.rotation.y = -flap * .5;
  });
  f.r.render(f.scene, f.cam);
}

// ---------- wire into the app ----------
(function () {
  if (typeof openModal === "function") {
    const base = openModal;
    openModal = function () { const r = base.apply(this, arguments); ngModalWatch(); return r; };
  }
  const boot = () => { ngAmbient(); ngIntro(); ngSidebar(); ngModalWatch(); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
  window.addEventListener("resize", () => ngPill());
})();
SP_AFTER.push((main) => {
  document.documentElement.classList.toggle("nur-calm", ngCalm());
  ngSidebar(); ngModalWatch();
  const key = ui.currentUser ? ui.page + ":" + (ui.selectedCourseId || "") + ":" + (ui.spHubTab || "") + ":" + (ui.nurStudyTab || "") : "";
  if (key && key !== NG.lastKey && main) { cancelAnimationFrame(NG.pr); NG.pr = requestAnimationFrame(() => { NG.pr = requestAnimationFrame(() => ngPageChanged(main)); }); }
  NG.lastKey = key;
  // keep the selected tab in view when a tab row scrolls sideways on phones
  if (main && document.documentElement.dataset.nv === "phone") main.querySelectorAll('[role="tablist"].flex-wrap').forEach((tl) => { const on = tl.querySelector('[aria-selected="true"]'); if (on && tl.scrollWidth > tl.clientWidth) tl.scrollLeft += (on.getBoundingClientRect().left + on.offsetWidth / 2) - (tl.getBoundingClientRect().left + tl.clientWidth / 2); });
  if (ui.currentUser) ngFlockMount(); else ngFlockPause();
});
