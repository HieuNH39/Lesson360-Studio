/* 360° Arena – Sân chơi: ánh sáng (L360.San.V.S). Nạp sau ve.js.
   S.den     đèn, quầng sáng mềm (ảnh dựng sẵn nên rẻ)      S.vien    viền sáng ngược nắng cho nhân vật, đồ vật (dựng một lần)
   S.veTia   tia nắng xoay chậm quanh mặt trời               S.lopKhoi khói, sương trôi       S.bui     bụi lấp lánh trong nắng
   S.vong    vòng sáng lan                                   S.non     luồng đèn rọi          S.loe     loé sáng
   S.duoc    lửa đuốc kèm quầng bập bùng                     S.bong    bóng đổ dài về phía người xem
   Mọi thứ là lớp phủ trên cảnh đã vẽ; máy yếu thì cảnh tự bỏ bớt (S.nhe). */
(function () {
  const San = window.L360.San, V = San.V, C = V.C, S = (V.S = {}), TAU = 6.28318, kho = {};
  San._sang = 1;
  const nho = (k, f) => kho[k] || (kho[k] = f());
  const mo = V.mo, kep = San.kep;

  /* ---------- Quầng sáng mềm ---------- */
  const dom = (S.dom = (mau) => nho("d" + mau, () => { const c = V.mk(128, 128), x = c.getContext("2d"); x.fillStyle = C.rg(x, 64, 64, 64, [[0, mo(mau, 1)], [0.1, mo(mau, 0.78)], [0.22, mo(mau, 0.48)], [0.4, mo(mau, 0.21)], [0.62, mo(mau, 0.07)], [0.82, mo(mau, 0.016)], [1, mo(mau, 0)]]); x.fillRect(0, 0, 128, 128); return c; }));
  S.den = (x, X, Y, r, mau, a = 1, sy = 1) => { if (a <= 0.004) return; const g = x.globalCompositeOperation, m = x.globalAlpha; x.globalCompositeOperation = "lighter"; x.globalAlpha = Math.min(1, a); x.drawImage(dom(mau), X - r, Y - r * sy, r * 2, r * 2 * sy); x.globalCompositeOperation = g; x.globalAlpha = m; };
  S.loe = (x, X, Y, r, mau, a = 1) => { S.den(x, X, Y, r, mau, a); S.den(x, X, Y, r * 0.34, "#FFFFFF", a); S.den(x, X, Y, r * 1.9, mau, a * 0.7, 0.035); };
  // Bập bùng: 0,62 … 1,02
  S.bap = (t, k = 0) => 0.83 + 0.1 * Math.sin(t * 10.7 + k) + 0.06 * Math.sin(t * 23.3 + k * 2.1) + 0.04 * Math.sin(t * 37.9 + k * 5.3);

  /* ---------- Viền sáng ngược nắng ----------
     Lấy phần mép của hình quay về phía mặt trời rồi nhuộm màu nắng, tối dần phía khuất. n: số khung nếu là dải hình; tai: sửa thẳng trên ảnh gốc */
  const mep = (c, dx, dy, mau, chan) => { const m = V.mk(c.width, c.height), y = m.getContext("2d"); y.drawImage(c, 0, 0); y.globalCompositeOperation = "destination-out"; y.drawImage(c, -dx, -dy); if (chan) y.clearRect(0, c.height * chan, c.width, c.height); y.globalCompositeOperation = "source-in"; y.fillStyle = mau; y.fillRect(0, 0, c.width, c.height); return m; };
  S.vien = (c, { mau = "#FFB45E", x: lx = 0.82, y: ly = -0.57, day = 0.0075, mo: ma = 0.95, toi = "#2A0A20", toiMo = 0.3, n = 1, tai, chan = 0 } = {}) => {
    const w = c.width, h = c.height, d = Math.max(1, day * h), L = [[4.6, 0.2], [2.3, 0.4], [1, ma]].map(([k, a]) => [mep(c, lx * d * k, ly * d * k, mau, chan), a]), k = tai ? c : V.mk(w, h), x = k.getContext("2d"), f = w / n;
    x.save(); x.setTransform(1, 0, 0, 1, 0, 0);
    if (!tai) x.drawImage(c, 0, 0);
    x.globalCompositeOperation = "source-atop";
    if (toiMo) for (let i = 0; i < n; i++) { const X = i * f + f / 2, Y = h * 0.5; x.fillStyle = C.lg(x, X + lx * f * 0.32, Y + ly * h * 0.3, X - lx * f * 0.34, Y - ly * h * 0.34, [[0, mo(toi, 0)], [0.35, mo(toi, toiMo * 0.18)], [1, mo(toi, toiMo)]]); x.fillRect(i * f, 0, f, h); }
    L.forEach(([m, a], i) => { x.globalCompositeOperation = i < 2 ? "lighter" : "source-over"; x.globalAlpha = a; x.drawImage(m, 0, 0); m.width = m.height = 0; }); // trả bộ nhớ ngay, không đợi trình duyệt dọn
    x.restore();
    return k;
  };
  // Chỉ lấy phần ánh lửa hắt lên hình từ một bên (t: trái, p: phải); vẽ chồng kiểu cộng sáng với độ đậm bập bùng
  S.hat = (c, ben = "p", mau = "#FF8A35") => { const w = c.width, h = c.height, k = V.mk(w, h), x = k.getContext("2d"); x.drawImage(c, 0, 0); x.globalCompositeOperation = "source-in"; x.fillStyle = C.rg(x, ben === "p" ? w * 0.92 : w * 0.08, h * 0.26, h * 0.62, [[0, mo(mau, 0.95)], [0.35, mo(mau, 0.5)], [0.7, mo(mau, 0.14)], [1, mo(mau, 0)]]); x.fillRect(0, 0, w, h); return k; };
  // Kiểu nắng theo giờ trong ngày
  S.KIEU = {
    hoang: { mau: "#FFB85F", toi: "#2A0A20", toiMo: 0.34 },
    dem: { mau: "#A9E8DE", toi: "#04101A", toiMo: 0.5, mo: 0.8 },
    dau: { mau: "#FFD79A", x: 0.1, y: -1, toi: "#0B1030", toiMo: 0.32 }, // sân trống đồng: đèn vàng từ trên
    rang: { mau: "#FFE3AC", toi: "#2C1338", toiMo: 0.3 }
  };

  /* ---------- Tia nắng ---------- */
  const tia = (mau, seed) => nho(`t${mau}${seed}`, () => { const R = 320, k = V.mk(R * 2, R * 2), x = k.getContext("2d"), rd = C.rd(seed); x.translate(R, R); for (let i = 0; i < 24; i++) { const g = (i / 24) * TAU + rd() * 0.2, w = 0.014 + rd() * rd() * 0.09, a = 0.3 + rd() * 0.7; for (let j = 0; j < 5; j++) { const q = w * (1 - j * 0.19); x.fillStyle = C.rg(x, 0, 0, R, [[0, mo(mau, 0)], [0.12, mo(mau, 0.1 * a)], [0.32, mo(mau, 0.17 * a)], [0.7, mo(mau, 0.06 * a)], [1, mo(mau, 0)]]); x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, R, g - q, g + q); x.closePath(); x.fill(); } } return k; });
  S.veTia = (x, X, Y, r, t, mau, a = 0.5) => { if (a < 0.01) return; x.save(); x.globalCompositeOperation = "lighter"; x.translate(X, Y); (S.nhe ? [[0.018, 3, 1]] : [[0.018, 3, 0.62], [-0.025, 9, 0.55]]).forEach(([v, s, k]) => { x.save(); x.rotate(t * v + s); x.globalAlpha = a * k * (0.88 + 0.12 * Math.sin(t * 0.7 + s)); x.drawImage(tia(mau, s), -r, -r, r * 2, r * 2); x.restore(); }); x.restore(); };

  /* ---------- Khói, sương ---------- */
  const cum = (mau, seed) => nho(`k${mau}${seed}`, () => { const k = V.mk(256, 150), x = k.getContext("2d"), rd = C.rd(seed * 17 + 3), d = dom(mau); for (let i = 0; i < 30; i++) { const g = rd() * TAU, q = Math.sqrt(rd()), r = 26 + rd() * 40, X = 128 + Math.cos(g) * q * 78, Y = 78 + Math.sin(g) * q * 30; x.globalAlpha = 0.16 + rd() * 0.2; x.drawImage(d, X - r, Y - r * 0.8, r * 2, r * 1.6); } return k; });
  S.lopKhoi = (n, { y0 = 480, y1 = 640, r0 = 200, r1 = 420, v = 12, seed = 5 } = {}) => {
    const rd = C.rd(seed), P = Array.from({ length: n }, (_, i) => ({ x: rd(), y: y0 + rd() * (y1 - y0), r: r0 + rd() * (r1 - r0), v: v * (0.6 + rd() * 0.8), a: 0.5 + rd() * 0.5, p: rd() * 6, i: i % 3 }));
    return { ve(x, dt, t, W, mau, a = 0.3) { if (a < 0.01) return; const m = x.globalAlpha; for (let i = 0; i < (S.nhe ? n >> 1 : n); i++) { const p = P[i]; p.x += (p.v * dt) / W; if (p.x > 1.2) p.x = -0.2; x.globalAlpha = kep(a * p.a * (0.8 + 0.2 * Math.sin(t * 0.5 + p.p)), 0, 1); x.drawImage(cum(mau, p.i), p.x * W - p.r, p.y - p.r * 0.42 + Math.sin(t * 0.3 + p.p) * 9, p.r * 2, p.r * 0.92); } x.globalAlpha = m; } };
  };
  // Sương dày che chân thành: k 0…1
  S.suong = (x, X, Y, w, t, mau, k) => { if (k < 0.02) return; const m = x.globalAlpha; for (let i = 0; i < 9; i++) { const r = w * (0.24 + (i % 3) * 0.05); x.globalAlpha = kep(k * (0.72 + 0.2 * Math.sin(t * 0.6 + i * 1.9)), 0, 1); x.drawImage(cum(mau, i % 3), X + (i - 4) * w * 0.155 + Math.sin(t * 0.24 + i * 1.7) * w * 0.05 - r, Y + ((i * 37) % 5) * w * 0.022 - r * 0.6 - w * 0.03, r * 2, r); } x.globalAlpha = m; };

  /* ---------- Bụi lấp lánh trong nắng ---------- */
  S.bui = (n = 34, seed = 8) => {
    const rd = C.rd(seed), P = Array.from({ length: n }, () => ({ x: rd(), y: rd(), r: 2 + rd() * 5, vx: (rd() - 0.35) * 0.012, vy: -0.004 - rd() * 0.012, p: rd() * 6, w: 0.8 + rd() * 1.8 }));
    return { ve(x, dt, t, W, H, mau, a = 0.6) { if (a < 0.01) return; const d = dom(mau), g = x.globalCompositeOperation, m = x.globalAlpha; x.globalCompositeOperation = "lighter"; for (const p of P) { p.x += p.vx * dt; p.y += p.vy * dt; if (p.y < -0.02) p.y = 1.02; if (p.x > 1.02) p.x = -0.02; if (p.x < -0.02) p.x = 1.02; const k = Math.sin(t * p.w + p.p); if (k <= 0) continue; x.globalAlpha = a * k * k; x.drawImage(d, p.x * W + Math.sin(t * 0.6 + p.p) * 12 - p.r, p.y * H - p.r, p.r * 2, p.r * 2); } x.globalCompositeOperation = g; x.globalAlpha = m; } };
  };

  /* ---------- Vòng sáng, luồng đèn, lửa, bóng ---------- */
  // p 0…1: vòng nở từ k0 tới k1 lần (rx, ry) rồi tan
  S.vong = (x, X, Y, rx, ry, p, mau, { k0 = 0.1, k1 = 1, day = 10, a = 1 } = {}) => { if (p <= 0 || p >= 1) return; const e = 1 - Math.pow(1 - p, 2.2), k = k0 + (k1 - k0) * e, q = Math.pow(1 - p, 1.3) * a, g = x.globalCompositeOperation, m = x.globalAlpha; x.globalCompositeOperation = "lighter"; x.strokeStyle = mau; x.beginPath(); x.ellipse(X, Y, Math.max(0.5, rx * k), Math.max(0.5, ry * k), 0, 0, TAU); x.globalAlpha = q * 0.34; x.lineWidth = day * 2.6; x.stroke(); x.globalAlpha = q; x.lineWidth = Math.max(1, day * (1 - p * 0.7) * 0.6); x.stroke(); x.globalCompositeOperation = g; x.globalAlpha = m; };
  // Luồng đèn rọi: từ (X0, Y0) chiếu tới (X1, Y1); w: bề rộng chỗ chiếu tới
  S.non = (x, X0, Y0, X1, Y1, w, mau, a = 0.5) => { if (a < 0.01) return; const dx = X1 - X0, dy = Y1 - Y0, l = Math.hypot(dx, dy); x.save(); x.translate(X0, Y0); x.rotate(Math.atan2(dy, dx)); x.globalCompositeOperation = "lighter"; x.fillStyle = C.lg(x, 0, 0, l * 1.3, 0, [[0, mo(mau, 0.5)], [0.35, mo(mau, 0.26)], [0.77, mo(mau, 0.16)], [1, mo(mau, 0)]]); for (let i = 0; i < 5; i++) { const q = (w / 2) * (1 - i * 0.18) * 1.3, q0 = 9 * (1 - i * 0.18); x.globalAlpha = a * 0.3; x.beginPath(); x.moveTo(0, -q0); x.lineTo(l * 1.3, -q); x.lineTo(l * 1.3, q); x.lineTo(0, q0); x.closePath(); x.fill(); } x.restore(); };
  S.duoc = (x, X, Y, s, t, k = 0, a = 1) => {
    const b = S.bap(t, k); S.den(x, X, Y - s * 0.6, s * 7.5, "#FF7A22", 0.42 * b * a); S.den(x, X, Y - s * 0.6, s * 2.6, "#FFB24A", 0.6 * b * a);
    [["#E2461C", 1], ["#FF9A2E", 0.72], ["#FFF0BE", 0.4]].forEach(([c, q], i) => { const l = Math.sin(t * 8.6 + k * 3 + i) * s * 0.17 + Math.sin(t * 17 + k) * s * 0.06, h = s * 1.65 * q * (0.9 + b * 0.16); x.fillStyle = c; x.globalAlpha = a; x.beginPath(); x.moveTo(X - s * 0.34 * q, Y); x.bezierCurveTo(X - s * 0.56 * q, Y - s * 0.5 * q, X - s * 0.14 * q + l * 0.4, Y - s * 0.75 * q, X + l, Y - h); x.bezierCurveTo(X + s * 0.14 * q + l * 0.4, Y - s * 0.85 * q, X + s * 0.52 * q, Y - s * 0.42 * q, X + s * 0.33 * q, Y); x.quadraticCurveTo(X, Y + s * 0.18 * q, X - s * 0.34 * q, Y); x.fill(); x.globalAlpha = 1; });
  };
  // Bóng đổ: nắng ở phía sau nên bóng ngả về phía người xem; lech: xiên ngang trên mỗi đơn vị dài
  S.bong = (x, X, Y, w, dai = 40, lech = 0, a = 0.5) => { x.save(); x.transform(1, 0, lech, 1, X, Y); x.globalAlpha *= a; x.drawImage(dom("#0E040C"), -w * 1.35, -w * 0.24, w * 2.7, w * 0.48 + dai); x.restore(); };
})();
