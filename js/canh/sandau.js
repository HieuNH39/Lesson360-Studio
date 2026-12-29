/* Sân trống đồng – phần động: cứ một hồi trống, sóng sáng lan từ ngôi sao giữa sân ra các vành, rồi thắp lần lượt từng vòng tròn trên băng hoa văn Đông Sơn quanh chân tường;
   đèn hoa đăng lấp lánh trên các bậc, luồng sáng chạy rất chậm theo diềm mái, hai giàn trống cái có Tò He vung dùi, hai dải cờ hội. Giữa sân luôn trống. Phép chiếu giống hệt tools/canh/sandau.js. */
(function () {
  const C = L360.Canh, { TAU, kep, muot, rd, mk } = C.ve, DO = Math.PI / 180, PI = Math.PI;
  const P = { ngang: { cx: 800, vy: 436, f: 900, he: 2.4, dz: 6 }, doc: { cx: 450, vy: 720, f: 860, he: 2.4, dz: 6.2 } }, HOI = 3.6, NHIP = 0.9; // HOI: giây giữa hai lần sóng lan · NHIP: một vòng vung dùi
  // giàn trống: cách mép, mặt đài y, cỡ; cờ hội: cách mép, dài, rộng
  const GT = { ngang: { X: 118, Y: 368, k: 0.77, nv: 0.83, co: [306, 176, 34] }, doc: { X: 56, Y: 716, k: 0.5, nv: 0.55, co: [150, 118, 22] } };
  const N = 12, Ow = 190, Oh = 238, CHAN = 0.9763, KT = [400, 470, 205, 330, 98]; // khung ảnh giàn trống: rộng, cao, tâm đài, mặt đài, chỗ đứng
  const lat = (img, a, b, w, h, W, H, nguoc) => { const v = mk(W, H), y = v.getContext("2d"); y.imageSmoothingQuality = "high"; if (nguoc) { y.translate(W, 0); y.scale(-1, 1); } y.drawImage(img, a, b, w, h, 0, 0, W, H); return v; };
  C.them("sandau", {
    anh: { ngang: ["n1"], doc: ["d1"], chung: ["t1", "t2"] }, anhMay: { ngang: ["n1"], doc: ["d1"] }, anhSan: { ngang: ["s1"], doc: ["s2"] }, t0: 9.9, diu: 0.55, hat: 0,
    dung(S) {
      const g = (S.g = { du: S.g ? S.g.du : 0 }), { cx, vy, f, he, dz } = S.doc ? P.doc : P.ngang, r = rd(12), s = S.s; if (S.vai === "san") return;
      const ch = (g.ch = (a, R, h) => { const Z = dz + R * Math.cos(a); return [cx + (f * R * Math.sin(a)) / Z, vy - ((h - he) * f) / Z, f / Z, Z]; });
      const GOC = [30, 55, 80, 105], mai = (q) => { const t = Math.abs(q); let l = -30, r2 = 30; if (t > 30) for (let i = 0; i < 3; i++) if (t >= GOC[i]) { l = GOC[i]; r2 = GOC[i + 1]; } const u = Math.abs(((t > 30 ? t : q) - l) / (r2 - l) * 2 - 1); return 8.5 + 0.5 * u * u + 1.5 * Math.pow(u, 7); };
      // các nét sáng, chia hai bên, đi từ giữa ra mép
      g.net = []; for (const [R, h, w] of [[16.4, mai, 1], [15.7, 5.35, 0.7], [13.3, 3.25, 0.8]]) for (const d of [-1, 1]) { const L = []; let q0 = 0; for (let a = 1.5; a <= 100; a += h === mai ? 0.5 : 1) { const q = ch(a * d * DO, R, typeof h === "function" ? h(a * d) : h); if (q[3] < 1.2 || q[0] < S.x0 - 40 || q[0] > S.x1 + 40) break; if (L.length) q0 += Math.hypot(q[0] - L[L.length - 1][0], q[1] - L[L.length - 1][1]); L.push([q[0], q[1], q0]); } if (L.length > 8) g.net.push({ L, s: q0, w, f: h === mai ? 0 : R * 0.37 }); }
      // vòng tròn có chấm giữa trên băng hoa văn
      g.vong = []; for (let i = -30; i <= 30; i++) { const a0 = (i + 0.5) * 3.3, m = ch(a0 * DO, 10.88, 0.62); if (m[3] < 1.2 || m[0] < S.x0 - 40 || m[0] > S.x1 + 40) continue; const p = new Path2D(), c = new Path2D(); for (let j = 0; j <= 20; j++) { const u = (j / 20) * TAU, z = ch(a0 * DO + (0.17 * Math.cos(u)) / 10.88, 10.88, 0.62 + 0.17 * Math.sin(u)); p[j ? "lineTo" : "moveTo"](z[0], z[1]); } p.closePath(); c.arc(m[0], m[1], 0.06 * m[2], 0, TAU); g.vong.push({ p, c, X: m[0], Y: m[1], k: m[2], i: Math.abs(i + 0.5) }); } g.xa = Math.max(...g.vong.map((v) => v.i));
      // đèn hoa đăng: thưa dần về giữa
      g.que = Array.from({ length: S.may ? 26 : 74 }, () => { const b = [[10.9, 1.25, 12.8, 2.55], [13.3, 3.25, 15.2, 4.65], [15.7, 5.35, 17.6, 6.85]][Math.floor(r() * 3)], u = 0.12 + r() * 0.76, a = (14 + 72 * r()) * (r() < 0.5 ? -1 : 1), q = ch(a * DO, b[0] + (b[2] - b[0]) * u, b[1] + (b[3] - b[1]) * u + 0.14); return q[3] < 1.5 ? null : [q[0], q[1], r() < 0.16 ? "#A8F5E4" : r() < 0.5 ? "#FFE3AC" : "#FFC466", r() * TAU, 0.4 + r() * 0.8, kep(q[2] / 70, 0.6, 1.5)]; }).filter((q) => q && q[0] > S.x0 && q[0] < S.x1);
      if (S.may || !S.anh.t2) return;
      // giàn trống, cờ hội: vẽ sẵn đúng cỡ hai bên
      const G = S.doc ? GT.doc : GT.ngang, rong = S.x1 - S.x0, co = S.doc ? 1 : kep((rong / 2 - 435 * (rong / 1600)) / 365, 0.4, 1), k = G.k * co, kn = G.nv * co, w = Math.round(KT[0] * k * s), h = Math.round(KT[1] * k * s), nw = Math.round(Ow * kn * s), nh = Math.round(Oh * kn * s);
      g.gian = [-1, 1].map((d, i) => { const X = d > 0 ? S.x1 - G.X * co : S.x0 + G.X * co, Xc = d > 0 ? S.x1 - G.co[0] * co : S.x0 + G.co[0] * co; let yc = 1e4; g.net[i].L.forEach((q) => { const e = Math.abs(q[0] - Xc); if (e < yc) { yc = e; g.yc = q[1]; } }); return { d, X, Y: G.Y, k, kn, v: lat(S.anh.t2, 0, 0, S.anh.t2.width, S.anh.t2.height, w, h, d < 0), w, h, nw, nh, ng: Array.from({ length: N }, (_, j) => lat(S.anh.t1, j * Ow, i * Oh, Ow, Oh, nw, nh, d < 0)), co: { X: Xc, Y: g.yc, l: G.co[1] * co, w: G.co[2] * co, v: coHoi(G.co[2] * co * s, G.co[1] * co * s) } }; });
    },
    ve(S, x, t) {
      const g = S.g, D = S.may ? 0.62 : 1, song = 0.45 + 0.55 * S.p;
      if (S.vai === "san") return S.nen(S.anh[S.doc ? "s2" : "s1"]);
      S.nen(S.anh[S.doc ? "d1" : "n1"]);
      const u = (t % HOI) / HOI, [sx, sy] = g.ch(0, 0, 0), dap = Math.exp(-u * 7);
      x.globalCompositeOperation = "lighter";
      // tâm trống thở theo nhịp, sóng sáng lan qua các vành
      S.dat(S.vang("#E89A40", S.doc ? 300 : 380, 0.34), S.doc ? 450 : 800, S.doc ? 1050 : 790, (0.1 + 0.16 * dap) * song * D);
      if (u < 0.64) { const v = u / 0.64, R = 1 + 9.4 * (1 - Math.pow(1 - v, 1.7)), al = Math.pow(1 - v, 0.9) * muot(0, 0.06, v) * song * D, p = new Path2D(); let m = 0; for (let i = 0; i <= 96; i++) { const z = g.ch((i / 96) * TAU, R, 0); if (z[3] < 1.1) { m = 0; continue; } p[m ? "lineTo" : "moveTo"](z[0], z[1]); m = 1; } x.strokeStyle = "#FFC76B"; for (const [w, a] of [[13, 0.07], [6, 0.14], [2, 0.55]]) { x.lineWidth = w; x.globalAlpha = a * al; x.stroke(p); } }
      // đèn hoa đăng
      g.que.forEach(([a, b, m, f, v, k]) => { const l = Math.pow(0.5 + 0.5 * Math.sin(t * v * 1.9 + f), 3) * song * D; if (l > 0.05) S.dat(S.vang(m, 7 * k), a, b, l * 0.85); });
      // luồng sáng chạy dọc diềm mái và hai bậc, hai bên đối xứng
      x.lineCap = "round"; g.net.forEach((n) => { const q = ((t / 9.5 + n.f) % 1) * 1.8; if (q > 1.28) return; const s1 = q * n.s, s0 = s1 - n.s * 0.24, L = n.L; let dau = null; x.strokeStyle = "#FFEFC8"; x.lineWidth = 2.4 * n.w + 0.6; for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i]; if (b[2] < s0 || a[2] > s1) continue; const k = kep((b[2] - s0) / (s1 - s0)); x.globalAlpha = k * k * 0.8 * D * song * (1 - muot(0.9, 1.05, a[2] / n.s)); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); dau = b; } if (dau && q < 1) S.dat(S.vang("#F2A63C", 32 * n.w), dau[0], dau[1], 0.75 * D); });
      // băng hoa văn sáng dần từ giữa ra hai bên, nối tiếp sóng trên mặt trống
      const F = ((u - 0.42 + 1) % 1) * 1.75 * (g.xa + 3); g.vong.forEach((v) => { const w = Math.exp(-(((v.i - F) / (v.i < F ? 4.2 : 1.6)) ** 2)) * song * D * (0.5 + 0.5 * muot(5, 12, v.i)); if (w < 0.04) return; x.globalAlpha = w; x.strokeStyle = x.fillStyle = "#FFF0C4"; x.lineWidth = 0.04 * v.k; x.stroke(v.p); x.fill(v.c); S.dat(S.vang("#FFB54A", 0.62 * v.k), v.X, v.Y, w * 0.8); });
      x.globalCompositeOperation = "source-over"; x.globalAlpha = 1; if (!g.gian) return;
      const mo = (g.du += ((S.codong === "du" ? 1 : 0) - g.du) * Math.min(1, (S.dt || 0.016) * 4)), ph = (t / NHIP) % 1, j = Math.floor(ph * N);
      g.gian.forEach((q) => {
        const dx = q.d * 30 * mo * q.kn, X = Math.round(S.ox + (q.X + dx) * S.s - q.w / 2 + (q.d > 0 ? 0.5 - KT[2] / KT[0] : KT[2] / KT[0] - 0.5) * q.w), Y = Math.round(S.oy + q.Y * S.s - (KT[3] / KT[1]) * q.h);
        // cờ hội rủ từ diềm mái, bay nhẹ
        if (mo < 0.98) { const c = q.co, n = 20, v = c.v, H = v.height / n; x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1 - mo; const X0 = S.ox + c.X * S.s, Y0 = S.oy + (c.Y - 2) * S.s; for (let i = 0; i < n; i++) { const e = i / n, lx = (Math.sin(t * 1.3 - e * 3.2 + q.d) * 5 + Math.sin(t * 2.1 - e * 5) * 2) * e * S.s; x.drawImage(v, 0, i * H, v.width, H, X0 - v.width / 2 + lx, Y0 + i * H, v.width, H + 0.6); } }
        x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.drawImage(q.v, X, Y); x.drawImage(q.ng[j], Math.round(S.ox + (q.X + dx - q.d * (KT[2] - KT[4]) * q.k) * S.s - q.nw / 2), Math.round(S.oy + (q.Y + 1) * S.s - q.nh * CHAN)); S.he();
        // mặt trống loé nhẹ khi dùi chạm
        const lo = Math.exp(-((ph * 2) % 1) * 5); x.globalCompositeOperation = "lighter"; S.dat(S.vang("#FFD48A", 84 * q.k, 1.35), q.X + dx + q.d * 10 * q.k, q.Y - 150 * q.k, 0.1 + 0.2 * lo * song); x.globalCompositeOperation = "source-over"; x.globalAlpha = 1;
      });
    }
  });
  // Dải cờ hội: năm sắc lồng nhau (lam ngọc, vàng, son, kem), mép răng cưa, đuôi nheo
  function coHoi(w, l) {
    const v = mk(w * 1.7, l), x = v.getContext("2d"), X = v.width / 2, hinh = (a, d, day) => { const n = 11; x.beginPath(); x.moveTo(X - a, 0); if (d) for (let i = 0; i < n; i++) { const y0 = (i / n) * (l * 0.82), y1 = ((i + 1) / n) * (l * 0.82); x.lineTo(X - a - d, (y0 + y1) / 2 + l * 0.02); x.lineTo(X - a, y1); } else x.lineTo(X - a, day); x.lineTo(X - a * 0.5, day + (l - day) * 0.55); x.lineTo(X, l * (d ? 1 : day / l + 0.1)); x.lineTo(X + a * 0.5, day + (l - day) * 0.55); if (d) for (let i = n - 1; i >= 0; i--) { const y0 = (i / n) * (l * 0.82), y1 = ((i + 1) / n) * (l * 0.82); x.lineTo(X + a, y1); x.lineTo(X + a + d, (y0 + y1) / 2 + l * 0.02); } else x.lineTo(X + a, day); x.lineTo(X + a, 0); x.closePath(); x.fill(); };
    x.fillStyle = "#1F8A80"; hinh(w * 0.5, w * 0.2, l * 0.82); x.fillStyle = "#EDB04A"; hinh(w * 0.42, 0, l * 0.8); x.fillStyle = "#A32A22"; hinh(w * 0.31, 0, l * 0.75); x.fillStyle = "#F6E3B8"; hinh(w * 0.13, 0, l * 0.66); x.fillStyle = "#EDB04A"; x.fillRect(X - w * 0.62, 0, w * 1.24, Math.max(2, l * 0.024));
    const g = x.createLinearGradient(0, 0, 0, l); g.addColorStop(0, "rgba(5,9,32,.55)"); g.addColorStop(0.3, "rgba(5,9,32,.16)"); g.addColorStop(1, "rgba(255,190,100,.12)"); x.globalCompositeOperation = "source-atop"; x.fillStyle = g; x.fillRect(0, 0, v.width, l); return v;
  }
})();
