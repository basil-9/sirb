// ============================================================================
// NUR45 COMFORT & EASE MODULE (all names start with "nur")
// 1 mobile bottom bar · 2 continue where you left off · 3 favorites
// 4 font size · 5 first-visit tour · 6 back to top · 7 "/" search shortcut · 8 saved indicator
// Existing functions are wrapped (called exactly as before, then a small extra step).
// ============================================================================

// ---- helpers -----------------------------------------------------------------
function nurFindItem(cid, iid) {
  const c = (shared.courses || []).find((x) => x.id === cid);
  const it = c && (c.items || []).find((x) => x.id === iid);
  return c && it ? { c, it } : null;
}
function nurFavs() { const p = nurP(); p.favs = Array.isArray(p.favs) ? p.favs : []; return p.favs; }
function nurIsFav(cid, iid) { return nurFavs().some((f) => f.cid === cid && f.iid === iid); }
function nurToggleFav(cid, iid, ev) {
  if (ev) { ev.preventDefault(); ev.stopPropagation(); }
  const favs = nurFavs(), i = favs.findIndex((f) => f.cid === cid && f.iid === iid);
  if (i >= 0) { favs.splice(i, 1); showToast("أُزيل من المفضلة", "info"); }
  else { favs.push({ cid, iid, ts: Date.now() }); showToast("أُضيف للمفضلة", "success"); }
  nurSave();
  document.querySelectorAll(`.nur-fav[data-c="${CSS.escape(cid)}"][data-i="${CSS.escape(iid)}"]`).forEach(nurPaintFav);
  if (ui.page === "study" && ui.nurStudyTab === "favs") renderCurrentPage();
}
function nurPaintFav(b) {
  const on = nurIsFav(b.dataset.c, b.dataset.i);
  b.innerHTML = `<i class="${on ? "fa-solid" : "fa-regular"} fa-star"></i>`;
  b.classList.toggle("text-amber-400", on);
  b.classList.toggle("text-muted", !on);
  b.setAttribute("aria-pressed", on ? "true" : "false");
  b.setAttribute("aria-label", on ? "إزالة من المفضلة" : "إضافة للمفضلة");
}
function nurOpenItem(cid, iid) {
  const f = nurFindItem(cid, iid);
  if (!f) { showToast("هذا المحتوى لم يعد متاحاً", "error"); return; }
  navigateTo("courses", cid);
  if (f.it.type === "video") openVideoModal(cid, iid); else openCourseFile(cid, iid);
}

// ---- 2) remember last opened item (wraps, original behaviour unchanged) -------
(function () {
  const remember = (cid, iid) => {
    try { if (ui.currentUser && nurFindItem(cid, iid)) { nurP().last = { cid, iid, ts: Date.now() }; nurSave(); } } catch (e) {}
  };
  if (typeof openVideoModal === "function") {
    const ov = openVideoModal;
    openVideoModal = function (cid, iid) { const r = ov.apply(this, arguments); remember(cid, iid); return r; };
  }
  if (typeof openCourseFile === "function") {
    const of = openCourseFile;
    openCourseFile = function (cid, iid) { const r = of.apply(this, arguments); remember(cid, iid); return r; };
  }
})();

// ---- 8) saved indicator (wraps saves) ------------------------------------------
(function () {
  let last = 0;
  const flash = () => {
    const el = document.getElementById("nur-saved");
    if (!el) return;
    const now = Date.now();
    el.classList.remove("hidden");
    if (now - last < 4000) return;
    last = now;
    el.classList.remove("nur-pulse"); void el.offsetWidth; el.classList.add("nur-pulse");
  };
  if (typeof saveUserProgress === "function") {
    const su = saveUserProgress;
    saveUserProgress = function () { const r = su.apply(this, arguments); flash(); return r; };
  }
  if (typeof persistShared === "function") {
    const ps = persistShared;
    persistShared = function () { const r = ps.apply(this, arguments); flash(); return r; };
  }
})();

// ---- 1) bottom bar · 2) continue card · 3) favorite stars — after each render ------
function nurContinueHTML() {
  const last = nurP().last, f = last && nurFindItem(last.cid, last.iid);
  if (!f) return "";
  const vid = f.it.type === "video";
  return `
    <section class="nur-continue bg-card border border-theme rounded-3xl p-4 flex items-center gap-3">
      <span class="w-11 h-11 rounded-2xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center text-lg shrink-0"><i class="fa-solid ${vid ? "fa-circle-play" : "fa-file-lines"}"></i></span>
      <div class="flex-1 min-w-0">
        <div class="text-[11px] font-bold text-muted">كمّل من حيث وقفت</div>
        <div class="text-sm font-black truncate">${escapeHTML(f.it.title)}</div>
        <div class="text-[11px] text-muted truncate">${escapeHTML(f.c.code)} • ${escapeHTML(f.c.name)}</div>
      </div>
      <button onclick="nurOpenItem(${nurJ(f.c.id)},${nurJ(f.it.id)})" class="btn-primary text-xs px-4 py-2.5 shrink-0">${vid ? "كمّل المشاهدة" : "افتح"} <i class="fa-solid fa-arrow-left"></i></button>
    </section>`;
}
function nurAfterRender() {
  if (!ui.currentUser) return;
  // bottom bar active state
  document.querySelectorAll("#nur-bottom-nav [data-p]").forEach((b) => {
    const on = b.dataset.p === ui.page;
    b.classList.toggle("is-on", on);
    if (on) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
  });
  const main = document.getElementById("main-content");
  if (!main) return;
  // continue card on home, right after the hero
  if (ui.page === "home" && !main.querySelector(".nur-continue")) {
    const html = nurContinueHTML();
    const hero = main.querySelector('section[style*="--hero-bg"]');
    if (html && hero) hero.insertAdjacentHTML("afterend", html);
  }
  // favorite stars next to each item's open button
  if (ui.page === "courses") {
    main.querySelectorAll('button.btn-primary[onclick^="openVideoModal("], button.btn-primary[onclick^="openCourseFile("]').forEach((btn) => {
      if (btn.nextElementSibling && btn.nextElementSibling.classList.contains("nur-fav")) return;
      const m = btn.getAttribute("onclick").match(/\('([^']*)','([^']*)'\)/);
      if (!m) return;
      const fav = document.createElement("button");
      fav.type = "button";
      fav.className = "nur-fav w-9 h-9 rounded-xl bg-soft border border-theme hover:border-amber-400 flex items-center justify-center text-xs transition shrink-0";
      fav.dataset.c = m[1]; fav.dataset.i = m[2];
      fav.addEventListener("click", (e) => nurToggleFav(m[1], m[2], e));
      nurPaintFav(fav);
      btn.insertAdjacentElement("afterend", fav);
    });
  }
}

// ---- 3) favorites tab in "المذاكرة والأدوات" ---------------------------------------
function nurFavsHTML() {
  const list = nurFavs().map((f) => ({ f, x: nurFindItem(f.cid, f.iid) })).filter((r) => r.x && matchesSection(r.x.it.section));
  return `
    <section class="bg-card border border-theme rounded-3xl p-5 space-y-3">
      <h3 class="font-black text-base flex items-center gap-2"><i class="fa-solid fa-star text-amber-400"></i> المفضلة</h3>
      <p class="text-[11px] text-muted">اضغط النجمة جنب أي مقطع أو ملف في صفحة المقرر، ويوصل هنا.</p>
      ${list.length ? `<div class="grid grid-cols-1 md:grid-cols-2 gap-2">${list.map(({ f, x }) => `
        <div class="p-3 rounded-2xl bg-soft border border-theme flex items-center gap-3">
          <span class="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center shrink-0"><i class="fa-solid ${x.it.type === "video" ? "fa-circle-play" : "fa-file-lines"}"></i></span>
          <div class="flex-1 min-w-0"><div class="text-xs font-black truncate">${escapeHTML(x.it.title)}</div><div class="text-[11px] text-muted truncate">${escapeHTML(x.c.code)} • ${escapeHTML(x.c.name)}</div></div>
          <button onclick="nurOpenItem(${nurJ(f.cid)},${nurJ(f.iid)})" class="btn-primary text-[11px] px-3 py-2 shrink-0">فتح</button>
          <button onclick="nurToggleFav(${nurJ(f.cid)},${nurJ(f.iid)})" class="w-8 h-8 rounded-lg text-amber-400 shrink-0" aria-label="إزالة من المفضلة"><i class="fa-solid fa-star"></i></button>
        </div>`).join("")}</div>`
        : '<div class="p-8 text-center text-xs text-muted bg-soft/60 rounded-2xl border border-dashed border-theme"><i class="fa-regular fa-star text-2xl block mb-2 text-amber-400"></i>ما عندك مفضلة بعد.</div>'}
    </section>`;
}
(function () {
  const base = nurStudyHTML;
  nurStudyHTML = function () {
    let html = base.apply(this, arguments);
    const favBtn = nurTabBtn("favs", ui.nurStudyTab, "المفضلة", "fa-star", "nurSetStudyTab");
    html = html.replace(/(<div class="flex flex-wrap gap-2">)/, "$1" + favBtn);
    if (ui.nurStudyTab === "favs") html = html.replace(/<\/section>\s*[\s\S]*$/, "</section>" + nurFavsHTML());
    return html;
  };
})();

// ---- 4) font size ---------------------------------------------------------------
function nurSetFont(v) {
  v = ["s", "m", "l", "xl"].includes(v) ? v : "m";
  if (v === "m") document.documentElement.removeAttribute("data-nur-fs"); else document.documentElement.setAttribute("data-nur-fs", v);
  try { localStorage.setItem("nur45_font", v); } catch (e) {}
  document.querySelectorAll("#nur-font-seg [data-fs]").forEach((b) => b.classList.toggle("is-on", b.dataset.fs === v));
}

// ---- 5) full-site interactive card tour -------------------------------------------
const NUR_TOUR = [
  {
    n: "01", i: "fa-house", tone: "bg-emerald-500/15 text-emerald-400",
    t: "الرئيسية والجدول الأسبوعي",
    d: "نقطة انطلاقك اليومية: ملخص جاهزيتك الأسبوعية، بطاقة «كمّل من حيث وقفت»، الجدول الأسبوعي وصورته الرسمية، زر «وش فاتني؟» لكل محاضرة، والتصويتات النشطة.",
    tags: ["كمّل من حيث وقفت", "صورة الجدول", "وش فاتني؟"],
    go: "navigateTo('home')", btn: "افتح الرئيسية"
  },
  {
    n: "02", i: "fa-book-open", tone: "bg-sky-500/15 text-sky-400",
    t: "مقرراتي ومؤقت بومودورو",
    d: "تجمع كل التجميعات والمقاطع (YouTube و Drive) والسلايدات والتفريغات، مع عارض PDF مدمج داخل المنصة، زر النجمة للمفضلة، ومؤقت بومودورو لرفع تركيزك.",
    tags: ["عارض PDF مدمج", "بومودورو", "المفضلة ★"],
    go: "navigateTo('courses')", btn: "تصفح مقرراتي"
  },
  {
    n: "03", i: "fa-file-pen", tone: "bg-amber-500/15 text-amber-400",
    t: "الاختبارات والتذكير التلقائي",
    d: "جدول الترم المصوّر مع عدّ تنازلي دقيق بالوقت الفعلي لكل كويز وميد وفاينل، وتذكير تلقائي يصلك قبل الموعد بـ 24 ساعة وقبله بساعة واحدة.",
    tags: ["تذكير 24س و 1س", "عد تنازلي دقيق", "جدول الترم"],
    go: "navigateTo('exams')", btn: "اعرض الاختبارات"
  },
  {
    n: "04", i: "fa-list-check", tone: "bg-rose-500/15 text-rose-400",
    t: "المهام والأسايمنتات الجماعية",
    d: "تابع الأسايمنتات الرسمية لشعبتك وفعّل تذكيرها، وأنشئ مهام فردية أو جماعية مع زملائك بالأرقام الجامعية مع صلاحيات حصرية لقائد المهمة وإشعارات فورية.",
    tags: ["مهام جماعية", "صلاحيات القائد", "تذكير التسليم"],
    go: "navigateTo('tasks')", btn: "افتح المهام"
  },
  {
    n: "05", i: "fa-brain", tone: "bg-purple-500/15 text-purple-400",
    t: "المذاكرة والأدوات الذكية",
    d: "بنك أسئلة تفاعلي مع ميزة تحويل ملفات PDF و Word و TXT إلى أسئلة تلقائياً، وبطاقات مراجعة ثلاثية الأبعاد، وحاسبة المعدل وكم تحتاج في النهائي.",
    tags: ["تحويل ملف لأسئلة", "بطاقات 3D", "حاسبة المعدل"],
    go: "navigateTo('study')", btn: "ادخل المذاكرة"
  },
  {
    n: "06", i: "fa-user-nurse", tone: "bg-teal-500/15 text-teal-400",
    t: "التدريب السريري",
    d: "قائمة مهارات التمريض السريرية لتتبع ما أتقنته، وجدول التدريب والمناوبات في المستشفى المخصص لشعبتك، ومرجع سريع للقيم الطبيعية للبالغين.",
    tags: ["قائمة المهارات", "جدول المستشفى", "القيم الطبيعية"],
    go: "navigateTo('clinical')", btn: "افتح السريري"
  },
  {
    n: "07", i: "fa-sitemap", tone: "bg-indigo-500/15 text-indigo-400",
    t: "الخطة الدراسية (بكالوريوس التمريض)",
    d: "الخطة الرسمية الكاملة لـ 5 سنوات في جامعة أم القرى (محدثة بعد نقل الصحة النفسية للترم الثاني)؛ اضغط أي مقرر اجتزته ليحسب ساعاتك المنجزة تلقائياً.",
    tags: ["خطة أم القرى", "حساب الساعات", "نقاط مبادرة"],
    go: "navigateTo('plan')", btn: "اعرض الخطة"
  },
  {
    n: "08", i: "fa-id-badge", tone: "bg-emerald-500/15 text-emerald-400",
    t: "بطاقتي (العلامات الحيوية)",
    d: "بطاقة إنجازك بهوية التمريض: النبض، الأكسجين، الجرعة، المناعة، التركيز، والجاهزية، مع نظام المكافآت المرن ونقاط الفزعة وإمكانية حفظ ومشاركة البطاقة كصورة.",
    tags: ["العلامات الحيوية", "نقاط الفزعة", "حفظ ومشاركة PNG"],
    go: "navigateTo('card')", btn: "افتح بطاقتي"
  },
  {
    n: "09", i: "fa-magnifying-glass", tone: "bg-sky-500/15 text-sky-400",
    t: "البحث الشامل والإشعارات الفورية",
    d: "ابحث فوراً في كامل المنصة من زر البحث بالأعلى (أو اختصار / و Ctrl+K)، وفعّل إشعارات الجوال والآيباد لتصلك التنبيهات العاجلة على شاشة القفل.",
    tags: ["بحث فوري /", "إشعارات فورية", "يعمل دون نت"],
    go: "nurOpenSearch()", btn: "جرّب البحث"
  },
  {
    n: "10", i: "fa-palette", tone: "bg-amber-500/15 text-amber-400",
    t: "الثيمات والمظهر والراحة",
    d: "خصّص تجربتك بالكامل: اختر الثيم اللي يناسبك من عالم الثيمات، بدّل بين الوضع الداكن والفاتح، واختر من 4 أحجام للخط مع شريط تنقل سفلي مريح للجوال.",
    tags: ["ثيمات موسمية", "4 أحجام للخط", "شريط سفلي للجوال"],
    go: "nurOpenThemes()", btn: "افتح الثيمات"
  }
];
let nurTourI = 0;
let nurTourMode = "cards"; // 'cards' (all cards grid) | 'step' (focused single card)

function nurTourJump(idx) {
  const item = NUR_TOUR[idx];
  nurTourEnd();
  if (!item || !item.go) return;
  if (item.go === "nurOpenSearch()") { nurOpenSearch(); return; }
  if (item.go === "nurOpenThemes()") { nurOpenThemes(); return; }
  const m = item.go.match(/^navigateTo\('([^']+)'\)$/);
  if (m) navigateTo(m[1]);
}

function nurTourSetMode(m) {
  nurTourMode = m === "step" ? "step" : "cards";
  nurTourRender();
}

function nurTourPrev() {
  nurTourI = (nurTourI - 1 + NUR_TOUR.length) % NUR_TOUR.length;
  nurTourRender();
}

function nurTourRender() {
  const box = document.getElementById("nur-tour-body");
  if (!box) return;

  const header = `
    <div class="p-4 sm:p-5 border-b border-theme flex flex-wrap items-center justify-between gap-3 bg-card shrink-0">
      <div class="text-right">
        <div class="inline-flex items-center gap-1.5 text-[11px] font-black text-emerald-400 mb-0.5">
          <i class="fa-solid fa-compass"></i> دليل منصة سرب الشامل (${NUR_TOUR.length} أقسام)
        </div>
        <h3 class="font-black text-base sm:text-lg">جولة تعريفية على كامل الموقع</h3>
      </div>
      <div class="flex items-center gap-2">
        <div class="flex rounded-xl bg-soft border border-theme p-0.5 text-[11px] font-extrabold">
          <button type="button" onclick="nurTourSetMode('cards')" class="px-3 py-1.5 rounded-lg transition ${nurTourMode === "cards" ? "bg-emerald-500 text-slate-950" : "text-muted hover:text-white"}">
            <i class="fa-solid fa-grip ml-1"></i> كل الكاردات
          </button>
          <button type="button" onclick="nurTourSetMode('step')" class="px-3 py-1.5 rounded-lg transition ${nurTourMode === "step" ? "bg-emerald-500 text-slate-950" : "text-muted hover:text-white"}">
            <i class="fa-solid fa-layer-group ml-1"></i> خطوة بخطوة
          </button>
        </div>
        <button type="button" onclick="nurTourEnd()" class="w-9 h-9 rounded-xl bg-soft border border-theme flex items-center justify-center hover:text-rose-400" aria-label="إغلاق">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>
    </div>`;

  if (nurTourMode === "cards") {
    box.innerHTML = `
      ${header}
      <div class="flex-1 overflow-y-auto p-4 sm:p-5">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-right">
          ${NUR_TOUR.map((s, idx) => `
            <article class="nur-tour-card rounded-2xl bg-soft/75 border border-theme p-4 flex flex-col justify-between gap-3">
              <div class="space-y-2.5">
                <div class="flex items-start justify-between gap-3">
                  <div class="flex items-center gap-3 min-w-0">
                    <span class="w-11 h-11 rounded-2xl ${s.tone} flex items-center justify-center text-lg shrink-0">
                      <i class="fa-solid ${s.i}"></i>
                    </span>
                    <div class="min-w-0">
                      <span class="text-[10px] font-black text-muted">قسم ${s.n}</span>
                      <h4 class="font-black text-sm leading-snug">${s.t}</h4>
                    </div>
                  </div>
                  <span class="px-2 py-0.5 rounded-lg bg-card border border-theme text-[10px] font-black text-emerald-400 shrink-0">${s.n}/${NUR_TOUR.length}</span>
                </div>
                <p class="text-xs text-muted leading-6">${s.d}</p>
                <div class="flex flex-wrap gap-1.5">
                  ${(s.tags || []).map((tg) => `<span class="nur-tour-pill"><i class="fa-solid fa-check text-emerald-400 text-[9px]"></i>${tg}</span>`).join("")}
                </div>
              </div>
              <div class="pt-2.5 border-t border-theme flex items-center justify-between gap-2">
                <button type="button" onclick="nurTourI=${idx};nurTourSetMode('step')" class="text-[11px] font-bold text-muted hover:text-white transition">عرض مكبّر</button>
                <button type="button" onclick="nurTourJump(${idx})" class="px-3 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500 hover:text-slate-950 text-emerald-400 text-[11px] font-black inline-flex items-center gap-1.5 transition">
                  <span>${s.btn}</span> <i class="fa-solid fa-arrow-left text-[10px]"></i>
                </button>
              </div>
            </article>
          `).join("")}
        </div>
      </div>
      <div class="p-4 border-t border-theme bg-card flex flex-wrap items-center justify-between gap-3 shrink-0">
        <span class="text-[11px] text-muted font-bold"><i class="fa-regular fa-lightbulb text-amber-400 ml-1"></i>تقدر تعيد فتح هذه الجولة أي وقت من القائمة الجانبية أو من معرض الثيمات.</span>
        <button type="button" onclick="nurTourEnd()" class="btn-primary text-xs px-6 py-2.5">
          <i class="fa-solid fa-rocket"></i> فهمت الموقع — يلا نبدأ
        </button>
      </div>`;
    return;
  }

  // Focused step-by-step single card deck
  const s = NUR_TOUR[nurTourI];
  box.innerHTML = `
    ${header}
    <div class="flex-1 overflow-y-auto p-6 sm:p-8 flex items-center justify-center">
      <div class="w-full max-w-lg rounded-3xl bg-soft/80 border border-emerald-500/30 p-6 text-center space-y-4 shadow-xl">
        <div class="flex items-center justify-between text-[11px] font-black text-muted">
          <span class="px-2.5 py-1 rounded-full bg-card border border-theme text-emerald-400">بطاقة ${s.n} من ${NUR_TOUR.length}</span>
          <button type="button" onclick="nurTourJump(${nurTourI})" class="text-emerald-400 hover:underline">${s.btn} <i class="fa-solid fa-arrow-left mr-0.5"></i></button>
        </div>
        <div class="w-20 h-20 mx-auto rounded-3xl ${s.tone} flex items-center justify-center text-3xl shadow-inner">
          <i class="fa-solid ${s.i}"></i>
        </div>
        <h4 class="font-black text-xl">${s.t}</h4>
        <p class="text-sm text-muted leading-7">${s.d}</p>
        <div class="flex flex-wrap justify-center gap-1.5 pt-1">
          ${(s.tags || []).map((tg) => `<span class="nur-tour-pill"><i class="fa-solid fa-check text-emerald-400 text-[9px]"></i>${tg}</span>`).join("")}
        </div>
        <div class="flex justify-center gap-1.5 pt-2">
          ${NUR_TOUR.map((_, k) => `<button type="button" onclick="nurTourI=${k};nurTourRender()" aria-label="البطاقة ${k + 1}" class="h-2 rounded-full transition-all ${k === nurTourI ? "w-7 bg-emerald-500" : "w-2 bg-card border border-theme hover:bg-emerald-500/40"}"></button>`).join("")}
        </div>
        <div class="grid grid-cols-3 gap-2 pt-2">
          <button type="button" onclick="nurTourPrev()" class="py-3 rounded-2xl bg-card border border-theme text-xs font-extrabold"><i class="fa-solid fa-arrow-right ml-1"></i> السابق</button>
          <button type="button" onclick="nurTourSetMode('cards')" class="py-3 rounded-2xl bg-card border border-theme text-xs font-extrabold text-emerald-400">كل الكاردات</button>
          <button type="button" onclick="nurTourNext()" class="btn-primary justify-center text-xs py-3">${nurTourI === NUR_TOUR.length - 1 ? "يلا نبدأ" : "التالي"} <i class="fa-solid fa-arrow-left mr-1"></i></button>
        </div>
      </div>
    </div>`;
}
function nurTourOpen() { nurTourI = 0; nurTourMode = "cards"; nurTourRender(); openModal("nur-tour-modal"); }
function nurTourNext() { if (nurTourI >= NUR_TOUR.length - 1) { nurTourEnd(); return; } nurTourI++; nurTourRender(); }
function nurTourEnd() { try { localStorage.setItem("nur45_tour_v2", "done"); } catch (e) {} closeModal("nur-tour-modal"); }
function nurMaybeTour() {
  let seen = "done";
  try { seen = localStorage.getItem("nur45_tour_v2"); } catch (e) {}
  if (!seen && ui.currentUser && ui.currentUser.status !== "pending") setTimeout(() => {
    const anyOpen = [...document.querySelectorAll('[id$="-modal"]')].some((m) => !m.classList.contains("hidden"));
    if (!anyOpen) nurTourOpen();
  }, 1200);
}

// ---- 6) back to top · 7) "/" shortcut -------------------------------------------
window.addEventListener("scroll", () => {
  const b = document.getElementById("nur-top");
  if (b) b.classList.toggle("nur-show", window.scrollY > 700 && !!ui.currentUser);
}, { passive: true });
function nurToTop() { window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }
window.addEventListener("keydown", (e) => {
  if (!ui.currentUser || e.altKey) return;
  const t = e.target, typing = t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable);
  if ((e.key === "/" && !typing && !e.ctrlKey && !e.metaKey) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k")) {
    e.preventDefault();
    nurOpenSearch();
  }
});

// ---- start -------------------------------------------------------------------------
try { const f = localStorage.getItem("nur45_font"); if (f && f !== "m") document.documentElement.setAttribute("data-nur-fs", f); } catch (e) {}
window.addEventListener("DOMContentLoaded", () => {
  const main = document.getElementById("main-content");
  let toured = false;
  if (main && window.MutationObserver) new MutationObserver(() => {
    nurAfterRender();
    if (!toured && ui.currentUser) { toured = true; nurMaybeTour(); }
  }).observe(main, { childList: true });
  let f = "m"; try { f = localStorage.getItem("nur45_font") || "m"; } catch (e) {}
  nurSetFont(f);
  nurAfterRender();
});
