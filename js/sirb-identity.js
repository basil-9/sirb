// ============================================================================
// SIRB identity — the flock follows its leader.
// The wordmark (the dot of the ب is the amber leader), the flock on the entry
// page, one place marker, and the two removals the owner asked for: the final
// exam calculator and the achievements page. Student records are never touched.
// ============================================================================
const ID_W = `<svg class="id-w" viewBox="0 -528 2381 858" role="img" aria-label="سرب"><path fill="currentColor" d="M373 0Q290 0 229 -24Q168 -48 128 -88Q88 -129 69 -181Q50 -233 50 -289Q50 -342 66 -395Q81 -448 112 -496L232 -442Q215 -407 206 -375Q198 -343 198 -314Q198 -272 217 -242Q236 -211 274 -194Q312 -178 370 -178H782V-513H936V0ZM1246 0V-178H1398V0ZM996 113Q1047 112 1076 102Q1104 92 1116 72Q1128 51 1128 20V-513H1282V20Q1282 98 1250 156Q1219 214 1162 246Q1104 279 1025 283ZM1398 0V-178Q1408 -178 1413 -154Q1418 -130 1418 -90Q1418 -49 1413 -24Q1408 0 1398 0ZM2124 0Q2077 0 2033 -21Q1989 -42 1958 -87Q1928 -132 1922 -201L2010 -247Q2014 -210 2040 -191Q2065 -172 2094 -172Q2126 -172 2152 -194Q2177 -216 2177 -261V-513H2331V-236Q2331 -155 2300 -102Q2270 -50 2223 -25Q2176 0 2124 0ZM1398 0V-178H1453Q1492 -178 1512 -185Q1533 -192 1540 -210Q1548 -229 1548 -261V-415H1702V-261Q1702 -178 1673 -120Q1644 -61 1588 -30Q1533 0 1453 0ZM1811 0Q1763 0 1720 -21Q1676 -42 1646 -87Q1615 -132 1608 -201L1697 -247Q1701 -210 1726 -191Q1751 -172 1780 -172Q1812 -172 1838 -194Q1863 -216 1863 -261V-464H2017V-236Q2017 -155 1987 -102Q1957 -50 1910 -25Q1863 0 1811 0ZM1398 0Q1389 0 1384 -24Q1378 -49 1378 -90Q1378 -130 1384 -154Q1389 -178 1398 -178Z"/><path d="M349 262 493 128 637 262" fill="none" stroke="#FFB347" stroke-width="96" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const ID_MARK = '<path d="M36 32 50 20 64 32" stroke="#ffb347" stroke-width="8"/><path d="M18 54 31 43 44 54M56 54 69 43 82 54" stroke="#4cb8ff" stroke-width="7"/><path d="M6 78 17 69 28 78M72 78 83 69 94 78" stroke="#7fd1ff" stroke-width="6"/>';

// ---------- the flock: the mark carried on, row after row ----------
function idFlock() {
  const w = (x, y, s, c, n, o) => `<path style="--n:${n}" d="M${x - 14 * s} ${y + 12 * s} ${x} ${y} ${x + 14 * s} ${y + 12 * s}" stroke="${c}" stroke-width="${7.5 * s}" opacity="${o}"/>`; let h = w(0, 8, 1.16, "#FFB347", 0, 1);
  for (let n = 1; n < 7; n++) { const s = 1 - n * .07, o = 1 - n * .1, c = n < 3 ? "#4CB8FF" : "#7FD1FF"; h += w(-29 * n, 8 + 17 * n, s, c, n, o) + w(29 * n, 8 + 17 * n, s, c, n, o); }
  return `<svg class="id-flock" viewBox="-200 0 400 132" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${h}</svg>`;
}

// ---------- the name, drawn ----------
(function () {
  const swap = (e) => { if (e && e.textContent.trim() === "سرب") { e.innerHTML = ID_W; e.classList.add("id-name"); } };
  swap(document.querySelector("#sidebar .font-black.text-lg")); const lv = document.getElementById("login-view"); if (!lv) return; swap(lv.querySelector("nav .font-black"));
  const h = lv.querySelector("h1"), col = h && h.closest(".space-y-5"); if (col) { col.classList.add("id-hero"); col.insertAdjacentHTML("afterbegin", idFlock()); }
  const l = lv.querySelector("#landing-bento .items-end > span"); if (l) l.textContent = "اضغط وجرّب كل بطاقة مباشرة";
  if (typeof ngIntro === "function") { const n = document.querySelector("#ng-intro .ng-name"); swap(n); }
  try { const i = document.querySelector('link[rel="icon"]'); if (i) i.href = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="24" fill="#0B1428"/><g fill="none" stroke-linecap="round" stroke-linejoin="round" transform="translate(11 11.500) scale(.78)">${ID_MARK}</g></svg>`); } catch (e) {}
})();

// ---------- pages taken off the site: any old link, saved tab or back step lands somewhere real ----------
(function () {
  const off = (key, from, to) => { let v = ui[key] === from ? to : ui[key]; Object.defineProperty(ui, key, { enumerable: true, configurable: true, get: () => v, set: (x) => { v = x === from ? to : x; } }); };
  off("nurStudyTab", "gpa", "grove"); off("spHubTab", "ach", "analytics");
  if (typeof NUR_TOUR !== "undefined") { const x = NUR_TOUR.find((q) => /حاسبة المعدل/.test(q.d)); if (x) { x.d = x.d.replace("، وحاسبة المعدل وكم تحتاج في النهائي", "").replace("تلقائياً، وبطاقات", "تلقائياً، وبطاقات"); x.tags = x.tags.filter((g) => !/المعدل/.test(g)); } }
  gmPump = function () { GM.q.length = 0; }; spBadgeIcons = () => "";   // nothing announces or shows a page that is gone
  // the weekly challenges still earn points in the batch ranking, so they moved to the goals page
  const goals = spGoalsHTML; spGoalsHTML = function () { const t = document.createElement("template"); t.innerHTML = gmHTML(); const c = t.content.querySelector(".gm-ch"); return goals.apply(this, arguments) + (c ? `<div class="gm">${c.closest("section").outerHTML}</div>` : ""); };
  // and so did the points log: the ranking page explains where every point came from
  const board = spBoardHTML; spBoardHTML = function () { const t = document.createElement("template"); t.innerHTML = gmHTML(); const c = t.content.querySelector(".gm-led"); return board.apply(this, arguments) + (c ? `<div class="gm">${c.closest("section").outerHTML}</div>` : ""); };
})();
