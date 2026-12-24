/* Ảnh bìa các chế độ và trò chơi của 360° Arena: ghép từ cảnh phẳng, đạo cụ và nhân vật của dự án. Khung 1040×760, chừa phần trên cho tên trò chơi. Xuất bằng xuatbia.py. */
(function () {
  const CH = L360.CHOI, V = L360.VE2, W = 1040, H = 760;
  const cv = document.createElement("canvas"), x = cv.getContext("2d");
  cv.id = "bia";
  document.body.append(cv);
  const DO = (k) => CH.anh(`assets/arena/${k}.svg`);
  const svg = async (s) => { const i = new Image(); i.src = URL.createObjectURL(new Blob([s], { type: "image/svg+xml" })); await i.decode(); return i; };
  const canh = async (k, hy) => { const im = await svg(CANHP(k, W, 640, { chi: 1, ty: 1 })); x.drawImage(im, 0, hy - 640, W, 640); };
  const phu = (c, a = 0.6, d = 0.5) => { const g = x.createLinearGradient(0, 0, 0, H * d); g.addColorStop(0, c + Math.round(a * 255).toString(16).padStart(2, "0")); g.addColorStop(1, c + "00"); x.fillStyle = g; x.fillRect(0, 0, W, H * d); };
  const hinh = async (ten, X, Y, k, o, ...a) => CH.ve(x, await CH.hinh(ten, a, 2), X, Y, k, o);
  // Nhân vật: c đồ đang mặc, cao h điểm ảnh, dáng f(rối)
  const nv = async (c, X, Y, h, f, o = {}) => { const n = await CH.nhan(c, 1, { lung: o.lung || 0, ne: o.ne == null ? "vui" : o.ne }); n.dung(0.6); f && f(n); if (o.bong !== 0) CH.bong(x, X, Y, h * 0.23, h * 0.055, 0.26); x.save(); x.translate(X, Y - (o.y || 0)); if (o.lat) x.scale(-1, 1); n.ve(x, 0, 0, h, { r: o.r || 0 }); x.restore(); };
  const da = (l, c) => { x.fillStyle = c; x.beginPath(); l.forEach(([a, b], i) => x[i ? "lineTo" : "moveTo"](a, b)); x.closePath(); x.fill(); };
  const anh = async (k, X, Y, w, r = 0) => { const i = await DO(k), h = (w * i.height) / i.width; x.save(); x.translate(X, Y); x.rotate(r); x.drawImage(i, -w / 2, -h, w, h); x.restore(); };
  const giay = (n, y1, s = 3) => { const R = CH.xx(s), m = ["#FFC93C", "#F2545B", "#46B8F2", "#2BB673", "#FF8AB5", "#FFFFFF"]; for (let i = 0; i < n; i++) { x.save(); x.translate(R() * W, R() * y1); x.rotate(R() * 6.28); x.fillStyle = m[i % 6]; const w = 9 + R() * 10; x.fillRect(-w / 2, -w / 4, w, w / 2); x.restore(); } };
  const sang = (X, Y, r, c) => { const g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, c); g.addColorStop(1, c.slice(0, 7) + "00"); x.fillStyle = g; x.fillRect(X - r, Y - r, r * 2, r * 2); };
  const tia = (X, Y, c, n = 14) => { x.fillStyle = c; for (let i = 0; i < n; i++) { const a = (i / n) * 6.283, b = a + 3.1416 / n; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.cos(a) * 1400, Y + Math.sin(a) * 1400); x.lineTo(X + Math.cos(b) * 1400, Y + Math.sin(b) * 1400); x.fill(); } };
  // Bộ nhân vật dùng cho bìa
  const N = { lan: { toc: 3, mautoc: 0, ao: 2, mauao: 3 }, minh: { toc: 0, ao: 0, mauao: 1, da: 1 }, bao: { toc: 17, mautoc: 1, ao: 18, mauao: 4, da: 3 }, hoa: { toc: 7, ao: 4, mauao: 5, mu: 4 }, mong: { toc: 4, ao: 23, mu: 24, da: 2 }, ho: { loai: 8, ao: 12 }, meo: { loai: 1, ao: 2, mauao: 1 }, truc: { loai: 2, ao: 0, mauao: 2 }, cao: { loai: 6, ao: 18, mauao: 2 }, viet: { toc: 8, ao: 12, da: 1 }, trau: { loai: 11, ao: 4, mauao: 3 }, rong: { loai: 10, ao: 0, mauao: 4 }, bob: { toc: 2, mautoc: 2, ao: 0, mauao: 9, da: 0 }, xoan: { toc: 6, mautoc: 1, ao: 2, mauao: 4, da: 4 } };
  const B = {
    async dua() {
      await canh("fpt", 330); phu("#0B4FB8", 0.62);
      x.fillStyle = "#6CCB6E"; x.fillRect(0, 328, W, H);
      const Y = (d) => 330 + 1500 / d, X = (a, d) => W / 2 + (a * 1500) / d;
      for (let i = 0; i < 26; i++) { const d0 = 3.2 * Math.pow(1.13, i), d1 = d0 * 1.13 + 0.02, q = (a, b, c) => da([[X(a, d1), Y(d1)], [X(b, d1), Y(d1)], [X(b, d0), Y(d0)], [X(a, d0), Y(d0)]], c); if (i % 2) da([[0, Y(d1)], [W, Y(d1)], [W, Y(d0)], [0, Y(d0)]], "#62C065"); q(-1.62, 1.62, i % 2 ? "#F2545B" : "#FFFFFF"); q(-1.5, 1.5, i % 2 ? "#F6A36C" : "#F09961"); if (i % 3) [-0.5, 0.5].forEach((k) => q(k - 0.025, k + 0.025, "#FFFFFF")); }
      for (const [a, d, k, z] of [["v_cay", 15, -2.5, 1], ["v_co3", 12, 2.5, 1], ["v_cay", 9, 2.9, 1], ["v_co3", 8, -2.6, 1], ["v_cay", 6, -3, 1.05]]) await hinh(a, X(k, d), Y(d), (1500 / d / 100) * 0.42 * z);
      await hinh("rao", X(0.98, 7.5), Y(7.5), 0.9, {}, "#2F7DE1"); await hinh("sach", X(-0.98, 9), Y(9), 0.72, {}, 1);
      await nv(N.meo, 268, 640, 292, (n) => n.chay(4.4, 1.1)); await nv(N.lan, 800, 652, 300, (n) => n.chay(1.2, 1.1)); await nv(N.minh, 528, 724, 372, (n) => n.chay(4.9, 1.15));
      for (const [a, b, r] of [[120, 560, 58], [930, 470, 48], [664, 474, 44]]) await hinh("xu", a, b, r / 50, { sx: 0.82 });
    },
    async trum() {
      await canh("trungthu", 400); phu("#1B0F55", 0.7);
      x.fillStyle = "#2F5F70"; x.fillRect(0, 398, W, H); x.fillStyle = "#1F2A5E"; x.beginPath(); x.ellipse(W / 2, 612, 600, 176, 0, 0, 7); x.fill(); x.fillStyle = "#FFE3A0"; x.beginPath(); x.ellipse(W / 2, 598, 590, 170, 0, 0, 7); x.fill(); x.fillStyle = "#9C7AA8"; x.beginPath(); x.ellipse(W / 2, 600, 570, 160, 0, 0, 7); x.fill();
      sang(W / 2, 380, 380, "#FFB36BAA");
      const b = await CH.trum("kinhbac", 1); b.mat(2); b.J.tay0.r = 0.5; b.J.tay1.r = -0.5; CH.bong(x, W / 2 + 10, 590, 190, 34, 0.36); b.ve(x, W / 2 + 10, 588, 420);
      await nv(N.lan, 236, 736, 330, (n) => n.nem(0.1), { lung: 1 }); await nv(N.bao, 812, 740, 330, (n) => n.nem(0.6), { lung: 1 });
      for (const [a, c, r, z] of [[344, 420, 74, 0.3], [410, 350, 52, 1], [700, 440, 66, 0.7], [648, 372, 44, 0.2]]) await hinh("sao", a, c, r / 50, { r: z });
      await hinh("trai", 916, 330, 0.86, {}, "#FF9A3C");
    },
    async dinh() {
      const im = await svg(CANHL(2)); x.drawImage(im, 0, -520, W, (W * 1600) / 1200); phu("#3E36B0", 0.55);
      await hinh("be2", 236, 560, 1.5, {}, 220); await hinh("be0", 800, 660, 1.42, {}, 250); await hinh("be1", 664, 402, 1.12, {}, 185);
      await hinh("co", 730, 404, 1.02); await hinh("den", 420, 640, 0.92); await hinh("xu", 372, 372, 0.7, { sx: 0.8 }); await hinh("xu", 444, 330, 0.7, { sx: 0.5 }); await hinh("xu", 512, 312, 0.7);
      await nv(N.truc, 800, 662, 268, (n) => n.vuiMung(0.05)); await nv(N.mong, 244, 478, 290, (n) => n.bay(9, 0, -1), { bong: 0, r: 0.1 }); CH.bong(x, 236, 564, 60, 10, 0.24);
      await nv(N.ho, 640, 404, 196, (n) => n.vuiMung(0.24));
    },
    async kho() {
      await canh("aicap", 372); phu("#28408F", 0.6);
      x.fillStyle = "#EBC587"; x.fillRect(0, 370, W, H); x.fillStyle = "#E0B26C"; x.beginPath(); x.moveTo(0, 470); x.quadraticCurveTo(300, 420, 560, 480); x.quadraticCurveTo(820, 540, W, 462); x.lineTo(W, H); x.lineTo(0, H); x.fill(); x.fillStyle = "#F0D09A"; x.beginPath(); x.ellipse(W / 2, 700, 560, 120, 0, 0, 7); x.fill();
      await hinh("v_co", 96, 560, 0.6); await hinh("v_cotdien", 946, 560, 0.62);
      sang(W / 2, 520, 420, "#FFF0A8E6"); CH.bong(x, W / 2, 700, 230, 34, 0.3); await anh("do-ruongmo", W / 2, 706, 430);
      for (const [i, a, b, w, r] of [[0, 356, 470, 74, -0.3], [1, 700, 452, 84, 0.3], [2, 470, 396, 70, 0.1], [3, 590, 372, 62, -0.2], [4, 258, 560, 58, 0.2]]) await anh("do-ngoc" + i, a, b, w, r);
      for (const [a, b, r] of [[418, 520, 30], [650, 540, 34], [524, 330, 30], [772, 560, 28]]) await hinh("xu", a, b, r / 50, { sx: 0.8 });
      await nv(N.viet, 214, 734, 330, (n) => n.vuiMung(0.06)); await nv(N.cao, 838, 736, 322, (n) => n.vuiMung(0.1));
    },
    async keoco() {
      await canh("rung", 396); phu("#0B5A44", 0.6);
      x.fillStyle = "#4FA65C"; x.fillRect(0, 394, W, H); x.fillStyle = "#5DB866"; x.beginPath(); x.ellipse(W / 2, 700, 700, 230, 0, 0, 7); x.fill(); x.fillStyle = "#D9AC76"; x.beginPath(); x.ellipse(W / 2, 690, 500, 78, 0, 0, 7); x.fill(); x.fillStyle = "#FFFFFF"; x.fillRect(W / 2 - 6, 616, 12, 148);
      await hinh("v_nam", 70, 520, 0.5); await hinh("v_cay", 980, 540, 0.56);
      const keo = (i) => (n) => { const R = Math.PI / 180; [0, 1].forEach((k) => { n.J["tay" + k].r = (k ? -1 : 1) * 62 * R; n.J["cang" + k].r = (k ? -1 : 1) * 22 * R; }); n.J.chan0.r = 0.26; n.J.chan1.r = -0.26; };
      await nv(N.xoan, 116, 690, 290, keo(), { r: -0.2 }); await nv(N.hoa, 924, 690, 290, keo(), { r: 0.2 });
      const day = (w, c, d) => { x.strokeStyle = c; x.lineWidth = w; x.lineCap = "round"; if (d) x.setLineDash(d); x.beginPath(); x.moveTo(30, 612); x.quadraticCurveTo(W / 2, 590, W - 30, 612); x.stroke(); x.setLineDash([]); };
      await nv(N.meo, 300, 716, 330, keo(), { r: -0.18 }); await nv(N.trau, 742, 716, 330, keo(), { r: 0.18 });
      day(28, "#8A5A2E"); day(22, "#D9A25A"); day(22, "#B97F3E", [4, 30]);
      da([[W / 2 - 34, 590], [W / 2 + 34, 590], [W / 2 + 34, 668], [W / 2, 646], [W / 2 - 34, 668]], "#E5304F"); da([[W / 2, 590], [W / 2 + 34, 590], [W / 2 + 34, 668], [W / 2, 646]], "#B51F3E");
      // Bàn tay nắm lên dây
      x.lineWidth = 1; for (const [a, c] of [[246, "#3A3654"], [352, "#3A3654"], [690, "#6A7186"], [796, "#6A7186"]]) { x.fillStyle = V.toi(c, 0.1); x.beginPath(); x.arc(a, 602, 23, 0, 7); x.fill(); x.fillStyle = V.sang(c, 0.12); x.beginPath(); x.arc(a - 3, 598, 18, 0, 7); x.fill(); }
    },
    async xay() {
      await canh("kinhbac", 420); phu("#33277F", 0.6);
      x.fillStyle = "#7DA86F"; x.fillRect(0, 418, W, H); x.fillStyle = "#6C9860"; x.beginPath(); x.ellipse(W / 2, 760, 760, 250, 0, 0, 7); x.fill(); x.fillStyle = "#8DB87D"; x.beginPath(); x.ellipse(W / 2, 780, 700, 220, 0, 0, 7); x.fill();
      const toa = async (i, X, Y, n, w) => { CH.bong(x, X, Y, w * 0.56, w * 0.09, 0.28); const d = (w * 97) / 296, b = 0.8 * d; for (let j = 0; j < n; j++) await anh("do-tang" + i, X, Y - j * b, w); await anh("do-dinh" + i, X, Y - n * b, w * 0.95); };
      await toa(3, 190, 604, 2, 230); await toa(0, 850, 604, 3, 230); await toa(1, 520, 660, 3, 300);
      await nv(N.bob, 312, 738, 280, (n) => n.vuiMung(0.05)); await nv(N.ho, 742, 742, 290, (n) => n.vuiMung(0.12)); await nv(N.minh, 118, 744, 250, (n) => n.chay(1.2)); await nv(N.mong, 930, 744, 250, (n) => n.vuiMung(0.2));
    },
    async dat() {
      await canh("bien", 330); phu("#0C4AA0", 0.55); x.fillStyle = "#1C74C9"; x.fillRect(0, 328, W, H);
      const M = ["#F2545B", "#46B8F2", "#2BB673", "#FFB52E"], o = (cx, cy, r, c, h = 26) => { const p = (dy, k = 1) => Array.from({ length: 6 }, (_, i) => { const a = (i * Math.PI) / 3; return [cx + Math.cos(a) * r * k, cy + dy + Math.sin(a) * r * 0.56 * k]; }), q = p(0); da([q[0], q[1], q[2], q[3], [q[3][0], q[3][1] + h], [q[2][0], q[2][1] + h], [q[1][0], q[1][1] + h], [q[0][0], q[0][1] + h]], V.toi(c, 0.34)); da([q[0], q[1], [q[1][0], q[1][1] + h], [q[0][0], q[0][1] + h]], V.toi(c, 0.46)); da(q, V.sang(c, 0.34)); da(p(0, 0.9), c); };
      const G = [[1, 3, 3, 0, 0], [1, 1, 3, 0, 0, 2], [1, 1, 3, 2, 2], [1, 3, 3, 2, 2, 0]], r = 112, L = []; G.forEach((h, j) => h.forEach((c, i) => L.push([W / 2 + (i - (h.length - 1) / 2) * r * 1.76, 400 + j * r * 0.98 - 0, c, j, i])));
      const dv = { "1-1": ["lan", 0], "1-4": ["meo", 1], "2-2": ["bao", 3], "3-1": ["hoa", 1], "3-3": ["rong", 2] };
      for (const [a, b, c, j, i] of L) { x.save(); x.translate(a, b); x.rotate(0); o(0, 0, r, M[c]); x.restore(); }
      for (const [a, b, c, j, i] of L) { const d = dv[j + "-" + i]; if (d) await nv(N[d[0]], a, b + 14, 246, d[1] % 2 ? (n) => n.vuiMung(0.05) : null); else if ((j * 3 + i) % 4 === 1) await hinh("co", a - 10, b + 14, 0.62); }
    },
    async tranh() {
      const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#4B25A8"); g.addColorStop(1, "#8F63F5"); x.fillStyle = g; x.fillRect(0, 0, W, H); tia(W / 2, 470, "rgba(255,255,255,.06)", 16);
      const im = await svg(CANHP("kinhbac", 1200, 675, {})), X0 = 214, Y0 = 268, cw = 153, ch = 128, cot = 4, hang = 3, mieng = (i, j, dx = 0, dy = 0) => { const a = X0 + i * cw + dx, b = Y0 + j * ch + dy, t = (k, l) => ((k * 7 + l * 5) % 2 ? 1 : -1), R = 21; x.beginPath(); x.moveTo(a, b); if (j) { const s = t(i, j); x.lineTo(a + cw / 2 - R, b); x.arc(a + cw / 2, b + s * 9, R, s > 0 ? Math.PI : -Math.PI, 0, s > 0); } x.lineTo(a + cw, b); if (i < cot - 1) { const s = t(j + 3, i); x.lineTo(a + cw, b + ch / 2 - R); x.arc(a + cw + s * 9, b + ch / 2, R, -Math.PI / 2, Math.PI / 2, s < 0); } x.lineTo(a + cw, b + ch); if (j < hang - 1) { const s = t(i, j + 1); x.lineTo(a + cw / 2 + R, b + ch); x.arc(a + cw / 2, b + ch + s * 9, R, 0, Math.PI, s < 0); } x.lineTo(a, b + ch); if (i) { const s = t(j + 3, i - 1); x.lineTo(a, b + ch / 2 + R); x.arc(a + s * 9, b + ch / 2, R, Math.PI / 2, -Math.PI / 2, s > 0); } x.closePath(); return [a, b]; };
      x.fillStyle = "rgba(22,8,60,.34)"; x.beginPath(); x.roundRect(X0 - 22, Y0 - 10, cw * cot + 44, ch * hang + 44, 26); x.fill(); x.fillStyle = "#FFF4DC"; x.beginPath(); x.roundRect(X0 - 22, Y0 - 22, cw * cot + 44, ch * hang + 44, 26); x.fill(); x.fillStyle = "#5B34C4"; x.fillRect(X0, Y0, cw * cot, ch * hang);
      const thieu = ["1-1", "2-1", "3-0"], vm = (i, j, dx, dy, r = 0) => { x.save(); if (r) { const cx = X0 + (i + 0.5) * cw + dx, cy = Y0 + (j + 0.5) * ch + dy; x.translate(cx, cy); x.rotate(r); x.translate(-cx, -cy); } if (r) { x.save(); x.translate(8, 14); mieng(i, j, dx, dy); x.fillStyle = "rgba(22,8,60,.3)"; x.fill(); x.restore(); } mieng(i, j, dx, dy); x.save(); x.clip(); x.drawImage(im, X0 + dx, Y0 + dy, cw * cot, ch * hang); x.restore(); x.strokeStyle = r ? "#FFFFFF" : "rgba(255,255,255,.75)"; x.lineWidth = r ? 6 : 2.5; x.stroke(); x.restore(); };
      for (let j = 0; j < hang; j++) for (let i = 0; i < cot; i++) { if (thieu.includes(i + "-" + j)) { mieng(i, j); x.strokeStyle = "rgba(255,255,255,.35)"; x.lineWidth = 3; x.setLineDash([9, 9]); x.stroke(); x.setLineDash([]); } else vm(i, j, 0, 0); }
      await nv(N.bob, 140, 744, 330, (n) => n.vuiMung(0.24)); await nv(N.truc, 900, 746, 336, (n) => n.vuiMung(0.05));
      vm(1, 1, -318, -150, -0.2); vm(2, 1, 286, -150, 0.18); vm(3, 0, -120, 384, 0.1);
    },
    async thidau() {
      await canh("vutru", 470); phu("#120B3C", 0.5); x.fillStyle = "#35207E"; x.fillRect(0, 468, W, H); tia(W / 2, 420, "rgba(255,224,122,.07)", 18); sang(W / 2, 430, 460, "#FFD86BAA");
      const b = (X, w, h, c, so) => { const Y = 700; x.fillStyle = V.toi(c, 0.3); x.fillRect(X - w / 2, Y - h, w, h + 60); x.fillStyle = c; x.fillRect(X - w / 2, Y - h, w * 0.74, h + 60); x.fillStyle = V.sang(c, 0.4); x.beginPath(); x.ellipse(X, Y - h, w / 2, 22, 0, 0, 7); x.fill(); x.fillStyle = "#FFFFFF"; x.font = "900 92px Montserrat"; x.textAlign = "center"; x.fillText(so, X - 14, Y - h + 118); };
      b(262, 236, 112, "#8FA3C8", 2); b(778, 236, 86, "#D98A4E", 3); b(520, 268, 176, "#FFB52E", 1);
      await nv(N.meo, 262, 596, 292, (n) => n.vuiMung(0.05)); await nv(N.mong, 778, 622, 292, (n) => n.vuiMung(0.13)); await nv(N.lan, 520, 532, 330, (n) => n.vuiMung(0.2));
      giay(90, 560); await anh("do-hc1", 130, 470, 96, -0.2); await hinh("sao", 912, 420, 1.1, { r: 0.3 }); await hinh("sao", 96, 620, 0.8, { r: 0.7 });
    },
    async tro() {
      await canh("neon", 440); phu("#1C0F4E", 0.5); x.fillStyle = "#24125E"; x.fillRect(0, 438, W, H); x.fillStyle = "#3B2A8E"; x.beginPath(); x.ellipse(W / 2, 700, 560, 150, 0, 0, 7); x.fill(); x.lineWidth = 8; x.strokeStyle = "#FF4FB8"; x.stroke();
      const b = await CH.trum("rung", 1); b.mat(0); b.J.tay0.r = 0.5; CH.bong(x, 270, 640, 150, 26, 0.34); b.ve(x, 270, 638, 370);
      await toa2(806, 640); await anh("do-ruongmo", 640, 744, 250);
      await nv(N.viet, 470, 742, 372, (n) => n.chay(4.9, 1.15)); await nv(N.cao, 196, 752, 250, (n) => n.vuiMung(0.05)); await nv(N.bob, 880, 752, 256, (n) => n.vuiMung(0.12));
      for (const [a, c, r] of [[600, 500, 40], [676, 440, 34], [560, 402, 28]]) await hinh("xu", a, c, r / 50, { sx: 0.8 }); await hinh("sao", 96, 372, 1, { r: 0.3 });
    }
  };
  const toa2 = async (X, Y) => { CH.bong(x, X, Y, 140, 24, 0.3); for (let j = 0; j < 3; j++) await anh("do-tang4", X, Y - j * 62, 236); await anh("do-dinh4", X, Y - 186, 224); };
  // Nhóm nhân vật nền trong suốt cho trang giới thiệu
  const nhom = async () => { await nv(N.meo, 210, 700, 420, (n) => n.vuiMung(0.05), { bong: 0, r: -0.06 }); await nv(N.mong, 830, 700, 420, (n) => n.vuiMung(0.13), { bong: 0, r: 0.06 }); await nv(N.lan, 520, 742, 520, (n) => n.vuiMung(0.24), { bong: 0 }); };
  window.BIA = async (k) => { cv.width = W; cv.height = H; x.clearRect(0, 0, W, H); await document.fonts.load('900 92px Montserrat'); await (k === "nhom" ? nhom() : B[k]()); };
  window.BIA.ds = Object.keys(B);
})();
