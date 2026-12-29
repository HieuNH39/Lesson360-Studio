/* 360° Arena – Sân chơi: bộ vẽ canvas (L360.San.V) và tiếng động (L360.San.T).
   V.C: cảnh vật lối sơn mài (trời, núi, thành, cờ, trống đồng, đuốc, lau) · V.canh: sân khấu hai lớp (nền tĩnh + phần động) có máy quay
   V.nv, V.dai: Tò He dựng sẵn thành ảnh để vẽ nhiều bạn cùng lúc · V.hat: hạt bụi, tia lửa, giấy hội
   Mọi hình vẽ bằng mã, không dùng ảnh của ai. */
(function () {
  const L360 = window.L360, San = L360.San, V = (San.V = {}), C = (V.C = {}), TAU = 6.28318;
  San._ve = 1;
  V.mk = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
  const tron = (V.tron = (a, b, t) => a + (b - a) * t);
  V.hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  V.pha = (a, b, t) => { const x = V.hex(a), y = V.hex(b); return "#" + x.map((v, i) => Math.round(tron(v, y[i], t)).toString(16).padStart(2, "0")).join(""); };
  V.mo = (h, a) => { const x = V.hex(h); return `rgba(${x[0]},${x[1]},${x[2]},${a})`; };
  V.D = (x, d, m, c, w) => { const p = new Path2D(d); if (m) { x.fillStyle = m; x.fill(p); } if (c) { x.strokeStyle = c; x.lineWidth = w || 1; x.lineCap = "round"; x.lineJoin = "round"; x.stroke(p); } };

  /* ================= CẢNH VẬT ================= */
  C.rd = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const lg = (x, x0, y0, x1, y1, st) => { const g = x.createLinearGradient(x0, y0, x1, y1); st.forEach(([p, c]) => g.addColorStop(p, c)); return g; };
  const rg = (x, X, Y, r, st, r0 = 0) => { const g = x.createRadialGradient(X, Y, r0, X, Y, r); st.forEach(([p, c]) => g.addColorStop(p, c)); return g; };
  Object.assign(C, { lg, rg });
  C.quang = (x, X, Y, r, c, a = 1) => { x.save(); x.globalCompositeOperation = "lighter"; x.fillStyle = rg(x, X, Y, r, [[0, V.mo(c, 0.9 * a)], [0.25, V.mo(c, 0.4 * a)], [0.6, V.mo(c, 0.1 * a)], [1, V.mo(c, 0)]]); x.fillRect(X - r, Y - r, r * 2, r * 2); x.restore(); };
  C.BANG = {
    hoang: { troi: [[0, "#160D1E"], [0.3, "#3E1529"], [0.58, "#93301F"], [0.8, "#E27A33"], [1, "#FBC36B"]], nui: ["#B4502F", "#7E3029", "#4E1F26", "#2C141E"], suong: "#F2A057", dat: ["#7A3A25", "#2A1318"], mat: "#FFE3A6", vien: "#FFC27A", toi: "#1A0B1A" },
    dem: { troi: [[0, "#070B16"], [0.4, "#0E1E33"], [0.75, "#1E4356"], [1, "#4D8583"]], nui: ["#2F6068", "#1E4351", "#142C3B", "#0B1826"], suong: "#7FB8AE", dat: ["#1F3B3D", "#0A141C"], mat: "#F3EFD6", vien: "#A9E0D2", toi: "#050A16" }
  };
  // Ngôi sao trống đồng: mặt trời, vành răng cưa, vành chấm
  C.saoDong = (x, X, Y, r, c, a = 1, sy = 1) => {
    x.save(); x.translate(X, Y); x.scale(r / 100, (r * sy) / 100); x.globalAlpha *= a; x.fillStyle = c; x.strokeStyle = c;
    x.beginPath(); for (let i = 0; i < 28; i++) { const g = (i / 28) * TAU - 1.5708, q = i % 2 ? 12 : 34; x[i ? "lineTo" : "moveTo"](Math.cos(g) * q, Math.sin(g) * q); } x.closePath(); x.fill();
    x.lineWidth = 1.6; [38, 42, 56, 60, 78, 82, 97].forEach((q) => { x.beginPath(); x.arc(0, 0, q, 0, TAU); x.stroke(); });
    for (let i = 0; i < 72; i++) { const g = (i / 72) * TAU; x.beginPath(); x.moveTo(Math.cos(g) * 44, Math.sin(g) * 44); x.lineTo(Math.cos(g + 0.05) * 54, Math.sin(g + 0.05) * 54); x.lineTo(Math.cos(g + 0.088) * 44, Math.sin(g + 0.088) * 44); x.fill(); }
    // vành chim Lạc bay ngược chiều kim đồng hồ
    for (let i = 0; i < 10; i++) { x.save(); x.rotate((i / 10) * TAU); x.translate(0, -69); x.scale(0.17, 0.17); C.lac(x); x.restore(); }
    for (let i = 0; i < 90; i++) { const g = (i / 90) * TAU; x.beginPath(); x.arc(Math.cos(g) * 89.5, Math.sin(g) * 89.5, 1.7, 0, TAU); x.fill(); }
    x.restore();
  };
  // Chim Lạc giản lược, khung -50..50, bay sang phải
  C.lac = (x) => { V.D(x, "M50,-14 L22,-20 C14,-26 2,-28 -4,-24 C-14,-32 -30,-36 -44,-32 C-32,-28 -24,-22 -20,-14 C-26,-4 -40,4 -58,8 C-46,12 -30,10 -18,6 C-24,16 -28,28 -40,40 C-22,34 -8,22 0,6 C8,4 14,-2 18,-10 Z", x.fillStyle); };
  V.phuHieu = (x, ten, c) => {
    x.save(); x.fillStyle = c; x.strokeStyle = c; x.lineCap = "round"; x.lineJoin = "round";
    if (ten === "lac") C.lac(x);
    if (ten === "song") { x.lineWidth = 9; for (let i = 0; i < 3; i++) { const y = -20 + i * 22; x.beginPath(); x.moveTo(-46, y + 8); x.bezierCurveTo(-34, y - 18, -14, y - 18, -10, y + 2); x.bezierCurveTo(-4, y + 14, 8, y + 10, 8, y - 2); x.bezierCurveTo(16, y - 20, 36, y - 16, 44, y + 6); x.stroke(); } }
    if (ten === "truc") { x.lineWidth = 9; x.beginPath(); x.moveTo(-6, 46); x.lineTo(-6, 14); x.moveTo(-5, 6); x.lineTo(-2, -22); x.moveTo(-1, -30); x.lineTo(4, -48); x.stroke(); ["M0,8 C18,-10 34,-10 48,-4 C34,8 18,14 0,8 Z", "M-6,-4 C-22,-22 -38,-22 -50,-14 C-38,-4 -22,2 -6,-4 Z", "M0,-24 C14,-44 30,-44 42,-40 C32,-28 16,-20 0,-24 Z", "M-8,24 C-24,12 -36,14 -46,22 C-34,30 -20,32 -8,24 Z"].forEach((d) => V.D(x, d, c)); }
    if (ten === "gio") { x.lineWidth = 9; [[-48, -18, 14, -44], [-48, 2, 34, 28], [-38, 22, 4, 42]].forEach(([a, y, b, c]) => { const s = Math.sign(c - y); x.beginPath(); x.moveTo(a, y); x.lineTo(b, y); x.bezierCurveTo(b + 21, y, b + 19, c, b, c); x.quadraticCurveTo(b - 12, c - s * 2, b - 8, c - s * 13); x.stroke(); }); }
    if (ten === "may") V.D(x, "M-34,26 C-58,26 -58,-6 -34,-8 C-32,-36 6,-42 14,-18 C40,-28 58,2 38,14 C40,24 32,28 24,26 Z", c);
    if (ten === "sao") { x.beginPath(); for (let i = 0; i < 24; i++) { const g = (i / 24) * TAU - 1.5708, q = i % 2 ? 15 : 34; x[i ? "lineTo" : "moveTo"](Math.cos(g) * q, Math.sin(g) * q); } x.closePath(); x.fill(); x.lineWidth = 5; x.beginPath(); x.arc(0, 0, 44, 0, TAU); x.stroke(); }
    x.restore();
  };
  const on = (rd, n) => { const l = Array.from({ length: n + 3 }, rd); return (t) => { const p = t * n, i = Math.floor(p), f = p - i, u = f * f * (3 - 2 * f); return tron(l[i] || 0, l[i + 1] || 0, u); }; };
  C.troi = (x, w, h, B, o = {}) => {
    const ng = o.ng || h * 0.6; x.fillStyle = lg(x, 0, 0, 0, ng, B.troi); x.fillRect(0, 0, w, h);
    const X = o.mx || w * 0.66, Y = o.my || ng * 0.72, r = o.mr || h * 0.15;
    C.quang(x, X, Y, r * 4.4, B.mat, 0.55); x.fillStyle = B.mat; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill();
    if (o.dong !== 0) C.saoDong(x, X, Y, r * 0.96, B.troi[3] ? "#E88A3A" : "#C9C39A", 0.4);
    // mây dải, đáy sáng
    const rd = C.rd(o.seed || 7);
    for (let i = 0; i < 16; i++) { const cy = ng * (0.12 + rd() * 0.75), cx = rd() * w, l = w * (0.1 + rd() * 0.24), d = h * (0.008 + rd() * 0.016), p = cy / ng; x.save(); x.translate(cx, cy); x.globalAlpha = 0.16 + p * 0.3; x.fillStyle = V.pha(B.nui[2], B.suong, p * 0.75); x.beginPath(); x.moveTo(-l, 0); x.bezierCurveTo(-l * 0.6, -d * 2.4, -l * 0.2, -d * 0.6, 0, -d * 2.6); x.bezierCurveTo(l * 0.3, -d * 4, l * 0.6, -d, l, 0); x.bezierCurveTo(l * 0.5, d * 1.1, -l * 0.5, d * 1.3, -l, 0); x.fill(); x.globalAlpha *= 0.8; x.strokeStyle = B.mat; x.lineWidth = 1.4; x.beginPath(); x.moveTo(-l * 0.8, d * 0.4); x.quadraticCurveTo(0, d * 1.5, l * 0.8, d * 0.3); x.stroke(); x.restore(); }
  };
  C.nui = (x, w, y0, amp, c, o = {}) => {
    const rd = C.rd(o.seed || 1), a = on(rd, o.n || 6), b = on(rd, (o.n || 6) * 3.3), d = on(rd, (o.n || 6) * 11), y = (t) => y0 - amp * (0.62 * a(t) + 0.28 * b(t) + 0.1 * d(t)), N = Math.ceil(w / 5);
    x.beginPath(); x.moveTo(0, y0 + (o.day || amp)); for (let i = 0; i <= N; i++) x.lineTo((i / N) * w, y(i / N)); x.lineTo(w, y0 + (o.day || amp)); x.closePath(); x.fillStyle = lg(x, 0, y0 - amp, 0, y0 + (o.day || amp) * 0.6, [[0, c], [0.55, V.pha(c, o.suong || c, 0.35)], [1, V.pha(c, o.suong || c, o.mu == null ? 0.7 : o.mu)]]); x.fill();
    if (o.vien) { x.strokeStyle = o.vien; x.globalAlpha = o.vmo || 0.5; x.lineWidth = o.vd || 2; x.beginPath(); for (let i = 0; i <= N; i++) { const t = i / N; x[y(t + 0.004) > y(t) && i ? "lineTo" : "moveTo"](t * w, y(t) + 1); } x.stroke(); x.globalAlpha = 1; }
    if (o.cay) { // cây mọc thành rặng, có chỗ thưa chỗ dày, chỏm lá sáng về phía mặt trời
      const r2 = C.rd((o.seed || 1) * 31 + 7), mat = on(r2, (o.n || 6) * 1.7), mau = V.pha(c, "#000000", 0.18), n = Math.round(w / 5);
      for (let i = 0; i < n; i++) { const t = r2(), k = mat(t); if (k < 0.42) continue; const q = o.cay * (0.45 + r2() * 0.8) * (0.5 + (k - 0.42) * 1.5), X = t * w, Y = y(t) + 2; x.fillStyle = mau; x.beginPath(); x.ellipse(X, Y - q * 0.45, q * (0.5 + r2() * 0.25), q * 0.72, 0, 0, TAU); x.fill(); if (o.vien && r2() < 0.4) { x.fillStyle = o.vien; x.globalAlpha = 0.16; x.beginPath(); x.ellipse(X + (X < w / 2 ? 1 : -1) * q * 0.16, Y - q * 0.72, q * 0.3, q * 0.3, 0, 0, TAU); x.fill(); x.globalAlpha = 1; } }
    }
    return y;
  };
  C.cau = (x, X, Y, h, c, nga = 0.05) => {
    x.save(); x.translate(X, Y); x.strokeStyle = c; x.lineCap = "round"; const tx = h * nga, ty = -h * 0.8;
    x.lineWidth = Math.max(1, h * 0.024); x.beginPath(); x.moveTo(0, 4); x.quadraticCurveTo(tx * 0.25, ty * 0.55, tx, ty); x.stroke(); x.lineWidth = h * 0.042; x.beginPath(); x.moveTo(tx * 0.9, ty + h * 0.11); x.lineTo(tx, ty); x.stroke();
    for (let i = 0; i < 9; i++) { const g = -2.95 + i * 0.35 + (i % 2) * 0.08, l = h * (0.25 + 0.05 * Math.sin(i * 2.1)), ex = tx + Math.cos(g) * l, ey = ty + Math.sin(g) * l * 0.85 + l * 0.34, mx = tx + Math.cos(g) * l * 0.55, my = ty + Math.sin(g) * l * 0.95 - l * 0.06; x.lineWidth = Math.max(0.7, h * 0.009); x.beginPath(); x.moveTo(tx, ty); x.quadraticCurveTo(mx, my, ex, ey); x.stroke(); x.lineWidth = Math.max(0.5, h * 0.0075); x.beginPath(); for (let j = 2; j < 13; j++) { const t = j / 13, a = 1 - t, px = a * a * tx + 2 * a * t * mx + t * t * ex, py = a * a * ty + 2 * a * t * my + t * t * ey, d = l * 0.27 * Math.sin(3.14 * (0.18 + t * 0.78)); x.moveTo(px, py); x.lineTo(px + Math.cos(g) * d * 0.5, py + d); x.moveTo(px, py); x.lineTo(px + Math.cos(g) * d * 0.9, py - d * 0.35); } x.stroke(); }
    x.restore();
  };
  C.suong = (x, w, y, d, c, a) => { x.fillStyle = lg(x, 0, y - d, 0, y + d, [[0, V.mo(c, 0)], [0.5, V.mo(c, a)], [1, V.mo(c, 0)]]); x.fillRect(0, y - d, w, d * 2); };
  C.dat = (x, w, y, h, B, seed = 3) => {
    x.fillStyle = lg(x, 0, y, 0, h, [[0, B.dat[0]], [0.35, V.pha(B.dat[0], B.dat[1], 0.55)], [1, B.dat[1]]]); x.fillRect(0, y, w, h - y);
    const rd = C.rd(seed); for (let i = 0; i < 260; i++) { const p = Math.pow(rd(), 1.5), Y = y + p * (h - y), k = 0.15 + p * 1.1, X = rd() * w; { const sg = rd() < 0.4; x.globalAlpha = sg ? 0.05 + rd() * 0.07 : 0.1 + rd() * 0.16; x.fillStyle = sg ? B.vien : B.dat[1]; } x.beginPath(); x.ellipse(X, Y, (18 + rd() * 90) * k, (1.5 + rd() * 5) * k, 0, 0, TAU); x.fill(); } x.globalAlpha = 1;
    x.strokeStyle = V.pha(B.dat[1], B.dat[0], 0.5); for (let i = 0; i < 90; i++) { const p = Math.pow(rd(), 1.3), Y = y + 6 + p * (h - y), k = 0.3 + p * 1.3, X = rd() * w; x.lineWidth = 1.6 * k; x.globalAlpha = 0.55; x.beginPath(); for (let j = -3; j <= 3; j++) { x.moveTo(X + j * 3 * k, Y); x.quadraticCurveTo(X + j * 4 * k, Y - 9 * k, X + j * 7 * k + 3 * k, Y - (13 + rd() * 9) * k); } x.stroke(); } x.globalAlpha = 1;
  };
  /* Mái cong ngói vảy: tâm (0,0) là giữa đỉnh nóc, rộng w, cao h */
  const mai = (x, w, h, c, v) => {
    const e = w / 2, n = w * 0.3; x.beginPath(); x.moveTo(-n, 0); x.bezierCurveTo(-n * 1.15, h * 0.55, -e * 0.86, h * 0.86, -e * 1.08, h * 0.72); x.quadraticCurveTo(-e * 1.02, h * 1.0, -e * 0.84, h * 1.08); x.quadraticCurveTo(0, h * 1.2, e * 0.84, h * 1.08); x.quadraticCurveTo(e * 1.02, h * 1.0, e * 1.08, h * 0.72); x.bezierCurveTo(e * 0.86, h * 0.86, n * 1.15, h * 0.55, n, 0); x.closePath(); x.fillStyle = lg(x, -e, 0, e, 0, [[0, V.pha(c, "#000000", 0.45)], [0.45, c], [1, V.pha(c, "#FFB36B", 0.35)]]); x.fill(); x.save(); x.clip(); x.strokeStyle = "rgba(20,6,10,.45)"; x.lineWidth = Math.min(2.4, Math.max(0.8, w * 0.005)); const sg = w > 700 ? 44 : 14; for (let i = -sg; i <= sg; i++) { x.beginPath(); x.moveTo((i / sg) * n, 0); x.quadraticCurveTo((i / sg) * n * 1.3, h * 0.6, (i / sg) * e, h * 1.15); x.stroke(); } for (let j = 1; j < 5; j++) { x.beginPath(); x.moveTo(-e, h * (0.22 * j + 0.12)); x.quadraticCurveTo(0, h * (0.22 * j + 0.2), e, h * (0.22 * j + 0.12)); x.stroke(); } x.restore();
    x.strokeStyle = v; x.lineWidth = Math.min(5, Math.max(1.2, w * 0.01)); x.beginPath(); x.moveTo(-e * 1.08, h * 0.72); x.quadraticCurveTo(-e * 1.02, h * 1.0, -e * 0.84, h * 1.08); x.quadraticCurveTo(0, h * 1.2, e * 0.84, h * 1.08); x.quadraticCurveTo(e * 1.02, h * 1.0, e * 1.08, h * 0.72); x.stroke();
    x.fillStyle = V.pha(c, "#000000", 0.35); x.beginPath(); x.roundRect(-n * 1.08, -h * 0.13, n * 2.16, h * 0.17, h * 0.05); x.fill(); x.fillStyle = v; x.fillRect(-n * 1.08, -h * 0.13, n * 2.16, h * 0.035);
    [-1, 1].forEach((s) => { x.save(); x.translate(s * n * 1.05, -h * 0.08); x.scale(s, 1); x.fillStyle = v; x.beginPath(); x.moveTo(-h * 0.1, 0); x.quadraticCurveTo(h * 0.05, -h * 0.05, h * 0.02, -h * 0.34); x.quadraticCurveTo(h * 0.2, -h * 0.2, h * 0.14, h * 0.06); x.fill(); x.restore(); });
  };
  C.mai = mai;
  // Cổng thành: gốc ở giữa chân cổng, w rộng cả mặt thành
  C.cong = (x, X, Y, w, o = {}) => {
    x.save(); x.translate(X, Y); const h = w * 0.36, da = o.da || "#7A4A3C", toi = o.toi || "#1D0D16", v = o.vien || "#FFC27A", rd = C.rd(5);
    const than = (x0, x1, y0, y1, vat) => { x.beginPath(); x.moveTo(x0 - vat, y1); x.lineTo(x0, y0); x.lineTo(x1, y0); x.lineTo(x1 + vat, y1); x.closePath(); x.fillStyle = lg(x, x0, 0, x1, 0, [[0, V.pha(da, toi, 0.62)], [0.5, V.pha(da, toi, 0.2)], [1, V.pha(da, v, 0.18)]]); x.fill(); x.save(); x.clip(); const g = w * 0.026; for (let r = 0, y = y0; y < y1; y += g, r++) for (let q = x0 - vat - g; q < x1 + vat; q += g * 2.1) { x.globalAlpha = 0.12 + rd() * 0.2; x.fillStyle = rd() < 0.5 ? toi : V.pha(da, v, 0.4); x.fillRect(q + (r % 2) * g, y, g * 2, g * 0.92); } x.globalAlpha = 0.4; x.strokeStyle = toi; x.lineWidth = Math.max(0.6, w * 0.0016); for (let y = y0; y < y1; y += g) { x.beginPath(); x.moveTo(x0 - vat, y); x.lineTo(x1 + vat, y); x.stroke(); } x.globalAlpha = 1; x.fillStyle = lg(x, 0, y0, 0, y1, [[0, V.mo(toi, 0)], [1, V.mo(toi, 0.65)]]); x.fillRect(x0 - vat, y0, x1 - x0 + vat * 2, y1 - y0); x.restore(); };
    const rang = (x0, x1, y) => { const g = w * 0.03; for (let q = x0; q < x1 - g * 0.5; q += g * 1.55) { x.fillStyle = V.pha(da, toi, 0.25); x.fillRect(q, y - g * 0.95, g, g); x.fillStyle = v; x.globalAlpha = 0.7; x.fillRect(q, y - g * 0.95, g, g * 0.12); x.fillRect(q + g * 0.9, y - g * 0.95, g * 0.1, g); x.globalAlpha = 1; } };
    than(-w * 0.5, w * 0.5, -h * 0.62, 0, w * 0.02); rang(-w * 0.5, w * 0.5, -h * 0.62);
    than(-w * 0.2, w * 0.2, -h * 0.86, 0, w * 0.018); rang(-w * 0.2, w * 0.2, -h * 0.86);
    // vòm cửa
    const cw = w * 0.085, ch = h * 0.5; x.fillStyle = V.pha(da, v, 0.25); x.beginPath(); x.moveTo(-cw * 1.28, 0); x.lineTo(-cw * 1.28, -ch * 0.62); x.arc(0, -ch * 0.62, cw * 1.28, Math.PI, 0); x.lineTo(cw * 1.28, 0); x.fill(); x.fillStyle = "#12070C"; x.beginPath(); x.moveTo(-cw, 0); x.lineTo(-cw, -ch * 0.62); x.arc(0, -ch * 0.62, cw, Math.PI, 0); x.lineTo(cw, 0); x.fill();
    const m = o.mo || 0; x.save(); x.clip(); if (m) C.quang(x, 0, -ch * 0.3, cw * 2.2, "#FF9A3C", 0.8 * m); [-1, 1].forEach((s) => { const dw = cw * (1 - m * 0.72), X0 = s < 0 ? -cw : cw - dw; x.fillStyle = lg(x, X0, 0, X0 + dw, 0, [[0, "#3A1712"], [1, "#6A2C1C"]]); x.fillRect(X0, -ch * 1.1, dw, ch * 1.1); x.strokeStyle = "#220C0B"; x.lineWidth = w * 0.002; for (let i = 1; i < 4; i++) { x.beginPath(); x.moveTo(X0 + (dw * i) / 4, 0); x.lineTo(X0 + (dw * i) / 4, -ch * 1.1); x.stroke(); } x.fillStyle = "#D9A24A"; for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { x.beginPath(); x.arc(X0 + dw * (0.2 + j * 0.3), -ch * (0.1 + i * 0.16), w * 0.0032, 0, TAU); x.fill(); } }); x.restore();
    // biển hiệu
    x.fillStyle = "#3A1210"; x.beginPath(); x.roundRect(-w * 0.055, -h * 0.79, w * 0.11, h * 0.1, 3); x.fill(); x.strokeStyle = "#E9B44C"; x.lineWidth = w * 0.003; x.stroke(); if (o.bien) { x.fillStyle = "#FFDD93"; x.font = `800 ${h * 0.066}px Phudu, "Be Vietnam Pro", sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(o.bien, 0, -h * 0.738); }
    // vọng lâu hai tầng
    if (!o.do) { const tang = (y, tw, th, rw, rh) => { x.fillStyle = "#2A0F12"; x.fillRect(-tw / 2, y - th, tw, th); C.quang(x, 0, y - th * 0.4, tw * 0.6, "#FF9A3C", 0.85); for (let i = 0; i <= 6; i++) { const q = -tw / 2 + (tw * i) / 6; x.fillStyle = i > 3 ? "#B4402A" : "#7E2A20"; x.fillRect(q - w * 0.0045, y - th, w * 0.009, th); } x.fillStyle = "#8E3424"; x.fillRect(-tw * 0.54, y - th * 0.3, tw * 1.08, th * 0.07); x.fillRect(-tw * 0.54, y - th * 0.06, tw * 1.08, th * 0.08); for (let i = 0; i < 26; i++) x.fillRect(-tw * 0.53 + (tw * 1.06 * i) / 25, y - th * 0.3, w * 0.0022, th * 0.26); x.save(); x.translate(0, y - th - rh * 0.86); mai(x, rw, rh, o.ngoi || "#7C2B22", v); x.restore(); }; tang(-h * 0.88, w * 0.26, h * 0.24, w * 0.36, h * 0.2); tang(-h * 1.27, w * 0.17, h * 0.19, w * 0.27, h * 0.2); }
    x.restore();
    return { h, dinh: Y - h * 1.66 };
  };
  // Đuốc: thân cố định; lửa vẽ riêng theo t
  C.lua = (x, X, Y, s, t, a = 1) => { if (V.S) return V.S.duoc(x, X, Y, s, t, X * 0.13, a); C.quang(x, X, Y - s * 0.4, s * 4.2, "#FF8A2B", 0.55 * a * (0.9 + 0.1 * Math.sin(t * 13 + X))); [["#E2461C", 1], ["#FF9A2E", 0.72], ["#FFE9A8", 0.4]].forEach(([c, k], i) => { const l = Math.sin(t * 9 + X + i) * s * 0.16; x.fillStyle = c; x.globalAlpha = a; x.beginPath(); x.moveTo(X - s * 0.34 * k, Y); x.bezierCurveTo(X - s * 0.52 * k, Y - s * 0.5 * k, X - s * 0.12 * k + l * 0.4, Y - s * 0.7 * k, X + l, Y - s * 1.5 * k * (1 + 0.12 * Math.sin(t * 15 + i * 2 + X))); x.bezierCurveTo(X + s * 0.16 * k + l * 0.4, Y - s * 0.8 * k, X + s * 0.5 * k, Y - s * 0.4 * k, X + s * 0.32 * k, Y); x.quadraticCurveTo(X, Y + s * 0.18 * k, X - s * 0.34 * k, Y); x.fill(); x.globalAlpha = 1; }); };
  C.coc = (x, X, Y, h, w = 5) => { x.fillStyle = lg(x, X - w, 0, X + w, 0, [[0, "#1D0D12"], [0.7, "#6B3A26"], [1, "#C07A44"]]); x.fillRect(X - w / 2, Y - h, w, h); };
  // Cờ hội viền răng cưa, bay theo t; gốc là đỉnh cán
  C.co = (x, X, Y, w, h, t, c, o = {}) => {
    const n = 18, dv = o.dv || 1, P = [], wv = (u) => Math.sin(u * 5.2 - t * 5 + X * 0.02) * h * 0.1 * u + Math.sin(u * 9 - t * 7.3) * h * 0.035 * u;
    for (let i = 0; i <= n; i++) { const u = i / n; P.push([X + dv * w * u * (1 - 0.03 * Math.sin(t * 3 + u * 3)), Y + wv(u) + u * h * 0.06]); }
    const vuong = o.duoi ? 1 : 0, cao = (u) => (vuong ? h * (1 - u * 0.12) : h);
    // tua viền ngoài
    const vienC = o.vien || "#E9B44C"; x.fillStyle = V.pha(vienC, c, 0.25); x.beginPath(); x.moveTo(P[0][0], P[0][1]); const r = h * 0.09; P.forEach((p, i) => { if (i) { x.lineTo((p[0] + P[i - 1][0]) / 2, (p[1] + P[i - 1][1]) / 2 - r); x.lineTo(p[0], p[1]); } }); const E = P[n]; for (let j = 1; j <= 8; j++) { x.lineTo(E[0] + dv * r, E[1] + cao(1) * ((j - 0.5) / 8)); x.lineTo(E[0], E[1] + (cao(1) * j) / 8); } for (let i = n; i > 0; i--) { const p = P[i], q = P[i - 1]; x.lineTo((p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + cao(i / n) + r); x.lineTo(q[0], q[1] + cao((i - 1) / n)); } x.closePath(); x.fill();
    for (let i = 0; i < n; i++) { const a = P[i], b = P[i + 1], d = (b[1] - a[1]) / (w / n); x.fillStyle = d > 0 ? V.pha(c, "#FFD59A", Math.min(0.32, d * 0.75)) : V.pha(c, "#1A0610", Math.min(0.5, -d * 1.1)); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0] + dv * 0.6, b[1]); x.lineTo(b[0] + dv * 0.6, b[1] + cao((i + 1) / n)); x.lineTo(a[0], a[1] + cao(i / n)); x.fill(); }
    if (o.vuong2 !== 0) { x.strokeStyle = vienC; x.lineWidth = h * 0.028; x.globalAlpha = 0.85; x.beginPath(); const L = (m, k) => P.forEach((p, i) => { const u = i / n; if (u < 0.08 || u > 0.92) return; const y = p[1] + cao(u) * m; k ? x.lineTo(p[0], y) : x.moveTo(p[0], y); k = 1; }); L(0.12, 0); x.stroke(); x.beginPath(); L(0.88, 0); x.stroke(); x.globalAlpha = 1; }
    if (o.hieu) { const m = P[Math.round(n * 0.5)], d = (P[Math.round(n * 0.62)][1] - P[Math.round(n * 0.38)][1]) / (w * 0.24); x.save(); x.translate(m[0], m[1] + cao(0.5) / 2); x.transform(1, d * dv * 0.9, 0, 1, 0, 0); x.scale(h * 0.0066, h * 0.0066); V.phuHieu(x, o.hieu, o.mauHieu || "#FFE6AE"); x.restore(); }
  };
  C.can = (x, X, Y0, Y1, w = 4) => { x.fillStyle = lg(x, X - w / 2, 0, X + w / 2, 0, [[0, "#23100F"], [0.6, "#8A5530"], [1, "#E0A060"]]); x.fillRect(X - w / 2, Y1, w, Y0 - Y1); x.fillStyle = "#E9B44C"; x.beginPath(); x.moveTo(X, Y1 - w * 3.4); x.quadraticCurveTo(X + w * 1.5, Y1 - w * 1.4, X, Y1); x.quadraticCurveTo(X - w * 1.5, Y1 - w * 1.4, X, Y1 - w * 3.4); x.fill(); };
  // Bông lau tiền cảnh: thân mảnh uốn theo gió, bông xốp dài rủ một phía, lá hẹp
  C.lau = (x, X, Y, h, c, s, nga = 0.25, m2) => {
    const rd = C.rd(Math.round(h * 13 + X)), P = (t) => { const a = t * t; return [X + h * nga * a, Y - h * (t - 0.1 * a * nga)]; };
    x.lineCap = "round"; x.strokeStyle = c; for (let i = 0; i < 12; i++) { const a = P(i / 12), b = P((i + 1) / 12); x.lineWidth = h * 0.012 * (1.25 - i / 14); x.beginPath(); x.moveTo(...a); x.lineTo(...b); x.stroke(); }
    [[0.02, -0.34, 0.62], [0.05, 0.42, 0.5], [0.1, -0.2, 0.74], [0.16, 0.34, 0.78]].forEach(([g, d, cao]) => { const a = P(g), q = [a[0] + d * h * 0.5, Y - h * cao], e = [a[0] + d * h * 1.05, Y - h * (cao - 0.2)]; x.fillStyle = c; x.beginPath(); x.moveTo(a[0] - h * 0.008, a[1]); x.quadraticCurveTo(q[0], q[1], e[0], e[1]); x.quadraticCurveTo(q[0] + h * 0.022, q[1] + h * 0.03, a[0] + h * 0.012, a[1]); x.fill(); });
    for (let k = 0; k < 2; k++) for (let i = 0; i < 120; i++) { const t = 0.68 + (i / 120) * 0.34, p = P(t), u = (t - 0.68) / 0.34, l = h * 0.13 * Math.sin(Math.PI * (0.12 + u * 0.8)) * (0.6 + rd() * 0.5), d = rd() < 0.72 ? 1 : -0.7; x.strokeStyle = k ? m2 || c : c; x.globalAlpha = k ? 0.28 + rd() * 0.4 : 0.9; x.lineWidth = h * (k ? 0.0032 : 0.006); x.beginPath(); x.moveTo(p[0], p[1]); x.quadraticCurveTo(p[0] + d * l * 0.3, p[1] - l * 0.75, p[0] + d * l * (0.62 + nga), p[1] - l * (0.5 - u * 0.25)); x.stroke(); }
    x.globalAlpha = 1;
  };
  // Trống trận nhìn chếch: mặt trống bầu dục, tang son thếp vàng. r: bán kính mặt; e: độ dẹt ngang (1: nhìn thẳng)
  C.trong = (x, X, Y, r, e = 1, o = {}) => {
    x.save(); x.translate(X, Y); const L = r * (o.dai == null ? 1.1 : o.dai), re = r * e;
    if (e < 0.98) { // tang trống
      x.beginPath(); x.moveTo(0, -r); x.bezierCurveTo(L * 0.3, -r * 1.2, L * 0.75, -r * 1.16, L, -r * 0.92); x.ellipse(L, 0, re * 0.92, r * 0.92, 0, -1.5708, 1.5708); x.bezierCurveTo(L * 0.75, r * 1.16, L * 0.3, r * 1.2, 0, r); x.closePath(); x.fillStyle = lg(x, 0, -r * 1.2, 0, r * 1.2, o.mau ? [[0, V.pha(o.mau, "#FFD9A0", 0.45)], [0.16, o.mau], [0.6, V.pha(o.mau, "#1A0610", 0.42)], [1, V.pha(o.mau, "#14040C", 0.82)]] : [[0, "#F0793C"], [0.16, "#C5301D"], [0.6, "#7E1716"], [1, "#2A0A12"]]); x.fill(); x.save(); x.clip(); x.strokeStyle = "rgba(40,6,10,.45)"; x.lineWidth = r * 0.012; for (let i = 0; i < 13; i++) { const q = -1 + i / 6; x.beginPath(); x.moveTo(0, q * r); x.bezierCurveTo(L * 0.3, q * r * 1.2, L * 0.75, q * r * 1.16, L * 1.2, q * r * 0.92); x.stroke(); } x.strokeStyle = "#E9B44C"; x.lineWidth = r * 0.05; [0.2, 0.86].forEach((q) => { x.beginPath(); x.ellipse(L * q, 0, re, r * (1 + 0.16 * Math.sin(q * 3.1)), 0, -1.5708, 1.5708); x.stroke(); });
      x.fillStyle = "#E9B44C"; x.globalAlpha = 0.9; x.save(); x.translate(L * 0.62, -r * 0.1); x.scale(r * 0.0062, r * 0.0085); V.phuHieu(x, o.hieu || "lac", "#E9B44C"); x.restore(); x.restore(); }
    x.fillStyle = "#4A1010"; x.beginPath(); x.ellipse(0, 0, re * 1.045, r * 1.045, 0, 0, TAU); x.fill(); x.fillStyle = lg(x, 0, -r, 0, r, o.mau ? [[0, V.pha(o.mau, "#FFD9A0", 0.4)], [0.4, V.pha(o.mau, "#1A0610", 0.12)], [1, V.pha(o.mau, "#14040C", 0.65)]] : [[0, "#F0793C"], [0.4, "#B72A1C"], [1, "#4A0F14"]]); x.beginPath(); x.ellipse(0, 0, re * 1.02, r * 1.02, 0, 0, TAU); x.fill();
    x.fillStyle = "#FFD98A"; for (let i = 0; i < 44; i++) { const g = (i / 44) * TAU; x.beginPath(); x.ellipse(Math.cos(g) * re * 0.965, Math.sin(g) * r * 0.965, r * 0.02 * Math.max(0.4, e), r * 0.02, 0, 0, TAU); x.fill(); }
    x.fillStyle = rg(x, -re * 0.25, -r * 0.35, r * 1.5, [[0, "#FFF0CF"], [0.45, "#EBCB95"], [0.8, "#C08A55"], [1, "#7A4630"]]); x.beginPath(); x.ellipse(0, 0, re * 0.91, r * 0.91, 0, 0, TAU); x.fill(); x.save(); x.clip(); x.scale(e, 1); C.saoDong(x, 0, 0, r * 0.84, "#7E2F1D", 0.55); x.restore();
    x.strokeStyle = "rgba(60,16,14,.6)"; x.lineWidth = r * 0.02; x.beginPath(); x.ellipse(0, 0, re * 0.91, r * 0.91, 0, 0, TAU); x.stroke();
    x.restore();
  };
  C.gia = (x, X, Y, r, w) => { const y1 = Y + r * 1.62; x.strokeStyle = "#3B1512"; x.lineCap = "round"; x.lineJoin = "round"; [[-1, 1], [1, 1]].forEach(([s]) => { x.strokeStyle = lg(x, X - w, 0, X + w, 0, [[0, "#2A0D10"], [1, "#9C4A2C"]]); x.lineWidth = r * 0.13; x.beginPath(); x.moveTo(X + s * w * 0.9, y1); x.quadraticCurveTo(X + s * w * 0.62, Y + r * 0.9, X + s * w * 0.72, Y - r * 0.1); x.stroke(); x.lineWidth = r * 0.1; x.beginPath(); x.moveTo(X + s * w * 0.72, Y - r * 0.1); x.bezierCurveTo(X + s * w * 0.76, Y - r * 0.5, X + s * w * 1.1, Y - r * 0.4, X + s * w * 0.98, Y - r * 0.14); x.stroke(); }); x.lineWidth = r * 0.12; x.beginPath(); x.moveTo(X - w * 0.98, y1); x.lineTo(X + w * 0.98, y1); x.moveTo(X - w * 0.76, Y + r * 1.12); x.lineTo(X + w * 0.76, Y + r * 1.12); x.stroke(); };
  // Hạt nhiễu: chất sơn mài
  C.hat = (n = 180, a = 26) => { const c = V.mk(n, n), x = c.getContext("2d"), d = x.createImageData(n, n), r = C.rd(9); for (let i = 0; i < d.data.length; i += 4) { const v = r() < 0.5 ? 0 : 255; d.data[i] = v; d.data[i + 1] = v * 0.9; d.data[i + 2] = v * 0.75; d.data[i + 3] = r() * a; } x.putImageData(d, 0, 0); return c; };
  C.phuHat = (x, w, h, a) => { x.save(); x.globalCompositeOperation = "overlay"; x.fillStyle = x.createPattern(C.hat(200, a || 34), "repeat"); x.fillRect(0, 0, w, h); x.restore(); };
  C.toiGoc = (x, w, h, a = 0.6, c = "#0B0408") => { x.fillStyle = rg(x, w / 2, h * 0.5, Math.hypot(w, h) * 0.58, [[0.45, V.mo(c, 0)], [1, V.mo(c, a)]]); x.fillRect(0, 0, w, h); };

  /* ================= SÂN KHẤU =================
     s = V.canh(el, { cao: 900, veNen(x, s), ve(x, dt, t, s) }): lớp nền chỉ vẽ lại khi gọi s.lamNen(); lớp động vẽ mỗi khung hình.
     Toạ độ ảo cao 900; s.VW là bề ngang ảo (đổi theo tỉ lệ màn). Khung dọc: rộng ảo o.docW, s.VH lớn hơn 900.
     Máy quay (s.nhin) dùng phép biến đổi CSS nên phóng, rung không tốn công vẽ lại. */
  V.canh = (el, o = {}) => {
    const hop = document.createElement("div"), n = document.createElement("canvas"), d = document.createElement("canvas");
    hop.className = "sn-cam"; n.className = "sn-n"; d.className = "sn-d"; hop.append(n, d); el.prepend(hop);
    const xn = n.getContext("2d", { alpha: false }), xd = d.getContext("2d"), it = San.it();
    const s = { hop, n, d, xn, xd, VW: 1600, VH: 900, K: 1, net: 1, t: 0, doc: false, rung: 0, fps: 60, cam: { z: 1, x: 0.5, y: 0.5, tz: 1, tx: 0.5, ty: 0.5, k: 3 } };
    let w = 0, h = 0, raf = 0, lt = 0, ngung = false, dem = 0, tong = 0, bo = false, csCu = "";
    if (o.trong) n.style.display = "none"; // sân khấu trong suốt, đặt trên nền có sẵn
    s.lamNen = () => { if (!w || o.trong) return; xn.setTransform(s.K, 0, 0, s.K, 0, 0); xn.globalAlpha = 1; xn.globalCompositeOperation = "source-over"; o.veNen && o.veNen(xn, s); };
    const doKhung = () => {
      const r = el.getBoundingClientRect();
      if (r.width < 10 || r.height < 10) return;
      w = r.width; h = r.height;
      const dpr = Math.min(o.dpr || 1.5, devicePixelRatio || 1) * s.net;
      s.doc = h > w * 1.05;
      if (s.doc) { s.VW = o.docW || 700; s.VH = (s.VW * h) / w; } else { s.VH = o.cao || 900; s.VW = (s.VH * w) / h; if (o.minW && s.VW < o.minW) { s.VW = o.minW; s.VH = (s.VW * h) / w; } }
      (o.trong ? [d] : [n, d]).forEach((c) => { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); });
      s.K = d.width / s.VW;
      s.w = w; s.h = h;
      o.doi && o.doi(s);
      s.lamNen();
    };
    s.nhin = (z = 1, x = 0.5, y = 0.5, k = 3) => Object.assign(s.cam, { tz: it ? 1 : z, tx: x, ty: y, k });
    s.lac = (m) => { if (!it) s.rung = Math.max(s.rung, m); };
    const khung = (t) => {
      if (bo) return;
      raf = requestAnimationFrame(khung);
      if (document.hidden || ngung || !w) return void (lt = t);
      const g = lt ? t - lt : 16, dt = Math.min(0.1, g / 1000), v0 = performance.now();
      lt = t; s.t += dt;
      const c = s.cam, q = Math.min(1, dt * c.k); c.z += (c.tz - c.z) * q; c.x += (c.tx - c.x) * q; c.y += (c.ty - c.y) * q;
      s.rung *= Math.exp(-7 * dt); if (s.rung < 0.01) s.rung = 0;
      const rx = s.rung ? (Math.random() - 0.5) * s.rung * 22 : 0, ry = s.rung ? (Math.random() - 0.5) * s.rung * 16 : 0;
      const cs = Math.abs(c.z - 1) < 0.001 && !s.rung ? "none" : `translate(${rx.toFixed(1)}px,${ry.toFixed(1)}px) scale(${c.z.toFixed(4)})`;
      if (cs !== csCu) { hop.style.transform = csCu = cs; hop.style.transformOrigin = `${(c.x * 100).toFixed(2)}% ${(c.y * 100).toFixed(2)}%`; }
      xd.setTransform(1, 0, 0, 1, 0, 0); xd.globalAlpha = 1; xd.globalCompositeOperation = "source-over"; xd.clearRect(0, 0, d.width, d.height); xd.setTransform(s.K, 0, 0, s.K, 0, 0);
      try { o.ve && o.ve(xd, dt, s.t, s); } catch (e) { if (!s.loi) { s.loi = e; console.error(e); } }
      s.ms = (s.ms || 0) * 0.95 + (performance.now() - v0) * 0.05; // thời gian vẽ trung bình một khung
      // Máy yếu: giảm độ nét một nấc để giữ chuyển động mượt
      if (g < 250) { tong += g; if (++dem === 90) { s.fps = 90000 / tong; if (tong / 90 > 25 && s.net > 0.62 && !window.SAN_ANH) { s.net *= 0.82; doKhung(); } dem = tong = 0; } }
    };
    const ob = new ResizeObserver(() => { const r = el.getBoundingClientRect(); if (Math.abs(r.width - w) > 1 || Math.abs(r.height - h) > 1) doKhung(); });
    ob.observe(el);
    doKhung();
    raf = requestAnimationFrame(khung);
    s.ngung = (on) => (ngung = on);
    s.huy = () => { bo = true; cancelAnimationFrame(raf); ob.disconnect(); hop.remove(); };
    return s;
  };

  /* ================= TÒ HE DỰNG SẴN =================
     V.nv(mã, {tt, pha, co, mau}) → canvas hoặc null nếu đang dựng · V.dai(mã, {tt, co, mau}) → dải khung hình hoặc null */
  const kho = new Map(), KN = /iPhone|iPad|Android|Mobile/.test(navigator.userAgent) || navigator.maxTouchPoints > 1 ? 90 : 260;
  const lay = (k, f) => {
    let o = kho.get(k);
    if (!o) {
      if (kho.size > KN) kho.delete(kho.keys().next().value);
      o = { v: null }; kho.set(k, o);
      Promise.resolve().then(f).then((v) => (o.v = v), (e) => console.warn("Tò He", e));
    } else { kho.delete(k); kho.set(k, o); }
    return o.v;
  };
  const cx = (co) => Math.round(co / 20) * 20;
  // sang: kiểu nắng trong V.S.KIEU (bỏ bóng có sẵn dưới chân, sân khấu tự đổ bóng); den: "t" | "p" chỉ lấy phần ánh lửa hắt từ bên ấy
  V.nv = (ma, { tt = "thuong", pha, co = 200, mau, khung = "than", sang, den, dui, nguocSo } = {}) => {
    co = cx(co);
    return lay(["n", ma, tt, pha, co, mau, khung, sang, den, dui, nguocSo ? 1 : 0].join("|"), () => L360.TH.canvas(ma, Object.assign({ tt, pha, co, mau2: mau, khung, dui, nguocSo }, sang ? { bong: false } : {})).then((k) => (den && V.S ? V.S.hat(k, den) : sang && V.S ? V.S.vien(k, V.S.KIEU[sang]) : k)));
  };
  // Dựng dải nhiều khung: xếp hàng, mỗi lúc một dải để màn hình không khựng
  let hang = Promise.resolve();
  V.dai = (ma, { tt = "chay", co = 100, n = 8, mau, sang, dui } = {}) => { co = cx(co); return lay(["d", ma, tt, co, n, mau, sang, dui].join("|"), () => (hang = hang.catch(() => {}).then(() => L360.TH.dai(ma, { tt, co, n, mau2: mau, dui })).then((v) => { if (sang && V.S) V.S.vien(v.anh, Object.assign({}, V.S.KIEU[sang], { n: v.n, tai: 1, chan: 0.945, day: 0.011 })); return new Promise((r) => setTimeout(() => r(v), 8)); }))); };
  V.CHAN = () => (L360.TH && L360.TH.CHAN) || 0.94;
  // Vẽ một Tò He đứng tại (X, Y) là gót chân; cao: chiều cao cả khung ảnh. Chưa dựng xong thì vẽ khối bột cùng màu
  V.datNv = (x, c, X, Y, cao, { lat, r = 0, mo = 1, sx = 1, sy = 1, mau = "#8A5236" } = {}) => {
    x.save(); x.translate(X, Y); if (r) x.rotate(r); x.scale((lat ? -1 : 1) * sx, sy); if (mo < 1) x.globalAlpha *= mo;
    if (c) { const w = (cao * c.width) / c.height; x.drawImage(c, -w / 2, -cao * V.CHAN(), w, cao); }
    else { x.fillStyle = mau; x.globalAlpha *= 0.6; x.beginPath(); x.ellipse(0, -cao * 0.34, cao * 0.2, cao * 0.34, 0, 0, TAU); x.fill(); }
    x.restore();
  };
  // Hộp ôm sát phần nhìn thấy của một hình: [trái, trên, phải, dưới] theo tỉ lệ; bỏ bóng, tia sáng mờ
  const hopNho = new WeakMap();
  V.hop = (c) => { if (hopNho.has(c)) return hopNho.get(c); const n = 96, m = Math.round((n * c.height) / c.width), k = V.mk(n, m), y = k.getContext("2d", { willReadFrequently: true }); y.drawImage(c, 0, 0, n, m); const d = y.getImageData(0, 0, n, m).data; let a = n, b = m, e = 0, f = 0; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) if (d[(j * n + i) * 4 + 3] > 120) { a = Math.min(a, i); b = Math.min(b, j); e = Math.max(e, i + 1); f = Math.max(f, j + 1); } const r = e > a ? [a / n, b / m, e / n, f / m] : [0, 0, 1, 1]; hopNho.set(c, r); k.width = k.height = 0; return r; };
  // Người nhỏ trong đám đông: chỉ để Tò He và đồ mặc, bỏ hào quang, đồ bay quanh người và bạn đồng hành cho đỡ rối
  const kGon = new Map();
  V.gon = (ma) => { if (!kGon.has(ma)) { const T = L360.TH; kGon.set(ma, T.ma(Object.assign({}, T.doc(ma), { hieu: 0, thu: 0, ma: "" }))); } return kGon.get(ma); };
  /* Vinh danh trên ba trống đồng dùng chung, mọi trò một kiểu.
     E: khung .tt-vd · o: { h1, ts: [{i, ten, chu, mo}], ds: [{av, ten, chu}], mau: [đậm, sáng], SD, SG (hai lớp ánh sáng), S (cảnh canvas), con(): còn đứng ở màn này } → { huy() } */
  V.vinhDanh = (el, E, o) => {
    const { Canh, TH, Arena: A, u } = L360, T = San.T, it = San.it(), { SD, SG, S, ds: l } = o, VD = Canh.bucVD, TR = [1, 2, 3].map(Canh.trong), CAO = [322, 276, 258], px = (n) => (n * S.w) / S.VW, nv = [], $ = (q) => E.querySelector(q);
    E.innerHTML = `<h1>${o.h1}</h1><p class="ts">${o.ts.map((h) => `<span class="${h.mo ? "mo" : ""}" style="--c:${San.DOI[h.i].m}"><i>${San.hieu(h.i)}</i>${h.ten} <b>${h.chu}</b></span>`).join("")}</p><div class="buc">${[1, 2, 0].map((j) => (l[j] || j < 1 ? `<img src="${TR[j].src}" alt="Hạng ${j + 1}" data-de-duoc style="left:${VD[j].x - TR[j].mat.x * VD[j].k}px;bottom:${VD[j].mat + TR[j].mat.y * VD[j].k - TR[j].h * VD[j].k}px;width:${TR[j].w * VD[j].k}px">` : "")).join("")}${l.map((p, j) => { const cao = CAO[j], w1 = (cao * 304) / 380, tt = j ? "vui" : "reo", dinh = Math.min(...[0, 0.2, 0.4, 0.6, 0.8].map((pha) => TH.hop(p.av, { khung: "than", tt, co: w1, pha, dauHieu: false }).y)); return `<div class="nv" data-j="${j}" style="left:${VD[j].x - w1 / 2}px;bottom:${VD[j].mat - cao * (1 - A.CHAN())}px;width:${w1}px;height:${cao}px"></div><p class="ten" data-j="${j}" style="left:${VD[j].x}px;bottom:${VD[j].mat + cao * A.CHAN() - dinh + 12}px"><b>${u.esc(p.ten)}</b><span>${p.chu}</span></p>`; }).join("")}</div>`;
    l.map((_, i) => l.length - 1 - i).forEach((j, i) => setTimeout(() => {
      const n = $(`.nv[data-j="${j}"]`), t = $(`.ten[data-j="${j}"]`); if (!n || !o.con()) return;
      nv.push(TH.song(n, l[j].av, { tt: j ? "vui" : "reo", sang: { vien: "#FFC98A", huong: [-0.8, -0.6], vien2: "#8FD0E8", huong2: [0.8, -0.6], troi: "#3A2208", dam: 0.1 }, dat: { rx: TR[j].mat.rx * VD[j].k, ry: TR[j].mat.ry * VD[j].k, mau: "#1E0D03", bong: 0.62, phan: 0.16 } }));
      n.classList.add("hien"); t.classList.add("hien"); T.trong(0.8);
      const g = el.getBoundingClientRect(), r = n.getBoundingClientRect(), X = r.left - g.left + r.width / 2, Y = r.bottom - g.top - r.height * (1 - A.CHAN());
      SD && SD.den("b" + j, { x: X, y: -20, tx: X, ty: Y, rong: px(300), mau: ["#FFE3A6", "#E9F2F0", "#FFD9B8"][j], manh: 0.85 }); SD && !it && SD.vong(X, Y, { mau: "#FFE3B0", co: px(420), det: 0.2, t: 800 });
      if (!j && SG && !it) { SD.tia("w", { x: X, y: Y - px(170), co: px(900), mau: "#FFD98A", manh: 0.5 }); [[0.16, -62], [0.84, -118]].forEach(([p, goc]) => SG.phao(S.w * p, S.h, { goc, luc: 1.4 * px(1), so: 90, mau: [...o.mau, "#FFE08A", "#FFFFFF"] })); SG.kim({ so: 60 }); }
    }, it ? 0 : 500 + i * 1300));
    T.thang(); L360.AN && L360.AN.khuc && L360.AN.khuc("vinhdanh");
    return { huy() { nv.splice(0).forEach((n) => n.huy()); } };
  };

  V.bong = (x, X, Y, r, a = 0.4) => { x.fillStyle = `rgba(14,4,12,${a})`; x.beginPath(); x.ellipse(X, Y, r, r * 0.2, 0, 0, TAU); x.fill(); };

  /* ================= HẠT ================= */
  V.hat = (N = 260) => {
    const HA = Array.from({ length: N }, () => ({ s: 0 })); let hi = 0;
    return {
      ban(X, Y, n, o) { for (let i = 0; i < n; i++) { const h = HA[(hi = (hi + 1) % N)], g = o.g == null ? Math.random() * 6.28 : o.g + (Math.random() - 0.5) * (o.xoe || 1), v = o.v * (0.3 + Math.random() * 0.7); Object.assign(h, { x: X + (Math.random() - 0.5) * (o.rong || 0), y: Y + (Math.random() - 0.5) * (o.cao || 0), vx: Math.cos(g) * v, vy: Math.sin(g) * v, n: o.n == null ? 500 : o.n, s: (o.s || 0.8) * (0.6 + Math.random() * 0.4), r: (o.r || 5) * (0.5 + Math.random() * 0.8), c: [].concat(o.c)[i % [].concat(o.c).length], l: o.l || "tan", mo: o.mo, a: Math.random() * 6, w: (Math.random() - 0.5) * 10 }); h.s0 = h.s; } },
      // tan: đốm sáng · bui: bụi mềm · lua: tàn lửa bay lên · cat: hạt li ti · giay: pháo giấy ánh kim
      ve(x, dt) {
        for (const h of HA) if (h.s > 0) {
          h.s -= dt; h.vy += h.n * dt; h.vx *= 1 - 1.6 * dt; if (h.l === "lua") h.vx += Math.sin(h.a + h.s * 7) * 90 * dt; if (h.l === "giay" && h.vy > 210) h.vy = 210; h.x += h.vx * dt; h.y += h.vy * dt; h.a += h.w * dt;
          const q = San.kep(h.s / h.s0, 0, 1);
          if (h.l === "bui" && V.S) { const r = h.r * (2.6 + (1 - q) * 4); x.globalAlpha = q * (h.mo || 0.4); x.drawImage(V.S.dom(h.c), h.x - r, h.y - r * 0.8, r * 2, r * 1.6); }
          else if ((h.l === "lua" || h.l === "tan") && V.S) { const f = h.l === "lua" ? 0.55 + 0.45 * Math.sin(h.s * 23 + h.w) : 1, r = h.r * (h.l === "lua" ? 3.4 : 2.8) * (0.5 + q * 0.5); x.globalCompositeOperation = "lighter"; x.globalAlpha = Math.min(1, q * 2.2) * f; x.drawImage(V.S.dom(h.c), h.x - r, h.y - r, r * 2, r * 2); x.globalCompositeOperation = "source-over"; x.fillStyle = "#FFF3CF"; x.beginPath(); x.arc(h.x, h.y, h.r * 0.42 * (0.4 + q * 0.6), 0, 7); x.fill(); }
          else if (h.l === "giay") { const k = Math.cos(h.a * 1.7), m = Math.abs(k); x.save(); x.globalAlpha = Math.min(1, q * 3); x.translate(h.x, h.y); x.rotate(h.a * 0.6); x.scale(1, m * 0.85 + 0.12); x.fillStyle = h.c; x.fillRect(-h.r, -h.r * 0.62, h.r * 2, h.r * 1.24); x.fillStyle = k > 0 ? "#FFFFFF" : "#1A0610"; x.globalAlpha *= k > 0 ? Math.pow(m, 6) * 0.85 : 0.22; x.fillRect(-h.r, -h.r * 0.62, h.r * 2, h.r * 1.24); x.restore(); }
          else { x.globalAlpha = Math.min(1, q * 2); x.fillStyle = h.c; x.beginPath(); x.arc(h.x, h.y, h.r * (0.4 + q * 0.6), 0, 7); x.fill(); }
        }
        x.globalAlpha = 1;
      },
      het() { HA.forEach((h) => (h.s = 0)); }
    };
  };
  // Chữ bay lên rồi tan (điểm cộng, tên)
  V.chuBay = () => {
    const B = [];
    return {
      them: (s, X, Y, { c = "#FFE3A0", co = 54, d = 1.5, len = 70 } = {}) => B.push({ s, x: X, y: Y, c, co, d, len, t: 0 }),
      ve(x, dt) { for (let i = B.length - 1; i >= 0; i--) { const f = B[i]; f.t += dt; const q = f.t / f.d; if (q >= 1) { B.splice(i, 1); continue; } x.globalAlpha = q < 0.12 ? q / 0.12 : 1 - San.muot((q - 0.6) / 0.4); x.font = `900 ${f.co}px Phudu`; x.textAlign = "center"; x.lineWidth = f.co * 0.16; x.strokeStyle = "#1B0810"; x.lineJoin = "round"; const s = q < 0.16 ? 1.5 - (q / 0.16) * 0.5 : 1; x.save(); x.translate(f.x, f.y - San.muot(q) * f.len); x.scale(s, s); x.strokeText(f.s, 0, 0); x.fillStyle = f.c; x.fillText(f.s, 0, 0); x.restore(); x.globalAlpha = 1; } }
    };
  };

  /* ================= TIẾNG ĐỘNG ================= tổng hợp bằng Web Audio, không dùng tệp âm thanh */
  const T = (San.T = { ctx: null, bat: true }); let ra, vang, nhieu;
  const im = () => !T.ctx || !T.bat || (L360.AN && L360.AN.dangTat && L360.AN.dangTat("hieu")) || document.hidden;
  T.mo = () => {
    if (T.ctx) return T.ctx.state === "suspended" && T.ctx.resume().catch(() => {});
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const c = (T.ctx = new AC({ latencyHint: "interactive" })), n = c.createDynamicsCompressor();
    n.threshold.value = -14; n.ratio.value = 5; n.connect(c.destination); ra = c.createGain(); ra.gain.value = 0.85; ra.connect(n);
    const dai = Math.floor(c.sampleRate * 1.7), b = c.createBuffer(2, dai, c.sampleRate); for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); for (let i = 0; i < dai; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / dai, 3.2); }
    vang = c.createConvolver(); vang.buffer = b; const g = c.createGain(); g.gain.value = 0.3; vang.connect(g); g.connect(ra);
    const m = c.sampleRate, q = c.createBuffer(1, m, m), e = q.getChannelData(0); for (let i = 0; i < m; i++) e[i] = Math.random() * 2 - 1; nhieu = q; c.resume().catch(() => {});
  };
  ["pointerdown", "keydown", "touchend"].forEach((e) => addEventListener(e, () => T.dung && T.mo(), { capture: true, passive: true }));
  T.gio = () => (T.ctx ? T.ctx.currentTime : performance.now() / 1000);
  const bao = (g, t, a, d, v) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); };
  const am = (t, f, d, v, { loai = "sine", truot = 0, a = 0.003, vg = 1 } = {}) => { if (im()) return; const c = T.ctx, o = c.createOscillator(), g = c.createGain(); o.type = loai; o.frequency.setValueAtTime(f, t); if (truot) o.frequency.exponentialRampToValueAtTime(f * truot, t + d * 0.5); bao(g, t, a, d, v); o.connect(g); g.connect(ra); if (vg) g.connect(vang); o.start(t); o.stop(t + a + d + 0.05); };
  const xi = (t, d, v, { f = 1000, q = 1, loai = "bandpass", a = 0.002, vg = 1, truot = 0 } = {}) => { if (im()) return; const c = T.ctx, s = c.createBufferSource(), g = c.createGain(), l = c.createBiquadFilter(); s.buffer = nhieu; s.loop = true; l.type = loai; l.frequency.setValueAtTime(f, t); if (truot) l.frequency.exponentialRampToValueAtTime(f * truot, t + d); l.Q.value = q; bao(g, t, a, d, v); s.connect(l); l.connect(g); g.connect(ra); if (vg) g.connect(vang); s.start(t, Math.random() * 0.5); s.stop(t + a + d + 0.05); };
  Object.assign(T, { am, xi });
  const L = (t) => (t == null ? T.gio() : Math.max(t, T.gio()));
  T.trong = (k = 1, t) => { t = L(t); am(t, 168 * (0.96 + k * 0.05), 0.62, 0.95 * k, { truot: 0.33 }); am(t, 262, 0.2, 0.34 * k, { truot: 0.5 }); am(t, 410, 0.09, 0.16 * k, { loai: "triangle", truot: 0.6 }); xi(t, 0.06, 0.5 * k, { f: 1900, q: 0.7 }); xi(t, 0.22, 0.24 * k, { f: 300, q: 0.8 }); };
  T.trongXa = (k = 0.4, t) => { t = L(t); am(t, 112, 0.42, 0.6 * k, { truot: 0.45 }); xi(t, 0.05, 0.14 * k, { f: 700 }); };
  T.go = (t, cao = 0, v = 1) => { t = L(t); am(t, cao ? 1240 : 930, 0.07, 0.42 * v, { loai: "triangle", truot: 0.86 }); xi(t, 0.025, 0.2 * v, { f: 2600, q: 2 }); };
  T.chieng = (v = 0.4, t) => { t = L(t); [[1, 1], [1.48, 0.6], [2.02, 0.5], [2.74, 0.34], [3.76, 0.22], [5.1, 0.12]].forEach(([k, a], i) => am(t, 132 * k, 2.9 - i * 0.35, v * a * 0.5, { a: 0.012 })); xi(t, 0.4, v * 0.12, { f: 2400, q: 0.6 }); };
  T.ho = (v = 0.5, t) => { t = L(t); if (im()) return; for (let i = 0; i < 7; i++) { const d = t + Math.random() * 0.05, f = 190 + Math.random() * 170, c = T.ctx, o = c.createOscillator(), g = c.createGain(), l = c.createBiquadFilter(), l2 = c.createBiquadFilter(); o.type = "sawtooth"; o.frequency.setValueAtTime(f * 0.86, d); o.frequency.linearRampToValueAtTime(f * 1.12, d + 0.09); o.frequency.exponentialRampToValueAtTime(f * 0.7, d + 0.36); l.type = "bandpass"; l.frequency.value = 820 + Math.random() * 160; l.Q.value = 4; l2.type = "bandpass"; l2.frequency.value = 1600; l2.Q.value = 5; bao(g, d, 0.03, 0.34, v * 0.4); o.connect(l); o.connect(l2); l.connect(g); l2.connect(g); g.connect(ra); g.connect(vang); o.start(d); o.stop(d + 0.5); } xi(t, 0.3, v * 0.16, { f: 900, q: 0.7, a: 0.03 }); };
  const NG = (T.NG = [293.7, 329.6, 392, 440, 493.9, 587.3, 659.3, 784, 880, 987.8, 1174.7]); // ngũ cung
  T.day = (f, v = 0.2, t, d = 0.9) => { t = L(t); am(t, f, d, v, { loai: "triangle" }); am(t, f * 2.004, d * 0.6, v * 0.35); xi(t, 0.018, v * 0.5, { f: f * 5, q: 2 }); };
  T.dungCau = () => { const t = T.gio(); [2, 4, 5, 7].forEach((i, k) => T.day(NG[i], 0.3, t + k * 0.075, 0.8)); T.trongXa(0.6, t); };
  T.saiCau = () => { const t = T.gio(); T.day(NG[1] / 2, 0.3, t, 0.6); T.day(NG[0] / 2, 0.3, t + 0.14, 0.9); };
  T.cham = () => T.go(null, 1, 0.7);
  T.va = (v = 0.5) => { const t = T.gio(); xi(t, 0.12, v * 0.7, { f: 2800, q: 1.4, truot: 0.4 }); am(t, 520 + Math.random() * 300, 0.1, v * 0.14, { loai: "square", truot: 0.6 }); am(t, 96, 0.28, v * 0.7, { truot: 0.5 }); };
  T.do = () => { const t = T.gio(); xi(t, 0.9, 0.7, { f: 420, q: 0.5, truot: 0.35 }); am(t, 62, 0.8, 0.8, { truot: 0.5 }); for (let i = 0; i < 7; i++) xi(t + 0.1 + Math.random() * 0.5, 0.07, 0.3, { f: 600 + Math.random() * 900, q: 1.2 }); };
  T.thang = () => { const t = T.gio(); T.chieng(0.7, t); [0, 0.25, 0.5, 0.625, 0.75].forEach((k) => T.trong(0.8, t + k * 1.1)); [0, 2, 3, 5, 7, 8].forEach((i, k) => T.day(NG[i], 0.36, t + 0.1 + k * 0.13, 1.4)); T.ho(0.6, t + 0.85); };
  T.vut = (v = 0.3, len = 1) => xi(T.gio(), 0.35, v, { f: len ? 500 : 1800, q: 0.8, truot: len ? 3.2 : 0.3, a: 0.05 });
  T.nac = (i, v = 0.26) => T.day(NG[Math.min(NG.length - 1, i)], v, null, 0.5);
})();
