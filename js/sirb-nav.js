// ============================================================================
// SIRB navigation — one map of every destination, used by the sidebar submenus,
// the collapsed rail, the phone bar and the universal search (sections: arch.js).
// Nothing is removed from the original menu: same buttons, same routes, and the
// same role checks (isEffectiveAdmin / isFounder / isHeadLeader).
// ============================================================================
const NV_P = {   // one line-icon family, 24px, with a soft duotone fill (.f)
  home: '<path class="f" d="M5 10.5 12 4l7 6.5V20H5z"/><path d="M3.5 11.5 12 4l8.5 7.5"/><path d="M5.5 10v9.5h13V10"/><path d="M10 19.5v-5h4v5"/>',
  book: '<path class="f" d="M12 6c-2-1.6-5-2-8.5-1.7V18c3.5-.3 6.5.2 8.5 1.8 2-1.6 5-2.1 8.5-1.8V4.3C17 4 14 4.4 12 6z"/><path d="M12 6c-2-1.6-5-2-8.5-1.7V18c3.5-.3 6.5.2 8.5 1.8 2-1.6 5-2.1 8.5-1.8V4.3C17 4 14 4.4 12 6zM12 6v13.8"/>',
  exam: '<rect class="f" x="5" y="3.5" width="14" height="17.5" rx="2.5"/><rect x="5" y="3.5" width="14" height="17.5" rx="2.5"/><path d="m8.7 9.2 1.5 1.5 3-3.2M8.7 15.5h6.6M15.3 9.5h.1"/>',
  task: '<path class="f" d="M3.5 4h6v6h-6zM3.5 14h6v6h-6z"/><rect x="3.5" y="4" width="6" height="6" rx="1.7"/><rect x="3.5" y="14" width="6" height="6" rx="1.7"/><path d="M13.5 5.5h7M13.5 9h4.5M13.5 15.5h7M13.5 19H18"/>',
  plan: '<rect class="f" x="9" y="3" width="6" height="5" rx="1.5"/><rect x="9" y="3" width="6" height="5" rx="1.5"/><rect x="3" y="16" width="6" height="5" rx="1.5"/><rect x="15" y="16" width="6" height="5" rx="1.5"/><path d="M12 8v4M6 16v-2.2c0-1 .8-1.8 1.8-1.8h8.4c1 0 1.8.8 1.8 1.8V16"/>',
  card: '<rect class="f" x="3" y="5" width="18" height="14" rx="3"/><rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="8.5" cy="11" r="2"/><path d="M5.8 16c.5-1.5 1.5-2.2 2.7-2.2s2.2.7 2.7 2.2M14.5 10h3.5M14.5 13.5h2.5"/>',
  brain: '<path class="f" d="M12 4.5A3 3 0 0 0 6.5 6 3.5 3.5 0 0 0 4 11.5 3.5 3.5 0 0 0 6 18a3 3 0 0 0 6 .5z"/><path d="M12 4.8A3 3 0 0 0 6.5 6 3.4 3.4 0 0 0 4 11.5 3.5 3.5 0 0 0 6 18a3 3 0 0 0 6 .5zM12 4.8A3 3 0 0 1 17.5 6a3.4 3.4 0 0 1 2.5 5.5A3.5 3.5 0 0 1 18 18a3 3 0 0 1-6 .5z"/><path d="M8.2 9.5c1.3 0 2 .7 2 1.9M15.8 9.5c-1.3 0-2 .7-2 1.9"/>',
  gauge: '<path class="f" d="M3.5 14a8.5 8.5 0 0 1 17 0v4h-17z"/><path d="M5 18.5a8.5 8.5 0 1 1 14 0"/><path d="m12 14 3.8-4.3"/><circle cx="12" cy="14" r="1.4"/><path d="M6.5 14h.8M12 7.5v.8M16.7 14h.8"/>',
  nurse: '<path d="M6 3.5v5a4 4 0 0 0 8 0v-5M10 12.5v2.5a5 5 0 0 0 10 0v-1.5"/><circle class="f" cx="20" cy="11.5" r="2"/><circle cx="20" cy="11.5" r="2"/>',
  stats: '<path d="M4 20h16"/><rect class="f" x="10.2" y="6" width="3.6" height="11" rx="1.2"/><rect x="5" y="11" width="3.6" height="6" rx="1.2"/><rect x="10.2" y="6" width="3.6" height="11" rx="1.2"/><rect x="15.4" y="9" width="3.6" height="8" rx="1.2"/>',
  crown: '<path class="f" d="M4 8l4 3.5L12 5l4 6.5L20 8l-1.5 9h-13z"/><path d="M4 8l4 3.5L12 5l4 6.5L20 8l-1.5 9h-13zM6 20.5h12"/>',
  more: '<rect class="f" x="4" y="4" width="6.5" height="6.5" rx="2"/><rect x="4" y="4" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="2"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="2"/><path d="M16.750 13.8v6M13.750 16.8h6"/>',
  search: '<circle class="f" cx="10.8" cy="10.8" r="6.3"/><circle cx="10.8" cy="10.8" r="6.3"/><path d="m15.5 15.5 5 5"/>',
  chev: '<path d="m7 10 5 5 5-5"/>', side: '<path d="m14.5 7-5 5 5 5"/>',
  tree: '<path class="f" d="M12 15c-4 0-6.5-2.4-6.5-5.4C5.5 6.4 8.4 3 12 3s6.5 3.4 6.5 6.6c0 3-2.5 5.4-6.5 5.4z"/><path d="M12 21v-9M12 15c-4 0-6.5-2.4-6.5-5.4C5.5 6.4 8.4 3 12 3s6.5 3.4 6.5 6.6c0 3-2.5 5.4-6.5 5.4zM12 12.5 9.8 10.3"/>',
  star: '<path class="f" d="m12 3.8 2.5 5.2 5.7.7-4.2 3.9 1.1 5.6-5.1-2.8-5.1 2.8L8 13.6 3.8 9.7 9.5 9z"/><path d="m12 3.8 2.5 5.2 5.7.7-4.2 3.9 1.1 5.6-5.1-2.8-5.1 2.8L8 13.6 3.8 9.7 9.5 9z"/>',
  quiz: '<path class="f" d="M4 5h16v11h-8l-4.5 4V16H4z"/><path d="M5.5 4.5h13A1.5 1.5 0 0 1 20 6v8.5a1.5 1.5 0 0 1-1.5 1.5H12l-4.5 4v-4h-2A1.5 1.5 0 0 1 4 14.5V6a1.5 1.5 0 0 1 1.5-1.5z"/><path d="M10 8.7c.2-1 1-1.5 2-1.5 1.2 0 2.1.7 2.1 1.7 0 1.4-2.1 1.4-2.1 2.7M12 13.6h.01"/>',
  cards: '<rect class="f" x="3.5" y="8" width="12.5" height="12.5" rx="2.5"/><rect x="3.5" y="8" width="12.5" height="12.5" rx="2.5"/><path d="M8 5h9.5A2.5 2.5 0 0 1 20 7.5V17"/>',
  calc: '<rect class="f" x="5" y="3" width="14" height="18" rx="2.7"/><rect x="5" y="3" width="14" height="18" rx="2.7"/><path d="M8.5 7h7M8.7 12h.01M12 12h.01M15.3 12h.01M8.7 16.5h.01M12 16.5h3.3"/>',
  trophy: '<path class="f" d="M7.5 4h9v5a4.5 4.5 0 0 1-9 0z"/><path d="M7.5 4h9v5a4.5 4.5 0 0 1-9 0zM7.5 6H4.3c0 2.3 1.3 3.7 3.4 4M16.5 6h3.2c0 2.3-1.3 3.7-3.4 4M12 13.5V17M8.5 20.5h7M9.8 17h4.4"/>',
  me: '<circle class="f" cx="12" cy="8" r="3.7"/><circle cx="12" cy="8" r="3.7"/><path d="M4.8 20c.8-3.8 3.6-5.8 7.2-5.8s6.4 2 7.2 5.8"/>',
  cal: '<rect class="f" x="3.5" y="5" width="17" height="15.5" rx="3"/><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4M8 14.5l2 2 4-4"/>',
  target: '<circle class="f" cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8"/>',
  lib: '<path class="f" d="M4 4.5h4.2v15H4z"/><path d="M4 4.5h4.2v15H4zM8.2 4.5h4.3v15H8.2zM14.2 6l3.9-1 3 13.7-3.9 1z"/>',
  users: '<circle class="f" cx="9" cy="8.5" r="3.2"/><circle cx="9" cy="8.5" r="3.2"/><path d="M3 19.5c.6-3.3 2.9-5 6-5s5.4 1.7 6 5M15.5 5.7a3 3 0 0 1 0 5.6M17.5 14.9c2 .6 3.1 2.2 3.5 4.6"/>',
  up: '<path class="f" d="M7 18a4 4 0 0 1-.5-8A5.5 5.5 0 0 1 17 9a4.5 4.5 0 0 1 .3 9z"/><path d="M7 18a4 4 0 0 1-.5-8A5.5 5.5 0 0 1 17 9a4.5 4.5 0 0 1 .3 9M12 20.5v-8M9 15l3-3 3 3"/>',
  horn: '<path class="f" d="M4 10v4h3l7 4V6l-7 4z"/><path d="M4 10v4h3l7 4V6L7 10zM7.5 14l1 5h2.3l-1-4M17.5 9c1.3 1.7 1.3 4.3 0 6"/>',
  shield: '<path class="f" d="M12 3.5 19 6v5.5c0 4.5-2.9 7.7-7 9-4.1-1.3-7-4.5-7-9V6z"/><path d="M12 3.5 19 6v5.5c0 4.5-2.9 7.7-7 9-4.1-1.3-7-4.5-7-9V6zM9 12l2.2 2.2L15.2 10"/>',
  lang: '<circle class="f" cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.3 3.7 5.2 3.7 8.5s-1.2 6.2-3.7 8.5c-2.5-2.3-3.7-5.2-3.7-8.5S9.5 5.8 12 3.5z"/>',
  share: '<circle class="f" cx="17.5" cy="5.5" r="2.5"/><circle cx="17.5" cy="5.5" r="2.5"/><circle cx="6.5" cy="12" r="2.5"/><circle cx="17.5" cy="18.5" r="2.5"/><path d="m8.7 10.8 6.6-4M8.7 13.2l6.6 4"/>',
  compass: '<circle class="f" cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="8.5"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
  gift: '<path class="f" d="M4.5 11h15v9.5h-15z"/><path d="M3.5 7.5h17V11h-17zM5 11v9.5h14V11M12 7.5v13M12 7.5C9 7.5 7.5 6.5 7.5 5S9.3 3 10.3 4c1 .9 1.7 3.5 1.7 3.5zM12 7.5c3 0 4.5-1 4.5-2.5S14.7 3 13.7 4c-1 .9-1.7 3.5-1.7 3.5z"/>',
  out: '<path class="f" d="M4 4h9v16H4z"/><path d="M13.5 4.5H6A1.5 1.5 0 0 0 4.5 6v12A1.5 1.5 0 0 0 6 19.5h7.5M10 12h10.5M17 8.5l3.5 3.5-3.5 3.5"/>',
  palette: '<path class="f" d="M12 3.5a8.5 8.5 0 1 0 0 17c1.5 0 2-1 1.6-2.2-.5-1.5.4-2.8 2-2.8h1.9c1.7 0 3-1.3 3-3.2 0-4.9-3.8-8.8-8.5-8.8z"/><path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.5 0 2-1 1.6-2.2-.5-1.5.4-2.8 2-2.8h1.9c1.7 0 3-1.3 3-3.2 0-4.9-3.8-8.8-8.5-8.8zM8 11h.01M11 7.7h.01M15 8.2h.01"/>',
  sun: '<circle class="f" cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>',
  bell: '<path class="f" d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0"/>',
  play: '<circle class="f" cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="8.5"/><path d="m10 8.5 5.5 3.5-5.5 3.5z"/>',
  file: '<path class="f" d="M6 3.5h8l4.5 4.5v12.5H6z"/><path d="M14 3.5H7.5A1.5 1.5 0 0 0 6 5v14a1.5 1.5 0 0 0 1.5 1.5H17a1.5 1.5 0 0 0 1.5-1.5V8zM14 3.5V8h4.5M9 13h6M9 16.5h4"/>'
};
function nvIcon(n, c) { return `<svg class="nv-ic ${c || ""}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${NV_P[n] || NV_P.more}</svg>`; }

// ---------- the map ----------
const nvAdm = () => isEffectiveAdmin(), nvStudy = (t) => () => { ui.nurStudyTab = t; ui.nurQuiz = null; navigateTo("study"); }, nvHub = (t) => () => { ui.spHubTab = t; navigateTo("sp-hub"); }, nvAd = (t) => () => { ui.adminTab = t; navigateTo("admin"); };
const NV_MAP = [
  { k: "home", l: "الرئيسية", ic: "home", w: "البداية الصفحة الرئيسية home" },
  { k: "courses", l: "مقرراتي", ic: "book", w: "مواد محاضرات courses", go: () => { ui.spCourseFilter = "all"; navigateTo("courses"); } },
  { k: "courses:all", l: "كل المقررات", ic: "book", p: "courses", go: () => { ui.spCourseFilter = "all"; navigateTo("courses"); }, on: () => !ui.selectedCourseId && (ui.spCourseFilter || "all") === "all" },
  { k: "courses:theory", l: "المقررات النظرية", ic: "file", p: "courses", go: () => { ui.spCourseFilter = "theory"; navigateTo("courses"); }, on: () => !ui.selectedCourseId && ui.spCourseFilter === "theory" },
  { k: "courses:clinical", l: "التدريب السريري", ic: "nurse", p: "courses", w: "مستشفى مهارات clinical", go: () => spOpenClinical(), on: () => ui.selectedCourseId === "sp-clinical" || ui.page === "clinical" },
  { k: "exams", l: "الاختبارات والجداول", ic: "exam", w: "كويز ميد فاينل جدول exams" },
  { k: "exams:q", l: "الكويزات", ic: "quiz", p: "exams", go: () => { ui.examFilter = "كويز"; navigateTo("exams"); }, on: () => ui.examFilter === "كويز" },
  { k: "exams:m", l: "اختبارات الميد", ic: "exam", p: "exams", go: () => { ui.examFilter = "ميد"; navigateTo("exams"); }, on: () => ui.examFilter === "ميد" },
  { k: "exams:f", l: "الاختبارات النهائية", ic: "exam", p: "exams", go: () => { ui.examFilter = "فاينل"; navigateTo("exams"); }, on: () => ui.examFilter === "فاينل" },
  { k: "tasks", l: "المهام والأسايمنتات", ic: "task", w: "واجبات تسليم assignments tasks" },
  { k: "plan", l: "الخطة الدراسية", ic: "plan", w: "ساعات متطلبات study plan" },
  { k: "card", l: "بطاقتي", ic: "card", w: "انجازاتي مستوى جاهزية card" },
  { k: "study", l: "المذاكرة والأدوات", ic: "brain", w: "study tools" },
  { k: "study:grove", l: "غابة التركيز", ic: "tree", p: "study", w: "مساحة التركيز focus space بومودورو مؤقت شجرة focus timer", go: () => spGOpen(), on: () => ui.nurStudyTab === "grove" },
  { k: "study:favs", l: "المفضلة", ic: "star", p: "study", w: "نجمة favorites", go: nvStudy("favs"), on: () => ui.nurStudyTab === "favs" },
  { k: "study:qbank", l: "بنك الأسئلة", ic: "quiz", p: "study", w: "كويز تحويل ملف الى اسئلة question bank", go: nvStudy("qbank"), on: () => ui.nurStudyTab === "qbank" },
  { k: "study:cards", l: "بطاقات المراجعة", ic: "cards", p: "study", w: "فلاش كارد flashcards", go: nvStudy("cards"), on: () => ui.nurStudyTab === "cards" },
  { k: "sp-hub", l: "لوحتي الدراسية", ic: "gauge", w: "dashboard" },
  { k: "hub:board", l: "منافسة الدفعة", ic: "trophy", p: "sp-hub", w: "ترتيب نقاط leaderboard", go: nvHub("board"), on: () => ui.spHubTab === "board" },
  { k: "hub:analytics", l: "تحليلاتي", ic: "stats", p: "sp-hub", w: "احصائياتي الملخص تقرير اسبوعي دقائق analytics my stats", go: nvHub("analytics"), on: () => ui.spHubTab === "analytics" },
  { k: "hub:planner", l: "مخطط المذاكرة", ic: "cal", p: "sp-hub", w: "تقويم planner", go: nvHub("planner"), on: () => ui.spHubTab === "planner" },
  { k: "hub:goals", l: "أهدافي", ic: "target", p: "sp-hub", w: "اهداف اسبوعية goals", go: nvHub("goals"), on: () => ui.spHubTab === "goals" },
  { k: "hub:library", l: "مكتبتي", ic: "lib", p: "sp-hub", w: "ملاحظات library", go: nvHub("library"), on: () => ui.spHubTab === "library" },
  { k: "stats", l: "لوحة الإحصائيات", ic: "stats", adm: 1, ok: () => nvAdm() && isFounder() },
  { k: "admin", l: "لوحة الإدارة", ic: "crown", adm: 1, ok: nvAdm },
  { k: "admin:requests", l: "طلبات الانضمام", ic: "users", p: "admin", adm: 1, ok: nvAdm, go: nvAd("requests"), on: () => ui.adminTab === "requests" },
  { k: "admin:termCourses", l: "مواد الترم", ic: "book", p: "admin", adm: 1, ok: nvAdm, go: nvAd("termCourses"), on: () => ui.adminTab === "termCourses" },
  { k: "admin:content", l: "محتوى المقررات", ic: "up", p: "admin", adm: 1, ok: nvAdm, go: nvAd("content"), on: () => ui.adminTab === "content" },
  { k: "admin:exams", l: "الاختبارات والأسايمنتات", ic: "exam", p: "admin", adm: 1, ok: nvAdm, go: nvAd("exams"), on: () => ui.adminTab === "exams" },
  { k: "admin:schedules", l: "الجداول (الترم والأسبوعي)", ic: "cal", p: "admin", adm: 1, ok: nvAdm, go: nvAd("schedules"), on: () => ui.adminTab === "schedules" },
  { k: "admin:comms", l: "التنبيهات والتصويتات", ic: "horn", p: "admin", adm: 1, ok: nvAdm, go: nvAd("comms"), on: () => ui.adminTab === "comms" },
  { k: "admin:leaders", l: "إدارة الليدرات", ic: "shield", p: "admin", adm: 1, ok: () => nvAdm() && (isFounder() || isHeadLeader()), go: nvAd("leaders"), on: () => ui.adminTab === "leaders" },
  { k: "admin:cloud", l: "الأمان والسحاب", ic: "shield", p: "admin", adm: 1, ok: () => nvAdm() && isFounder(), go: nvAd("cloud"), on: () => ui.adminTab === "cloud" }
];
const NV_ACT = [   // existing actions, each calls the original function
  { k: "a:search", l: "بحث شامل", ic: "search", go: () => nurOpenSearch(), nos: 1 },
  { k: "a:themes", l: "الثيمات وحجم الخط", ic: "palette", w: "ثيم مظهر شتاء مكة themes font", go: () => nurOpenThemes() },
  { k: "a:mode", l: "الوضع الفاتح والداكن", ic: "sun", w: "ليلي نهاري dark light", go: () => toggleTheme() },
  { k: "a:lang", l: "English / العربية", ic: "lang", w: "لغة انجليزي language", go: () => spToggleLang(), skip: 1 },
  { k: "a:push", l: "إشعارات الجوال", ic: "bell", w: "تنبيهات notifications", go: () => registerRealMobilePush(ui.currentUser) },
  { k: "a:tour", l: "الجولة التعريفية", ic: "compass", w: "شرح مساعدة help tour", go: () => nurTourOpen() },
  { k: "a:new", l: "وش الجديد؟", ic: "gift", w: "تحديث مزايا whats new", go: () => spNewOpen() },
  { k: "a:share", l: "مشاركة رابط الموقع", ic: "share", w: "share", go: () => shareSirbSite() },
  { k: "a:out", l: "تسجيل الخروج", ic: "out", w: "logout", go: () => logoutUser(), bad: 1 }
];
const NV_BY = Object.fromEntries([...NV_MAP, ...NV_ACT].map((x) => [x.k, x]));
function nvOk(x) { try { return !x.ok || !!x.ok(); } catch (e) { return false; } }
function nvSubs(page) { return NV_MAP.filter((x) => x.p === page && nvOk(x)); }
function nvGo(k) {
  const x = NV_BY[k]; if (!x || !nvOk(x)) return;
  nvFly(null);
  const s = document.getElementById("nur-search-modal"); if (s && !s.classList.contains("hidden") && k !== "a:search") closeModal("nur-search-modal");
  if (x.p === "exams" || k === "exams") { if (k === "exams") ui.examFilter = "الكل"; }
  if (x.go) x.go(); else navigateTo(k);
}
// numbers that need attention: exams still ahead, and work not handed in yet
function nvCounts() {
  const now = Date.now(), uid = spUid();
  const ex = (shared.exams || []).filter((e) => matchesSection(e.section) && !(spExamTs(e) < now));
  const { assignments, tasks } = getVisibleTasksAndAssignments();
  const due = [...assignments.filter((a) => !userProgress.submittedAssignments[a.id]).map((a) => ({ k: "assign", id: a.id, t: a.title, c: a.courseCode, due: a.due, ts: spDueTs(a.due) })),
    ...tasks.filter((t) => !(t.doneBy || []).map(String).includes(uid) && !t.done).map((t) => ({ k: "task", id: t.id, t: t.title, c: t.courseCode, due: t.due, ts: spDueTs(t.due) }))]
    .sort((a, b) => (a.ts || Infinity) - (b.ts || Infinity));
  return { exams: ex.sort((a, b) => spExamTs(a) - spExamTs(b)), due, hot: due.some((d) => d.ts && d.ts - now < 864e5) };
}

// ---------- layout mode: phone / tablet rail / desktop full or rail ----------
function nvMode() {
  const h = document.documentElement, w = window.innerWidth, sb = document.getElementById("sidebar"); if (!sb) return;
  let pref = null; try { pref = localStorage.getItem("sirb_nav"); } catch (e) {}
  let m = "phone";
  if (w >= 1024) m = pref === "rail" || (!pref && w < 1200) ? "rail" : "full";
  else if (w >= 768) m = sb.classList.contains("translate-x-full") ? "rail" : "over";
  h.classList.toggle("nv-tab", w >= 768 && w < 1024);
  if (h.dataset.nv !== m) { h.dataset.nv = m; nvFly(null); [60, 360].forEach((t) => setTimeout(ngPill, t)); }
  const t = document.getElementById("nv-fold"); if (t) { const open = m === "full"; t.setAttribute("aria-expanded", String(open)); t.setAttribute("aria-label", open ? "طي القائمة" : "توسيع القائمة"); }
}
function nvFold() {
  const full = document.documentElement.dataset.nv === "full";
  try { localStorage.setItem("sirb_nav", full ? "rail" : "full"); } catch (e) {}
  nvMode();
}

// ---------- sidebar ----------
const NV_ICON_OF = { home: "home", courses: "book", exams: "exam", tasks: "task", plan: "plan", card: "card", study: "brain", clinical: "nurse", "sp-hub": "gauge", stats: "stats", admin: "crown" };
function nvBuild() {
  const sb = document.getElementById("sidebar"); if (!sb || sb.dataset.nvBuilt) return; sb.dataset.nvBuilt = "1";
  const old = sb.querySelector("nav"), keep = document.createElement("div"); keep.id = "nv-old"; keep.hidden = true; keep.append(...old.childNodes); old.append(keep);
  AR_SEC.forEach((x) => {
    const row = document.createElement("div"); row.className = "nv-row"; row.dataset.pg = x.k; if (x.adm) row.id = "nv-adm";
    const b = document.createElement("button"); b.type = "button"; b.className = "nav-item"; b.dataset.sec = x.k; b.dataset.ar = x.k; b.dataset.nvL = x.l; b.innerHTML = `<span class="flex items-center gap-3">${nvIcon(x.ic, x.adm ? "nv-gold" : "")} ${x.l}</span><em class="nv-bdg nv-zero" data-i18n-skip></em>`; row.append(b);
    if (x.s.length > 1) {
      const t = document.createElement("button"); t.type = "button"; t.className = "nv-tog"; t.innerHTML = nvIcon("chev"); t.setAttribute("aria-expanded", "false"); t.setAttribute("aria-label", "فتح القائمة الفرعية"); t.setAttribute("aria-controls", "nv-sub-" + x.k); t.addEventListener("click", () => nvOpen(x.k, !row.classList.contains("nv-open")));
      const u = document.createElement("div"); u.className = "nv-subs"; u.id = "nv-sub-" + x.k; u.inert = true; u.innerHTML = '<div class="nv-subs-in"></div>'; row.append(t, u);
    }
    keep.before(row);
  });
  const pill = document.getElementById("ng-pill"); if (pill) old.append(pill);   // the moving light belongs to the visible list
  // quick search, under the logo
  const head = sb.firstElementChild, nav = sb.querySelector("nav");
  const q = document.createElement("button"); q.type = "button"; q.id = "nv-search"; q.innerHTML = `${nvIcon("search")}<span>بحث سريع</span><kbd data-i18n-skip>Ctrl K</kbd>`; q.setAttribute("aria-label", "بحث شامل"); q.dataset.nvL = "بحث شامل";
  q.addEventListener("click", () => { if (window.innerWidth < 1024 && !sb.classList.contains("translate-x-full")) toggleMobileSidebar(); nurOpenSearch(); });
  head.after(q);
  const f = document.createElement("button"); f.type = "button"; f.id = "nv-fold"; f.innerHTML = nvIcon("side"); f.addEventListener("click", nvFold); sb.appendChild(f);
  // footer: the profile opens «مساحتي»; the services that lived here are in the settings page
  const foot = nav.nextElementSibling; foot.classList.add("nv-foot"); keep.append(...foot.querySelectorAll(":scope > button"));
  // open state follows the off-canvas class on tablets
  new MutationObserver(nvMode).observe(sb, { attributes: true, attributeFilter: ["class"] });
  // flyout for the collapsed rail
  const over = (e) => {
    if (document.documentElement.dataset.nv !== "rail") return;
    const b = e.target.closest && e.target.closest(".nav-item, #nv-search"); if (b) nvFly(b);
  };
  sb.addEventListener("pointerover", (e) => { if (e.pointerType !== "touch") over(e); }); sb.addEventListener("focusin", (e) => { if (e.target.matches && e.target.matches(":focus-visible")) over(e); });
  sb.addEventListener("pointerleave", () => nvFlyLater());
}
function nvOpen(pg, open) {
  document.querySelectorAll("#sidebar .nv-row").forEach((r) => {
    const o = r.dataset.pg === pg && open; r.classList.toggle("nv-open", o);
    const t = r.querySelector(".nv-tog"); if (t) { t.setAttribute("aria-expanded", String(o)); r.querySelector(".nv-subs").inert = !o; }
  });
  clearTimeout(nvOpen.t); nvOpen.t = setTimeout(() => {
    const r = open && document.querySelector(`#sidebar .nv-row[data-pg="${pg}"]`), n = document.querySelector("#sidebar > nav");
    if (r && r.offsetParent && n) { const a = r.getBoundingClientRect(), b = n.getBoundingClientRect(); if (a.bottom > b.bottom - 8) n.scrollBy({ top: Math.min(a.bottom - b.bottom + 12, a.top - b.top - 8), behavior: ngCalm() ? "auto" : "smooth" }); }
    ngPill();
  }, 340); requestAnimationFrame(ngPill);
}
function nvSubHTML(sec) { const x = arSec(sec), k = arCur(), n = nvCounts(), num = { exams: n.exams.length, tasks: n.due.length }; return !x || x.s.length < 2 ? "" : arSubs(x).map((y) => `<button type="button" class="nv-sub ${y.k === k ? "on" : ""}" data-nv="${y.k}" ${y.k === k ? 'aria-current="page"' : ""}>${nvIcon(y.ic)}<span>${y.l}</span>${num[y.k] ? `<em class="${y.k === "tasks" && n.hot ? "nv-hot" : ""}" data-i18n-skip>${num[y.k]}</em>` : ""}</button>`).join(""); }
function nvFlyLater() { clearTimeout(nvFly.t); nvFly.t = setTimeout(() => nvFly(null), 160); }
function nvFly(b) {
  let f = document.getElementById("nv-fly"); clearTimeout(nvFly.t);
  if (!b) { if (f) { f.classList.remove("on"); f.dataset.for = ""; } return; }
  if (!f) { f = document.createElement("div"); f.id = "nv-fly"; document.body.appendChild(f); f.addEventListener("pointerenter", () => clearTimeout(nvFly.t)); f.addEventListener("pointerleave", nvFlyLater); }
  const pg = b.dataset.sec || b.id; if (f.dataset.for === pg && f.classList.contains("on")) return; f.dataset.for = pg;
  const subs = b.dataset.sec ? nvSubHTML(b.dataset.sec) : "";
  f.innerHTML = `<b>${b.dataset.nvL}</b>${subs ? `<div class="nv-tree">${subs}</div>` : ""}`; f.classList.toggle("nv-tip", !subs); f.classList.add("on");
  const r = b.getBoundingClientRect(), rtl = document.documentElement.dir !== "ltr", H = f.offsetHeight;
  f.style.top = Math.max(8, Math.min(window.innerHeight - H - 8, subs ? r.top - 4 : r.top + r.height / 2 - H / 2)) + "px";
  f.style.left = rtl ? "auto" : r.right + 14 + "px"; f.style.right = rtl ? window.innerWidth - r.left + 14 + "px" : "auto";
}
document.addEventListener("click", (e) => { const b = e.target.closest && e.target.closest("[data-nv]"); if (b && b.tagName === "BUTTON") nvGo(b.dataset.nv); }, true);   // capture: windows stop clicks from bubbling

// ---------- a tool tile ----------
function nvTile(x, badge) { return `<button type="button" class="nv-tile ${x.bad ? "nv-bad" : ""} ${ui.page === x.k || (x.p === ui.page && x.on && x.on()) ? "on" : ""}" data-nv="${x.k}"><span class="nv-tile-ic">${nvIcon(x.ic)}${badge ? `<em data-i18n-skip>${badge}</em>` : ""}</span><span ${x.skip ? "data-i18n-skip" : ""}>${x.l}</span></button>`; }

// ---------- phone bar ----------
function nvBar() {
  const n = document.getElementById("nur-bottom-nav"), L = AR_SEC.filter((x) => !x.adm); if (!n) return;
  if (!n.dataset.nvBuilt) { n.dataset.nvBuilt = "1"; n.innerHTML = `<span id="nv-bind" aria-hidden="true"></span>` + L.map((x) => `<button type="button" data-ar="${x.k}" aria-label="${x.l}">${nvIcon(x.ic)}<span>${x.b}</span><em data-i18n-skip hidden></em></button>`).join(""); }
  const k = arOf(arCur()).k, i = L.findIndex((x) => x.k === k);
  n.querySelectorAll("button").forEach((b, j) => { b.classList.toggle("is-on", j === i); if (j === i) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); }); n.style.setProperty("--i", Math.max(0, i)); n.classList.toggle("nv-none", i < 0);
}
function nvPaint() {
  if (!ui.currentUser) return;
  nvBuild(); nvBar(); if (!document.documentElement.dataset.nv) nvMode();   // width is only read on resize, never during a render
  const c = nvCounts(), sec = arOf(arCur()).k, pend = nvAdm() ? (shared.pendingUsers || []).filter((p) => canManageSection(p.section)).length : 0;
  const set = (id, n, hot) => { const e = document.getElementById(id); if (!e) return; e.textContent = n; e.classList.toggle("nv-zero", !n); e.classList.toggle("nv-hot", !!hot && !!n); };
  set("nav-exams-badge", c.exams.length); set("nav-tasks-badge", c.due.length, c.hot);
  const tb = document.querySelector('#nur-bottom-nav [data-ar="cal"] em'); if (tb) { tb.textContent = c.due.length > 9 ? "9+" : c.due.length; tb.hidden = !c.due.length; tb.classList.toggle("nv-hot", c.hot); }
  document.querySelectorAll("#sidebar .nv-row").forEach((r) => {
    const k = r.dataset.pg, s = r.querySelector(".nv-subs-in"), h = nvSubHTML(k), b = r.querySelector(".nav-item"), e = b.querySelector(".nv-bdg"), n = k === "cal" ? c.due.length + c.exams.length : k === "adm" ? pend : 0;
    r.classList.toggle("hidden", !arOk(arSec(k))); if (s && s.dataset.h !== h) { s.dataset.h = h; s.innerHTML = h; } b.classList.toggle("active", k === sec); if (k === sec) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
    e.textContent = n; e.classList.toggle("nv-zero", !n); e.classList.toggle("nv-hot", k === "adm" ? !!n : c.hot);
  });
  if (nvPaint.pg !== sec) { nvPaint.pg = sec; nvOpen(sec, true); }
  const av = document.getElementById("sidebar-avatar"); if (av) { const box = av.parentElement; if (!box.dataset.nvL) { box.dataset.nvL = "1"; box.setAttribute("role", "button"); box.tabIndex = 0; box.setAttribute("aria-label", "مساحتي"); box.addEventListener("click", () => arGo("me")); box.addEventListener("keydown", (e) => { if (e.key === "Enter") arGo("me"); }); } }
}

// ---------- universal search ----------
function nvNorm(s) { return String(s || "").toLowerCase().replace(/[\u064B-\u0652\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)); }
const NV_TYPE = { video: "مقطع", collection: "تجميع", slide: "سلايد", summary: "ملخص" };
function nvWhere(x) { const s = AR_SEC.find((y) => y.s.includes(x.k)) || (x.p && AR_SEC.find((y) => y.s.some((k) => k === x.p || k.startsWith(x.p + ":")))); return s && s.l !== x.l ? s.l : ""; }
function nvFind(raw) {
  const ws = nvNorm(raw).trim().split(/\s+/).filter(Boolean), has = (...xs) => { const t = nvNorm(xs.join(" ")); return ws.every((w) => t.includes(w)); }, out = [];
  const add = (g, ic, t, s, go, nv) => out.push({ g, ic, t, s, go, nv });
  NV_MAP.filter((x) => x.k !== "courses" && x.k !== "wallet" && nvOk(x) && has(x.l, spTr(x.l) || "", x.w || "", nvWhere(x))).sort((a, b) => (nvNorm(b.l).includes(ws[0]) ? 1 : 0) - (nvNorm(a.l).includes(ws[0]) ? 1 : 0)).slice(0, 8).forEach((x) => add("صفحات وأدوات", x.ic, x.l, nvWhere(x) || "صفحة", "", x.k));
  NV_ACT.filter((x) => !x.nos && has(x.l, spTr(x.l) || "", x.w || "")).forEach((x) => add("صفحات وأدوات", x.ic, x.l, "إعداد", "", x.k));
  (shared.courses || []).forEach((c) => {
    if (has(c.name, c.code, c.instructor)) add("المقررات", "book", c.name, `مقرر • ${c.code}`, `nurSearchGo('course',${nurJ(c.id)})`);
    (c.items || []).forEach((it) => { if (matchesSection(it.section) && has(it.title, it.meta, c.code)) add("المحتوى", it.type === "video" ? "play" : "file", it.title, `${c.code} • ${NV_TYPE[it.type] || "ملف"}`, `nurSearchGo('${it.type === "video" ? "video" : "file"}',${nurJ(c.id)},${nurJ(it.id)})`); });
  });
  (shared.exams || []).filter((e) => matchesSection(e.section) && has(e.title, e.courseCode, e.kind, e.hall)).forEach((e) => add("الاختبارات والمهام", "exam", e.title, `اختبار • ${formatArabicDate(e.date)}`, "nurSearchGo('exams')"));
  const { assignments, tasks } = getVisibleTasksAndAssignments();
  assignments.filter((a) => has(a.title, a.courseCode, a.notes)).forEach((a) => add("الاختبارات والمهام", "task", a.title, `أسايمنت • ${a.courseCode}`, "nurSearchGo('tasks')"));
  tasks.filter((t) => has(t.title, t.courseCode)).forEach((t) => add("الاختبارات والمهام", "task", t.title, "مهمة", "nurSearchGo('tasks')"));
  (shared.weeklySchedule || []).filter((l) => matchesSection(l.section) && has(l.title, l.courseCode, l.room, l.day)).forEach((l) => add("المحاضرات", "cal", l.title, `محاضرة • ${l.day} ${l.startTime}`, `nurSearchGo('lecture',${nurJ(l.id)},${nurJ(l.day)})`));
  nurBank().filter((x) => has(x.q)).slice(0, 10).forEach((x) => add("بنك الأسئلة", "quiz", x.q, `سؤال • ${x.courseCode}`, `nurSearchGo('q',${nurJ(x.courseCode)})`));
  return out;
}
function nvResHTML(rs) {
  let g = ""; return rs.slice(0, 60).map((r, i) => `${r.g !== g ? ((g = r.g), `<div class="nv-res-g">${r.g}</div>`) : ""}<button type="button" role="option" class="nv-res ${i ? "" : "on"}" ${r.nv ? `data-nv="${r.nv}"` : ""} onclick="${r.go || "void 0"}"><span class="nv-res-ic">${nvIcon(r.ic)}</span><span class="min-w-0 flex-1"><b class="block truncate">${escapeHTML(r.t)}</b><small class="block truncate">${escapeHTML(r.s)}</small></span>${nvIcon("side", "nv-res-go")}</button>`).join("");
}
(function () {
  const base = nurDoSearch;
  nurDoSearch = function (raw) {
    const box = document.getElementById("nur-search-results"); if (!box || !ui.currentUser) return base.apply(this, arguments);
    try {
      const q = String(raw || "").trim();
      if (!q) box.innerHTML = nvResHTML(["study:grove", "exams", "tasks", "study:qbank", "hub:planner", "study:favs", "courses:clinical", "a:themes"].map((k) => NV_BY[k]).map((x) => ({ g: "وصول سريع", ic: x.ic, t: x.l, s: x.k[1] === ":" ? "إعداد" : nvWhere(x) || "صفحة", nv: x.k }))) + '<div class="nv-res-h">اكتب اسم صفحة أو مقرر أو ملف أو اختبار أو مهمة</div>';
      else { const rs = nvFind(q); box.innerHTML = rs.length ? nvResHTML(rs) : '<div class="p-6 text-center text-xs text-muted">ما لقيت نتائج لـ <b data-i18n-skip>«' + escapeHTML(raw) + "»</b></div>"; }
      box.setAttribute("role", "listbox");
    } catch (e) { console.warn("sp search", e); return base.apply(this, arguments); }
  };
  const inp = document.getElementById("nur-search-input"); if (!inp) return;
  inp.addEventListener("keydown", (e) => {
    const r = [...document.querySelectorAll("#nur-search-results .nv-res")]; if (!r.length) return; let i = Math.max(0, r.findIndex((x) => x.classList.contains("on")));
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); r[i].classList.remove("on"); i = (i + (e.key === "ArrowDown" ? 1 : r.length - 1)) % r.length; r[i].classList.add("on"); r[i].scrollIntoView({ block: "nearest" }); }
    else if (e.key === "Enter") { e.preventDefault(); r[i].click(); }
  });
})();
window.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && String(e.key).toLowerCase() === "k" && ui.currentUser) { e.preventDefault(); nurOpenSearch(); }
  else if (e.key === "Escape") nvFly(null);
});
window.addEventListener("resize", () => { cancelAnimationFrame(nvMode.r); nvMode.r = requestAnimationFrame(nvMode); });
if (document.readyState === "loading") window.addEventListener("DOMContentLoaded", () => { nvBuild(); nvMode(); }); else { nvBuild(); nvMode(); }
SP_AFTER.push(() => { if (ui.currentUser) nvPaint(); else { nvPaint.pg = null; nvFly(null); } });
