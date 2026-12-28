/* Ga trời – phần động: đoàn tàu sao vào ga, dừng, rời ga; bảng giờ lật chữ, đồng hồ chạy đúng giờ thật, tàu nhỏ trên đường ray sao,
   sao băng, bạn rô-bốt quét sàn. Tiến độ càng cao, mặt trời sau hành tinh càng rạng. */
(function () {
  const C = L360.Canh, { TAU, kep, muot, rd, sang, lerp } = C.ve, CHU = "AĂÂBCDĐEÊGHIKLMNOÔƠPQRSTUƯVXY0123456789 ";
  const NOI = ["MẶT TRĂNG", "SAO HOẢ", "VÀNH SAO THỔ", "SAO KIM", "TRÁI ĐẤT", "ĐẢO TRE", "SAO MỘC", "BẾN MÂY"];
  const H = {
    ngang: { cx: 800, a: 560, yf: 612, yc: 34, bang: [96, 78, 356, 176, 19], dh: [1402, 162, 74], mt: [360, 526, 520], tau: [243, 1277, 0.94], ray: [[150, 600], [360, 520], [640, 484], [900, 452], [1080, 390], [1130, 300]], robot: [420, 1190, 742] },
    doc: { cx: 450, a: 330, yf: 1010, yc: 330, bang: [60, 128, 420, 186, 21], dh: [690, 214, 82], mt: [300, 920, 330], tau: [123, 636, 0.94], ray: [[60, 1000], [210, 905], [420, 850], [590, 790], [640, 690], [600, 600]], robot: [190, 720, 1190] }
  };
  const noi = (P) => (t) => { const n = P.length - 1, q = kep(t) * n, i = Math.min(n - 1, Math.floor(q)), u = q - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n, i + 2)], f = (k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u * u * u); return [f(0), f(1)]; };
  // vị trí đầu đoàn tàu theo chu kì 30 giây: 0–5 vào ga, 5–13 đỗ, 13–18 rời ga
  const CK = 30, cho = (t) => { const u = ((t % CK) + CK) % CK; if (u < 5) return 1 - Math.pow(1 - u / 5, 3); if (u < 13) return 1; if (u < 18) return 1 + Math.pow((u - 13) / 5, 3) * 1.05; return -1; };
  function robot(x, X, Y, s, t, d) {
    x.save(); x.translate(X, Y); x.fillStyle = "rgba(4,14,22,.42)"; x.beginPath(); x.ellipse(0, 1, 27 * s, 5 * s, 0, 0, TAU); x.fill(); x.scale(s * d, s); const n = Math.sin(t * 9) * 0.8;
    x.save(); x.translate(27, -24); x.rotate(0.32 + 0.16 * Math.sin(t * 5)); x.strokeStyle = "#D9A05E"; x.lineWidth = 3; x.beginPath(); x.moveTo(0, -20); x.lineTo(0, 16); x.stroke(); x.fillStyle = "#E8C27A"; x.beginPath(); x.moveTo(-5, 14); x.lineTo(5, 14); x.lineTo(10, 28); x.lineTo(-10, 28); x.fill(); x.restore();
    x.fillStyle = "#142A35"; x.beginPath(); x.arc(-13, -5, 6, 0, TAU); x.arc(13, -5, 6, 0, TAU); x.fill(); const g = x.createLinearGradient(-24, 0, 24, 0); g.addColorStop(0, "#8FB9B5"); g.addColorStop(0.45, "#F4EBD8"); g.addColorStop(1, "#C98F72"); x.fillStyle = g; x.beginPath(); x.roundRect(-23, -46 + n, 46, 39, 15); x.fill(); x.fillStyle = "#D9694C"; x.fillRect(-23, -19 + n, 46, 4); x.fillStyle = "#12303B"; x.beginPath(); x.roundRect(-13, -40 + n, 32, 16, 8); x.fill(); x.fillStyle = "#8CF0E2"; const nh = t % 4.1 > 0.14 ? 3 : 0.6; x.beginPath(); x.ellipse(-3, -32 + n, 3, nh, 0, 0, TAU); x.ellipse(10, -32 + n, 3, nh, 0, 0, TAU); x.fill(); x.strokeStyle = "#F4EBD8"; x.lineWidth = 2.4; x.beginPath(); x.moveTo(0, -46 + n); x.lineTo(0, -56 + n); x.stroke(); x.fillStyle = Math.sin(t * 4) > 0 ? "#FF9A6B" : "#7A4A3C"; x.beginPath(); x.arc(0, -58 + n, 3.6, 0, TAU); x.fill(); x.restore();
  }
  C.them("gatroi", {
    anh: { ngang: ["n1"], doc: ["d1"], chung: ["v"] }, t0: 8, diu: 0.32,
    dung(S) { const g = S.g || (S.g = {}), r = rd(3); g.H = S.doc ? H.doc : H.ngang; g.ray = noi(g.H.ray); g.sao = Array.from({ length: 34 }, () => [g.H.cx + (r() * 2 - 1) * g.H.a * 0.8, lerp(g.H.yc + 60, g.H.yf - 200, r()), r() * TAU, 0.6 + r() * 1.4]); g.goc = Date.now() - (S.t || 8) * 1000; },
    ve(S, x, t) {
      const g = S.g, h = g.H, A = S.anh, { cx, a, yf } = h;
      S.nen(A[S.doc ? "d1" : "n1"], null, 0);
      // mặt trời rạng dần sau hành tinh
      x.save(); x.beginPath(); x.rect(cx - a, h.yc, a * 2, yf - 9 - h.yc); x.clip(); x.globalCompositeOperation = "lighter"; const [mx, my, mr] = h.mt, q = 0.12 + 0.6 * S.p; S.dat(S.vang("#FF9A5C", mr, 0.5), mx, my, q * (0.94 + 0.06 * Math.sin(t * 0.7))); S.dat(S.vang("#FFE2B0", mr * 0.42, 0.5), mx, my - 4, q); x.globalCompositeOperation = "source-over";
      // sao nhấp nháy, sao băng
      x.fillStyle = "#EFFBFA"; g.sao.forEach(([u, v, f, k]) => { const l = Math.pow(0.5 + 0.5 * Math.sin(t * k + f), 5); if (l < 0.06) return; x.globalAlpha = l * 0.9; x.fillRect(u - 4 * l, v - 0.6, 8 * l, 1.2); x.fillRect(u - 0.6, v - 4 * l, 1.2, 8 * l); });
      { const u = (t % 11) / 0.9; if (u < 1) { const X = cx - a * 0.35 + ((Math.floor(t / 11) * 137) % 100) * a * 0.008 + u * 210, Y = h.yc + 70 + u * 84, z = x.createLinearGradient(X - 90, Y - 36, X, Y); z.addColorStop(0, "rgba(255,240,215,0)"); z.addColorStop(1, "rgba(255,240,215,.95)"); x.globalAlpha = Math.sin(u * Math.PI); x.strokeStyle = z; x.lineWidth = 2.2; x.beginPath(); x.moveTo(X - 90, Y - 36); x.lineTo(X, Y); x.stroke(); } }
      // tàu nhỏ leo đường ray sao
      for (let i = 0; i < 2; i++) { const u0 = (t * 0.045 + i * 0.52) % 1; for (let k = 4; k >= 0; k--) { const u = u0 - k * 0.012 * (1 - u0 * 0.7); if (u < 0 || u > 0.985) continue; const [X, Y] = g.ray(u), w = 9 * Math.pow(1 - u, 1.3) + 1.2; x.globalAlpha = 1; x.fillStyle = "#F7D9B4"; x.fillRect(X - w * 0.7, Y - w * 0.95, w * 1.4, w * 0.7); x.fillStyle = "#FFB46A"; x.fillRect(X - w * 0.5, Y - w * 0.8, w, w * 0.28); } const [X, Y] = g.ray(u0); sang(x, "#FFE2B0", X, Y - 3, 16 * (1 - u0) + 3, 0.8); }
      x.restore();
      // đoàn tàu lớn sau khung vòm
      { const [x0, x1, s] = h.tau, w = 1500 * s, hh = 172 * s, u = cho(t), y = yf - 9 - 141 * s; if (u >= 0) {
          const dau = x0 - 60 + (x1 + 34 - x0 + 60) * Math.min(1, u) + Math.max(0, u - 1) * (w + 200), rung = u < 1 || u > 1 ? Math.sin(t * 40) * 0.5 : 0;
          x.save(); x.beginPath(); x.moveTo(x0, y - 10); x.lineTo(x1, y - 10); if (!S.doc) { x.lineTo(x1, 540); x.lineTo(x1 + 14, 540); x.lineTo(x1 + 14, yf - 8); } else { x.lineTo(x1, 990); x.lineTo(x1 + 12, 990); x.lineTo(x1 + 12, yf - 8); } x.lineTo(x0, yf - 8); x.closePath(); x.clip(); x.drawImage(A.v, dau - w, y + rung, w, hh); x.globalCompositeOperation = "lighter"; sang(x, "#FFF0C0", dau - 20, y + 92 * s, 120, 0.7); x.restore();
          x.globalAlpha = 1; x.strokeStyle = "#16323D"; x.lineWidth = 3.4; x.beginPath(); x.moveTo(cx - a * 0.86, y - 6); x.lineTo(cx - a * 0.86, yf - 8); if (!S.doc) { x.moveTo(cx + a * 0.86, y - 6); x.lineTo(cx + a * 0.86, 540); } x.stroke();
          const phan = muot(0.2, 0.9, u) * (u > 1 ? 1 - muot(1, 1.9, u) : 1); x.globalCompositeOperation = "lighter"; S.dat(S.vang("#FFA874", S.doc ? 260 : 460, 0.13), (x0 + x1) / 2, yf + 34, 0.55 * phan); x.globalCompositeOperation = "source-over"; } }
      // bảng giờ tàu: chữ lật
      { const [bx, by, bw, bh, co] = h.bang, n = 4, cao = (bh - 42) / n, moc = Math.floor(t / 15), gio = new Date(g.goc + t * 1000); x.font = `700 ${co}px "Be Vietnam Pro",system-ui,sans-serif`; x.textBaseline = "middle";
        for (let i = 0; i < n; i++) { const y = by + 42 + cao * (i + 0.5) - 1, ten = NOI[(moc + i) % NOI.length], d = new Date(gio.getTime() + (4 + i * 9 - (gio.getMinutes() % 5)) * 60000), lat = kep(((t % 15) - i * 0.18) / 1.1); x.globalAlpha = i % 2 ? 0.5 : 0.85; x.fillStyle = "#17333F"; x.fillRect(bx + 4, y - cao / 2 + 2, bw - 8, cao - 4); x.globalAlpha = 1; let c = ""; for (let k = 0; k < ten.length; k++) c += lat * ten.length * 1.25 > k + 1 || S.dong === false ? ten[k] : CHU[(k * 7 + Math.floor(t * 18) + i * 5) % CHU.length]; x.fillStyle = "#8CE6DA"; x.textAlign = "left"; x.fillText(`${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`, bx + 14, y + 1); x.fillStyle = "#FFE3BC"; x.fillText(c, bx + 14 + co * 3.7, y + 1); x.textAlign = "right"; x.fillStyle = i ? "#F2A884" : (Math.sin(t * 4) > -0.3 ? "#FFD27A" : "#6A5A40"); x.fillText(i ? "SÂN " + (((moc + i) * 3) % 5 + 1) : "VÀO GA", bx + bw - 14, y + 1); }
        x.textAlign = "left"; }
      // đồng hồ đúng giờ thật
      { const [X, Y, r] = h.dh, d = new Date(g.goc + t * 1000), gi = d.getSeconds() + d.getMilliseconds() / 1000, ph = d.getMinutes() + gi / 60, gg = (d.getHours() % 12) + ph / 60, kim = (v, l, w, m, sau = 0.16) => { x.strokeStyle = m; x.lineWidth = w; x.lineCap = "round"; const q = v * TAU - Math.PI / 2; x.beginPath(); x.moveTo(X - Math.cos(q) * l * sau, Y - Math.sin(q) * l * sau); x.lineTo(X + Math.cos(q) * l, Y + Math.sin(q) * l); x.stroke(); }; kim(gg / 12, r * 0.5, 7, "#1C3A44"); kim(ph / 60, r * 0.74, 4.6, "#1C3A44"); kim(Math.floor(gi) / 60 + muot(0, 0.12, gi % 1) / 60 - 1 / 60, r * 0.8, 1.8, "#D9583E"); x.fillStyle = "#D9583E"; x.beginPath(); x.arc(X, Y, 5, 0, TAU); x.fill(); }
      // rô-bốt quét sàn
      { const [r0, r1, y] = h.robot, L = r1 - r0, u = (t * 34) % (2 * L), d = u < L ? 1 : -1; robot(x, d > 0 ? r0 + u : r1 - (u - L), y, S.doc ? 1.1 : 1, t, d); }
    }
  });
})();
