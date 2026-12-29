/* Bục chờ của học sinh, dùng chung cho mọi cảnh (vai "san"): bục tròn hai tầng giữa sân, đèn rọi từ trên xuống, bụi sáng bay trong chùm đèn,
   tên của em chạy quanh dải bục. Số đo lấy ở Canh.buc(id, doc); màu theo mau.phieu của cảnh. */
(function () {
  const C = L360.Canh, { TAU, kep, rd, mk, quang } = C.ve, PI = Math.PI;
  const so = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), hex = (a) => "#" + a.map((v) => Math.round(kep(v, 0, 255)).toString(16).padStart(2, "0")).join(""), tron = (a, b, t) => { const p = so(a), q = so(b); return hex(p.map((v, i) => v + (q[i] - v) * t)); }, mo = (c, a) => `rgba(${so(c).join(",")},${a})`;
  // chùm đèn mềm hình nón: từng hàng là một dải mờ hai mép, cắt sát phần có sáng để lúc chạy chỉ tốn đúng số điểm ảnh cần
  function chum(S, cao, L) {
    const s = S.s, T = L.flatMap(([x0, r0, x1, r1]) => [x0 - r0 * 1.3, x0 + r0 * 1.3, x1 - r1 * 1.3, x1 + r1 * 1.3]), X = Math.floor(Math.min(...T)), w = Math.ceil((Math.max(...T) - X) * s), h = Math.ceil((cao - S.y0) * s), v = mk(w, h), y = v.getContext("2d"); y.globalCompositeOperation = "lighter";
    L.forEach(([x0, r0, x1, r1, m, a0, a1]) => { const D = mk(256, 1), z = D.getContext("2d"), g = z.createLinearGradient(0, 0, 256, 0); [[0, 0], [0.12, 0.07], [0.27, 0.42], [0.42, 0.86], [0.5, 1], [0.58, 0.86], [0.73, 0.42], [0.88, 0.07], [1, 0]].forEach(([p, a]) => g.addColorStop(p, mo(m, a))); z.fillStyle = g; z.fillRect(0, 0, 256, 1); for (let j = 0; j < h; j++) { const u = kep((S.y0 + j / s) / cao), c = x0 + (x1 - x0) * u, R = (r0 + (r1 - r0) * u) * 1.3; y.globalAlpha = (a0 + (a1 - a0) * Math.pow(u, 0.75)) * kep((1 - u) / 0.07); y.drawImage(D, (c - R - X) * s, j, 2 * R * s, 1); } });
    return { v, X };
  }
  C.them("buc", {
    dung(S) {
      const b = (S.b = Object.assign(C.buc(S.id, S.doc), { chu: S.ten || "" })), [c1, c2] = S.mau.phieu, s = S.s, W = S.W, bw = Math.ceil(b.r1x * 2.7 * s), y0 = b.tren.y - b.tren.ry - 24, y1 = b.duoi.y + b.duoi.ry + 34, bh = Math.ceil((y1 - y0) * s), v = mk(bw, bh), x = v.getContext("2d"), r = rd(7);
      b.v = v; b.y0 = y0; x.setTransform(s, 0, 0, s, bw / 2 - b.x * s, -y0 * s); x.lineJoin = "round";
      const sang1 = tron(c1, "#FF9A5C", 0.42), sang2 = tron(c2, "#46B8EC", 0.62), toi1 = tron(c1, "#12071F", 0.46), toi2 = tron(c2, "#0B0A24", 0.36), giua = tron(tron(c1, c2, 0.5), "#5A3C94", 0.5);
      const vong = (R, h, a = 0, e = TAU) => { const q = new Path2D(), n = 120; for (let i = 0; i <= n; i++) { const p = b.diem(a + ((e - a) * i) / n, R, h); q[i ? "lineTo" : "moveTo"](p[0], p[1]); } return q; }, ngang = (R, h, L) => { const w = b.diem(PI / 2, R, h)[0] - b.x, g = x.createLinearGradient(b.x - w, 0, b.x + w, 0); L.forEach(([t, m]) => g.addColorStop(t, m)); return g; };
      const DAI = [[0, toi1], [0.17, sang1], [0.36, tron(c1, giua, 0.5)], [0.5, giua], [0.64, tron(c2, giua, 0.4)], [0.83, sang2], [1, toi2]], VIEN = [[0, tron(sang1, "#FFFFFF", 0.3)], [0.44, tron(sang1, "#FFFFFF", 0.7)], [0.56, tron(sang2, "#FFFFFF", 0.76)], [1, tron(sang2, "#FFFFFF", 0.34)]];
      const tru = (R, h0, h1, toi) => { const q = new Path2D(), n = 90; for (let i = 0; i <= n; i++) { const p = b.diem(PI / 2 + (PI * i) / n, R, h1); q[i ? "lineTo" : "moveTo"](p[0], p[1]); } for (let i = n; i >= 0; i--) { const p = b.diem(PI / 2 + (PI * i) / n, R, h0); q.lineTo(p[0], p[1]); } q.closePath(); x.fillStyle = ngang(R, h1, DAI); x.fill(q); const g = x.createLinearGradient(0, b.diem(PI / 2, R, h1)[1], 0, b.diem(PI, R, h0)[1]); g.addColorStop(0, "rgba(10,6,30,0)"); g.addColorStop(1, `rgba(10,6,30,${toi})`); x.fillStyle = g; x.fill(q); };
      const mat = (R, h, l) => { const q = vong(R, h), e = b.diem(PI / 2, R, h), w = e[0] - b.x; x.fillStyle = ngang(R, h, [[0, tron(sang1, toi1, 0.35)], [0.4, tron(sang1, giua, 0.6)], [0.5, tron(giua, "#FFFFFF", 0.14)], [0.6, tron(sang2, giua, 0.5)], [1, tron(sang2, toi2, 0.35)]]); x.fill(q); x.save(); x.clip(q); x.translate(b.x, b.diem(0, 0, h)[1]); x.scale(w, w * 0.27); const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(255,243,230,${l})`); g.addColorStop(0.6, `rgba(255,236,226,${l * 0.4})`); g.addColorStop(1, "rgba(255,236,226,0)"); x.fillStyle = g; x.fillRect(-1, -1.5, 2, 3); x.restore(); };
      const vien = (R, h, w, a, e0 = 0, e1 = TAU) => { const q = vong(R, h, e0, e1); x.save(); x.strokeStyle = ngang(R, h, VIEN); x.globalAlpha = a; x.lineWidth = w; x.shadowColor = "rgba(230,200,255,.8)"; x.shadowBlur = 9 * s; x.stroke(q); x.shadowBlur = 0; x.stroke(q); x.restore(); };
      // bóng dưới chân bục
      x.save(); x.translate(b.x, b.duoi.y + 8); x.scale(b.r1x * 1.24, b.duoi.ry * 1.3); { const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, "rgba(8,4,24,.8)"); g.addColorStop(0.74, "rgba(8,4,24,.55)"); g.addColorStop(1, "rgba(8,4,24,0)"); x.fillStyle = g; x.fillRect(-1, -1, 2, 2); } x.restore();
      tru(b.r1, 0, b.h1, 0.32); vien(b.r1, 0.02, 1.4, 0.45, PI / 2, PI * 1.5); mat(b.r1, b.h1, 0.2); vien(b.r1, b.h1, 2, 0.9); x.fillStyle = "rgba(10,5,30,.34)"; x.fill(vong(b.r2 + 0.1, b.h1)); tru(b.r2, b.h1, b.h2, 0.26); mat(b.r2, b.h2, 0.6); vien(b.r2, b.h2, 1.9, 0.95);
      // mặt bục là mặt trống nhỏ
      x.strokeStyle = "#FFF4EA"; x.globalAlpha = 0.34; x.lineWidth = 1.3; x.stroke(vong(b.r2 * 0.82, b.h2)); { const q = new Path2D(); for (let i = 0; i < 28; i++) { const p = b.diem((i / 28) * TAU, b.r2 * (i % 2 ? 0.27 : 0.68), b.h2); q[i ? "lineTo" : "moveTo"](p[0], p[1]); } q.closePath(); x.stroke(q); } x.globalAlpha = 1;
      const ty = b.y + 46, k0 = S.doc ? 1.24 : 1, xa = 400 * (S.doc ? 0.66 : 1);
      b.ch = [chum(S, ty, [[b.x, 84 * k0, b.x, 206 * k0, "#EBCBEE", 0.36, 0.13], [b.x, 46 * k0, b.x, 142 * k0, "#FFF1E4", 0.36, 0.15]]), chum(S, ty, [[b.x - xa, 56, b.x - 40, 150, sang1, 0.26, 0.05]]), chum(S, ty, [[b.x + xa, 56, b.x + 40, 150, sang2, 0.28, 0.05]])];
      b.bui = Array.from({ length: 22 }, () => [r(), r(), r() * TAU, 0.5 + r()]); b.mau = sang1; b.mau2 = sang2; chu(S);
    },
    ve(S, x, t) {
      const b = S.b, yen = !S.dong;
      x.globalCompositeOperation = "lighter";
      // vũng sáng trên sàn
      S.dat(S.vang(b.mau, b.r1x * 2.1, 0.3), b.x - b.r1x * 0.7, b.duoi.y + 6, 0.36); S.dat(S.vang(b.mau2, b.r1x * 2.1, 0.3), b.x + b.r1x * 0.7, b.duoi.y + 6, 0.4);
      x.setTransform(1, 0, 0, 1, 0, 0); b.ch.forEach((q, i) => { x.globalAlpha = yen ? 1 : i ? 0.72 + 0.28 * Math.sin(t * 0.45 + i * 2.1) : 0.93 + 0.07 * Math.sin(t * 1.1); x.drawImage(q.v, Math.round(S.ox + q.X * S.s), 0); });
      x.globalCompositeOperation = "source-over"; x.globalAlpha = 1; x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(b.v, Math.round(S.ox + b.x * S.s - b.v.width / 2), Math.round(S.oy + b.y0 * S.s)); S.he();
      // tên chạy quanh dải bục: cắt dải chữ thành lát đứng, đặt theo mặt trụ
      if (b.dai) { const L = b.dai, n = 78, cv = L.width, R = b.r1, q = cv / TAU, tr = yen ? 0 : t * 0.15, dy = b.diem(PI, R, b.h1)[1] - b.diem(PI, R, 0)[1]; for (let i = 0; i < n; i++) { const a0 = -1.42 + (2.84 * i) / n, a1 = -1.42 + (2.84 * (i + 1)) / n, A = b.diem(PI - a0, R, b.h1), B = b.diem(PI - a1, R, b.h1), D = b.diem(PI - (a0 + a1) / 2, R, 0), y = (A[1] + B[1]) / 2, u = (((a0 + tr) * q) % cv + cv) % cv, w = (a1 - a0) * q, al = kep((Math.cos((a0 + a1) / 2) - 0.14) / 0.3); if (al <= 0) continue; x.globalAlpha = al; const w1 = Math.min(w, cv - u), z = (B[0] - A[0]) / w; x.drawImage(L, u, 0, w1, L.height, A[0], y, w1 * z + 0.35, D[1] - y); if (w1 < w - 0.01) x.drawImage(L, 0, 0, w - w1, L.height, A[0] + w1 * z, y, (w - w1) * z + 0.35, D[1] - y); } x.globalAlpha = 1; }
      // bụi sáng bay lên trong chùm đèn
      x.globalCompositeOperation = "lighter"; b.bui.forEach(([a, c, f, k]) => { const u = yen ? c : (c + t * 0.022 * k) % 1, Y = b.y - 30 - u * (b.y - 40), rong = (0.3 + 0.7 * (1 - u)) * (S.doc ? 150 : 118), X = b.x + (a - 0.5) * 2 * rong + 9 * Math.sin(t * 0.5 * k + f); S.dat(S.vang("#FFF0DC", 4.4 * k), X, Y, 0.62 * Math.sin(PI * u) * (0.6 + 0.4 * Math.sin(t * 1.3 * k + f))); }); x.globalCompositeOperation = "source-over"; x.globalAlpha = 1;
    },
    chu
  });
  // Dải chữ dài đúng một vòng bục: tên lặp lại đều, xen ngôi sao nhỏ. Chưa có tên thì chạy vành răng cưa
  function chu(S) {
    const b = S.b, k = S.s * 1.25, R = b.duoi.rx, dai = TAU * R, h = b.cao1, v = mk(dai * k, h * k), x = v.getContext("2d"), ten = String(b.chu || "").trim(); x.setTransform(k, 0, 0, k, 0, 0); x.fillStyle = x.strokeStyle = "#FFF6EC";
    if (!ten) { x.globalAlpha = 0.5; const n = Math.round(dai / 26), w = dai / n; x.lineWidth = 1.5; x.beginPath(); for (let i = 0; i < n; i++) { x.moveTo(i * w + 3, h * 0.66); x.lineTo((i + 0.5) * w, h * 0.36); x.lineTo((i + 1) * w - 3, h * 0.66); } x.stroke(); b.dai = v; return; }
    const co = h * 0.56; x.font = `800 ${co}px Nunito,"Be Vietnam Pro",system-ui,sans-serif`; x.textBaseline = "alphabetic"; x.textAlign = "center"; let cat = ten; while (cat.length > 4 && x.measureText(cat).width > dai * 0.44) cat = cat.slice(0, -2).trimEnd() + "…"; const w = x.measureText(cat).width, n = Math.max(2, Math.floor(dai / (w + 62))), o = dai / n; x.globalAlpha = 0.94;
    for (let i = 0; i < n; i++) { x.fillText(cat, o * i, h * 0.7); if (!i) x.fillText(cat, dai, h * 0.7); const X = o * (i + 0.5), Y = h * 0.5; x.beginPath(); for (let j = 0; j < 16; j++) { const a = (j / 16) * TAU, r = j % 2 ? 2.6 : 7; x[j ? "lineTo" : "moveTo"](X + Math.cos(a) * r, Y + Math.sin(a) * r); } x.fill(); } b.dai = v;
  }
})();
