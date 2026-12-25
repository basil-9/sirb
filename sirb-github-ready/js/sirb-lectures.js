// ============================================================================
// Smart lecture organization — per-student order inside every course.
// Works on the rendered cards only: lecture records (ids, titles, files, order in
// shared.courses) are never changed. The student's order is saved per course in
// his own progress (spData().order[courseId]).
// ============================================================================
const SP_ORD_MODES = [["default", "ترتيب المنصة"], ["newest", "الأحدث أولاً"], ["oldest", "الأقدم أولاً"], ["custom", "ترتيبي الخاص"]];
function spOrd(cid) { const o = spData().order; if (!o[cid] || typeof o[cid] !== "object") o[cid] = { mode: "default", ids: [] }; if (!Array.isArray(o[cid].ids)) o[cid].ids = []; return o[cid]; }
function spItemTs(item, idx) {
  const m = String(item.id || "").match(/^[a-z]+_([0-9a-z]{7,9})_/);
  const ts = m ? parseInt(m[1], 36) : NaN;
  return ts > 1.5e12 && ts < 4e12 ? ts : 1e12 - idx;   // seed items without a time stamp count as oldest, in platform order
}
function spOrdGrid(main) {
  if (ui.page !== "courses" || !ui.selectedCourseId) return null;
  const btn = main.querySelector('button[onclick^="openVideoModal("], button[onclick^="openCourseFile("]');
  if (!btn) return null;
  const grid = btn.closest(".grid");
  return grid && grid.parentElement === main ? grid : null;
}
function spCardId(card) {
  const b = card.querySelector('[onclick^="openVideoModal("], [onclick^="openCourseFile("]');
  const m = b && b.getAttribute("onclick").match(/\('([^']*)','([^']*)'\)/);
  return m ? m[2] : "";
}
function spOrdEffective(c) {   // full list of item ids in the order the student sees
  const items = c.items || [];
  const o = spOrd(c.id);
  const base = items.map((it, i) => ({ id: it.id, ts: spItemTs(it, i), i }));
  // ties (same timestamp) fall back to platform order, where a lower index is newer
  if (o.mode === "newest") return base.sort((a, b) => b.ts - a.ts || a.i - b.i).map((x) => x.id);
  if (o.mode === "oldest") return base.sort((a, b) => a.ts - b.ts || b.i - a.i).map((x) => x.id);
  if (o.mode === "custom") {
    const known = o.ids.filter((id) => items.some((it) => it.id === id));
    const fresh = items.filter((it) => !known.includes(it.id)).map((it) => it.id);   // added after the student customised
    return known.concat(fresh);
  }
  return items.map((it) => it.id);
}
function spOrdApply(main) {
  const grid = spOrdGrid(main); if (!grid) return;
  const c = (shared.courses || []).find((x) => x.id === ui.selectedCourseId); if (!c) return;
  const o = spOrd(c.id), order = spOrdEffective(c);
  const cards = [...grid.children];
  if (cards.length < 1) return;
  const pos = new Map(order.map((id, i) => [id, i]));
  cards.sort((a, b) => (pos.get(spCardId(a)) ?? 1e9) - (pos.get(spCardId(b)) ?? 1e9)).forEach((el) => grid.appendChild(el));
  // handle + "new" chip on every card
  cards.forEach((card) => {
    const id = spCardId(card); if (!id || card.querySelector(".sp-handle")) return;
    card.classList.add("sp-lec"); card.dataset.spItem = id;
    // file cards: handle sits in the header row (left side); video cards: in the action row
    const head = card.firstElementChild && card.firstElementChild.matches(".flex.items-start") ? card.firstElementChild : null;
    const row = head || card.querySelector(".border-t.border-theme") || card.lastElementChild;
    const h = document.createElement("button");
    h.type = "button"; h.className = "sp-handle"; h.innerHTML = spIcon("grip");
    h.setAttribute("aria-label", "ترتيب المحتوى: اسحب للنقل، أو اضغط لخيارات النقل");
    h.title = "اسحب للترتيب";
    if (head) row.appendChild(h); else row.insertBefore(h, row.firstChild);
    if (o.mode === "custom" && !o.ids.includes(id)) {
      const chip = document.createElement("button");
      chip.type = "button"; chip.className = "sp-new-chip"; chip.innerHTML = '<i class="fa-solid fa-arrow-up"></i> جديد — انقله للأعلى';
      chip.onclick = (e) => { e.stopPropagation(); spOrdMove(id, "top"); };
      const actions = card.querySelector(".border-t.border-theme") || row;
      actions.parentElement.insertBefore(chip, actions);
    }
  });
  // toolbar (once per render)
  if (cards.length > 1 && !main.querySelector(".sp-ord-bar")) {
    const bar = document.createElement("div");
    bar.className = "sp-ord-bar";
    bar.innerHTML = `<span class="text-[11px] font-black text-muted flex items-center gap-1.5">${spIcon("grip")} ترتيب المحتوى</span>
      <div class="flex flex-wrap gap-1.5" role="radiogroup" aria-label="طريقة الترتيب">${SP_ORD_MODES.map(([k, l]) => `<button type="button" role="radio" aria-checked="${o.mode === k}" class="sp-chip ${o.mode === k ? "sp-chip-on" : ""}" data-mode="${k}">${l}</button>`).join("")}</div>
      <span class="text-[10px] text-muted">${o.mode === "custom" ? "اسحب من المقبض أو اضغطه للنقل" : "اسحب أي بطاقة وتتحول لترتيبك الخاص"}</span>`;
    bar.addEventListener("click", (e) => { const b = e.target.closest("[data-mode]"); if (b) spOrdMode(b.dataset.mode); });
    grid.parentElement.insertBefore(bar, grid);
  }
  spOrdBind(grid);
}
function spOrdMode(mode) {
  const c = (shared.courses || []).find((x) => x.id === ui.selectedCourseId); if (!c) return;
  const o = spOrd(c.id);
  if (mode === "custom" && !o.ids.length) o.ids = spOrdEffective(c);
  o.mode = mode; spSave(); renderCurrentPage();
}
function spOrdSaveFromDom(grid) {
  const c = (shared.courses || []).find((x) => x.id === ui.selectedCourseId); if (!c) return;
  const o = spOrd(c.id);
  const full = spOrdEffective(c);
  const tabIds = [...grid.children].map(spCardId).filter(Boolean);
  const set = new Set(tabIds); let k = 0;
  o.ids = full.map((id) => (set.has(id) ? tabIds[k++] : id));
  o.mode = "custom"; spSave();
}
function spOrdMove(id, where) {
  const main = document.getElementById("main-content"), grid = spOrdGrid(main); if (!grid) return;
  const card = grid.querySelector(`[data-sp-item="${CSS.escape(id)}"]`); if (!card) return;
  const kids = [...grid.children], i = kids.indexOf(card);
  const first = spFlipFirst(grid);
  if (where === "top") grid.insertBefore(card, kids[0]);
  else if (where === "bottom") grid.appendChild(card);
  else if (where === "up" && i > 0) grid.insertBefore(card, kids[i - 1]);
  else if (where === "down" && i < kids.length - 1) grid.insertBefore(card, kids[i + 1].nextSibling);
  spFlipPlay(grid, first);
  spOrdSaveFromDom(grid);
  const n = [...grid.children].indexOf(card) + 1;
  spAnnounce(`نُقل إلى الموضع ${n} من ${kids.length}`);
  // refresh toolbar state + remove "new" chip without re-rendering the page
  const chip = card.querySelector(".sp-new-chip"); if (chip) chip.remove();
  main.querySelectorAll(".sp-ord-bar [data-mode]").forEach((b) => { const on = b.dataset.mode === "custom"; b.classList.toggle("sp-chip-on", on); b.setAttribute("aria-checked", on); });
  const h = card.querySelector(".sp-handle"); if (h) h.focus({ preventScroll: true });
}
function spFlipFirst(grid) { const m = new Map(); [...grid.children].forEach((el) => m.set(el, el.getBoundingClientRect())); return m; }
function spFlipPlay(grid, first, skip) {
  if (spMotionOff() || !Element.prototype.animate) return;
  [...grid.children].forEach((el) => {
    if (el === skip) return;
    const a = first.get(el), b = el.getBoundingClientRect(); if (!a) return;
    const dx = a.left - b.left, dy = a.top - b.top;
    if (dx || dy) el.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: "none" }], { duration: 260, easing: "cubic-bezier(.2,.8,.2,1)" });
  });
}
function spAnnounce(t) {
  let r = document.getElementById("sp-live-region");
  if (!r) { r = document.createElement("div"); r.id = "sp-live-region"; r.className = "sr-only"; r.setAttribute("aria-live", "polite"); r.style.cssText = "position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)"; document.body.appendChild(r); }
  r.textContent = t;
}
function spOrdMenu(handle) {
  spOrdMenuClose();
  const card = handle.closest("[data-sp-item]"), id = card.dataset.spItem;
  const m = document.createElement("div"); m.id = "sp-ord-menu"; m.setAttribute("role", "menu");
  m.innerHTML = [["top", "fa-angles-up", "للأعلى"], ["up", "fa-arrow-up", "خطوة لفوق"], ["down", "fa-arrow-down", "خطوة لتحت"], ["bottom", "fa-angles-down", "للأسفل"]]
    .map(([k, ic, l]) => `<button type="button" role="menuitem" data-w="${k}"><i class="fa-solid ${ic}"></i> ${l}</button>`).join("");
  document.body.appendChild(m);
  const r = handle.getBoundingClientRect();
  m.style.top = Math.min(innerHeight - m.offsetHeight - 8, r.bottom + 6) + "px";
  m.style.left = Math.max(8, Math.min(innerWidth - m.offsetWidth - 8, r.left)) + "px";
  m.addEventListener("click", (e) => { const b = e.target.closest("[data-w]"); if (!b) return; spOrdMenuClose(); spOrdMove(id, b.dataset.w); });
  m.addEventListener("keydown", (e) => {
    const items = [...m.querySelectorAll("button")], i = items.indexOf(document.activeElement);
    if (e.key === "Escape") { spOrdMenuClose(); handle.focus(); }
    if (e.key === "ArrowDown") { e.preventDefault(); items[(i + 1) % items.length].focus(); }
    if (e.key === "ArrowUp") { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
  });
  setTimeout(() => { m.querySelector("button").focus(); document.addEventListener("pointerdown", spOrdMenuOutside, true); }, 0);
}
function spOrdMenuOutside(e) { const m = document.getElementById("sp-ord-menu"); if (m && !m.contains(e.target)) spOrdMenuClose(); }
function spOrdMenuClose() { const m = document.getElementById("sp-ord-menu"); if (m) m.remove(); document.removeEventListener("pointerdown", spOrdMenuOutside, true); }

// drag & drop with pointer events (mouse, pen and touch share one path)
function spOrdBind(grid) {
  if (grid.dataset.spOrdBound) return;
  grid.dataset.spOrdBound = "1";
  let st = null;
  grid.addEventListener("pointerdown", (e) => {
    const h = e.target.closest(".sp-handle"); if (!h || e.button > 0) return;
    e.preventDefault();
    const card = h.closest("[data-sp-item]");
    st = { h, card, x: e.clientX, y: e.clientY, id: e.pointerId, drag: false };
    try { h.setPointerCapture(e.pointerId); } catch (x) {}
  });
  grid.addEventListener("pointermove", (e) => {
    if (!st || e.pointerId !== st.id) return;
    const dx = e.clientX - st.x, dy = e.clientY - st.y;
    if (!st.drag) {
      if (Math.hypot(dx, dy) < 6) return;
      st.drag = true;
      const r = st.card.getBoundingClientRect();
      st.off = { x: st.x - r.left, y: st.y - r.top };
      const g = st.card.cloneNode(true);
      g.removeAttribute("data-sp-item"); g.querySelectorAll("[id]").forEach((n) => n.removeAttribute("id"));
      g.className += " sp-drag-ghost"; g.setAttribute("aria-hidden", "true");
      g.style.width = r.width + "px"; g.style.height = r.height + "px";
      document.body.appendChild(g); st.ghost = g;
      st.card.classList.add("sp-drag-src");
      document.body.classList.add("sp-dragging");
    }
    st.ghost.style.transform = `translate(${e.clientX - st.off.x}px, ${e.clientY - st.off.y}px) rotate(1deg) scale(1.03)`;
    // edge auto-scroll
    if (e.clientY < 70) window.scrollBy(0, -12); else if (e.clientY > innerHeight - 90) window.scrollBy(0, 12);
    const under = document.elementFromPoint(e.clientX, e.clientY);
    const target = under && under.closest("[data-sp-item]");
    grid.querySelectorAll(".sp-drop-on").forEach((n) => n !== target && n.classList.remove("sp-drop-on"));
    if (!target || target === st.card || target.parentElement !== grid) return;
    target.classList.add("sp-drop-on");
    const kids = [...grid.children], from = kids.indexOf(st.card), to = kids.indexOf(target);
    const first = spFlipFirst(grid);
    grid.insertBefore(st.card, from < to ? target.nextSibling : target);
    spFlipPlay(grid, first, st.card);
  });
  const end = (e) => {
    if (!st || (e && e.pointerId !== st.id)) return;
    const s = st; st = null;
    grid.querySelectorAll(".sp-drop-on").forEach((n) => n.classList.remove("sp-drop-on"));
    document.body.classList.remove("sp-dragging");
    if (!s.drag) { if (e && e.type === "pointerup") spOrdMenu(s.h); return; }
    s.card.classList.remove("sp-drag-src");
    const r = s.card.getBoundingClientRect();
    if (s.ghost) {
      if (!spMotionOff() && s.ghost.animate) {
        const a = s.ghost.animate([{ transform: s.ghost.style.transform }, { transform: `translate(${r.left}px, ${r.top}px)` }], { duration: 180, easing: "ease-out" });
        a.onfinish = () => s.ghost.remove();
      } else s.ghost.remove();
    }
    // a drag must never open the lecture underneath
    const stop = (ev) => { ev.stopPropagation(); ev.preventDefault(); };
    window.addEventListener("click", stop, true); setTimeout(() => window.removeEventListener("click", stop, true), 350);
    spOrdSaveFromDom(grid);
    document.querySelectorAll(".sp-ord-bar [data-mode]").forEach((b) => { const on = b.dataset.mode === "custom"; b.classList.toggle("sp-chip-on", on); b.setAttribute("aria-checked", on); });
    const chip = s.card.querySelector(".sp-new-chip"); if (chip) chip.remove();
    spAnnounce(`نُقل إلى الموضع ${[...grid.children].indexOf(s.card) + 1}`);
  };
  grid.addEventListener("pointerup", end);
  grid.addEventListener("pointercancel", end);
  grid.addEventListener("click", (e) => { if (e.target.closest(".sp-handle")) { e.stopPropagation(); e.preventDefault(); } }, true);
  grid.addEventListener("keydown", (e) => {
    const h = e.target.closest(".sp-handle"); if (!h) return;
    const id = h.closest("[data-sp-item]").dataset.spItem;
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); spOrdMenu(h); }
    if (e.altKey && e.key === "ArrowUp") { e.preventDefault(); spOrdMove(id, "up"); }
    if (e.altKey && e.key === "ArrowDown") { e.preventDefault(); spOrdMove(id, "down"); }
  });
}
SP_AFTER.push((main) => { if (ui.page === "courses" && ui.selectedCourseId) spOrdApply(main); });
