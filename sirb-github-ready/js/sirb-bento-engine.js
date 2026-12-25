// ============================================================================
// SIRB SPRING-PHYSICS BENTO & GLOBAL MOTION ENGINE
// ============================================================================
const sbPendulums = {};
const sbPointer = { x: window.innerWidth / 2, y: window.innerHeight / 2 };

document.addEventListener("pointerdown", (e) => {
  sbPointer.x = e.clientX;
  sbPointer.y = e.clientY;
}, { passive: true });

function sbBurstGlobalConfetti(x, y) {
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const cx = typeof x === "number" ? x : sbPointer.x;
  const cy = typeof y === "number" ? y : sbPointer.y;
  const colors = ["#39ff88", "#4cb8ff", "#ffb347", "#a78bfa", "#f472b6", "#facc15"];
  for (let i = 0; i < 18; i++) {
    const dot = document.createElement("span");
    dot.className = "sb-global-confetti";
    const angle = (Math.PI * 2 * i) / 18 + (Math.random() - 0.5) * 0.45;
    const dist = 36 + Math.random() * 68;
    dot.style.left = cx + "px";
    dot.style.top = cy + "px";
    dot.style.background = colors[i % colors.length];
    dot.style.setProperty("--tx", Math.round(Math.cos(angle) * dist) + "px");
    dot.style.setProperty("--ty", Math.round(Math.sin(angle) * dist - 18) + "px");
    dot.style.setProperty("--rot", Math.round((Math.random() - 0.5) * 480) + "deg");
    document.body.appendChild(dot);
    setTimeout(() => dot.remove(), 950);
  }
}

function sbToggleWalletExpand(btn) {
  const card = btn.closest("[data-sb-wallet]");
  if (!card) return;
  const stage = card.querySelector("[data-wallet-stage]");
  const txt = card.querySelector("[data-wallet-btn-txt]");
  const chev = card.querySelector("[data-wallet-chev]");
  if (!stage) return;
  const open = stage.classList.toggle("is-open");
  if (txt) txt.textContent = open ? "طيّ المحفظة" : (card.dataset.sbWallet === "home" ? "عرض مقررات المحفظة" : "عرض جميع المقررات");
  if (chev) chev.style.transform = open ? "rotate(180deg)" : "";
}

function sbToggleWalletMask(btn) {
  const card = btn.closest("[data-sb-wallet]");
  if (!card) return;
  const val = card.querySelector("[data-wallet-val]");
  if (!val) return;
  const masked = val.classList.toggle("is-masked");
  const icon = btn.querySelector("i");
  const span = btn.querySelector("span");
  if (icon) icon.className = masked ? "fa-regular fa-eye ml-1" : "fa-regular fa-eye-slash ml-1";
  if (span) span.textContent = masked ? "إظهار" : "إخفاء";
}

function sbSwitchMode(btn, idx) {
  const card = btn.closest("[data-sb-switcher]");
  if (!card) return;
  const track = card.querySelector("[data-seg-track]");
  const btns = card.querySelectorAll(".sb-seg-btn");
  const title = card.querySelector("[data-sw-title]");
  const pill = card.querySelector("[data-sw-pill]");
  const list = card.querySelector("[data-sw-list]");
  if (track) track.classList.toggle("is-second", idx === 1);
  btns.forEach((b, i) => b.classList.toggle("is-active", i === idx));

  const data = idx === 0 ? {
    title: "أدوات المذاكرة والاختبارات",
    pill: "مجاني 100%",
    items: [
      "بنك أسئلة تفاعلي وتصحيح فوري",
      "بنك «أسئلتي الصعبة» لمراجعة أخطائك",
      "تحويل ملفات PDF و Word لأسئلة تلقائياً",
      "بطاقات مراجعة تفاعلية وحاسبة المعدل"
    ]
  } : {
    title: "التدريب السريري والجداول",
    pill: "مخصص لشعبتك",
    items: [
      "سجل مهاراتي السريرية وتواريخ الإنجاز",
      "تصدير الاختبارات لتقويم الجوال (.ics)",
      "متابعة جدول الترم والمحاضرات اليومية",
      "مهام جماعية وإشعارات فورية للأعضاء"
    ]
  };

  if (title) title.textContent = data.title;
  if (pill) pill.textContent = data.pill;
  if (list) {
    list.innerHTML = data.items.map((it, i) =>
      `<li class="sb-stagger-item flex items-center gap-2" style="animation-delay:${i * 55}ms"><i class="fa-solid fa-circle-check text-emerald-400"></i> ${it}</li>`
    ).join("");
  }
}

function sbSwitchHomeMode(btn, idx) {
  const card = btn.closest("[data-sb-switcher]");
  if (!card) return;
  const track = card.querySelector("[data-seg-track]");
  const btns = card.querySelectorAll(".sb-seg-btn");
  const list = card.querySelector("[data-home-sw-list]");
  if (track) track.classList.toggle("is-second", idx === 1);
  btns.forEach((b, i) => b.classList.toggle("is-active", i === idx));
  if (!list) return;

  if (idx === 0) {
    const wrongCount = (typeof nurP === "function" && Array.isArray(nurP().wrongQs)) ? nurP().wrongQs.length : 0;
    list.innerHTML = `
      <button onclick="ui.nurStudyTab='qbank';navigateTo('study')" class="sb-stagger-item w-full p-2.5 rounded-xl bg-soft border border-theme hover:border-emerald-500/60 flex items-center justify-between text-xs font-extrabold transition sb-tactile" style="animation-delay:0ms">
        <span><i class="fa-solid fa-circle-question text-emerald-400 ml-1.5"></i>بنك الأسئلة والأخطاء</span>
        <span class="px-2 py-0.5 rounded-md bg-rose-500/15 text-rose-300 text-[10px] font-black">${wrongCount} صعب</span>
      </button>
      <button onclick="ui.nurStudyTab='cards';navigateTo('study')" class="sb-stagger-item w-full p-2.5 rounded-xl bg-soft border border-theme hover:border-sky-400/60 flex items-center justify-between text-xs font-extrabold transition sb-tactile" style="animation-delay:55ms">
        <span><i class="fa-solid fa-layer-group text-sky-400 ml-1.5"></i>البطاقات التعليمية (Flashcards)</span>
        <i class="fa-solid fa-arrow-left text-[10px] text-muted"></i>
      </button>
      <button onclick="ui.nurStudyTab='grove';navigateTo('study')" class="sb-stagger-item w-full p-2.5 rounded-xl bg-soft border border-theme hover:border-amber-400/60 flex items-center justify-between text-xs font-extrabold transition sb-tactile" style="animation-delay:110ms">
        <span><i class="fa-solid fa-seedling text-amber-400 ml-1.5"></i>غابة التركيز (Pomodoro)</span>
        <i class="fa-solid fa-arrow-left text-[10px] text-muted"></i>
      </button>`;
  } else {
    list.innerHTML = `
      <button onclick="navigateTo('clinical')" class="sb-stagger-item w-full p-2.5 rounded-xl bg-soft border border-theme hover:border-emerald-500/60 flex items-center justify-between text-xs font-extrabold transition sb-tactile" style="animation-delay:0ms">
        <span><i class="fa-solid fa-user-nurse text-emerald-400 ml-1.5"></i>مهاراتي السريرية</span>
        <i class="fa-solid fa-arrow-left text-[10px] text-muted"></i>
      </button>
      <button onclick="navigateTo('exams')" class="sb-stagger-item w-full p-2.5 rounded-xl bg-soft border border-theme hover:border-sky-400/60 flex items-center justify-between text-xs font-extrabold transition sb-tactile" style="animation-delay:55ms">
        <span><i class="fa-solid fa-calendar-plus text-sky-400 ml-1.5"></i>الاختبارات وتصدير (.ics)</span>
        <i class="fa-solid fa-arrow-left text-[10px] text-muted"></i>
      </button>
      <button onclick="navigateTo('plan')" class="sb-stagger-item w-full p-2.5 rounded-xl bg-soft border border-theme hover:border-amber-400/60 flex items-center justify-between text-xs font-extrabold transition sb-tactile" style="animation-delay:110ms">
        <span><i class="fa-solid fa-sitemap text-amber-400 ml-1.5"></i>الخطة الدراسية (أم القرى)</span>
        <i class="fa-solid fa-arrow-left text-[10px] text-muted"></i>
      </button>`;
  }
}

function sbTriggerMorph(key, label) {
  const card = document.querySelector(`[data-sb-morph="${key}"]`);
  if (!card) return;
  const promptEl = card.querySelector("[data-morph-prompt]");
  const doneEl = card.querySelector("[data-morph-done]");
  const doneTxt = card.querySelector("[data-morph-done-txt]");
  const resetBtn = card.querySelector("[data-morph-reset]");
  if (promptEl) promptEl.classList.add("hidden");
  if (doneEl) doneEl.classList.remove("hidden");
  if (doneTxt) doneTxt.textContent = "تم تفعيل: " + label;
  if (resetBtn) resetBtn.classList.remove("hidden");
  sbBurstGlobalConfetti();
}

function sbResetMorph(key) {
  const card = document.querySelector(`[data-sb-morph="${key}"]`);
  if (!card) return;
  const promptEl = card.querySelector("[data-morph-prompt]");
  const doneEl = card.querySelector("[data-morph-done]");
  const resetBtn = card.querySelector("[data-morph-reset]");
  if (doneEl) doneEl.classList.add("hidden");
  if (promptEl) promptEl.classList.remove("hidden");
  if (resetBtn) resetBtn.classList.add("hidden");
}

function sbBurstConfetti(container) {
  const colors = ["#39ff88", "#4cb8ff", "#ffb347", "#a78bfa", "#f472b6", "#facc15"];
  const rect = container.getBoundingClientRect();
  for (let i = 0; i < 24; i++) {
    const dot = document.createElement("span");
    dot.className = "sb-confetti-dot";
    const angle = (Math.PI * 2 * i) / 24 + (Math.random() - 0.5) * 0.4;
    const dist = 55 + Math.random() * 85;
    dot.style.left = (rect.width / 2) + "px";
    dot.style.top = (rect.height / 2) + "px";
    dot.style.background = colors[i % colors.length];
    dot.style.setProperty("--tx", Math.round(Math.cos(angle) * dist) + "px");
    dot.style.setProperty("--ty", Math.round(Math.sin(angle) * dist - 20) + "px");
    dot.style.setProperty("--rot", Math.round((Math.random() - 0.5) * 520) + "deg");
    container.appendChild(dot);
    setTimeout(() => dot.remove(), 1000);
  }
}

function sbInitHoldCards() {
  document.querySelectorAll("[data-sb-hold]").forEach((card) => {
    if (card.dataset.sbBound === "1") return;
    card.dataset.sbBound = "1";
    const btn = card.querySelector("[data-hold-btn]");
    const fill = card.querySelector("[data-hold-fill]");
    const label = card.querySelector("[data-hold-label]");
    const badge = card.querySelector("[data-hold-badge]");
    if (!btn || !fill) return;

    let rafId = null, startTs = 0, completed = false;
    const DURATION = 950;

    const resetHold = () => {
      if (completed) return;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
      btn.classList.remove("is-holding");
      fill.style.width = "0%";
    };

    const startHold = (e) => {
      if (completed) {
        completed = false;
        btn.classList.remove("is-done");
        fill.style.width = "0%";
        if (label) label.innerHTML = '<i class="fa-solid fa-fingerprint"></i> اضغط مطوّلاً لتأكيد الإنجاز';
        return;
      }
      if (e.cancelable) e.preventDefault();
      btn.classList.add("is-holding");
      startTs = performance.now();
      const step = (now) => {
        const p = Math.min(1, (now - startTs) / DURATION);
        fill.style.width = (p * 100).toFixed(1) + "%";
        if (p >= 1) {
          completed = true;
          btn.classList.remove("is-holding");
          btn.classList.add("is-done");
          if (label) label.innerHTML = '<i class="fa-solid fa-circle-check"></i> كفو! تم تسجيل الإنجاز 🎉';
          if (badge) badge.textContent = "تم التأكيد بنجاح ✓";
          sbBurstConfetti(card);
          if (typeof playChime === "function") playChime();
          if (typeof showToast === "function") showToast("كفو يا بطل التمريض! استمر بنفس الهمة 💪", "success");
          return;
        }
        rafId = requestAnimationFrame(step);
      };
      rafId = requestAnimationFrame(step);
    };

    btn.addEventListener("pointerdown", startHold);
    btn.addEventListener("pointerup", resetHold);
    btn.addEventListener("pointerleave", resetHold);
    btn.addEventListener("pointercancel", resetHold);
  });
}

function sbKickPendulum(id, impulse) {
  const st = sbPendulums[id];
  if (st) st.vel += (typeof impulse === "number" ? impulse : (Math.random() > 0.5 ? 2.6 : -2.6));
}

function sbDropPendulum(id) {
  const st = sbPendulums[id];
  if (!st || !st.pivot) return;
  st.pivot.classList.remove("sb-pendulum-drop");
  void st.pivot.offsetWidth;
  st.pivot.classList.add("sb-pendulum-drop");
  st.angle = -11;
  st.vel = 2.4;
}

function sbInitPendulums() {
  Object.keys(sbPendulums).forEach((k) => {
    if (!document.contains(sbPendulums[k].stage)) {
      cancelAnimationFrame(sbPendulums[k].raf);
      delete sbPendulums[k];
    }
  });

  document.querySelectorAll("[data-sb-pendulum]").forEach((stage) => {
    const id = stage.dataset.sbPendulum;
    if (sbPendulums[id] && sbPendulums[id].stage === stage) return;
    const pivot = stage.querySelector("[data-pendulum-pivot]");
    if (!pivot) return;

    const isLarge = stage.classList.contains("sb-lanyard-stage-lg");
    const maxAngle = isLarge ? 14 : 26;
    const state = { stage, pivot, angle: isLarge ? 6 : 7, vel: 0.45, lastX: null, raf: null };
    sbPendulums[id] = state;

    stage.addEventListener("pointermove", (e) => {
      if (state.lastX !== null) {
        const dx = e.clientX - state.lastX;
        const sens = isLarge ? 0.045 : 0.085;
        state.vel += Math.max(-1.4, Math.min(1.4, dx * sens));
      }
      state.lastX = e.clientX;
    });
    stage.addEventListener("pointerleave", () => { state.lastX = null; });
    stage.addEventListener("pointerdown", () => {
      state.vel += (state.angle >= 0 ? (isLarge ? -1.2 : -1.8) : (isLarge ? 1.2 : 1.8));
    });

    const tick = () => {
      if (!document.contains(stage)) {
        delete sbPendulums[id];
        return;
      }
      const k = isLarge ? 0.026 : 0.032;
      const damping = 0.962;
      const acc = -k * state.angle;
      state.vel = (state.vel + acc) * damping;
      state.angle += state.vel;
      if (Math.abs(state.angle) > maxAngle) {
        state.angle = Math.sign(state.angle) * maxAngle;
        state.vel *= -0.4;
      }
      pivot.style.transform = `rotate(${state.angle.toFixed(2)}deg)`;
      state.raf = requestAnimationFrame(tick);
    };
    state.raf = requestAnimationFrame(tick);
  });
}

function sbInitTiltCards() {
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.querySelectorAll(".sb-tilt").forEach((el) => {
    if (el.dataset.sbTiltBound === "1") return;
    el.dataset.sbTiltBound = "1";
    el.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      const rx = (0.5 - py) * 9;
      const ry = (px - 0.5) * 9;
      el.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
      el.style.setProperty("--my", (py * 100).toFixed(1) + "%");
      el.style.transform = `perspective(700px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-3px)`;
    });
    el.addEventListener("pointerleave", () => {
      el.style.transform = "";
    });
  });
}

function sbInitWalletTouchPeek() {
  document.querySelectorAll(".sb-wallet-stack").forEach((stack) => {
    if (stack.dataset.sbPeekBound === "1") return;
    stack.dataset.sbPeekBound = "1";
    stack.querySelectorAll(".sb-wcard").forEach((card) => {
      card.addEventListener("focus", () => {
        stack.querySelectorAll(".sb-wcard.is-peek").forEach((c) => c.classList.remove("is-peek"));
        card.classList.add("is-peek");
      });
      card.addEventListener("blur", () => card.classList.remove("is-peek"));
    });
  });
}

let sbLastRenderedKey = "";
function sbAnimateMainEntrance() {
  const main = document.getElementById("main-content");
  if (!main) return;
  const pageKey = `${ui.page}|${ui.selectedCourseId || ""}|${ui.courseTab || ""}|${ui.nurStudyTab || ""}|${ui.adminTab || ""}|${ui.nurQuiz ? "q_" + ui.nurQuiz.i : ""}`;
  if (pageKey === sbLastRenderedKey) {
    // Apply quiz feedback shake/pop even on same question re-render
    if (ui.nurQuiz && ui.nurLastQuizFeedback) {
      const box = main.querySelector("section");
      if (box) {
        box.classList.add(ui.nurLastQuizFeedback === "ok" ? "sb-pop-success" : "sb-shake");
      }
      ui.nurLastQuizFeedback = null;
    }
    return;
  }
  sbLastRenderedKey = pageKey;
  const kids = Array.from(main.children);
  kids.forEach((child, idx) => {
    child.classList.add("sb-page-enter");
    child.style.animationDelay = Math.min(idx * 55, 220) + "ms";
  });
}

const sbIvFactors = { landing: 20, home: 20, clinical: 20 };

function sbSetEcgMode(key, modeIdx, btn) {
  const card = document.querySelector(`[data-sb-ecg="${key}"]`);
  if (!card) return;
  const presets = [
    { bpm: "76 BPM", spo2: "SpO2 99%", bp: "118/76", status: "طبيعي مستقر", color: "#39ff88", dur: "1.9s", activeCls: "bg-emerald-500 text-slate-950" },
    { bpm: "108 BPM", spo2: "SpO2 97%", bp: "128/84", status: "تركيز مذاكرة", color: "#fbbf24", dur: "1.15s", activeCls: "bg-amber-400 text-slate-950" },
    { bpm: "132 BPM", spo2: "SpO2 96%", bp: "140/90", status: "طوارئ الفاينل!", color: "#fb7185", dur: "0.75s", activeCls: "bg-rose-500 text-white" }
  ];
  const p = presets[modeIdx] || presets[0];
  const bpmEl = card.querySelector("[data-ecg-bpm]");
  const spo2El = card.querySelector("[data-ecg-spo2]");
  const bpEl = card.querySelector("[data-ecg-bp]");
  const stEl = card.querySelector("[data-ecg-status]");
  const pathEl = card.querySelector("[data-ecg-path]");
  const heartEl = card.querySelector("[data-ecg-heart]");
  if (bpmEl) { bpmEl.textContent = p.bpm; bpmEl.style.color = p.color; }
  if (spo2El) spo2El.textContent = p.spo2;
  if (bpEl) bpEl.textContent = p.bp;
  if (stEl) { stEl.textContent = p.status; stEl.style.color = p.color; }
  if (pathEl) { pathEl.setAttribute("stroke", p.color); pathEl.style.setProperty("--ecg-dur", p.dur); }
  if (heartEl) { heartEl.style.color = p.color; heartEl.style.setProperty("--ecg-dur", p.dur); }

  card.querySelectorAll(".sb-ecg-btn").forEach((b) => {
    b.className = "sb-ecg-btn py-1.5 rounded-xl bg-soft border border-theme text-[10px] font-extrabold text-muted hover:text-white sb-tactile";
  });
  if (btn) btn.className = `sb-ecg-btn py-1.5 rounded-xl text-[10px] font-black sb-tactile ${p.activeCls}`;
}

function sbSetIvFactor(key, factor, btn) {
  sbIvFactors[key] = factor;
  const card = document.querySelector(`[data-sb-iv="${key}"]`);
  if (card) {
    card.querySelectorAll(".sb-iv-fbtn").forEach((b) => {
      b.className = "sb-iv-fbtn px-2 py-1 rounded-lg bg-soft border border-theme text-[10px] font-black text-muted";
    });
    if (btn) btn.className = "sb-iv-fbtn px-2 py-1 rounded-lg bg-sky-500 text-slate-950 text-[10px] font-black";
  }
  sbCalcIV(key);
}

function sbCalcIV(key) {
  const card = document.querySelector(`[data-sb-iv="${key}"]`);
  if (!card) return;
  const vol = Number(card.querySelector("[data-iv-vol]")?.value || 1000);
  const hrs = Number(card.querySelector("[data-iv-hrs]")?.value || 8);
  const factor = sbIvFactors[key] || 20;
  const mlHr = Math.round(vol / Math.max(1, hrs));
  const gttMin = Math.round((vol * factor) / (Math.max(1, hrs) * 60));
  const gttEl = card.querySelector("[data-iv-gtt]");
  const mlhEl = card.querySelector("[data-iv-mlh]");
  const vLbl = card.querySelector("[data-iv-vol-lbl]");
  const hLbl = card.querySelector("[data-iv-hrs-lbl]");
  const dropEl = card.querySelector("[data-iv-drop]");
  if (gttEl) gttEl.textContent = gttMin;
  if (mlhEl) mlhEl.textContent = mlHr;
  if (vLbl) vLbl.textContent = vol + " ml";
  if (hLbl) hLbl.textContent = hrs + " س";
  if (dropEl) {
    const secPerDrop = Math.max(0.28, Math.min(2.6, 60 / Math.max(1, gttMin)));
    dropEl.style.setProperty("--drip-dur", secPerDrop.toFixed(2) + "s");
  }
}

function sbQuickStartFocus() {
  if (!ui.pomodoro.running) {
    if (ui.pomodoro.seconds <= 0 || ui.pomodoro.seconds === ui.pomodoro.modeMin * 60) {
      ui.pomodoro.modeMin = 25;
      ui.pomodoro.seconds = 25 * 60;
    }
    togglePomodoro();
    showToast("بدأت جلسة التركيز (25 دقيقة) — المؤقت العائم معك بكل الصفحات!", "success");
  } else {
    showToast("جلسة التركيز تعمل حالياً بالأعلى!", "info");
  }
}

function sbInitSpotlightCards() {
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.querySelectorAll(".sb-card").forEach((card) => {
    if (card.dataset.sbSpotBound === "1") return;
    card.dataset.sbSpotBound = "1";
    card.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--sx", ((e.clientX - r.left) / r.width * 100).toFixed(1) + "%");
      card.style.setProperty("--sy", ((e.clientY - r.top) / r.height * 100).toFixed(1) + "%");
    }, { passive: true });
  });
}

function sirbInitBentoWidgets() {
  sbInitHoldCards();
  sbInitPendulums();
  sbInitTiltCards();
  sbInitSpotlightCards();
  sbInitWalletTouchPeek();
  sbAnimateMainEntrance();
  sbCalcIV("landing");
  sbCalcIV("home");
  sbCalcIV("clinical");
  tickLiveCountdowns();
  updatePomodoroDOM();
}

window.addEventListener("DOMContentLoaded", () => {
  sirbInitBentoWidgets();
  const main = document.getElementById("main-content");
  if (main && window.MutationObserver) {
    new MutationObserver(() => sirbInitBentoWidgets()).observe(main, { childList: true });
  }
});
