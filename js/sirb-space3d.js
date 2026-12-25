// ============================================================================
// SIRB focus space — the student's own 3D world around the growing tree.
// Terrain, a stream, a distant forest, mushrooms, fireflies, optional fog and
// light rays, and one small plant for every completed session. It only draws what
// grove.js hands over (verified sessions); it never reads the timer, so a slow
// frame can never change the time. Everything is procedural: no images, no files.
// ============================================================================
const SPW_DEF = { tod: "auto", mist: true, rays: true, dots: true, q: "auto" };
function spWPref() { try { const d = spData(), g = d.grove; return Object.assign({}, SPW_DEF, g.world || {}); } catch (e) { return Object.assign({}, SPW_DEF); } }
function sp3Tod() { const t = spWPref().tod; return t !== "auto" ? t : document.documentElement.getAttribute("data-theme") === "light" ? "day" : "night"; }
const SP3_TOD = {
  day: { sky: ["#3f8fdd", "#8fc6ee", "#cfe6ee"], fog: 0xb9d9ea, hs: 0xdcefff, hg: 0x5d7a3c, h: 1.05, sun: 0xfff1d8, s: 2.8, g: [.26, .4, .3], exp: .92, far: 0x4d7f58, water: 0x5fb4d8, glow: .12, leaf: 0x3c4a34, stars: 0, ray: .045, tint: 0xffffff },
  dusk: { sky: ["#2d3f7e", "#c9789a", "#ffc58d"], fog: 0xd99a86, hs: 0xffd9c4, hg: 0x4a4a3a, h: .95, sun: 0xffb06a, s: 2.7, g: [.2, .3, .3], exp: 1.08, far: 0x4b4a63, water: 0xe39a86, glow: .5, leaf: 0x5a4632, stars: .25, ray: .2, tint: 0xffe3cc },
  night: { sky: ["#070d2b", "#232a72", "#4b4a9c"], fog: 0x28306e, hs: 0x9db4ff, hg: 0x1d2c4a, h: 1.05, sun: 0xb9ccff, s: 2.05, g: [.42, .32, .17], exp: 1.2, far: 0x1a2a5a, water: 0x2fb4ef, glow: 1, leaf: 0x46608a, stars: 1, ray: .13, tint: 0xb9c8f2 }
};
// ---------- ground: flat clearing, soft hills beyond, a carved stream bed ----------
const sp3S = (x) => -5.1 + Math.sin(x * .33) * 1.25 + Math.sin(x * .11 + 1) * .8, sp3Bank = (x, z) => Math.abs(z - sp3S(x));
function sp3H(x, z) { const r = Math.hypot(x, z), k = sp3Smooth(4.2, 17, r), h = k * (1.1 + 1.2 * Math.sin(x * .21 + 1.3) * Math.cos(z * .19) + .5 * Math.sin(x * .5 + z * .37)); return Math.max(-.1, h) * sp3Smooth(.7, 3.4, sp3Bank(x, z)) - .2 * (1 - sp3Smooth(.35, .95, sp3Bank(x, z))); }
function sp3Terrain() {
  const T = SP3.T, n = SP3.low ? 64 : 110, g = new T.PlaneGeometry(76, 76, n, n); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), z = p.getZ(i); const k = .3 + .7 * Math.min(1, Math.max(Math.abs(x), Math.abs(z)) / 38); x *= k; z *= k; p.setX(i, x); p.setZ(i, z); p.setY(i, sp3H(x, z)); } g.computeVertexNormals();
  const c = sp3Canvas(256, 256), x = c.getContext("2d"), R = sp3Rng(23); x.fillStyle = "#c9c9c9"; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 5200; i++) { const v = 150 + R() * 100 | 0; x.fillStyle = `rgba(${v},${v},${v - 14},.4)`; x.fillRect(R() * 256, R() * 256, 1 + R() * 2, 2 + R() * 5); } const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(26, 26); t.colorSpace = T.SRGBColorSpace;
  SP3.groundMat = new T.MeshStandardMaterial({ map: t, roughness: 1 }); const m = new T.Mesh(g, SP3.groundMat); m.receiveShadow = true; SP3.scene.add(m);
}
function sp3Glow(stops, w, h, linear) { const c = sp3Canvas(w, h), x = c.getContext("2d"), g = linear ? x.createLinearGradient(0, 0, 0, h) : x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); stops.forEach(([o, k]) => g.addColorStop(o, k)); x.fillStyle = g; x.fillRect(0, 0, w, h); const t = new SP3.T.CanvasTexture(c); t.colorSpace = SP3.T.SRGBColorSpace; return t; }
function sp3Join(parts) {   // [geometry, colour] pieces → one coloured geometry
  const T = SP3.T, P = [], N = [], C = []; parts.forEach(([g, c]) => { const q = g.index ? g.toNonIndexed() : g, k = new T.Color(c); P.push(...q.attributes.position.array); N.push(...q.attributes.normal.array); for (let i = 0; i < q.attributes.position.count; i++) C.push(k.r, k.g, k.b); g.dispose(); q.dispose(); });
  const o = new T.BufferGeometry(); o.setAttribute("position", new T.Float32BufferAttribute(P, 3)); o.setAttribute("normal", new T.Float32BufferAttribute(N, 3)); o.setAttribute("color", new T.Float32BufferAttribute(C, 3)); return o;
}
function sp3Blob(r, x, y, z, seed, d) { const T = SP3.T, g = new T.IcosahedronGeometry(r, d == null ? 2 : d), p = g.attributes.position, R = (a, b, c) => Math.sin(a * 7.1 + seed) * Math.cos(b * 6.3 + seed * 2) * Math.sin(c * 5.7 + seed * 3); for (let i = 0; i < p.count; i++) { const k = 1 + .16 * R(p.getX(i) / r, p.getY(i) / r, p.getZ(i) / r); p.setXYZ(i, p.getX(i) * k + x, p.getY(i) * k * .9 + y, p.getZ(i) * k + z); } const m = g.attributes.normal; for (let i = 0; i < p.count; i++) { const a = p.getX(i) - x, b = p.getY(i) - y, c = p.getZ(i) - z, l = Math.hypot(a, b, c) || 1; m.setXYZ(i, a / l, b / l + .12, c / l); } return g; }
const sp3Mv = (g, x, y, z) => g.translate(x, y, z);
function sp3Kinds() {   // what one completed session plants, by its length
  const T = SP3.T, cyl = (a, b, h, n) => new T.CylinderGeometry(a, b, h, n || 7), cone = (r, h, n) => new T.ConeGeometry(r, h, n || 9), petal = []; for (let i = 0; i < 6; i++) { const a = i * 1.047; petal.push([sp3Mv(new T.SphereGeometry(.075, 7, 5).scale(1, .35, 1), Math.cos(a) * .085, .5, Math.sin(a) * .085), 0xffa9cf]); }
  const flower = sp3Join([[sp3Mv(cyl(.014, .02, .5, 5), 0, .25, 0), 0x5aa65a], [sp3Mv(new T.SphereGeometry(.05, 8, 6), 0, .53, 0), 0xffd15c], [sp3Mv(new T.SphereGeometry(.08, 6, 4).scale(1.5, .25, .6), .1, .18, 0), 0x6cbc62], ...petal]);
  const bush = sp3Join([[sp3Blob(.26, 0, .22, 0, 1), 0x4fa665], [sp3Blob(.2, .22, .17, .06, 2), 0x66bb70], [sp3Blob(.19, -.18, .17, .12, 3), 0x3f9159], ...[0, 1, 2, 3, 4].map((i) => [sp3Mv(new T.SphereGeometry(.035, 6, 5), Math.cos(i * 1.3) * .24, .28 + (i % 3) * .05, Math.sin(i * 1.3) * .24), 0xffc37a])]);
  const pine = sp3Join([[sp3Mv(cyl(.045, .065, .3), 0, .15, 0), 0x7a5238], [sp3Mv(cone(.36, .5), 0, .48, 0), 0x2f7d6b], [sp3Mv(cone(.28, .44), 0, .76, 0), 0x3a9079], [sp3Mv(cone(.19, .38), 0, 1.02, 0), 0x55ab8f]]);
  const tree = sp3Join([[sp3Mv(cyl(.05, .08, .6), 0, .3, 0), 0x86603f], [sp3Blob(.38, 0, .84, 0, 4), 0x63b45e], [sp3Blob(.26, .26, .74, .1, 5), 0x7cc96b], [sp3Blob(.25, -.24, .78, -.08, 6), 0x4f9f55]]); return [flower, bush, pine, tree];
}
const sp3Kind = (min) => (min >= 60 ? 3 : min >= 45 ? 2 : min >= 25 ? 1 : 0);
function sp3Fir(k) { const T = SP3.T; return sp3Join([[sp3Mv(new T.CylinderGeometry(.1, .16, 1, 6), 0, .5, 0), 0x6b5a4c], ...[0, 1, 2, 3].map((i) => [sp3Mv(new T.ConeGeometry(.95 - i * .2, 1.25, k), 0, 1.35 + i * .72, 0), i % 2 ? 0xe2f0e2 : 0xc4d8c8])]); }
function sp3Oak() { return sp3Join([[sp3Mv(new SP3.T.CylinderGeometry(.13, .24, 1.7, 7), 0, .85, 0), 0x6b5a4c], [sp3Blob(1.05, 0, 2.4, 0, 7, 1), 0xd2e4cf], [sp3Blob(.75, .8, 2.05, .2, 8, 1), 0xe6f2e0], [sp3Blob(.7, -.75, 2.15, -.2, 9, 1), 0xc0d6c4]]); }

// ---------- the world ----------
function sp3World() {
  const T = SP3.T, S = SP3.scene, R = sp3Rng(77), M = new T.Matrix4(), q = new T.Quaternion(), Y = new T.Vector3(0, 1, 0), v = new T.Vector3(), s = new T.Vector3(), W = SP3.w = {};
  SP3.sky = new T.Mesh(new T.SphereGeometry(60, 24, 16), new T.MeshBasicMaterial({ side: T.BackSide, fog: false, depthWrite: false, toneMapped: false })); S.add(SP3.sky);
  // distant forest
  W.far = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 }); W.farM = [sp3Fir(SP3.low ? 6 : 8), sp3Oak()].map((g, k) => { const n = Math.round((SP3.low ? 34 : 78) * (k ? .7 : 1)), m = new T.InstancedMesh(g, W.far, n); for (let i = 0; i < n; i++) { let a, r, x, z, t = 0; do { a = R() * 6.283; r = 16.5 + Math.pow(R(), .8) * 19; x = Math.cos(a) * r; z = Math.sin(a) * r; } while (sp3Bank(x, z) < 1.7 && ++t < 9); const h = (k ? .95 : 1.05) * (.8 + R() * .9); q.setFromAxisAngle(Y, R() * 6.28); m.setMatrixAt(i, M.compose(v.set(x, sp3H(x, z) - .1, z), q, s.set(h * (.8 + R() * .3), h * (1 + R() * .35), h * .95))); } m.frustumCulled = false; S.add(m); return m; });
  // stream: a ribbon with moving light
  const n = 120, P = [], U = [], I = []; for (let i = 0; i <= n; i++) { const x = -30 + 60 * i / n, z = sp3S(x), w = .58 + .1 * Math.sin(i * .7); P.push(x, -.085, z - w, x, -.085, z + w); U.push(i / 3, 0, i / 3, 1); if (i < n) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  const wg = new T.BufferGeometry(); wg.setAttribute("position", new T.Float32BufferAttribute(P, 3)); wg.setAttribute("uv", new T.Float32BufferAttribute(U, 2)); wg.setIndex(I);
  W.water = new T.ShaderMaterial({ transparent: true, uniforms: { t: SP3.uTime, c: { value: new T.Color() }, f: { value: new T.Color() }, g: { value: 1 } }, vertexShader: "varying vec2 u;varying float d;void main(){u=uv;vec4 m=modelViewMatrix*vec4(position,1.);d=-m.z;gl_Position=projectionMatrix*m;}", fragmentShader: "uniform float t,g;uniform vec3 c,f;varying vec2 u;varying float d;float n(vec2 p){return sin(p.x*2.1+sin(p.y*7.+t*.6)*1.4)*sin(p.y*9.+p.x*.8);}void main(){float a=n(vec2(u.x*1.6-t*.9,u.y)),b=n(vec2(u.x*3.1-t*1.5,u.y*1.7+2.));float l=smoothstep(.45,1.,a*.6+b*.6);float e=smoothstep(0.,.16,u.y)*smoothstep(1.,.84,u.y);vec3 k=mix(c*.55,c*1.15,.5+.5*a)+l*vec3(.75,.95,1.)*(.35+.4*g);gl_FragColor=vec4(mix(k,f,smoothstep(10.,34.,d)),e*.92);\n#include <colorspace_fragment>\n}" }); W.waterM = new T.Mesh(wg, W.water); W.waterM.frustumCulled = false; S.add(W.waterM);
  // stones along the bank
  const st = new T.InstancedMesh(new T.DodecahedronGeometry(.2, 0), new T.MeshStandardMaterial({ color: 0x7f8596, roughness: .95, flatShading: true }), 46); for (let i = 0; i < 46; i++) { const x = -13 + R() * 26, z = sp3S(x) + (R() < .5 ? -1 : 1) * (.6 + R() * .5), h = .5 + R() * 1.3; q.setFromAxisAngle(Y, R() * 6.28); st.setMatrixAt(i, M.compose(v.set(x, sp3H(x, z) + .02, z), q, s.set(h, h * .65, h * .9))); } st.receiveShadow = true; S.add(st);
  // mushrooms that glow after sunset
  W.cap = new T.MeshStandardMaterial({ color: 0x4aa4f0, emissive: 0x0b62c4, roughness: .45 }); W.stem = new T.MeshStandardMaterial({ color: 0xb9cdea, emissive: 0x1d4f8c, roughness: .7 }); const mn = SP3.low ? 26 : 58, cap = new T.InstancedMesh(new T.SphereGeometry(.1, 12, 7, 0, 6.2832, 0, 1.6).scale(1, .72, 1), W.cap, mn), stem = new T.InstancedMesh(sp3Mv(new T.CylinderGeometry(.018, .028, .2, 6), 0, .1, 0), W.stem, mn), gp = []; let cx = 0, cz = 0;
  for (let i = 0; i < mn; i++) { if (i % 5 === 0) { const a = R() * 6.28, r = 3.4 + R() * 5; cx = Math.cos(a) * r; cz = Math.sin(a) * r; if (sp3Bank(cx, cz) < 1) cz += 1.7; } const x = cx + (R() - .5) * .9, z = cz + (R() - .5) * .9, h = .5 + R() * .95, y = sp3H(x, z); q.identity(); stem.setMatrixAt(i, M.compose(v.set(x, y, z), q, s.set(h, h, h))); cap.setMatrixAt(i, M.compose(v.set(x, y + .19 * h, z), q, s.set(h, h, h))); gp.push(x, y + .2 * h, z); } cap.castShadow = true; S.add(cap, stem);
  const pg = (a) => { const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(a, 3)); return g; }, dot = sp3Glow([[0, "rgba(255,255,255,1)"], [.25, "rgba(255,255,255,.5)"], [1, "rgba(255,255,255,0)"]], 64, 64), pm = (c, z, o) => new T.PointsMaterial({ map: dot, color: c, size: z, transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, fog: false });
  W.gl = new T.Points(pg(gp), pm(0x2f8dff, .8, .5)); S.add(W.gl);
  // stars, fireflies
  const sp = []; for (let i = 0; i < 420; i++) { const a = R() * 6.28, e = .08 + Math.pow(R(), .7) * 1.4; sp.push(Math.cos(a) * Math.cos(e) * 55, Math.sin(e) * 55, Math.sin(a) * Math.cos(e) * 55); } W.st = new T.Points(pg(sp), pm(0xffffff, .5, .9)); S.add(W.st);
  const fn = SP3.low ? 26 : 70, fp = new Float32Array(fn * 3); W.fs = Array.from({ length: fn }, () => [R() * 6.28, 1.2 + Math.pow(R(), .8) * 7, .25 + R() * 2.4, .3 + R() * .8, R() * 6.28]); W.fly = new T.Points(new T.BufferGeometry().setAttribute("position", new T.BufferAttribute(fp, 3)), pm(0xffdf8a, .17, .95)); W.fly.frustumCulled = false; S.add(W.fly);
  // fog sheets and light rays
  const mt = sp3Glow([[0, "rgba(255,255,255,.55)"], [.5, "rgba(255,255,255,.2)"], [1, "rgba(255,255,255,0)"]], 128, 128); W.mist = Array.from({ length: SP3.low ? 5 : 11 }, (_, i) => { const m = new T.Sprite(new T.SpriteMaterial({ map: mt, transparent: true, depthWrite: false, opacity: .3, fog: false })), a = i * 2.4; m.scale.set(8 + R() * 6, 2 + R() * 1.3, 1); m.userData = { a, r: 7.5 + R() * 7, y: .45 + R() * .7, s: .012 + R() * .02 }; S.add(m); return m; });
  const rt = sp3Glow([[0, "rgba(255,255,255,0)"], [.25, "rgba(255,255,255,1)"], [1, "rgba(255,255,255,0)"]], 4, 128, true); W.rayM = new T.MeshBasicMaterial({ map: rt, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false }); W.ray = new T.Group(); for (let i = 0; i < 6; i++) { const g = new T.CylinderGeometry(.12 + R() * .18, .8 + R() * .7, 13, 12, 1, true), m = new T.Mesh(g, W.rayM); m.position.set(-3 + i * 1.35, 4.6, -2.4 + R() * 3.4); m.rotation.z = -.42; W.ray.add(m); } S.add(W.ray);
  // the student's own plants and grown trees
  SP3.mem = new T.Group(); S.add(SP3.mem); W.memMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .75 }); W.kg = sp3Kinds();
}
const SP3_CAP = 180;
function sp3Spots() {   // fixed, evenly spread places in the clearing (golden angle), never in the stream
  if (SP3.spots) return SP3.spots; const out = []; for (let i = 0; out.length < SP3_CAP + 40; i++) { const a = i * 2.39996 + .5, r = 1.55 + .47 * Math.sqrt(i), x = Math.cos(a) * r, z = Math.sin(a) * r; if (sp3Bank(x, z) > 1.15) out.push([x, z]); } return (SP3.spots = out);
}
// list: completed sessions (oldest first); trees: number of completed 600-minute trees; fresh: id of the one just finished
function sp3Memory(list, trees, fresh) {
  if (!SP3.ok) return; const T = SP3.T, W = SP3.w, key = list.length + ":" + trees + ":" + (list.length ? list[list.length - 1].id : ""); if (W.key === key && !fresh) return;
  SP3.mem.children.slice().forEach((m) => { SP3.mem.remove(m); if (m.isGroup) m.children.forEach((o) => o.material.dispose()); else m.dispose(); }); W.big = []; W.key = key; const L = list.slice(-SP3_CAP), off = list.length - L.length, spots = sp3Spots(), M = new T.Matrix4(), q = new T.Quaternion(), Y = new T.Vector3(0, 1, 0), v = new T.Vector3(), s = new T.Vector3(), B = [[], [], [], []]; W.at = [];
  L.forEach((x, i) => { const [px, pz] = spots[(i + off) % spots.length], k = sp3Kind(x.min), h = [.75, .85, .8, .95][k] * (.85 + ((spHash(String(x.id)) % 100) / 100) * .35); B[k].push({ px, pz, h, a: spHash(String(x.id)) % 628 / 100, id: x.id }); W.at.push({ x: px, y: sp3H(px, pz) + .3 * h, z: pz, s: x }); });
  W.pop = null; B.forEach((b, k) => { if (!b.length) return; const m = new T.InstancedMesh(W.kg[k], W.memMat, b.length); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; b.forEach((o, i) => { q.setFromAxisAngle(Y, o.a); const nu = fresh && o.id === fresh && !SP3.calm; if (nu) W.pop = { m, i, o, t: 0 }; const h = nu ? .001 : o.h; m.setMatrixAt(i, M.compose(v.set(o.px, sp3H(o.px, o.pz) - .01, o.pz), q, s.set(h, h, h))); }); SP3.mem.add(m); });
  const n = Math.min(trees, 14); if (n) { const g = W.oak = W.oak || sp3Join([[sp3Mv(new T.CylinderGeometry(.12, .22, 1.5, 8), 0, .75, 0), 0x86603f], [sp3Blob(.95, 0, 2.15, 0, 7, 2), 0x5fae5c], [sp3Blob(.68, .72, 1.85, .2, 8, 2), 0x79c46a], [sp3Blob(.62, -.68, 1.95, -.2, 9, 2), 0x4a9a54], [sp3Blob(.5, .1, 2.1, .75, 3, 2), 0x6fbb63], ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => [sp3Mv(new T.SphereGeometry(.075, 7, 5), Math.cos(i * .8) * .95, 2 + (i % 3) * .3, Math.sin(i * .8) * .95), 0xffd9e6])]), m = new T.Group(); W.big = []; for (let i = 0; i < n; i++) { const a = .9 + i * 2.39996, r = 5.5 + (i % 3) * .9; let x = Math.cos(a) * r, z = Math.sin(a) * r; if (sp3Bank(x, z) < 1.7) z += 3.2; q.setFromAxisAngle(Y, i); const h = .8 + (i % 4) * .07, o = new T.Mesh(g, W.memMat.clone()); o.position.set(x, sp3H(x, z) - .05, z); o.quaternion.copy(q); o.scale.setScalar(h); o.castShadow = true; m.add(o); W.big.push(o); } SP3.mem.add(m); }
  SP3.r.shadowMap.needsUpdate = true; SP3.dirty = true; sp3Kick();
}
// ---------- light, sky and weather ----------
function sp3Env(env, tod) {
  const T = SP3.T, E = SP3_TOD[tod] || SP3_TOD.night, W = SP3.w, R = sp3Rng(env * 131 + 7), P = spWPref(), c = sp3Canvas(8, 512), x = c.getContext("2d"), g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, E.sky[0]); g.addColorStop(.34, E.sky[1]); g.addColorStop(.5, E.sky[2]); g.addColorStop(1, E.sky[2]); x.fillStyle = g; x.fillRect(0, 0, 8, 512);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; if (SP3.sky.material.map) SP3.sky.material.map.dispose(); SP3.sky.material.map = t; SP3.sky.material.needsUpdate = true;
  const fog = new T.Color(E.fog); SP3.scene.fog = new T.Fog(fog, P.mist ? 15 : 22, P.mist ? 46 : 64); SP3.r.toneMappingExposure = E.exp; SP3.groundMat.color.setHSL(E.g[0] + (R() - .5) * .02, E.g[1], E.g[2]); SP3.grass.material.color.set(E.tint);
  SP3.leafMat.emissive.set(E.leaf); SP3.hemi.color.set(E.hs); SP3.hemi.groundColor.set(E.hg); SP3.hemi.intensity = E.h; SP3.sun.color.set(E.sun); SP3.sun.intensity = E.s; SP3.sun.position.set(tod === "dusk" ? 7.5 : 4.5, tod === "dusk" ? 4.6 : 8, 3.5);
  W.far.color.set(E.far); W.water.uniforms.c.value.set(E.water); W.water.uniforms.f.value.copy(fog); W.water.uniforms.g.value = E.glow; W.cap.emissiveIntensity = E.glow * .95; W.stem.emissiveIntensity = E.glow * .7; W.gl.material.opacity = E.glow * .34; W.gl.visible = E.glow > .2; W.st.visible = E.stars > 0; W.st.material.opacity = E.stars; W.fly.visible = P.dots; W.fly.material.color.set(tod === "day" ? 0xfff6d2 : 0xffdf8a);
  W.mist.forEach((m) => { m.visible = P.mist; m.material.color.copy(fog).lerp(new T.Color(0xffffff), .35); m.material.opacity = tod === "day" ? .3 : .24; }); W.ray.visible = P.rays; W.rayM.color.set(E.sun); W.rayM.opacity = E.ray; W.memMat.color.set(E.tint); (W.big || []).forEach((o) => o.material.color.set(E.tint));
  if (SP3.wild) { SP3.scene.remove(SP3.wild); SP3.wild.geometry.dispose(); SP3.wild.material.dispose(); SP3.wild.dispose(); } const n = 30, M = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), sc = new T.Vector3(), ps = new T.Vector3(), w = SP3.wild = new T.InstancedMesh(new T.PlaneGeometry(1, 1), new T.MeshStandardMaterial({ map: SP3.flowerMat.map, alphaTest: .4, side: T.DoubleSide, roughness: .7, color: [0xfff6d8, 0xffd6e8, 0xe2dcff, 0xffffff][env % 4] }), n);
  for (let i = 0; i < n; i++) { const a = R() * 6.28, d = 1.45 + Math.pow(R(), .8) * 3, z = .045 + R() * .03; e.set(-Math.PI / 2 + (R() - .5) * .6, R() * 6.28, 0, "YXZ"); q.setFromEuler(e); w.setMatrixAt(i, M.compose(ps.set(Math.cos(a) * d, sp3H(Math.cos(a) * d, Math.sin(a) * d) + .07, Math.sin(a) * d), q, sc.set(z, z, z))); }
  SP3.scene.add(w); SP3.cur.env = env; SP3.light = tod; SP3.r.shadowMap.needsUpdate = true;
}
function sp3WorldFrame(ts, dt, moving) {
  const W = SP3.w, t = SP3.uTime.value; if (!W) return;
  if (W.pop) { const p = W.pop, T = SP3.T; p.t += dt; const k = Math.min(1, p.t / 1.4), h = p.o.h * (1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2)); p.m.setMatrixAt(p.i, new T.Matrix4().compose(new T.Vector3(p.o.px, sp3H(p.o.px, p.o.pz) - .01, p.o.pz), new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), p.o.a), new T.Vector3(h, h, h))); p.m.instanceMatrix.needsUpdate = true; SP3.r.shadowMap.needsUpdate = true; SP3.dirty = true; if (k >= 1) W.pop = null; }
  (W.big || []).forEach((o) => { const d = Math.cos(Math.atan2(o.position.x, o.position.z) - SP3.az) > .72 ? .16 : 1, m = o.material; if (Math.abs(m.opacity - d) > .01) { m.opacity += (d - m.opacity) * (SP3.calm ? 1 : Math.min(1, dt * 4)); m.transparent = m.opacity < .98; m.depthWrite = !m.transparent; } });   // a grown tree between the camera and the student's tree turns see-through
  if (!moving && !SP3.dirty) return; const e = SP3.energy || 0, F = W.fly.geometry.attributes.position;   // the running session only draws fireflies closer; the tree waits for completion
  if (W.fly.visible) { W.fs.forEach((f, i) => { const r = f[1] * (1 - .62 * e * (i % 3 ? 1 : .4)), a = f[0] + t * f[3] * .16; F.setXYZ(i, Math.cos(a) * r, f[2] * (1 + e * .5) + Math.sin(t * f[3] + f[4]) * .22, Math.sin(a) * r); }); F.needsUpdate = true; W.fly.material.opacity = .72 + .24 * Math.sin(t * 1.7); }
  W.mist.forEach((m) => { const u = m.userData, a = u.a + t * u.s; m.position.set(Math.cos(a) * u.r, u.y, Math.sin(a) * u.r); }); W.ray.rotation.y = SP3.az; W.rayM.opacity = (SP3_TOD[SP3.light] || SP3_TOD.night).ray * (.75 + .25 * Math.sin(t * .35));
}
// quality steps down by itself when frames are slow, and never comes back up during the visit
function sp3Watch(ts) {
  if (SP3.low || SP3.auto || SP3.calm || spWPref().q !== "auto") return; const g = ts - (SP3.wt || ts); SP3.wt = ts; if (g <= 0 || g > 400) return; SP3.ws = (SP3.ws || 0) + g; SP3.wn = (SP3.wn || 0) + 1; if (SP3.wn < 90) return; const avg = SP3.ws / SP3.wn; SP3.ws = SP3.wn = 0; SP3.slow = avg > 34 ? (SP3.slow || 0) + 1 : 0;
  if (SP3.slow >= 2) { if (!SP3.cut) { SP3.cut = 1; SP3.slow = 0; SP3.r.setPixelRatio(1); SP3._w = 0; sp3Resize(); } else { SP3.auto = "low"; setTimeout(sp3Remake, 0); } }
}
function sp3Drop() {   // frees every buffer and the GL context
  if (!SP3.r) return; sp3Stop(); if (SP3.io) SP3.io.disconnect(); const seen = new Set(); SP3.scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); [].concat(o.material || []).forEach((m) => { if (seen.has(m)) return; seen.add(m); ["map", "bumpMap", "alphaMap"].forEach((k) => m[k] && m[k].dispose()); m.dispose(); }); }); (SP3.w.kg || []).forEach((g) => g.dispose()); if (SP3.w.oak) SP3.w.oak.dispose(); if (SP3.leafDepth) SP3.leafDepth.dispose();
  SP3.sun.shadow.map && SP3.sun.shadow.map.dispose(); SP3.r.dispose(); SP3.r.forceContextLoss(); if (SP3.r.domElement.parentNode) { SP3.r.domElement.parentNode.classList.remove("sp3-on"); SP3.r.domElement.remove(); }
  Object.assign(SP3, { r: null, scene: null, cam: null, host: null, p: null, ok: false, w: null, mem: null, wild: null, wood: null, leaves: null, flowers: null, sk: null, bufs: null, _w: 0, cut: 0, slow: 0, ws: 0, wn: 0, camInit: false, light: null, cur: { g: -1, tree: -1, env: -1 } });
}
function sp3Remake() { const h = SP3.host; sp3Drop(); if (h && h.isConnected) spTree3DMount(h); }
// tap a plant to see which session it is
function sp3Pick(el) {
  let d = null; el.addEventListener("pointerdown", (e) => { d = [e.clientX, e.clientY]; }); el.addEventListener("pointerup", (e) => {
    if (!d || Math.hypot(e.clientX - d[0], e.clientY - d[1]) > 7 || !SP3.w || !SP3.w.at) return; const r = el.getBoundingClientRect(), v = new SP3.T.Vector3(); let b = null, bd = 34; SP3.w.at.forEach((p) => { v.set(p.x, p.y, p.z).project(SP3.cam); if (v.z > 1) return; const x = (v.x + 1) / 2 * r.width, y = (1 - v.y) / 2 * r.height, k = Math.hypot(x - (e.clientX - r.left), y - (e.clientY - r.top)); if (k < bd) { bd = k; b = { p, x, y }; } }); fsTip(b);
  });
}
