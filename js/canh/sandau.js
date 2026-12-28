/* Sân trống đồng – phần động: vạch sáng đuổi nhau quanh mép sân, luồng sáng chạy dọc các bậc khán đài và diềm mái, que sáng lấp lánh trên khán đài,
   hai chùm đèn quét rất chậm, cổ động viên Tò He đu đưa trên đĩa sáng ở hai bên. Giữa sân luôn trống. Phép chiếu giống hệt tools/canh/sandau.js. */
(function () {
  const C = L360.Canh, { TAU, kep, muot, rd, mk, quang } = C.ve, DO = Math.PI / 180;
  const P = { ngang: { cx: 800, vy: 436, f: 900, he: 2.4, dz: 6 }, doc: { cx: 450, vy: 720, f: 860, he: 2.4, dz: 6.2 } }, TRAI = "#FF8A4A", PHAI = "#3FC2EA", TR2 = "#FFE3C4", PH2 = "#DDF8FF";
  // cổ động viên: [cách mép, chân y, cỡ, hàng trong dải ảnh, nhịp, nhóm]; nhóm 0 luôn có, 1 chỉ khi hai lề trống từ trên xuống (đang làm bài), -1 chỉ ở phòng chờ
  const DAN = { tren: [[112, 238, 0.98, 0, 0], [272, 312, 0.62, 2, 0.4, -1], [74, 414, 0.76, 1, 0.7], [-116, 230, 0.94, 6, 0.2], [-276, 318, 0.62, 4, 0.6, -1], [-70, 412, 0.78, 5, 0.9]], du: [[158, 604, 0.84, 3, 0.3], [84, 806, 1.12, 0, 0.8], [-150, 596, 0.84, 7, 0.1], [-88, 800, 1.12, 4, 0.5]], doc: [[60, 330, 0.86, 0, 0], [168, 420, 0.56, 2, 0.4], [-60, 324, 0.86, 6, 0.2], [-168, 424, 0.56, 4, 0.6]] };
  const N = 10, Ow = 132, Oh = 165, CHAN = 0.9763;
  C.them("sandau", {
    anh: { ngang: ["n1"], doc: ["d1"], chung: ["t1"] }, anhMay: { ngang: ["n1"], doc: ["d1"] }, anhSan: { ngang: ["s1"], doc: ["s2"] }, t0: 9.4, diu: 0.55, hat: 0,
    dung(S) {
      const g = (S.g = { du: S.g ? S.g.du : 0 }), { cx, vy, f, he, dz } = S.doc ? P.doc : P.ngang, r = rd(12); if (S.vai === "san") return;
      const ch = (a, R, h) => { const Z = dz + R * Math.cos(a); return [cx + (f * R * Math.sin(a)) / Z, vy - ((h - he) * f) / Z, f / Z, Z]; };
      const GOC = [30, 55, 80, 105], mai = (q) => { const t = Math.abs(q); let l = -30, r2 = 30; if (t > 30) for (let i = 0; i < 3; i++) if (t >= GOC[i]) { l = GOC[i]; r2 = GOC[i + 1]; } const u = Math.abs(((t > 30 ? t : q) - l) / (r2 - l) * 2 - 1); return 8.5 + 0.5 * u * u + 1.5 * Math.pow(u, 7); };
      // các nét sáng, chia hai bên, đi từ giữa ra mép
      g.net = []; for (const [R, h, w] of [[16.4, mai, 1], [15.7, 5.35, 0.7], [13.3, 3.25, 0.8], [10.9, 1.25, 1]]) for (const d of [-1, 1]) { const L = []; let s = 0; for (let a = 1.5; a <= 100; a += 0.7) { const q = ch(a * d * DO, R, typeof h === "function" ? h(a * d) : h); if (q[3] < 1.2 || q[0] < S.x0 - 40 || q[0] > S.x1 + 40) break; if (L.length) s += Math.hypot(q[0] - L[L.length - 1][0], q[1] - L[L.length - 1][1]); L.push([q[0], q[1], s]); } if (L.length > 8) g.net.push({ L, s, d, w, f: r() }); }
      // vạch mép sân
      g.vach = []; for (let i = -17; i <= 17; i++) { if (!i) continue; const a = i * 5.2 + (i < 0 ? 0.9 : -0.9), H = [[-1.55, 9.72], [1.55, 9.72], [1.55, 10.24], [-1.55, 10.24]].map(([o, R]) => ch((a + o) * DO, R, 0)); if (H.some((q) => q[3] < 1)) continue; const X = (H[0][0] + H[2][0]) / 2, Y = (H[0][1] + H[2][1]) / 2; if (X < S.x0 - 60 || X > S.x1 + 60) continue; const p = new Path2D(); H.forEach((q, j) => p[j ? "lineTo" : "moveTo"](q[0], q[1])); p.closePath(); g.vach.push({ p, X, Y, i: Math.abs(i), d: i < 0 ? -1 : 1, r: Math.abs(H[1][0] - H[0][0]) }); }
      // que sáng của khán giả: thưa, chỉ ở hai bên
      g.que = Array.from({ length: S.may ? 26 : 64 }, () => { const b = [[10.9, 1.25, 12.8, 2.55], [13.3, 3.25, 15.2, 4.65], [15.7, 5.35, 17.6, 6.85]][Math.floor(r() * 3)], u = 0.15 + r() * 0.7, a = (22 + 62 * r()) * (r() < 0.5 ? -1 : 1), q = ch(a * DO, b[0] + (b[2] - b[0]) * u, b[1] + (b[3] - b[1]) * u + 0.25); return q[3] < 1.5 ? null : [q[0], q[1], a < 0 ? (r() < 0.7 ? "#FFD9AE" : "#FFF3DC") : r() < 0.7 ? "#C4F2FF" : "#F2FCFF", r() * TAU, 0.5 + r() * 0.9, kep(q[2] / 70, 0.6, 1.5)]; }).filter((q) => q && q[0] > S.x0 && q[0] < S.x1);
      // chùm đèn quét: một dải mềm, vẽ sẵn
      if (!g.chum && !S.may) g.chum = [TRAI, PHAI].map((m) => { const v = mk(96, 256), y = v.getContext("2d"), a = y.createLinearGradient(0, 0, 0, 256), h = (k) => m + Math.round(255 * k).toString(16).padStart(2, "0"); a.addColorStop(0, h(0.85)); a.addColorStop(0.45, h(0.3)); a.addColorStop(1, h(0)); for (let j = 0; j < 256; j++) { const w = 7 + 40 * (j / 256), b = y.createLinearGradient(48 - w, 0, 48 + w, 0); [[0, 0], [0.25, 0.3], [0.5, 1], [0.75, 0.3], [1, 0]].forEach(([p, k]) => b.addColorStop(p, `rgba(0,0,0,${k})`)); y.fillStyle = b; y.fillRect(48 - w, j, w * 2, 1); } y.globalCompositeOperation = "source-in"; y.fillStyle = a; y.fillRect(0, 0, 96, 256); return v; });
      // cổ động viên và đĩa sáng, vẽ sẵn đúng cỡ
      g.dan = []; if (S.may || !S.anh.t1) return; const K = S.doc ? [DAN.doc, []] : [DAN.tren, DAN.du], rong = S.x1 - S.x0, co = S.doc ? 1 : kep((rong / 2 - 435 * (rong / 1600)) / 365, 0.4, 1), T = S.anh.t1;
      K.forEach((L, du) => L.forEach(([X, Y, k, h, n, nhom = du]) => { const d = X < 0 ? 1 : -1, k2 = k * (0.72 + 0.28 * co), x2 = X < 0 ? S.x1 + X * co : S.x0 + X * co, w = Math.round(Ow * k2 * S.s), cao = Math.round(Oh * k2 * S.s), v = mk(w * N, cao), y = v.getContext("2d"); y.imageSmoothingQuality = "high"; for (let i = 0; i < N; i++) y.drawImage(T, i * Ow, h * Oh, Ow, Oh, i * w, 0, w, cao); g.dan.push({ X: x2, Y, k: k2, v, w, cao, n, du: nhom, d, dia: dia(S, k2, d) }); }));
      g.dan.sort((a, b) => a.Y - b.Y);
    },
    ve(S, x, t) {
      const g = S.g, P1 = S.p, D = S.may ? 0.6 : 1;
      if (S.vai === "san") return S.nen(S.anh[S.doc ? "s2" : "s1"]);
      S.nen(S.anh[S.doc ? "d1" : "n1"]);
      x.globalCompositeOperation = "lighter";
      // chùm đèn từ hai đầu đao, quét rất chậm
      if (g.chum && !S.doc) for (const d of [-1, 1]) { const a = d * (0.5 + 0.2 * Math.sin(t * 0.21 + (d > 0 ? 1.4 : 0))); x.save(); x.translate(800 + d * 372, 66); x.rotate(-a); x.globalAlpha = 0.17 + 0.05 * Math.sin(t * 0.5 + d); x.drawImage(g.chum[d < 0 ? 0 : 1], -120, 0, 240, 660); x.restore(); }
      // que sáng khán đài
      g.que.forEach(([a, b, m, f, v, k]) => { const l = Math.pow(0.5 + 0.5 * Math.sin(t * v * 1.9 + f), 3) * (0.35 + 0.65 * P1) * D; if (l < 0.05) return; S.dat(S.vang(m, 6.5 * k), a + 2.4 * Math.sin(t * v * 2.6 + f), b, l * 0.8); });
      // luồng sáng chạy dọc các nét: mỗi nét một luồng, dài chừng một phần tư nét, tắt dần khi ra mép
      x.lineCap = "round"; g.net.forEach((n) => { const ck = 7.5 + n.f * 3, u = ((t / ck + n.f) % 1) * 1.7; if (u > 1.28) return; const s1 = u * n.s, s0 = s1 - n.s * 0.26, L = n.L, m = n.d < 0 ? TR2 : PH2; let dau = null; x.strokeStyle = m; x.lineWidth = 2.6 * n.w + 0.6; for (let i = 1; i < L.length; i += 2) { const a = L[i - 1], b = L[Math.min(L.length - 1, i + 1)]; if (b[2] < s0 || a[2] > s1) continue; const q = kep((b[2] - s0) / (s1 - s0)); x.globalAlpha = q * q * 0.9 * D * (0.5 + 0.5 * P1) * (1 - muot(0.9, 1.05, a[2] / n.s)); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); dau = b; } if (dau && u < 1) S.dat(S.vang(n.d < 0 ? TRAI : PHAI, 34 * n.w), dau[0], dau[1], 0.8 * D); });
      // vạch mép sân đuổi nhau từ giữa ra
      g.vach.forEach((v) => { const w = Math.pow(0.5 + 0.5 * Math.cos((t * 0.42 - v.i / 15) * TAU), 6), l = (0.1 + 0.9 * w) * D * (0.45 + 0.55 * P1); if (l < 0.04) return; x.globalAlpha = l; x.fillStyle = v.d < 0 ? TR2 : PH2; x.fill(v.p); S.dat(S.vang(v.d < 0 ? TRAI : PHAI, Math.round(v.r * 0.95 + 8), 0.45), v.X, v.Y, l * 0.62); });
      x.globalCompositeOperation = "source-over"; x.globalAlpha = 1;
      // cổ động viên: đu đưa que sáng, đĩa bồng bềnh nhẹ
      const mo = (g.du += ((S.codong === "du" ? 1 : 0) - g.du) * Math.min(1, (S.dt || 0.016) * 4)); g.dan.forEach((q) => {
        const a = q.du > 0 ? mo : q.du < 0 ? 1 - mo : 1; if (a < 0.02) return; const T1 = 2.1 + q.n * 0.5, u = t / T1 + q.n, s = Math.sin(u * TAU), i = Math.round((0.5 + 0.5 * s) * (N - 1)), Y = q.Y + 3.5 * Math.sin(t * 0.8 + q.n * 7) + (1 - a) * 60, z = q.dia, X = q.X;
        x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = a; const px = S.ox + X * S.s, py = S.oy + Y * S.s; x.drawImage(z.c, Math.round(px - z.c.width / 2), Math.round(py - z.y)); x.drawImage(q.v, i * q.w, 0, q.w, q.cao, Math.round(px - q.w / 2), Math.round(py - q.cao * CHAN + 2 * S.s), q.w, q.cao); S.he();
        // đầu que sáng
        const e = (i / (N - 1)) * 2 - 1, W = Ow * q.k, h = Oh * q.k; x.globalCompositeOperation = "lighter"; const m = q.d < 0 ? "#FFC46E" : "#7FE6FF"; for (const c of [-1, 1]) { const an = c * e; if (an > 0.55) continue; const xx = X + c * W * (0.3 - 0.085 * Math.abs(e)) + e * W * 0.115, yy = Y - h * (0.63 - 0.035 * Math.abs(e)); S.dat(S.vang(m, 17 * q.k), xx, yy, 0.85 * a); } x.globalCompositeOperation = "source-over"; x.globalAlpha = 1;
      });
    }
  });
  // Đĩa sáng: một chiếc trống con dẹt, mép dưới toả quầng
  function dia(S, k, d) {
    const s = S.s, rx = 52 * k * s, ry = 14.5 * k * s, h = 9 * k * s, w = Math.ceil(rx * 3), H = Math.ceil(ry * 2 + h + rx * 1.5), c = mk(w, H), x = c.getContext("2d"), X = w / 2, Y = ry + 4 * s, m = d < 0 ? ["#FF8A4A", "#A33A33", "#5E1B2C", "#FFD2A6"] : ["#3FC2EA", "#2A5FA8", "#1A2A66", "#C6F3FF"], el = (y, a, b) => { x.beginPath(); x.ellipse(X, y, a, b, 0, 0, TAU); };
    x.globalCompositeOperation = "lighter"; x.globalAlpha = 0.5; x.drawImage(quang(m[0], 128), X - rx * 1.45, Y + h - ry * 1.2, rx * 2.9, ry * 5); x.globalAlpha = 1; x.globalCompositeOperation = "source-over";
    const g = x.createLinearGradient(X - rx, 0, X + rx, 0); g.addColorStop(0, m[2]); g.addColorStop(d < 0 ? 0.68 : 0.32, m[1]); g.addColorStop(1, m[2]); x.fillStyle = g; x.beginPath(); x.ellipse(X, Y + h, rx, ry, 0, 0, Math.PI); x.ellipse(X, Y, rx, ry, 0, Math.PI, 0, true); x.fill();
    x.strokeStyle = m[3]; x.lineWidth = Math.max(1.2, 2.2 * k * s); x.globalAlpha = 0.95; x.beginPath(); x.ellipse(X, Y + h, rx, ry, 0, 0.12, Math.PI - 0.12); x.stroke(); x.globalAlpha = 1;
    const t = x.createLinearGradient(0, Y - ry, 0, Y + ry); t.addColorStop(0, m[2]); t.addColorStop(1, m[1]); x.fillStyle = t; el(Y, rx, ry); x.fill(); x.strokeStyle = m[3]; x.globalAlpha = 0.42; x.lineWidth = Math.max(0.8, 1.2 * k * s); el(Y, rx * 0.98, ry * 0.97); x.stroke(); x.globalAlpha = 0.3; el(Y, rx * 0.7, ry * 0.7); x.stroke(); x.globalAlpha = 1;
    x.fillStyle = "rgba(8,4,22,.42)"; el(Y, rx * 0.5, ry * 0.52); x.fill(); // bóng chân
    return { c, y: Y };
  }
})();
