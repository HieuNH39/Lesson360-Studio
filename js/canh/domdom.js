/* Rừng đom đóm – phần động: đàn đom đóm lượn và chớp theo nhau thành sóng, soi bóng xuống suối; nấm thở sáng, sương trôi, gợn nước,
   cú mèo chớp mắt, lá rơi, dương xỉ đung đưa. Tiến độ càng cao, đom đóm càng đông. */
(function () {
  const C = L360.Canh, { TAU, kep, muot, rd, lerp, nhuom } = C.ve;
  const H = {
    ngang: { cx: 800, bs: 566, bt: 640, cu: [446, 118], nam: [[226, 742, 1.25, 0], [150, 700, 0.9, 0], [348, 764, 0.95, 2], [1388, 742, 1.25, 0], [1452, 704, 0.9, 1], [1246, 772, 0.9, 1], [508, 800, 0.62, 0]], cua: [1514, 640, 200] },
    doc: { cx: 450, bs: 985, bt: 1085, cu: [270, 206], nam: [[190, 1262, 1.2, 0], [96, 1206, 0.9, 0], [724, 1262, 1.15, 1], [806, 1200, 0.9, 0], [290, 1326, 0.8, 2]], cua: [832, 1150, 160] }
  };
  C.them("domdom", {
    anh: { ngang: ["n1"], doc: ["d1"], chung: ["t1", "s1"] }, t0: 21, diu: 0.55, em: 0.86,
    dung(S) {
      const g = S.g || (S.g = {}), h = (g.h = S.doc ? H.doc : H.ngang), r = rd(12), n = S.may ? 48 : S.chat ? 128 : 70, { W, H: cao } = S, A = S.anh[S.doc ? "d1" : "n1"];
      // rừng đầy đom đóm: ánh vàng xanh hắt lên thân cây, mặt suối, thảm rêu (vẽ một lần)
      if (g.goc !== A) { g.goc = A; g.ram = S.bien(A, (y, w, k, q) => { const c = h.cx, L = S.doc ? [[c, 900, 520, "#C9DE5A", 0.5, 0.7], [c - 250, 640, 260, "#E8D25A", 0.24, 1], [c + 250, 560, 260, "#C9DE5A", 0.24, 1], [c, 1320, 430, "#B9D84E", 0.34, 0.4]] : [[c, 520, 720, "#C9DE5A", 0.46, 0.56], [c - 480, 380, 330, "#E8D25A", 0.22, 1], [c + 480, 360, 330, "#C9DE5A", 0.24, 1], [c, 760, 660, "#B9D84E", 0.32, 0.26]]; L.forEach(([X, Y, R, m, a, sy]) => S.loe(y, q, X, Y, R, m, a, sy)); y.globalCompositeOperation = "soft-light"; y.globalAlpha = 0.45; y.fillStyle = "#F2E27A"; y.fillRect(0, 0, w, k); }); }
      g.dom = Array.from({ length: n }, (_, i) => { const xa = r(), X = r() * W, y0 = lerp(S.doc ? 380 : 210, cao - 60, Math.pow(r(), 0.8)); return { X, Y: y0, a: 40 + r() * 90, b: 18 + r() * 46, v: 0.16 + r() * 0.3, f: r() * TAU, q: r() * TAU, k: 0.45 + xa * 0.75, m: r() < 0.3 ? 1 : 0, th: i / n }; });
      g.la = Array.from({ length: S.may ? 3 : 7 }, () => [r() * W, r() * 14, 9 + r() * 7, r() * TAU, r() < 0.5]);
      g.gon = Array.from({ length: 16 }, () => [h.cx + (r() - 0.5) * W * 0.8, lerp(h.bs + 10, h.bt - 6, r()), 26 + r() * 60, r() * TAU]);
      if (!g.s) g.s = nhuom(S.anh.s1, "#CDEBB4");
    },
    ve(S, x, t) {
      const g = S.g, h = g.h, { W } = S, day = 0.16 + 0.86 * S.p;
      S.nen(S.anh[S.doc ? "d1" : "n1"], g.ram, muot(0, 1, S.p));
      // sương thấp trôi trên suối
      for (const [Y, v, w, a, f] of [[h.bs - 96, 7, W * 0.95, 0.42, 0], [h.bs - 40, -10, W * 0.8, 0.36, 400]]) { const L = W + w, q = (((f + t * v) % L) + L) % L - w; x.globalAlpha = a; x.drawImage(g.s, q, Y, w, 120); if (q + w < W) x.drawImage(g.s, q + L, Y, w, 120); if (q > 0) x.drawImage(g.s, q - L, Y, w, 120); }
      x.globalAlpha = 1;
      // gợn sáng trên suối
      x.fillStyle = "#E4F4BE"; g.gon.forEach(([a, b, w, f]) => { const l = Math.sin(t * 0.9 + f); if (l < 0.1) return; x.globalAlpha = l * 0.34; x.beginPath(); x.ellipse(a + 10 * Math.sin(t * 0.4 + f), b, w * l, 1.1, 0, 0, TAU); x.fill(); });
      // nấm thở sáng, đèn nhà gốc cây
      x.globalCompositeOperation = "lighter"; h.nam.forEach(([a, b, s, m], i) => { S.dat(S.vang(["#5FE0BE", "#F2C060", "#8FE88A"][m], 62 * s), a, b - 20 * s, (0.2 + 0.2 * Math.sin(t * 0.9 + i * 1.7)) * (0.7 + 0.6 * day)); });
      S.dat(S.vang("#FFB04E", h.cua[2] * 0.62), h.cua[0], h.cua[1] - 14, 0.2 + 0.05 * Math.sin(t * 6.1) * Math.sin(t * 2.3));
      // đom đóm: chớp lan thành sóng từ trái sang phải
      const nhip = (X, Y, q) => { const s = Math.sin(t * 1.35 - X * 0.0042 - Y * 0.002 + 0.35 * Math.sin(q)); return Math.pow(kep(0.5 + 0.5 * s), 2.2); };
      for (const d of g.dom) {
        const co = muot(d.th - 0.035, d.th + 0.02, day); if (co < 0.01) continue; // từng con hiện dần
        const X = d.X + Math.sin(t * d.v + d.f) * d.a + Math.sin(t * d.v * 2.7 + d.q) * d.a * 0.22, Y = d.Y + Math.cos(t * d.v * 1.3 + d.q) * d.b + Math.sin(t * d.v * 3.1 + d.f) * d.b * 0.25, l = nhip(X, Y, d.q), em = S.em(X, Y), a = (0.2 + 0.8 * l) * co * em, k = d.k * 1.3;
        S.dat(S.vang(d.m ? "#FFC247" : "#CDEB4E", 26 * k), X, Y, 0.72 * a); S.dat(S.vang("#FFFCD0", 7.5 * k), X, Y, (0.35 + 0.65 * l) * co * em);
        if (Y < h.bs && Y > h.bs - 330 && l > 0.25) { const yr = h.bs + (h.bs - Y) * 0.26 + 6; if (yr < h.bt - 3) S.dat(S.vang(d.m ? "#FFC247" : "#CDEB4E", 20 * k, 0.5), X + 3 * Math.sin(t * 2 + X), yr, 0.42 * l * co); }
      }
      x.globalCompositeOperation = "source-over"; x.globalAlpha = 1;
      // cú mèo: mắt mở, thỉnh thoảng chớp và ngoái nhìn
      { const [a, b] = h.cu, nh = t % 6.4 < 0.18 || (t % 6.4 > 0.4 && t % 6.4 < 0.55) ? 0.12 : 1, q = 2.6 * muot(-0.2, 0.2, Math.sin(t * 0.42)) - 1.3; for (const d of [-7.4, 7.4]) { x.fillStyle = "#F4D35A"; x.beginPath(); x.ellipse(a + d, b - 39, 5.6, 5.6 * nh, 0, 0, TAU); x.fill(); x.fillStyle = "#10160F"; x.beginPath(); x.ellipse(a + d + q, b - 39, 2.8, 3.2 * nh, 0, 0, TAU); x.fill(); } x.fillStyle = "#D99A3A"; x.beginPath(); x.moveTo(a - 2.6, b - 34); x.lineTo(a + 2.6, b - 34); x.lineTo(a, b - 29); x.fill(); }
      // lá rơi xoay
      g.la.forEach(([a, f, v, q, m]) => { const u = ((t + f) % 14) / 14, Y = lerp(80, S.H * 0.92, u), X = a + Math.sin(t * 0.9 + q) * 46, r2 = t * 1.4 + q; const z = Math.min(1, u * 8, (1 - u) * 8); x.fillStyle = m ? "#C9D66A" : "#6FA04C"; x.save(); x.translate(X, Y); x.rotate(r2); x.scale(z, z * Math.cos(t * 2.1 + q)); x.beginPath(); x.moveTo(-v * 0.7, 0); x.quadraticCurveTo(0, -v * 0.42, v * 0.7, 0); x.quadraticCurveTo(0, v * 0.42, -v * 0.7, 0); x.fill(); x.restore(); });
      x.globalAlpha = 1;
      // dương xỉ tiền cảnh
      const s = S.doc ? 0.7 : 0.82, gd = 0.018 * Math.sin(t * 0.8) + 0.008 * Math.sin(t * 1.9); [[S.x0 + 40, 1], [S.x1 - 40, -1]].forEach(([X, d]) => { x.save(); x.translate(X, S.y1 + 34); x.scale(d * s, s); x.rotate(gd * d); x.drawImage(S.anh.t1, -290, -330, 560, 330); x.restore(); });
    }
  });
})();
