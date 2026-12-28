/* Đỉnh Hoàng Liên – phần động: trời sáng dần từ đêm, qua rạng đông, tới nắng vàng theo tiến độ cả lớp; mây trôi ngang sườn, đèn dọc lối sáng dần theo tiến độ cả lớp,
   thác đổ, khói bếp, cờ trên đỉnh, đàn chim, cành đỗ quyên. */
(function () {
  const C = L360.Canh, { TAU, kep, muot, rd, sang, nhuom, quang } = C.ve, DEN = 28;
  // Lá cờ Tổ quốc bay trên cột: gốc (X,Y) là đỉnh cột, rộng w, cao 2/3 w, sao vàng năm cánh
  function co(x, X, Y, w, t) {
    const h = (w * 2) / 3, n = 16, P = []; for (let i = 0; i <= n; i++) { const u = i / n; P.push([X + w * u * (1 - 0.02 * Math.sin(t * 3 + u * 3)), Y + (Math.sin(u * 5 - t * 5.2) * 0.075 * u + Math.sin(u * 9 - t * 7.7) * 0.02 * u) * h + u * h * 0.05]); }
    for (let i = 0; i < n; i++) { const a = P[i], b = P[i + 1], d = (b[1] - a[1]) / (w / n), l = kep(0.5 + d * 1.5); x.fillStyle = `rgb(${Math.round(176 + 62 * l)},${Math.round(20 + 24 * l)},${Math.round(24 + 16 * l)})`; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0] + 0.5, b[1]); x.lineTo(b[0] + 0.5, b[1] + h); x.lineTo(a[0], a[1] + h); x.fill(); }
    const m = P[n / 2], q = (P[n / 2 + 2][1] - P[n / 2 - 2][1]) / (w / 4); x.save(); x.translate(m[0], m[1] + h / 2); x.transform(1, q, 0, 1, 0, 0); x.fillStyle = "#FFDD33"; x.beginPath(); for (let i = 0; i < 10; i++) { const g = -Math.PI / 2 + (i * Math.PI) / 5, r = h * (i % 2 ? 0.115 : 0.3); x[i ? "lineTo" : "moveTo"](Math.cos(g) * r, Math.sin(g) * r); } x.fill(); x.restore();
  }
  C.ve.coVN = co;
  C.them("hoanglien", {
    anh: { ngang: ["n1", "n2"], doc: ["d1", "d2"], chung: ["m1", "m2", "t1"] }, t0: 20, diu: 0.34,
    dung(S) {
      const D = C.duong("hoanglien", S.doc), r = rd(4), g = S.g || (S.g = {});
      g.den = Array.from({ length: DEN }, (_, i) => { const q = D.vt((i + 0.5) / DEN); return [q.x, q.y - 21 * q.k, q.k, (i + 0.5) / DEN]; });
      // đêm: ảnh rạng đông nhuộm lam sâu, giữ ấm cửa sổ và lều (vẽ một lần)
      { const A = S.anh[S.doc ? "d1" : "n1"], nha = S.doc ? [[189, 1214, 130], [170, 966, 100], [192, 712, 84], [246, 706, 60]] : [[1248, 636, 150], [1382, 668, 110], [236, 502, 120], [1166, 342, 90], [1236, 350, 64]], cv = S.doc ? 820 : 520; if (g.goc !== A) { g.goc = A; g.dem = S.bien(A, (y, w, h, q) => { y.globalCompositeOperation = "multiply"; const l = y.createLinearGradient(0, 0, 0, h); [[0, "#7E93C4"], [(cv * 0.55) / S.H, "#5F7CA8"], [cv / S.H, "#54709C"], [1, "#4C6A92"]].forEach(([p2, m]) => l.addColorStop(p2, m)); y.fillStyle = l; y.fillRect(0, 0, w, h); nha.forEach(([X, Y, R]) => { S.loe(y, q, X, Y, R, "#FFA640", 0.6); S.loe(y, q, X, Y, R * 0.4, "#FFD98A", 0.5); }); }); } }
      g.dinh = D.vt(1); g.may = ["m1", "m2"].map((f) => [nhuom(S.anh[f], "#D9B7AC"), nhuom(S.anh[f], "#FFF6E4")]);
      // [ảnh, x, y, rộng, cao, vận tốc, đậm]
      g.dai = S.doc ? [[0, 100, 640, 900, 170, 5, 0.75], [1, 520, 770, 560, 110, -7, 0.55], [0, -200, 1130, 760, 120, 8, 0.4]] : [[0, 260, 380, 1000, 160, 5, 0.6], [1, 1120, 352, 620, 122, -7, 0.72], [1, -260, 440, 560, 92, 8, 0.5], [0, 300, 636, 900, 110, -6, 0.26]];
      g.lanh = Array.from({ length: S.doc ? 34 : 46 }, () => [S.W * r(), (S.doc ? 1210 : 680) + r() * (S.doc ? 370 : 210), 0.6 + r() * 1.4, r() * TAU]);
      g.sao = Array.from({ length: 26 }, () => [S.W * r(), (S.doc ? 420 : 250) * Math.pow(r(), 1.2), r() * TAU, 0.7 + r()]);
    },
    ve(S, x, t) {
      const g = S.g, W = S.W, P = S.p, p = muot(0.36, 0.98, P), dem = 1 - muot(0.02, 0.42, P); // dem: còn bao nhiêu đêm · p: nắng đã lên bao nhiêu
      S.nen([g.dem, S.anh[S.doc ? "d1" : "n1"], S.anh[S.doc ? "d2" : "n2"]], P < 0.4 ? 0.5 * (1 - dem) : 0.5 + 0.5 * p);
      // sao nhấp nháy
      if (p < 0.6) { x.fillStyle = "#EAF6FF"; g.sao.forEach(([a, b, f, k]) => { const l = Math.pow(0.5 + 0.5 * Math.sin(t * k * 1.7 + f), 4) * (1 - p / 0.6) * (0.6 + 0.4 * dem); if (l < 0.05) return; x.globalAlpha = l; x.beginPath(); x.moveTo(a, b - 5 * l); x.lineTo(a + 1, b); x.lineTo(a, b + 5 * l); x.lineTo(a - 1, b); x.fill(); x.fillRect(a - 4 * l, b - 0.5, 8 * l, 1); }); }
      // thác
      { const [tx, y0, y1] = S.doc ? [566, 936, 1070] : [902, 438, 610], n = S.chat ? 22 : 10; x.lineCap = "round"; x.strokeStyle = "#FFFFFF"; for (let i = 0; i < n; i++) { const u = (i * 0.618 + t * (0.42 + (i % 5) * 0.05)) % 1, y = y0 + (y1 - y0) * u, lech = 10 * Math.sin(u * 3 + 0.6) - 5 * Math.sin(u * 11), a = tx + lech + (((i * 37) % 17) / 17 - 0.5) * 15 * (0.6 + u * 0.6); x.globalAlpha = 0.55 * Math.sin(u * Math.PI); x.lineWidth = 1.2 + (i % 3) * 0.6; x.beginPath(); x.moveTo(a, y); x.lineTo(a - 1.2, y + 13); x.stroke(); } }
      // lấp lánh mặt ruộng
      x.fillStyle = p > 0.5 ? "#FFF8DC" : "#FFE2C6"; g.lanh.forEach(([a, b, k, f]) => { const l = Math.pow(Math.max(0, Math.sin(t * k * 0.9 + f)), 10); if (l < 0.06) return; x.globalAlpha = l * 0.85; x.beginPath(); x.ellipse(a, b, 7 * l + 1, 1.1, 0, 0, TAU); x.fill(); x.beginPath(); x.ellipse(a, b, 1, 4.6 * l, 0, 0, TAU); x.fill(); });
      // khói bếp
      const [kx, ky] = S.doc ? [194, 1150] : [1240, 560]; for (let i = 0; i < 7; i++) { const u = (t * 0.055 + i / 7) % 1; sang(x, p > 0.5 ? "#F4EEE2" : "#B9C7CC", kx + 14 * Math.sin(u * 5 + i) + u * 46, ky - u * 120, 12 + u * 34, 0.3 * Math.sin(Math.min(1, u * 1.15) * Math.PI)); }
      // mây trôi
      g.dai.forEach(([f, X, Y, w, h, v, a]) => { const L = W + w + 80, q = (((X + t * v + w) % L) + L) % L - w - 40, y = Y + 5 * Math.sin(t * 0.13 + X); const [m1, m2] = g.may[f]; if (p < 0.99) { x.globalAlpha = a * (1 - p) * (1 - dem * 0.62); x.drawImage(m1, q, y, w, h); } if (p > 0.01) { x.globalAlpha = a * p; x.drawImage(m2, q, y, w, h); } });
      // đèn dọc lối: sáng tới mức cả lớp đã đi
      x.globalCompositeOperation = "lighter"; g.den.forEach(([a, b, k, q], i) => { const mo = muot(q - 0.03, q + 0.01, S.p + 0.02), l = (0.2 + 0.8 * mo) * (1 - p * 0.62) * (1 + dem * 0.25) * (0.9 + 0.1 * Math.sin(t * 7 + i * 2.1)); S.dat(S.vang("#FFA640", 42 * k), a, b, 0.75 * l); S.dat(S.vang("#FFE2A0", 12 * k), a, b, 0.98 * l); });
      // lửa trại, cửa sổ nhà sàn hắt sáng
      const lua = S.doc ? [[250, 988, 60], [200, 1236, 90]] : [[334, 512, 66], [1252, 640, 100]]; lua.forEach(([a, b, k], i) => sang(x, "#FF8A2E", a, b, k * (1 + 0.05 * Math.sin(t * 9 + i)), (1 - p) * 0.34));
      x.globalCompositeOperation = "source-over"; x.globalAlpha = 1;
      // cờ trên đỉnh
      const d = g.dinh; co(x, d.x - (S.doc ? 34.6 : 32.6), d.y - 91, 54, t);
      // đàn chim
      const u = ((t * 0.02 + 0.35) % 1.35) - 0.15; if (u < 1.1 && p > 0.1) { x.globalAlpha = kep(p * 2); x.strokeStyle = "#20404E"; x.lineWidth = 1.9; for (let i = 0; i < 9; i++) { const hg = (i + 1) >> 1, s2 = i % 2 ? 1 : -1, a = W * u - hg * 21, b = (S.doc ? 250 : 210) - 60 * u + hg * 9 * s2 + 4 * Math.sin(t * 0.8 + i), f = 5.5 * Math.sin(t * 6.5 + i * 0.9); x.beginPath(); x.moveTo(a - 8, b - f); x.quadraticCurveTo(a - 3, b - f * 0.2 - 1.5, a, b); x.quadraticCurveTo(a + 3, b - f * 0.2 - 1.5, a + 8, b - f); x.stroke(); } x.globalAlpha = 1; }
      // cành đỗ quyên tiền cảnh, đu đưa theo gió
      const s = S.doc ? 0.78 : 0.86, gd = 0.016 * Math.sin(t * 0.7) + 0.007 * Math.sin(t * 1.9); x.save(); x.translate(S.x0, S.y0); x.rotate(gd); x.drawImage(S.anh.t1, -14, -26, 520 * s, 400 * s); x.restore();
      if (!S.doc) { x.save(); x.translate(S.x1, S.y1 + 6); x.scale(-1, -1); x.rotate(-gd * 1.2 - 0.05); x.drawImage(S.anh.t1, -40, -34, 520 * 0.8, 400 * 0.8); x.restore(); }
    }
  });
})();
