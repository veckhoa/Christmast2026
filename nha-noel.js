/* Ngôi nhà Noel: vuốt sang phải từ cây thông, chạm đồ vật phát sáng để chơi 5 trò.
   File này được index.html tải sau khi cây đã hiện, nên không làm chậm lúc mở web. */
import { initPaint } from "./nguoi-tuyet.js?v=6";
export function init(E) {
  const { $, G, mk, shade, disc, chime, busy, HOME } = E;
  const rr = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0], clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const BEST = E.jget("christmast2026-best", {});

  /* ================= GIAO DIỆN ================= */
  const css = document.createElement("style");
  css.textContent = `
#house{position:fixed;inset:0;z-index:24;overflow:hidden;transform:translate3d(100%,0,0);visibility:hidden;touch-action:none;background:#20130c;-webkit-user-select:none;user-select:none}
#house.see{visibility:visible;will-change:transform}
#hCv{position:absolute;left:0;bottom:0;width:100%;image-rendering:pixelated}
#house::before{content:"";position:absolute;z-index:3;top:0;bottom:0;left:-26px;width:26px;background:linear-gradient(90deg,transparent,rgba(0,0,0,.45))}
#hTop{position:absolute;left:0;right:0;top:0;padding:calc(env(safe-area-inset-top) + 14px) 74px 0;text-align:center;pointer-events:none;color:#fff}
#hTop h2{margin:0;font-weight:400;font-size:clamp(28px,8vw,42px);line-height:.95;white-space:nowrap;text-shadow:3px 3px 0 #6b1c1c}
#hTop p{margin:5px 0 0;font-size:19px;line-height:1.05;color:#ffe9a6;text-shadow:2px 2px 0 #3a150f}
#hBack{position:absolute;top:calc(env(safe-area-inset-top) + 16px);left:14px;padding-left:10px;padding-right:10px}
#hGo{position:fixed;z-index:16;right:14px;top:calc(env(safe-area-inset-top) + 136px);display:none;padding-left:10px;padding-right:10px}
body[data-st=tree] #hGo{display:block}
#hGo.new{animation:hgo 1s steps(4) infinite alternate}
@keyframes hgo{to{transform:translateX(6px)}}
body.home #notice{display:none}
.gob{position:absolute;padding:0;border:0;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:none}
.gob span{position:absolute;left:50%;top:100%;transform:translate(-50%,-4px);padding:3px 9px 4px;background:rgba(43,20,10,.9);color:#ffe9a6;font-size:20px;line-height:1;white-space:nowrap;box-shadow:0 0 0 2px #ffc94d;transition:background .2s,color .2s}
.gob span small{display:block;margin-top:2px;font-size:15px;color:#e8b98a}
.gob.lit span,.gob:active span,.gob:focus-visible span{background:#ffd84d;color:#3a1a0a}
.gob.lit span small,.gob:active span small{color:#7a4412}
#game{position:fixed;inset:0;z-index:55;background:#0b1130;touch-action:none;overflow:hidden;-webkit-user-select:none;user-select:none}
#game[hidden]{display:none}
#gBox{position:absolute;overflow:hidden}
#gBox canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated}
#gHud{position:absolute;z-index:2;left:0;right:0;top:0;display:flex;align-items:center;gap:10px;padding:calc(env(safe-area-inset-top) + 8px) 8px 0 14px;color:#fff;font-size:26px;line-height:1;text-shadow:2px 2px 0 #1b0d18;pointer-events:none}
#gHud b{font-weight:400;font-size:36px;color:#ffd84d}
#gMid{flex:1;text-align:center}
#gX{pointer-events:auto;width:44px;height:44px;border:0;background:rgba(43,20,10,.7);color:#ffe9a6;font-size:24px;cursor:pointer}
#gPan{position:absolute;inset:0;display:grid;place-items:center;padding:24px;background:rgba(9,12,34,.62)}
#gPan[hidden]{display:none}
#gPan .panel{width:min(100%,330px);text-align:center}
#gT{margin:0;font-weight:400;font-size:36px;line-height:1;color:#c8323c}
#gBig{margin:10px 0 0;font-size:76px;line-height:.9;color:#c8323c}
#gBig[hidden]{display:none}
#gHow{margin:10px 0 0;font-size:22px;line-height:1.15;color:#4a3420;white-space:pre-line}
#gPan .btn{margin-top:16px;width:100%}
#gRank{margin:10px 0 0;font-size:21px;line-height:1.1;color:#8a5a14}
#gRank:empty,#gName[hidden]{display:none}
#gName{display:flex;gap:10px;align-items:center;margin-top:12px}
#gName .field{flex:1;min-width:0;margin:0;font-size:20px}
#gPan #gName .btn{margin:0;width:auto;flex:none}
#rkTabs{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
#rkTabs button{height:36px;padding:0 9px;border:2px solid #4a2c14;background:#fffaf0;color:#3a2210;font-size:19px;cursor:pointer}
#rkTabs [aria-pressed=true]{background:#c8323c;color:#fff8e2}
#rkBox{margin-top:10px;min-height:250px;overflow:auto;flex:1}
#rkBox p{margin:40px 0;text-align:center;font-size:22px;line-height:1.15;color:#8a7553}
.rkr{display:flex;align-items:center;gap:10px;min-height:36px;padding:3px 6px;border-bottom:2px dashed var(--paper2);font-size:22px}
.rkr i{flex:none;width:28px;text-align:center;font-style:normal;color:#8a7553}
.rkr b{flex:1;min-width:0;font-weight:400;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rkr span{color:#c8323c}
.rkr button{min-width:40px;height:34px;border:0;background:none;color:#a23a3a;font-size:19px;cursor:pointer}
.rkr.me{background:#ffe9a6}`;
  document.head.appendChild(css);
  const wrap = document.createElement("div");
  wrap.innerHTML = `<button class="btn sm" id="hGo" type="button" aria-label="Sang ngôi nhà Noel">Nhà ▶</button>
<section id="house" aria-label="Ngôi nhà Noel" inert>
  <canvas id="hCv"></canvas><div id="hObs"></div>
  <header id="hTop"><h2>Nhà Noel</h2><p>Chạm đồ vật phát sáng để chơi</p></header>
  <button class="btn sm" id="hBack" type="button" aria-label="Về cây thông">◀ Cây</button>
</section>
<section id="game" hidden role="dialog" aria-modal="true" aria-label="Trò chơi">
  <div id="gBox"><canvas id="gBg"></canvas><canvas id="gCv"></canvas></div>
  <div id="gHud"><span><b id="gS">0</b></span><span id="gMid"></span><button id="gX" type="button" aria-label="Thoát trò chơi">✕</button></div>
  <div id="gPan"><div class="panel px"><h2 id="gT"></h2><p id="gBig" hidden></p><p id="gHow"></p><p id="gRank"></p><form id="gName" autocomplete="off" hidden><input class="field" id="gNameI" maxlength="24" placeholder="Tên để lên bảng xếp hạng" aria-label="Tên để lên bảng xếp hạng"><button class="btn sm" type="submit">Gửi</button></form><button class="btn" id="gGo" type="button">Chơi ▶</button><button class="btn ghost" id="gOut" type="button">Về nhà</button></div></div>
</section>
<div class="modal" id="mRank" role="dialog" aria-modal="true" aria-labelledby="rkT"><div class="panel px letter lpanel"><button class="x" id="rkX" type="button" aria-label="Đóng">✕</button><p class="head" id="rkT">Bảng xếp hạng</p><div id="rkTabs" role="group" aria-label="Chọn trò"></div><div id="rkBox"></div></div></div>`;
  while (wrap.firstChild) document.body.appendChild(wrap.firstChild);
  $("rkTabs").innerHTML = [["brick", "Phá gạch"], ["catch", "Hứng quà"], ["run", "Tuần lộc"], ["stack", "Đắp tuyết"], ["throw", "Ném tuyết"]].map(([k, n]) => `<button type="button" data-g="${k}">${n}</button>`).join("");
  const house = $("house"), treeBits = ["scene", "cards"].map($), away = ["cards", "top", "bot", "snowBtn", "hGo"].map($);

  /* ================= VUỐT =================
     Chỉ dời transform nên điện thoại vẽ bằng GPU. Ngôi nhà trượt đè lên, cây lùi chậm hơn một nửa để có chiều sâu. */
  let P = 0, drag = null, moved = false, slideT = 0, raf0 = 0;
  const PAINT = initPaint(E, { go: (to, q) => go(to, q), at: () => HOME.on ? P : 0 });
  function place(p, ms) { /* right side: the house slides over the tree */
    const tr = ms ? `transform ${ms}ms cubic-bezier(.2,.75,.25,1)` : "none";
    house.style.transition = tr; house.style.transform = `translate3d(${(1 - Math.max(0, p)) * 100}%,0,0)`;
    for (const el of treeBits) { el.style.transition = tr; el.style.transformOrigin = ""; el.style.transform = p || ms ? `translate3d(${-p * 45}%,0,0)` : ""; }
    P = p;
  }
  function show() { house.classList.add("see"); HOME.hide = false; if (!houseOn) { houseOn = true; requestAnimationFrame(houseLoop); } }
  function settle(to) { /* the move has ended: only the visible side keeps drawing */
    clearTimeout(slideT); P = to; HOME.on = to !== 0; HOME.hide = to !== 0;
    document.body.classList.toggle("home", to !== 0);
    house.inert = to !== 1; PAINT.el.inert = to !== -1; for (const el of away) el.inert = to !== 0; $("pGo").inert = to !== 0;
    if (to !== 1) { house.classList.remove("see"); houseOn = false; }
    if (to === 0) for (const el of treeBits) { el.style.transition = el.style.transform = el.style.transformOrigin = ""; }
  }
  function paintTo(to, ms) { /* left side: driven frame by frame, because it has several layers */
    cancelAnimationFrame(raf0); HOME.hide = false; for (const el of treeBits) el.style.transition = "none";
    const from = -P, end = to ? 1 : 0; if (calm || ms < 20) { PAINT.trans(end); settle(to); return; }
    const t0 = performance.now(), step = now => { const u = clamp((now - t0) / ms), e = u < .5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2, q = from + (end - from) * e; P = -q; PAINT.trans(q); if (u < 1) raf0 = requestAnimationFrame(step); else settle(to); };
    raf0 = requestAnimationFrame(step);
  }
  function go(to, quick) {
    if (to === -1 || P < 0) { document.body.classList.toggle("home", to !== 0); paintTo(to, (quick ? 900 : 1250) * Math.max(.25, Math.abs(to - P))); if (to === -1) PAINT.entered(); return; }
    show(); const ms = calm ? 0 : quick ? 260 : 420;
    void house.offsetWidth; place(to, ms); clearTimeout(slideT); slideT = setTimeout(() => settle(to), ms + 40);
    if (to === 1) { $("hGo").classList.remove("new"); E.jset("christmast2026-home", 1); syncBest(); }
  }
  HOME.go = go;
  const nowP = () => { const m = new DOMMatrixReadOnly(getComputedStyle(house).transform); return clamp(1 - m.m41 / innerWidth); };
  addEventListener("pointerdown", e => {
    moved = false; if (drag || !e.isPrimary || e.button > 0 || busy() || playing || HOME.on && P < 0 || e.target.closest("#notice,#toast")) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, on: false, p: P, lx: e.clientX, lt: e.timeStamp, v: 0, side: P > 0 ? 1 : P < 0 ? -1 : 0 };
  }, { passive: true });
  addEventListener("pointermove", e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.on) {
      if (Math.abs(dy) > 14 && Math.abs(dy) > Math.abs(dx)) { drag = null; return; }
      if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
      drag.on = moved = true; clearTimeout(slideT); if (!drag.side) drag.side = dx < 0 ? 1 : -1; drag.x = e.clientX;
      if (drag.side > 0) { show(); drag.p = nowP(); } else { cancelAnimationFrame(raf0); drag.p = P; HOME.hide = false; for (const el of treeBits) el.style.transition = "none"; }
      return;
    }
    const dt = e.timeStamp - drag.lt; if (dt > 0) { drag.v = drag.v * .6 + (e.clientX - drag.lx) / dt * .4; drag.lx = e.clientX; drag.lt = e.timeStamp; }
    const p = drag.p - (e.clientX - drag.x) / innerWidth;
    if (drag.side > 0) place(clamp(p), 0); else { P = clamp(p, -1, 0); PAINT.trans(-P); }
  }, { passive: true });
  const up = e => {
    if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; if (!d.on) return;
    if (e.timeStamp - d.lt > 90) d.v = 0; const v = d.v * -d.side, near = Math.abs(P) > (d.side > 0 ? .5 : .32);
    go((Math.abs(v) > .35 ? v > 0 : near) ? d.side : 0, true);
  };
  addEventListener("pointerup", up); addEventListener("pointercancel", up);
  addEventListener("click", e => { if (moved) { moved = false; e.stopPropagation(); e.preventDefault(); } }, true); /* a swipe is not a tap */
  addEventListener("keydown", e => {
    if (playing) { if (e.key === "Escape") closeGame(); return; }
    if (busy() || /INPUT|TEXTAREA/.test(document.activeElement && document.activeElement.tagName)) return;
    if (e.key === "ArrowRight" && P < 1) go(P < 0 ? 0 : 1); if (e.key === "ArrowLeft" && P > -1) go(P > 0 ? 0 : -1);
  });
  $("hGo").addEventListener("click", () => { if (!busy()) go(1); });
  $("hBack").addEventListener("click", () => go(0));
  if (!E.jget("christmast2026-home", 0)) $("hGo").classList.add("new");

  /* ================= BẢNG XẾP HẠNG ================= */
  const SENT = E.jget("christmast2026-sent-best", {}); let tab = "brick", tabN = 0;
  async function sendBest(id) { /* only a phone's own best score is sent, under the name on its card */
    const n = BEST[id] || 0, name = E.name(); if (!n || !name || SENT[id] >= n) return !!SENT[id];
    if (E.badWords(name).length) return false;
    await E.store.sendScore(id, name, n); SENT[id] = n; E.jset("christmast2026-sent-best", SENT); return true;
  }
  const syncBest = async () => { for (const id of Object.keys(GAMES)) try { await sendBest(id); } catch (e) { console.warn("score", e.code || e); } };
  async function showRank(id) {
    tab = id; const my = ++tabN, box = $("rkBox"); document.querySelectorAll("#rkTabs button").forEach(b => b.setAttribute("aria-pressed", b.dataset.g === id));
    box.innerHTML = "<p>Đang tải...</p>"; $("mRank").classList.add("on");
    try {
      await sendBest(id).catch(() => {}); const L = await E.store.topScores(id); if (my !== tabN) return;
      box.innerHTML = L.length ? L.map((r, i) => `<div class="rkr${r.id === E.me ? " me" : ""}"><i>${["🥇", "🥈", "🥉"][i] || i + 1}</i><b>${E.esc(r.name)}</b><span>${r.n}${id === "run" ? "m" : ""}</span>${E.owner() ? `<button type="button" data-d="${E.esc(r.id)}" aria-label="Xoá khỏi bảng">✕</button>` : ""}</div>`).join("") : "<p>Chưa có ai trên bảng.<br>Bạn chơi mở hàng nhé!</p>";
    } catch (e) { if (my === tabN) box.innerHTML = "<p>Chưa tải được bảng xếp hạng</p>"; console.warn("rank", e.code || e); }
  }
  $("rkTabs").addEventListener("click", e => { const b = e.target.closest("button"); if (b) showRank(b.dataset.g); });
  $("rkX").addEventListener("click", () => $("mRank").classList.remove("on"));
  $("mRank").addEventListener("click", e => { if (e.target === $("mRank")) $("mRank").classList.remove("on"); });
  $("rkBox").addEventListener("click", async e => { const b = e.target.closest("button[data-d]"); if (!b) return; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "Xoá?"; return; } if (!(await E.ownerReady())) { E.toast("Hãy đăng nhập Google của chủ cây để xoá"); return; } try { await E.store.delScore(tab, b.dataset.d); showRank(tab); } catch (err) { E.toast("Chưa xoá được: " + (err.code || err.message)); } });
  async function rankLine(id) { /* after a round: where this phone stands */
    const el = $("gRank"); el.textContent = ""; $("gName").hidden = true;
    if (!BEST[id]) return; if (!E.name()) { $("gName").hidden = false; return; }
    if (E.badWords(E.name()).length) { el.textContent = "Tên này không lên bảng xếp hạng được"; return; }
    try { await sendBest(id); const L = await E.store.topScores(id), i = L.findIndex(r => r.id === E.me); if (playing === id && !run) el.textContent = i >= 0 ? `🏆 Bạn đang hạng ${i + 1} trên bảng xếp hạng` : L.length ? `Cần hơn ${L[L.length - 1].n} để vào top 10` : ""; } catch (e) { console.warn("score", e.code || e); }
  }
  $("gName").addEventListener("submit", e => { e.preventDefault(); const n = $("gNameI").value.trim().replace(/\s+/g, " ").slice(0, 24); if (!n) return; if (E.badWords(n).length) { E.toast("Bạn chọn tên khác nhé"); return; } E.setName(n); document.activeElement.blur(); rankLine(playing); });

  /* ================= VẼ NGÔI NHÀ ================= */
  const hc = $("hCv"), H = hc.getContext("2d");
  let houseOn = false, ROOM = null, OBJ = [], hLast = 0, lit = 0, litT = 0;
  const box = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  function px(c, x, y, rows, pal) { rows.forEach((r, j) => [...r].forEach((q, i) => { if (pal[q]) box(c, x + i, y + j, 1, 1, pal[q]); })); }
  const DEER = ["..b...b....", "b.b...b.b..", ".bb...bb...", "..bb.bb....", "...ttt.....", "..ttttt....", "..tktkt....", "..ttttt....", "...trt.....", "..rrrrr....", ".ttttttt...", ".tcccctt...", ".tcccctt...", ".tttttttt..", "dd.ttt.dd..", "dd.....dd.."];
  const DEERP = { b: "#6b4423", t: "#b57a45", k: "#24140c", r: "#e23b3b", c: "#dcb283", d: "#5b3a1e" };
  function socks(c, x, y, col, tip) { box(c, x, y, 7, 3, "#fff6e6"); box(c, x, y + 3, 7, 9, col); box(c, x, y + 12, 10, 4, col); box(c, x + 8, y + 12, 3, 4, tip); box(c, x, y + 14, 3, 2, tip); box(c, x + 1, y + 4, 1, 8, shade(col, .25)); box(c, x + 2, y + 6, 3, 1, "#fff6e6"); box(c, x + 2, y + 9, 3, 1, "#fff6e6"); }
  const ART = {
    window(c) { /* 44 x 40 */
      box(c, 4, 2, 36, 34, "#5b3318"); box(c, 5, 3, 34, 32, "#8a5426"); box(c, 7, 5, 30, 28, "#16224f");
      const D = G.T ? G.T.dark : 1, top = D > .5 ? "#0f1a45" : "#6aa6ea", bot = D > .5 ? "#33457f" : "#d4e9fb";
      for (let y = 0; y < 28; y++) { const g = c.createLinearGradient(0, 5, 0, 33); g.addColorStop(0, top); g.addColorStop(1, bot); c.fillStyle = g; c.fillRect(7, 5 + y, 30, 1); }
      if (D > .5) { disc(c, 30, 11, 3, "#f3efd6"); disc(c, 31, 10, 2, top); for (const [a, b] of [[10, 8], [16, 13], [24, 7], [12, 17]]) box(c, a, b, 1, 1, "#fffbe8"); } else disc(c, 30, 11, 3, "#ffe680");
      for (let i = 0; i < 30; i++) { const h = 6 + Math.round(Math.sin(i * .35) * 2); box(c, 7 + i, 33 - h, 1, h, "#eef3f8"); }
      disc(c, 15, 28, 4, "#ffffff"); disc(c, 15, 21, 3, "#ffffff"); box(c, 14, 20, 1, 1, "#1b1b1b"); box(c, 16, 20, 1, 1, "#1b1b1b"); box(c, 16, 22, 2, 1, "#f08a24"); box(c, 12, 18, 7, 1, "#1b1b1b"); box(c, 13, 15, 5, 3, "#1b1b1b"); box(c, 13, 17, 5, 1, "#c8323c"); box(c, 12, 24, 7, 1, "#c8323c");
      box(c, 21, 5, 2, 28, "#8a5426"); box(c, 7, 18, 30, 2, "#8a5426"); box(c, 21, 5, 1, 28, "#a96a33"); box(c, 7, 18, 30, 1, "#a96a33");
      for (const [x, d] of [[0, 1], [35, -1]]) { box(c, x, 1, 9, 35, "#b3202c"); for (let i = 1; i < 9; i += 3) box(c, x + i, 1, 1, 35, "#8b1520"); box(c, x + (d > 0 ? 0 : 0), 24, 9, 2, "#ffd84d"); }
      box(c, 0, 0, 44, 3, "#6b3a1a"); box(c, 0, 0, 44, 1, "#a96a33"); box(c, 3, 36, 38, 3, "#a96a33"); box(c, 3, 38, 38, 1, "#5b3318"); box(c, 8, 34, 28, 2, "#f7fbff");
    },
    socks(c) { /* 40 x 28 */
      box(c, 0, 2, 40, 4, "#7a4520"); box(c, 0, 2, 40, 1, "#b06c34"); box(c, 0, 5, 40, 1, "#4a2810");
      for (let i = 0; i < 40; i++) box(c, i, 1 + (i % 4 === 0 ? 0 : 1), 1, 2 + (i % 3 === 0 ? 1 : 0), i % 2 ? "#1f6b3a" : "#2f8f4e");
      for (let i = 3; i < 40; i += 6) box(c, i, 2, 2, 2, ["#ff5a4d", "#ffd84d", "#fffbe8"][i % 3]);
      for (const x of [5, 18, 30]) box(c, x, 5, 1, 3, "#3a2210");
      socks(c, 2, 8, "#d02c38", "#fff6e6"); socks(c, 15, 9, "#2f8f4e", "#ffd84d"); socks(c, 28, 8, "#d02c38", "#fff6e6");
      box(c, 17, 7, 3, 3, "#ffd84d"); box(c, 18, 7, 1, 3, "#c8323c");
    },
    fire(c) { /* 54 x 58 */
      box(c, 4, 12, 46, 42, "#7a2e22");
      for (let y = 0; y < 11; y++) for (let x = -1; x < 6; x++) { const bx = 5 + x * 9 + (y % 2 ? 4 : 0), a = Math.max(5, bx), b = Math.min(49, bx + 8); if (b > a) { const k = (x * 7 + y * 5) % 4; box(c, a, 13 + y * 4, b - a, 3, ["#b4513c", "#c05c44", "#a84733", "#b85540"][(k + 4) % 4]); box(c, a, 13 + y * 4, b - a, 1, "#cf6f55"); } }
      box(c, 12, 26, 30, 28, "#3a1610"); box(c, 14, 24, 26, 2, "#3a1610"); box(c, 14, 27, 26, 27, "#160a08");
      for (let i = 0; i < 6; i++) box(c, 13 + i * 5, 21, 4, 4, i % 2 ? "#d07a5c" : "#c05c44");
      box(c, 17, 49, 20, 3, "#6b3f1c"); box(c, 20, 46, 15, 3, "#8a5426"); box(c, 17, 49, 2, 3, "#d9a066"); box(c, 34, 46, 2, 3, "#d9a066");
      box(c, 0, 7, 54, 5, "#7a4520"); box(c, 0, 7, 54, 1, "#c07a3c"); box(c, 0, 11, 54, 1, "#4a2810");
      for (let i = 0; i < 54; i++) { const h = 3 + Math.round(Math.abs(Math.sin(i * .29)) * 3); box(c, i, 10, 1, h, i % 3 ? "#1f6b3a" : "#2f8f4e"); if (i % 7 === 3) box(c, i, 9 + h, 2, 2, ["#ff5a4d", "#ffd84d"][i % 2]); }
      for (const [x, h] of [[5, 6], [9, 4], [46, 6]]) { box(c, x, 7 - h, 2, h, "#fff3d8"); }
      box(c, 23, 1, 8, 6, "#ffd84d"); box(c, 24, 2, 6, 4, "#fff8e2"); box(c, 27, 2, 1, 2, "#3a2210"); box(c, 27, 4, 2, 1, "#3a2210");
      box(c, 0, 54, 54, 4, "#5a5560"); box(c, 0, 54, 54, 1, "#8b8594"); for (let i = 9; i < 54; i += 11) box(c, i, 55, 1, 3, "#3f3b46");
    },
    globe(c) { /* 32 x 40 */
      box(c, 4, 25, 24, 3, "#8a5426"); box(c, 4, 25, 24, 1, "#c07a3c"); box(c, 6, 28, 20, 5, "#c8323c"); for (let i = 6; i < 26; i += 3) box(c, i, 33, 2, 1, "#fff6e6"); box(c, 7, 33, 2, 7, "#6b3a1a"); box(c, 23, 33, 2, 7, "#6b3a1a");
      box(c, 8, 21, 14, 4, "#7a4520"); box(c, 8, 21, 14, 1, "#ffd84d"); disc(c, 15, 12, 9, "#9fd0f2"); disc(c, 15, 12, 8, "#2a4a86");
      for (let i = 8; i < 23; i++) box(c, i, 17 + (Math.abs(i - 15) > 5 ? 0 : -1), 1, 3, "#f4f8fb");
      disc(c, 15, 15, 3, "#ffffff"); disc(c, 15, 10, 2, "#ffffff"); box(c, 13, 8, 5, 1, "#1b1b1b"); box(c, 14, 5, 3, 3, "#1b1b1b"); box(c, 14, 10, 1, 1, "#1b1b1b"); box(c, 16, 10, 1, 1, "#1b1b1b"); box(c, 13, 12, 5, 1, "#e23b3b");
      box(c, 9, 7, 2, 4, "rgba(255,255,255,.7)"); box(c, 24, 20, 4, 5, "#fff6e6"); box(c, 28, 21, 1, 3, "#fff6e6"); box(c, 24, 20, 4, 1, "#6b3a1a");
    },
    sofa(c) { /* 74 x 36 */
      box(c, 8, 4, 58, 20, "#a3212d"); box(c, 9, 3, 56, 1, "#c8404a"); box(c, 9, 5, 27, 15, "#bd2c38"); box(c, 38, 5, 27, 15, "#bd2c38"); box(c, 9, 5, 27, 1, "#d85a62"); box(c, 38, 5, 27, 1, "#d85a62");
      for (const x of [22, 51]) for (const y of [10, 15]) box(c, x, y, 1, 1, "#7d1420");
      box(c, 6, 20, 62, 8, "#c8353f"); box(c, 6, 20, 62, 1, "#e2656c"); box(c, 36, 20, 2, 8, "#8b1520"); box(c, 6, 28, 62, 4, "#8b1520");
      for (const x of [0, 64]) { box(c, x, 12, 10, 20, "#b3262f"); box(c, x + 1, 11, 8, 1, "#d85a62"); box(c, x, 12, 1, 20, "#8b1520"); box(c, x + 2, 14, 6, 6, "#c8404a"); }
      box(c, 3, 32, 4, 4, "#4a2810"); box(c, 67, 32, 4, 4, "#4a2810");
      box(c, 12, 11, 10, 9, "#fff1d2"); box(c, 13, 12, 8, 7, "#2f8f4e"); box(c, 16, 12, 2, 7, "#fff1d2"); box(c, 13, 15, 8, 1, "#fff1d2");
      box(c, 48, 3, 14, 19, "#f0dcb0"); for (let y = 4; y < 22; y += 4) box(c, 48, y, 14, 1, "#2f8f4e"); for (let x = 50; x < 62; x += 4) box(c, x, 3, 1, 19, "#c8323c"); for (let x = 48; x < 62; x += 2) box(c, x, 22, 1, 2, "#f0dcb0");
      px(c, 29, 6, DEER, DEERP);
    }
  };
  ART.board = c => { /* 34 x 24 */
    box(c, 16, 0, 2, 2, "#3a2210"); box(c, 0, 2, 34, 22, "#5b3015"); box(c, 1, 3, 32, 20, "#a96a33"); box(c, 3, 5, 28, 16, "#1c3a30");
    box(c, 13, 6, 8, 5, "#ffd84d"); box(c, 11, 7, 2, 3, "#e0a52b"); box(c, 21, 7, 2, 3, "#e0a52b"); box(c, 14, 6, 2, 4, "#fff3b0"); box(c, 14, 11, 6, 1, "#e0a52b"); box(c, 16, 12, 2, 1, "#e0a52b"); box(c, 14, 13, 6, 1, "#ffd84d");
    for (const [x, w] of [[5, 5], [24, 5]]) for (let y = 8; y < 14; y += 3) box(c, x, y, w, 1, "#cfe6d8");
  };
  const LIST = [
    { id: "brick", art: "fire", w: 54, h: 58 }, { id: "catch", art: "socks", w: 40, h: 28 }, { id: "run", art: "sofa", w: 74, h: 36 },
    { id: "stack", art: "globe", w: 32, h: 40 }, { id: "throw", art: "window", w: 44, h: 40 }, { id: "rank", art: "board", w: 34, h: 24 }
  ];
  function sprite(o) {
    const c = mk(o.w + 8, o.h + 8), x = c.getContext("2d"); x.translate(4, 4); ART[o.art](x);
    const sil = mk(o.w + 8, o.h + 8), q = sil.getContext("2d"); q.drawImage(c, 0, 0); q.globalCompositeOperation = "source-in"; q.fillStyle = "#ffd76a"; q.fillRect(0, 0, 999, 999);
    const halo = mk(o.w + 8, o.h + 8), k = halo.getContext("2d");
    for (const [r, a] of [[3, .28], [2, .45], [1, 1]]) { k.globalAlpha = a; for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) if (Math.abs(i) + Math.abs(j) <= r + 1) k.drawImage(sil, i, j); }
    return { c, halo };
  }
  function buildHouse() {
    const W = G.W, HH = G.H; hc.width = W; hc.height = HH; hc.style.height = HH * G.s + "px";
    const wide = W >= 150, e = Math.max(0, HH - 172), cx = W >> 1, at = {};
    let floor;
    if (wide) { floor = HH - 44; at.fire = [cx - 27, floor - 54]; at.window = [cx - 96, floor - 84]; at.socks = [cx + 44, floor - 74]; at.globe = [cx - 84, floor - 22]; at.sofa = [cx + 28, floor - 14]; at.board = [cx - 17, floor - 90]; }
    else { const t = 27; at.window = [4, t + 2 + e * .1 | 0]; at.socks = [W - 45, t + 8 + e * .1 | 0]; const fy = t + 49 + e * .42 | 0; at.fire = [3, fy]; floor = fy + 50; at.globe = [W - 38, fy + 19]; at.board = [W - 40, Math.round((at.socks[1] + 36 + fy + 19) / 2) - 13]; at.sofa = [(W - 74) >> 1, Math.min(HH - 46, fy + 70 + e * .22 | 0)]; }
    const r = ROOM = mk(W, HH), c = r.getContext("2d");
    /* wallpaper */
    box(c, 0, 0, W, floor, "#24513f"); for (let x = 0; x < W; x += 8) box(c, x, 0, 4, floor, "#285946");
    for (let y = 6; y < floor - 14; y += 10) for (let x = (y / 10 & 1) * 8 + 5; x < W; x += 16) { box(c, x, y, 1, 3, "#3f7a5f"); box(c, x - 1, y + 1, 3, 1, "#3f7a5f"); }
    box(c, 0, floor - 14, W, 14, "#6b3a1a"); box(c, 0, floor - 15, W, 2, "#a96a33"); for (let x = 3; x < W; x += 12) { box(c, x, floor - 11, 9, 8, "#7d4722"); box(c, x, floor - 11, 9, 1, "#5b3015"); } box(c, 0, floor - 2, W, 2, "#4a2810");
    /* floor boards */
    for (let y = floor, i = 0; y < HH; y += 5, i++) { box(c, 0, y, W, 5, i % 2 ? "#96602f" : "#8b5729"); box(c, 0, y + 4, W, 1, "#6d411c"); for (let x = i * 17 % 29; x < W; x += 29) box(c, x, y, 1, 4, "#6d411c"); }
    /* ceiling beam with a garland */
    box(c, 0, 0, W, 5, "#5b3015"); box(c, 0, 4, W, 1, "#3a1c0a");
    const rug = (x, y, a, b) => { for (let j = -b; j <= b; j++) { const w = Math.round(a * Math.sqrt(1 - (j / (b + .5)) ** 2)); box(c, x - w, y + j, 2 * w, 1, Math.abs(j) > b - 2 ? "#f0dcb0" : "#8f1f2a"); if (w > 6) { box(c, x - w, y + j, 3, 1, "#f0dcb0"); box(c, x + w - 3, y + j, 3, 1, "#f0dcb0"); } } for (let i = -a + 10; i < a - 8; i += 9) { box(c, x + i, y, 3, 1, "#ffd84d"); box(c, x + i + 1, y - 1, 1, 3, "#ffd84d"); } };
    const s = at.sofa; rug(s[0] + 37, s[1] + 35, Math.min(48, cx + 8), 7);
    /* a small tree and presents in a free corner */
    const tree = (x, yb, h) => { box(c, x - 1, yb - 3, 3, 3, "#5b3a1e"); for (let j = 0; j < h; j++) { const w = Math.round(j * .4 + (j % 6) * .5); box(c, x - w, yb - 3 - h + j, 2 * w + 1, 1, j % 6 > 4 ? "#123d24" : "#1f6b3a"); if (j % 5 === 3) box(c, x - w + 1 + (j * 7) % (2 * w + 1), yb - 3 - h + j, 1, 1, ["#ff5a4d", "#ffd84d", "#9fd3ff"][j % 3]); } box(c, x - 1, yb - 5 - h, 3, 3, "#ffd84d"); };
    if (wide) { tree(cx + 112, floor + 10, 46); tree(cx - 116, floor + 8, 38); }
    const obs = $("hObs"); obs.innerHTML = "";
    OBJ = LIST.map((o, i) => {
      const [x, y] = at[o.art], S = sprite(o), b = document.createElement("button"), k = G.s, best = BEST[o.id];
      b.type = "button"; b.className = "gob"; b.innerHTML = `<span>${o.id === "rank" ? "Xếp hạng" : GAMES[o.id].name}${best ? `<small>Kỷ lục ${best}</small>` : ""}</span>`; b.setAttribute("aria-label", o.id === "rank" ? "Bảng xếp hạng" : "Chơi " + GAMES[o.id].name);
      b.style.cssText = `left:${x * k}px;top:${G.vh - HH * k + y * k}px;width:${o.w * k}px;height:${o.h * k}px`;
      b.addEventListener("click", () => o.id === "rank" ? showRank(tab) : openGame(o.id)); obs.appendChild(b);
      /* contact shadow */
      if (o.art === "globe" || o.art === "sofa") { c.globalAlpha = .28; box(c, x + 2, y + o.h - 1, o.w - 4, 3, "#1a0d06"); c.globalAlpha = 1; }
      return { ...o, x, y, S, b, g: 0 };
    });
    lit = 0; litT = 0; trimLabels(); document.fonts.ready.then(trimLabels);
  }
  function trimLabels() { for (const o of OBJ) { const t = o.b.firstChild, w = t.offsetWidth / 2, c = (o.x + o.w / 2) * G.s; t.style.marginLeft = Math.max(0, 6 + w - c) - Math.max(0, c + w + 6 - innerWidth) + "px"; if (o.art === "fire" && G.W < 150) t.style.top = "calc(100% - 20px)"; if (o.art === "board") t.style.top = "calc(100% - 26px)"; if (o.art === "globe" && G.W < 150 && G.H < 200) t.style.top = "calc(100% - 26px)"; } }
  const FLK = Array.from({ length: 26 }, () => ({ x: Math.random() * 26, t: Math.random(), v: .8 + Math.random() * .9, w: 1 + Math.random() * 3 | 0 })), WSN = Array.from({ length: 14 }, () => ({ x: Math.random() * 30, y: Math.random() * 28, v: 4 + Math.random() * 7 }));
  function drawHouse(now, dt) {
    H.globalAlpha = 1; H.globalCompositeOperation = "source-over"; H.drawImage(ROOM, 0, 0);
    for (let x = 1, i = 0; x < G.W; x += 5, i++) { const y = 5 + Math.round(Math.abs(Math.sin(i * .55)) * 3), on = (i + (now / 450 | 0)) % 3, col = ["#ff5a4d", "#ffd84d", "#5dff8f", "#4dc3ff"][i % 4]; box(H, x - 1, 5, 4, y - 3, i % 2 ? "#1f6b3a" : "#2f8f4e"); box(H, x, y, 1, 2, on ? col : shade(col, -.5)); if (on) { H.globalAlpha = .25; box(H, x - 1, y - 1, 3, 4, col); H.globalAlpha = 1; } }
    litT -= dt; if (litT <= 0) { OBJ[lit].b.classList.remove("lit"); lit = (lit + 1) % OBJ.length; OBJ[lit].b.classList.add("lit"); litT = 1.5; }
    OBJ.forEach((o, i) => {
      o.g += ((i === lit ? 1 : .22) - o.g) * Math.min(1, dt * 6);
      H.globalAlpha = o.g * (.8 + .2 * Math.sin(now * .008)); H.drawImage(o.S.halo, o.x - 4, o.y - 4); H.globalAlpha = 1; H.drawImage(o.S.c, o.x - 4, o.y - 4);
      if (o.art === "fire") {
        for (const f of FLK) { f.t += dt * f.v; if (f.t > 1) { f.t = 0; f.x = 1 + Math.random() * 22; } const a = 1 - f.t, h = 17 * f.t * (1 - Math.abs(f.x - 12) / 18); box(H, o.x + 15 + f.x + Math.sin(now * .006 + f.v * 9) * 1.2 | 0, o.y + 47 - h | 0, f.w, 2 + a * 3 | 0, f.t < .25 ? "#fff3b0" : f.t < .5 ? "#ffd84d" : f.t < .75 ? "#ff9a3c" : "#e2502c"); }
        for (const x of [5, 9, 46]) { const h = x === 9 ? 4 : 6; box(H, o.x + x, o.y + 5 - h - (now / 160 + x & 1), 2, 2, "#ffd84d"); }
      }
      if (o.art === "window") { H.fillStyle = "#ffffff"; for (const f of WSN) { f.y = (f.y + f.v * dt) % 28; const x = f.x + Math.sin(now * .001 + f.v) * 2 | 0; if (x >= 0 && x < 30 && x !== 14 && x !== 15 && (f.y | 0) !== 13 && (f.y | 0) !== 14) H.fillRect(o.x + 7 + x, o.y + 5 + (f.y | 0), 1, 1); } }
      if (o.art === "globe") { H.fillStyle = "#ffffff"; for (let k = 0; k < 7; k++) { const u = (now * .00018 * (1 + k % 3 * .4) + k * .37) % 1, a = k * 2.1; H.fillRect(o.x + 15 + Math.sin(a + u * 2) * 6 | 0, o.y + 5 + u * 11 | 0, 1, 1); } }
    });
    /* warm light from the fire */
    const f = OBJ[0], R = 74 + Math.sin(now * .009) * 3 + Math.sin(now * .023) * 2, g = H.createRadialGradient(f.x + 27, f.y + 44, 4, f.x + 27, f.y + 44, R);
    g.addColorStop(0, "rgba(255,170,70,.34)"); g.addColorStop(1, "rgba(255,150,60,0)"); H.globalCompositeOperation = "lighter"; H.fillStyle = g; H.fillRect(0, 0, G.W, G.H); H.globalCompositeOperation = "source-over";
  }
  function houseLoop(now) {
    if (!houseOn) return; requestAnimationFrame(houseLoop);
    if (playing || !ROOM || now - hLast < 30) return; /* 30 frames a second is enough for a room */
    const dt = Math.min(.1, (now - hLast) / 1000); hLast = now; drawHouse(now, dt);
  }

  /* ================= KHUNG TRÒ CHƠI ================= */
  const GW = 180; let GH = 340, TOP = 34, playing = null, run = false, st = null, score = 0, gl = 0, raf = 0;
  const gc = $("gCv"), X = gc.getContext("2d"), gb = $("gBg"), BX = gb.getContext("2d");
  let kx = 1, SOFT = 0;
  const beep = f => { const n = performance.now(); if (n - SOFT < 45) return; SOFT = n; chime([f]); };
  const buzz = n => { try { navigator.vibrate && navigator.vibrate(n); } catch (e) {} };
  function fit(first) {
    const vw = innerWidth, vh = innerHeight; if (first) GH = Math.round(GW * clamp(vh / vw, 1.45, 2.2));
    const s = Math.min(vw / GW, vh / GH), w = GW * s, h = GH * s, b = $("gBox"), d = Math.min(2, devicePixelRatio || 1);
    b.style.cssText = `width:${w}px;height:${h}px;left:${(vw - w) / 2}px;top:${(vh - h) / 2}px`;
    kx = w * d / GW; for (const c of [gc, gb]) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    const hud = $("gHud"); hud.style.left = hud.style.right = (vw - w) / 2 + "px"; TOP = Math.ceil(($("gX").getBoundingClientRect().bottom - (vh - h) / 2 + 6) / s);
    BX.setTransform(kx, 0, 0, kx, 0, 0); BX.imageSmoothingEnabled = false; if (playing) { const c = mk(GW, GH); GAMES[playing].bg(c.getContext("2d")); BX.drawImage(c, 0, 0, GW, GH); }
  }
  const addScore = n => { score = Math.max(0, score + n); $("gS").textContent = score; };
  const mid = t => { if ($("gMid").textContent !== t) $("gMid").textContent = t; };
  function panel(over) {
    const g = GAMES[playing]; $("gT").textContent = over ? (over.rec ? "Kỷ lục mới! ✦" : "Hết ván") : g.name;
    $("gBig").hidden = !over; if (over) $("gBig").textContent = score;
    $("gHow").textContent = over ? `${g.unit}\nKỷ lục của bạn: ${BEST[playing] || 0}` : g.how + (BEST[playing] ? `\nKỷ lục của bạn: ${BEST[playing]}` : "");
    $("gGo").textContent = over ? "Chơi lại ▶" : "Chơi ▶"; $("gPan").hidden = false; $("gRank").textContent = ""; $("gName").hidden = true; if (over) { rankLine(playing); $("gPan").style.pointerEvents = "none"; setTimeout(() => { $("gPan").style.pointerEvents = ""; }, 600); } // khỏi bấm nhầm khi đang chạm liên tục
  }
  function openGame(id) {
    if (playing) return; playing = id; $("game").hidden = false; fit(true); score = 0; addScore(0); mid(""); st = GAMES[id].make(); run = false; panel();
    chime([523, 784]); gl = performance.now(); raf = requestAnimationFrame(frame); $("gGo").focus({ preventScroll: true });
  }
  function start() { score = 0; addScore(0); mid(""); fit(true); st = GAMES[playing].make(); FX.length = 0; $("gPan").hidden = true; run = true; gl = performance.now(); chime([659, 880]); }
  function over() {
    if (!run) return; run = false; const rec = score > (BEST[playing] || 0); if (rec) { BEST[playing] = score; E.jset("christmast2026-best", BEST); }
    chime(rec ? [523, 659, 784, 1047, 1319] : [523, 440, 349]); buzz(60); const id = playing; setTimeout(() => { if (playing === id && !run) panel({ rec }); }, 650);
  }
  function closeGame() { if (!playing) return; cancelAnimationFrame(raf); playing = null; run = false; st = null; $("game").hidden = true; buildHouse(); hLast = 0; }
  $("gGo").addEventListener("click", start); $("gX").addEventListener("click", closeGame); $("gOut").addEventListener("click", closeGame);
  function frame(now) {
    if (!playing) return; raf = requestAnimationFrame(frame);
    const dt = Math.max(0, Math.min(.034, (now - gl) / 1000)); gl = now;
    if (run) st.step(dt);
    if (!st) return;
    X.setTransform(1, 0, 0, 1, 0, 0); X.clearRect(0, 0, gc.width, gc.height); X.setTransform(kx, 0, 0, kx, 0, 0); X.imageSmoothingEnabled = false; X.globalAlpha = 1;
    st.draw(X, now); drawFX(X, dt);
  }
  const loc = e => { const r = $("gBox").getBoundingClientRect(); return [(e.clientX - r.left) / r.width * GW, (e.clientY - r.top) / r.height * GH]; };
  let gid = null;
  $("game").addEventListener("pointerdown", e => { if (!run || e.target.closest("button,#gPan")) return; gid = e.pointerId; const p = loc(e); st.down && st.down(p[0], p[1]); });
  addEventListener("pointermove", e => { if (!run || e.pointerId !== gid) return; const p = loc(e); st.move && st.move(p[0], p[1]); }, { passive: true });
  const gup = e => { if (e.pointerId !== gid) return; gid = null; if (run && st.up) { const p = loc(e); st.up(p[0], p[1], e.type === "pointercancel"); } };
  addEventListener("pointerup", gup); addEventListener("pointercancel", gup);
  addEventListener("keydown", e => { if (!run) return; if (e.key === " " || e.key === "ArrowUp") { e.preventDefault(); if (e.repeat) return; if (st.key) st.key(); } if (st.arrow && /Arrow(Left|Right)/.test(e.key)) st.arrow(e.key === "ArrowLeft" ? -1 : 1); });
  addEventListener("keyup", e => { if (run && st.keyup && (e.key === " " || e.key === "ArrowUp")) st.keyup(); });
  let rz = 0; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { if (playing) fit(false); buildHouse(); }, 220); });

  /* small effects shared by all games */
  const FX = [];
  const puff = (x, y, cols, n = 10, v = 60) => { if (FX.length > 260) return; for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, q = rr(.3, 1) * v; FX.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - 15, t: 0, l: rr(.3, .7), c: pick(cols), s: rr(1.5, 3) }); } };
  const say = (x, y, t, c = "#ffd84d") => FX.push({ x: clamp(x, 16, GW - 16), y, vx: 0, vy: -26, t: 0, l: .8, c, txt: t });
  function drawFX(x, dt) {
    for (let i = FX.length - 1; i >= 0; i--) {
      const p = FX[i]; p.t += dt; if (p.t > p.l) { FX[i] = FX[FX.length - 1]; FX.pop(); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; if (!p.txt) p.vy += 130 * dt; x.globalAlpha = 1 - (p.t / p.l) ** 2;
      if (p.txt) text(x, p.txt, p.x, p.y, 17, p.c); else { x.fillStyle = p.c; x.fillRect(p.x, p.y, p.s, p.s); }
    }
    x.globalAlpha = 1;
  }
  function text(x, t, cx, cy, z, c, sh = "#2b1020") { x.font = `${z}px "VT323", monospace`; x.textAlign = "center"; x.textBaseline = "middle"; if (sh) { x.fillStyle = sh; x.fillText(t, cx + 1, cy + 1); } x.fillStyle = c; x.fillText(t, cx, cy); }
  const spr = (rows, pal) => { const c = mk(rows[0].length, rows.length), x = c.getContext("2d"); px(x, 0, 0, rows, pal); return c; };
  const D = (x, im, cx, cy, k = 1) => x.drawImage(im, cx - im.width * k / 2, cy - im.height * k / 2, im.width * k, im.height * k);
  const gift = (col, rib) => { const c = mk(13, 13), x = c.getContext("2d"); box(x, 0, 3, 13, 10, shade(col, -.35)); box(x, 0, 3, 12, 9, col); box(x, 0, 3, 12, 1, shade(col, .3)); box(x, 5, 3, 3, 10, rib); box(x, 0, 7, 13, 2, rib); box(x, 2, 0, 3, 3, rib); box(x, 8, 0, 3, 3, rib); box(x, 5, 1, 3, 2, shade(rib, -.2)); return c; };
  const GIFTS = [gift("#c8323c", "#ffd84d"), gift("#2f6fd0", "#ffffff"), gift("#3a9a3a", "#ff6a5a"), gift("#8a3fb0", "#ffd84d")], GOLD = gift("#ffc928", "#fffbe8");
  const COAL = spr(["...kkkk...", "..kkmkkk..", ".kkkkkkkk.", "kkmkkkkmkk", "kkkkkmkkkk", ".kkkkkkkk.", "..kkkkkk.."], { k: "#26262e", m: "#5a5a68" });
  const SOCK = spr(["wwwwwwwwwwww....", "wwwwwwwwwwww....", "wwwwwwwwwwww....", ".rrrrrrrrrr.....", ".rlrrrrrrrr.....", ".rlrggggrrr.....", ".rlrrrrrrrr.....", ".rlrggggrrr.....", ".rlrrrrrrrrr....", ".rrrrrrrrrrrrr..", ".rrrrrrrrrrrwww.", ".rrrrrrrrrrrwwww", "..rrrrrrrrrrwwww", "...rrrrrrrrrwww."], { w: "#fff6e6", r: "#d02c38", l: "#ef6a70", g: "#ffd84d" });
  const CANDY = spr([".rwr.", "rw.wr", "wr.rw", "...wr", "...rw", "...wr", "...rw"], { r: "#e23b3b", w: "#ffffff" });
  const FLAKE = spr(["...w...", ".w.w.w.", "..www..", "wwwwwww", "..www..", ".w.w.w.", "...w..."], { w: "#e8f6ff" });
  const PINE = (() => { const c = mk(17, 24), x = c.getContext("2d"); box(x, 7, 20, 3, 4, "#5b3a1e"); for (let j = 0; j < 20; j++) { const w = Math.round(j * .3 + (j % 7) * .45); box(x, 8 - w, j + 1, 2 * w + 1, 1, "#1f6b3a"); if (j % 7 < 2) box(x, 8 - w, j + 1, 2 * w + 1, 1, "#f3f7fb"); } box(x, 7, 0, 3, 2, "#ffd84d"); return c; })();
  const man = (hat = "#1b1b1b", band = "#c8323c", body = "#ffffff") => { const c = mk(19, 30), x = c.getContext("2d"); disc(x, 9, 23, 6, shade(body, -.12)); disc(x, 9, 22, 6, body); disc(x, 9, 12, 4, body); box(x, 4, 7, 11, 1, hat); box(x, 6, 1, 7, 6, hat); box(x, 6, 5, 7, 1, band); box(x, 7, 11, 1, 2, "#1b1b1b"); box(x, 11, 11, 1, 2, "#1b1b1b"); box(x, 9, 13, 4, 1, "#f08a24"); box(x, 5, 16, 9, 2, band); box(x, 11, 18, 2, 4, band); box(x, 9, 20, 1, 1, "#1b1b1b"); box(x, 9, 24, 1, 1, "#1b1b1b"); return c; };
  const MAN = man(), MANG = man("#ffc928", "#ffe98a", "#fff6cf");
  const PENG = (() => { const c = mk(17, 24), x = c.getContext("2d"); disc(x, 8, 15, 7, "#26304a"); disc(x, 8, 7, 5, "#26304a"); disc(x, 8, 16, 5, "#ffffff"); box(x, 5, 6, 2, 2, "#ffffff"); box(x, 10, 6, 2, 2, "#ffffff"); box(x, 6, 6, 1, 2, "#111"); box(x, 10, 6, 1, 2, "#111"); box(x, 7, 9, 3, 2, "#ff9a3c"); box(x, 3, 11, 11, 2, "#e23b3b"); box(x, 4, 22, 3, 2, "#ff9a3c"); box(x, 10, 22, 3, 2, "#ff9a3c"); return c; })();
  const SLEIGH = spr(["............................b..b........b..b....", "......ww....................bbb.........bbb.....", ".....rrr.....................btt.........btt....", "....rrrr.....................tttr........tttr...", "gg..wffw..............ttttttttt...ttttttttt.....", "ggg.wwww....r........tttttttt.....tttttttt......", "ggggrrrrr..rryyyyyyyyttttttttyyyyyttttttttt.....", "rrrrrrrrrrrrr........t.t..t.t.....t.t..t.t......", ".rrrrrrrrrrr.........t.t..t.t.....t.t..t.t......", ".y..y....y..y...................................", "yyyyyyyyyyyyyy.................................."], { b: "#6b4423", t: "#a86f3c", r: "#d02c38", w: "#ffffff", f: "#f1c27d", g: "#3a9a3a", y: "#ffd84d" });
  function night(b, hz, snow = "#e9f0f7") {
    const g = b.createLinearGradient(0, 0, 0, GH); g.addColorStop(0, "#0c1440"); g.addColorStop(.7, "#33458c"); g.addColorStop(1, "#6b7fc0"); b.fillStyle = g; b.fillRect(0, 0, GW, GH);
    b.fillStyle = "#fffbe8"; for (let i = 0; i < 70; i++) { const z = i % 9 ? 1 : 2, q = k => { const v = Math.sin(i * k + k) * 43758.5; return v - Math.floor(v); }; b.globalAlpha = .35 + q(3.1) * .6; b.fillRect(q(12.98) * GW | 0, q(78.23) * (hz - 20) | 0, z, z); } b.globalAlpha = 1;
    disc(b, GW - 30, TOP + 26, 11, "#f3efd6"); disc(b, GW - 26, TOP + 22, 9, "#141d4e");
    for (let x = 0; x < GW; x += 2) { const y = Math.round(hz + Math.sin(x * .05) * 6 + Math.sin(x * .017 + 2) * 8); b.fillStyle = "#8fa3d6"; b.fillRect(x, y - 14, 2, GH); b.fillStyle = snow; b.fillRect(x, y, 2, GH); }
  }

  /* ================= 5 TRÒ CHƠI ================= */
  E.HOME.games = () => Object.entries(GAMES).map(([id, g]) => ({ id, name: g.name, unit: g.unit })); /* cho trang quán quân trong Recap */
  const GAMES = {
    /* ---- Phá gạch ---- */
    brick: {
      name: "Phá gạch", unit: "điểm", how: "Kéo để ngắm, thả tay để bắn bóng.\nMỗi hộp quà cần trúng đủ số trên hộp.\nNhặt ❄ để thêm bóng, đừng để quà chạm đáy!",
      bg(b) { const g = b.createLinearGradient(0, 0, 0, GH); g.addColorStop(0, "#2a1020"); g.addColorStop(1, "#4a1a24"); b.fillStyle = g; b.fillRect(0, 0, GW, GH); for (let y = 0, i = 0; y < GH; y += 10, i++) for (let x = (i % 2) * -10; x < GW; x += 20) { b.fillStyle = (x + i) % 3 ? "rgba(255,170,120,.045)" : "rgba(255,170,120,.075)"; b.fillRect(x, y, 19, 9); } b.fillStyle = "#e9f0f7"; b.fillRect(0, GH - 24, GW, 24); b.fillStyle = "#ffffff"; b.fillRect(0, GH - 24, GW, 2); },
      make() {
        const N = 7, C = GW / N, top = TOP + 2, fy = GH - 27, rows = Math.floor((fy - top - 6) / C), R = 3.1, V = 270;
        const s = { b: [], balls: [], n: 1, lv: 0, x: GW / 2, nx: null, mode: "aim", aim: null, left: 0, wait: 0, fly: 0, sh: 0, fast: false };
        const COL = ["#3a9a3a", "#2f8fb0", "#2f6fd0", "#8a3fb0", "#d23f88", "#c8323c", "#e07a24"];
        const row = () => {
          s.lv++; for (const q of s.b) q.r++; s.sh = 1;
          const cols = [...Array(N).keys()].sort(() => Math.random() - .5), k = 2 + (Math.random() * Math.min(4, 1.6 + s.lv * .12) | 0);
          s.b.push({ c: cols[0], r: 0, k: "ball" });
          for (let i = 1; i <= k && i < N; i++) { const n = Math.random() < .12 ? s.lv * 2 : Math.max(1, Math.round(s.lv * rr(.6, 1))); s.b.push({ c: cols[i], r: 0, k: "gift", n, m: n, hit: 0 }); }
          if (s.lv > 3 && Math.random() < .28 && k + 1 < N) s.b.push({ c: cols[k + 1], r: 0, k: "row" });
          mid("Lượt " + s.lv);
        };
        row(); row(); for (const q of s.b) if (q.k === "gift") q.n = q.m = 1; s.lv = 1; mid("Lượt 1"); s.sh = 0;
        const rect = q => [q.c * C + .8, top + q.r * C + .8, C - 1.6, C - 1.6];
        const hurt = q => { q.n--; q.hit = 1; addScore(1); beep(500 + Math.min(700, (q.m - q.n) * 40)); if (q.n <= 0) { q.dead = true; const r = rect(q); puff(r[0] + C / 2, r[1] + C / 2, [COL[q.m % 7], "#ffd84d", "#ffffff"], 12, 80); } };
        const touch = (b, q) => {
          if (q.k === "ball") { q.dead = true; s.got = (s.got || 0) + 1; const r = rect(q); say(r[0] + C / 2, r[1] + 6, "+1 bóng", "#bfe6ff"); chime([988]); return; }
          if (q.k === "row" && !q.used) { q.used = 1; const y = top + q.r * C + C / 2; s.beam = { y, t: .25 }; chime([1175, 1568]); for (const o of s.b) if (o.k === "gift" && o.r === q.r && !o.dead) { const d = Math.min(o.n, Math.ceil(s.lv / 2) + 1); for (let i = 0; i < d; i++) hurt(o); } }
        };
        const over1 = (b, q) => { const [x, y, w, h] = rect(q), dx = b.x - clamp(b.x, x, x + w), dy = b.y - clamp(b.y, y, y + h); return dx * dx + dy * dy < R * R; };
        const solve = (b, dt) => {
          let len = V * dt * (s.fast ? 2.6 : s.fly > 9 ? 1.8 : 1); const st = Math.ceil(len / 2.4); len /= st;
          for (let i = 0; i < st; i++) {
            b.x += b.vx * len; if (b.x < R) { b.x = R; b.vx = Math.abs(b.vx); } if (b.x > GW - R) { b.x = GW - R; b.vx = -Math.abs(b.vx); }
            for (const q of s.b) if (!q.dead && over1(b, q)) { if (q.k !== "gift") touch(b, q); else { b.x -= b.vx * len; b.vx = -b.vx; hurt(q); break; } }
            b.y += b.vy * len; if (b.y < top - 2 + R) { b.y = top - 2 + R; b.vy = Math.abs(b.vy); }
            for (const q of s.b) if (!q.dead && over1(b, q)) { if (q.k !== "gift") touch(b, q); else { b.y -= b.vy * len; b.vy = -b.vy; hurt(q); break; } }
            if (b.y > fy - R) { b.y = fy - R; b.done = true; if (s.nx === null) s.nx = clamp(b.x, 6, GW - 6); return; }
          }
        };
        const dir = (x, y) => { let a = Math.atan2(y - (fy - R), x - s.x); if (a > 0) a = a > Math.PI / 2 ? -Math.PI : 0; return clamp(a, -Math.PI + .16, -.16); };
        return {
          s, down(x, y) { if (s.mode === "aim") s.aim = [x, y]; else s.fast = true; }, move(x, y) { if (s.aim) s.aim = [x, y]; },
          up(x, y, no) { if (!s.aim) return; s.aim = null; if (no || y > fy + 4 || s.sh > 0) return; const a = dir(x, y); s.vx = Math.cos(a); s.vy = Math.sin(a); s.mode = "fly"; s.left = s.n; s.wait = 0; s.fly = 0; s.fast = false; s.nx = null; s.got = 0; },
          step(dt) {
            s.sh = Math.max(0, s.sh - dt * 5); if (s.beam && (s.beam.t -= dt) <= 0) s.beam = null; for (const q of s.b) q.hit = Math.max(0, (q.hit || 0) - dt * 8);
            if (s.mode !== "fly") return; s.fly += dt; s.wait -= dt * (s.fast ? 2.4 : 1);
            while (s.left > 0 && s.wait <= 0) { s.balls.push({ x: s.x, y: fy - R, vx: s.vx, vy: s.vy }); s.left--; s.wait += .065; }
            for (const b of s.balls) if (!b.done) solve(b, dt); else b.x += (s.nx - b.x) * Math.min(1, dt * 14);
            s.b = s.b.filter(q => !q.dead);
            if (!s.left && s.balls.every(b => b.done)) {
              s.balls = []; s.x = s.nx; s.n += s.got; s.b = s.b.filter(q => !q.used); s.mode = "aim"; row();
              s.b = s.b.filter(q => q.k === "gift" || q.r < rows - 1);
              if (s.b.some(q => q.r >= rows)) { over(); return; } if (s.b.some(q => q.r === rows - 1)) buzz(30);
            }
          },
          draw(x, now) {
            for (const q of s.b) {
              const [a, b0, w] = rect(q), b = b0 - s.sh * C, cx = a + w / 2, cy = b + w / 2;
              if (q.k === "ball") { x.globalAlpha = .35; x.fillStyle = "#9fd8ff"; x.beginPath(); x.arc(cx, cy, 6.5 + Math.sin(now * .006), 0, 7); x.fill(); x.globalAlpha = 1; D(x, FLAKE, cx, cy, 1.3); continue; }
              if (q.k === "row") { D(x, CANDY, cx, cy, 2); continue; }
              const col = COL[(q.n - 1) % 7], j = q.hit * 1.2; x.fillStyle = shade(col, -.35); x.fillRect(a, b, w, w); x.fillStyle = q.hit > .5 ? shade(col, .45) : col; x.fillRect(a, b, w - 1.4, w - 1.6); x.fillStyle = shade(col, .3); x.fillRect(a, b, w - 1.4, 1.4);
              x.fillStyle = "rgba(255,236,170,.55)"; x.fillRect(cx - 1.6, b, 3.2, 4.4); x.fillRect(cx - 1.6, b + w - 6, 3.2, 4.4); x.fillRect(a, cy - 1.6, 3.6, 3.2); x.fillRect(a + w - 5, cy - 1.6, 3.6, 3.2);
              text(x, q.n, cx, cy + j, q.n > 99 ? 14 : 18, "#ffffff");
            }
            if (s.beam) { x.globalAlpha = s.beam.t * 3; x.fillStyle = "#fffbe8"; x.fillRect(0, s.beam.y - 3, GW, 6); x.globalAlpha = 1; }
            if (s.aim && s.aim[1] <= fy + 4) { const a = dir(...s.aim); let px0 = s.x, py = fy - R, vx = Math.cos(a), vy = Math.sin(a); x.fillStyle = "#ffffff"; const ph = now * .02 % 9; for (let i = 0; i < 34; i++) { const l = i ? 9 : ph; px0 += vx * l; py += vy * l; if (px0 < R) { px0 = 2 * R - px0; vx = -vx; } if (px0 > GW - R) { px0 = 2 * (GW - R) - px0; vx = -vx; } if (py < top || s.b.some(q => q.k === "gift" && over1({ x: px0, y: py }, q))) break; x.globalAlpha = 1 - i / 38; x.fillRect(px0 - 1, py - 1, 2, 2); } x.globalAlpha = 1; }
            x.fillStyle = "#ffffff"; for (const b of s.balls) { x.beginPath(); x.arc(b.x, b.y, R, 0, 7); x.fill(); }
            if (s.mode === "aim" || s.left) { x.beginPath(); x.arc(s.x, fy - R, R, 0, 7); x.fill(); text(x, "x" + (s.mode === "aim" ? s.n : s.left), clamp(s.x, 12, GW - 12), fy + 11, 16, "#a8222c", null); }
            if (s.mode === "fly" && s.fly > 2.5 && !s.fast) text(x, "chạm để tua nhanh", GW / 2, GH - 6, 12, "#7a5a66", null);
          }
        };
      }
    },
    /* ---- Hứng quà ---- */
    catch: {
      name: "Hứng quà", unit: "điểm", how: "Kéo chiếc tất để hứng quà trong 45 giây.\nQuà vàng: nhân đôi điểm 6 giây.\nCục than: bị trừ 3 điểm.",
      bg(b) { night(b, GH - 46); for (const [x, k] of [[14, 1.2], [160, 1.5], [142, 1]]) D(b, PINE, x, GH - 52, k); },
      make() {
        const s = { x: GW / 2, tx: GW / 2, t: 45, sx: 40, d: 1, nx: .4, it: [], dbl: 0, sq: 0, bad: 0 }, y0 = GH - 26;
        return {
          s, down(x) { s.tx = x; }, move(x) { s.tx = x; }, arrow(d) { s.tx = clamp(s.tx + d * 26, 14, GW - 14); },
          step(dt) {
            s.t -= dt; mid(Math.max(0, Math.ceil(s.t)) + "s"); if (s.t <= 0) { over(); return; }
            const h = 1 - s.t / 45; s.dbl = Math.max(0, s.dbl - dt); s.sq = Math.max(0, s.sq - dt * 5); s.bad = Math.max(0, s.bad - dt * 3); s.x += (clamp(s.tx, 13, GW - 13) - s.x) * Math.min(1, dt * 20);
            s.sx += s.d * (42 + h * 60) * dt; if (s.sx > GW - 26 && s.d > 0) s.d = -1; if (s.sx < 26 && s.d < 0) s.d = 1;
            s.nx -= dt; if (s.nx <= 0) { s.nx = rr(.42, .8) - h * .26; const q = Math.random(), k = q < .17 + h * .1 ? "coal" : q < .25 + h * .1 && s.dbl <= 0 ? "gold" : "gift"; s.it.push({ x: clamp(s.sx - s.d * 16, 10, GW - 10), y: TOP + 28, k, v: rr(62, 88) + h * 85, vx: rr(-14, 14), g: pick(GIFTS), a: Math.random() * 6 }); }
            for (const i of s.it) {
              i.y += i.v * dt; i.x = clamp(i.x + i.vx * dt, 8, GW - 8);
              if (!i.dead && i.y > y0 - 12 && i.y < y0 + 5 && Math.abs(i.x - s.x + 2) < 15) { i.dead = 1; s.sq = 1; if (i.k === "coal") { addScore(-3); say(i.x, y0 - 20, "-3", "#ff8a7a"); beep(180); buzz(40); s.bad = 1; puff(i.x, y0 - 8, ["#26262e", "#5a5a68"], 9); } else { const p = s.dbl > 0 ? 2 : 1; if (i.k === "gold") { s.dbl = 6; say(i.x, y0 - 22, "x2 điểm!"); chime([784, 1047, 1319]); } else { addScore(p); say(i.x, y0 - 20, "+" + p, p > 1 ? "#ffd84d" : "#ffffff"); beep(660 + Math.random() * 200); } puff(i.x, y0 - 8, ["#ffd84d", "#ffffff", "#ff6a5a"], 7); } }
              else if (i.y > GH - 12) { i.dead = 1; puff(i.x, GH - 14, ["#ffffff", "#dfe9f5"], 6, 40); }
            }
            s.it = s.it.filter(i => !i.dead);
          },
          draw(x, now) {
            x.save(); x.translate(s.sx, TOP + 14 + Math.sin(now * .004) * 2); x.scale(s.d * 1.25, 1.25); x.drawImage(SLEIGH, -24, -6); x.restore();
            for (const i of s.it) { x.save(); x.translate(i.x, i.y); x.rotate(Math.sin(now * .004 + i.a) * .25); if (i.k === "gold") { x.globalAlpha = .35; x.fillStyle = "#ffe98a"; x.beginPath(); x.arc(0, 0, 12 + Math.sin(now * .01) * 1.5, 0, 7); x.fill(); x.globalAlpha = 1; } D(x, i.k === "coal" ? COAL : i.k === "gold" ? GOLD : i.g, 0, 0, 1.25); x.restore(); }
            x.save(); x.translate(s.x + (s.bad ? Math.sin(now * .06) * 2 * s.bad : 0), y0 + 10); x.scale(1 + s.sq * .14, 1 - s.sq * .14); if (s.dbl > 0) { x.globalAlpha = .4; x.fillStyle = "#ffe27a"; x.beginPath(); x.arc(0, -12, 21, 0, 7); x.fill(); x.globalAlpha = 1; } x.drawImage(SOCK, -15, -27, 32, 28); x.restore();
            if (s.dbl > 0) text(x, "x2", s.x, y0 - 26, 20, "#ffd84d");
          }
        };
      }
    },
    /* ---- Tuần lộc ---- */
    run: {
      name: "Tuần lộc vượt tuyết", unit: "mét", how: "Chạm để nhảy, giữ lâu hơn để nhảy cao hơn.\nNé cây thông, người tuyết và hộp quà.\nNhặt chuông vàng được +10.",
      bg(b) { night(b, GH * .66); },
      make() {
        const gy = Math.round(GH * .72), F = [0, 1].map(k => spr(["................b..b..", "................bbb...", "...............bbtt...", "..............tttkttr.", ".............ttttttt..", ".w..........ttttt.....", ".tttttttttttttt.......", "tttttttttttttt........", ".trrttttttttt.........", ".tttttttttttt.........", ...(k ? [".tt.tt....tt.tt.......", "tt...tt..tt...tt......", "d.....d..d.....d......"] : ["..tt.........tt.......", "...tt.......tt........", "...dd.......dd........"])], { b: "#6b4423", t: "#b57a45", k: "#1b1b1b", r: "#ff3b3b", d: "#4a2c14", w: "#fff6e6" }));
        const s = { y: 0, v: 0, sp: 92, d: 0, ob: [], nx: 1.2, hold: false, buf: 0, coy: 0, bell: 0, tr: Array.from({ length: 6 }, (_, i) => ({ x: i * 40 + rr(0, 20), k: rr(.7, 1.1) })), dead: false }, px0 = 34;
        const KIND = [[PINE, 1.1, 5], [MAN, .82, 5], [GIFTS[0], 1.3, 6], [GIFTS[1], 1.3, 6]];
        const jump = () => { s.buf = .13; s.hold = true; };
        return {
          s, down: jump, up() { s.hold = false; }, key: jump, keyup() { s.hold = false; },
          step(dt) {
            s.sp = Math.min(215, s.sp + dt * 2.3); s.d += s.sp * dt; const m = Math.floor(s.d / 10) + s.bell; if (m !== score) { score = m; $("gS").textContent = m; } mid("m");
            s.buf -= dt; s.coy = s.y >= 0 ? .08 : s.coy - dt; if (s.buf > 0 && s.coy > 0) { s.v = -196; s.y = -.01; s.buf = s.coy = 0; beep(520); puff(px0 - 6, gy, ["#ffffff"], 5, 35); }
            if (s.y < 0 || s.v < 0) { s.v += (s.hold && s.v < 0 ? 400 : 760) * dt; s.y += s.v * dt; if (s.y >= 0) { s.y = 0; s.v = 0; puff(px0, gy, ["#ffffff", "#dfe9f5"], 6, 40); } }
            s.nx -= dt; if (s.nx <= 0) { s.nx = rr(1.15, 2.1) - Math.min(.3, s.d / 9000); const k = pick(KIND); s.ob.push({ x: GW + 16, im: k[0], k: k[1], r: k[2] }); if (s.d > 900 && Math.random() < .25) s.ob.push({ x: GW + 28, im: GIFTS[2], k: 1.1, r: 5 }); else if (Math.random() < .5) s.ob.push({ x: GW + 16 + s.sp * .55, bell: 1, y: gy - rr(20, 46) }); }
            for (const o of s.ob) {
              o.x -= s.sp * dt;
              if (o.bell) { if (Math.abs(o.x - px0) < 14 && Math.abs(o.y - (gy + s.y - 9)) < 14) { o.x = -99; s.bell += 10; say(px0 + 10, gy + s.y - 26, "+10"); chime([1319, 1568]); } }
              else if (Math.abs(o.x - px0 - 1) < o.r + 7 && s.y > -(o.im.height * o.k - 7)) { puff(px0 + 8, gy - 8, ["#ffffff", "#ffd84d", "#b57a45"], 22, 110); beep(150); over(); s.dead = true; return; }
            }
            s.ob = s.ob.filter(o => o.x > -30); for (const t of s.tr) { t.x -= s.sp * .35 * dt; if (t.x < -20) { t.x = GW + rr(5, 40); t.k = rr(.7, 1.1); } }
          },
          draw(x, now) {
            x.globalAlpha = .55; for (const t of s.tr) D(x, PINE, t.x, gy - 8 - 12 * t.k, t.k * 1.3); x.globalAlpha = 1;
            x.fillStyle = "#f3f7fb"; x.fillRect(0, gy, GW, GH - gy); x.fillStyle = "#ffffff"; x.fillRect(0, gy, GW, 2); x.fillStyle = "#cfdcec"; for (let i = 0; i < 12; i++) { const q = GW + 30 - ((s.d + i * 37) % (GW + 60)); x.fillRect(q, gy + 8 + i * 29 % (GH - gy - 12), 10, 1.5); }
            for (const o of s.ob) if (o.bell) { x.fillStyle = "#ffd84d"; x.fillRect(o.x - 4, o.y - 4, 8, 7); x.fillRect(o.x - 2.5, o.y - 6, 5, 2); x.fillRect(o.x - 5.5, o.y + 2, 11, 2); x.fillStyle = "#c8323c"; x.fillRect(o.x - 1.5, o.y + 4, 3, 2.5); } else x.drawImage(o.im, o.x - o.im.width * o.k / 2, gy + 1 - o.im.height * o.k, o.im.width * o.k, o.im.height * o.k);
            const im = F[s.y < 0 ? 1 : (s.d / 16 | 0) % 2]; x.save(); x.translate(px0, gy + s.y + 1); if (s.dead) x.rotate(.35); else if (s.y < 0) x.rotate(clamp(s.v / 900, -.2, .2)); x.drawImage(im, -14, -im.height * 1.35, im.width * 1.35, im.height * 1.35); x.restore();
          }
        };
      }
    },
    /* ---- Đắp người tuyết ---- */
    stack: {
      name: "Đắp người tuyết", unit: "điểm", how: "Chạm để thả quả cầu tuyết đang trượt.\nThả lệch thì quả sau nhỏ lại, lệch quá là đổ.\nThả thật giữa: được thêm điểm.",
      bg(b) { night(b, GH - 60); D(b, PINE, 22, GH - 74, 1.8); D(b, PINE, 158, GH - 70, 1.5); },
      make() {
        const R0 = 21, ball = {}, get = r => { r = Math.max(5, Math.round(r)); if (!ball[r]) { const c = mk(2 * r + 3, 2 * r + 3), q = c.getContext("2d"); disc(q, r + 1, r + 1, r, "#c3d4e8"); q.save(); q.globalCompositeOperation = "source-atop"; disc(q, r, r, r - 1, "#f4f9fe"); disc(q, r - (r / 4 | 0), r - (r / 4 | 0), r * .55 | 0, "#ffffff"); q.restore(); ball[r] = c; } return ball[r]; };
        const gy = GH - 44, s = { st: [{ x: GW / 2, y: gy - 20, r: 25 }], x: 30, d: 1, r: R0, f: null, cam: 0, combo: 0, n: 0, w: 0 };
        const top = () => s.st[s.st.length - 1], hang = () => TOP + 24;
        const drop = () => { if (s.f || s.w > 0) return; s.f = { x: s.x, y: hang() + s.cam, v: 30 }; };
        return {
          s, down: drop, key: drop,
          step(dt) {
            s.w = Math.max(0, s.w - dt); const want = Math.min(0, top().y - GH * .6); s.cam += (want - s.cam) * Math.min(1, dt * 5);
            if (!s.f) { s.x += s.d * Math.min(205, 78 + s.n * 5) * dt; if (s.x > GW - s.r) { s.x = GW - s.r; s.d = -1; } if (s.x < s.r) { s.x = s.r; s.d = 1; } return; }
            const f = s.f, t = top(); f.v += 900 * dt; f.y += f.v * dt;
            if (f.fall) { f.x += f.fall * 70 * dt; if (f.y - s.cam > GH + 30) over(); return; }
            const rest = t.y - (t.r + s.r) * .8;
            if (f.y >= rest) {
              const off = f.x - t.x, a = Math.abs(off);
              if (a > t.r * .78) { f.fall = off < 0 ? -1 : 1; f.v = -40; beep(200); buzz(40); return; }
              const ok = a < 3.2; s.combo = ok ? s.combo + 1 : 0; s.n++; const p = ok ? 1 + Math.min(5, s.combo) : 1; addScore(p); s.st.push({ x: ok ? t.x : f.x, y: rest, r: s.r }); s.r = ok ? Math.min(R0, s.r + 1.5) : Math.max(8, s.r - a * .19);
              puff(f.x, rest + s.r - s.cam, ["#ffffff", "#dfe9f5"], ok ? 14 : 8, 70); if (ok) { say(t.x, rest - s.cam - 20, "Hoàn hảo! +" + p); chime([784, 988, 1175].map(q => q * (1 + s.combo * .06))); } else beep(440);
              s.f = null; s.w = .16; s.x = Math.random() < .5 ? s.r : GW - s.r; s.d = s.x < GW / 2 ? 1 : -1; mid(s.st.length - 1 + " tầng");
            }
          },
          draw(x) {
            const c = s.cam; x.fillStyle = "#f3f7fb"; x.fillRect(0, gy - c, GW, GH); x.fillStyle = "#ffffff"; x.fillRect(0, gy - c, GW, 2);
            s.st.forEach((b, i) => {
              if (b.y - c > GH + 30) return; const y = b.y - c, im = get(b.r); D(x, im, b.x, y);
              if (i === s.st.length - 1 && i) { const k = b.r / 20; x.fillStyle = "#1b1b1b"; x.fillRect(b.x - 6 * k, y - 4 * k, 2.6 * k, 3.4 * k); x.fillRect(b.x + 3.4 * k, y - 4 * k, 2.6 * k, 3.4 * k); x.fillStyle = "#f08a24"; x.fillRect(b.x - 1 * k, y + 1 * k, 9 * k, 2.4 * k); x.fillStyle = "#1b1b1b"; x.fillRect(b.x - 11 * k, y - 17 * k, 22 * k, 3 * k); x.fillRect(b.x - 7 * k, y - 29 * k, 14 * k, 12 * k); x.fillStyle = "#c8323c"; x.fillRect(b.x - 7 * k, y - 20 * k, 14 * k, 3 * k); }
              else { x.fillStyle = i % 3 === 1 ? "#c8323c" : "#3a4a66"; const k = b.r / 20; for (const q of [-6, 2]) x.fillRect(b.x - 1.4 * k, y + q * k, 2.8 * k, 2.8 * k); }
            });
            const y = s.f ? s.f.y - c : hang(), bx = s.f ? s.f.x : s.x; if (!s.f) { x.fillStyle = "rgba(255,255,255,.13)"; x.fillRect(bx - .7, y, 1.4, GH); } D(x, get(s.r), bx, y);
          }
        };
      }
    },
    /* ---- Ném tuyết ---- */
    throw: {
      name: "Ném tuyết trúng đích", unit: "điểm", how: "Vuốt về phía người tuyết, hoặc chạm vào nó, để ném trong 45 giây.\nNgười tuyết vàng: +3.\nĐừng ném trúng chim cánh cụt: -2!",
      bg(b) { night(b, GH * .3); },
      make() {
        const RW = [[GH * .4, .82], [GH * .56, 1], [GH * .74, 1.22]].map(([y, k], i) => { const c = mk(GW, 90), q = c.getContext("2d"); for (let x = 0; x < GW; x++) { const h = Math.round(8 + Math.sin(x * .07 + i * 2) * 3 + Math.sin(x * .023 + i) * 4); box(q, x, h, 1, 90, ["#cddaf0", "#e0e9f6", "#f3f7fb"][i]); box(q, x, h, 1, 2, "#ffffff"); } return { y, k, c }; });
        const s = { t: 45, tg: [], nx: .3, balls: [], cd: 0, st: null }, bx = GW / 2, by = GH - 20;
        const shoot = (dx, dy) => { if (s.cd > 0) return; const l = Math.hypot(dx, dy); if (!l || dy > -l * .12) return; s.cd = .2; s.balls.push({ x: bx, y: by, vx: dx / l * 400, vy: dy / l * 400 }); beep(330); };
        return {
          s, down(x, y) { s.st = [x, y]; }, up(x, y, no) { if (!s.st || no) return; const dx = x - s.st[0], dy = y - s.st[1]; s.st = null; if (Math.hypot(dx, dy) < 12) shoot(x - bx, y - by); else shoot(dx, dy); },
          step(dt) {
            s.t -= dt; mid(Math.max(0, Math.ceil(s.t)) + "s"); if (s.t <= 0) { over(); return; } s.cd -= dt; const h = 1 - s.t / 45;
            s.nx -= dt; if (s.nx <= 0) { s.nx = rr(.5, .9) - h * .32; const free = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) if (!s.tg.some(t => t.r === r && t.c === c)) free.push([r, c]); if (free.length) { const [r, c] = pick(free), q = Math.random(); s.tg.push({ r, c, x: 24 + c * 44 + rr(-5, 5), t: 0, l: rr(1.7, 2.3) - h * .75, k: q < .1 ? "gold" : q < .3 ? "peng" : "man" }); } }
            for (const t of s.tg) { t.t += dt; t.up = t.hit ? Math.max(0, t.up - dt * 7) : clamp(Math.min(t.t / .16, (t.l - t.t) / .16)); const R = RW[t.r]; t.y = R.y + 8 - 13 * R.k * t.up; }
            for (const b of s.balls) {
              b.x += b.vx * dt; b.y += b.vy * dt; if (b.y < TOP - 10 || b.x < -8 || b.x > GW + 8) b.dead = 1;
              for (const t of s.tg) if (!b.dead && !t.hit && t.up > .35) { const k = RW[t.r].k; if (Math.abs(b.x - t.x) < 10 * k + 3 && Math.abs(b.y - t.y) < 13 * k) { b.dead = 1; t.hit = 1; const p = t.k === "gold" ? 3 : t.k === "peng" ? -2 : 1; addScore(p); say(t.x, t.y - 18, (p > 0 ? "+" : "") + p, p < 0 ? "#ff8a7a" : p > 1 ? "#ffd84d" : "#ffffff"); puff(t.x, t.y - 4, p > 1 ? ["#ffd84d", "#ffffff"] : ["#ffffff", "#dfe9f5"], 16, 90); if (p < 0) { beep(170); buzz(50); } else if (p > 1) chime([988, 1319]); else beep(700); } }
            }
            s.balls = s.balls.filter(b => !b.dead); s.tg = s.tg.filter(t => t.t < t.l && !(t.hit && t.up <= 0));
          },
          draw(x) {
            RW.forEach((R, i) => { for (const t of s.tg) if (t.r === i) { const im = t.k === "gold" ? MANG : t.k === "peng" ? PENG : MAN; D(x, im, t.x, t.y, R.k); } x.drawImage(R.c, 0, R.y); });
            x.fillStyle = "#f3f7fb"; x.fillRect(0, RW[2].y + 80, GW, GH);
            const B = (a, b, r) => { x.fillStyle = "#b9cbe2"; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); x.fillStyle = "#ffffff"; x.beginPath(); x.arc(a - r * .15, b - r * .15, r * .8, 0, 7); x.fill(); };
            for (const b of s.balls) B(b.x, b.y, 3 + 4 * clamp((b.y - TOP) / (by - TOP))); x.globalAlpha = s.cd > 0 ? .4 : 1; B(bx, by, 9); x.globalAlpha = 1;
          }
        };
      }
    }
  };
  buildHouse();
  HOME.rebuild = buildHouse; window.__nha = HOME.test = { openGame, start, closeGame, get st() { return st; }, get run() { return run; }, get P() { return P; }, get GH() { return GH; } };
  return HOME;
}
