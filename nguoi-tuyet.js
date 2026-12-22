/* Người tuyết khổng lồ: vuốt sang trái từ cây thông, mọi người cùng tô chung một người tuyết.
   Tranh là lưới 480 x 240 ô: người tuyết đứng giữa, sau lưng là tấm bảng trắng dài. Chia 9 mảnh 160 x 80 trong Firestore "snowman": a b c ở giữa, d e f bên trái, g h i bên phải. Mỗi máy gộp nét vẽ rồi gửi 6 giây một lần để tiết kiệm lượt ghi. */
const W = 480, H = 240, SX = 160, TW = 160, TH = 80, TILES = [..."abcdefghi"], N = TW * TH, COL = [1, 0, 2], BOARD = 8, FRAME = 20;
const cellAt = (t, j) => (t % 3 * TH + (j / TW | 0)) * W + COL[t / 3 | 0] * TW + j % TW, tileOf = i => { const x = i % W, y = i / W | 0; return [COL.indexOf(x / TW | 0) * 3 + (y / TH | 0), y % TH * TW + x % TW]; };
const PAL = ["#e5323e", "#ff8a2b", "#ffc928", "#fff29a", "#8fdc4a", "#1f8f4a", "#37c9c0", "#4aa3ff", "#2447b8", "#8a4be0", "#ff6fc0", "#ffc9a3", "#8a5426", "#8e98a8", "#23232d", "#ffffff"];
const NAMES = ["Đỏ", "Cam", "Vàng", "Vàng nhạt", "Xanh non", "Xanh lá", "Xanh ngọc", "Xanh dương", "Xanh đậm", "Tím", "Hồng", "Da", "Nâu", "Xám", "Đen", "Trắng"];
const CH = "abcdefghijklmnop", rgb = PAL.map(c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)));

/* ---- hình người tuyết: mỗi ô thuộc phần nào, màu gốc, sáng tối ---- */
const part = new Uint8Array(W * H), base = new Uint32Array(W * H), lum = new Float32Array(W * H);
const PARTS = [["Toàn thân", 0, 0, 160, H], ["Mũ", 34, 0, 92, 56], ["Mặt", 42, 38, 76, 66], ["Khăn", 34, 88, 92, 66], ["Thân", 30, 88, 100, 84], ["Bụng", 14, 112, 132, 128], ["Tay trái", 6, 58, 52, 66], ["Tay phải", 102, 58, 52, 66], ["Cả bảng", -160, 0, 480, 236], ["Bảng trái", -160, 2, 206, 214], ["Bảng phải", 114, 2, 206, 214]].map(a => (a[1] += SX, a));
const ORDER = [0, 8, 9, 10, 1, 2, 3, 4, 5, 6, 7], pid = k => Math.min(k, BOARD), canPart = p => p > 0 && p <= BOARD;
(() => { /* base chỉ dùng để chia vùng khi đổ màu; người tuyết chưa tô luôn hiện màu trắng, có viền nổi mờ để thấy mắt, mũi, khăn, nút áo */
  const set = (x, y, p, c, l = 1) => { x = (x | 0) + SX; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; part[i] = p; base[i] = c; lum[i] = l; };
  const ball = (cx, cy, r, p) => { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = (x * x + y * y) / (r * r); if (d > 1) continue; const l = 1.02 - Math.max(0, (x * .55 + y * .75) / r) * .2 - Math.max(0, d - .82) * .55; set(cx + x, cy + y, p, 1, Math.min(1, l)); } };
  const rect = (x, y, w, h, p, c, l = 1) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, p, c, typeof l === "function" ? l(i / w, j / h) : l); };
  const line = (x0, y0, x1, y1, t, p) => { const n = Math.hypot(x1 - x0, y1 - y0) * 2 | 0; for (let k = 0; k <= n; k++) { const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n; for (let j = 0; j < t; j++) for (let i = 0; i < t; i++) set(x + i - t / 2, y + j - t / 2, p, 2, .97 - j / t * .14); } };
  for (const x of [-140, -52, 200, 292]) { rect(x, 208, 7, 26, FRAME, 0x6b4020, a => 1.1 - a * .4); rect(x - 5, 230, 17, 4, FRAME, 0x5a3418); }
  rect(-159, 6, 478, 206, FRAME, 0x8a5426, (a, b) => 1.12 - b * .3 - (b * 206 % 3 < 1 ? .06 : 0)); rect(-155, 10, 470, 198, BOARD, 9, .985); /* bảng trắng khung gỗ */
  line(46, 116, 18, 74, 7, 6); line(26, 86, 10, 82, 5, 6); line(22, 79, 28, 64, 5, 6);
  line(114, 116, 142, 74, 7, 7); line(134, 86, 150, 82, 5, 7); line(138, 79, 132, 64, 5, 7);
  ball(80, 178, 61, 5); ball(80, 122, 47, 4); ball(80, 68, 35, 2);
  for (const y of [116, 134, 152]) for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) if (i * i + j * j < 19) set(80 + i, y + j, 4, 3);
  for (const x of [67, 93]) for (let j = -5; j <= 5; j++) for (let i = -4; i <= 4; i++) if (i * i / 17 + j * j / 27 < 1) set(x + i, 63 + j, 2, 4);
  for (let k = 0; k < 28; k++) { const t = 5 - k / 28 * 4.4; for (let j = -t; j <= t; j++) set(80 + k, 74 + j + k * .08, 2, 5, j > t * .3 ? .92 : 1); }
  for (const [x, y] of [[62, 82], [67, 87], [73, 90], [80, 91], [87, 90], [93, 87]]) for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) set(x + i, y + j, 2, 4);
  for (let y = 0; y < 14; y += .25) { const w = 32 + Math.sin(y / 13 * 3.1) * 4; for (let x = -w; x <= w; x++) set(80 + x, 93 + y + (1 - (x / w) ** 2) * 6, 3, 6, (Math.abs((x + 90) % 14) < 2 ? .9 : .98) - y / 14 * .08); }
  rect(96, 106, 16, 42, 3, 6, (a, b) => (b * 42 % 11 < 2 ? .9 : .98) - a * .06); for (let i = 0; i < 16; i += 3) rect(96 + i, 148, 2, 5, 3, 6, .92);
  rect(51, 1, 58, 42, 1, 7, a => 1 - a * .13); rect(51, 32, 58, 9, 1, 8, a => .97 - a * .12); rect(37, 42, 86, 8, 1, 7, (a, b) => 1 - a * .12 - b * .08);
  const e = []; for (let i = W; i < W * H; i++) if (canPart(part[i]) && i % W && (part[i - 1] && (part[i - 1] !== part[i] || base[i - 1] !== base[i]) || part[i - W] && (part[i - W] !== part[i] || base[i - W] !== base[i]))) e.push(i);
  for (let i = 6 * W + 6; i < W * H; i++) if (part[i] === BOARD) { const q = part[i - 5 * W - 5]; if (q && q < BOARD) lum[i] = .9; } /* bóng người tuyết in lên bảng */
  for (const i of e) lum[i] = .76;
})();

export function initPaint(E, nav) {
  const { $, G, mk, disc, chime, store } = E, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const CLOSE = Date.UTC(2026, 11, 24, 17), TESTSHUT = new URLSearchParams(location.search).has("chot"), shut = () => TESTSHUT || Date.now() >= CLOSE; /* 0h ngày 25/12 giờ Việt Nam */
  const css = document.createElement("style");
  css.textContent = `
#paint{position:fixed;inset:0;z-index:24;overflow:hidden;visibility:hidden;background:#131d49;-webkit-user-select:none;user-select:none;touch-action:none}
#paint.see{visibility:visible}
#pCv{position:absolute;inset:0;width:100%;height:100%;touch-action:none;transform-origin:50% 45%}
#pTop{z-index:1;position:absolute;left:0;right:0;top:0;padding:calc(env(safe-area-inset-top) + 14px) 104px 0 16px;color:#fff;pointer-events:none}
#pTop h2{margin:0;font-weight:400;font-size:clamp(25px,7vw,40px);line-height:.95;white-space:nowrap;text-shadow:3px 3px 0 #2f4f9a}
#pTop::before{content:"";position:absolute;z-index:-1;left:6px;top:calc(env(safe-area-inset-top) + 8px);bottom:-6px;width:clamp(152px,46vw,250px);background:rgba(19,29,73,.72)}
#pTop p{white-space:pre-line;margin:4px 0 0;font-size:18px;line-height:1.05;color:#ffe9a6;text-shadow:2px 2px 0 #1b2a63}
#pBack{position:absolute;right:14px;top:calc(env(safe-area-inset-top) + 16px);padding-left:10px;padding-right:10px}
#pBar{transform:translateY(105%);visibility:hidden;transition:transform .32s cubic-bezier(.2,.75,.25,1),visibility 0s .32s;position:absolute;left:0;right:0;bottom:0;padding:9px 10px calc(env(safe-area-inset-bottom) + 10px);background:#f3e6c4;box-shadow:0 -4px 0 #4a2c14;touch-action:manipulation}
#pBar.up{transform:none;visibility:visible;transition-delay:0s}
#pView{position:absolute;left:0;right:0;bottom:calc(env(safe-area-inset-bottom) + 18px);display:flex;justify-content:center;gap:12px;pointer-events:none}
#pView .btn{pointer-events:auto}
#pDone,#pWipeB{position:absolute;left:14px;padding-left:10px;padding-right:10px}
#pDone{top:calc(env(safe-area-inset-top) + 16px)}
#pWipeB{top:calc(env(safe-area-inset-top) + 80px);background:#c8323c;color:#fff8e2}
#paint [hidden]{display:none}
#pBar>div{max-width:560px;margin:0 auto}
#pParts{display:flex;gap:7px;overflow-x:auto;padding:0 0 8px;scrollbar-width:none;touch-action:pan-x}
#pParts::-webkit-scrollbar{display:none}
#pParts button,#pTools button{flex:none;height:36px;padding:0 11px;border:2px solid #4a2c14;background:#fffaf0;color:#3a2210;font-size:19px;line-height:1;white-space:nowrap;cursor:pointer}
#pTools{display:flex;gap:6px;padding-bottom:9px}
#pTools button{flex:1 1 0;min-width:0;height:42px;padding:0 3px}
#pParts [aria-pressed=true],#pTools [aria-pressed=true]{background:#c8323c;color:#fff8e2}
#pTools button:disabled{opacity:.4}
#pSize i{display:inline-block;vertical-align:middle;background:#3a2210;margin-left:5px}
#pPal{display:grid;grid-template-columns:repeat(8,1fr);gap:6px}
#pPal button{height:34px;padding:0;border:2px solid #4a2c14;background:var(--k);cursor:pointer}
#pPal [aria-pressed=true]{outline:3px solid #c8323c;outline-offset:1px;transform:scale(1.06)}
#pBar.shut>div:not(#pShut){display:none}
#pShut{text-align:center;color:#3a2210;font-size:21px;line-height:1.15;padding:6px 0}
#pShut[hidden]{display:none}
#pWipe{position:fixed;inset:0;z-index:27;overflow:hidden;pointer-events:none;visibility:hidden}
#pWipe canvas{position:absolute;left:0;width:200vw;image-rendering:pixelated;will-change:transform}
#pGo{position:fixed;z-index:16;left:14px;top:calc(env(safe-area-inset-top) + 136px);display:none;padding-left:10px;padding-right:10px}
body[data-st=tree] #pGo{display:block}
#pGo.new{animation:pgo 1s steps(4) infinite alternate}
@keyframes pgo{to{transform:translateX(-6px)}}`;
  document.head.appendChild(css);
  const box = document.createElement("div");
  box.innerHTML = `<button class="btn sm" id="pGo" type="button" aria-label="Sang người tuyết khổng lồ">◀ Vẽ</button>
<section id="paint" aria-label="Người tuyết khổng lồ" inert>
  <canvas id="pCv"></canvas>
  <header id="pTop"><h2>Người tuyết</h2><p id="pSub"></p></header>
  <button class="btn sm" id="pDone" type="button" hidden>✓ Xong</button><button class="btn sm" id="pWipeB" type="button" hidden>Xoá hết nét vẽ</button>
  <div id="pView"><button class="btn ghost" id="pSave" type="button">Lưu hình</button><button class="btn" id="pDraw" type="button">✎ Vẽ</button></div><button class="btn sm" id="pBack" type="button" aria-label="Về cây thông">Cây ▶</button>
  <div id="pBar"><div id="pParts" role="group" aria-label="Chọn phần để tô"></div>
    <div id="pTools" role="group" aria-label="Dụng cụ"><button type="button" data-t="brush">Cọ</button><button type="button" id="pSize" aria-label="Cỡ cọ">Cỡ<i></i></button><button type="button" data-t="fill">Đổ màu</button><button type="button" data-t="erase">Tẩy</button><button type="button" id="pUndo" aria-label="Hoàn tác">↶</button></div>
    <div id="pPal" role="group" aria-label="Màu"></div><div id="pShut" hidden>★ Người tuyết đã chốt lúc 0h ngày 25/12 ★<br>Cảm ơn mọi người! Bấm Lưu hình để giữ làm kỷ niệm.</div></div>
</section><div id="pWipe" aria-hidden="true"></div>`;
  while (box.firstChild) document.body.appendChild(box.firstChild);

  /* ================= DỮ LIỆU ================= */
  const art = new Uint8Array(W * H); /* 0 = chưa tô, 1..16 = màu */
  const wait = new Map(E.jget("christmast2026-strokes2", [])); let sending = null, people = 0, joined = false, loaded = false, lastLoad = 0, pollT = 0, back = 6000, lastSend = 0;
  const cv = mk(W, H), cx = cv.getContext("2d"), img = cx.createImageData(W, H), px = img.data; let dirty = true;
  function tone(i) {
    const o = i * 4; if (!part[i]) { px[o + 3] = 0; return; }
    const a = art[i], l = lum[i]; let r, g, b;
    if (a) [r, g, b] = rgb[a - 1]; else if (part[i] === FRAME) { const c = base[i]; r = c >> 16; g = c >> 8 & 255; b = c & 255; } else if (part[i] === BOARD) r = g = b = 255; else { r = 247; g = 251; b = 255; }
    const k = l; px[o] = Math.min(255, r * k); px[o + 1] = Math.min(255, g * k); px[o + 2] = Math.min(255, b * Math.min(1.2, k + (k < 1 ? .05 : 0))); px[o + 3] = 255;
  }
  const put = (i, v) => { if (art[i] !== v) { art[i] = v; tone(i); dirty = true; } };
  for (let i = 0; i < W * H; i++) tone(i);
  const take = (t, d) => { if (typeof d !== "string" || d.length !== N) return; for (let j = 0; j < N; j++) { const i = cellAt(t, j); if (!canPart(part[i])) continue; const v = wait.has(i) ? wait.get(i) : sending && sending.has(i) ? sending.get(i) : CH.indexOf(d[j]) + 1; put(i, v); } };
  for (const [i, v] of wait) if (canPart(part[i])) put(i, v); else wait.delete(i);
  let seenTs = 0;
  async function load(full) {
    lastLoad = Date.now(); const all = full || !loaded, m = await store.loadMan(all ? 0 : seenTs); TILES.forEach((t, k) => { if (m.tiles[t] || all) take(k, m.tiles[t] || ".".repeat(N)); }); /* lần sau chỉ tải mảnh vừa đổi, đỡ tốn lượt đọc */
    seenTs = Math.max(seenTs, m.ts || 0); if (all) { people = m.people; joined = m.mine; } loaded = true; sub();
  }
  const keep = () => E.jset("christmast2026-strokes2", [...(sending || []), ...wait].slice(-40000));
  async function send(force) {
    if (sending || !wait.size || shut() && force !== true) return false; lastSend = Date.now(); sending = new Map(wait); wait.clear(); keep();
    try {
      const by = TILES.map(() => []); for (const [i, v] of sending) { const [t, j] = tileOf(i); by[t].push([j, v ? CH[v - 1] : "."]); }
      for (let t = 0; t < by.length; t++) { if (!by[t].length) continue; const d = await store.saveMan(TILES[t], N, by[t]); for (const [j] of by[t]) sending.delete(cellAt(t, j)); take(t, d); }
      if (!joined && force !== true) { await store.joinMan(); joined = true; people++; sub(); }
      sending = null; back = 6000; keep(); return true;
    } catch (e) {
      for (const [i, v] of sending) if (!wait.has(i)) wait.set(i, v); sending = null; back = Math.min(60000, back * 2); console.warn("snowman", e.code || e);
      if (back === 24000 && nav.at() === -1) E.toast("Nét vẽ chưa gửi được, web sẽ tự gửi lại");
    }
    keep(); return false;
  }
  setInterval(() => { if (edit && shut()) { done(); setEdit(false); } if (wait.size && !stroke && Date.now() - lastSend > back) send(); if (nav.at() === -1 && !document.hidden && !shut() && !stroke && Date.now() - lastLoad > 20000) load().catch(() => {}); }, 1000);
  document.addEventListener("visibilitychange", () => { if (document.hidden) { keep(); send(); } });
  function sub() { $("pSub").textContent = shut() ? `${people ? people + " người đã cùng vẽ" : "Đã chốt"}` : `Tô tới 0h 25/12${people ? `\n${people} người vẽ` : ""}`; $("pBar").classList.toggle("shut", shut()); $("pShut").hidden = !shut(); chrome(); }

  /* ================= MÀN HÌNH ================= */
  const pc = $("pCv"), X = pc.getContext("2d"); let vw = 0, vh = 0, dpr = 1, on = false, raf = 0, bg = null, barH = 60, topH = 60, mb = 60, mt = 60, fitT = 60, edit = false, rate = 9;
  const cam = { x: SX + 80, y: H / 2, z: 1 }, want = { x: SX + 80, y: H / 2, z: 1 }; let fitZ = 1, sel = 0, gliding = false;
  const FL = Array.from({ length: 34 }, () => ({ x: Math.random(), y: Math.random(), v: .02 + Math.random() * .04, s: 2 + (Math.random() * 3 | 0) }));
  const VIEWB = 60; /* chừa chỗ cho hai nút khi chỉ ngắm */
  function room() { barH = edit || shut() ? $("pBar").offsetHeight || 190 : VIEWB; topH = edit ? 14 : 60; fitZ = Math.min(vw / (edit ? 144 : 138), (vh - barH - topH - 2) / H); topH = fitT = vh - barH - 2 - H * fitZ; /* chân luôn chạm đất */ }
  function size() {
    vw = innerWidth; vh = innerHeight; dpr = Math.min(2, devicePixelRatio || 1); pc.width = vw * dpr; pc.height = vh * dpr; room(); bg = night(Math.ceil(vw / 4), Math.ceil(vh / 4)); aim(sel, true);
  }
  function chrome() { const s = shut(); $("pBar").classList.toggle("up", edit || s); $("pDraw").hidden = s; $("pView").hidden = edit; $("pDone").hidden = !edit; $("pTop").hidden = edit; if (s) $("pView").style.bottom = $("pBar").offsetHeight + 16 + "px"; wipeLabel(); }
  function setEdit(v) { if (edit === v) return; edit = v; sel = 0; paintTools(); chrome(); room(); aim(0); if (!v) send(); }
  function night(w, h, hz = Math.min(h - 6, (vh - VIEWB) / 4 - 9)) {
    const c = mk(w, h), b = c.getContext("2d"), g = b.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#0c1440"); g.addColorStop(.62, "#3a4c96"); g.addColorStop(1, "#7f92d0"); b.fillStyle = g; b.fillRect(0, 0, w, h);
    const q = k => { const v = Math.sin(k * 127.1) * 43758.5; return v - Math.floor(v); }; b.fillStyle = "#fffbe8"; for (let i = 0; i < 70; i++) { b.globalAlpha = .3 + q(i + 300) * .7; b.fillRect(q(i) * w | 0, q(i + 90) * h * .6 | 0, 1, 1); } b.globalAlpha = 1;
    disc(b, w * .84 | 0, h * .2 | 0, 6, "#f3efd6");
    for (let x = 0; x < w; x++) { const y = Math.round(hz + Math.sin(x * .07) * 3 + Math.sin(x * .023) * 4), t = Math.round(hz - 9 - (x * 7 % 11) - Math.sin(x * .05) * 4); b.fillStyle = "#2c3a7a"; b.fillRect(x, t, 1, h); b.fillStyle = "#e4ecf7"; b.fillRect(x, y, 1, h); b.fillStyle = "#fff"; b.fillRect(x, y, 1, 1); }
    return c;
  }
  const mid = () => [vw / 2, mt + (vh - mb - mt) / 2];
  function aim(k, now) { /* glide the camera to one part */
    const [, x, y, w, h] = PARTS[k]; want.z = k ? Math.min((vw - 24) / w, (vh - barH - 34) / h) : fitZ; want.x = x + w / 2; want.y = y + h / 2; topH = k ? 14 : fitT; rate = 9; if (now || calm) { Object.assign(cam, want); mb = barH; mt = topH; gliding = false; } else gliding = true;
  }
  const lowZ = () => Math.min(fitZ * .8, vw / (W + 8));
  const hold = () => { cam.z = clamp(cam.z, lowZ(), 22); cam.x = clamp(cam.x, 0, W); cam.y = clamp(cam.y, 0, H); };
  function frame(now) {
    if (!on) return; raf = requestAnimationFrame(frame); const dt = Math.min(.05, (now - (frame.l || now)) / 1000); frame.l = now;
    if (gliding) { const k = 1 - Math.exp(-dt * rate); mb += (barH - mb) * k; mt += (topH - mt) * k; cam.x += (want.x - cam.x) * k; cam.y += (want.y - cam.y) * k; cam.z += (want.z - cam.z) * k; if (Math.abs(want.z - cam.z) < .01 && Math.abs(want.x - cam.x) + Math.abs(want.y - cam.y) < .1) { Object.assign(cam, want); mb = barH; mt = topH; gliding = false; } }
    if (dirty) { cx.putImageData(img, 0, 0); dirty = false; }
    const [mx, my] = mid(), z = cam.z; X.setTransform(dpr, 0, 0, dpr, 0, 0); X.imageSmoothingEnabled = false; X.globalAlpha = 1; const ox = mx - cam.x * z, oy = my - cam.y * z, gy = clamp(oy + H * z - (vh - VIEWB - 2), -vh * .75, 150); /* mặt đất đi theo chân người tuyết */
    X.fillStyle = "#0c1440"; X.fillRect(0, 0, vw, vh); X.drawImage(bg, 0, gy, vw, vh); if (gy < 0) { X.fillStyle = "#e4ecf7"; X.fillRect(0, vh + gy - 1, vw, 1 - gy); }
    X.globalAlpha = .25; X.fillStyle = "#1b2a63"; X.beginPath(); X.ellipse(ox + (SX + 80) * z, oy + 236 * z, 64 * z, 5 * z, 0, 0, 7); X.fill(); X.globalAlpha = 1;
    X.drawImage(cv, ox, oy, W * z, H * z);
    if (sel && !shut()) { X.globalAlpha = .5; X.drawImage(dim[sel] || (dim[sel] = veil(sel)), ox, oy, W * z, H * z); X.globalAlpha = 1; }
    X.fillStyle = "#fff"; for (const f of FL) { f.y = (f.y + f.v * dt) % 1; X.globalAlpha = .75; X.fillRect((f.x * vw + Math.sin(now * .0006 + f.s * 9) * 14) | 0, f.y * (vh - barH) | 0, f.s, f.s); } X.globalAlpha = 1;
  }
  const dim = {}; /* everything outside the chosen part is dimmed */
  function veil(k) { const c = mk(W, H), q = c.getContext("2d"), d = q.createImageData(W, H); for (let i = 0; i < W * H; i++) if (part[i] && part[i] !== pid(k)) { d.data[i * 4] = 19; d.data[i * 4 + 1] = 29; d.data[i * 4 + 2] = 73; d.data[i * 4 + 3] = 255; } q.putImageData(d, 0, 0); return c; }
  const cell = e => { const [mx, my] = mid(); return [(e.clientX - mx) / cam.z + cam.x, (e.clientY - my) / cam.z + cam.y]; };

  /* ================= VẼ ================= */
  let tool = "brush", color = 1, sz = 1, stroke = null; const RAD = [.5, 2, 4.4], undo = [];
  const can = i => canPart(part[i]) && (!sel || part[i] === pid(sel));
  function mark(i, v) { if (!can(i) || art[i] === v) return; if (!stroke.has(i)) stroke.set(i, art[i]); put(i, v); }
  function dab(x, y) { const r = RAD[sz], v = tool === "erase" ? 0 : color; for (let j = Math.floor(y - r); j <= y + r; j++) for (let i = Math.floor(x - r); i <= x + r; i++) if (i >= 0 && j >= 0 && i < W && j < H && (sz === 0 ? i === Math.floor(x) && j === Math.floor(y) : (i + .5 - x) ** 2 + (j + .5 - y) ** 2 <= r * r)) mark(j * W + i, v); }
  function fill(x, y) { /* spreads over the touching area of the same colour inside one part */
    x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H) return; const s = y * W + x; if (!can(s)) return; const p = part[s], a = art[s], c0 = base[s], q = [s]; if (a === color) return; const seen = new Uint8Array(W * H); seen[s] = 1;
    while (q.length) { const i = q.pop(); mark(i, color); const cx0 = i % W; for (const n of [cx0 ? i - 1 : -1, cx0 < W - 1 ? i + 1 : -1, i - W, i + W]) if (n >= 0 && n < W * H && !seen[n] && part[n] === p && art[n] === a && (a || base[n] === c0)) { seen[n] = 1; q.push(n); } }
  }
  function done() {
    if (!stroke) return; const s = stroke; stroke = null; if (!s.size) return; const ch = [...s].map(([i, o]) => [i, o, art[i]]);
    for (const [i, , v] of ch) wait.set(i, v); undo.push(ch); if (undo.length > 20) undo.shift(); paintTools(); keep();
  }
  function cancel() { if (!stroke) return; for (const [i, o] of stroke) put(i, o); stroke = null; }
  const pts = new Map(); let pinch = null, last = null, t0 = 0;
  pc.addEventListener("pointerdown", e => {
    if (nav.at() !== -1) return; pc.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); gliding = false;
    if (pts.size === 2) { if (stroke && e.timeStamp - t0 < 260) cancel(); else done(); const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 }; return; }
    if (pts.size > 2 || !edit || shut()) return; if (!loaded) { E.toast("Đang tải người tuyết, chờ chút nhé"); return; }
    if (e.button > 0) return; t0 = e.timeStamp; stroke = new Map(); last = cell(e); if (tool === "fill") { fill(...last); if (stroke.size) chime([659, 880]); } else dab(...last);
  });
  pc.addEventListener("pointermove", e => {
    if (!pts.has(e.pointerId)) return; const was = pts.get(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pinch && pts.size >= 2) {
      const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2, [mx, my] = mid(), z0 = cam.z;
      const gx = (pinch.x - mx) / z0 + cam.x, gy = (pinch.y - my) / z0 + cam.y; cam.z = clamp(z0 * d / Math.max(20, pinch.d), lowZ(), 22); cam.x = gx - (x - mx) / cam.z; cam.y = gy - (y - my) / cam.z; hold(); pinch = { d, x, y }; return;
    }
    if ((!edit || shut()) && pts.size === 1 && !pinch) { cam.x -= (e.clientX - was[0]) / cam.z; cam.y -= (e.clientY - was[1]) / cam.z; hold(); return; }
    if (!stroke || tool === "fill") return;
    for (const q of e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]) { const p = cell(q), n = Math.max(1, Math.ceil(Math.hypot(p[0] - last[0], p[1] - last[1]) / Math.max(.5, RAD[sz] * .6))); for (let k = 1; k <= n; k++) dab(last[0] + (p[0] - last[0]) * k / n, last[1] + (p[1] - last[1]) * k / n); last = p; }
  });
  const lift = e => { if (!pts.delete(e.pointerId)) return; if (pts.size < 2 && pinch) { if (!pts.size) pinch = null; return; } if (e.type === "pointercancel") cancel(); else done(); };
  pc.addEventListener("pointerup", lift); pc.addEventListener("pointercancel", lift);
  pc.addEventListener("wheel", e => { e.preventDefault(); const p = cell(e), [mx, my] = mid(); gliding = false; cam.z = clamp(cam.z * Math.exp(-e.deltaY * .0016), lowZ(), 22); cam.x = p[0] - (e.clientX - mx) / cam.z; cam.y = p[1] - (e.clientY - my) / cam.z; hold(); }, { passive: false });

  /* ================= THANH DỤNG CỤ ================= */
  $("pParts").innerHTML = ORDER.map(k => `<button type="button" data-k="${k}">${k ? PARTS[k][0] : "Tất cả"}</button>`).join("");
  $("pPal").innerHTML = PAL.map((c, k) => `<button type="button" data-c="${k + 1}" style="--k:${c}" aria-label="${NAMES[k]}"></button>`).join("");
  function paintTools() {
    document.querySelectorAll("#pParts button").forEach(b => b.setAttribute("aria-pressed", +b.dataset.k === sel)); document.querySelectorAll("#pTools [data-t]").forEach(b => b.setAttribute("aria-pressed", b.dataset.t === tool));
    document.querySelectorAll("#pPal button").forEach(b => b.setAttribute("aria-pressed", +b.dataset.c === color)); const i = $("pSize").querySelector("i"); i.style.width = i.style.height = [5, 10, 17][sz] + "px"; $("pUndo").disabled = !undo.length;
  }
  $("pParts").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; sel = +b.dataset.k; aim(sel); paintTools(); wipeLabel(); b.scrollIntoView({ inline: "center", block: "nearest", behavior: calm ? "auto" : "smooth" }); });
  $("pTools").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.t) tool = b.dataset.t; else if (b.id === "pSize") sz = (sz + 1) % 3; else { const u = undo.pop(); if (u) for (const [i, o, v] of u) if (art[i] === v) { put(i, o); wait.set(i, o); } keep(); } paintTools(); });
  $("pPal").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; color = +b.dataset.c; if (tool === "erase") tool = "brush"; paintTools(); });
  /* chủ cây: xoá hết nét vẽ, hoặc chỉ phần đang chọn; còn ở màn hình này thì khôi phục được */
  let undoWipe = null, sure = 0;
  function wipeLabel() { const b = $("pWipeB"); clearTimeout(sure); sure = 0; b.disabled = false; b.hidden = !E.owner(); b.textContent = undoWipe ? "↶ Khôi phục" : edit && sel ? `Xoá nét: ${sel >= BOARD ? "Bảng" : PARTS[sel][0]}` : "Xoá hết nét vẽ"; }
  $("pWipeB").addEventListener("click", async () => {
    const b = $("pWipeB"), k = edit ? sel : 0;
    if (!undoWipe && !sure) { b.textContent = "Bấm lần nữa để xoá"; sure = setTimeout(wipeLabel, 3500); return; }
    clearTimeout(sure); b.disabled = true; let ok = false; const back0 = undoWipe;
    try {
      if (!(await E.ownerReady())) { E.toast("Hãy đăng nhập Google của chủ cây để xoá"); wipeLabel(); return; }
      done(); for (let n = 0; sending && n < 80; n++) await new Promise(f => setTimeout(f, 100)); await load();
      if (back0) { for (const [i, o] of back0) if (!art[i]) { put(i, o); wait.set(i, o); } undoWipe = null; }
      else { const ch = []; for (let i = 0; i < W * H; i++) if (art[i] && (!k || part[i] === pid(k))) ch.push([i, art[i]]); if (!ch.length) { E.toast("Chưa có nét vẽ nào để xoá"); wipeLabel(); return; } for (const [i] of ch) { put(i, 0); wait.set(i, 0); } undoWipe = ch; undo.length = 0; paintTools(); }
      ok = await send(true); if (ok && !back0 && !k) { await store.clearMan(); people = 0; joined = false; sub(); }
    } catch (e) { ok = false; console.warn("snowman", e.code || e); }
    wipeLabel(); E.toast(!ok ? "Chưa lưu được, web sẽ tự thử lại" : back0 ? "Đã khôi phục nét vẽ" : k ? `Đã xoá nét vẽ ở ${k >= BOARD ? "bảng" : PARTS[k][0].toLowerCase()}` : "Đã xoá hết nét vẽ");
  });
  $("pDraw").addEventListener("click", () => { if (!loaded) { E.toast("Đang tải người tuyết, chờ chút nhé"); return; } setEdit(true); if (!E.jget("christmast2026-two", 0)) { E.jset("christmast2026-two", 1); E.toast("Hai ngón: di chuyển, phóng to"); } }); $("pDone").addEventListener("click", () => { done(); setEdit(false); });
  paintTools(); sub();

  /* ================= LƯU HÌNH ================= */
  function picture(w = 1080, h = 1920, wide) { /* wide: cả tấm bảng, nằm ngang; không thì cận cảnh người tuyết */
    if (dirty) { cx.putImageData(img, 0, 0); dirty = false; } const gy = wide ? .9 : .87, n = night(w / 6 | 0, h / 6 | 0, h / 6 * (gy - .035));
    const c = mk(w, h), x = c.getContext("2d"), z = wide ? w * .98 / W : Math.floor(Math.min(w * .93 / TW, h * .72 / H) * 2) / 2, ox = w / 2 - (SX + 80) * z, oy = h * gy - H * z; x.imageSmoothingEnabled = false; x.drawImage(n, 0, 0, w, h);
    x.globalAlpha = .25; x.fillStyle = "#1b2a63"; x.beginPath(); x.ellipse(w / 2, oy + 236 * z, 64 * z, 5 * z, 0, 0, 7); x.fill(); x.globalAlpha = 1; x.drawImage(cv, ox, oy, W * z, H * z);
    x.textAlign = "center"; x.textBaseline = "top"; const T = (t, y, s, k, q) => { x.font = `${s}px "VT323", monospace`; if (q) { x.fillStyle = q; x.fillText(t, w / 2 + s / 13, y + s / 13); } x.fillStyle = k; x.fillText(t, w / 2, y); };
    const u = Math.min(w / 1080, h / (wide ? 1240 : 1650)), y0 = h * .03; T("CHRISTMAST2026", y0, 84 * u | 0, "#ffe9a6", "#c8323c"); T("Người tuyết của chúng ta", y0 + 82 * u, 58 * u | 0, "#ffffff", "#2f4f9a"); T(people > 1 ? `${people} người đã cùng vẽ` : "Cùng nhau vẽ", h * (wide ? .935 : .92), 54 * u | 0, "#a8222c"); return c;
  }
  const wideArt = () => picture(1960, 1300, true);
  $("pSave").addEventListener("click", async () => { const b = $("pSave"); b.disabled = true; try { if (!loaded) await load(); await document.fonts.load('60px "VT323"', "Người tuyết").catch(() => {}); await E.showImage(wideArt(), "Christmast2026-nguoi-tuyet", "Người tuyết Christmast2026"); } catch (e) { E.toast("Chưa tạo được hình, thử lại nhé"); } b.disabled = false; });

  /* ================= CHUYỂN CẢNH =================
     q từ 0 đến 1: máy quay lao vào người tuyết nhỏ cạnh cây, sáu vệt cọ quét ngang che màn hình, rồi người tuyết khổng lồ hiện ra. Chỉ đổi transform và opacity. */
  const wipe = $("pWipe"), bands = ["#e5323e", "#ffc928", "#1f8f4a", "#f7fbff", "#4aa3ff", "#ff6fc0", "#8a4be0"].map((col, k, all) => {
    const c = mk(200, 24), x = c.getContext("2d"), q = n => { const v = Math.sin((n + k * 57) * 91.7) * 9301.3; return v - Math.floor(v); };
    for (let y = 0; y < 24; y++) { const l = 12 * q(y) | 0, r = 14 * q(y + 40) | 0; x.fillStyle = E.shade(col, y % 5 === 0 ? -.14 : y % 7 === 2 ? .18 : 0); x.fillRect(l, y, 200 - l - r, 1); if (q(y + 9) > .6) { x.fillStyle = E.shade(col, .3); x.fillRect(20 + q(y + 3) * 120, y, 30, 1); } }
    c.style.top = `${k * 100 / all.length - 2.5}%`; c.style.height = `${100 / all.length + 5}%`; wipe.appendChild(c); return c;
  });
  const LAG = [.02, .1, .05, .13, 0, .08, .03], uiBits = ["top", "bot", "snowBtn", "hGo", "pGo"].map($), S = $("scene"), C = $("cards"), ease = t => t * t * (3 - 2 * t);
  function trans(q) {
    const a = Math.min(1, q / .52), b = clamp((q - .48) / .52, 0, 1), k = 1 + a * a * 6.5, sm = G.sm, ox = sm.x * G.s, oy = G.offY + (sm.yb - 12) * G.s;
    S.style.transformOrigin = `${ox}px ${oy - G.offY}px`; C.style.transformOrigin = `${ox}px ${oy}px`;
    const tx = (innerWidth / 2 - ox) * ease(a), ty = (innerHeight * .5 - oy) * ease(a), t = q ? `translate3d(${tx}px,${ty}px,0) scale(${k})` : ""; S.style.transform = C.style.transform = t;
    for (const el of uiBits) el.style.opacity = q ? Math.max(0, 1 - q * 6) : "";
    wipe.style.visibility = q > .02 && q < .98 ? "visible" : "hidden";
    bands.forEach((c, i) => { const u = clamp((q - .06 - LAG[i]) / .75, 0, 1); c.style.transform = `translate3d(${-200 + u * 300}vw,${Math.sin(u * 3.1) * -8}px,0) rotate(-4deg)`; });
    const seen = q >= .5; $("paint").classList.toggle("see", seen); if (seen && !on) enter(); if (!seen && on) leave();
    pc.style.transform = seen && b < 1 ? `scale(${1.5 - ease(b) * .5})` : ""; $("pTop").style.opacity = $("pBack").style.opacity = $("pView").style.opacity = $("pWipeB").style.opacity = b < 1 ? b * b : "";
  }
  function enter() { on = true; sel = 0; edit = false; undoWipe = null; paintTools(); sub(); size(); if (!calm) { cam.z = want.z * 1.7; cam.y = 192; rate = 2.4; gliding = true; } /* ngước nhìn từ chân lên mũ */ frame.l = 0; raf = requestAnimationFrame(frame); if (!loaded || Date.now() - lastLoad > 8000) load(true).catch(e => { console.warn("snowman", e.code || e); E.toast("Chưa tải được người tuyết"); }); }
  function leave() { on = false; edit = false; cancelAnimationFrame(raf); cancel(); pts.clear(); pinch = null; send(); }
  let rz = 0; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { if (on) size(); }, 200); });
  $("pGo").addEventListener("click", () => { if (!E.busy()) nav.go(-1); }); $("pBack").addEventListener("click", () => nav.go(0));
  if (!E.jget("christmast2026-paint", 0)) $("pGo").classList.add("new");
  E.HOME.snowman = async () => { if (!loaded || !shut()) await load(); return { url: picture(900, 1100).toDataURL("image/jpeg", .9), wide: wideArt(), people, painted: art.some(v => v) }; };
  window.__man = { art, part, wait, cam, send, load, setEdit, get edit() { return edit; }, get loaded() { return loaded; }, get sending() { return sending; } };
  return { trans, el: $("paint"), entered() { if (!E.jget("christmast2026-wide", 0)) { E.jset("christmast2026-wide", 1); setTimeout(() => { if (on && !edit) E.toast("Kéo sang hai bên để xem cả tấm bảng"); }, 2600); } $("pGo").classList.remove("new"); E.jset("christmast2026-paint", 1); } };
}
