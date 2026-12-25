// ============================================================================
// NUR45 SEASONAL THEMES — optional visual skins + Theme Gallery
// Saves only the chosen theme name in localStorage ("nur45_season").
// ============================================================================
const NUR_SEASONS = {
  original: { name: "NUR45 الأصلي", desc: "هوية الدفعة الرسمية: أزرق طبي، أبيض، ولمسات بيج من الشعار.", icon: "fa-feather",
    thumb: { sb: "#0B1626", bg: "#08101B", hero: "linear-gradient(135deg,#10263F,#16304D)", row: "#172539", acc: "#86ADD8" } },
  winter: { name: "الشتاء", desc: "أزرق جليدي وأبيض ثلجي، ثلج يتساقط بلطف، وزجاج مثلّج.", icon: "fa-snowflake",
    thumb: { sb: "#0D1A28", bg: "#0A1420", hero: "linear-gradient(135deg,#1D3D5B,#27506F)", row: "#182C40", acc: "#AFD3EC" } }
};
const nurSeasonState = { saved: "original", previewing: null, fxRaf: 0, motion: true };
try {
  const s = localStorage.getItem("nur45_season");
  if (NUR_SEASONS[s]) nurSeasonState.saved = s;
  nurSeasonState.motion = localStorage.getItem("nur45_season_motion") !== "off";
} catch (e) {}

function nurReducedMotion() {
  return !nurSeasonState.motion || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
}
function nurCurrentSeason() { return nurSeasonState.previewing || nurSeasonState.saved; }

function nurApplySeason(key, animate) {
  if (!NUR_SEASONS[key]) key = "original";
  const html = document.documentElement;
  if (animate && !nurReducedMotion()) {
    const wipe = document.getElementById("nur-wipe");
    if (wipe) {
      const c = NUR_SEASONS[key].thumb;
      wipe.style.background = `radial-gradient(circle at 50% 30%, ${c.acc}55, ${c.bg}aa 70%)`;
      wipe.classList.remove("go"); void wipe.offsetWidth; wipe.classList.add("go");
    }
    html.classList.add("nur-switching");
    clearTimeout(nurApplySeason._t);
    nurApplySeason._t = setTimeout(() => html.classList.remove("nur-switching"), 900);
  }
  if (key === "original") html.removeAttribute("data-season");
  else html.setAttribute("data-season", key);
  nurStartFx(key);
}

// ---- effects ---------------------------------------------------------------
function nurLanternSVG(h) {
  return `<svg viewBox="0 0 40 ${h}" width="34" height="${Math.round(h * 0.85)}" aria-hidden="true">
    <line x1="20" y1="0" x2="20" y2="${h - 62}" stroke="#D4AC54" stroke-opacity=".7" stroke-width="1.2"/>
    <g transform="translate(0 ${h - 64})">
      <path d="M14 2h12l-2 6h-8z" fill="#B8892E"/>
      <path d="M10 8h20l4 10v22l-4 10H10l-4-10V18z" fill="#2A1F0A" stroke="#D4AC54" stroke-width="1.6"/>
      <path class="glow" d="M12 14h16l3 6v18l-3 6H12l-3-6V20z" fill="#FFD27A" fill-opacity=".85"/>
      <path d="M20 14v30M12 24h16M12 34h16" stroke="#B8892E" stroke-width="1.2"/>
      <path d="M14 50h12l-3 6h-6z" fill="#B8892E"/>
      <circle cx="20" cy="60" r="2.2" fill="#D4AC54"/>
    </g>
  </svg>`;
}
// lanterns hang inside the home hero only (decoration, never over text or buttons)
function nurDecorHero() {
  const hero = document.querySelector('#main-content .sirb-hero-badge');
  if (!hero) return;
  let d = hero.querySelector(".nur-hero-fx");
  if (nurCurrentSeason() !== "ramadan") { if (d) d.remove(); return; }
  if (d) return;
  d = document.createElement("div");
  d.className = "nur-hero-fx";
  d.setAttribute("aria-hidden", "true");
  d.innerHTML = [["-54px", 96], ["calc(100% + 20px)", 120]].map(([x, h], i) =>
    `<div class="nur-lantern" style="left:${x};animation-delay:-${i * 1.4}s;animation-duration:${4.4 + i * 0.7}s">${nurLanternSVG(h)}</div>`).join("");
  if (nurReducedMotion()) d.querySelectorAll(".nur-lantern").forEach((l) => (l.style.animation = "none"));
  hero.appendChild(d);
}
function nurStartFx(key) {
  const fx = document.getElementById("nur-fx");
  if (!fx) return;
  cancelAnimationFrame(nurSeasonState.fxRaf);
  fx.innerHTML = "";
  const old = document.querySelector(".nur-hero-fx");
  if (old) old.remove();
  nurDecorHero();
  if (key === "winter") {
    const cv = document.createElement("canvas");
    fx.appendChild(cv);
    const ctx = cv.getContext("2d");
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);
    let W = 0, H = 0, flakes = [];
    const resize = () => {
      W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(90, W / 14));
      flakes = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, r: 0.8 + Math.random() * 2.4, s: 0.25 + Math.random() * 0.7, d: Math.random() * Math.PI * 2, o: 0.35 + Math.random() * 0.5 }));
    };
    resize();
    const still = nurReducedMotion();
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      for (const f of flakes) {
        if (!still) { f.y += f.s; f.d += 0.01; f.x += Math.sin(f.d) * 0.35; if (f.y > H + 4) { f.y = -4; f.x = Math.random() * W; } }
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${still ? f.o * 0.5 : f.o})`; ctx.fill();
      }
      if (!still && !document.hidden && document.documentElement.getAttribute("data-season") === "winter") nurSeasonState.fxRaf = requestAnimationFrame(draw);
    };
    draw();
    cv._resize = resize;
  }
}
window.addEventListener("resize", () => {
  clearTimeout(nurStartFx._r);
  nurStartFx._r = setTimeout(() => nurStartFx(nurCurrentSeason()), 250);
});
document.addEventListener("visibilitychange", () => { if (!document.hidden) nurStartFx(nurCurrentSeason()); });

// ---- gallery -----------------------------------------------------------------
function nurThumbHTML(key) {
  const t = NUR_SEASONS[key].thumb;
  const deco = key === "ramadan"
    ? `<svg viewBox="0 0 100 100" style="position:absolute;top:5px;left:8px;width:24px;height:24px"><path d="M62 12a40 40 0 1 0 26 66A34 34 0 1 1 62 12z" fill="#F2D28A"/></svg>
       <svg viewBox="0 0 40 70" style="position:absolute;top:0;right:12px;width:12px;height:28px"><line x1="20" y1="0" x2="20" y2="20" stroke="#D4AC54"/><path d="M10 20h20l4 10v22l-4 10H10l-4-10V30z" fill="#FFD27A" stroke="#D4AC54" stroke-width="2"/></svg>`
    : key === "winter"
    ? `<svg viewBox="0 0 100 100" style="position:absolute;top:6px;left:8px;width:22px;height:22px;opacity:.8"><g stroke="#fff" stroke-width="6" stroke-linecap="round"><path d="M50 8v84M13.6 29l72.8 42M13.6 71l72.8-42"/></g></svg>
       <span style="position:absolute;inset:0;background:radial-gradient(2px 2px at 30% 30%,#fff,transparent),radial-gradient(1.5px 1.5px at 70% 60%,#fff,transparent),radial-gradient(2px 2px at 50% 80%,#fff,transparent),radial-gradient(1.5px 1.5px at 85% 25%,#fff,transparent)"></span>`
    : `<span style="position:absolute;inset:0;background:radial-gradient(60% 70% at 15% -10%,rgba(255,255,255,.18),transparent 60%)"></span>`;
  return `<div class="nur-thumb" style="background:${t.bg}">
      <div class="mn"><div class="hero" style="background:${t.hero}">${deco}</div>
        <div class="row" style="background:${t.row}"></div><div class="row s" style="background:${t.row}"></div>
        <div style="display:flex;gap:5px"><span style="width:36px;height:12px;border-radius:5px;background:${t.acc}"></span><span style="width:22px;height:12px;border-radius:5px;background:${t.row}"></span></div></div>
      <div class="sb" style="background:${t.sb};padding:8px 6px;display:flex;flex-direction:column;gap:5px">
        <span style="height:8px;border-radius:4px;background:${t.acc};opacity:.9"></span><span style="height:6px;border-radius:4px;background:${t.row}"></span><span style="height:6px;border-radius:4px;background:${t.row}"></span><span style="height:6px;border-radius:4px;background:${t.row}"></span>
      </div>
    </div>`;
}
function nurRenderGallery() {
  const box = document.getElementById("nur-theme-list");
  if (!box) return;
  const cur = nurCurrentSeason();
  box.innerHTML = Object.keys(NUR_SEASONS).map((k) => {
    const s = NUR_SEASONS[k], on = nurSeasonState.saved === k;
    return `
      <div class="nur-theme-card bg-soft border border-theme rounded-3xl p-3 space-y-3 ${on ? "is-on" : ""}">
        ${nurThumbHTML(k)}
        <div class="px-1">
          <div class="flex items-center justify-between gap-2">
            <h4 class="font-black text-sm flex items-center gap-2"><i class="fa-solid ${s.icon} text-emerald-400"></i>${s.name}</h4>
            ${on ? '<span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-black">مفعّل</span>' : k === "original" ? '<span class="px-2 py-0.5 rounded-full bg-soft border border-theme text-muted text-[10px] font-black">الافتراضي</span>' : ""}
          </div>
          <p class="text-[11px] text-muted leading-5 mt-1">${s.desc}</p>
        </div>
        <div class="grid grid-cols-2 gap-2">
          <button onclick="nurPreviewSeason('${k}')" class="py-2.5 rounded-xl bg-card border border-theme text-xs font-extrabold hover:border-emerald-500/60 transition"><i class="fa-regular fa-eye ml-1"></i> معاينة</button>
          <button onclick="nurSetSeason('${k}')" class="btn-primary justify-center text-xs py-2.5" ${on ? "disabled style='opacity:.6'" : ""}><i class="fa-solid fa-check"></i> ${on ? "مطبّق" : "تطبيق"}</button>
        </div>
      </div>`;
  }).join("");
  const mt = document.getElementById("nur-motion-toggle");
  if (mt) mt.checked = nurSeasonState.motion;
}
function nurOpenThemes() {
  nurEndPreview(false);
  nurRenderGallery();
  openModal("nur-theme-modal");
}
function nurSetSeason(key) {
  nurSeasonState.saved = NUR_SEASONS[key] ? key : "original";
  nurSeasonState.previewing = null;
  try { localStorage.setItem("nur45_season", nurSeasonState.saved); } catch (e) {}
  nurApplySeason(nurSeasonState.saved, true);
  const bar = document.getElementById("nur-preview-bar");
  if (bar) bar.classList.add("hidden");
  nurRenderGallery();
  if (typeof showToast === "function") showToast("تم تطبيق ثيم " + NUR_SEASONS[nurSeasonState.saved].name, "success");
}
function nurPreviewSeason(key) {
  closeModal("nur-theme-modal");
  nurSeasonState.previewing = key;
  nurApplySeason(key, true);
  const bar = document.getElementById("nur-preview-bar");
  if (bar) {
    document.getElementById("nur-preview-name").textContent = NUR_SEASONS[key].name;
    bar.classList.remove("hidden");
  }
}
function nurEndPreview(reopen) {
  if (!nurSeasonState.previewing) return;
  nurSeasonState.previewing = null;
  nurApplySeason(nurSeasonState.saved, true);
  const bar = document.getElementById("nur-preview-bar");
  if (bar) bar.classList.add("hidden");
  if (reopen) { nurRenderGallery(); openModal("nur-theme-modal"); }
}
function nurToggleMotion(on) {
  nurSeasonState.motion = !!on;
  try { localStorage.setItem("nur45_season_motion", on ? "on" : "off"); } catch (e) {}
  nurStartFx(nurCurrentSeason());
}
window.addEventListener("DOMContentLoaded", () => {
  nurApplySeason(nurSeasonState.saved, false);
  const main = document.getElementById("main-content");
  if (main && window.MutationObserver) new MutationObserver(() => nurDecorHero()).observe(main, { childList: true });
});
window.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeModal("nur-theme-modal"); } });
