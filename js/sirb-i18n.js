// ============================================================================
// SIRB bilingual interface (العربية / English).
// Arabic stays the source language of the page. When English is chosen, interface text is
// translated in place from one central dictionary (SP_I18N_DICT, i18n_dict.js) plus a short
// list of patterns for text that carries numbers, dates or names. Only strings found in the
// dictionary or matching a pattern change, so course names, file names, student names,
// announcements and every other piece of user content keep their original language.
// The choice is stored per device and in the student's progress record.
// ============================================================================
const SP_LANG_KEY = "sirb_lang";
const spI18n = { lang: "ar", cache: new Map(), obs: null, busy: false, orig: new WeakMap() };
function spLang() { return spI18n.lang; }
function spDateLoc() { return spI18n.lang === "en" ? "en-GB" : "ar-SA-u-ca-gregory-nu-latn"; }

const SP_MONTHS = { "يناير": "January", "فبراير": "February", "مارس": "March", "أبريل": "April", "إبريل": "April", "مايو": "May", "يونيو": "June", "يوليو": "July", "أغسطس": "August", "سبتمبر": "September", "أكتوبر": "October", "نوفمبر": "November", "ديسمبر": "December" };
const SP_HMONTHS = { "محرم": "Muharram", "صفر": "Safar", "ربيع الأول": "Rabi I", "ربيع الآخر": "Rabi II", "ربيع الثاني": "Rabi II", "جمادى الأولى": "Jumada I", "جمادى الآخرة": "Jumada II", "جمادى الثانية": "Jumada II", "رجب": "Rajab", "شعبان": "Sha'ban", "رمضان": "Ramadan", "شوال": "Shawwal", "ذو القعدة": "Dhu al-Qadah", "ذو الحجة": "Dhu al-Hijjah" };
const SP_UNITS = [
  [/^د$|^دقيقة$|^دقائق$/, "min"], [/^س$/, "h"], [/^ساعة$|^ساعات$/, "hours"], [/^يوم$|^أيام$/, "days"], [/^جلسة$|^جلسات$/, "sessions"],
  [/^سؤال$|^أسئلة$/, "questions"], [/^نقطة$|^نقاط$/, "points"], [/^طالب$|^طلاب$/, "students"], [/^صوت$|^أصوات$/, "votes"], [/^زيارة$/, "visits"],
  [/^مهمة$|^مهام$/, "tasks"], [/^مقرر$|^مقررات$/, "courses"], [/^محتوى$/, "items"], [/^شجرة$/, "trees"], [/^بطاقة$|^بطاقات$/, "cards"], [/^ملف$|^ملفات$/, "files"]
];
const spIso = (s) => /[؀-ۿ]/.test(s) ? "\u2068" + s + "\u2069" : s;   // keep Arabic names in their own direction inside English text
const t_ = (s) => spTr(s) || spIso(s);   // translate a captured piece if we can, else keep it (isolated)
const SP_PATTERNS = [
  [/^(\d+)س (\d+)د$/, (m) => `${m[1]}h ${m[2]}m`], [/^(\d+) يوم نشط من 84$/, (m) => `${m[1]} active days of 84`], [/^جلسات الدورة: (\d) من 4$/, (m) => `Sessions in this round: ${m[1]} of 4`],
  [/^مكتملة (\d+)، مفتوحة (\d+)، متأخرة (\d+)$/, (m) => `${m[1]} completed, ${m[2]} open, ${m[3]} overdue`], [/^أقوى يوم عندك: (.+)$/, (m) => `Your strongest day: ${t_(m[1])}`],
  [/^(أكثر|أقل) من (نفس الوقت الأسبوع الماضي|الأسبوع اللي قبله) بـ (.+)$/, (m) => `${t_(m[3])} ${m[1] === "أكثر" ? "more" : "less"} than ${m[2][0] === "ن" ? "the same time last week" : "the week before"}`],
  [/^احتسبنا إنجازاتك السابقة: (\d+) شارة$/, (m) => `We counted your past achievements: ${m[1]} badges`], [/^استراحة (طويلة|قصيرة) (\d+) د$/, (m) => `${m[1] === "طويلة" ? "Long" : "Short"} break ${m[2]} min`],
  [/^المهام والتسليمات المنجزة: (\d+)$/, (m) => `Tasks and submissions done: ${m[1]}`], [/^المحاضرات والملفات المكتملة: (\d+)$/, (m) => `Lectures and files completed: ${m[1]}`],
  [/^باقي (.+) على هدفك الأسبوعي$/, (m) => `${t_(m[1])} left to your weekly goal`], [/^وصلت (\d+)% من هدفك الأسبوعي$/, (m) => `You reached ${m[1]}% of your weekly goal`], [/^باقي (\d+) أيام$/, (m) => `${m[1]} days left`],
  [/^خلال 7 أيام قادمة: اختبارات (\d+)، أسايمنتات (\d+)$/, (m) => `In the next 7 days: ${m[1]} exams, ${m[2]} assignments`], [/^وصلت المستوى (\d+)$/, (m) => `You reached level ${m[1]}`], [/^ومعها (\d+) غيرها$/, (m) => `and ${m[1]} more`], [/^\+(\d+) نقطة$/, (m) => `+${m[1]} points`],
  [/^ركّزت (.+) في (?:جلسة وحدة|(جلستين)|(\d+) جلس\S+)، على (?:يوم واحد|(يومين)|(\d+) \S+)$/, (m) => `You focused ${t_(m[1])} in ${m[2] ? 2 : m[3] || 1} session${m[2] || m[3] ? "s" : ""}, over ${m[4] ? 2 : m[5] || 1} day${m[4] || m[5] ? "s" : ""}`], [/^تحدي الأسبوع: (.+)$/, (m) => `Weekly challenge: ${t_(m[1])}`],
  [/^(\d+(?:\.\d+)?)\s?(د|س|دقيقة|دقائق|ساعة|ساعات|يوم|أيام|جلسة|جلسات|سؤال|أسئلة|نقطة|نقاط|طالب|صوت|زيارة|مهمة|مهام|مقرر|محتوى|شجرة|بطاقة|بطاقات|ملف|ملفات)$/, (m) => m[1] + " " + SP_UNITS.find((u) => u[0].test(m[2]))[1]],
  [/^(\d+)د$/, (m) => m[1] + "m"], [/^(\d+) س (\d+) د$/, (m) => `${m[1]} h ${m[2]} min`], [/^(\d+)د من (\d+)س$/, (m) => `${m[1]}m of ${m[2]}h`],
  [/^(\d+) ساعات معتمدة$/, (m) => `${m[1]} credit hours`], [/^(\d+) محتوى متاح$/, (m) => `${m[1]} items available`],
  [/^(\d+) أعضاء \(جماعية\)$/, (m) => `${m[1]} members (group)`], [/^(\d+) \(مهمة فردية\)$/, (m) => `${m[1]} (individual task)`],
  [/^(\d+) (مقبول|منجز|مفتوحة|منجزة)$/, (m) => `${m[1]} ${{ "مقبول": "approved", "منجز": "done", "مفتوحة": "open", "منجزة": "done" }[m[2]]}`],
  [/^(\d+) اختبارات قادمة$/, (m) => `${m[1]} upcoming exams`], [/^(\d+) مقرر للترم$/, (m) => `${m[1]} courses this term`], [/^(\d+)\/(\d+) مقرر$/, (m) => `${m[1]}/${m[2]} courses`],
  [/^(\d+) منجزة هالأسبوع$/, (m) => `${m[1]} done this week`], [/^(\d+) مهمة • (.+) تركيز$/, (m) => `${m[1]} tasks • ${t_(m[2])} focus`],
  [/^(\d+:\d\d)\s?(ص|م)$/, (m) => `${m[1]} ${m[2] === "ص" ? "AM" : "PM"}`],
  [/^(\d+:\d\d)\s?(ص|م)\s?-\s?(\d+:\d\d)\s?(ص|م)$/, (m) => `${m[1]} ${m[2] === "ص" ? "AM" : "PM"} - ${m[3]} ${m[4] === "ص" ? "AM" : "PM"}`],
  [/^(\d+) (\S+) (\d{4})$/, (m) => SP_MONTHS[m[2]] ? `${m[1]} ${SP_MONTHS[m[2]]} ${m[3]}` : null],
  [/^(\S+) (\d{4})$/, (m) => SP_MONTHS[m[1]] ? `${SP_MONTHS[m[1]]} ${m[2]}` : null],
  [/^(\d+) (\S+(?: \S+)?) (\d{4}) هـ$/, (m) => SP_HMONTHS[m[2]] ? `${m[1]} ${SP_HMONTHS[m[2]]} ${m[3]} AH` : null],
  [/^(\S+)، (\d+) (\S+)$/, (m) => SP_MONTHS[m[3]] && spTr(m[1]) ? `${spTr(m[1])}, ${m[2]} ${SP_MONTHS[m[3]]}` : null],
  [/^(\d+) (\S+)$/, (m) => SP_MONTHS[m[2]] ? `${m[1]} ${SP_MONTHS[m[2]]}` : null],
  [/^(\S+) الساعة (\d+:\d\d) (صباحاً|مساءً)$/, (m) => spTr(m[1]) ? `${spTr(m[1])} at ${m[2]} ${m[3] === "صباحاً" ? "AM" : "PM"}` : null],
  [/^متبقي (\d+) يوم : (\d+) : (\d+) : (\d+)$/, (m) => `${m[1]}d : ${m[2]} : ${m[3]} : ${m[4]} left`],
  [/^([^:]+): (\d+) (د|جلسة)$/, (m) => { const k = !/[\u0600-\u06FF]/.test(m[1]) ? m[1] : spTr(m[1]); return k ? `${k}: ${m[2]} ${m[3] === "د" ? "min" : "sessions"}` : null; }],
  [/^شعبة (\d+) (أولاد|بنات)$/, (m) => `Section ${m[1]} ${m[2] === "أولاد" ? "Boys" : "Girls"}`],
  [/^(\d+) مقررات • (\d+)% جاهزية$/, (m) => `${m[1]} courses • ${m[2]}% ready`], [/^المستوى (\S+)$/, (m) => `${t_(m[1])} level`], [/^سلسلة (\d+) يوم$/, (m) => `${m[1]}-day streak`], [/^([\d.]+)\/([\d.]+) أسبوعي$/, (m) => `${m[1]}/${m[2]} weekly`], [/^نقاط الفزعة: \+(\d+)$/, (m) => `Help points: +${m[1]}`], [/^(\d+) صعب$/, (m) => `${m[1]} hard`], [/^(\d+) مقررات نشطة$/, (m) => `${m[1]} active courses`], [/^(\d+) من (\d+) (محتوى|منجزة|مهارة)$/, (m) => `${m[1]} of ${m[2]} ${{ "محتوى": "items", "منجزة": "done", "مهارة": "skills" }[m[3]]}`], [/^(الكل|متقدم|للمراجعة) \((\d+)\)$/, (m) => `${{ "الكل": "All", "متقدم": "Advanced", "للمراجعة": "To review" }[m[1]]} (${m[2]})`], [/^فتح بنك أسئلة (\S+)$/, (m) => `Open the ${m[1]} question bank`], [/^(\d+) في هذا المقرر$/, (m) => `${m[1]} in this course`], [/^أعلى مستوى • \+([\d.]+) بونص أسبوعي$/, (m) => `Top level • +${m[1]} weekly bonus`], [/^الهدف: ([\d.]+) \/ ([\d.]+) \(\+([\d.]+) بونص\)$/, (m) => `Goal: ${m[1]} / ${m[2]} (+${m[3]} bonus)`], [/^تبدأ بعد (\d+) س (\d+) د$/, (m) => `Starts in ${m[1]} h ${m[2]} min`], [/^مناوباتك المعلنة: (\d+)$/, (m) => `Announced shifts: ${m[1]}`], [/^(\d+) ملف$/, (m) => `${m[1]} files`], [/^أرشيف مقررات الأترام السابقة \((\d+)\)$/, (m) => `Archive of previous terms (${m[1]})`], [/^نُقل إلى الموضع (\d+)$/, (m) => `Moved to position ${m[1]}`],
  [/^قسم (\d+)$/, (m) => `Part ${m[1]}`], [/^قاعة (\S+)$/, (m) => `Room ${m[1]}`], [/^مدرج (\S+)$/, (m) => `Hall ${m[1]}`],
  [/^طالب مجهول #(\d+)$/, (m) => `Anonymous student #${m[1]}`],
  [/^أهلاً بعودتك، (.+?)( 👋)?$/, (m) => `Welcome back, ${spIso(m[1])}${m[2] || ""}`],
  [/^قبل (\d+) (دقيقة|ساعة|يوم)$/, (m) => `${m[1]} ${{ "دقيقة": "min", "ساعة": "h", "يوم": "d" }[m[2]]} ago`],
  [/^\((\d+) جلسة\)$/, (m) => `(${m[1]} sessions)`], [/^\((\d+) شجرة مكتملة\)$/, (m) => `(${m[1]} completed trees)`],
  [/^\((\d+)\/(\d+) أيام للوصول لـ (\d+)\)$/, (m) => `(${m[1]}/${m[2]} days to reach ${m[3]})`], [/^\+(\d+) نقطة فزعة$/, (m) => `+${m[1]} help points`],
  [/^(\d+) \/ (\d+) • اضغط البطاقة لتقلبها$/, (m) => `${m[1]} / ${m[2]} • Tap the card to flip it`],
  [/^(\d+) مؤسسين \+ (\d+) ليدر$/, (m) => `${m[1]} founders + ${m[2]} leaders`],
  [/^(\d+) يوم نشط من (\d+) • أطول سلسلة (\d+) • الحالية (\d+)$/, (m) => `${m[1]} active days of ${m[2]} • longest streak ${m[3]} • current ${m[4]}`],
  [/^(\d+) سؤال في البنك • (\d+) بطاقة منه$/, (m) => `${m[1]} questions in the bank • ${m[2]} cards from it`],
  [/^(\d+) \/ (\d+) د$/, (m) => `${m[1]} / ${m[2]} min`],
  [/^المستوى (\S+) • (?:التقييم )?(\d+)$/, (m) => `${t_(m[1])} level • ${m[2]}`],
  [/^باقي (\d+)% للمستوى (\S+)$/, (m) => `${m[1]}% left to reach ${t_(m[2])}`],
  [/^متبقي ~([\d.]+) خطوة للمستوى (\S+) \((\d+)%\)$/, (m) => `~${m[1]} steps left to ${t_(m[2])} (${m[3]}%)`],
  [/^الهدف: (\d+) \/ (\d+)$/, (m) => `Goal: ${m[1]} / ${m[2]}`], [/^اليوم: (\d+) زيارة$/, (m) => `Today: ${m[1]} visits`],
  [/^قيد الانتظار: (\d+)$/, (m) => `Pending: ${m[1]}`], [/^الليدرات المعيّنون: (\d+)$/, (m) => `Assigned leaders: ${m[1]}`],
  [/^مشاهدات\/تحميلات: (\d+)$/, (m) => `Views/downloads: ${m[1]}`],
  [/^(\S+(?: \S+)?) • المرحلة (\d) من 6$/, (m) => spTr(m[1]) ? `${spTr(m[1])} • Stage ${m[2]} of 6` : null],
  [/^شجرتك الآن: (.+) • (\d+) \/ (\d+) د$/, (m) => `Your tree now: ${t_(m[1])} • ${m[2]} / ${m[3]} min`],
  [/^شجرتك الحالية في مرحلة (.+)$/, (m) => `Your current tree is at the ${t_(m[1])} stage`],
  [/^معاينة: (.+) • تحتاج (.+) تركيز$/, (m) => `Preview: ${t_(m[1])} • needs ${t_(m[2])} of focus`], [/^معاينة: (.+) • وصلتها$/, (m) => `Preview: ${t_(m[1])} • reached`],
  [/^معاينة مرحلة (.+)، لا تغيّر شجرتك$/, (m) => `Preview of the ${t_(m[1])} stage; it doesn't change your tree`],
  [/^شجرة مكتملة رقم (\d+) • (.+)$/, (m) => `Completed tree #${m[1]} • ${t_(m[2])}`], [/^شجرتك المكتملة رقم (\d+)$/, (m) => `Your completed tree #${m[1]}`],
  [/^الشجرة رقم (\d+)$/, (m) => `Tree #${m[1]}`], [/^افتح الشجرة رقم (\d+)$/, (m) => `Open tree #${m[1]}`], [/^رحلة الشجرة رقم (\d+)$/, (m) => `Journey of tree #${m[1]}`],
  [/^اكتملت (.+)$/, (m) => `Completed ${t_(m[1])}`], [/^(\d+) جلسة • (.+)$/, (m) => `${m[1]} sessions • ${t_(m[2])}`],
  [/^(\d+) جلسة تركيز مكتملة • (.+)$/, (m) => `${m[1]} completed focus sessions • ${t_(m[2])}`],
  [/^الشجرة الجاية تكتمل بعد (.+)$/, (m) => `Next tree completes in ${t_(m[1])}`],
  [/^كل (\d+) دقيقة تركيز مكتملة تكمّل شجرة\. باقي لك (.+)\.$/, (m) => `Every ${m[1]} completed focus minutes complete a tree. ${t_(m[2])} to go.`],
  [/^شجرتك تكبر بدقائق التركيز المكتملة فقط: (\d+) دقيقة تكمّل شجرة وتنقلها لغابتك\. (.+)$/, (m) => `Your tree grows only with completed focus minutes: ${m[1]} minutes complete a tree and move it to your forest. If you leave the page, the timer reminds you and lets you decide, without harming your tree.`],
  [/^المرحلة الجاية «(.+)» بعد$/, (m) => `Next stage "${t_(m[1])}" in`],
  [/^تركيز \(تقريباً (\d+) جلسة 25 د\) • اضغط أي مرحلة لمعاينتها، والمعاينة ما تغيّر شجرتك\.$/, (m) => `of focus (about ${m[1]} × 25-min sessions) • Tap any stage to preview it; previews don't change your tree.`],
  [/^\+(\d+) د تنمو الآن — تنحسب عند إكمال الجلسة$/, (m) => `+${m[1]} min growing now — counted when the session completes`],
  [/^جلسة (\d+) دقيقة تضيف (\d+) دقيقة لنمو شجرتك$/, (m) => `A ${m[1]}-minute session adds ${m[2]} minutes to your tree's growth`],
  [/^ابدأ الزراعة \((\d+) دقيقة\)$/, (m) => `Start planting (${m[1]} minutes)`],
  [/^أضفت (\d+) دقيقة لشجرتك$/, (m) => `You added ${m[1]} minutes to your tree`], [/^شجرتك كبرت (\d+) دقيقة$/, (m) => `Your tree grew by ${m[1]} minutes`],
  [/^اكتملت شجرتك رقم (\d+) وانضمت لغابتك$/, (m) => `Tree #${m[1]} is complete and joined your forest`],
  [/^(\d+) د$/, (m) => `${m[1]} min`],
  [/^(\d+) مهمة • (.+)$/, (m) => `${m[1]} tasks • ${t_(m[2])}`],
  [/^تقدمت للمركز (\d+) في ترتيب هذا الأسبوع$/, (m) => `You moved up to #${m[1]} in this week's ranking`], [/^تقدمت للمركز (\d+) في الترتيب العام$/, (m) => `You moved up to #${m[1]} in the overall ranking`],
  [/^باقي لك (\d+) نقطة وتتقدم للمركز (\d+) هذا الأسبوع$/, (m) => `${m[1]} more points to move up to #${m[2]} this week`],
  [/^أنجزت (\d+) مهمة وتسليم إلى الآن$/, (m) => `${m[1]} tasks and submissions completed so far`],
  [/^من (\d+)$/, (m) => `of ${m[1]}`], [/^مهمة دراسية: (.+)$/, (m) => `Study task: ${spIso(m[1])}`], [/^تسليم: (.+)$/, (m) => `Submission: ${spIso(m[1])}`],
  [/^إنجاز: (.+)$/, (m) => `Achievement: ${t_(m[1])}`], [/^جلسة تركيز (\d+) د$/, (m) => `${m[1]}-min focus session`], [/^مراجعة (\d+) بطاقات$/, (m) => `Reviewed ${m[1]} cards`],
  [/^مهمة أُنجزت مباشرة بعد إنشائها: (.+)$/, (m) => `Task completed right after it was created: ${spIso(m[1])}`],
  [/^أكملت جلسة مراجعة بطاقات \(\+(\d+) نقاط\)$/, (m) => `Flashcard review session completed (+${m[1]} points)`],
  [/^يتحدّث تلقائياً كل دقيقة • يظهر فقط طلاب (.+) اللي عندهم نقاط في هذه الفترة$/, (m) => `Updates automatically every minute • Only ${t_(m[1])} students with points in this period are shown`],
  [/^رسالة صوتية (\d+:\d\d)(.*)$/, (m) => `Voice message ${m[1]}${m[2]}`], [/^استمع للرسالة (\d+:\d\d)(.*)$/, (m) => `Listen ${m[1]}${m[2]}`], [/^المرفقات \((\d+)\)$/, (m) => `Attachments (${m[1]})`],
  [/^رسالة صوتية • (\d+:\d\d)$/, (m) => `Voice message • ${m[1]}`], [/^(\d+) \/ (\d+)$/, () => null],
  [/^الجمهور:$/, () => "Audience:"], [/^«(.+)»: نوع الملف غير مسموح\.$/, (m) => `"${m[1]}": file type not allowed.`], [/^«(.+)» أكبر من (\d+) ميجا\.$/, (m) => `"${m[1]}" is larger than ${m[2]} MB.`],
  [/^الحد (\d+) ملفات\.$/, (m) => `The limit is ${m[1]} files.`], [/^جاري رفع المرفقات (\d+)\/(\d+)\.\.\.$/, (m) => `Uploading attachments ${m[1]}/${m[2]}...`],
  [/^تعذر رفع «(.+)» — ما انتشر شيء، جرّب مرة ثانية$/, (m) => `Couldn't upload "${m[1]}" — nothing was published, please try again`],
  [/^المرفقات$/, () => "Attachments"], [/^الجمهور: (.+)$/, (m) => `Audience: ${t_(m[1])}`],
  [/^الكل \(عام ل(.+)\)$/, (m) => `All (open to ${t_(m[1])})`], [/^(\d+) يوم • (\d+) دورة$/, (m) => `${m[1]} days • ${m[2]} rotations`],
  [/^التدريب الجاي: (.+)$/, (m) => `Next training: ${t_(m[1])}`], [/^المهارات المتقنة (\d+)\/(\d+)$/, (m) => `Mastered skills ${m[1]}/${m[2]}`],
  [/^(أتقنتها|مارستها|تحتاج تدريب) (\d+)$/, (m) => `${spTr(m[1])} ${m[2]}`], [/^بطاقاتي \((\d+)\)$/, (m) => `My cards (${m[1]})`], [/^راجع بطاقاتي \((\d+)\)$/, (m) => `Review my cards (${m[1]})`],
  [/^سجل الأمان والعمليات \((\d+)\)$/, (m) => `Security & operations log (${m[1]})`], [/^فريق الإشراف المعتمد \((\d+)\)$/, (m) => `Approved supervision team (${m[1]})`],
  [/^مهامي والمهام الجماعية \((\d+)\)$/, (m) => `My tasks & group tasks (${m[1]})`], [/^مواد الترم الحالية \((\d+)\)$/, (m) => `Current term courses (${m[1]})`],
  [/^الأسايمنتات الرسمية للشعبة \((\d+)\)$/, (m) => `Official section assignments (${m[1]})`],
  [/^الطلاب المقبولون — (.+) \((\d+)\)$/, (m) => `Approved students — ${t_(m[1])} (${m[2]})`], [/^طلبات قيد الانتظار — (.+) \((\d+)\)$/, (m) => `Pending requests — ${t_(m[1])} (${m[2]})`],
  [/^جدول الترم الرسمي \((.+)\)$/, (m) => `Official term schedule (${t_(m[1])})`], [/^صورة الجدول الرسمي \((.+)\)$/, (m) => `Official schedule image (${t_(m[1])})`],
  [/^خاص بطلاب (.+) فقط\.$/, (m) => `For ${t_(m[1])} students only.`], [/^طالب تمريض • (.+)$/, (m) => `Nursing student • ${t_(m[1])}`],
  [/^(\d+) • (.+)$/, (m) => `${m[1]} • ${t_(m[2])}`], [/^عرض الكل \((\d+)\)$/, (m) => `Show all (${m[1]})`], [/^أيام سابقة \((\d+)\)$/, (m) => `Past days (${m[1]})`],
  [/^تذكير (\d+)س و (\d+)س$/, (m) => `${m[1]}h and ${m[2]}h reminder`], [/^شرح مصوّر • (\d+:\d\d)$/, (m) => `Video explanation • ${m[1]}`],
  [/^الموعد النهائي: (.+)$/, (m) => `Deadline: ${t_(m[1])}`], [/^أقرب اختبار • (.+)$/, (m) => `Nearest exam • ${t_(m[1])}`],
  [/^(\d+)\. (.+)$/, (m) => spTr(m[2]) ? `${m[1]}. ${spTr(m[2])}` : null],
  [/^(.+) \((\d+) س\)( ✓ مضاف)?$/, (m) => `${spIso(m[1])} (${m[2]} h)${m[3] ? " ✓ added" : ""}`],
  [/^(.+) (←)$/, (m) => spTr(m[1]) ? `${spTr(m[1])} →` : null], [/^(.+) (→)$/, () => null],
  [/^متبقي (.+)$/, (m) => `${t_(m[1])} left`],
  [/^دليل منصة سرب الشامل \((\d+) أقسام\)$/, (m) => `The complete Sirb platform guide (${m[1]} sections)`],
  [/^تقدير (.+)$/, (m) => `Grade for ${spIso(m[1])}`], [/^أسايمنت: (.+)$/, (m) => `Assignment: ${t_(m[1])}`], [/^اختبار: (.+)$/, (m) => `Exam: ${t_(m[1])}`],
  [/^(\S+) \((ميد|فاينل|كويز)\)$/, (m) => `${spIso(m[1])} (${spTr(m[2])})`],
  [/^(.+) \(([^()]+)\)$/, (m) => spTr(m[2]) ? `${t_(m[1])} (${spTr(m[2])})` : null],
  [/^(.+)\s?\((اختياري)\)$/, (m) => spTr(m[1].trim()) ? `${spTr(m[1].trim())} (optional)` : null]
];
const SP_SEPS = [" • ", " — ", " - ", " · "];

// translate one normalized string; returns null when nothing applies
function spTr(s) {
  if (!s) return null;
  if (spI18n.cache.has(s)) return spI18n.cache.get(s);
  let out = Object.prototype.hasOwnProperty.call(SP_I18N_DICT, s) ? SP_I18N_DICT[s] : null;
  if (out == null) for (const [re, fn] of SP_PATTERNS) { const m = s.match(re); if (m) { const r = fn(m); if (r) { out = r; break; } } }
  if (out == null) {
    for (const sep of SP_SEPS) {
      if (!s.includes(sep)) continue;
      const parts = s.split(sep); let any = false;
      const tr = parts.map((p) => { const q = p.trim(); if (!/[؀-ۿ]/.test(q)) return p; const r = spTr(q); if (r) { any = true; return r; } return p.replace(q, spIso(q)); });
      if (any) { out = tr.join(sep); break; }
    }
  }
  if (spI18n.cache.size > 6000) spI18n.cache.clear();
  spI18n.cache.set(s, out);
  return out;
}
const SP_AR = /[؀-ۿ]/;
function spTrText(raw) {
  if (!raw || !SP_AR.test(raw)) return null;
  const lead = raw.match(/^\s*/)[0], tail = raw.match(/\s*$/)[0];
  const core = raw.slice(lead.length, raw.length - tail.length).replace(/\s+/g, " ");
  let r = spTr(core);
  if (r == null) { const m = core.match(/^(•\s*)?(.*?)(\s*•)?$/); if (m && (m[1] || m[3]) && m[2]) { const x = spTr(m[2]); if (x != null) r = (m[1] || "") + x + (m[3] || ""); } }
  return r == null ? null : lead + r + tail;
}
function spSkip(el) {
  for (let e = el; e && e !== document.body; e = e.parentElement) {
    if (e.nodeType !== 1) continue;
    const tg = e.tagName;
    if (tg === "SCRIPT" || tg === "STYLE" || tg === "TEXTAREA" || tg === "CODE" || e.isContentEditable || e.hasAttribute("data-i18n-skip")) return true;
  }
  return false;
}
const SP_ATTRS = ["placeholder", "title", "aria-label", "alt"];
function spTranslateEl(root) {
  if (spI18n.lang !== "en" || !root) return;
  spI18n.busy = true;
  try {
    if (root.nodeType === 3) { spTranslateText(root); return; }
    if (root.nodeType !== 1 || spSkip(root)) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
      acceptNode: (n) => n.nodeType === 1 ? (/^(SCRIPT|STYLE|TEXTAREA|CODE)$/.test(n.tagName) || n.hasAttribute("data-i18n-skip") || n.isContentEditable ? 2 : 3) : 1
    });
    const els = [root]; let n;
    while ((n = w.nextNode())) { if (n.nodeType === 3) spTranslateText(n); }
    (root.querySelectorAll ? root.querySelectorAll("[placeholder],[title],[aria-label],[alt],input[type=button],input[type=submit]") : []).forEach((e) => els.push(e));
    els.forEach((e) => { if (e.nodeType !== 1) return; SP_ATTRS.forEach((a) => { const v = e.getAttribute(a); const r = v && spTrText(v); if (r && r !== v) e.setAttribute(a, r); }); });
  } finally { spI18n.busy = false; }
}
function spTranslateText(n) {
  const v = n.nodeValue; const r = spTrText(v);
  if (r != null && r !== v) { if (!spI18n.orig.has(n)) spI18n.orig.set(n, v); n.nodeValue = r; }
}
function spI18nObserve() {
  if (spI18n.obs) return;
  let queue = new Set(), sched = false;
  const flush = () => { sched = false; const q = queue; queue = new Set(); q.forEach((x) => { if (x.isConnected) spTranslateEl(x); }); };
  spI18n.obs = new MutationObserver((ms) => {
    if (spI18n.lang !== "en") return;
    ms.forEach((m) => {
      if (m.type === "childList") m.addedNodes.forEach((x) => queue.add(x));
      else if (m.type === "characterData") queue.add(m.target);
      else if (m.type === "attributes") queue.add(m.target);
    });
    if (!sched) { sched = true; queueMicrotask(flush); }
  });
  spI18n.obs.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: SP_ATTRS });
}
function spApplyDir() {
  const en = spI18n.lang === "en", h = document.documentElement;
  h.setAttribute("lang", en ? "en" : "ar"); h.setAttribute("dir", en ? "ltr" : "rtl");
  h.classList.toggle("sp-en", en);
}
// switching: English applies in place; going back to Arabic reloads so every original string returns
function spSetLang(l, quiet) {
  l = l === "en" ? "en" : "ar";
  try { localStorage.setItem(SP_LANG_KEY, l); } catch (e) {}
  try { if (typeof ui !== "undefined" && ui.currentUser && typeof spData === "function") { const d = spData(); if (d.lang !== l) { d.lang = l; spSave(); } } } catch (e) {}
  if (l === spI18n.lang) return;
  if (l === "ar") { location.reload(); return; }
  spI18n.lang = l; spApplyDir(); spI18nObserve();
  spTranslateEl(document.body); document.title = spTrText(document.title) || document.title;
  try { if (typeof ui !== "undefined" && ui.currentUser) renderCurrentPage(); } catch (e) {}
  spLangBtns();
  if (!quiet) showToast("Interface language: English", "success");
}
function spToggleLang() { spSetLang(spI18n.lang === "en" ? "ar" : "en"); spLangInject(); }
// native dialogs carry text too
["alert", "confirm", "prompt"].forEach((k) => {
  const base = window[k].bind(window);
  window[k] = function (msg, def) { if (spI18n.lang === "en" && typeof msg === "string") msg = (msg.split("\n").map((x) => spTrText(x) || x)).join("\n"); return base(msg, def); };
});
// language buttons: header + sign-in screen + My Card settings
function spLangBtns() {
  const lab = spI18n.lang === "en" ? "ع" : "EN", aria = spI18n.lang === "en" ? "التبديل إلى العربية" : "Switch to English";
  document.querySelectorAll(".sp-lang-btn").forEach((b) => { b.querySelector("b").textContent = lab; b.setAttribute("aria-label", aria); b.setAttribute("title", aria); b.setAttribute("data-i18n-skip", ""); });
  document.querySelectorAll(".sp-lang-opt").forEach((b) => { const on = b.dataset.l === spI18n.lang; b.classList.toggle("sp-vis-on", on); b.setAttribute("aria-checked", String(on)); });
}
function spLangInject() {
  const theme = document.querySelector('header button[onclick="toggleTheme()"]');
  if (theme && !document.getElementById("sp-lang-hdr")) {
    const b = document.createElement("button"); b.id = "sp-lang-hdr"; b.type = "button"; b.className = theme.className + " sp-lang-btn";
    b.innerHTML = "<b></b>"; b.onclick = spToggleLang; theme.insertAdjacentElement("afterend", b);
  }
  const theme2 = document.querySelector('#login-view > button[onclick="toggleTheme()"], #login-view nav button[onclick="toggleTheme()"]');
  if (theme2 && !document.getElementById("sp-lang-login")) {
    const b = document.createElement("button"); b.id = "sp-lang-login"; b.type = "button"; b.className = theme2.className + " sp-lang-btn"; if (theme2.parentElement.id === "login-view") b.style.left = "4.25rem";
    b.innerHTML = "<b></b>"; b.onclick = spToggleLang; theme2.insertAdjacentElement("afterend", b);
  }
  const share = document.querySelector('#sidebar button[onclick="shareSirbSite()"]');
  if (share && !document.getElementById("sp-lang-side")) {
    const b = document.createElement("button"); b.id = "sp-lang-side"; b.type = "button";
    b.className = "sp-lang-side w-full py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-emerald-300 text-xs font-extrabold flex items-center justify-center gap-2 transition";
    b.setAttribute("data-i18n-skip", ""); b.onclick = spToggleLang; share.insertAdjacentElement("beforebegin", b);
  }
  const side = document.getElementById("sp-lang-side");
  if (side) side.innerHTML = spI18n.lang === "en" ? '<i class="fa-solid fa-language"></i> العربية' : '<i class="fa-solid fa-language"></i> English';
  spLangBtns();
}
function spSettingsCardHTML() {
  return `
    <section id="sp-settings" class="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div class="bg-card border border-theme rounded-3xl p-5 space-y-3">
        <h3 class="font-black text-sm flex items-center gap-2"><i class="fa-solid fa-language text-emerald-400"></i> لغة الواجهة</h3>
        <div class="grid grid-cols-2 gap-2" role="radiogroup" aria-label="لغة الواجهة">
          <button type="button" role="radio" data-l="ar" onclick="spSetLang('ar')" class="sp-vis sp-lang-opt" data-i18n-skip><b>العربية</b><span>من اليمين لليسار</span></button>
          <button type="button" role="radio" data-l="en" onclick="spSetLang('en')" class="sp-vis sp-lang-opt" data-i18n-skip><b>English</b><span>Left to right</span></button>
        </div>
        <p class="text-[11px] text-muted leading-6">تتغير لغة القوائم والأزرار والرسائل فقط. أسماء المقررات والملفات والطلاب والإعلانات تبقى بلغتها الأصلية. اختيارك ينحفظ لحسابك.</p>
      </div>
      ${typeof spPrivacyCardHTML === "function" ? spPrivacyCardHTML() : ""}
    </section>`;
}
SP_AFTER.push((main) => {
  spLangInject();
  if (ui.page === "settings") spLangBtns();
  // the saved choice follows the account across devices
  if (ui.currentUser && typeof spData === "function" && !spI18n.synced) {
    spI18n.synced = true;
    const l = spData().lang;
    if (l !== "en" && l !== "ar") { spData().lang = spI18n.lang; spSave(); }   // first time: keep what this device uses
    else if (l !== spI18n.lang) spSetLang(l, true);
  }
  if (!ui.currentUser) spI18n.synced = false;
});
// boot: decide the language before the first paint of the app
(function () {
  let l = "ar"; try { l = localStorage.getItem(SP_LANG_KEY) || "ar"; } catch (e) {}
  if (l === "en") { spI18n.lang = "en"; spApplyDir(); }
  const go = () => { spLangInject(); if (spI18n.lang === "en") { spI18nObserve(); spTranslateEl(document.body); document.title = spTrText(document.title) || document.title; } };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go();
})();
