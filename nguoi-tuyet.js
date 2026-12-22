/* Người tuyết khổng lồ: vuốt sang trái từ cây thông, mọi người cùng tô chung một người tuyết.
   Tranh là lưới 800 x 480 ô: người tuyết ở giữa, sau lưng là tấm bảng trắng lớn, xung quanh là trời, trăng, mây, cây, nhà, cỏ và mặt tuyết. Chỗ nào cũng tô được.
   Tranh chia thành các mảnh (RECTS) trong Firestore "snowman". Mỗi máy gộp nét vẽ rồi gửi 6 giây một lần để tiết kiệm lượt ghi. */
const W = 800, H = 480, SX = 320, SY = 160, MW = 160, MH = 240; /* SX, SY: góc trên trái của người tuyết */
const RECTS = []; /* [tên, x, y, rộng, cao]; đổi kích thước thì sửa cả Rules */
"abc def ghi".split(" ").forEach((g, k) => [...g].forEach((t, y) => RECTS.push([t, [320, 160, 480][k], 160 + y * 80, 160, 80])));
[..."jklmn"].forEach((t, k) => RECTS.push([t, k * 160, 0, 160, 160]));
[..."opqr"].forEach((t, k) => RECTS.push([t, k < 2 ? 0 : 640, 160 + k % 2 * 120, 160, 120]));
[..."stuv"].forEach((t, k) => RECTS.push([t, k * 200, 400, 200, 80]));
const SIZE = RECTS.map(q => q[3] * q[4]), OWN = new Uint8Array(W * H); RECTS.forEach(([, x, y, w, h], t) => { for (let j = 0; j < h; j++) OWN.fill(t, (y + j) * W + x, (y + j) * W + x + w); });
const cellAt = (t, j) => { const q = RECTS[t]; return (q[2] + (j / q[3] | 0)) * W + q[1] + j % q[3]; }, tileOf = i => { const t = OWN[i], q = RECTS[t]; return [t, ((i / W | 0) - q[2]) * q[3] + i % W - q[1]]; };
const PAL = ["#e5323e", "#ff8a2b", "#ffc928", "#fff29a", "#8fdc4a", "#1f8f4a", "#37c9c0", "#4aa3ff", "#2447b8", "#8a4be0", "#ff6fc0", "#ffc9a3", "#8a5426", "#8e98a8", "#23232d", "#ffffff"];
const NAMES = ["Đỏ", "Cam", "Vàng", "Vàng nhạt", "Xanh non", "Xanh lá", "Xanh ngọc", "Xanh dương", "Xanh đậm", "Tím", "Hồng", "Da", "Nâu", "Xám", "Đen", "Trắng"];
const CH = "abcdefghijklmnop", rgb = PAL.map(c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)));

/* ---- mỗi ô: thuộc phần nào (part), vùng nào khi đổ màu (zone), màu lúc chưa tô (base), sáng tối (lum) ---- */
const part = new Uint8Array(W * H), zone = new Uint8Array(W * H), base = new Uint32Array(W * H), lum = new Float32Array(W * H).fill(1);
const BOARD = 8, SKY = 9, THING = 10, LAND = 11, GROUP = { 8: "Bảng", 9: "Trời", 10: "Cây, nhà, đồ vật", 11: "Mặt đất" }; /* 1 đến 7 là các phần của người tuyết */
const at = (n, x, y, w, h, p) => [n, x + SX, y + SY, w, h, p];
const PARTS = [at("Người tuyết", 0, 0, MW, MH, 0), at("Mũ", 34, 0, 92, 56, 1), at("Mặt", 42, 38, 76, 66, 2), at("Khăn", 34, 88, 92, 66, 3), at("Thân", 30, 88, 100, 84, 4), at("Bụng", 14, 112, 132, 128, 5), at("Tay trái", 6, 58, 52, 66, 6), at("Tay phải", 102, 58, 52, 66, 7),
  ["Cả bảng", 112, 86, 576, 300, BOARD], ["Bảng trái", 112, 92, 260, 284, BOARD], ["Bảng phải", 428, 92, 260, 284, BOARD], ["Toàn cảnh", 0, 0, W, H, 0], ["Trời", 230, 0, 340, 150, SKY], ["Bên trái", 0, 170, 200, 260, 0], ["Bên phải", 600, 170, 200, 260, 0], ["Mặt đất", 230, 372, 340, 108, LAND]];
const ORDER = [0, 11, 8, 9, 10, 12, 13, 14, 15, 1, 2, 3, 4, 5, 6, 7], pid = k => PARTS[k][5];

/* ---- khung cảnh ---- */
(() => {
  const S = (x, y, p, z, c, l = 1) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; part[i] = p; zone[i] = z; base[i] = c; lum[i] = l; };
  const R = (x, y, w, h, p, z, c, l = 1) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) S(x + i, y + j, p, z, c, typeof l === "function" ? l(i / w, j / h) : l); };
  const O = (cx, cy, rx, ry, p, z, c, l = 1) => { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x / rx) ** 2 + (y / ry) ** 2 <= 1) S(cx + x, cy + y, p, z, c, typeof l === "function" ? l(x / rx, y / ry) : l); };
  const q = k => { const v = Math.sin(k * 127.1) * 43758.5; return v - Math.floor(v); }, sin = Math.sin;
  /* trời: 5 dải lượn sóng, mỗi dải một vùng tô */
  const SKYC = [0x0d1644, 0x18235c, 0x263574, 0x374a90, 0x5367ae];
  for (let x = 0; x < W; x++) for (let y = 0; y < 400; y++) { const v = y + sin(x * .016) * 13 + sin(x * .041 + 2) * 6, b = v < 62 ? 0 : v < 124 ? 1 : v < 196 ? 2 : v < 270 ? 3 : 4; S(x, y, SKY, 1 + b, SKYC[b]); }
  for (let k = 0; k < 190; k++) { const x = q(k) * W | 0, y = q(k + 400) * 300 | 0, i = y * W + x; base[i] = 0xfffbe8; if (k % 6 === 0) for (const d of [1, -1, W, -W]) if (base[i + d] !== undefined && i % W > 1 && i % W < W - 2) base[i + d] = 0xaab6e6; }
  O(664, 46, 25, 25, SKY, 6, 0xf6f0d2, (x, y) => 1 - Math.max(0, x * .5 + y * .6) * .14); for (const [x, y, a] of [[656, 38, 5], [672, 52, 4], [662, 60, 3]]) O(x, y, a, a, SKY, 7, 0xe2d9b0);
  let z = 8; for (const [x, y, k] of [[92, 58, 1.1], [286, 34, 1], [470, 62, .8], [560, 26, .7], [742, 118, .9], [36, 140, .8]]) { for (const [dx, dy, a, b] of [[-24, 4, 18, 10], [0, -4, 22, 16], [24, 3, 19, 11], [0, 8, 42, 7]]) O(x + dx * k, y + dy * k, a * k | 0, b * k | 0, SKY, z, 0xc9d3f2, (u, v) => 1 - Math.max(0, v) * .12); z++; }
  /* núi, rừng xa, đồi tuyết */
  for (let x = 0; x < W; x++) { const m = 268 + Math.abs(((x + 40) % 190) - 95) * .62 + sin(x * .11) * 3; for (let y = m | 0; y < 400; y++) S(x, y, LAND, 1 + ((x + 40) / 190 | 0), y < m + 20 + sin(x * .5) * 6 ? 0xb9c6ea : 0x5a6cab); }
  for (let x = 0; x < W; x++) { const t = 344 - (x * 7 % 11) - sin(x * .05) * 6 - (x % 14 < 7 ? x % 14 : 14 - x % 14) * 2.4; for (let y = t | 0; y < 400; y++) S(x, y, THING, 1, 0x2a3a78); }
  for (let x = 0; x < W; x++) { const a = 372 + sin(x * .021) * 7 + sin(x * .009 + 1) * 6, b = 392 + sin(x * .017 + 2) * 5; for (let y = a | 0; y < H; y++) S(x, y, LAND, y < b ? 10 : y < b + 42 + sin(x * .03) * 6 ? 11 : 12, y < b ? 0xc3d0ec : y < b + 42 + sin(x * .03) * 6 ? 0xe4ecf7 : 0xd3deF1); }
  /* cây thông: mỗi tầng lá một vùng tô */
  const pine = (cx, by, h, z0, dark) => {
    const n = 5, hw = h * .27; R(cx - h * .035, by - h * .1, h * .07, h * .1, THING, z0 + n, 0x6b4020, a => 1.05 - a * .3);
    for (let t = n - 1; t >= 0; t--) { const y0 = by - h + h * .9 * t / n * .92, th = h * .9 / n * 1.55, w1 = hw * (.36 + .64 * (t + 1) / n); for (let y = 0; y < th; y++) { const w = w1 * (y / th) ** .85; for (let x = -w; x <= w; x++) { const tip = y > th - 4 && ((x + 400) % 7 | 0) < 3; if (tip && y > th - 2) continue; S(cx + x, y0 + y, THING, z0 + t, Math.abs(x) > w - 2.5 && y > th * .45 || y < 5 && !t ? 0xeef4ff : dark ? 0x1d5a41 : 0x2a7a50, 1.06 - Math.max(0, x / (w + 1)) * .22); } } }
  };
  pine(92, 396, 150, 20, 1); pine(44, 404, 214, 26); pine(786, 392, 170, 32, 1); pine(690, 392, 128, 38, 1);
  /* nhà gỗ bên phải */
  R(706, 318, 78, 82, THING, 44, 0x9a5a34, (a, b) => 1.05 - a * .18 - (b * 82 % 8 < 1 ? .14 : 0)); R(760, 262, 12, 30, THING, 45, 0xa8474a, (a, b) => b * 30 % 6 < 1 ? .85 : 1); R(757, 258, 18, 5, THING, 46, 0xf4f8ff);
  for (let y = 0; y < 46; y++) { const w = 10 + y * .92; for (let x = -w; x <= w; x++) S(745 + x, 274 + y, THING, y < 13 + sin(x * .4) * 3 ? 47 : 48, y < 13 + sin(x * .4) * 3 ? 0xf4f8ff : 0xb23a3f, 1.03 - (x + w) / w * .06); }
  R(737, 358, 20, 42, THING, 49, 0x5d3419); O(753, 380, 1, 1, THING, 50, 0xffd84d); for (const x of [713, 763]) { R(x, 340, 16, 18, THING, 51, 0xf4f8ff); R(x + 2, 342, 12, 14, THING, 52, 0xffd86b); R(x + 7, 342, 2, 14, THING, 51, 0xf4f8ff); R(x + 2, 348, 12, 2, THING, 51, 0xf4f8ff); }
  O(747, 350, 6, 6, THING, 53, 0x2f8f55); O(747, 350, 3, 3, THING, 49, 0x5d3419);
  for (const [x, y, a] of [[768, 250, 5], [774, 240, 7], [768, 226, 9]]) O(x, y, a, a - 1, SKY, 14, 0xc9d3f2);
  /* tấm bảng lớn khung gỗ */
  for (const x of [138, 236, 556, 654]) { R(x, 366, 9, 32, THING, 60, 0x6b4020, a => 1.1 - a * .4); R(x - 6, 394, 21, 5, THING, 61, 0x5a3418); }
  R(116, 90, 568, 280, THING, 62, 0x8a5426, (a, b) => 1.12 - b * .3 - (b * 280 % 3 < 1 ? .06 : 0)); R(121, 95, 558, 270, BOARD, 1, 0xffffff, .985);
  /* bụi cây, quà, đá, cỏ, đường mòn trên mặt tuyết */
  for (let y = 402; y < H; y++) { const c = 746 - (y - 402) * 1.5 + sin(y * .09) * 7, w = 9 + (y - 402) * .2; for (let x = -w; x <= w; x++) S(c + x, y, LAND, 13, 0xb9c4dc); }
  O(212, 458, 62, 13, LAND, 14, 0x9fd0ee, (x, y) => 1.03 - Math.max(0, y) * .1); R(180, 455, 26, 2, LAND, 14, 0xe9f7ff); R(214, 461, 34, 2, LAND, 14, 0xe9f7ff);
  z = 70; for (const [x, y, k] of [[150, 424, 1], [300, 426, .8], [574, 428, 1.1], [500, 468, .9], [22, 440, 1.1]]) { for (const [dx, dy, a] of [[-13, 0, 11], [12, 1, 12], [0, -6, 14]]) O(x + dx * k, y + dy * k, a * k | 0, a * k * .85 | 0, THING, z, 0x2f8250, (u, v) => 1.05 - Math.max(0, v + u * .4) * .2); O(x, y - 15 * k, 12 * k | 0, 5 * k | 0, THING, z + 1, 0xf6faff); for (const [dx, dy] of [[-10, 0], [6, 3], [14, -3], [-1, -5]]) O(x + dx * k, y + dy * k, 1, 1, THING, z + 2, 0xe5323e); z += 3; }
  for (const [x, y, w, h, c, d] of [[616, 408, 30, 26, 0xd23f88, 0xffd84d], [640, 420, 24, 20, 0x2f6fd0, 0xf4f8ff], [262, 412, 24, 22, 0xc8323c, 0xffd84d]]) { R(x, y, w, h, THING, z, c, a => 1.04 - a * .16); R(x + w / 2 - 2, y, 5, h, THING, z + 1, d); R(x - 2, y - 4, w + 4, 6, THING, z + 2, c, a => 1.1 - a * .16); O(x + w / 2 - 5, y - 8, 5, 4, THING, z + 1, d); O(x + w / 2 + 6, y - 8, 5, 4, THING, z + 1, d); z += 3; }
  for (const [x, y, a] of [[336, 462, 12], [354, 466, 8], [96, 470, 10]]) { O(x, y, a, a * .62 | 0, THING, z, 0x7d879d, (u, v) => 1.05 - Math.max(0, v) * .25); O(x - 1, y - a * .4, a * .7 | 0, a * .25 | 0, THING, z + 1, 0xf6faff); z += 2; }
  for (let k = 0; k < 46; k++) { const x = 14 + q(k + 40) * 772, y = 412 + q(k + 90) * 62; if (part[(y | 0) * W + (x | 0)] !== LAND || zone[(y | 0) * W + (x | 0)] > 12) continue; const n = 4 + (q(k + 7) * 4 | 0); for (let b = 0; b < n; b++) { const h = 7 + q(k * 9 + b) * 9, l = (b - n / 2) * .32; for (let j = 0; j < h; j++) { S(x + b * 3 + l * j, y - j, THING, z, k % 3 ? 0x4c9a4f : 0x7f8f4a); if (j < h * .6) S(x + b * 3 + 1 + l * j, y - j, THING, z, k % 3 ? 0x3f8646 : 0x6d7c3f); } } z = z < 250 ? z + 1 : 200; }
  O(SX + 80, SY + 236, 66, 6, LAND, 11, 0xe4ecf7, .84);
})();

/* ---- người tuyết trắng, có viền nổi mờ để thấy mắt, mũi, khăn, nút áo ---- */
(() => {
  const set = (x, y, p, c, l = 1) => { x = (x | 0) + SX; y = (y | 0) + SY; const i = y * W + x; part[i] = p; zone[i] = c; base[i] = 0xf7fbff; lum[i] = l; };
  const ball = (cx, cy, r, p) => { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = (x * x + y * y) / (r * r); if (d > 1) continue; const l = 1.02 - Math.max(0, (x * .55 + y * .75) / r) * .2 - Math.max(0, d - .82) * .55; set(cx + x, cy + y, p, 1, Math.min(1, l)); } };
  const rect = (x, y, w, h, p, c, l = 1) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, p, c, typeof l === "function" ? l(i / w, j / h) : l); };
  const line = (x0, y0, x1, y1, t, p) => { const n = Math.hypot(x1 - x0, y1 - y0) * 2 | 0; for (let k = 0; k <= n; k++) { const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n; for (let j = 0; j < t; j++) for (let i = 0; i < t; i++) set(x + i - t / 2, y + j - t / 2, p, 2, .97 - j / t * .14); } };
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
  const plain = i => part[i] === SKY && zone[i] < 6, e = []; /* viền giữa hai vùng; các dải trời thì không viền */
  for (let i = W; i < W * H; i++) { if (!(i % W)) continue; for (const n of [i - 1, i - W]) if ((part[n] !== part[i] || zone[n] !== zone[i]) && !(plain(n) && plain(i))) { e.push(i); break; } }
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
#pTop::before{content:"";position:absolute;z-index:-1;left:6px;top:calc(env(safe-area-inset-top) + 8px);bottom:-6px;width:clamp(160px,49vw,280px);background:rgba(19,29,73,.72)}
#pTop p{white-space:pre-line;margin:4px 0 0;font-size:18px;line-height:1.05;color:#ffe9a6;text-shadow:2px 2px 0 #1b2a63}
#pBack{position:absolute;right:14px;top:calc(env(safe-area-inset-top) + 16px);padding-left:10px;padding-right:10px}
#pBar{transform:translateY(105%);visibility:hidden;transition:transform .32s cubic-bezier(.2,.75,.25,1),visibility 0s .32s;position:absolute;left:0;right:0;bottom:0;padding:9px 10px calc(env(safe-area-inset-bottom) + 10px);background:#f3e6c4;box-shadow:0 -4px 0 #4a2c14;touch-action:manipulation}
#pBar.up{transform:none;transition-delay:0s}
#paint.see #pBar.up{visibility:visible} /* chỉ hiện khi đang ở màn hình người tuyết */
#pView{position:absolute;left:0;right:0;bottom:calc(env(safe-area-inset-bottom) + 18px);display:flex;flex-wrap:wrap;justify-content:center;gap:10px;pointer-events:none}
#pView .btn{pointer-events:auto;padding-left:13px;padding-right:13px}
#pDone,#pWipeB{position:absolute;left:14px;padding-left:10px;padding-right:10px}
#pDone{top:calc(env(safe-area-inset-top) + 16px)}
#pHist{position:absolute;left:14px;top:calc(env(safe-area-inset-top) + 152px);padding-left:10px;padding-right:10px}
#pOld{position:absolute;inset:0;z-index:6;background:#0d1644;color:#ffe9a6;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:20px;text-align:center}
#pOld h2{margin:0;font-weight:400;font-size:32px}#pOld p{margin:0;font-size:24px;color:#fff}
#pOld canvas{width:min(94vw,800px);height:auto;max-height:52vh;object-fit:contain;image-rendering:pixelated;box-shadow:0 0 0 4px #f3e6c4}
#pOld input{width:min(84vw,520px);height:36px;accent-color:#ffd84d}#pOld div{display:flex;gap:12px}
#pWipeB{top:calc(env(safe-area-inset-top) + 92px);background:#c8323c;color:#fff8e2}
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
  <div id="pView"><button class="btn ghost" id="pSave" type="button">Lưu hình</button><button class="btn ghost" id="pFar" type="button">Toàn cảnh</button><button class="btn" id="pDraw" type="button">✎ Vẽ</button></div><button class="btn sm" id="pBack" type="button" aria-label="Về cây thông">Cây ▶</button>
  <div id="pBar"><div id="pParts" role="group" aria-label="Chọn phần để tô"></div>
    <div id="pTools" role="group" aria-label="Dụng cụ"><button type="button" data-t="brush">Cọ</button><button type="button" id="pSize" aria-label="Cỡ cọ">Cỡ<i></i></button><button type="button" data-t="fill">Đổ màu</button><button type="button" data-t="erase">Tẩy</button><button type="button" id="pUndo" aria-label="Hoàn tác">↶</button></div>
    <div id="pPal" role="group" aria-label="Màu"></div><div id="pShut" hidden>★ Người tuyết đã chốt lúc 0h ngày 25/12 ★<br>Cảm ơn mọi người! Bấm Lưu hình để giữ làm kỷ niệm.</div></div>
</section><div id="pWipe" aria-hidden="true"></div>`;
  while (box.firstChild) document.body.appendChild(box.firstChild);
  $("paint").insertAdjacentHTML("beforeend", `<button class="btn sm" id="pHist" type="button" hidden>Tranh cũ</button>
<div id="pOld" role="dialog" aria-label="Khôi phục tranh cũ" hidden><h2>Khôi phục tranh</h2><canvas id="pOldC" width="${W}" height="${H}"></canvas><p id="pOldT"></p><input id="pOldR" type="range" min="0" value="0" aria-label="Chọn thời điểm"><div><button class="btn sm ghost" id="pOldA" type="button" aria-label="Tấm trước">◀</button><button class="btn sm ghost" id="pOldB" type="button" aria-label="Tấm sau">▶</button></div><button class="btn" id="pOldGo" type="button">Trả tranh về lúc này</button><button class="btn sm ghost" id="pOldX" type="button">Đóng</button></div>`);

  /* ================= DỮ LIỆU ================= */
  const art = new Uint8Array(W * H); /* 0 = chưa tô, 1..16 = màu */
  const wait = new Map(E.jget("christmast2026-strokes3", [])); let sending = null, people = 0, joined = false, loaded = false, lastLoad = 0, pollT = 0, back = 6000, lastSend = 0;
  const cv = mk(W, H), cx = cv.getContext("2d"), img = cx.createImageData(W, H), px = img.data; let dx0 = 0, dy0 = 0, dx1 = W - 1, dy1 = H - 1, dirty = true;
  const flush = () => { if (!dirty) return; cx.putImageData(img, 0, 0, dx0, dy0, dx1 - dx0 + 1, dy1 - dy0 + 1); dirty = false; dx0 = W; dy0 = H; dx1 = dy1 = -1; }; /* chỉ vẽ lại vùng vừa đổi */
  const tone = i => dye(px, i, art[i]);
  function dye(px, i, a) { /* tô một ô vào ảnh: a = 0 là màu gốc của cảnh */
    const o = i * 4, l = lum[i]; let r, g, b;
    if (a) [r, g, b] = rgb[a - 1]; else { const c = base[i]; r = c >> 16; g = c >> 8 & 255; b = c & 255; }
    const k = l; px[o] = Math.min(255, r * k); px[o + 1] = Math.min(255, g * k); px[o + 2] = Math.min(255, b * Math.min(1.2, k + (k < 1 ? .05 : 0))); px[o + 3] = 255;
  }
  const put = (i, v) => { if (art[i] !== v) { art[i] = v; tone(i); const x = i % W, y = i / W | 0; if (x < dx0) dx0 = x; if (x > dx1) dx1 = x; if (y < dy0) dy0 = y; if (y > dy1) dy1 = y; dirty = true; } };
  for (let i = 0; i < W * H; i++) tone(i);
  const take = (t, d) => { if (typeof d !== "string" || d.length !== SIZE[t]) return; for (let j = 0; j < SIZE[t]; j++) { const i = cellAt(t, j); const v = wait.has(i) ? wait.get(i) : sending && sending.has(i) ? sending.get(i) : CH.indexOf(d[j]) + 1; put(i, v); } };
  for (const [i, v] of wait) put(i, v);
  let seenTs = 0;
  async function load(full) {
    lastLoad = Date.now(); const all = full || !loaded, m = await store.loadMan(all ? 0 : seenTs); RECTS.forEach(([t], k) => { if (m.tiles[t] || all) take(k, m.tiles[t] || ".".repeat(SIZE[k])); }); /* lần sau chỉ tải mảnh vừa đổi, đỡ tốn lượt đọc */
    seenTs = Math.max(seenTs, m.ts || 0); if (all) { people = m.people; joined = m.mine; } loaded = true; sub(); snap();
  }
  /* timelapse: cứ 30 phút, máy đầu tiên thấy tranh có thay đổi thì chụp lại cả bức (nén) vào Firestore "snaps". Recap ghép các tấm này thành phim */
  const SLOT = 18e5; let ownTs = 0;
  const pack = () => { let o = ""; for (let i = 0; i < art.length;) { const v = art[i]; let n = 1; while (i + n < art.length && art[i + n] === v) n++; o += (v ? CH[v - 1] : ".") + (n > 1 ? n : ""); i += n; } return o; };
  const unpack = d => { const a = new Uint8Array(W * H); let i = 0; for (const m of d.matchAll(/([.a-p])(\d*)/g)) { const n = +m[2] || 1, v = CH.indexOf(m[1]) + 1; if (v) a.fill(v, i, i + n); i += n; } return a; };
  function snap() {
    const slot = Math.floor(Date.now() / SLOT); if (shut() || !loaded || E.jget("christmast2026-snap", 0) === slot || Math.max(seenTs, ownTs) < (slot - 1) * SLOT) return;
    E.jset("christmast2026-snap", slot); const d = pack(); if (d.length > 6e5) return;
    store.saveSnap(String(slot), d).catch(e => { if (e.code !== "permission-denied") { E.jset("christmast2026-snap", 0); console.warn("snap", e.code || e); } }); /* đã có máy khác chụp thì thôi */
  }
  const keep = () => E.jset("christmast2026-strokes3", [...(sending || []), ...wait].slice(-40000));
  async function send(force) {
    if (sending || !wait.size || shut() && force !== true) return false; lastSend = Date.now(); sending = new Map(wait); wait.clear(); keep();
    try {
      const by = RECTS.map(() => []); for (const [i, v] of sending) { const [t, j] = tileOf(i); by[t].push([j, v ? CH[v - 1] : "."]); }
      for (let t = 0; t < by.length; t++) { if (!by[t].length) continue; const d = await store.saveMan(RECTS[t][0], SIZE[t], by[t]); for (const [j] of by[t]) sending.delete(cellAt(t, j)); take(t, d); }
      if (!joined && force !== true) { await store.joinMan(); joined = true; people++; sub(); }
      sending = null; back = 6000; keep(); ownTs = Date.now(); snap(); return true;
    } catch (e) {
      for (const [i, v] of sending) if (!wait.has(i)) wait.set(i, v); sending = null; back = Math.min(60000, back * 2); console.warn("snowman", e.code || e);
      if (back === 24000 && nav.at() === -1) E.toast("Nét vẽ chưa gửi được, web sẽ tự gửi lại");
    }
    keep(); return false;
  }
  let wasShut = shut();
  setInterval(() => { if (!wasShut && shut()) { wasShut = true; if (edit) { done(); setEdit(false); } sub(); if (on) { room(); aim(far ? 11 : 0); E.toast("Người tuyết đã chốt! Cảm ơn mọi người"); setTimeout(() => load(true).catch(() => {}), 2500); } } /* đúng giờ khoá thì đổi sang màn hình đã chốt và tải bản cuối */ if (wait.size && !stroke && Date.now() - lastSend > (CLOSE - Date.now() < 1e4 ? Math.min(back, 1200) : back)) send(); /* 10 giây cuối gửi dồn dập để không mất nét */ if (nav.at() === -1 && !document.hidden && !shut() && !stroke && Date.now() - lastLoad > 20000) load().catch(() => {}); }, 1000);
  document.addEventListener("visibilitychange", () => { if (document.hidden) { keep(); send(); } });
  function sub() { $("pSub").textContent = shut() ? `${people ? people + " người đã cùng vẽ" : "Đã chốt"}` : `Tô tới 0h 25/12${people ? `\n${people} người vẽ` : ""}`; $("pBar").classList.toggle("shut", shut()); $("pShut").hidden = !shut(); chrome(); }

  /* ================= MÀN HÌNH ================= */
  const pc = $("pCv"), X = pc.getContext("2d"); let vw = 0, vh = 0, dpr = 1, on = false, raf = 0, barH = 60, topH = 60, mb = 60, mt = 60, fitT = 60, far = false, edit = false, rate = 9;
  const cam = { x: SX + 80, y: SY + 120, z: 1 }, want = { x: SX + 80, y: SY + 120, z: 1 }; let fitZ = 1, sel = 0, gliding = false;
  const FL = Array.from({ length: 34 }, () => ({ x: Math.random(), y: Math.random(), v: .02 + Math.random() * .04, s: 2 + (Math.random() * 3 | 0) }));
  const VIEWB = 60; /* chừa chỗ cho hai nút khi chỉ ngắm */
  function room() { barH = edit || shut() ? $("pBar").offsetHeight || 190 : VIEWB; topH = edit ? 14 : 60; fitZ = Math.min(vw / (edit ? 144 : 138), (vh - barH - topH - 2) / MH); topH = fitT = vh - barH - 2 - MH * fitZ; /* chân luôn chạm đất */ }
  function size() {
    vw = innerWidth; vh = innerHeight; dpr = Math.min(2, devicePixelRatio || 1); pc.width = vw * dpr; pc.height = vh * dpr; room(); aim(far ? 11 : sel, true);
  }
  function chrome() { const s = shut(); $("pBar").classList.toggle("up", edit || s); $("pDraw").hidden = s; $("pView").hidden = edit; $("pDone").hidden = !edit; $("pTop").hidden = edit; if (s) $("pView").style.bottom = $("pBar").offsetHeight + 16 + "px"; wipeLabel(); }
  function farLabel() { $("pFar").textContent = far ? "Lại gần" : "Toàn cảnh"; }
  $("pFar").addEventListener("click", () => { far = !far; farLabel(); aim(far ? 11 : 0); });
  function setEdit(v) { if (edit === v) return; edit = v; sel = 0; far = false; farLabel(); paintTools(); chrome(); room(); aim(0); if (!v) send(); }
  const mid = () => [vw / 2, mt + (vh - mb - mt) / 2];
  function aim(k, now) { /* glide the camera to one part */
    const [, x, y, w, h] = PARTS[k]; want.z = k === 11 ? Math.min(vw / W, (vh - barH) / H) : k ? Math.max(Math.min((vw - 24) / w, (vh - barH - 34) / h), k === 8 ? 0 : (vh - barH) / H) : fitZ; want.x = x + w / 2; want.y = y + h / 2; topH = k ? 14 : fitT; if (k) inside(want, topH, barH); rate = 9; if (now || calm) { Object.assign(cam, want); mb = barH; mt = topH; gliding = false; } else gliding = true;
  }
  const lowZ = () => Math.min(fitZ * .8, vw / (W + 8));
  function inside(c, t, b) { const hw = vw / 2 / c.z, my = t + (vh - b - t) / 2, up = my / c.z, dn = (vh - b - my) / c.z; c.x = hw * 2 < W ? clamp(c.x, hw, W - hw) : W / 2; c.y = up + dn < H ? clamp(c.y, up, H - dn) : H / 2 + (up - dn) / 2; }
  const hold = () => { cam.z = clamp(cam.z, lowZ(), 22); inside(cam, mt, mb); }; /* không kéo ra ngoài khung cảnh */
  function frame(now) {
    if (!on) return; raf = requestAnimationFrame(frame); const dt = Math.min(.05, (now - (frame.l || now)) / 1000); frame.l = now;
    if (gliding) { const k = 1 - Math.exp(-dt * rate); mb += (barH - mb) * k; mt += (topH - mt) * k; cam.x += (want.x - cam.x) * k; cam.y += (want.y - cam.y) * k; cam.z += (want.z - cam.z) * k; if (Math.abs(want.z - cam.z) < .01 && Math.abs(want.x - cam.x) + Math.abs(want.y - cam.y) < .1) { Object.assign(cam, want); mb = barH; mt = topH; gliding = false; } }
    flush();
    const [mx, my] = mid(), z = cam.z; X.setTransform(dpr, 0, 0, dpr, 0, 0); X.imageSmoothingEnabled = false; X.globalAlpha = 1; const ox = mx - cam.x * z, oy = my - cam.y * z;
    if (ox > 0 || oy > 0 || ox + W * z < vw || oy + H * z < vh) { X.fillStyle = "#0d1644"; X.fillRect(0, 0, vw, vh); X.fillStyle = "#d3def1"; X.fillRect(0, oy + H * z - 1, vw, vh); }
    X.drawImage(cv, ox, oy, W * z, H * z);
    if (pid(sel) && !shut()) { X.globalAlpha = .5; X.drawImage(dim[pid(sel)] || (dim[pid(sel)] = veil(pid(sel))), ox, oy, W * z, H * z); X.globalAlpha = 1; }
    X.fillStyle = "#fff"; for (const f of FL) { f.y = (f.y + f.v * dt) % 1; X.globalAlpha = .75; X.fillRect((f.x * vw + Math.sin(now * .0006 + f.s * 9) * 14) | 0, f.y * (vh - barH) | 0, f.s, f.s); } X.globalAlpha = 1;
  }
  const dim = {}; /* everything outside the chosen part is dimmed */
  function veil(k) { const c = mk(W, H), q = c.getContext("2d"), d = q.createImageData(W, H); for (let i = 0; i < W * H; i++) if (part[i] !== k) { d.data[i * 4] = 19; d.data[i * 4 + 1] = 29; d.data[i * 4 + 2] = 73; d.data[i * 4 + 3] = 255; } q.putImageData(d, 0, 0); return c; }
  const cell = e => { const [mx, my] = mid(); return [(e.clientX - mx) / cam.z + cam.x, (e.clientY - my) / cam.z + cam.y]; };

  /* ================= VẼ ================= */
  let tool = "brush", color = 1, sz = 1, stroke = null; const RAD = [.5, 2, 4.4], undo = [];
  const can = i => !pid(sel) || part[i] === pid(sel);
  function mark(i, v) { if (!can(i) || art[i] === v) return; if (!stroke.has(i)) stroke.set(i, art[i]); put(i, v); }
  function dab(x, y) { const r = RAD[sz], v = tool === "erase" ? 0 : color; for (let j = Math.floor(y - r); j <= y + r; j++) for (let i = Math.floor(x - r); i <= x + r; i++) if (i >= 0 && j >= 0 && i < W && j < H && (sz === 0 ? i === Math.floor(x) && j === Math.floor(y) : (i + .5 - x) ** 2 + (j + .5 - y) ** 2 <= r * r)) mark(j * W + i, v); }
  function fill(x, y) { /* spreads over the touching area of the same colour inside one part */
    x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H) return; const s = y * W + x; if (!can(s)) return; const p = part[s], a = art[s], c0 = zone[s], q = [s]; if (a === color) return; const seen = new Uint8Array(W * H); seen[s] = 1;
    while (q.length) { const i = q.pop(); mark(i, color); const cx0 = i % W; for (const n of [cx0 ? i - 1 : -1, cx0 < W - 1 ? i + 1 : -1, i - W, i + W]) if (n >= 0 && n < W * H && !seen[n] && part[n] === p && art[n] === a && (a || zone[n] === c0)) { seen[n] = 1; q.push(n); } }
  }
  function done() {
    if (!stroke) return; const s = stroke; stroke = null; if (!s.size) return; const ch = [...s].map(([i, o]) => [i, o, art[i]]);
    for (const [i, , v] of ch) wait.set(i, v); undo.push(ch); while (undo.length > 20 || undo.length > 1 && undo.reduce((n, u) => n + u.length, 0) > 300000) undo.shift(); paintTools(); keep();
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
  $("pParts").innerHTML = ORDER.map(k => `<button type="button" data-k="${k}">${PARTS[k][0]}</button>`).join("");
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
  function wipeLabel() { const b = $("pWipeB"); clearTimeout(sure); sure = 0; b.disabled = false; b.hidden = !E.owner(); $("pHist").hidden = !E.owner() || edit; b.textContent = undoWipe ? "↶ Khôi phục" : edit && pid(sel) ? `Xoá nét: ${GROUP[pid(sel)] || PARTS[sel][0]}` : "Xoá hết nét vẽ"; }
  $("pWipeB").addEventListener("click", async () => {
    const b = $("pWipeB"), k = edit && pid(sel) ? sel : 0;
    if (!undoWipe && !sure) { b.textContent = "Bấm lần nữa để xoá"; sure = setTimeout(wipeLabel, 3500); return; }
    clearTimeout(sure); b.disabled = true; let ok = false; const back0 = undoWipe;
    try {
      if (!(await E.ownerReady())) { E.toast("Hãy đăng nhập Google của chủ cây để xoá"); wipeLabel(); return; }
      done(); for (let n = 0; sending && n < 80; n++) await new Promise(f => setTimeout(f, 100)); await load();
      if (back0) { for (const [i, o] of back0) if (!art[i]) { put(i, o); wait.set(i, o); } undoWipe = null; }
      else { const ch = []; for (let i = 0; i < W * H; i++) if (art[i] && (!k || part[i] === pid(k))) ch.push([i, art[i]]); if (!ch.length) { E.toast("Chưa có nét vẽ nào để xoá"); wipeLabel(); return; } for (const [i] of ch) { put(i, 0); wait.set(i, 0); } undoWipe = ch; undo.length = 0; paintTools(); }
      ok = await send(true); if (ok && !back0 && !k) { await store.clearMan(); people = 0; joined = false; sub(); }
    } catch (e) { ok = false; console.warn("snowman", e.code || e); }
    wipeLabel(); E.toast(!ok ? "Chưa lưu được, web sẽ tự thử lại" : back0 ? "Đã khôi phục nét vẽ" : k ? `Đã xoá nét vẽ ở ${(GROUP[pid(k)] || PARTS[k][0]).toLowerCase()}` : "Đã xoá hết nét vẽ");
  });
  $("pDraw").addEventListener("click", () => { if (!loaded) { E.toast("Đang tải người tuyết, chờ chút nhé"); return; } setEdit(true); if (!E.jget("christmast2026-two", 0)) { E.jset("christmast2026-two", 1); E.toast("Hai ngón: di chuyển, phóng to"); } }); $("pDone").addEventListener("click", () => { done(); setEdit(false); });
  paintTools(); sub();

  /* ================= LƯU HÌNH ================= */
  function picture(w, h, wide) { /* wide: toàn cảnh nằm ngang; không thì cận cảnh người tuyết. Chữ nằm trên hai dải riêng để không che tranh */
    flush(); const top = wide ? 150 : 158, bot = wide ? 84 : 78, c = mk(w, h), x = c.getContext("2d"), ah = h - top - bot, z = wide ? Math.max(w / W, ah / H) : ah * .8 / MH; x.imageSmoothingEnabled = false;
    x.save(); x.beginPath(); x.rect(0, top, w, ah); x.clip(); x.drawImage(cv, w / 2 - (wide ? W / 2 : SX + 80) * z, wide ? top : top + ah * .9 - (SY + MH) * z, W * z, H * z); x.restore();
    x.fillStyle = "#131d49"; x.fillRect(0, 0, w, top); x.fillRect(0, h - bot, w, bot); x.fillStyle = "#f3e6c4"; x.fillRect(0, top - 5, w, 5); x.fillRect(0, h - bot, w, 5);
    x.textAlign = "center"; x.textBaseline = "top"; const T = (t, y, s, k, q) => { x.font = `${s}px "VT323", monospace`; if (q) { x.fillStyle = q; x.fillText(t, w / 2 + s / 13, y + s / 13); } x.fillStyle = k; x.fillText(t, w / 2, y); };
    T("CHRISTMAST2026", 10, 80, "#ffe9a6", "#c8323c"); T("Người tuyết của chúng ta", 84, 54, "#ffffff", "#2f4f9a"); T(people > 1 ? `${people} người đã cùng vẽ` : "Cùng nhau vẽ", h - bot + 14, 52, "#ffe9a6"); return c;
  }
  const wideArt = () => picture(1920, 1386, true);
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
    pc.style.transform = seen && b < 1 ? `scale(${1.5 - ease(b) * .5})` : ""; $("pTop").style.opacity = $("pBack").style.opacity = $("pView").style.opacity = $("pWipeB").style.opacity = $("pHist").style.opacity = b < 1 ? b * b : "";
  }
  function enter() { on = true; sel = 0; edit = far = false; farLabel(); undoWipe = null; paintTools(); sub(); size(); if (!calm) { cam.z = want.z * 1.7; cam.y = SY + 192; rate = 2.4; gliding = true; } /* ngước nhìn từ chân lên mũ */ frame.l = 0; raf = requestAnimationFrame(frame); if (!loaded || Date.now() - lastLoad > 8000) load(Date.now() - lastLoad > 120000).catch(e => { console.warn("snowman", e.code || e); E.toast("Chưa tải được người tuyết"); }); }
  function leave() { on = false; edit = false; $("pOld").hidden = true; chrome(); cancelAnimationFrame(raf); cancel(); pts.clear(); pinch = null; send(); }
  let rz = 0; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { if (on) size(); }, 200); });
  $("pGo").addEventListener("click", () => { if (!E.busy()) nav.go(-1); }); $("pBack").addEventListener("click", () => nav.go(0));
  if (!E.jget("christmast2026-paint", 0)) $("pGo").classList.add("new");
  /* ================= KHÔI PHỤC TRANH (chủ cây) =================
     Chọn một tấm đã chụp cho timelapse rồi trả tranh về đúng lúc đó. Tranh ngay trước khi trả được cất trên máy này, để đổi ý thì lấy lại. */
  const clock = t => { const d = new Date(t + 252e5), z = n => String(n).padStart(2, "0"); return `${z(d.getUTCHours())}:${z(d.getUTCMinutes())} ngày ${z(d.getUTCDate())}/${z(d.getUTCMonth() + 1)}`; };
  let olds = [], oldSure = 0;
  const oldLabel = () => { clearTimeout(oldSure); oldSure = 0; $("pOldGo").disabled = false; $("pOldGo").textContent = "Trả tranh về lúc này"; };
  function oldShow(k) {
    const r = $("pOldR"); k = clamp(k, 0, olds.length - 1); r.value = k; oldLabel(); const q = olds[k], a = unpack(q.d), c = $("pOldC").getContext("2d"), m = c.createImageData(W, H);
    for (let i = 0; i < W * H; i++) dye(m.data, i, a[i]); c.putImageData(m, 0, 0); $("pOldT").textContent = `${q.name} (${k + 1}/${olds.length})`; $("pOldA").disabled = !k; $("pOldB").disabled = k === olds.length - 1;
  }
  async function oldList() {
    olds = (await store.loadSnaps()).map(q => ({ d: q.d, t: q.id * SLOT, name: "Tranh lúc " + clock(q.id * SLOT) }));
    const b = E.jget("christmast2026-backup", null); if (b && b.d) { olds.push({ d: b.d, t: b.t, name: `Trước lần trả tranh ${clock(b.t)}` }); olds.sort((x, y) => x.t - y.t); }
  }
  $("pHist").addEventListener("click", async () => {
    const b = $("pHist"); b.disabled = true;
    try { await load(); await oldList(); if (!olds.length) E.toast("Chưa có tấm tranh cũ nào"); else { $("pOldR").max = olds.length - 1; $("pOld").hidden = false; oldShow(olds.length - 1); } }
    catch (e) { console.warn("snaps", e.code || e); E.toast("Chưa tải được tranh cũ"); }
    b.disabled = false;
  });
  $("pOldX").addEventListener("click", () => { $("pOld").hidden = true; oldLabel(); });
  $("pOldR").addEventListener("input", e => oldShow(+e.target.value)); $("pOldA").addEventListener("click", () => oldShow(+$("pOldR").value - 1)); $("pOldB").addEventListener("click", () => oldShow(+$("pOldR").value + 1));
  $("pOldGo").addEventListener("click", async () => {
    const b = $("pOldGo"); if (!oldSure) { b.textContent = "Bấm lần nữa để trả tranh"; oldSure = setTimeout(oldLabel, 3500); return; }
    clearTimeout(oldSure); b.disabled = true; let ok = false;
    try {
      if (!(await E.ownerReady())) { E.toast("Hãy đăng nhập Google của chủ cây để khôi phục"); oldLabel(); return; }
      b.textContent = "Đang trả tranh..."; done(); for (let n = 0; sending && n < 80; n++) await new Promise(f => setTimeout(f, 100)); await load(true);
      const a = unpack(olds[+$("pOldR").value].d), before = pack(); let n = 0; for (let i = 0; i < W * H; i++) if (art[i] !== a[i]) { put(i, a[i]); wait.set(i, a[i]); n++; }
      if (!n) { E.toast("Tranh hiện tại đã giống tấm này"); oldLabel(); return; }
      E.jset("christmast2026-backup", { d: before, t: Date.now() }); undo.length = 0; undoWipe = null; paintTools(); ok = await send(true);
    } catch (e) { console.warn("snowman", e.code || e); }
    $("pOld").hidden = true; oldLabel(); wipeLabel(); E.toast(ok ? "Đã trả tranh về lúc đó" : "Chưa lưu được, web sẽ tự thử lại");
  });
  /* ================= TIMELAPSE ================= */
  function strokes(was, now) { /* những ô khác nhau giữa hai tấm, xếp theo kiểu loang như đang vẽ */
    const todo = new Uint8Array(W * H), out = []; let n = 0; for (let i = 0; i < W * H; i++) if (was[i] !== now[i]) { todo[i] = 1; n++; }
    if (!n) return null; for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) { const s = y * W + x; if (!todo[s]) continue; todo[s] = 0; let k = out.length; out.push(s); while (k < out.length) { const i = out[k++], c = i % W; for (const m of [c ? i - 1 : -1, c < W - 1 ? i + 1 : -1, i - W, i + W]) if (m >= 0 && m < W * H && todo[m] && now[m] === now[i]) { todo[m] = 0; out.push(m); } } }
    return Uint32Array.from(out, i => i * 32 + now[i]);
  }
  async function film(c) {
    const VW = c.width = 720, VH = c.height = 900, T0 = 92, T1 = 66, AH = VH - T0 - T1, x = c.getContext("2d"), PLAY = 13000, HOLD = 2200, two = n => String(n).padStart(2, "0");
    const when = t => { const d = new Date(t + 252e5); return `${two(d.getUTCDate())}/${two(d.getUTCMonth() + 1)} · ${two(d.getUTCHours())}:${two(d.getUTCMinutes())}`; };
    await document.fonts.load('60px "VT323"', "Người tuyết").catch(() => {});
    let snaps = await store.loadSnaps().catch(e => { console.warn("snaps", e.code || e); return []; }), steps, total;
    async function cut() {
      let was = new Uint8Array(W * H); steps = []; const all = [...snaps.map(q => [q.id, q.id * SLOT, () => unpack(q.d)]), ["", 0, () => art.slice()]];
      for (const [id, t, get] of all) { const now = get(), list = strokes(was, now); if (list) steps.push({ id, t: t || (shut() ? CLOSE : Date.now()), list }); was = now; await new Promise(f => setTimeout(f)); }
      const w = steps.map(q => 12 + Math.sqrt(q.list.length)), sum = w.reduce((a, b) => a + b, 0) || 1; let at = 0; total = 0; steps.forEach((q, k) => { q.a = at / sum; at += w[k]; q.b = at / sum; total += q.list.length; });
    }
    await cut();
    const world = mk(W, H), wx = world.getContext("2d"), im = wx.createImageData(W, H); let k = 0, n = 0, t0 = 0, run = 0, ended = null;
    function reset() { for (let i = 0; i < W * H; i++) dye(im.data, i, 0); wx.putImageData(im, 0, 0); k = n = 0; }
    function paintTo(u) {
      let ax = W, ay = H, bx = -1, by = -1; const ink = q => { const i = q >> 5, X = i % W, Y = i / W | 0; dye(im.data, i, q & 31); if (X < ax) ax = X; if (X > bx) bx = X; if (Y < ay) ay = Y; if (Y > by) by = Y; };
      while (k < steps.length) { const q = steps[k], v = clamp((u - q.a) / (q.b - q.a), 0, 1), end = Math.round(q.list.length * v); while (n < end) ink(q.list[n++]); if (v < 1) break; k++; n = 0; }
      if (bx >= 0) wx.putImageData(im, 0, 0, ax, ay, bx - ax + 1, by - ay + 1);
    }
    function draw(u) { /* máy quay đứng gần người tuyết rồi lùi dần ra toàn cảnh */
      const e = ease(clamp((u - .3) / .5, 0, 1)), z = 2.55 * (VW / W / 2.55) ** e, feet = T0 + AH * .95 + ((AH + H * VW / W) / 2 - (H - SY - MH) * VW / W - AH * .95) * e, ox = VW / 2 - (SX + 80) * z, oy = feet - (SY + MH) * z;
      x.imageSmoothingEnabled = false; x.fillStyle = "#0d1644"; x.fillRect(0, 0, VW, VH); x.fillStyle = "#d3def1"; x.fillRect(0, oy + H * z - 1, VW, VH); x.drawImage(world, ox, oy, W * z, H * z);
      x.fillStyle = "#131d49"; x.fillRect(0, 0, VW, T0); x.fillRect(0, VH - T1, VW, T1); x.fillStyle = "#f3e6c4"; x.fillRect(0, T0 - 4, VW, 4); x.fillRect(0, VH - T1, VW, 4);
      const q = steps[Math.min(k, steps.length - 1)], T = (t, X, Y, s, col, al) => { x.font = `${s}px "VT323", monospace`; x.textAlign = al; x.textBaseline = "middle"; x.fillStyle = "#0a1030"; x.fillText(t, X + 3, Y + 3); x.fillStyle = col; x.fillText(t, X, Y); };
      T("CHRISTMAST2026", 22, T0 / 2, 46, "#ffe9a6", "left"); T(q ? when(q.t) : "", VW - 22, T0 / 2, 44, "#ffffff", "right");
      T(u >= 1 ? people > 1 ? `${people} người đã cùng vẽ` : "Cùng nhau vẽ" : "Người tuyết của chúng ta", VW / 2, VH - T1 / 2 + 2, 40, "#ffe9a6", "center"); x.fillStyle = "#ffd84d"; x.fillRect(0, VH - 6, VW * Math.min(1, u), 6);
    }
    function tick(now) { if (!run) return; if (!t0) t0 = now; const u = (now - t0) / PLAY; paintTo(Math.min(1, u)); draw(u); if (now - t0 < PLAY + HOLD) run = requestAnimationFrame(tick); else { run = 0; if (ended) { ended(); ended = null; } } }
    const stop = () => { cancelAnimationFrame(run); run = 0; };
    const start = () => { stop(); reset(); t0 = 0; run = requestAnimationFrame(tick); };
    const MIME = window.MediaRecorder && c.captureStream ? ["video/mp4;codecs=avc1.42E01F", "video/mp4;codecs=avc1", "video/mp4", "video/webm;codecs=vp9", "video/webm"].find(m => MediaRecorder.isTypeSupported(m)) : ""; let rec = null;
    async function record() { /* quay lại chính đoạn phim này; phải để màn hình mở tới khi xong */
      const st = c.captureStream(30), bits = []; rec = new MediaRecorder(st, { mimeType: MIME, videoBitsPerSecond: 6e6 }); rec.ondataavailable = e => { if (e.data.size) bits.push(e.data); };
      const off = new Promise((ok, no) => { rec.onstop = ok; rec.onerror = no; }), r0 = rec; start(); rec.start(500); await new Promise(f => { ended = f; }); r0.stop(); await off; st.getTracks().forEach(t => t.stop()); rec = null;
      const type = MIME.split(";")[0]; return new File([new Blob(bits, { type })], "Christmast2026-timelapse." + (type === "video/mp4" ? "mp4" : "webm"), { type });
    }
    reset(); draw(0);
    return { start, stop: () => { stop(); if (ended) { ended(); ended = null; } }, record: MIME ? record : null, length: PLAY + HOLD, get recording() { return !!rec; }, get frames() { return steps.length; },
      hold() { stop(); const q = steps[Math.min(k, steps.length - 1)]; return q && q.id ? { id: q.id, name: when(q.t) } : null; },
      async drop(id) { await store.delSnap(id); snaps = snaps.filter(q => q.id !== id); await cut(); start(); } };
  }
  E.HOME.snowman = async c => { if (!loaded || !shut()) await load(); return { wide: wideArt(), people, film: await film(c) }; };
  window.__man = { pack, unpack, snap, art, part, zone, wait, cam, send, load, setEdit, get edit() { return edit; }, get loaded() { return loaded; }, get sending() { return sending; } };
  return { trans, el: $("paint"), entered() { if (!E.jget("christmast2026-wide2", 0)) { E.jset("christmast2026-wide2", 1); setTimeout(() => { if (on && !edit) E.toast(shut() ? "Kéo để xem cả khung cảnh mọi người đã vẽ" : "Kéo để xem cả khung cảnh, chỗ nào cũng vẽ được"); }, 2600); } $("pGo").classList.remove("new"); E.jset("christmast2026-paint", 1); } };
}
