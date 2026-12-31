/* 360° Arena – Sân chơi: ĐUA THUYỀN RỒNG, phần vẽ (L360.San.duaVe): khúc sông chiều hội, thuyền đầu rồng, tay chèo.
   Mọi hình vẽ bằng mã. Thuyền dựng sẵn một lần cho mỗi đội rồi dán lại nên sáu thuyền vẫn nhẹ. */
(function () {
  const San = window.L360.San, V = San.V, C = V.C, S = V.S, { kep } = San, TAU = 6.28318, P2 = (d) => new Path2D(d), R = (San.duaVe = {});
  const { lg } = C, pha = V.pha, VANG = "#F6C65A";

  /* ================= SÔNG ================= nền xa dựng một lần: trời, mặt trời, mây, núi, bờ bên kia có đình, cau, cờ hội. y: mép nước */
  R.NUOC = 352;
  const may = (x, X, Y, k, c, a) => { x.save(); x.translate(X, Y); x.scale(k, k); x.globalAlpha = a; x.fillStyle = c; x.beginPath(); x.moveTo(-120, 14); x.quadraticCurveTo(-124, -4, -96, -5); x.quadraticCurveTo(-88, -30, -56, -24); x.quadraticCurveTo(-34, -50, 2, -32); x.quadraticCurveTo(34, -46, 52, -18); x.quadraticCurveTo(84, -28, 94, -4); x.quadraticCurveTo(124, -4, 120, 14); x.closePath(); x.fill(); x.strokeStyle = "#FFF1DC"; x.globalAlpha = a * 0.7; x.lineWidth = 3; x.lineCap = "round"; [[-52, -4, 13], [6, -8, 15], [58, -2, 11]].forEach(([p, q, r]) => { x.beginPath(); x.arc(p, q, r, 2.9, 7.6); x.stroke(); }); x.restore(); };
  R.nenXa = (W, k) => {
    const c = V.mk(W * k, R.NUOC * k), x = c.getContext("2d"), Y = R.NUOC; x.scale(k, k);
    x.fillStyle = lg(x, 0, 0, 0, Y, [[0, "#2B3278"], [0.34, "#7A4F95"], [0.66, "#E27F74"], [0.9, "#FFC48A"], [1, "#FFDDA6"]]); x.fillRect(0, 0, W, Y);
    const X = W * 0.7; S.den(x, X, Y * 0.62, 460, "#FFC98A", 0.42); S.den(x, X, Y * 0.62, 170, "#FFE9B8", 0.4); x.fillStyle = "#FFF6DE"; x.beginPath(); x.arc(X, Y * 0.62, 62, 0, TAU); x.fill();
    [[0.1, 0.26, 1, "#A56AA0", 0.55], [0.33, 0.15, 0.72, "#8A5E9C", 0.5], [0.54, 0.34, 0.86, "#F3A58A", 0.6], [0.9, 0.22, 1.1, "#C9789A", 0.55]].forEach(([a, b, s, m, o]) => may(x, W * a, Y * b, s, m, o));
    return c;
  };
  // Dải núi lặp được theo chiều ngang
  R.nui = (k) => {
    const L = 1800, H = 190, c = V.mk(L * k, H * k), x = c.getContext("2d"); x.scale(k, k);
    [["#B67A9C", "#E9A08E", 0.16, 84, 1], ["#7E5D92", "#C98192", 0.42, 78, 2]].forEach(([a, b, y0, amp, s]) => { const y = (X) => H * y0 + amp * (0.5 - 0.32 * Math.sin((X / L) * TAU * (2 + s) + s) - 0.18 * Math.sin((X / L) * TAU * (5 + s * 2) + s * 2)); x.fillStyle = lg(x, 0, 0, 0, H, [[0, a], [1, b]]); x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= L; i += 10) x.lineTo(i, y(i)); x.lineTo(L, H); x.fill(); });
    return { c, L, H };
  };
  // Bờ bên kia: rặng tre, cau, đình làng sáng đèn, cờ hội. Lặp được
  R.bo = (k) => {
    const L = 2200, H = 170, c = V.mk(L * k, H * k), x = c.getContext("2d"), rd = C.rd(12); x.scale(k, k);
    x.fillStyle = "#3C3560"; x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= L; i += 8) x.lineTo(i, H - 34 - 12 * Math.sin((i / L) * TAU * 6) - 7 * Math.sin((i / L) * TAU * 23)); x.lineTo(L, H); x.fill();
    for (let i = 0; i < 74; i++) { const X = rd() * L, r = 15 + rd() * 24; x.fillStyle = pha("#3C3560", "#2A2B55", rd()); [0, L, -L].forEach((d) => { x.beginPath(); x.ellipse(X + d, H - 34 - rd() * 16, r, r * 0.86, 0, 0, TAU); x.fill(); }); }
    [[330, 1], [1240, 0.82], [1900, 1.06]].forEach(([X, s]) => { x.save(); x.translate(X, H - 20); x.scale(s, s); x.fillStyle = "#2A2450"; x.fillRect(-74, -44, 148, 44); [-46, -16, 16, 46].forEach((q) => { S.den(x, q, -20, 34, "#FFB45A", 0.55); x.fillStyle = "#FFD58A"; x.fillRect(q - 9, -32, 18, 28); x.fillStyle = "#6A3A3A"; x.fillRect(q - 1.5, -32, 3, 28); }); x.translate(0, -84); C.mai(x, 176, 40, "#8E3E4C", "#F0B36A"); x.restore(); });
    [130, 520, 700, 960, 1010, 1480, 1560, 2080].forEach((X, i) => C.cau(x, X, H - 26, 96 + (i % 3) * 16, "#26224A", i % 2 ? 0.06 : -0.06));
    return { c, L, H };
  };
  const lap = (x, o, cuon, Y, W) => { let X = -((cuon % o.L) + o.L) % o.L; for (; X < W; X += o.L) x.drawImage(o.c, X, Y, o.L, o.H); };
  R.xa = (x, N, cuon, W) => { x.drawImage(N.xa, 0, 0, W, R.NUOC); lap(x, N.nui, cuon * 0.05, R.NUOC - 172, W); lap(x, N.bo, cuon * 0.16, R.NUOC - 146, W); };
  // Mặt nước: màu sâu dần, vệt sáng trôi ngược chiều thuyền, ánh mặt trời lấp lánh
  const VET = (() => { const rd = C.rd(77); return Array.from({ length: 92 }, () => ({ x: rd(), y: rd(), l: 0.4 + rd(), a: 0.3 + rd() * 0.7, p: rd() * 6 })); })();
  R.nuoc = (x, W, H, cuon, t, toc = 0) => {
    const Y = R.NUOC, h = H - Y;
    x.fillStyle = lg(x, 0, Y, 0, H, [[0, "#F0A587"], [0.07, "#A56F93"], [0.28, "#4A5796"], [0.62, "#24427C"], [1, "#122A58"]]); x.fillRect(0, Y, W, h);
    x.fillStyle = "rgba(38,30,72,.5)"; x.fillRect(0, Y, W, 5);
    x.lineCap = "round";
    for (const v of VET) { const p = v.y * v.y * 0.92 + 0.03, y = Y + p * h, l = (36 + v.l * 92) * (0.4 + p) * (1 + toc * 1.6), Q = W + 420, X = (((v.x * Q - cuon * (0.35 + p * 0.75)) % Q) + Q) % Q - 210; x.strokeStyle = p < 0.3 ? "#FFD9B0" : "#A9CDF5"; x.globalAlpha = (0.1 + 0.2 * v.a) * (0.72 + 0.28 * Math.sin(t * 1.7 + v.p)); x.lineWidth = 1.4 + p * 4.4; x.beginPath(); x.moveTo(X - l, y); x.quadraticCurveTo(X, y - 2 - p * 5, X + l, y); x.stroke(); }
    const X = W * 0.7; x.strokeStyle = "#FFEFC6"; for (let i = 0; i < 22; i++) { const p = i / 22, y = Y + 5 + p * p * h * 0.62, l = (26 + p * 78) * (0.55 + 0.45 * Math.sin(t * 2.3 + i * 1.9)); x.globalAlpha = 0.5 * (1 - p) + 0.05; x.lineWidth = 2 + p * 4; x.beginPath(); x.moveTo(X - l + Math.sin(t + i) * 10, y); x.lineTo(X + l + Math.sin(t + i) * 10, y); x.stroke(); }
    x.globalAlpha = 1;
  };

  /* ================= THUYỀN ================= gốc (0, 0) ở mặt nước, giữa thuyền; mũi bên phải. d: đội; L: chiều dài thân; dựng ở cỡ s điểm ảnh cho một đơn vị */
  const dauRong = (x, d) => { // gốc ở gáy, nhìn sang phải
    const m = d.m, s = d.s, toi = pha(m, "#1A0612", 0.45);
    // bờm lửa
    [["M-4,-10 C-34,-22 -46,-48 -74,-50 C-58,-38 -60,-28 -50,-20 C-66,-22 -76,-16 -88,-4 C-66,-8 -52,2 -34,6 C-46,12 -50,22 -54,36 C-36,22 -18,20 -2,16 Z", VANG], ["M-2,-8 C-24,-16 -36,-34 -56,-38 C-44,-26 -44,-20 -38,-13 C-52,-13 -58,-8 -66,-2 C-48,-3 -36,4 -22,7 C-32,12 -36,18 -38,28 C-24,18 -12,16 0,13 Z", "#F08B3A"]].forEach(([p, c]) => { x.fillStyle = c; x.fill(P2(p)); });
    // sừng
    x.fillStyle = lg(x, -30, -90, 10, -40, [[0, "#FFF3D2"], [1, "#C98F3E"]]); x.fill(P2("M14,-42 C0,-56 -20,-54 -40,-66 C-26,-70 6,-70 26,-48 Z")); x.fill(P2("M-14,-57 C-24,-54 -32,-48 -44,-50 C-36,-60 -24,-64 -12,-63 Z"));
    // hàm dưới
    x.fillStyle = lg(x, 0, -10, 0, 26, [[0, m], [1, toi]]); x.fill(P2("M-14,16 C4,26 34,24 58,8 C62,4 58,-2 52,-1 C40,6 26,4 16,-4 L-14,-8 Z"));
    x.fillStyle = "#7E1626"; x.fill(P2("M12,-10 L62,-16 C56,-4 40,4 22,1 Z")); x.fillStyle = "#F2697A"; x.fill(P2("M22,-3 C34,-9 46,-8 54,-5 C46,1 34,3 22,-3 Z"));
    x.fillStyle = "#FFF8E6"; [[52, 0], [44, 3], [36, 4]].forEach(([a, b]) => x.fill(P2(`M${a - 3},${b + 1} L${a},${b - 8} L${a + 3},${b}Z`)));
    // hộp sọ, mõm
    x.fillStyle = lg(x, 0, -50, 0, 2, [[0, pha(m, s, 0.75)], [0.5, m], [1, toi]]); x.fill(P2("M-16,12 C-22,-12 -16,-38 6,-46 C22,-52 32,-42 38,-36 C48,-42 62,-42 72,-32 C80,-24 76,-14 68,-13 C52,-11 40,-10 28,-9 C20,-8 14,-2 12,10 Z"));
    x.fillStyle = "#FFF8E6"; [[64, -14], [55, -13], [46, -12], [37, -11]].forEach(([a, b]) => x.fill(P2(`M${a - 3.500},${b} L${a - 0.500},${b + 9} L${a + 3},${b}Z`)));
    x.fillStyle = toi; x.beginPath(); x.ellipse(66, -29, 4, 3, 0.4, 0, TAU); x.fill();
    // mắt, chân mày
    x.fillStyle = "#FFFFFF"; x.beginPath(); x.ellipse(21, -31, 9.5, 8.5, 0, 0, TAU); x.fill(); x.fillStyle = "#1B0D16"; x.beginPath(); x.arc(24, -30, 4.6, 0, TAU); x.fill(); x.fillStyle = "#FFF"; x.beginPath(); x.arc(25.6, -32, 1.6, 0, TAU); x.fill();
    x.fillStyle = VANG; x.fill(P2("M4,-38 C10,-50 26,-52 38,-40 C28,-43 16,-42 4,-38 Z")); x.fill(P2("M-14,2 C-6,8 2,18 0,34 C-6,26 -14,24 -24,26 C-18,18 -18,10 -14,2 Z"));
    x.strokeStyle = VANG; x.lineWidth = 2.4; x.lineCap = "round"; x.stroke(P2("M70,-22 C86,-16 92,-2 84,10 C82,14 76,14 76,9"));
  };
  R.dung = (d, L, s) => {
    const a = L / 2, tr = 128, ph = 124, tn = 132, w = L + tr + ph, h = tn + 34, c = V.mk(w * s, h * s), x = c.getContext("2d"), ox = a + tr, oy = tn, m = d.m, toi = pha(m, "#160410", 0.55), sang = pha(m, d.s, 0.7);
    x.scale(s, s); x.translate(ox, oy);
    // đuôi
    x.save(); x.translate(-a - 6, -34); x.scale(1, 0.9); x.fillStyle = VANG; x.fill(P2("M10,14 C-22,10 -46,-8 -52,-36 C-60,-30 -74,-30 -86,-38 C-78,-46 -76,-54 -80,-66 C-66,-60 -58,-62 -50,-72 C-46,-60 -36,-56 -24,-58 C-34,-48 -34,-40 -30,-30 C-24,-14 -8,-8 14,-10 Z")); x.fillStyle = m; x.fill(P2("M14,16 C-18,10 -38,-10 -44,-38 C-34,-34 -30,-28 -26,-20 C-18,-6 -4,-2 18,-6 Z")); x.restore();
    // thân
    const than = P2(`M${-a - 10},-50 C${-a + 14},-30 ${-a + 40},-27 ${-a + 74},-26 L${a - 74},-26 C${a - 36},-27 ${a - 8},-32 ${a + 14},-54 L${a + 44},-46 C${a + 30},-14 ${a - 6},10 ${a - 60},15 L${-a + 60},15 C${-a + 14},12 ${-a - 6},-14 ${-a - 10},-50 Z`);
    x.fillStyle = lg(x, 0, -60, 0, 16, [[0, sang], [0.42, m], [0.78, pha(m, toi, 0.5)], [1, toi]]); x.fill(than);
    x.save(); x.clip(than);
    x.strokeStyle = pha(m, "#FFF1D0", 0.42); x.globalAlpha = 0.6; x.lineWidth = 2; for (let j = 0; j < 2; j++) for (let i = -a - 20; i < a + 60; i += 19) { x.beginPath(); x.arc(i + (j % 2) * 9.5, -10 + j * 10, 9.6, 0.1, 3.04); x.stroke(); }
    x.globalAlpha = 1; x.fillStyle = VANG; x.fillRect(-a - 20, -27, L + 80, 5); x.fillStyle = "#FFF0C2"; x.fillRect(-a - 20, -27, L + 80, 1.6);
    x.fillStyle = "rgba(255,255,255,.88)"; x.beginPath(); x.moveTo(-a - 20, 20); for (let i = -a - 20; i < a + 70; i += 30) { x.quadraticCurveTo(i + 9, 2, i + 20, 9); x.quadraticCurveTo(i + 25, 13, i + 30, 10); } x.lineTo(a + 70, 20); x.fill();
    x.restore();
    // cổ, đầu
    x.fillStyle = lg(x, a, -100, a + 40, -40, [[0, sang], [1, m]]); x.fill(P2(`M${a + 2},-40 C${a + 10},-50 ${a + 10},-60 ${a + 22},-70 L${a + 54},-58 C${a + 48},-50 ${a + 48},-46 ${a + 42},-38 Z`)); x.fillStyle = "#FFE9B0"; for (let i = 0; i < 2; i++) x.fill(P2(`M${a + 44 + i * 1.500},${-42 - i * 9} l9,-2 l-3,-7 l-6,1 Z`));
    x.save(); x.translate(a + 40, -64); x.scale(0.9, 0.9); dauRong(x, d); x.restore();
    const k = S.vien(c, Object.assign({}, S.KIEU.hoang, { x: 0.5, y: -0.86, toiMo: 0.14, day: 0.010, mo: 0.8 }));
    return { c: k, w, h, ox, oy };
  };
  // Một tay chèo: pha 0…1. Trả về đầu mái chèo để vẽ bọt nước
  R.cheo = (x, X, Y, pha_, dai, mau) => {
    const v = Math.sin(pha_ * TAU), g = 0.42 - v * 0.62, nang = Math.max(0, Math.cos(pha_ * TAU)) * 9, c = Math.cos(g), s = Math.sin(g), x0 = X + s * 16, y0 = Y - 18 - nang, x1 = X - s * dai, y1 = Y - 18 - nang + c * dai;
    x.strokeStyle = "#5E3812"; x.lineWidth = 5; x.lineCap = "round"; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke(); x.strokeStyle = "#E0B26A"; x.lineWidth = 2.6; x.stroke();
    x.save(); x.translate(x1, y1); x.rotate(g); x.fillStyle = mau; x.beginPath(); x.ellipse(0, 7, 6, 13, 0, 0, TAU); x.fill(); x.strokeStyle = "rgba(255,244,214,.85)"; x.lineWidth = 1.8; x.stroke(); x.restore();
    return [x1, y1 + 8, Math.cos(pha_ * TAU) < 0]; // true: mái chèo đang trong nước
  };
  // Cổng đích: hai cột tre, dải lụa, đèn lồng. X: chỗ vạch đích; vẽ ở bờ trên và bờ dưới
  R.dich = (x, X, H, t) => {
    x.save(); x.translate(X, R.NUOC - 22); x.scale(0.86, 0.86); C.can(x, 0, 0, -176, 9); C.co(x, -4, -170, 118, 74, t, "#D8352B", { hieu: "sao", vien: VANG, dv: -1 }); x.restore();
    x.save(); x.globalAlpha = 0.9; for (let y = R.NUOC + 6, i = 0; y < H; y += 26, i++) { x.fillStyle = i % 2 ? "#FFFFFF" : "#D8352B"; x.beginPath(); x.ellipse(X + Math.sin(t * 2.4 + i) * 2, y + Math.sin(t * 3 + i * 0.8) * 2, 8, 7, 0, 0, TAU); x.fill(); } x.restore();
  };
})();
