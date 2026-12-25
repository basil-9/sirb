// ============================================================================
// SIRB Focus Grove — realistic 3D tree (three.js, loaded only when the grove is opened).
// One persistent WebGL renderer; its canvas is re-attached to #sp-tree3d after every page
// render, so navigating never creates a new GL context. Geometry is procedural and
// deterministic (seeded), grown by a single number g in [0,1]:
//   seed .00 · sprout .10 · young plant .25 · growing tree .45 · mature .70 · fully grown 1.0
// Nothing here reads or writes student data: grove.js decides g (from verified sessions)
// and only asks this module to draw it. If WebGL or the library is unavailable, grove.js
// keeps its 2D stage.
// ============================================================================
const SP3 = {
  url: "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js",
  T: null, p: null, ok: false, failed: false,
  r: null, scene: null, cam: null, host: null,
  want: { g: 0, tree: 1, env: 1, pending: 0 }, cur: { g: -1, tree: -1, env: -1 }, gAnim: 0,
  mode: "tree", azV: 0, az: .6, el: .18, camD: 4, camY: 1, fitH: .5,
  raf: 0, last: 0, t0: 0, visible: true, io: null, low: false, calm: false, dirty: true
};

function sp3Rng(seed) { let s = (seed >>> 0) || 1; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const sp3Clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const sp3Smooth = (a, b, x) => { const t = sp3Clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

function sp3Supported() {   // asked once: every probe costs a real GL context, so it is released right away
  if (SP3.sup != null) return SP3.sup;
  try { const c = document.createElement("canvas"), g = window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")), x = g && g.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); return (SP3.sup = !!g); } catch (e) { return (SP3.sup = false); }
}
function sp3Load() {
  if (SP3.p) return SP3.p;
  if (!sp3Supported()) { SP3.failed = true; return (SP3.p = Promise.reject(new Error("no webgl"))); }
  SP3.p = import(SP3.url).then((m) => { SP3.T = m; sp3Init(); SP3.ok = true; return SP3; })
    .catch((e) => { SP3.failed = true; console.warn("sp3 load", e); throw e; });
  return SP3.p;
}

// ---------- procedural textures ----------
function sp3Canvas(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
function sp3BarkTex() {
  const c = sp3Canvas(256, 512), x = c.getContext("2d"), R = sp3Rng(91);
  x.fillStyle = "#94785f"; x.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 2600; i++) { const g = 110 + R() * 80 | 0; x.fillStyle = `rgba(${g + 12},${g - 4},${g - 22},${.15 + R() * .28})`; x.fillRect(R() * 256, R() * 512, 1 + R() * 3, 6 + R() * 40); }
  x.strokeStyle = "rgba(48,34,24,.6)";
  for (let i = 0; i < 46; i++) {           // vertical fissures
    let px = R() * 256, py = R() * 512; x.lineWidth = .8 + R() * 2.2; x.beginPath(); x.moveTo(px, py);
    for (let k = 0; k < 12; k++) { px += (R() - .5) * 7; py += 8 + R() * 14; x.lineTo(px, py); } x.stroke();
  }
  for (let i = 0; i < 160; i++) { x.fillStyle = `rgba(${120 + R() * 40 | 0},${130 + R() * 40 | 0},${90 + R() * 30 | 0},${R() * .12})`; x.beginPath(); x.arc(R() * 256, R() * 512, 2 + R() * 9, 0, 6.3); x.fill(); } // lichen hints
  return c;
}
function sp3LeafTex() {
  const c = sp3Canvas(128, 256), x = c.getContext("2d");
  const W = 128, H = 256;
  const path = () => { x.beginPath(); x.moveTo(W / 2, H * .995); x.bezierCurveTo(W * .02, H * .7, W * .06, H * .22, W / 2, H * .02); x.bezierCurveTo(W * .94, H * .22, W * .98, H * .7, W / 2, H * .995); x.closePath(); };
  const gr = x.createLinearGradient(0, H, W, 0); gr.addColorStop(0, "#4d8038"); gr.addColorStop(.55, "#71a84c"); gr.addColorStop(1, "#9cc86a");
  path(); x.fillStyle = gr; x.fill();
  x.save(); path(); x.clip();
  const sh = x.createLinearGradient(0, 0, W, 0); sh.addColorStop(0, "rgba(0,0,0,.22)"); sh.addColorStop(.5, "rgba(255,255,255,.06)"); sh.addColorStop(1, "rgba(0,0,0,.12)");
  x.fillStyle = sh; x.fillRect(0, 0, W, H);
  x.strokeStyle = "rgba(220,240,170,.55)"; x.lineWidth = 2.4; x.beginPath(); x.moveTo(W / 2, H); x.quadraticCurveTo(W * .52, H * .5, W / 2, H * .04); x.stroke();
  x.lineWidth = 1; x.strokeStyle = "rgba(210,235,160,.33)";
  for (let i = 1; i < 9; i++) { const y = H * (.9 - i * .095); [-1, 1].forEach((s) => { x.beginPath(); x.moveTo(W / 2, y); x.quadraticCurveTo(W / 2 + s * W * .22, y - H * .03, W / 2 + s * W * .42, y - H * .1); x.stroke(); }); }
  x.restore();
  x.strokeStyle = "rgba(40,60,25,.5)"; x.lineWidth = 1.2; path(); x.stroke();
  return c;
}
function sp3FlowerTex() {
  const c = sp3Canvas(64, 64), x = c.getContext("2d");
  for (let i = 0; i < 5; i++) { x.save(); x.translate(32, 32); x.rotate(i * 1.2566); const g = x.createRadialGradient(0, -13, 1, 0, -13, 13); g.addColorStop(0, "#fffaf3"); g.addColorStop(1, "#f4c9d6"); x.fillStyle = g; x.beginPath(); x.ellipse(0, -13, 8, 13, 0, 0, 6.3); x.fill(); x.restore(); }
  x.fillStyle = "#e9b53c"; x.beginPath(); x.arc(32, 32, 5, 0, 6.3); x.fill();
  return c;
}
function sp3SoilTex() {
  const c = sp3Canvas(256, 256), x = c.getContext("2d"), R = sp3Rng(5);
  const g = x.createRadialGradient(128, 128, 10, 128, 128, 128); g.addColorStop(0, "#5a3f2b"); g.addColorStop(.75, "#4b3626"); g.addColorStop(1, "rgba(75,54,38,0)");
  x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2400; i++) { const r = Math.sqrt(R()) * 120, a = R() * 6.28, v = 60 + R() * 70 | 0; x.fillStyle = `rgba(${v + 20},${v},${v - 20},${.25 + R() * .35})`; x.fillRect(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 1 + R() * 2.4, 1 + R() * 2.4); }
  for (let i = 0; i < 40; i++) { const r = Math.sqrt(R()) * 110, a = R() * 6.28, v = 120 + R() * 60 | 0; x.fillStyle = `rgba(${v},${v - 8},${v - 20},.8)`; x.beginPath(); x.ellipse(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 1.5 + R() * 3, 1 + R() * 2, R() * 3, 0, 6.3); x.fill(); }
  return c;
}
function sp3SkyTex(light) {
  const c = sp3Canvas(4, 256), x = c.getContext("2d"), g = x.createLinearGradient(0, 0, 0, 256);
  if (light) { g.addColorStop(0, "#a9c9ea"); g.addColorStop(.55, "#dfeaf3"); g.addColorStop(1, "#f3e7cf"); }
  else { g.addColorStop(0, "#0f2238"); g.addColorStop(.55, "#24465e"); g.addColorStop(1, "#3c5a57"); }
  x.fillStyle = g; x.fillRect(0, 0, 4, 256); return c;
}

// ---------- tree skeleton (full size, deterministic) ----------
function sp3Skeleton(seed) {
  const T = SP3.T, R = sp3Rng(seed * 9973 + 17), V = (x, y, z) => new T.Vector3(x, y, z);
  const branches = [], leaves = [], flowers = [];
  const H = 4.7 + R() * .6;
  function addBranch(o) {
    // o: start, dir, len, segs, r0, r1, birth, span, order, curl
    const pts = [o.start.clone()], d = o.dir.clone().normalize(), p = o.start.clone();
    const step = o.len / o.segs;
    for (let i = 0; i < o.segs; i++) {
      // gravitropism (bend up), droop for long side branches, a little noise
      d.y += o.up * step; d.x += (R() - .5) * o.wig; d.z += (R() - .5) * o.wig;
      if (o.order > 0) d.y -= o.droop * step * (i / o.segs);
      d.normalize(); p.addScaledVector(d, step); pts.push(p.clone());
    }
    const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + pts[i].distanceTo(pts[i - 1]));
    // parallel-transport frames
    const Tn = [], Nn = [], Bn = [];
    for (let i = 0; i < pts.length; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)]; Tn.push(b.clone().sub(a).normalize()); }
    let n = Math.abs(Tn[0].y) < .9 ? V(0, 1, 0) : V(1, 0, 0); n = n.sub(Tn[0].clone().multiplyScalar(n.dot(Tn[0]))).normalize();
    for (let i = 0; i < pts.length; i++) {
      if (i > 0) { const ax = Tn[i - 1].clone().cross(Tn[i]); const l = ax.length(); if (l > 1e-6) { n.applyAxisAngle(ax.normalize(), Math.asin(Math.min(1, l))); } }
      Nn.push(n.clone()); Bn.push(Tn[i].clone().cross(n).normalize());
    }
    const b = Object.assign({ pts, cum, len: cum[cum.length - 1], Tn, Nn, Bn }, o);
    branches.push(b); return b;
  }
  const trunkG = (t) => .04 + .5 * Math.pow(t, 1 / 1.7);   // g at which the trunk tip reaches fraction t
  const at = (b, t) => { const L = b.len * t; let i = 1; while (i < b.cum.length - 1 && b.cum[i] < L) i++; const k = (L - b.cum[i - 1]) / Math.max(1e-6, b.cum[i] - b.cum[i - 1]); return { p: b.pts[i - 1].clone().lerp(b.pts[i], sp3Clamp(k, 0, 1)), tan: b.Tn[i].clone(), i }; };
  const trunk = addBranch({ start: V(0, -.05, 0), dir: V((R() - .5) * .08, 1, (R() - .5) * .08), len: H, segs: 18, up: .02, wig: .05, droop: 0, r0: .25, r1: .045, birth: .04, span: .5, order: 0, rad: 12 });
  let ang = R() * 6.28;
  const n1 = 11 + (R() * 3 | 0);
  for (let i = 0; i < n1; i++) {
    const t = .36 + (i / (n1 - 1)) * .58 + (R() - .5) * .03;
    ang += 2.399 + (R() - .5) * .35;                     // golden angle phyllotaxis
    const { p } = at(trunk, t);
    const tilt = 1.22 - t * .62 + (R() - .5) * .15;        // lower branches spread wider
    const dir = V(Math.cos(ang) * Math.sin(tilt), Math.cos(tilt), Math.sin(ang) * Math.sin(tilt));
    const len = (1.0 - (t - .36) * .85) * (2.4 + R() * .5);
    const rT = .23 + (.045 - .23) * t;
    const b1 = addBranch({ start: p.clone().addScaledVector(dir, -rT * .4), dir, len, segs: 9, up: .13, wig: .12, droop: .3, r0: rT * .62, r1: .02, birth: trunkG(t) + .01, span: .14, order: 1, rad: 8 });
    const n2 = 4 + (R() * 3 | 0);
    for (let j = 0; j < n2; j++) {
      const t2 = .28 + (j / Math.max(1, n2 - 1)) * .62;
      const q = at(b1, t2), side = (j % 2 ? 1 : -1);
      const perp = q.tan.clone().cross(V(0, 1, 0)); if (perp.lengthSq() < 1e-4) perp.set(1, 0, 0); perp.normalize();
      const d2 = q.tan.clone().multiplyScalar(.7).addScaledVector(perp, side * .75).add(V(0, .35 + R() * .3, 0)).normalize();
      const b2 = addBranch({ start: q.p, dir: d2, len: b1.len * (.42 + R() * .14) * (1.1 - t2 * .4), segs: 5, up: .22, wig: .18, droop: .1, r0: b1.r0 * (.5 - t2 * .2), r1: .012, birth: b1.birth + b1.span * t2 + .006, span: .1, order: 2, rad: 6 });
      const n3 = 3 + (R() * 3 | 0);
      for (let k = 0; k < n3; k++) {
        const t3 = .35 + (k / Math.max(1, n3 - 1)) * .6;
        const q3 = at(b2, t3), s3 = (k % 2 ? 1 : -1);
        const pp = q3.tan.clone().cross(V(0, 1, 0)); if (pp.lengthSq() < 1e-4) pp.set(0, 0, 1); pp.normalize();
        const d3 = q3.tan.clone().addScaledVector(pp, s3 * .9).add(V((R() - .5) * .4, .4 + R() * .3, (R() - .5) * .4)).normalize();
        addBranch({ start: q3.p, dir: d3, len: b2.len * (.45 + R() * .2), segs: 3, up: .25, wig: .2, droop: .05, r0: Math.max(.006, b2.r0 * .45), r1: .005, birth: b2.birth + b2.span * t3 + .005, span: .07, order: 3, rad: 4 });
      }
    }
  }
  // leaves on the outer branches (orders 2-3, plus the tip of each order-1 branch)
  branches.forEach((b) => {
    if (b.order < 1) return;
    const n = b.order === 3 ? 22 + (R() * 8 | 0) : b.order === 2 ? 14 : 9;
    const from = b.order === 1 ? .4 : .18;
    for (let i = 0; i < n; i++) {
      const s = from + (1 - from) * (i + R() * .6) / n;
      const q = at(b, Math.min(.995, s));
      const out = q.p.clone().setY(0); if (out.lengthSq() < 1e-4) out.set(1, 0, 0); out.normalize();
      const dir = q.tan.clone().multiplyScalar(.6).addScaledVector(out, .55).add(V((R() - .5) * 1.1, .25 + R() * .7, (R() - .5) * 1.1)).normalize();
      leaves.push({ p: q.p.clone().add(V((R() - .5) * .06, (R() - .5) * .06, (R() - .5) * .06)), dir, roll: R() * 6.28, size: .2 + R() * .1, birth: Math.max(b.birth + b.span * s + .008, .3 + Math.pow(R(), 1.15) * .6), death: 9, hue: R(), kind: 0 });
    }
    if (b.order >= 2) for (let f = 0; f < (b.order === 3 ? 2 : 1); f++) {
      const q = at(b, .5 + R() * .48);
      const o = q.p.clone().setY(0); if (o.lengthSq() > 1e-4) o.normalize();
      flowers.push({ p: q.p.clone().addScaledVector(o, .1 + R() * .08).add(V((R() - .5) * .12, .06 + R() * .08, (R() - .5) * .12)), roll: R() * 6.28, size: .11 + R() * .06 });
    }
  });
  // juvenile leaves on the young stem: they carry the sprout and sapling stages, then drop
  for (let i = 0; i < 16; i++) {
    // two cotyledons first (opposite, just under the young tip), then true leaves up the stem
    const t = i < 2 ? .062 : .03 + (i - 2) * .021, q = at(trunk, t), a = i < 2 ? i * Math.PI + .4 : i * 2.399;
    const dir = V(Math.cos(a), i < 2 ? .9 : .6, Math.sin(a)).normalize();
    leaves.push({ p: q.p, dir, roll: i < 2 ? a + 1.57 : R() * 6.28, size: i < 2 ? .09 : .17 + R() * .05, birth: trunkG(t) + .006, death: i < 2 ? .3 : .5 + i * .008, hue: .7 + R() * .3, kind: i < 2 ? 2 : 1 });
  }
  return { branches, leaves, flowers, H };
}

// ---------- init ----------
function sp3Init() {
  const T = SP3.T;
  const Q = spWPref().q; SP3.low = Q === "low" || SP3.auto === "low" || (Q !== "high" && ((typeof spLowPower === "function" && spLowPower()) || window.innerWidth < 380));
  const r = new T.WebGLRenderer({ antialias: !SP3.low, alpha: false, powerPreference: "low-power", preserveDrawingBuffer: false });
  r.setPixelRatio(Math.min(window.devicePixelRatio || 1, SP3.low ? 1.25 : 1.75));
  r.outputColorSpace = T.SRGBColorSpace; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.2;
  r.shadowMap.enabled = !SP3.low; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap;
  r.domElement.className = "sp-tree-gl"; r.domElement.setAttribute("role", "img");
  SP3.r = r;
  const scene = SP3.scene = new T.Scene();
  SP3.cam = new T.PerspectiveCamera(34, 1, .05, 120);
  SP3.uTime = { value: 0 };
  // lights
  SP3.hemi = new T.HemisphereLight(0xdfeeff, 0x4a5a32, 1.1); scene.add(SP3.hemi);
  const sun = SP3.sun = new T.DirectionalLight(0xfff0d6, 2.4); sun.position.set(4.5, 8, 3.5);
  sun.castShadow = !SP3.low; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02;
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 8, bottom: -6, near: .5, far: 26 });
  scene.add(sun); scene.add(sun.target);
  // ground
  sp3Terrain();
  const soilGeo = new T.CircleGeometry(1.3, 56, 0, Math.PI * 2);
  const sp = soilGeo.attributes.position; for (let i = 0; i < sp.count; i++) { const x = sp.getX(i), y = sp.getY(i), d = Math.hypot(x, y) / 1.3; sp.setZ(i, .07 * (1 - d * d)); }
  soilGeo.computeVertexNormals();
  const soilTex = new T.CanvasTexture(sp3SoilTex()); soilTex.colorSpace = T.SRGBColorSpace;
  const soil = new T.Mesh(soilGeo, new T.MeshStandardMaterial({ map: soilTex, transparent: true, roughness: 1, depthWrite: false }));
  soil.rotation.x = -Math.PI / 2; soil.position.y = .004; soil.receiveShadow = true; scene.add(soil);
  // contact shadow (soft blob, also the shadow on low-power devices)
  const bc = sp3Canvas(128, 128), bx = bc.getContext("2d"), bg = bx.createRadialGradient(64, 64, 4, 64, 64, 64); bg.addColorStop(0, "rgba(0,0,0,.5)"); bg.addColorStop(1, "rgba(0,0,0,0)"); bx.fillStyle = bg; bx.fillRect(0, 0, 128, 128);
  SP3.blob = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: new T.CanvasTexture(bc), transparent: true, depthWrite: false }));
  SP3.blob.rotation.x = -Math.PI / 2; SP3.blob.position.y = .085; scene.add(SP3.blob);
  // the seed
  SP3.seed = new T.Mesh(new T.SphereGeometry(1, 20, 14), new T.MeshStandardMaterial({ color: 0x8a5a33, roughness: .55 }));
  SP3.seed.scale.set(.075, .05, .052); SP3.seed.position.set(.02, .075, 0); SP3.seed.rotation.z = .5; SP3.seed.castShadow = true; scene.add(SP3.seed);
  // grass
  sp3Grass(); sp3World();
  // stones (fixed) + small flowers (per environment)
  const stoneMat = new T.MeshStandardMaterial({ color: 0x8b8578, roughness: .9, flatShading: true });
  const RS = sp3Rng(3);
  for (let i = 0; i < 7; i++) { const s = new T.Mesh(new T.DodecahedronGeometry(.06 + RS() * .07, 0), stoneMat); const a = RS() * 6.28, d = 1.05 + RS() * .5; s.position.set(Math.cos(a) * d, .03, Math.sin(a) * d); s.scale.y = .6; s.rotation.set(RS(), RS(), RS()); s.castShadow = s.receiveShadow = true; scene.add(s); }
  // tree meshes (fixed-size buffers, refilled when g changes)
  const barkTex = new T.CanvasTexture(sp3BarkTex()); barkTex.wrapS = barkTex.wrapT = T.RepeatWrapping; barkTex.colorSpace = T.SRGBColorSpace; barkTex.anisotropy = 4;
  SP3.barkMat = new T.MeshStandardMaterial({ map: barkTex, bumpMap: barkTex, bumpScale: .5, roughness: .9, vertexColors: true });
  const leafTex = new T.CanvasTexture(sp3LeafTex()); leafTex.colorSpace = T.SRGBColorSpace; leafTex.anisotropy = 4;
  SP3.leafMat = new T.MeshStandardMaterial({ map: leafTex, emissiveMap: leafTex, alphaTest: .45, side: T.DoubleSide, roughness: .72, metalness: 0 });
  SP3.leafMat.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = SP3.uTime;
    sh.vertexShader = "uniform float uTime;\n" + sh.vertexShader.replace("#include <project_vertex>", `
      vec4 mvPosition = vec4( transformed, 1.0 );
      #ifdef USE_INSTANCING
        mvPosition = instanceMatrix * mvPosition;
      #endif
      float ph = mvPosition.x * 1.7 + mvPosition.z * 1.3;
      float amp = .018 * clamp(mvPosition.y * .35, 0., 1.) * (.6 + .4 * position.y);
      mvPosition.x += sin(uTime * 1.6 + ph) * amp; mvPosition.z += cos(uTime * 1.3 + ph * 1.2) * amp * .7; mvPosition.y += sin(uTime * 2.1 + ph) * amp * .4;
      mvPosition = modelViewMatrix * mvPosition;
      gl_Position = projectionMatrix * mvPosition;`);
  };
  SP3.leafDepth = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: leafTex, alphaTest: .45 });
  const flTex = new T.CanvasTexture(sp3FlowerTex()); flTex.colorSpace = T.SRGBColorSpace;
  SP3.flowerMat = new T.MeshStandardMaterial({ map: flTex, alphaTest: .4, side: T.DoubleSide, roughness: .6 });
  SP3.treeGroup = new T.Group(); scene.add(SP3.treeGroup);
  // interaction: horizontal drag rotates; vertical scrolling still scrolls the page
  const el = r.domElement; let drag = null;
  el.style.touchAction = "pan-y";
  el.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, az: SP3.az, id: e.pointerId }; SP3.azV = 0; });
  el.addEventListener("pointermove", (e) => { if (!drag || drag.id !== e.pointerId) return; SP3.az = drag.az - (e.clientX - drag.x) * .012; SP3.dirty = true; sp3Kick(); });
  const end = () => { drag = null; }; el.addEventListener("pointerup", end); el.addEventListener("pointercancel", end); el.addEventListener("pointerleave", end);
  el.addEventListener("dblclick", () => { SP3.az = .6; SP3.dirty = true; sp3Kick(); });
  SP3.io = "IntersectionObserver" in window ? new IntersectionObserver((es) => { SP3.visible = es.some((x) => x.isIntersecting); if (SP3.visible) sp3Kick(); }) : null;
  if (!SP3.vis) { SP3.vis = 1; document.addEventListener("visibilitychange", () => { if (!document.hidden) sp3Kick(); }); }
  sp3Pick(el); SP3.t0 = performance.now();
}
function sp3Grass() {
  const T = SP3.T, n = SP3.low ? 1100 : 3600;
  const g = new T.BufferGeometry();
  const P = [-.5, 0, 0, .5, 0, 0, -.36, .38, 0, .36, .38, 0, -.18, .72, .02, .18, .72, .02, 0, 1, .06];
  g.setAttribute("position", new T.Float32BufferAttribute(P, 3));
  g.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4, 3, 5, 4, 4, 5, 6]); g.computeVertexNormals();
  const m = new T.MeshStandardMaterial({ color: 0xffffff, side: T.DoubleSide, roughness: .9 });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = SP3.uTime;
    sh.vertexShader = "uniform float uTime;\n" + sh.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
      #ifdef USE_INSTANCING
        float gp = instanceMatrix[3].x * 2.1 + instanceMatrix[3].z * 1.7;
        transformed.x += sin(uTime * 1.9 + gp) * position.y * position.y * .22;
        transformed.z += cos(uTime * 1.4 + gp) * position.y * position.y * .1;
      #endif`);
  };
  const mesh = SP3.grass = new T.InstancedMesh(g, m, n);
  const R = sp3Rng(11), M = new T.Matrix4(), q = new T.Quaternion(), s = new T.Vector3(), p = new T.Vector3(), c = new T.Color(), Y = new T.Vector3(0, 1, 0);
  for (let i = 0; i < n; i++) {
    const a = R() * 6.28, d = 1.18 + Math.pow(R(), 1.35) * 7.4;
    p.set(Math.cos(a) * d, sp3H(Math.cos(a) * d, Math.sin(a) * d) - .01, Math.sin(a) * d); if (sp3Bank(p.x, p.z) < .62) p.y = -3;
    q.setFromAxisAngle(Y, R() * 6.28);
    const h = (.09 + R() * .13) * (d < 1.6 ? .75 : 1);
    s.set(.022 + R() * .016, h, 1);
    M.compose(p, q, s); mesh.setMatrixAt(i, M);
    c.setHSL(.24 + R() * .06, .45 + R() * .2, .26 + R() * .16); mesh.setColorAt(i, c);
  }
  mesh.receiveShadow = true; SP3.scene.add(mesh);
}

// ---------- building the tree for a given growth value ----------
function sp3SetTree(seed) {
  const T = SP3.T; [SP3.wood, SP3.leaves, SP3.flowers].forEach((m) => { if (m) { m.geometry.dispose(); m.dispose && m.dispose(); } });
  const S = SP3.sk = sp3Skeleton(seed);
  SP3.treeGroup.clear();
  let rings = 0, verts = 0, tris = 0;
  S.branches.forEach((b) => { rings += b.pts.length + 1; verts += (b.pts.length + 1) * (b.rad + 1); tris += b.pts.length * b.rad * 2; });
  const geo = new T.BufferGeometry();
  SP3.bufs = { pos: new Float32Array(verts * 3), nor: new Float32Array(verts * 3), uv: new Float32Array(verts * 2), col: new Float32Array(verts * 3), idx: new Uint32Array(tris * 3) };
  geo.setAttribute("position", new T.BufferAttribute(SP3.bufs.pos, 3).setUsage(T.DynamicDrawUsage));
  geo.setAttribute("normal", new T.BufferAttribute(SP3.bufs.nor, 3).setUsage(T.DynamicDrawUsage));
  geo.setAttribute("uv", new T.BufferAttribute(SP3.bufs.uv, 2).setUsage(T.DynamicDrawUsage));
  geo.setAttribute("color", new T.BufferAttribute(SP3.bufs.col, 3).setUsage(T.DynamicDrawUsage));
  geo.setIndex(new T.BufferAttribute(SP3.bufs.idx, 1).setUsage(T.DynamicDrawUsage));
  const wood = SP3.wood = new T.Mesh(geo, SP3.barkMat); wood.castShadow = wood.receiveShadow = true; wood.frustumCulled = false;
  const lg = new T.PlaneGeometry(1, 1); lg.translate(0, .5, 0);
  const leaves = SP3.leaves = new T.InstancedMesh(lg, SP3.leafMat, S.leaves.length);
  leaves.customDepthMaterial = SP3.leafDepth; leaves.castShadow = !SP3.low; leaves.receiveShadow = true; leaves.frustumCulled = false;
  const c = new T.Color();
  S.leaves.forEach((l, i) => { c.setHSL(l.kind ? .25 + l.hue * .03 : .23 + l.hue * .07, l.kind ? .5 : .38 + l.hue * .18, l.kind ? .62 : .42 + l.hue * .16); leaves.setColorAt(i, c); });
  const fg = new T.PlaneGeometry(1, 1);
  const flowers = SP3.flowers = new T.InstancedMesh(fg, SP3.flowerMat, Math.max(1, S.flowers.length)); flowers.frustumCulled = false;
  SP3.treeGroup.add(wood, leaves, flowers);
  SP3.cur.tree = seed; SP3.cur.g = -1;
}
function sp3BuildAt(g) {
  const T = SP3.T, S = SP3.sk, B = SP3.bufs;
  const rs = .1 + .9 * Math.pow(sp3Clamp(g, 0, 1), 1.15);
  let v = 0, ii = 0, maxY = .08, maxR = .2;
  const tmp = new T.Vector3(), dir = new T.Vector3(), P = new T.Vector3();
  const young = new T.Color(0xc8ee8a), bark = new T.Color(0xffffff);
  S.branches.forEach((b) => {
    let L = sp3Clamp((g - b.birth) / b.span, 0, 1);
    if (b.order === 0) L = Math.pow(L, 1.7);
    if (L <= 0.002) return;
    const vis = L * b.len;
    const n = b.pts.length; let last = 1; while (last < n - 1 && b.cum[last] < vis) last++;
    const count = last + 1;   // rings: 0..last-1 at skeleton points, `last` interpolated at vis
    const age = sp3Smooth(b.birth, b.birth + .22, g);
    const base = v;
    for (let k = 0; k < count; k++) {
      let u;
      if (k < last) { P.copy(b.pts[k]); u = b.cum[k]; }
      else { const a = b.cum[last - 1], z = b.cum[last], f = (vis - a) / Math.max(1e-6, z - a); P.copy(b.pts[last - 1]).lerp(b.pts[last], sp3Clamp(f, 0, 1)); u = vis; }
      const fi = Math.min(k, n - 1), N = b.Nn[fi], Bn = b.Bn[fi];
      const rsb = b.order === 0 ? .03 + .97 * Math.pow(sp3Clamp(g, 0, 1), 1.45) : rs;
      let r = rsb * ((b.r0 * (.3 + .7 * L)) + (Math.max(b.r1, .004) - b.r0 * (.3 + .7 * L)) * (u / Math.max(vis, 1e-4)));
      if (b.order === 0 && u < .35) r *= 1 + .55 * Math.pow(1 - u / .35, 2) * sp3Smooth(.3, .8, g);
      if (k === count - 1) r *= .35;
      r = Math.max(r, b.order === 0 ? .006 : .0035);
      // fresh growth is green, older wood takes the bark colour (a young stem is green all the way down)
      const ycol = b.order === 0 ? Math.max(1 - sp3Smooth(.08, .3, L - u / b.len), 1 - sp3Smooth(.24, .46, g)) : 1 - age;
      for (let j = 0; j <= b.rad; j++) {
        const a = j / b.rad * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
        dir.set(N.x * ca + Bn.x * sa, N.y * ca + Bn.y * sa, N.z * ca + Bn.z * sa);
        const bump = b.order === 0 ? 1 + .05 * Math.sin(a * 5 + u * 3) * sp3Smooth(.4, .9, g) : 1;
        tmp.copy(P).addScaledVector(dir, r * bump);
        B.pos[v * 3] = tmp.x; B.pos[v * 3 + 1] = tmp.y; B.pos[v * 3 + 2] = tmp.z;
        B.nor[v * 3] = dir.x; B.nor[v * 3 + 1] = dir.y; B.nor[v * 3 + 2] = dir.z;
        B.uv[v * 2] = j / b.rad * (b.order === 0 ? 2 : 1); B.uv[v * 2 + 1] = u * (b.order === 0 ? .9 : 1.6);
        B.col[v * 3] = bark.r + (young.r - bark.r) * ycol; B.col[v * 3 + 1] = bark.g + (young.g - bark.g) * ycol; B.col[v * 3 + 2] = bark.b + (young.b - bark.b) * ycol;
        v++;
      }
      if (P.y > maxY) maxY = P.y;
      const hr = Math.hypot(P.x, P.z); if (hr > maxR) maxR = hr;
    }
    for (let k = 0; k < count - 1; k++) for (let j = 0; j < b.rad; j++) {
      const a = base + k * (b.rad + 1) + j, c = a + b.rad + 1;
      B.idx[ii++] = a; B.idx[ii++] = a + 1; B.idx[ii++] = c; B.idx[ii++] = a + 1; B.idx[ii++] = c + 1; B.idx[ii++] = c;
    }
  });
  const geo = SP3.wood.geometry;
  ["position", "normal", "uv", "color"].forEach((k) => { const at = geo.attributes[k]; at.needsUpdate = true; at.clearUpdateRanges && at.clearUpdateRanges(); at.addUpdateRange && at.addUpdateRange(0, v * at.itemSize); });
  geo.index.needsUpdate = true; geo.setDrawRange(0, ii);
  // leaves
  const M = new T.Matrix4(), q = new T.Quaternion(), q2 = new T.Quaternion(), sc = new T.Vector3(), Y = new T.Vector3(0, 1, 0), Z = new T.Vector3();
  const blossom = sp3Smooth(.9, 1, g);
  S.leaves.forEach((l, i) => {
    let s = sp3Smooth(l.birth, l.birth + .07, g) * (1 - sp3Smooth(l.death - .08, l.death, g));
    if (l.kind === 0) s *= .75 + .25 * sp3Smooth(.5, 1, g);   // canopy leaves reach full size as the tree matures
    if (s < .01) { M.makeScale(0, 0, 0); SP3.leaves.setMatrixAt(i, M); return; }
    q.setFromUnitVectors(Y, l.dir); q2.setFromAxisAngle(Y, l.roll); q.multiply(q2);
    const sz = l.size * s * (l.kind === 1 ? 1 + .5 * sp3Smooth(.15, .35, g) : 1);
    sc.set(sz * .55, sz, sz); M.compose(l.p, q, sc); SP3.leaves.setMatrixAt(i, M);
    const top = l.p.y + sz; if (top > maxY) maxY = top;
    const hr = Math.hypot(l.p.x, l.p.z) + sz * .6; if (hr > maxR) maxR = hr;
  });
  SP3.leaves.instanceMatrix.needsUpdate = true;
  S.flowers.forEach((f, i) => {
    const s = f.size * blossom; if (s < .005) { M.makeScale(0, 0, 0); SP3.flowers.setMatrixAt(i, M); return; }
    Z.set(f.p.x, Math.hypot(f.p.x, f.p.z) * .5 + .2, f.p.z).normalize();   // blossoms face outward and a little up
    q.setFromUnitVectors(sc.set(0, 0, 1), Z); q2.setFromAxisAngle(sc.set(0, 0, 1), f.roll); q.multiply(q2);
    sc.set(s, s, s); M.compose(f.p, q, sc); SP3.flowers.setMatrixAt(i, M);
  });
  SP3.flowers.instanceMatrix.needsUpdate = true;
  // seed: visible while the tree is a seed, then sinks into the soil
  const sv = 1 - sp3Smooth(.05, .16, g); SP3.seed.visible = sv > .01; SP3.seed.position.y = .075 - (1 - sv) * .05;
  const bs = Math.max(.5, maxR * 1.6); SP3.blob.scale.set(bs, bs, 1); SP3.blob.material.opacity = .55 + .45 * g;
  SP3.fitH = maxY; SP3.fitR = maxR; SP3.cur.g = g;
}
// ---------- public API ----------
function sp3Attach(host) {
  if (!SP3.ok || !host) return false;
  const el = SP3.r.domElement;
  if (el.parentNode !== host) host.appendChild(el);
  if (SP3.io) { SP3.io.disconnect(); SP3.io.observe(host); }
  SP3.host = host; host.classList.add("sp3-on");
  sp3Resize(); SP3.dirty = true; sp3Kick();
  return true;
}
function sp3Resize() {
  if (!SP3.host) return;
  const w = SP3.host.clientWidth || 300, h = SP3.host.clientHeight || 300;
  if (SP3._w === w && SP3._h === h) return;
  SP3._w = w; SP3._h = h; SP3.r.setSize(w, h, false); SP3.r.domElement.style.width = "100%"; SP3.r.domElement.style.height = "100%";
  SP3.cam.aspect = w / h; const up = Math.min(130, h * .17); SP3.cam.setViewOffset(w, h, 0, up / 2 - 14, w, h); SP3.dirty = true;
}
window.addEventListener("resize", () => { if (SP3.ok) { sp3Resize(); sp3Kick(); } });
// want: { g, tree (seed), env, instant }
function sp3Show(want) {
  Object.assign(SP3.want, want);
  if (!SP3.ok) return;
  const light = sp3Tod();
  if (SP3.cur.env !== SP3.want.env || SP3.light !== light) sp3Env(SP3.want.env, light);
  if (SP3.cur.tree !== SP3.want.tree) { sp3SetTree(SP3.want.tree); SP3.gAnim = want.instant ? SP3.want.g : Math.min(SP3.want.g, .02); }
  if (want.instant) SP3.gAnim = SP3.want.g;
  SP3.calm = typeof spMotionOff === "function" && spMotionOff();
  if (SP3.calm) SP3.gAnim = SP3.want.g;
  SP3.r.shadowMap.needsUpdate = true; SP3.dirty = true; sp3Kick();
}
function sp3Kick() { if (SP3.ok && !SP3.raf) SP3.raf = requestAnimationFrame(sp3Frame); }
function sp3Stop() { if (SP3.raf) cancelAnimationFrame(SP3.raf); SP3.raf = 0; }
function sp3Frame(ts) {
  SP3.raf = 0;
  const el = SP3.r.domElement;
  if (!el.isConnected || document.hidden || !SP3.visible) return;   // resumes on attach / visibility
  const animG = Math.abs(SP3.gAnim - SP3.want.g) > .0005;
  const moving = !SP3.calm;
  const dt = Math.min(.1, (ts - (SP3.last || ts)) / 1000); SP3.last = ts;
  const fpsMs = SP3.low ? 40 : 15;
  if (moving || animG || SP3.dirty) SP3.raf = requestAnimationFrame(sp3Frame);
  if (moving && !animG && !SP3.dirty && ts - (SP3._lr || 0) < fpsMs) return;
  SP3._lr = ts;
  if (animG) { const d = SP3.want.g - SP3.gAnim; SP3.gAnim += Math.sign(d) * Math.min(Math.abs(d), Math.max(.004, Math.abs(d) * 4 * dt)); }
  if (Math.abs(SP3.cur.g - SP3.gAnim) > .0015 || SP3.cur.g < 0) { sp3BuildAt(SP3.gAnim); SP3.r.shadowMap.needsUpdate = true; }
  if (moving) { SP3.uTime.value = (ts - SP3.t0) / 1000; SP3.az += dt * (SP3.mode === "world" ? .045 : .07); }
  sp3WorldFrame(ts, dt, moving);
  // camera fits the tree as it grows: a seed is seen up close, a grown tree from afar
  const wm = SP3.mode === "world", fh = Math.max(.28, SP3.fitH), fr = Math.max(.2, SP3.fitR);
  const vFov = SP3.cam.fov * Math.PI / 180, aspect = SP3.cam.aspect;
  const needH = fh * 1.42 + .14, needW = fr * 2.25;
  const dist = Math.max(needH / (2 * Math.tan(vFov / 2)), needW / (2 * Math.tan(vFov / 2) * aspect)) * 1.04, dist2 = wm ? (aspect < 1 ? 16 : 13.5) : dist;
  const ty = wm ? 2.1 : fh * .47;
  const k = SP3.dirty && !animG && SP3.camInit ? .18 : (SP3.camInit ? Math.min(1, dt * 3) : 1);
  SP3.camD += (dist2 - SP3.camD) * k; SP3.camY += (ty - SP3.camY) * k; SP3.camInit = true;
  SP3.elC = (SP3.elC == null ? 0 : SP3.elC) + ((wm ? .045 : 0) - (SP3.elC || 0)) * k; const el2 = SP3.el + SP3.elC + .06 * (1 - sp3Smooth(.0, .3, SP3.gAnim));
  SP3.cam.position.set(Math.sin(SP3.az) * SP3.camD * Math.cos(el2), SP3.camY + SP3.camD * Math.sin(el2), Math.cos(SP3.az) * SP3.camD * Math.cos(el2));
  SP3.cam.lookAt(0, SP3.camY, 0);
  if (Math.abs(dist2 - SP3.camD) > .002) SP3.raf = SP3.raf || requestAnimationFrame(sp3Frame);
  SP3.treeGroup.rotation.z = moving ? Math.sin(SP3.uTime.value * .6) * .006 * sp3Smooth(.3, 1, SP3.gAnim) : 0;
  SP3.r.render(SP3.scene, SP3.cam);
  sp3Watch(ts);
  SP3.dirty = false;
}
// a still image of a tree (for the forest), rendered off-screen with the same renderer
const sp3ThumbCache = {};
function sp3Thumb(tree, env, g, size) {
  const key = [tree, env, g, size, sp3Tod()].join(":");
  if (sp3ThumbCache[key]) return Promise.resolve(sp3ThumbCache[key]);
  return sp3Load().then(() => new Promise((res) => {
    const T = SP3.T, run = () => {
      const keep = { tree: SP3.cur.tree, env: SP3.cur.env, g: SP3.cur.g };
      const light = sp3Tod(), mem = SP3.mem; if (mem) mem.visible = false;
      sp3Env(env, light); sp3SetTree(tree); sp3BuildAt(g);
      const rt = new T.WebGLRenderTarget(size, size, { colorSpace: T.SRGBColorSpace }), cam = SP3.cam.clone(); cam.clearViewOffset();
      cam.aspect = 1; cam.fov = 34;
      const vF = cam.fov * Math.PI / 180, fh = Math.max(.3, SP3.fitH), d = Math.max((fh * 1.15 + .1) / (2 * Math.tan(vF / 2)), SP3.fitR * 2.2 / (2 * Math.tan(vF / 2)));
      cam.position.set(Math.sin(.7) * d, fh * .5 + d * .2, Math.cos(.7) * d); cam.lookAt(0, fh * .45, 0); cam.updateProjectionMatrix();
      SP3.r.setRenderTarget(rt); SP3.r.shadowMap.needsUpdate = true; SP3.r.render(SP3.scene, cam); SP3.r.setRenderTarget(null); if (mem) mem.visible = true; SP3.r.shadowMap.needsUpdate = true;
      const px = new Uint8Array(size * size * 4); SP3.r.readRenderTargetPixels(rt, 0, 0, size, size, px); rt.dispose();
      const c = sp3Canvas(size, size), x = c.getContext("2d"), id = x.createImageData(size, size);
      for (let y = 0; y < size; y++) id.data.set(px.subarray((size - 1 - y) * size * 4, (size - y) * size * 4), y * size * 4);
      x.putImageData(id, 0, 0);
      const url = c.toDataURL("image/jpeg", .86);
      // restore what the main view was showing
      if (keep.tree >= 0) { sp3Env(keep.env, light); sp3SetTree(keep.tree); if (keep.g >= 0) sp3BuildAt(keep.g); }
      SP3.dirty = true; sp3Kick();
      sp3ThumbCache[key] = url; res(url);
    };
    (window.requestIdleCallback || setTimeout)(run, { timeout: 600 });
  }));
}
