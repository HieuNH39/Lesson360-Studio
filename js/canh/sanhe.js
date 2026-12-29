/* Sân bóng hè phố – phần động: quả bóng nảy rồi vào rổ, lưới tung, loa nhún theo nhịp, đôi giày treo dây đung đưa, chim lượn trên mái,
   máy bay kéo vệt, lá bàng rơi. Tiến độ tăng thì nắng chiều dịu dần sang chạng vạng, đèn sân và cửa sổ bật sáng. */
(function () {
  const C = L360.Canh, { TAU, kep, muot, rd, lerp, mk } = C.ve;
  const H = {
    ngang: { vx: 1050, vy: 446, by: 612, F: 1000, ro: [1050, 289, 107], kx: 1, cua: [[335, 256], [13, 358], [174, 460], [335, 460], [1275, 215], [1544, 215], [1275, 328], [1409, 328], [1409, 442], [1544, 442]], den: [1010, 128], giay: [742, 176], loa: [1398, 742, 1.12], cay: [0, 420, 60, 330] },
    doc: { vx: 450, vy: 800, by: 1010, F: 1180, ro: [450, 625.6, 127], kx: 0.5, cua: [[125, 601], [125, 718], [754, 450], [754, 575], [754, 823]], den: [604, 440], giay: [452, 476], loa: [746, 1128, 0.92], cay: [0, 270, 300, 560] }
  };
  const E = 1.55, g0 = 9.8;
  // các chặng bay của bóng: [thời lượng, X0, Z0, h0, X1, Z1, h1, cao đỉnh]
  const CH = (() => { const L = []; const cung = (a, b, dinh) => { const t1 = Math.sqrt((2 * (dinh - a[2])) / g0), t2 = Math.sqrt((2 * (dinh - b[2])) / g0); L.push([t1 + t2, a, b, dinh, t1]); }; cung([-7.4, 5.9, 0], [-5.4, 6.1, 0], 1.25); cung([-5.4, 6.1, 0], [-3.7, 6.6, 0], 1.1); cung([-3.7, 6.6, 0], [-2.4, 7.2, 0], 1.0); cung([-2.4, 7.2, 0], [0, 8.95, 3.05], 4.35); cung([0, 8.95, 3.05], [0.12, 8.85, 0], 3.06); cung([0.12, 8.85, 0], [1.15, 8.3, 0], 0.85); cung([1.15, 8.3, 0], [2, 7.85, 0], 0.42); cung([2, 7.85, 0], [2.7, 7.5, 0], 0.18); L.push([3.2, [2.7, 7.5, 0], [9.5, 6.4, 0], 0, 0]); return L; })(), VAO = CH.slice(0, 4).reduce((a, q) => a + q[0], 0), TONG = CH.reduce((a, q) => a + q[0], 0), CK = TONG + 2.2;
  const bong = (u) => { let k = 0; while (k < CH.length && u > CH[k][0]) u -= CH[k++][0]; if (k >= CH.length) return null; const [T, a, b, d, t1] = CH[k], q = u / T; let h = d ? d - (g0 / 2) * (u - t1) * (u - t1) : 0; return { X: lerp(a[0], b[0], d ? q : 1 - (1 - q) ** 1.6), Z: lerp(a[1], b[1], q), h: Math.max(0, h), k }; };
  C.them("sanhe", {
    anh: { ngang: ["n1"], doc: ["d1"], chung: ["v"] }, t0: 3.05, diu: 0.55, em: 0.7, emDam: 0.4, emMau: "#7A4038",
    dung(S) {
      const g = S.g || (S.g = {}), h = (g.h = S.doc ? H.doc : H.ngang), A = S.anh[S.doc ? "d1" : "n1"], r = rd(7);
      // bản chạng vạng: phủ lam lên trời và sân, giữ ấm chân trời (vẽ một lần)
      { const c = mk(A.width, A.height), y = c.getContext("2d"), q = c.height / S.H; y.drawImage(A, 0, 0); y.globalCompositeOperation = "multiply"; const l = y.createLinearGradient(0, 0, 0, c.height); [[0, "#476C92"], [(h.by * 0.42) / S.H, "#7C8FA6"], [(h.by * 0.86) / S.H, "#E0A08C"], [h.by / S.H, "#8C8FA4"], [1, "#5C7694"]].forEach(([p, m]) => l.addColorStop(p, m)); y.fillStyle = l; y.fillRect(0, 0, c.width, c.height); y.globalCompositeOperation = "lighter"; const s = (X, Y, R, m, a) => { const z = y.createRadialGradient(X * q, Y * q, 0, X * q, Y * q, R * q); z.addColorStop(0, m); z.addColorStop(1, "rgba(0,0,0,0)"); y.globalAlpha = a; y.fillStyle = z; y.fillRect((X - R) * q, (Y - R) * q, 2 * R * q, 2 * R * q); }; h.cua.forEach(([X, Y]) => s(X, Y, 62, "#FFB45A", 0.75)); s(h.den[0], h.den[1], 210, "#FFE9BC", 0.5); s(h.vx, h.by + 110, S.doc ? 420 : 560, "#FFD9A0", 0.24); g.toi = c; }
      if (S.may) { // máy học sinh: hoà ảnh với màu kem để chữ tối dễ đọc
        for (const f of ["sang", "toi2"]) { const c = mk(A.width, A.height), y = c.getContext("2d"); y.drawImage(f === "sang" ? A : g.toi, 0, 0); y.globalAlpha = 0.34; y.fillStyle = "#FBE3C4"; y.fillRect(0, 0, c.width, c.height); g[f] = c; } }
      g.la = Array.from({ length: S.may ? 4 : 9 }, () => [lerp(h.cay[0], h.cay[1], r()), lerp(h.cay[2], h.cay[3], r()), r() * 12, r() * TAU, 9 + r() * 6, r() < 0.45]);
    },
    ve(S, x, t) {
      const g = S.g, h = g.h, A = S.anh, p = muot(0.15, 1, S.p) * 0.86, { vx, vy, F } = h, [rx, ry, m] = h.ro, R = 0.235 * m;
      S.nen(S.may ? g.sang : A[S.doc ? "d1" : "n1"], S.may ? g.toi2 : g.toi, p);
      // máy bay nhỏ kéo vệt
      { const u = ((t * 0.011 + 0.32) % 1.3) - 0.15, X = lerp(S.x0, S.x1, u), Y = (S.doc ? 150 : 74) - 26 * u, z = x.createLinearGradient(X - 260, 0, X, 0); z.addColorStop(0, "rgba(255,246,228,0)"); z.addColorStop(1, "rgba(255,246,228,.75)"); x.strokeStyle = z; x.lineWidth = 2.6; x.beginPath(); x.moveTo(X - 260, Y + 8); x.lineTo(X, Y); x.stroke(); x.fillStyle = "#FFF6E4"; x.beginPath(); x.ellipse(X + 5, Y - 0.3, 8, 1.8, -0.04, 0, TAU); x.fill(); x.fillRect(X + 1, Y - 4, 3, 7); }
      // chim lượn trên mái phải
      x.strokeStyle = p > 0.5 ? "#2C3A4E" : "#5A3F44"; x.lineWidth = 2; for (let i = 0; i < 9; i++) { const f = t * 0.42 + i * 0.24 + (i % 3) * 0.1, X = (S.doc ? 640 : 1180) + Math.cos(f) * (S.doc ? 130 : 250) + (i % 3) * 16, Y = (S.doc ? 300 : 92) + Math.sin(f) * 34 + (i % 4) * 8, v = 6 * Math.sin(t * 9 + i * 1.3), c = Math.sin(f) > 0 ? 1 : 0.8; x.beginPath(); x.moveTo(X - 8 * c, Y - v); x.quadraticCurveTo(X - 3, Y - 1, X, Y); x.quadraticCurveTo(X + 3, Y - 1, X + 8 * c, Y - v); x.stroke(); }
      // đôi giày treo trên dây điện
      { const [X, Y] = h.giay, gd = 0.12 * Math.sin(t * 1.1) + 0.04 * Math.sin(t * 2.7); x.save(); x.translate(X, Y); x.rotate(gd); x.strokeStyle = "#F6E6C8"; x.lineWidth = 1.6; x.beginPath(); x.moveTo(-1, 0); x.lineTo(-11, 27); x.moveTo(1, 0); x.lineTo(13, 34); x.stroke(); x.drawImage(A.v, 150 * 1.1, 14 * 1.1, 104 * 1.1, 76 * 1.1, -28, 18, 62, 45); x.restore(); }
      // loa: màng loa nhún theo nhịp, nốt nhạc bay
      { const [X, Y, k] = h.loa, n = Math.pow(0.5 + 0.5 * Math.cos(t * TAU * 1.6), 6); for (const d of [36, 80]) { x.strokeStyle = "#F6E6C8"; x.globalAlpha = 0.25 + 0.5 * n; x.lineWidth = 2; x.beginPath(); x.arc(X + d * k, Y - 74 * k, (10.5 + 3 * n) * k, 0, TAU); x.stroke(); } for (let i = 0; i < 3; i++) { const u = (t * 0.28 + i / 3) % 1, a = X + (40 + i * 18 + Math.sin(u * 7 + i) * 13) * k, b = Y - (112 + u * 96) * k; x.globalAlpha = Math.sin(u * Math.PI) * 0.9; x.fillStyle = "#FFF3D8"; x.beginPath(); x.ellipse(a, b, 5.4 * k, 4 * k, -0.3, 0, TAU); x.fill(); x.fillRect(a + 4 * k, b - 17 * k, 1.9 * k, 17 * k); if (i % 2) { x.beginPath(); x.moveTo(a + 4 * k, b - 17 * k); x.quadraticCurveTo(a + 14 * k, b - 13 * k, a + 11 * k, b - 5 * k); x.quadraticCurveTo(a + 11 * k, b - 10 * k, a + 4 * k, b - 12 * k); x.fill(); } } x.globalAlpha = 1; }
      // bóng, vành rổ, lưới
      const u = t % CK, q = bong(u), qua = u - VAO, tung = qua > -0.05 && qua < 1.1 ? Math.exp(-Math.max(0, qua) * 4.2) * Math.sin(Math.max(0, qua) * 22) : 0;
      const veBong = () => { if (!q) return; const kz = F / q.Z, X = vx + q.X * h.kx * kz, b = vy + (F * E) / q.Z, Y = b - (q.h + 0.125) * kz, r2 = 0.135 * kz, bg = kep(1 - q.h / 4); x.globalAlpha = 0.4 * bg + 0.05; x.fillStyle = "#3A1E2C"; x.beginPath(); x.ellipse(X + q.h * kz * 0.24, b + 1, r2 * (1.2 + q.h * 0.12), r2 * 0.3, 0, 0, TAU); x.fill(); x.globalAlpha = 1; x.save(); x.translate(X, Y); x.rotate(u * 7); const nen = q.h < 0.09 && q.k < 8 ? 0.86 : 1; x.scale(1, nen); x.drawImage(A.v, 6 * 1.1, 6 * 1.1, 112 * 1.1, 112 * 1.1, -r2 * 1.07, -r2 * 1.07, r2 * 2.14, r2 * 2.14); x.restore(); };
      const sau = q && (q.k === 3 && qua > -0.22) || (q && q.k === 4 && q.h > 2.2); // bóng đang lọt lưới
      x.strokeStyle = "#B4402A"; x.lineWidth = 4.6; x.beginPath(); x.ellipse(rx, ry, R, R * 0.27, 0, Math.PI, TAU); x.stroke();
      if (sau) veBong();
      { const n = 9, L = 0.46 * m * (1 + 0.16 * tung), gio = 1.6 * Math.sin(t * 1.4); x.strokeStyle = "#FFF6E4"; x.lineWidth = 1.7; x.globalAlpha = 0.92; x.beginPath(); for (let i = 0; i <= n; i++) { const f = Math.PI * (i / n); for (const d of [-1, 1]) { x.moveTo(rx + Math.cos(f) * R, ry + Math.sin(f) * R * 0.27); for (let j = 1; j <= 4; j++) { const v = j / 4, w = R * (1 - 0.46 * v + 0.12 * tung * Math.sin(v * 3)), f2 = f + d * v * 0.62; x.lineTo(rx + Math.cos(f2) * w + gio * v, ry + L * v + Math.sin(f2) * w * 0.27); } } } x.stroke(); x.globalAlpha = 1; }
      x.strokeStyle = "#E8623E"; x.lineWidth = 5; x.beginPath(); x.ellipse(rx, ry, R, R * 0.27, 0, 0, Math.PI); x.stroke(); if (!sau) veBong();
      if (qua > 0 && qua < 0.7) { x.globalCompositeOperation = "lighter"; S.dat(S.vang("#FFD98A", 74), rx, ry + 16, 0.7 * (1 - qua / 0.7)); x.globalCompositeOperation = "source-over"; }
      // lá bàng rơi
      g.la.forEach(([a, b, f, q2, v, d]) => { const w = ((t + f) % 12) / 12, Y = lerp(b, S.doc ? 1240 : 760, w), X = a + w * 130 + Math.sin(t * 1.1 + q2) * 34; const z = Math.min(1, w * 8, (1 - w) * 8); x.fillStyle = d ? "#E2553A" : "#D9A03E"; x.save(); x.translate(X, Y); x.rotate(t * 1.3 + q2); x.scale(z, z * Math.cos(t * 2.3 + q2)); x.beginPath(); x.moveTo(-v, 0); x.quadraticCurveTo(0, -v * 0.7, v, 0); x.quadraticCurveTo(0, v * 0.7, -v, 0); x.fill(); x.restore(); });
      x.globalAlpha = 1;
    }
  });
})();
