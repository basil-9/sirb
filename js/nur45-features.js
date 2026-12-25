// ============================================================================
// NUR45 FEATURES MODULE — added features (isolated, all names start with "nur")
// Question bank · Global search · GPA & needed-final · Absence tracker
// Flashcards · "What did I miss?" · Offline notice · Clinical training
// Personal data -> userProgress.nur (saved per student on the device)
// Shared data   -> shared.nurQBank / shared.nurRotations (synced like the rest)
// ============================================================================
const NUR_GRADES = [
  ["A+", 5, 4], ["A", 4.75, 3.75], ["B+", 4.5, 3.5], ["B", 4, 3],
  ["C+", 3.5, 2.5], ["C", 3, 2], ["D+", 2.5, 1.5], ["D", 2, 1], ["F", 1, 0]
];
const NUR_SAMPLE_Q = []; // no sample questions: the bank shows only questions the batch adds
const NUR_DECKS = {
  terms: { name: "مصطلحات طبية", cards: [
    ["Brady-", "بطيء"], ["Tachy-", "سريع"], ["Hyper-", "فوق / زيادة"], ["Hypo-", "تحت / نقص"], ["Dys-", "صعوبة / خلل"],
    ["-itis", "التهاب"], ["-ectomy", "استئصال جراحي"], ["-ostomy", "عمل فتحة جراحية"], ["-algia", "ألم"], ["-emia", "حالة في الدم"],
    ["Cardi/o", "القلب"], ["Hepat/o", "الكبد"], ["Nephr/o", "الكلية"], ["Pneum/o", "الرئة / الهواء"], ["Gastr/o", "المعدة"]
  ] },
  normals: { name: "القيم الطبيعية للبالغ", cards: [
    ["النبض", "60–100 نبضة/دقيقة"], ["التنفس", "12–20 نفس/دقيقة"], ["تشبع الأكسجين SpO₂", "95–100%"],
    ["الحرارة (فموية)", "حوالي 36.5–37.5 °م"], ["الصوديوم Na", "135–145 mEq/L"], ["البوتاسيوم K", "3.5–5.0 mEq/L"],
    ["سكر صائم", "70–99 mg/dL"], ["كريات الدم البيضاء WBC", "4.5–11 ×10³/µL"], ["الصفائح Platelets", "150–400 ×10³/µL"],
    ["الكرياتينين", "0.6–1.2 mg/dL"]
  ] }
};
const NUR_SKILLS = [
  { g: "أساسيات", items: ["غسل اليدين الطبي", "لبس وخلع معدات الوقاية (PPE)", "قياس العلامات الحيوية كاملة", "قياس الطول والوزن ومؤشر كتلة الجسم", "ترتيب سرير المريض", "تغيير وضعية المريض ونقله بأمان"] },
  { g: "الأدوية", items: ["القواعد الصحيحة لإعطاء الدواء", "إعطاء دواء بالفم", "حقنة عضلية (IM)", "حقنة تحت الجلد (SC)", "حساب الجرعات ومعدل المحلول"] },
  { g: "الإجراءات", items: ["قياس سكر الدم بالوخز", "العناية بالجروح وتغيير الضماد", "تركيب ومتابعة الكانيولا الوريدية", "قياس السوائل الداخلة والخارجة (I&O)", "تقييم الألم بالمقاييس المعتمدة"] },
  { g: "التوثيق والتواصل", items: ["كتابة ملاحظات التمريض", "تسليم واستلام المناوبة (SBAR)", "إعداد خطة رعاية تمريضية", "إعداد خريطة مفاهيم (Concept Map)"] }
];

function nurJ(v) { return escapeHTML(JSON.stringify(String(v ?? ""))); }
function nurP() {
  if (!userProgress.nur || typeof userProgress.nur !== "object") userProgress.nur = {};
  const p = userProgress.nur;
  p.cards = Array.isArray(p.cards) ? p.cards : [];
  p.wrongQs = Array.isArray(p.wrongQs) ? p.wrongQs : [];
  p.quiz = p.quiz || {}; p.abs = p.abs || {}; p.skills = p.skills || {};
  p.gpa = p.gpa || { scale: 5, grades: {}, cum: "", hrs: "", target: "" };
  p.weeks = p.weeks || 15;
  return p;
}
function nurSave() { saveUserProgress(); }
function nurSkillId(g, i) { return "sk_" + NUR_SKILLS.findIndex((x) => x.g === g) + "_" + i; }
function nurCourseName(code) {
  const c = (shared.courses || []).find((x) => x.code === code);
  return c ? c.name : code;
}
function nurBank() {
  const own = Array.isArray(shared.nurQBank) ? shared.nurQBank : [];
  return own.concat(NUR_SAMPLE_Q);
}
function nurTabBtn(key, cur, label, icon, fn) {
  return `<button onclick="${fn}('${key}')" class="px-3.5 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 transition ${cur === key ? "bg-emerald-500 text-slate-950" : "bg-soft border border-theme text-muted hover:text-white"}"><i class="fa-solid ${icon}"></i>${label}</button>`;
}

// ---------------------------------------------------------------------------
// STUDY & TOOLS PAGE
// ---------------------------------------------------------------------------
ui.nurStudyTab = ui.nurStudyTab || "qbank";
ui.nurQuiz = null;
ui.nurDeck = ui.nurDeck || "terms";
ui.nurCardI = 0;
ui.nurQCourse = ui.nurQCourse || "";

function nurSetStudyTab(t) { ui.nurStudyTab = t; ui.nurQuiz = null; renderCurrentPage(); }

function nurStudyHTML() {
  if (ui.nurStudyTab === "abs") ui.nurStudyTab = "qbank";
  const t = ui.nurStudyTab;
  const body = t === "qbank" ? nurQBankHTML() : t === "cards" ? nurCardsHTML() : nurGpaHTML();
  return `
    <section class="bg-card border border-theme rounded-3xl p-4 lg:p-5">
      <div class="flex flex-wrap gap-2">
        ${nurTabBtn("qbank", t, "بنك الأسئلة", "fa-circle-question", "nurSetStudyTab")}
        ${nurTabBtn("cards", t, "بطاقات المراجعة", "fa-clone", "nurSetStudyTab")}
        ${nurTabBtn("gpa", t, "المعدل والنهائي", "fa-calculator", "nurSetStudyTab")}
      </div>
    </section>
    ${body}`;
}

// ---- Question bank + File-to-Questions Converter -----------------------------
ui.nurDraftQs = ui.nurDraftQs || [];
ui.nurDraftMeta = ui.nurDraftMeta || null;
ui.nurFileBusy = false;
ui.nurFileMode = ui.nurFileMode || "auto";
ui.nurFileCount = ui.nurFileCount || 10;

function nurQBankHTML() {
  const courses = shared.courses || [];
  if (!courses.some((c) => c.code === ui.nurQCourse)) ui.nurQCourse = courses[0] ? courses[0].code : "";
  const code = ui.nurQCourse;
  const list = nurBank().filter((q) => q.courseCode === code);
  const best = nurP().quiz[code];
  if (ui.nurQuiz) return nurQuizHTML();
  const canDel = (q) => !q.sample && (isEffectiveAdmin() || String(q.byUnid) === String(ui.currentUser.unid));
  const drafts = Array.isArray(ui.nurDraftQs) ? ui.nurDraftQs : [];
  const selectedDraftCount = drafts.filter((d) => d.selected !== false).length;

  return `
    <section class="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div class="lg:col-span-7 bg-card border border-theme rounded-3xl p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <h3 class="font-black text-base flex items-center gap-2"><i class="fa-solid fa-circle-question text-emerald-400"></i> اختبار تجريبي</h3>
          <select onchange="ui.nurQCourse=this.value;renderCurrentPage()" class="sirb-input" style="max-width:280px">
            ${courses.map((c) => `<option value="${escapeHTML(c.code)}" ${c.code === code ? "selected" : ""}>${escapeHTML(c.code)} — ${escapeHTML(c.name)}</option>`).join("")}
          </select>
        </div>
        <div class="grid grid-cols-3 gap-2 text-center">
          <div class="p-3 rounded-2xl bg-soft border border-theme"><div class="text-xl font-black">${list.length}</div><div class="text-[11px] text-muted font-bold">سؤال في البنك</div></div>
          <div class="p-3 rounded-2xl bg-soft border border-theme"><div class="text-xl font-black text-emerald-400">${best ? best.best + "%" : "—"}</div><div class="text-[11px] text-muted font-bold">أفضل نتيجة</div></div>
          <div class="p-3 rounded-2xl bg-soft border border-theme"><div class="text-xl font-black">${best ? best.attempts : 0}</div><div class="text-[11px] text-muted font-bold">محاولة</div></div>
        </div>
        ${list.length ? `<button onclick="nurStartQuiz()" class="btn-primary w-full justify-center text-sm py-3"><i class="fa-solid fa-play"></i> ابدأ اختبار (${Math.min(10, list.length)} أسئلة)</button>`
          : '<div class="p-6 text-center text-xs text-muted bg-soft/60 rounded-2xl border border-dashed border-theme"><i class="fa-regular fa-lightbulb text-2xl block mb-2 text-amber-400"></i>ما فيه أسئلة لهذا المقرر بعد — ارفع ملف محاضرة أو تجميعة بالأسفل أو أضف سؤال يدوياً.</div>'}
        ${list.length ? (() => {
          const groups = {};
          list.forEach((q) => {
            const gName = (q.setTitle || q.sourceFile || "أسئلة عامة في المقرر").trim();
            if (!groups[gName]) groups[gName] = [];
            groups[gName].push(q);
          });
          return `<div class="space-y-2.5">${Object.entries(groups).map(([gName, qs]) => `
            <details class="rounded-2xl bg-soft/60 border border-theme p-3">
              <summary class="cursor-pointer text-xs font-black flex items-center justify-between gap-2">
                <span class="truncate"><i class="fa-solid fa-folder-open text-amber-400 ml-1.5"></i>${escapeHTML(gName)} <span class="text-muted font-bold">(${qs.length} سؤال)</span></span>
                <button type="button" onclick="event.preventDefault();event.stopPropagation();nurStartQuiz(${nurJ(gName)})" class="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500 hover:text-slate-950 text-[10px] font-black shrink-0 transition"><i class="fa-solid fa-play ml-1"></i>اختبر هذا الملف</button>
              </summary>
              <div class="mt-3 space-y-2 max-h-72 overflow-y-auto">
                ${qs.map((q) => `
                  <div class="p-3 rounded-xl bg-card border border-theme flex items-start justify-between gap-2">
                    <div class="min-w-0 flex-1">
                      <div class="text-xs font-extrabold">${escapeHTML(q.q)}</div>
                      <div class="text-[11px] text-muted mt-1">${q.sample ? "سؤال مثال" : "أضافه: " + escapeHTML(q.by || "طالب")}</div>
                    </div>
                    <div class="flex items-center gap-1 shrink-0">
                      ${canDel(q) ? `<button onclick="nurDeleteQ(${nurJ(q.id)})" class="text-rose-400 text-xs px-2 shrink-0" aria-label="حذف السؤال"><i class="fa-solid fa-trash"></i></button>` : ""}
                    </div>
                  </div>`).join("")}
              </div>
            </details>`).join("")}</div>`;
        })() : ""}

        ${(() => {
          const allWrong = nurP().wrongQs || [];
          const courseWrong = allWrong.filter((q) => q.courseCode === code);
          return `
            <div class="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 space-y-3">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 class="font-black text-xs text-rose-300 flex items-center gap-1.5">
                    <i class="fa-solid fa-fire text-amber-400"></i> بنك «أسئلتي الصعبة / مراجعة الأخطاء»
                  </h4>
                  <p class="text-[10px] text-muted mt-0.5">أي سؤال تغلط فيه أثناء الاختبار يُحفظ هنا تلقائياً لتراجعه ليلة الاختبار.</p>
                </div>
                <span class="px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[11px] font-black">${courseWrong.length} في هذا المقرر</span>
              </div>
              ${(courseWrong.length || allWrong.length) ? `
                <div class="flex flex-wrap gap-2">
                  ${courseWrong.length ? `<button type="button" onclick="nurStartWrongQuiz(false)" class="px-3.5 py-2 rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-xs font-black transition inline-flex items-center gap-1.5"><i class="fa-solid fa-rotate-right"></i> تدرب على أخطائي (${courseWrong.length})</button>` : ""}
                  ${allWrong.length > courseWrong.length ? `<button type="button" onclick="nurStartWrongQuiz(true)" class="px-3.5 py-2 rounded-xl bg-soft border border-theme hover:border-rose-400 text-xs font-extrabold transition">كل المقررات (${allWrong.length})</button>` : ""}
                </div>
              ` : '<div class="text-[11px] text-emerald-400 font-bold"><i class="fa-solid fa-circle-check ml-1"></i> سجل أخطائك نظيف حالياً!</div>'}
              ${courseWrong.length ? `
                <details class="rounded-xl bg-card/80 border border-theme p-2.5">
                  <summary class="cursor-pointer text-[11px] font-extrabold text-rose-300">استعراض أسئلتي الصعبة في ${escapeHTML(code)} (${courseWrong.length})</summary>
                  <div class="mt-2.5 space-y-2 max-h-64 overflow-y-auto">
                    ${courseWrong.map((wq) => `
                      <div class="p-2.5 rounded-xl bg-soft border border-theme space-y-1.5">
                        <div class="flex items-start justify-between gap-2">
                          <div class="text-xs font-extrabold leading-5">${escapeHTML(wq.q)}</div>
                          <span class="px-2 py-0.5 rounded-md bg-rose-500/15 text-rose-300 text-[10px] font-black shrink-0">أخطأت ${wq.wrongCount || 1}×</span>
                        </div>
                        <div class="text-[11px] text-emerald-400 font-bold"><i class="fa-solid fa-check ml-1"></i>الصحيح: ${escapeHTML((wq.options && wq.options[wq.answer]) || "")}</div>
                        <div class="flex items-center justify-end gap-1.5 pt-1">
                          <button type="button" onclick="nurRemoveWrongQ(${nurJ(wq.id)})" class="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500 hover:text-slate-950 text-[10px] font-black transition">تم إتقانه ✓</button>
                        </div>
                      </div>`).join("")}
                  </div>
                </details>` : ""}
            </div>`;
        })()}
      </div>
      <form onsubmit="nurAddQ(event)" class="lg:col-span-5 bg-card border border-theme rounded-3xl p-5 space-y-3">
        <h3 class="font-black text-sm flex items-center gap-2"><i class="fa-solid fa-plus text-amber-400"></i> أضف سؤال يدوياً لبنك الدفعة</h3>
        <p class="text-[11px] text-muted leading-5">يُضاف للمقرر المختار فوق ويظهر لكل الدفعة.</p>
        <textarea id="nur-q-text" required maxlength="300" rows="2" class="sirb-input" placeholder="نص السؤال"></textarea>
        ${[0, 1, 2, 3].map((i) => `
          <label class="flex items-center gap-2">
            <input type="radio" name="nur-q-ans" value="${i}" ${i === 0 ? "checked" : ""} class="w-4 h-4 accent-emerald-500 shrink-0" aria-label="الإجابة الصحيحة ${i + 1}">
            <input id="nur-q-o${i}" required maxlength="120" class="sirb-input" placeholder="الخيار ${i + 1}">
          </label>`).join("")}
        <input id="nur-q-exp" maxlength="200" class="sirb-input" placeholder="شرح الإجابة (اختياري)">
        <p class="text-[11px] text-muted">اختر الدائرة جنب الإجابة الصحيحة.</p>
        <button type="submit" class="btn-primary w-full justify-center text-xs py-3"><i class="fa-solid fa-check"></i> إضافة السؤال</button>
      </form>
    </section>

    <!-- File to Questions Converter Section -->
    <section class="bg-card border border-theme rounded-3xl p-5 space-y-4">
      <div>
        <h3 class="font-black text-base flex items-center gap-2">
          <i class="fa-solid fa-wand-magic-sparkles text-amber-400"></i>
          تحويل ملف إلى أسئلة تلقائياً
        </h3>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
        <div class="md:col-span-5">
          <label class="block text-[11px] font-extrabold text-muted mb-1">طريقة التحويل</label>
          <select onchange="ui.nurFileMode=this.value;nurReconvertLastFile()" class="sirb-input text-xs py-2.5">
            <option value="auto" ${ui.nurFileMode === "auto" ? "selected" : ""}>تلقائي ذكي (استخراج أسئلة + توليد من المحتوى)</option>
            <option value="extract" ${ui.nurFileMode === "extract" ? "selected" : ""}>ملف تجميعة / اختبار (استخراج الأسئلة الجاهزة)</option>
            <option value="generate" ${ui.nurFileMode === "generate" ? "selected" : ""}>ملف محاضرة / ملخص (توليد أسئلة جديدة)</option>
          </select>
        </div>
        <div class="md:col-span-3">
          <label class="block text-[11px] font-extrabold text-muted mb-1">عدد الأسئلة المطلوب</label>
          <select onchange="ui.nurFileCount=Number(this.value);nurReconvertLastFile()" class="sirb-input text-xs py-2.5">
            <option value="5" ${ui.nurFileCount === 5 ? "selected" : ""}>5 أسئلة</option>
            <option value="10" ${ui.nurFileCount === 10 ? "selected" : ""}>10 أسئلة</option>
            <option value="15" ${ui.nurFileCount === 15 ? "selected" : ""}>15 سؤال</option>
            <option value="20" ${ui.nurFileCount === 20 ? "selected" : ""}>20 سؤال</option>
            <option value="50" ${ui.nurFileCount === 50 ? "selected" : ""}>حتى 50 سؤال</option>
          </select>
        </div>
        <div class="md:col-span-4">
          <label class="block w-full py-2.5 px-4 rounded-2xl btn-accent text-xs text-center cursor-pointer ${ui.nurFileBusy ? "opacity-60 pointer-events-none" : ""}">
            <input id="nur-qfile-input" type="file" accept=".pdf,.docx,.txt,.csv,.json,.md" class="hidden" onchange="nurHandleQFileUpload(event)">
            <i class="fa-solid ${ui.nurFileBusy ? "fa-spinner fa-spin" : "fa-cloud-arrow-up"}"></i>
            <span>${ui.nurFileBusy ? "جاري قراءة وتحويل الملف..." : "اختر ملف لتحويله إلى أسئلة"}</span>
          </label>
        </div>
      </div>

      <!-- Drop Zone + Quick Paste -->
      <label class="block p-5 rounded-2xl border-2 border-dashed border-theme hover:border-emerald-500/60 bg-soft/50 text-center cursor-pointer transition ${ui.nurFileBusy ? "opacity-60 pointer-events-none" : ""}"
             ondragover="event.preventDefault();this.classList.add('border-emerald-500')"
             ondragleave="this.classList.remove('border-emerald-500')"
             ondrop="event.preventDefault();this.classList.remove('border-emerald-500');nurHandleQFileDrop(event)">
        <input type="file" accept=".pdf,.docx,.txt,.csv,.json,.md" class="hidden" onchange="nurHandleQFileUpload(event)">
        <div class="w-12 h-12 mx-auto mb-2 rounded-2xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center text-xl">
          <i class="fa-solid ${ui.nurFileBusy ? "fa-spinner fa-spin" : "fa-file-circle-question"}"></i>
        </div>
        <div class="text-xs font-black">${ui.nurFileBusy ? "جاري تحليل الملف وتوليد الأسئلة..." : "اسحب ملف المحاضرة أو التجميعة وأفلته هنا — أو اضغط للاختيار"}</div>
        <div class="text-[11px] text-muted mt-1">يدعم ملفات PDF، Word (.docx)، النصوص (.txt)، وجداول الأسئلة (.csv / .json) بالعربي والإنجليزي</div>
      </label>

      <details class="rounded-2xl bg-soft/60 border border-theme p-3.5">
        <summary class="cursor-pointer text-xs font-extrabold text-emerald-400"><i class="fa-regular fa-paste ml-1"></i> أو الصق نص المحاضرة / الأسئلة مباشرة هنا لتحويله</summary>
        <div class="mt-3 space-y-2.5">
          <textarea id="nur-qpaste-text" rows="4" class="sirb-input text-xs" placeholder="الصق نص ملخص أو تعريفات أو أسئلة من ملفك هنا... مثال: العلامات الحيوية: تشمل النبض والتنفس والحرارة وضغط الدم، أو أسئلة مرقمة مع خيارات A / B / C / D"></textarea>
          <button type="button" onclick="nurConvertPastedText()" class="btn-primary text-xs py-2.5 px-5"><i class="fa-solid fa-wand-magic-sparkles"></i> تحويل النص إلى أسئلة</button>
        </div>
      </details>

      ${drafts.length ? `
        <div class="pt-3 border-t border-theme space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div class="font-black text-sm text-emerald-400">
                <i class="fa-solid fa-circle-check ml-1"></i>
                تم تجهيز ${drafts.length} سؤال ${ui.nurDraftMeta ? `من «${escapeHTML(ui.nurDraftMeta.name)}» (${escapeHTML(ui.nurDraftMeta.method)})` : ""}
              </div>
              <div class="text-[11px] text-muted mt-0.5">راجع الأسئلة أو عدّل أي خيار قبل إضافتها لبنك الدفعة أو اختبر نفسك فيها مباشرة.</div>
              <div class="mt-2.5 flex flex-wrap items-center gap-2">
                <label class="text-[11px] font-extrabold text-amber-400 shrink-0"><i class="fa-solid fa-heading ml-1"></i>عنوان الملف / الاختبار:</label>
                <input type="text" value="${escapeHTML(ui.nurDraftTitle || "")}" oninput="ui.nurDraftTitle=this.value" placeholder="مثال: ملخص أوسكي بيديا — شابتر 3" class="sirb-input text-xs py-1.5 flex-1" style="min-width:200px">
              </div>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <button type="button" onclick="nurToggleAllDrafts(true)" class="px-2.5 py-1.5 rounded-xl bg-soft border border-theme text-[11px] font-extrabold">تحديد الكل</button>
              <button type="button" onclick="nurClearDraftQs()" class="px-2.5 py-1.5 rounded-xl bg-rose-500/15 text-rose-400 text-[11px] font-extrabold">مسح الكل</button>
            </div>
          </div>

          <div class="space-y-3 max-h-[440px] overflow-y-auto pl-1">
            ${drafts.map((d, idx) => `
              <div class="p-3.5 rounded-2xl bg-soft border ${d.selected === false ? "border-theme opacity-60" : "border-emerald-500/35"} space-y-2.5">
                <div class="flex items-start justify-between gap-2">
                  <label class="flex items-center gap-2 text-xs font-black cursor-pointer">
                    <input type="checkbox" ${d.selected !== false ? "checked" : ""} onchange="nurDraftToggle(${idx}, this.checked)" class="w-4 h-4 accent-emerald-500">
                    <span class="px-2 py-0.5 rounded-lg bg-emerald-500/15 text-emerald-400 text-[10px]">سؤال ${idx + 1}</span>
                    ${d.tag ? `<span class="px-2 py-0.5 rounded-lg bg-card border border-theme text-[10px] text-muted">${escapeHTML(d.tag)}</span>` : ""}
                  </label>
                  <button type="button" onclick="nurDraftRemove(${idx})" class="w-7 h-7 rounded-lg bg-rose-500/15 text-rose-400 hover:bg-rose-500 hover:text-white flex items-center justify-center text-xs shrink-0" aria-label="حذف"><i class="fa-solid fa-trash"></i></button>
                </div>
                <textarea rows="2" onchange="nurDraftEdit(${idx},'q',this.value)" class="sirb-input text-xs py-2">${escapeHTML(d.q)}</textarea>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  ${d.options.map((opt, oi) => `
                    <label class="flex items-center gap-1.5">
                      <input type="radio" name="nur-draft-ans-${idx}" value="${oi}" ${d.answer === oi ? "checked" : ""} onchange="nurDraftEdit(${idx},'answer',${oi})" class="w-3.5 h-3.5 accent-emerald-500 shrink-0">
                      <input type="text" value="${escapeHTML(opt)}" onchange="nurDraftEditOpt(${idx},${oi},this.value)" class="sirb-input text-xs py-1.5 ${d.answer === oi ? "border-emerald-500/70" : ""}">
                    </label>
                  `).join("")}
                </div>
                <input type="text" value="${escapeHTML(d.explain || "")}" onchange="nurDraftEdit(${idx},'explain',this.value)" class="sirb-input text-[11px] py-1.5" placeholder="شرح الإجابة (اختياري)">
              </div>
            `).join("")}
          </div>

          <div class="flex flex-wrap items-center gap-2.5 pt-2">
            <button type="button" onclick="nurSaveDraftsToBank()" ${!selectedDraftCount ? "disabled" : ""} class="btn-primary flex-1 py-3 text-xs">
              <i class="fa-solid fa-database"></i> حفظ المحدد في بنك الدفعة (${selectedDraftCount})
            </button>
            <button type="button" onclick="nurQuizFromDrafts()" ${!selectedDraftCount ? "disabled" : ""} class="btn-accent flex-1 py-3 text-xs">
              <i class="fa-solid fa-play"></i> اختبرني فيها الآن مباشرة (${selectedDraftCount})
            </button>
          </div>
        </div>
      ` : ""}
    </section>`;
}

// ---- External CDN Lazy Loaders for PDF & Word (.docx) ------------------------
const nurLibPromises = {};
function nurLoadScriptOnce(url) {
  if (nurLibPromises[url]) return nurLibPromises[url];
  nurLibPromises[url] = new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = url;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("تعذر تحميل مكتبة قراءة الملف — تأكد من الاتصال بالإنترنت"));
    document.head.appendChild(s);
  });
  return nurLibPromises[url];
}

async function nurExtractTextFromFile(file) {
  const name = (file.name || "").toLowerCase();
  const type = (file.type || "").toLowerCase();

  if (name.endsWith(".txt") || name.endsWith(".md") || name.endsWith(".csv") || name.endsWith(".json") || type.startsWith("text/")) {
    return await file.text();
  }

  if (name.endsWith(".pdf") || type.includes("pdf")) {
    await nurLoadScriptOnce("https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js");
    if (!window.pdfjsLib) throw new Error("تعذر تشغيل قارئ PDF");
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
    const buf = await file.arrayBuffer();
    const pdf = await window.pdfjsLib.getDocument({ data: buf }).promise;
    const maxPages = Math.min(pdf.numPages, 150);
    let fullText = "";
    for (let p = 1; p <= maxPages; p++) {
      const page = await pdf.getPage(p);
      const tc = await page.getTextContent();
      let lastY = null;
      let pageStr = "";
      for (const item of tc.items) {
        const y = item.transform ? Math.round(item.transform[5]) : null;
        if (lastY !== null && y !== null && Math.abs(y - lastY) > 6) pageStr += "\n";
        pageStr += (item.str || "") + " ";
        lastY = y;
      }
      fullText += pageStr + "\n\n";
    }
    return fullText;
  }

  if (name.endsWith(".docx") || type.includes("wordprocessingml")) {
    await nurLoadScriptOnce("https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.8.0/mammoth.browser.min.js");
    if (!window.mammoth) throw new Error("تعذر تشغيل قارئ ملفات Word");
    const buf = await file.arrayBuffer();
    const res = await window.mammoth.extractRawText({ arrayBuffer: buf });
    return res.value || "";
  }

  throw new Error("صيغة الملف غير مدعومة — استخدم PDF أو Word (.docx) أو TXT أو CSV");
}

function nurParseCSVLine(line) {
  const out = [];
  let cur = "", inQ = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQ && line[i + 1] === '"') { cur += '"'; i++; }
      else inQ = !inQ;
    } else if ((ch === "," || ch === ";" || ch === "\t") && !inQ) {
      out.push(cur.trim()); cur = "";
    } else {
      cur += ch;
    }
  }
  out.push(cur.trim());
  return out;
}

function nurParseStructuredCSVorJSON(raw, fileName) {
  const trimmed = raw.trim();
  if (fileName.endsWith(".json") || (trimmed.startsWith("[") && trimmed.endsWith("]"))) {
    try {
      const arr = JSON.parse(trimmed);
      if (Array.isArray(arr)) {
        return arr.map((x) => {
          const opts = Array.isArray(x.options) ? x.options.slice(0, 4).map(String) : [x.a || x.o1 || "", x.b || x.o2 || "", x.c || x.o3 || "", x.d || x.o4 || ""];
          while (opts.length < 4) opts.push("—");
          return { q: String(x.q || x.question || "").trim(), options: opts, answer: Math.max(0, Math.min(3, Number(x.answer ?? 0))), explain: String(x.explain || x.explanation || ""), selected: true, tag: "استيراد JSON" };
        }).filter((x) => x.q.length >= 4);
      }
    } catch {}
  }

  if (fileName.endsWith(".csv")) {
    const lines = trimmed.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const out = [];
    for (let i = 0; i < lines.length; i++) {
      const cols = nurParseCSVLine(lines[i]);
      if (cols.length < 5) continue;
      if (i === 0 && /question|السؤال|نص السؤال/i.test(cols[0])) continue;
      const q = cols[0];
      const options = cols.slice(1, 5);
      let ans = 0;
      if (cols[5]) {
        const aRaw = cols[5].trim().toUpperCase();
        const map = { "1": 0, "2": 1, "3": 2, "4": 3, "A": 0, "B": 1, "C": 2, "D": 3, "أ": 0, "ب": 1, "ج": 2, "د": 3 };
        ans = map[aRaw] !== undefined ? map[aRaw] : (Math.max(0, Math.min(3, parseInt(aRaw, 10) - 1)) || 0);
      }
      if (q && options.every(Boolean)) {
        out.push({ q, options, answer: ans, explain: cols[6] || "", selected: true, tag: "استيراد CSV" });
      }
    }
    if (out.length) return out;
  }
  return [];
}

function nurExtractExistingMCQs(rawText) {
  const lines = rawText.replace(/\r/g, "").split("\n").map((l) => l.trim()).filter(Boolean);
  const optRe = /^(?:[\(\[\s]*)?([A-Da-d]|أ|ب|ج|د|ا)[\)\.\-\:\]]\s*(.+)$/;
  const ansRe = /^(?:answer|ans|correct|الإجابة|الاجابة|الجواب|الحل|الاجابه|الإجابه)\s*[:\-\=]?\s*([A-Da-d1-4]|أ|ب|ج|د|ا)/i;
  const qStartRe = /^(?:(?:Q|س|سؤال)?\s*\d+[\)\.\-\:]\s*|\?\s*|[-•]\s*)(.+)$/i;
  const letterIdx = { a: 0, b: 1, c: 2, d: 3, "1": 0, "2": 1, "3": 2, "4": 3, "أ": 0, "ا": 0, "ب": 1, "ج": 2, "د": 3 };

  const results = [];
  let cur = null;

  const pushCur = () => {
    if (!cur || !cur.q || cur.options.length < 2) return;
    while (cur.options.length < 4) cur.options.push("جميع ما سبق / لا شيء مما سبق");
    results.push({
      q: cur.q.slice(0, 295),
      options: cur.options.slice(0, 4).map((o) => o.slice(0, 118)),
      answer: Math.max(0, Math.min(3, cur.answer)),
      explain: (cur.explain || "").slice(0, 195),
      selected: true,
      tag: "مستخرج من الملف"
    });
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const am = line.match(ansRe);
    if (am && cur) {
      const k = am[1].toLowerCase();
      if (letterIdx[k] !== undefined) cur.answer = letterIdx[k];
      continue;
    }
    const om = line.match(optRe);
    if (om && cur) {
      let optText = om[2].trim();
      if (/[\*✓✔]|\(صح\)|\(correct\)/i.test(optText)) {
        cur.answer = cur.options.length;
        optText = optText.replace(/[\*✓✔]|\(صح\)|\(correct\)/gi, "").trim();
      }
      if (cur.options.length < 4 && optText) cur.options.push(optText);
      continue;
    }
    // Check if this line starts a new question (has ?/؟ or numbered right before options)
    const lookAheadHasOpt = lines.slice(i + 1, i + 4).some((nl) => optRe.test(nl));
    if (lookAheadHasOpt || (/[؟?]$/.test(line) && (!cur || cur.options.length >= 2))) {
      pushCur();
      const qm = line.match(qStartRe);
      cur = { q: (qm ? qm[1] : line).trim(), options: [], answer: 0, explain: "" };
    } else if (cur && cur.options.length === 0 && cur.q.length < 220) {
      cur.q += " " + line;
    }
  }
  pushCur();
  return results;
}

function nurShuffleOpts(correct, distractors) {
  const pool = [correct];
  const seen = new Set([correct.toLowerCase()]);
  for (const d of distractors) {
    const clean = String(d || "").trim();
    if (!clean || seen.has(clean.toLowerCase())) continue;
    seen.add(clean.toLowerCase());
    pool.push(clean);
    if (pool.length === 4) break;
  }
  const fillers = ["لا شيء مما سبق", "جميع ما سبق", "غير محدد في المحاضرة", "يعتمد على حالة المريض"];
  for (const fl of fillers) {
    if (pool.length >= 4) break;
    if (!seen.has(fl.toLowerCase())) { seen.add(fl.toLowerCase()); pool.push(fl); }
  }
  const indexed = pool.slice(0, 4).map((txt, idx) => ({ txt, isRight: idx === 0 }));
  for (let i = indexed.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indexed[i], indexed[j]] = [indexed[j], indexed[i]];
  }
  return {
    options: indexed.map((x) => x.txt.slice(0, 118)),
    answer: indexed.findIndex((x) => x.isRight)
  };
}

function nurGenerateQuestionsFromLecture(rawText, limit) {
  const cleanText = rawText
    .replace(/\r/g, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n");

  const rawSegments = cleanText
    .replace(/([\.!؟?])\s+/g, "$1\n").split(/\n+/)
    .map((s) => s.replace(/^[•\-–—\*\d+\)\.\s]+/, "").trim())
    .filter((s) => s.length >= 18 && s.length <= 360);

  const defs = [];
  const nums = [];
  const facts = [];
  const termPool = [];

  for (const seg of rawSegments) {
    // 1. Definition / Term: Explanation patterns (Arabic & English)
    let m = seg.match(/^([^:–—\-]{3,55})\s*(?::|—|–|\s-\s)\s*(.{14,220})$/);
    if (!m) m = seg.match(/^([\u0600-\u06FFa-zA-Z0-9\s\/\(\)]{3,50}?)\s+(?:هو|هي|يعرف بأنه|يُعرّف بأنه|تعرف بأنها|يشير إلى|is defined as|refers to|is the|are the|means)\s+(.{14,220})$/i);
    if (m) {
      const term = m[1].trim();
      const desc = m[2].trim();
      if (term.split(/\s+/).length <= 7 && desc.length >= 14 && !/^\d+$/.test(term)) {
        defs.push({ term, desc, seg });
        termPool.push(term);
        continue;
      }
    }

    // 2. Numeric / Clinical Range facts
    const nm = seg.match(/(\d+(?:\.\d+)?(?:\s*[–\-toإلى]+\s*\d+(?:\.\d+)?)?\s*(?:mg\/dL|mmHg|mEq\/L|bpm|%|mL|ml|L|kg|g|mcg|°C|°م|نبضة|نفس|ساعة|دقيقة|يوم|أسبوع|أيام|ساعات|ثانية|mmol\/L)?)/i);
    if (nm && nm[1].trim().length >= 2 && /\d/.test(nm[1]) && seg.length >= 25) {
      nums.push({ seg, val: nm[1].trim() });
      continue;
    }

    // 3. Key factual sentences
    if (seg.split(/\s+/).length >= 6) {
      facts.push(seg);
    }
  }

  // Collect extra keywords from all text for smart distractors
  const stopWords = new Set(["التي","الذي","الذين","اللواتي","حيث","عندما","بينما","خلال","ولكن","هناك","يمكن","يجب","يكون","تكون","على","إلى","من","في","عن","مع","هذا","هذه","ذلك","تلك","بشكل","أكثر","أقل","about","which","their","there","where","should","would","could","between","during","through","because","before","after","patient","nursing","normal","clinical"]);
  const keywordSet = new Set(termPool);
  for (const seg of rawSegments) {
    const words = seg.match(/[\u0600-\u06FF]{5,}|[A-Za-z][A-Za-z\-]{5,}/g) || [];
    for (const w of words) {
      if (!stopWords.has(w.toLowerCase())) keywordSet.add(w);
      if (keywordSet.size > 120) break;
    }
  }
  const allKeywords = Array.from(keywordSet);
  const generated = [];
  const usedQ = new Set();

  // Build questions from Definitions
  for (const d of defs) {
    if (generated.length >= limit) break;
    const isAr = /[\u0600-\u06FF]/.test(d.term + d.desc);
    const otherTerms = defs.filter((x) => x.term !== d.term).map((x) => x.term);
    const distractors = otherTerms.length >= 3 ? otherTerms : otherTerms.concat(allKeywords.filter((k) => k !== d.term));
    const qText = isAr
      ? `ما المصطلح أو المفهوم الذي ينطبق على الوصف التالي: «${d.desc.slice(0, 175)}»؟`
      : `Which term best matches: "${d.desc.slice(0, 175)}"?`;
    if (usedQ.has(qText)) continue;
    usedQ.add(qText);
    const built = nurShuffleOpts(d.term, distractors);
    generated.push({
      q: qText,
      options: built.options,
      answer: built.answer,
      explain: `${d.term}: ${d.desc}`.slice(0, 195),
      selected: true,
      tag: "توليد تلقائي (تعريف)"
    });
  }

  // Build questions from Numeric / Clinical Values
  for (const n of nums) {
    if (generated.length >= limit) break;
    const blanked = n.seg.replace(n.val, " ______ ");
    if (blanked === n.seg) continue;
    const isAr = /[\u0600-\u06FF]/.test(n.seg);
    const qText = (isAr ? `أكمل القيمة الصحيحة في العبارة التالية: ${blanked}` : `Choose the correct value to complete: ${blanked}`).slice(0, 290);
    if (usedQ.has(qText)) continue;
    usedQ.add(qText);

    // Create plausible numeric distractors from same unit or nearby numbers
    const sameDocVals = nums.filter((x) => x.val !== n.val).map((x) => x.val);
    const numMatch = n.val.match(/(\d+(?:\.\d+)?)(.*)/);
    const synthetic = [];
    if (numMatch) {
      const base = parseFloat(numMatch[1]);
      const rest = numMatch[2] || "";
      if (!isNaN(base) && base > 0) {
        synthetic.push(`${Math.max(1, Math.round(base * 0.7))}${rest}`);
        synthetic.push(`${Math.round(base * 1.4)}${rest}`);
        synthetic.push(`${Math.round(base * 1.8)}${rest}`);
      }
    }
    const built = nurShuffleOpts(n.val, sameDocVals.concat(synthetic));
    generated.push({
      q: qText,
      options: built.options,
      answer: built.answer,
      explain: n.seg.slice(0, 195),
      selected: true,
      tag: "توليد تلقائي (قيم وأرقام)"
    });
  }

  // Build Fill-in-the-Blank questions from Factual Sentences
  for (const f of facts) {
    if (generated.length >= limit) break;
    const candidates = (f.match(/[\u0600-\u06FF]{5,}|[A-Za-z][A-Za-z\-]{5,}/g) || [])
      .filter((w) => !stopWords.has(w.toLowerCase()));
    if (!candidates.length) continue;
    // Pick the longest informative keyword
    candidates.sort((a, b) => b.length - a.length);
    const target = candidates[0];
    const blanked = f.replace(target, " ______ ");
    const isAr = /[\u0600-\u06FF]/.test(f);
    const qText = (isAr ? `اختر الكلمة الصحيحة لإكمال العبارة: ${blanked}` : `Fill in the blank: ${blanked}`).slice(0, 290);
    if (usedQ.has(qText)) continue;
    usedQ.add(qText);

    const sameLangDistractors = allKeywords.filter((k) => k !== target && (/[\u0600-\u06FF]/.test(k) === /[\u0600-\u06FF]/.test(target)));
    const built = nurShuffleOpts(target, sameLangDistractors.sort(() => Math.random() - 0.5));
    generated.push({
      q: qText,
      options: built.options,
      answer: built.answer,
      explain: f.slice(0, 195),
      selected: true,
      tag: "توليد تلقائي (فهم النص)"
    });
  }

  return generated.slice(0, limit);
}

function nurReconvertLastFile() {
  if (ui.nurLastRawText) {
    nurConvertTextToQuestions(ui.nurLastRawText, ui.nurLastSourceName || "ملف مرفوع");
  }
}

function nurConvertTextToQuestions(rawText, sourceName) {
  ui.nurLastRawText = rawText;
  ui.nurLastSourceName = sourceName || "ملف مرفوع";
  if (!ui.nurDraftTitle) {
    ui.nurDraftTitle = String(sourceName || "").replace(/\.[^/.]+$/, "").trim() || "أسئلة من ملف";
  }
  const limit = Number(ui.nurFileCount || 10);
  const mode = ui.nurFileMode || "auto";
  const lowerName = String(sourceName || "").toLowerCase();

  let qs = [];
  let method = "";

  // 1) CSV / JSON direct structured import
  qs = nurParseStructuredCSVorJSON(rawText, lowerName);
  if (qs.length) {
    method = "استيراد منظم";
  } else {
    // 2) Try extracting pre-formatted MCQs
    const extracted = mode !== "generate" ? nurExtractExistingMCQs(rawText) : [];
    if (extracted.length && mode === "extract") {
      qs = extracted;
      method = "استخراج أسئلة جاهزة";
    } else if (extracted.length >= Math.min(3, limit) && mode === "auto") {
      qs = extracted;
      method = "استخراج أسئلة جاهزة";
    } else {
      // 3) Generate smart MCQs from lecture/summary content (and combine with any extracted ones)
      const gen = nurGenerateQuestionsFromLecture(rawText, Math.max(limit - extracted.length, limit));
      qs = extracted.concat(gen);
      method = extracted.length ? "استخراج + توليد ذكي" : "توليد ذكي من محتوى الملف";
    }
  }

  qs = qs.slice(0, limit);
  if (!qs.length) {
    showToast("لم نجد نصاً كافياً لتوليد الأسئلة — تأكد أن ملف PDF نصي وليس صوراً ممسوحة ضوئياً", "error");
    return;
  }

  ui.nurDraftQs = qs;
  ui.nurDraftMeta = { name: sourceName || "نص ملصوق", method };
  showToast(`تم تحويل الملف إلى ${qs.length} سؤال جاهز للمراجعة!`, "success");
  renderCurrentPage();
}

async function nurProcessQFile(file) {
  if (!file) return;
  if (file.size > 100 * 1024 * 1024) {
    showToast("حجم الملف كبير جداً (الحد الأقصى 100 ميجابايت)", "error");
    return;
  }
  ui.nurDraftTitle = String(file.name || "").replace(/\.[^/.]+$/, "").trim();
  ui.nurFileBusy = true;
  renderCurrentPage();
  try {
    const text = await nurExtractTextFromFile(file);
    if (!text || text.trim().length < 20) {
      showToast("تعذر استخراج نص كافٍ من الملف (إذا كان الـ PDF صوراً ممسوحة ضوئياً الصق النص يدوياً)", "error");
    } else {
      nurConvertTextToQuestions(text, file.name);
    }
  } catch (err) {
    console.warn("File-to-questions error:", err);
    showToast(err.message || "تعذر قراءة الملف وتحويله", "error");
  } finally {
    ui.nurFileBusy = false;
    renderCurrentPage();
  }
}

function nurHandleQFileUpload(ev) {
  const file = ev && ev.target && ev.target.files && ev.target.files[0];
  if (ev && ev.target) ev.target.value = "";
  if (file) nurProcessQFile(file);
}

function nurHandleQFileDrop(ev) {
  const file = ev && ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files[0];
  if (file) nurProcessQFile(file);
}

function nurConvertPastedText() {
  const el = document.getElementById("nur-qpaste-text");
  const txt = el ? el.value.trim() : "";
  if (txt.length < 20) {
    showToast("الصق نصاً أطول قليلاً ليتمكن النظام من توليد الأسئلة", "error");
    return;
  }
  nurConvertTextToQuestions(txt, "نص ملصوق");
}

function nurDraftToggle(idx, checked) {
  if (ui.nurDraftQs[idx]) ui.nurDraftQs[idx].selected = checked;
  renderCurrentPage();
}
function nurToggleAllDrafts(val) {
  (ui.nurDraftQs || []).forEach((d) => { d.selected = val; });
  renderCurrentPage();
}
function nurDraftRemove(idx) {
  ui.nurDraftQs.splice(idx, 1);
  if (!ui.nurDraftQs.length) ui.nurDraftMeta = null;
  renderCurrentPage();
}
function nurClearDraftQs() {
  ui.nurDraftQs = [];
  ui.nurDraftMeta = null;
  ui.nurDraftTitle = "";
  ui.nurLastRawText = "";
  renderCurrentPage();
}
function nurDraftEdit(idx, field, val) {
  if (!ui.nurDraftQs[idx]) return;
  ui.nurDraftQs[idx][field] = field === "answer" ? Number(val) : String(val).trim();
  if (field === "answer") renderCurrentPage();
}
function nurDraftEditOpt(idx, optIdx, val) {
  if (!ui.nurDraftQs[idx] || !ui.nurDraftQs[idx].options) return;
  ui.nurDraftQs[idx].options[optIdx] = String(val).trim();
}

function nurSaveDraftsToBank() {
  if (!ui.nurQCourse) { showToast("اختر مقرراً أولاً", "error"); return; }
  const picked = (ui.nurDraftQs || []).filter((d) => d.selected !== false && d.q && d.options && d.options.length >= 2);
  if (!picked.length) { showToast("حدد سؤالاً واحداً على الأقل", "error"); return; }
  if (!Array.isArray(shared.nurQBank)) shared.nurQBank = [];
  const srcName = ui.nurDraftMeta ? ui.nurDraftMeta.name : "";
  picked.forEach((d) => {
    const opts = d.options.slice(0, 4).map((o) => o || "—");
    while (opts.length < 4) opts.push("—");
    shared.nurQBank.push({
      id: genId("nq"),
      courseCode: ui.nurQCourse,
      q: d.q.slice(0, 300),
      options: opts,
      answer: Math.max(0, Math.min(3, Number(d.answer || 0))),
      explain: (d.explain || "").slice(0, 200),
      sourceFile: srcName,
      setTitle: (ui.nurDraftTitle || srcName || "أسئلة عامة").trim(),
      by: ui.currentUser.name,
      byUnid: String(ui.currentUser.unid),
      createdAt: Date.now()
    });
  });
  ui.nurDraftQs = [];
  ui.nurDraftMeta = null;
  ui.nurDraftTitle = "";
  ui.nurLastRawText = "";
  persistShared();
  showToast(`تمت إضافة ${picked.length} سؤال إلى بنك الدفعة بنجاح!`, "success");
  renderCurrentPage();
}

function nurQuizFromDrafts() {
  const picked = (ui.nurDraftQs || []).filter((d) => d.selected !== false && d.q && d.options && d.options.length >= 2);
  if (!picked.length) { showToast("حدد سؤالاً واحداً على الأقل", "error"); return; }
  const list = picked.map((d) => ({
    courseCode: ui.nurQCourse || "اختبار سريع",
    q: d.q,
    options: d.options.slice(0, 4),
    answer: Math.max(0, Math.min(3, Number(d.answer || 0))),
    explain: d.explain || ""
  }));
  ui.nurQuiz = { list, i: 0, score: 0, ans: null, start: Date.now() };
  renderCurrentPage();
}

function nurDownloadSampleCSV() {
  const bom = "\uFEFF";
  const csv = bom + [
    "السؤال,الخيار 1,الخيار 2,الخيار 3,الخيار 4,رقم الإجابة الصحيحة,الشرح",
    '"ما المعدل الطبيعي لنبض القلب للبالغ؟","60-100 نبضة/دقيقة","20-40 نبضة/دقيقة","120-160 نبضة/دقيقة","10-20 نبضة/دقيقة",1,"المعدل الطبيعي للبالغين هو 60 إلى 100 نبضة في الدقيقة."',
    '"ما النطاق الطبيعي لتشبع الأكسجين SpO2؟","70-80%","95-100%","50-60%","80-85%",2,"التشبع الطبيعي للأكسجين في الدم يتراوح بين 95% و100%."'
  ].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "sirb-qbank-template.csv";
  document.body.appendChild(a);
  a.click();
  a.remove();
  showToast("تم تحميل نموذج CSV — يمكنك تعبئته ورفعه مباشرة!", "success");
}

function nurAddQ(ev) {
  ev.preventDefault();
  const q = document.getElementById("nur-q-text").value.trim();
  const options = [0, 1, 2, 3].map((i) => document.getElementById("nur-q-o" + i).value.trim());
  const ansEl = document.querySelector('input[name="nur-q-ans"]:checked');
  if (!q || options.some((o) => !o) || !ansEl) { showToast("أكمل السؤال والخيارات الأربعة", "error"); return; }
  if (!ui.nurQCourse) { showToast("لا يوجد مقرر لإضافة السؤال له", "error"); return; }
  if (!Array.isArray(shared.nurQBank)) shared.nurQBank = [];
  shared.nurQBank.push({
    id: genId("nq"), courseCode: ui.nurQCourse, q, options, answer: +ansEl.value,
    explain: document.getElementById("nur-q-exp").value.trim(),
    by: ui.currentUser.name, byUnid: String(ui.currentUser.unid), createdAt: Date.now()
  });
  persistShared();
  showToast("أُضيف السؤال لبنك الدفعة", "success");
  renderCurrentPage();
}
function nurDeleteQ(id) {
  const q = (shared.nurQBank || []).find((x) => x.id === id);
  if (!q) return;
  if (!(isEffectiveAdmin() || String(q.byUnid) === String(ui.currentUser.unid))) return;
  if (!confirm("حذف هذا السؤال من البنك؟")) return;
  shared.nurQBank = shared.nurQBank.filter((x) => x.id !== id);
  persistShared();
  renderCurrentPage();
}
function nurStartQuiz(setTitle) {
  let pool = nurBank().filter((q) => q.courseCode === ui.nurQCourse);
  if (setTitle) pool = pool.filter((q) => (q.setTitle || q.sourceFile || "أسئلة عامة في المقرر").trim() === setTitle);
  const list = pool.slice().sort(() => Math.random() - 0.5).slice(0, setTitle ? 50 : 10);
  if (!list.length) return;
  ui.nurQuiz = { list, i: 0, score: 0, ans: null, start: Date.now(), setTitle: setTitle || "", isWrongReview: false };
  renderCurrentPage();
}
function nurStartWrongQuiz(allCourses) {
  const allWrong = nurP().wrongQs || [];
  const pool = allCourses ? allWrong : allWrong.filter((q) => q.courseCode === ui.nurQCourse);
  const list = pool.slice().sort(() => Math.random() - 0.5).slice(0, 50);
  if (!list.length) {
    showToast("لا توجد أخطاء مسجلة حالياً — مستواك ممتاز!", "info");
    return;
  }
  ui.nurQuiz = { list, i: 0, score: 0, ans: null, start: Date.now(), setTitle: "مراجعة أسئلتي الصعبة", isWrongReview: true };
  renderCurrentPage();
}
function nurRemoveWrongQ(qid) {
  const p = nurP();
  p.wrongQs = (p.wrongQs || []).filter((x) => String(x.id) !== String(qid));
  nurSave();
  renderCurrentPage();
  showToast("تمت إزالة السؤال من قائمة الأسئلة الصعبة!", "success");
}
function nurAnswer(i) {
  const z = ui.nurQuiz;
  if (!z || z.ans !== null) return;
  z.ans = i;
  const curQ = z.list[z.i];
  const p = nurP();
  if (i === curQ.answer) {
    z.score++;
    if (typeof sbBurstGlobalConfetti === "function") sbBurstGlobalConfetti();
    ui.nurLastQuizFeedback = "ok";
    const beforeLen = p.wrongQs.length;
    p.wrongQs = p.wrongQs.filter((x) => String(x.id) !== String(curQ.id));
    if (p.wrongQs.length < beforeLen) {
      nurSave();
      showToast("رائع! أتقنت هذا السؤال وتمت إزالته من أسئلتك الصعبة ✓", "success");
    }
  } else {
    ui.nurLastQuizFeedback = "bad";
    const existing = p.wrongQs.find((x) => String(x.id) === String(curQ.id));
    if (existing) {
      existing.wrongCount = (existing.wrongCount || 1) + 1;
      existing.lastWrongAt = Date.now();
    } else {
      p.wrongQs.unshift({
        id: curQ.id,
        courseCode: curQ.courseCode,
        q: curQ.q,
        options: Array.isArray(curQ.options) ? curQ.options.slice() : [],
        answer: curQ.answer,
        explain: curQ.explain || "",
        setTitle: curQ.setTitle || curQ.sourceFile || "",
        wrongCount: 1,
        lastWrongAt: Date.now()
      });
    }
    nurSave();
  }
  renderCurrentPage();
}
function nurNextQ() {
  const z = ui.nurQuiz;
  if (!z) return;
  z.i++; z.ans = null;
  if (z.i >= z.list.length) {
    const pct = Math.round((z.score / z.list.length) * 100);
    const rec = nurP().quiz[ui.nurQCourse] || { best: 0, attempts: 0 };
    rec.attempts++; rec.best = Math.max(rec.best, pct);
    nurP().quiz[ui.nurQCourse] = rec;
    nurSave();
  }
  renderCurrentPage();
}
function nurQuizHTML() {
  const z = ui.nurQuiz;
  if (z.i >= z.list.length) {
    const pct = Math.round((z.score / z.list.length) * 100);
    return `
      <section class="bg-card border border-theme rounded-3xl p-6 text-center space-y-4 max-w-xl mx-auto">
        <div class="text-5xl font-black ${pct >= 80 ? "text-emerald-400" : pct >= 60 ? "text-amber-400" : "text-rose-400"}">${pct}%</div>
        <div class="font-black">${z.score} من ${z.list.length} إجابة صحيحة</div>
        <p class="text-xs text-muted">${pct >= 80 ? "ممتاز! مستواك قوي في هذا المقرر." : pct >= 60 ? "جيد، راجع الأسئلة اللي غلطت فيها وأعد المحاولة." : "يحتاج مراجعة — ارجع للتجميعات والملخصات ثم أعد الاختبار."}</p>
        <div class="flex flex-wrap justify-center gap-2">
          <button onclick="nurStartQuiz()" class="btn-primary text-xs px-5 py-3"><i class="fa-solid fa-rotate-right"></i> اختبار جديد</button>
          ${(nurP().wrongQs || []).filter((q) => q.courseCode === ui.nurQCourse).length ? `<button onclick="nurStartWrongQuiz(false)" class="px-5 py-3 rounded-2xl bg-rose-500 text-white text-xs font-black"><i class="fa-solid fa-fire ml-1"></i> راجع أخطائي (${(nurP().wrongQs || []).filter((q) => q.courseCode === ui.nurQCourse).length})</button>` : ""}
          <button onclick="ui.nurQuiz=null;renderCurrentPage()" class="px-5 py-3 rounded-2xl bg-soft border border-theme text-xs font-extrabold">رجوع للبنك</button>
        </div>
      </section>`;
  }
  const q = z.list[z.i];
  return `
    <section class="bg-card border border-theme rounded-3xl p-5 space-y-4 max-w-2xl mx-auto">
      <div class="flex items-center justify-between text-[11px] font-extrabold text-muted">
        <span>${escapeHTML(q.courseCode)} • سؤال ${z.i + 1} من ${z.list.length}</span>
        <span>صح: <b class="text-emerald-400">${z.score}</b></span>
      </div>
      <div class="h-2 rounded-full bg-soft overflow-hidden"><div class="h-full bg-emerald-500 transition-all" style="width:${(z.i / z.list.length) * 100}%"></div></div>
      <h3 class="font-black text-base leading-7">${escapeHTML(q.q)}</h3>
      <div class="space-y-2.5">
        ${q.options.map((o, i) => {
          let cls = "border-theme bg-soft hover:border-emerald-500/60";
          let badge = "";
          if (z.ans !== null) {
            if (i === q.answer) {
              cls = "border-green-500 bg-green-500/20 text-green-300 shadow-md";
              badge = '<span class="px-2.5 py-0.5 rounded-full bg-green-500 text-slate-950 text-[10px] font-black shrink-0"><i class="fa-solid fa-check ml-1"></i>إجابة صحيحة</span>';
            } else if (i === z.ans) {
              cls = "border-rose-500 bg-rose-500/20 text-rose-300 shadow-md";
              badge = '<span class="px-2.5 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-black shrink-0"><i class="fa-solid fa-xmark ml-1"></i>إجابة خاطئة</span>';
            } else {
              cls = "border-theme bg-soft opacity-50";
            }
          }
          return `<button onclick="nurAnswer(${i})" ${z.ans !== null ? "disabled" : ""} class="w-full text-right p-3.5 rounded-2xl border-2 ${cls} text-sm font-extrabold transition flex items-center justify-between gap-2"><span>${escapeHTML(o)}</span>${badge}</button>`;
        }).join("")}
      </div>
      ${z.ans !== null ? `
        <div class="p-3.5 rounded-2xl border ${z.ans === q.answer ? "bg-green-500/15 border-green-500/40 text-green-300" : "bg-rose-500/15 border-rose-500/40 text-rose-300"} text-xs font-black flex items-center gap-2">
          <i class="fa-solid ${z.ans === q.answer ? "fa-circle-check text-green-400" : "fa-circle-xmark text-rose-400"} text-base"></i>
          <span>${z.ans === q.answer ? "أحسنت! إجابتك صحيحة 🎉" : "إجابة خاطئة — الإجابة الصحيحة موضحة باللون الأخضر أعلاه"}</span>
        </div>
        ${q.explain ? `<div class="p-3 rounded-2xl bg-soft/70 border border-theme text-xs leading-6"><i class="fa-regular fa-lightbulb text-amber-400 ml-1"></i>${escapeHTML(q.explain)}</div>` : ""}
        <button onclick="nurNextQ()" class="btn-primary w-full justify-center text-sm py-3">${z.i + 1 < z.list.length ? "السؤال التالي" : "عرض النتيجة"} <i class="fa-solid fa-arrow-left"></i></button>` : ""}

      <button onclick="if(confirm('إنهاء الاختبار؟')){ui.nurQuiz=null;renderCurrentPage()}" class="w-full text-[11px] text-muted font-bold py-2">إنهاء الاختبار</button>
    </section>`;
}

// ---- Flashcards -------------------------------------------------------------
function nurDeckCards() {
  if (ui.nurDeck === "mine") return nurP().cards.map((c, idx) => [c.f, c.b, idx]);
  const hidden = (nurP().hiddenCards && nurP().hiddenCards[ui.nurDeck]) || [];
  return (NUR_DECKS[ui.nurDeck] || NUR_DECKS.terms).cards
    .map((c, idx) => [c[0], c[1], idx])
    .filter((c) => !hidden.includes(c[2]));
}
function nurDelCurrentCard() {
  const cards = nurDeckCards();
  if (!cards.length) return;
  const i = Math.min(ui.nurCardI, Math.max(0, cards.length - 1));
  const origIdx = cards[i][2];
  if (ui.nurDeck === "mine") {
    nurP().cards.splice(origIdx, 1);
  } else {
    if (!nurP().hiddenCards) nurP().hiddenCards = {};
    if (!Array.isArray(nurP().hiddenCards[ui.nurDeck])) nurP().hiddenCards[ui.nurDeck] = [];
    if (!nurP().hiddenCards[ui.nurDeck].includes(origIdx)) nurP().hiddenCards[ui.nurDeck].push(origIdx);
  }
  nurSave();
  ui.nurCardI = Math.max(0, i - 1);
  showToast("تم حذف البطاقة", "info");
  renderCurrentPage();
}
function nurRestoreDeckCards() {
  if (nurP().hiddenCards && nurP().hiddenCards[ui.nurDeck]) {
    delete nurP().hiddenCards[ui.nurDeck];
    nurSave();
    ui.nurCardI = 0;
    showToast("تمت استعادة البطاقات المحذوفة", "success");
    renderCurrentPage();
  }
}
function nurSetDeck(d) { ui.nurDeck = d; ui.nurCardI = 0; renderCurrentPage(); }
function nurFlip() { const el = document.getElementById("nur-flip"); if (el) el.classList.toggle("nur-on"); }
function nurCardMove(d) { const n = nurDeckCards().length; if (!n) return; ui.nurCardI = (ui.nurCardI + d + n) % n; renderCurrentPage(); }
function nurCardsHTML() {
  const cards = nurDeckCards();
  const i = Math.min(ui.nurCardI, Math.max(0, cards.length - 1));
  const c = cards[i];
  return `
    <section class="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div class="lg:col-span-7 bg-card border border-theme rounded-3xl p-5 space-y-4">
        <div class="flex flex-wrap gap-2">
          ${nurTabBtn("terms", ui.nurDeck, "مصطلحات طبية", "fa-spell-check", "nurSetDeck")}
          ${nurTabBtn("normals", ui.nurDeck, "القيم الطبيعية", "fa-heart-pulse", "nurSetDeck")}
          ${nurTabBtn("mine", ui.nurDeck, "بطاقاتي (" + nurP().cards.length + ")", "fa-user-pen", "nurSetDeck")}
        </div>
        ${c ? `
          <div id="nur-flip" class="nur-flip" role="button" tabindex="0" aria-label="اقلب البطاقة" onclick="nurFlip()" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();nurFlip()}">
            <div class="nur-flip-in">
              <div class="nur-face">${escapeHTML(c[0])}</div>
              <div class="nur-face nur-back">${escapeHTML(c[1])}</div>
            </div>
          </div>
          <div class="flex items-center justify-between gap-2">
            <button onclick="nurCardMove(1)" class="px-4 py-2.5 rounded-xl bg-soft border border-theme text-xs font-extrabold"><i class="fa-solid fa-arrow-right ml-1"></i> التالية</button>
            <span class="text-xs font-extrabold text-muted">${i + 1} / ${cards.length} • اضغط البطاقة لتقلبها</span>
            <button onclick="nurCardMove(-1)" class="px-4 py-2.5 rounded-xl bg-soft border border-theme text-xs font-extrabold">السابقة <i class="fa-solid fa-arrow-left mr-1"></i></button>
          </div>
          <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button type="button" onclick="nurDelCurrentCard()" class="px-3.5 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500 hover:text-white text-rose-400 text-xs font-extrabold transition inline-flex items-center gap-1.5">
              <i class="fa-solid fa-trash"></i> حذف هذه البطاقة
            </button>
            ${(ui.nurDeck !== "mine" && nurP().hiddenCards && nurP().hiddenCards[ui.nurDeck] && nurP().hiddenCards[ui.nurDeck].length) ? `
              <button type="button" onclick="nurRestoreDeckCards()" class="px-3 py-2 rounded-xl bg-soft border border-theme text-[11px] font-extrabold text-emerald-400">
                <i class="fa-solid fa-rotate-left ml-1"></i> استعادة المحذوف (${nurP().hiddenCards[ui.nurDeck].length})
              </button>` : ""}
          </div>
          ${ui.nurDeck === "normals" ? '<p class="text-[11px] text-muted">قيم مرجعية تقريبية للبالغين، وقد تختلف حسب مختبر المستشفى والمرجع المعتمد في مقررك.</p>' : ""}
        ` : '<div class="p-8 text-center text-xs text-muted bg-soft/60 rounded-2xl border border-dashed border-theme"><i class="fa-regular fa-clone text-2xl block mb-2 text-amber-400"></i>ما عندك بطاقات خاصة بعد — أضف أول بطاقة من النموذج.</div>'}
      </div>
      <form onsubmit="nurAddCard(event)" class="lg:col-span-5 bg-card border border-theme rounded-3xl p-5 space-y-3">
        <h3 class="font-black text-sm flex items-center gap-2"><i class="fa-solid fa-plus text-amber-400"></i> بطاقة جديدة لك</h3>
        <input id="nur-c-f" required maxlength="120" class="sirb-input" placeholder="الوجه: مصطلح أو سؤال">
        <input id="nur-c-b" required maxlength="200" class="sirb-input" placeholder="الخلف: المعنى أو الجواب">
        <button type="submit" class="btn-primary w-full justify-center text-xs py-3"><i class="fa-solid fa-check"></i> إضافة لبطاقاتي</button>
        ${nurP().cards.length ? `
          <div class="space-y-1.5 max-h-56 overflow-y-auto pt-1">
            ${nurP().cards.map((x, k) => `<div class="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-soft border border-theme text-xs"><span class="truncate font-bold">${escapeHTML(x.f)}</span><button type="button" onclick="nurDelCard(${k})" class="text-rose-400 px-1" aria-label="حذف البطاقة"><i class="fa-solid fa-trash"></i></button></div>`).join("")}
          </div>` : ""}
      </form>
    </section>`;
}
function nurAddCard(ev) {
  ev.preventDefault();
  const f = document.getElementById("nur-c-f").value.trim(), b = document.getElementById("nur-c-b").value.trim();
  if (!f || !b) return;
  nurP().cards.push({ f, b }); nurSave();
  ui.nurDeck = "mine"; ui.nurCardI = nurP().cards.length - 1;
  showToast("أُضيفت البطاقة", "success");
  renderCurrentPage();
}
function nurDelCard(k) { nurP().cards.splice(k, 1); nurSave(); ui.nurCardI = 0; renderCurrentPage(); }

// ---- GPA + needed final ------------------------------------------------------
function nurGpaCalc() {
  const g = nurP().gpa, idx = +g.scale === 4 ? 2 : 1;
  let h = 0, pts = 0;
  (shared.courses || []).forEach((c) => {
    const gr = g.grades[c.code];
    if (!gr) return;
    const row = NUR_GRADES.find((x) => x[0] === gr);
    const cr = +c.credits || 0;
    h += cr; pts += cr * row[idx];
  });
  return { term: h ? pts / h : 0, hours: h };
}
function nurGpaSet(field, val, code) {
  const g = nurP().gpa;
  if (field === "grade") { if (val) g.grades[code] = val; else delete g.grades[code]; }
  else g[field] = val;
  nurSave();
  nurGpaRefresh();
}
function nurGpaRefresh() {
  const g = nurP().gpa, sc = +g.scale || 5, r = nurGpaCalc();
  const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  set("nur-gpa-term", r.hours ? r.term.toFixed(2) : "—");
  set("nur-gpa-hrs", r.hours);
  const cum = parseFloat(g.cum), hrs = parseFloat(g.hrs), tgt = parseFloat(g.target);
  let proj = "—", need = "—", msg = "اختر تقديراتك المتوقعة للمقررات، وأدخل معدلك التراكمي وساعاتك المجتازة.";
  if (!isNaN(cum) && !isNaN(hrs) && r.hours) {
    proj = ((cum * hrs + r.term * r.hours) / (hrs + r.hours)).toFixed(2);
    msg = `معدلك التراكمي المتوقع بعد هالترم ${proj} من ${sc}.`;
    if (!isNaN(tgt)) {
      const n = (tgt * (hrs + r.hours) - cum * hrs) / r.hours;
      need = n <= 0 ? "مضمون" : n.toFixed(2);
      msg += n > sc ? ` الوصول لـ ${tgt} يحتاج معدل فصلي ${n.toFixed(2)} وهو أعلى من ${sc}، فيحتاج أكثر من ترم.` : n <= 0 ? ` هدفك ${tgt} مضمون.` : ` للوصول لـ ${tgt} تحتاج معدل فصلي ${n.toFixed(2)} على الأقل.`;
    }
  }
  set("nur-gpa-proj", proj); set("nur-gpa-need", need); set("nur-gpa-msg", msg);
}
function nurNeedRefresh() {
  const v = (id) => parseFloat((document.getElementById(id) || {}).value);
  const now = v("nur-nd-now"), w = v("nur-nd-w"), t = v("nur-nd-t");
  const out = document.getElementById("nur-nd-out"), msg = document.getElementById("nur-nd-msg");
  if (!out) return;
  if (isNaN(now) || isNaN(w) || isNaN(t) || w <= 0) { out.textContent = "—"; msg.textContent = "أدخل مجموع درجاتك قبل النهائي ووزن النهائي."; return; }
  const need = t - now;
  out.textContent = need <= 0 ? "ضامنها" : need > w ? "غير ممكن" : `${need.toFixed(1)} / ${w}`;
  msg.textContent = need <= 0 ? "وصلت للهدف قبل النهائي." : need > w ? "الهدف أعلى من درجة النهائي كاملة — جرّب هدف أقل." : `تحتاج ${Math.round((need / w) * 100)}% من درجة النهائي.`;
}
function nurGpaHTML() {
  const g = nurP().gpa;
  const courses = shared.courses || [];
  setTimeout(() => { nurGpaRefresh(); nurNeedRefresh(); }, 0);
  return `
    <section class="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div class="lg:col-span-7 bg-card border border-theme rounded-3xl p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <h3 class="font-black text-base flex items-center gap-2"><i class="fa-solid fa-calculator text-emerald-400"></i> حاسبة المعدل الفصلي</h3>
          <select onchange="nurGpaSet('scale', this.value)" class="sirb-input" style="max-width:140px" aria-label="نظام المعدل">
            <option value="5" ${+g.scale !== 4 ? "selected" : ""}>من 5</option>
            <option value="4" ${+g.scale === 4 ? "selected" : ""}>من 4</option>
          </select>
        </div>
        <div class="space-y-2">
          ${courses.map((c) => `
            <div class="flex items-center justify-between gap-3 p-3 rounded-2xl bg-soft border border-theme">
              <div class="min-w-0"><div class="text-xs font-black truncate">${escapeHTML(c.name)}</div><div class="text-[11px] text-muted">${escapeHTML(c.code)} • ${c.credits || 0} ساعات</div></div>
              <select onchange="nurGpaSet('grade', this.value, ${nurJ(c.code)})" class="sirb-input" style="max-width:110px" aria-label="تقدير ${escapeHTML(c.name)}">
                <option value="">—</option>
                ${NUR_GRADES.map((x) => `<option ${g.grades[c.code] === x[0] ? "selected" : ""}>${x[0]}</option>`).join("")}
              </select>
            </div>`).join("") || '<div class="p-5 text-center text-xs text-muted">لا توجد مقررات مضافة للترم بعد.</div>'}
        </div>
        <div class="grid grid-cols-2 gap-3 text-center">
          <div class="p-4 rounded-2xl bg-soft border border-theme"><div id="nur-gpa-term" class="text-3xl font-black text-emerald-400">—</div><div class="text-[11px] text-muted font-bold">المعدل الفصلي المتوقع</div></div>
          <div class="p-4 rounded-2xl bg-soft border border-theme"><div id="nur-gpa-hrs" class="text-3xl font-black">0</div><div class="text-[11px] text-muted font-bold">ساعات محسوبة</div></div>
        </div>
      </div>
      <div class="lg:col-span-5 space-y-5">
        <div class="bg-card border border-theme rounded-3xl p-5 space-y-3">
          <h3 class="font-black text-sm flex items-center gap-2"><i class="fa-solid fa-chart-line text-amber-400"></i> محاكي المعدل التراكمي</h3>
          <div class="grid grid-cols-2 gap-2">
            <label class="text-[11px] font-bold text-muted">تراكمي الحالي<input type="number" step="0.01" min="0" max="5" inputmode="decimal" value="${escapeHTML(g.cum)}" oninput="nurGpaSet('cum', this.value)" class="sirb-input mt-1"></label>
            <label class="text-[11px] font-bold text-muted">الساعات المجتازة<input type="number" min="0" inputmode="numeric" value="${escapeHTML(g.hrs)}" oninput="nurGpaSet('hrs', this.value)" class="sirb-input mt-1"></label>
          </div>
          <label class="block text-[11px] font-bold text-muted">التراكمي اللي تبيه<input type="number" step="0.01" min="0" max="5" inputmode="decimal" value="${escapeHTML(g.target)}" oninput="nurGpaSet('target', this.value)" class="sirb-input mt-1"></label>
          <div class="grid grid-cols-2 gap-2 text-center">
            <div class="p-3 rounded-2xl bg-soft border border-theme"><div id="nur-gpa-proj" class="text-2xl font-black">—</div><div class="text-[11px] text-muted font-bold">تراكمي متوقع</div></div>
            <div class="p-3 rounded-2xl bg-soft border border-theme"><div id="nur-gpa-need" class="text-2xl font-black text-amber-400">—</div><div class="text-[11px] text-muted font-bold">فصلي مطلوب</div></div>
          </div>
          <p id="nur-gpa-msg" class="text-[11px] text-muted leading-5"></p>
        </div>
        <div class="bg-card border border-theme rounded-3xl p-5 space-y-3">
          <h3 class="font-black text-sm flex items-center gap-2"><i class="fa-solid fa-bullseye text-rose-400"></i> كم أحتاج في النهائي؟</h3>
          <div class="grid grid-cols-3 gap-2">
            <label class="text-[11px] font-bold text-muted">درجتي الحالية<input id="nur-nd-now" type="number" inputmode="decimal" placeholder="42" oninput="nurNeedRefresh()" class="sirb-input mt-1"></label>
            <label class="text-[11px] font-bold text-muted">وزن النهائي<input id="nur-nd-w" type="number" inputmode="decimal" placeholder="40" oninput="nurNeedRefresh()" class="sirb-input mt-1"></label>
            <label class="text-[11px] font-bold text-muted">هدفي من 100<input id="nur-nd-t" type="number" inputmode="decimal" placeholder="90" oninput="nurNeedRefresh()" class="sirb-input mt-1"></label>
          </div>
          <div class="text-center p-3 rounded-2xl bg-soft border border-theme"><div id="nur-nd-out" class="text-2xl font-black text-emerald-400">—</div><div id="nur-nd-msg" class="text-[11px] text-muted mt-1"></div></div>
        </div>
      </div>
    </section>`;
}

// ---- Absence tracker ---------------------------------------------------------
function nurAbsRows() {
  const sec = activeSection();
  return (shared.courses || []).map((c) => {
    const perWeek = (shared.weeklySchedule || []).filter((l) => l.courseCode === c.code && (!l.section || l.section === "الكل" || l.section === sec)).length || 1;
    const total = perWeek * (nurP().weeks || 15);
    const a = nurP().abs[c.code] || 0;
    return { c, perWeek, total, a, pct: total ? (a / total) * 100 : 0 };
  });
}
function nurAbsAdd(code, d) {
  const p = nurP();
  p.abs[code] = Math.max(0, (p.abs[code] || 0) + d);
  nurSave();
  if (d > 0) showToast("سُجّل الغياب لـ " + nurCourseName(code), "info");
  if (ui.page === "study") renderCurrentPage();
}
function nurAbsHTML() {
  const rows = nurAbsRows();
  return `
    <section class="bg-card border border-theme rounded-3xl p-5 space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 class="font-black text-base flex items-center gap-2"><i class="fa-solid fa-user-clock text-emerald-400"></i> متتبع الغياب</h3>
          <p class="text-[11px] text-muted mt-0.5">حد الحرمان الشائع 25% من المحاضرات — تأكد من لائحة الجامعة. التنبيه يبدأ من 15%.</p>
        </div>
        <label class="text-[11px] font-bold text-muted flex items-center gap-2">أسابيع الترم
          <input type="number" min="1" max="20" value="${nurP().weeks}" onchange="nurP().weeks=Math.max(1,Math.min(20,+this.value||15));nurSave();renderCurrentPage()" class="sirb-input" style="width:80px">
        </label>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
        ${rows.map((r) => {
          const lvl = r.pct >= 25 ? "rose" : r.pct >= 15 ? "amber" : "emerald";
          return `
          <div class="p-4 rounded-2xl bg-soft border border-theme space-y-2.5">
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0"><div class="text-xs font-black truncate">${escapeHTML(r.c.name)}</div><div class="text-[11px] text-muted">${escapeHTML(r.c.code)} • ${r.perWeek} محاضرة أسبوعياً • ${r.total} بالترم</div></div>
              <div class="flex items-center gap-1.5 shrink-0">
                <button onclick="nurAbsAdd(${nurJ(r.c.code)},-1)" class="w-8 h-8 rounded-lg bg-card border border-theme font-black" aria-label="إنقاص غياب">−</button>
                <span class="w-7 text-center font-black">${r.a}</span>
                <button onclick="nurAbsAdd(${nurJ(r.c.code)},1)" class="w-8 h-8 rounded-lg bg-card border border-theme font-black" aria-label="إضافة غياب">+</button>
              </div>
            </div>
            <div class="h-2.5 rounded-full bg-card overflow-hidden"><div class="h-full bg-${lvl}-500 transition-all" style="width:${Math.min(100, (r.pct / 25) * 100)}%"></div></div>
            <div class="text-[11px] font-bold ${lvl === "emerald" ? "text-muted" : "text-" + lvl + "-400"}">${r.pct.toFixed(1)}% غياب${r.pct >= 25 ? " — تجاوزت الحد، راجع شؤون الطلاب" : r.pct >= 15 ? " — انتبه، اقتربت من الحد" : ""} • باقي ${Math.max(0, Math.floor(r.total * 0.25) - r.a)} غياب قبل الحد</div>
          </div>`;
        }).join("") || '<div class="p-5 text-center text-xs text-muted">لا توجد مقررات مضافة للترم بعد.</div>'}
      </div>
    </section>`;
}

// ---------------------------------------------------------------------------
// CLINICAL TRAINING PAGE
// ---------------------------------------------------------------------------
function nurToggleSkill(id) {
  const s = nurP().skills;
  if (s[id]) delete s[id]; else { s[id] = todayISO(); if (typeof sbBurstGlobalConfetti === "function") sbBurstGlobalConfetti(); }
  nurSave();
  renderCurrentPage();
}
function nurAddRotation(ev) {
  ev.preventDefault();
  if (!isEffectiveAdmin()) return;
  const val = (id) => document.getElementById(id).value.trim();
  if (!Array.isArray(shared.nurRotations)) shared.nurRotations = [];
  shared.nurRotations.push({
    id: genId("rot"), section: isFounder() ? val("nur-rot-sec") : ui.currentUser.section,
    hospital: val("nur-rot-h"), dept: val("nur-rot-d"), days: val("nur-rot-days"), time: val("nur-rot-t"), notes: val("nur-rot-n"),
    by: ui.currentUser.name, createdAt: Date.now()
  });
  persistShared();
  showToast("أُضيف جدول التدريب", "success");
  renderCurrentPage();
}
function nurDelRotation(id) {
  if (!isEffectiveAdmin() || !confirm("حذف هذا التدريب؟")) return;
  shared.nurRotations = (shared.nurRotations || []).filter((r) => r.id !== id);
  persistShared();
  renderCurrentPage();
}
function nurClinicalHTML() {
  const s = nurP().skills;
  const total = NUR_SKILLS.reduce((a, g) => a + g.items.length, 0);
  const done = Object.keys(s).length;
  const skPct = total ? Math.round((done / total) * 100) : 0;
  const cRingR = 26, cRingC = 2 * Math.PI * cRingR, cRingOff = cRingC - (skPct / 100) * cRingC;
  const rots = (shared.nurRotations || []).filter((r) => matchesSection(r.section));
  const admin = isEffectiveAdmin();
  return `
    <!-- Bento Clinical Command Center -->
    <section class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div class="sb-card p-4 flex items-center gap-4">
        <div class="relative w-16 h-16 shrink-0">
          <svg viewBox="0 0 64 64" class="w-16 h-16 -rotate-90">
            <circle cx="32" cy="32" r="${cRingR}" fill="none" stroke="rgba(148,163,184,.18)" stroke-width="6"/>
            <circle class="sb-ring-fg" cx="32" cy="32" r="${cRingR}" fill="none" stroke="#39ff88" stroke-width="6" stroke-linecap="round" stroke-dasharray="${cRingC.toFixed(1)}" stroke-dashoffset="${cRingOff.toFixed(1)}"/>
          </svg>
          <span class="absolute inset-0 flex items-center justify-center text-xs font-black text-emerald-400">${skPct}%</span>
        </div>
        <div class="min-w-0">
          <div class="text-[11px] font-bold text-muted">إتقان المهارات السريرية</div>
          <div class="font-black text-base mt-0.5">${done} من ${total} مهارة</div>
          <div class="text-[11px] text-emerald-400 font-bold">مناوباتك المعلنة: ${rots.length}</div>
        </div>
      </div>

      <div class="sb-card p-4 flex flex-col justify-between gap-2" data-sb-ecg="clinical">
        <div class="flex items-center justify-between text-[11px] font-black">
          <span class="text-emerald-400"><i class="fa-solid fa-heart-pulse sb-heart-beat ml-1" data-ecg-heart></i>مراقب نبض المناوبة</span>
          <span class="text-emerald-300" data-ecg-bpm>76 BPM</span>
        </div>
        <div class="sb-ecg-box px-2 py-1.5">
          <svg viewBox="0 0 320 50" class="w-full h-11 overflow-visible" aria-hidden="true">
            <path class="sb-ecg-path" data-ecg-path d="M0 28 L48 28 L58 20 L66 28 L76 28 L82 34 L90 6 L98 44 L106 28 L122 28 L132 18 L144 28 L196 28 L206 20 L214 28 L224 28 L230 34 L238 6 L246 44 L254 28 L270 28 L280 18 L292 28 L320 28" fill="none" stroke="#39ff88" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
        <div class="grid grid-cols-3 gap-1">
          <button type="button" onclick="sbSetEcgMode('clinical',0,this)" class="sb-ecg-btn py-1 rounded-lg bg-emerald-500 text-slate-950 text-[10px] font-black">76</button>
          <button type="button" onclick="sbSetEcgMode('clinical',1,this)" class="sb-ecg-btn py-1 rounded-lg bg-soft border border-theme text-[10px] font-extrabold text-muted">108</button>
          <button type="button" onclick="sbSetEcgMode('clinical',2,this)" class="sb-ecg-btn py-1 rounded-lg bg-soft border border-theme text-[10px] font-extrabold text-muted">132</button>
        </div>
      </div>

      <div class="sb-card p-4 flex flex-col justify-between gap-2.5" data-sb-iv="clinical">
        <div class="flex items-center justify-between text-[11px] font-black">
          <span class="text-sky-400"><i class="fa-solid fa-droplet ml-1"></i>حاسبة تقطير سريعة (IV)</span>
          <div class="flex gap-1">
            <button type="button" onclick="sbSetIvFactor('clinical',15,this)" class="sb-iv-fbtn px-1.5 py-0.5 rounded bg-soft text-[9px] font-black text-muted">15</button>
            <button type="button" onclick="sbSetIvFactor('clinical',20,this)" class="sb-iv-fbtn px-1.5 py-0.5 rounded bg-sky-500 text-slate-950 text-[9px] font-black">20</button>
            <button type="button" onclick="sbSetIvFactor('clinical',60,this)" class="sb-iv-fbtn px-1.5 py-0.5 rounded bg-soft text-[9px] font-black text-muted">60</button>
          </div>
        </div>
        <div class="flex items-center gap-2.5">
          <div class="sb-iv-chamber" style="height:64px;width:28px;">
            <div class="sb-iv-nozzle"></div>
            <div class="sb-iv-drop" data-iv-drop style="--drip-dur: 1.44s;"></div>
          </div>
          <div class="flex-1 space-y-1.5">
            <div class="flex items-center justify-between text-xs font-black">
              <span class="text-sky-400"><span data-iv-gtt>42</span> gtt/min</span>
              <span class="text-emerald-400"><span data-iv-mlh>125</span> mL/h</span>
            </div>
            <div class="flex items-center justify-between text-[10px] text-muted font-bold">
              <span data-iv-vol-lbl>1000 ml</span>
              <span data-iv-hrs-lbl>8 س</span>
            </div>
            <input type="range" min="100" max="2000" step="100" value="1000" oninput="sbCalcIV('clinical')" data-iv-vol class="w-full accent-sky-400 h-1 cursor-pointer">
            <input type="range" min="1" max="24" step="1" value="8" oninput="sbCalcIV('clinical')" data-iv-hrs class="w-full accent-emerald-400 h-1 cursor-pointer">
          </div>
        </div>
      </div>
    </section>

    <section class="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div class="lg:col-span-7 bg-card border border-theme rounded-3xl p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <h3 class="font-black text-base flex items-center gap-2"><i class="fa-solid fa-list-check text-emerald-400"></i> مهاراتي السريرية</h3>
          <span class="px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-400 text-xs font-black">${done} / ${total}</span>
        </div>
        <div class="h-2.5 rounded-full bg-soft overflow-hidden"><div class="h-full bg-emerald-500 transition-all" style="width:${total ? (done / total) * 100 : 0}%"></div></div>
        <p class="text-[11px] text-muted">أشّر على المهارة لما تطبقها في التدريب أو المعمل، وينحفظ تاريخها.</p>
        ${NUR_SKILLS.map((g) => `
          <div class="space-y-1.5">
            <div class="text-xs font-black text-amber-400 pt-1">${g.g}</div>
            ${g.items.map((it, i) => { const id = nurSkillId(g.g, i); return `
              <label class="flex items-center gap-3 p-3 rounded-2xl bg-soft border border-theme cursor-pointer hover:border-emerald-500/50 transition">
                <input type="checkbox" ${s[id] ? "checked" : ""} onchange="nurToggleSkill('${id}')" class="w-5 h-5 accent-emerald-500 shrink-0">
                <span class="flex-1 text-xs font-extrabold ${s[id] ? "line-through text-muted" : ""}">${it}</span>
                ${s[id] ? `<span class="text-[10px] text-muted shrink-0">${formatArabicDate(s[id])}</span>` : ""}
              </label>`; }).join("")}
          </div>`).join("")}
      </div>
      <div class="lg:col-span-5 space-y-5">
        <div class="bg-card border border-theme rounded-3xl p-5 space-y-3">
          <h3 class="font-black text-sm flex items-center gap-2"><i class="fa-solid fa-hospital text-sky-400"></i> جدول التدريب في المستشفى</h3>
          ${rots.length ? rots.map((r) => `
            <div class="p-3.5 rounded-2xl bg-soft border border-theme">
              <div class="flex items-start justify-between gap-2">
                <div class="min-w-0">
                  <div class="text-xs font-black">${escapeHTML(r.hospital)}${r.dept ? " — " + escapeHTML(r.dept) : ""}</div>
                  <div class="text-[11px] text-muted mt-1">${r.days ? '<i class="fa-regular fa-calendar ml-1"></i>' + escapeHTML(r.days) : ""}${r.time ? ' • <i class="fa-regular fa-clock ml-1"></i>' + escapeHTML(r.time) : ""} • ${escapeHTML(r.section || "الكل")}</div>
                  ${r.notes ? `<div class="text-[11px] mt-1.5 leading-5">${escapeHTML(r.notes)}</div>` : ""}
                </div>
                ${admin ? `<button onclick="nurDelRotation(${nurJ(r.id)})" class="text-rose-400 text-xs px-1 shrink-0" aria-label="حذف"><i class="fa-solid fa-trash"></i></button>` : ""}
              </div>
            </div>`).join("") : '<div class="p-5 text-center text-xs text-muted bg-soft/60 rounded-2xl border border-dashed border-theme"><i class="fa-regular fa-hospital text-2xl block mb-2 text-sky-400"></i>لم يُضف جدول التدريب لشعبتك بعد' + (admin ? " — أضفه من النموذج تحت." : " — الليدر يضيفه قريباً.") + "</div>"}
          ${admin ? `
            <form onsubmit="nurAddRotation(event)" class="space-y-2 pt-2 border-t border-theme">
              <div class="text-[11px] font-black text-amber-400 pt-2"><i class="fa-solid fa-crown ml-1"></i> إضافة تدريب (للإدارة)</div>
              ${isFounder() ? `<select id="nur-rot-sec" class="sirb-input">${["الكل", ...ALL_SECTIONS].map((x) => `<option>${x}</option>`).join("")}</select>` : ""}
              <input id="nur-rot-h" required maxlength="80" class="sirb-input" placeholder="المستشفى">
              <input id="nur-rot-d" maxlength="60" class="sirb-input" placeholder="القسم (مثال: الباطنة)">
              <div class="grid grid-cols-2 gap-2"><input id="nur-rot-days" maxlength="60" class="sirb-input" placeholder="الأيام"><input id="nur-rot-t" maxlength="40" class="sirb-input" placeholder="الوقت"></div>
              <input id="nur-rot-n" maxlength="160" class="sirb-input" placeholder="ملاحظات (الزي، نقطة التجمع...)">
              <button type="submit" class="btn-primary w-full justify-center text-xs py-2.5"><i class="fa-solid fa-plus"></i> إضافة</button>
            </form>` : ""}
        </div>
        <div class="bg-card border border-theme rounded-3xl p-5 space-y-3">
          <h3 class="font-black text-sm flex items-center gap-2"><i class="fa-solid fa-heart-pulse text-rose-400"></i> مرجع سريع</h3>
          <div class="grid grid-cols-2 gap-2 text-xs">
            ${NUR_DECKS.normals.cards.slice(0, 6).map((c) => `<div class="p-2.5 rounded-xl bg-soft border border-theme"><div class="text-[11px] text-muted font-bold">${c[0]}</div><div class="font-black mt-0.5">${c[1]}</div></div>`).join("")}
          </div>
          <p class="text-[11px] text-muted">قيم تقريبية للبالغين — اتبع المرجع المعتمد في مقررك وسياسة المستشفى.</p>
          <button onclick="ui.nurStudyTab='cards';ui.nurDeck='normals';navigateTo('study')" class="w-full py-2.5 rounded-xl bg-soft border border-theme text-xs font-extrabold">كل القيم كبطاقات مراجعة <i class="fa-solid fa-arrow-left mr-1"></i></button>
        </div>
      </div>
    </section>`;
}

// ---------------------------------------------------------------------------
// GLOBAL SEARCH
// ---------------------------------------------------------------------------
function nurOpenSearch() {
  openModal("nur-search-modal");
  const inp = document.getElementById("nur-search-input");
  if (inp) { inp.value = ""; nurDoSearch(""); setTimeout(() => inp.focus(), 50); }
}
function nurSearchGo(kind, a, b) {
  closeModal("nur-search-modal");
  if (kind === "course") navigateTo("courses", a);
  else if (kind === "video") { navigateTo("courses", a); openVideoModal(a, b); }
  else if (kind === "file") { navigateTo("courses", a); openCourseFile(a, b); }
  else if (kind === "lecture") { ui.weekDay = b; navigateTo("home"); nurOpenMissed(a); }
  else if (kind === "q") { ui.nurStudyTab = "qbank"; ui.nurQCourse = a; navigateTo("study"); }
  else navigateTo(kind);
}
function nurDoSearch(raw) {
  const box = document.getElementById("nur-search-results");
  if (!box) return;
  const q = String(raw || "").trim().toLowerCase();
  if (q.length < 2) { box.innerHTML = '<div class="p-6 text-center text-xs text-muted">اكتب حرفين أو أكثر للبحث في المقررات، المحتوى، الاختبارات، المهام، الجدول، والأسئلة.</div>'; return; }
  const has = (...xs) => xs.some((x) => String(x || "").toLowerCase().includes(q));
  const res = [];
  (shared.courses || []).forEach((c) => {
    if (has(c.name, c.code, c.instructor)) res.push({ icon: "fa-book-open", t: c.name, s: `مقرر • ${c.code}`, go: `nurSearchGo('course',${nurJ(c.id)})` });
    (c.items || []).forEach((it) => {
      if (!matchesSection(it.section) || !has(it.title, it.meta)) return;
      const k = it.type === "video" ? "video" : "file";
      res.push({ icon: it.type === "video" ? "fa-circle-play" : "fa-file-lines", t: it.title, s: `${c.code} • ${it.type === "video" ? "مقطع" : it.type === "collection" ? "تجميع" : it.type === "slide" ? "سلايد" : "ملخص"}`, go: `nurSearchGo('${k}',${nurJ(c.id)},${nurJ(it.id)})` });
    });
  });
  (shared.exams || []).filter((e) => matchesSection(e.section) && has(e.title, e.courseCode, e.kind, e.hall)).forEach((e) => res.push({ icon: "fa-file-pen", t: e.title, s: `اختبار • ${formatArabicDate(e.date)}`, go: "nurSearchGo('exams')" }));
  const { assignments, tasks } = getVisibleTasksAndAssignments();
  assignments.filter((a) => has(a.title, a.courseCode, a.notes)).forEach((a) => res.push({ icon: "fa-hourglass-half", t: a.title, s: `أسايمنت • ${a.courseCode}`, go: "nurSearchGo('tasks')" }));
  tasks.filter((t) => has(t.title)).forEach((t) => res.push({ icon: "fa-list-check", t: t.title, s: "مهمة", go: "nurSearchGo('tasks')" }));
  (shared.weeklySchedule || []).filter((l) => matchesSection(l.section) && has(l.title, l.courseCode, l.room, l.day)).forEach((l) => res.push({ icon: "fa-calendar-days", t: l.title, s: `محاضرة • ${l.day} ${l.startTime}`, go: `nurSearchGo('lecture',${nurJ(l.id)},${nurJ(l.day)})` }));
  nurBank().filter((x) => has(x.q)).slice(0, 10).forEach((x) => res.push({ icon: "fa-circle-question", t: x.q, s: `سؤال • ${x.courseCode}`, go: `nurSearchGo('q',${nurJ(x.courseCode)})` }));
  box.innerHTML = res.length ? res.slice(0, 40).map((r) => `
    <button onclick="${r.go}" class="w-full text-right p-3 rounded-2xl hover:bg-soft border border-transparent hover:border-theme flex items-center gap-3 transition">
      <span class="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center shrink-0"><i class="fa-solid ${r.icon}"></i></span>
      <span class="min-w-0"><span class="block text-xs font-black truncate">${escapeHTML(r.t)}</span><span class="block text-[11px] text-muted truncate">${escapeHTML(r.s)}</span></span>
    </button>`).join("")
    : '<div class="p-6 text-center text-xs text-muted"><i class="fa-solid fa-magnifying-glass text-xl block mb-2"></i>ما لقيت نتائج لـ «' + escapeHTML(raw) + '»</div>';
}

// ---------------------------------------------------------------------------
// "WHAT DID I MISS?" for a lecture
// ---------------------------------------------------------------------------
function nurOpenMissed(lectureId) {
  const l = (shared.weeklySchedule || []).find((x) => x.id === lectureId);
  const box = document.getElementById("nur-missed-body");
  if (!l || !box) return;
  const c = (shared.courses || []).find((x) => x.code === l.courseCode);
  const items = c ? (c.items || []).filter((it) => matchesSection(it.section)).slice(-5).reverse() : [];
  const now = Date.now();
  const exams = (shared.exams || []).filter((e) => e.courseCode === l.courseCode && matchesSection(e.section) && new Date(e.date + "T23:59").getTime() >= now);
  const asg = (shared.assignments || []).filter((a) => a.courseCode === l.courseCode && matchesSection(a.section) && new Date(a.due).getTime() >= now);
  const keys = [l.courseCode, c ? c.name : ""].filter(Boolean).map((x) => x.toLowerCase());
  const anns = (shared.urgentAnnouncements || []).filter((a) => matchesSection(a.section) && keys.some((k) => String(a.text || "").toLowerCase().includes(k))).slice(0, 3);
  const typeLbl = { video: "مقطع", collection: "تجميع", slide: "سلايد", summary: "ملخص" };
  box.innerHTML = `
    <div>
      <span class="px-2 py-0.5 rounded-lg bg-emerald-500/15 text-emerald-400 text-[10px] font-black">${escapeHTML(l.courseCode)}</span>
      <h3 class="font-black text-base mt-2">${escapeHTML(l.title)}</h3>
      <div class="text-[11px] text-muted mt-1">${escapeHTML(l.day)} • ${escapeHTML(l.startTime)} — ${escapeHTML(l.endTime)} • ${escapeHTML(l.room || "غير محدد")}</div>
    </div>
    <div class="space-y-2">
      <div class="text-xs font-black text-amber-400">آخر المحتوى المرفوع للمقرر</div>
      ${items.length ? items.map((it) => `
        <button onclick="closeModal('nur-missed-modal');nurSearchGo('${it.type === "video" ? "video" : "file"}',${nurJ(c.id)},${nurJ(it.id)})" class="w-full text-right p-3 rounded-2xl bg-soft border border-theme hover:border-emerald-500/60 flex items-center justify-between gap-2 transition">
          <span class="min-w-0"><span class="block text-xs font-extrabold truncate">${escapeHTML(it.title)}</span><span class="block text-[11px] text-muted">${typeLbl[it.type] || "ملف"}</span></span>
          <i class="fa-solid fa-arrow-left text-muted shrink-0"></i>
        </button>`).join("") : '<div class="p-3 text-center text-[11px] text-muted bg-soft/60 rounded-2xl">ما انرفع محتوى لهذا المقرر بعد</div>'}
    </div>
    ${exams.length || asg.length || anns.length ? `
      <div class="space-y-2">
        <div class="text-xs font-black text-rose-400">تنبيهات واختبارات المقرر</div>
        ${exams.map((e) => `<div class="p-3 rounded-2xl bg-soft border border-rose-500/30 text-xs"><b>${escapeHTML(e.title)}</b><div class="text-[11px] text-muted mt-1">${formatArabicDate(e.date)} • ${escapeHTML(e.time)} • ${escapeHTML(e.hall)}</div></div>`).join("")}
        ${asg.map((a) => `<div class="p-3 rounded-2xl bg-soft border border-amber-500/30 text-xs"><b>${escapeHTML(a.title)}</b><div class="text-[11px] text-muted mt-1">آخر موعد: ${formatArabicDate(a.due)}</div></div>`).join("")}
        ${anns.map((a) => `<div class="p-3 rounded-2xl bg-soft border border-theme text-xs leading-6">${escapeHTML(a.text)}</div>`).join("")}
      </div>` : '<div class="p-3 text-center text-[11px] text-muted bg-soft/60 rounded-2xl">لا توجد اختبارات أو تنبيهات قادمة لهذا المقرر</div>'}
    <div class="grid grid-cols-2 gap-2">
      <button onclick="nurAbsAdd(${nurJ(l.courseCode)},1);closeModal('nur-missed-modal')" class="py-3 rounded-2xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 text-xs font-extrabold transition"><i class="fa-solid fa-user-xmark ml-1"></i> سجّل غيابي</button>
      <button onclick="closeModal('nur-missed-modal');${c ? `navigateTo('courses',${nurJ(c.id)})` : "navigateTo('courses')"}" class="btn-primary justify-center text-xs py-3">صفحة المقرر</button>
    </div>`;
  openModal("nur-missed-modal");
}

// ---------------------------------------------------------------------------
// OFFLINE NOTICE
// ---------------------------------------------------------------------------
function nurNetState() {
  const el = document.getElementById("nur-offline");
  if (el) el.classList.toggle("hidden", navigator.onLine !== false);
}
window.addEventListener("online", () => { nurNetState(); showToast("رجع الاتصال — تتم المزامنة", "success"); });
window.addEventListener("offline", nurNetState);
window.addEventListener("DOMContentLoaded", nurNetState);
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") { closeModal("nur-search-modal"); closeModal("nur-missed-modal"); }
});
