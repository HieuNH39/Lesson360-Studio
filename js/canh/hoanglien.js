/* Đỉnh Hoàng Liên – phần động: trời sáng dần từ đêm, qua rạng đông, tới nắng sớm theo tiến độ cả lớp; nét đứt đường lên (đoạn cả lớp đã qua sáng vàng), lều lên đèn,
   mây trôi, đàn chim, cờ Tổ quốc trên đỉnh, khói bếp. */
(function () {
  const C = L360.Canh, { TAU, kep, muot, rd, sang, nhuom } = C.ve;
  const H = {
    ngang: { leu: [[788, 744, 1], [1118, 710, 1.12], [756, 615, 0.92], [358, 566, 1.02], [696, 464, 0.84], [1014, 405, 0.9]], nha: [[1004, 800, 46], [1072, 798, 36]], khoi: [1007, 760], cot: [812, 94], cv: 470, mt: [985, 268], may: [[0, 330, 62, 270, 62, 4, 0.5], [1, 1130, 150, 210, 55, -5, 0.46], [1, 60, 60, 190, 50, 3, 0.36]] },
    doc: { leu: [[496, 1398, 1.1], [760, 1331, 1.2], [466, 1208, 1.02], [156, 1126, 1.14], [446, 982, 0.96], [734, 888, 1.04]], nha: [[690, 1436, 76]], khoi: [694, 1362], cot: [590, 462], cv: 920, mt: [640, 646], may: [[0, 120, 170, 330, 75, 4, 0.5], [1, 600, 330, 230, 60, -5, 0.46]] }
  };
  // Lá cờ Tổ quốc bay trên cột: gốc (X, Y) là đỉnh cột, rộng w, cao 2/3 w, sao vàng năm cánh
  function co(x, X, Y, w, t) {
    const h = (w * 2) / 3, n = 16, P = []; for (let i = 0; i <= n; i++) { const u = i / n; P.push([X + w * u * (1 - 0.02 * Math.sin(t * 3 + u * 3)), Y + (Math.sin(u * 5 - t * 5.2) * 0.075 * u + Math.sin(u * 9 - t * 7.7) * 0.02 * u) * h + u * h * 0.05]); }
    for (let i = 0; i < n; i++) { const a = P[i], b = P[i + 1], d = (b[1] - a[1]) / (w / n), l = kep(0.5 + d * 1.5); x.fillStyle = `rgb(${Math.round(176 + 62 * l)},${Math.round(20 + 24 * l)},${Math.round(24 + 16 * l)})`; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0] + 0.5, b[1]); x.lineTo(b[0] + 0.5, b[1] + h); x.lineTo(a[0], a[1] + h); x.fill(); }
    const m = P[n / 2], q = (P[n / 2 + 2][1] - P[n / 2 - 2][1]) / (w / 4); x.save(); x.translate(m[0], m[1] + h / 2); x.transform(1, q, 0, 1, 0, 0); x.fillStyle = "#FFDD33"; x.beginPath(); for (let i = 0; i < 10; i++) { const g = -Math.PI / 2 + (i * Math.PI) / 5, r = h * (i % 2 ? 0.115 : 0.3); x[i ? "lineTo" : "moveTo"](Math.cos(g) * r, Math.sin(g) * r); } x.fill(); x.restore();
  }
  C.ve.coVN = co;
  C.them("hoanglien", {
    anh: { ngang: ["n1", "n2"], doc: ["d1", "d2"], chung: ["m1", "m2"] }, t0: 20, diu: 0.55, hat: 0,
    dung(S) {
      const r = rd(4), g = S.g || (S.g = {}), h = (g.h = S.doc ? H.doc : H.ngang), A = S.anh[S.doc ? "d1" : "n1"];
      // đêm: bản rạng đông nhuộm chàm, cửa lều và nhà sàn giữ ánh đèn ấm (vẽ một lần)
      if (g.goc !== A) { g.goc = A; g.dem = S.bien(A, (y, w, k, q) => { y.globalCompositeOperation = "multiply"; const l = y.createLinearGradient(0, 0, 0, k); [[0, "#6C86C2"], [(h.cv * 0.6) / S.H, "#54719F"], [h.cv / S.H, "#4C6A9A"], [1, "#48688E"]].forEach(([p, m]) => l.addColorStop(p, m)); y.fillStyle = l; y.fillRect(0, 0, w, k); y.globalCompositeOperation = "source-over"; const [mx, my] = h.mt; S.loe(y, q, mx, my, 130, "#C4D4F2", 0.5); S.loe(y, q, mx, my, 320, "#8FA8DC", 0.22); h.leu.forEach(([X, Y, s]) => { S.loe(y, q, X - 4 * s, Y, 62 * s, "#FFA640", 0.62, 0.8); S.loe(y, q, X - 8 * s, Y + 4, 20 * s, "#FFE2A0", 0.8); }); h.nha.forEach(([X, Y, R]) => S.loe(y, q, X, Y, R * 1.6, "#FFA640", 0.6, 0.7));  }); }
      g.may = ["m1", "m2"].map((f) => [nhuom(S.anh[f], "#E8BDB8"), nhuom(S.anh[f], "#FFFDF4")]);
      g.sao = Array.from({ length: S.may ? 24 : 46 }, () => [S.W * r(), (S.doc ? 460 : 250) * Math.pow(r(), 1.2), r() * TAU, 0.7 + r()]);
      const D = C.duong("hoanglien", S.doc), L = []; for (let i = 0; i <= 240; i++) { const q = D.vt(i / 240); L.push([q.x, q.y]); } g.duong = L;
    },
    ve(S, x, t) {
      const g = S.g, h = g.h, W = S.W, P = S.p, p = muot(0.36, 0.98, P), dem = 1 - muot(0.02, 0.42, P); // dem: còn bao nhiêu đêm · p: nắng đã lên bao nhiêu
      S.nen([g.dem, S.anh[S.doc ? "d1" : "n1"], S.anh[S.doc ? "d2" : "n2"]], P < 0.4 ? 0.5 * (1 - dem) : 0.5 + 0.5 * p);
      // sao nhấp nháy
      if (p < 0.6) { x.fillStyle = "#EAF6FF"; g.sao.forEach(([a, b, f, k]) => { const l = (0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(t * k * 1.7 + f), 4)) * (1 - p / 0.6) * (0.35 + 0.65 * dem); if (l < 0.05) return; x.globalAlpha = l; x.beginPath(); x.moveTo(a, b - 4.4 * l * k); x.lineTo(a + 1.1, b); x.lineTo(a, b + 4.4 * l * k); x.lineTo(a - 1.1, b); x.fill(); x.fillRect(a - 3.6 * l, b - 0.6, 7.2 * l, 1.2); }); }
      // quầng mặt trời thở
      x.globalCompositeOperation = "lighter"; S.dat(S.vang(p > 0.5 ? "#FFF0C0" : "#FFC79A", S.doc ? 220 : 250), h.mt[0], h.mt[1], (0.2 + 0.05 * Math.sin(t * 0.6)) * (1 - dem * 0.8)); x.globalCompositeOperation = "source-over";
      // mây trôi rất chậm hai bên
      h.may.forEach(([f, X, Y, w, k, v, a]) => { const y = Y + 4 * Math.sin(t * 0.11 + X), q = X + 46 * Math.sin(t * 0.021 * v + X * 0.01), [m1, m2] = g.may[f]; if (p < 0.99) { x.globalAlpha = a * (1 - p) * (1 - dem * 0.7); x.drawImage(m1, q, y, w, k); } if (p > 0.01) { x.globalAlpha = a * p; x.drawImage(m2, q, y, w, k); } }); x.globalAlpha = 1;
      // khói bếp
      for (let i = 0; i < 6; i++) { const u = (t * 0.05 + i / 6) % 1; sang(x, p > 0.5 ? "#FFFFFF" : "#C9BFD0", h.khoi[0] + 10 * Math.sin(u * 5 + i) + u * 30, h.khoi[1] - u * 84, 8 + u * 22, 0.26 * Math.sin(Math.min(1, u * 1.15) * Math.PI)); }
      // lều, nhà sàn lên đèn
      if (p < 0.9) { x.globalCompositeOperation = "lighter"; h.leu.forEach(([a, b, s], i) => S.dat(S.vang("#FFB04E", 44 * s), a - 5 * s, b, (0.16 + 0.44 * dem) * (1 - p) * (0.92 + 0.08 * Math.sin(t * 5 + i * 2)))); x.globalCompositeOperation = "source-over"; }
      // đường lên: nét đứt trắng, đoạn trung bình lớp đã qua thì vàng ấm. Màn chiếu tự vẽ đường riêng nên chỉ vẽ khi S.duong
      if (S.duong) { const L = g.duong, n = L.length - 1, m = Math.round(kep(P) * n), ve = (a, b, c, w, al) => { if (b <= a) return; x.globalAlpha = al; x.strokeStyle = c; x.lineWidth = w; x.beginPath(); for (let i = a; i <= b; i++) x[i > a ? "lineTo" : "moveTo"](L[i][0], L[i][1]); x.stroke(); }; const k = S.doc ? 1.2 : 1; x.lineCap = "round"; x.lineJoin = "round"; x.setLineDash([11 * k, 12 * k]); x.lineDashOffset = 0; x.save(); x.translate(0, 2.4); ve(0, n, "#0B2A38", 5 * k, 0.3); x.restore(); ve(0, n, "#FFFFFF", 4.4 * k, 0.95); if (m > 0) { ve(0, m, "#FFD77A", 4.4 * k, 1); } x.setLineDash([]); x.globalAlpha = 1; }
      // cờ trên đỉnh
      co(x, h.cot[0] + 1.5, h.cot[1], S.doc ? 56 : 50, t);
      // đàn chim
      const u = ((t * 0.018 + 0.35) % 1.4) - 0.15; if (u < 1.1 && p > 0.1) { x.globalAlpha = kep(p * 2) * 0.8; x.strokeStyle = "#1F4654"; x.lineWidth = 1.8; for (let i = 0; i < 7; i++) { const hg = (i + 1) >> 1, s2 = i % 2 ? 1 : -1, a = W * u - hg * 20, b = (S.doc ? 260 : 150) - 50 * u + hg * 8 * s2 + 4 * Math.sin(t * 0.8 + i), f = 5 * Math.sin(t * 6 + i * 0.9); x.beginPath(); x.moveTo(a - 8, b - f); x.quadraticCurveTo(a - 3, b - f * 0.2 - 1.5, a, b); x.quadraticCurveTo(a + 3, b - f * 0.2 - 1.5, a + 8, b - f); x.stroke(); } x.globalAlpha = 1; }
    }
  });
})();
