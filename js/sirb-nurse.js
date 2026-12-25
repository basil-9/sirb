// ============================================================================
// SIRB Nurse theme — the batch identity turns above the platform.
// Only inside the home stage of the Nurse theme (data-season="original"). The
// picture is the batch's own file, read from where the site already keeps it;
// it is never redrawn. The outline below was traced from that same file to give
// it a real edge. Every other theme and every other logo stays as it was.
// ============================================================================
const NS_CUT = [[[18,5,14,10,14,29,19,43,15,44,9,42,6,45,5,58,14,78,9,86,9,91,15,105,21,113,19,125,23,136,36,149,34,157,37,165,46,174,57,180,57,187,63,194,78,200,84,212,92,216,104,217,107,224,112,229,128,230,130,238,137,242,150,238,152,244,157,248,168,243,171,243,176,248,176,252,170,265,163,271,161,283,151,288,143,296,139,308,139,318,117,347,124,360,146,378,146,401,149,412,151,414,157,414,163,408,162,382,164,377,169,380,186,412,193,415,201,410,203,404,206,404,213,412,221,416,255,418,265,413,269,408,272,391,275,392,285,410,297,416,310,416,316,414,327,404,330,405,334,413,339,415,346,410,345,407,347,402,350,402,356,410,367,416,380,417,393,411,401,402,404,392,402,376,391,362,381,358,373,358,372,355,374,353,403,353,405,351,405,338,403,336,368,335,363,337,355,348,350,370,352,376,347,377,345,370,345,341,335,334,328,337,308,366,305,367,302,351,298,344,290,337,283,335,265,335,258,340,253,341,246,332,250,328,252,322,261,314,264,307,274,301,282,291,285,282,286,261,289,254,292,252,300,252,304,248,310,250,318,246,324,248,330,243,334,243,342,249,345,249,351,243,365,248,369,246,373,239,384,242,388,241,392,237,393,229,410,229,414,226,414,219,416,217,430,216,440,210,440,202,456,196,464,188,464,180,469,176,472,176,484,165,486,160,484,150,497,138,500,129,498,115,510,97,510,89,506,78,512,67,515,56,512,44,509,42,502,42,506,22,503,8,500,5,493,7,474,32,440,58,427,65,420,66,413,71,409,71,402,76,369,88,359,94,351,104,341,127,336,133,332,132,332,124,323,114,323,110,330,95,328,85,324,81,313,81,310,74,305,69,299,67,288,68,275,64,256,64,241,68,229,68,221,72,219,81,219,98,210,105,207,126,200,138,194,138,186,130,176,107,164,92,142,82,137,82,120,76,72,53,53,39,36,22,24,6],[292,382,298,382,300,389,306,394,305,398,297,396,291,386],[384,378,387,381,387,391,381,397,370,398,364,393,360,385,361,382,376,376],[271,355,274,353,285,354,287,356,286,364,282,367,272,367],[237,335,237,390,235,395,231,398,224,398,218,391,219,364,233,340,233,337],[269,275,270,278,268,284,264,288,261,288,260,285,267,275]]], NS = { w: 520, h: 429, d: 20 };
const nsOn = () => document.documentElement.dataset.season === "original";
const nsUrl = () => { const e = document.querySelector(".ns-flat .nur45-mark"), m = e && getComputedStyle(e).backgroundImage.match(/^url\("?(.*?)"?\)$/); return m ? m[1] : ""; };

// one turn takes 15 s and slows down whenever the identity faces the student.
// The turn is folded into the front half: both faces read the right way round, so the lettering is never seen backwards.
const nsTurn = (t) => { const a = t * Math.PI / 7.5; return a - .36 * Math.sin(2 * a); };
const nsFold = (a) => a - Math.PI * Math.round(a / Math.PI);

function nsBuild(T, img) {
  const g = new T.Group(), P = (c) => { const r = []; for (let i = 0; i < c.length; i += 2) r.push(new T.Vector2(c[i] - NS.w / 2, NS.h / 2 - c[i + 1])); return r; };
  const shapes = NS_CUT.map((o) => { const s = new T.Shape(P(o[0])); o.slice(1).forEach((h) => s.holes.push(new T.Path(P(h)))); return s; });
  const body = new T.ExtrudeGeometry(shapes, { depth: NS.d, bevelEnabled: true, bevelThickness: 2.4, bevelSize: 1.2, bevelSegments: 2, curveSegments: 1 }); body.translate(0, 0, -NS.d / 2);
  const rim = new T.MeshPhysicalMaterial({ color: 0xaec6de, metalness: .55, roughness: .3, clearcoat: .7, clearcoatRoughness: .2, envMapIntensity: 1.15 }); g.add(new T.Mesh(body, rim));
  const map = new T.Texture(img); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8; map.needsUpdate = true;
  // relief: a softened copy of the picture's own light and dark lifts the feathers and the lettering
  const c = document.createElement("canvas"); c.width = NS.w; c.height = NS.h; const x = c.getContext("2d"); x.fillStyle = "#777"; x.fillRect(0, 0, NS.w, NS.h); x.filter = "blur(1.2px) grayscale(1)"; x.drawImage(img, 0, 0); const bump = new T.CanvasTexture(c);
  // its own colours come first (they light themselves); the studio light only adds the sheen
  const face = new T.MeshPhysicalMaterial({ map, color: 0x6f7780, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: .66, bumpMap: bump, bumpScale: 2.2, roughness: .46, metalness: 0, clearcoat: .55, clearcoatRoughness: .28, envMapIntensity: .55, transparent: true, alphaTest: .04, toneMapped: false });
  const f = new T.Mesh(new T.PlaneGeometry(NS.w, NS.h), face); f.position.z = NS.d / 2 + 2.9; f.renderOrder = 2; g.add(f);
  g.scale.setScalar(112 / NS.w); return g;
}
function nsShade(T) { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(2,8,20,.8)"); g.addColorStop(.5, "rgba(2,8,20,.34)"); g.addColorStop(1, "rgba(2,8,20,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); const m = new T.Mesh(new T.PlaneGeometry(96, 34), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = -39.2; m.renderOrder = 1; return m; }
(function () {
  const base = ngEmblemFrame;
  ngEmblemFrame = function (f, t) {
    base(f, t); const E = f.em, on = nsOn(); E.logo.visible = !on; f.birds.forEach((b) => { b.visible = !on; });
    if (E.ns) E.ns.visible = E.nsS.visible = on;
    const pr = Math.min(devicePixelRatio || 1, on ? 2 : innerWidth < 768 ? 1.25 : 1.6); if (f.r.getPixelRatio() !== pr) { f.r.setPixelRatio(pr); f.r.setSize(f.host.clientWidth, f.host.clientHeight, false); }
    if (!on) return;
    if (!E.ns) {
      if (E.nsL) return; const u = nsUrl(); if (!u) return; E.nsL = 1; const img = new Image();
      img.onload = () => { try { E.ns = nsBuild(f.T, img); E.nsS = nsShade(f.T); E.root.add(E.ns, E.nsS); f.host.parentElement.classList.add("ns-3d"); ngFlockKick(); } catch (e) { console.warn("sp nurse", e); } }; img.src = u; return;
    }
    if (!f.host.parentElement.classList.contains("ns-3d")) f.host.parentElement.classList.add("ns-3d");
    const a = nsFold((ngCalm() ? -.3 : nsTurn(t)) + (f.spin || 0)), w = f.stage ? f.stage.clientWidth / Math.max(1, Math.min(f.stage.clientWidth, f.stage.clientHeight)) : 1;
    E.ns.rotation.set(-.1, a, 0); E.ns.position.y = 12 + (ngCalm() ? 0 : Math.sin(t * .8) * 1.1); E.ns.scale.setScalar(Math.min(1, Math.max(.9, w)) * 106 / NS.w);
    E.nsS.scale.set(.24 + .76 * Math.abs(Math.cos(a)), 1, 1);
  };
  // where 3D is not available the same picture turns with plain CSS
  const spin = hmSpin; hmSpin = function (st) { st.insertAdjacentHTML("beforeend", `<span class="ns-flat">${"<i class='nur45-mark'></i>".repeat(5)}</span>`); return spin.apply(this, arguments); };
})();
