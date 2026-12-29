/* Cây đa chú Cuội – phần động: từ hoàng hôn sang đêm rằm theo tiến độ cả lớp; trăng toả quầng, sao mọc, chòi lá và cửa sổ trong thân cây lên đèn, đom đóm quanh gốc, lá đa rơi. */
(function () {
  const C = L360.Canh, { TAU, kep, muot, rd } = C.ve;
  const H = {
    ngang: { trang: [735, 168, 134], den: [[1126, 704, 60], [352, 561, 56], [1026, 402, 52], [776, 724, 40], [742, 603, 38], [738, 456, 34]], dom: [[40, 420, 640, 870], [860, 1560, 640, 870]], la: [330, 1180, 380, 860] },
    doc: { trang: [500, 500, 150], den: [[772, 1325, 68], [148, 1119, 68], [744, 886, 62], [494, 1366, 44], [458, 1183, 42], [478, 984, 40]], dom: [[30, 380, 1300, 1560], [560, 880, 1300, 1560]], la: [120, 780, 840, 1540] }
  };
  C.them("caythan", {
    anh: { ngang: ["n1", "n2"], doc: ["d1", "d2"] }, t0: 14, diu: 0.55, hat: 0,
    dung(S) {
      const r = rd(6), g = (S.g = { h: S.doc ? H.doc : H.ngang }), h = g.h;
      g.sao = Array.from({ length: S.may ? 26 : 60 }, () => [S.W * r(), (S.doc ? 900 : 560) * Math.pow(r(), 1.3), r() * TAU, 0.6 + r()]).filter(([a, b]) => Math.hypot(a - h.trang[0], b - h.trang[1]) > h.trang[2] * 1.3);
      g.dom = Array.from({ length: S.may ? 10 : 26 }, (_, i) => { const b = h.dom[i % 2]; return [b[0] + r() * (b[1] - b[0]), b[2] + r() * (b[3] - b[2]), r() * TAU, 0.5 + r() * 0.8, i / 26]; });
      g.la = Array.from({ length: S.may ? 3 : 7 }, () => [h.la[0] + r() * (h.la[1] - h.la[0]), r(), r() * TAU, 0.6 + r() * 0.6]);
    },
    ve(S, x, t) {
      const g = S.g, h = g.h, p = muot(0.04, 0.9, S.p), k = S.doc ? "d" : "n";
      S.nen(S.anh[k + "1"], S.anh[k + "2"], p);
      C.ve.sao(x, g.sao, t, muot(0.12, 0.7, p));
      x.globalCompositeOperation = "lighter"; const [tx, ty, tr] = h.trang; S.dat(S.vang("#FFEFC6", tr * 2.3), tx, ty, 0.1 + 0.07 * p + 0.03 * Math.sin(t * 0.7));
      // chòi lá, cửa sổ lên đèn lần lượt từ dưới gốc
      h.den.forEach(([a, b, r], i) => { const l = muot(i * 0.07, i * 0.07 + 0.3, 0.14 + S.p) * (0.9 + 0.1 * Math.sin(t * 5.2 + i * 2.3)); S.dat(S.vang("#FFB04E", r), a, b, (0.26 + 0.44 * p) * l); });
      // đom đóm
      g.dom.forEach(([a, b, f, v, th]) => { const l = Math.pow(0.5 + 0.5 * Math.sin(t * v * 2.1 + f), 2.4) * muot(th * 0.7, th * 0.7 + 0.2, 0.12 + S.p); if (l < 0.05) return; const X = a + 34 * Math.sin(t * v * 0.5 + f), Y = b + 20 * Math.cos(t * v * 0.7 + f * 2); S.dat(S.vang("#E8F08A", 15), X, Y, 0.7 * l); S.dat(S.vang("#FFFDE0", 4.6), X, Y, l); });
      x.globalCompositeOperation = "source-over"; x.globalAlpha = 1;
      // lá đa rơi
      g.la.forEach(([a, u0, f, v], i) => { const u = (u0 + t * 0.022 * v) % 1, X = a + 50 * Math.sin(t * 0.6 * v + f), Y = h.la[2] + u * (h.la[3] - h.la[2]); x.save(); x.translate(X, Y); x.rotate(0.9 * Math.sin(t * 1.1 * v + f) + f); x.scale(1, 0.45 + 0.4 * Math.abs(Math.sin(t * 1.3 * v + f))); const s = kep(Math.min(u, 1 - u) * 9); x.scale(s, s); x.fillStyle = p > 0.5 ? (i % 2 ? "#4C8A70" : "#7FA878") : i % 2 ? "#5B8E54" : "#C2B766"; x.beginPath(); x.moveTo(-9, 0); x.quadraticCurveTo(-2, -7, 9, 0); x.quadraticCurveTo(-2, 7, -9, 0); x.fill(); x.restore(); });
      C.ve.dut(S, x);
    }
  });
})();
