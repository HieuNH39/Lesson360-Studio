/* Cây thần – phần động: rừng sớm chuyển sang giờ vàng theo tiến độ, đèn dọc cầu ván thắp dần, quả đèn trên cành đung đưa,
   bông hoa trên ngọn toả phấn vàng, bướm, lá rơi, sương luồn qua gốc cây. */
(function () {
  const C = L360.Canh, { TAU, kep, muot, rd, sang, lerp, nhuom } = C.ve, DEN = 28;
  const QUA = { ngang: [[236, 236, 64], [300, 150, 92], [408, 112, 70], [548, 232, 46], [1010, 226, 50], [1130, 112, 96], [1236, 146, 70], [1386, 280, 56], [92, 470, 60], [1330, 330, 44]], doc: [[92, 336, 80], [196, 226, 96], [300, 144, 70], [342, 362, 44], [562, 360, 46], [642, 164, 84], [742, 262, 80], [842, 380, 60], [80, 648, 60], [826, 744, 56], [860, 1090, 50]] };
  C.them("caythan", {
    anh: { ngang: ["n1", "n2"], doc: ["d1", "d2"], chung: ["m1"] }, t0: 12, diu: 0.34,
    dung(S) {
      const D = C.duong("caythan", S.doc), r = rd(31), g = S.g || (S.g = {});
      g.den = Array.from({ length: DEN }, (_, i) => { const q = D.vt((i + 0.5) / DEN); return [q.x, q.y + 19 * q.k, q.k, (i + 0.5) / DEN]; });
      g.hoa = D.vt(1); g.s1 = g.s1 || nhuom(S.anh.m1, "#B9DCC0"); g.s2 = g.s2 || nhuom(S.anh.m1, "#FFF3C4");
      g.phan = Array.from({ length: S.may ? 14 : 34 }, () => [r() * TAU, r(), 20 + r() * 90, 0.5 + r()]);
      g.bui = Array.from({ length: S.may ? 12 : 30 }, () => [r() * S.W, r() * S.H * 0.86, r() * TAU, 0.6 + r() * 1.2]);
      g.la = Array.from({ length: S.may ? 3 : 8 }, () => [r() * S.W, r() * 15, 8 + r() * 6, r() * TAU]);
      g.qua = QUA[S.doc ? "doc" : "ngang"];
    },
    ve(S, x, t) {
      const g = S.g, p = muot(0.04, 0.96, S.p), { W, H } = S;
      S.nen(S.anh[S.doc ? "d1" : "n1"], S.anh[S.doc ? "d2" : "n2"], p);
      // sương thấp luồn qua gốc cây
      for (const [Y, v, w, h, a, f] of S.doc ? [[1300, 8, 1000, 170, 0.5, 0], [930, -7, 800, 120, 0.3, 500]] : [[640, 9, 1300, 190, 0.5, 0], [470, -7, 1000, 130, 0.3, 700]]) { const L = W + w, q = (((f + t * v) % L) + L) % L - w; for (const d of [0, L, -L]) { if (q + d > W || q + d + w < 0) continue; if (p < 0.99) { x.globalAlpha = a * (1 - p); x.drawImage(g.s1, q + d, Y, w, h); } if (p > 0.01) { x.globalAlpha = a * 0.7 * p; x.drawImage(g.s2, q + d, Y, w, h); } } }
      x.globalAlpha = 1;
      // quả đèn trên cành
      g.qua.forEach(([a, b, l], i) => { const gd = 0.1 * Math.sin(t * 0.95 + i * 1.3) + 0.03 * Math.sin(t * 2.2 + i), X = a + Math.sin(gd) * l, Y = b + Math.cos(gd) * l, r = 11 + (i % 3) * 2.4, on = muot(i / g.qua.length - 0.15, i / g.qua.length + 0.05, S.p * 0.8 + 0.3); x.strokeStyle = p > 0.5 ? "#6A5A2E" : "#24382A"; x.lineWidth = 1.8; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + (X - a) * 0.4, b + l * 0.55, X, Y - r); x.stroke(); x.globalCompositeOperation = "lighter"; S.dat(S.vang("#FFA93E", 58), X, Y, on * (0.62 - p * 0.3)); x.globalCompositeOperation = "source-over"; const z = x.createRadialGradient(X - r * 0.3, Y - r * 0.2, 1, X, Y, r * 1.25); z.addColorStop(0, on > 0.5 ? "#FFF6CE" : "#F4DCA0"); z.addColorStop(0.55, "#FFC24A"); z.addColorStop(1, "#C9722A"); x.globalAlpha = 1; x.fillStyle = z; x.beginPath(); x.moveTo(X, Y - r * 1.25); x.bezierCurveTo(X + r * 1.1, Y - r * 0.8, X + r * 1.1, Y + r * 0.9, X, Y + r); x.bezierCurveTo(X - r * 1.1, Y + r * 0.9, X - r * 1.1, Y - r * 0.8, X, Y - r * 1.25); x.fill(); x.fillStyle = "#3F6B3A"; x.beginPath(); x.ellipse(X + 3, Y - r * 1.2, 7, 2.6, -0.4, 0, TAU); x.fill(); });
      // đèn dọc cầu ván
      x.globalCompositeOperation = "lighter"; g.den.forEach(([a, b, k, q], i) => { const mo = muot(q - 0.03, q + 0.01, S.p + 0.02), l = (0.26 + 0.74 * mo) * (1 - p * 0.45) * (0.92 + 0.08 * Math.sin(t * 6 + i * 2.1)); S.dat(S.vang("#FFA640", 38 * k), a, b, 0.7 * l); S.dat(S.vang("#FFF0B8", 11 * k), a, b, 0.95 * l); });
      // bông hoa toả sáng, phấn vàng bay lên
      { const { x: a, y: b } = g.hoa, l = 0.55 + 0.45 * S.p; S.dat(S.vang("#FFD25A", 190), a, b - 34, (0.42 + 0.1 * Math.sin(t * 1.2)) * l); S.dat(S.vang("#FFF6CC", 70), a, b - 36, (0.42 + 0.12 * Math.sin(t * 1.7)) * l); g.phan.forEach(([f, o, q, k]) => { const u = (t * 0.085 * k + o) % 1, X = a + Math.sin(f + u * 4 + t * 0.2) * q * (0.3 + u), Y = b - 30 - u * 150 * k; S.dat(S.vang("#FFE27A", 7 * k), X, Y, Math.sin(u * Math.PI) * 0.95); }); }
      // bụi nắng
      g.bui.forEach(([a, b, f, k]) => { const X = a + Math.sin(t * 0.21 * k + f) * 46, Y = b + Math.cos(t * 0.17 * k + f) * 30, l = 0.5 + 0.5 * Math.sin(t * 0.9 * k + f); S.dat(S.vang("#FFF1B0", 5 * k), X, Y, l * 0.6); });
      x.globalCompositeOperation = "source-over"; x.globalAlpha = 1;
      // bướm
      for (let i = 0; i < 3; i++) { const { x: a, y: b } = g.hoa, X = a + Math.sin(t * 0.5 + i * 2.1) * (110 + i * 44) + Math.sin(t * 1.7 + i) * 16, Y = b - 10 + Math.cos(t * 0.62 + i * 1.4) * 52 + i * 26, w = Math.abs(Math.sin(t * 9 + i * 2)), m = ["#FF8E5A", "#7FD6E0", "#FFE07A"][i]; x.save(); x.translate(X, Y); x.rotate(0.3 * Math.sin(t + i)); x.fillStyle = m; for (const d of [-1, 1]) { x.beginPath(); x.ellipse(d * 5.4 * w, -2.4, 6 * w + 0.6, 6.4, d * 0.5, 0, TAU); x.fill(); x.beginPath(); x.ellipse(d * 4.2 * w, 4.6, 4.2 * w + 0.5, 4.2, -d * 0.4, 0, TAU); x.fill(); } x.fillStyle = "#2A1C14"; x.beginPath(); x.ellipse(0, 0, 1.4, 6, 0, 0, TAU); x.fill(); x.restore(); }
      // lá rơi
      g.la.forEach(([a, f, v, q]) => { const u = ((t + f) % 15) / 15, Y = lerp(90, H * 0.94, u), X = a + Math.sin(t * 0.8 + q) * 50; const z = Math.min(1, u * 8, (1 - u) * 8); x.fillStyle = q > 3 ? "#D9CF5E" : "#7FAE48"; x.save(); x.translate(X, Y); x.rotate(t * 1.2 + q); x.scale(z, z * Math.cos(t * 2 + q)); x.beginPath(); x.moveTo(-v, 0); x.quadraticCurveTo(0, -v * 0.6, v, 0); x.quadraticCurveTo(0, v * 0.6, -v, 0); x.fill(); x.restore(); });
      x.globalAlpha = 1;
    }
  });
})();
