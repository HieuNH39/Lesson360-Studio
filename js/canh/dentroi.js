/* Đèn trời – phần động: hoàng hôn chuyển dần sang đêm sao, đèn trời thả lên ngày một nhiều theo tiến độ, đèn dưới cầu dây thắp dần,
   ngọn Đèn Trời toả tia, cối xay gió quay, diều sáo lượn, khinh khí cầu xa trôi, mây thấp bay ngang. */
(function () {
  const C = L360.Canh, { TAU, kep, muot, rd, lerp, nhuom, mk } = C.ve, DEN = 28;
  const H = {
    ngang: { coi: [190, 437, 58], dieu: [[330, 250, 1, 300, 505], [220, 196, 0.72, 270, 508]], xa: [[1180, 190, 0.4, 0], [420, 150, 0.3, 2], [1490, 560, 0.5, 1], [90, 650, 0.34, 3]], may: [[-200, 716, 900, 150, 6, 0.75], [760, 742, 860, 140, -7, 0.7], [300, 430, 620, 104, 5, 0.4]], day: 770, dinh: [812, 104] },
    doc: { coi: [140, 921, 52], dieu: [[250, 590, 0.9, 216, 985]], xa: [[700, 330, 0.42, 0], [150, 400, 0.32, 2], [780, 980, 0.36, 1]], may: [[-240, 1290, 800, 150, 6, 0.75], [320, 1330, 760, 140, -7, 0.7], [100, 860, 560, 100, 5, 0.4]], day: 1370, dinh: [486, 352] }
  };
  C.them("dentroi", {
    anh: { ngang: ["n1", "n2"], doc: ["d1", "d2"], chung: ["v", "m1"] }, t0: 12, diu: 0.3,
    dung(S) {
      const D = C.duong("dentroi", S.doc), r = rd(77), g = S.g || (S.g = {}), v = S.anh.v, q = v.height / 250;
      g.h = S.doc ? H.doc : H.ngang; g.den = Array.from({ length: DEN }, (_, i) => { const p = D.vt((i + 0.5) / DEN); return [p.x, p.y + 17 * p.k, p.k, (i + 0.5) / DEN]; });
      g.m1 = g.m1 || nhuom(S.anh.m1, "#FFE4C8"); g.m2 = g.m2 || nhuom(S.anh.m1, "#5E80AC");
      const n = S.may ? 20 : S.chat ? 54 : 30; g.tha = Array.from({ length: n }, (_, i) => ({ X: r() * S.W, f: r(), v: 0.011 + r() * 0.014, k: 0.1 + Math.pow(r(), 1.8) * 0.24, a: 14 + r() * 34, q: r() * TAU, th: i / n }));
      g.sao = Array.from({ length: S.may ? 12 : 30 }, () => [r() * S.W, r() * g.h.day * 0.6, r() * TAU, 0.6 + r() * 1.2]);
      const cat = (X, Y, w, h) => { const c = mk(w * q, h * q); c.getContext("2d").drawImage(v, -X * q, -Y * q); return c; }; g.cau = g.cau || [0, 1, 2, 3].map((i) => cat(i * 156, 0, 156, 250)); g.dt = g.dt || cat(650, 10, 116, 134);
      // hoa tia của Đèn Trời
      if (!g.tia) { const c = mk(256, 256), y = c.getContext("2d"); y.translate(128, 128); for (let i = 0; i < 14; i++) { y.rotate(TAU / 14); const l = y.createLinearGradient(0, 0, 128, 0); l.addColorStop(0, "rgba(255,214,130,0)"); l.addColorStop(0.3, "rgba(255,214,130,.6)"); l.addColorStop(1, "rgba(255,200,110,0)"); y.fillStyle = l; y.beginPath(); y.moveTo(0, 0); y.lineTo(128, -9 - (i % 3) * 5); y.lineTo(128, 9 + (i % 2) * 6); y.fill(); } g.tia = c; }
    },
    ve(S, x, t) {
      const g = S.g, h = g.h, p = muot(0.04, 0.94, S.p), { W, H: cao } = S, A = S.anh;
      S.nen(A[S.doc ? "d1" : "n1"], A[S.doc ? "d2" : "n2"], p);
      if (p > 0.15) { x.fillStyle = "#EFF6FF"; g.sao.forEach(([a, b, f, k]) => { const l = Math.pow(0.5 + 0.5 * Math.sin(t * k + f), 5) * p; if (l < 0.06) return; x.globalAlpha = l; x.fillRect(a - 4 * l, b - 0.6, 8 * l, 1.2); x.fillRect(a - 0.6, b - 4 * l, 1.2, 8 * l); }); x.globalAlpha = 1; }
      // khinh khí cầu ở xa, trôi chậm và nhấp nhô
      h.xa.forEach(([X, Y, k, m], i) => { const a = X + 40 * Math.sin(t * 0.05 + i * 2), b = Y + 9 * Math.sin(t * 0.33 + i); if (p > 0.05) { x.globalCompositeOperation = "lighter"; S.dat(S.vang("#FFB458", 130 * k), a, b, 0.5 * p); x.globalCompositeOperation = "source-over"; } x.globalAlpha = 1; x.save(); x.translate(a, b); x.rotate(0.03 * Math.sin(t * 0.4 + i)); x.drawImage(g.cau[m], -78 * k, -105 * k, 156 * k, 250 * k); x.restore(); });
      // Đèn Trời: tia sáng xoay chậm, quầng thở
      x.globalCompositeOperation = "lighter"; { const [a, b] = h.dinh, l = 0.4 + 0.6 * S.p; for (const [d, R, q] of [[1, 210, 0.42], [-1, 160, 0.34]]) { x.save(); x.translate(a, b); x.rotate(t * 0.045 * d); x.globalAlpha = q * l; x.drawImage(g.tia, -R, -R, R * 2, R * 2); x.restore(); } S.dat(S.vang("#FFC860", 150), a, b + 6, (0.32 + 0.08 * Math.sin(t * 1.3)) * l); }
      // đèn dưới cầu dây
      g.den.forEach(([a, b, k, q], i) => { const mo = muot(q - 0.03, q + 0.01, S.p + 0.02), l = (0.28 + 0.72 * mo) * (0.72 + 0.28 * p) * (0.92 + 0.08 * Math.sin(t * 6 + i * 2.1)); S.dat(S.vang("#FFA640", 38 * k), a, b, 0.72 * l); S.dat(S.vang("#FFF0B8", 12 * k), a, b, 0.98 * l); }); x.globalCompositeOperation = "source-over"; x.globalAlpha = 1;
      // cối xay gió
      { const [a, b, R] = h.coi, m = p > 0.5 ? "#B9A08E" : "#F2DDB4"; x.save(); x.translate(a, b); x.rotate(t * 0.5); for (let i = 0; i < 4; i++) { x.rotate(TAU / 4); x.fillStyle = "#5A3A2C"; x.fillRect(-1.6, -R, 3.2, R); x.fillStyle = m; x.beginPath(); x.moveTo(2, -R * 0.2); x.lineTo(R * 0.24, -R * 0.26); x.lineTo(R * 0.24, -R * 0.98); x.lineTo(2, -R * 0.98); x.fill(); x.strokeStyle = "#8A5A40"; x.lineWidth = 1; x.beginPath(); for (let q = 1; q < 5; q++) { x.moveTo(2, -R * (0.22 + q * 0.155)); x.lineTo(R * 0.24, -R * (0.25 + q * 0.15)); } x.stroke(); } x.fillStyle = "#C9573A"; x.beginPath(); x.arc(0, 0, 5, 0, TAU); x.fill(); x.restore(); }
      // diều sáo
      h.dieu.forEach(([X, Y, k, nx, ny], i) => { const a = X + 46 * Math.sin(t * 0.37 + i * 2), b = Y + 22 * Math.sin(t * 0.61 + i), gg = 0.24 * Math.sin(t * 0.37 + i * 2 + 0.6); x.strokeStyle = p > 0.5 ? "#8FA0BC" : "#7A5A50"; x.lineWidth = 1; x.beginPath(); x.moveTo(nx, ny); x.quadraticCurveTo((nx + a) / 2 + 24, (ny + b) / 2 + 40, a, b + 12 * k); x.stroke(); x.save(); x.translate(a, b); x.rotate(gg); x.scale(k, k); x.lineCap = "round"; for (const d of [-30, 0, 30]) { x.strokeStyle = d ? "#F2B44E" : "#D8412E"; x.lineWidth = 3; x.beginPath(); x.moveTo(d, 8); for (let q = 1; q <= 7; q++) x.lineTo(d + Math.sin(t * 3.2 - q * 0.8 + d) * q * 1.6, 8 + q * 9); x.stroke(); } const z = x.createLinearGradient(-60, 0, 60, 0); z.addColorStop(0, "#C9402E"); z.addColorStop(0.5, "#F2A63E"); z.addColorStop(1, "#FFD98A"); x.fillStyle = z; x.beginPath(); x.moveTo(-64, 6); x.quadraticCurveTo(0, -40, 64, 6); x.quadraticCurveTo(0, 22, -64, 6); x.fill(); x.strokeStyle = "#7A2A1E"; x.lineWidth = 2; x.stroke(); x.beginPath(); x.moveTo(0, -17); x.lineTo(0, 13); x.stroke(); x.fillStyle = "#7A2A1E"; x.beginPath(); x.roundRect(-13, -24, 26, 6, 3); x.fill(); x.restore(); });
      // mây thấp
      h.may.forEach(([X, Y, w, hh, v, a]) => { const L = W + w + 80, q = (((X + t * v + w) % L) + L) % L - w - 40, y = Y + 4 * Math.sin(t * 0.12 + X); if (p < 0.99) { x.globalAlpha = a * (1 - p); x.drawImage(g.m1, q, y, w, hh); } if (p > 0.01) { x.globalAlpha = a * p; x.drawImage(g.m2, q, y, w, hh); } }); x.globalAlpha = 1;
      // đèn trời thả lên: càng gần đích càng nhiều
      g.tha.forEach((d) => { const co = muot(d.th - 0.05, d.th + 0.05, 0.12 + S.p * 0.95); if (co < 0.02) return; const u = (d.f + t * d.v) % 1, Y = lerp(h.day + 30, -60, u), z = co * Math.min(1, u * 7, (1 - u) * 5), k = d.k * z, X = d.X + Math.sin(t * 0.3 + d.q) * d.a + u * 40; if (k < 0.02) return; x.globalCompositeOperation = "lighter"; S.dat(S.vang("#FFB04A", Math.max(6, 120 * d.k)), X, Y, (0.45 + 0.35 * p) * z * (0.9 + 0.1 * Math.sin(t * 5 + d.q))); x.globalCompositeOperation = "source-over"; x.globalAlpha = 1; x.save(); x.translate(X, Y); x.rotate(0.08 * Math.sin(t * 0.8 + d.q)); x.drawImage(g.dt, -58 * k, -67 * k, 116 * k, 134 * k); x.restore(); });
    }
  });
})();
