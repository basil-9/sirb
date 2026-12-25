// ============================================================================
// SIRB Custom Upgrades Module
// 1) Sidebar Logout button (bottom-right above user profile card)
// 2) "تخصيص الرئيسية" under "مساحتي" (toggle & reorder Home page elements)
// 3) Redesigned Goals number steppers in "أهدافي وملاحظاتي"
// 4) Remove "مكتبتي" & "الإعدادات" from navigation
// 5) Move "مخطط المذاكرة" completely inside "أهدافي وملاحظاتي" + Personal Notes
// 6) Exact Glen Orrin Dithered Pixel-Art Weather Card inside "يومك الحين"
// ============================================================================
(function sirbUpgradesInit() {
  if (typeof AR_SEC === "undefined" || typeof NV_BY === "undefined") return;

  // ---------- 0. Add bilingual translations for new UI strings ----------
  try {
    if (typeof SP_I18N_DICT === "object" && SP_I18N_DICT) {
      Object.assign(SP_I18N_DICT, {
        "أهدافي وملاحظاتي": "Goals & Notes",
        "تخصيص الرئيسية": "Customize Home",
        "تخصيص الصفحة الرئيسية": "Customize Home Page",
        "اختر العناصر اللي تبيها تظهر في صفحتك الرئيسية ورتّبها بالترتيب اللي يريحك.": "Choose which widgets appear on your Home page and reorder them as you like.",
        "معاينة الرئيسية": "Preview Home",
        "إعادة الافتراضي": "Reset Default",
        "بطاقة الترحيب والجاهزية": "Welcome & Readiness Card",
        "بطاقات الوصول السريع": "Quick Access Cards",
        "متابعة آخر مذاكرة": "Continue Last Study",
        "الجدول الأسبوعي للشعبة": "Weekly Section Schedule",
        "المطلوب منك ويومك الحين": "Priorities & Your Day Now",
        "اختصاراتك السريعة": "Your Shortcuts",
        "مساحتك التفاعلية السريعة": "Interactive Bento Hub",
        "آخر نشاط دراسي والتصويتات": "Recent Activity & Polls",
        "ظاهر في الرئيسية": "Visible on Home",
        "مخفي": "Hidden",
        "ملاحظاتي السريعة": "My Quick Notes",
        "إضافة ملاحظة": "Add Note",
        "ما أضفت ملاحظات سريعة بعد.": "No quick notes added yet."
      });
    }
  } catch (e) {}

  // ---------- 1. Navigation & Section Structure Updates ----------
  try {
    if (typeof NV_P === "object" && NV_P && !NV_P.sliders) {
      NV_P.sliders = '<path d="M4 6h16M4 12h16M4 18h16"/><circle class="f" cx="9" cy="6" r="2.2"/><circle cx="9" cy="6" r="2.2"/><circle class="f" cx="15" cy="12" r="2.2"/><circle cx="15" cy="12" r="2.2"/><circle class="f" cx="11" cy="18" r="2.2"/><circle cx="11" cy="18" r="2.2"/>';
    }

    if (NV_BY["hub:goals"]) {
      NV_BY["hub:goals"].l = "أهدافي وملاحظاتي";
      NV_BY["hub:goals"].w = "اهداف ملاحظات مخطط المذاكرة اسبوعية goals notes planner";
    }

    if (NV_BY["hub:planner"]) {
      NV_BY["hub:planner"].in = 1;
      NV_BY["hub:planner"].l = "أهدافي وملاحظاتي";
      NV_BY["hub:planner"].go = () => { ui.spHubTab = "goals"; navigateTo("sp-hub"); };
    }
    if (NV_BY["hub:library"]) NV_BY["hub:library"].in = 1;
    if (NV_BY["settings"]) NV_BY["settings"].in = 1;

    if (!NV_BY["home-layout"]) {
      const entry = {
        k: "home-layout",
        l: "تخصيص الرئيسية",
        ic: "sliders",
        p: "home-layout",
        w: "ترتيب تخصيص الرئيسية عناصر واجهة home layout customize widgets",
        go: () => navigateTo("home-layout")
      };
      NV_MAP.push(entry);
      NV_BY["home-layout"] = entry;
    }

    const calSec = AR_SEC.find((s) => s.k === "cal");
    if (calSec) calSec.s = calSec.s.filter((k) => k !== "hub:planner");

    const toolsSec = AR_SEC.find((s) => s.k === "tools");
    if (toolsSec) toolsSec.s = toolsSec.s.filter((k) => k !== "hub:library");

    const meSec = AR_SEC.find((s) => s.k === "me");
    if (meSec) {
      meSec.s = meSec.s.filter((k) => k !== "settings" && k !== "hub:library");
      if (!meSec.s.includes("home-layout")) meSec.s.push("home-layout");
    }

    if (Array.isArray(HM_TOOLS)) {
      for (let i = HM_TOOLS.length - 1; i >= 0; i--) {
        if (HM_TOOLS[i] === "hub:library" || HM_TOOLS[i] === "hub:planner" || HM_TOOLS[i] === "settings") {
          HM_TOOLS.splice(i, 1);
        }
      }
    }

    if (typeof GM_TABS !== "undefined" && Array.isArray(GM_TABS)) {
      for (let i = GM_TABS.length - 1; i >= 0; i--) {
        const key = GM_TABS[i][0];
        if (key === "planner" || key === "library") GM_TABS.splice(i, 1);
        else if (key === "goals") GM_TABS[i][1] = "أهدافي وملاحظاتي";
      }
    }
    if (typeof GM_ALIAS !== "undefined") {
      GM_ALIAS.planner = "goals";
      GM_ALIAS.library = "goals";
    }
  } catch (e) {
    console.warn("sirb-upgrades nav", e);
  }

  // ---------- 2. Personal Quick Notes + Course Notes inside "أهدافي وملاحظاتي" ----------
  const notesStorageKey = () => "sirb_personal_notes_v1_" + (typeof spUid === "function" ? spUid() : "guest");

  function getPersonalNotes() {
    try { return JSON.parse(localStorage.getItem(notesStorageKey()) || "[]"); } catch (e) { return []; }
  }
  function savePersonalNotes(list) {
    try { localStorage.setItem(notesStorageKey(), JSON.stringify(list)); } catch (e) {}
  }

  window.sirbAddQuickNote = function (ev) {
    ev.preventDefault();
    const ta = document.getElementById("sirb-quick-note-input");
    const txt = ((ta && ta.value) || "").trim();
    if (!txt) {
      if (typeof showToast === "function") showToast("اكتب نص الملاحظة أولاً", "error");
      return;
    }
    const list = getPersonalNotes();
    list.unshift({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), text: txt, at: Date.now() });
    savePersonalNotes(list.slice(0, 80));
    if (ta) ta.value = "";
    if (typeof showToast === "function") showToast("تم حفظ الملاحظة", "success");
    renderCurrentPage();
  };

  window.sirbDelQuickNote = function (id) {
    savePersonalNotes(getPersonalNotes().filter((n) => n.id !== id));
    renderCurrentPage();
  };

  function sirbNotesSectionHTML() {
    const quick = getPersonalNotes();
    const courseNotes = typeof spNotes === "function" ? Object.entries(spNotes()) : [];
    const courses = (typeof shared !== "undefined" && Array.isArray(shared.courses)) ? shared.courses : [];
    const esc = typeof spEsc === "function"
      ? spEsc
      : (s) => String(s || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

    const validCourseNotes = courseNotes.filter(([cid, n]) => n && String(n.t || "").trim() && courses.some((x) => x.id === cid));

    return `
      <section class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div class="lg:col-span-7 bg-card border border-theme rounded-3xl p-5 space-y-4">
          <h3 class="font-black text-base flex items-center gap-2">
            <i class="fa-solid fa-note-sticky text-amber-400"></i> ملاحظاتي السريعة
          </h3>
          <form onsubmit="sirbAddQuickNote(event)" class="space-y-2.5">
            <textarea id="sirb-quick-note-input" rows="2" class="sirb-input text-xs" placeholder="اكتب ملاحظة سريعة، فكرة للمذاكرة، أو نقطة تبي ترجع لها..."></textarea>
            <button type="submit" class="btn-primary text-xs py-2 px-4">
              <i class="fa-solid fa-plus"></i> إضافة ملاحظة
            </button>
          </form>
          <div class="space-y-2">
            ${quick.length ? quick.map((n) => `
              <div class="sirb-note-card">
                <div class="min-w-0 flex-1">
                  <p class="text-xs font-bold leading-6 whitespace-pre-wrap break-words" data-i18n-skip>${esc(n.text)}</p>
                  <span class="text-[10px] text-muted">${new Date(n.at).toLocaleDateString("ar-SA", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
                </div>
                <button type="button" onclick="sirbDelQuickNote('${esc(n.id)}')" class="w-8 h-8 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0 transition" aria-label="حذف الملاحظة">
                  <i class="fa-solid fa-trash text-xs"></i>
                </button>
              </div>
            `).join("") : '<p class="text-xs text-muted">ما أضفت ملاحظات سريعة بعد.</p>'}
          </div>
        </div>
        <div class="lg:col-span-5 bg-card border border-theme rounded-3xl p-5 space-y-3">
          <h3 class="font-black text-base flex items-center gap-2">
            <i class="fa-solid fa-book-open text-sky-400"></i> ملاحظاتي على المقررات
          </h3>
          ${validCourseNotes.length ? validCourseNotes.map(([cid, n]) => {
            const c = courses.find((x) => x.id === cid);
            return `
              <button type="button" onclick="navigateTo('courses',${JSON.stringify(cid).replace(/"/g, "&quot;")})" class="sp-ev w-full text-right">
                <span class="sp-ev-ic" style="--c:rgb(var(--sp-gold))"><i class="fa-solid fa-book"></i></span>
                <span class="flex-1 min-w-0">
                  <span class="block text-xs font-black" data-i18n-skip>${esc(c.code)} — ${esc(c.name)}</span>
                  <span class="block text-[11px] text-muted truncate" data-i18n-skip>${esc(String(n.t).slice(0, 95))}</span>
                </span>
              </button>`;
          }).join("") : '<p class="text-xs text-muted">أي ملاحظة تكتبها أسفل صفحة أي مقرر بتظهر لك هنا تلقائياً.</p>'}
        </div>
      </section>`;
  }

  // ---------- 3. Goals Stepper + Merge Study Planner inside "أهدافي وملاحظاتي" ----------
  window.sirbStepGoal = function (id, delta, min, max) {
    const el = document.getElementById(id);
    if (!el) return;
    const cur = parseInt(el.value, 10) || 0;
    const next = Math.min(max, Math.max(min, cur + delta));
    el.value = next;
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  };

  function enhanceGoalSteppers(main) {
    const specs = {
      "sp-gl-min":      { step: 15, min: 15, max: 3000 },
      "sp-gl-sessions": { step: 1,  min: 1,  max: 100  },
      "sp-gl-plan":     { step: 1,  min: 0,  max: 100  },
      "sp-gl-days":     { step: 1,  min: 1,  max: 7    }
    };
    Object.entries(specs).forEach(([id, cfg]) => {
      const inp = main.querySelector("#" + id);
      if (!inp || inp.closest(".sirb-stepper")) return;
      inp.min = String(cfg.min);
      inp.max = String(cfg.max);
      inp.step = String(cfg.step);

      const wrap = document.createElement("div");
      wrap.className = "sirb-stepper";

      const minus = document.createElement("button");
      minus.type = "button";
      minus.className = "sirb-step-btn";
      minus.textContent = "−";
      minus.setAttribute("aria-label", "إنقاص");
      minus.onclick = () => window.sirbStepGoal(id, -cfg.step, cfg.min, cfg.max);

      const plus = document.createElement("button");
      plus.type = "button";
      plus.className = "sirb-step-btn";
      plus.textContent = "+";
      plus.setAttribute("aria-label", "زيادة");
      plus.onclick = () => window.sirbStepGoal(id, cfg.step, cfg.min, cfg.max);

      inp.parentNode.insertBefore(wrap, inp);
      wrap.append(minus, inp, plus);
    });
  }

  if (typeof spGoalsHTML === "function") {
    const origGoalsHTML = spGoalsHTML;
    spGoalsHTML = function () {
      const goalsPart = origGoalsHTML.apply(this, arguments);
      const plannerPart = typeof spPlannerHTML === "function"
        ? `<div class="pt-2 space-y-4">
             <div class="flex items-center gap-2 px-1">
               <i class="fa-solid fa-calendar-check text-emerald-400"></i>
               <h2 class="font-black text-base">مخطط المذاكرة</h2>
             </div>
             ${spPlannerHTML()}
           </div>`
        : "";
      return goalsPart + plannerPart + sirbNotesSectionHTML();
    };
  }

  // ---------- 4. Home Page Customizer ("تخصيص الرئيسية" under "مساحتي") ----------
  const HOME_WIDGETS_META = [
    { id: "hero",     title: "بطاقة الترحيب والجاهزية",      ic: "fa-star" },
    { id: "quick",    title: "بطاقات الوصول السريع",          ic: "fa-table-cells-large" },
    { id: "continue", title: "متابعة آخر مذاكرة",             ic: "fa-play" },
    { id: "schedule", title: "الجدول الأسبوعي للشعبة",        ic: "fa-calendar-week" },
    { id: "day",      title: "المطلوب منك ويومك الحين",       ic: "fa-sun" },
    { id: "tools",    title: "اختصاراتك السريعة",             ic: "fa-bolt" },
    { id: "bento",    title: "مساحتك التفاعلية السريعة",      ic: "fa-cubes" },
    { id: "bottom",   title: "آخر نشاط دراسي والتصويتات",     ic: "fa-chart-line" }
  ];

  const homeLayoutKey = () => "sirb_home_layout_v1_" + (typeof spUid === "function" ? spUid() : "guest");

  function getHomeLayoutConfig() {
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(homeLayoutKey()) || "null"); } catch (e) {}
    if (!Array.isArray(saved)) {
      return HOME_WIDGETS_META.map((m) => ({ id: m.id, visible: true }));
    }
    const validIds = new Set(HOME_WIDGETS_META.map((m) => m.id));
    const merged = saved
      .filter((x) => x && validIds.has(x.id))
      .map((x) => ({ id: x.id, visible: x.visible !== false }));
    HOME_WIDGETS_META.forEach((m) => {
      if (!merged.some((x) => x.id === m.id)) merged.push({ id: m.id, visible: true });
    });
    return merged;
  }

  function saveHomeLayoutConfig(cfg) {
    try { localStorage.setItem(homeLayoutKey(), JSON.stringify(cfg)); } catch (e) {}
  }

  function tagHomeWidgets(main) {
    [...main.children].forEach((el) => {
      if (el.dataset.sirbHw) return;
      if (el.classList.contains("hm-hero") || el.matches('section[style*="--hero-bg"]')) el.dataset.sirbHw = "hero";
      else if (el.classList.contains("hm-quick")) el.dataset.sirbHw = "quick";
      else if (el.classList.contains("nur-continue")) el.dataset.sirbHw = "continue";
      else if (el.classList.contains("hm-day")) el.dataset.sirbHw = "day";
      else if (el.classList.contains("hm-tools")) el.dataset.sirbHw = "tools";
      else if (el.classList.contains("hm-last")) el.dataset.sirbHw = "bottom";
      else if (el.querySelector('button[onclick^="selectWeekDay"]')) el.dataset.sirbHw = "schedule";
      else if (el.querySelector("[data-sb-wallet], [data-sb-hold], .sb-bento")) el.dataset.sirbHw = "bento";
    });
  }

  let layoutBusy = false;

  function applyHomeLayout(main) {
    if (!main || ui.page !== "home" || layoutBusy) return;
    layoutBusy = true;
    try {
      tagHomeWidgets(main);
      const cfg = getHomeLayoutConfig();
      const byId = new Map();
      [...main.children].forEach((el) => {
        const id = el.dataset.sirbHw;
        if (id && !byId.has(id)) byId.set(id, el);
      });
      const desired = [];
      const visibleOrder = [];
      cfg.forEach((item) => {
        const el = byId.get(item.id);
        if (!el) return;
        const targetDisp = item.visible ? "" : "none";
        if (el.style.display !== targetDisp) el.style.display = targetDisp;
        desired.push(el);
        if (item.visible) visibleOrder.push(item.id);
      });
      const desiredSet = new Set(desired);
      const currentOrder = [...main.children].filter((el) => desiredSet.has(el));
      const needsReorder = desired.some((el, i) => currentOrder[i] !== el);
      if (needsReorder) {
        const frag = document.createDocumentFragment();
        desired.forEach((el) => frag.appendChild(el));
        main.appendChild(frag);
      }
      const quickEl = byId.get("quick");
      if (quickEl) {
        const heroIdx = visibleOrder.indexOf("hero");
        const quickIdx = visibleOrder.indexOf("quick");
        const attachedToHero = heroIdx !== -1 && quickIdx === heroIdx + 1;
        quickEl.classList.toggle("sirb-hw-detached", !attachedToHero);
      }
    } finally {
      layoutBusy = false;
    }
  }

  window.sirbToggleHomeWidget = function (id, visible) {
    const cfg = getHomeLayoutConfig().map((x) => (x.id === id ? { ...x, visible } : x));
    saveHomeLayoutConfig(cfg);
    renderCurrentPage();
  };

  window.sirbMoveHomeWidget = function (idx, dir) {
    const cfg = getHomeLayoutConfig();
    const target = idx + dir;
    if (target < 0 || target >= cfg.length) return;
    [cfg[idx], cfg[target]] = [cfg[target], cfg[idx]];
    saveHomeLayoutConfig(cfg);
    renderCurrentPage();
  };

  window.sirbResetHomeLayout = function () {
    try { localStorage.removeItem(homeLayoutKey()); } catch (e) {}
    if (typeof showToast === "function") showToast("تم استعادة الترتيب الافتراضي للرئيسية", "success");
    renderCurrentPage();
  };

  function sirbHomeLayoutHTML() {
    const cfg = getHomeLayoutConfig();
    const metaMap = new Map(HOME_WIDGETS_META.map((m) => [m.id, m]));
    return `
      <section class="bg-card border border-theme rounded-3xl p-5 lg:p-6 space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="font-black text-lg flex items-center gap-2">
              <i class="fa-solid fa-sliders text-sky-400"></i> تخصيص الصفحة الرئيسية
            </h2>
            <p class="text-xs text-muted mt-1">اختر العناصر اللي تبيها تظهر في صفحتك الرئيسية ورتّبها بالترتيب اللي يريحك.</p>
          </div>
          <div class="flex items-center gap-2">
            <button type="button" onclick="navigateTo('home')" class="btn-primary text-xs py-2 px-4">
              <i class="fa-solid fa-house"></i> معاينة الرئيسية
            </button>
            <button type="button" onclick="sirbResetHomeLayout()" class="px-3.5 py-2 rounded-xl bg-soft border border-theme text-xs font-extrabold hover:border-sky-400/60 transition">
              إعادة الافتراضي
            </button>
          </div>
        </div>
        <div class="space-y-2.5">
          ${cfg.map((item, idx) => {
            const m = metaMap.get(item.id) || { title: item.id, ic: "fa-cube" };
            return `
              <div class="sirb-hc-row ${item.visible ? "" : "is-off"}">
                <label class="flex items-center gap-3 cursor-pointer flex-1 min-w-0">
                  <input type="checkbox" ${item.visible ? "checked" : ""} onchange="sirbToggleHomeWidget('${item.id}', this.checked)" class="w-4 h-4 rounded accent-sky-500">
                  <span class="w-9 h-9 rounded-xl bg-card border border-theme flex items-center justify-center text-sky-400 shrink-0">
                    <i class="fa-solid ${m.ic}"></i>
                  </span>
                  <span class="min-w-0">
                    <b class="block text-sm font-extrabold">${m.title}</b>
                    <small class="text-[11px] text-muted">${item.visible ? "ظاهر في الرئيسية" : "مخفي"}</small>
                  </span>
                </label>
                <div class="flex items-center gap-1.5 shrink-0">
                  <button type="button" class="sirb-hc-mv" onclick="sirbMoveHomeWidget(${idx}, -1)" ${idx === 0 ? "disabled" : ""} aria-label="تحريك لأعلى">↑</button>
                  <button type="button" class="sirb-hc-mv" onclick="sirbMoveHomeWidget(${idx}, 1)" ${idx === cfg.length - 1 ? "disabled" : ""} aria-label="تحريك لأسفل">↓</button>
                </div>
              </div>`;
          }).join("")}
        </div>
      </section>`;
  }

  if (typeof SP_VIEWS !== "undefined") {
    SP_VIEWS["home-layout"] = { title: () => "تخصيص الرئيسية", html: sirbHomeLayoutHTML };
  }

  // ---------- 5. Sidebar Logout Button (right above user profile footer) ----------
  function ensureSidebarLogout() {
    const sb = document.getElementById("sidebar");
    if (!sb || !ui.currentUser) return;
    const foot = sb.querySelector(".nv-foot");
    if (!foot || sb.querySelector("#sirb-sb-logout")) return;
    const wrap = document.createElement("div");
    wrap.id = "sirb-sb-logout-wrap";
    wrap.innerHTML = `
      <button type="button" id="sirb-sb-logout" onclick="logoutUser()" title="تسجيل الخروج" aria-label="تسجيل الخروج">
        <i class="fa-solid fa-right-from-bracket"></i>
        <span>تسجيل الخروج</span>
      </button>`;
    foot.before(wrap);
  }

  // ---------- 6. Exact Glen Orrin Dithered Pixel-Art Weather Card ----------
  let daySceneRaf = 0;

  const BAYER4 = [
    [ 0,  8,  2, 10],
    [12,  4, 14,  6],
    [ 3, 11,  1,  9],
    [15,  7, 13,  5]
  ];

  // Chunky 7x10 retro pixel bitmap font for temperature digits
  const PX_DIGITS = {
    "0": [
      ".#####.",
      "#######",
      "##...##",
      "##...##",
      "##...##",
      "##...##",
      "##...##",
      "##...##",
      "#######",
      ".#####."
    ],
    "1": [
      "..###..",
      ".####..",
      "#####..",
      "...##..",
      "...##..",
      "...##..",
      "...##..",
      "...##..",
      "#######",
      "#######"
    ],
    "2": [
      ".#####.",
      "#######",
      "##...##",
      ".....##",
      "....##.",
      "..###..",
      ".##....",
      "##.....",
      "#######",
      "#######"
    ],
    "3": [
      ".#####.",
      "#######",
      ".....##",
      ".....##",
      "..####.",
      "..####.",
      ".....##",
      "##...##",
      "#######",
      ".#####."
    ],
    "4": [
      "....##.",
      "...###.",
      "..####.",
      ".##.##.",
      "##..##.",
      "#######",
      "#######",
      "....##.",
      "....##.",
      "....##."
    ],
    "5": [
      "#######",
      "#######",
      "##.....",
      "######.",
      "#######",
      ".....##",
      ".....##",
      "##...##",
      "#######",
      ".#####."
    ],
    "6": [
      ".#####.",
      "#######",
      "##.....",
      "######.",
      "#######",
      "##...##",
      "##...##",
      "##...##",
      "#######",
      ".#####."
    ],
    "7": [
      "#######",
      "#######",
      ".....##",
      "....##.",
      "...##..",
      "..##...",
      "..##...",
      "..##...",
      "..##...",
      "..##..."
    ],
    "8": [
      ".#####.",
      "#######",
      "##...##",
      "##...##",
      ".#####.",
      ".#####.",
      "##...##",
      "##...##",
      "#######",
      ".#####."
    ],
    "9": [
      ".#####.",
      "#######",
      "##...##",
      "##...##",
      "#######",
      ".######",
      ".....##",
      "##...##",
      "#######",
      ".#####."
    ]
  };

  const PX_DEG = [
    ".###.",
    "#####",
    "##.##",
    "#####",
    ".###."
  ];

  // Crisp pixel-art SVG handles matching the exact video thumbnails
  const KNOB_SVGS = {
    sun: `<svg viewBox="0 0 12 12" shape-rendering="crispEdges"><path fill="#fff6dc" d="M4 1h4v1h2v2h1v4h-1v2H8v1H4v-1H2V8H1V4h1V2h2z"/></svg>`,
    rain: `<svg viewBox="0 0 12 14" shape-rendering="crispEdges"><path fill="#142329" d="M5 0h2v2h1v2h1v2h1v4H9v2H7v1H5v-1H3v-2H2V6h1V4h1V2h1z"/><path fill="#eef0d4" d="M5 2h2v2h1v2h1v4H8v1H4v-1H3V6h1V4h1z"/></svg>`,
    night: `<svg viewBox="0 0 13 13" shape-rendering="crispEdges"><path fill="#fff0be" d="M4 1h3v1H5v1H4v5h1v1h3v1h1v1H4v-1H2V8H1V4h1V2h2z"/><rect x="8" y="3" width="1" height="1" fill="#fff0be"/><rect x="10" y="6" width="1" height="1" fill="#fff0be"/></svg>`
  };

  // Exact hourly temperatures matching Glen Orrin video frames
  const HOURLY_TEMP = [
    6, 6, 5, 5, 6,
    6, 7, 7, 8,
    10, 12, 13, 17, 16,
    15, 14, 13, 12,
    12, 11, 10,
    9, 8, 7
  ];

  const BAR_HEIGHTS = [
    18, 16, 15, 16, 18, 22, 28, 36, 48, 60, 74, 88,
    96, 98, 90, 78, 64, 52, 46, 40, 36, 34, 30, 26
  ];

  function mountDayScene(main) {
    if (daySceneRaf) { cancelAnimationFrame(daySceneRaf); daySceneRaf = 0; }
    const today = main.querySelector("[data-sp-today]");
    if (!today || today.querySelector(".sirb-day-widget")) return;

    const headerRow = today.firstElementChild;
    const box = document.createElement("div");
    box.className = "sirb-day-widget";
    box.setAttribute("data-i18n-skip", "");

    box.innerHTML = `
      <canvas class="sirb-day-canvas" width="160" height="166"></canvas>
      <div class="sirb-go-loc">
        <b>Glen Orrin</b>
        <small id="sirb-day-mood">Morning mist</small>
      </div>
      <div class="sirb-day-scrub" id="sirb-day-scrub" title="Drag to scrub time of day">
        <span class="sirb-day-float" id="sirb-day-float">7 am</span>
        <div class="sirb-day-bars" id="sirb-day-bars">
          ${BAR_HEIGHTS.map((h, i) => `<i data-h="${i}" style="height:${h}%"></i>`).join("")}
          <span class="sirb-day-knob" id="sirb-day-knob">${KNOB_SVGS.sun}</span>
        </div>
        <div class="sirb-day-axis"><span>12 am</span><span>6 am</span><span>Noon</span><span>6 pm</span></div>
      </div>`;

    if (headerRow) headerRow.after(box);
    else today.prepend(box);

    const canvas = box.querySelector("canvas");
    const ctx = canvas.getContext("2d");
    const scrub = box.querySelector("#sirb-day-scrub");
    const knob = box.querySelector("#sirb-day-knob");
    const floatLbl = box.querySelector("#sirb-day-float");
    const moodEl = box.querySelector("#sirb-day-mood");
    const bars = [...box.querySelectorAll("#sirb-day-bars i")];

    const W = canvas.width;   // 160
    const H = canvas.height;  // 166
    const HOR = 82;           // horizon line
    const GND = 124;          // solid dark foreground starts here

    let curHour = 7;
    let prevTempStr = String(HOURLY_TEMP[curHour]);
    let curTempStr = prevTempStr;
    let rollStart = 0;
    let rollDir = 1;
    let lastMoodKind = "";

    const MOODS = {
      dawn: {
        name: "Morning mist",
        kind: "sun",
        ground: [37, 38, 63],
        shadow: [41, 42, 64],
        digit: [250, 236, 206],
        sky: [[185, 75, 91], [202, 112, 108], [223, 148, 129], [248, 224, 188]],
        mtnLit: [[223, 148, 129], [202, 112, 108]],
        mtnDark: [[185, 75, 91], [119, 66, 80]],
        trees: [88, 50, 70],
        treesDark: [41, 42, 64],
        cabin: [248, 228, 198],
        roof: [52, 42, 66],
        win: [54, 42, 68],
        winLit: false,
        water: [[242, 178, 148], [204, 110, 106], [134, 68, 84], [48, 44, 68]],
        orb: [252, 240, 208],
        orbX: 26, orbY: 60, orbR: 11,
        bar: "#b94b5b", barHi: "#df7e8a",
        birds: true, clouds: "mist", rain: false, stars: false, snow: false, boat: true
      },
      sunny: {
        name: "Sunny",
        kind: "sun",
        ground: [18, 52, 66],
        shadow: [16, 46, 58],
        digit: [244, 240, 214],
        sky: [[32, 122, 160], [44, 134, 168], [95, 165, 178], [156, 208, 206]],
        mtnLit: [[154, 206, 204], [74, 144, 166]],
        mtnDark: [[40, 110, 140], [26, 72, 92]],
        trees: [24, 70, 88],
        treesDark: [18, 52, 66],
        cabin: [236, 234, 210],
        roof: [22, 62, 78],
        win: [24, 66, 82],
        winLit: false,
        water: [[126, 192, 196], [42, 130, 164], [28, 86, 110], [18, 52, 66]],
        orb: [248, 245, 224],
        orbX: 62, orbY: 26, orbR: 10,
        bar: "#2c84a8", barHi: "#64b2c4",
        birds: false, clouds: "cumulus", rain: false, stars: false, snow: true, boat: true
      },
      rain: {
        name: "Heavy rain",
        kind: "rain",
        ground: [20, 35, 41],
        shadow: [14, 26, 30],
        digit: [228, 230, 202],
        sky: [[30, 51, 58], [45, 68, 72], [70, 96, 98], [116, 140, 136]],
        mtnLit: [[96, 122, 120], [64, 88, 90]],
        mtnDark: [[45, 68, 72], [28, 46, 52]],
        trees: [26, 44, 50],
        treesDark: [18, 32, 38],
        cabin: [186, 198, 192],
        roof: [26, 42, 48],
        win: [242, 220, 148],
        winLit: true,
        water: [[128, 150, 146], [84, 110, 108], [48, 70, 74], [22, 38, 44]],
        orb: [216, 228, 222],
        orbX: 62, orbY: 28, orbR: 0,
        bar: "#68827f", barHi: "#9ab0aa",
        birds: false, clouds: "storm", rain: true, stars: false, snow: false, boat: false
      },
      sunset: {
        name: "Sunset 8:02 pm",
        kind: "sun",
        ground: [35, 17, 23],
        shadow: [28, 12, 16],
        digit: [248, 224, 154],
        sky: [[161, 51, 45], [188, 86, 54], [218, 138, 82], [244, 202, 130]],
        mtnLit: [[212, 128, 76], [156, 60, 44]],
        mtnDark: [[105, 43, 40], [58, 24, 28]],
        trees: [56, 24, 28],
        treesDark: [35, 17, 23],
        cabin: [142, 62, 46],
        roof: [42, 18, 24],
        win: [252, 224, 134],
        winLit: true,
        water: [[236, 162, 92], [176, 78, 52], [96, 38, 38], [38, 18, 24]],
        orb: [250, 226, 156],
        orbX: 96, orbY: 61, orbR: 12,
        bar: "#cc6f3a", barHi: "#ebb16e",
        birds: true, clouds: "sunset", rain: false, stars: false, snow: false, boat: true
      },
      night: {
        name: "Clear night",
        kind: "night",
        ground: [10, 18, 34],
        shadow: [6, 12, 24],
        digit: [240, 230, 184],
        sky: [[12, 23, 42], [18, 34, 58], [26, 48, 78], [42, 70, 102]],
        mtnLit: [[46, 74, 104], [28, 50, 78]],
        mtnDark: [[20, 38, 62], [12, 24, 44]],
        trees: [14, 26, 46],
        treesDark: [10, 18, 34],
        cabin: [34, 54, 82],
        roof: [12, 22, 40],
        win: [248, 224, 146],
        winLit: true,
        water: [[44, 72, 102], [24, 44, 70], [16, 30, 52], [10, 18, 34]],
        orb: [244, 236, 194],
        orbX: 46, orbY: 38, orbR: 9,
        bar: "#426a8c", barHi: "#6c96b4",
        birds: false, clouds: "none", rain: false, stars: true, snow: false, boat: false
      }
    };

    function getMood(h) {
      if (h >= 5 && h <= 8) return MOODS.dawn;
      if (h >= 9 && h <= 13) return MOODS.sunny;
      if (h >= 14 && h <= 17) return MOODS.rain;
      if (h >= 18 && h <= 20) return MOODS.sunset;
      return MOODS.night;
    }

    function fmt12(h) {
      if (h === 0) return "12 am";
      if (h === 12) return "Noon";
      return h < 12 ? h + " am" : (h - 12) + " pm";
    }

    // Precompute Glen Orrin mountain silhouette
    const mtn1 = new Int16Array(W);
    const mtn2 = new Int16Array(W);
    for (let x = 0; x < W; x++) {
      const mainPeak = Math.max(0, 44 - Math.abs(x - 58) * 1.12);
      const leftSh = Math.max(0, 24 - Math.abs(x - 36) * 0.85);
      const rightSh = Math.max(0, 26 - Math.abs(x - 82) * 0.72);
      const crag = Math.sin(x * 0.22) * 2.2 + Math.cos(x * 0.48) * 1.1;
      mtn1[x] = Math.max(4, Math.round(Math.max(mainPeak, leftSh, rightSh) + crag + 4));
      mtn2[x] = Math.max(3, Math.round(8 + Math.sin(x * 0.08 + 1.1) * 4 + (x > 96 ? 4 : 0)));
    }

    // Raindrops & ripples
    const drops = Array.from({ length: 48 }, (_, i) => ({
      x: (i * 31) % W,
      y: (i * 19) % HOR,
      sp: 1.5 + (i % 3) * 0.6
    }));
    const ripples = Array.from({ length: 10 }, (_, i) => ({
      x: 16 + ((i * 29) % (W - 32)),
      y: HOR + 7 + ((i * 13) % (GND - HOR - 12)),
      r: (i * 3) % 16
    }));

    // Foreground reed heights (left & right clusters framing the lake)
    const reeds = [];
    for (let x = 0; x < W; x += 2) {
      const leftW = x < 54 ? (1 - x / 54) : 0;
      const rightW = x > 122 ? ((x - 122) / (W - 122)) : 0;
      const edge = Math.max(leftW, rightW);
      if (edge > 0.04 || (x % 6 === 0)) {
        const h = Math.round(3 + edge * 20 + ((x * 13) % 7) * (edge > 0.1 ? 1 : 0.35));
        reeds.push({ x, h, phase: x * 0.27, thick: edge > 0.45 && (x % 4 === 0) });
      }
    }

    function ditherColor(palette, t, x, y) {
      const scaled = Math.max(0, Math.min(0.999, t)) * (palette.length - 1);
      const idx = Math.floor(scaled);
      const frac = scaled - idx;
      const threshold = (BAYER4[y & 3][x & 3] + 0.5) / 16;
      return palette[Math.min(palette.length - 1, idx + (frac > threshold ? 1 : 0))];
    }

    const imgData = ctx.createImageData(W, H);
    const px = imgData.data;

    function setPx(x, y, r, g, b) {
      if (x < 0 || x >= W || y < 0 || y >= H) return;
      const o = (y * W + x) * 4;
      px[o] = r; px[o + 1] = g; px[o + 2] = b; px[o + 3] = 255;
    }

    function fillRectPx(x0, y0, w, h, c) {
      for (let y = y0; y < y0 + h; y++) {
        for (let x = x0; x < x0 + w; x++) setPx(x, y, c[0], c[1], c[2]);
      }
    }

    function drawGlyph(glyph, gx, gy, scale, color, clipTop, clipBot) {
      for (let r = 0; r < glyph.length; r++) {
        const row = glyph[r];
        for (let c = 0; c < row.length; c++) {
          if (row[c] !== "#") continue;
          const py0 = gy + r * scale;
          const px0 = gx + c * scale;
          for (let dy = 0; dy < scale; dy++) {
            const yy = py0 + dy;
            if (yy < clipTop || yy >= clipBot) continue;
            for (let dx = 0; dx < scale; dx++) {
              setPx(px0 + dx, yy, color[0], color[1], color[2]);
            }
          }
        }
      }
    }

    function drawTempOverlay(m, nowMs) {
      const scale = 2;
      const digitW = 7 * scale; // 14px
      const digitH = 10 * scale; // 20px
      const gap = 3;
      const degW = 5 * scale; // 10px
      const topY = 12;
      const rightEdge = W - 11;
      const degX = rightEdge - degW;

      // Degree symbol (always crisp)
      drawGlyph(PX_DEG, degX + 2, topY + 2, scale, m.shadow, 0, H);
      drawGlyph(PX_DEG, degX, topY, scale, m.digit, 0, H);

      const elapsed = nowMs - rollStart;
      const prog = rollStart ? Math.min(1, Math.max(0, elapsed / 220)) : 1;
      const eased = 1 - Math.pow(1 - prog, 3);

      const curChars = curTempStr.split("");
      const prevChars = prevTempStr.split("");
      const count = curChars.length;
      const totalW = count * digitW + (count - 1) * gap;
      const startX = degX - 3 - totalW;

      for (let i = 0; i < count; i++) {
        const ch = curChars[i];
        const prevCh = prevChars[prevChars.length - count + i] || "";
        const gx = startX + i * (digitW + gap);
        const clipTop = topY - 1;
        const clipBot = topY + digitH + 3;

        if (prog < 1 && prevCh && prevCh !== ch && PX_DIGITS[prevCh]) {
          const shift = Math.round((digitH + 4) * eased) * rollDir;
          const outY = topY - shift;
          const inY = topY + (digitH + 4) * rollDir - shift;
          drawGlyph(PX_DIGITS[prevCh], gx + 2, outY + 2, scale, m.shadow, clipTop, clipBot);
          drawGlyph(PX_DIGITS[prevCh], gx, outY, scale, m.digit, clipTop, clipBot);
          drawGlyph(PX_DIGITS[ch], gx + 2, inY + 2, scale, m.shadow, clipTop, clipBot);
          drawGlyph(PX_DIGITS[ch], gx, inY, scale, m.digit, clipTop, clipBot);
        } else if (PX_DIGITS[ch]) {
          drawGlyph(PX_DIGITS[ch], gx + 2, topY + 2, scale, m.shadow, clipTop, clipBot);
          drawGlyph(PX_DIGITS[ch], gx, topY, scale, m.digit, clipTop, clipBot);
        }
      }
    }

    function syncUI(animateRoll) {
      const m = getMood(curHour);
      const pct = ((curHour + 0.5) / 24) * 100;
      moodEl.textContent = m.name;
      floatLbl.textContent = fmt12(curHour);
      floatLbl.style.left = Math.min(90, Math.max(10, pct)) + "%";
      knob.style.left = pct + "%";
      if (lastMoodKind !== m.kind) {
        lastMoodKind = m.kind;
        knob.innerHTML = KNOB_SVGS[m.kind] || KNOB_SVGS.sun;
      }
      box.style.background = `rgb(${m.ground[0]},${m.ground[1]},${m.ground[2]})`;
      bars.forEach((b, i) => {
        b.style.setProperty("--bar-c", m.bar);
        b.style.setProperty("--bar-hi", m.barHi);
        b.classList.toggle("is-cur", i === curHour);
        b.classList.toggle("is-near", Math.abs(i - curHour) <= 2);
      });

      const nextStr = String(HOURLY_TEMP[curHour]);
      if (animateRoll && nextStr !== curTempStr) {
        rollDir = Number(nextStr) >= Number(curTempStr) ? 1 : -1;
        prevTempStr = curTempStr;
        curTempStr = nextStr;
        rollStart = performance.now();
      } else {
        prevTempStr = nextStr;
        curTempStr = nextStr;
        rollStart = 0;
      }
    }

    function setHourFromX(clientX) {
      const r = scrub.getBoundingClientRect();
      const ratio = Math.min(0.999, Math.max(0, (clientX - r.left) / r.width));
      const h = Math.floor(ratio * 24);
      if (h !== curHour) { curHour = h; syncUI(true); }
    }

    let dragging = false;
    scrub.addEventListener("pointerdown", (e) => {
      dragging = true;
      try { scrub.setPointerCapture(e.pointerId); } catch (_) {}
      setHourFromX(e.clientX);
    });
    scrub.addEventListener("pointermove", (e) => { if (dragging) setHourFromX(e.clientX); });
    const stopDrag = () => { dragging = false; };
    scrub.addEventListener("pointerup", stopDrag);
    scrub.addEventListener("pointercancel", stopDrag);

    let frameTick = 0;
    function render(ts) {
      if (!document.body.contains(canvas)) { daySceneRaf = 0; return; }
      frameTick++;
      const rolling = rollStart && (ts - rollStart < 250);
      if (!rolling && frameTick % 4 !== 0) {
        daySceneRaf = requestAnimationFrame(render);
        return;
      }
      const m = getMood(curHour);
      const tSec = ts * 0.001;

      // Occasional lightning flash during Heavy rain (matches video 00:13)
      const boltCycle = tSec % 4.6;
      const isFlash = m.rain && boltCycle > 3.85 && boltCycle < 4.18;

      // 1) Dithered Sky
      for (let y = 0; y < HOR; y++) {
        const ty = y / HOR;
        for (let x = 0; x < W; x++) {
          const c = ditherColor(m.sky, ty, x, y);
          if (isFlash) setPx(x, y, Math.min(255, c[0] + 24), Math.min(255, c[1] + 28), Math.min(255, c[2] + 26));
          else setPx(x, y, c[0], c[1], c[2]);
        }
      }

      // 2) Twinkling Stars (Clear night)
      if (m.stars) {
        for (let i = 0; i < 48; i++) {
          const sx = (i * 37 + 9) % W;
          const sy = (i * 23 + 5) % (HOR - 18);
          const tw = (Math.floor(tSec * 2.2) + i) % 6;
          if (tw !== 0) {
            const bright = tw === 1 ? 245 : 196;
            setPx(sx, sy, bright, bright + 4 > 255 ? 255 : bright + 4, 240);
          }
        }
      }

      // 3) Sun / Cratered Moon with Bayer dithered halo
      if (m.orbR > 0) {
        const ox = m.orbX, oy = m.orbY, rad = m.orbR;
        for (let y = Math.max(0, oy - rad - 6); y <= Math.min(HOR - 1, oy + rad + 6); y++) {
          for (let x = Math.max(0, ox - rad - 6); x <= Math.min(W - 1, ox + rad + 6); x++) {
            const d = Math.hypot(x - ox, y - oy);
            if (d <= rad) {
              // Subtle pixel craters on Clear night moon
              if (m.stars) {
                const c1 = Math.hypot(x - (ox - 2), y - (oy - 2)) < 2.3;
                const c2 = Math.hypot(x - (ox + 3), y - (oy + 1)) < 1.8;
                const c3 = Math.hypot(x - (ox - 1), y - (oy + 4)) < 1.4;
                if (c1 || c2 || c3) {
                  setPx(x, y, 162, 168, 152);
                  continue;
                }
              }
              setPx(x, y, m.orb[0], m.orb[1], m.orb[2]);
            } else if (d <= rad + 5) {
              const f = 1 - (d - rad) / 5;
              if (f > (BAYER4[y & 3][x & 3] + 0.5) / 16) setPx(x, y, m.orb[0], m.orb[1], m.orb[2]);
            }
          }
        }
      }

      // 4) Fluffy / Mist / Storm Clouds
      const drift = Math.floor(tSec * 2.2) % (W + 44);
      if (m.clouds === "cumulus" || m.clouds === "sunset") {
        const cTop = m.orb;
        const cBot = m.clouds === "sunset" ? [218, 138, 82] : [172, 214, 212];
        const puffs = [[6, 56, 26, 10], [88, 58, 30, 10], [126, 54, 26, 9], [42, 62, 22, 8]];
        puffs.forEach(([bx, by, bw, bh]) => {
          const cx = ((bx + drift) % (W + 34)) - 20;
          for (let y = by - 5; y < by + bh; y++) {
            for (let x = cx; x < cx + bw; x++) {
              const dx = (x - (cx + bw / 2)) / (bw / 2);
              const dy = (y - (by + bh * 0.35)) / (bh * 0.85);
              if (dx * dx + dy * dy <= 1.0) {
                const col = y < by + 2 ? cTop : ditherColor([cTop, cBot], (y - by) / bh, x, y);
                setPx(x, y, col[0], col[1], col[2]);
              }
            }
          }
        });
      } else if (m.clouds === "mist") {
        for (let y = 50; y < 74; y++) {
          for (let x = 0; x < W; x++) {
            const band = Math.sin(x * 0.05 + tSec * 0.4) * 4 + 62;
            if (Math.abs(y - band) < 6 && ((BAYER4[y & 3][x & 3]) < 5)) {
              setPx(x, y, 248, 224, 188);
            }
          }
        }
      } else if (m.clouds === "storm") {
        [[0, 12, 54, 18], [46, 16, 62, 16], [98, 10, 62, 20]].forEach(([bx, by, bw, bh]) => {
          const cx = ((bx + Math.floor(drift * 0.6)) % (W + 40)) - 24;
          for (let y = by; y < by + bh; y++) {
            for (let x = cx; x < cx + bw; x++) {
              const col = ditherColor([[24, 42, 48], [48, 72, 76]], (y - by) / bh, x, y);
              setPx(x, y, col[0], col[1], col[2]);
            }
          }
        });
      }

      // 5) Glen Orrin Mountain + Snow Cap (Sunny)
      for (let x = 0; x < W; x++) {
        const top1 = HOR - mtn1[x];
        for (let y = top1; y < HOR; y++) {
          const hFrac = (y - top1) / Math.max(1, mtn1[x]);
          const litSlope = x < 58;
          const isSnow = m.snow && (y - top1 < 12) && mtn1[x] > 26 && (litSlope || (y - top1 < 7));
          const col = isSnow
            ? ditherColor([m.orb, m.mtnLit[0]], (y - top1) / 13, x, y)
            : ditherColor(litSlope ? m.mtnLit : m.mtnDark, hFrac, x, y);
          setPx(x, y, col[0], col[1], col[2]);
        }
        const top2 = HOR - mtn2[x];
        for (let y = top2; y < HOR; y++) {
          setPx(x, y, m.mtnDark[1][0], m.mtnDark[1][1], m.mtnDark[1][2]);
        }
      }

      // 5b) Jagged Pixel Lightning Bolt (Heavy rain)
      if (isFlash) {
        const pts = [[74, 18], [64, 34], [71, 36], [58, 56], [65, 58], [52, 76]];
        for (let s = 0; s < pts.length - 1; s++) {
          const [x0, y0] = pts[s], [x1, y1] = pts[s + 1];
          const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
          for (let k = 0; k <= steps; k++) {
            const lx = Math.round(x0 + (x1 - x0) * (k / steps));
            const ly = Math.round(y0 + (y1 - y0) * (k / steps));
            setPx(lx, ly, 245, 246, 224);
            setPx(lx + 1, ly, 245, 246, 224);
          }
        }
      }

      // 6) Flying Pixel Birds (Dawn / Sunset)
      if (m.birds) {
        const bOff = Math.floor(tSec * 4) % 34;
        const wing = Math.floor(tSec * 4) % 2;
        [[42 + bOff, 32], [50 + bOff, 36], [58 + bOff, 31], [66 + bOff, 37]].forEach(([bx, by]) => {
          const x = bx % W;
          setPx(x, by, m.treesDark[0], m.treesDark[1], m.treesDark[2]);
          setPx(x - 1, by - wing, m.treesDark[0], m.treesDark[1], m.treesDark[2]);
          setPx(x + 1, by - wing, m.treesDark[0], m.treesDark[1], m.treesDark[2]);
        });
      }

      // 7) Pine Forest, Cozy Cabin & Wooden Pier on Right Shore
      const drawPine = (tx, baseH, col) => {
        for (let row = 0; row < baseH; row++) {
          const half = Math.floor((row / baseH) * 5.2);
          for (let dx = -half; dx <= half; dx++) {
            if (((row + Math.abs(dx)) % 3 !== 0) || Math.abs(dx) < half) {
              setPx(tx + dx, HOR - baseH + row, col[0], col[1], col[2]);
            }
          }
        }
      };
      // Far left treeline
      [4, 11, 18].forEach((tx, idx) => drawPine(tx, 10 + (idx % 2) * 4, m.trees));
      // Right shore dense pine forest
      [121, 128, 134, 141, 148, 154].forEach((tx, idx) => drawPine(tx, 16 + (idx % 3) * 5, idx % 2 ? m.treesDark : m.trees));

      // Cabin (x = 97..119, y = 66..81)
      const cx = 97, cy = HOR - 15;
      fillRectPx(cx + 1, cy + 5, 20, 10, m.cabin);
      // Pitched roof
      for (let r = 0; r < 6; r++) {
        fillRectPx(cx - 1 + r, cy + 5 - r, 24 - r * 2, 1, m.roof);
      }
      // Chimney
      fillRectPx(cx + 15, cy - 2, 3, 5, m.roof);
      // Cabin windows & door
      fillRectPx(cx + 3, cy + 8, 3, 3, m.win);
      fillRectPx(cx + 8, cy + 8, 3, 3, m.win);
      fillRectPx(cx + 14, cy + 8, 4, 5, m.win);
      // Wooden Pier extending left into the lake
      fillRectPx(78, HOR - 1, 20, 2, m.treesDark);
      for (let pxPost = 80; pxPost <= 96; pxPost += 4) {
        fillRectPx(pxPost, HOR + 1, 1, 3, m.treesDark);
      }

      // 8) Dithered Lake Water + Reflections
      for (let y = HOR; y < GND; y++) {
        const wy = (y - HOR) / (GND - HOR);
        for (let x = 0; x < W; x++) {
          const c = ditherColor(m.water, wy, x, y);
          setPx(x, y, c[0], c[1], c[2]);
        }
        // Subtle reflected dark treeline on right water
        if (y < HOR + 14) {
          for (let x = 122; x < W; x++) {
            if (((x + y) & 1) === 0) setPx(x, y, m.treesDark[0], m.treesDark[1], m.treesDark[2]);
          }
        }
        // Shimmering Orb Reflection Column
        if (m.orbR > 0) {
          const wave = Math.round(Math.sin(tSec * 2.6 + y * 0.65) * (1.5 + wy * 3.8));
          const span = Math.max(2, Math.round((m.stars ? 5 + wy * 10 : 12 - wy * 3) + Math.sin(y * 1.1 + tSec * 3.2) * 2.5));
          for (let dx = -span; dx <= span; dx++) {
            const rx = m.orbX + dx + wave;
            if (((y + (dx & 1)) & 1) === 0 && (1 - wy * 0.42) > (BAYER4[y & 3][Math.abs(rx) & 3] + 0.5) / 16) {
              setPx(rx, y, m.orb[0], m.orb[1], m.orb[2]);
            }
          }
        }
        // Warm cabin window shimmer on lake
        if (m.winLit && y < HOR + 18 && (y % 2 === 0)) {
          const wv = Math.round(Math.sin(tSec * 3 + y) * 1.2);
          fillRectPx(cx + 3 + wv, y, 3, 1, m.win);
          fillRectPx(cx + 8 + wv, y, 3, 1, m.win);
          fillRectPx(cx + 14 + wv, y, 3, 1, m.win);
        }
      }

      // 8b) Small Floating Rowboat on the Lake
      if (m.boat) {
        const bob = Math.round(Math.sin(tSec * 1.8) * 0.6);
        const bx = 56, by = 94 + bob;
        fillRectPx(bx + 1, by, 10, 1, m.orb);
        fillRectPx(bx, by + 1, 12, 1, m.treesDark);
        fillRectPx(bx + 2, by + 2, 8, 1, m.treesDark);
      }

      // 9) Rain Streaks + Expanding Lake Ripples (Heavy rain)
      if (m.rain) {
        drops.forEach((d) => {
          d.y = (d.y + d.sp * 3.2) % (HOR + 18);
          d.x = (d.x - 1.2 + W) % W;
          for (let k = 0; k < 6; k++) {
            setPx(Math.floor(d.x + k * 0.6) % W, Math.floor(d.y) - k, 206, 224, 222);
          }
        });
        ripples.forEach((rp) => {
          rp.r = (rp.r + 0.65) % 16;
          const rx = Math.round(rp.r);
          const ry = Math.max(1, Math.round(rp.r * 0.3));
          for (let a = 0; a < 18; a++) {
            const ang = (a / 18) * Math.PI * 2;
            setPx(Math.round(rp.x + Math.cos(ang) * rx), Math.round(rp.y + Math.sin(ang) * ry), 196, 218, 214);
          }
        });
      }

      // 10) Foreground Shore Silhouette + Swaying Reeds seamlessly merging into bottom ground
      fillRectPx(0, GND, W, H - GND, m.ground);
      reeds.forEach((rd) => {
        const sway = Math.round(Math.sin(tSec * 1.6 + rd.phase) * 0.9);
        for (let k = 0; k < rd.h; k++) {
          const sx = rd.x + (k > rd.h * 0.55 ? sway : 0);
          const sy = GND - k;
          setPx(sx, sy, m.ground[0], m.ground[1], m.ground[2]);
          if (rd.thick && k < rd.h * 0.7) setPx(sx + 1, sy, m.ground[0], m.ground[1], m.ground[2]);
        }
      });

      // 11) Huge Pixel-Art Temperature Digits with Rolling Transition
      drawTempOverlay(m, ts);

      ctx.putImageData(imgData, 0, 0);
      daySceneRaf = requestAnimationFrame(render);
    }

    syncUI(false);
    daySceneRaf = requestAnimationFrame(render);
  }

  // Protect the Glen Orrin card from being wiped every 30s by spTickToday()
  if (typeof spTickToday === "function") {
    const origTickToday = spTickToday;
    spTickToday = function () {
      const el = document.querySelector("#main-content [data-sp-today]");
      const widget = el && el.querySelector(".sirb-day-widget");
      if (widget) widget.remove();
      try {
        origTickToday.apply(this, arguments);
      } finally {
        const el2 = document.querySelector("#main-content [data-sp-today]");
        if (el2 && widget && !el2.querySelector(".sirb-day-widget")) {
          const hdr = el2.firstElementChild;
          if (hdr) hdr.after(widget);
          else el2.prepend(widget);
        }
      }
    };
  }

  // ---------- 7. Hook into SP_AFTER render lifecycle ----------
  let homeLayoutTimer = 0;
  if (typeof SP_AFTER !== "undefined" && Array.isArray(SP_AFTER)) {
    SP_AFTER.push((main) => {
      try { ensureSidebarLogout(); } catch (e) {}
      if (!main || !ui.currentUser) return;
      try {
        if (ui.page === "home") {
          mountDayScene(main);
          applyHomeLayout(main);
          clearTimeout(homeLayoutTimer);
          homeLayoutTimer = setTimeout(() => {
            const m = document.getElementById("main-content");
            if (m && ui.page === "home") applyHomeLayout(m);
          }, 120);
        }
        if (ui.page === "sp-hub" && ui.spHubTab === "goals") {
          enhanceGoalSteppers(main);
        }
      } catch (e) {
        console.warn("sirb-upgrades after", e);
      }
    });
  }
})();