// ============================================================================
// 1. CLOUD CONFIGURATION (AUTO-LOADED FROM CLOUDFLARE WORKERS ENV VARS — ZERO MANUAL EDIT)
// ============================================================================
// ملاحظة: عند الرفع على Cloudflare Workers وإدخال المتغيرات في Variables and Secrets،
// يقوم الموقع تلقائياً بقراءتها عبر /api/get-config بدون أي تعديل هنا.
const MANUAL_CLOUD_CONFIG = {
  firebaseConfig: null,
  onesignalAppId: ""
};

const cloud = {
  ready: false,
  hasFirebase: false,
  hasStorage: false,
  hasR2: false,
  hasOneSignal: false,
  hasPushSecret: false,
  onesignalAppId: "",
  db: null,
  storage: null,
  docRef: null,
  unsubscribe: null,
  isApplyingRemote: false,
  oneSignalInited: false
};

// ============================================================================
// 2. CONSTANTS & OFFICIAL DATA (دفعة التمريض 45 — جامعة أم القرى)
// ============================================================================
const BATCH_NAME = "دفعة التمريض 45";
const FOUNDERS = [
  { email: "s445010156@uqu.edu.sa", unid: "445010156", defaultName: "باسل علي الزهراني" },
  { email: "s445000225@uqu.edu.sa", unid: "445000225", defaultName: "مؤسس سرب" },
  { email: "s445000692@uqu.edu.sa", unid: "445000692", defaultName: "مؤسس سرب" }
];

const SECTIONS_BOYS = ["شعبة 1 أولاد", "شعبة 2 أولاد", "شعبة 3 أولاد"];
const SECTIONS_GIRLS = [
  "شعبة 1 بنات", "شعبة 2 بنات", "شعبة 3 بنات",
  "شعبة 4 بنات", "شعبة 5 بنات", "شعبة 6 بنات", "شعبة 7 بنات"
];
const ALL_SECTIONS = [...SECTIONS_BOYS, ...SECTIONS_GIRLS];
const WEEK_DAYS = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس"];

const UQU_STUDY_PLAN = [
  {
    id: "y1t1", title: "السنة الأولى — الترم الأول",
    courses: [
      { code: "QR1101", name: "تجويد القرآن الكريم", credits: 2, prereq: "" },
      { code: "IND1101", name: "التفكير التصميمي", credits: 2, prereq: "" },
      { code: "ELIH1101", name: "اللغة الإنجليزية (1)", credits: 4, prereq: "" },
      { code: "CUR1101", name: "مهارات جامعية", credits: 2, prereq: "" },
      { code: "NUR1101", name: "مصطلحات طبية", credits: 2, prereq: "" },
      { code: "MED1402", name: "الكيمياء الحيوية التطبيقية", credits: 2, prereq: "" },
      { code: "NUR1301", name: "الجوانب الأخلاقية والقانونية في التمريض والقبالة", credits: 2, prereq: "" }
    ]
  },
  {
    id: "y1t2", title: "السنة الأولى — الترم الثاني",
    courses: [
      { code: "ELIH1102", name: "اللغة الإنجليزية (2)", credits: 4, prereq: "متطلب واحد" },
      { code: "NUR1401", name: "أساسيات التمريض (1)", credits: 5, prereq: "" },
      { code: "NUR1402", name: "أساسيات التمريض (2)", credits: 5, prereq: "متطلب واحد" },
      { code: "MED1403", name: "علم التشريح ووظائف الأعضاء البشرية المدمج", credits: 3, prereq: "متطلب واحد" },
      { code: "NUT1290", name: "التغذية السريرية", credits: 2, prereq: "" }
    ]
  },
  {
    id: "y2t1", title: "السنة الثانية — الترم الأول",
    courses: [
      { code: "AI2001", name: "مقدمة في الذكاء الاصطناعي", credits: 2, prereq: "" },
      { code: "LAB2090", name: "علم المختبرات السريرية", credits: 2, prereq: "" },
      { code: "PHD2410", name: "علم وظائف الأعضاء المرضي والأدوية المدمج (1)", credits: 3, prereq: "متطلب واحد" },
      { code: "NUR2403", name: "تمريض رعاية البالغين 1", credits: 6, prereq: "متطلب واحد" },
      { code: "NUR2404", name: "التقييم الصحي", credits: 3, prereq: "متطلب واحد" },
      { code: "NUR2405", name: "مهارات حساب جرعة الدواء", credits: 2, prereq: "" }
    ]
  },
  {
    id: "y2t2", title: "السنة الثانية — الترم الثاني",
    courses: [
      { code: "QR2102", name: "حفظ القرآن الكريم 1", credits: 2, prereq: "" },
      { code: "ICC1201", name: "القيم والأخلاق", credits: 2, prereq: "" },
      { code: "PHD2411", name: "علم وظائف الأعضاء المرضي والأدوية المدمج (2)", credits: 2, prereq: "متطلب واحد" },
      { code: "NUR2406", name: "تمريض رعاية البالغين 2", credits: 6, prereq: "متطلب واحد" },
      { code: "NUR2407", name: "نمو وتطور الإنسان", credits: 2, prereq: "" },
      { code: "NUR2201", name: "تثقيف وتعزيز الصحة في التمريض والقبالة", credits: 2, prereq: "متطلب واحد" }
    ]
  },
  {
    id: "y3t1", title: "السنة الثالثة — الترم الأول",
    courses: [
      { code: "QR2103", name: "حفظ القرآن الكريم 2", credits: 2, prereq: "" },
      { code: "MTH3202", name: "مبادئ الإحصاء الحيوي للتمريض", credits: 2, prereq: "" },
      { code: "EP13205", name: "علم الوبائيات في التمريض", credits: 2, prereq: "متطلب واحد" },
      { code: "NUR3203", name: "تمريض صحة المجتمع", credits: 5, prereq: "متطلب واحد" },
      { code: "NUR3408", name: "تمريض الأطفال", credits: 5, prereq: "متطلب واحد" }
    ]
  },
  {
    id: "y3t2", title: "السنة الثالثة — الترم الثاني",
    courses: [
      { code: "QR3104", name: "ختم القرآن الكريم", credits: 2, prereq: "متطلب واحد" },
      { code: "NUR3204", name: "تمريض الصحة النفسية والعقلية", credits: 5, prereq: "متطلب واحد" },
      { code: "NUR3409", name: "تمريض النساء والتوليد", credits: 5, prereq: "متطلب واحد" },
      { code: "NUR3302", name: "الممارسات المبنية على البراهين في التمريض والقبالة", credits: 2, prereq: "" },
      { code: "NUR3410", name: "التدريب الصيفي السريري للتمريض", credits: 0, prereq: "متطلب واحد" }
    ]
  },
  {
    id: "y4t1", title: "السنة الرابعة — الترم الأول",
    courses: [
      { code: "ICC4202", name: "الأسرة في الإسلام", credits: 2, prereq: "" },
      { code: "NUR4206", name: "تمريض علم الشيخوخة", credits: 2, prereq: "متطلب واحد" },
      { code: "NUR4411", name: "تمريض الرعاية الحرجة", credits: 2, prereq: "متطلب واحد" },
      { code: "NUR4412", name: "التدريب السريري لتمريض الرعاية الحرجة", credits: 3, prereq: "متطلب واحد" },
      { code: "NUR4303", name: "مقدمة في أبحاث التمريض والقبالة", credits: 2, prereq: "متطلبين" },
      { code: "NUR4304", name: "الجودة والسلامة في الرعاية التمريضية", credits: 2, prereq: "" },
      { code: "NUR4305", name: "معلوماتية التمريض", credits: 2, prereq: "" }
    ]
  },
  {
    id: "y4t2", title: "السنة الرابعة — الترم الثاني",
    courses: [
      { code: "BUS1099", name: "مهارات التطوير المهني", credits: 2, prereq: "" },
      { code: "NUR4413", name: "تمريض الطوارئ والإصابات", credits: 2, prereq: "متطلب واحد" },
      { code: "NUR4414", name: "التدريب السريري لتمريض الطوارئ والإصابات", credits: 3, prereq: "متطلب واحد" },
      { code: "NUR4306", name: "القيادة والإدارة في التمريض", credits: 2, prereq: "متطلب واحد" },
      { code: "NUR4307", name: "التدريب الميداني للقيادة والإدارة في التمريض", credits: 2, prereq: "متطلب واحد" },
      { code: "NUR4106", name: "مشروع التخرج للتمريض", credits: 3, prereq: "متطلب واحد" }
    ]
  },
  {
    id: "y5", title: "السنة الخامسة — سنة الامتياز",
    courses: [
      { code: "NUR4417", name: "سنة الامتياز للتمريض", credits: 0, prereq: "" }
    ]
  }
];

const WEEKLY_GOAL_UNITS = 4;

const CARD_TIERS = [
  { key: "bronze", label: "برونزي", min: 0,  range: "0–39%",  msg: "علاماتك الحيوية مستقرة وبدايتك مبشّرة! افتح مقطعين أو صوّت في استطلاع الدفعة لتنتقل سريعاً للمستوى الفضي." },
  { key: "silver", label: "فضي",    min: 40, range: "40–69%", msg: "نبض دراستك ممتاز! خطوتان بسيطتان في هدفك الأسبوعي أو جلسة تركيز واحدة وتصل للمستوى الذهبي." },
  { key: "gold",   label: "ذهبي",   min: 70, range: "70–89%", msg: "جاهزيتك السريرية عالية ومميزة بين زملائك! أكمل آخر وحدة في هدفك الأسبوعي لتبلغ القمة الأسطورية." },
  { key: "legend", label: "أسطوري", min: 90, range: "90%+",   msg: "العلامات الحيوية في قمة التميّز! أنت قدوة دفعة التمريض 45، وكل إنجاز إضافي يُرحّل كبونص يرفع تقييمك." }
];

const SC_ICONS = {
  readiness: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/></svg>',
  pulse:     '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h4l2.5-6 4 12 2.5-6H21"/></svg>',
  spo2:      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/><path d="M9.5 14.5a2.5 2.5 0 0 0 5 0"/></svg>',
  dose:      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.5 20.5L20.5 10.5a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7z"/><path d="M8.5 8.5l7 7"/></svg>',
  immunity:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M12 8v6M9 11h6"/></svg>',
  focus:     '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="14" r="7"/><path d="M12 14v-3.5M10 3h4M12 3v4M18.5 7.5l1.5-1.5"/></svg>',
  id:        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h4l2.5-6 4 12 2.5-6H21"/></svg>',
  arrow:     '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>'
};

const SIRB_WATERMARK = '<svg class="sc-watermark" viewBox="0 0 100 100" aria-hidden="true"><path d="M36 32 L50 20 L64 32" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M18 54 L31 43 L44 54M56 54 L69 43 L82 54" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 78 L17 69 L28 78M72 78 L83 69 L94 78" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

// ============================================================================
// 3. SAFE STORAGE & SHARED STATE
// ============================================================================
const SafeStorage = {
  mem: {},
  get(k) {
    try { return localStorage.getItem(k); } catch { return this.mem[k] || null; }
  },
  set(k, v) {
    this.mem[k] = v;
    try { localStorage.setItem(k, v); } catch {}
  },
  remove(k) {
    delete this.mem[k];
    try { localStorage.removeItem(k); } catch {}
  }
};

function defaultSharedState() {
  const now = Date.now();
  const d2 = new Date(now + 2 * 86400000);
  const d5 = new Date(now + 5 * 86400000);
  const fmtDate = (d) => d.toISOString().slice(0, 10);
  const fmtDT = (d, hm) => d.toISOString().slice(0, 10) + "T" + hm;

  return {
    version: 3,
    termConfig: { name: "الفصل الدراسي الحالي", planTermId: "y1t2", endDate: "" },
    termArchive: [],
    courses: [
      {
        id: "c_nur1401", code: "NUR1401", name: "أساسيات التمريض (1)", credits: 5, instructor: "د. أحمد الحربي",
        items: [
          { id: "it_v1", type: "video", title: "شرح العلامات الحيوية (Vital Signs) بالتفصيل", meta: "د. أحمد الحربي • 18:20", durationMin: 18, url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", source: "youtube", section: "الكل", addedBy: "الإدارة" },
          { id: "it_f1", type: "summary", title: "تفريغ محاضرة مكافحة العدوى والوقاية", meta: "ملف PDF • دفعة 45", url: "https://drive.google.com", source: "drive", section: "الكل", addedBy: "الإدارة" },
          { id: "it_s1", type: "slide", title: "سلايدات الوحدة الأولى — مبادئ العناية التمريضية", meta: "سلايد رسمي", url: "https://drive.google.com", source: "drive", section: "الكل", addedBy: "الإدارة" },
          { id: "it_c1", type: "collection", title: "تجميعات ميد 1 لأساسيات التمريض (محلولة)", meta: "تجميع الدفعة", url: "https://drive.google.com", source: "drive", section: "الكل", addedBy: "الإدارة" }
        ]
      },
      {
        id: "c_med1403", code: "MED1403", name: "علم التشريح ووظائف الأعضاء البشرية المدمج", credits: 3, instructor: "د. سامي الغامدي",
        items: [
          { id: "it_v2", type: "video", title: "مراجعة الجهاز القلبي الوعائي (Cardiovascular)", meta: "شرح مصوّر • 24:00", durationMin: 24, url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", source: "youtube", section: "الكل", addedBy: "الإدارة" },
          { id: "it_s2", type: "slide", title: "سلايدات التشريح — الجهاز التنفسي", meta: "PDF", url: "https://drive.google.com", source: "drive", section: "الكل", addedBy: "الإدارة" }
        ]
      },
      {
        id: "c_nur1101", code: "NUR1101", name: "مصطلحات طبية", credits: 2, instructor: "أ. عبدالله الشهري",
        items: [
          { id: "it_c2", type: "collection", title: "بنك أسئلة البادئات والجذور الطبية", meta: "تجميع مهم", url: "https://drive.google.com", source: "drive", section: "الكل", addedBy: "الإدارة" }
        ]
      },
      {
        id: "c_phd2410", code: "PHD2410", name: "علم وظائف الأعضاء المرضي والأدوية المدمج (1)", credits: 3, instructor: "د. خالد السلمي",
        items: []
      }
    ],
    exams: [
      { id: "ex_1", courseCode: "NUR1401", kind: "ميد", title: "أساسيات التمريض (1) — الاختبار الفصلي الأول", date: fmtDate(d2), time: "10:00 ص", hall: "مدرج كلية التمريض 1", section: "الكل", notes: "يشمل الوحدات 1 إلى 4" },
      { id: "ex_2", courseCode: "NUR1101", kind: "كويز", title: "مصطلحات طبية — كويز البادئات والجذور", date: fmtDate(d5), time: "01:00 م", hall: "قاعة 204", section: "شعبة 1 أولاد", notes: "مدة الاختبار 20 دقيقة" }
    ],
    assignments: [
      { id: "as_1", courseCode: "NUR1401", title: "تقرير تقييم العلامات الحيوية (Case Study 1)", due: fmtDT(d2, "23:59"), section: "الكل", notes: "يُرفع بصيغة PDF عبر البلاك بورد قبل انتهاء الوقت." },
      { id: "as_2", courseCode: "PHD2410", title: "ورقة عمل حساب الجرعات — شعبة 1 أولاد", due: fmtDT(d5, "22:00"), section: "شعبة 1 أولاد", notes: "خاص بطلاب شعبة 1 أولاد فقط." }
    ],
    termSchedules: {}, // { sectionOrAll: { imageUrl, updatedAt, updatedBy } }
    weeklySchedule: [
      { id: "ws_1", day: "الأحد", startTime: "08:00 ص", endTime: "09:50 ص", courseCode: "NUR1401", title: "أساسيات التمريض (1) — نظري", room: "قاعة 102", section: "الكل" },
      { id: "ws_2", day: "الأحد", startTime: "10:00 ص", endTime: "11:50 ص", courseCode: "MED1403", title: "علم التشريح المدمج", room: "معمل التشريح B", section: "الكل" },
      { id: "ws_3", day: "الإثنين", startTime: "09:00 ص", endTime: "10:50 ص", courseCode: "NUR1101", title: "مصطلحات طبية", room: "قاعة 204", section: "الكل" },
      { id: "ws_4", day: "الثلاثاء", startTime: "08:00 ص", endTime: "11:00 ص", courseCode: "NUR1401", title: "تطبيق عملي — مهارات التمريض", room: "معمل المحاكاة 1", section: "الكل" },
      { id: "ws_5", day: "الأربعاء", startTime: "10:00 ص", endTime: "11:50 ص", courseCode: "PHD2410", title: "الأدوية المدمج (1)", room: "مدرج 2", section: "الكل" }
    ],
    urgentAnnouncements: [
      { id: "an_1", text: "أهلاً بكم في منصة سرب الرسمية لدفعة التمريض 45 — جميع المقررات والجداول محدثة لحظياً.", section: "الكل", createdAt: now, by: "الإدارة" }
    ],
    polls: [
      {
        id: "pl_1", question: "ما هو الأنسب لموعد المراجعة الجماعية لميد أساسيات التمريض؟",
        section: "الكل", active: true, createdAt: now,
        options: [
          { id: "op_1", text: "الخميس الساعة 8:00 مساءً", votes: [] },
          { id: "op_2", text: "الجمعة الساعة 9:00 مساءً", votes: [] },
          { id: "op_3", text: "السبت الساعة 7:00 مساءً", votes: [] }
        ]
      }
    ],
    studentTasks: [],
    pendingUsers: [],
    approvedUsers: [],
    leaders: [], // [{ email, unid, name, section }]
    userNotifications: [], // [{ id, targetUnid, targetSection, title, body, createdAt, readBy: [] }]
    stats: {
      totalVisits: 0,
      visitsByDate: {},
      itemViews: {}
    },
    activeSessions: {}, // { unid: sessionToken }
    securityLogs: [] // [{ time, type, actor, details }]
  };
}

let shared = defaultSharedState();

const ui = {
  theme: "dark",
  page: "home",
  selectedCourseId: null,
  courseTab: "collection",
  examFilter: "الكل",
  taskFilter: "الكل",
  weekDay: WEEK_DAYS[0],
  adminTab: "requests",
  adminSelectedSection: SECTIONS_BOYS[0],
  currentUser: null, // { name, email, unid, batch, section, role: 'founder'|'leader'|'student', sessionToken }
  pendingUser: null,
  previewAsStudent: false,
  previewSection: SECTIONS_BOYS[0],
  videoCtx: null, // { courseId, itemId }
  fileCtx: null, // { courseId, itemId, blobUrl, fileName, mime }
  pomodoro: { seconds: 25 * 60, modeMin: 25, running: false, intervalId: null },
  dtp: { targetInputId: null, displayBtnId: null, includeTime: false, year: 2026, month: 11, day: 11, hour: 10, min: 0, ampm: "AM" },
  failedAttempts: 0,
  lockUntil: 0,
  lastActivity: Date.now()
};

let userProgress = {
  completedItems: {}, // { itemId: true }
  openedItems: {}, // { itemId: true } -> 50% automatic reward on open/download
  submittedAssignments: {}, // { asId: true }
  submittedAt: {}, // { asId: timestamp } -> tracks early submission for SpO2
  planCompleted: {}, // { courseCode: true }
  examReminders: {}, // { examId: true }
  assignmentReminders: {}, // { asId: true }
  taskReminders: {}, // { taskId: true }
  sentReminders: {}, // { 'ex_1_24h': true, 'ex_1_1h': true, ... }
  focusMinutes: 0,
  pomodoroSessions: 0,
  weeklyLog: {}, // { weekKey: { items: { id: 0.5|1 }, tasks: { id: 1 }, sessions: 0 } }
  loginDays: [] // ['YYYY-MM-DD', ...]
};

// ============================================================================
// 4. HELPERS & SECURITY UTILITIES
// ============================================================================
function escapeHTML(str) {
  return String(str ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

function genId(prefix) {
  return prefix + "_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 7);
}

function todayISO() {
  const d = new Date();
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}

function addSecurityLog(type, actor, details) {
  if (!Array.isArray(shared.securityLogs)) shared.securityLogs = [];
  shared.securityLogs.unshift({
    time: new Date().toLocaleString("ar-SA"),
    type, actor: actor || "النظام", details
  });
  if (shared.securityLogs.length > 50) shared.securityLogs = shared.securityLogs.slice(0, 50);
  if (typeof scheduleSplitDocSync === "function") scheduleSplitDocSync("logs", 1500);
}

async function shareSirbSite() {
  const shareData = {
    title: "منصة سرب — دفعة التمريض 45",
    text: "منصة سرب الطلابية الشاملة لدفعة التمريض 45 بجامعة أم القرى",
    url: "https://sirb.online"
  };
  try {
    if (navigator.share) {
      await navigator.share(shareData);
      return;
    }
  } catch (e) {
    if (e && e.name === "AbortError") return;
  }
  try {
    await navigator.clipboard.writeText("https://sirb.online");
    showToast("تم نسخ رابط الموقع (https://sirb.online) بنجاح!", "success");
  } catch {
    prompt("انسخ رابط الموقع:", "https://sirb.online");
  }
}

function isFounderUnid(unid) {
  return FOUNDERS.some((f) => String(f.unid) === String(unid));
}

function isHeadBoys() {
  return ui.currentUser && ui.currentUser.role === "head_boys" && !ui.previewAsStudent;
}

function isHeadGirls() {
  return ui.currentUser && ui.currentUser.role === "head_girls" && !ui.previewAsStudent;
}

function isHeadLeader() {
  return isHeadBoys() || isHeadGirls();
}

function isEffectiveAdmin() {
  if (!ui.currentUser) return false;
  if (ui.previewAsStudent) return false;
  return ["founder", "head_boys", "head_girls", "leader"].includes(ui.currentUser.role);
}

function isFounder() {
  return ui.currentUser && ui.currentUser.role === "founder" && !ui.previewAsStudent;
}

function getManageableSections() {
  if (isFounder()) return ALL_SECTIONS;
  if (isHeadBoys()) return SECTIONS_BOYS;
  if (isHeadGirls()) return SECTIONS_GIRLS;
  if (ui.currentUser && ui.currentUser.section) return [ui.currentUser.section];
  return [];
}

function canManageSection(sec) {
  if (isFounder()) return true;
  if (isHeadBoys()) return SECTIONS_BOYS.includes(sec);
  if (isHeadGirls()) return SECTIONS_GIRLS.includes(sec);
  return ui.currentUser && sec === ui.currentUser.section;
}

function getAdminScopeOptionsHTML() {
  if (isFounder()) {
    return '<option value="الكل">الكل (عام لدفعة التمريض 45)</option>' + ALL_SECTIONS.map((s) => `<option value="${s}">${s}</option>`).join("");
  }
  const secs = getManageableSections();
  return secs.map((s) => `<option value="${escapeHTML(s)}">${escapeHTML(s)}</option>`).join("");
}

function activeSection() {
  if (!ui.currentUser) return SECTIONS_BOYS[0];
  if (ui.previewAsStudent) return ui.previewSection;
  if (["founder", "head_boys", "head_girls"].includes(ui.currentUser.role)) return ui.previewSection || ui.currentUser.section;
  return ui.currentUser.section;
}

function matchesSection(itemSection) {
  if (!itemSection || itemSection === "الكل") return true;
  if (isFounder() && ui.page === "admin") return true;
  if (isHeadLeader() && ui.page === "admin") return canManageSection(itemSection);
  return itemSection === activeSection();
}

function getYouTubeId(url) {
  if (!url) return "";
  const m = String(url).match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/))([A-Za-z0-9_-]{11})/);
  return m ? m[1] : "";
}

function detectVideoSource(url) {
  const u = String(url || "").toLowerCase();
  if (u.includes("drive.google.com") || u.includes("docs.google.com")) return "drive";
  if (u.includes("youtube.com") || u.includes("youtu.be")) return "youtube";
  return "link";
}

function formatArabicDate(isoDate) {
  if (!isoDate) return "غير محدد";
  const parts = isoDate.split("T")[0].split("-");
  if (parts.length !== 3) return isoDate;
  const months = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
  const mIdx = Math.max(0, Math.min(11, parseInt(parts[1], 10) - 1));
  let res = `${parseInt(parts[2], 10)} ${months[mIdx]} ${parts[0]}`;
  if (isoDate.includes("T")) {
    const t = isoDate.split("T")[1].slice(0, 5);
    const [hh, mm] = t.split(":").map(Number);
    const ap = hh >= 12 ? "م" : "ص";
    const h12 = (hh % 12) || 12;
    res += ` • ${h12}:${String(mm).padStart(2, "0")} ${ap}`;
  }
  return res;
}

function formatCountdown(targetIso) {
  if (!targetIso) return { text: "غير محدد", expired: true, urgent: false };
  const target = new Date(targetIso.includes("T") ? targetIso : targetIso + "T23:59:59").getTime();
  const diff = target - Date.now();
  if (isNaN(target)) return { text: targetIso, expired: false, urgent: false };
  if (diff <= 0) return { text: "انتهى الوقت", expired: true, urgent: true };
  const days = Math.floor(diff / 86400000);
  const hrs = Math.floor((diff % 86400000) / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  const secs = Math.floor((diff % 60000) / 1000);
  const pad = (n) => String(n).padStart(2, "0");
  const txt = days > 0 ? `متبقي ${days} يوم : ${pad(hrs)} : ${pad(mins)} : ${pad(secs)}` : `متبقي ${pad(hrs)} : ${pad(mins)} : ${pad(secs)}`;
  return { text: txt, expired: false, urgent: diff < 86400000 };
}

function combineExamDateTimeISO(dateStr, timeStr) {
  if (!dateStr) return "";
  const cleanDate = String(dateStr).split("T")[0].trim();
  if (!timeStr) return cleanDate + "T09:00";
  const t = String(timeStr).trim();
  const m = t.match(/(\d{1,2})(?::(\d{2}))?/);
  if (!m) return cleanDate + "T09:00";
  let hh = parseInt(m[1], 10);
  const mm = parseInt(m[2] || "0", 10);
  const isPM = /م|pm|مساء/i.test(t);
  const isAM = /ص|am|صباح/i.test(t);
  if (isPM && hh < 12) hh += 12;
  if (isAM && hh === 12) hh = 0;
  return `${cleanDate}T${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

// ============================================================================
// 5. CLOUD ENGINE: CLOUDFLARE WORKERS AUTO-CONFIG + FIREBASE + R2 + ONESIGNAL REAL PUSH
// ============================================================================
function updateCloudBadge() {
  const dot = document.getElementById("cloud-status-dot");
  const txt = document.getElementById("cloud-status-text");
  if (!dot || !txt) return;
  if (cloud.hasFirebase && cloud.hasOneSignal) {
    dot.className = "w-2 h-2 rounded-full bg-emerald-400 animate-pulse";
    txt.textContent = "سحابي مباشر + إشعارات مفعّلة";
  } else if (cloud.hasFirebase) {
    dot.className = "w-2 h-2 rounded-full bg-emerald-400";
    txt.textContent = "متصل بسحاب Firebase";
  } else {
    dot.className = "w-2 h-2 rounded-full bg-amber-400";
    txt.textContent = "مزامنة محلية";
  }
}

async function bootCloudServices() {
  let cfg = {
    hasFirebase: Boolean(MANUAL_CLOUD_CONFIG.firebaseConfig && MANUAL_CLOUD_CONFIG.firebaseConfig.apiKey),
    firebaseConfig: MANUAL_CLOUD_CONFIG.firebaseConfig,
    onesignalAppId: MANUAL_CLOUD_CONFIG.onesignalAppId || "",
    hasPushSecret: false
  };

  // Check local saved override (set from Founders Cloud Settings if desired)
  try {
    const savedOverride = JSON.parse(SafeStorage.get("sirb_cloud_override") || "null");
    if (savedOverride) {
      if (savedOverride.firebaseConfig && savedOverride.firebaseConfig.apiKey) {
        cfg.firebaseConfig = savedOverride.firebaseConfig;
        cfg.hasFirebase = true;
      }
      if (savedOverride.onesignalAppId) cfg.onesignalAppId = savedOverride.onesignalAppId;
    }
  } catch {}

  // Auto-load from Cloudflare Workers Variables & Secrets (Zero Manual Code Editing!)
  if (location.protocol.startsWith("http")) {
    try {
      const res = await fetch("/api/get-config", { cache: "no-store" });
      if (res.ok) {
        const netCfg = await res.json();
        if (netCfg.hasFirebase && netCfg.firebaseConfig) {
          cfg.hasFirebase = true;
          cfg.firebaseConfig = netCfg.firebaseConfig;
        }
        if (netCfg.onesignalAppId) cfg.onesignalAppId = netCfg.onesignalAppId;
        cfg.hasPushSecret = Boolean(netCfg.hasPushSecret);
        cfg.hasR2 = Boolean(netCfg.hasR2);
      }
    } catch {}
  }

  cloud.hasPushSecret = cfg.hasPushSecret;
  cloud.hasR2 = Boolean(cfg.hasR2);
  cloud.onesignalAppId = cfg.onesignalAppId;

  // Initialize Firebase Firestore + Storage
  if (cfg.hasFirebase && cfg.firebaseConfig && typeof firebase !== "undefined") {
    try {
      if (!firebase.apps.length) firebase.initializeApp(cfg.firebaseConfig);
      if (typeof firebase.auth === "function") {
        firebase.auth().signInAnonymously().catch((e) => console.warn("Anonymous auth warning:", e.code || e.message));
      }
      cloud.db = firebase.firestore();
      try { cloud.db.enablePersistence({ synchronizeTabs: true }).catch(() => {}); } catch {}
      cloud.docRef = cloud.db.collection("sirb_batches").doc("nursing_45");
      cloud.statsRef = cloud.db.collection("sirb_batches").doc("nursing_45_stats");
      cloud.logsRef = cloud.db.collection("sirb_batches").doc("nursing_45_logs");
      cloud.qbankRef = cloud.db.collection("sirb_batches").doc("nursing_45_qbank");
      cloud.hasFirebase = true;
      if (typeof firebase.storage === "function" && cfg.firebaseConfig.storageBucket) {
        cloud.storage = firebase.storage();
        cloud.hasStorage = true;
      }
      startFirestoreSync();
    } catch (e) {
      console.warn("Firebase init error:", e);
    }
  }

  // Initialize OneSignal v16 Web Push
  if (cfg.onesignalAppId && location.protocol.startsWith("http")) {
    cloud.hasOneSignal = true;
    window.OneSignalDeferred = window.OneSignalDeferred || [];
    window.OneSignalDeferred.push(async function(OneSignal) {
      if (cloud.oneSignalInited) return;
      try {
        await OneSignal.init({
          appId: cfg.onesignalAppId,
          allowLocalhostAsSecureOrigin: true,
          notifyButton: { enable: false }
        });
        cloud.oneSignalInited = true;
        if (ui.currentUser) syncOneSignalUserTags(ui.currentUser);
      } catch (e) {
        console.warn("OneSignal init warning:", e);
      }
    });
  }

  cloud.ready = true;
  updateCloudBadge();
}

const sirbSplitTimers = {};
function scheduleSplitDocSync(kind, delayMs) {
  if (!cloud.hasFirebase || cloud.isApplyingRemote) return;
  if (sirbSplitTimers[kind]) clearTimeout(sirbSplitTimers[kind]);
  sirbSplitTimers[kind] = setTimeout(() => {
    delete sirbSplitTimers[kind];
    if (!cloud.hasFirebase || cloud.isApplyingRemote) return;
    const ts = firebase.firestore.FieldValue.serverTimestamp();
    if (kind === "stats" && cloud.statsRef) {
      cloud.statsRef.set({ payload: JSON.stringify(shared.stats || {}), updatedAt: ts }, { merge: true }).catch(() => {});
    } else if (kind === "logs" && cloud.logsRef) {
      const logs = Array.isArray(shared.securityLogs) ? shared.securityLogs.slice(0, 50) : [];
      cloud.logsRef.set({ payload: JSON.stringify(logs), updatedAt: ts }, { merge: true }).catch(() => {});
    } else if (kind === "qbank" && cloud.qbankRef) {
      cloud.qbankRef.set({ payload: JSON.stringify(shared.nurQBank || []), updatedAt: ts }, { merge: true }).catch(() => {});
    }
  }, delayMs || 1000);
}

function startFirestoreSync() {
  if (!cloud.docRef) return;
  if (cloud.unsubscribe) cloud.unsubscribe();
  if (cloud.unsubQBank) cloud.unsubQBank();

  // 1) Core lightweight doc (courses, exams, assignments, schedules, polls, users, last 30 notifications)
  cloud.unsubscribe = cloud.docRef.onSnapshot((snap) => {
    if (!snap.exists) {
      persistShared(true);
      return;
    }
    const data = snap.data();
    if (!data || !data.payload) return;
    try {
      const parsed = JSON.parse(data.payload);
      cloud.isApplyingRemote = true;
      const keepStats = shared.stats;
      const keepLogs = shared.securityLogs;
      const keepQBank = shared.nurQBank;
      shared = Object.assign(defaultSharedState(), parsed);
      if (!parsed.stats && keepStats) shared.stats = keepStats;
      if (!parsed.securityLogs && keepLogs) shared.securityLogs = keepLogs;
      if (!parsed.nurQBank && keepQBank) shared.nurQBank = keepQBank;
      SafeStorage.set("sirb_shared_v3", JSON.stringify(shared));
      if (ui.pendingUser) checkPendingStatus(false);
      else if (ui.currentUser) {
        checkSessionIntegrity();
        renderAppShell();
      }
    } catch (e) {
      console.warn("Remote snapshot parse error:", e);
    } finally {
      cloud.isApplyingRemote = false;
    }
  }, (err) => {
    console.warn("Firestore listener error:", err);
  });

  // 2) Split QBank doc (live sync for batch questions without bloating main doc)
  if (cloud.qbankRef) {
    cloud.unsubQBank = cloud.qbankRef.onSnapshot((snap) => {
      if (!snap.exists) return;
      const d = snap.data();
      if (!d || !d.payload) return;
      try {
        cloud.isApplyingRemote = true;
        shared.nurQBank = JSON.parse(d.payload);
        SafeStorage.set("sirb_shared_v3", JSON.stringify(shared));
        if (ui.currentUser && ui.page === "study") renderCurrentPage();
      } catch {} finally { cloud.isApplyingRemote = false; }
    }, () => {});
  }

  // 3) Split Stats & Security Logs (fetched once on load, not broadcast on every click)
  if (cloud.statsRef) {
    cloud.statsRef.get().then((snap) => {
      if (snap.exists && snap.data() && snap.data().payload) {
        try { shared.stats = JSON.parse(snap.data().payload); } catch {}
      }
    }).catch(() => {});
  }
  if (cloud.logsRef) {
    cloud.logsRef.get().then((snap) => {
      if (snap.exists && snap.data() && snap.data().payload) {
        try { shared.securityLogs = JSON.parse(snap.data().payload); } catch {}
      }
    }).catch(() => {});
  }
}

const sirbFileCache = {}; // { key: { blobUrl, dataUrl, name, mime } }

function dataURLToBlob(dataUrl) {
  const parts = String(dataUrl).split(",");
  const mimeMatch = parts[0].match(/:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : "application/octet-stream";
  const binStr = atob(parts[1] || "");
  const len = binStr.length;
  const u8 = new Uint8Array(len);
  for (let i = 0; i < len; i++) u8[i] = binStr.charCodeAt(i);
  return new Blob([u8], { type: mime });
}

function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("تعذر قراءة الملف"));
    reader.readAsDataURL(file);
  });
}

function compressImageToDataURL(file, maxDim = 1400, maxChars = 240000) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        let w = img.width, h = img.height;
        if (w > maxDim || h > maxDim) {
          const ratio = Math.min(maxDim / w, maxDim / h);
          w = Math.round(w * ratio);
          h = Math.round(h * ratio);
        }
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);

        let quality = 0.85;
        let out = canvas.toDataURL("image/jpeg", quality);
        while (out.length > maxChars && quality > 0.45) {
          quality -= 0.1;
          out = canvas.toDataURL("image/jpeg", quality);
        }
        resolve(out);
      };
      img.onerror = () => reject(new Error("تعذر معالجة الصورة"));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error("تعذر قراءة الصورة"));
    reader.readAsDataURL(file);
  });
}

async function saveFileToFirestoreChunks(dataUrl, meta) {
  if (!cloud.hasFirebase || !cloud.db) throw new Error("Firestore غير متصل");
  const fileId = genId("sf");
  const CHUNK_SIZE = 450000; // safely below Firestore 1MB doc limit
  const totalChunks = Math.ceil(dataUrl.length / CHUNK_SIZE);
  const col = cloud.db.collection("sirb_files");

  await col.doc(fileId).set({
    name: meta.name || "file",
    mime: meta.mime || "application/octet-stream",
    sizeKB: meta.sizeKB || 0,
    totalChunks,
    createdAt: Date.now()
  });

  for (let i = 0; i < totalChunks; i++) {
    const chunk = dataUrl.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE);
    await col.doc(`${fileId}_c_${i}`).set({ data: chunk, idx: i });
  }

  const blob = dataURLToBlob(dataUrl);
  sirbFileCache[fileId] = {
    blobUrl: URL.createObjectURL(blob),
    dataUrl,
    name: meta.name,
    mime: meta.mime
  };
  return "sirbfile://" + fileId;
}

async function loadFirestoreFile(fileId) {
  if (sirbFileCache[fileId]) return sirbFileCache[fileId];
  if (!cloud.hasFirebase || !cloud.db) throw new Error("قاعدة البيانات السحابية غير متصلة حالياً");
  const col = cloud.db.collection("sirb_files");
  const metaSnap = await col.doc(fileId).get();
  if (!metaSnap.exists) throw new Error("الملف غير موجود أو تم حذفه");
  const meta = metaSnap.data();
  const total = Number(meta.totalChunks || 0);
  let dataUrl = "";
  for (let i = 0; i < total; i++) {
    const cSnap = await col.doc(`${fileId}_c_${i}`).get();
    if (!cSnap.exists) throw new Error("أحد أجزاء الملف مفقود");
    dataUrl += cSnap.data().data || "";
  }
  const blob = dataURLToBlob(dataUrl);
  const entry = {
    blobUrl: URL.createObjectURL(blob),
    dataUrl,
    name: meta.name || "file",
    mime: meta.mime || blob.type
  };
  sirbFileCache[fileId] = entry;
  return entry;
}

async function deleteFirestoreFile(url) {
  if (!url || !String(url).startsWith("sirbfile://") || !cloud.hasFirebase || !cloud.db) return;
  try {
    const fileId = String(url).replace("sirbfile://", "");
    const col = cloud.db.collection("sirb_files");
    const metaSnap = await col.doc(fileId).get();
    if (metaSnap.exists) {
      const total = Number(metaSnap.data().totalChunks || 0);
      for (let i = 0; i < total; i++) {
        await col.doc(`${fileId}_c_${i}`).delete().catch(() => {});
      }
      await col.doc(fileId).delete().catch(() => {});
    }
    delete sirbFileCache[fileId];
  } catch {}
}

async function uploadFileToCloud(file, folder) {
  if (!file) return null;
  const isImg = (file.type || "").startsWith("image/");
  const sizeKB = Math.max(1, Math.round(file.size / 1024));

  // 0) Try Cloudflare R2 Direct Upload first (supports large slides up to 100MB, zero egress fees!)
  if (location.protocol.startsWith("http") && file.size <= 250 * 1024 * 1024) {
    try {
      const signRes = await fetch("/api/r2-upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileName: file.name,
          contentType: file.type || "application/octet-stream",
          folder: folder || "course_files",
          sizeBytes: file.size
        })
      });
      if (signRes.ok) {
        const signed = await signRes.json();
        if (signed && signed.uploadUrl && signed.publicUrl) {
          showToast("جاري رفع الملف مباشرة إلى Cloudflare R2...", "info");
          const putRes = await fetch(signed.uploadUrl, {
            method: "PUT",
            headers: { "Content-Type": file.type || "application/octet-stream" },
            body: file
          });
          if (putRes.ok) {
            return {
              url: signed.publicUrl,
              name: file.name,
              mime: file.type || "application/octet-stream",
              sizeKB,
              uploadedCloud: true,
              storageMode: "cloudflare-r2"
            };
          }
        }
      }
    } catch (e) {
      console.warn("Cloudflare R2 not configured yet, falling back:", e.message || e);
    }
  }

  // 1) Try Firebase Storage (with 10s safety timeout)
  if (cloud.hasStorage && cloud.storage) {
    try {
      showToast("جاري رفع الملف إلى السحاب...", "info");
      const safeName = Date.now() + "_" + file.name.replace(/[^\w.\-\u0600-\u06FF]/g, "_");
      const ref = cloud.storage.ref().child(`sirb_nursing45/${folder}/${safeName}`);
      const snap = await Promise.race([
        ref.put(file),
        new Promise((_, rej) => setTimeout(() => rej(new Error("storage-timeout")), 10000))
      ]);
      const url = await snap.ref.getDownloadURL();
      return { url, name: file.name, mime: file.type, sizeKB, uploadedCloud: true, storageMode: "storage" };
    } catch (e) {
      console.warn("Firebase Storage unavailable, switching to smart Firestore cloud storage:", e.message || e);
    }
  }

  // 2) Smart fallback: compress images OR store PDF/Docs in chunked Firestore collection (up to 8MB!)
  try {
    if (isImg && folder === "term_schedules") {
      // Schedule images compressed < 220KB for instant rendering everywhere
      const dataUrl = await compressImageToDataURL(file, 1400, 220000);
      return {
        url: dataUrl, name: file.name, mime: "image/jpeg",
        sizeKB: Math.round((dataUrl.length * 0.75) / 1024),
        uploadedCloud: true, storageMode: "inline-image"
      };
    }

    if (file.size > 100 * 1024 * 1024) {
      showToast("حجم الملف أكبر من 20 ميجابايت (فعّل Cloudflare R2 لرفع حتى 250 ميجابايت) — ارفعه على Google Drive والصق رابطه بالأعلى", "error");
      return { url: "", name: file.name, sizeKB, error: "too-large" };
    }

    const dataUrl = isImg
      ? await compressImageToDataURL(file, 1600, 400000)
      : await readFileAsDataURL(file);

    if (cloud.hasFirebase && cloud.db) {
      showToast("جاري حفظ الملف في سحاب المنصة...", "info");
      const sirbUrl = await saveFileToFirestoreChunks(dataUrl, {
        name: file.name, mime: file.type || (isImg ? "image/jpeg" : "application/pdf"), sizeKB
      });
      return {
        url: sirbUrl, name: file.name, mime: file.type || (isImg ? "image/jpeg" : "application/pdf"),
        sizeKB, uploadedCloud: true, storageMode: "firestore"
      };
    }

    // Offline local mode fallback
    if (file.size > 3 * 1024 * 1024) {
      showToast("الملف كبير للوضع المحلي — الصق رابط Google Drive بدلاً منه", "error");
      return { url: "", name: file.name, sizeKB, error: "too-large" };
    }
    return { url: dataUrl, name: file.name, mime: file.type, sizeKB, uploadedCloud: false, storageMode: "local" };
  } catch (err) {
    console.error("File upload error:", err);
    showToast("تعذر رفع الملف، جرّب ملفاً أصغر أو رابط Google Drive", "error");
    return { url: "", name: file.name, sizeKB, error: err.message };
  }
}

async function resolveCourseItemFile(item) {
  const rawUrl = String(item.url || "").trim();
  const fileName = item.fileName || item.title || "sirb-file";
  let mime = item.mime || "";

  if (!rawUrl || rawUrl === "#") {
    throw new Error("لا يوجد رابط أو ملف مرفق لهذا العنصر");
  }

  // Case A: Chunked Firestore Cloud File
  if (rawUrl.startsWith("sirbfile://")) {
    const fileId = rawUrl.replace("sirbfile://", "");
    showToast("جاري تجهيز الملف من السحاب...", "info");
    const entry = await loadFirestoreFile(fileId);
    return {
      openUrl: entry.blobUrl,
      downloadUrl: entry.blobUrl,
      fileName: entry.name || fileName,
      mime: entry.mime || mime,
      isLocalBlob: true
    };
  }

  // Case B: Legacy / Local Data URL (fixes blank gray page in Brave/Chrome!)
  if (rawUrl.startsWith("data:")) {
    const cacheKey = "legacy_" + item.id;
    if (!sirbFileCache[cacheKey]) {
      const blob = dataURLToBlob(rawUrl);
      sirbFileCache[cacheKey] = {
        blobUrl: URL.createObjectURL(blob),
        mime: blob.type || mime,
        name: fileName
      };
    }
    const c = sirbFileCache[cacheKey];
    return {
      openUrl: c.blobUrl,
      downloadUrl: c.blobUrl,
      fileName: item.fileName || (c.mime.includes("pdf") && !fileName.toLowerCase().endsWith(".pdf") ? fileName + ".pdf" : fileName),
      mime: c.mime || mime,
      isLocalBlob: true
    };
  }

  // Case C: Standard External URL (Firebase Storage / Google Drive / Web)
  return {
    openUrl: rawUrl,
    downloadUrl: rawUrl,
    fileName,
    mime,
    isLocalBlob: false
  };
}

function isPreviewablePDF(mime, fileName, url) {
  const m = String(mime || "").toLowerCase();
  const f = String(fileName || "").toLowerCase();
  const u = String(url || "").toLowerCase();
  return m.includes("pdf") || f.endsWith(".pdf") || u.includes(".pdf");
}

function isPreviewableImage(mime, fileName, url) {
  const m = String(mime || "").toLowerCase();
  const f = String(fileName || "").toLowerCase();
  return m.startsWith("image/") || /\.(png|jpe?g|webp|gif)$/i.test(f);
}

async function openCourseFile(courseId, itemId) {
  const c = (shared.courses || []).find((x) => x.id === courseId);
  if (!c) return;
  const item = (c.items || []).find((x) => x.id === itemId);
  if (!item) return;

  trackItemView(itemId);

  try {
    const resolved = await resolveCourseItemFile(item);
    const isPDF = isPreviewablePDF(resolved.mime, resolved.fileName, resolved.openUrl);
    const isImg = isPreviewableImage(resolved.mime, resolved.fileName, resolved.openUrl);

    // For external links (Google Drive, websites) that aren't local blobs or direct PDFs/images, open in new tab cleanly
    if (!resolved.isLocalBlob && !isImg) {
      window.open(resolved.openUrl, "_blank", "noopener,noreferrer");
      return;
    }

    // For PDF or Image blobs -> open sleek In-App File Viewer Modal (never blocked by Brave/Chrome!)
    if (isPDF || isImg) {
      ui.fileCtx = {
        courseId, itemId,
        openUrl: resolved.openUrl,
        downloadUrl: resolved.downloadUrl,
        fileName: resolved.fileName,
        mime: resolved.mime
      };
      document.getElementById("fv-title").textContent = item.title || resolved.fileName;
      document.getElementById("fv-meta").textContent = `${c.name} • ${item.meta || resolved.fileName}`;
      document.getElementById("fv-size-badge").textContent = item.sizeKB ? `${item.sizeKB} KB` : "";

      const isDone = Boolean(userProgress.completedItems[itemId]);
      const cBtn = document.getElementById("fv-complete-btn");
      cBtn.innerHTML = isDone
        ? '<i class="fa-solid fa-circle-check text-emerald-400 ml-1"></i> مكتمل'
        : '<i class="fa-solid fa-check ml-1"></i> تحديد كمكتمل';

      const stage = document.getElementById("fv-stage");
      if (isImg) {
        stage.innerHTML = `<img src="${escapeHTML(resolved.openUrl)}" alt="${escapeHTML(item.title)}" class="max-h-full max-w-full rounded-xl object-contain shadow-xl">`;
      } else {
        stage.innerHTML = `<iframe src="${escapeHTML(resolved.openUrl)}" class="w-full h-full rounded-xl bg-white border-0" title="${escapeHTML(item.title)}"></iframe>`;
      }
      openModal("file-viewer-modal");
      return;
    }

    // For Word / PowerPoint / Other uploaded files -> download directly with proper filename
    triggerBlobDownload(resolved.downloadUrl, resolved.fileName);
    showToast("جاري تحميل الملف على جهازك...", "success");
  } catch (e) {
    showToast(e.message || "تعذر فتح الملف", "error");
  }
}

async function downloadCourseFile(courseId, itemId) {
  const c = (shared.courses || []).find((x) => x.id === courseId);
  if (!c) return;
  const item = (c.items || []).find((x) => x.id === itemId);
  if (!item) return;

  trackItemView(itemId);
  try {
    const resolved = await resolveCourseItemFile(item);
    if (!resolved.isLocalBlob) {
      window.open(resolved.openUrl, "_blank", "noopener,noreferrer");
      return;
    }
    triggerBlobDownload(resolved.downloadUrl, resolved.fileName);
    showToast("تم بدء تحميل الملف!", "success");
  } catch (e) {
    showToast(e.message || "تعذر تحميل الملف", "error");
  }
}

function triggerBlobDownload(url, fileName) {
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName || "sirb-file";
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function closeFileViewer() {
  const stage = document.getElementById("fv-stage");
  if (stage) stage.innerHTML = "";
  closeModal("file-viewer-modal");
}

function openCurrentFileInTab() {
  if (!ui.fileCtx || !ui.fileCtx.openUrl) return;
  window.open(ui.fileCtx.openUrl, "_blank", "noopener,noreferrer");
}

function downloadCurrentFile() {
  if (!ui.fileCtx || !ui.fileCtx.downloadUrl) return;
  triggerBlobDownload(ui.fileCtx.downloadUrl, ui.fileCtx.fileName);
  showToast("تم تحميل الملف!", "success");
}

function toggleCurrentFileComplete() {
  if (!ui.fileCtx) return;
  toggleItemCompleted(ui.fileCtx.itemId);
  const isDone = Boolean(userProgress.completedItems[ui.fileCtx.itemId]);
  const cBtn = document.getElementById("fv-complete-btn");
  if (cBtn) {
    cBtn.innerHTML = isDone
      ? '<i class="fa-solid fa-circle-check text-emerald-400 ml-1"></i> مكتمل'
      : '<i class="fa-solid fa-check ml-1"></i> تحديد كمكتمل';
  }
}

async function syncOneSignalUserTags(user) {
  if (!user || !cloud.hasOneSignal) return;
  window.OneSignalDeferred = window.OneSignalDeferred || [];
  window.OneSignalDeferred.push(async function(OneSignal) {
    try {
      await OneSignal.User.addTags({
        unid: String(user.unid || ""),
        section: String(user.section || ""),
        role: String(user.role || "student"),
        batch: "nursing_45"
      });
    } catch {}
  });
}

function registerRealMobilePush(user) {
  const statusEl = document.getElementById("push-modal-status");
  const isIOS = (/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) && !window.MSStream;
  const isStandalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  if (statusEl) {
    if (isIOS && !isStandalone) {
      statusEl.innerHTML = '<span class="text-amber-400"><i class="fa-brands fa-apple ml-1"></i> أنت تتصفح من Safari — أضف الموقع للشاشة الرئيسية أولاً لتفعيل إشعارات شاشة القفل.</span>';
    } else {
      statusEl.innerHTML = '<span class="text-emerald-400"><i class="fa-solid fa-circle-check ml-1"></i> اضغط زر التفعيل بالأسفل لربط جهازك واستقبال التنبيهات فوراً.</span>';
    }
  }
  openModal("push-modal");
}

async function executeRealPushSubscribe() {
  const user = ui.currentUser || ui.pendingUser;
  const isIOS = (/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) && !window.MSStream;
  const isStandalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;

  if (isIOS && !isStandalone) {
    showToast("أضف تطبيق سرب للشاشة الرئيسية من زر المشاركة في Safari أولاً", "info");
    return;
  }

  if (cloud.hasOneSignal && location.protocol.startsWith("http")) {
    window.OneSignalDeferred = window.OneSignalDeferred || [];
    window.OneSignalDeferred.push(async function(OneSignal) {
      try {
        await OneSignal.Notifications.requestPermission();
        if (user) await syncOneSignalUserTags(user);
        closeModal("push-modal");
        showToast("تم تفعيل إشعارات الجوال الحقيقية وربط شعبتك بنجاح!", "success");
      } catch (e) {
        showToast("تأكد من السماح بالإشعارات من إعدادات المتصفح", "error");
      }
    });
  } else if ("Notification" in window) {
    try {
      const perm = await Notification.requestPermission();
      closeModal("push-modal");
      if (perm === "granted") {
        showToast("تم تفعيل إشعارات المتصفح بنجاح!", "success");
        showMobilePushNotification("سرب — دفعة التمريض 45", "تم تفعيل التنبيهات بنجاح على جهازك.");
      } else {
        showToast("لم يتم منح إذن الإشعارات", "info");
      }
    } catch {
      closeModal("push-modal");
      showToast("تم تفعيل الإشعارات داخل المنصة", "success");
    }
  } else {
    closeModal("push-modal");
    showToast("تم تفعيل الإشعارات داخل المنصة", "success");
  }
}

async function sendRealPushNotification({ title, message, targetType = "all", targetValue = "", targetUnids = null }) {
  // Always show immediate feedback locally
  if (title && message) showMobilePushNotification(title, message);

  if (!location.protocol.startsWith("http")) return { ok: false, offline: true };
  try {
    const res = await fetch("/api/send-push", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        message,
        targetType,
        targetValue,
        targetUnids,
        url: location.origin,
        appIdOverride: cloud.onesignalAppId || undefined
      })
    });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, data };
  } catch (e) {
    return { ok: false, error: e.message };
  }
}

// ============================================================================
// 6. PERSISTENCE & CROSS-TAB REALTIME SYNC
// ============================================================================
let syncChannel = null;
try {
  syncChannel = new BroadcastChannel("sirb_nursing45_sync");
  syncChannel.onmessage = () => handleIncomingSync();
} catch {}

function loadLocal() {
  try {
    const raw = SafeStorage.get("sirb_shared_v3");
    if (raw) shared = Object.assign(defaultSharedState(), JSON.parse(raw));
  } catch {}

  try {
    const sess = SafeStorage.get("sirb_session_v3");
    if (sess) {
      const u = JSON.parse(sess);
      if (u && u.status === "pending") ui.pendingUser = u;
      else if (u && u.unid) ui.currentUser = u;
    }
  } catch {}

  if (ui.currentUser) loadUserProgress(ui.currentUser.unid);
}

function currentWeekKey() {
  const d = new Date();
  const sun = new Date(d.getFullYear(), d.getMonth(), d.getDate() - d.getDay());
  return `${sun.getFullYear()}-${String(sun.getMonth() + 1).padStart(2, "0")}-${String(sun.getDate()).padStart(2, "0")}`;
}

function getWeekBucket() {
  const wk = currentWeekKey();
  if (!userProgress.weeklyLog || typeof userProgress.weeklyLog !== "object") userProgress.weeklyLog = {};
  if (!userProgress.weeklyLog[wk]) userProgress.weeklyLog[wk] = { items: {}, tasks: {}, sessions: 0 };
  return userProgress.weeklyLog[wk];
}

function loadUserProgress(unid) {
  userProgress = {
    completedItems: {}, openedItems: {}, submittedAssignments: {}, submittedAt: {},
    planCompleted: {}, examReminders: {}, assignmentReminders: {}, taskReminders: {},
    sentReminders: {}, focusMinutes: 0, pomodoroSessions: 0,
    weeklyLog: {}, loginDays: []
  };
  try {
    const raw = SafeStorage.get("sirb_prog_" + unid);
    if (raw) userProgress = Object.assign(userProgress, JSON.parse(raw));
  } catch {}
  if (!userProgress.openedItems) userProgress.openedItems = {};
  if (!userProgress.submittedAt) userProgress.submittedAt = {};
  if (!userProgress.assignmentReminders) userProgress.assignmentReminders = {};
  if (!userProgress.taskReminders) userProgress.taskReminders = {};
  if (!userProgress.sentReminders) userProgress.sentReminders = {};
  if (!userProgress.weeklyLog) userProgress.weeklyLog = {};
  const td = todayISO();
  if (!userProgress.loginDays.includes(td)) {
    userProgress.loginDays.push(td);
    if (userProgress.loginDays.length > 30) userProgress.loginDays = userProgress.loginDays.slice(-30);
    saveUserProgress();
  }
}

let sirbProgSyncTimer = null;
function saveUserProgress() {
  if (!ui.currentUser) return;
  const key = "sirb_prog_" + ui.currentUser.unid;
  SafeStorage.set(key, JSON.stringify(userProgress));
  if (cloud.hasFirebase && cloud.db) {
    if (sirbProgSyncTimer) clearTimeout(sirbProgSyncTimer);
    sirbProgSyncTimer = setTimeout(() => {
      if (!ui.currentUser || !cloud.db) return;
      cloud.db.collection("sirb_progress").doc(String(ui.currentUser.unid)).set({
        payload: JSON.stringify(userProgress),
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      }, { merge: true }).catch(() => {});
    }, 2500);
  }
}

function pullUserProgressFromCloud(unid) {
  if (!unid || !cloud.hasFirebase || !cloud.db) return;
  cloud.db.collection("sirb_progress").doc(String(unid)).get().then((snap) => {
    if (!snap.exists || !snap.data() || !snap.data().payload) return;
    try {
      const remote = JSON.parse(snap.data().payload);
      // Merge cloud progress into local without losing newer local progress
      userProgress.completedItems = Object.assign({}, remote.completedItems, userProgress.completedItems);
      userProgress.openedItems = Object.assign({}, remote.openedItems, userProgress.openedItems);
      userProgress.submittedAssignments = Object.assign({}, remote.submittedAssignments, userProgress.submittedAssignments);
      userProgress.planCompleted = Object.assign({}, remote.planCompleted, userProgress.planCompleted);
      userProgress.examReminders = Object.assign({}, remote.examReminders, userProgress.examReminders);
      userProgress.focusMinutes = Math.max(Number(remote.focusMinutes || 0), Number(userProgress.focusMinutes || 0));
      userProgress.pomodoroSessions = Math.max(Number(remote.pomodoroSessions || 0), Number(userProgress.pomodoroSessions || 0));
      if (remote.nur) {
        if (!userProgress.nur) userProgress.nur = remote.nur;
        else if (Array.isArray(remote.nur.wrongQs) && (!Array.isArray(userProgress.nur.wrongQs) || !userProgress.nur.wrongQs.length)) {
          userProgress.nur.wrongQs = remote.nur.wrongQs;
        }
      }
      SafeStorage.set("sirb_prog_" + unid, JSON.stringify(userProgress));
      if (ui.currentUser) renderAppShell();
    } catch {}
  }).catch(() => {});
}

function persistShared(silent) {
  // Auto-archive: keep latest 30 notifications & 50 security logs
  if (Array.isArray(shared.userNotifications) && shared.userNotifications.length > 30) {
    shared.userNotifications = shared.userNotifications.slice(0, 30);
  }
  if (Array.isArray(shared.securityLogs) && shared.securityLogs.length > 50) {
    shared.securityLogs = shared.securityLogs.slice(0, 50);
  }
  try { SafeStorage.set("sirb_shared_v3", JSON.stringify(shared)); } catch {}
  if (syncChannel) {
    try { syncChannel.postMessage({ ts: Date.now() }); } catch {}
  }
  if (cloud.hasFirebase && cloud.docRef && !cloud.isApplyingRemote) {
    // Strip heavy split collections from the main lightweight document
    const corePayload = Object.assign({}, shared);
    delete corePayload.stats;
    delete corePayload.securityLogs;
    delete corePayload.nurQBank;
    cloud.docRef.set({
      payload: JSON.stringify(corePayload),
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    }, { merge: true }).catch((e) => console.warn("Firestore save error:", e));
    scheduleSplitDocSync("qbank", 800);
    scheduleSplitDocSync("stats", 30000);
  }
}

function handleIncomingSync() {
  if (cloud.hasFirebase) return; // Firestore handles real-time sync directly
  try {
    const raw = SafeStorage.get("sirb_shared_v3");
    if (!raw) return;
    const incoming = JSON.parse(raw);
    if (JSON.stringify(incoming) !== JSON.stringify(shared)) {
      shared = Object.assign(defaultSharedState(), incoming);
      if (ui.pendingUser) checkPendingStatus(false);
      else if (ui.currentUser) {
        checkSessionIntegrity();
        renderAppShell();
      }
    }
  } catch {}
}

// ============================================================================
// 7. AUTHENTICATION, APPROVALS & SESSION SECURITY
// ============================================================================
function resolveRole(email, unid) {
  const e = String(email || "").trim().toLowerCase();
  const u = String(unid || "").trim();
  const f = FOUNDERS.find((x) => x.email.toLowerCase() === e && x.unid === u);
  if (f) return { role: "founder", section: null };
  const l = (shared.leaders || []).find((x) => x.email.toLowerCase() === e && String(x.unid) === u);
  if (l) {
    const r = l.role || "leader";
    const sec = r === "head_boys" ? SECTIONS_BOYS[0] : r === "head_girls" ? SECTIONS_GIRLS[0] : l.section;
    return { role: r, section: sec };
  }
  return { role: "student", section: null };
}

function showLoginError(msg) {
  const el = document.getElementById("login-error");
  if (!el) return;
  if (!msg) { el.classList.add("hidden"); return; }
  el.textContent = msg;
  el.classList.remove("hidden");
}

function handleLogin(ev) {
  ev.preventDefault();
  showLoginError("");

  if (Date.now() < ui.lockUntil) {
    const sec = Math.ceil((ui.lockUntil - Date.now()) / 1000);
    showLoginError(`تم قفل الدخول مؤقتاً للحماية. حاول بعد ${sec} ثانية.`);
    return;
  }

  const name = document.getElementById("login-name").value.trim();
  const email = document.getElementById("login-email").value.trim().toLowerCase();
  const unid = document.getElementById("login-unid").value.trim();
  const batch = document.getElementById("login-batch").value;
  const section = document.getElementById("login-section").value;

  if (name.length < 2 || !email.includes("@") || !/^\d{6,12}$/.test(unid)) {
    ui.failedAttempts++;
    if (ui.failedAttempts >= 5) { ui.lockUntil = Date.now() + 60000; ui.failedAttempts = 0; }
    showLoginError("يرجى التأكد من إدخال الاسم، البريد الجامعي الصحيح، والرقم الجامعي (أرقام فقط).");
    return;
  }

  // Prevent impersonating founder email or unid with wrong pair
  const partialFounder = FOUNDERS.find((x) => x.email.toLowerCase() === email || x.unid === unid);
  if (partialFounder && !(partialFounder.email.toLowerCase() === email && partialFounder.unid === unid)) {
    ui.failedAttempts++;
    if (ui.failedAttempts >= 5) { ui.lockUntil = Date.now() + 60000; ui.failedAttempts = 0; }
    addSecurityLog("محاولة دخول مرفوضة", email, `عدم تطابق البريد مع الرقم الجامعي (${unid})`);
    persistShared(true);
    showLoginError("البيانات غير متطابقة مع السجل المعتمد.");
    return;
  }

  // Check existing approved student email/unid match
  const existingApproved = (shared.approvedUsers || []).find((x) => x.email.toLowerCase() === email || String(x.unid) === unid);
  if (existingApproved && !(existingApproved.email.toLowerCase() === email && String(existingApproved.unid) === unid)) {
    ui.failedAttempts++;
    addSecurityLog("تضارب بيانات طالب", email, `محاولة دخول برقم/بريد مسجّل لطالب آخر`);
    persistShared(true);
    showLoginError("البريد الجامعي أو الرقم الجامعي مسجّل مسبقاً ببيانات مختلفة.");
    return;
  }

  const resolved = resolveRole(email, unid);
  const finalSection = resolved.role === "leader" ? resolved.section : section;
  const sessionToken = genId("sess");

  if (["founder", "head_boys", "head_girls", "leader"].includes(resolved.role) || existingApproved) {
    const userObj = {
      name: existingApproved ? existingApproved.name : name,
      email, unid, batch,
      section: existingApproved && resolved.role === "student" ? existingApproved.section : finalSection,
      role: resolved.role,
      sessionToken
    };
    completeLogin(userObj);
    return;
  }

  // New student -> create Pending Approval Request
  const alreadyPending = (shared.pendingUsers || []).find((p) => String(p.unid) === unid);
  if (!alreadyPending) {
    shared.pendingUsers.unshift({
      id: genId("req"), name, email, unid, batch, section, requestedAt: Date.now()
    });
    shared.userNotifications.unshift({
      id: genId("ntf"), targetUnid: "ADMINS", targetSection: section,
      title: "طلب انضمام جديد", body: `${name} (${unid}) يطلب الانضمام إلى ${section}`,
      createdAt: Date.now(), readBy: []
    });
    addSecurityLog("طلب انضمام جديد", name, `${unid} — ${section}`);
    persistShared(true);
    sendRealPushNotification({
      title: "طلب انضمام جديد في سرب",
      message: `${name} (${unid}) يطلب الانضمام إلى ${section}`,
      targetType: "admins"
    });
  }

  ui.pendingUser = { name, email, unid, batch, section, status: "pending" };
  SafeStorage.set("sirb_session_v3", JSON.stringify(ui.pendingUser));
  renderAppShell();
}

function completeLogin(userObj) {
  ui.failedAttempts = 0;
  ui.pendingUser = null;
  ui.currentUser = userObj;
  ui.previewAsStudent = false;
  ui.previewSection = userObj.section;
  ui.lastActivity = Date.now();
  SafeStorage.set("sirb_session_v3", JSON.stringify(userObj));

  // Record visit & active session
  if (!shared.stats) shared.stats = { totalVisits: 0, visitsByDate: {}, itemViews: {} };
  shared.stats.totalVisits = (shared.stats.totalVisits || 0) + 1;
  const td = todayISO();
  shared.stats.visitsByDate[td] = (shared.stats.visitsByDate[td] || 0) + 1;
  if (!shared.activeSessions) shared.activeSessions = {};
  shared.activeSessions[userObj.unid] = userObj.sessionToken;

  addSecurityLog("تسجيل دخول", userObj.name, `${userObj.unid} (${userObj.role === "founder" ? "مؤسس" : userObj.role === "leader" ? "ليدر" : "طالب"} — ${userObj.section})`);
  loadUserProgress(userObj.unid); pullUserProgressFromCloud(userObj.unid);
  persistShared(true);
  syncOneSignalUserTags(userObj);
  renderAppShell();
  showToast(`أهلاً بك يا ${userObj.name.split(" ")[0]} في منصة سرب`, "success");
}

function checkPendingStatus(manualClick) {
  if (!ui.pendingUser) return;
  const found = (shared.approvedUsers || []).find(
    (u) => String(u.unid) === String(ui.pendingUser.unid) && u.email.toLowerCase() === ui.pendingUser.email.toLowerCase()
  );
  if (found) {
    const resolved = resolveRole(found.email, found.unid);
    completeLogin({
      name: found.name, email: found.email, unid: found.unid,
      batch: found.batch || BATCH_NAME, section: found.section,
      role: resolved.role, sessionToken: genId("sess")
    });
    return;
  }
  const stillPending = (shared.pendingUsers || []).find((p) => String(p.unid) === String(ui.pendingUser.unid));
  if (!stillPending) {
    if (manualClick) showToast("تم رفض طلب الانضمام أو إلغاؤه — يمكنك التقديم مرة أخرى.", "error");
    logoutUser();
    return;
  } else if (manualClick) {
    showToast("طلبك ما زال قيد المراجعة من ليدر الشعبة.", "info");
  }
}

function checkSessionIntegrity() {
  if (!ui.currentUser) return;
  const unid = String(ui.currentUser.unid);
  if (isFounderUnid(unid)) return;

  // 1) Check if student/leader was kicked/removed from approvedUsers & leaders
  const resolved = resolveRole(ui.currentUser.email, unid);
  const isStillApproved = (shared.approvedUsers || []).some((u) => String(u.unid) === unid);
  const isStaff = ["founder", "head_boys", "head_girls", "leader"].includes(resolved.role);

  if (!isStillApproved && !isStaff) {
    showToast("تمت إزالة عضويتك من المنصة من قِبل الإدارة — يمكنك تقديم طلب انضمام جديد.", "error");
    logoutUser();
    return;
  }

  // 2) Single-device active session check
  const active = shared.activeSessions && shared.activeSessions[unid];
  if (active && active !== ui.currentUser.sessionToken) {
    showToast("تم تسجيل الدخول بحسابك من جهاز آخر — تم إنهاء الجلسة للحماية.", "error");
    logoutUser();
  }
}

function logoutUser() {
  stopPomodoro();
  ui.currentUser = null;
  ui.pendingUser = null;
  ui.previewAsStudent = false;
  SafeStorage.remove("sirb_session_v3");
  renderAppShell();
}

// ============================================================================
// 8. ACCURATE METRICS & SIRB STUDENT CARD ENGINE (بطاقتي)
// ============================================================================
function getSectionCoursesItems() {
  const videos = [], files = [];
  (shared.courses || []).forEach((c) => {
    (c.items || []).forEach((it) => {
      if (!matchesSection(it.section)) return;
      if (it.type === "video") videos.push(it);
      else files.push(it);
    });
  });
  return { videos, files };
}

function getVisibleTasksAndAssignments() {
  const unid = ui.currentUser ? String(ui.currentUser.unid) : "";
  const assignments = (shared.assignments || []).filter((a) => matchesSection(a.section));
  const tasks = (shared.studentTasks || []).filter((t) => {
    if (!unid) return false;
    if (String(t.creatorUnid) === unid || String(t.leaderUnid) === unid) return true;
    return Array.isArray(t.memberUnids) && t.memberUnids.map(String).includes(unid);
  });
  return { assignments, tasks };
}

function computeAttendanceStreak(loginDays) {
  const set = new Set(loginDays || []);
  let streak = 0;
  const cursor = new Date();
  for (let i = 0; i < 30; i++) {
    const dayOfWeek = cursor.getDay(); // 5 = Friday, 6 = Saturday (Saudi weekend freeze)
    const iso = cursor.getFullYear() + "-" + String(cursor.getMonth() + 1).padStart(2, "0") + "-" + String(cursor.getDate()).padStart(2, "0");
    if (set.has(iso)) {
      streak++;
    } else if (dayOfWeek === 5 || dayOfWeek === 6) {
      // Weekend freeze: Fri/Sat never break the student's streak
    } else if (i > 0) {
      break;
    }
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function computeStudentMetrics() {
  const { videos, files } = getSectionCoursesItems();
  const { assignments, tasks } = getVisibleTasksAndAssignments();
  const visExams = (shared.exams || []).filter((e) => matchesSection(e.section));
  const unid = ui.currentUser ? String(ui.currentUser.unid) : "";
  const openedMap = userProgress.openedItems || {};
  const compMap = userProgress.completedItems || {};
  const subMap = userProgress.submittedAssignments || {};
  const subAtMap = userProgress.submittedAt || {};
  const remMap = userProgress.examReminders || {};

  // Split files into study docs (slides/summaries) vs exam collections (تجميعات)
  const studyFiles = files.filter((f) => f.type !== "collection");
  const collections = files.filter((f) => f.type === "collection");

  // Auto 50% credit on open + 100% on checkmark
  const itemCredit = (id) => (compMap[id] ? 1 : (openedMap[id] ? 0.5 : 0));

  const videosCredit = videos.reduce((s, v) => s + itemCredit(v.id), 0);
  const studyFilesCredit = studyFiles.reduce((s, f) => s + itemCredit(f.id), 0);
  const collectionsCredit = collections.reduce((s, c) => s + itemCredit(c.id), 0);
  const totalContentCredit = videosCredit + studyFilesCredit + collectionsCredit;

  const doneVideosCount = videos.filter((v) => compMap[v.id]).length;
  const openedVideosCount = videos.filter((v) => compMap[v.id] || openedMap[v.id]).length;
  const doneFilesCount = files.filter((f) => compMap[f.id]).length;
  const openedFilesCount = files.filter((f) => compMap[f.id] || openedMap[f.id]).length;

  // Assignments & tasks with early-submission boost for SpO2
  let doneAssign = 0, earlyAssign = 0;
  assignments.forEach((a) => {
    if (subMap[a.id]) {
      doneAssign++;
      const dueMs = new Date(a.due && a.due.includes("T") ? a.due : (a.due || "") + "T23:59:59").getTime();
      const sAt = subAtMap[a.id] || Date.now();
      if (!isNaN(dueMs) && sAt <= dueMs) earlyAssign++;
    }
  });
  let doneTasks = 0;
  tasks.forEach((t) => {
    if ((t.doneBy || []).includes(unid) || t.done) doneTasks++;
  });

  // Micro-Wins (نقاط الفزعة والمبادرة)
  const groupTasksCreated = (shared.studentTasks || []).filter(
    (t) => String(t.creatorUnid) === unid && (t.memberUnids || []).length > 1
  ).length;
  const pollsVoted = (shared.polls || []).filter(
    (p) => (p.options || []).some((o) => (o.votes || []).includes(unid))
  ).length;
  const planDoneCount = Object.values(userProgress.planCompleted || {}).filter(Boolean).length;
  const remindersCount = visExams.filter((ex) => remMap[ex.id]).length;

  const microWinsPoints = (groupTasksCreated * 10) + (pollsVoted * 6) + (planDoneCount > 0 ? Math.min(14, 4 + planDoneCount * 2) : 0) + (remindersCount * 5);
  const microWinUnits =
    Math.min(2, groupTasksCreated * 1.0) +
    Math.min(1.5, pollsVoted * 0.5) +
    (planDoneCount >= 5 ? 1.0 : (planDoneCount >= 1 ? 0.5 : 0)) +
    (remindersCount >= 1 ? 0.5 : 0);

  // 1. النبض (Pulse): 5 days in last 14 days = 99 (weekend freeze on Fri/Sat) + poll participation
  const cutoff = Date.now() - 14 * 86400000;
  const recentDays = (userProgress.loginDays || []).filter((d) => new Date(d).getTime() >= cutoff).length;
  const streakDays = computeAttendanceStreak(userProgress.loginDays || []);
  const isWeekendToday = [5, 6].includes(new Date().getDay());
  const pulseScore = Math.min(99, Math.round((recentDays / 5) * 99) + pollsVoted * 10);

  // 2. الأكسجين (SpO2): Early assignments + personal/group tasks + group initiative
  const totalTasksPool = assignments.length + tasks.length;
  const weightedTasksDone = doneAssign + (earlyAssign * 0.25) + doneTasks;
  const baseSpo2 = totalTasksPool > 0
    ? Math.min(99, Math.round((weightedTasksDone / Math.min(totalTasksPool, 5)) * 90))
    : 0;
  const spo2Score = Math.min(99, baseSpo2 + groupTasksCreated * 15);

  // 3. الجرعة المعرفية (Dose): Videos + Slides + Summaries (50% on open, 100% on check)
  const dosePool = videos.length + studyFiles.length;
  const doseTarget = Math.max(1, Math.min(dosePool || 4, 6));
  const doseScore = dosePool > 0
    ? Math.min(99, Math.round(((videosCredit + studyFilesCredit) / doseTarget) * 99))
    : 0;

  // 4. المناعة (Immunity): Exam Collections (تجميعات) + Exam Reminders
  const colPart = collections.length > 0
    ? Math.min(70, Math.round((collectionsCredit / Math.min(collections.length, 3)) * 70))
    : 0;
  const remTarget = Math.max(1, Math.min(visExams.length || 2, 3));
  const remPart = Math.min(collections.length > 0 ? 35 : 99, Math.round((remindersCount / remTarget) * (collections.length > 0 ? 35 : 99)));
  const immunityScore = Math.min(99, colPart + remPart);

  // 5. التركيز السريري (Focus): Reduced target to 120 minutes (5 Pomodoro sessions = 99!)
  const focusMin = userProgress.focusMinutes || 0;
  const focusSessions = Math.max(userProgress.pomodoroSessions || 0, Math.floor(focusMin / 25));
  const focusScore = Math.min(99, Math.round((focusMin / 120) * 99));

  // 6. الجاهزية (Readiness): Weekly Achievable Goal (4 units/week = 100%) + Carry-over Bonus + Micro-Wins
  const wkBucket = getWeekBucket();
  const wkItemUnits = Object.values(wkBucket.items || {}).reduce((s, v) => s + Number(v || 0), 0);
  const wkTaskUnits = Object.values(wkBucket.tasks || {}).reduce((s, v) => s + Number(v || 0), 0);
  const wkSessionUnits = Number(wkBucket.sessions || 0);
  // Gracefully include legacy progress if student completed items before weeklyLog existed
  const legacyUnits = totalContentCredit + doneAssign + doneTasks + focusSessions;
  const rawWeeklyUnits = +(Math.max(wkItemUnits + wkTaskUnits + wkSessionUnits, legacyUnits) + microWinUnits).toFixed(1);

  const weeklyGoal = WEEKLY_GOAL_UNITS;
  const weeklyAchieved = Math.min(weeklyGoal, +rawWeeklyUnits.toFixed(1));
  const bonusUnits = rawWeeklyUnits > weeklyGoal ? +(rawWeeklyUnits - weeklyGoal).toFixed(1) : 0;
  const pct = Math.min(100, Math.round((rawWeeklyUnits / weeklyGoal) * 100));
  const readinessScore = Math.min(99, pct);

  // Total study minutes: completed video mins + 50% for opened videos + reviewed files + focus minutes
  let studyMin = focusMin;
  files.forEach((f) => {
    if (compMap[f.id]) studyMin += 15;
    else if (openedMap[f.id]) studyMin += 8;
  });
  videos.forEach((v) => {
    const dur = Number(v.durationMin) || 15;
    if (compMap[v.id]) studyMin += dur;
    else if (openedMap[v.id]) studyMin += Math.round(dur * 0.5);
  });

  const vals = [readinessScore, spo2Score, doseScore, immunityScore, focusScore, pulseScore];
  const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
  const bonusRating = Math.min(10, Math.round(bonusUnits * 2.5));
  const rating = Math.max(40, Math.min(99, Math.round(40 + (readinessScore * 0.55 + avg * 0.45) * 0.6 + bonusRating)));
  const tier = CARD_TIERS.reduce((t, x) => (pct >= x.min ? x : t), CARD_TIERS[0]);
  const nextTier = CARD_TIERS.find((x) => x.min > pct) || null;

  const totalAll = videos.length + files.length + assignments.length + tasks.length;
  const doneAll = +(totalContentCredit + doneAssign + doneTasks).toFixed(1);

  return {
    pct, doneAll, totalAll, studyMin, focusMin, focusSessions, rating, tier, nextTier,
    weeklyGoal, weeklyAchieved, rawWeeklyUnits, bonusUnits,
    streakDays, recentDays, isWeekendToday,
    doneVideosCount, openedVideosCount, doneFilesCount, openedFilesCount,
    doneAssign, doneTasks, groupTasksCreated, pollsVoted, planDoneCount, remindersCount,
    microWinsPoints, microWinUnits,
    stats: [
      { k: "الجاهزية", full: "الجاهزية (Readiness)", icon: "readiness", v: readinessScore },
      { k: "الأكسجين", full: "الأكسجين (SpO2)",      icon: "spo2",      v: spo2Score },
      { k: "الجرعة",   full: "الجرعة المعرفية (Dose)", icon: "dose",      v: doseScore },
      { k: "المناعة",  full: "المناعة (Immunity)",    icon: "immunity",  v: immunityScore },
      { k: "التركيز",  full: "التركيز السريري (Focus)", icon: "focus",    v: focusScore },
      { k: "النبض",    full: "النبض (Pulse)",         icon: "pulse",     v: pulseScore }
    ]
  };
}

function rankInsignia(tierKey) {
  const count = { bronze: 1, silver: 2, gold: 3, legend: 3 }[tierKey] || 1;
  const startY = tierKey === "legend" ? 22 : 14 + (3 - count) * 5;
  let paths = "";
  for (let i = 0; i < count; i++) {
    const y = startY + i * 9;
    paths += `<path d="M9 ${y + 6} L20 ${y} L31 ${y + 6}" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  const star = tierKey === "legend"
    ? '<path d="M20 4.5l2.1 4.3 4.7.7-3.4 3.3.8 4.7-4.2-2.2-4.2 2.2.8-4.7-3.4-3.3 4.7-.7z" fill="currentColor"/>' : "";
  return `<svg viewBox="0 0 40 44" aria-hidden="true">${star}${paths}</svg>`;
}

function scStickerSVG(pct, tierKey) {
  const r = 40, c = 2 * Math.PI * r, off = c - (Math.max(0, Math.min(100, pct)) / 100) * c;
  const count = { bronze: 1, silver: 2, gold: 3, legend: 3 }[tierKey] || 1;
  let chev = "";
  for (let i = 0; i < count; i++) {
    chev += `<path d="M42 ${30 + i * 6} L52 ${25 + i * 6} L62 ${30 + i * 6}" fill="none" stroke="#39ff88" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  const star = tierKey === "legend"
    ? '<path d="M52 13l1.8 3.6 4 .6-2.9 2.8.7 4-3.6-1.9-3.6 1.9.7-4-2.9-2.8 4-.6z" fill="#39ff88"/>' : "";
  return `<svg class="sc-sticker" viewBox="0 0 104 104" aria-hidden="true">
    <circle cx="52" cy="52" r="${r}" fill="#0b2a18" stroke="rgba(57,255,136,.25)" stroke-width="8"/>
    <circle cx="52" cy="52" r="${r}" fill="none" stroke="#39ff88" stroke-width="8" stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}" transform="rotate(-90 52 52)"/>
    ${star}${chev}
    <text x="52" y="${count === 1 ? 66 : 72}" text-anchor="middle" font-family="Cairo, sans-serif" font-weight="900" font-size="21" fill="#fff">${pct}%</text>
  </svg>`;
}

function buildStudentCardHTML(metrics, clickable) {
  const user = ui.currentUser || { name: "طالب سرب", section: SECTIONS_BOYS[0] };
  const shortName = (user.name || "").trim().split(/\s+/).slice(0, 2).join(" ") || "طالب سرب";
  const sec = activeSection();
  const roleLine = (sec.includes("بنات") ? "طالبة تمريض" : "طالب تمريض") + " • " + sec;
  const nextTxt = metrics.nextTier
    ? `باقي ${metrics.nextTier.min - metrics.pct}% للمستوى ${metrics.nextTier.label}`
    : (metrics.bonusUnits > 0 ? `أعلى مستوى • +${metrics.bonusUnits} بونص أسبوعي` : "أعلى مستوى في المنصة");
  return `
    <div class="scard tier-${metrics.tier.key}" ${clickable ? 'onclick="navigateTo(\'card\')" role="button" style="cursor:pointer"' : ''}>
      ${SIRB_WATERMARK}
      ${scStickerSVG(metrics.pct, metrics.tier.key)}
      <div class="sc-head">
        <span class="sc-eyebrow">${SC_ICONS.id} العلامات الحيوية • بطاقة الطالب</span>
        <h3 class="sc-title">${escapeHTML(shortName)}</h3>
        <p class="sc-sub">${escapeHTML(roleLine)}<br>${BATCH_NAME}</p>
      </div>
      <div class="sc-stats">
        ${metrics.stats.map((s) => `
          <div class="sc-stat" title="${escapeHTML(s.full)}">
            <span class="sc-ico">${SC_ICONS[s.icon]}</span>
            <span class="sc-val"><b>${s.v}</b><span>${s.k}</span></span>
          </div>`).join("")}
      </div>
      <div class="sc-foot">
        <div class="sc-emblem">${rankInsignia(metrics.tier.key)}<b>${metrics.rating}</b></div>
        <div class="sc-foot-text">
          <p>المستوى ${metrics.tier.label} • التقييم ${metrics.rating}<small>${nextTxt}</small></p>
          <div class="sc-progress"><i style="width:${Math.min(100, metrics.pct)}%"></i></div>
          ${clickable ? `<span class="sc-btn">افتح بطاقتي ${SC_ICONS.arrow}</span>` : ""}
        </div>
      </div>
    </div>`;
}

// ============================================================================
// 9. APP SHELL, SIDEBAR, NOTIFICATIONS & ROUTER
// ============================================================================
function renderAppShell() {
  const loginV = document.getElementById("login-view");
  const pendV = document.getElementById("pending-view");
  const shell = document.getElementById("app-shell");

  if (ui.pendingUser && !ui.currentUser) {
    loginV.classList.add("hidden");
    shell.classList.add("hidden");
    pendV.classList.remove("hidden");
    document.getElementById("pending-desc").innerHTML =
      `تم إرسال طلب انضمامك باسم <b>${escapeHTML(ui.pendingUser.name)}</b> (${escapeHTML(ui.pendingUser.unid)}) إلى <b>${escapeHTML(ui.pendingUser.section)}</b>.`;
    return;
  }

  if (!ui.currentUser) {
    pendV.classList.add("hidden");
    shell.classList.add("hidden");
    loginV.classList.remove("hidden");
    return;
  }

  loginV.classList.add("hidden");
  pendV.classList.add("hidden");
  shell.classList.remove("hidden");

  // Update Sidebar User Info
  const u = ui.currentUser;
  document.getElementById("sidebar-avatar").textContent = (u.name || "س").trim()[0] || "س";
  document.getElementById("sidebar-username").textContent = u.name;
  document.getElementById("sidebar-subinfo").textContent = `${u.unid} • ${activeSection()}`;

  const roleBadge = document.getElementById("sidebar-role-badge");
  if (u.role === "founder" && !ui.previewAsStudent) {
    roleBadge.textContent = "مؤسس"; roleBadge.classList.remove("hidden");
  } else if (u.role === "head_boys" && !ui.previewAsStudent) {
    roleBadge.textContent = "هيد ليدر أولاد"; roleBadge.classList.remove("hidden");
  } else if (u.role === "head_girls" && !ui.previewAsStudent) {
    roleBadge.textContent = "هيد ليدر بنات"; roleBadge.classList.remove("hidden");
  } else if (u.role === "leader" && !ui.previewAsStudent) {
    roleBadge.textContent = "ليدر"; roleBadge.classList.remove("hidden");
  } else {
    roleBadge.classList.add("hidden");
  }

  // Student preview banner
  const prevBanner = document.getElementById("student-mode-banner");
  if (ui.previewAsStudent) {
    prevBanner.classList.remove("hidden");
    document.getElementById("preview-sec-label").textContent = ui.previewSection;
  } else {
    prevBanner.classList.add("hidden");
  }

  // Admin nav visibility
  const adminGroup = document.getElementById("admin-nav-group");
  const statsBtn = document.getElementById("nav-btn-stats");
  if (isEffectiveAdmin()) {
    adminGroup.classList.remove("hidden");
    if (isFounder()) statsBtn.classList.remove("hidden");
    else statsBtn.classList.add("hidden");
  } else {
    adminGroup.classList.add("hidden");
    if (ui.page === "admin" || ui.page === "stats") ui.page = "home";
  }

  // Pending badge for admins
  const pendCount = (shared.pendingUsers || []).filter((p) => canManageSection(p.section)).length;
  const pBadge = document.getElementById("nav-pending-badge");
  if (pendCount > 0 && isEffectiveAdmin()) {
    pBadge.textContent = pendCount;
    pBadge.classList.remove("hidden");
  } else {
    pBadge.classList.add("hidden");
  }

  // Dynamic nav badges
  const visExams = (shared.exams || []).filter((e) => matchesSection(e.section));
  document.getElementById("nav-exams-badge").textContent = visExams.length;
  const { assignments, tasks } = getVisibleTasksAndAssignments();
  const openTasks = assignments.filter((a) => !userProgress.submittedAssignments[a.id]).length
    + tasks.filter((t) => !(t.doneBy || []).includes(String(u.unid)) && !t.done).length;
  document.getElementById("nav-tasks-badge").textContent = openTasks;
  const metrics = computeStudentMetrics();
  document.getElementById("nav-card-badge").textContent = metrics.pct + "%";

  // Header scope pill
  const termTitlePill = (shared.termConfig && shared.termConfig.name) ? ` • ${shared.termConfig.name}` : "";
  document.getElementById("header-scope-pill").textContent = `${BATCH_NAME} • ${activeSection()}${termTitlePill}`;
  updateCloudBadge();

  // Urgent Banner
  const latestAnn = (shared.urgentAnnouncements || []).find((a) => matchesSection(a.section));
  const uBanner = document.getElementById("urgent-banner");
  if (latestAnn && latestAnn.text) {
    uBanner.classList.remove("hidden");
    document.getElementById("urgent-banner-text").textContent = latestAnn.text;
    document.getElementById("urgent-banner-scope").textContent = latestAnn.section || "الكل";
  } else {
    uBanner.classList.add("hidden");
  }

  // Active nav highlight
  document.querySelectorAll(".nav-item").forEach((b) => {
    b.classList.toggle("active", b.dataset.page === ui.page);
  });

  renderNotifications();
  renderCurrentPage();
}

function navigateTo(page, courseId) {
  ui.page = page;
  if (courseId !== undefined) ui.selectedCourseId = courseId;
  else if (page !== "courses") ui.selectedCourseId = null;

  // Close mobile sidebar if open
  const sb = document.getElementById("sidebar");
  const bd = document.getElementById("sidebar-backdrop");
  if (sb && !sb.classList.contains("translate-x-full") && window.innerWidth < 1024) {
    sb.classList.add("translate-x-full");
    bd.classList.add("hidden");
  }
  renderAppShell();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderNotifications() {
  if (!ui.currentUser) return;
  const u = ui.currentUser;
  const list = (shared.userNotifications || []).filter((n) => {
    if (n.targetUnid === "ADMINS") return isEffectiveAdmin() && canManageSection(n.targetSection);
    if (n.targetUnid && n.targetUnid !== "ALL") return String(n.targetUnid) === String(u.unid);
    return matchesSection(n.targetSection);
  }).slice(0, 20);

  const unread = list.filter((n) => !(n.readBy || []).includes(String(u.unid))).length;
  const dot = document.getElementById("notif-dot");
  if (unread > 0) {
    dot.textContent = unread > 9 ? "9+" : unread;
    dot.classList.remove("hidden");
  } else {
    dot.classList.add("hidden");
  }

  const container = document.getElementById("notifications-list");
  if (!container) return;
  if (!list.length) {
    container.innerHTML = '<div class="p-6 text-center text-xs text-muted">لا توجد إشعارات حالياً</div>';
    return;
  }
  container.innerHTML = list.map((n) => {
    const isRead = (n.readBy || []).includes(String(u.unid));
    return `
      <div class="p-3.5 ${isRead ? "opacity-75" : "bg-emerald-500/5"}">
        <div class="flex items-center justify-between gap-2">
          <span class="font-extrabold text-xs">${escapeHTML(n.title)}</span>
          ${!isRead ? '<span class="w-2 h-2 rounded-full bg-emerald-400 shrink-0"></span>' : ""}
        </div>
        <p class="text-[11px] text-muted mt-1 leading-5">${escapeHTML(n.body)}</p>
      </div>`;
  }).join("");
}

function renderCurrentPage() {
  const titles = {
    home: `أهلاً بعودتك، ${ui.currentUser.name.split(" ")[0]} 👋`,
    courses: "مقرراتي",
    exams: "الاختبارات والجداول",
    tasks: "المهام والأسايمنتات",
    plan: "الخطة الدراسية — كلية التمريض",
    card: "بطاقتي — إنجازاتي",
    stats: "لوحة الإحصائيات الدقيقة",
    admin: "لوحة إدارة منصة سرب",
    study: "المذاكرة والأدوات",
    clinical: "التدريب السريري"
  };
  document.getElementById("page-title").textContent = titles[ui.page] || "سرب";

  const el = document.getElementById("main-content");
  if (ui.page === "home") el.innerHTML = getHomeHTML();
  else if (ui.page === "courses") el.innerHTML = ui.selectedCourseId ? getCourseDetailHTML(ui.selectedCourseId) : getCoursesGridHTML();
  else if (ui.page === "exams") el.innerHTML = getExamsPageHTML();
  else if (ui.page === "tasks") el.innerHTML = getTasksPageHTML();
  else if (ui.page === "plan") el.innerHTML = getStudyPlanHTML();
  else if (ui.page === "card") el.innerHTML = getStudentCardPageHTML();
  else if (ui.page === "stats") el.innerHTML = getStatsPageHTML();
  else if (ui.page === "admin") el.innerHTML = getAdminPageHTML();
  else if (ui.page === "study") el.innerHTML = nurStudyHTML();
  else if (ui.page === "clinical") el.innerHTML = nurClinicalHTML();
}

// ============================================================================
// 10. HOME PAGE (HERO + ANIMATED SIRB + WEEKLY STRIP + POLLS + UPCOMING)
// ============================================================================
function getHomeHTML() {
  const m = computeStudentMetrics();
  const hrs = Math.floor(m.studyMin / 60);
  const mins = m.studyMin % 60;
  const studyTxt = hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;

  const visExams = (shared.exams || []).filter((e) => matchesSection(e.section)).sort((a, b) => (a.date || "").localeCompare(b.date || ""));
  const nearestExam = visExams[0] || null;
  const { assignments, tasks } = getVisibleTasksAndAssignments();
  const openCount = assignments.filter((a) => !userProgress.submittedAssignments[a.id]).length
    + tasks.filter((t) => !(t.doneBy || []).includes(String(ui.currentUser.unid)) && !t.done).length;
  const activePolls = (shared.polls || []).filter((p) => p.active && matchesSection(p.section));

  const dayLectures = (shared.weeklySchedule || []).filter((w) => w.day === ui.weekDay && matchesSection(w.section));
  const curSec = activeSection();
  const homeSchedEntry = (shared.termSchedules && shared.termSchedules[curSec])
    ? { key: curSec, ...shared.termSchedules[curSec] }
    : ((shared.termSchedules && shared.termSchedules["الكل"]) ? { key: "الكل", ...shared.termSchedules["الكل"] } : null);
  const canEditHomeSched = isEffectiveAdmin();

  return `
    <!-- Hero Card -->
    <section class="rounded-3xl p-6 lg:p-8 text-white relative overflow-hidden shadow-xl border border-white/10" style="background: var(--hero-bg);">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center relative z-10">
        <div class="lg:col-span-6 space-y-3">
          <span class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-extrabold text-amber-300">
            <i class="fa-solid fa-graduation-cap"></i> ${BATCH_NAME} • جامعة أم القرى
          </span>
          <h1 class="text-2xl lg:text-4xl font-black leading-tight">
            خطوتك نحو <span class="text-emerald-400">النجاح</span> تبدأ من هنا
          </h1>
          <p class="text-xs lg:text-sm text-white/80 leading-7 max-w-xl">
            منصة طلابية شاملة تجمع مقررات التمريض، المقاطع، التجميعات، الجداول، والمهام الجماعية في مكان واحد مخصص لشعبتك.
          </p>
          <div class="flex flex-wrap items-center gap-3 pt-2">
            <button onclick="navigateTo('courses')" class="btn-primary text-xs px-5 py-3">
              <span>ابدأ الدراسة الآن</span> <i class="fa-solid fa-arrow-left"></i>
            </button>
            <button onclick="registerRealMobilePush(ui.currentUser)" class="px-4 py-3 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/20 text-white text-xs font-extrabold inline-flex items-center gap-2 transition">
              <i class="fa-solid fa-bell text-amber-300"></i> تفعيل إشعارات الجوال
            </button>
          </div>
        </div>

        <!-- Animated Sirb Logo -->
        <div class="lg:col-span-2 flex justify-center">
          <div class="sirb-hero-badge w-28 h-28 rounded-3xl flex items-center justify-center border border-sky-400/30 shadow-2xl" style="background:#0f1a2c;">
            <svg viewBox="0 0 100 100" class="w-20 h-20" role="img" aria-label="شعار سرب">
              <path class="sirb-tier-1" d="M36 32 L50 20 L64 32" fill="none" stroke="#ffb347" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
              <path class="sirb-tier-2" d="M18 54 L31 43 L44 54M56 54 L69 43 L82 54" fill="none" stroke="#4cb8ff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
              <path class="sirb-tier-3" d="M6 78 L17 69 L28 78M72 78 L83 69 L94 78" fill="none" stroke="#7fd1ff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
        </div>

        <!-- Accurate Progress Box -> clicks to بطاقتي -->
        <div onclick="navigateTo('card')" role="button" class="lg:col-span-4 rounded-2xl p-4 bg-white/10 hover:bg-white/15 border border-white/15 backdrop-blur-xs transition cursor-pointer">
          <div class="flex items-center justify-between mb-3">
            <span class="text-xs font-black text-amber-300"><i class="fa-solid fa-id-badge ml-1"></i> ملخص إنجازك الدقيق</span>
            <span class="text-[11px] font-bold text-white/80">بطاقتي <i class="fa-solid fa-arrow-left mr-1"></i></span>
          </div>
          <div class="grid grid-cols-3 gap-2 text-center">
            <div class="p-2.5 rounded-xl bg-black/25">
              <div class="text-lg font-black text-emerald-400">${m.pct}%</div>
              <div class="text-[10px] text-white/75 font-bold">الجاهزية</div>
            </div>
            <div class="p-2.5 rounded-xl bg-black/25">
              <div class="text-lg font-black">${m.weeklyAchieved}/${m.weeklyGoal}${m.bonusUnits > 0 ? '<span class="text-[10px] text-emerald-400 mr-0.5">+' + m.bonusUnits + '</span>' : ''}</div>
              <div class="text-[10px] text-white/75 font-bold">هدف الأسبوع</div>
            </div>
            <div class="p-2.5 rounded-xl bg-black/25">
              <div class="text-lg font-black text-amber-300">${studyTxt}</div>
              <div class="text-[10px] text-white/75 font-bold">الدراسة</div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Quick Access 4 Cards (NO GPA) -->
    <section class="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
      <button onclick="navigateTo('courses')" class="bg-card border border-theme hover:border-emerald-500/60 rounded-2xl p-4 flex items-center gap-3.5 text-right transition group sb-tactile">
        <div class="w-11 h-11 rounded-2xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center text-lg shrink-0 group-hover:scale-105 transition"><i class="fa-solid fa-book-open"></i></div>
        <div class="min-w-0">
          <div class="font-black text-sm">مقرراتي</div>
          <div class="text-[11px] text-muted truncate">${(shared.courses || []).length} مقرر للترم</div>
        </div>
      </button>
      <button onclick="navigateTo('exams')" class="bg-card border border-theme hover:border-amber-500/60 rounded-2xl p-4 flex items-center gap-3.5 text-right transition group sb-tactile">
        <div class="w-11 h-11 rounded-2xl bg-amber-500/15 text-amber-400 flex items-center justify-center text-lg shrink-0 group-hover:scale-105 transition"><i class="fa-solid fa-file-pen"></i></div>
        <div class="min-w-0">
          <div class="font-black text-sm">الاختبارات والجداول</div>
          <div class="text-[11px] text-muted truncate">${visExams.length} اختبارات قادمة</div>
        </div>
      </button>
      <button onclick="navigateTo('tasks')" class="bg-card border border-theme hover:border-rose-500/60 rounded-2xl p-4 flex items-center gap-3.5 text-right transition group sb-tactile">
        <div class="w-11 h-11 rounded-2xl bg-rose-500/15 text-rose-400 flex items-center justify-center text-lg shrink-0 group-hover:scale-105 transition"><i class="fa-solid fa-list-check"></i></div>
        <div class="min-w-0">
          <div class="font-black text-sm">المهام والأسايمنتات</div>
          <div class="text-[11px] text-muted truncate">${openCount} مفتوحة</div>
        </div>
      </button>
      <button onclick="navigateTo('card')" class="bg-card border border-theme hover:border-sky-500/60 rounded-2xl p-4 flex items-center gap-3.5 text-right transition group sb-tactile">
        <div class="w-11 h-11 rounded-2xl bg-sky-500/15 text-sky-400 flex items-center justify-center text-lg shrink-0 group-hover:scale-105 transition"><i class="fa-solid fa-id-badge"></i></div>
        <div class="min-w-0">
          <div class="font-black text-sm">بطاقتي</div>
          <div class="text-[11px] text-muted truncate">المستوى ${m.tier.label} • ${m.rating}</div>
        </div>
      </button>
    </section>

    <!-- Live Interactive Spring Bento Hub (Connected to Student's Real Data) -->
    <section class="space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h3 class="font-black text-base flex items-center gap-2">
          <i class="fa-solid fa-cubes-stacked text-emerald-400"></i> مساحتك التفاعلية السريعة
        </h3>
        <span class="text-[11px] text-muted font-bold">تفاعل مباشر مع مقرراتك وبطاقتك وإنجازك</span>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <!-- Live Bento 1: Real Courses Expandable Spring Wallet -->
        <div class="sb-card p-4 flex flex-col justify-between gap-2.5" data-sb-wallet="home">
          <div class="sb-wallet-header flex items-center justify-between gap-2 pb-1">
            <div>
              <div class="text-[10px] font-bold text-muted">محفظة مقرراتك</div>
              <div class="text-base font-black sb-blur-val" data-wallet-val>${(shared.courses || []).length} مقررات • ${m.pct}% جاهزية</div>
            </div>
            <button type="button" onclick="sbToggleWalletMask(this)" class="w-8 h-8 rounded-xl bg-soft border border-theme text-muted hover:text-emerald-400 flex items-center justify-center text-xs sb-tactile" title="إخفاء/إظهار">
              <i class="fa-regular fa-eye-slash"></i>
            </button>
          </div>
          <div class="sb-wallet-stage" data-wallet-stage>
            <div class="sb-wallet-stack">
              ${(shared.courses || []).slice(0, 4).map((c, idx) => {
                const orderMap = [2, 1, 0, 3];
                const slot = orderMap[idx] ?? idx;
                const visC = (c.items || []).filter((i) => matchesSection(i.section)).length;
                return `
                  <div class="sb-wcard" data-i="${slot}" tabindex="0" onclick="navigateTo('courses','${c.id}')">
                    <div class="flex justify-between text-[10px] font-black"><span>${escapeHTML(c.code)}</span><span>${visC} ملف</span></div>
                    <div>
                      <div class="sb-wcard-name">${escapeHTML(c.name)}</div>
                      <div class="sb-wcard-hint">اضغط لفتح المقرر ←</div>
                    </div>
                  </div>`;
              }).join("") || '<div class="sb-wcard" data-i="2"><div class="sb-wcard-name">أضف مقررات الترم</div></div>'}
              <div class="sb-wallet-pocket">
                <div class="sb-wallet-notch"></div>
                <span class="text-[10px] font-black text-white/80">سرب • ${escapeHTML(curSec)}</span>
                <span class="text-[10px] font-bold text-emerald-400">اضغط لفتح المقرر</span>
              </div>
            </div>
          </div>
          <button type="button" onclick="sbToggleWalletExpand(this)" class="w-full py-2 rounded-xl bg-soft border border-theme hover:border-emerald-500/60 text-[11px] font-extrabold flex items-center justify-center gap-1.5 sb-tactile">
            <span data-wallet-btn-txt>عرض مقررات المحفظة</span>
            <i class="fa-solid fa-chevron-down text-[10px] transition-transform" data-wallet-chev></i>
          </button>
        </div>

        <!-- Live Bento 2: Real Swinging Pendulum Student Lanyard Badge -->
        <div class="sb-card p-4 flex flex-col justify-between gap-2">
          <div class="flex items-center justify-between gap-2 text-[11px] font-extrabold">
            <span class="text-amber-400"><i class="fa-solid fa-id-badge ml-1"></i>بطاقة الطالب</span>
            <div class="flex items-center gap-2">
              <button type="button" onclick="sbKickPendulum('home-pendulum')" class="px-2 py-0.5 rounded-lg bg-soft border border-theme text-[10px] text-muted hover:text-emerald-400 transition">حرّك البطاقة</button>
              <button type="button" onclick="navigateTo('card')" class="text-emerald-400 hover:underline">التفاصيل ←</button>
            </div>
          </div>
          <div class="sb-lanyard-stage" data-sb-pendulum="home-pendulum">
            <div class="sb-pendulum-pivot" data-pendulum-pivot>
              <div class="sb-lanyard-strap"></div>
              <div class="sb-lanyard-clip"></div>
              <div class="sb-lanyard-badge" onclick="navigateTo('card')" role="button" title="افتح بطاقتي">
                <div class="sb-lanyard-slot"></div>
                <div class="flex items-center justify-between mb-1.5">
                  <span class="px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 text-[9px] font-black">المستوى ${m.tier.label}</span>
                  <span class="text-emerald-400 font-black text-xs">${m.rating} / 99</span>
                </div>
                <div class="font-black text-sm truncate">${escapeHTML((ui.currentUser.name || "").split(/\s+/).slice(0, 2).join(" "))}</div>
                <div class="text-[10px] text-white/70 mt-0.5 truncate">${escapeHTML(ui.currentUser.unid)} • ${escapeHTML(curSec)}</div>
                <div class="grid grid-cols-3 gap-1 mt-2.5 text-center">
                  <div class="p-1 rounded-lg bg-white/10"><div class="text-[11px] font-black text-emerald-400">${m.stats[5].v}</div><div class="text-[9px] text-white/70">النبض</div></div>
                  <div class="p-1 rounded-lg bg-white/10"><div class="text-[11px] font-black text-sky-400">${m.stats[1].v}</div><div class="text-[9px] text-white/70">الأكسجين</div></div>
                  <div class="p-1 rounded-lg bg-white/10"><div class="text-[11px] font-black text-amber-300">${m.pct}%</div><div class="text-[9px] text-white/70">الجاهزية</div></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Live Bento 3A: Live Interactive ECG Vital Signs Monitor -->
        <div class="sb-card p-4 flex flex-col justify-between gap-3" data-sb-ecg="home">
          <div class="flex items-center justify-between gap-2">
            <span class="font-black text-xs flex items-center gap-1.5 text-emerald-400">
              <i class="fa-solid fa-heart-pulse sb-heart-beat" data-ecg-heart></i> شاشة العلامات الحيوية
            </span>
            <span class="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 text-[10px] font-black" data-ecg-status>طبيعي مستقر</span>
          </div>

          <div class="sb-ecg-box p-3 space-y-2">
            <div class="flex items-center justify-between text-[11px] font-black">
              <span class="text-emerald-400" data-ecg-bpm>76 BPM</span>
              <span class="text-sky-400" data-ecg-spo2>SpO2 99%</span>
              <span class="text-amber-300" data-ecg-bp>118/76</span>
            </div>
            <svg viewBox="0 0 320 62" class="w-full h-14 overflow-visible" aria-hidden="true">
              <path class="sb-ecg-path" data-ecg-path d="M0 34 L48 34 L58 26 L66 34 L76 34 L82 40 L90 8 L98 54 L106 34 L122 34 L132 23 L144 34 L196 34 L206 26 L214 34 L224 34 L230 40 L238 8 L246 54 L254 34 L270 34 L280 23 L292 34 L320 34" fill="none" stroke="#39ff88" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>

          <div class="grid grid-cols-3 gap-1.5">
            <button type="button" onclick="sbSetEcgMode('home',0,this)" class="sb-ecg-btn py-1.5 rounded-xl bg-emerald-500 text-slate-950 text-[10px] font-black sb-tactile">هادي 76</button>
            <button type="button" onclick="sbSetEcgMode('home',1,this)" class="sb-ecg-btn py-1.5 rounded-xl bg-soft border border-theme text-[10px] font-extrabold text-muted hover:text-white sb-tactile">مذاكرة 108</button>
            <button type="button" onclick="sbSetEcgMode('home',2,this)" class="sb-ecg-btn py-1.5 rounded-xl bg-soft border border-theme text-[10px] font-extrabold text-muted hover:text-white sb-tactile">فاينل 132</button>
          </div>
        </div>

        <!-- Live Bento 3B: Live Interactive Nursing IV Drip Rate Calculator -->
        <div class="sb-card p-4 flex flex-col justify-between gap-3" data-sb-iv="home">
          <div class="flex items-center justify-between gap-2">
            <span class="font-black text-xs flex items-center gap-1.5 text-sky-400">
              <i class="fa-solid fa-droplet"></i> حاسبة التقطير الوريدي (IV Drip)
            </span>
            <span class="px-2 py-0.5 rounded-lg bg-sky-500/15 text-sky-300 text-[10px] font-black">أداة سريرية</span>
          </div>

          <div class="flex items-center gap-3">
            <div class="sb-iv-chamber" title="سرعة التقطير الحية">
              <div class="sb-iv-nozzle"></div>
              <div class="sb-iv-drop" data-iv-drop style="--drip-dur: 1.44s;"></div>
            </div>
            <div class="flex-1 space-y-2">
              <div class="grid grid-cols-2 gap-2 text-center">
                <div class="p-2 rounded-2xl bg-soft border border-theme">
                  <div class="text-lg font-black text-sky-400 tabular-nums" data-iv-gtt>42</div>
                  <div class="text-[9.5px] font-bold text-muted">نقطة / دقيقة</div>
                </div>
                <div class="p-2 rounded-2xl bg-soft border border-theme">
                  <div class="text-lg font-black text-emerald-400 tabular-nums" data-iv-mlh>125</div>
                  <div class="text-[9.5px] font-bold text-muted">مل / ساعة</div>
                </div>
              </div>
              <div class="space-y-1 text-[10px] font-bold">
                <div class="flex items-center justify-between">
                  <span class="text-muted">الحجم: <b class="text-sky-300" data-iv-vol-lbl>1000 ml</b></span>
                  <span class="text-muted">المدة: <b class="text-amber-300" data-iv-hrs-lbl>8 س</b></span>
                </div>
                <input type="range" min="100" max="2000" step="100" value="1000" oninput="sbCalcIV('home')" data-iv-vol class="w-full accent-sky-400 h-1.5 cursor-pointer">
                <input type="range" min="1" max="24" step="1" value="8" oninput="sbCalcIV('home')" data-iv-hrs class="w-full accent-emerald-400 h-1.5 cursor-pointer">
              </div>
            </div>
          </div>

          <div class="flex items-center justify-between gap-1.5 pt-1 border-t border-theme">
            <span class="text-[10px] text-muted font-bold">معامل التقطير:</span>
            <div class="flex gap-1">
              <button type="button" onclick="sbSetIvFactor('home',15,this)" class="sb-iv-fbtn px-2 py-1 rounded-lg bg-soft border border-theme text-[10px] font-black text-muted">15</button>
              <button type="button" onclick="sbSetIvFactor('home',20,this)" class="sb-iv-fbtn px-2 py-1 rounded-lg bg-sky-500 text-slate-950 text-[10px] font-black">20</button>
              <button type="button" onclick="sbSetIvFactor('home',60,this)" class="sb-iv-fbtn px-2 py-1 rounded-lg bg-soft border border-theme text-[10px] font-black text-muted">60</button>
            </div>
          </div>
        </div>

        <!-- Live Bento 3: Hold-to-Celebrate Real Progress & Streak -->
        <div class="sb-card sb-hold-card p-4 flex flex-col justify-between gap-3 text-center" data-sb-hold="home" data-hold-target="${m.pct}">
          <div class="flex items-center justify-between text-[10px] font-extrabold text-white/65">
            <span><i class="fa-solid fa-fire text-amber-400 ml-1"></i>سلسلة ${m.streakDays} يوم</span>
            <span class="px-2 py-0.5 rounded-full bg-emerald-400/15 text-emerald-300">${m.weeklyAchieved}/${m.weeklyGoal} أسبوعي</span>
          </div>
          <div class="space-y-1.5 py-1">
            <div class="text-4xl font-black tabular-nums" data-hold-num>${m.pct}%</div>
            <span class="inline-block px-2.5 py-0.5 rounded-full bg-white/10 text-amber-300 text-[10px] font-black" data-hold-badge>نقاط الفزعة: +${m.microWinsPoints}</span>
            <p class="text-[11px] text-white/75 leading-5 pt-1">${m.nextTier ? `باقي ${m.nextTier.min - m.pct}% للوصول للمستوى ${m.nextTier.label}` : "أنت في القمة الأسطورية لدفعة 45!"}</p>
          </div>
          <button type="button" class="sb-hold-btn w-full py-3 px-3 text-[11px]" data-hold-btn>
            <span class="sb-hold-fill" data-hold-fill></span>
            <span class="sb-hold-label flex items-center justify-center gap-1.5" data-hold-label>
              <i class="fa-solid fa-fingerprint"></i> اضغط مطوّلاً لتسجيل حماسك اليوم
            </span>
          </button>
        </div>

        <!-- Live Bento 4: Spring Sliding Quick Tools Switcher -->
        <div class="sb-card p-4 flex flex-col justify-between gap-3" data-sb-switcher="home">
          <div class="space-y-3">
            <div class="sb-seg-track" data-seg-track>
              <div class="sb-seg-thumb"></div>
              <button type="button" class="sb-seg-btn is-active" onclick="sbSwitchHomeMode(this, 0)">المذاكرة</button>
              <button type="button" class="sb-seg-btn" onclick="sbSwitchHomeMode(this, 1)">السريري</button>
            </div>
            <div class="space-y-2" data-home-sw-list>
              <button onclick="ui.nurStudyTab='qbank';navigateTo('study')" class="sb-stagger-item w-full p-2.5 rounded-xl bg-soft border border-theme hover:border-emerald-500/60 flex items-center justify-between text-xs font-extrabold transition sb-tactile">
                <span><i class="fa-solid fa-circle-question text-emerald-400 ml-1.5"></i>بنك الأسئلة والأخطاء</span>
                <span class="px-2 py-0.5 rounded-md bg-rose-500/15 text-rose-300 text-[10px] font-black">${(nurP().wrongQs || []).length} صعب</span>
              </button>
              <button onclick="ui.nurStudyTab='cards';navigateTo('study')" class="sb-stagger-item w-full p-2.5 rounded-xl bg-soft border border-theme hover:border-sky-400/60 flex items-center justify-between text-xs font-extrabold transition sb-tactile">
                <span><i class="fa-solid fa-layer-group text-sky-400 ml-1.5"></i>البطاقات التعليمية (Flashcards)</span>
                <i class="fa-solid fa-arrow-left text-[10px] text-muted"></i>
              </button>
              <button onclick="ui.nurStudyTab='grove';navigateTo('study')" class="sb-stagger-item w-full p-2.5 rounded-xl bg-soft border border-theme hover:border-amber-400/60 flex items-center justify-between text-xs font-extrabold transition sb-tactile">
                <span><i class="fa-solid fa-seedling text-amber-400 ml-1.5"></i>غابة التركيز (Pomodoro)</span>
                <i class="fa-solid fa-arrow-left text-[10px] text-muted"></i>
              </button>
            </div>
          </div>
          <div class="flex items-center justify-between pt-2 border-t border-theme text-[10px] text-muted font-bold">
            <span><i class="fa-solid fa-wand-magic-sparkles text-amber-400 ml-1"></i>وصول فوري لأدواتك</span>
            <button onclick="navigateTo('study')" class="text-emerald-400 hover:underline font-extrabold">كل الأدوات</button>
          </div>
        </div>
      </div>
    </section>

    <!-- Weekly Schedule Strip & Uploaded Schedule Image -->
    <section class="bg-card border border-theme rounded-3xl p-5 space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 class="font-black text-base flex items-center gap-2">
            <i class="fa-regular fa-calendar-days text-emerald-400"></i> الجدول الأسبوعي للشعبة
          </h3>
          <p class="text-[11px] text-muted mt-0.5">يُحدَّث مباشرة من قِبل ليدر الشعبة والإدارة</p>
        </div>
        <div class="flex flex-wrap items-center gap-1.5">
          ${WEEK_DAYS.map((d) => `
            <button onclick="selectWeekDay('${d}')" class="px-3 py-1.5 rounded-xl text-xs font-extrabold transition ${ui.weekDay === d ? "bg-emerald-500 text-slate-950" : "bg-soft border border-theme text-muted hover:text-white"}">${d}</button>
          `).join("")}
        </div>
      </div>

      <!-- Uploaded Schedule Image Box on Home Page -->
      ${(homeSchedEntry || canEditHomeSched) ? `
        <div class="p-3.5 rounded-2xl bg-soft/70 border border-theme space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-xs font-black text-amber-400 flex items-center gap-1.5">
              <i class="fa-regular fa-image"></i>
              صورة الجدول الرسمي ${homeSchedEntry ? `(${escapeHTML(homeSchedEntry.key)})` : `(${escapeHTML(curSec)})`}
            </span>
            <div class="flex flex-wrap items-center gap-1.5">
              ${homeSchedEntry ? `
                <button onclick="openImageModal('${escapeHTML(homeSchedEntry.imageUrl)}','جدول الشعبة — ${escapeHTML(homeSchedEntry.key)}')" class="px-2.5 py-1.5 rounded-xl bg-card border border-theme hover:border-emerald-500 text-[11px] font-extrabold inline-flex items-center gap-1">
                  <i class="fa-solid fa-magnifying-glass-plus text-emerald-400"></i> تكبير
                </button>
                <a href="${escapeHTML(homeSchedEntry.imageUrl)}" download="sirb-schedule.jpg" class="px-2.5 py-1.5 rounded-xl bg-card border border-theme hover:border-sky-400 text-[11px] font-extrabold inline-flex items-center gap-1">
                  <i class="fa-solid fa-download text-sky-400"></i> حفظ
                </a>` : ""}
              ${canEditHomeSched ? `
                <label class="px-2.5 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-emerald-400 text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer transition">
                  <input type="file" accept="image/*" class="hidden" onchange="quickUploadScheduleImage(event, '${escapeHTML(homeSchedEntry ? homeSchedEntry.key : curSec)}')">
                  <i class="fa-solid fa-arrows-rotate"></i> ${homeSchedEntry ? "تغيير الصورة" : "رفع صورة الجدول"}
                </label>
                ${homeSchedEntry ? `
                  <button onclick="deleteTermSchedule('${escapeHTML(homeSchedEntry.key)}')" class="px-2.5 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500 hover:text-white border border-rose-500/30 text-rose-400 text-[11px] font-extrabold inline-flex items-center gap-1 transition">
                    <i class="fa-solid fa-trash"></i> حذف
                  </button>` : ""}` : ""}
            </div>
          </div>
          ${homeSchedEntry ? `
            <div onclick="openImageModal('${escapeHTML(homeSchedEntry.imageUrl)}','جدول الشعبة — ${escapeHTML(homeSchedEntry.key)}')" role="button" class="rounded-2xl overflow-hidden border border-theme bg-slate-950/60 max-h-72 flex items-center justify-center cursor-pointer hover:opacity-95 transition">
              <img src="${escapeHTML(homeSchedEntry.imageUrl)}" alt="صورة الجدول" class="w-full max-h-72 object-contain">
            </div>
          ` : '<div class="text-[11px] text-muted text-center py-2">لم تُرفع صورة جدول لهذه الشعبة بعد — اضغط <b>رفع صورة الجدول</b> لإضافتها هنا مباشرة.</div>'}
        </div>
      ` : ""}
      ${dayLectures.length ? `
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          ${dayLectures.map((l) => `
            <div class="p-3.5 rounded-2xl bg-soft border border-theme flex items-start justify-between gap-3">
              <div class="min-w-0">
                <span class="px-2 py-0.5 rounded-lg bg-emerald-500/15 text-emerald-400 text-[10px] font-black">${escapeHTML(l.courseCode)}</span>
                <div class="font-extrabold text-xs mt-1.5 truncate">${escapeHTML(l.title)}</div>
                <div class="text-[11px] text-muted mt-1"><i class="fa-regular fa-clock ml-1"></i>${escapeHTML(l.startTime)} — ${escapeHTML(l.endTime)} • <i class="fa-solid fa-location-dot ml-1"></i>${escapeHTML(l.room || "غير محدد")}</div>
              </div>
              <button onclick="nurOpenMissed(${nurJ(l.id)})" class="shrink-0 px-2.5 py-1.5 rounded-xl bg-card border border-theme hover:border-emerald-500/60 text-[11px] font-extrabold text-emerald-400 transition">وش فاتني؟</button>
            </div>
          `).join("")}
        </div>
      ` : '<div class="p-5 text-center text-xs text-muted bg-soft/60 rounded-2xl">لا توجد محاضرات مسجلة ليوم ' + ui.weekDay + '</div>'}
    </section>

    <!-- Bottom Grid: Assignments/Nearest Exam + Active Polls -->
    <section class="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <div class="space-y-3">
        <div class="flex items-center justify-between">
          <h3 class="font-black text-sm flex items-center gap-2"><i class="fa-solid fa-hourglass-half text-rose-400"></i> الأسايمنتات وأقرب اختبار</h3>
          <button onclick="navigateTo('tasks')" class="text-xs font-extrabold text-emerald-400 hover:underline">عرض الكل</button>
        </div>
        ${assignments.slice(0, 2).map((a) => {
          const cd = formatCountdown(a.due);
          return `
            <div class="bg-card border border-theme rounded-2xl p-4 flex items-center justify-between gap-3">
              <div class="min-w-0">
                <div class="text-[11px] font-extrabold text-amber-400">${escapeHTML(a.courseCode)} • ${escapeHTML(a.section)}</div>
                <div class="font-black text-sm mt-0.5 truncate">${escapeHTML(a.title)}</div>
              </div>
              <span data-countdown="${escapeHTML(a.due)}" class="px-2.5 py-1 rounded-xl text-[11px] font-black shrink-0 ${cd.expired ? "bg-rose-500/15 text-rose-400" : cd.urgent ? "bg-amber-500/15 text-amber-400" : "bg-emerald-500/15 text-emerald-400"}">${cd.text}</span>
            </div>`;
        }).join("")}
        ${nearestExam ? `
          <div class="bg-card border border-emerald-500/30 rounded-2xl p-4 flex items-center justify-between gap-3">
            <div class="min-w-0">
              <div class="text-[11px] font-extrabold text-emerald-400"><i class="fa-solid fa-file-pen ml-1"></i> أقرب اختبار • ${escapeHTML(nearestExam.courseCode)} (${escapeHTML(nearestExam.kind)})</div>
              <div class="font-black text-sm mt-0.5 truncate">${escapeHTML(nearestExam.title)}</div>
              <div class="text-[11px] text-muted mt-1">${formatArabicDate(nearestExam.date)} • ${escapeHTML(nearestExam.time)} • ${escapeHTML(nearestExam.hall)}</div>
            </div>
            <button onclick="navigateTo('exams')" class="px-3 py-1.5 rounded-xl bg-soft border border-theme text-xs font-extrabold shrink-0">التفاصيل</button>
          </div>
        ` : '<div class="bg-card border border-theme rounded-2xl p-5 text-center text-xs text-muted">لا توجد اختبارات قادمة حالياً</div>'}
      </div>

      <div class="space-y-3">
        <div class="flex items-center justify-between">
          <h3 class="font-black text-sm flex items-center gap-2"><i class="fa-solid fa-square-poll-vertical text-sky-400"></i> التصويتات النشطة</h3>
        </div>
        ${activePolls.length ? activePolls.map((p) => renderPollCardHTML(p)).join("") : '<div class="bg-card border border-theme rounded-2xl p-8 text-center text-xs text-muted">لا توجد تصويتات نشطة حالياً</div>'}
      </div>
    </section>
  `;
}

function selectWeekDay(d) {
  ui.weekDay = d;
  renderCurrentPage();
}

function renderPollCardHTML(p) {
  const unid = String(ui.currentUser.unid);
  const totalVotes = p.options.reduce((sum, o) => sum + (o.votes || []).length, 0);
  const userVotedOption = p.options.find((o) => (o.votes || []).includes(unid));
  return `
    <div class="bg-card border border-theme rounded-2xl p-4 space-y-3">
      <div class="flex items-start justify-between gap-2">
        <div class="font-black text-sm">${escapeHTML(p.question)}</div>
        <span class="px-2 py-0.5 rounded-lg bg-soft text-[10px] font-extrabold text-muted shrink-0">${totalVotes} صوت</span>
      </div>
      <div class="space-y-2">
        ${p.options.map((o) => {
          const count = (o.votes || []).length;
          const pct = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;
          const isMine = userVotedOption && userVotedOption.id === o.id;
          return `
            <button onclick="voteInPoll('${p.id}','${o.id}')" class="w-full text-right relative overflow-hidden rounded-xl border ${isMine ? "border-emerald-500" : "border-theme"} bg-soft p-2.5 transition hover:border-emerald-500/60">
              <div class="absolute inset-y-0 right-0 bg-emerald-500/15 transition-all" style="width:${userVotedOption ? pct : 0}%"></div>
              <div class="relative z-10 flex items-center justify-between text-xs font-extrabold">
                <span>${isMine ? '<i class="fa-solid fa-circle-check text-emerald-400 ml-1"></i>' : ""}${escapeHTML(o.text)}</span>
                ${userVotedOption ? `<span class="text-emerald-400">${pct}%</span>` : ""}
              </div>
            </button>`;
        }).join("")}
      </div>
    </div>`;
}

function voteInPoll(pollId, optId) {
  const poll = (shared.polls || []).find((p) => p.id === pollId);
  if (!poll || !poll.active) return;
  const unid = String(ui.currentUser.unid);
  poll.options.forEach((o) => { o.votes = (o.votes || []).filter((v) => v !== unid); });
  const chosen = poll.options.find((o) => o.id === optId);
  if (chosen) chosen.votes.push(unid);
  persistShared(true);
  renderAppShell();
  if (typeof sbBurstGlobalConfetti === "function") sbBurstGlobalConfetti();
  showToast("تم تسجيل صوتك وإضافة نقاط فزعة لرفع النبض والجاهزية!", "success");
}

// ============================================================================
// 11. COURSES, COURSE DETAIL, VIDEO MODAL (NO IFRAME) & POMODORO TIMER
// ============================================================================
function getCoursesGridHTML() {
  const list = shared.courses || [];
  if (!list.length) {
    return '<div class="bg-card border border-theme rounded-3xl p-10 text-center text-sm text-muted">لم تتم إضافة مواد الترم بعد — يمكن للإدارة إضافتها من تبويب «مواد الترم».</div>';
  }
  const fMode = ui.coursesFilter || "all";
  let totalItemsAll = 0, doneItemsAll = 0;
  const enriched = list.map((c) => {
    const visItems = (c.items || []).filter((i) => matchesSection(i.section));
    const done = visItems.reduce((s, i) => s + (userProgress.completedItems[i.id] ? 1 : ((userProgress.openedItems && userProgress.openedItems[i.id]) ? 0.5 : 0)), 0);
    const pct = visItems.length ? Math.min(100, Math.round((done / visItems.length) * 100)) : 0;
    totalItemsAll += visItems.length;
    doneItemsAll += done;
    return { c, visItems, pct };
  });
  const overallPct = totalItemsAll ? Math.min(100, Math.round((doneItemsAll / totalItemsAll) * 100)) : 0;
  const ringR = 26, ringC = 2 * Math.PI * ringR, ringOff = ringC - (overallPct / 100) * ringC;

  const filteredList = enriched.filter((x) => {
    if (fMode === "top") return x.pct >= 50;
    if (fMode === "review") return x.pct < 50;
    return true;
  });

  return `
    <!-- Bento Courses Command Strip -->
    <section class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div class="sb-card p-4 flex items-center gap-4">
        <div class="relative w-16 h-16 shrink-0">
          <svg viewBox="0 0 64 64" class="w-16 h-16 -rotate-90">
            <circle cx="32" cy="32" r="${ringR}" fill="none" stroke="rgba(148,163,184,.18)" stroke-width="6"/>
            <circle class="sb-ring-fg" cx="32" cy="32" r="${ringR}" fill="none" stroke="#39ff88" stroke-width="6" stroke-linecap="round" stroke-dasharray="${ringC.toFixed(1)}" stroke-dashoffset="${ringOff.toFixed(1)}"/>
          </svg>
          <span class="absolute inset-0 flex items-center justify-center text-xs font-black text-emerald-400">${overallPct}%</span>
        </div>
        <div class="min-w-0">
          <div class="text-[11px] font-bold text-muted">تقدّمك الكلي في المقررات</div>
          <div class="font-black text-base mt-0.5">${list.length} مقررات نشطة</div>
          <div class="text-[11px] text-emerald-400 font-bold">${Math.round(doneItemsAll)} من ${totalItemsAll} محتوى</div>
        </div>
      </div>

      <div class="sb-card p-4 flex flex-col justify-between gap-2.5">
        <div class="text-[11px] font-extrabold text-muted"><i class="fa-solid fa-sliders text-amber-400 ml-1"></i> تصفية سريعة للمقررات</div>
        <div class="grid grid-cols-3 gap-1.5">
          <button type="button" onclick="ui.coursesFilter='all';renderCurrentPage()" class="py-2 rounded-xl text-[11px] font-black sb-tactile ${fMode==='all'?'bg-emerald-500 text-slate-950':'bg-soft border border-theme text-muted'}">الكل (${list.length})</button>
          <button type="button" onclick="ui.coursesFilter='top';renderCurrentPage()" class="py-2 rounded-xl text-[11px] font-black sb-tactile ${fMode==='top'?'bg-emerald-500 text-slate-950':'bg-soft border border-theme text-muted'}">متقدم (${enriched.filter(x=>x.pct>=50).length})</button>
          <button type="button" onclick="ui.coursesFilter='review';renderCurrentPage()" class="py-2 rounded-xl text-[11px] font-black sb-tactile ${fMode==='review'?'bg-amber-500 text-slate-950':'bg-soft border border-theme text-muted'}">للمراجعة (${enriched.filter(x=>x.pct<50).length})</button>
        </div>
      </div>

      <div class="sb-card p-4 flex flex-col justify-between gap-2.5">
        <div class="flex items-center justify-between text-[11px] font-extrabold">
          <span class="text-emerald-400"><i class="fa-solid fa-stopwatch ml-1"></i> جلسة تركيز سريعة</span>
          <span class="text-muted">بومودورو 25 د</span>
        </div>
        <div class="flex gap-2">
          <button type="button" onclick="sbQuickStartFocus()" class="btn-primary flex-1 py-2 text-[11px]">
            <i class="fa-solid fa-play"></i> ابدأ جلسة تركيز الآن
          </button>
          <button type="button" onclick="navigateTo('study')" class="px-3 py-2 rounded-xl bg-soft border border-theme hover:border-amber-400 text-xs font-extrabold sb-tactile" title="بنك الأسئلة والمذاكرة">
            <i class="fa-solid fa-brain text-amber-400"></i>
          </button>
        </div>
      </div>
    </section>

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      ${(filteredList.length ? filteredList : enriched).map(({ c }) => {
        const visItems = (c.items || []).filter((i) => matchesSection(i.section));
        const done = visItems.reduce((s, i) => s + (userProgress.completedItems[i.id] ? 1 : ((userProgress.openedItems && userProgress.openedItems[i.id]) ? 0.5 : 0)), 0);
        const pct = visItems.length ? Math.min(100, Math.round((done / visItems.length) * 100)) : 0;
        return `
          <div onclick="navigateTo('courses','${c.id}')" role="button" class="bg-card border border-theme hover:border-emerald-500/60 rounded-3xl p-5 flex flex-col justify-between gap-4 transition cursor-pointer group sb-tilt sb-tactile">
            <div>
              <div class="flex items-center justify-between gap-2 mb-3">
                <span class="px-2.5 py-1 rounded-xl bg-emerald-500/15 text-emerald-400 text-xs font-black">${escapeHTML(c.code)}</span>
                <span class="text-[11px] font-bold text-muted">${c.credits || 0} ساعات</span>
              </div>
              <h3 class="font-black text-base group-hover:text-emerald-400 transition">${escapeHTML(c.name)}</h3>
              <p class="text-xs text-muted mt-1">${escapeHTML(c.instructor || "كلية التمريض — جامعة أم القرى")}</p>
            </div>
            <div class="space-y-2">
              <div class="flex items-center justify-between text-[11px] font-extrabold">
                <span class="text-muted">${visItems.length} محتوى متاح</span>
                <span class="text-emerald-400">${pct}%</span>
              </div>
              <div class="h-2 rounded-full bg-soft overflow-hidden">
                <div class="h-full bg-emerald-500 rounded-full transition-all" style="width:${pct}%"></div>
              </div>
            </div>
          </div>`;
      }).join("")}
    </div>
    ${(Array.isArray(shared.termArchive) && shared.termArchive.length) ? `
      <section class="bg-card border border-theme rounded-3xl p-5 space-y-3">
        <details>
          <summary class="cursor-pointer font-black text-sm text-sky-400 flex items-center justify-between select-none">
            <span><i class="fa-solid fa-box-archive ml-1.5"></i>أرشيف مقررات الأترام السابقة (${shared.termArchive.length})</span>
            <i class="fa-solid fa-chevron-down text-xs"></i>
          </summary>
          <div class="space-y-4 mt-4">
            ${shared.termArchive.map((ar) => `
              <div class="p-4 rounded-2xl bg-soft border border-theme space-y-2.5">
                <div class="font-black text-xs text-amber-400">${escapeHTML(ar.name)}</div>
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  ${(ar.courses || []).map((ac) => `
                    <div class="p-3 rounded-xl bg-card border border-theme space-y-1.5">
                      <div class="flex items-center justify-between text-[10px] font-black">
                        <span class="text-emerald-400">${escapeHTML(ac.code)}</span>
                        <span class="text-muted">${(ac.items || []).length} ملف</span>
                      </div>
                      <div class="font-extrabold text-xs">${escapeHTML(ac.name)}</div>
                    </div>`).join("")}
                </div>
              </div>`).join("")}
          </div>
        </details>
      </section>
    ` : ""}`;
}

function getCourseDetailHTML(courseId) {
  const c = (shared.courses || []).find((x) => x.id === courseId);
  if (!c) { ui.selectedCourseId = null; return getCoursesGridHTML(); }
  const visItems = (c.items || []).filter((i) => matchesSection(i.section));
  const tabs = [
    { key: "collection", label: "التجميعات", icon: "fa-layer-group" },
    { key: "video",      label: "المقاطع والشروحات", icon: "fa-circle-play" },
    { key: "slide",      label: "السلايدات والملفات", icon: "fa-file-powerpoint" },
    { key: "summary",    label: "التفريغات والملخصات", icon: "fa-file-lines" }
  ];
  const filtered = visItems.filter((i) => i.type === ui.courseTab);
  const canDelete = isEffectiveAdmin();
  const pmMin = String(Math.floor(ui.pomodoro.seconds / 60)).padStart(2, "0");
  const pmSec = String(ui.pomodoro.seconds % 60).padStart(2, "0");

  return `
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div class="flex items-center gap-3">
        <button onclick="navigateTo('courses', null)" class="w-10 h-10 rounded-xl bg-card border border-theme flex items-center justify-center hover:border-emerald-500">
          <i class="fa-solid fa-arrow-right"></i>
        </button>
        <div>
          <div class="text-xs font-extrabold text-amber-400">${escapeHTML(c.code)} • ${c.credits || 0} ساعات معتمدة</div>
          <h2 class="text-xl font-black">${escapeHTML(c.name)}</h2>
        </div>
      </div>

      <!-- Built-in Pomodoro Focus Timer -->
      <div class="bg-card border border-theme rounded-2xl px-4 py-2.5 flex flex-wrap items-center gap-3">
        <div class="text-xs font-extrabold text-emerald-400"><i class="fa-solid fa-stopwatch ml-1"></i>بومودورو</div>
        <div id="pomodoro-display" class="font-black text-lg tabular-nums min-w-[60px] text-center">${pmMin}:${pmSec}</div>
        <div class="flex items-center gap-1">
          <button onclick="setPomodoroMode(25)" class="px-2 py-1 rounded-lg text-[11px] font-bold ${ui.pomodoro.modeMin===25?'bg-emerald-500 text-slate-950':'bg-soft'}">25د</button>
          <button onclick="setPomodoroMode(5)" class="px-2 py-1 rounded-lg text-[11px] font-bold ${ui.pomodoro.modeMin===5?'bg-emerald-500 text-slate-950':'bg-soft'}">5د</button>
          <button onclick="setPomodoroMode(15)" class="px-2 py-1 rounded-lg text-[11px] font-bold ${ui.pomodoro.modeMin===15?'bg-emerald-500 text-slate-950':'bg-soft'}">15د</button>
        </div>
        <button onclick="togglePomodoro()" class="w-9 h-9 rounded-xl bg-emerald-500 text-slate-950 flex items-center justify-center">
          <i id="pomodoro-toggle-icon" class="fa-solid ${ui.pomodoro.running ? "fa-pause" : "fa-play"}"></i>
        </button>
        <button onclick="resetPomodoro()" class="w-9 h-9 rounded-xl bg-soft border border-theme flex items-center justify-center text-xs">
          <i class="fa-solid fa-rotate-left"></i>
        </button>
      </div>
    </div>

    <!-- Course Tabs -->
    <div class="flex flex-wrap gap-2">
      ${tabs.map((t) => {
        const cnt = visItems.filter((i) => i.type === t.key).length;
        return `
          <button onclick="ui.courseTab='${t.key}';renderCurrentPage()" class="px-4 py-2.5 rounded-2xl text-xs font-extrabold flex items-center gap-2 transition ${ui.courseTab === t.key ? "bg-emerald-500 text-slate-950" : "bg-card border border-theme text-muted hover:text-white"}">
            <i class="fa-solid ${t.icon}"></i> ${t.label}
            <span class="px-1.5 py-0.5 rounded-md text-[10px] ${ui.courseTab === t.key ? "bg-black/20" : "bg-soft"}">${cnt}</span>
          </button>`;
      }).join("")}
    </div>

    <!-- Items Grid -->
    ${!filtered.length ? `
      <div class="bg-card border border-theme rounded-3xl p-10 text-center text-xs text-muted">
        لا يوجد محتوى في هذا القسم حالياً.
      </div>
    ` : `
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        ${filtered.map((item) => {
          const isDone = Boolean(userProgress.completedItems[item.id]);
          const isOpened = Boolean(userProgress.openedItems && userProgress.openedItems[item.id]);
          const src = item.source || detectVideoSource(item.url);
          const ytId = src === "youtube" ? getYouTubeId(item.url) : "";
          const thumb = ytId ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` : "";

          if (item.type === "video") {
            return `
              <div class="bg-card border border-theme rounded-3xl overflow-hidden flex flex-col justify-between group">
                <div onclick="openVideoModal('${c.id}','${item.id}')" role="button" class="relative h-44 bg-slate-950 flex items-center justify-center cursor-pointer overflow-hidden">
                  ${thumb ? `<img src="${thumb}" alt="" class="w-full h-full object-cover opacity-75 group-hover:scale-105 transition duration-300">` : `
                    <div class="text-center p-4">
                      <i class="fa-brands ${src === "drive" ? "fa-google-drive text-sky-400" : "fa-youtube text-rose-500"} text-4xl mb-2"></i>
                      <div class="text-xs font-bold text-white/80">${src === "drive" ? "مقطع فيديو عبر Google Drive" : "مقطع شرح فيديو"}</div>
                    </div>`}
                  <div class="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent flex items-center justify-center">
                    <span class="w-12 h-12 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center text-lg shadow-xl group-hover:scale-110 transition">
                      <i class="fa-solid fa-play"></i>
                    </span>
                  </div>
                  ${isDone ? '<span class="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-emerald-500 text-slate-950 text-[10px] font-black"><i class="fa-solid fa-check ml-1"></i>مكتمل 100%</span>' : (isOpened ? '<span class="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-sky-500/90 text-slate-950 text-[10px] font-black"><i class="fa-solid fa-bolt ml-1"></i>50% تلقائي</span>' : "")}
                  <span class="absolute top-3 right-3 px-2 py-0.5 rounded-lg bg-black/60 text-white text-[10px] font-bold">${src === "drive" ? "Google Drive" : "YouTube"}</span>
                </div>
                <div class="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <h4 class="font-black text-sm leading-6">${escapeHTML(item.title)}</h4>
                    <p class="text-[11px] text-muted mt-1">${escapeHTML(item.meta || "مقطع شرح")}</p>
                  </div>
                  <div class="space-y-2 pt-2 border-t border-theme">
                    <div class="flex items-center justify-between gap-2">
                      <button onclick="openVideoModal('${c.id}','${item.id}')" class="btn-primary text-xs py-2 px-3 flex-1">
                        <i class="fa-solid fa-play"></i> فتح المقطع
                      </button>
                      ${canDelete ? `<button onclick="deleteCourseItem('${c.id}','${item.id}')" class="w-9 h-9 rounded-xl bg-rose-500/15 text-rose-400 hover:bg-rose-500 hover:text-white flex items-center justify-center transition" title="حذف"><i class="fa-solid fa-trash text-xs"></i></button>` : ""}
                    </div>
                  </div>
                </div>
              </div>`;
          }

          return `
            <div class="bg-card border border-theme rounded-3xl p-4 flex flex-col justify-between gap-3">
              <div class="flex items-start justify-between gap-3">
                <div class="w-11 h-11 rounded-2xl bg-soft border border-theme flex items-center justify-center text-lg shrink-0 ${src === "drive" ? "text-sky-400" : "text-emerald-400"}">
                  <i class="${src === "drive" ? "fa-brands fa-google-drive" : "fa-regular fa-file-pdf"}"></i>
                </div>
                <div class="flex-1 min-w-0">
                  <div class="flex items-center justify-between gap-1.5">
                    <h4 class="font-black text-sm leading-6 truncate">${escapeHTML(item.title)}</h4>
                    ${isDone ? '<span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-black shrink-0">100%</span>' : (isOpened ? '<span class="px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-400 text-[10px] font-black shrink-0">50% تلقائي</span>' : '')}
                  </div>
                  <p class="text-[11px] text-muted mt-1">${escapeHTML(item.meta || "ملف دراسي")}</p>
                </div>
              </div>
              <div class="space-y-2 pt-2 border-t border-theme">
                <div class="flex items-center gap-2">
                  <button onclick="openCourseFile('${c.id}','${item.id}')" class="btn-primary text-xs py-2 px-3 flex-1">
                    <i class="fa-solid fa-eye"></i> فتح الملف
                  </button>
                  <button onclick="downloadCourseFile('${c.id}','${item.id}')" class="w-9 h-9 rounded-xl bg-soft border border-theme hover:border-sky-400 text-sky-400 flex items-center justify-center text-xs transition" title="تحميل الملف">
                    <i class="fa-solid fa-download"></i>
                  </button>
                  <button onclick="toggleItemCompleted('${item.id}')" class="px-3 py-2 rounded-xl text-xs font-extrabold border ${isDone ? "bg-emerald-500/20 border-emerald-500 text-emerald-400" : "bg-soft border-theme text-muted"}" title="تحديد كمكتمل 100%">
                    <i class="fa-solid fa-check"></i>
                  </button>
                  ${canDelete ? `<button onclick="deleteCourseItem('${c.id}','${item.id}')" class="w-9 h-9 rounded-xl bg-rose-500/15 text-rose-400 hover:bg-rose-500 hover:text-white flex items-center justify-center transition"><i class="fa-solid fa-trash text-xs"></i></button>` : ""}
                </div>
              </div>
            </div>`;
        }).join("")}
      </div>
    `}
  `;
}

function trackItemView(itemId) {
  if (!shared.stats) shared.stats = { totalVisits: 0, visitsByDate: {}, itemViews: {} };
  shared.stats.itemViews[itemId] = (shared.stats.itemViews[itemId] || 0) + 1;
  try { SafeStorage.set("sirb_shared_v3", JSON.stringify(shared)); } catch {}
  scheduleSplitDocSync("stats", 30000);

  if (!userProgress.openedItems) userProgress.openedItems = {};
  const firstOpen = !userProgress.openedItems[itemId] && !userProgress.completedItems[itemId];
  if (!userProgress.openedItems[itemId]) {
    userProgress.openedItems[itemId] = true;
    const wk = getWeekBucket();
    wk.items[itemId] = Math.max(Number(wk.items[itemId] || 0), 0.5);
    saveUserProgress();
    if (firstOpen) {
      showToast("تم احتساب 50% تلقائياً في بطاقتك! اضغط ✓ لإكمال 100%", "success");
    }
    const navBadge = document.getElementById("nav-card-badge");
    if (navBadge) navBadge.textContent = computeStudentMetrics().pct + "%";
  }
}

function toggleItemCompleted(itemId) {
  const nextVal = !userProgress.completedItems[itemId];
  userProgress.completedItems[itemId] = nextVal;
  if (!userProgress.openedItems) userProgress.openedItems = {};
  const wk = getWeekBucket();
  if (nextVal) {
    userProgress.openedItems[itemId] = true;
    wk.items[itemId] = 1;
  } else {
    wk.items[itemId] = userProgress.openedItems[itemId] ? 0.5 : 0;
  }
  saveUserProgress();
  renderAppShell();
  if (nextVal && typeof sbBurstGlobalConfetti === "function") sbBurstGlobalConfetti();
  showToast(nextVal ? "تم إكمال 100% واحتسابه في علاماتك الحيوية!" : "تم إلغاء علامة الإكمال", "success");
}

function openVideoModal(courseId, itemId) {
  const c = (shared.courses || []).find((x) => x.id === courseId);
  if (!c) return;
  const videos = (c.items || []).filter((i) => i.type === "video" && matchesSection(i.section));
  const v = videos.find((x) => x.id === itemId);
  if (!v) return;

  ui.videoCtx = { courseId, itemId };
  trackItemView(itemId);

  document.getElementById("vm-title").textContent = v.title;
  document.getElementById("vm-meta").textContent = `${c.name} • ${v.meta || ""}`;
  document.getElementById("vm-ext-link").href = v.url || "#";

  const src = v.source || detectVideoSource(v.url);
  const ytId = src === "youtube" ? getYouTubeId(v.url) : "";
  const thumb = ytId ? `https://img.youtube.com/vi/${ytId}/maxresdefault.jpg` : "";
  const isDrive = src === "drive";
  const btnText = isDrive ? "الانتقال إلى Google Drive لمشاهدة المقطع" : "الانتقال إلى اليوتيوب لمشاهدة المقطع";
  const btnColor = isDrive ? "bg-sky-500 hover:bg-sky-400 text-slate-950" : "bg-rose-600 hover:bg-rose-500 text-white";
  const btnIcon = isDrive ? "fa-brands fa-google-drive" : "fa-brands fa-youtube";

  document.getElementById("vm-stage").innerHTML = `
    ${thumb ? `<img src="${thumb}" onerror="this.style.display='none'" class="absolute inset-0 w-full h-full object-cover opacity-30 blur-[2px]">` : ""}
    <div class="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/75 to-slate-950/50"></div>
    <span class="absolute top-4 left-4 z-10 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[11px] font-black">
      بث محمي • ${escapeHTML(ui.currentUser.unid)}
    </span>
    <div class="relative z-10 max-w-md space-y-4">
      <div class="w-16 h-16 mx-auto rounded-2xl ${isDrive ? "bg-sky-500/20 text-sky-400" : "bg-rose-500/20 text-rose-500"} border border-white/15 flex items-center justify-center text-3xl shadow-xl">
        <i class="${btnIcon}"></i>
      </div>
      <h4 class="font-black text-lg text-white">${escapeHTML(v.title)}</h4>
      <p class="text-xs text-slate-300 leading-6">
        لأفضل جودة مشاهدة بدون قيود التضمين، اضغط الزر أدناه للانتقال المباشر للمقطع.
      </p>
      <a href="${escapeHTML(v.url || "#")}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-2xl font-black text-sm shadow-2xl transition transform hover:scale-[1.02] ${btnColor}">
        <i class="${btnIcon} text-lg"></i>
        <span>${btnText}</span>
        <i class="fa-solid fa-up-right-from-square text-xs"></i>
      </a>
    </div>
  `;

  const isDone = Boolean(userProgress.completedItems[itemId]);
  const cBtn = document.getElementById("vm-complete-btn");
  cBtn.innerHTML = isDone ? '<i class="fa-solid fa-circle-check"></i> مكتمل (اضغط للإلغاء)' : '<i class="fa-solid fa-check"></i> تحديد كمكتمل';

  document.getElementById("vm-playlist").innerHTML = videos.map((it) => {
    const active = it.id === itemId;
    const done = Boolean(userProgress.completedItems[it.id]);
    return `
      <button onclick="openVideoModal('${courseId}','${it.id}')" class="w-full text-right p-3 rounded-2xl border text-xs font-extrabold flex items-center justify-between gap-2 transition ${active ? "bg-emerald-500/15 border-emerald-500 text-emerald-300" : "bg-card border-theme hover:border-emerald-500/40"}">
        <span class="truncate"><i class="fa-solid ${done ? "fa-circle-check text-emerald-400" : "fa-circle-play text-muted"} ml-1.5"></i>${escapeHTML(it.title)}</span>
      </button>`;
  }).join("");

  openModal("video-modal");
}

function toggleCurrentVideoComplete() {
  if (!ui.videoCtx) return;
  toggleItemCompleted(ui.videoCtx.itemId);
  openVideoModal(ui.videoCtx.courseId, ui.videoCtx.itemId);
}

// Pomodoro Timer Logic
function setPomodoroMode(min) {
  stopPomodoro();
  ui.pomodoro.modeMin = min;
  ui.pomodoro.seconds = min * 60;
  updatePomodoroDOM();
}
function resetPomodoro() {
  setPomodoroMode(ui.pomodoro.modeMin);
}
function togglePomodoro() {
  if (ui.pomodoro.running) { stopPomodoro(); return; }
  ui.pomodoro.running = true;
  const ic = document.getElementById("pomodoro-toggle-icon");
  if (ic) ic.className = "fa-solid fa-pause";
  updatePomodoroDOM();
  ui.pomodoro.intervalId = setInterval(() => {
    ui.pomodoro.seconds--;
    updatePomodoroDOM();
    if (ui.pomodoro.seconds <= 0) {
      stopPomodoro();
      playChime();
      userProgress.focusMinutes = (userProgress.focusMinutes || 0) + ui.pomodoro.modeMin;
      userProgress.pomodoroSessions = (userProgress.pomodoroSessions || 0) + 1;
      const wk = getWeekBucket();
      wk.sessions = Number(wk.sessions || 0) + 1;
      saveUserProgress();
      const navBadge = document.getElementById("nav-card-badge");
      if (navBadge) navBadge.textContent = computeStudentMetrics().pct + "%";
      showToast(`أحسنت! أُضيفت ${ui.pomodoro.modeMin} دقيقة لتركيزك السريري (+1 لهدف الأسبوع)!`, "success");
      ui.pomodoro.seconds = ui.pomodoro.modeMin * 60;
      updatePomodoroDOM();
    }
  }, 1000);
}
function stopPomodoro() {
  ui.pomodoro.running = false;
  if (ui.pomodoro.intervalId) clearInterval(ui.pomodoro.intervalId);
  ui.pomodoro.intervalId = null;
  const ic = document.getElementById("pomodoro-toggle-icon");
  if (ic) ic.className = "fa-solid fa-play";
  updatePomodoroDOM();
}
// Pause study timer when student leaves, and reset to 0 if away for > 15 minutes
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    if (ui.pomodoro.running) {
      stopPomodoro();
      SafeStorage.set("sirb_pomo_paused_at", String(Date.now()));
    }
  } else {
    const pausedAt = Number(SafeStorage.get("sirb_pomo_paused_at") || 0);
    if (pausedAt && (Date.now() - pausedAt) > 15 * 60 * 1000) {
      resetPomodoro();
      SafeStorage.remove("sirb_pomo_paused_at");
      showToast("تم تصفير مؤقت الدراسة بعد الغياب الطويل", "info");
    }
  }
});
window.addEventListener("pagehide", () => {
  if (ui.pomodoro.running) {
    stopPomodoro();
    SafeStorage.set("sirb_pomo_paused_at", String(Date.now()));
  }
});
function updatePomodoroDOM() {
  const m = String(Math.floor(ui.pomodoro.seconds / 60)).padStart(2, "0");
  const s = String(ui.pomodoro.seconds % 60).padStart(2, "0");
  const txt = `${m}:${s}`;
  const el = document.getElementById("pomodoro-display");
  if (el) el.textContent = txt;
  const fTime = document.getElementById("sb-float-pomo-time");
  if (fTime) fTime.textContent = txt;
  const fIcon = document.getElementById("sb-float-pomo-icon");
  if (fIcon) fIcon.className = `fa-solid ${ui.pomodoro.running ? "fa-pause" : "fa-play"}`;
  const fWrap = document.getElementById("sb-floating-pomo");
  if (fWrap) {
    const show = Boolean(ui.currentUser && (ui.pomodoro.running || ui.pomodoro.seconds < ui.pomodoro.modeMin * 60));
    fWrap.classList.toggle("is-visible", show);
  }
}
function playChime() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.25);
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + 0.6);
  } catch {}
}

// ============================================================================
// 12. EXAMS, TERM SCHEDULE IMAGE & WEEKLY SCHEDULE PAGE
// ============================================================================
function getExamsPageHTML() {
  const filters = ["الكل", "كويز", "ميد", "فاينل"];
  const exams = (shared.exams || [])
    .filter((e) => matchesSection(e.section) && (ui.examFilter === "الكل" || e.kind === ui.examFilter))
    .sort((a, b) => (a.date || "").localeCompare(b.date || ""));

  const sec = activeSection();
  const termImg = (shared.termSchedules && (shared.termSchedules[sec] || shared.termSchedules["الكل"])) || null;
  const allVisExams = (shared.exams || []).filter((e) => matchesSection(e.section)).sort((a, b) => (a.date || "").localeCompare(b.date || ""));
  const nextEx = allVisExams.find((e) => !formatCountdown(combineExamDateTimeISO(e.date, e.time)).expired) || allVisExams[0] || null;
  const nextExIso = nextEx ? combineExamDateTimeISO(nextEx.date, nextEx.time) : "";

  return `
    <!-- Bento Exam Radar & Live Flip-Clock Countdown -->
    ${nextEx ? `
    <section class="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <div class="lg:col-span-8 sb-card p-5 flex flex-col justify-between gap-4" style="background: radial-gradient(80% 90% at 0% 0%, rgba(70,117,170,.22), transparent 60%), var(--bg-card);">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 text-amber-400 text-xs font-black">
            <span class="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span> رادار أقرب اختبار • ${escapeHTML(nextEx.kind)}
          </span>
          <span class="text-xs font-extrabold text-emerald-400">${escapeHTML(nextEx.courseCode)} • ${escapeHTML(nextEx.hall || "القاعة غير محددة")}</span>
        </div>
        <div>
          <h3 class="font-black text-lg lg:text-xl">${escapeHTML(nextEx.title)}</h3>
          <p class="text-xs text-muted mt-1"><i class="fa-regular fa-calendar ml-1"></i>${formatArabicDate(nextEx.date)} • <i class="fa-regular fa-clock ml-1"></i>${escapeHTML(nextEx.time || "—")}</p>
        </div>
        <div class="grid grid-cols-4 gap-2.5" data-flip-countdown="${escapeHTML(nextExIso)}">
          <div class="sb-flip-tile"><div class="text-2xl lg:text-3xl font-black text-emerald-400 tabular-nums" data-fc="d">00</div><div class="text-[10px] font-bold text-muted mt-0.5">يوم</div></div>
          <div class="sb-flip-tile"><div class="text-2xl lg:text-3xl font-black text-sky-400 tabular-nums" data-fc="h">00</div><div class="text-[10px] font-bold text-muted mt-0.5">ساعة</div></div>
          <div class="sb-flip-tile"><div class="text-2xl lg:text-3xl font-black text-amber-300 tabular-nums" data-fc="m">00</div><div class="text-[10px] font-bold text-muted mt-0.5">دقيقة</div></div>
          <div class="sb-flip-tile"><div class="text-2xl lg:text-3xl font-black text-rose-400 tabular-nums" data-fc="s">00</div><div class="text-[10px] font-bold text-muted mt-0.5">ثانية</div></div>
        </div>
      </div>

      <div class="lg:col-span-4 sb-card p-5 flex flex-col justify-between gap-3">
        <div class="space-y-1">
          <div class="text-xs font-black text-sky-400"><i class="fa-solid fa-bolt ml-1"></i> استعد لهذا الاختبار الآن</div>
          <p class="text-[11px] text-muted leading-6">أضف الموعد لتقويم جوالك مع تنبيه مسبق (قبل 24 ساعة وساعة)، أو افتح بنك الأسئلة للمراجعة السريعة.</p>
        </div>
        <div class="space-y-2">
          <button onclick="downloadExamICS('${nextEx.id}')" class="btn-primary w-full py-2.5 text-xs">
            <i class="fa-solid fa-calendar-plus"></i> إضافة لتقويم الجوال (.ics)
          </button>
          <button onclick="ui.nurStudyTab='qbank';ui.nurQCourse='${escapeHTML(nextEx.courseCode)}';navigateTo('study')" class="w-full py-2.5 rounded-2xl bg-soft border border-theme hover:border-emerald-500 text-xs font-extrabold transition sb-tactile">
            <i class="fa-solid fa-circle-question text-emerald-400 ml-1"></i> فتح بنك أسئلة ${escapeHTML(nextEx.courseCode)}
          </button>
        </div>
      </div>
    </section>
    ` : ""}

    <!-- Term Schedule Image Card -->
    <section class="bg-card border border-theme rounded-3xl p-5 space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 class="font-black text-base flex items-center gap-2"><i class="fa-regular fa-image text-amber-400"></i> جدول الترم الرسمي (${escapeHTML(sec)})</h3>
          <p class="text-[11px] text-muted mt-0.5">يضيفه ويحدثه ليدر الشعبة كصورة واضحة</p>
        </div>
        ${termImg ? `
          <div class="flex gap-2">
            <button onclick="openImageModal('${escapeHTML(termImg.imageUrl)}','جدول الترم — ${escapeHTML(sec)}')" class="btn-primary text-xs py-2 px-3.5"><i class="fa-solid fa-magnifying-glass-plus"></i> تكبير</button>
            <a href="${escapeHTML(termImg.imageUrl)}" download="term-schedule.png" class="px-3.5 py-2 rounded-xl bg-soft border border-theme text-xs font-extrabold inline-flex items-center gap-1.5"><i class="fa-solid fa-download"></i> حفظ</a>
          </div>` : ""}
      </div>
      ${termImg ? `
        <div onclick="openImageModal('${escapeHTML(termImg.imageUrl)}','جدول الترم — ${escapeHTML(sec)}')" role="button" class="rounded-2xl overflow-hidden border border-theme bg-soft max-h-72 flex items-center justify-center cursor-pointer hover:opacity-95 transition">
          <img src="${escapeHTML(termImg.imageUrl)}" alt="جدول الترم" class="w-full max-h-72 object-contain">
        </div>
      ` : '<div class="p-6 rounded-2xl bg-soft/60 text-center text-xs text-muted">لم يتم رفع صورة جدول الترم لهذه الشعبة بعد.</div>'}
    </section>

    <!-- Exams List -->
    <section class="space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <h3 class="font-black text-base"><i class="fa-solid fa-file-pen text-emerald-400 ml-1"></i> جدول الاختبارات والكويزات</h3>
        <div class="flex flex-wrap gap-1.5">
          ${filters.map((f) => `
            <button onclick="ui.examFilter='${f}';renderCurrentPage()" class="px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition ${ui.examFilter === f ? "bg-emerald-500 text-slate-950" : "bg-card border border-theme text-muted"}">${f}</button>
          `).join("")}
        </div>
      </div>

      ${!exams.length ? '<div class="bg-card border border-theme rounded-3xl p-8 text-center text-xs text-muted">لا توجد اختبارات مطابقة حالياً</div>' : `
        <div class="space-y-3">
          ${exams.map((ex) => {
            const exDueIso = combineExamDateTimeISO(ex.date, ex.time);
            const cd = formatCountdown(exDueIso);
            const reminded = Boolean(userProgress.examReminders[ex.id]);
            return `
              <div class="bg-card border ${reminded ? "border-emerald-500/40" : "border-theme"} rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
                <div class="space-y-1 min-w-0">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="px-2 py-0.5 rounded-lg bg-amber-500/15 text-amber-400 text-[11px] font-black">${escapeHTML(ex.kind)}</span>
                    <span class="text-xs font-extrabold text-emerald-400">${escapeHTML(ex.courseCode)}</span>
                    <span data-countdown="${escapeHTML(exDueIso)}" class="px-2 py-0.5 rounded-lg text-[11px] font-black ${cd.expired ? "bg-rose-500/15 text-rose-400" : "bg-emerald-500/15 text-emerald-400"}">${cd.text}</span>
                  </div>
                  <div class="font-black text-sm">${escapeHTML(ex.title)}</div>
                  <div class="text-xs text-muted flex flex-wrap gap-3">
                    <span><i class="fa-regular fa-calendar ml-1"></i>${formatArabicDate(ex.date)}</span>
                    <span><i class="fa-regular fa-clock ml-1"></i>${escapeHTML(ex.time || "—")}</span>
                    <span><i class="fa-solid fa-location-dot ml-1"></i>${escapeHTML(ex.hall || "—")}</span>
                  </div>
                  ${ex.notes ? `<div class="text-[11px] text-muted">${escapeHTML(ex.notes)}</div>` : ""}
                </div>
                <div class="flex flex-wrap items-center gap-2 shrink-0">
                  <button onclick="downloadExamICS('${ex.id}')" class="px-3.5 py-2 rounded-xl bg-sky-500/15 text-sky-400 border border-sky-500/35 hover:bg-sky-500 hover:text-slate-950 text-xs font-extrabold transition inline-flex items-center gap-1.5" title="إضافة الموعد والقاعة لتقويم الجوال مع تذكير مسبق">
                    <i class="fa-solid fa-calendar-plus"></i> إضافة للتقويم (.ics)
                  </button>
                  <button onclick="toggleExamReminder('${ex.id}')" class="px-4 py-2 rounded-xl text-xs font-extrabold border transition ${reminded ? "bg-emerald-500 text-slate-950 border-emerald-500" : "bg-soft border-theme hover:border-emerald-500"}">
                    <i class="fa-solid fa-bell ml-1"></i> ${reminded ? "تذكير 24س و 1س مفعّل" : "تفعيل التذكير (24س / 1س)"}
                  </button>
                </div>
              </div>`;
          }).join("")}
        </div>`}
    </section>

    <!-- Full Weekly Schedule -->
    <section class="bg-card border border-theme rounded-3xl p-5 space-y-4">
      <h3 class="font-black text-base"><i class="fa-regular fa-calendar-days text-sky-400 ml-1"></i> الجدول الأسبوعي الكامل</h3>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        ${WEEK_DAYS.map((day) => {
          const lecs = (shared.weeklySchedule || []).filter((w) => w.day === day && matchesSection(w.section));
          return `
            <div class="p-4 rounded-2xl bg-soft border border-theme space-y-2.5">
              <div class="font-black text-sm text-emerald-400 border-b border-theme pb-2">${day}</div>
              ${lecs.length ? lecs.map((l) => `
                <div class="p-2.5 rounded-xl bg-card border border-theme">
                  <div class="text-[11px] font-black text-amber-400">${escapeHTML(l.courseCode)} • ${escapeHTML(l.startTime)} - ${escapeHTML(l.endTime)}</div>
                  <div class="font-bold text-xs mt-0.5">${escapeHTML(l.title)}</div>
                  <div class="text-[10px] text-muted mt-0.5"><i class="fa-solid fa-location-dot ml-1"></i>${escapeHTML(l.room || "—")}</div>
                </div>`).join("") : '<div class="text-[11px] text-muted py-2">لا توجد محاضرات</div>'}
            </div>`;
        }).join("")}
      </div>
    </section>
  `;
}

function ensureReminderNotificationPermission() {
  if ("Notification" in window && Notification.permission === "default") {
    Notification.requestPermission().catch(() => {});
  }
}

function downloadExamICS(examId) {
  const ex = (shared.exams || []).find((e) => e.id === examId);
  if (!ex) return;
  const iso = combineExamDateTimeISO(ex.date, ex.time);
  const parts = iso.split("T");
  const dClean = (parts[0] || todayISO()).replace(/-/g, "");
  const hm = (parts[1] || "09:00").split(":");
  const startH = parseInt(hm[0] || "9", 10);
  const startM = parseInt(hm[1] || "0", 10);
  const durMin = ex.kind === "كويز" ? 30 : ex.kind === "فاينل" ? 120 : 90;
  const endTotal = startH * 60 + startM + durMin;
  const endH = Math.floor(endTotal / 60) % 24;
  const endM = endTotal % 60;

  const dtStart = `${dClean}T${String(startH).padStart(2, "0")}${String(startM).padStart(2, "0")}00`;
  const dtEnd = `${dClean}T${String(endH).padStart(2, "0")}${String(endM).padStart(2, "0")}00`;
  const nowStamp = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

  const icsEsc = (s) => String(s || "").replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
  const summary = `اختبار ${ex.kind} — ${ex.courseCode}: ${ex.title}`;
  const location = `القاعة: ${ex.hall || "غير محدد"} — كلية التمريض، جامعة أم القرى`;
  const desc = `المقرر: ${ex.courseCode}\nالشعبة: ${ex.section || "الكل"}${ex.notes ? "\nملاحظات: " + ex.notes : ""}\nمنصة سرب — دفعة التمريض 45`;

  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Sirb Nursing 45//UQU Exam Calendar//AR",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${ex.id}@sirb.online`,
    `DTSTAMP:${nowStamp}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${icsEsc(summary)}`,
    `LOCATION:${icsEsc(location)}`,
    `DESCRIPTION:${icsEsc(desc)}`,
    "BEGIN:VALARM",
    "TRIGGER:-PT24H",
    "ACTION:DISPLAY",
    `DESCRIPTION:تذكير باختبار غداً: ${icsEsc(summary)}`,
    "END:VALARM",
    "BEGIN:VALARM",
    "TRIGGER:-PT1H",
    "ACTION:DISPLAY",
    `DESCRIPTION:اختبارك بعد ساعة: ${icsEsc(summary)}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR"
  ].join("\r\n");

  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `sirb-exam-${(ex.courseCode || "NUR").replace(/[^a-zA-Z0-9_-]/g, "")}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  showToast("تم تجهيز ملف التقويم (.ics) — افتحه لإضافة الاختبار والتذكير لتقويم جوالك!", "success");
}

function toggleExamReminder(id) {
  const nextVal = !userProgress.examReminders[id];
  userProgress.examReminders[id] = nextVal;
  if (nextVal) ensureReminderNotificationPermission();
  saveUserProgress();
  renderAppShell();
  if (nextVal) {
    showToast("تم تفعيل التذكير التلقائي (قبل 24 ساعة وساعة) ورفع المناعة!", "success");
    checkAutoReminders();
  } else {
    showToast("تم إلغاء التذكير لهذا الاختبار", "info");
  }
}

function toggleAssignmentReminder(id) {
  if (!userProgress.assignmentReminders) userProgress.assignmentReminders = {};
  const nextVal = !userProgress.assignmentReminders[id];
  userProgress.assignmentReminders[id] = nextVal;
  if (nextVal) ensureReminderNotificationPermission();
  saveUserProgress();
  renderAppShell();
  if (nextVal) {
    showToast("تم تفعيل تذكير التسليم التلقائي قبل 24 ساعة وساعة!", "success");
    checkAutoReminders();
  } else {
    showToast("تم إلغاء التذكير لهذا الأسايمنت", "info");
  }
}

function toggleTaskReminder(id) {
  if (!userProgress.taskReminders) userProgress.taskReminders = {};
  const nextVal = !userProgress.taskReminders[id];
  userProgress.taskReminders[id] = nextVal;
  if (nextVal) ensureReminderNotificationPermission();
  saveUserProgress();
  renderAppShell();
  if (nextVal) {
    showToast("تم تفعيل تذكير المهمة التلقائي قبل 24 ساعة وساعة!", "success");
    checkAutoReminders();
  } else {
    showToast("تم إلغاء تذكير المهمة", "info");
  }
}

function fireAutoReminderAlert(title, message) {
  if (!ui.currentUser) return;
  playChime();
  // 1) In-App notification center
  shared.userNotifications.unshift({
    id: genId("ntf"),
    targetUnid: String(ui.currentUser.unid),
    targetSection: activeSection(),
    title,
    body: message,
    createdAt: Date.now(),
    readBy: []
  });
  persistShared(true);
  renderNotifications();

  // 2) Native Browser/PWA Notification (if permitted)
  if ("Notification" in window && Notification.permission === "granted") {
    try { new Notification(title, { body: message, icon: "/icons/Sirb-icon.png" }); } catch {}
  }

  // 3) In-App Mobile Push Banner + Real OneSignal Push to this student's linked devices
  sendRealPushNotification({
    title,
    message,
    targetType: "unid",
    targetValue: String(ui.currentUser.unid)
  });
}

function checkAutoReminders() {
  if (!ui.currentUser) return;
  if (!userProgress.sentReminders) userProgress.sentReminders = {};
  const now = Date.now();
  const HOUR = 3600000;
  const DAY = 24 * HOUR;
  const unid = String(ui.currentUser.unid);
  let dirty = false;

  const evaluate = (keyPrefix, targetIso, title24, msg24, title1, msg1) => {
    if (!targetIso) return;
    const targetMs = new Date(targetIso.includes("T") ? targetIso : targetIso + "T23:59:59").getTime();
    if (isNaN(targetMs)) return;
    const diff = targetMs - now;
    if (diff <= 0) return;

    if (diff <= HOUR) {
      const k1 = keyPrefix + "_1h";
      if (!userProgress.sentReminders[k1]) {
        userProgress.sentReminders[k1] = true;
        dirty = true;
        fireAutoReminderAlert(title1, msg1);
      }
    } else if (diff <= DAY) {
      const k24 = keyPrefix + "_24h";
      if (!userProgress.sentReminders[k24]) {
        userProgress.sentReminders[k24] = true;
        dirty = true;
        fireAutoReminderAlert(title24, msg24);
      }
    }
  };

  // 1) Reminded Exams
  (shared.exams || []).filter((e) => matchesSection(e.section)).forEach((ex) => {
    if (!userProgress.examReminders || !userProgress.examReminders[ex.id]) return;
    const iso = combineExamDateTimeISO(ex.date, ex.time);
    evaluate(
      "ex_" + ex.id, iso,
      `تذكير باختبار غداً (${ex.courseCode}) ⏰`,
      `بقي أقل من 24 ساعة على ${ex.kind} «${ex.title}» — الساعة ${ex.time || ""} (${ex.hall || "القاعة غير محددة"}).`,
      `تنبيه عاجل: اختبارك بعد ساعة! 🚨`,
      `بقي أقل من ساعة على ${ex.kind} «${ex.title}» (${ex.courseCode}) — ${ex.hall || "بالتوفيق!"}`
    );
  });

  // 2) Reminded Official Assignments (not yet submitted)
  (shared.assignments || []).filter((a) => matchesSection(a.section)).forEach((a) => {
    if (!userProgress.assignmentReminders || !userProgress.assignmentReminders[a.id]) return;
    if (userProgress.submittedAssignments && userProgress.submittedAssignments[a.id]) return;
    evaluate(
      "as_" + a.id, a.due,
      `تذكير بتسليم غداً (${a.courseCode}) 📋`,
      `بقي أقل من 24 ساعة على آخر موعد لتسليم «${a.title}» (${formatArabicDate(a.due)}).`,
      `آخر ساعة لتسليم الأسايمنت! ⏳`,
      `بقي أقل من ساعة على إغلاق تسليم «${a.title}» (${a.courseCode}) — سارع برفعه الآن!`
    );
  });

  // 3) Reminded Personal/Group Tasks (not yet done)
  const { tasks } = getVisibleTasksAndAssignments();
  tasks.forEach((t) => {
    if (!userProgress.taskReminders || !userProgress.taskReminders[t.id]) return;
    const isDone = (t.doneBy || []).includes(unid) || t.done;
    if (isDone) return;
    evaluate(
      "tsk_" + t.id, t.due,
      `تذكير بمهمة غداً (${t.courseCode || "مهمة"}) 🔔`,
      `بقي أقل من 24 ساعة على موعد تسليم «${t.title}» (${formatArabicDate(t.due)}).`,
      `تذكير عاجل: مهمتك بعد ساعة! ⏳`,
      `بقي أقل من ساعة على موعد «${t.title}» — تأكد من إنجازها وتسليمها.`
    );
  });

  if (dirty) saveUserProgress();
}

// ============================================================================
// 13. TASKS & OFFICIAL ASSIGNMENTS (WITH 10x GROUP TASKS & LEADER LOCK)
// ============================================================================
function getTasksPageHTML() {
  const { assignments, tasks } = getVisibleTasksAndAssignments();
  const unid = String(ui.currentUser.unid);
  const filteredTasks = tasks.filter((t) => {
    const done = (t.doneBy || []).includes(unid) || t.done;
    if (ui.taskFilter === "المفتوحة") return !done;
    if (ui.taskFilter === "المنجزة") return done;
    return true;
  });

  const courseOptions = (shared.courses || []).map((c) => `<option value="${escapeHTML(c.code)}">${escapeHTML(c.code)} — ${escapeHTML(c.name)}</option>`).join("");
  const tTotal = assignments.length + tasks.length;
  const tDone = assignments.filter((a) => userProgress.submittedAssignments[a.id]).length
    + tasks.filter((t) => (t.doneBy || []).includes(unid) || t.done).length;
  const tPct = tTotal ? Math.round((tDone / tTotal) * 100) : 100;
  const urgentCount = assignments.filter((a) => !userProgress.submittedAssignments[a.id] && formatCountdown(a.due).urgent && !formatCountdown(a.due).expired).length
    + tasks.filter((t) => !((t.doneBy || []).includes(unid) || t.done) && formatCountdown(t.due).urgent && !formatCountdown(t.due).expired).length;
  const heatInfo = urgentCount >= 2 ? { label: "ضغط عالٍ", cls: "text-rose-400 bg-rose-500/15", msg: `${urgentCount} تسليمات خلال أقل من 24 ساعة!` }
    : urgentCount === 1 ? { label: "انتبه لموعد قريب", cls: "text-amber-400 bg-amber-500/15", msg: "عندك تسليم واحد خلال 24 ساعة" }
    : { label: "وضعك هادي ومرتب", cls: "text-emerald-400 bg-emerald-500/15", msg: "لا توجد تسليمات عاجلة اليوم" };
  const tRingR = 26, tRingC = 2 * Math.PI * tRingR, tRingOff = tRingC - (tPct / 100) * tRingC;

  return `
    <!-- Bento Productivity Pulse Strip -->
    <section class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div class="sb-card p-4 flex items-center gap-4">
        <div class="relative w-16 h-16 shrink-0">
          <svg viewBox="0 0 64 64" class="w-16 h-16 -rotate-90">
            <circle cx="32" cy="32" r="${tRingR}" fill="none" stroke="rgba(148,163,184,.18)" stroke-width="6"/>
            <circle class="sb-ring-fg" cx="32" cy="32" r="${tRingR}" fill="none" stroke="#38bdf8" stroke-width="6" stroke-linecap="round" stroke-dasharray="${tRingC.toFixed(1)}" stroke-dashoffset="${tRingOff.toFixed(1)}"/>
          </svg>
          <span class="absolute inset-0 flex items-center justify-center text-xs font-black text-sky-400">${tPct}%</span>
        </div>
        <div class="min-w-0">
          <div class="text-[11px] font-bold text-muted">مؤشر إنجاز المهام</div>
          <div class="font-black text-base mt-0.5">${tDone} من ${tTotal} منجزة</div>
          <div class="text-[11px] text-sky-400 font-bold">يرفع الأكسجين (SpO2) ببطاقتك</div>
        </div>
      </div>

      <div class="sb-card p-4 flex flex-col justify-between gap-2">
        <div class="flex items-center justify-between">
          <span class="text-[11px] font-extrabold text-muted"><i class="fa-solid fa-gauge-high text-amber-400 ml-1"></i>مؤشر ضغط التسليمات</span>
          <span class="px-2.5 py-0.5 rounded-full text-[10px] font-black ${heatInfo.cls}">${heatInfo.label}</span>
        </div>
        <div class="text-xs font-bold">${heatInfo.msg}</div>
        <div class="h-1.5 rounded-full bg-soft overflow-hidden"><div class="h-full ${urgentCount>=2?'bg-rose-500':urgentCount===1?'bg-amber-400':'bg-emerald-400'}" style="width:${Math.min(100, Math.max(18, urgentCount*40))}%"></div></div>
      </div>

      <div class="sb-card p-4 flex flex-col justify-between gap-2.5">
        <div class="flex items-center justify-between text-[11px] font-extrabold">
          <span class="text-emerald-400"><i class="fa-solid fa-stopwatch ml-1"></i>مؤقت إنجاز عائم</span>
          <span class="text-muted">25 دقيقة تركيز</span>
        </div>
        <button type="button" onclick="sbQuickStartFocus()" class="btn-primary w-full py-2.5 text-xs">
          <i class="fa-solid fa-play"></i> ابدأ جلسة إنجاز الآن (يظهر بكل الصفحات)
        </button>
      </div>
    </section>

    <!-- Official Section Assignments -->
    <section class="space-y-3">
      <h3 class="font-black text-base flex items-center gap-2"><i class="fa-solid fa-clipboard-list text-rose-400"></i> الأسايمنتات الرسمية للشعبة (${assignments.length})</h3>
      ${!assignments.length ? '<div class="bg-card border border-theme rounded-2xl p-6 text-center text-xs text-muted">لا توجد أسايمنتات رسمية حالياً</div>' : `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          ${assignments.map((a) => {
            const cd = formatCountdown(a.due);
            const sub = Boolean(userProgress.submittedAssignments[a.id]);
            return `
              <div class="bg-card border ${sub ? "border-emerald-500/40" : "border-theme"} rounded-3xl p-5 flex flex-col justify-between gap-4">
                <div class="space-y-2">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <span class="px-2.5 py-0.5 rounded-lg bg-amber-500/15 text-amber-400 text-[11px] font-black">${escapeHTML(a.courseCode)} • ${escapeHTML(a.section)}</span>
                    <span data-countdown="${escapeHTML(a.due)}" class="px-2.5 py-1 rounded-xl text-[11px] font-black ${cd.expired ? "bg-rose-500/15 text-rose-400" : cd.urgent ? "bg-amber-500/15 text-amber-400" : "bg-emerald-500/15 text-emerald-400"}">${cd.text}</span>
                  </div>
                  <h4 class="font-black text-base">${escapeHTML(a.title)}</h4>
                  ${a.notes ? `<p class="text-xs text-muted leading-6">${escapeHTML(a.notes)}</p>` : ""}
                  <div class="text-[11px] text-muted"><i class="fa-regular fa-clock ml-1"></i> الموعد النهائي: ${formatArabicDate(a.due)}</div>
                </div>
                <div class="flex items-center gap-2">
                  <button onclick="toggleAssignmentSubmitted('${a.id}')" class="flex-1 py-2.5 rounded-2xl text-xs font-black transition ${sub ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40" : "btn-primary"}">
                    <i class="fa-solid ${sub ? "fa-circle-check" : "fa-check"} ml-1"></i> ${sub ? "تم التسليم بنجاح" : "تحديد كـ مسلّم"}
                  </button>
                  <button onclick="toggleAssignmentReminder('${a.id}')" class="px-3 py-2.5 rounded-2xl text-xs font-extrabold border transition shrink-0 ${(userProgress.assignmentReminders && userProgress.assignmentReminders[a.id]) ? "bg-amber-500 text-slate-950 border-amber-500" : "bg-soft border-theme hover:border-amber-400 text-muted"}" title="تذكير قبل 24 ساعة وساعة">
                    <i class="fa-solid fa-bell"></i> ${(userProgress.assignmentReminders && userProgress.assignmentReminders[a.id]) ? "مفعّل" : "تذكير"}
                  </button>
                </div>
              </div>`;
          }).join("")}
        </div>`}
    </section>

    <!-- Student Personal & Group Tasks (10x) -->
    <section class="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-2">
      <!-- Create Group/Personal Task Form -->
      <div class="lg:col-span-5 bg-card border border-theme rounded-3xl p-5 space-y-4 h-fit">
        <div>
          <h3 class="font-black text-base flex items-center gap-2"><i class="fa-solid fa-users-gear text-emerald-400"></i> إنشاء مهمة شخصية أو جماعية</h3>
          <p class="text-[11px] text-muted mt-0.5">حدد عدد الأعضاء وقائد المهمة وأضف الأرقام الجامعية؛ ستصلهم المهمة وإشعارها فوراً ولا يمكن التعديل عليها إلا من قائد المهمة.</p>
        </div>
        <form onsubmit="createStudentTask(event)" class="space-y-3">
          <input id="st-title" type="text" required class="sirb-input text-xs" placeholder="عنوان المهمة (مثال: عرض تقديمي لحالة سريرية)">
          <div class="grid grid-cols-2 gap-2.5">
            <select id="st-course" class="sirb-input text-xs">
              ${courseOptions || '<option value="عام">مهمة عامة</option>'}
            </select>
            <div>
              <input id="st-due" type="hidden" value="${todayISO()}T23:59">
              <button type="button" id="st-due-btn" onclick="openDateTimePicker('st-due','st-due-btn',true,'موعد تسليم المهمة')" class="sirb-input text-xs text-right flex items-center justify-between gap-1">
                <span class="truncate">${formatArabicDate(todayISO() + "T23:59")}</span>
                <i class="fa-regular fa-calendar text-emerald-400 shrink-0"></i>
              </button>
            </div>
          </div>
          <textarea id="st-notes" rows="2" class="sirb-input text-xs" placeholder="تفاصيل أو توزيع العمل بين الأعضاء (اختياري)"></textarea>

          <!-- Group Member Count & Leader -->
          <div class="p-3.5 rounded-2xl bg-soft border border-theme space-y-3">
            <div class="flex items-center justify-between gap-2">
              <label class="text-xs font-extrabold">عدد أعضاء المهمة</label>
              <select id="st-count" onchange="renderGroupMemberInputs()" class="sirb-input text-xs py-1.5 w-36">
                <option value="1">1 (مهمة فردية)</option>
                <option value="2">2 أعضاء (جماعية)</option>
                <option value="3">3 أعضاء (جماعية)</option>
                <option value="4">4 أعضاء (جماعية)</option>
                <option value="5">5 أعضاء (جماعية)</option>
                <option value="6">6 أعضاء (جماعية)</option>
                <option value="7">7 أعضاء (جماعية)</option>
                <option value="8">8 أعضاء (جماعية)</option>
              </select>
            </div>
            <div id="st-members-container" class="space-y-2"></div>
            <div id="st-leader-wrap" class="hidden pt-2 border-t border-theme">
              <label class="block text-[11px] font-extrabold text-amber-400 mb-1">قائد المهمة (الوحيد المخوّل بالتعديل والحذف)</label>
              <select id="st-leader" class="sirb-input text-xs py-2"></select>
            </div>
          </div>

          <button type="submit" class="btn-primary w-full py-3 text-xs">
            <i class="fa-solid fa-plus"></i> إضافة المهمة وإرسال الإشعار للأعضاء
          </button>
        </form>
      </div>

      <!-- Tasks List -->
      <div class="lg:col-span-7 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h3 class="font-black text-base"><i class="fa-solid fa-list-check text-sky-400 ml-1"></i> مهامي والمهام الجماعية (${tasks.length})</h3>
          <div class="flex gap-1.5">
            ${["الكل", "المفتوحة", "المنجزة"].map((f) => `
              <button onclick="ui.taskFilter='${f}';renderCurrentPage()" class="px-3 py-1.5 rounded-xl text-xs font-extrabold ${ui.taskFilter === f ? "bg-emerald-500 text-slate-950" : "bg-card border border-theme text-muted"}">${f}</button>
            `).join("")}
          </div>
        </div>

        ${!filteredTasks.length ? '<div class="bg-card border border-theme rounded-3xl p-8 text-center text-xs text-muted">لا توجد مهام حالياً</div>' : `
          <div class="space-y-3">
            ${filteredTasks.map((t) => {
              const isLeader = String(t.leaderUnid || t.creatorUnid) === unid;
              const isGroup = (t.memberUnids || []).length > 1;
              const isDone = (t.doneBy || []).includes(unid) || t.done;
              const cd = formatCountdown(t.due);
              return `
                <div class="bg-card border ${isDone ? "border-emerald-500/40 opacity-85" : "border-theme"} rounded-2xl p-4 space-y-2.5">
                  <div class="flex items-start justify-between gap-3">
                    <div class="flex items-start gap-3 min-w-0">
                      <button onclick="toggleStudentTaskDone('${t.id}')" class="mt-0.5 w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 transition ${isDone ? "bg-emerald-500 border-emerald-500 text-slate-950" : "border-gray-500"}">
                        ${isDone ? '<i class="fa-solid fa-check text-xs"></i>' : ""}
                      </button>
                      <div class="min-w-0">
                        <div class="flex flex-wrap items-center gap-1.5 mb-1">
                          <span class="px-2 py-0.5 rounded-md bg-soft text-[10px] font-black text-emerald-400">${escapeHTML(t.courseCode || "عام")}</span>
                          ${isGroup ? `<span class="px-2 py-0.5 rounded-md bg-sky-500/15 text-sky-400 text-[10px] font-black"><i class="fa-solid fa-users ml-1"></i>جماعية (${t.memberUnids.length})</span>` : ""}
                          ${isGroup && isLeader ? '<span class="px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-400 text-[10px] font-black"><i class="fa-solid fa-crown ml-1"></i>قائد المهمة</span>' : ""}
                          ${isGroup && !isLeader ? '<span class="px-2 py-0.5 rounded-md bg-rose-500/15 text-rose-400 text-[10px] font-black"><i class="fa-solid fa-lock ml-1"></i>للعرض فقط</span>' : ""}
                        </div>
                        <div class="font-black text-sm ${isDone ? "line-through text-muted" : ""}">${escapeHTML(t.title)}</div>
                        ${t.notes ? `<div class="text-xs text-muted mt-1">${escapeHTML(t.notes)}</div>` : ""}
                        <div class="text-[11px] text-muted mt-1 flex flex-wrap items-center gap-2">
                          <span><i class="fa-regular fa-clock ml-1"></i>${formatArabicDate(t.due)}</span>
                          <span data-countdown="${escapeHTML(t.due)}" class="font-extrabold ${cd.expired ? "text-rose-400" : "text-emerald-400"}">(${cd.text})</span>
                        </div>
                      </div>
                    </div>
                    <div class="flex items-center gap-1.5 shrink-0">
                      <button onclick="toggleTaskReminder('${t.id}')" class="w-8 h-8 rounded-xl border flex items-center justify-center text-xs transition ${(userProgress.taskReminders && userProgress.taskReminders[t.id]) ? "bg-amber-500 text-slate-950 border-amber-500" : "bg-soft border-theme text-muted hover:border-amber-400"}" title="تذكير قبل 24 ساعة وساعة"><i class="fa-solid fa-bell"></i></button>
                      ${isLeader ? `
                        <button onclick="editStudentTaskTitle('${t.id}')" class="w-8 h-8 rounded-xl bg-soft border border-theme hover:border-amber-400 text-amber-400 flex items-center justify-center text-xs" title="تعديل"><i class="fa-solid fa-pen"></i></button>
                        <button onclick="deleteStudentTask('${t.id}')" class="w-8 h-8 rounded-xl bg-rose-500/15 text-rose-400 hover:bg-rose-500 hover:text-white flex items-center justify-center text-xs" title="حذف"><i class="fa-solid fa-trash"></i></button>
                      ` : ""}
                    </div>
                  </div>
                  ${isGroup ? `
                    <div class="pt-2 border-t border-theme flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
                      <span class="text-muted">الأعضاء:</span>
                      ${(t.memberUnids || []).map((mu) => `
                        <span class="px-2 py-0.5 rounded-lg ${String(mu) === String(t.leaderUnid) ? "bg-amber-500/15 text-amber-300 border border-amber-500/30" : "bg-soft border border-theme"}">
                          ${String(mu) === String(t.leaderUnid) ? '<i class="fa-solid fa-crown ml-1"></i>' : ""}${escapeHTML(mu)}
                        </span>`).join("")}
                    </div>` : ""}
                </div>`;
            }).join("")}
          </div>`}
      </div>
    </section>
  `;
}

function renderGroupMemberInputs() {
  const count = parseInt(document.getElementById("st-count")?.value || "1", 10);
  const cont = document.getElementById("st-members-container");
  const leaderWrap = document.getElementById("st-leader-wrap");
  if (!cont || !leaderWrap) return;

  if (count <= 1) {
    cont.innerHTML = "";
    leaderWrap.classList.add("hidden");
    return;
  }

  let html = `
    <div class="flex items-center gap-2">
      <span class="text-[11px] font-extrabold text-emerald-400 w-16 shrink-0">أنت (1)</span>
      <input type="text" readonly value="${escapeHTML(ui.currentUser.unid)}" class="sirb-input text-xs py-1.5 opacity-80 st-member-id" dir="ltr">
    </div>`;
  for (let i = 2; i <= count; i++) {
    html += `
      <div class="flex items-center gap-2">
        <span class="text-[11px] font-bold text-muted w-16 shrink-0">عضو (${i})</span>
        <input type="text" inputmode="numeric" required oninput="refreshGroupLeaderSelect()" placeholder="الرقم الجامعي للعضو ${i}" class="sirb-input text-xs py-1.5 st-member-id" dir="ltr">
      </div>`;
  }
  cont.innerHTML = html;
  leaderWrap.classList.remove("hidden");
  refreshGroupLeaderSelect();
}

function refreshGroupLeaderSelect() {
  const sel = document.getElementById("st-leader");
  if (!sel) return;
  const ids = Array.from(document.querySelectorAll(".st-member-id")).map((i) => i.value.trim()).filter(Boolean);
  const prev = sel.value;
  sel.innerHTML = ids.map((id, idx) => `<option value="${escapeHTML(id)}">${idx === 0 ? `أنت (${escapeHTML(id)})` : `العضو (${escapeHTML(id)})`}</option>`).join("");
  if (ids.includes(prev)) sel.value = prev;
}

function createStudentTask(ev) {
  ev.preventDefault();
  const title = document.getElementById("st-title").value.trim();
  const courseCode = document.getElementById("st-course").value;
  const due = document.getElementById("st-due").value;
  const notes = document.getElementById("st-notes").value.trim();
  const count = parseInt(document.getElementById("st-count").value || "1", 10);

  let memberUnids = [String(ui.currentUser.unid)];
  let leaderUnid = String(ui.currentUser.unid);

  if (count > 1) {
    memberUnids = Array.from(new Set(
      Array.from(document.querySelectorAll(".st-member-id")).map((i) => i.value.trim()).filter(Boolean)
    ));
    if (memberUnids.length < 2) {
      showToast("أدخل الأرقام الجامعية لبقية أعضاء المهمة", "error");
      return;
    }
    leaderUnid = document.getElementById("st-leader").value || String(ui.currentUser.unid);
  }

  const taskObj = {
    id: genId("tsk"), title, courseCode, due, notes,
    creatorUnid: String(ui.currentUser.unid),
    creatorName: ui.currentUser.name,
    leaderUnid: String(leaderUnid),
    memberUnids,
    doneBy: [],
    done: false,
    createdAt: Date.now()
  };
  shared.studentTasks.unshift(taskObj);

  // Notify all other members inside app + Real OneSignal Push!
  const otherMembers = memberUnids.filter((m) => m !== String(ui.currentUser.unid));
  otherMembers.forEach((mUnid) => {
    shared.userNotifications.unshift({
      id: genId("ntf"), targetUnid: mUnid, targetSection: "الكل",
      title: "تمت إضافتك لمهمة جماعية جديدة",
      body: `أضافك ${ui.currentUser.name} في مهمة «${title}» (${courseCode}) — القائد: ${leaderUnid}`,
      createdAt: Date.now(), readBy: []
    });
  });

  persistShared(true);
  if (otherMembers.length) {
    sendRealPushNotification({
      title: "مهمة جماعية جديدة — سرب 45",
      message: `تمت إضافتك إلى مهمة «${title}» (${courseCode})`,
      targetType: "unids",
      targetUnids: otherMembers
    });
  }
  renderAppShell();
  showToast(otherMembers.length ? `تم إنشاء المهمة الجماعية وإشعار ${otherMembers.length} أعضاء!` : "تمت إضافة مهمتك بنجاح!", "success");
}

function toggleAssignmentSubmitted(asId) {
  const nextVal = !userProgress.submittedAssignments[asId];
  userProgress.submittedAssignments[asId] = nextVal;
  if (!userProgress.submittedAt) userProgress.submittedAt = {};
  const wk = getWeekBucket();
  if (nextVal) {
    userProgress.submittedAt[asId] = Date.now();
    wk.tasks["as_" + asId] = 1;
  } else {
    delete userProgress.submittedAt[asId];
    delete wk.tasks["as_" + asId];
  }
  saveUserProgress();
  renderAppShell();
  if (nextVal && typeof sbBurstGlobalConfetti === "function") sbBurstGlobalConfetti();
  showToast(nextVal ? "تم تسجيل التسليم ورفع الأكسجين (SpO2) في بطاقتك!" : "تم إلغاء حالة التسليم", "success");
}

function toggleStudentTaskDone(taskId) {
  const t = (shared.studentTasks || []).find((x) => x.id === taskId);
  if (!t) return;
  const unid = String(ui.currentUser.unid);
  if (!Array.isArray(t.doneBy)) t.doneBy = [];
  const wk = getWeekBucket();
  if (t.doneBy.includes(unid)) {
    t.doneBy = t.doneBy.filter((x) => x !== unid);
    delete wk.tasks["tsk_" + taskId];
  } else {
    t.doneBy.push(unid);
    wk.tasks["tsk_" + taskId] = 1;
    if (typeof sbBurstGlobalConfetti === "function") sbBurstGlobalConfetti();
  }
  if ((t.memberUnids || []).length <= 1) t.done = t.doneBy.includes(unid);
  saveUserProgress();
  persistShared(true);
  renderAppShell();
}

function editStudentTaskTitle(taskId) {
  const t = (shared.studentTasks || []).find((x) => x.id === taskId);
  if (!t) return;
  if (String(t.leaderUnid || t.creatorUnid) !== String(ui.currentUser.unid)) {
    showToast("فقط قائد المهمة يمكنه التعديل عليها", "error");
    return;
  }
  const newTitle = prompt("تعديل عنوان المهمة:", t.title);
  if (newTitle && newTitle.trim()) {
    t.title = newTitle.trim();
    const newNotes = prompt("تعديل الملاحظات (اختياري):", t.notes || "");
    if (newNotes !== null) t.notes = newNotes.trim();
    persistShared(true);
    renderCurrentPage();
    showToast("تم تحديث المهمة لجميع الأعضاء", "success");
  }
}

function deleteStudentTask(taskId) {
  const t = (shared.studentTasks || []).find((x) => x.id === taskId);
  if (!t) return;
  if (String(t.leaderUnid || t.creatorUnid) !== String(ui.currentUser.unid)) {
    showToast("فقط قائد المهمة يمكنه حذفها", "error");
    return;
  }
  if (!confirm("هل أنت متأكد من حذف هذه المهمة نهائياً؟")) return;
  shared.studentTasks = shared.studentTasks.filter((x) => x.id !== taskId);
  persistShared(true);
  renderAppShell();
  showToast("تم حذف المهمة", "info");
}

// ============================================================================
// 14. STUDY PLAN PAGE (UQU NURSING 5-YEAR CURRICULUM)
// ============================================================================
function getStudyPlanHTML() {
  let totalCredits = 0, completedCredits = 0, totalCourses = 0, completedCourses = 0;
  UQU_STUDY_PLAN.forEach((term) => {
    term.courses.forEach((c) => {
      totalCourses++;
      totalCredits += c.credits;
      if (userProgress.planCompleted[c.code]) {
        completedCourses++;
        completedCredits += c.credits;
      }
    });
  });
  const pct = totalCredits ? Math.round((completedCredits / totalCredits) * 100) : 0;

  return `
    <div class="bg-card border border-theme rounded-3xl p-5 flex flex-wrap items-center justify-between gap-4">
      <div>
        <div class="text-xs font-extrabold text-emerald-400">جامعة أم القرى • كلية التمريض</div>
        <h3 class="text-lg font-black mt-0.5">الخطة الدراسية لبرنامج بكالوريوس التمريض</h3>
        <p class="text-xs text-muted mt-1">اضغط على أي مقرر اجتزته لحساب ساعاتك المنجزة تلقائياً.</p>
      </div>
      <div class="flex items-center gap-4">
        <div class="text-center px-4 py-2 rounded-2xl bg-soft border border-theme">
          <div class="text-lg font-black text-emerald-400">${completedCredits} / ${totalCredits}</div>
          <div class="text-[10px] text-muted font-bold">ساعة مجتازة</div>
        </div>
        <div class="text-center px-4 py-2 rounded-2xl bg-soft border border-theme">
          <div class="text-lg font-black text-amber-400">${pct}%</div>
          <div class="text-[10px] text-muted font-bold">${completedCourses}/${totalCourses} مقرر</div>
        </div>
      </div>
    </div>

    <!-- Bento 5-Year Nursing Academic Journey Map -->
    <section class="sb-card p-5 space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="font-black text-sm flex items-center gap-2"><i class="fa-solid fa-route text-emerald-400"></i> خريطة رحلتك في بكالوريوس التمريض (5 سنوات)</span>
        <span class="text-[11px] font-extrabold text-amber-400">اضغط على أي سنة للانتقال إليها</span>
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        ${[
          { y: "y1", label: "السنة الأولى", ids: ["y1t1","y1t2"], icon: "fa-seedling" },
          { y: "y2", label: "السنة الثانية", ids: ["y2t1","y2t2"], icon: "fa-stethoscope" },
          { y: "y3", label: "السنة الثالثة", ids: ["y3t1","y3t2"], icon: "fa-heart-pulse" },
          { y: "y4", label: "السنة الرابعة", ids: ["y4t1","y4t2"], icon: "fa-kit-medical" },
          { y: "y5", label: "سنة الامتياز", ids: ["y5"], icon: "fa-user-doctor" }
        ].map((yr) => {
          const yCourses = UQU_STUDY_PLAN.filter((t) => yr.ids.includes(t.id)).flatMap((t) => t.courses);
          const yDone = yCourses.filter((c) => userProgress.planCompleted[c.code]).length;
          const yPct = yCourses.length ? Math.round((yDone / yCourses.length) * 100) : 0;
          return `
            <button type="button" onclick="document.getElementById('plan-term-${yr.ids[0]}')?.scrollIntoView({behavior:'smooth',block:'start'})" class="p-3 rounded-2xl border text-right space-y-2 sb-tilt sb-tactile ${yPct===100?'bg-emerald-500/15 border-emerald-500/50':'bg-soft border-theme hover:border-emerald-500/40'}">
              <div class="flex items-center justify-between">
                <i class="fa-solid ${yr.icon} ${yPct===100?'text-emerald-400':'text-amber-400'}"></i>
                <span class="text-[11px] font-black ${yPct===100?'text-emerald-400':'text-muted'}">${yPct}%</span>
              </div>
              <div class="font-black text-xs">${yr.label}</div>
              <div class="h-1.5 rounded-full bg-card overflow-hidden"><div class="h-full bg-emerald-400" style="width:${yPct}%"></div></div>
            </button>`;
        }).join("")}
      </div>
    </section>

    <div class="space-y-5">
      ${UQU_STUDY_PLAN.map((term) => {
        const termCredits = term.courses.reduce((s, c) => s + c.credits, 0);
        return `
          <div id="plan-term-${term.id}" class="bg-card border border-theme rounded-3xl p-5 space-y-3">
            <div class="flex items-center justify-between border-b border-theme pb-3">
              <h4 class="font-black text-sm text-emerald-400">${term.title}</h4>
              <span class="px-2.5 py-0.5 rounded-lg bg-soft text-[11px] font-extrabold text-muted">${termCredits > 0 ? termCredits + " ساعة" : "سنة تطبيقية"}</span>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
              ${term.courses.map((c) => {
                const done = Boolean(userProgress.planCompleted[c.code]);
                return `
                  <button onclick="togglePlanCourse('${c.code}')" class="text-right p-3.5 rounded-2xl border transition flex items-start gap-3 ${done ? "bg-emerald-500/12 border-emerald-500/50" : "bg-soft border-theme hover:border-emerald-500/40"}">
                    <span class="mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${done ? "bg-emerald-500 border-emerald-500 text-slate-950" : "border-gray-500"}">
                      ${done ? '<i class="fa-solid fa-check text-[10px]"></i>' : ""}
                    </span>
                    <div class="min-w-0 flex-1">
                      <div class="flex items-center justify-between gap-2">
                        <span class="text-[11px] font-black text-amber-400">${c.code}</span>
                        <span class="text-[10px] font-bold text-muted">${c.credits > 0 ? c.credits + " س" : "بدون ساعات"}</span>
                      </div>
                      <div class="font-extrabold text-xs mt-1 leading-5">${c.name}</div>
                      ${c.prereq ? `<div class="text-[10px] text-sky-400 mt-1"><i class="fa-solid fa-link ml-1"></i>${c.prereq}</div>` : ""}
                    </div>
                  </button>`;
              }).join("")}
            </div>
          </div>`;
      }).join("")}
    </div>

    <div class="rounded-3xl p-6 text-center border border-emerald-500/25 bg-gradient-to-l from-emerald-500/10 via-card to-amber-500/10">
      <p class="font-black text-sm lg:text-base text-emerald-400">“التمريض ليس مجرد تخصص، بل رسالة إنسانية نبيلة”</p>
      <p class="text-xs text-muted mt-1.5">ينتظركم طريق عظيم عامر بالرحمة والمواقف العظيمة التي تلامس الأرواح قبل الأجساد.</p>
    </div>
  `;
}

function togglePlanCourse(code) {
  userProgress.planCompleted[code] = !userProgress.planCompleted[code];
  saveUserProgress();
  renderAppShell();
  if (userProgress.planCompleted[code]) {
    if (typeof sbBurstGlobalConfetti === "function") sbBurstGlobalConfetti();
    showToast("تم تحديث الخطة وإضافة نقاط مبادرة لبطاقتك!", "success");
  }
}

// ============================================================================
// 15. STUDENT CARD PAGE (بطاقتي — SIRB OFFICIAL CARD & TIERS)
// ============================================================================
function getStudentCardPageHTML() {
  const m = computeStudentMetrics();
  const remToNextPct = m.nextTier ? Math.max(0, m.nextTier.min - m.pct) : 0;
  const remUnitsToNext = m.nextTier ? Math.max(0.5, +((m.nextTier.min / 100) * m.weeklyGoal - m.rawWeeklyUnits).toFixed(1)) : 0;

  const levelUpMissions = [
    {
      icon: "fa-circle-play text-emerald-400",
      title: "شاهد 3 مقاطع شرح ليرتفع مستواك",
      sub: "يُحتسب 50% تلقائياً بمجرد فتح المقطع، و100% عند علامة ✓",
      prog: `${Math.min(3, m.openedVideosCount)}/3`,
      done: m.openedVideosCount >= 3,
      action: "navigateTo('courses')",
      btn: "المقررات"
    },
    {
      icon: "fa-file-lines text-sky-400",
      title: "أكمل 3 ملفات أو تجميعات",
      sub: "ترفع الجرعة المعرفية (Dose) والمناعة (Immunity) فوراً",
      prog: `${Math.min(3, m.openedFilesCount)}/3`,
      done: m.openedFilesCount >= 3,
      action: "navigateTo('courses')",
      btn: "الملفات"
    },
    {
      icon: "fa-stopwatch text-amber-400",
      title: "أنجز جلسات تركيز بومودورو (الهدف 5 جلسات فقط)",
      sub: "120 دقيقة فقط تملأ التركيز السريري (Focus) إلى 99",
      prog: `${Math.min(5, m.focusSessions)}/5`,
      done: m.focusSessions >= 5,
      action: "navigateTo('courses')",
      btn: "المؤقت"
    },
    {
      icon: "fa-users-gear text-rose-400",
      title: "سلّم أسايمنت مبكراً أو أنشئ مهمة جماعية مع زملائك",
      sub: "يرفع الأكسجين (SpO2) ويمنحك +10 نقاط فزعة فورية",
      prog: `${m.doneAssign + m.doneTasks + m.groupTasksCreated} منجز`,
      done: (m.doneAssign + m.doneTasks + m.groupTasksCreated) >= 2,
      action: "navigateTo('tasks')",
      btn: "المهام"
    },
    {
      icon: "fa-hand-holding-heart text-purple-400",
      title: "شارك في تصويت الدفعة أو حدّث خطتك الدراسية",
      sub: "نقاط فزعة ومبادرة سريعة تحرّك النبض والجاهزية فوراً",
      prog: `${m.pollsVoted + (m.planDoneCount > 0 ? 1 : 0) + (m.remindersCount > 0 ? 1 : 0)}/3`,
      done: (m.pollsVoted > 0 && (m.planDoneCount > 0 || m.remindersCount > 0)),
      action: "navigateTo('plan')",
      btn: "الخطة"
    }
  ];

  const vitalsLegend = [
    { name: "النبض (Pulse)", desc: "حضور 5 أيام خلال أسبوعين = 99 (مع تجميد العطلة الجمعة والسبت) + التصويتات.", val: m.stats[5].v },
    { name: "الأكسجين (SpO2)", desc: "تسليم الأسايمنتات والمهام قبل انتهاء الوقت + إنشاء المهام الجماعية.", val: m.stats[1].v },
    { name: "الجرعة المعرفية (Dose)", desc: "مشاهدة المقاطع ومراجعة السلايدات والتفريغات (50% تلقائي عند الفتح).", val: m.stats[2].v },
    { name: "المناعة (Immunity)", desc: "الاستعداد للاختبارات عبر مراجعة التجميعات وتفعيل تذكيرات الاختبارات.", val: m.stats[3].v },
    { name: "التركيز السريري (Focus)", desc: "دقائق المذاكرة عبر مؤقت بومودورو (120 دقيقة / 5 جلسات = 99).", val: m.stats[4].v },
    { name: "الجاهزية (Readiness)", desc: "هدفك الأسبوعي المرن (4 عناصر أو جلسات = 100%) + بونص الفزعة.", val: m.stats[0].v }
  ];

  return `
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div class="lg:col-span-6 space-y-4">
        <!-- Hanging Lanyard Pendulum Stage for Full Student Card -->
        <div class="sb-lanyard-card-wrap">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-1 no-print">
            <span class="text-xs font-black text-amber-400 flex items-center gap-1.5">
              <i class="fa-solid fa-id-badge"></i> بطاقتك المعلّقة التفاعلية
            </span>
            <div class="flex items-center gap-1.5">
              <button type="button" onclick="sbKickPendulum('card-page-pendulum', 3.2)" class="px-2.5 py-1 rounded-xl bg-soft border border-theme hover:border-emerald-500 text-[11px] font-extrabold text-muted hover:text-emerald-400 transition sb-tactile">
                <i class="fa-solid fa-hand-pointer ml-1"></i>حرّك البطاقة
              </button>
              <button type="button" onclick="sbDropPendulum('card-page-pendulum')" class="px-2.5 py-1 rounded-xl bg-soft border border-theme hover:border-amber-400 text-[11px] font-extrabold text-muted hover:text-amber-400 transition sb-tactile">
                <i class="fa-solid fa-arrow-down-short-wide ml-1"></i>إسقاط
              </button>
            </div>
          </div>

          <div class="sb-lanyard-stage-lg" data-sb-pendulum="card-page-pendulum">
            <div class="sb-pendulum-pivot sb-pendulum-drop" data-pendulum-pivot>
              <div class="sb-lanyard-strap-lg tier-${m.tier.key}"></div>
              <div class="sb-lanyard-clip-lg"></div>
              <div class="sb-lanyard-card-body">
                <div class="sb-lanyard-slot-lg"></div>
                ${buildStudentCardHTML(m, false)}
              </div>
            </div>
          </div>

          <div class="text-center text-[11px] text-muted font-bold mt-1 no-print">
            <i class="fa-solid fa-wand-magic-sparkles text-emerald-400 ml-1"></i>
            مرّر المؤشر أو المس البطاقة لتتأرجح بفيزياء حقيقية
          </div>
        </div>

        <!-- Share & Save Image Buttons -->
        <div class="flex gap-2.5 no-print">
          <button onclick="openShareCardModal()" class="btn-primary flex-1 text-xs py-3">
            <i class="fa-solid fa-share-nodes"></i> مشاركة البطاقة
          </button>
          <button onclick="downloadStudentCardImage()" class="btn-accent flex-1 text-xs py-3">
            <i class="fa-solid fa-image"></i> حفظ صورة البطاقة
          </button>
        </div>

        <!-- Micro-Wins & Weekend Streak Freeze Panel -->
        <div class="bg-card border border-theme rounded-3xl p-5 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h4 class="font-black text-sm flex items-center gap-2">
              <i class="fa-solid fa-fire-flame-curved text-amber-400"></i> نقاط الفزعة والمبادرة (Micro-Wins)
            </h4>
            <span class="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 text-[11px] font-black">
              +${m.microWinsPoints} نقطة فزعة
            </span>
          </div>
          <div class="grid grid-cols-3 gap-2 text-center">
            <div class="p-2.5 rounded-2xl bg-soft border border-theme">
              <div class="text-base font-black text-sky-400">${m.groupTasksCreated}</div>
              <div class="text-[10px] text-muted font-bold">مهام جماعية</div>
            </div>
            <div class="p-2.5 rounded-2xl bg-soft border border-theme">
              <div class="text-base font-black text-amber-400">${m.pollsVoted}</div>
              <div class="text-[10px] text-muted font-bold">تصويتات</div>
            </div>
            <div class="p-2.5 rounded-2xl bg-soft border border-theme">
              <div class="text-base font-black text-emerald-400">${m.planDoneCount}</div>
              <div class="text-[10px] text-muted font-bold">مواد الخطة</div>
            </div>
          </div>
          <div class="p-3 rounded-2xl bg-sky-500/10 border border-sky-500/25 flex items-center justify-between gap-2 text-[11px]">
            <span class="font-bold text-sky-300">
              <i class="fa-regular fa-snowflake ml-1"></i>
              سلسلة الالتزام: <b>${m.streakDays} يوم</b> (${m.recentDays}/5 أيام للوصول لـ 99)
            </span>
            <span class="px-2 py-0.5 rounded-lg bg-sky-500/20 text-sky-200 font-extrabold shrink-0">
              ${m.isWeekendToday ? "عطلة مجمّدة اليوم" : "العطلة مجمّدة تلقائياً"}
            </span>
          </div>
        </div>
      </div>

      <div class="lg:col-span-6 space-y-4">
        <!-- Motivational + Weekly Flexible Goal -->
        <div class="bg-card border border-theme rounded-3xl p-5 space-y-3">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2 text-emerald-400 font-black text-sm">
              <i class="fa-solid fa-heart-pulse"></i> حالتك الأسبوعية
            </div>
            <span class="px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-400 text-[11px] font-black">
              الهدف: ${m.weeklyAchieved} / ${m.weeklyGoal}${m.bonusUnits > 0 ? ` (+${m.bonusUnits} بونص)` : ""}
            </span>
          </div>
          <p class="text-xs lg:text-sm font-bold leading-7">${m.tier.msg}</p>
          <div class="grid grid-cols-2 gap-2.5 pt-1">
            <div class="p-3 rounded-2xl bg-soft border border-theme">
              <div class="text-[11px] text-muted font-bold">وقت الدراسة الإجمالي</div>
              <div class="text-lg font-black text-amber-400 mt-0.5">${Math.floor(m.studyMin / 60)} س ${m.studyMin % 60} د</div>
            </div>
            <div class="p-3 rounded-2xl bg-soft border border-theme">
              <div class="text-[11px] text-muted font-bold">التركيز السريري (الهدف 120د)</div>
              <div class="text-lg font-black text-emerald-400 mt-0.5">${m.focusMin} / 120 د</div>
            </div>
          </div>
        </div>

        <!-- Tier Badges + How to Level Up Guide -->
        <div class="bg-card border border-theme rounded-3xl p-5 space-y-4">
          <h4 class="font-black text-sm">شارات مستويات سرب الأربعة</h4>
          <div class="tier-grid">
            ${CARD_TIERS.map((t) => {
              const reached = m.pct >= t.min;
              return `
                <div class="text-center">
                  <div class="tier-badge tier-${t.key} ${reached ? "" : "locked"} ${t.key === m.tier.key ? "current" : ""} sb-tilt sb-tactile">
                    ${rankInsignia(t.key)}
                    <b>${t.label}</b>
                  </div>
                  <p class="mt-1.5 text-[11px] font-extrabold text-muted">${t.range}</p>
                </div>`;
            }).join("")}
          </div>

          <!-- How to Level Up Dynamic Guide -->
          <div class="pt-3 border-t border-theme space-y-2.5">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h5 class="font-black text-xs text-emerald-400 flex items-center gap-1.5">
                <i class="fa-solid fa-stairs"></i> كيف ترفع مستواك الآن؟
              </h5>
              <span class="text-[11px] font-extrabold text-muted">
                ${m.nextTier ? `متبقي ~${remUnitsToNext} خطوة للمستوى ${m.nextTier.label} (${remToNextPct}%)` : "بلغت المستوى الأسطوري! استمر لكسب البونص"}
              </span>
            </div>
            <div class="space-y-2">
              ${levelUpMissions.map((ms) => `
                <div class="p-3 rounded-2xl bg-soft border ${ms.done ? "border-emerald-500/40" : "border-theme"} flex items-center justify-between gap-3">
                  <div class="flex items-start gap-2.5 min-w-0">
                    <div class="w-8 h-8 rounded-xl bg-card border border-theme flex items-center justify-center shrink-0 mt-0.5">
                      <i class="fa-solid ${ms.done ? "fa-circle-check text-emerald-400" : ms.icon} text-xs"></i>
                    </div>
                    <div class="min-w-0">
                      <div class="font-extrabold text-xs leading-5 ${ms.done ? "text-emerald-400" : ""}">${ms.title}</div>
                      <div class="text-[10px] text-muted mt-0.5 leading-4">${ms.sub}</div>
                    </div>
                  </div>
                  <div class="flex flex-col items-end gap-1 shrink-0">
                    <span class="px-2 py-0.5 rounded-lg bg-card border border-theme text-[10px] font-black ${ms.done ? "text-emerald-400" : "text-amber-400"}">${ms.prog}</span>
                    <button onclick="${ms.action}" class="text-[10px] font-extrabold text-emerald-400 hover:underline">${ms.btn} ←</button>
                  </div>
                </div>`).join("")}
            </div>
          </div>

          <!-- Nursing Vitals Quick Guide -->
          <details class="pt-2 border-t border-theme">
            <summary class="cursor-pointer text-xs font-black text-sky-400 flex items-center justify-between select-none">
              <span><i class="fa-solid fa-stethoscope ml-1.5"></i>دليل العلامات الحيوية الست في بطاقتك</span>
              <i class="fa-solid fa-chevron-down text-[10px]"></i>
            </summary>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3">
              ${vitalsLegend.map((v) => `
                <div class="p-2.5 rounded-xl bg-soft border border-theme">
                  <div class="flex items-center justify-between text-[11px] font-black">
                    <span class="text-emerald-400">${v.name}</span>
                    <span class="text-amber-400">${v.val}/99</span>
                  </div>
                  <p class="text-[10px] text-muted mt-1 leading-5">${v.desc}</p>
                </div>`).join("")}
            </div>
          </details>
        </div>
      </div>
    </div>
  `;
}

function getCardShareText() {
  const m = computeStudentMetrics();
  const name = (ui.currentUser && ui.currentUser.name) ? ui.currentUser.name.trim().split(/\s+/).slice(0, 2).join(" ") : "طالب سرب";
  return [
    `🩺 بطاقة العلامات الحيوية — منصة سرب (${BATCH_NAME})`,
    `👤 ${name} | ${activeSection()}`,
    `🏆 المستوى: ${m.tier.label} • التقييم: ${m.rating}/99 • الجاهزية: ${m.pct}%`,
    `💓 النبض: ${m.stats[5].v} | 💧 الأكسجين: ${m.stats[1].v} | 💊 الجرعة: ${m.stats[2].v}`,
    `🛡️ المناعة: ${m.stats[3].v} | ⏱️ التركيز: ${m.stats[4].v} | ⚡ الفزعة: +${m.microWinsPoints}`,
    `🔗 https://sirb.online`
  ].join("\n");
}

function copyCardSummary() {
  const txt = getCardShareText();
  navigator.clipboard?.writeText(txt)
    .then(() => showToast("تم نسخ ملخص بطاقتك بنجاح!", "success"))
    .catch(() => showToast("تعذر النسخ التلقائي — يمكنك حفظ الصورة مباشرة", "info"));
}

async function renderStudentCardToDataURL() {
  try { if (document.fonts && document.fonts.ready) await document.fonts.ready; } catch {}
  const m = computeStudentMetrics();
  const user = ui.currentUser || { name: "طالب سرب", section: SECTIONS_BOYS[0] };
  const shortName = (user.name || "").trim().split(/\s+/).slice(0, 2).join(" ") || "طالب سرب";
  const sec = activeSection();
  const roleLine = (sec.includes("بنات") ? "طالبة تمريض" : "طالب تمريض") + " • " + sec;
  const nextTxt = m.nextTier
    ? `باقي ${m.nextTier.min - m.pct}% للمستوى ${m.nextTier.label}`
    : (m.bonusUnits > 0 ? `أعلى مستوى • +${m.bonusUnits} بونص أسبوعي` : "أعلى مستوى في المنصة");

  const palettes = {
    bronze: { c1: "#4a2a19", c2: "#b9774b", c3: "#21120a", accent: "#e9b58f", ink: "#fbf1e9" },
    silver: { c1: "#2c333d", c2: "#8f9cab", c3: "#14181e", accent: "#d9e1ea", ink: "#f4f7fa" },
    gold:   { c1: "#3a2a12", c2: "#b8893a", c3: "#1d150a", accent: "#f1d08a", ink: "#fbf5e8" },
    legend: { c1: "#10204f", c2: "#3c6cd6", c3: "#080f2b", accent: "#f2cf73", ink: "#ffffff" }
  };
  const pal = palettes[m.tier.key] || palettes.bronze;

  const W = 900, H = 1080;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  const roundRect = (x, y, w, h, r) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  };

  // Outer canvas dark frame
  ctx.fillStyle = "#090E16";
  ctx.fillRect(0, 0, W, H);

  // Main Card Body
  const cx = 42, cy = 42, cw = W - 84, ch = H - 140;
  ctx.save();
  roundRect(cx, cy, cw, ch, 48);
  ctx.clip();

  const grad = ctx.createLinearGradient(cx, cy, cx + cw * 0.4, cy + ch);
  grad.addColorStop(0, pal.c1);
  grad.addColorStop(1, pal.c3);
  ctx.fillStyle = grad;
  ctx.fillRect(cx, cy, cw, ch);

  const glow = ctx.createRadialGradient(cx + cw, cy, 40, cx + cw, cy, cw * 0.9);
  glow.addColorStop(0, pal.c2 + "66");
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(cx, cy, cw, ch);

  // Subtle diagonal lines
  ctx.strokeStyle = "rgba(255,255,255,0.035)";
  ctx.lineWidth = 2;
  for (let i = -ch; i < cw + ch; i += 44) {
    ctx.beginPath();
    ctx.moveTo(cx + i, cy);
    ctx.lineTo(cx + i - ch, cy + ch);
    ctx.stroke();
  }

  // Sirb watermark bottom-left
  ctx.save();
  ctx.translate(cx - 20, cy + ch - 290);
  ctx.scale(3.4, 3.4);
  ctx.strokeStyle = pal.accent;
  ctx.globalAlpha = 0.08;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(36, 32); ctx.lineTo(50, 20); ctx.lineTo(64, 32); ctx.stroke();
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(18, 54); ctx.lineTo(31, 43); ctx.lineTo(44, 54); ctx.moveTo(56, 54); ctx.lineTo(69, 43); ctx.lineTo(82, 54); ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(6, 78); ctx.lineTo(17, 69); ctx.lineTo(28, 78); ctx.moveTo(72, 78); ctx.lineTo(83, 69); ctx.lineTo(94, 78); ctx.stroke();
  ctx.restore();

  ctx.restore();

  // Card border
  roundRect(cx, cy, cw, ch, 48);
  ctx.strokeStyle = pal.accent + "44";
  ctx.lineWidth = 3;
  ctx.stroke();

  // Circular Neon Green Sticker (Top-Left)
  const sx = cx + 130, sy = cy + 135, sr = 86;
  ctx.save();
  ctx.shadowColor = "rgba(57,255,136,0.65)";
  ctx.shadowBlur = 22;
  ctx.beginPath();
  ctx.arc(sx, sy, sr, 0, Math.PI * 2);
  ctx.fillStyle = "#0b2a18";
  ctx.fill();
  ctx.lineWidth = 14;
  ctx.strokeStyle = "rgba(57,255,136,0.22)";
  ctx.stroke();

  const startA = -Math.PI / 2;
  const endA = startA + (Math.max(0, Math.min(100, m.pct)) / 100) * Math.PI * 2;
  ctx.beginPath();
  ctx.arc(sx, sy, sr, startA, endA);
  ctx.strokeStyle = "#39ff88";
  ctx.lineCap = "round";
  ctx.stroke();
  ctx.restore();

  // Sticker Chevrons + %
  const chevCount = { bronze: 1, silver: 2, gold: 3, legend: 3 }[m.tier.key] || 1;
  ctx.strokeStyle = "#39ff88";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (let i = 0; i < chevCount; i++) {
    const yy = sy - 44 + i * 13;
    ctx.beginPath();
    ctx.moveTo(sx - 22, yy + 10);
    ctx.lineTo(sx, yy);
    ctx.lineTo(sx + 22, yy + 10);
    ctx.stroke();
  }
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 44px Cairo, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(m.pct + "%", sx, sy + (chevCount === 1 ? 26 : 36));

  // Header Text (Top-Right, RTL)
  ctx.direction = "rtl";
  ctx.textAlign = "right";
  const rx = cx + cw - 48;
  ctx.fillStyle = pal.accent;
  ctx.font = "800 24px Cairo, sans-serif";
  ctx.fillText("العلامات الحيوية • بطاقة الطالب", rx, cy + 82);

  ctx.fillStyle = pal.ink;
  ctx.font = "900 54px Cairo, sans-serif";
  ctx.fillText(shortName, rx, cy + 148);

  ctx.fillStyle = pal.ink;
  ctx.globalAlpha = 0.82;
  ctx.font = "700 26px Cairo, sans-serif";
  ctx.fillText(roleLine, rx, cy + 206);
  ctx.fillText(BATCH_NAME + " • جامعة أم القرى", rx, cy + 244);
  ctx.globalAlpha = 1;

  // 6 Nursing Vitals Grid (3 cols x 2 rows)
  const gx = cx + 42, gy = cy + 315, gw = cw - 84;
  const colGap = 18, rowGap = 18;
  const tw = (gw - colGap * 2) / 3;
  const th = 148;
  const vitalTags = ["Readiness", "SpO2", "Dose", "Immunity", "Focus", "Pulse"];

  m.stats.forEach((st, idx) => {
    const col = 2 - (idx % 3); // RTL right-to-left placement
    const row = Math.floor(idx / 3);
    const tx = gx + col * (tw + colGap);
    const ty = gy + row * (th + rowGap);

    roundRect(tx, ty, tw, th, 26);
    ctx.fillStyle = "rgba(0,0,0,0.28)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.10)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.fillStyle = pal.accent;
    ctx.font = "700 18px Cairo, sans-serif";
    ctx.fillText(vitalTags[idx] || "", tx + tw / 2, ty + 32);

    ctx.fillStyle = pal.ink;
    ctx.font = "900 46px Cairo, sans-serif";
    ctx.fillText(String(st.v), tx + tw / 2, ty + 82);

    ctx.fillStyle = pal.ink;
    ctx.globalAlpha = 0.85;
    ctx.font = "800 22px Cairo, sans-serif";
    ctx.fillText(st.k, tx + tw / 2, ty + 124);
    ctx.globalAlpha = 1;
  });

  // Footer Emblem + Rating + Progress Bar
  const fy = cy + 680;
  const embW = 165, embH = 165;
  const embX = cx + cw - 42 - embW;
  roundRect(embX, fy, embW, embH, 34);
  const embGrad = ctx.createLinearGradient(embX, fy, embX + embW, fy + embH);
  embGrad.addColorStop(0, pal.c2 + "77");
  embGrad.addColorStop(1, pal.c3);
  ctx.fillStyle = embGrad;
  ctx.fill();
  ctx.strokeStyle = pal.accent + "88";
  ctx.lineWidth = 3;
  ctx.stroke();

  // Emblem Chevrons + Rating Number
  ctx.strokeStyle = pal.accent;
  ctx.lineWidth = 7;
  for (let i = 0; i < chevCount; i++) {
    const yy = fy + 38 + i * 16;
    ctx.beginPath();
    ctx.moveTo(embX + embW / 2 - 28, yy + 14);
    ctx.lineTo(embX + embW / 2, yy);
    ctx.lineTo(embX + embW / 2 + 28, yy + 14);
    ctx.stroke();
  }
  ctx.fillStyle = pal.ink;
  ctx.font = "900 50px Cairo, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(String(m.rating), embX + embW / 2, fy + 126);

  // Footer Text & Progress Bar (Left of Emblem)
  const ftCenterX = cx + 42 + (cw - 84 - embW - 28) / 2;
  ctx.fillStyle = pal.ink;
  ctx.font = "900 34px Cairo, sans-serif";
  ctx.fillText(`المستوى ${m.tier.label} • التقييم ${m.rating}`, ftCenterX, fy + 44);

  ctx.globalAlpha = 0.82;
  ctx.font = "700 24px Cairo, sans-serif";
  ctx.fillText(nextTxt, ftCenterX, fy + 92);
  ctx.globalAlpha = 1;

  const pbW = 420, pbH = 14, pbX = ftCenterX - pbW / 2, pbY = fy + 128;
  roundRect(pbX, pbY, pbW, pbH, 9);
  ctx.fillStyle = "rgba(255,255,255,0.14)";
  ctx.fill();
  const fillW = Math.max(18, Math.round((Math.min(100, m.pct) / 100) * pbW));
  roundRect(pbX + pbW - fillW, pbY, fillW, pbH, 9);
  const pbGrad = ctx.createLinearGradient(pbX, pbY, pbX + pbW, pbY);
  pbGrad.addColorStop(0, pal.accent);
  pbGrad.addColorStop(1, "#39ff88");
  ctx.fillStyle = pbGrad;
  ctx.fill();

  // Bottom Branding Strip
  ctx.fillStyle = "#9CA3AF";
  ctx.font = "800 24px Cairo, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("منصة سرب — دفعة التمريض 45 | sirb.online", W / 2, H - 48);

  return canvas.toDataURL("image/png");
}

async function openShareCardModal() {
  openModal("share-card-modal");
  const imgEl = document.getElementById("share-card-preview");
  if (imgEl) {
    const dataUrl = await renderStudentCardToDataURL();
    imgEl.src = dataUrl;
    imgEl.dataset.png = dataUrl;
  }
}

async function downloadStudentCardImage() {
  const dataUrl = await renderStudentCardToDataURL();
  const a = document.createElement("a");
  a.href = dataUrl;
  const unid = (ui.currentUser && ui.currentUser.unid) ? ui.currentUser.unid : "45";
  a.download = `sirb-card-${unid}.png`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  showToast("تم حفظ صورة بطاقتك بجودة عالية!", "success");
}

async function shareCardNative() {
  const text = getCardShareText();
  try {
    const dataUrl = await renderStudentCardToDataURL();
    const res = await fetch(dataUrl);
    const blob = await res.blob();
    const file = new File([blob], "sirb-card-45.png", { type: "image/png" });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ title: "بطاقة سرب — دفعة التمريض 45", text, files: [file] });
      showToast("تمت المشاركة بنجاح!", "success");
      return;
    }
    if (navigator.share) {
      await navigator.share({ title: "بطاقة سرب — دفعة التمريض 45", text, url: "https://sirb.online" });
      return;
    }
  } catch (e) {
    if (e && e.name === "AbortError") return;
  }
  await downloadStudentCardImage();
  showToast("تم حفظ الصورة! يمكنك إرفاقها مباشرة في أي تطبيق.", "info");
}

async function shareCardToPlatform(platform) {
  const text = getCardShareText();
  const encoded = encodeURIComponent(text);
  const urlEncoded = encodeURIComponent("https://sirb.online");

  if (platform === "whatsapp") {
    window.open(`https://wa.me/?text=${encoded}`, "_blank", "noopener,noreferrer");
  } else if (platform === "telegram") {
    window.open(`https://t.me/share/url?url=${urlEncoded}&text=${encoded}`, "_blank", "noopener,noreferrer");
  } else if (platform === "x") {
    window.open(`https://twitter.com/intent/tweet?text=${encoded}`, "_blank", "noopener,noreferrer");
  } else if (platform === "stories") {
    await shareCardNative();
  }
}

// ============================================================================
// 16. ACCURATE STATS DASHBOARD (FOUNDERS ONLY — ZERO FAKE DATA)
// ============================================================================
function getStatsPageHTML() {
  if (!isFounder()) return '<div class="p-8 text-center text-sm text-rose-400 font-bold">غير مصرح بالوصول</div>';
  const totalVisits = (shared.stats && shared.stats.totalVisits) || 0;
  const todayVisits = (shared.stats && shared.stats.visitsByDate && shared.stats.visitsByDate[todayISO()]) || 0;
  const approvedCount = (shared.approvedUsers || []).length;
  const pendingCount = (shared.pendingUsers || []).length;
  const leadersCount = (shared.leaders || []).length;
  const totalContent = (shared.courses || []).reduce((s, c) => s + (c.items || []).length, 0);
  const totalViews = Object.values((shared.stats && shared.stats.itemViews) || {}).reduce((s, n) => s + Number(n || 0), 0);

  return `
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="bg-card border border-theme rounded-2xl p-4">
        <div class="text-xs text-muted font-bold">إجمالي الزيارات الفعلية</div>
        <div class="text-2xl font-black text-emerald-400 mt-1">${totalVisits}</div>
        <div class="text-[11px] text-muted mt-1">اليوم: ${todayVisits} زيارة</div>
      </div>
      <div class="bg-card border border-theme rounded-2xl p-4">
        <div class="text-xs text-muted font-bold">الطلاب المعتمدون</div>
        <div class="text-2xl font-black text-sky-400 mt-1">${approvedCount}</div>
        <div class="text-[11px] text-amber-400 mt-1">قيد الانتظار: ${pendingCount}</div>
      </div>
      <div class="bg-card border border-theme rounded-2xl p-4">
        <div class="text-xs text-muted font-bold">محتوى المنصة</div>
        <div class="text-2xl font-black text-amber-400 mt-1">${totalContent}</div>
        <div class="text-[11px] text-muted mt-1">مشاهدات/تحميلات: ${totalViews}</div>
      </div>
      <div class="bg-card border border-theme rounded-2xl p-4">
        <div class="text-xs text-muted font-bold">فريق الإشراف</div>
        <div class="text-2xl font-black text-purple-400 mt-1">${FOUNDERS.length + leadersCount}</div>
        <div class="text-[11px] text-muted mt-1">3 مؤسسين + ${leadersCount} ليدر</div>
      </div>
    </div>

    <div class="bg-card border border-theme rounded-3xl p-5 space-y-4">
      <h3 class="font-black text-base">توزيع الطلاب والطلبات على الشعب العشر (${BATCH_NAME})</h3>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
        ${ALL_SECTIONS.map((sec) => {
          const ap = (shared.approvedUsers || []).filter((u) => u.section === sec).length;
          const pn = (shared.pendingUsers || []).filter((u) => u.section === sec).length;
          const ld = (shared.leaders || []).filter((l) => l.section === sec).length;
          const barPct = approvedCount > 0 ? Math.round((ap / approvedCount) * 100) : 0;
          return `
            <div class="p-3.5 rounded-2xl bg-soft border border-theme space-y-2">
              <div class="flex items-center justify-between text-xs font-extrabold">
                <span>${sec}</span>
                <span class="text-emerald-400">${ap} طالب ${pn ? `<span class="text-rose-400 mr-1">(${pn} معلق)</span>` : ""}</span>
              </div>
              <div class="h-2 rounded-full bg-card overflow-hidden">
                <div class="h-full bg-emerald-500 rounded-full" style="width:${barPct}%"></div>
              </div>
              <div class="text-[10px] text-muted">الليدرات المعيّنون: ${ld}</div>
            </div>`;
        }).join("")}
      </div>
    </div>
  `;
}

// ============================================================================
// 17. ADMIN PANEL (FOUNDERS + SECTION LEADERS — 8 COMPLETE TABS)
// ============================================================================
function getAdminPageHTML() {
  if (!isEffectiveAdmin()) return '<div class="p-8 text-center text-sm text-rose-400 font-bold">غير مصرح بالوصول</div>';
  const founder = isFounder();
  const head = isHeadLeader();
  const mySecs = getManageableSections();
  if (!mySecs.includes(ui.adminSelectedSection)) ui.adminSelectedSection = mySecs[0] || SECTIONS_BOYS[0];

  const tabs = [
    { key: "requests",  label: "طلبات الانضمام",        icon: "fa-user-check" },
    { key: "termCourses", label: "مواد الترم",           icon: "fa-book-medical" },
    { key: "content",   label: "محتوى المقررات",        icon: "fa-cloud-arrow-up" },
    { key: "exams",     label: "الاختبارات والأسايمنتات", icon: "fa-file-pen" },
    { key: "schedules", label: "الجداول (الترم والأسبوعي)", icon: "fa-calendar-days" },
    { key: "comms",     label: "التنبيهات والتصويتات",   icon: "fa-bullhorn" }
  ];
  if (founder || head) {
    tabs.push({ key: "leaders", label: "إدارة الليدرات", icon: "fa-user-shield" });
  }
  if (founder) {
    tabs.push({ key: "cloud",   label: "الأمان والسحاب", icon: "fa-shield-halved" });
  }

  let bodyHTML = "";
  if (ui.adminTab === "requests") bodyHTML = getAdminRequestsTabHTML();
  else if (ui.adminTab === "termCourses") bodyHTML = getAdminTermCoursesTabHTML();
  else if (ui.adminTab === "content") bodyHTML = getAdminContentTabHTML();
  else if (ui.adminTab === "exams") bodyHTML = getAdminExamsTabHTML();
  else if (ui.adminTab === "schedules") bodyHTML = getAdminSchedulesTabHTML();
  else if (ui.adminTab === "comms") bodyHTML = getAdminCommsTabHTML();
  else if (ui.adminTab === "leaders" && (founder || head)) bodyHTML = getAdminLeadersTabHTML();
  else if (ui.adminTab === "cloud" && founder) bodyHTML = getAdminCloudSecurityTabHTML();

  const roleTitle = founder
    ? "لوحة تحكم المؤسسين — " + BATCH_NAME
    : isHeadBoys()
      ? "لوحة هيد ليدر شعب الأولاد — " + BATCH_NAME
      : isHeadGirls()
        ? "لوحة هيد ليدر شعب البنات — " + BATCH_NAME
        : "لوحة ليدر " + escapeHTML(ui.currentUser.section);
  const roleSub = founder
    ? "صلاحيات شاملة على جميع الشعب العشر والربط السحابي والإشعارات"
    : isHeadBoys()
      ? "صلاحيات إدارة شعب الأولاد فقط (شعبة 1 إلى 3 أولاد) — معزولة تماماً عن شعب البنات"
      : isHeadGirls()
        ? "صلاحيات إدارة شعب البنات فقط (شعبة 1 إلى 7 بنات) — معزولة تماماً عن شعب الأولاد"
        : "صلاحيات مخصصة لإدارة طلاب وجداول وتكاليف شعبتك فقط";

  return `
    <!-- Admin Header Bar + Switch to Student Mode -->
    <div class="bg-card border border-amber-500/30 rounded-3xl p-4 lg:p-5 flex flex-wrap items-center justify-between gap-4">
      <div class="flex items-center gap-3">
        <div class="w-11 h-11 rounded-2xl bg-amber-500/15 text-amber-400 flex items-center justify-center text-xl">
          <i class="fa-solid ${founder ? "fa-crown" : "fa-user-shield"}"></i>
        </div>
        <div>
          <h3 class="font-black text-base">${roleTitle}</h3>
          <p class="text-[11px] text-muted">${roleSub}</p>
        </div>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        ${(founder || head) ? `
          <select id="admin-preview-sec" onchange="ui.previewSection=this.value" class="sirb-input text-xs py-2 w-40">
            ${mySecs.map((s) => `<option value="${s}" ${ui.previewSection === s ? "selected" : ""}>${s}</option>`).join("")}
          </select>` : ""}
        <button onclick="enterStudentPreview()" class="btn-primary text-xs py-2.5 px-4">
          <i class="fa-solid fa-eye"></i> التحويل إلى وضع الطالب
        </button>
      </div>
    </div>

    <!-- Admin Tabs -->
    <div class="flex flex-wrap gap-2">
      ${tabs.map((t) => `
        <button onclick="ui.adminTab='${t.key}';renderCurrentPage()" class="px-3.5 py-2.5 rounded-2xl text-xs font-extrabold flex items-center gap-2 transition ${ui.adminTab === t.key ? "bg-emerald-500 text-slate-950" : "bg-card border border-theme text-muted hover:text-white"}">
          <i class="fa-solid ${t.icon}"></i> ${t.label}
        </button>
      `).join("")}
    </div>

    ${bodyHTML}
  `;
}

function enterStudentPreview() {
  ui.previewAsStudent = true;
  if (!isFounder()) ui.previewSection = ui.currentUser.section;
  ui.page = "home";
  renderAppShell();
  showToast(`تم التبديل إلى وضع الطالب (${ui.previewSection})`, "info");
}
function exitStudentPreview() {
  ui.previewAsStudent = false;
  ui.page = "admin";
  renderAppShell();
}

// --- Tab 1: Join Requests by Section ---
function getAdminRequestsTabHTML() {
  const founder = isFounder();
  const visibleSections = getManageableSections();
  const selSec = visibleSections.includes(ui.adminSelectedSection) ? ui.adminSelectedSection : visibleSections[0];
  ui.adminSelectedSection = selSec;

  const pend = (shared.pendingUsers || []).filter((p) => p.section === selSec);
  const appr = (shared.approvedUsers || []).filter((u) => u.section === selSec);

  return `
    <div class="bg-card border border-theme rounded-3xl p-5 space-y-4">
      <div class="text-xs font-extrabold text-muted">اختر الشعبة لعرض طلبات الانضمام والطلاب المقبولين بها:</div>
      <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
        ${visibleSections.map((sec) => {
          const pCnt = (shared.pendingUsers || []).filter((p) => p.section === sec).length;
          const aCnt = (shared.approvedUsers || []).filter((a) => a.section === sec).length;
          return `
            <button onclick="ui.adminSelectedSection='${sec}';renderCurrentPage()" class="p-3 rounded-2xl border text-right relative transition ${selSec === sec ? "bg-emerald-500/15 border-emerald-500" : "bg-soft border-theme hover:border-emerald-500/40"}">
              ${pCnt > 0 ? `<span class="absolute -top-1.5 -left-1.5 min-w-[20px] h-5 px-1.5 rounded-full bg-rose-500 text-white text-[10px] font-black flex items-center justify-center">${pCnt}</span>` : ""}
              <div class="font-black text-xs">${sec}</div>
              <div class="text-[10px] text-muted mt-0.5">${aCnt} مقبول</div>
            </button>`;
        }).join("")}
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-5 pt-2">
        <!-- Pending -->
        <div class="space-y-2.5">
          <h4 class="font-black text-sm text-amber-400">طلبات قيد الانتظار — ${selSec} (${pend.length})</h4>
          ${!pend.length ? '<div class="p-6 rounded-2xl bg-soft/60 text-center text-xs text-muted">لا توجد طلبات معلقة لهذه الشعبة</div>' : pend.map((p) => `
            <div class="p-3.5 rounded-2xl bg-soft border border-theme flex flex-wrap items-center justify-between gap-3">
              <div>
                <div class="font-black text-sm">${escapeHTML(p.name)}</div>
                <div class="text-[11px] text-muted" dir="ltr">${escapeHTML(p.unid)} • ${escapeHTML(p.email)}</div>
              </div>
              <div class="flex gap-2">
                <button onclick="approveStudent('${p.id}')" class="px-3.5 py-1.5 rounded-xl bg-emerald-500 text-slate-950 text-xs font-black">قبول</button>
                <button onclick="rejectStudent('${p.id}')" class="px-3.5 py-1.5 rounded-xl bg-rose-500/20 text-rose-400 text-xs font-black">رفض</button>
              </div>
            </div>`).join("")}
        </div>

        <!-- Approved -->
        <div class="space-y-2.5">
          <h4 class="font-black text-sm text-emerald-400">الطلاب المقبولون — ${selSec} (${appr.length})</h4>
          ${!appr.length ? '<div class="p-6 rounded-2xl bg-soft/60 text-center text-xs text-muted">لا يوجد طلاب مقبولون في هذه الشعبة بعد</div>' : appr.map((u) => `
            <div class="p-3.5 rounded-2xl bg-soft border border-theme flex items-center justify-between gap-3">
              <div>
                <div class="font-black text-sm">${escapeHTML(u.name)}</div>
                <div class="text-[11px] text-muted" dir="ltr">${escapeHTML(u.unid)} • ${escapeHTML(u.email)}</div>
              </div>
              <button onclick="removeApprovedStudent('${u.unid}')" class="px-3 py-1.5 rounded-xl bg-rose-500/15 text-rose-400 text-xs font-extrabold hover:bg-rose-500 hover:text-white transition">إزالة</button>
            </div>`).join("")}
        </div>
      </div>
    </div>
  `;
}

function approveStudent(reqId) {
  const idx = (shared.pendingUsers || []).findIndex((p) => p.id === reqId);
  if (idx === -1) return;
  const req = shared.pendingUsers[idx];
  shared.pendingUsers.splice(idx, 1);
  if (!(shared.approvedUsers || []).some((u) => String(u.unid) === String(req.unid))) {
    shared.approvedUsers.unshift({ ...req, approvedAt: Date.now(), approvedBy: ui.currentUser.name });
  }
  shared.userNotifications.unshift({
    id: genId("ntf"), targetUnid: String(req.unid), targetSection: req.section,
    title: "تم قبول انضمامك في منصة سرب", body: `مرحباً ${req.name}! تم تفعيل حسابك في ${req.section}.`,
    createdAt: Date.now(), readBy: []
  });
  addSecurityLog("قبول طالب", ui.currentUser.name, `${req.name} (${req.unid}) — ${req.section}`);
  persistShared(true);
  sendRealPushNotification({
    title: "تم قبولك في منصة سرب 45 🎉",
    message: `أهلاً بك يا ${req.name}! يمكنك الآن تصفح مقررات وجداول ${req.section}.`,
    targetType: "unid",
    targetValue: req.unid
  });
  renderAppShell();
  showToast(`تم قبول ${req.name} وإرسال إشعار له`, "success");
}

function rejectStudent(reqId) {
  const req = (shared.pendingUsers || []).find((p) => p.id === reqId);
  if (!req) return;
  shared.pendingUsers = shared.pendingUsers.filter((p) => p.id !== reqId);
  addSecurityLog("رفض طلب انضمام", ui.currentUser.name, `${req.name} (${req.unid})`);
  persistShared(true);
  renderAppShell();
  showToast("تم رفض الطلب وإزالته", "info");
}

function removeApprovedStudent(unid) {
  if (isFounderUnid(unid)) {
    showToast("لا يمكن إزالة أو طرد أحد المؤسسين!", "error");
    return;
  }
  if (!confirm("طرد وإزالة هذا الطالب من المنصة؟ (سيتم إخراجه فوراً ويمكنه تقديم طلب جديد مع بقاء إنجازاته محفوظة)")) return;
  const uid = String(unid);
  shared.approvedUsers = (shared.approvedUsers || []).filter((u) => String(u.unid) !== uid);
  shared.pendingUsers = (shared.pendingUsers || []).filter((p) => String(p.unid) !== uid);
  if (shared.activeSessions) delete shared.activeSessions[uid];
  addSecurityLog("طرد وإزالة طالب", ui.currentUser.name, `الرقم الجامعي: ${uid}`);
  persistShared(true);
  renderAppShell();
  showToast("تم طرد الطالب وإخراجه من الموقع فوراً", "info");
}

// --- Tab 2: Term Courses + Quick Import from UQU Study Plan ---
function getAdminTermCoursesTabHTML() {
  const existingCodes = new Set((shared.courses || []).map((c) => c.code));
  const planOptions = UQU_STUDY_PLAN.map((term) => `
    <optgroup label="${term.title}">
      ${term.courses.map((c) => `<option value="${c.code}|${escapeHTML(c.name)}|${c.credits}" ${existingCodes.has(c.code) ? "disabled" : ""}>${c.code} — ${c.name} (${c.credits} س)${existingCodes.has(c.code) ? " ✓ مضاف" : ""}</option>`).join("")}
    </optgroup>
  `).join("");

  const tc = shared.termConfig || { name: "الفصل الدراسي الحالي", planTermId: "y1t2", endDate: "" };
  const curIdx = UQU_STUDY_PLAN.findIndex((t) => t.id === tc.planTermId);
  const suggestedNext = UQU_STUDY_PLAN[curIdx >= 0 && curIdx + 1 < UQU_STUDY_PLAN.length ? curIdx + 1 : 1] || UQU_STUDY_PLAN[0];
  let termStatusBanner = "";
  if (tc.endDate) {
    const endMs = new Date(tc.endDate + "T23:59:59").getTime();
    const daysLeft = Math.ceil((endMs - Date.now()) / 86400000);
    if (daysLeft <= 0) {
      termStatusBanner = `<div class="p-3.5 rounded-2xl bg-amber-500/15 border border-amber-500/40 text-amber-300 text-xs font-black flex flex-wrap items-center justify-between gap-2"><span><i class="fa-solid fa-flag-checkered ml-1.5"></i>انتهى موعد الترم الحالي (${formatArabicDate(tc.endDate)}) — يمكنك الآن أرشفة مواده والانتقال للترم الجديد بضغطة زر!</span></div>`;
    } else if (daysLeft <= 14) {
      termStatusBanner = `<div class="p-3 rounded-2xl bg-sky-500/15 border border-sky-500/35 text-sky-300 text-xs font-extrabold"><i class="fa-regular fa-clock ml-1.5"></i>متبقي ${daysLeft} يوم على نهاية الترم الحالي (${formatArabicDate(tc.endDate)}).</div>`;
    }
  }
  const archList = Array.isArray(shared.termArchive) ? shared.termArchive : [];

  return `
    ${isFounder() ? `
    <div class="bg-card border border-theme rounded-3xl p-5 space-y-4 mb-5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 class="font-black text-base flex items-center gap-2"><i class="fa-solid fa-calendar-check text-amber-400"></i> إدارة الفصل الدراسي والانتقال للترم التالي</h4>
          <p class="text-[11px] text-muted mt-0.5">حدد تاريخ نهاية الترم ليُنبّهك الموقع تلقائياً، وعند انتهائه انقل الدفعة للترم التالي بضغطة زر مع أرشفة كل الملفات.</p>
        </div>
        <span class="px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-400 text-xs font-black">${escapeHTML(tc.name || "الفصل الحالي")}</span>
      </div>
      ${termStatusBanner}
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <form onsubmit="saveTermSettings(event)" class="p-4 rounded-2xl bg-soft border border-theme space-y-3">
          <div class="text-xs font-black text-emerald-400"><i class="fa-solid fa-sliders ml-1"></i> إعدادات الترم الحالي والتنبيه التلقائي</div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label class="block text-[10px] font-bold text-muted mb-1">اسم الترم الظاهر بالمنصة</label>
              <input id="term-cfg-name" type="text" required value="${escapeHTML(tc.name || "")}" class="sirb-input text-xs py-2" placeholder="مثال: الفصل الثاني 1448">
            </div>
            <div>
              <label class="block text-[10px] font-bold text-muted mb-1">تاريخ نهاية الترم (للتنبيه التلقائي)</label>
              <input id="term-cfg-end" type="hidden" value="${escapeHTML(tc.endDate || "")}">
              <button type="button" id="term-cfg-end-btn" onclick="openDateTimePicker('term-cfg-end','term-cfg-end-btn',false,'تاريخ نهاية الترم الحالي',true)" class="sirb-input text-xs py-2 text-right flex items-center justify-between gap-2">
                <span class="truncate">${tc.endDate ? formatArabicDate(tc.endDate) : "اختر تاريخ نهاية الترم"}</span>
                <i class="fa-regular fa-calendar text-emerald-400 shrink-0"></i>
              </button>
            </div>
          </div>
          <button type="submit" class="btn-primary w-full py-2.5 text-xs"><i class="fa-solid fa-floppy-disk"></i> حفظ بيانات الترم الحالي</button>
        </form>

        <form onsubmit="transitionToNextTerm(event)" class="p-4 rounded-2xl bg-soft border border-amber-500/30 space-y-3">
          <div class="text-xs font-black text-amber-400"><i class="fa-solid fa-forward-step ml-1"></i> الانتقال السريع إلى ترم جديد (بضغطة زر)</div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label class="block text-[10px] font-bold text-muted mb-1">اختر الترم التالي من خطة التمريض</label>
              <select id="term-next-plan" class="sirb-input text-xs py-2">
                ${UQU_STUDY_PLAN.map((t) => `<option value="${t.id}" ${t.id === suggestedNext.id ? "selected" : ""}>${escapeHTML(t.title)} (${t.courses.length} مواد)</option>`).join("")}
              </select>
            </div>
            <div>
              <label class="block text-[10px] font-bold text-muted mb-1">تاريخ نهاية الترم الجديد (اختياري)</label>
              <input id="term-next-end" type="hidden" value="">
              <button type="button" id="term-next-end-btn" onclick="openDateTimePicker('term-next-end','term-next-end-btn',false,'تاريخ نهاية الترم الجديد',true)" class="sirb-input text-xs py-2 text-right flex items-center justify-between gap-2">
                <span class="truncate">اختر التاريخ (اختياري)</span>
                <i class="fa-regular fa-calendar text-amber-400 shrink-0"></i>
              </button>
            </div>
          </div>
          <div class="flex flex-wrap gap-3 text-[11px] font-bold">
            <label class="flex items-center gap-1.5 cursor-pointer"><input id="term-do-archive" type="checkbox" checked class="accent-emerald-500"> أرشفة مواد الترم الحالي (تبقى متاحة للطلاب)</label>
            <label class="flex items-center gap-1.5 cursor-pointer"><input id="term-clear-old" type="checkbox" checked class="accent-amber-500"> تصفير اختبارات وجدول الترم القديم</label>
          </div>
          <button type="submit" class="btn-accent w-full py-2.5 text-xs"><i class="fa-solid fa-rocket"></i> أرشفة الحالي والانتقال للترم الجديد</button>
        </form>
      </div>
      ${archList.length ? `
        <details class="pt-2 border-t border-theme">
          <summary class="cursor-pointer text-xs font-black text-sky-400">أرشيف الأترام السابقة (${archList.length})</summary>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-3">
            ${archList.map((ar) => `
              <div class="p-3 rounded-2xl bg-soft border border-theme flex items-center justify-between gap-2">
                <div>
                  <div class="font-black text-xs">${escapeHTML(ar.name)}</div>
                  <div class="text-[10px] text-muted">${(ar.courses || []).length} مقرر • أُرشف في ${new Date(ar.archivedAt).toLocaleDateString("ar-SA")}</div>
                </div>
                <button type="button" onclick="deleteArchivedTerm('${ar.id}')" class="px-2.5 py-1 rounded-lg bg-rose-500/15 text-rose-400 text-[10px] font-black hover:bg-rose-500 hover:text-white">حذف</button>
              </div>`).join("")}
          </div>
        </details>` : ""}
    </div>
    ` : ""}

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div class="lg:col-span-5 bg-card border border-theme rounded-3xl p-5 space-y-4">
        <h4 class="font-black text-base"><i class="fa-solid fa-plus-circle text-emerald-400 ml-1"></i> إضافة مادة للترم الحالي</h4>
        <div class="p-3.5 rounded-2xl bg-soft border border-theme space-y-2">
          <label class="block text-xs font-extrabold text-amber-400"><i class="fa-solid fa-bolt ml-1"></i> استيراد سريع من الخطة الدراسية (جامعة أم القرى)</label>
          <div class="flex gap-2">
            <select id="tc-quick-plan" class="sirb-input text-xs py-2 flex-1">
              <option value="">اختر مقرر من الخطة...</option>
              ${planOptions}
            </select>
            <button type="button" onclick="quickImportCourse()" class="btn-accent text-xs py-2 px-3.5 shrink-0">استيراد</button>
          </div>
        </div>

        <form onsubmit="addTermCourse(event)" class="space-y-3">
          <div class="grid grid-cols-2 gap-2.5">
            <input id="tc-code" type="text" required class="sirb-input text-xs" placeholder="رمز المادة (مثال: NUR2403)" dir="ltr">
            <input id="tc-credits" type="number" min="0" max="12" value="3" class="sirb-input text-xs" placeholder="الساعات">
          </div>
          <input id="tc-name" type="text" required class="sirb-input text-xs" placeholder="اسم المادة الكامل">
          <input id="tc-inst" type="text" class="sirb-input text-xs" placeholder="اسم الدكتور / المحاضر (اختياري)">
          <button type="submit" class="btn-primary w-full py-3 text-xs"><i class="fa-solid fa-plus"></i> إضافة المادة وتحديث كامل المنصة</button>
        </form>
      </div>

      <div class="lg:col-span-7 bg-card border border-theme rounded-3xl p-5 space-y-3">
        <div class="flex items-center justify-between">
          <h4 class="font-black text-base">مواد الترم الحالية (${(shared.courses || []).length})</h4>
          <span class="text-[11px] text-muted">تتحدث تلقائياً في المقررات والاختبارات والمهام والجداول</span>
        </div>
        <div class="space-y-2.5">
          ${(shared.courses || []).map((c) => `
            <div class="p-3.5 rounded-2xl bg-soft border border-theme flex items-center justify-between gap-3">
              <div class="min-w-0">
                <div class="flex items-center gap-2">
                  <span class="px-2 py-0.5 rounded-lg bg-emerald-500/15 text-emerald-400 text-[11px] font-black">${escapeHTML(c.code)}</span>
                  <span class="text-[11px] text-muted font-bold">${c.credits || 0} ساعات • ${(c.items || []).length} محتوى</span>
                </div>
                <div class="font-black text-sm mt-1 truncate">${escapeHTML(c.name)}</div>
                <div class="text-[11px] text-muted">${escapeHTML(c.instructor || "—")}</div>
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                <button onclick="editTermCourse('${c.id}')" class="w-9 h-9 rounded-xl bg-card border border-theme text-amber-400 hover:border-amber-400 flex items-center justify-center text-xs"><i class="fa-solid fa-pen"></i></button>
                <button onclick="deleteTermCourse('${c.id}')" class="w-9 h-9 rounded-xl bg-rose-500/15 text-rose-400 hover:bg-rose-500 hover:text-white flex items-center justify-center text-xs"><i class="fa-solid fa-trash"></i></button>
              </div>
            </div>`).join("")}
        </div>
      </div>
    </div>
  `;
}

function saveTermSettings(ev) {
  ev.preventDefault();
  if (!isFounder()) return;
  const name = document.getElementById("term-cfg-name")?.value.trim() || "الفصل الدراسي الحالي";
  const endDate = document.getElementById("term-cfg-end")?.value || "";
  shared.termConfig = Object.assign({}, shared.termConfig || {}, { name, endDate });
  persistShared(true);
  renderAppShell();
  showToast("تم حفظ اسم وتاريخ نهاية الترم بنجاح!", "success");
}

function transitionToNextTerm(ev) {
  ev.preventDefault();
  if (!isFounder()) return;
  const nextId = document.getElementById("term-next-plan")?.value;
  const nextEnd = document.getElementById("term-next-end")?.value || "";
  const doArchive = Boolean(document.getElementById("term-do-archive")?.checked);
  const clearOld = Boolean(document.getElementById("term-clear-old")?.checked);
  const planTerm = UQU_STUDY_PLAN.find((t) => t.id === nextId);
  if (!planTerm) return;

  if (!confirm(`هل أنت متأكد من الانتقال إلى «${planTerm.title}»؟\nسيتم استبدال مواد الترم الحالية بمواد الترم الجديد (${planTerm.courses.length} مواد) مع الاحتفاظ بجميع الطلاب والليدرات وإنجازات الخطة.`)) return;

  if (doArchive && Array.isArray(shared.courses) && shared.courses.length) {
    if (!Array.isArray(shared.termArchive)) shared.termArchive = [];
    shared.termArchive.unshift({
      id: genId("arch"),
      name: (shared.termConfig && shared.termConfig.name) || "ترم سابق",
      archivedAt: Date.now(),
      courses: JSON.parse(JSON.stringify(shared.courses))
    });
  }

  shared.courses = planTerm.courses.map((c) => ({
    id: genId("crs"),
    code: c.code,
    name: c.name,
    credits: Number(c.credits || 0),
    instructor: "كلية التمريض — جامعة أم القرى",
    items: []
  }));

  if (clearOld) {
    shared.exams = [];
    shared.assignments = [];
    shared.weeklySchedule = [];
    shared.termSchedules = {};
  }

  shared.termConfig = { name: planTerm.title, planTermId: planTerm.id, endDate: nextEnd };
  shared.urgentAnnouncements.unshift({
    id: genId("an"),
    text: `بداية فصل دراسي جديد: ${planTerm.title} — تم تحديث مقررات الترم تلقائياً، بالتوفيق يا أبطال دفعة 45!`,
    section: "الكل",
    createdAt: Date.now(),
    by: ui.currentUser.name
  });
  addSecurityLog("انتقال لترم جديد", ui.currentUser.name, `تم الانتقال إلى ${planTerm.title}`);
  persistShared(true);
  renderAppShell();
  if (typeof sbBurstGlobalConfetti === "function") sbBurstGlobalConfetti();
  showToast(`تم الانتقال إلى ${planTerm.title} وتحميل ${planTerm.courses.length} مقررات بنجاح!`, "success");
}

function deleteArchivedTerm(archId) {
  if (!isFounder()) return;
  if (!confirm("حذف هذا الترم من الأرشيف نهائياً؟")) return;
  shared.termArchive = (shared.termArchive || []).filter((a) => a.id !== archId);
  persistShared(true);
  renderCurrentPage();
  showToast("تم حذف الترم من الأرشيف", "info");
}

function quickImportCourse() {
  const val = document.getElementById("tc-quick-plan")?.value;
  if (!val) return;
  const [code, name, credits] = val.split("|");
  if ((shared.courses || []).some((c) => c.code === code)) {
    showToast("هذه المادة مضافة مسبقاً", "info"); return;
  }
  shared.courses.push({ id: genId("crs"), code, name, credits: Number(credits || 2), instructor: "كلية التمريض — جامعة أم القرى", items: [] });
  persistShared(true);
  renderAppShell();
  showToast(`تم استيراد ${code} وتحديث جميع قوائم المنصة!`, "success");
}

function addTermCourse(ev) {
  ev.preventDefault();
  const code = document.getElementById("tc-code").value.trim().toUpperCase();
  const name = document.getElementById("tc-name").value.trim();
  const credits = Number(document.getElementById("tc-credits").value || 0);
  const instructor = document.getElementById("tc-inst").value.trim() || "كلية التمريض — جامعة أم القرى";
  if ((shared.courses || []).some((c) => c.code === code)) {
    showToast("رمز المادة موجود مسبقاً", "error"); return;
  }
  shared.courses.push({ id: genId("crs"), code, name, credits, instructor, items: [] });
  addSecurityLog("إضافة مقرر للترم", ui.currentUser.name, `${code} — ${name}`);
  persistShared(true);
  renderAppShell();
  showToast(`تمت إضافة ${code} وتحديث كامل المنصة`, "success");
}

function editTermCourse(id) {
  const c = (shared.courses || []).find((x) => x.id === id);
  if (!c) return;
  const name = prompt("اسم المادة:", c.name);
  if (name && name.trim()) c.name = name.trim();
  const inst = prompt("اسم المحاضر:", c.instructor || "");
  if (inst !== null) c.instructor = inst.trim();
  persistShared(true);
  renderAppShell();
  showToast("تم تحديث بيانات المادة", "success");
}

function deleteTermCourse(id) {
  if (!confirm("حذف المادة وجميع محتوياتها من الترم؟")) return;
  shared.courses = (shared.courses || []).filter((c) => c.id !== id);
  persistShared(true);
  renderAppShell();
  showToast("تم حذف المادة من الترم", "info");
}

// --- Tab 3: Course Content (YouTube / Google Drive / Direct Cloud File Upload) ---
function getAdminContentTabHTML() {
  const founder = isFounder();
  const scopeOptions = getAdminScopeOptionsHTML();

  return `
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div class="lg:col-span-6 bg-card border border-theme rounded-3xl p-5 space-y-4">
        <h4 class="font-black text-base"><i class="fa-solid fa-cloud-arrow-up text-emerald-400 ml-1"></i> إضافة محتوى جديد (فيديو يوتيوب/Drive أو ملف)</h4>
        <form onsubmit="addCourseContent(event)" class="space-y-3">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <select id="cnt-course" class="sirb-input text-xs">
              ${(shared.courses || []).map((c) => `<option value="${c.id}">${escapeHTML(c.code)} — ${escapeHTML(c.name)}</option>`).join("")}
            </select>
            <select id="cnt-type" class="sirb-input text-xs">
              <option value="video">مقطع شرح (YouTube / Google Drive)</option>
              <option value="collection">تجميعات</option>
              <option value="slide">سلايدات وملفات</option>
              <option value="summary">تفريغات وملخصات</option>
            </select>
          </div>
          <select id="cnt-scope" class="sirb-input text-xs">${scopeOptions}</select>
          <input id="cnt-title" type="text" required class="sirb-input text-xs" placeholder="عنوان المحتوى (مثال: شرح شابتر 4 كامل)">
          <input id="cnt-meta" type="text" class="sirb-input text-xs" placeholder="معلومات إضافية (اسم الشارح أو المدة أو الفصل)">
          <input id="cnt-url" type="url" dir="ltr" class="sirb-input text-xs text-left" placeholder="رابط YouTube غير مدرج أو Google Drive...">

          <div class="space-y-2">
            <label class="block p-4 rounded-2xl border-2 border-dashed border-theme hover:border-emerald-500/60 bg-soft/60 text-center cursor-pointer transition">
              <input id="cnt-file" type="file" accept=".pdf,.doc,.docx,.ppt,.pptx,.png,.jpg,.jpeg,.webp" class="hidden" onchange="onContentFilePicked(this)">
              <i class="fa-solid fa-file-arrow-up text-emerald-400 text-xl mb-1.5"></i>
              <div id="cnt-file-lbl" class="text-xs font-extrabold">أو اضغط لرفع ملف من جهازك (PDF / Word / PPT / صورة)</div>
              <div id="cnt-file-sub" class="text-[10px] text-muted mt-0.5">يدعم الرفع السحابي المباشر حتى 250 ميجابايت عبر Cloudflare R2 (أو حتى 20 ميجابايت تلقائياً عبر Firestore)</div>
            </label>
            <div id="cnt-file-selected-bar" class="hidden px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between gap-2 text-xs">
              <span id="cnt-file-info" class="font-bold text-emerald-400 truncate"></span>
              <button type="button" onclick="clearContentFile()" class="text-rose-400 hover:underline font-extrabold shrink-0">إزالة</button>
            </div>
          </div>

          <button id="cnt-submit-btn" type="submit" class="btn-primary w-full py-3 text-xs"><i class="fa-solid fa-plus"></i> إضافة المحتوى للمنصة</button>
        </form>
      </div>

      <div class="lg:col-span-6 bg-card border border-theme rounded-3xl p-5 space-y-3">
        <h4 class="font-black text-base">إدارة وحذف المحتوى الحالي</h4>
        <div class="space-y-2 max-h-[430px] overflow-y-auto">
          ${(shared.courses || []).flatMap((c) => (c.items || []).filter((it) => canManageSection(it.section)).map((it) => `
            <div class="p-3 rounded-2xl bg-soft border border-theme flex items-center justify-between gap-2">
              <div class="min-w-0">
                <div class="text-[10px] font-black text-emerald-400">${escapeHTML(c.code)} • ${escapeHTML(it.section || "الكل")}</div>
                <div class="font-bold text-xs truncate mt-0.5">${escapeHTML(it.title)}</div>
              </div>
              <button onclick="deleteCourseItem('${c.id}','${it.id}')" class="w-8 h-8 rounded-xl bg-rose-500/15 text-rose-400 hover:bg-rose-500 hover:text-white flex items-center justify-center text-xs shrink-0"><i class="fa-solid fa-trash"></i></button>
            </div>
          `)).join("") || '<div class="p-6 text-center text-xs text-muted">لا يوجد محتوى حالياً</div>'}
        </div>
      </div>
    </div>
  `;
}

function onContentFilePicked(inp) {
  const f = inp && inp.files && inp.files[0];
  const lbl = document.getElementById("cnt-file-lbl");
  const bar = document.getElementById("cnt-file-selected-bar");
  const info = document.getElementById("cnt-file-info");
  const titleInp = document.getElementById("cnt-title");
  if (!f) { clearContentFile(); return; }
  const kb = Math.max(1, Math.round(f.size / 1024));
  const sizeStr = kb > 1024 ? (kb / 1024).toFixed(1) + " MB" : kb + " KB";
  if (lbl) lbl.textContent = "تم اختيار الملف — اضغط للتبديل";
  if (info) info.textContent = `${f.name} (${sizeStr})`;
  if (bar) bar.classList.remove("hidden");
  if (titleInp && !titleInp.value.trim()) {
    titleInp.value = f.name.replace(/\.[^/.]+$/, "");
  }
}

function clearContentFile() {
  const inp = document.getElementById("cnt-file");
  const lbl = document.getElementById("cnt-file-lbl");
  const bar = document.getElementById("cnt-file-selected-bar");
  if (inp) inp.value = "";
  if (lbl) lbl.textContent = "أو اضغط لرفع ملف من جهازك (PDF / Word / PPT / صورة)";
  if (bar) bar.classList.add("hidden");
}

async function addCourseContent(ev) {
  ev.preventDefault();
  const courseId = document.getElementById("cnt-course").value;
  const type = document.getElementById("cnt-type").value;
  const section = document.getElementById("cnt-scope").value;
  const title = document.getElementById("cnt-title").value.trim();
  let meta = document.getElementById("cnt-meta").value.trim();
  let url = document.getElementById("cnt-url").value.trim();
  const fileInput = document.getElementById("cnt-file");
  const file = fileInput && fileInput.files && fileInput.files[0];

  const c = (shared.courses || []).find((x) => x.id === courseId);
  if (!c) return;

  if (!file && !url) {
    showToast("يرجى رفع ملف من جهازك أو لصق رابط المحتوى أولاً", "error");
    return;
  }

  const btn = document.getElementById("cnt-submit-btn");
  if (btn) { btn.disabled = true; btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري رفع وحفظ الملف...'; }

  let fileName = "", mime = "", sizeKB = 0;
  try {
    if (file) {
      const up = await uploadFileToCloud(file, "course_files");
      if (!up || !up.url || up.error) {
        if (btn) { btn.disabled = false; btn.innerHTML = '<i class="fa-solid fa-plus"></i> إضافة المحتوى للمنصة'; }
        return;
      }
      url = up.url;
      fileName = up.name || file.name;
      mime = up.mime || file.type || "";
      sizeKB = up.sizeKB || 0;
      meta = meta || `${fileName} (${sizeKB > 1024 ? (sizeKB / 1024).toFixed(1) + " MB" : sizeKB + " KB"})`;
    }

    const source = url.startsWith("sirbfile://") || url.startsWith("data:") ? "upload" : detectVideoSource(url);
    c.items.unshift({
      id: genId("it"), type, title, meta: meta || (type === "video" ? "مقطع شرح" : "ملف دراسي"),
      url, fileName, mime, sizeKB, source, section, durationMin: 15, addedBy: ui.currentUser.name
    });
    addSecurityLog("إضافة محتوى", ui.currentUser.name, `${c.code}: ${title} (${section})`);
    persistShared(true);
    renderAppShell();
    showToast("تم رفع وإضافة المحتوى بنجاح وأصبح جاهزاً للفتح والتحميل!", "success");
  } finally {
    if (btn) { btn.disabled = false; btn.innerHTML = '<i class="fa-solid fa-plus"></i> إضافة المحتوى للمنصة'; }
  }
}

function deleteCourseItem(courseId, itemId) {
  if (!confirm("هل أنت متأكد من حذف هذا المحتوى؟")) return;
  const c = (shared.courses || []).find((x) => x.id === courseId);
  if (!c) return;
  const target = (c.items || []).find((i) => i.id === itemId);
  if (target && target.url && String(target.url).startsWith("sirbfile://")) {
    deleteFirestoreFile(target.url);
  }
  c.items = (c.items || []).filter((i) => i.id !== itemId);
  addSecurityLog("حذف محتوى", ui.currentUser.name, `من ${c.code}`);
  persistShared(true);
  renderAppShell();
  showToast("تم حذف المحتوى", "info");
}

// --- Tab 4: Exams & Assignments (WITH MODERN ARABIC DATE/TIME PICKER) ---
function getAdminExamsTabHTML() {
  const founder = isFounder();
  const scopeOptions = getAdminScopeOptionsHTML();
  const courseOpts = (shared.courses || []).map((c) => `<option value="${escapeHTML(c.code)}">${escapeHTML(c.code)} — ${escapeHTML(c.name)}</option>`).join("");
  const defDate = todayISO();
  const defDT = defDate + "T23:59";

  return `
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <!-- Add Exam -->
      <div class="bg-card border border-theme rounded-3xl p-5 space-y-4">
        <h4 class="font-black text-base"><i class="fa-solid fa-file-pen text-emerald-400 ml-1"></i> إضافة اختبار جديد</h4>
        <form onsubmit="addAdminExam(event)" class="space-y-3">
          <select id="ex-scope" class="sirb-input text-xs">${scopeOptions}</select>
          <div class="grid grid-cols-2 gap-2.5">
            <select id="ex-course" class="sirb-input text-xs">${courseOpts}</select>
            <select id="ex-kind" class="sirb-input text-xs">
              <option value="كويز">كويز</option>
              <option value="ميد">ميد</option>
              <option value="فاينل">فاينل</option>
            </select>
          </div>
          <input id="ex-title" type="text" required class="sirb-input text-xs" placeholder="عنوان الاختبار">
          <div class="grid grid-cols-2 gap-2.5">
            <div>
              <input id="ex-date" type="hidden" value="${defDate}">
              <button type="button" id="ex-date-btn" onclick="openDateTimePicker('ex-date','ex-date-btn',false,'تاريخ الاختبار')" class="sirb-input text-xs text-right flex items-center justify-between gap-1">
                <span class="truncate">${formatArabicDate(defDate)}</span>
                <i class="fa-regular fa-calendar text-emerald-400 shrink-0"></i>
              </button>
            </div>
            <input id="ex-time" type="text" value="10:00 ص" class="sirb-input text-xs" placeholder="الوقت (مثال: 10:00 ص)">
          </div>
          <input id="ex-hall" type="text" class="sirb-input text-xs" placeholder="القاعة / المدرج">
          <input id="ex-notes" type="text" class="sirb-input text-xs" placeholder="ملاحظات (اختياري)">
          <button type="submit" class="btn-primary w-full py-3 text-xs"><i class="fa-solid fa-plus"></i> إضافة الاختبار وإرسال إشعار</button>
        </form>
        <div class="space-y-2 pt-2 border-t border-theme max-h-52 overflow-y-auto">
          ${(shared.exams || []).filter((e) => canManageSection(e.section)).map((e) => `
            <div class="p-2.5 rounded-xl bg-soft border border-theme flex items-center justify-between gap-2 text-xs">
              <span class="font-bold truncate">${escapeHTML(e.courseCode)} — ${escapeHTML(e.title)} (${escapeHTML(e.section)})</span>
              <button onclick="deleteAdminExam('${e.id}')" class="w-7 h-7 rounded-lg bg-rose-500/15 text-rose-400 flex items-center justify-center shrink-0"><i class="fa-solid fa-trash text-[11px]"></i></button>
            </div>`).join("")}
        </div>
      </div>

      <!-- Add Assignment -->
      <div class="bg-card border border-theme rounded-3xl p-5 space-y-4">
        <h4 class="font-black text-base"><i class="fa-solid fa-clipboard-list text-rose-400 ml-1"></i> إضافة أسايمنت جديد</h4>
        <form onsubmit="addAdminAssignment(event)" class="space-y-3">
          <select id="as-scope" class="sirb-input text-xs">${scopeOptions}</select>
          <select id="as-course" class="sirb-input text-xs">${courseOpts}</select>
          <input id="as-title" type="text" required class="sirb-input text-xs" placeholder="عنوان الأسايمنت">
          <div>
            <input id="as-due" type="hidden" value="${defDT}">
            <button type="button" id="as-due-btn" onclick="openDateTimePicker('as-due','as-due-btn',true,'آخر موعد لتسليم الأسايمنت')" class="sirb-input text-xs text-right flex items-center justify-between gap-2">
              <span class="truncate">${formatArabicDate(defDT)}</span>
              <i class="fa-regular fa-calendar-check text-emerald-400 shrink-0"></i>
            </button>
          </div>
          <input id="as-notes" type="text" class="sirb-input text-xs" placeholder="ملاحظات التسليم (مثال: يُرفع PDF عبر البلاك بورد)">
          <button type="submit" class="btn-primary w-full py-3 text-xs"><i class="fa-solid fa-plus"></i> نشر الأسايمنت وإرسال إشعار</button>
        </form>
        <div class="space-y-2 pt-2 border-t border-theme max-h-52 overflow-y-auto">
          ${(shared.assignments || []).filter((a) => canManageSection(a.section)).map((a) => `
            <div class="p-2.5 rounded-xl bg-soft border border-theme flex items-center justify-between gap-2 text-xs">
              <span class="font-bold truncate">${escapeHTML(a.title)} (${escapeHTML(a.section)})</span>
              <button onclick="deleteAdminAssignment('${a.id}')" class="w-7 h-7 rounded-lg bg-rose-500/15 text-rose-400 flex items-center justify-center shrink-0"><i class="fa-solid fa-trash text-[11px]"></i></button>
            </div>`).join("")}
        </div>
      </div>
    </div>
  `;
}

function addAdminExam(ev) {
  ev.preventDefault();
  const section = document.getElementById("ex-scope").value;
  const courseCode = document.getElementById("ex-course").value;
  const kind = document.getElementById("ex-kind").value;
  const title = document.getElementById("ex-title").value.trim();
  const date = document.getElementById("ex-date").value;
  const time = document.getElementById("ex-time").value.trim();
  const hall = document.getElementById("ex-hall").value.trim() || "غير محدد";
  const notes = document.getElementById("ex-notes").value.trim();

  shared.exams.push({ id: genId("ex"), courseCode, kind, title, date, time, hall, section, notes });
  shared.userNotifications.unshift({
    id: genId("ntf"), targetUnid: "ALL", targetSection: section,
    title: `موعد ${kind} جديد (${courseCode})`, body: `${title} — ${formatArabicDate(date)} الساعة ${time}`,
    createdAt: Date.now(), readBy: []
  });
  persistShared(true);
  sendRealPushNotification({
    title: `اختبار ${kind} جديد — ${courseCode}`,
    message: `${title} • ${formatArabicDate(date)} (${time})`,
    targetType: section === "الكل" ? "all" : "section",
    targetValue: section
  });
  renderAppShell();
  showToast("تم نشر الاختبار وإرسال الإشعار للطلاب!", "success");
}

function deleteAdminExam(id) {
  shared.exams = (shared.exams || []).filter((e) => e.id !== id);
  persistShared(true);
  renderAppShell();
  showToast("تم حذف الاختبار", "info");
}

function addAdminAssignment(ev) {
  ev.preventDefault();
  const section = document.getElementById("as-scope").value;
  const courseCode = document.getElementById("as-course").value;
  const title = document.getElementById("as-title").value.trim();
  const due = document.getElementById("as-due").value;
  const notes = document.getElementById("as-notes").value.trim();

  shared.assignments.unshift({ id: genId("as"), courseCode, title, due, section, notes });
  shared.userNotifications.unshift({
    id: genId("ntf"), targetUnid: "ALL", targetSection: section,
    title: `أسايمنت جديد (${courseCode})`, body: `${title} — آخر موعد: ${formatArabicDate(due)}`,
    createdAt: Date.now(), readBy: []
  });
  persistShared(true);
  sendRealPushNotification({
    title: `أسايمنت جديد — ${courseCode}`,
    message: `${title} • الموعد النهائي: ${formatArabicDate(due)}`,
    targetType: section === "الكل" ? "all" : "section",
    targetValue: section
  });
  renderAppShell();
  showToast("تم نشر الأسايمنت وإرسال الإشعار!", "success");
}

function deleteAdminAssignment(id) {
  shared.assignments = (shared.assignments || []).filter((a) => a.id !== id);
  persistShared(true);
  renderAppShell();
  showToast("تم حذف الأسايمنت", "info");
}

// --- Tab 5: Schedules (Term Image + Weekly Schedule) ---
function getAdminSchedulesTabHTML() {
  const founder = isFounder();
  const scopeOptions = getAdminScopeOptionsHTML();
  const courseOpts = (shared.courses || []).map((c) => `<option value="${escapeHTML(c.code)}">${escapeHTML(c.code)} — ${escapeHTML(c.name)}</option>`).join("");

  return `
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <!-- Upload Term / Weekly Schedule Image -->
      <div class="bg-card border border-theme rounded-3xl p-5 space-y-4">
        <div>
          <h4 class="font-black text-base"><i class="fa-regular fa-image text-amber-400 ml-1"></i> صورة الجدول (الرئيسية والاختبارات)</h4>
          <p class="text-[11px] text-muted mt-0.5">تظهر مباشرة في الصفحة الرئيسية وصفحة الاختبارات ويمكن تغييرها أو حذفها في أي وقت.</p>
        </div>
        <form onsubmit="saveTermScheduleImage(event)" class="space-y-3">
          <select id="ts-scope" class="sirb-input text-xs">${scopeOptions}</select>
          <input id="ts-url" type="url" dir="ltr" class="sirb-input text-xs text-left" placeholder="رابط صورة مباشر (أو ارفع صورة من جهازك أدناه)">
          <label class="block p-4 rounded-2xl border-2 border-dashed border-theme hover:border-amber-400/60 bg-soft/60 text-center cursor-pointer transition">
            <input id="ts-file" type="file" accept="image/*" class="hidden" onchange="document.getElementById('ts-file-lbl').textContent = this.files[0] ? this.files[0].name : 'اضغط لاختيار صورة الجدول من جهازك'">
            <i class="fa-solid fa-image text-amber-400 text-xl mb-1"></i>
            <div id="ts-file-lbl" class="text-xs font-extrabold">اضغط لاختيار صورة الجدول من جهازك</div>
          </label>
          <button type="submit" class="btn-primary w-full py-3 text-xs"><i class="fa-solid fa-cloud-arrow-up"></i> حفظ صورة الجدول</button>
        </form>
        <div class="space-y-2.5 pt-2 border-t border-theme">
          ${Object.entries(shared.termSchedules || {}).filter(([sec]) => canManageSection(sec)).map(([sec, obj]) => `
            <div class="p-2.5 rounded-2xl bg-soft border border-theme flex items-center justify-between gap-2.5 text-xs">
              <div class="flex items-center gap-2.5 min-w-0">
                <img src="${escapeHTML(obj.imageUrl)}" onclick="openImageModal('${escapeHTML(obj.imageUrl)}','جدول ${escapeHTML(sec)}')" class="w-11 h-11 rounded-xl object-cover border border-theme cursor-pointer shrink-0">
                <span class="font-bold truncate">جدول — ${escapeHTML(sec)}</span>
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                <label class="px-2.5 py-1.5 rounded-lg bg-emerald-500/15 text-emerald-400 font-extrabold cursor-pointer hover:bg-emerald-500/25 transition">
                  <input type="file" accept="image/*" class="hidden" onchange="quickUploadScheduleImage(event, '${escapeHTML(sec)}')">
                  تغيير
                </label>
                <button onclick="deleteTermSchedule('${escapeHTML(sec)}')" class="px-2.5 py-1.5 rounded-lg bg-rose-500/15 text-rose-400 hover:bg-rose-500 hover:text-white font-extrabold transition">حذف</button>
              </div>
            </div>`).join("") || '<div class="text-xs text-muted text-center py-2">لا توجد صور جداول مرفوعة بعد</div>'}
        </div>
      </div>

      <!-- Weekly Schedule Manager -->
      <div class="bg-card border border-theme rounded-3xl p-5 space-y-4">
        <h4 class="font-black text-base"><i class="fa-regular fa-calendar-days text-sky-400 ml-1"></i> إدارة الجدول الأسبوعي</h4>
        <form onsubmit="addWeeklyLecture(event)" class="space-y-3">
          <div class="grid grid-cols-2 gap-2.5">
            <select id="ws-scope" class="sirb-input text-xs">${scopeOptions}</select>
            <select id="ws-day" class="sirb-input text-xs">${WEEK_DAYS.map((d) => `<option value="${d}">${d}</option>`).join("")}</select>
          </div>
          <select id="ws-course" class="sirb-input text-xs">${courseOpts}</select>
          <input id="ws-title" type="text" required class="sirb-input text-xs" placeholder="اسم المحاضرة / العملي">
          <div class="grid grid-cols-3 gap-2">
            <input id="ws-start" type="text" required value="08:00 ص" class="sirb-input text-xs" placeholder="من">
            <input id="ws-end" type="text" required value="09:50 ص" class="sirb-input text-xs" placeholder="إلى">
            <input id="ws-room" type="text" class="sirb-input text-xs" placeholder="القاعة">
          </div>
          <button type="submit" class="btn-primary w-full py-3 text-xs"><i class="fa-solid fa-plus"></i> إضافة للجدول الأسبوعي</button>
        </form>
        <div class="space-y-2 pt-2 border-t border-theme max-h-52 overflow-y-auto">
          ${(shared.weeklySchedule || []).filter((w) => canManageSection(w.section)).map((w) => `
            <div class="p-2.5 rounded-xl bg-soft border border-theme flex items-center justify-between gap-2 text-xs">
              <span class="truncate"><b>${w.day}</b> • ${escapeHTML(w.courseCode)} — ${escapeHTML(w.title)} (${escapeHTML(w.section)})</span>
              <button onclick="deleteWeeklyLecture('${w.id}')" class="w-7 h-7 rounded-lg bg-rose-500/15 text-rose-400 flex items-center justify-center shrink-0"><i class="fa-solid fa-trash text-[11px]"></i></button>
            </div>`).join("")}
        </div>
      </div>
    </div>
  `;
}

async function saveTermScheduleImage(ev) {
  ev.preventDefault();
  const section = document.getElementById("ts-scope").value;
  let imageUrl = document.getElementById("ts-url").value.trim();
  const file = document.getElementById("ts-file")?.files?.[0];
  if (file) {
    const up = await uploadFileToCloud(file, "term_schedules");
    if (up && up.url && up.url !== "#") imageUrl = up.url;
  }
  if (!imageUrl) { showToast("اختر صورة أو أدخل رابط الصورة أولاً", "error"); return; }
  if (!shared.termSchedules) shared.termSchedules = {};
  shared.termSchedules[section] = { imageUrl, updatedAt: Date.now(), updatedBy: ui.currentUser.name };
  persistShared(true);
  renderAppShell();
  showToast(`تم تحديث صورة الجدول لـ ${section} وستظهر الآن في الرئيسية والاختبارات!`, "success");
}

async function quickUploadScheduleImage(ev, section) {
  const file = ev && ev.target && ev.target.files && ev.target.files[0];
  if (!file) return;
  const up = await uploadFileToCloud(file, "term_schedules");
  if (!up || !up.url || up.url === "#") return;
  if (!shared.termSchedules) shared.termSchedules = {};
  shared.termSchedules[section] = { imageUrl: up.url, updatedAt: Date.now(), updatedBy: ui.currentUser.name };
  persistShared(true);
  renderAppShell();
  showToast(`تم تحديث صورة الجدول (${section}) بنجاح!`, "success");
}

function deleteTermSchedule(sec) {
  if (!confirm(`هل أنت متأكد من حذف صورة الجدول (${sec})؟`)) return;
  if (shared.termSchedules) delete shared.termSchedules[sec];
  persistShared(true);
  renderAppShell();
  showToast("تم حذف صورة الجدول بنجاح", "info");
}

function addWeeklyLecture(ev) {
  ev.preventDefault();
  shared.weeklySchedule.push({
    id: genId("ws"),
    section: document.getElementById("ws-scope").value,
    day: document.getElementById("ws-day").value,
    courseCode: document.getElementById("ws-course").value,
    title: document.getElementById("ws-title").value.trim(),
    startTime: document.getElementById("ws-start").value.trim(),
    endTime: document.getElementById("ws-end").value.trim(),
    room: document.getElementById("ws-room").value.trim() || "غير محدد"
  });
  persistShared(true);
  renderCurrentPage();
  showToast("تمت إضافة المحاضرة للجدول الأسبوعي", "success");
}

function deleteWeeklyLecture(id) {
  shared.weeklySchedule = (shared.weeklySchedule || []).filter((w) => w.id !== id);
  persistShared(true);
  renderCurrentPage();
}

// --- Tab 6: Urgent Announcements + Real Push & Polls ---
function getAdminCommsTabHTML() {
  const founder = isFounder();
  const scopeOptions = getAdminScopeOptionsHTML();

  return `
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <!-- Broadcast Urgent Push Announcement -->
      <div class="bg-card border border-theme rounded-3xl p-5 space-y-4">
        <h4 class="font-black text-base"><i class="fa-solid fa-bullhorn text-amber-400 ml-1"></i> بث تنبيه عاجل + إشعار حقيقي للجوال</h4>
        <form onsubmit="broadcastUrgentAnnouncement(event)" class="space-y-3">
          <select id="ann-scope" class="sirb-input text-xs">${scopeOptions}</select>
          <textarea id="ann-text" rows="3" required class="sirb-input text-xs" placeholder="اكتب نص التنبيه العاجل (سيظهر أعلى المنصة ويُرسل كإشعار فوري لجوالات الطلاب)..."></textarea>
          <button type="submit" class="btn-accent w-full py-3 text-xs"><i class="fa-solid fa-paper-plane"></i> بث التنبيه العاجل الآن</button>
        </form>
        <div class="space-y-2 pt-2 border-t border-theme max-h-48 overflow-y-auto">
          ${(shared.urgentAnnouncements || []).map((a) => `
            <div class="p-2.5 rounded-xl bg-soft border border-theme flex items-center justify-between gap-2 text-xs">
              <span class="truncate"><b>[${escapeHTML(a.section)}]</b> ${escapeHTML(a.text)}</span>
              <button onclick="deleteAnnouncement('${a.id}')" class="w-7 h-7 rounded-lg bg-rose-500/15 text-rose-400 flex items-center justify-center shrink-0"><i class="fa-solid fa-trash text-[11px]"></i></button>
            </div>`).join("")}
        </div>
      </div>

      <!-- Create & Manage Polls -->
      <div class="bg-card border border-theme rounded-3xl p-5 space-y-4">
        <h4 class="font-black text-base"><i class="fa-solid fa-square-poll-vertical text-sky-400 ml-1"></i> إنشاء تصويت جديد</h4>
        <form onsubmit="createAdminPoll(event)" class="space-y-3">
          <select id="pl-scope" class="sirb-input text-xs">${scopeOptions}</select>
          <input id="pl-q" type="text" required class="sirb-input text-xs" placeholder="سؤال التصويت...">
          <textarea id="pl-opts" rows="3" required class="sirb-input text-xs" placeholder="اكتب كل خيار في سطر مستقل (خيارين على الأقل)"></textarea>
          <button type="submit" class="btn-primary w-full py-3 text-xs"><i class="fa-solid fa-plus"></i> نشر التصويت وإرسال إشعار</button>
        </form>
        <div class="space-y-2 pt-2 border-t border-theme max-h-48 overflow-y-auto">
          ${(shared.polls || []).map((p) => `
            <div class="p-2.5 rounded-xl bg-soft border border-theme flex items-center justify-between gap-2 text-xs">
              <span class="truncate font-bold">${escapeHTML(p.question)}</span>
              <div class="flex gap-1.5 shrink-0">
                <button onclick="togglePollActive('${p.id}')" class="px-2 py-1 rounded-lg ${p.active ? "bg-amber-500/15 text-amber-400" : "bg-emerald-500/15 text-emerald-400"} font-bold">${p.active ? "إغلاق" : "فتح"}</button>
                <button onclick="deleteAdminPoll('${p.id}')" class="w-7 h-7 rounded-lg bg-rose-500/15 text-rose-400 flex items-center justify-center"><i class="fa-solid fa-trash text-[11px]"></i></button>
              </div>
            </div>`).join("")}
        </div>
      </div>
    </div>
  `;
}

async function broadcastUrgentAnnouncement(ev) {
  ev.preventDefault();
  const section = document.getElementById("ann-scope").value;
  const text = document.getElementById("ann-text").value.trim();
  shared.urgentAnnouncements.unshift({ id: genId("an"), text, section, createdAt: Date.now(), by: ui.currentUser.name });
  shared.userNotifications.unshift({
    id: genId("ntf"), targetUnid: "ALL", targetSection: section,
    title: "تنبيه عاجل من الإدارة", body: text, createdAt: Date.now(), readBy: []
  });
  addSecurityLog("بث تنبيه عاجل", ui.currentUser.name, `[${section}] ${text}`);
  persistShared(true);
  const pushRes = await sendRealPushNotification({
    title: `تنبيه عاجل — ${BATCH_NAME}`,
    message: text,
    targetType: section === "الكل" ? "all" : "section",
    targetValue: section
  });
  renderAppShell();
  showToast(pushRes.ok ? "تم بث التنبيه وإرسال إشعار فوري للجوالات!" : "تم بث التنبيه العاجل داخل المنصة!", "success");
}

function deleteAnnouncement(id) {
  shared.urgentAnnouncements = (shared.urgentAnnouncements || []).filter((a) => a.id !== id);
  persistShared(true);
  renderAppShell();
}

function createAdminPoll(ev) {
  ev.preventDefault();
  const section = document.getElementById("pl-scope").value;
  const question = document.getElementById("pl-q").value.trim();
  const lines = document.getElementById("pl-opts").value.split("\n").map((s) => s.trim()).filter(Boolean);
  if (lines.length < 2) { showToast("أدخل خيارين على الأقل في أسطر منفصلة", "error"); return; }
  shared.polls.unshift({
    id: genId("pl"), question, section, active: true, createdAt: Date.now(),
    options: lines.map((txt) => ({ id: genId("op"), text: txt, votes: [] }))
  });
  persistShared(true);
  sendRealPushNotification({
    title: "تصويت جديد في منصة سرب",
    message: question,
    targetType: section === "الكل" ? "all" : "section",
    targetValue: section
  });
  renderAppShell();
  showToast("تم نشر التصويت بنجاح!", "success");
}

function togglePollActive(id) {
  const p = (shared.polls || []).find((x) => x.id === id);
  if (p) p.active = !p.active;
  persistShared(true);
  renderCurrentPage();
}
function deleteAdminPoll(id) {
  shared.polls = (shared.polls || []).filter((x) => x.id !== id);
  persistShared(true);
  renderCurrentPage();
}

// --- Tab 7: Section Leaders Management (Founders Only) ---
function getAdminLeadersTabHTML() {
  const founder = isFounder();
  const secs = getManageableSections();
  const visibleLeaders = (shared.leaders || []).filter((l) => {
    if (founder) return true;
    if (isHeadBoys()) return l.role !== "head_girls" && (l.role === "head_boys" || SECTIONS_BOYS.includes(l.section));
    if (isHeadGirls()) return l.role !== "head_boys" && (l.role === "head_girls" || SECTIONS_GIRLS.includes(l.section));
    return false;
  });

  const roleLabel = (r) => r === "head_boys" ? "هيد ليدر أولاد" : r === "head_girls" ? "هيد ليدر بنات" : "ليدر شعبة";

  return `
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div class="lg:col-span-5 bg-card border border-theme rounded-3xl p-5 space-y-4">
        <h4 class="font-black text-base"><i class="fa-solid fa-user-shield text-emerald-400 ml-1"></i> تعيين ليدر / هيد ليدر جديد</h4>
        <p class="text-[11px] text-muted leading-6">
          ${founder
            ? "يمكنك تعيين ليدر شعبة أو هيد ليدر (أولاد / بنات). هيد ليدر الأولاد يرى شعب الأولاد فقط وهيد ليدر البنات ترى شعب البنات فقط، ولا يمكن لأي منهم طرد المؤسسين."
            : "يمكنك تعيين ليدرات لشعب فئتك فقط دون الوصول للفئة الأخرى."}
        </p>
        <form onsubmit="addSectionLeader(event)" class="space-y-3">
          <input id="ld-name" type="text" required class="sirb-input text-xs" placeholder="اسم الليدر">
          <input id="ld-email" type="email" required dir="ltr" class="sirb-input text-xs text-left" placeholder="البريد الجامعي (s445...@uqu.edu.sa)">
          <input id="ld-unid" type="text" inputmode="numeric" required dir="ltr" class="sirb-input text-xs text-left" placeholder="الرقم الجامعي">
          ${founder ? `
            <select id="ld-role" onchange="const s=document.getElementById('ld-sec');if(s)s.classList.toggle('hidden',this.value!=='leader')" class="sirb-input text-xs">
              <option value="leader">ليدر شعبة محددة</option>
              <option value="head_boys">هيد ليدر أولاد (جميع شعب الأولاد فقط)</option>
              <option value="head_girls">هيد ليدر بنات (جميع شعب البنات فقط)</option>
            </select>` : '<input id="ld-role" type="hidden" value="leader">'}
          <select id="ld-sec" class="sirb-input text-xs">
            ${secs.map((s) => `<option value="${s}">${s}</option>`).join("")}
          </select>
          <button type="submit" class="btn-primary w-full py-3 text-xs"><i class="fa-solid fa-plus"></i> اعتماد الصلاحية</button>
        </form>
      </div>

      <div class="lg:col-span-7 bg-card border border-theme rounded-3xl p-5 space-y-3">
        <h4 class="font-black text-base">فريق الإشراف المعتمد (${visibleLeaders.length})</h4>
        ${!visibleLeaders.length ? '<div class="p-6 text-center text-xs text-muted bg-soft/60 rounded-2xl">لم يتم تعيين ليدرات بعد</div>' : visibleLeaders.map((l) => {
          const r = l.role || "leader";
          const canRemove = founder || (r === "leader" && canManageSection(l.section));
          return `
          <div class="p-3.5 rounded-2xl bg-soft border border-theme flex items-center justify-between gap-3">
            <div>
              <div class="font-black text-sm">
                ${escapeHTML(l.name)}
                <span class="px-2 py-0.5 rounded-lg ${r === "leader" ? "bg-emerald-500/15 text-emerald-400" : "bg-amber-500/15 text-amber-400"} text-[10px] mr-1">${roleLabel(r)}${r === "leader" ? " • " + escapeHTML(l.section) : ""}</span>
              </div>
              <div class="text-[11px] text-muted" dir="ltr">${escapeHTML(l.unid)} • ${escapeHTML(l.email)}</div>
            </div>
            ${canRemove ? `<button onclick="removeSectionLeader('${escapeHTML(l.unid)}')" class="px-3 py-1.5 rounded-xl bg-rose-500/15 text-rose-400 text-xs font-extrabold hover:bg-rose-500 hover:text-white transition">إعفاء</button>` : '<span class="text-[10px] text-muted font-bold">محمي</span>'}
          </div>`;
        }).join("")}
      </div>
    </div>
  `;
}

function addSectionLeader(ev) {
  ev.preventDefault();
  const name = document.getElementById("ld-name").value.trim();
  const email = document.getElementById("ld-email").value.trim().toLowerCase();
  const unid = document.getElementById("ld-unid").value.trim();
  if (isFounderUnid(unid)) {
    showToast("هذا الرقم يخص أحد المؤسسين ولا يمكن تعديل صلاحياته!", "error");
    return;
  }
  const role = isFounder() ? (document.getElementById("ld-role")?.value || "leader") : "leader";
  let section = document.getElementById("ld-sec")?.value || getManageableSections()[0];
  if (role === "head_boys") section = "جميع شعب الأولاد";
  else if (role === "head_girls") section = "جميع شعب البنات";
  else if (!canManageSection(section)) {
    showToast("لا تملك صلاحية التعيين على هذه الشعبة", "error");
    return;
  }
  shared.leaders = (shared.leaders || []).filter((l) => String(l.unid) !== unid);
  shared.leaders.push({ name, email, unid, section, role });
  addSecurityLog("تعيين مشرف", ui.currentUser.name, `${name} (${unid}) — ${role} (${section})`);
  persistShared(true);
  renderCurrentPage();
  showToast(`تم اعتماد ${name} بنجاح!`, "success");
}

function removeSectionLeader(unid) {
  if (isFounderUnid(unid)) {
    showToast("لا يمكن إعفاء أو طرد أحد المؤسسين!", "error");
    return;
  }
  const target = (shared.leaders || []).find((l) => String(l.unid) === String(unid));
  if (!target) return;
  if (!isFounder() && ((target.role && target.role !== "leader") || !canManageSection(target.section))) {
    showToast("لا تملك صلاحية إعفاء هذا المشرف", "error");
    return;
  }
  if (!confirm("إعفاء هذا المشرف من الصلاحيات الإدارية؟")) return;
  shared.leaders = (shared.leaders || []).filter((l) => String(l.unid) !== String(unid));
  addSecurityLog("إعفاء مشرف", ui.currentUser.name, `الرقم الجامعي: ${unid}`);
  persistShared(true);
  renderCurrentPage();
  showToast("تم إعفاء المشرف", "info");
}

// --- Tab 8: Security Audit Log & Live Cloud / Push Status (Founders Only) ---
function getAdminCloudSecurityTabHTML() {
  return `
    <div class="space-y-5">
      <!-- Cloud & Real Push Live Status -->
      <div class="bg-card border border-theme rounded-3xl p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4 class="font-black text-base"><i class="fa-solid fa-cloud text-sky-400 ml-1"></i> حالة الربط السحابي والإشعارات الحقيقية (Cloudflare + Firebase + R2 + OneSignal)</h4>
            <p class="text-[11px] text-muted mt-0.5">يُقرأ الإعداد تلقائياً من Variables and Secrets في Cloudflare Workers، مع تفعيل المصادقة الصامتة (Anonymous Auth) لحماية قاعدة البيانات.</p>
          </div>
          <button onclick="sendTestRealPush()" class="btn-accent text-xs py-2.5 px-4">
            <i class="fa-solid fa-bell-concierge"></i> إرسال إشعار حقيقي تجريبي الآن
          </button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div class="p-4 rounded-2xl bg-soft border border-theme">
            <div class="text-xs font-extrabold text-muted">قاعدة البيانات (Firebase Firestore)</div>
            <div class="mt-1.5 font-black text-sm ${cloud.hasFirebase ? "text-emerald-400" : "text-amber-400"}">
              <i class="fa-solid ${cloud.hasFirebase ? "fa-circle-check" : "fa-circle-pause"} ml-1"></i>
              ${cloud.hasFirebase ? "متصل ومتزامن لحظياً" : "وضع محلي (أضف مفاتيح Firebase في Cloudflare)"}
            </div>
          </div>
          <div class="p-4 rounded-2xl bg-soft border border-theme">
            <div class="text-xs font-extrabold text-muted">تخزين الملفات (Cloudflare R2 / Firebase)</div>
            <div class="mt-1.5 font-black text-sm ${(cloud.hasR2 || cloud.hasStorage) ? "text-emerald-400" : "text-amber-400"}">
              <i class="fa-solid ${(cloud.hasR2 || cloud.hasStorage) ? "fa-circle-check" : "fa-circle-pause"} ml-1"></i>
              ${cloud.hasR2 ? "مفعّل على Cloudflare R2 (رفع مباشر)" : cloud.hasStorage ? "مفعّل عبر Firebase Storage" : "وضع محلي (يستخدم روابط Drive / DataURL)"}
            </div>
          </div>
          <div class="p-4 rounded-2xl bg-soft border border-theme">
            <div class="text-xs font-extrabold text-muted">إشعارات الجوال (OneSignal Push)</div>
            <div class="mt-1.5 font-black text-sm ${cloud.hasOneSignal && cloud.hasPushSecret ? "text-emerald-400" : "text-amber-400"}">
              <i class="fa-solid ${cloud.hasOneSignal && cloud.hasPushSecret ? "fa-circle-check" : "fa-circle-pause"} ml-1"></i>
              ${cloud.hasOneSignal && cloud.hasPushSecret ? "مفعّل بالكامل وجاهز للإرسال" : "أضف ONESIGNAL_APP_ID و REST API KEY في Cloudflare"}
            </div>
          </div>
        </div>
      </div>

      <!-- Security Audit Log -->
      <div class="bg-card border border-theme rounded-3xl p-5 space-y-3">
        <div class="flex items-center justify-between">
          <h4 class="font-black text-base"><i class="fa-solid fa-shield-halved text-emerald-400 ml-1"></i> سجل الأمان والعمليات (${(shared.securityLogs || []).length})</h4>
          <button onclick="clearSecurityLogs()" class="px-3 py-1.5 rounded-xl bg-rose-500/15 text-rose-400 text-xs font-extrabold">مسح السجل</button>
        </div>
        <div class="space-y-2 max-h-80 overflow-y-auto">
          ${(shared.securityLogs || []).map((log) => `
            <div class="p-3 rounded-2xl bg-soft border border-theme flex flex-wrap items-center justify-between gap-2 text-xs">
              <div>
                <span class="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-400 text-[10px] font-black ml-1">${escapeHTML(log.type)}</span>
                <b>${escapeHTML(log.actor)}</b> — <span class="text-muted">${escapeHTML(log.details)}</span>
              </div>
              <span class="text-[10px] text-muted">${escapeHTML(log.time)}</span>
            </div>`).join("") || '<div class="p-6 text-center text-xs text-muted">السجل فارغ</div>'}
        </div>
      </div>
    </div>
  `;
}

async function sendTestRealPush() {
  const res = await sendRealPushNotification({
    title: "اختبار إشعارات سرب 45 ✅",
    message: "مبروك! نظام الإشعارات الحقيقية يعمل بنجاح على جوالات طلاب دفعة التمريض 45.",
    targetType: "all"
  });
  if (res.ok) showToast("تم إرسال الإشعار الحقيقي عبر OneSignal بنجاح!", "success");
  else showToast("تمت المحاكاة محلياً — تأكد من إضافة مفاتيح OneSignal في Cloudflare", "info");
}

function clearSecurityLogs() {
  if (!confirm("مسح سجل الأمان؟")) return;
  shared.securityLogs = [];
  persistShared(true);
  renderCurrentPage();
}

// ============================================================================
// 18. CUSTOM MODERN ARABIC DATE & TIME PICKER
// ============================================================================
const AR_MONTHS = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];

function openDateTimePicker(inputId, btnId, includeTime, title, allowClear) {
  const input = document.getElementById(inputId);
  const raw = (input && input.value) || (includeTime ? todayISO() + "T23:59" : todayISO());
  const datePart = raw.split("T")[0].split("-");
  let y = parseInt(datePart[0], 10) || new Date().getFullYear();
  let m = (parseInt(datePart[1], 10) || (new Date().getMonth() + 1)) - 1;
  let d = parseInt(datePart[2], 10) || new Date().getDate();

  let hr = 11, mn = 59, ap = "PM";
  if (includeTime && raw.includes("T")) {
    const [hh, mm] = raw.split("T")[1].slice(0, 5).split(":").map(Number);
    ap = hh >= 12 ? "PM" : "AM";
    hr = (hh % 12) || 12;
    mn = isNaN(mm) ? 0 : mm;
  }

  ui.dtp = { targetInputId: inputId, displayBtnId: btnId, includeTime, year: y, month: m, day: d, hour: hr, min: mn, ampm: ap };
  document.getElementById("dtp-title").textContent = title || "اختيار التاريخ";
  document.getElementById("dtp-time-section").classList.toggle("hidden", !includeTime);

  // Populate hour & min selects
  const hSel = document.getElementById("dtp-hour");
  const mSel = document.getElementById("dtp-min");
  hSel.innerHTML = Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}">${i + 1}</option>`).join("");
  mSel.innerHTML = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 59].map((v) => `<option value="${v}">${String(v).padStart(2, "0")}</option>`).join("");
  hSel.value = String(hr);
  mSel.value = [0,5,10,15,20,25,30,35,40,45,50,55,59].includes(mn) ? String(mn) : "0";
  document.getElementById("dtp-ampm").value = ap;

  const clrBtn = document.getElementById("dtp-clear-btn");
  if (clrBtn) clrBtn.classList.toggle("hidden", !allowClear);
  renderDtpCalendar();
  openModal("dtp-modal");
}

function dtpClear() {
  const { targetInputId, displayBtnId } = ui.dtp;
  const inp = document.getElementById(targetInputId);
  if (inp) inp.value = "";
  const btn = document.getElementById(displayBtnId);
  if (btn) {
    const sp = btn.querySelector("span");
    if (sp) sp.textContent = "اختر التاريخ (اختياري)";
  }
  closeModal("dtp-modal");
}

function renderDtpCalendar() {
  const { year, month, day } = ui.dtp;
  document.getElementById("dtp-month-label").textContent = `${AR_MONTHS[month]} ${year}`;
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  let html = "";
  for (let i = 0; i < firstDay; i++) html += "<div></div>";
  for (let d = 1; d <= daysInMonth; d++) {
    const sel = d === day;
    html += `<button type="button" onclick="ui.dtp.day=${d};renderDtpCalendar()" class="h-9 rounded-xl text-xs font-extrabold transition ${sel ? "bg-emerald-500 text-slate-950 shadow-md" : "hover:bg-soft"}">${d}</button>`;
  }
  document.getElementById("dtp-days-grid").innerHTML = html;
}

function dtpShiftMonth(delta) {
  ui.dtp.month += delta;
  if (ui.dtp.month < 0) { ui.dtp.month = 11; ui.dtp.year--; }
  if (ui.dtp.month > 11) { ui.dtp.month = 0; ui.dtp.year++; }
  const maxD = new Date(ui.dtp.year, ui.dtp.month + 1, 0).getDate();
  if (ui.dtp.day > maxD) ui.dtp.day = maxD;
  renderDtpCalendar();
}

function dtpQuickOffset(days) {
  const d = new Date(Date.now() + days * 86400000);
  ui.dtp.year = d.getFullYear();
  ui.dtp.month = d.getMonth();
  ui.dtp.day = d.getDate();
  renderDtpCalendar();
}

function dtpConfirm() {
  const { targetInputId, displayBtnId, includeTime, year, month, day } = ui.dtp;
  let val = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  if (includeTime) {
    let h = parseInt(document.getElementById("dtp-hour").value, 10) || 12;
    const m = parseInt(document.getElementById("dtp-min").value, 10) || 0;
    const ap = document.getElementById("dtp-ampm").value;
    if (ap === "PM" && h < 12) h += 12;
    if (ap === "AM" && h === 12) h = 0;
    val += `T${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  }
  const inp = document.getElementById(targetInputId);
  if (inp) inp.value = val;
  const btn = document.getElementById(displayBtnId);
  if (btn) {
    const sp = btn.querySelector("span");
    if (sp) sp.textContent = formatArabicDate(val);
  }
  closeModal("dtp-modal");
}

// ============================================================================
// 19. THEME, MODALS, TOASTS, COUNTDOWNS & BOOTSTRAP
// ============================================================================
function applyTheme(theme) {
  ui.theme = theme === "light" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", ui.theme);
  SafeStorage.set("sirb_theme_pref", ui.theme);
  const daySVG = `<svg viewBox="0 0 24 24" class="w-full h-full text-amber-300 transition-transform duration-300" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4" fill="currentColor" fill-opacity=".22"/><path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/></svg>`;
  const nightSVG = `<svg viewBox="0 0 24 24" class="w-full h-full text-sky-700 transition-transform duration-300" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.2 14.4A8.5 8.5 0 0 1 9.6 3.8a8.5 8.5 0 1 0 10.6 10.6Z" fill="currentColor" fill-opacity=".18"/><path d="M17.5 4.5v2M16.5 5.5h2"/></svg>`;
  document.querySelectorAll(".theme-toggle-icon").forEach((ic) => {
    ic.innerHTML = ui.theme === "dark" ? daySVG : nightSVG;
    ic.style.transform = ui.theme === "dark" ? "rotate(0deg)" : "rotate(-12deg)";
  });
}

function toggleTheme() {
  applyTheme(ui.theme === "dark" ? "light" : "dark");
}

function toggleMobileSidebar() {
  const sb = document.getElementById("sidebar");
  const bd = document.getElementById("sidebar-backdrop");
  if (!sb || !bd) return;
  const closed = sb.classList.contains("translate-x-full");
  sb.classList.toggle("translate-x-full", !closed);
  bd.classList.toggle("hidden", !closed);
}

function toggleNotificationsDropdown() {
  const dd = document.getElementById("notifications-dropdown");
  if (!dd) return;
  const opening = dd.classList.contains("hidden");
  dd.classList.toggle("hidden");
  if (opening && ui.currentUser) {
    const unid = String(ui.currentUser.unid);
    let changed = false;
    (shared.userNotifications || []).forEach((n) => {
      if (!Array.isArray(n.readBy)) n.readBy = [];
      if (!n.readBy.includes(unid)) { n.readBy.push(unid); changed = true; }
    });
    if (changed) { persistShared(true); renderNotifications(); }
  }
}

function openModal(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.remove("hidden");
  el.classList.add("flex");
  const inner = el.firstElementChild;
  if (inner) {
    inner.classList.remove("sb-modal-pop");
    void inner.offsetWidth;
    inner.classList.add("sb-modal-pop");
  }
}

function closeModal(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.add("hidden");
  el.classList.remove("flex");
}

function openImageModal(src, title) {
  document.getElementById("img-modal-src").src = src;
  document.getElementById("img-modal-title").textContent = title || "جدول الترم";
  document.getElementById("img-modal-dl").href = src;
  openModal("image-modal");
}

function showToast(msg, type) {
  const cont = document.getElementById("toast-container");
  if (!cont) return;
  const colors = {
    success: "bg-emerald-600 text-white",
    error: "bg-rose-600 text-white",
    info: "bg-slate-800 text-white border border-white/15"
  };
  const el = document.createElement("div");
  el.className = `pointer-events-auto px-4 py-3 rounded-2xl shadow-2xl text-xs font-extrabold flex items-center gap-2 transition duration-200 ${colors[type] || colors.info}`;
  el.innerHTML = `<i class="fa-solid ${type === "error" ? "fa-circle-exclamation" : "fa-circle-check"}"></i><span>${escapeHTML(msg)}</span>`;
  cont.appendChild(el);
  setTimeout(() => { el.style.opacity = "0"; setTimeout(() => el.remove(), 250); }, 3200);
}

function showMobilePushNotification(title, body) {
  const cont = document.getElementById("mobile-push-container");
  if (!cont) return;
  const el = document.createElement("div");
  el.className = "pointer-events-auto bg-slate-900/95 text-white border border-emerald-500/40 rounded-2xl p-3.5 shadow-2xl backdrop-blur-md flex items-start gap-3 transition duration-300";
  el.innerHTML = `
    <div class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style="background:#0f1a2c;">
      <i class="fa-solid fa-bell text-amber-400 text-sm"></i>
    </div>
    <div class="min-w-0 flex-1">
      <div class="flex items-center justify-between gap-2">
        <span class="font-black text-xs truncate">${escapeHTML(title)}</span>
        <span class="text-[10px] text-emerald-400 font-bold shrink-0">الآن</span>
      </div>
      <p class="text-[11px] text-slate-300 mt-0.5 leading-5">${escapeHTML(body)}</p>
    </div>`;
  cont.appendChild(el);
  setTimeout(() => { el.style.opacity = "0"; setTimeout(() => el.remove(), 300); }, 4500);
}

function tickLiveCountdowns() {
  document.querySelectorAll("[data-countdown]").forEach((el) => {
    const cd = formatCountdown(el.getAttribute("data-countdown"));
    el.textContent = cd.text;
  });
  document.querySelectorAll("[data-flip-countdown]").forEach((box) => {
    const iso = box.getAttribute("data-flip-countdown");
    if (!iso) return;
    const target = new Date(iso.includes("T") ? iso : iso + "T23:59:59").getTime();
    const diff = Math.max(0, target - Date.now());
    const pad = (n) => String(n).padStart(2, "0");
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    const set = (k, v) => { const el = box.querySelector(`[data-fc="${k}"]`); if (el) el.textContent = pad(v); };
    set("d", d); set("h", h); set("m", m); set("s", s);
  });
}

window.addEventListener("click", (e) => {
  const dd = document.getElementById("notifications-dropdown");
  if (dd && !dd.classList.contains("hidden") && !e.target.closest("#notifications-dropdown") && !e.target.closest('[aria-label="التنبيهات"]')) {
    dd.classList.add("hidden");
  }
  ui.lastActivity = Date.now();
});

window.addEventListener("DOMContentLoaded", async () => {
  const savedTheme = SafeStorage.get("sirb_theme_pref") || "dark";
  applyTheme(savedTheme);
  loadLocal();
  renderAppShell();
  await bootCloudServices();
  setTimeout(checkAutoReminders, 2500);

  let reminderTick = 0;
  setInterval(() => {
    tickLiveCountdowns();
    handleIncomingSync();
    reminderTick++;
    if (reminderTick >= 30) {
      reminderTick = 0;
      checkAutoReminders();
    }
    if (ui.currentUser && Date.now() - ui.lastActivity > 30 * 60 * 1000) {
      showToast("تم تسجيل الخروج تلقائياً لعدم النشاط لمدة 30 دقيقة", "info");
      logoutUser();
    }
  }, 1000);
});
