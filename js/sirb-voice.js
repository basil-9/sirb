// ============================================================================
// SIRB VOICE ALERTS — voice messages on the existing urgent announcements.
// The existing composer, broadcastUrgentAnnouncement(), banner and notification
// list keep working exactly as before; this module adds optional fields to the
// records they create (spTitle, spLevel, spAudio) and decorates what they render.
// Audio goes through the existing uploadFileToCloud() pipeline (same storage and
// access rules as course files). Nothing plays automatically.
// ============================================================================
const SP_LEVELS = { normal: ["إشعار", "#86ADD8"], important: ["إعلان مهم", "#f59e0b"], urgent: ["تنبيه عاجل", "#f43f5e"] };
const SP_VOICE_MAX_SEC = 120, SP_VOICE_MAX_KB = 2048;
const spRec = { st: "idle", chunks: [], blob: null, url: "", dur: 0, t0: 0, acc: 0, timer: 0, raf: 0, stream: null, rec: null, an: null, ac: null, mime: "", file: null };

const SP_ATT_MAX = 4, SP_ATT_MAX_MB = 8;
const SP_ATT_OK = { "application/pdf": "PDF", "image/jpeg": "JPG", "image/png": "PNG", "image/webp": "WEBP",
  "application/msword": "DOC", "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "DOCX",
  "application/vnd.ms-powerpoint": "PPT", "application/vnd.openxmlformats-officedocument.presentationml.presentation": "PPTX",
  "application/vnd.ms-excel": "XLS", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "XLSX", "text/plain": "TXT" };
const SP_ATT_EXT = { pdf: "application/pdf", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", doc: "application/msword", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", ppt: "application/vnd.ms-powerpoint", pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation", xls: "application/vnd.ms-excel", xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", txt: "text/plain" };
const spAtt = [];   // files chosen for the announcement being written (not uploaded until publish is confirmed)
const spPub = { confirmed: false };

// ---------- composer (admin) ----------
function spVoiceSupported() { return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder); }
function spVoicePanelHTML() {
  const sup = spVoiceSupported();
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  return `
    <div id="sp-voice" class="sp-voice space-y-2.5" data-st="${spRec.st}">
      <div class="flex items-center justify-between gap-2">
        <span class="text-[11px] font-black flex items-center gap-1.5">${spIcon("mic", "text-rose-400")} رسالة صوتية (اختياري)</span>
        <span id="sp-v-time" class="text-[11px] font-black tabular-nums text-muted">${spVFmt(spRec.st === "ready" ? spRec.dur : 0)} / ${spVFmt(SP_VOICE_MAX_SEC)}</span>
      </div>
      <canvas id="sp-v-wave" class="sp-v-wave" height="56" aria-hidden="true"></canvas>
      ${spRec.st === "ready" ? `<audio id="sp-v-prev" controls preload="metadata" src="${spRec.url}" class="w-full h-9"></audio>` : ""}
      <div class="flex items-center gap-2 text-[11px] font-black"><span class="sp-v-dot sp-v-dot-${spRec.st}"></span><span id="sp-v-status">${spVStatus()}</span></div>
      <div class="flex flex-wrap gap-1.5">
        ${!sup ? `<span class="text-[11px] text-amber-400 font-bold">التسجيل غير مدعوم في هذا المتصفح — ارفع ملف صوتي بدلاً منه.</span>` :
          spRec.st === "idle" ? `<button type="button" onclick="spVStart()" class="sp-v-btn sp-v-rec"><i class="fa-solid fa-microphone"></i> بدء التسجيل</button>` :
          spRec.st === "rec" ? `<button type="button" onclick="spVPause()" class="sp-v-btn"><i class="fa-solid fa-pause"></i> إيقاف مؤقت</button><button type="button" onclick="spVStop()" class="sp-v-btn sp-v-rec"><i class="fa-solid fa-stop"></i> إنهاء التسجيل</button>` :
          spRec.st === "paused" ? `<button type="button" onclick="spVResume()" class="sp-v-btn"><i class="fa-solid fa-play"></i> استئناف التسجيل</button><button type="button" onclick="spVStop()" class="sp-v-btn sp-v-rec"><i class="fa-solid fa-stop"></i> إنهاء التسجيل</button>` :
          spRec.st === "ready" ? `<button type="button" onclick="spVPreviewPlay()" class="sp-v-btn"><i class="fa-solid fa-headphones"></i> معاينة التسجيل</button><button type="button" onclick="spVRedo()" class="sp-v-btn"><i class="fa-solid fa-rotate-right"></i> إعادة التسجيل</button><button type="button" onclick="spVReset()" class="sp-v-btn sp-v-del"><i class="fa-solid fa-trash"></i> حذف التسجيل</button>` : ""}
        ${spRec.st === "idle" || spRec.st === "ready" ? `<label class="sp-v-btn cursor-pointer"><i class="fa-solid fa-upload"></i> رفع ملف صوتي<input type="file" accept="audio/*" class="hidden" onchange="spVFile(this)"></label>` : ""}
        ${SR ? `<button type="button" onclick="spVDictate()" class="sp-v-btn" title="يكتب لك النص من كلامك، وتراجعه قبل النشر"><i class="fa-solid fa-keyboard"></i> إملاء النص بالصوت</button>` : ""}
      </div>
      <p id="sp-v-msg" class="text-[10px] text-muted leading-5">النص المكتوب فوق هو النسخة النصية للرسالة ويظهر لكل الطلاب. حد التسجيل دقيقتين.</p>
    </div>`;
}
function spVStatus() { return { idle: "جاهز — الميكروفون ما يشتغل إلا إذا ضغطت «بدء التسجيل»", rec: "يسجّل الحين…", paused: "التسجيل موقوف مؤقتاً", stopping: "يحفظ التسجيل…", ready: "تم التسجيل — راجعه قبل النشر" }[spRec.st] || ""; }
function spVPreviewPlay() { const au = document.getElementById("sp-v-prev"); if (!au) return; if (au.paused) au.play().catch(() => {}); else au.pause(); }
function spVRedo() { spConfirm("تحذف التسجيل الحالي وتبدأ تسجيل جديد؟", "إعادة التسجيل", () => { spVReset(); spVStart(); }); }
function spVFmt(s) { s = Math.max(0, Math.round(s || 0)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }
function spVRepaint() { const el = document.getElementById("sp-voice"); if (!el) return; el.outerHTML = spVoicePanelHTML(); if (spRec.st === "ready") spVDrawStatic(); else if (spRec.st !== "rec") spWaveDraw(document.getElementById("sp-v-wave"), spRec.hist || null, null); }
function spVMsg(t, bad) { const m = document.getElementById("sp-v-msg"); if (m) { m.textContent = t; m.classList.toggle("text-rose-400", !!bad); } }
function spAttType(f) {
  const ext = String(f.name || "").split(".").pop().toLowerCase();
  const t = SP_ATT_OK[f.type] ? f.type : SP_ATT_EXT[ext] || "";
  return t ? { mime: t, fmt: SP_ATT_OK[t] } : null;
}
function spKB(kb) { return kb >= 1024 ? (kb / 1024).toFixed(1) + " MB" : Math.max(1, Math.round(kb)) + " KB"; }
function spAttIcon(mime) { return /pdf/.test(mime) ? "fa-file-pdf text-rose-400" : /image/.test(mime) ? "fa-file-image text-sky-400" : /word/.test(mime) ? "fa-file-word text-blue-400" : /presentation|powerpoint/.test(mime) ? "fa-file-powerpoint text-orange-400" : /sheet|excel/.test(mime) ? "fa-file-excel text-emerald-400" : "fa-file-lines text-muted"; }
function spAttPanelHTML() {
  return `
    <div id="sp-att" class="sp-voice space-y-2">
      <div class="flex items-center justify-between gap-2">
        <span class="text-[11px] font-black flex items-center gap-1.5"><i class="fa-solid fa-paperclip text-amber-400"></i> مرفقات (اختياري)</span>
        <span class="text-[10px] text-muted font-bold">${spAtt.length} / ${SP_ATT_MAX}</span>
      </div>
      ${spAtt.map((a, i) => `
        <div class="sp-att-row">
          <i class="fa-solid ${spAttIcon(a.mime)} text-base shrink-0"></i>
          <span class="flex-1 min-w-0"><span class="block text-xs font-black truncate" dir="auto">${spEsc(a.file.name)}</span><span class="block text-[10px] text-muted font-bold">${a.fmt} • ${spKB(a.file.size / 1024)}</span></span>
          <label class="sp-v-btn cursor-pointer" title="استبدال"><i class="fa-solid fa-arrow-right-arrow-left"></i><span class="sr-only">استبدال ${spEsc(a.file.name)}</span><input type="file" class="hidden" accept="${Object.keys(SP_ATT_EXT).map((x) => "." + x).join(",")}" onchange="spAttPick(this,${i})"></label>
          <button type="button" onclick="spAttRemove(${i})" class="sp-v-btn sp-v-del" aria-label="إزالة ${spEsc(a.file.name)}"><i class="fa-solid fa-xmark"></i></button>
        </div>`).join("")}
      ${spAtt.length < SP_ATT_MAX ? `<label class="sp-v-btn cursor-pointer w-fit"><i class="fa-solid fa-plus"></i> إرفاق ملف<input type="file" multiple class="hidden" accept="${Object.keys(SP_ATT_EXT).map((x) => "." + x).join(",")}" onchange="spAttPick(this)"></label>` : ""}
      <p id="sp-att-msg" class="text-[10px] text-muted leading-5">PDF، صور (JPG، PNG)، Word، PowerPoint، Excel أو نص. حتى ${SP_ATT_MAX} ملفات، كل ملف ${SP_ATT_MAX_MB} ميجا كحد أقصى.</p>
    </div>`;
}
function spAttRepaint(msg, bad) { const el = document.getElementById("sp-att"); if (!el) return; el.outerHTML = spAttPanelHTML(); if (msg) { const m = document.getElementById("sp-att-msg"); m.textContent = msg; m.classList.toggle("text-rose-400", !!bad); } }
function spAttPick(inp, replaceAt) {
  const files = [...(inp.files || [])]; if (!files.length) return;
  let err = "";
  files.forEach((f, n) => {
    const t = spAttType(f);
    if (!t) { err = `«${f.name}»: نوع الملف غير مسموح.`; return; }
    if (f.size > SP_ATT_MAX_MB * 1048576) { err = `«${f.name}» أكبر من ${SP_ATT_MAX_MB} ميجا.`; return; }
    if (!f.size) { err = `«${f.name}» ملف فاضي.`; return; }
    const item = { file: f, mime: t.mime, fmt: t.fmt };
    if (replaceAt != null && n === 0) { spAtt[replaceAt] = item; return; }
    if (spAtt.length >= SP_ATT_MAX) { err = `الحد ${SP_ATT_MAX} ملفات.`; return; }
    if (spAtt.some((x) => x.file.name === f.name && x.file.size === f.size)) return;   // same file twice
    spAtt.push(item);
  });
  spAttRepaint(err, !!err);
}
function spAttRemove(i) { spAtt.splice(i, 1); spAttRepaint(); }
function spComposerEnhance(main) {
  if (ui.page !== "admin") return;
  const form = main.querySelector('form[onsubmit^="broadcastUrgentAnnouncement"]');
  if (!form || form.querySelector("#sp-voice")) return;
  const ta = form.querySelector("#ann-text");
  ta.insertAdjacentHTML("beforebegin", `
    <input id="sp-ann-title" maxlength="80" class="sirb-input text-xs" placeholder="عنوان التنبيه (اختياري)">
    <div class="flex flex-wrap gap-1.5" role="radiogroup" aria-label="درجة الأهمية">
      ${Object.entries(SP_LEVELS).map(([k, [l, c]]) => `<label class="sp-lvl" style="--c:${c}"><input type="radio" name="sp-ann-level" value="${k}" ${k === "urgent" ? "checked" : ""}><span>${l}</span></label>`).join("")}
    </div>`);
  ta.insertAdjacentHTML("afterend", spVoicePanelHTML() + spAttPanelHTML());
  if (spRec.st === "ready") spVDrawStatic(); else spWaveDraw(document.getElementById("sp-v-wave"), null, null);
}
async function spVStart() {
  if (!spVoiceSupported()) return;
  try {
    spRec.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });   // asked only now, after the press
  } catch (e) {
    spVMsg(e && e.name === "NotAllowedError" ? "تم رفض إذن الميكروفون — فعّله من إعدادات المتصفح أو ارفع ملف صوتي." : "ما قدرنا نوصل للميكروفون في هذا الجهاز — ارفع ملف صوتي بدلاً منه.", true);
    return;
  }
  const types = ["audio/webm;codecs=opus", "audio/mp4", "audio/ogg;codecs=opus", "audio/webm"];
  spRec.mime = types.find((t) => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) || "";
  try { spRec.rec = new MediaRecorder(spRec.stream, Object.assign({ audioBitsPerSecond: 32000 }, spRec.mime ? { mimeType: spRec.mime } : {})); }
  catch (e) { spRec.rec = new MediaRecorder(spRec.stream); }
  spRec.chunks = [];
  spRec.rec.ondataavailable = (e) => { if (e.data && e.data.size) spRec.chunks.push(e.data); };
  spRec.rec.onstop = spVFinish;
  spRec.rec.start(250);
  spRec.acc = 0; spRec.t0 = Date.now(); spRec.st = "rec";
  try {
    spRec.ac = new (window.AudioContext || window.webkitAudioContext)();
    const src = spRec.ac.createMediaStreamSource(spRec.stream);
    spRec.an = spRec.ac.createAnalyser(); spRec.an.fftSize = 256; src.connect(spRec.an);
  } catch (e) { spRec.an = null; }
  spVRepaint(); spVLive();
  spRec.timer = setInterval(() => {
    const sec = spVElapsed();
    const t = document.getElementById("sp-v-time"); if (t) t.textContent = spVFmt(sec) + " / " + spVFmt(SP_VOICE_MAX_SEC);
    if (sec >= SP_VOICE_MAX_SEC) spVStop();
  }, 250);
}
function spVElapsed() { return (spRec.acc + (spRec.st === "rec" ? Date.now() - spRec.t0 : 0)) / 1000; }
function spVPause() { if (!spRec.rec || spRec.st !== "rec" || !spRec.rec.pause) return; spRec.rec.pause(); spRec.acc += Date.now() - spRec.t0; spRec.st = "paused"; spVRepaint(); }
function spVResume() { if (!spRec.rec || spRec.st !== "paused") return; spRec.rec.resume(); spRec.t0 = Date.now(); spRec.st = "rec"; spVRepaint(); spVLive(); }
function spVStop() { if (!spRec.rec || (spRec.st !== "rec" && spRec.st !== "paused")) return; spRec.dur = spVElapsed(); spRec.st = "stopping"; try { spRec.rec.stop(); } catch (e) { spVFinish(); } }
function spVCleanup() {
  clearInterval(spRec.timer); cancelAnimationFrame(spRec.raf);
  if (spRec.stream) spRec.stream.getTracks().forEach((t) => t.stop());
  if (spRec.ac) try { spRec.ac.close(); } catch (e) {}
  spRec.stream = null; spRec.ac = null; spRec.an = null;
}
function spVFinish() {
  spVCleanup();
  const blob = new Blob(spRec.chunks, { type: (spRec.rec && spRec.rec.mimeType) || spRec.mime || "audio/webm" });
  spVSetBlob(blob, spRec.dur);
}
function spVSetBlob(blob, dur) {
  if (spRec.url) URL.revokeObjectURL(spRec.url);
  spRec.blob = blob; spRec.url = URL.createObjectURL(blob); spRec.dur = dur || 0; spRec.st = "ready"; spRec.peaks = null;
  spVRepaint();
  spVPeaks(blob).then((p) => { spRec.peaks = p.peaks; if (p.dur) spRec.dur = p.dur; spVDrawStatic(); const t = document.getElementById("sp-v-time"); if (t) t.textContent = spVFmt(spRec.dur) + " / " + spVFmt(SP_VOICE_MAX_SEC); });
}
function spVReset() { spVCleanup(); if (spRec.url) URL.revokeObjectURL(spRec.url); Object.assign(spRec, { st: "idle", chunks: [], blob: null, url: "", dur: 0, peaks: null, file: null }); spVRepaint(); }
async function spVFile(inp) {
  const f = inp.files && inp.files[0]; if (!f) return;
  if (!/^audio\//.test(f.type)) { spVMsg("الملف لازم يكون صوتي (mp3، m4a، webm، ogg، wav).", true); return; }
  if (f.size > SP_VOICE_MAX_KB * 1024) { spVMsg(`حجم الملف أكبر من ${SP_VOICE_MAX_KB / 1024} ميجا — قصّر الرسالة أو اضغطها.`, true); return; }
  const p = await spVPeaks(f);
  if (p.dur && p.dur > SP_VOICE_MAX_SEC + 1) { spVMsg("مدة الملف أطول من دقيقتين — قصّره قبل الرفع.", true); return; }
  spVSetBlob(f, p.dur);
}
async function spVPeaks(blob, n) {
  n = n || 64;
  try {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return { peaks: null, dur: 0 };
    const ac = new AC(); const buf = await ac.decodeAudioData(await blob.arrayBuffer()); try { ac.close(); } catch (e) {}
    const ch = buf.getChannelData(0), step = Math.floor(ch.length / n) || 1, peaks = [];
    for (let i = 0; i < n; i++) { let m = 0; for (let j = i * step; j < (i + 1) * step && j < ch.length; j += 16) m = Math.max(m, Math.abs(ch[j])); peaks.push(m); }
    const mx = Math.max(.01, ...peaks);
    return { peaks: peaks.map((x) => x / mx), dur: buf.duration };
  } catch (e) { return { peaks: null, dur: 0 }; }
}
function spWaveDraw(cv, peaks, prog, live) {
  if (!cv) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2), W = cv.clientWidth || 300, H = cv.clientHeight || 56;
  if (cv.width !== Math.round(W * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
  const ctx = cv.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
  const n = peaks ? peaks.length : 64, bw = W / n;
  for (let i = 0; i < n; i++) {
    const v = peaks ? peaks[i] : .08, h = Math.max(3, v * (H - 8));
    const x = W - (i + 1) * bw + bw * .2;   // RTL: start on the right
    const played = prog != null && (i + .5) / n <= prog;
    ctx.fillStyle = live ? "#f43f5e" : played ? "#E7C49E" : "rgba(134,173,216,.55)";
    const r = Math.min(3, bw * .3);
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, (H - h) / 2, bw * .6, h, r) : ctx.rect(x, (H - h) / 2, bw * .6, h); ctx.fill();
  }
}
function spVLive() {
  const cv = document.getElementById("sp-v-wave");
  if (spRec.st !== "rec") return;
  const hist = spRec.hist = spRec.hist || new Array(64).fill(.05);
  if (spRec.an) {
    const d = new Uint8Array(spRec.an.fftSize); spRec.an.getByteTimeDomainData(d);
    let m = 0; for (let i = 0; i < d.length; i++) m = Math.max(m, Math.abs(d[i] - 128) / 128);
    hist.unshift(Math.min(1, m * 1.8)); hist.length = 64;
  }
  spWaveDraw(cv, hist, null, true);
  spRec.raf = requestAnimationFrame(spVLive);
}
function spVDrawStatic() {
  const cv = document.getElementById("sp-v-wave"), au = document.getElementById("sp-v-prev");
  const draw = () => spWaveDraw(cv, spRec.peaks, au && au.duration ? au.currentTime / au.duration : 0);
  draw(); if (au && !au.dataset.bound) { au.dataset.bound = "1"; au.addEventListener("timeupdate", draw); au.addEventListener("seeked", draw); }
}
function spVDictate() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) return;
  const ta = document.getElementById("ann-text"); if (!ta) return;
  const r = new SR(); r.lang = "ar-SA"; r.interimResults = false; r.continuous = false;
  spVMsg("تكلم الحين… النص بيظهر في خانة الرسالة وتقدر تعدله قبل النشر.");
  r.onresult = (e) => { const t = [...e.results].map((x) => x[0].transcript).join(" "); ta.value = (ta.value ? ta.value + " " : "") + t; spVMsg("تمت إضافة النص — راجعه قبل النشر."); };
  r.onerror = () => spVMsg("ما قدرنا نحول الكلام لنص — اكتبه يدوياً.", true);
  try { r.start(); } catch (e) {}
}

// ---------- publishing: preview first, then the existing function does its work ----------
function spPubPreview(form) {
  const title = ((document.getElementById("sp-ann-title") || {}).value || "").trim();
  const text = ((document.getElementById("ann-text") || {}).value || "").trim();
  const sc = document.getElementById("ann-scope");
  const aud = sc ? (sc.options[sc.selectedIndex] || {}).text || sc.value : "الكل";
  const lvlEl = document.querySelector('input[name="sp-ann-level"]:checked'), L = SP_LEVELS[lvlEl ? lvlEl.value : "urgent"];
  let m = document.getElementById("sp-pub-modal");
  if (!m) { m = document.createElement("div"); m.id = "sp-pub-modal"; m.className = "hidden fixed inset-0 z-[75] bg-black/70 backdrop-blur-sm items-center justify-center p-4"; m.onclick = (e) => { if (e.target === m) spPubClose(); }; document.body.appendChild(m); }
  m.innerHTML = `
    <div class="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-card border border-theme rounded-3xl p-5 space-y-4 shadow-2xl sp-pop" role="dialog" aria-modal="true" aria-labelledby="sp-pub-h">
      <div class="flex items-center justify-between gap-2">
        <h3 id="sp-pub-h" class="font-black text-base">معاينة قبل النشر</h3>
        <button type="button" onclick="spPubClose()" class="w-9 h-9 rounded-xl bg-soft border border-theme" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button>
      </div>
      <div class="sp-pub-card space-y-2">
        <span class="sp-lvl-badge" style="--c:${L[1]}">${spIcon("bell")} ${L[0]}</span>
        <div class="font-black text-base">${title ? spEsc(title) : '<span class="text-muted text-sm">بدون عنوان — يظهر «تنبيه عاجل من الإدارة»</span>'}</div>
        <p class="text-sm leading-7 whitespace-pre-line" dir="auto">${spEsc(text)}</p>
        ${spRec.st === "ready" ? `<div class="space-y-1"><div class="text-[11px] font-black text-muted">${spIcon("mic")} رسالة صوتية • ${spVFmt(spRec.dur)}</div><audio controls preload="metadata" src="${spRec.url}" class="w-full h-9"></audio></div>` : ""}
        ${spAtt.length ? `<div class="space-y-1.5"><div class="text-[11px] font-black text-muted"><i class="fa-solid fa-paperclip"></i> المرفقات (${spAtt.length})</div>${spAtt.map((a) => `<div class="sp-att-row"><i class="fa-solid ${spAttIcon(a.mime)} shrink-0"></i><span class="flex-1 min-w-0 text-xs font-black truncate" dir="auto">${spEsc(a.file.name)}</span><span class="text-[10px] text-muted font-bold shrink-0">${a.fmt} • ${spKB(a.file.size / 1024)}</span></div>`).join("")}</div>` : ""}
      </div>
      <div class="flex items-center gap-2 text-xs font-bold"><i class="fa-solid fa-users text-sky-400"></i> الجمهور: <b>${spEsc(aud)}</b></div>
      <p class="text-[11px] text-muted leading-6">يوصل للطلاب حسب الشعبة المختارة فقط، ويتسجل في سجل الأمان مثل أي تنبيه. الصوت ما يشتغل عند أي طالب إلا إذا ضغط تشغيل.</p>
      <div class="flex flex-wrap gap-2 justify-end">
        <button type="button" onclick="spPubClose()" class="px-4 py-2.5 rounded-xl bg-soft border border-theme text-xs font-extrabold">رجوع للتعديل</button>
        <button type="button" id="sp-pub-ok" class="btn-primary text-xs px-5 py-2.5"><i class="fa-solid fa-paper-plane"></i> تأكيد النشر</button>
      </div>
    </div>`;
  m.classList.remove("hidden"); m.classList.add("flex");
  document.getElementById("sp-pub-ok").onclick = () => { spPubClose(); spPub.confirmed = true; if (form.requestSubmit) form.requestSubmit(); else form.dispatchEvent(new Event("submit", { cancelable: true })); };
  setTimeout(() => document.getElementById("sp-pub-ok").focus(), 30);
}
function spPubClose() { const m = document.getElementById("sp-pub-modal"); if (m) { m.querySelectorAll("audio").forEach((a) => a.pause()); m.classList.add("hidden"); m.classList.remove("flex"); } }
document.addEventListener("keydown", (e) => { const m = document.getElementById("sp-pub-modal"); if (e.key === "Escape" && m && !m.classList.contains("hidden")) spPubClose(); });
(function () {
  const base = broadcastUrgentAnnouncement;
  broadcastUrgentAnnouncement = async function (ev) {
    if (ev && ev.preventDefault) ev.preventDefault();
    const form = ev && ev.target && ev.target.tagName === "FORM" ? ev.target : document.querySelector('form[onsubmit^="broadcastUrgentAnnouncement"]');
    if (spRec.st === "rec" || spRec.st === "paused" || spRec.st === "stopping") { showToast("أنهِ التسجيل أولاً", "error"); return; }
    if (!spPub.confirmed && form && document.getElementById("sp-voice")) { spPubPreview(form); return; }
    spPub.confirmed = false;
    const title = ((document.getElementById("sp-ann-title") || {}).value || "").trim();
    const lvlEl = document.querySelector('input[name="sp-ann-level"]:checked');
    const level = lvlEl ? lvlEl.value : "urgent";
    let audio = null; const files = [];
    const btn = form && form.querySelector('button[type="submit"]'), old = btn && btn.innerHTML;
    const busy = (t) => { if (btn) { btn.disabled = true; btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> ' + t; } };
    try {
      if (spRec.st === "ready" && spRec.blob) {
        busy("جاري رفع الرسالة الصوتية...");
        const ext = /mp4|m4a|aac/.test(spRec.blob.type) ? "m4a" : /ogg/.test(spRec.blob.type) ? "ogg" : /mpeg|mp3/.test(spRec.blob.type) ? "mp3" : /wav/.test(spRec.blob.type) ? "wav" : "webm";
        const file = new File([spRec.blob], `voice_${Date.now()}.${ext}`, { type: spRec.blob.type || "audio/webm" });
        const up = await uploadFileToCloud(file, "voice_alerts");
        if (!up || !up.url || up.error) { showToast("تعذر رفع الرسالة الصوتية — ما انتشر شيء، جرّب مرة ثانية", "error"); return; }
        audio = { url: up.url, mime: up.mime || file.type, dur: Math.round(spRec.dur || 0), kb: up.sizeKB || Math.round(file.size / 1024), peaks: (spRec.peaks || []).map((x) => Math.round(x * 100) / 100) };
      }
      for (let i = 0; i < spAtt.length; i++) {
        busy(`جاري رفع المرفقات ${i + 1}/${spAtt.length}...`);
        const a = spAtt[i], up = await Promise.race([uploadFileToCloud(a.file, "announcement_files"), new Promise((r) => setTimeout(() => r({ error: "timeout" }), 90000))]);
        if (!up || !up.url || up.error) { showToast(`تعذر رفع «${a.file.name}» — ما انتشر شيء، جرّب مرة ثانية`, "error"); return; }
        files.push({ url: up.url, name: a.file.name.slice(0, 120), mime: a.mime, fmt: a.fmt, kb: up.sizeKB || Math.round(a.file.size / 1024) });
      }
    } finally { if (btn) { btn.disabled = false; btn.innerHTML = old; } }
    const beforeAnn = (shared.urgentAnnouncements || [])[0], beforeNtf = (shared.userNotifications || [])[0];
    const p = base.call(this, ev);   // the original creates the records synchronously before its first await
    const ann = (shared.urgentAnnouncements || [])[0], ntf = (shared.userNotifications || [])[0];
    if (ann && ann !== beforeAnn && (title || level !== "urgent" || audio || files.length)) {
      Object.assign(ann, { spTitle: title, spLevel: level }, audio ? { spAudio: audio } : {}, files.length ? { spFiles: files } : {});
      if (ntf && ntf !== beforeNtf) {
        Object.assign(ntf, { spAnn: ann.id, spLevel: level }, audio ? { spAudio: audio } : {}, files.length ? { spFiles: files } : {});
        if (title) ntf.title = title;
      }
      persistShared(true);
    }
    if (audio) spVReset();
    spAtt.length = 0;
    return p;
  };
})();

// ---------- student side: banner, notification list, player ----------
function spBannerEnhance() {
  const b = document.getElementById("urgent-banner"); if (!b || b.classList.contains("hidden")) return;
  const a = (shared.urgentAnnouncements || []).find((x) => matchesSection(x.section));
  const lab = b.querySelector("span");
  const lvl = (a && a.spLevel) || "urgent";
  b.dataset.spLevel = lvl;
  if (lab) lab.textContent = SP_LEVELS[lvl][0];
  const txt = document.getElementById("urgent-banner-text");
  if (a && a.spTitle && txt && !txt.dataset.spT) { txt.textContent = a.spTitle + " — " + a.text; }
  let btn = document.getElementById("sp-banner-play");
  if (a && (a.spAudio || (a.spFiles || []).length)) {
    if (!btn) { btn = document.createElement("button"); btn.id = "sp-banner-play"; btn.type = "button"; btn.className = "sp-play-chip"; document.getElementById("urgent-banner-scope").insertAdjacentElement("beforebegin", btn); }
    btn.innerHTML = a.spAudio ? `<i class="fa-solid fa-play"></i> رسالة صوتية ${spVFmt(a.spAudio.dur)}${(a.spFiles || []).length ? ` • <i class="fa-solid fa-paperclip"></i> ${a.spFiles.length}` : ""}` : `<i class="fa-solid fa-paperclip"></i> المرفقات (${a.spFiles.length})`;
    btn.onclick = () => spVoiceOpen(a.id);
  } else if (btn) btn.remove();
}
function spNotifEnhance() {
  const box = document.getElementById("notifications-list"); if (!box || !ui.currentUser) return;
  const u = ui.currentUser;
  const list = (shared.userNotifications || []).filter((n) => {   // same filter as renderNotifications()
    if (n.targetUnid === "ADMINS") return isEffectiveAdmin() && canManageSection(n.targetSection);
    if (n.targetUnid && n.targetUnid !== "ALL") return String(n.targetUnid) === String(u.unid);
    return matchesSection(n.targetSection);
  }).slice(0, 20);
  const rows = [...box.children];
  if (rows.length !== list.length) return;
  rows.forEach((row, i) => {
    const n = list[i];
    if (n.spLevel) { row.dataset.spLevel = n.spLevel; row.classList.add("sp-ntf"); }
    if ((n.spAudio || (n.spFiles || []).length) && !row.querySelector(".sp-play-chip")) {
      const b = document.createElement("button"); b.type = "button"; b.className = "sp-play-chip mt-2";
      b.innerHTML = n.spAudio ? `<i class="fa-solid fa-play"></i> استمع للرسالة ${spVFmt(n.spAudio.dur)}${(n.spFiles || []).length ? ` • <i class="fa-solid fa-paperclip"></i> ${n.spFiles.length}` : ""}` : `<i class="fa-solid fa-paperclip"></i> المرفقات (${n.spFiles.length})`;
      b.onclick = (e) => { e.stopPropagation(); spVoiceOpen(n.spAnn || "", n); };
      row.appendChild(b);
    }
  });
}
(function () {
  const base = renderNotifications;
  renderNotifications = function () { const r = base.apply(this, arguments); try { spNotifEnhance(); } catch (e) {} return r; };
})();
SP_AFTER.push(() => { try { spBannerEnhance(); } catch (e) {} });
SP_AFTER.push((main) => { try { spComposerEnhance(main); } catch (e) { console.warn("sp voice", e); } });

async function spVoiceResolve(url) {
  if (!url) return "";
  if (url.startsWith("sirbfile://")) { const f = await loadFirestoreFile(url.replace("sirbfile://", "")); return f.blobUrl; }
  return url;
}
async function spVoiceOpen(annId, ntf) {
  const a = (shared.urgentAnnouncements || []).find((x) => x.id === annId) || ntf;
  if (!a || !(a.spAudio || (a.spFiles || []).length)) return;
  let m = document.getElementById("sp-voice-modal");
  if (!m) { m = document.createElement("div"); m.id = "sp-voice-modal"; m.className = "hidden fixed inset-0 z-[75] bg-black/70 backdrop-blur-sm items-center justify-center p-4"; m.onclick = (e) => { if (e.target === m) spVoiceClose(); }; document.body.appendChild(m); }
  const lvl = a.spLevel || "urgent", L = SP_LEVELS[lvl];
  m.innerHTML = `
    <div class="w-full max-w-md bg-card border border-theme rounded-3xl p-5 space-y-4 shadow-2xl sp-pop" role="dialog" aria-modal="true" aria-label="رسالة صوتية">
      <div class="flex items-center justify-between gap-2">
        <span class="sp-lvl-badge" style="--c:${L[1]}">${spIcon("bell")} ${L[0]}</span>
        <button onclick="spVoiceClose()" class="w-9 h-9 rounded-xl bg-soft border border-theme" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button>
      </div>
      <div>${a.spTitle ? `<div class="font-black text-base">${spEsc(a.spTitle)}</div>` : ""}<p class="text-sm leading-7 mt-1">${spEsc(a.text || a.body || "")}</p></div>
      ${a.spAudio ? `      <div class="sp-player">
        <button id="sp-p-btn" class="sp-p-play" aria-label="تشغيل"><i class="fa-solid fa-play"></i></button>
        <div class="flex-1 min-w-0"><canvas id="sp-p-wave" class="sp-v-wave cursor-pointer" height="48" aria-label="شريط التقدم — اضغط للتقديم"></canvas>
          <div class="flex justify-between text-[11px] font-black text-muted mt-1 tabular-nums"><span id="sp-p-cur">0:00</span><span id="sp-p-dur">${spVFmt(a.spAudio.dur)}</span></div></div>
        <button id="sp-p-re" class="w-9 h-9 rounded-xl bg-soft border border-theme shrink-0" aria-label="إعادة من البداية"><i class="fa-solid fa-rotate-left"></i></button>
      </div>
` : ""}
      ${(a.spFiles || []).length ? `<div class="space-y-1.5"><div class="text-[11px] font-black text-muted"><i class="fa-solid fa-paperclip"></i> المرفقات</div>${a.spFiles.map((f, i) => `<button type="button" onclick="spAttOpen(${nurJ(a.id || "")},${i})" class="sp-att-row w-full text-start hover:border-emerald-500"><i class="fa-solid ${spAttIcon(f.mime)} shrink-0"></i><span class="flex-1 min-w-0"><span class="block text-xs font-black truncate" dir="auto">${spEsc(f.name)}</span><span class="block text-[10px] text-muted font-bold">${spEsc(f.fmt || "")} • ${spKB(f.kb || 0)}</span></span><i class="fa-solid fa-arrow-up-right-from-square text-[11px] text-muted"></i></button>`).join("")}</div>` : ""}
      <p id="sp-p-msg" class="text-[11px] text-muted">${a.spAudio ? "اضغط تشغيل للاستماع. النص المكتوب أعلاه هو نفس محتوى الرسالة." : "اضغط على المرفق لفتحه."}</p>
    </div>`;
  m.classList.remove("hidden"); m.classList.add("flex");
  if (!a.spAudio) { setTimeout(() => { const c = m.querySelector("button"); if (c) c.focus(); }, 30); return; }
  const peaks = a.spAudio.peaks && a.spAudio.peaks.length ? a.spAudio.peaks : null;
  const cv = document.getElementById("sp-p-wave"), btn = document.getElementById("sp-p-btn");
  spWaveDraw(cv, peaks, 0);
  const au = new Audio(); au.preload = "none"; spVoiceOpen.au = au;
  let ready = false;
  const sync = () => {
    const d = au.duration && isFinite(au.duration) ? au.duration : a.spAudio.dur;
    spWaveDraw(cv, peaks, d ? au.currentTime / d : 0);
    document.getElementById("sp-p-cur").textContent = spVFmt(au.currentTime);
    if (au.duration && isFinite(au.duration)) document.getElementById("sp-p-dur").textContent = spVFmt(au.duration);
    btn.innerHTML = au.paused ? '<i class="fa-solid fa-play"></i>' : '<i class="fa-solid fa-pause"></i>';
    btn.setAttribute("aria-label", au.paused ? "تشغيل" : "إيقاف");
  };
  ["timeupdate", "play", "pause", "ended", "loadedmetadata"].forEach((e) => au.addEventListener(e, sync));
  const ensure = async () => {
    if (ready) return true;
    try { au.src = await spVoiceResolve(a.spAudio.url); ready = true; return true; }
    catch (e) { document.getElementById("sp-p-msg").textContent = "تعذر تحميل الرسالة الصوتية حالياً — النص المكتوب يحتوي الرسالة كاملة."; return false; }
  };
  btn.onclick = async () => { if (!(await ensure())) return; if (au.paused) au.play().catch(() => {}); else au.pause(); };
  document.getElementById("sp-p-re").onclick = async () => { if (!(await ensure())) return; au.currentTime = 0; au.play().catch(() => {}); };
  cv.onclick = async (e) => { if (!(await ensure())) return; const r = cv.getBoundingClientRect(); const k = (r.right - e.clientX) / r.width; const go = () => { if (au.duration && isFinite(au.duration)) au.currentTime = k * au.duration; sync(); }; if (au.readyState >= 1) go(); else au.addEventListener("loadedmetadata", go, { once: true }); };
  setTimeout(() => btn.focus(), 30);
}
async function spAttOpen(id, i) {
  const src = (shared.urgentAnnouncements || []).find((x) => x.id === id) || (shared.userNotifications || []).find((x) => x.id === id);
  const f = src && (src.spFiles || [])[i]; if (!f) return;
  const w = window.open("", "_blank");   // opened inside the click so it is not blocked
  try { const url = await spVoiceResolve(f.url); if (w) w.location.href = url; else location.href = url; }
  catch (e) { if (w) w.close(); showToast("تعذر فتح المرفق حالياً", "error"); }
}
function spVoiceClose() { const m = document.getElementById("sp-voice-modal"); if (spVoiceOpen.au) { spVoiceOpen.au.pause(); spVoiceOpen.au.src = ""; } if (m) { m.classList.add("hidden"); m.classList.remove("flex"); } }
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && document.getElementById("sp-voice-modal") && !document.getElementById("sp-voice-modal").classList.contains("hidden")) spVoiceClose(); });
