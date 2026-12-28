/* Đỉnh Hoàng Liên: ruộng bậc thang → rừng già → biển mây → đỉnh đá. Hai trạng thái ánh sáng: rạng đông (1) và nắng vàng trên biển mây (2). */
(function () {
  const TAU = V.TAU;
  // Đường lên: [x, y, cỡ]. js/core/canh.js dùng đúng bộ số này (tools/canh/kiem.mjs đối chiếu)
  const D = {
    ngang: [
      [[236, 846, 1], [350, 850, 1], [470, 836, 0.99], [590, 830, 0.98], [700, 802, 0.97], [820, 790, 0.95], [930, 756, 0.94], [1040, 728, 0.92], [1150, 682, 0.9]],
      [[1150, 682, 0.9], [1040, 662, 0.88], [930, 634, 0.87], [810, 622, 0.86], [700, 596, 0.85], [580, 584, 0.84], [460, 552, 0.82], [340, 524, 0.8]],
      [[340, 524, 0.8], [450, 508, 0.78], [560, 478, 0.77], [670, 466, 0.75], [780, 438, 0.74], [890, 424, 0.72], [990, 394, 0.7], [1090, 364, 0.68]],
      [[1090, 364, 0.68], [1000, 344, 0.66], [910, 318, 0.65], [820, 304, 0.63], [740, 278, 0.61], [676, 250, 0.6], [712, 220, 0.58], [770, 196, 0.57], [812, 172, 0.56]]
    ],
    doc: [
      [[165, 1496, 1], [280, 1500, 1], [400, 1476, 1], [530, 1462, 0.99], [650, 1424, 0.98], [742, 1384, 0.97], [645, 1352, 0.96], [525, 1332, 0.96], [400, 1296, 0.95], [285, 1268, 0.94]],
      [[285, 1268, 0.94], [395, 1240, 0.93], [510, 1212, 0.92], [632, 1172, 0.91], [738, 1130, 0.9], [632, 1096, 0.89], [512, 1072, 0.88], [385, 1032, 0.87], [262, 996, 0.86]],
      [[262, 996, 0.86], [370, 970, 0.85], [482, 936, 0.84], [592, 908, 0.83], [690, 864, 0.82], [592, 830, 0.81], [486, 808, 0.8], [385, 768, 0.79], [292, 732, 0.78]],
      [[292, 732, 0.78], [385, 710, 0.77], [476, 676, 0.76], [560, 650, 0.75], [622, 606, 0.74], [550, 576, 0.73], [470, 548, 0.72], [396, 500, 0.7], [430, 458, 0.69], [486, 420, 0.68]]
    ]
  };
  const css = (c) => `rgb(${c.map((v) => Math.round(255 * Math.pow(V.kep(v), 1 / 2.2))).join()})`;

  /* ---------- Vật ---------- gốc toạ độ ở chân, cao khoảng 100 đơn vị */
  function nhaSan(x, X, Y, s, M, den) {
    x.save(); x.translate(X, Y); x.scale(s, s);
    const g = M.go, gs = M.goS, gt = V.tr(g, "#000000", 0.45);
    x.fillStyle = V.mo("#04100F", 0.35); x.beginPath(); x.ellipse(4, 1, 82, 7, 0, 0, TAU); x.fill();
    x.fillStyle = gt; for (let i = -3; i <= 3; i++) x.fillRect(i * 19 - 2.4, -26, 4.8, 27); // cột sàn
    x.fillStyle = V.mo("#07120F", 0.7); x.fillRect(-60, -26, 120, 9);
    x.fillStyle = g; x.fillRect(-68, -30, 136, 6); x.fillStyle = gs; x.fillRect(-68, -30, 136, 1.6);
    x.fillStyle = V.lg(x, -58, 0, 58, 0, [[0, gt], [0.55, g], [1, gs]]); x.fillRect(-56, -62, 112, 33);
    x.strokeStyle = V.mo("#1A0E08", 0.5); x.lineWidth = 1; for (let i = -7; i < 8; i++) { x.beginPath(); x.moveTo(i * 7.6, -62); x.lineTo(i * 7.6, -30); x.stroke(); }
    [[-40, 15], [-12, 18], [24, 16]].forEach(([a, w], i) => { x.fillStyle = den ? "#FFC764" : V.tr(g, "#1A0E08", 0.75); x.fillRect(a, i === 1 ? -57 : -55, w, i === 1 ? 27 : 15); x.strokeStyle = gt; x.lineWidth = 1.6; x.strokeRect(a, i === 1 ? -57 : -55, w, i === 1 ? 27 : 15); if (i !== 1) { x.beginPath(); x.moveTo(a + w / 2, -55); x.lineTo(a + w / 2, -40); x.stroke(); } });
    // lan can, cầu thang
    x.strokeStyle = g; x.lineWidth = 1.8; x.beginPath(); x.moveTo(-68, -41); x.lineTo(-44, -41); x.moveTo(44, -41); x.lineTo(68, -41); for (const a of [-66, -58, -50, 50, 58, 66]) { x.moveTo(a, -41); x.lineTo(a, -29); } x.stroke();
    x.strokeStyle = gs; x.lineWidth = 2.6; x.beginPath(); x.moveTo(4, -29); x.lineTo(22, 1); x.moveTo(-8, -29); x.lineTo(9, 1); x.stroke(); x.lineWidth = 1.8; for (let i = 1; i < 6; i++) { x.beginPath(); x.moveTo(-8 + i * 3, -29 + i * 5.2); x.lineTo(4 + i * 3, -29 + i * 5.2); x.stroke(); }
    // mái rơm dốc, hai lớp
    const m = [[-78, -56], [-52, -92], [-34, -112], [34, -112], [54, -92], [80, -56], [40, -60], [0, -61], [-40, -60]], p = V.tuyen(m, true);
    x.fillStyle = V.lg(x, -70, -110, 78, -60, [[0, M.maiT], [0.5, M.mai], [1, M.maiS]]); x.fill(p); x.save(); x.clip(p); const r = V.rd(4); for (let i = 0; i < 150; i++) { const a = -82 + r() * 164, b = -112 + r() * 54; x.strokeStyle = V.mo(r() < 0.5 ? M.maiT : M.maiS, 0.5); x.lineWidth = 1.1; x.beginPath(); x.moveTo(a, b); x.lineTo(a * 1.05, b + 9); x.stroke(); } x.restore();
    x.strokeStyle = M.maiS; x.lineWidth = 3; x.beginPath(); x.moveTo(-36, -112.5); x.lineTo(36, -112.5); x.stroke(); x.lineWidth = 2; x.beginPath(); x.moveTo(-34, -111); x.lineTo(-42, -122); x.moveTo(-37, -111); x.lineTo(-29, -121); x.moveTo(34, -111); x.lineTo(42, -122); x.moveTo(37, -111); x.lineTo(29, -121); x.stroke();
    x.restore();
  }
  function lan(x, X, Y, s, M, den) { // lán gỗ giữa rừng
    x.save(); x.translate(X, Y); x.scale(s, s); const g = M.go, gs = M.goS, gt = V.tr(g, "#000000", 0.45);
    x.fillStyle = V.mo("#04100F", 0.35); x.beginPath(); x.ellipse(0, 1, 64, 6, 0, 0, TAU); x.fill();
    x.fillStyle = V.lg(x, -50, 0, 50, 0, [[0, gt], [0.6, g], [1, gs]]); x.fillRect(-46, -48, 92, 48); x.strokeStyle = V.mo("#1A0E08", 0.55); x.lineWidth = 1.6; for (let i = 1; i < 6; i++) { x.beginPath(); x.moveTo(-46, -i * 8); x.lineTo(46, -i * 8); x.stroke(); }
    x.fillStyle = den ? "#FFC764" : "#2A1B12"; x.fillRect(-8, -36, 17, 36); x.fillRect(-36, -34, 17, 14); x.fillRect(22, -34, 15, 14); x.strokeStyle = gt; x.lineWidth = 2; x.strokeRect(-36, -34, 17, 14); x.strokeRect(22, -34, 15, 14); x.strokeRect(-8, -36, 17, 36);
    x.fillStyle = V.lg(x, -60, -80, 60, -40, [[0, M.maiT], [0.5, M.mai], [1, M.maiS]]); x.beginPath(); x.moveTo(-60, -42); x.lineTo(-4, -84); x.lineTo(4, -84); x.lineTo(60, -42); x.lineTo(52, -38); x.lineTo(0, -76); x.lineTo(-52, -38); x.fill(); x.beginPath(); x.moveTo(-50, -44); x.lineTo(0, -80); x.lineTo(50, -44); x.fillStyle = V.tr(g, "#000000", 0.2); x.fill(); x.fillStyle = V.lg(x, -60, -84, 60, -40, [[0, M.maiT], [0.5, M.mai], [1, M.maiS]]); x.beginPath(); x.moveTo(-62, -40); x.lineTo(-3, -88); x.lineTo(3, -88); x.lineTo(62, -40); x.lineTo(55, -36); x.lineTo(0, -78); x.lineTo(-55, -36); x.fill();
    x.fillStyle = gt; x.fillRect(24, -92, 9, 22); x.restore();
  }
  function leu(x, X, Y, s, c, cs, den) { // lều vải
    x.save(); x.translate(X, Y); x.scale(s, s); x.fillStyle = V.mo("#04100F", 0.35); x.beginPath(); x.ellipse(0, 1, 46, 5, 0, 0, TAU); x.fill();
    x.fillStyle = V.lg(x, -40, 0, 42, 0, [[0, V.tr(c, "#000000", 0.4)], [0.5, c], [1, cs]]); x.beginPath(); x.moveTo(-42, 0); x.quadraticCurveTo(-30, -34, 0, -40); x.quadraticCurveTo(30, -34, 42, 0); x.fill();
    x.fillStyle = den ? "#FFD680" : V.tr(c, "#000000", 0.6); x.beginPath(); x.moveTo(-13, 0); x.quadraticCurveTo(-8, -25, 1, -34); x.quadraticCurveTo(10, -22, 13, 0); x.fill(); x.strokeStyle = cs; x.lineWidth = 1.5; x.beginPath(); x.moveTo(1, -40); x.lineTo(1, -33); x.moveTo(-42, 0); x.quadraticCurveTo(-30, -34, 0, -40); x.quadraticCurveTo(30, -34, 42, 0); x.stroke(); x.restore();
  }
  function coc(x, X, Y, h, w, a, b) { x.fillStyle = V.lg(x, X - w, 0, X + w, 0, [[0, a], [1, b]]); x.fillRect(X - w / 2, Y - h, w, h); }

  CANH.hoanglien = async (K) => {
    const { W, H, doc } = K, ds = doc ? D.doc : D.ngang, all = ds.flat();
    const vien = doc
      ? [[-60, 900], [40, 850], [96, 742], [150, 716], [250, 704], [300, 640], [336, 560], [392, 452], [446, 392], [486, 380], [536, 396], [590, 470], [664, 540], [720, 590], [800, 720], [870, 800], [960, 880]]
      : [[-60, 566], [40, 540], [110, 500], [190, 482], [300, 474], [380, 440], [452, 372], [540, 298], [610, 232], [676, 184], [742, 150], [800, 138], [846, 144], [890, 190], [944, 238], [1000, 270], [1060, 322], [1130, 338], [1230, 340], [1290, 372], [1350, 430], [1450, 486], [1560, 566], [1660, 616]];
    const L = V.gay(vien, doc ? 20 : 22, 11, 6, 0.55), dinh = V.cao(L), yMin = Math.min(...L.map((p) => p[1]));
    const chan = doc ? 1170 : 640, rung0 = doc ? 740 : 452, daiR = doc ? 170 : 120, cv = doc ? 820 : 520;
    const nut = all.filter((p, i) => !i || p[0] !== all[i - 1][0] || p[1] !== all[i - 1][1]), f = V.noi(nut), DD = [];
    for (let i = 0; i <= 900; i++) { const t = i / 900, q = f(t), j = Math.min(nut.length - 2, Math.floor(t * (nut.length - 1))), u = t * (nut.length - 1) - j; DD.push([q[0], q[1], nut[j][2] + (nut[j + 1][2] - nut[j][2]) * u]); }
    const gan = (x, y) => { let m = 1e9; for (let i = 0; i < DD.length; i += 4) { const a = DD[i][0] - x, b = (DD[i][1] - y) * 1.9, d = a * a + b * b; if (d < m) m = d; } return Math.sqrt(m); };
    // chỗ đặt cây cao h, chân (x,y): không che lối đi và người đứng trên lối
    const trong = (x, y, h, w) => { for (let i = 0; i < DD.length; i += 3) { const p = DD[i]; if (Math.abs(p[0] - x) > w + 10) continue; const e = y - p[1]; if (e >= 0 && e < h + 5) return false; if (e < 0 && e > -15 * p[2]) return false; } return true; };
    // điểm trên đường theo tiến độ, khớp Canh.duong().vt
    const chang = ds.map((P) => { const g = V.noi(P), A = []; let d = 0; for (let i = 0; i <= 400; i++) { const t = i / 400, q = g(t), j = Math.min(P.length - 2, Math.floor(t * (P.length - 1))), u = t * (P.length - 1) - j; if (i) d += Math.hypot(q[0] - A[i - 1][0], q[1] - A[i - 1][1]); A.push([q[0], q[1], P[j][2] + (P[j + 1][2] - P[j][2]) * u, d]); } return A; });
    const DEN = 28, cho = (p) => { const i = Math.min(3, Math.floor(p * 4)), A = chang[i], d = (p * 4 - i) * A[400][3]; return A.find((q) => q[3] >= d) || A[400]; };
    const trai = [ds[0][ds[0].length - 1], ds[1][ds[1].length - 1], ds[2][ds[2].length - 1], ds[3][ds[3].length - 1]];
    const cot = Array.from({ length: W + 80 }, () => []); // cột x → các điểm [y, cỡ] của lối đi
    DD.forEach((p, i) => { const q = DD[i + 1]; if (!q) return; const n = Math.max(1, Math.ceil(Math.abs(q[0] - p[0]))); for (let j = 0; j < n; j++) { const t = j / n, c = cot[Math.round(p[0] + (q[0] - p[0]) * t) + 40]; if (c) c.push([p[1] + (q[1] - p[1]) * t, p[2]]); } });
    { const d0 = DD[0]; for (let a = -40; a < d0[0]; a++) cot[a + 40].push([d0[1] + 7 * Math.sin((a - d0[0]) * 0.012), 1]); }
    const SAN = doc ? [[trai[0], -30, 128], [trai[1], -20, 124], [trai[2], -28, 118], [trai[3], 8, 58]] : [[trai[0], 62, 150], [trai[1], -48, 142], [trai[2], 56, 132], [trai[3], 6, 62]];
    // e < 0: phía taluy trên, e > 0: mép ngoài; đơn vị là điểm nhân cỡ xa gần
    const loi = (a, b) => { let m = 1e9, k = 1; for (const [y, q] of cot[Math.max(0, Math.min(W + 79, Math.round(a) + 40))]) { const e = (b - y) / q; if (Math.abs(e) < Math.abs(m)) { m = e; k = q; } } for (const [t, lx, r] of SAN) { const dx = (a - t[0] - lx) / r, dy = b - t[1] + 3, ry = r * 0.17, q = dx * dx; if (q < 1) { const h = ry * Math.sqrt(1 - q), e = dy < 0 ? Math.min(0, dy + h) - (dy + h > 0 ? 0 : 7) : Math.max(0, dy - h) + (dy - h < 0 ? 0 : 7); if (Math.abs(e / t[2]) < Math.abs(m)) { m = e / t[2]; k = t[2]; } } } return [m, k]; };
    const no = (x, y) => { const w = V.fbm(x * 0.0036, y * 0.0036, 3) * 70, e = y - dinh(x), k = V.gon((x + w) * 0.0043 + 3.1, e * 0.0017 + w * 0.004 + 1.7, 4), m = V.gon(x * 0.016 + 9 + w * 0.01, y * 0.012 - 4, 4); return k * 170 + m * 20; };
    // tán rừng: mỗi ô là một vòm cây tròn
    const vom = (x, y, c) => { const q = V.o(x / c, y / (c * 0.92)); return [Math.sqrt(Math.max(0, 1 - q[0] * q[0] * 1.7)) * c * 0.8, q[2]]; };
    const ra = {};
    for (const so of ["1", "2"]) {
      const dem = so === "1", ten = (doc ? "d" : "n") + so; if (K.muc && !K.muc.includes(ten)) continue;
      const lop = V.lop(K), x = lop.x;
      const M = dem ? { go: "#4B3A33", goS: "#8E6A55", mai: "#5A4A40", maiT: "#2A2A2C", maiS: "#A08066", duong: "#9A8672", duongS: "#E0B892", duongT: "#33413F" } : { go: "#8A5A35", goS: "#E0A566", mai: "#B98B4E", maiT: "#6A4A2E", maiS: "#F6D38C", duong: "#D9B27A", duongS: "#FFEBBE", duongT: "#5B5A3A" };
      /* trời */
      const T = dem ? [[0, "#0A1930"], [0.28, "#123451"], [0.52, "#34647A"], [0.7, "#A08F8E"], [0.82, "#E6AE8A"], [1, "#F6CFA0"]] : [[0, "#1F6C9C"], [0.26, "#4C9FBE"], [0.5, "#A5D3CE"], [0.68, "#F7DFA4"], [0.82, "#FFC27C"], [1, "#FFD79A"]];
      x.fillStyle = V.lg(x, 0, 0, 0, cv, T); x.fillRect(0, 0, W, H);
      const mx = doc ? 730 : 1330, my = doc ? 590 : 300;
      if (dem) V.quang(x, mx, my + 130, 560, "#FF9F6A", 0.42, 0.55); else { V.quang(x, mx, my, 640, "#FFC878", 0.6, 0.8, "screen"); V.quang(x, mx, my, 300, "#FFEFC0", 0.95, 1, "screen"); V.quang(x, mx, my, 120, "#FFFDF0", 1, 1, "screen"); }
      const ty = V.pho(K, 0, 0, W, cv, (a, b, o) => { const n = V.fbm(a * 0.0024 + 4, b * 0.012 + V.fbm(a * 0.003, b * 0.006, 2) * 1.2, 5), t = V.muot(0.06, 0.55, n) * V.muot(10, 120, b) * V.muot(cv, cv - 170, b), c = V.lin(dem ? "#E3A58E" : "#FFF3D6"); o[0] = c[0]; o[1] = c[1]; o[2] = c[2]; o[3] = t * (dem ? 0.36 : 0.7); }, 2); x.drawImage(ty, 0, 0, W, cv);
      /* núi xa */
      const xa = dem ? ["#8DA0A6", "#587C8B", "#325A6E"] : ["#A9C0C6", "#7CA3B2", "#4F8397"], xs = dem ? "#EDB797" : "#FFDCA6";
      for (let i = 0; i < 3; i++) { const y0 = (doc ? [690, 760, 850] : [346, 396, 452])[i], am = (doc ? [150, 130, 110] : [120, 100, 74])[i], y = (a) => y0 + 34 - am * (0.55 * V.gon(a * (0.0026 + i * 0.0007) + i * 7.7 + 2, i * 3.3, 6) + 0.6 * (0.5 + 0.5 * V.fbm(a * 0.0019 + i * 4 + 1, i * 2.2, 3))); x.fillStyle = V.lg(x, 0, y0 - am, 0, y0 + 130, [[0, xa[i]], [0.42, V.tr(xa[i], xs, 0.35)], [1, V.tr(xa[i], xs, 0.92)]]); x.beginPath(); x.moveTo(0, H); for (let a = 0; a <= W + 4; a += 2) x.lineTo(a, y(a)); x.lineTo(W, H); x.fill(); x.strokeStyle = V.mo(dem ? "#FFD2AE" : "#FFF0C8", dem ? 0.4 : 0.8); x.lineWidth = 1.4; x.beginPath(); for (let a = 0; a <= W; a += 2) { const s = y(a + 3) - y(a); s > 0.2 ? x.lineTo(a, y(a) + 0.7) : x.moveTo(a, y(a) + 0.7); } x.stroke(); }
      // biển mây: sóng mây có mặt sáng, mặt tối
      const bm = (a, b) => V.fbm(a * 0.0062 + V.fbm(a * 0.008, b * 0.018, 3) * 0.9, b * 0.02 + V.fbm(a * 0.012, b * 0.03, 2) * 0.35, 4);
      const bien = V.pho(K, 0, cv - 175, W, 360, (a, b, o) => { const u = (b - (cv - 175)) / 360, n = bm(a, b), l = V.kep(0.56 + (n - bm(a - 7, b + 5)) * 2.6 + n * 0.5), t = V.muot(0.13, 0.36, u + n * 0.3), c = V.lin(V.tr(dem ? "#6F97A3" : "#9FBFCB", dem ? "#FBD3B0" : "#FFFAEA", l)); o[0] = c[0]; o[1] = c[1]; o[2] = c[2]; o[3] = t * 0.98; }, 1.5); x.drawImage(bien, 0, cv - 175, W, 360);
      /* khối núi */
      const sang = dem ? [0.62, -0.42, 0.66] : [0.7, -0.46, 0.55];
      const cDa = V.dai(dem ? [[0, "#122A38"], [0.45, "#3B5B69"], [0.8, "#A08E88"], [1, "#E8BFA0"]] : [[0, "#34506A"], [0.38, "#6F7C86"], [0.72, "#E2AE78"], [1, "#FFE6B2"]]);
      const cR = [V.dai(dem ? [[0, "#07201F"], [0.5, "#17443B"], [1, "#54806A"]] : [[0, "#0F3631"], [0.5, "#2C6640"], [1, "#A3B84E"]]), V.dai(dem ? [[0, "#0A2426"], [0.5, "#1F4F49"], [1, "#6E9078"]] : [[0, "#143F38"], [0.5, "#3D7643"], [1, "#D3C75F"]]), V.dai(dem ? [[0, "#24202A"], [0.5, "#6B3C45"], [1, "#C67C68"]] : [[0, "#4A2A2C"], [0.5, "#C0503F"], [1, "#FFA873"]])];
      const sky = V.dai(dem ? [[0, "#1C3F55"], [0.5, "#64808C"], [1, "#F2BE98"]] : [[0, "#3F8CA6"], [0.5, "#A9D6D2"], [1, "#FFE9B0"]]), lua = V.dai(dem ? [[0, "#123A34"], [1, "#54826A"]] : [[0, "#3F7A34"], [1, "#B9D050"]]), chin = V.dai(dem ? [[0, "#4A4A38"], [1, "#A38C5E"]] : [[0, "#B87E24"], [1, "#FFD968"]]), ma = V.dai(dem ? [[0, "#1A4C40"], [1, "#79A17C"]] : [[0, "#66A03C"], [1, "#DDEA7A"]]), bo = V.dai(dem ? [[0, "#0A1E1D"], [1, "#2E4E43"]] : [[0, "#1F3F28"], [1, "#6A7F3A"]]);
      const dg = V.dai(dem ? [[0, "#4A4644"], [0.5, "#8F7B69"], [1, "#E2B893"]] : [[0, "#8A5F3C"], [0.5, "#CFA069"], [1, "#FFE7B4"]]), tl = V.dai(dem ? [[0, "#132A2A"], [1, "#5F6A60"]] : [[0, "#4A4A2E"], [1, "#B99A5C"]]);
      const a1 = [0, 0, 0], a2 = [0, 0, 0], a3 = [0, 0, 0], a4 = [0, 0, 0], sm = V.lin(dem ? "#6E959C" : "#FFEBC8"), HH = H - yMin + 10;
      const nui = V.pho(K, 0, yMin - 8, W, HH, (a, b, o) => {
        const e = b - dinh(a); if (e < -0.8) { o[3] = 0; return; } o[3] = V.kep(e + 0.8);
        const h0 = no(a, b), dx0 = no(a + 1.6, b) - h0, dy0 = no(a, b + 1.6) - h0, n1 = V.fbm(a * 0.012, b * 0.012, 4), n3 = V.fbm(a * 0.05, b * 0.05, 3);
        const cao = 1 - V.muot(rung0 - daiR, rung0 + 26, b + n1 * 100), ru = V.muot(chan - 8, chan + 12, b + n1 * 80);
        const lon = V.kep((-dx0 * sang[0] - dy0 * sang[1] + 1.5 * sang[2]) / Math.hypot(dx0, dy0, 1.5) * 1.05 + 0.02);
        cDa(V.kep(lon * 0.92 + n3 * 0.13), a1);
        if (cao < 0.999 && ru < 0.999) {
          const c = doc ? 15 + (b - rung0) * 0.024 : 13 + (b - rung0) * 0.05, v0 = vom(a, b, c), vx = vom(a + 1.2, b, c)[0] - v0[0], vy = vom(a, b + 1.2, c)[0] - v0[0], dx = dx0 * 0.36 + vx, dy = dy0 * 0.36 + vy, l = V.kep((-dx * sang[0] - dy * sang[1] + 1.3 * sang[2]) / Math.hypot(dx, dy, 1.3) + 0.03);
          cR[v0[1] % 13 === 0 && b < rung0 + 190 ? 2 : v0[1] & 1](V.kep(l * (0.4 + lon * 0.7) + ((v0[1] % 7) - 3) * 0.02), a2);
        }
        if (ru > 0.001) { // ruộng bậc thang: đường đồng mức của sườn, dày ở chỗ dốc, rộng ở chỗ thoải
          const F = Math.max(-90, b - chan + 118 * V.fbm(a * 0.0026 + 2, b * 0.0034 + 7, 3) + 16 * V.fbm(a * 0.011, b * 0.012, 2)), g = doc ? 0.034 : 0.044, w0 = doc ? 12 : 10.5, q = Math.log(1 + (F * g) / w0) / g, i = Math.floor(q), fr = q - i;
          const kh = V.rd((i * 7919 + 13) | 0), le = kh() * 900, dai = 190 + kh() * 330, tt = (a + le + 40 * V.fbm(a * 0.006, i * 1.7, 2)) / dai, cot2 = Math.floor(tt), r = V.rd((i * 131 + cot2 * 977 + 5) | 0)(), sg = 0.6 + lon * 0.52, cr = tt - cot2, vm = 2.6 / dai;
          const rr = 0.74; // phần mặt ruộng
          if (fr < rr && cr > vm) { const t = fr / rr; (r < 0.5 ? sky : r < 0.68 ? ma : r < 0.86 ? lua : chin)(V.kep((r < 0.5 ? 0.1 + t * 1.0 + n3 * 0.1 : 0.12 + t * 0.62 + n3 * 0.5) * sg), a3); if (fr < 0.12) for (let k = 0; k < 3; k++) a3[k] *= 0.5 + fr * 4.2; }
          else bo(V.kep((1 - (fr - rr) / (1 - rr)) * 0.95 * sg + n3 * 0.25), a3);
          if (fr > rr - 0.05 && fr < rr + 0.05) for (let k = 0; k < 3; k++) a3[k] = a3[k] * 0.5 + (dem ? [0.22, 0.26, 0.17] : [0.75, 0.7, 0.2])[k] * 0.5 * sg;
        }
        const sg = V.kep(0.42 * V.muot(110, 0, Math.abs(b + n1 * 60 - rung0 + 10)) + (dem ? 0.13 : 0.08) + 0.1 * V.muot(260, 0, e));
        for (let i = 0; i < 3; i++) { let v = a1[i] * cao + a2[i] * (1 - cao); v = v * (1 - ru) + (ru > 0.001 ? a3[i] * ru : 0); o[i] = v * (1 - sg) + sm[i] * sg; }
        /* lối đi khoét vào sườn: taluy trên, mặt đường, mép cỏ, taluy dưới */
        const [m, k] = loi(a, b); if (m < 46 && m > -46) {
          const w = m + 3.2 * V.fbm(a * 0.05, b * 0.05, 3) + 1.4 * V.n2(a * 0.21, b * 0.2);
          if (w > -9 && w < 8.5) { const t = V.muot(-9, 6, w); dg(V.kep(0.27 + t * 0.48 + n3 * 0.17 + (lon - 0.5) * 0.16), a4); const z = V.muot(-9, -6.5, w) * V.muot(8.5, 6.5, w); for (let i = 0; i < 3; i++) o[i] = o[i] * (1 - z) + a4[i] * z; if (w > 5.4) for (let i = 0; i < 3; i++) o[i] *= 1 + 0.22 * V.muot(5.4, 7.6, w); }
          else if (w <= -9) { const z = V.muot(-32, -9, w) * 0.8; tl(V.kep(0.62 - V.muot(-24, -9, w) * 0.5 + n3 * 0.4), a4); for (let i = 0; i < 3; i++) o[i] = o[i] * (1 - z) + a4[i] * z; }
          else { const z = V.muot(30, 8.5, w); for (let i = 0; i < 3; i++) o[i] = o[i] * (1 - 0.52 * z); if (w < 11) for (let i = 0; i < 3; i++) o[i] = o[i] * 0.55 + (dem ? [0.13, 0.17, 0.13] : [0.42, 0.46, 0.13])[i] * 0.45; }
        }
      });
      x.drawImage(nui, 0, yMin - 8, W, HH);
      /* cây thông trên sườn rừng, thưa dần lên đá */
      const r = V.rd(77), cay = []; for (let i = 0; i < (doc ? 3000 : 3400); i++) { const a = r() * W, b = rung0 - daiR * 0.75 + Math.pow(r(), 0.8) * (chan - rung0 + daiR + 26), h = (doc ? 30 : 25) * (0.5 + r() * 0.8) * (0.7 + (b - rung0) / 400); if (b < dinh(a) + 5 || r() < V.muot(rung0 + 10, rung0 - daiR, b) * 0.8) continue; if (V.fbm(a * 0.008, b * 0.012, 3) < -0.1 || !trong(a, b, h, h * 0.24)) continue; const [m, k] = loi(a, b); if (m > -12 && m < 12) continue; cay.push([a, b, h, i]); }
      cay.sort((p, q) => p[1] - q[1]).forEach(([a, b, h, i]) => { const l = V.kep(0.3 + (no(a - 3, b) - no(a + 3, b)) * 0.05), m = V.kep((rung0 + 80 - b) / 260); V.thong(x, a, b, h, V.tr(dem ? "#0C2C2B" : "#1A4634", dem ? "#5F8890" : "#CDBE90", m * 0.35), V.tr(dem ? "#2A5A50" : "#6E9A40", dem ? "#B79C8C" : "#FFE39A", l * 0.55 + m * 0.2), i); });
      /* đá kê, bậc và cọc dọc lối */
      const rb = V.rd(31); DD.forEach((p, i) => { const q = DD[Math.min(DD.length - 1, i + 1)], k = p[2], doc2 = Math.abs(q[1] - p[1]) / (Math.abs(q[0] - p[0]) + 0.01); if (i % 4 === 0) { x.strokeStyle = V.mo(M.duongT, 0.38); x.lineWidth = 1.3 * k; x.beginPath(); x.moveTo(p[0] - 2 * k, p[1] - 6 * k); x.quadraticCurveTo(p[0] + 2.4 * k, p[1] - 1 * k, p[0] + 1 * k, p[1] + 5 * k); x.stroke(); x.strokeStyle = V.mo(M.duongS, 0.4); x.beginPath(); x.moveTo(p[0] - 0.4 * k, p[1] - 6 * k); x.quadraticCurveTo(p[0] + 4 * k, p[1] - 1 * k, p[0] + 2.6 * k, p[1] + 5 * k); x.stroke(); } if (i % 3 === 0) for (const s of [-1, 1]) if (rb() < 0.5) { const a = p[0] + (rb() - 0.5) * 8, b = p[1] + (s < 0 ? -8 - rb() * 4 : 8 + rb() * 3) * k, q2 = (1.8 + rb() * 3.2) * k; x.fillStyle = V.tr(M.duongT, M.duongS, 0.2 + rb() * 0.35); x.beginPath(); x.ellipse(a, b, q2 * 1.3, q2, 0, 0, TAU); x.fill(); x.fillStyle = V.mo(M.duongS, 0.65); x.beginPath(); x.ellipse(a + q2 * 0.25, b - q2 * 0.35, q2 * 0.75, q2 * 0.4, 0, 0, TAU); x.fill(); } });
      { // thác
        const [tx, y0, y1, w] = doc ? [566, 932, 1078, 13] : [902, 434, 618, 12], g = V.pho(K, tx - 60, y0 - 6, 120, y1 - y0 + 26, (a, b, o) => { const t = (b - y0) / (y1 - y0), lx = a - tx - 10 * Math.sin(t * 3 + 0.6) + 5 * Math.sin(t * 11), ww = w * (0.5 + 0.55 * t) + 2.5 * V.n2(a * 0.2, b * 0.05), d = Math.abs(lx) / ww, n = V.fbm(a * 0.22, b * 0.018 - 3, 3), c = V.lin(V.tr(dem ? "#5F8792" : "#8FC0C9", dem ? "#F1D7C6" : "#FFFFFF", V.kep(0.55 + n * 0.9))); o[0] = c[0]; o[1] = c[1]; o[2] = c[2]; const bui = V.muot(0.86, 1, t) * V.muot(3.2, 0.4, Math.abs(lx) / (w * 1.4)) * (1 - V.muot(1.02, 1.1, t)); o[3] = Math.max(V.muot(1.08, 0.72, d) * V.muot(0, 0.05, t) * (1 - V.muot(0.98, 1.02, t)) * 0.95, bui * 0.7); }); x.drawImage(g, tx - 60, y0 - 6, 120, y1 - y0 + 26);
      }
      for (let i = 0; i < DEN; i++) { const [a, b, k] = cho((i + 0.5) / DEN); coc(x, a, b + 9 * k, 25 * k, 2.4 * k, V.tr(M.go, "#000000", 0.4), M.goS); x.fillStyle = M.go; x.fillRect(a - 4 * k, b - 17 * k, 8 * k, 1.8 * k); x.fillStyle = dem ? "#FFC25E" : "#F3D9A0"; x.fillRect(a - 2.8 * k, b - 25 * k, 5.6 * k, 8 * k); x.strokeStyle = V.tr(M.go, "#000000", 0.3); x.lineWidth = 0.9 * k; x.strokeRect(a - 2.8 * k, b - 25 * k, 5.6 * k, 8 * k); x.fillStyle = M.go; x.beginPath(); x.moveTo(a - 4.6 * k, b - 24.6 * k); x.lineTo(a, b - 28.6 * k); x.lineTo(a + 4.6 * k, b - 24.6 * k); x.fill(); }
      const [t1, t2, t3, t4] = trai;
      { // cổng bản: hai trụ gỗ, xà kép đan chéo, mái tranh nhỏ, phên hai bên
        const [a, b] = ds[0][0], g = M.go, gs = M.goS, gt = V.tr(g, "#000000", 0.42); x.save(); x.translate(a - 4, b + 3);
        for (const s2 of [-1, 1]) { x.fillStyle = gt; for (let i = 0; i < 5; i++) x.fillRect(s2 * (56 + i * 9) - 1.6, -26 - (i % 2) * 4, 3.2, 30); x.fillStyle = g; x.fillRect(s2 > 0 ? 50 : -96, -20, 46, 2.6); x.fillRect(s2 > 0 ? 50 : -96, -9, 46, 2.6); }
        for (const q of [-44, 44]) { x.fillStyle = V.lg(x, q - 6, 0, q + 6, 0, [[0, gt], [0.55, g], [1, gs]]); x.fillRect(q - 5.5, -92, 11, 96); }
        x.fillStyle = V.lg(x, 0, -92, 0, -66, [[0, gs], [0.2, g], [1, gt]]); x.fillRect(-58, -91, 116, 6); x.fillRect(-52, -70, 104, 5); x.strokeStyle = g; x.lineWidth = 2.4; x.beginPath(); for (let i = -5; i < 5; i++) { x.moveTo(i * 8.8, -85); x.lineTo(i * 8.8 + 8.8, -70); x.moveTo(i * 8.8 + 8.8, -85); x.lineTo(i * 8.8, -70); } x.stroke();
        const mm = V.tuyen([[-66, -88], [-50, -101], [-40, -112], [40, -112], [50, -101], [66, -88], [40, -91], [0, -92], [-40, -91]], true); x.fillStyle = V.lg(x, -66, 0, 66, 0, [[0, M.maiT], [0.5, M.mai], [1, M.maiS]]); x.fill(mm); x.save(); x.clip(mm); const rm = V.rd(6); for (let i = 0; i < 90; i++) { const u = -66 + rm() * 132, v = -112 + rm() * 22; x.strokeStyle = V.mo(rm() < 0.5 ? M.maiT : M.maiS, 0.55); x.lineWidth = 1; x.beginPath(); x.moveTo(u, v); x.lineTo(u * 1.05, v + 7); x.stroke(); } x.restore(); x.strokeStyle = M.maiS; x.lineWidth = 2.4; x.beginPath(); x.moveTo(-42, -112); x.lineTo(42, -112); x.moveTo(-40, -111); x.lineTo(-47, -120); x.moveTo(40, -111); x.lineTo(47, -120); x.stroke(); x.restore();
      }
      if (doc) { nhaSan(x, t1[0] - 96, t1[1] - 14, 0.98, M, dem); lan(x, t2[0] - 92, t2[1] - 14, 0.94, M, dem); leu(x, t3[0] - 100, t3[1] - 8, 0.92, "#C4562F", "#FFB070", dem); leu(x, t3[0] - 40, t3[1] - 15, 0.7, "#2F7F86", "#9FE0D2", dem); }
      else { nhaSan(x, t1[0] + 98, t1[1] - 11, 1.06, M, dem); nhaSan(x, t1[0] + 232, t1[1] + 24, 0.84, M, dem); lan(x, t2[0] - 104, t2[1] - 12, 1.02, M, dem); leu(x, t3[0] + 76, t3[1] - 9, 0.92, "#C4562F", "#FFB070", dem); leu(x, t3[0] + 146, t3[1] - 3, 0.74, "#2F7F86", "#9FE0D2", dem); }
      // mốc đỉnh: chóp ba cạnh trên bệ đá, cột cờ
      { const a = t4[0] + (doc ? 36 : 34), b = t4[1] - 5; x.fillStyle = V.tr(M.duongT, "#8FA0A0", 0.5); x.fillRect(a - 17, b - 6, 34, 8); x.fillStyle = V.lg(x, a - 13, 0, a + 13, 0, [[0, "#6D7F88"], [0.5, "#DDE6E4"], [0.52, "#93A3A8"], [1, "#C9D4D3"]]); x.beginPath(); x.moveTo(a, b - 30); x.lineTo(a - 13, b - 6); x.lineTo(a + 13, b - 6); x.fill(); coc(x, t4[0] - (doc ? 36 : 34), t4[1] - 4, 88, 3, "#6B5B50", "#F3DDB8"); }
      V.but(lop, 4, 6);
      /* phần nét sau lọc: sao, đèn */
      x.save();
      if (dem) {
        const q = V.rd(5); for (let i = 0; i < 330; i++) { const a = q() * W, b = Math.pow(q(), 1.35) * cv * 0.62, s = 0.5 + q() * q() * 1.5; if (b > dinh(a) - 6) continue; x.fillStyle = V.mo(q() < 0.3 ? "#FFE2B8" : "#DDF1F5", 0.3 + q() * 0.7); x.beginPath(); x.arc(a, b, s, 0, TAU); x.fill(); }
        const nha = doc ? [[t1[0] - 96, t1[1] - 58, 130], [t2[0] - 92, t2[1] - 34, 100], [t3[0] - 100, t3[1] - 24, 80], [t3[0] - 40, t3[1] - 26, 56]] : [[t1[0] + 98, t1[1] - 60, 160], [t1[0] + 232, t1[1] - 16, 120], [t2[0] - 104, t2[1] - 34, 130], [t3[0] + 76, t3[1] - 26, 90], [t3[0] + 146, t3[1] - 16, 66]]; nha.forEach(([a, b, s]) => V.quang(x, a, b, s, "#FFA53E", 0.55));
      }
      x.restore();
      ra[ten] = { c: lop, q: 0.6 };
    }
    if (!doc) {
      if (!K.muc || K.muc.includes("m1")) ra.m1 = { c: V.dam({ s: 0.62 }, 1100, 210, { seed: 3, f: 0.0085, nen: 0.6 }), q: 0.6 };
      if (!K.muc || K.muc.includes("m2")) ra.m2 = { c: V.dam({ s: 0.62 }, 760, 150, { seed: 8, f: 0.0105, nen: 0.62 }), q: 0.6 };
      if (!K.muc || K.muc.includes("t1")) ra.t1 = { c: doQuyen({ W: 520, H: 400, s: 0.95 }), q: 0.72 };
    }
    return ra;
  };
  // cành đỗ quyên tiền cảnh: gốc ở góc trên trái, hoa đỏ rủ xuống
  function doQuyen(K) {
    const c = V.lop(K), x = c.x, r = V.rd(21), canh = [[[-20, 30], [110, 70], [230, 92], [350, 150]], [[-20, 10], [80, 26], [200, 24], [318, 52], [430, 60]], [[-20, 90], [60, 140], [120, 210], [150, 300]], [[110, 70], [170, 130], [240, 190], [286, 262]]];
    canh.forEach((P, i) => { V.ong(x, P, 9 - i, 1.6, "#3A2A26"); V.ong(x, P.map(([a, b]) => [a + 1, b - 2]), 4 - i * 0.5, 0.6, "#8A5E46"); });
    const la = (X, Y, g, l, t) => { x.save(); x.translate(X, Y); x.rotate(g); x.fillStyle = V.lg(x, 0, -l * 0.2, 0, l * 0.2, [[0, V.tr("#4E8A4C", "#C9C46A", t)], [0.5, V.tr("#1F5138", "#4E8A4C", t)], [1, "#123527"]]); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(l * 0.45, -l * 0.27, l, 0); x.quadraticCurveTo(l * 0.45, l * 0.27, 0, 0); x.fill(); x.strokeStyle = V.mo("#D8D88C", 0.35); x.lineWidth = 1; x.beginPath(); x.moveTo(l * 0.06, 0); x.lineTo(l * 0.9, 0); x.stroke(); x.restore(); };
    const hoa = (X, Y, s, g) => { x.save(); x.translate(X, Y); x.rotate(g); x.scale(s, s); for (let i = 0; i < 5; i++) { x.save(); x.rotate((i / 5) * TAU); x.fillStyle = V.rg(x, 3, 0, 22, [[0, "#8E1530"], [0.4, "#D9323F"], [1, "#FF8168"]]); x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(4, -13, 17, -15, 21, -5); x.quadraticCurveTo(24, 1, 20, 6); x.bezierCurveTo(16, 14, 5, 12, 0, 0); x.fill(); x.strokeStyle = V.mo("#FFC0A0", 0.5); x.lineWidth = 0.8; x.beginPath(); x.moveTo(4, 0); x.lineTo(17, 0); x.stroke(); x.restore(); } x.strokeStyle = "#FFD9B0"; x.lineWidth = 0.9; for (let i = 0; i < 6; i++) { const a = -0.8 + i * 0.32; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(Math.cos(a) * 9, Math.sin(a) * 9 - 3, Math.cos(a) * 15, Math.sin(a) * 15 - 5); x.stroke(); x.fillStyle = "#FFE9A8"; x.beginPath(); x.arc(Math.cos(a) * 15, Math.sin(a) * 15 - 5, 1.4, 0, TAU); x.fill(); } x.restore(); };
    const cum = [[346, 150, 1.15], [428, 62, 1], [150, 296, 1.1], [286, 262, 1.05], [226, 92, 0.9], [120, 208, 0.85], [312, 50, 0.85], [60, 40, 1], [180, 140, 0.8]];
    cum.forEach(([X, Y, s], j) => { for (let i = 0; i < 11; i++) { const g = r() * TAU; la(X + Math.cos(g) * 6, Y + Math.sin(g) * 6, g, (44 + r() * 22) * s, r()); } if (j < 7) for (let i = 0; i < 7; i++) { const g = r() * TAU, d = i ? 15 + r() * 9 : 0; hoa(X + Math.cos(g) * d * s, Y + Math.sin(g) * d * s, (0.62 + r() * 0.3) * s, r() * TAU); } });
    for (let i = 0; i < 26; i++) { const P = canh[i % 4], q = V.noi(P)(0.1 + r() * 0.8); la(q[0], q[1], r() * TAU, 34 + r() * 18, r()); }
    V.vien(c, 1.4, -1.6, "#FFE3B0", 0.5, 0.5); return c;
  }
  CANH.hoanglien.duong = D;
})();
