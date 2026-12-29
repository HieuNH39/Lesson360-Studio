/* Đèn trời: đêm hội thả đèn bên sông, tranh phẳng. Đường mây cuộn nối các đèn trời lớn, từ bến sông lên cổng trời.
   Hai trạng thái: chạng vạng (1) và đêm hội (2). Đồ nghề chung ở tools/canh/phang.js. */
(function () {
  const TAU = V.TAU;
  // Đường lên: cùng khung với Hoàng Liên, nằm trọn trong x 400–1080 (bản ngang)
  const D = {
    ngang: [[[480, 826, 1], [800, 780, 0.97], [1080, 710, 0.94]], [[1080, 710, 0.94], [760, 650, 0.9], [400, 566, 0.86]], [[400, 566, 0.86], [700, 500, 0.82], [980, 408, 0.78]], [[980, 408, 0.78], [780, 356, 0.75], [604, 302, 0.73], [650, 246, 0.71], [735, 212, 0.7]]],
    doc: [[[250, 1478, 1], [500, 1436, 0.98], [716, 1332, 0.95]], [[716, 1332, 0.95], [470, 1246, 0.92], [206, 1126, 0.88]], [[206, 1126, 0.88], [450, 1024, 0.85], [690, 892, 0.82]], [[690, 892, 0.82], [530, 812, 0.8], [386, 716, 0.78], [420, 636, 0.76], [500, 566, 0.74]]]
  };
  const duong = (P) => P.flatMap((c) => { const n = c.length, L = []; for (let i = 0; i < n - 1; i++) { const a = c[Math.max(0, i - 1)], b = c[i], d = c[i + 1], e = c[Math.min(n - 1, i + 2)]; for (let j = 0; j <= 24; j++) { const t = j / 24, f = (k) => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t * t * t); L.push([f(0), f(1)]); } } return L; });
  const B = {
    ngang: { den: [[1134, 722, 1.04], [346, 580, 0.98], [1034, 420, 0.88]], nho: [[800, 744, 0.62], [760, 612, 0.58], [700, 462, 0.52]], to: [735, 186, 1.78], bien: [862, 330, 0.9, [26, 9]], cong: [735, 200, 1.26], xp: [480, 828, 1], bo: [[-40, 806], [160, 800], [380, 812], [560, 828], [700, 856], [790, 900], [820, 960]], bo2: [[1640, 836], [1500, 838], [1380, 848], [1290, 866], [1230, 900], [1210, 960]], hz: 756, xa: [[-40, 716], [130, 676], [290, 700], [450, 662], [640, 694], [860, 668], [1050, 700], [1230, 664], [1420, 696], [1640, 672]], xa2: [[-40, 760], [200, 728], [420, 748], [700, 738], [980, 752], [1240, 730], [1640, 748]], day: 50, may: [[90, 128, 230, 60, 3], [1160, 150, 260, 66, 5], [40, 470, 230, 60, 8], [1250, 520, 280, 70, 11], [470, 210, 150, 44, 14]], xaDen: 34, nha: [[1346, 846, 0.62], [1432, 840, 0.76], [1532, 838, 0.6]], thuyen: [[960, 868, 1], [1130, 846, 0.62]] },
    doc: { den: [[782, 1344, 1.16], [140, 1140, 1.16], [752, 906, 1.06]], nho: [[500, 1396, 0.74], [470, 1206, 0.7], [450, 984, 0.64]], to: [500, 548, 2], bien: [668, 754, 1.02, [30, 11]], cong: [500, 568, 1.12], xp: [250, 1482, 1.12], bo: [[-40, 1446], [120, 1444], [280, 1462], [400, 1494], [480, 1560], [500, 1660]], bo2: [[940, 1500], [820, 1512], [730, 1546], [690, 1600], [680, 1680]], hz: 1392, xa: [[-40, 1330], [140, 1290], [330, 1320], [540, 1282], [740, 1316], [940, 1290]], xa2: [[-40, 1384], [220, 1352], [480, 1372], [720, 1356], [940, 1372]], day: 60, may: [[60, 300, 230, 66, 3], [610, 230, 250, 70, 5], [40, 800, 180, 54, 8], [650, 640, 210, 60, 11]], xaDen: 30, nha: [[800, 1510, 0.76], [872, 1506, 0.6]], thuyen: [[584, 1540, 1.06]] }
  };
  const M = [
    { troi: [[0, "#232C60"], [0.36, "#51508E"], [0.66, "#A0789E"], [0.88, "#E8A78E"], [1, "#F8CC9E"]], xa: ["#6E6496", "#8E7CA2"], xa2: ["#4C4C80", "#5E5C8C"], vien: "#FFD3AE", may: ["#B594B4", "#7E6E9E"], duong: ["#7C74AA", "#4E4F88", "#D9C0DC"], song: ["#C98F96", "#6A6496", "#3E4478"], dat: ["#3A4672", "#262F58"], den: ["#FFF6D6", "#FFCF7A", "#E8894A", "#A8522E"], toi: "#2A3058" },
    { troi: [[0, "#080E2A"], [0.42, "#13204E"], [0.74, "#24376E"], [0.92, "#3F5488"], [1, "#5D6EA0"]], xa: ["#26366A", "#34487C"], xa2: ["#182650", "#20315E"], vien: "#AFC4EE", may: ["#54699E", "#34467C"], duong: ["#4E64A0", "#2B3B72", "#A9BCE8"], song: ["#4A5E94", "#1E2C5A", "#121C42"], dat: ["#1A2850", "#101A3A"], den: ["#FFF9DE", "#FFD27A", "#F0913E", "#A8522E"], toi: "#101838" }
  ];
  const { cong, bien, den, mayGon, mayDuong } = window.PH, HO = [["#FFF6D6", "#FFD07A", "#EC8E44", "#A8522E"], ["#FFF0DE", "#FFB59A", "#D96A5E", "#8E3E48"], ["#F2FFF6", "#A6E6D2", "#3FA292", "#1F5E66"]];
  const kin = (L, W, H) => { const q = V.cong(L); q.lineTo(W + 60, H + 60); q.lineTo(-60, H + 60); q.closePath(); return q; };
  // nhà ngói ven sông, cửa sáng đèn
  function nha(x, X, Y, s, m) { x.save(); x.translate(X, Y); x.scale(s, s); x.fillStyle = V.tr(m.toi, "#FFFFFF", 0.08); x.fillRect(-38, -40, 76, 42); x.fillStyle = "#FFD27A"; for (const a of [-27, 13]) x.fillRect(a, -28, 14, 14); x.fillRect(-7, -30, 14, 32); const q = new Path2D("M-52,-38 C-44,-44 -36,-56 -32,-66 L32,-66 C36,-56 44,-44 52,-38 Z"); x.fillStyle = m.toi; x.fill(q); x.strokeStyle = V.mo(m.vien, 0.5); x.lineWidth = 1.8; x.stroke(q); x.restore(); }
  // thuyền nan có đèn đầu mũi
  function thuyen(x, X, Y, s, m) { x.save(); x.translate(X, Y); x.scale(s, s); x.fillStyle = m.toi; x.beginPath(); x.moveTo(-58, -10); x.quadraticCurveTo(-30, 8, 0, 8); x.quadraticCurveTo(34, 8, 62, -14); x.quadraticCurveTo(30, -2, 0, -2); x.quadraticCurveTo(-30, -2, -58, -10); x.fill(); x.strokeStyle = V.mo(m.vien, 0.6); x.lineWidth = 1.6; x.stroke(); x.fillStyle = V.tr(m.toi, "#FFFFFF", 0.12); x.beginPath(); x.moveTo(-22, -2); x.quadraticCurveTo(-20, -24, 2, -24); x.quadraticCurveTo(24, -24, 26, -2); x.fill(); x.fillStyle = "#FFD27A"; x.beginPath(); x.arc(2, -8, 7, Math.PI, TAU); x.fill(); x.strokeStyle = m.toi; x.lineWidth = 2; x.beginPath(); x.moveTo(50, -10); x.lineTo(50, -30); x.stroke(); x.fillStyle = "#FFE3A0"; x.beginPath(); x.ellipse(50, -33, 5, 6.5, 0, 0, TAU); x.fill(); x.restore(); }
  CANH.dentroi = async (K) => {
    const { W, H, doc } = K, b = doc ? B.doc : B.ngang, ra = {}, DS = doc ? D.doc : D.ngang; void duong;
    M.forEach((m, i) => {
      const ten = (doc ? "d" : "n") + (i + 1); if (K.muc && !K.muc.includes(ten)) return; const L = V.lop(K), x = L.x, [tx, ty, ts] = b.to;
      x.fillStyle = V.lg(x, 0, 0, 0, b.hz, m.troi); x.fillRect(0, 0, W, H); V.quang(x, tx, ty - 60, doc ? 460 : 470, "#FFC47A", i ? 0.62 : 0.5, 1, "source-over");
      // đèn thả đầy trời phía xa: to nhỏ theo xa gần, thưa ở vùng đường leo
      { const r = V.rd(9); for (let k = 0; k < b.xaDen; k++) { const X = r() * W, Y = (doc ? 120 : 70) + r() * (b.hz - (doc ? 260 : 190)), z = 0.1 + 0.16 * r(), gi = Math.abs(X - W / 2) < W * 0.27; if (gi && r() < 0.7) continue; if (Math.abs(X - tx) < 130 && Math.abs(Y - ty) < 260) continue; /* quanh đèn lớn và cổng để trống */ V.quang(x, X, Y - 40 * z, 110 * z + 8, "#FFB45E", i ? 0.62 : 0.4); x.globalAlpha = 0.86; den(x, X, Y, z, HO[(r() * 3) | 0], 0); x.globalAlpha = 1; } }
      b.may.forEach(([X, Y, w, h, s]) => mayGon(x, X, Y, w, h, m.may, s, 0.72));
      // đồi xa, sông, hai bờ
      x.fillStyle = V.lg(x, 0, b.hz - 90, 0, b.hz + 20, [[0, m.xa[0]], [1, m.xa[1]]]); x.fill(kin(b.xa, W, H)); x.fillStyle = V.lg(x, 0, b.hz - 30, 0, b.hz + 40, [[0, m.xa2[0]], [1, m.xa2[1]]]); x.fill(kin(b.xa2, W, H));
      { const y0 = b.hz + 22; x.fillStyle = V.lg(x, 0, y0, 0, H, [[0, m.song[0]], [0.3, m.song[1]], [1, m.song[2]]]); x.fillRect(0, y0, W, H - y0); x.strokeStyle = V.mo(m.vien, 0.4); x.lineWidth = 1.6; x.beginPath(); x.moveTo(0, y0); x.lineTo(W, y0); x.stroke(); const r = V.rd(17); for (let k = 0; k < (doc ? 26 : 44); k++) { const t = Math.pow(r(), 1.4), X = r() * W, Y = y0 + 8 + t * (H - y0 - 10), w = 10 + t * 46; x.fillStyle = V.mo(r() < 0.4 ? "#FFCF7A" : m.vien, 0.16 + 0.2 * r()); x.beginPath(); x.roundRect(X, Y, w, 1.6 + t * 2, 2); x.fill(); } for (let k = 0; k < (doc ? 10 : 18); k++) { const t = 0.1 + 0.8 * r(), X = (doc ? 420 : 640) + r() * (doc ? 300 : 620), Y = y0 + 10 + t * (H - y0 - 30), s = 0.5 + t; V.quang(x, X, Y - 3 * s, 26 * s, "#FFB45E", 0.7); x.fillStyle = "#F58A7E"; x.beginPath(); x.moveTo(X - 9 * s, Y - 2 * s); x.quadraticCurveTo(X - 6 * s, Y + 4 * s, X, Y + 4 * s); x.quadraticCurveTo(X + 6 * s, Y + 4 * s, X + 9 * s, Y - 2 * s); x.quadraticCurveTo(X, Y, X - 9 * s, Y - 2 * s); x.fill(); x.fillStyle = "#FFF0BE"; x.beginPath(); x.ellipse(X, Y - 4 * s, 2.2 * s, 4.4 * s, 0, 0, TAU); x.fill(); } b.thuyen.forEach(([X, Y, s]) => { V.quang(x, X + 50 * s, Y - 33 * s, 52 * s, "#FFB45E", 0.6); thuyen(x, X, Y, s, m); }); }
      for (const P of [b.bo, b.bo2]) { const q = V.cong(P); q.lineTo(P === b.bo ? -60 : W + 60, H + 80); q.lineTo(P === b.bo ? -60 : W + 60, P[0][1]); q.closePath(); x.fillStyle = V.lg(x, 0, P[0][1], 0, H, [[0, m.dat[0]], [1, m.dat[1]]]); x.fill(q); x.strokeStyle = V.mo(m.vien, 0.5); x.lineWidth = 2; x.stroke(V.cong(P)); } b.nha.forEach(([X, Y, s]) => nha(x, X, Y, s, m));
      // đèn trời lớn trên cổng trời
      V.quang(x, tx, ty - 80 * ts, 150 * ts, "#FFD08A", 0.75); den(x, tx, ty, ts, m.den, 0);
      // đường mây: chặng xa vẽ trước, chặng gần vẽ sau
      const C2 = DS.map((c) => c.map((p) => [p[0], p[1]])); mayDuong(x, C2[3], b.day * 0.72, m.duong, 41); mayDuong(x, C2[2], b.day * 0.84, m.duong, 42); mayDuong(x, C2[1], b.day * 0.94, m.duong, 43); mayDuong(x, C2[0], b.day, m.duong, 44);
      // đèn làm trạm nghỉ
      b.den.forEach(([X, Y, s], k) => { V.quang(x, X, Y - 66 * s, 112 * s, "#FFB45E", i ? 0.7 : 0.5); mayGon(x, X - 58 * s, Y + 20 * s, 116 * s, 34 * s, [m.duong[0], m.duong[1]], 60 + k, 1); den(x, X, Y, s, HO[k], 1); }); b.nho.forEach(([X, Y, s], k) => { V.quang(x, X, Y - 44 * s, 90 * s, "#FFB45E", i ? 0.66 : 0.46); den(x, X, Y - 12, s, HO[(k + 1) % 3], 0); });
      { const [X, Y, s, tr] = b.bien, y = Y - (57 + tr[0]) * s, k = tr[1] / 17; V.quang(x, X, y - 40 * k, 92 * k + 26, "#FFB45E", 0.6); den(x, X, y + 6 * k, k, HO[0], 0); bien(x, X, Y, s, 1 - i, tr); } // biển treo dưới một đèn trời nhỏ
      cong(x, ...b.cong, true, 1 - i, "CỔNG TRỜI", false); cong(x, ...b.xp, false, 1 - i);
      ra[ten] = { c: L, q: 0.86, to: doc ? 1 : 1.2 };
    });
    // một đèn trời nhỏ để thả bay lúc chạy, ba màu xếp ngang
    if (!doc) { const c = V.mk(3 * 96 * K.s, 110 * K.s), x = c.getContext("2d"); x.scale(K.s, K.s); HO.forEach((h, k) => den(x, 48 + k * 96, 104, 1.06, h, 0)); ra.t1 = { c, q: 0.86, to: 1, thu: 1 }; }
    return ra;
  };
})();
