// ============================================================================
// SIRB theme universe — data and colour engine (also run by gen_themes.js, which
// writes themes.css, so the saved theme is on screen before the first paint).
// A theme is a material, a shape, a light, a motion and a place — not a hue.
// Older keys keep their meaning, so a saved choice is never lost.
// ============================================================================
// ---------- OKLCH: even steps of lightness for any hue, so contrast can be computed ----------
const txLin = (v) => (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4), txGam = (v) => (v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055);
function txRaw(L, C, H) { const h = H * Math.PI / 180, a = C * Math.cos(h), b = C * Math.sin(h), l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3; return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s]; }
function txRgb(L, C, H) { let r = txRaw(L, C, H), n = 0; while (r.some((v) => v < -.0005 || v > 1.0005) && n++ < 40) { C *= .94; r = txRaw(L, C, H); } return r.map((v) => Math.round(255 * Math.max(0, Math.min(1, txGam(Math.max(0, v)))))); }
const txHex = (r) => "#" + r.map((v) => v.toString(16).padStart(2, "0")).join(""), txUn = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
function txOk(hex) { const [r, g, b] = txUn(hex).map((v) => txLin(v / 255)), l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b), a = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, c = .0259040371 * l + .7827717662 * m - .808675766 * s; return [.2104542553 * l + .793617785 * m - .0040720468 * s, Math.hypot(a, c), (Math.atan2(c, a) * 180 / Math.PI + 360) % 360]; }
const txLum = (r) => { const [a, b, c] = r.map((v) => txLin(v / 255)); return .2126 * a + .7152 * b + .0722 * c; }, txCr = (a, b) => { const x = txLum(a), y = txLum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
function txFit(L, C, H, on, min, dir) { let r = txRgb(L, C, H); while (txCr(r, on) < min && L > .05 && L < .99) { L += dir * .01; r = txRgb(L, C, H); } return r; }   // walks lightness until the pair is readable
const TX_STEPS = { 50: [.975, .16], 100: [.95, .28], 200: [.9, .5], 300: [.84, .75], 400: [.77, .95], 500: [.66, 1.1], 600: [.57, 1.1], 700: [.47, 1], 800: [.37, .85], 900: [.28, .62], 950: [.2, .42] };
function txScale(H, C, k) { return Object.keys(TX_STEPS).map((s) => { const [L, m] = TX_STEPS[s]; return `--nur-e${s}:${txRgb(L + (k || 0) * (L > .6 ? .02 : 0), C * m, H).join(" ")}`; }).join(";"); }

// ---------- the collection ----------
// n: neutral [hue, chroma] · p: primary [hue, chroma] · s: second colour · a: warm accent · look: material and motion preset
// The eight themes of the gallery. Keys are the ones already saved on students' devices.
const TX_THEMES = {
  original: { name: "نيرس الأصلي", en: "NUR45 Original", desc: "هوية طبية أكاديمية هادئة: أزرق سريري وأبيض ولمسة بيج، مع خط نبض وشبكة ورق التخطيط.", tags: ["ورق التخطيط", "خط النبض"], icon: "fa-feather", keep: 1, n: [255, .04], p: [250, .085], s: [215, .075], a: [72, .07], fx: ["silk", "mote"], light: 1 },
  makkah: { name: "مكة العصر الذهبي", en: "Golden Age Makkah", desc: "أفق مكة ثلاثي الأبعاد وقت الغروب: أبراج وقباب ومآذن، بيوت حجازية برواشين، نخيل وجبال.", tags: ["مدينة ثلاثية الأبعاد", "ضوء الغروب"], icon: "fa-mosque", lo: .025, b: [58, .085], n: [62, .026], p: [74, .092], s: [62, .075], a: [84, .105], fx: ["glow", "dust"], light: 1, font: "El Messiri", ink: 1, city: 1 },
  spring: { name: "Bloom", en: "Bloom", desc: "وردي ناعم وأخضر طري، زوايا دائرية مرحة وبتلات تطير.", tags: ["بتلات زهر", "زوايا مرحة"], icon: "fa-seedling", lo: .04, b: [328, .15], n: [340, .026], p: [355, .15], s: [145, .12], a: [75, .12], fx: ["glow", "petal"], light: 1, side: "light", font: "Baloo Bhaijaan 2" },
  obsidian: { name: "Obsidian", en: "Obsidian", desc: "حجر أسود مصقول وحواف حادة، وخطوط ذهب رفيعة. فخامة بدون ضجيج.", tags: ["حواف حادة", "خيوط ذهب"], icon: "fa-gem", obs: 1, n: [75, .006], p: [82, .09], s: [70, .05], a: [84, .1], fx: ["silk", "dust"], light: 0, font: "Alexandria", ink: 1 },
  winter: { name: "الشتاء", en: "Winter Edition", desc: "أزرق جليدي وأبيض وفضي، ألواح مثلّجة وثلج يتساقط بطبقات عمق.", tags: ["ألواح مثلّجة", "تساقط ثلج"], icon: "fa-snowflake", lo: .055, n: [252, .036], p: [250, .115], s: [225, .09], a: [235, .035], fx: ["ice", "snow"], light: 1, side: "light" }
};
// Sirb Original is the default identity (key: midnight); its CSS lives in ds.css and is not rewritten
const TX_OLD = { midnight: { name: "سِرب الأصلي", en: "Sirb Original", desc: "الهوية الرسمية لسرب: كحلي ليلي وأزرق كهربائي وسماوي، ولمسة ذهب شمبانيا.", tags: ["زجاج ليلي", "سرب الطيور"], fx: ["silk", "stars"], p: [260, .19], s: [215, .13], a: [82, .07], n: [270, .05], light: 0 } };
// themes of earlier trial copies → the closest of the eight
const TX_GONE = { aurora: "midnight", cyber: "midnight", abyss: "midnight", forest: "spring", saudi: "midnight", dune: "makkah", glacier: "winter", "winter-edition": "winter", ramadan: "midnight", "ramadan-nights": "midnight" };

// ---------- one theme → its tokens for one mode ----------
function txTokens(t, mode) {
  const D = mode === "dark", [nh, nc] = (!D && t.nl) || t.n, N = (L, k) => txRgb(L, nc * k, nh), obs = !!t.obs, v = {};
  const lo = t.lo || 0, bg = D ? N(obs ? .115 : .155 + lo, 1.1) : N(.968, .45), card = D ? N(obs ? .165 : .212 + lo, 1.15) : N(.997, .1), soft = D ? N(obs ? .215 : .272 + lo, 1.3) : N(.94, .75), lightSide = !D && t.side === "light", side = D ? N(obs ? .13 : .183 + lo, 1.25) : lightSide ? N(.985, .4) : N(.235, 1.25);
  const text = D ? N(.955, .25) : N(.225, 1.3), muted = D ? txFit(.76, nc * .7, nh, soft, 5.6, 1) : txFit(.5, nc * 1.1, nh, soft, 5.4, -1);
  const [ph, pc] = t.p, [sh, sc] = t.s, [ah, ac] = t.a, dark = [20, 15, 8], white = [255, 255, 255];
  let g1, g2, btn; if (t.ink && D) { g1 = txRgb(.84, ac, ah); g2 = txRgb(.7, ac * 1.15, ah - 8); btn = dark; } else if (obs) { g1 = [27, 24, 19]; g2 = [58, 47, 28]; btn = txRgb(.89, .08, ah); } else { g1 = txFit(.56, pc * 1.1, ph, white, 4.9, -1); g2 = txFit(.52, (t.b || t.s)[1] * 1.05, (t.b || t.s)[0], white, 4.9, -1); btn = white; }
  const pri = D ? g1 : txFit(.52, pc * 1.1, ph, soft, 5.1, -1), gold = D ? txRgb(.87, ac, ah) : txRgb(.8, ac, ah), h = (L, C, H) => txHex(txRgb(L, C, H)), rgba = (r, a) => `rgb(${r.join(" ")} / ${a})`;
  v["--bg-main"] = txHex(bg); v["--bg-card"] = txHex(card); v["--bg-soft"] = txHex(soft); v["--bg-sidebar"] = txHex(side); v["--text-main"] = txHex(text); v["--text-muted"] = txHex(muted); v["--border-color"] = txHex(D ? N(.34, 1.2) : N(.88, 1));
  v["--primary"] = txHex(pri); v["--primary-hover"] = txHex(D ? g2 : txFit(.45, pc, ph, soft, 6.4, -1)); v["--accent"] = txHex(gold); v["--accent-text"] = "#1b1305"; v["--sidebar-text"] = txHex(lightSide ? text : N(.95, .3)); v["--sidebar-muted"] = txHex(lightSide ? txFit(.5, nc, nh, side, 5.4, -1) : txFit(.76, nc * .8, nh, side, 6, 1));
  v["--nur-btn-text"] = txHex(btn); v["--ds-g1"] = txHex(g1); v["--ds-g2"] = txHex(g2); v["--sp-gold"] = gold.join(" "); v["--ds-cyan"] = txRgb(D ? .82 : .6, sc, sh).join(" "); v["--nur-glow"] = rgba(txRgb(.6, pc, ph), D ? .42 : .26); v["--nur-card-shadow"] = "var(--ds-e2)";
  // the hero is always a deep scene, so its white text stays readable in both modes
  const hl = D ? 0 : .035, [hh, hc] = t.n; v["--hero-bg"] = `radial-gradient(70% 120% at 0% 100%, ${rgba(txRgb(.5 + hl, sc, sh), .6)}, transparent 62%), radial-gradient(60% 110% at 100% 0%, ${rgba(txRgb(.47 + hl, pc, ph), .55)}, transparent 60%), linear-gradient(120deg, ${h(.29 + hl, hc * 1.7, hh)}, ${h(.2 + hl, hc * 1.5, hh)} 55%, ${h(.31 + hl, Math.max(hc, pc * .4), ph)})`;
  v["--tx-1"] = txHex(D ? txFit(.8, pc * .9, ph, soft, 6, 1) : pri); v["--tx-2"] = txHex(D ? txFit(.82, sc * .85, sh, soft, 6, 1) : txFit(.5, sc, sh, soft, 5.1, -1)); v["--tx-3"] = txHex(D ? txFit(.85, ac, ah, soft, 6, 1) : txFit(.5, ac, ah, soft, 5.1, -1));
  v["--tx-h"] = `linear-gradient(100deg, ${h(.88, pc * .8, ph)}, ${h(.86, sc * .8, sh)})`; v["--tx-w"] = txHex(N(D ? .24 : .9, 1.6)); v["--tx-w2"] = txHex(N(D ? .2 : .935, 1.4)); return v;
}
const txCss = (o) => Object.keys(o).map((k) => k + ":" + o[k]).join(";");
// personal accent: only the accent family moves; surfaces, text and the theme's material stay
function txAccentCss(hex) {
  const [, C, H] = txOk(hex), c = Math.min(.2, Math.max(.05, C)), w = [255, 255, 255], g1 = txHex(txFit(.56, c * 1.05, H, w, 4.9, -1)), g2 = txHex(txFit(.5, c, H + 14, w, 4.9, -1)), L = txHex(txFit(.5, c, H, [232, 236, 242], 5.1, -1)), gl = txRgb(.6, c, H).join(" ");
  const sel = (m) => `:root:root:root[data-theme="${m}"]`, base = `${txScale(H, c)};--nur-btn-text:#fff;--ds-g1:${g1};--ds-g2:${g2};--nur-glow:rgb(${gl} / .4);--tx-h:linear-gradient(100deg,${txHex(txRgb(.88, c * .8, H))},${txHex(txRgb(.85, c * .8, H + 30))})`;
  return `${sel("dark")}{${base};--primary:${g1};--primary-hover:${g2};--tx-1:${txHex(txFit(.8, c * .9, H, [48, 52, 66], 6, 1))}}${sel("light")}{${base};--primary:${L};--primary-hover:${txHex(txFit(.44, c, H, [232, 236, 242], 6.2, -1))};--tx-1:${L}}`;
}
