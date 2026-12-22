/* Người tuyết khổng lồ: vuốt sang trái từ cây thông, mọi người cùng tô chung một người tuyết.
   Tranh là lưới 160 x 240 ô, chia 3 mảnh (a, b, c) trong Firestore "snowman". Mỗi máy gộp nét vẽ rồi gửi 6 giây một lần để tiết kiệm lượt ghi. */
const W = 160, H = 240, TH = 80, TILES = ["a", "b", "c"], N = W * TH;
const PAL = ["#e5323e", "#ff8a2b", "#ffc928", "#fff29a", "#8fdc4a", "#1f8f4a", "#37c9c0", "#4aa3ff", "#2447b8", "#8a4be0", "#ff6fc0", "#ffc9a3", "#8a5426", "#8e98a8", "#23232d", "#ffffff"];
const NAMES = ["Đỏ", "Cam", "Vàng", "Vàng nhạt", "Xanh non", "Xanh lá", "Xanh ngọc", "Xanh dương", "Xanh đậm", "Tím", "Hồng", "Da", "Nâu", "Xám", "Đen", "Trắng"];
const CH = "abcdefghijklmnop", rgb = PAL.map(c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)));

/* ---- hình người tuyết: mỗi ô thuộc phần nào, màu gốc, sáng tối ---- */
const part = new Uint8Array(W * H), base = new Uint32Array(W * H), lum = new Float32Array(W * H);
const PARTS = [["Toàn thân", 0, 0, W, H], ["Mũ", 38, 2, 84, 66], ["Mặt", 42, 46, 76, 64], ["Khăn", 40, 92, 80, 66], ["Thân", 34, 92, 92, 80], ["Bụng", 20, 128, 120, 112], ["Tay trái", 0, 84, 58, 62], ["Tay phải", 102, 84, 58, 62]];
(() => {
  const set = (x, y, p, c, l = 1) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; part[i] = p; base[i] = c; lum[i] = l; };
  const ball = (cx, cy, r, p) => { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = (x * x + y * y) / (r * r); if (d > 1) continue; const l = 1.02 - Math.max(0, (x * .55 + y * .75) / r) * .2 - Math.max(0, d - .82) * .55; set(cx + x, cy + y, p, 0xf7fbff, Math.min(1, l)); } };
  const rect = (x, y, w, h, p, c, l = 1) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, p, c, typeof l === "function" ? l(i / w, j / h) : l); };
  const line = (x0, y0, x1, y1, t, p) => { const n = Math.hypot(x1 - x0, y1 - y0) * 2 | 0; for (let k = 0; k <= n; k++) { const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n; for (let j = 0; j < t; j++) for (let i = 0; i < t; i++) set(x + i - t / 2, y + j - t / 2, p, 0x7a4a22, 1 - j / t * .3); } };
  line(46, 128, 10, 102, 5, 6); line(24, 112, 12, 92, 4, 6); line(20, 109, 4, 114, 4, 6);
  line(114, 128, 150, 102, 5, 7); line(136, 112, 148, 92, 4, 7); line(140, 109, 156, 114, 4, 7);
  ball(80, 186, 52, 5); ball(80, 134, 40, 4); ball(80, 80, 30, 2);
  for (const [x, y] of [[80, 122], [80, 138], [80, 154]]) for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (i * i + j * j < 12) set(x + i, y + j, 4, 0x2a2a35, i + j < -2 ? 1.5 : 1);
  for (const x of [69, 91]) for (let j = -4; j <= 4; j++) for (let i = -3; i <= 3; i++) if (i * i / 10 + j * j / 18 < 1) set(x + i, 74 + j, 2, i < 0 && j < -1 ? 0xffffff : 0x23232d);
  for (let k = 0; k < 24; k++) { const t = 4 - k / 24 * 3.6; for (let j = -t; j <= t; j++) set(80 + k, 83 + j + k * .08, 2, 0xff8a2b, j > t * .3 ? .82 : 1); }
  for (const [x, y] of [[66, 90], [70, 94], [75, 96.5], [81, 97.5], [87, 96.5], [92, 94]]) for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) set(x + i, y + j, 2, 0x23232d);
  for (let y = 0; y < 13; y += .25) { const w = 27 + Math.sin(y / 12 * 3.1) * 4; for (let x = -w; x <= w; x++) set(80 + x, 101 + y + (1 - (x / w) ** 2) * 5, 3, 0xd32f3d, (Math.abs((x + 90) % 12) < 2 ? .8 : 1) - y / 13 * .15); }
  rect(94, 112, 14, 38, 3, 0xd32f3d, (a, b) => (b * 38 % 10 < 2 ? .8 : 1) - a * .12); for (let i = 0; i < 14; i += 3) rect(94 + i, 150, 2, 5, 3, 0xd32f3d, .9);
  rect(54, 12, 52, 42, 1, 0x2b2b38, a => 1.25 - a * .45); rect(54, 42, 52, 8, 1, 0xd32f3d, a => 1.05 - a * .25); rect(42, 53, 76, 7, 1, 0x2b2b38, (a, b) => 1.3 - a * .4 - b * .3); rect(56, 10, 48, 2, 1, 0x3a3a4a);
})();

export function initPaint(E, nav) {
  const { $, G, mk, disc, chime, store } = E, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const CLOSE = Date.UTC(2026, 11, 24, 17), TESTSHUT = new URLSearchParams(location.search).has("chot"), shut = () => TESTSHUT || Date.now() >= CLOSE; /* 0h ngày 25/12 giờ Việt Nam */
  const css = document.createElement("style");
  css.textContent = `
#paint{position:fixed;inset:0;z-index:24;overflow:hidden;visibility:hidden;background:#131d49;-webkit-user-select:none;user-select:none;touch-action:none}
#paint.see{visibility:visible}
#pCv{position:absolute;inset:0;width:100%;height:100%;touch-action:none;transform-origin:50% 45%}
#pTop{position:absolute;left:0;right:0;top:0;padding:calc(env(safe-area-inset-top) + 14px) 104px 0 16px;color:#fff;pointer-events:none}
#pTop h2{margin:0;font-weight:400;font-size:clamp(25px,7vw,40px);line-height:.95;white-space:nowrap;text-shadow:3px 3px 0 #2f4f9a}
#pTop p{white-space:nowrap;margin:4px 0 0;font-size:18px;line-height:1.05;color:#ffe9a6;text-shadow:2px 2px 0 #1b2a63}
#pBack{position:absolute;right:14px;top:calc(env(safe-area-inset-top) + 16px);padding-left:10px;padding-right:10px}
#pSave{position:absolute;left:14px;top:calc(env(safe-area-inset-top) + 76px);padding-left:10px;padding-right:10px}
#pBar{position:absolute;left:0;right:0;bottom:0;padding:9px 10px calc(env(safe-area-inset-bottom) + 10px);background:#f3e6c4;box-shadow:0 -4px 0 #4a2c14;touch-action:manipulation}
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
  <button class="btn sm" id="pSave" type="button">Lưu hình</button><button class="btn sm" id="pBack" type="button" aria-label="Về cây thông">Cây ▶</button>
  <div id="pBar"><div id="pParts" role="group" aria-label="Chọn phần để tô"></div>
    <div id="pTools" role="group" aria-label="Dụng cụ"><button type="button" data-t="brush">Cọ</button><button type="button" id="pSize" aria-label="Cỡ cọ">Cỡ<i></i></button><button type="button" data-t="fill">Đổ màu</button><button type="button" data-t="erase">Tẩy</button><button type="button" id="pUndo" aria-label="Hoàn tác">↶</button></div>
    <div id="pPal" role="group" aria-label="Màu"></div><div id="pShut" hidden>★ Người tuyết đã chốt lúc 0h ngày 25/12 ★<br>Cảm ơn mọi người! Bấm Lưu hình để giữ làm kỷ niệm.</div></div>
</section><div id="pWipe" aria-hidden="true"></div>`;
  while (box.firstChild) document.body.appendChild(box.firstChild);

  /* ================= DỮ LIỆU ================= */
  const art = new Uint8Array(W * H); /* 0 = chưa tô, 1..16 = màu */
  const wait = new Map(E.jget("christmast2026-strokes", [])); let sending = null, people = 0, loaded = false, lastLoad = 0, pollT = 0, back = 6000, lastSend = 0;
  const cv = mk(W, H), cx = cv.getContext("2d"), img = cx.createImageData(W, H), px = img.data; let dirty = true;
  function tone(i) {
    const o = i * 4; if (!part[i]) { px[o + 3] = 0; return; }
    const a = art[i], l = lum[i]; let r, g, b;
    if (a) [r, g, b] = rgb[a - 1]; else { const c = base[i]; r = c >> 16; g = c >> 8 & 255; b = c & 255; }
    const k = a && l > 1 ? 1 : l; px[o] = Math.min(255, r * k); px[o + 1] = Math.min(255, g * k); px[o + 2] = Math.min(255, b * Math.min(1.2, k + (k < 1 ? .05 : 0))); px[o + 3] = 255;
  }
  const put = (i, v) => { if (art[i] !== v) { art[i] = v; tone(i); dirty = true; } };
  for (let i = 0; i < W * H; i++) tone(i);
  const take = (t, d) => { if (typeof d !== "string" || d.length !== N) return; for (let j = 0; j < N; j++) { const i = t * N + j; if (!part[i]) continue; const v = wait.has(i) ? wait.get(i) : sending && sending.has(i) ? sending.get(i) : CH.indexOf(d[j]) + 1; put(i, v); } };
  for (const [i, v] of wait) if (part[i]) put(i, v); else wait.delete(i);
  async function load() {
    lastLoad = Date.now(); const m = await store.loadMan(); TILES.forEach((t, k) => take(k, m.tiles[t] || ".".repeat(N))); people = m.people; loaded = true; sub();
  }
  const keep = () => E.jset("christmast2026-strokes", [...(sending || []), ...wait].slice(-9000));
  async function send() {
    if (sending || !wait.size || shut()) return; lastSend = Date.now(); sending = new Map(wait); wait.clear(); keep();
    try {
      for (let t = 0; t < 3; t++) { const mine = [...sending].filter(([i]) => (i / N | 0) === t); if (!mine.length) continue; const d = await store.saveMan(TILES[t], N, mine.map(([i, v]) => [i - t * N, v ? CH[v - 1] : "."])); for (const [i] of mine) sending.delete(i); take(t, d); }
      if (!E.jget("christmast2026-painter", 0)) { await store.joinMan(); E.jset("christmast2026-painter", 1); people++; sub(); }
      sending = null; back = 6000;
    } catch (e) {
      for (const [i, v] of sending) if (!wait.has(i)) wait.set(i, v); sending = null; back = Math.min(60000, back * 2); console.warn("snowman", e.code || e);
      if (back === 24000 && nav.at() === -1) E.toast("Nét vẽ chưa gửi được, web sẽ tự gửi lại");
    }
    keep();
  }
  setInterval(() => { if (wait.size && !stroke && Date.now() - lastSend > back) send(); if (nav.at() === -1 && !document.hidden && !shut() && !stroke && Date.now() - lastLoad > 20000) load().catch(() => {}); }, 1000);
  document.addEventListener("visibilitychange", () => { if (document.hidden) { keep(); send(); } });
  function sub() { $("pSub").textContent = shut() ? `${people ? people + " người đã cùng vẽ" : "Đã chốt"}` : `Tô chung tới 0h 25/12${people ? ` · ${people} người vẽ` : ""}`; $("pBar").classList.toggle("shut", shut()); $("pShut").hidden = !shut(); }

  /* ================= MÀN HÌNH ================= */
  const pc = $("pCv"), X = pc.getContext("2d"); let vw = 0, vh = 0, dpr = 1, on = false, raf = 0, bg = null, barH = 190, topH = 74;
  const cam = { x: W / 2, y: H / 2, z: 1 }, want = { x: W / 2, y: H / 2, z: 1 }; let fitZ = 1, sel = 0, gliding = false;
  const FL = Array.from({ length: 34 }, () => ({ x: Math.random(), y: Math.random(), v: .02 + Math.random() * .04, s: 2 + (Math.random() * 3 | 0) }));
  function size() {
    vw = innerWidth; vh = innerHeight; dpr = Math.min(2, devicePixelRatio || 1); pc.width = vw * dpr; pc.height = vh * dpr; barH = $("pBar").offsetHeight || 190; topH = Math.max(66, $("pBack").getBoundingClientRect().height + 30);
    fitZ = Math.min((vw - 12) / W, (vh - barH - topH - 8) / H); bg = night(Math.ceil(vw / 4), Math.ceil(vh / 4)); aim(sel, true);
  }
  function night(w, h, hz = Math.min(h - 6, (vh - barH) / 4 - 9)) {
    const c = mk(w, h), b = c.getContext("2d"), g = b.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#0c1440"); g.addColorStop(.62, "#3a4c96"); g.addColorStop(1, "#7f92d0"); b.fillStyle = g; b.fillRect(0, 0, w, h);
    const q = k => { const v = Math.sin(k * 127.1) * 43758.5; return v - Math.floor(v); }; b.fillStyle = "#fffbe8"; for (let i = 0; i < 70; i++) { b.globalAlpha = .3 + q(i + 300) * .7; b.fillRect(q(i) * w | 0, q(i + 90) * h * .6 | 0, 1, 1); } b.globalAlpha = 1;
    disc(b, w * .84 | 0, h * .2 | 0, 6, "#f3efd6");
    for (let x = 0; x < w; x++) { const y = Math.round(hz + Math.sin(x * .07) * 3 + Math.sin(x * .023) * 4), t = Math.round(hz - 9 - (x * 7 % 11) - Math.sin(x * .05) * 4); b.fillStyle = "#2c3a7a"; b.fillRect(x, t, 1, h); b.fillStyle = "#e4ecf7"; b.fillRect(x, y, 1, h); b.fillStyle = "#fff"; b.fillRect(x, y, 1, 1); }
    return c;
  }
  const mid = () => [vw / 2, topH + (vh - barH - topH) / 2];
  function aim(k, now) { /* glide the camera to one part */
    const [, x, y, w, h] = PARTS[k]; want.z = k ? Math.min((vw - 24) / w, (vh - barH - topH - 20) / h) : fitZ; want.x = x + w / 2; want.y = y + h / 2; if (now || calm) Object.assign(cam, want); else gliding = true;
  }
  const hold = () => { cam.z = clamp(cam.z, fitZ * .8, 22); cam.x = clamp(cam.x, 0, W); cam.y = clamp(cam.y, 0, H); };
  function frame(now) {
    if (!on) return; raf = requestAnimationFrame(frame); const dt = Math.min(.05, (now - (frame.l || now)) / 1000); frame.l = now;
    if (gliding) { const k = 1 - Math.exp(-dt * 9); cam.x += (want.x - cam.x) * k; cam.y += (want.y - cam.y) * k; cam.z += (want.z - cam.z) * k; if (Math.abs(want.z - cam.z) < .01 && Math.abs(want.x - cam.x) + Math.abs(want.y - cam.y) < .1) { Object.assign(cam, want); gliding = false; } }
    if (dirty) { cx.putImageData(img, 0, 0); dirty = false; }
    const [mx, my] = mid(), z = cam.z; X.setTransform(dpr, 0, 0, dpr, 0, 0); X.imageSmoothingEnabled = false; X.globalAlpha = 1; X.drawImage(bg, 0, 0, vw, vh);
    const ox = mx - cam.x * z, oy = my - cam.y * z;
    X.globalAlpha = .25; X.fillStyle = "#1b2a63"; X.beginPath(); X.ellipse(ox + 80 * z, oy + 237 * z, 54 * z, 5 * z, 0, 0, 7); X.fill(); X.globalAlpha = 1;
    X.drawImage(cv, ox, oy, W * z, H * z);
    if (sel && !shut()) { X.globalAlpha = .5; X.drawImage(dim[sel] || (dim[sel] = veil(sel)), ox, oy, W * z, H * z); X.globalAlpha = 1; }
    X.fillStyle = "#fff"; for (const f of FL) { f.y = (f.y + f.v * dt) % 1; X.globalAlpha = .75; X.fillRect((f.x * vw + Math.sin(now * .0006 + f.s * 9) * 14) | 0, f.y * (vh - barH) | 0, f.s, f.s); } X.globalAlpha = 1;
  }
  const dim = {}; /* everything outside the chosen part is dimmed */
  function veil(k) { const c = mk(W, H), q = c.getContext("2d"), d = q.createImageData(W, H); for (let i = 0; i < W * H; i++) if (part[i] && part[i] !== k) { d.data[i * 4] = 19; d.data[i * 4 + 1] = 29; d.data[i * 4 + 2] = 73; d.data[i * 4 + 3] = 255; } q.putImageData(d, 0, 0); return c; }
  const cell = e => { const [mx, my] = mid(); return [(e.clientX - mx) / cam.z + cam.x, (e.clientY - my) / cam.z + cam.y]; };

  /* ================= VẼ ================= */
  let tool = "brush", color = 1, sz = 1, stroke = null; const RAD = [.5, 2, 4.4], undo = [];
  const can = i => part[i] && (!sel || part[i] === sel);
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
    if (pts.size > 2 || shut()) return; if (!loaded) { E.toast("Đang tải người tuyết, chờ chút nhé"); return; }
    if (e.button > 0) return; t0 = e.timeStamp; stroke = new Map(); last = cell(e); if (tool === "fill") { fill(...last); if (stroke.size) chime([659, 880]); } else dab(...last);
  });
  pc.addEventListener("pointermove", e => {
    if (!pts.has(e.pointerId)) return; const was = pts.get(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pinch && pts.size >= 2) {
      const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2, [mx, my] = mid(), z0 = cam.z;
      const gx = (pinch.x - mx) / z0 + cam.x, gy = (pinch.y - my) / z0 + cam.y; cam.z = clamp(z0 * d / Math.max(20, pinch.d), fitZ * .8, 22); cam.x = gx - (x - mx) / cam.z; cam.y = gy - (y - my) / cam.z; hold(); pinch = { d, x, y }; return;
    }
    if (shut() && pts.size === 1 && !pinch) { cam.x -= (e.clientX - was[0]) / cam.z; cam.y -= (e.clientY - was[1]) / cam.z; hold(); return; }
    if (!stroke || tool === "fill") return;
    for (const q of e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]) { const p = cell(q), n = Math.max(1, Math.ceil(Math.hypot(p[0] - last[0], p[1] - last[1]) / Math.max(.5, RAD[sz] * .6))); for (let k = 1; k <= n; k++) dab(last[0] + (p[0] - last[0]) * k / n, last[1] + (p[1] - last[1]) * k / n); last = p; }
  });
  const lift = e => { if (!pts.delete(e.pointerId)) return; if (pts.size < 2 && pinch) { if (!pts.size) pinch = null; return; } if (e.type === "pointercancel") cancel(); else done(); };
  pc.addEventListener("pointerup", lift); pc.addEventListener("pointercancel", lift);
  pc.addEventListener("wheel", e => { e.preventDefault(); const p = cell(e), [mx, my] = mid(); gliding = false; cam.z = clamp(cam.z * Math.exp(-e.deltaY * .0016), fitZ * .8, 22); cam.x = p[0] - (e.clientX - mx) / cam.z; cam.y = p[1] - (e.clientY - my) / cam.z; hold(); }, { passive: false });

  /* ================= THANH DỤNG CỤ ================= */
  $("pParts").innerHTML = PARTS.map((p, k) => `<button type="button" data-k="${k}">${p[0]}</button>`).join("");
  $("pPal").innerHTML = PAL.map((c, k) => `<button type="button" data-c="${k + 1}" style="--k:${c}" aria-label="${NAMES[k]}"></button>`).join("");
  function paintTools() {
    document.querySelectorAll("#pParts button").forEach(b => b.setAttribute("aria-pressed", +b.dataset.k === sel)); document.querySelectorAll("#pTools [data-t]").forEach(b => b.setAttribute("aria-pressed", b.dataset.t === tool));
    document.querySelectorAll("#pPal button").forEach(b => b.setAttribute("aria-pressed", +b.dataset.c === color)); const i = $("pSize").querySelector("i"); i.style.width = i.style.height = [5, 10, 17][sz] + "px"; $("pUndo").disabled = !undo.length;
  }
  $("pParts").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; sel = +b.dataset.k; aim(sel); paintTools(); b.scrollIntoView({ inline: "center", block: "nearest", behavior: calm ? "auto" : "smooth" }); });
  $("pTools").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.t) tool = b.dataset.t; else if (b.id === "pSize") sz = (sz + 1) % 3; else { const u = undo.pop(); if (u) for (const [i, o, v] of u) if (art[i] === v) { put(i, o); wait.set(i, o); } keep(); } paintTools(); });
  $("pPal").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; color = +b.dataset.c; if (tool === "erase") tool = "brush"; paintTools(); });
  paintTools(); sub();

  /* ================= LƯU HÌNH ================= */
  function picture(w = 1080, h = 1920) {
    if (dirty) { cx.putImageData(img, 0, 0); dirty = false; } const n = night(w / 6 | 0, h / 6 | 0, h / 6 * .835);
    const c = mk(w, h), x = c.getContext("2d"), z = Math.floor(Math.min(w * .93 / W, h * .72 / H) * 2) / 2; x.imageSmoothingEnabled = false; x.drawImage(n, 0, 0, w, h);
    const oy = h * .87 - H * z; x.globalAlpha = .25; x.fillStyle = "#1b2a63"; x.beginPath(); x.ellipse(w / 2, oy + 237 * z, 54 * z, 5 * z, 0, 0, 7); x.fill(); x.globalAlpha = 1; x.drawImage(cv, (w - W * z) / 2, oy, W * z, H * z);
    x.textAlign = "center"; x.textBaseline = "top"; const T = (t, y, s, k, q) => { x.font = `${s}px "VT323", monospace`; if (q) { x.fillStyle = q; x.fillText(t, w / 2 + s / 13, y + s / 13); } x.fillStyle = k; x.fillText(t, w / 2, y); };
    const u = Math.min(w / 1080, h / 1650), y0 = h * .03; T("CHRISTMAST2026", y0, 84 * u | 0, "#ffe9a6", "#c8323c"); T("Người tuyết của chúng ta", y0 + 82 * u, 58 * u | 0, "#ffffff", "#2f4f9a"); T(people > 1 ? `${people} người đã cùng vẽ` : "Cùng nhau vẽ", h * .92, 54 * u | 0, "#a8222c"); return c;
  }
  $("pSave").addEventListener("click", async () => { const b = $("pSave"); b.disabled = true; try { if (!loaded) await load(); await document.fonts.load('60px "VT323"', "Người tuyết").catch(() => {}); await E.showImage(picture(), "Christmast2026-nguoi-tuyet", "Người tuyết Christmast2026"); } catch (e) { E.toast("Chưa tạo được hình, thử lại nhé"); } b.disabled = false; });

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
    pc.style.transform = seen && b < 1 ? `scale(${1.5 - ease(b) * .5})` : ""; $("pBar").style.transform = seen && b < 1 ? `translateY(${(1 - ease(clamp(b * 1.6 - .6, 0, 1))) * 100}%)` : ""; $("pTop").style.opacity = $("pBack").style.opacity = $("pSave").style.opacity = b < 1 ? b * b : "";
  }
  function enter() { on = true; sel = 0; paintTools(); sub(); size(); frame.l = 0; raf = requestAnimationFrame(frame); if (!loaded || Date.now() - lastLoad > 8000) load().catch(e => { console.warn("snowman", e.code || e); E.toast("Chưa tải được người tuyết"); }); }
  function leave() { on = false; cancelAnimationFrame(raf); cancel(); pts.clear(); pinch = null; send(); }
  let rz = 0; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { if (on) size(); }, 200); });
  $("pGo").addEventListener("click", () => { if (!E.busy()) nav.go(-1); }); $("pBack").addEventListener("click", () => nav.go(0));
  if (!E.jget("christmast2026-paint", 0)) $("pGo").classList.add("new");
  E.HOME.snowman = async () => { if (!loaded || !shut()) await load(); return { url: picture(900, 1350).toDataURL("image/jpeg", .9), people, painted: art.some(v => v) }; };
  window.__man = { art, part, wait, cam, send, load, get loaded() { return loaded; }, get sending() { return sending; } };
  return { trans, el: $("paint"), entered() { $("pGo").classList.remove("new"); E.jset("christmast2026-paint", 1); } };
}
