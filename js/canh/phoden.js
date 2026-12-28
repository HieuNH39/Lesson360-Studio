/* Phố đèn lồng – phần động: hai dây đèn gần đung đưa, thắp thêm dần theo tiến độ; vệt sáng lay trên mặt đường ướt, giọt mái hiên
   rơi thành vòng nước, mèo ngồi vẫy đuôi, hơi trà, mây lướt qua trăng. */
(function () {
  const C = L360.Canh, { TAU, kep, muot, rd, sang, lerp } = C.ve;
  const MAU = ["#FF6A34", "#FFC24E", "#5FD8A8", "#FF9A3C", "#FFE2A6", "#6FB4F0", "#FF9C8A", "#FF5A34"], MO = ["#FFB070", "#FFE9A0", "#C8FFE2", "#FFD28A", "#FFF6DC", "#D4ECFF", "#FFD9CC", "#FFA27A"];
  // [điểm móc x, y, cỡ, mẫu đèn] của hai dây gần, khớp phối cảnh trong tools/canh/phoden.js
  const G = {
    ngang: { tu: [800, 452, 900, 4.15], day: [[5.6, 4.35, [[338, 53, 1.107, 0], [523, 92, 1.107, 3], [708, 112, 1.107, 6], [892, 112, 1.107, 1], [1077, 92, 1.107, 4], [1262, 53, 1.107, 7]]], [8.6, 5.25, [[491, 96, 0.721, 5], [594, 119, 0.721, 0], [697, 133, 0.721, 3], [800, 138, 0.721, 6], [903, 133, 0.721, 1], [1006, 119, 0.721, 4], [1109, 96, 0.721, 7]]]] },
    doc: { tu: [450, 730, 930, 3.05], day: [[7.2, 5.2, [[222, 303, 0.89, 0], [374, 338, 0.89, 3], [526, 338, 0.89, 6], [678, 303, 0.89, 1]]], [9.4, 5.9, [[276, 333, 0.682, 5], [392, 361, 0.682, 0], [508, 361, 0.682, 3], [624, 333, 0.682, 6]]]] }
  };
  C.them("phoden", {
    anh: { ngang: ["n1", "nr"], doc: ["d1", "dr"], chung: ["v"] }, t0: 14, diu: 0.36,
    dung(S) {
      const g = S.g || (S.g = {}), r = rd(9), D = (g.D = S.doc ? G.doc : G.ngang), [tx, ty, f, a] = D.tu;
      g.loe = S.phong(S.anh[S.doc ? "dr" : "nr"], 0, ty + 3, S.W, S.H - ty - 3);
      const cy = S.doc ? 1.65 : 1.7; g.chieu = (X, Y, Z) => [tx + (X * f) / Z, ty - ((Y - cy) * f) / Z, f / Z];
      // giọt mái hiên: rơi từ mép mái, chạm nước thành vòng
      g.giot = Array.from({ length: S.may ? 5 : 11 }, (_, i) => { const d = i % 2 ? 1 : -1, Z = (S.doc ? 5.4 : 4.4) + r() * 7, X = d * (a - 1.02 - r() * 0.35), [px, py, k] = g.chieu(X, 0, Z); return { px, py, k, h: 3.2 * k, f: r() * 5, ck: 2.6 + r() * 3 }; });
      // mẫu đèn lúc tắt: cùng hình, nhuộm tối
      if (!g.tat) { const v = S.anh.v, c = C.ve.mk(v.width, v.height), y = c.getContext("2d"); y.drawImage(v, 0, 0); y.globalCompositeOperation = "source-atop"; y.fillStyle = "rgba(9,22,30,.66)"; y.fillRect(0, 0, c.width, c.height); g.tat = c; }
    },
    ve(S, x, t) {
      const g = S.g, { D } = g, [tx, ty] = D.tu, A = S.anh;
      S.nen(A[S.doc ? "d1" : "n1"], null, 0);
      // trăng: mây mỏng lướt qua
      { const [mx, my] = S.doc ? [600, 250] : [1010, 92], a = 0.32 + 0.22 * Math.sin(t * 0.16); sang(x, "#0F2A36", mx - 40 + 60 * Math.sin(t * 0.05), my + 8, 90, a, 0.34); sang(x, "#A9D8D0", mx, my, 130, 0.1 + 0.05 * Math.sin(t * 0.4)); }
      // vệt đèn lay trên mặt nước: cắt dải ngang, xê dịch theo sóng
      { const L = g.loe, n = S.chat ? 26 : 12, h = Math.ceil(L.height / n), y0 = S.oy + (ty + 3) * S.s, cy = S.doc ? 1.65 : 1.7, nua = ((D.tu[3] - 0.9) / cy) * 1.0; x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = "lighter"; for (let i = 1; i < n; i++) { const u = i / n, d = Math.round((Math.sin(t * 1.5 + i * 0.9) * 2.4 + Math.sin(t * 2.7 + i * 1.9) * 1.4) * (0.4 + 1.8 * u) * S.s), w = Math.min(L.width / 2, (i + 1) * h * nua + 8), X = Math.max(0, Math.floor(tx * S.s - w)), rong = Math.min(L.width - X, Math.ceil(w * 2)); x.globalAlpha = 0.34 + 0.2 * Math.sin(t * 1.1 + i * 0.7); x.drawImage(L, X, i * h, rong, h, Math.round(S.ox + X + d), Math.round(y0 + i * h), rong, h); } x.globalCompositeOperation = "source-over"; S.he(); }
      // vòng nước
      x.lineWidth = 1.4; for (const q of g.giot) { const u = ((t + q.f) % q.ck) / q.ck, roi = 0.16; if (u < roi) { const v = u / roi, y = q.py - q.h * (1 - v * v); x.globalAlpha = 0.6; x.strokeStyle = "#CFE9E4"; x.beginPath(); x.moveTo(q.px, y - 9); x.lineTo(q.px, y); x.stroke(); } else { const v = (u - roi) / (1 - roi); for (const e of [0, 0.16]) { const w = v * 1.6 - e; if (w <= 0 || w > 1) continue; x.globalAlpha = 0.5 * (1 - w); x.strokeStyle = "#E9DDB8"; x.beginPath(); x.ellipse(q.px, q.py, q.k * 0.34 * w + 1, q.k * 0.075 * w + 0.4, 0, 0, TAU); x.stroke(); } } }
      // hơi trà trên bàn quán cóc
      { const [a, b, k] = S.doc ? g.chieu(2.02, 0.95, 8.75) : g.chieu(3.02, 1.06, 6.25); for (let i = 0; i < 4; i++) { const u = (t * 0.22 + i / 4) % 1; sang(x, "#F6E9CF", a + Math.sin(u * 6 + i) * 0.05 * k, b - u * 0.75 * k, (0.07 + u * 0.13) * k, 0.3 * Math.sin(u * 3.14)); } }
      // mèo ngồi bên mép đường, bóng in xuống nước
      { const [a, b, k] = S.doc ? g.chieu(-1.72, 0, 6.6) : g.chieu(-2.62, 0, 5.25), s = k * 0.0046, q = 1.6 * Math.sin(t * 0.6), d = Math.sin(t * 1.3) * 0.5 + Math.sin(t * 0.47) * 0.35, ve = (m) => { x.fillStyle = m; x.strokeStyle = m; x.lineWidth = 11; x.lineCap = "round"; x.beginPath(); x.moveTo(-26, -8); x.quadraticCurveTo(-62, -8, -64 + d * 9, -40 - d * 6); x.stroke(); x.beginPath(); x.moveTo(-32, 0); x.quadraticCurveTo(-40, -48, -6, -72); x.lineTo(20, -72); x.quadraticCurveTo(34, -36, 28, 0); x.fill(); x.beginPath(); x.ellipse(10 + q, -88, 25, 21, 0, 0, TAU); x.fill(); x.beginPath(); x.moveTo(-13 + q, -96); x.lineTo(-10 + q, -121); x.lineTo(7 + q, -106); x.fill(); x.beginPath(); x.moveTo(33 + q, -96); x.lineTo(31 + q, -121); x.lineTo(14 + q, -106); x.fill(); };
        x.save(); x.translate(a, b); x.scale(s, -s * 0.9); x.globalAlpha = 0.4; ve("#0C1216"); x.restore();
        x.save(); x.translate(a, b); x.scale(s, s); x.globalAlpha = 1; ve("#15181B"); x.strokeStyle = "#E89A52"; x.lineWidth = 2.6; x.globalAlpha = 0.75; x.beginPath(); x.moveTo(-34, -14); x.quadraticCurveTo(-38, -50, -8, -73); x.moveTo(-14 + q, -88); x.quadraticCurveTo(-14 + q, -102, -10 + q, -119); x.stroke(); x.globalAlpha = 1; if (t % 5.3 > 0.16) { x.fillStyle = "#FFD36A"; x.beginPath(); x.ellipse(2 + q, -90, 4.4, 5, 0, 0, TAU); x.ellipse(20 + q, -90, 4.4, 5, 0, 0, TAU); x.fill(); x.fillStyle = "#14171A"; x.fillRect(1 + q, -94, 2, 8); x.fillRect(19 + q, -94, 2, 8); } x.restore(); }
      // hai dây đèn gần
      let so = 0; const tong = D.day.reduce((a, d) => a + d[2].length, 0);
      for (let j = D.day.length - 1; j >= 0; j--) {
        const [z, y, L] = D.day[j], a = D.tu[3]; x.globalAlpha = 1; x.strokeStyle = "#15110F"; x.lineWidth = Math.max(1.2, (0.022 * D.tu[2]) / z); x.beginPath(); for (let i = 0; i <= 22; i++) { const u = i / 22, p = g.chieu((u * 2 - 1) * (a - 0.1), y + 0.1 - 0.62 * (1 - (u * 2 - 1) ** 2), z); x[i ? "lineTo" : "moveTo"](p[0], p[1] + 1.5 * Math.sin(t * 0.9 + u * 5)); } x.stroke();
        L.forEach(([X, Y, k, m], i) => {
          const th = (so * 5) % tong, on = muot(th / tong - 0.1, th / tong + 0.02, S.p * 0.62 + 0.4), gd = 0.085 * Math.sin(t * 1.12 + X * 0.013 + j) + 0.035 * Math.sin(t * 2.3 + i), rung = 0.93 + 0.07 * Math.sin(t * 8.3 + i * 2.7) * Math.sin(t * 3.1 + i), cx = X - Math.sin(gd) * 56 * k, cy = Y + 54 * k; so++;
          x.globalCompositeOperation = "lighter"; S.dat(S.vang(MAU[m], 118 * k), cx, cy, 0.7 * on * rung); x.globalCompositeOperation = "source-over";
          x.save(); x.translate(X, Y); x.rotate(gd); const vx = m * 162; if (on > 0.02) { x.globalAlpha = 1; x.drawImage(A.v, vx, 0, 162, 203, -60 * k, -4 * k, 120 * k, 150 * k); } if (on < 0.98) { x.globalAlpha = 1 - on; x.drawImage(g.tat, vx, 0, 162, 203, -60 * k, -4 * k, 120 * k, 150 * k); } x.restore();
          x.globalCompositeOperation = "lighter"; S.dat(S.vang(MO[m], 42 * k), cx, cy + 4 * k, 0.5 * on * rung); x.globalCompositeOperation = "source-over"; x.globalAlpha = 1;
        });
      }
      x.globalAlpha = 1;
    }
  });
})();
