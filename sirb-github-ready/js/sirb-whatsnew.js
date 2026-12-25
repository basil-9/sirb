// ============================================================================
// "What's new" + the site tour covering everything.
// - A one-time "وش الجديد في سرب؟" window after login, reopenable from the sidebar.
// - NUR_TOUR (the existing guided tour) is extended in place: the clinical card points to its
//   new home inside My Courses, and cards are added for every new part of the site.
// ============================================================================
const SP_NEW_KEY = "sirb_whatsnew_dec2026d";
const SP_NEW = [
  { ic: "target", c: "#5FB4FF", t: "ترتيب جديد للموقع", d: "كل شي صار في خمسة أقسام: الرئيسية، الدراسة، التقويم والمهام، المذاكرة والأدوات، مساحتي. ما انحذفت ميزة، بس صار لكل صفحة مكان واحد.", go: "navigateTo('home')", btn: "افتح الرئيسية" },
  { ic: "tree", c: "#7cbf5a", t: "عالمك في غابة التركيز", d: "كل جلسة تكملها تزرع نبتة في عالمك ثلاثي الأبعاد، وشجرتك تكبر بالجلسات المكتملة فقط. اختر الوقت والأجواء وصوت الطبيعة، ومدة الجلسة والاستراحة.", go: "ui.nurStudyTab='grove';navigateTo('study')", btn: "افتح الغابة" },
  { ic: "target", c: "#FFB347", t: "تحديات أسبوعية ضمن أهدافك", d: "ثلاثة تحديات كل أسبوع لكل الدفعة، تنحسب من مذاكرتك وتسليماتك الفعلية وتزيد نقاطك في منافسة الدفعة. ما فيه نقاط لفتح الصفحات.", go: "ui.spHubTab='goals';navigateTo('sp-hub')", btn: "افتح أهدافي" },
  { ic: "cards", c: "#4FB5E8", t: "مساحتي", d: "محفظتك وبطاقتك وإحصائياتك وإعدادات حسابك في قسم واحد. اقلب بطاقتك واحفظها أو اطبعها.", go: "arGo('me')", btn: "افتح مساحتي" },
  { ic: "spark", c: "#D98FB8", t: "عالم الثيمات", d: "ثمانية عوالم، كل واحد له شكله وخلفيته وحركته، ومنها مكة العصر الذهبي بمدينة ثلاثية الأبعاد. عاين على الموقع نفسه قبل ما تطبق.", go: "nurOpenThemes()", btn: "افتح عالم الثيمات" },
  { ic: "chart", c: "#5FB4FF", t: "إحصائياتي وتقريرك الأسبوعي", d: "وقتك وجلساتك وتقدم مقرراتك ومهامك في صفحة وحدة، مع رسم تفاعلي ومقارنة بين الأسابيع وتقرير تقدر تشاركه.", go: "ui.spHubTab='analytics';navigateTo('sp-hub')", btn: "افتح إحصائياتي" },
  { ic: "steth", c: "#38bdf8", t: "التدريب السريري داخل مقرراتي", d: "جدول التدريب والمستشفى والمتطلبات والمشرف وقائمة المهارات صارت كلها في بطاقة «التدريب السريري» داخل صفحة المقررات.", go: "navigateTo('courses','sp-clinical')", btn: "افتح التدريب السريري" },
  { ic: "grip", c: "#86ADD8", t: "رتّب محاضراتك بنفسك", d: "داخل أي مقرر اسحب المحاضرة من المقبض أو اضغطه للنقل، أو اختر الأحدث أولاً أو الأقدم أولاً. ترتيبك خاص فيك وما يغيّر شي عند زملائك.", go: "navigateTo('courses')", btn: "افتح مقرراتي" },
  { ic: "mic", c: "#f43f5e", t: "تنبيهات صوتية مع مرفقات", d: "التنبيهات العاجلة ممكن يكون معها رسالة صوتية وملفات مرفقة. الصوت ما يشتغل إلا إذا ضغطت تشغيل، والمرفقات تفتح من البانر أو الإشعارات.", go: "toggleNotificationsDropdown()", btn: "افتح الإشعارات" },
  { ic: "target", c: "#c4a7e7", t: "المواعيد ومنافسة الدفعة", d: "صفحة المواعيد ترتب لك أهم ما عليك الآن مع خط زمني لأسبوعين. والمنافسة صارت اختيارية: ما ينرسل أي شي عنك قبل ما تختار تشارك باسمك أو كمجهول.", go: "navigateTo('cmd')", btn: "افتح المواعيد" },
  { ic: "spark", c: "#f59e0b", t: "عربي و English", d: "غيّر لغة الواجهة من «مساحتي» ثم «الإعدادات». أسماء المقررات والملفات تبقى بلغتها الأصلية.", go: "navigateTo('settings')", btn: "إعدادات اللغة والخصوصية" }
];
function spNewOpen() {
  let m = document.getElementById("sp-new-modal");
  if (!m) { m = document.createElement("div"); m.id = "sp-new-modal"; m.className = "hidden fixed inset-0 z-[72] bg-black/70 backdrop-blur-sm items-center justify-center p-3 sm:p-4"; m.onclick = (e) => { if (e.target === m) spNewClose(); }; document.body.appendChild(m); }
  m.innerHTML = `
    <div class="w-full max-w-3xl max-h-[92vh] flex flex-col bg-card border border-theme rounded-3xl shadow-2xl sp-pop overflow-hidden" role="dialog" aria-modal="true" aria-labelledby="sp-new-h">
      <div class="p-5 border-b border-theme flex items-start justify-between gap-3 sp-new-head">
        <div><div class="text-[11px] font-black text-amber-400">تحديث ديسمبر 2026</div><h3 id="sp-new-h" class="font-black text-lg sm:text-xl">وش الجديد في سرب؟</h3>
          <p class="text-xs text-muted mt-1">الموقع صار أوضح وأقصر، وكل ميزاتك وبياناتك مثل ما هي.</p></div>
        <button type="button" onclick="spNewClose()" class="w-9 h-9 rounded-xl bg-soft border border-theme shrink-0" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button>
      </div>
      <div class="p-4 sm:p-5 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-3">
        ${SP_NEW.map((x, i) => `
          <div class="sp-new-card" style="--c:${x.c};--d:${i * 60}ms">
            <span class="sp-new-ic">${spIcon(x.ic)}</span>
            <div class="flex-1 min-w-0"><div class="font-black text-sm">${x.t}</div><p class="text-[11.5px] text-muted leading-6 mt-1">${x.d}</p>
              <button type="button" onclick="spNewClose();${x.go}" class="mt-2 text-[11.5px] font-black" style="color:var(--c)">${x.btn} <i class="fa-solid fa-arrow-left text-[10px] mr-1"></i></button></div>
          </div>`).join("")}
      </div>
      <div class="p-4 border-t border-theme flex flex-wrap gap-2 justify-end">
        <button type="button" onclick="spNewClose();nurTourOpen()" class="px-4 py-2.5 rounded-xl bg-soft border border-theme text-xs font-extrabold"><i class="fa-solid fa-compass ml-1"></i> الجولة التعريفية الكاملة</button>
        <button type="button" onclick="spNewClose()" class="btn-primary text-xs px-5 py-2.5">تمام، فهمت</button>
      </div>
    </div>`;
  m.classList.remove("hidden"); m.classList.add("flex");
  setTimeout(() => { const b = m.querySelector(".btn-primary"); if (b) b.focus(); }, 40);
}
function spNewClose() {
  try { localStorage.setItem(SP_NEW_KEY, "done"); } catch (e) {}
  const m = document.getElementById("sp-new-modal"); if (m) { m.classList.add("hidden"); m.classList.remove("flex"); }
}
document.addEventListener("keydown", (e) => { const m = document.getElementById("sp-new-modal"); if (e.key === "Escape" && m && !m.classList.contains("hidden")) spNewClose(); });

// ---------- the full tour: updated card + new cards ----------
(function () {
  if (typeof NUR_TOUR === "undefined" || NUR_TOUR.__sp) return;
  NUR_TOUR.__sp = true;
  const clin = NUR_TOUR.find((x) => /clinical/.test(x.go || ""));
  if (clin) Object.assign(clin, {
    t: "التدريب السريري (داخل مقرراتي)",
    d: "في صفحة «مقرراتي» بطاقة «التدريب السريري» فيها أيام التدريب بقائمة وتقويم، والدورات الأسبوعية، والمستشفى والقسم، والمتطلبات، والمشرف، وإعلانات التدريب، وقائمة المهارات بثلاث حالات (مارستها، تحتاج تدريب، أتقنتها)، والمرجع السريع للقيم الطبيعية.",
    tags: ["داخل مقرراتي", "قائمة المهارات", "جدول المستشفى"], go: "navigateTo('courses','sp-clinical')", btn: "افتح التدريب السريري"
  });
  const crs = NUR_TOUR.find((x) => /navigateTo\('courses'\)/.test(x.go || ""));
  if (crs) { crs.d += " وتقدر ترتّب محاضرات كل مقرر بنفسك بالسحب أو بالأحدث والأقدم، ولكل مقرر شريط أدوات وملاحظات خاصة فيك."; crs.tags = crs.tags.concat(["ترتيب المحاضرات"]); }
  const add = [
    { i: "fa-seedling", tone: "bg-emerald-500/15 text-emerald-400", t: "غابة التركيز (الشجرة ثلاثية الأبعاد)",
      d: "من «المذاكرة والأدوات» اختر مدة الجلسة وابدأ. شجرتك تكبر على 6 مراحل بالجلسات المكتملة فقط، وكل جلسة تزرع نبتة في عالمك. تقدر تختار الوقت والأجواء وصوت الطبيعة، وتعاين أي مرحلة جاية بدون ما يتغير شي. كل 600 دقيقة تكمّل شجرة وتنضم لـ«غابتي»، والمؤقت يكمل حتى لو تنقلت بين الصفحات.",
      tags: ["6 مراحل", "معاينة شجرتك", "غابتي"], go: "ui.nurStudyTab='grove';navigateTo('study')", btn: "افتح غابة التركيز" },
    { i: "fa-chart-pie", tone: "bg-violet-500/15 text-violet-400", t: "إحصائياتي وأهدافي",
      d: "تحليلاتك مع تقرير أسبوعي، وتحديات الأسبوع، ومخطط مذاكرة تربطه باختبار أو أسايمنت، وأهداف أسبوعية، ومكتبتك (ملاحظات المقررات والبطاقات المصنوعة من بنك الأسئلة).",
      tags: ["مخطط المذاكرة", "الأهداف", "مكتبتي"], go: "ui.spHubTab='analytics';navigateTo('sp-hub')", btn: "افتح إحصائياتي" },
    { i: "fa-trophy", tone: "bg-amber-500/15 text-amber-400", t: "منافسة الدفعة (اختيارية)",
      d: "ترتيب أسبوعي وشهري وعام بين طلاب دفعتك. النقاط من جلسات التركيز والمهام والتسليمات وجلسات البطاقات والإنجازات، ولكل نشاط حد يومي وما ينحسب مرتين. تشارك باسمك أو كمجهول أو ما تشارك، وفي نفس الصفحة سجل يوضح سبب كل نقطة.",
      tags: ["أسبوعي / شهري / عام", "سجل النقاط", "منافسة عادلة"], go: "ui.spHubTab='board';navigateTo('sp-hub')", btn: "افتح المنافسة" },
    { i: "fa-user-shield", tone: "bg-sky-500/15 text-sky-400", t: "الخصوصية واللغة",
      d: "من «مساحتي» ثم «الإعدادات» تختار تظهر باسمك في المنافسة أو كمشارك مجهول (اسمك ما يُرسل أصلاً)، وتختار لغة الواجهة عربي أو English. زر اللغة موجود كمان في الأعلى وفي القائمة الجانبية.",
      tags: ["مشارك مجهول", "عربي / English"], go: "navigateTo('settings')", btn: "افتح الإعدادات" },
    { i: "fa-microphone", tone: "bg-rose-500/15 text-rose-400", t: "التنبيهات الصوتية والمرفقات",
      d: "بعض التنبيهات العاجلة يكون معها رسالة صوتية أو ملفات. تسمعها من زر التشغيل في البانر أو في قائمة الإشعارات، والصوت ما يشتغل إلا إذا ضغطت. وللإدارة: تسجيل بأزرار كاملة، ومرفقات، ومعاينة قبل النشر.",
      tags: ["تشغيل يدوي", "مرفقات", "معاينة قبل النشر"], go: "toggleNotificationsDropdown()", btn: "افتح الإشعارات" }
  ];
  const at = NUR_TOUR.findIndex((x) => /nurOpenSearch/.test(x.go || ""));
  NUR_TOUR.splice(at >= 0 ? at : NUR_TOUR.length, 0, ...add);
  NUR_TOUR.forEach((x, i) => { x.n = String(i + 1).padStart(2, "0"); });
  // whoever finishes the full tour has seen the new parts too
  if (typeof nurTourEnd === "function") {
    const base = nurTourEnd;
    nurTourEnd = function () { try { localStorage.setItem(SP_NEW_KEY, "done"); } catch (e) {} return base.apply(this, arguments); };
  }
})();

// ---------- when to show "what's new" ----------
SP_AFTER.push(() => {
  const side = document.querySelector('#sidebar button[onclick*="nurTourOpen"]');
  if (side && !document.getElementById("sp-new-side")) {
    const b = document.createElement("button"); b.id = "sp-new-side"; b.type = "button"; b.className = side.className;
    b.innerHTML = '<i class="fa-solid fa-gift"></i> وش الجديد؟'; b.onclick = () => { if (window.innerWidth < 1024) toggleMobileSidebar(); spNewOpen(); };
    side.insertAdjacentElement("afterend", b);
  }
  if (!ui.currentUser || ui.currentUser.status === "pending" || spNewOpen.tried) return;
  spNewOpen.tried = true;
  let seen = "done", toured = "done";
  try { seen = localStorage.getItem(SP_NEW_KEY); toured = localStorage.getItem("nur45_tour_v2"); } catch (e) {}
  if (seen || !toured) return;   // new students get the full tour (which includes all of this) instead
  setTimeout(() => {
    const anyOpen = [...document.querySelectorAll('[id$="-modal"]')].some((m) => !m.classList.contains("hidden"));
    if (!anyOpen && ui.currentUser) spNewOpen();
  }, 1600);
});
