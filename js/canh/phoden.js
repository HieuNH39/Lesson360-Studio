/* Phố đèn lồng – phần động: sáu dây đèn thắp lần lượt từ cuối phố ra tới trước mặt theo tiến độ cả lớp, phố sáng lên theo; đèn đung đưa,
   vệt sáng lay trên mặt đường ướt, giọt mái hiên rơi thành vòng nước, mèo ngồi vẫy đuôi, hơi trà, mây lướt qua trăng. */
(function () {
  const C = L360.Canh, { TAU, kep, muot, rd, sang, lerp, mk } = C.ve;
  const MAU = ["#FF6A34", "#FFC24E", "#5FD8A8", "#FF9A3C", "#FFE2A6", "#6FB4F0", "#FF9C8A", "#FF5A34"], MO = ["#FFB070", "#FFE9A0", "#C8FFE2", "#FFD28A", "#FFF6DC", "#D4ECFF", "#FFD9CC", "#FFA27A"];
  // phối cảnh và dây đèn khớp tools/canh/phoden.js: a nửa bề rộng phố (m), tx, ty điểm tụ, f tiêu cự, cy độ cao mắt; day [xa, cao, số đèn] từ gần ra xa
  const G = {
    ngang: { a: 4.15, tx: 800, ty: 452, f: 900, cy: 1.7, day: [[5.6, 4.35, 6], [8.6, 5.25, 7], [12.6, 5.5, 7], [17.6, 5.8, 7], [24, 5.6, 7], [32, 5.8, 7]] },
    doc: { a: 3.05, tx: 450, ty: 730, f: 930, cy: 1.65, day: [[7.2, 5.2, 4], [9.4, 5.9, 4], [12.5, 5.3, 5], [17, 5.6, 5], [23, 5.5, 5], [31, 5.7, 5]] }
  };
  C.them("phoden", {
    anh: { ngang: ["n0", "n1", "nr"], doc: ["d0", "d1", "dr"], chung: ["v"] }, t0: 14, diu: 0.55, em: 0.86,
    dung(S) {
      const g = S.g || (S.g = {}), r = rd(9), D = (g.D = S.doc ? G.doc : G.ngang), { a, tx, ty, f, cy } = D, v = S.anh.v;
      g.chieu = (X, Y, Z) => [tx + (X * f) / Z, ty - ((Y - cy) * f) / Z, f / Z];
      // hai bộ mẫu đèn: đang sáng và chưa thắp
      if (!g.tat) { const c = mk(v.width, v.height), y = c.getContext("2d"); y.drawImage(v, 0, 0); y.globalCompositeOperation = "source-atop"; y.fillStyle = "rgba(9,22,30,.7)"; y.fillRect(0, 0, c.width, c.height); g.tat = c; }
      // từng dây, từ xa tới gần: vị trí đèn, thời điểm thắp
      const n = D.day.length; g.day = D.day.map(([z, y, sl], i) => ({ z, y, i, thu: n - 1 - i, den: Array.from({ length: sl }, (_, k) => { const u = (k + 0.5) / sl, X = (u * 2 - 1) * (a - 0.7), p = g.chieu(X, y - 0.55 * (1 - (u * 2 - 1) ** 2), z), s = (p[2] * 0.62) / 90; return { x: p[0], y: p[1], k: s, m: (k * 3 + i * 5) % 8, luc: 0.03 + (0.92 * (n - 1 - i + ((k * 5) % sl) / sl)) / n }; }) })).reverse();
      // đèn xa: phóng sẵn đúng cỡ, vẽ nguyên điểm
      const NHO = {}; g.mau = (m, k, on) => { const q = `${m}|${Math.round(k * 200)}|${on}`; if (NHO[q]) return NHO[q]; const w = Math.max(3, Math.round(120 * k * S.s)), c = mk(w, w * 1.253), y = c.getContext("2d"); y.imageSmoothingQuality = "high"; let src = on ? v : g.tat, sx = m * 162, sw = 162, sh = 203; while (sw > w * 2.2) { const c2 = mk(sw / 2, sh / 2); c2.getContext("2d").drawImage(src, sx, 0, sw, sh, 0, 0, c2.width, c2.height); src = c2; sx = 0; sw = c2.width; sh = c2.height; } y.drawImage(src, sx, 0, sw, sh, 0, 0, c.width, c.height); return (NHO[q] = c); };
      g.loe = S.phong(S.anh[S.doc ? "dr" : "nr"], 0, ty + 3, S.W, S.H - ty - 3);
      // giọt mái hiên: rơi từ mép mái, chạm nước thành vòng
      g.giot = Array.from({ length: S.may ? 5 : 11 }, (_, i) => { const d = i % 2 ? 1 : -1, Z = (S.doc ? 5.4 : 4.4) + r() * 7, X = d * (a - 1.02 - r() * 0.35), [px, py, k] = g.chieu(X, 0, Z); return { px, py, k, h: 3.2 * k, f: r() * 5, ck: 2.6 + r() * 3 }; });
      { const [px, py, k] = S.doc ? g.chieu(-1.72, 0, 6.6) : g.chieu(-2.62, 0, 5.25); g.meo = { x: px, y: py, s: k * 0.0046, c: mk(170 * k * 0.0046 * S.s, 136 * k * 0.0046 * S.s) }; }
    },
    ve(S, x, t) {
      const g = S.g, { D } = g, { tx, ty, a, cy } = D, A = S.anh, P = S.p;
      S.nen(A[S.doc ? "d0" : "n0"], A[S.doc ? "d1" : "n1"], muot(0, 1, P * 1.02));
      // trăng: mây mỏng lướt qua
      { const [mx, my] = S.doc ? [600, 250] : [1010, 92], q = 0.32 + 0.22 * Math.sin(t * 0.16); sang(x, "#0F2A36", mx - 40 + 60 * Math.sin(t * 0.05), my + 8, 90, q, 0.34); sang(x, "#A9D8D0", mx, my, 130, 0.1 + 0.05 * Math.sin(t * 0.4)); }
      // vệt đèn lay trên mặt nước: cắt dải ngang, xê dịch theo sóng, chỉ trong lòng đường
      { const L = g.loe, n = S.chat ? 26 : 12, h = Math.ceil(L.height / n), y0 = S.oy + (ty + 3) * S.s, nua = (a - 0.9) / cy, d0 = 0.35 + 0.65 * P; x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = "lighter"; for (let i = 1; i < n; i++) { const u = i / n, d = Math.round((Math.sin(t * 1.5 + i * 0.9) * 2.4 + Math.sin(t * 2.7 + i * 1.9) * 1.4) * (0.4 + 1.8 * u) * S.s), w = Math.min(L.width / 2, (i + 1) * h * nua + 8), X = Math.max(0, Math.floor(tx * S.s - w)), rong = Math.min(L.width - X, Math.ceil(w * 2)); x.globalAlpha = (0.36 + 0.2 * Math.sin(t * 1.1 + i * 0.7)) * d0; x.drawImage(L, X, i * h, rong, h, Math.round(S.ox + X + d), Math.round(y0 + i * h), rong, h); } x.globalCompositeOperation = "source-over"; S.he(); }
      // vòng nước
      x.lineWidth = 1.4; for (const q of g.giot) { const u = ((t + q.f) % q.ck) / q.ck, roi = 0.16; if (u < roi) { const v = u / roi, y = q.py - q.h * (1 - v * v); x.globalAlpha = 0.6; x.strokeStyle = "#CFE9E4"; x.beginPath(); x.moveTo(q.px, y - 9); x.lineTo(q.px, y); x.stroke(); } else { const v = (u - roi) / (1 - roi); for (const e of [0, 0.16]) { const w = v * 1.6 - e; if (w <= 0 || w > 1) continue; x.globalAlpha = 0.5 * (1 - w); x.strokeStyle = "#E9DDB8"; x.beginPath(); x.ellipse(q.px, q.py, q.k * 0.34 * w + 1, q.k * 0.075 * w + 0.4, 0, 0, TAU); x.stroke(); } } }
      // hơi trà trên bàn quán cóc
      { const [px, py, k] = S.doc ? g.chieu(2.02, 0.95, 8.75) : g.chieu(3.02, 1.06, 6.25); for (let i = 0; i < 4; i++) { const u = (t * 0.22 + i / 4) % 1; sang(x, "#F6E9CF", px + Math.sin(u * 6 + i) * 0.05 * k, py - u * 0.75 * k, (0.07 + u * 0.13) * k, 0.3 * Math.sin(u * 3.14)); } }
      if (S.vai === "sanh") meo(S, x, t, g.meo); // trong phòng chờ mèo nằm giữa hàng nhân vật nên chỉ hiện ở ảnh xem trước
      // sáu dây đèn, vẽ từ xa tới gần
      g.day.forEach(({ z, y, den, i }) => {
        x.globalAlpha = 1; x.strokeStyle = "#15110F"; x.lineWidth = Math.max(0.8, (0.022 * D.f) / z); x.beginPath(); for (let k = 0; k <= 22; k++) { const u = k / 22, p = g.chieu((u * 2 - 1) * (a - 0.1), y + 0.1 - 0.62 * (1 - (u * 2 - 1) ** 2), z); x[k ? "lineTo" : "moveTo"](p[0], p[1] + (z < 10 ? 1.5 * Math.sin(t * 0.9 + u * 5) : 0)); } x.stroke();
        den.forEach((q, k) => {
          const on = muot(q.luc - 0.012, q.luc + 0.05, P), rung = 0.94 + 0.06 * Math.sin(t * 8.3 + k * 2.7) * Math.sin(t * 3.1 + k), s = q.k, gan = z < 10, gd = (gan ? 0.085 : 0.05) * Math.sin(t * 1.12 + q.x * 0.013 + i) + 0.03 * Math.sin(t * 2.3 + k), cx = q.x - Math.sin(gd) * 56 * s, c2 = q.y + 54 * s;
          if (on > 0.01) { x.globalCompositeOperation = "lighter"; S.dat(S.vang(MAU[q.m], gan ? 116 * s : Math.max(26, 190 * s)), cx, c2, (gan ? 0.72 : 0.62) * on * rung); x.globalCompositeOperation = "source-over"; }
          if (gan) { x.save(); x.translate(q.x, q.y); x.rotate(gd); const vx = q.m * 162; if (on < 0.99) { x.globalAlpha = 1; x.drawImage(g.tat, vx, 0, 162, 203, -60 * s, -4 * s, 120 * s, 150 * s); } if (on > 0.01) { x.globalAlpha = on; x.drawImage(A.v, vx, 0, 162, 203, -60 * s, -4 * s, 120 * s, 150 * s); } x.restore(); }
          else { if (on < 0.99) S.dat(g.mau(q.m, s, 0), cx, q.y + 71 * s); if (on > 0.01) S.dat(g.mau(q.m, s, 1), cx, q.y + 71 * s, on); }
          if (on > 0.01) { x.globalCompositeOperation = "lighter"; S.dat(S.vang(MO[q.m], Math.max(6, 42 * s)), cx, c2 + 4 * s, 0.55 * on * rung); x.globalCompositeOperation = "source-over"; }
          x.globalAlpha = 1;
        });
      });
    }
  });
  // Mèo mun: vẽ đặc vào một tấm riêng rồi mới đặt lên cảnh, nên thân và bóng nước đều kín, không lộ nét chồng
  function meo(S, x, t, M) {
    const c = M.c, y = c.getContext("2d"), k = M.s * S.s, q = 1.6 * Math.sin(t * 0.6), d = Math.sin(t * 1.3) * 0.5 + Math.sin(t * 0.47) * 0.35, nh = t % 5.3 < 0.16;
    y.setTransform(1, 0, 0, 1, 0, 0); y.globalCompositeOperation = "source-over"; y.globalAlpha = 1; y.clearRect(0, 0, c.width, c.height); y.setTransform(k, 0, 0, k, 90 * k, 132 * k); y.lineCap = y.lineJoin = "round";
    y.strokeStyle = y.fillStyle = "#171A1F"; y.lineWidth = 11; y.beginPath(); y.moveTo(-20, -9); y.quadraticCurveTo(-60, -6, -66 + d * 9, -40 - d * 6); y.stroke();
    y.beginPath(); y.moveTo(-33, 0); y.bezierCurveTo(-42, -34, -28, -62, -8, -74); y.lineTo(22, -74); y.bezierCurveTo(34, -52, 34, -22, 30, 0); y.closePath(); y.fill();
    y.beginPath(); y.moveTo(-15 + q, -92); y.lineTo(-12 + q, -121); y.lineTo(4 + q, -108); y.lineTo(17 + q, -108); y.lineTo(33 + q, -121); y.lineTo(36 + q, -92); y.bezierCurveTo(36 + q, -74, 24 + q, -68, 10 + q, -68); y.bezierCurveTo(-4 + q, -68, -15 + q, -74, -15 + q, -92); y.fill();
    // ánh đèn hắt: chỉ ăn vào phần thân đã vẽ
    y.globalCompositeOperation = "source-atop"; let z = y.createLinearGradient(-60, 0, 40, 0); z.addColorStop(0, "rgba(255,150,70,.62)"); z.addColorStop(0.3, "rgba(150,80,50,.22)"); z.addColorStop(0.6, "rgba(20,30,40,0)"); z.addColorStop(1, "rgba(90,150,160,.28)"); y.fillStyle = z; y.fillRect(-90, -132, 170, 136);
    y.strokeStyle = "rgba(255,190,120,.8)"; y.lineWidth = 4; y.beginPath(); y.moveTo(-35, -2); y.bezierCurveTo(-44, -34, -30, -62, -9, -75); y.moveTo(-16 + q, -84); y.lineTo(-12.5 + q, -122); y.stroke();
    y.globalCompositeOperation = "source-over"; y.fillStyle = "#6E3F3A"; y.beginPath(); y.moveTo(-9 + q, -102); y.lineTo(-9 + q, -113); y.lineTo(-1 + q, -106); y.fill(); y.beginPath(); y.moveTo(30 + q, -102); y.lineTo(30 + q, -113); y.lineTo(22 + q, -106); y.fill();
    if (nh) { y.strokeStyle = "#FFD36A"; y.lineWidth = 2; y.beginPath(); y.moveTo(-3 + q, -89); y.lineTo(6 + q, -89); y.moveTo(15 + q, -89); y.lineTo(24 + q, -89); y.stroke(); } else { y.fillStyle = "#FFD36A"; y.beginPath(); y.ellipse(1.5 + q, -90, 5, 5.6, 0, 0, TAU); y.ellipse(19.5 + q, -90, 5, 5.6, 0, 0, TAU); y.fill(); y.fillStyle = "#12161A"; y.beginPath(); y.ellipse(2 + q, -90, 1.7, 4.8, 0, 0, TAU); y.ellipse(20 + q, -90, 1.7, 4.8, 0, 0, TAU); y.fill(); }
    y.fillStyle = "#C97A6A"; y.beginPath(); y.moveTo(8 + q, -82); y.lineTo(13 + q, -82); y.lineTo(10.5 + q, -79); y.fill();
    const w = 170 * M.s, h = 136 * M.s, X = M.x - 90 * M.s;
    x.save(); x.translate(X, M.y - 1); x.scale(1, -0.8); x.globalAlpha = 0.3; x.drawImage(c, 0, -h + 4 * M.s, w, h); x.restore();
    x.globalAlpha = 0.45; x.fillStyle = "#060C10"; x.beginPath(); x.ellipse(M.x + 0 * M.s, M.y, 42 * M.s, 5.5 * M.s, 0, 0, TAU); x.fill(); x.globalAlpha = 1; x.drawImage(c, X, M.y - h + 4 * M.s, w, h);
  }
})();
