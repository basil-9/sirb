// ============================================================================
// SIRB Custom Upgrades Module
// 1) Sidebar Logout button (bottom-right above user profile card)
// 2) "تخصيص الرئيسية" under "مساحتي" (toggle & reorder Home page elements)
// 3) Redesigned Goals number steppers in "أهدافي وملاحظاتي"
// 4) Remove "مكتبتي" & "الإعدادات" from navigation
// 5) Move "مخطط المذاكرة" completely inside "أهدافي وملاحظاتي" + Personal Notes
// 6) Authentic Dithered Pixel-Art Day Scene inside "يومك الحين"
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
        "ما أضفت ملاحظات سريعة بعد.": "No quick notes added yet.",
        "الوقت الحالي": "Now",
        "صباح باكر": "Morning mist",
        "نهار مشرق": "Sunny",
        "أجواء ماطرة": "Light rain",
        "وقت الغروب": "Sunset",
        "ليل هادئ": "Calm night"
      });
    }
  } catch (e) {}

  // ---------- 1. Navigation & Section Structure Updates ----------
  try {
    if (typeof NV_P === "object" && NV_P && !NV_P.sliders) {
      NV_P.sliders = '<path d="M4 6h16M4 12h16M4 18h16"/><circle class="f" cx="9" cy="6" r="2.2"/><circle cx="9" cy="6" r="2.2"/><circle class="f" cx="15" cy="12" r="2.2"/><circle cx="15" cy="12" r="2.2"/><circle class="f" cx="11" cy="18" r="2.2"/><circle cx="11" cy="18" r="2.2"/>';
    }

    // Rename "أهدافي" -> "أهدافي وملاحظاتي"
    if (NV_BY["hub:goals"]) {
      NV_BY["hub:goals"].l = "أهدافي وملاحظاتي";
      NV_BY["hub:goals"].w = "اهداف ملاحظات مخطط المذاكرة اسبوعية goals notes planner";
    }

    // Redirect old planner/library routes cleanly into "أهدافي وملاحظاتي"
    if (NV_BY["hub:planner"]) {
      NV_BY["hub:planner"].in = 1;
      NV_BY["hub:planner"].l = "أهدافي وملاحظاتي";
      NV_BY["hub:planner"].go = () => { ui.spHubTab = "goals"; navigateTo("sp-hub"); };
    }
    if (NV_BY["hub:library"]) NV_BY["hub:library"].in = 1;
    if (NV_BY["settings"]) NV_BY["settings"].in = 1;

    // Add "تخصيص الرئيسية" under "مساحتي"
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

    // Remove hub:planner from "التقويم والمهام"
    const calSec = AR_SEC.find((s) => s.k === "cal");
    if (calSec) calSec.s = calSec.s.filter((k) => k !== "hub:planner");

    // Remove hub:library from "المذاكرة والأدوات"
    const toolsSec = AR_SEC.find((s) => s.k === "tools");
    if (toolsSec) toolsSec.s = toolsSec.s.filter((k) => k !== "hub:library");

    // Remove settings & hub:library from "مساحتي" and add "home-layout"
    const meSec = AR_SEC.find((s) => s.k === "me");
    if (meSec) {
      meSec.s = meSec.s.filter((k) => k !== "settings" && k !== "hub:library");
      if (!meSec.s.includes("home-layout")) meSec.s.push("home-layout");
    }

    // Remove deleted entries from Home shortcuts
    if (Array.isArray(HM_TOOLS)) {
      for (let i = HM_TOOLS.length - 1; i >= 0; i--) {
        if (HM_TOOLS[i] === "hub:library" || HM_TOOLS[i] === "hub:planner" || HM_TOOLS[i] === "settings") {
          HM_TOOLS.splice(i, 1);
        }
      }
    }

    // Update sp-hub tabs & aliases (planner & library -> goals)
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
      // Only touch DOM order when actual child order differs from desired order
      // (avoids triggering MutationObserver infinite microtask loops on #main-content)
      const desiredSet = new Set(desired);
      const currentOrder = [...main.children].filter((el) => desiredSet.has(el));
      const needsReorder = desired.some((el, i) => currentOrder[i] !== el);
      if (needsReorder) {
        const frag = document.createDocumentFragment();
        desired.forEach((el) => frag.appendChild(el));
        main.appendChild(frag);
      }
      // Detach overlapping negative margin on .hm-quick if it's no longer right after hero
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

  // ---------- 6. Authentic Dithered Pixel-Art Day Scene inside "يومك الحين" ----------
  let daySceneRaf = 0;

  const BAYER4 = [
    [ 0,  8,  2, 10],
    [12,  4, 14,  6],
    [ 3, 11,  1,  9],
    [15,  7, 13,  5]
  ];

  function mountDayScene(main) {
    if (daySceneRaf) { cancelAnimationFrame(daySceneRaf); daySceneRaf = 0; }
    const today = main.querySelector("[data-sp-today]");
    if (!today || today.querySelector(".sirb-day-widget")) return;

    const headerRow = today.firstElementChild;
    const box = document.createElement("div");
    box.className = "sirb-day-widget";
    const barHeights = [26,24,22,20,22,28,38,52,64,74,84,94,100,94,86,78,68,58,50,42,36,32,28,26];

    box.innerHTML = `
      <div class="sirb-day-stage">
        <canvas class="sirb-day-canvas" width="180" height="86"></canvas>
        <div class="sirb-day-hud">
          <div class="sirb-day-meta">
            <b id="sirb-day-mood"></b>
            <small id="sirb-day-sub"></small>
          </div>
          <div class="sirb-day-right">
            <span class="sirb-day-clock" id="sirb-day-clock" data-i18n-skip></span>
            <button type="button" class="sirb-day-now-btn" id="sirb-day-now">الوقت الحالي</button>
          </div>
        </div>
      </div>
      <div class="sirb-day-scrub" id="sirb-day-scrub" title="اسحب لمعاينة أوقات اليوم">
        <span class="sirb-day-float" id="sirb-day-float" data-i18n-skip></span>
        <div class="sirb-day-bars" id="sirb-day-bars">
          ${barHeights.map((h, i) => `<i data-h="${i}" style="height:${h}%"></i>`).join("")}
          <span class="sirb-day-knob" id="sirb-day-knob"></span>
        </div>
        <div class="sirb-day-axis" data-i18n-skip><span>12 am</span><span>6 am</span><span>Noon</span><span>6 pm</span></div>
      </div>`;

    if (headerRow) headerRow.after(box);
    else today.prepend(box);

    const canvas = box.querySelector("canvas");
    const ctx = canvas.getContext("2d");
    const scrub = box.querySelector("#sirb-day-scrub");
    const knob = box.querySelector("#sirb-day-knob");
    const floatLbl = box.querySelector("#sirb-day-float");
    const moodEl = box.querySelector("#sirb-day-mood");
    const subEl = box.querySelector("#sirb-day-sub");
    const clockEl = box.querySelector("#sirb-day-clock");
    const nowBtn = box.querySelector("#sirb-day-now");
    const bars = [...box.querySelectorAll("#sirb-day-bars i")];

    const W = canvas.width, H = canvas.height, HOR = 54;
    let curHour = new Date().getHours();
    let lastDrawnKey = "";

    const MOODS = {
      dawn: {
        name: "صباح باكر",
        sub: "بداية يوم هادئة للمذاكرة",
        bar: "#d97378",
        kind: "sun",
        sky: [[166, 86, 98], [218, 128, 124], [244, 186, 152], [255, 224, 185]],
        mtn: [[148, 86, 94], [108, 60, 74]],
        trees: [58, 30, 44],
        cabin: [248, 228, 206],
        roof: [62, 30, 42],
        win: [74, 38, 48],
        water: [[236, 156, 138], [164, 86, 98], [84, 42, 62]],
        orb: [255, 244, 214],
        birds: true, clouds: false, rain: false, stars: false
      },
      sunny: {
        name: "نهار مشرق",
        sub: "وقت ممتاز لإنجاز المحاضرات",
        bar: "#60a5fa",
        kind: "sun",
        sky: [[20, 114, 188], [52, 152, 218], [126, 198, 240], [202, 234, 252]],
        mtn: [[112, 168, 210], [42, 108, 162]],
        trees: [16, 68, 112],
        cabin: [244, 250, 255],
        roof: [20, 62, 102],
        win: [26, 78, 122],
        water: [[118, 184, 232], [38, 112, 174], [18, 64, 112]],
        orb: [255, 253, 235],
        birds: false, clouds: true, rain: false, stars: false
      },
      rain: {
        name: "أجواء ماطرة",
        sub: "جلسة تركيز مع كوب قهوة",
        bar: "#94a3b8",
        kind: "rain",
        sky: [[44, 70, 82], [68, 98, 110], [104, 134, 142], [140, 168, 172]],
        mtn: [[78, 104, 114], [48, 70, 82]],
        trees: [24, 42, 52],
        cabin: [216, 228, 232],
        roof: [30, 48, 58],
        win: [246, 206, 116],
        water: [[78, 108, 118], [46, 72, 84], [24, 42, 52]],
        orb: [216, 230, 236],
        birds: false, clouds: true, rain: true, stars: false
      },
      sunset: {
        name: "وقت الغروب",
        sub: "مراجعة سريعة قبل المساء",
        bar: "#f59e0b",
        kind: "sun",
        sky: [[138, 44, 40], [198, 92, 48], [238, 148, 66], [255, 212, 120]],
        mtn: [[140, 62, 44], [82, 32, 36]],
        trees: [42, 16, 24],
        cabin: [182, 92, 62],
        roof: [46, 18, 26],
        win: [255, 222, 124],
        water: [[224, 120, 56], [134, 52, 44], [52, 22, 30]],
        orb: [255, 238, 172],
        birds: true, clouds: false, rain: false, stars: false
      },
      night: {
        name: "ليل هادئ",
        sub: "هدوء وصفاء للمذاكرة العميقة",
        bar: "#818cf8",
        kind: "night",
        sky: [[12, 22, 52], [20, 38, 82], [32, 56, 108], [46, 74, 132]],
        mtn: [[32, 52, 96], [18, 32, 64]],
        trees: [10, 18, 40],
        cabin: [56, 74, 114],
        roof: [12, 20, 44],
        win: [253, 216, 112],
        water: [[34, 56, 104], [18, 34, 70], [10, 18, 42]],
        orb: [242, 246, 255],
        birds: false, clouds: false, rain: false, stars: true
      }
    };

    function getMood(h) {
      if (h >= 5 && h <= 9) return MOODS.dawn;
      if (h >= 10 && h <= 13) return MOODS.sunny;
      if (h >= 14 && h <= 16) return MOODS.rain;
      if (h >= 17 && h <= 19) return MOODS.sunset;
      return MOODS.night;
    }

    function fmt12(h) {
      if (h === 0) return "12 am";
      if (h === 12) return "Noon";
      return h < 12 ? h + " am" : (h - 12) + " pm";
    }

    // Precompute mountain profile
    const mtn1 = new Int16Array(W);
    const mtn2 = new Int16Array(W);
    for (let x = 0; x < W; x++) {
      const peak = Math.max(0, 31 - Math.abs(x - 62) * 0.68);
      const peak2 = Math.max(0, 18 - Math.abs(x - 94) * 0.52);
      const ridge = Math.sin(x * 0.06) * 4 + Math.cos(x * 0.14) * 2;
      mtn1[x] = Math.max(5, Math.round(peak + peak2 * 0.55 + ridge + 6));
      mtn2[x] = Math.max(3, Math.round(8 + Math.sin(x * 0.09 + 1.2) * 4 + (x > 110 ? 4 : 0)));
    }

    // Raindrops & ripples state
    const drops = Array.from({ length: 38 }, (_, i) => ({
      x: (i * 29) % W,
      y: (i * 17) % HOR,
      sp: 1.4 + (i % 3) * 0.5
    }));
    const ripples = Array.from({ length: 7 }, (_, i) => ({
      x: 24 + ((i * 27) % (W - 48)),
      y: HOR + 6 + ((i * 11) % (H - HOR - 10)),
      r: (i * 3) % 14
    }));

    function ditherColor(palette, t, x, y) {
      const scaled = Math.max(0, Math.min(0.999, t)) * (palette.length - 1);
      const idx = Math.floor(scaled);
      const frac = scaled - idx;
      const threshold = (BAYER4[y & 3][x & 3] + 0.5) / 16;
      const c = palette[Math.min(palette.length - 1, idx + (frac > threshold ? 1 : 0))];
      return c;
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

    function syncUI() {
      const m = getMood(curHour);
      const pct = ((curHour + 0.5) / 24) * 100;
      const label = fmt12(curHour);
      moodEl.textContent = m.name;
      subEl.textContent = m.sub;
      clockEl.textContent = (curHour % 12 || 12) + ":00";
      floatLbl.textContent = label;
      floatLbl.style.left = Math.min(92, Math.max(8, pct)) + "%";
      knob.style.left = pct + "%";
      knob.classList.toggle("is-rain", m.kind === "rain");
      knob.classList.toggle("is-night", m.kind === "night");
      bars.forEach((b, i) => {
        b.style.setProperty("--bar-c", m.bar);
        b.classList.toggle("is-cur", i === curHour);
        b.classList.toggle("is-near", Math.abs(i - curHour) <= 2);
      });
      lastDrawnKey = "";
    }

    function setHourFromX(clientX) {
      const r = scrub.getBoundingClientRect();
      const ratio = Math.min(0.999, Math.max(0, (clientX - r.left) / r.width));
      const h = Math.floor(ratio * 24);
      if (h !== curHour) { curHour = h; syncUI(); }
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
    nowBtn.addEventListener("click", () => { curHour = new Date().getHours(); syncUI(); });

    let frameTick = 0;
    function render(ts) {
      if (!document.body.contains(canvas)) { daySceneRaf = 0; return; }
      frameTick++;
      // Throttle pixel buffer work to ~12fps for ultra-light CPU & authentic retro animation
      if (frameTick % 5 !== 0 && lastDrawnKey) {
        daySceneRaf = requestAnimationFrame(render);
        return;
      }
      const m = getMood(curHour);
      const tSec = ts * 0.001;
      lastDrawnKey = curHour + ":" + Math.floor(tSec * 4);

      // Orb (sun/moon) position
      const isDay = curHour >= 5 && curHour <= 19;
      const orbX = isDay
        ? Math.round(24 + ((curHour - 5) / 14) * 102)
        : Math.round(34 + (((curHour + 4) % 10) / 10) * 112);
      const orbY = isDay
        ? Math.round(42 - Math.sin(((curHour - 5) / 14) * Math.PI) * 28)
        : 16;

      // 1) Dithered sky
      for (let y = 0; y < HOR; y++) {
        const ty = y / HOR;
        for (let x = 0; x < W; x++) {
          const c = ditherColor(m.sky, ty, x, y);
          setPx(x, y, c[0], c[1], c[2]);
        }
      }

      // 2) Stars at night
      if (m.stars) {
        for (let i = 0; i < 34; i++) {
          const sx = (i * 43 + 11) % W;
          const sy = (i * 19 + 4) % (HOR - 14);
          if (((Math.floor(tSec * 2) + i) % 5) !== 0) setPx(sx, sy, 236, 244, 255);
        }
      }

      // 3) Sun / Moon with soft dithered halo
      if (!m.rain) {
        const rad = curHour >= 17 && curHour <= 19 ? 11 : 9;
        for (let y = Math.max(0, orbY - rad - 5); y <= Math.min(HOR - 1, orbY + rad + 5); y++) {
          for (let x = Math.max(0, orbX - rad - 5); x <= Math.min(W - 1, orbX + rad + 5); x++) {
            const dist = Math.hypot(x - orbX, y - orbY);
            if (dist <= rad) {
              // Crescent cutout at night
              if (m.stars && Math.hypot(x - (orbX + 4), y - (orbY - 2)) <= rad - 1) continue;
              setPx(x, y, m.orb[0], m.orb[1], m.orb[2]);
            } else if (dist <= rad + 4) {
              const f = 1 - (dist - rad) / 4;
              if (f > (BAYER4[y & 3][x & 3] + 0.5) / 16) setPx(x, y, m.orb[0], m.orb[1], m.orb[2]);
            }
          }
        }
      }

      // 4) Fluffy pixel clouds (sunny / rain)
      if (m.clouds) {
        const drift = Math.floor(tSec * 2) % (W + 40);
        const cloudColor = m.rain ? [132, 158, 166] : [245, 250, 255];
        [[18, 22, 22, 6], [116, 16, 28, 7], [148, 26, 20, 5]].forEach(([bx, by, bw, bh]) => {
          const cx = (bx + drift) % (W + 30) - 20;
          fillRectPx(cx, by, bw, bh, cloudColor);
          fillRectPx(cx + 4, by - 3, bw - 8, 3, cloudColor);
        });
      }

      // 5) Dithered mountain + snow cap on sunny/dawn
      for (let x = 0; x < W; x++) {
        const top1 = HOR - mtn1[x];
        for (let y = top1; y < HOR; y++) {
          const isLitSlope = x < 62;
          const isSnow = !m.stars && !m.rain && (y - top1 < 7) && (mtn1[x] > 24);
          const col = isSnow ? m.orb : ditherColor(isLitSlope ? [m.mtn[0], m.mtn[1]] : [m.mtn[1], m.trees], (y - top1) / Math.max(1, mtn1[x]), x, y);
          setPx(x, y, col[0], col[1], col[2]);
        }
        const top2 = HOR - mtn2[x];
        for (let y = top2; y < HOR; y++) {
          setPx(x, y, m.mtn[1][0], m.mtn[1][1], m.mtn[1][2]);
        }
      }

      // 6) Flying pixel birds (dawn / sunset)
      if (m.birds) {
        const bOff = Math.floor(tSec * 5) % 40;
        const wing = Math.floor(tSec * 4) % 2;
        [[52 + bOff, 14], [60 + bOff, 18], [67 + bOff, 13]].forEach(([bx, by]) => {
          const x = bx % W;
          setPx(x, by, m.trees[0], m.trees[1], m.trees[2]);
          setPx(x - 1, by - wing, m.trees[0], m.trees[1], m.trees[2]);
          setPx(x + 1, by - wing, m.trees[0], m.trees[1], m.trees[2]);
        });
      }

      // 7) Pine trees & cozy lakeside cabin on right shore
      const cabinX = 112, cabinY = HOR - 12;
      // Trees behind & right of cabin
      [100, 106, 136, 143, 151, 158, 166, 173].forEach((tx, idx) => {
        const th = 12 + (idx % 3) * 4;
        for (let row = 0; row < th; row++) {
          const half = Math.floor((row / th) * 4.5);
          for (let dx = -half; dx <= half; dx++) {
            setPx(tx + dx, HOR - th + row, m.trees[0], m.trees[1], m.trees[2]);
          }
        }
      });
      // Cabin walls, pitched roof & chimney
      fillRectPx(cabinX, cabinY + 4, 20, 8, m.cabin);
      for (let r = 0; r < 5; r++) {
        fillRectPx(cabinX - 1 + r, cabinY + 4 - r, 22 - r * 2, 1, m.roof);
      }
      fillRectPx(cabinX + 14, cabinY - 2, 3, 4, m.roof);
      // Windows (glowing at sunset/rain/night)
      fillRectPx(cabinX + 3, cabinY + 6, 3, 3, m.win);
      fillRectPx(cabinX + 8, cabinY + 6, 3, 3, m.win);
      fillRectPx(cabinX + 14, cabinY + 6, 3, 4, m.win);

      // 8) Dithered lake water + shimmering orb & cabin reflection
      for (let y = HOR; y < H; y++) {
        const wy = (y - HOR) / (H - HOR);
        for (let x = 0; x < W; x++) {
          const c = ditherColor(m.water, wy, x, y);
          setPx(x, y, c[0], c[1], c[2]);
        }
        // Orb reflection shimmer
        if (!m.rain) {
          const wave = Math.round(Math.sin(tSec * 2.8 + y * 0.7) * (1.8 + wy * 3.5));
          const span = Math.max(2, Math.round(14 - wy * 6 + Math.sin(y * 1.1 + tSec * 3) * 2));
          for (let dx = -span; dx <= span; dx++) {
            if (((xOr(orbX + dx + wave, y)) & 1) === 0 && (1 - wy * 0.55) > (BAYER4[y & 3][(orbX + dx) & 3] + 0.5) / 16) {
              setPx(orbX + dx + wave, y, m.orb[0], m.orb[1], m.orb[2]);
            }
          }
        }
        // Cabin window reflection on water when lit
        if (m.rain || m.stars || curHour >= 17) {
          if (y < HOR + 14 && (y % 2 === 0)) {
            const wv = Math.round(Math.sin(tSec * 3 + y) * 1);
            fillRectPx(cabinX + 3 + wv, y, 3, 1, m.win);
            fillRectPx(cabinX + 9 + wv, y, 2, 1, m.win);
          }
        }
      }

      // 9) Rain streaks + expanding lake ripples (3 pm mood)
      if (m.rain) {
        drops.forEach((d) => {
          d.y = (d.y + d.sp * 3) % (HOR + 14);
          d.x = (d.x - 1 + W) % W;
          for (let k = 0; k < 5; k++) {
            setPx((d.x + k) % W, Math.floor(d.y) - k, 200, 224, 232);
          }
        });
        ripples.forEach((rp) => {
          rp.r = (rp.r + 0.8) % 14;
          const rx = Math.round(rp.r);
          const ry = Math.max(1, Math.round(rp.r * 0.32));
          for (let a = 0; a < 16; a++) {
            const ang = (a / 16) * Math.PI * 2;
            setPx(Math.round(rp.x + Math.cos(ang) * rx), Math.round(rp.y + Math.sin(ang) * ry), 192, 220, 228);
          }
        });
      }

      // 10) Foreground reeds on left shore (matching video silhouette)
      for (let i = 0; i < 16; i++) {
        const rx = 3 + i * 3;
        const rh = 7 + ((i * 7) % 13);
        const sway = Math.round(Math.sin(tSec * 1.8 + i) * 0.8);
        for (let k = 0; k < rh; k++) {
          setPx(rx + (k > rh / 2 ? sway : 0), H - 1 - k, m.trees[0], m.trees[1], m.trees[2]);
        }
      }

      ctx.putImageData(imgData, 0, 0);
      daySceneRaf = requestAnimationFrame(render);
    }

    function xOr(a, b) { return Math.abs(a ^ b); }

    syncUI();
    daySceneRaf = requestAnimationFrame(render);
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
          // Re-apply once async cards like .nur-continue mount (debounced)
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
