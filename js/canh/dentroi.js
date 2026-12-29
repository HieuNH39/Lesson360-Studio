/* Đèn trời – phần động: từ chạng vạng sang đêm hội theo tiến độ cả lớp; càng nhiều câu vững càng nhiều đèn được thả bay lên hai bên, đèn trạm thở sáng, hoa đăng và mặt sông lấp lánh. */
(function () {
  const C = L360.Canh, { TAU, kep, muot, rd } = C.ve;
  const H = {
    ngang: { tram: [[1134, 654, 124], [346, 516, 118], [1034, 362, 104], [800, 712, 60], [760, 584, 56], [700, 436, 50]], to: [735, 96, 280], bay: [[26, 262], [1206, 1570]], day: 800, song: [620, 1240, 790, 880], thuyen: [[1010, 834, 46], [1161, 825, 30]] },
    doc: { tram: [[782, 1268, 136], [140, 1064, 136], [752, 836, 122], [500, 1352, 70], [470, 1164, 66], [450, 946, 60]], to: [500, 440, 300], bay: [[96, 330], [640, 800]], day: 560, song: [430, 720, 1420, 1580], thuyen: [[637, 1505, 50]] }
  };
  C.them("dentroi", {
    anh: { ngang: ["n1", "n2"], doc: ["d1", "d2"], chung: ["t1"] }, t0: 16, diu: 0.55, hat: 0,
    dung(S) {
      const r = rd(8), g = (S.g = { h: S.doc ? H.doc : H.ngang }), h = g.h, T = S.anh.t1, w = T.width / 3;
      g.sao = Array.from({ length: S.may ? 24 : 54 }, () => [S.W * r(), (S.doc ? 900 : 480) * Math.pow(r(), 1.3), r() * TAU, 0.6 + r()]).filter(([a, b]) => Math.hypot(a - h.to[0], b - h.to[1]) > h.to[2] * 0.6);
      // đèn thả: vẽ sẵn vài cỡ để lúc bay chỉ dán nguyên điểm
      g.co = [0.34, 0.46, 0.6].flatMap((k) => [0, 1, 2].map((m) => { const W2 = Math.max(2, Math.round(96 * k * S.s)), H2 = Math.max(2, Math.round(110 * k * S.s)), v = C.ve.mk(W2, H2), y = v.getContext("2d"); y.imageSmoothingQuality = "high"; y.drawImage(T, m * w, 0, w, T.height, 0, 0, W2, H2); return [v, k]; }));
      { const n = S.may ? 8 : S.doc ? 12 : 22, nua = n / 2; g.bay = Array.from({ length: n }, (_, i) => { const b = h.bay[i % 2], j = i >> 1, lan = (j * 3 + (i % 2)) % 4; return { X: b[0] + ((lan + 0.32 + 0.36 * r()) / 4) * (b[1] - b[0]), u: (j + 0.5 * r()) / nua, v: 0.0165, f: r() * TAU, c: Math.min(8, Math.floor(r() * 9)), th: i / n }; }); } // chia làn, cùng tốc độ: đèn không chồng lên nhau
      g.lanh = Array.from({ length: S.may ? 12 : 30 }, () => [h.song[0] + r() * (h.song[1] - h.song[0]), h.song[2] + r() * (h.song[3] - h.song[2]), r() * TAU, 0.6 + r()]);
    },
    ve(S, x, t) {
      const g = S.g, h = g.h, p = muot(0.04, 0.9, S.p), k = S.doc ? "d" : "n";
      S.nen(S.anh[k + "1"], S.anh[k + "2"], p);
      C.ve.sao(x, g.sao, t, muot(0.1, 0.7, p) * 0.9);
      // đèn được thả bay lên hai bên, số đèn theo tiến độ
      g.bay.forEach((d) => { const a = muot(d.th - 0.02, d.th + 0.12, 0.24 + S.p * 0.9); if (a < 0.02) return; const u = (d.u + t * d.v) % 1, [v, q] = g.co[d.c], X = d.X + 9 * Math.sin(t * 0.3 + d.f + u * 4), Y = h.day - u * (h.day + 90), al = a * Math.min(1, u * 9) * (1 - muot(0.86, 1, u) * 0.6); x.globalCompositeOperation = "lighter"; S.dat(S.vang("#FFB45E", 74 * q), X, Y - 4 * q, 0.5 * al); x.globalCompositeOperation = "source-over"; S.dat(v, X, Y, al); }); x.globalAlpha = 1;
      x.globalCompositeOperation = "lighter"; S.dat(S.vang("#FFC67E", h.to[2]), h.to[0], h.to[1], 0.12 + 0.1 * p + 0.04 * Math.sin(t * 0.8));
      h.tram.forEach(([a, b, r], i) => S.dat(S.vang("#FFB45E", r), a, b, (0.12 + 0.2 * p) * (0.86 + 0.14 * Math.sin(t * 1.3 + i * 1.9)))); h.thuyen.forEach(([a, b, r], i) => S.dat(S.vang("#FFB45E", r), a, b, 0.4 + 0.14 * Math.sin(t * 4.3 + i)));
      g.lanh.forEach(([a, b, f, v]) => { const l = Math.pow(Math.max(0, Math.sin(t * v * 0.9 + f)), 8); if (l > 0.06) S.dat(S.vang("#FFE0A0", 11, 0.34), a + 6 * Math.sin(t * 0.4 + f), b, 0.8 * l); });
      x.globalCompositeOperation = "source-over"; x.globalAlpha = 1; void kep;
      C.ve.dut(S, x);
    }
  });
})();
