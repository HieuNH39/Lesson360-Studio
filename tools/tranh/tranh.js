/* Sáu bức tranh có sẵn cho trò Lật tranh (Sân chơi, 360° Arena), vẽ bằng canvas 1200 × 800. Dựng ra assets/san/tranh/*.webp bằng: python3 tools/tranh/dung.py */
window.TRANH = (() => {
  const W = 1200, H = 800, TAU = Math.PI * 2, P = {};
  let hat = 7; const nn = () => ((hat = (hat * 16807) % 2147483647) / 2147483647), lg = (x, x0, y0, x1, y1, s) => { const g = x.createLinearGradient(x0, y0, x1, y1); s.forEach(([a, b]) => g.addColorStop(a, b)); return g; }, rg = (x, X, Y, r, s) => { const g = x.createRadialGradient(X, Y, 0, X, Y, r); s.forEach(([a, b]) => g.addColorStop(a, b)); return g; };
  const dg = (x, l, m) => { x.fillStyle = m; x.beginPath(); l.forEach(([a, b], i) => x[i ? "lineTo" : "moveTo"](a, b)); x.closePath(); x.fill(); };
  const troi = (x, s, y = H) => { x.fillStyle = lg(x, 0, 0, 0, y, s); x.fillRect(0, 0, W, y); };
  const matTroi = (x, X, Y, r, m, quang) => { x.fillStyle = rg(x, X, Y, r * 5, [[0, quang], [1, "rgba(255,240,210,0)"]]); x.fillRect(X - r * 5, Y - r * 5, r * 10, r * 10); x.fillStyle = m; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill(); };
  const may = (x, X, Y, s, m, a = 1) => { x.save(); x.globalAlpha = a; x.translate(X, Y); x.scale(s, s); x.fillStyle = m; x.beginPath(); [[-96, 0, 200, 30, 15], [-60, -22, 132, 34, 17], [-26, -42, 74, 36, 18], [34, -12, 96, 30, 15]].forEach(([a1, b, w, h, r]) => x.roundRect(a1, b, w, h, r)); x.fill(); x.restore(); };
  const nui = (x, y, b, k, m, dx = 0) => { x.fillStyle = m; x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= W; i += 8) { const t = (i + dx) * k; x.lineTo(i, y - b * (0.55 * Math.abs(Math.sin(t)) + 0.3 * Math.sin(t * 2.3 + 1) + 0.15 * Math.sin(t * 5.1 + 2))); } x.lineTo(W, H); x.fill(); };
  const vom = (x, X, Y, r, m, m2) => { // vòm lá tròn từng cụm
    for (let i = 0; i < 15; i++) { const a = (i / 15) * TAU, k = 0.62 + nn() * 0.2; x.fillStyle = m; x.beginPath(); x.arc(X + Math.cos(a) * r * k, Y + Math.sin(a) * r * k * 0.74, r * (0.36 + nn() * 0.12), 0, TAU); x.fill(); }
    x.beginPath(); x.arc(X, Y, r * 0.72, 0, TAU); x.fill(); x.fillStyle = m2; for (let i = 0; i < 12; i++) { const a = -2.7 + nn() * 2.2, k = 0.2 + nn() * 0.6; x.beginPath(); x.arc(X + Math.cos(a) * r * k, Y + Math.sin(a) * r * k * 0.74, r * (0.13 + nn() * 0.1), 0, TAU); x.fill(); }
  };
  const cay = (x, X, Y, r, m, m2, than = "#5B4030") => { x.strokeStyle = than; x.lineCap = "round"; x.lineWidth = r * 0.2; x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X + r * 0.06, Y - r * 0.8, X, Y - r * 1.4); x.stroke(); x.lineWidth = r * 0.1; x.beginPath(); x.moveTo(X, Y - r * 0.8); x.lineTo(X + r * 0.42, Y - r * 1.5); x.moveTo(X, Y - r * 0.9); x.lineTo(X - r * 0.4, Y - r * 1.45); x.stroke(); vom(x, X, Y - r * 1.9, r, m, m2); };
  const cau = (x, X, Y, h, m) => { x.strokeStyle = m; x.lineCap = "round"; x.lineWidth = h * 0.035; x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X + h * 0.05, Y - h * 0.5, X + h * 0.02, Y - h); x.stroke(); x.fillStyle = m; for (let i = 0; i < 9; i++) { const a = -Math.PI + (i / 8) * Math.PI, l = h * 0.42; x.save(); x.translate(X + h * 0.02, Y - h); x.beginPath(); x.moveTo(0, 0); const ex = Math.cos(a) * l, ey = Math.sin(a) * l * 0.45 + l * 0.3; x.quadraticCurveTo(ex * 0.5, ey - l * 0.62, ex, ey); x.quadraticCurveTo(ex * 0.42, ey - l * 0.36, 0, 0); x.fill(); x.restore(); } };
  const song = (x, y0, y1, m, n, a = 0.3) => { x.strokeStyle = m; x.lineCap = "round"; for (let i = 0; i < n; i++) { const p = nn(), Y = y0 + (y1 - y0) * p, l = (14 + nn() * 60) * (0.5 + p), X = nn() * W; x.globalAlpha = a * (0.4 + nn() * 0.6); x.lineWidth = 1.4 + p * 2.6; x.beginPath(); x.moveTo(X - l, Y); x.lineTo(X + l, Y); x.stroke(); } x.globalAlpha = 1; };
  // Bóng dưới nước: vẽ lại vật lật ngược, mờ và gợn
  const bong = (x, y, ve, a = 0.34, k = 0.8) => { const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d"); g.translate(0, y); g.scale(1, -k); g.translate(0, -y); ve(g); x.save(); x.globalAlpha = a; for (let i = 0; i < H - y; i += 3) { const d = Math.sin(i * 0.17) * (1 + i * 0.02); x.drawImage(c, 0, y + i, W, 3, d, y + i, W, 3); } x.restore(); };
  // Mái cong bốn đầu đao: tâm cx, mép mái y, rộng w, cao h, nóc rộng n
  const mai = (x, cx, y, w, h, n, m, m2, dao = 26) => {
    const hinh = () => { x.beginPath(); x.moveTo(cx - w / 2 - dao * 0.5, y - dao); x.quadraticCurveTo(cx - w / 2 + dao, y - 4, cx - w * 0.36, y + 2); x.lineTo(cx + w * 0.36, y + 2); x.quadraticCurveTo(cx + w / 2 - dao, y - 4, cx + w / 2 + dao * 0.5, y - dao); x.quadraticCurveTo(cx + w * 0.36, y - h * 0.3, cx + n / 2, y - h); x.lineTo(cx - n / 2, y - h); x.quadraticCurveTo(cx - w * 0.36, y - h * 0.3, cx - w / 2 - dao * 0.5, y - dao); x.closePath(); };
    x.fillStyle = lg(x, 0, y - h, 0, y, [[0, m2], [1, m]]); hinh(); x.fill(); x.save(); hinh(); x.clip(); x.strokeStyle = "rgba(40,16,10,.3)"; x.lineWidth = 2; for (let i = -17; i <= 17; i++) { const a = i / 17; x.beginPath(); x.moveTo(cx + (a * n) / 2, y - h); x.quadraticCurveTo(cx + a * (n / 2 + w * 0.12), y - h * 0.34, cx + a * w * 0.55, y + 4); x.stroke(); } x.strokeStyle = "rgba(255,220,180,.18)"; for (let i = 1; i < 6; i++) { x.beginPath(); x.moveTo(cx - w, y - (h * i) / 6); x.lineTo(cx + w, y - (h * i) / 6); x.stroke(); } x.restore();
    x.strokeStyle = "#F0D9A8"; x.lineWidth = 6; x.lineCap = "round"; x.beginPath(); x.moveTo(cx - w / 2 - dao * 0.5, y - dao); x.quadraticCurveTo(cx - w * 0.36, y - h * 0.3, cx - n / 2, y - h); x.lineTo(cx + n / 2, y - h); x.quadraticCurveTo(cx + w * 0.36, y - h * 0.3, cx + w / 2 + dao * 0.5, y - dao); x.stroke();
  };
  const cua = (x, X, Y, w, h, m) => { x.fillStyle = m; x.beginPath(); x.moveTo(X - w / 2, Y); x.lineTo(X - w / 2, Y - h + w / 2); x.arc(X, Y - h + w / 2, w / 2, Math.PI, 0); x.lineTo(X + w / 2, Y); x.fill(); };

  /* ---------- Chùa Một Cột ---------- */
  P.motcot = (x) => {
    troi(x, [[0, "#7FC4C9"], [0.45, "#D7E9CF"], [0.7, "#FCE6BC"]]); matTroi(x, 930, 190, 52, "#FFF7DF", "rgba(255,244,205,.75)"); may(x, 230, 150, 1.15, "#fff", 0.75); may(x, 700, 96, 0.8, "#fff", 0.6); may(x, 1070, 300, 0.7, "#fff", 0.5);
    for (let i = 0; i < 9; i++) vom(x, i * 150 + 10, 480 + (i % 3) * 20, 118, "#4F8F6A", "#6FAE7F"); for (let i = 0; i < 10; i++) vom(x, i * 136 - 10, 548, 84, "#2F6E54", "#4A8C66");
    // hồ vuông, lan can gạch
    x.fillStyle = "#C98F5E"; x.fillRect(0, 566, W, 60); x.fillStyle = "#E7C08B"; x.fillRect(0, 560, W, 14); x.fillStyle = "#A8693F"; x.fillRect(0, 618, W, 10); for (let i = 0; i < 20; i++) { x.fillStyle = "#3E8C7C"; x.fillRect(i * 62 + 10, 582, 40, 28); x.strokeStyle = "#CFE3C4"; x.lineWidth = 3; x.beginPath(); x.arc(i * 62 + 30, 596, 9, 0, TAU); x.moveTo(i * 62 + 10, 596); x.lineTo(i * 62 + 21, 596); x.moveTo(i * 62 + 39, 596); x.lineTo(i * 62 + 50, 596); x.stroke(); }
    x.fillStyle = lg(x, 0, 626, 0, H, [[0, "#7FB49B"], [0.3, "#3F8A85"], [1, "#16505F"]]); x.fillRect(0, 626, W, H - 626);
    const chua = (g) => {
      const cx = 560;
      // cầu thang
      dg(g, [[708, 424], [790, 424], [1016, 668], [900, 668]], "#B98A5E"); for (let i = 0; i < 12; i++) { const t = i / 12, y = 424 + t * 244, a = 708 + t * 192, b = 790 + t * 226; g.fillStyle = i % 2 ? "#E8CDA2" : "#D2AC7C"; g.beginPath(); g.moveTo(a, y); g.lineTo(b, y); g.lineTo(b + 19, y + 21); g.lineTo(a + 16, y + 21); g.fill(); }
      [[700, 414, 888, 662], [796, 414, 1026, 662]].forEach(([a, b, c, d]) => { g.strokeStyle = "#8C5B3A"; g.lineWidth = 15; g.lineCap = "round"; g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); g.strokeStyle = "#E9C894"; g.lineWidth = 5; g.beginPath(); g.moveTo(a, b - 5); g.lineTo(c, d - 5); g.stroke(); });
      // bệ gạch ở chân cầu thang
      g.fillStyle = "#A8693F"; g.fillRect(872, 664, 200, 46); g.fillStyle = "#E7C08B"; g.fillRect(864, 656, 216, 12); g.strokeStyle = "rgba(80,36,20,.4)"; g.lineWidth = 2; for (let i = 0; i < 2; i++) { g.beginPath(); g.moveTo(872, 682 + i * 14); g.lineTo(1072, 682 + i * 14); g.stroke(); for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(888 + k * 34 + i * 16, 668 + i * 14); g.lineTo(888 + k * 34 + i * 16, 682 + i * 14); g.stroke(); } }
      // cột đá và tám thanh chống
      g.fillStyle = lg(g, cx - 42, 0, cx + 42, 0, [[0, "#8E9A93"], [0.35, "#D9DFD3"], [1, "#6E7B78"]]); g.fillRect(cx - 40, 470, 80, 216); g.fillStyle = "rgba(60,80,76,.35)"; g.fillRect(cx - 40, 578, 80, 4);
      g.strokeStyle = "#6B3A22"; g.lineCap = "round"; [[-1, 190, 16], [1, 190, 16], [-1, 116, 14], [1, 116, 14]].forEach(([d, r, w]) => { g.lineWidth = w; g.beginPath(); g.moveTo(cx + d * 34, 590); g.quadraticCurveTo(cx + d * (r * 0.62), 560, cx + d * r, 462); g.stroke(); }); g.lineWidth = 10; [[-1, 178], [1, 178]].forEach(([d, r]) => { g.beginPath(); g.moveTo(cx + d * 38, 502); g.lineTo(cx + d * r, 502); g.stroke(); });
      // sàn và lan can gỗ
      g.fillStyle = "#7E4527"; g.fillRect(cx - 232, 440, 464, 26); g.fillStyle = "#A9643A"; g.fillRect(cx - 240, 432, 480, 12);
      // gian thờ
      g.fillStyle = "#8E3A22"; g.fillRect(cx - 158, 300, 316, 134); g.fillStyle = "#4E1D14"; g.fillRect(cx - 62, 318, 124, 116); g.fillStyle = "#F4B24A"; g.globalAlpha = 0.85; g.fillRect(cx - 46, 330, 92, 104); g.globalAlpha = 1; g.fillStyle = "#6E2518"; g.beginPath(); g.arc(cx, 384, 22, 0, TAU); g.fill(); g.fillRect(cx - 30, 402, 60, 32); g.fillStyle = "#FFE3A0"; g.beginPath(); g.arc(cx, 378, 9, 0, TAU); g.fill();
      [-150, -78, 78, 150].forEach((d) => { g.fillStyle = "#B4532F"; g.fillRect(cx + d - 8, 296, 16, 140); }); [-114, 114].forEach((d) => { g.fillStyle = "#6E2518"; g.fillRect(cx + d - 26, 316, 52, 108); g.strokeStyle = "#D98A4F"; g.lineWidth = 3; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(cx + d - 18 + i * 12, 322); g.lineTo(cx + d - 18 + i * 12, 418); g.stroke(); } });
      g.fillStyle = "#C2703F"; g.fillRect(cx - 240, 392, 480, 8); for (let i = 0; i <= 24; i++) { if (Math.abs(i - 12) < 3) continue; g.fillStyle = "#9A522E"; g.fillRect(cx - 238 + i * 19.4, 398, 7, 36); }
      mai(g, cx, 304, 610, 138, 210, "#A9452B", "#C9683F", 42);
      // lưỡng long chầu nguyệt trên nóc
      g.strokeStyle = "#5E7F6C"; g.lineCap = "round"; [-1, 1].forEach((d) => { g.lineWidth = 11; g.beginPath(); g.moveTo(cx + d * 104, 168); g.bezierCurveTo(cx + d * 92, 140, cx + d * 74, 172, cx + d * 58, 150); g.quadraticCurveTo(cx + d * 48, 132, cx + d * 36, 140); g.stroke(); g.lineWidth = 5; g.beginPath(); g.moveTo(cx + d * 104, 168); g.lineTo(cx + d * 116, 146); g.moveTo(cx + d * 40, 136); g.lineTo(cx + d * 50, 120); g.stroke(); }); g.fillStyle = "#FFE9A8"; g.beginPath(); g.arc(cx, 138, 17, 0, TAU); g.fill(); g.strokeStyle = "#E58E3E"; g.lineWidth = 4; for (let i = 0; i < 5; i++) { const a = -Math.PI * (0.15 + i * 0.175); g.beginPath(); g.moveTo(cx + Math.cos(a) * 21, 138 + Math.sin(a) * 21); g.lineTo(cx + Math.cos(a) * 31, 138 + Math.sin(a) * 31); g.stroke(); }
    };
    bong(x, 676, chua, 0.3, 0.62); song(x, 640, H, "#D8F0DC", 60, 0.35); chua(x);
    // sen
    [[90, 690, 1], [230, 742, 1.25], [380, 706, 0.9], [700, 740, 1.15], [830, 716, 0.85], [1080, 734, 1.3], [1160, 690, 0.8], [520, 768, 1.1], [150, 782, 1.2], [930, 782, 1.1]].forEach(([X, Y, s], i) => { x.save(); x.translate(X, Y); x.scale(s, s); x.fillStyle = "#1F6B52"; x.beginPath(); x.ellipse(0, 5, 58, 17, 0, 0, TAU); x.fill(); x.fillStyle = "#3E9A6C"; x.beginPath(); x.ellipse(0, 0, 58, 17, 0, 0, TAU); x.fill(); x.strokeStyle = "rgba(210,245,200,.5)"; x.lineWidth = 1.6; for (let k = 0; k < 9; k++) { const a = (k / 9) * TAU; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a) * 52, Math.sin(a) * 15); x.stroke(); } if (i % 2 === 0) { const c = (a, l, m) => { x.save(); x.translate(18, -14); x.rotate(a); x.fillStyle = m; x.beginPath(); x.moveTo(0, 8); x.bezierCurveTo(-13, -8, -9, -l, 0, -l - 8); x.bezierCurveTo(9, -l, 13, -8, 0, 8); x.fill(); x.restore(); }; c(-1.05, 26, "#E9799A"); c(1.05, 26, "#E9799A"); c(-0.55, 32, "#F495B0"); c(0.55, 32, "#F495B0"); c(0, 36, "#FFC2D1"); } x.restore(); });
  };

  /* ---------- Tháp Rùa ---------- */
  P.thaprua = (x) => {
    troi(x, [[0, "#2D3C78"], [0.3, "#8A5E95"], [0.52, "#EE8D70"], [0.66, "#FFD596"]], 560); matTroi(x, 330, 440, 56, "#FFF3CF", "rgba(255,226,160,.8)"); may(x, 880, 140, 1.3, "#F3A58C", 0.55); may(x, 210, 200, 0.95, "#F6B49A", 0.5); may(x, 620, 96, 0.7, "#E99A98", 0.45);
    [[40, 70], [130, 100], [250, 62], [820, 74], [930, 116], [1030, 84], [1120, 128]].forEach(([X, h]) => { x.fillStyle = "#8A5A78"; x.fillRect(X, 560 - h - 40, 72, h + 40); x.fillStyle = "rgba(255,220,150,.55)"; for (let i = 0; i < 4; i++) for (let j = 0; j < h / 24; j++) if (nn() > 0.42) x.fillRect(X + 9 + i * 15, 560 - h - 28 + j * 22, 7, 10); });
    for (let i = 0; i < 15; i++) vom(x, i * 88 - 10, 528 + (i % 2) * 10, 62, "#4B3A5E", "#6B4F70");
    x.fillStyle = lg(x, 0, 556, 0, H, [[0, "#F2A57F"], [0.16, "#B5748A"], [0.5, "#4C5C8E"], [1, "#1C2C5C"]]); x.fillRect(0, 556, W, H - 556);
    const thap = (g) => {
      const cx = 660, vo = "#D9C5A2", toi = "#A68C6C", vet = (X, Y, w, h) => { for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(${nn() > 0.5 ? "92,104,72" : "120,92,70"},${(0.08 + nn() * 0.16).toFixed(2)})`; g.beginPath(); g.ellipse(X + nn() * w, Y + nn() * h, 8 + nn() * 24, 5 + nn() * 14, 0, 0, TAU); g.fill(); } };
      g.fillStyle = "#3F6F4B"; g.beginPath(); g.ellipse(cx, 604, 330, 46, 0, Math.PI, 0); g.fill(); g.fillStyle = "#5E8C54"; g.beginPath(); g.ellipse(cx - 10, 600, 280, 30, 0, Math.PI, 0); g.fill(); g.fillStyle = "#8E7A62"; g.fillRect(cx - 214, 566, 428, 24);
      const tang = (y, w, h, n, cw, ch) => { g.fillStyle = lg(g, cx - w / 2, 0, cx + w / 2, 0, [[0, "#F2DFB6"], [0.5, vo], [1, toi]]); g.fillRect(cx - w / 2, y - h, w, h); g.save(); g.beginPath(); g.rect(cx - w / 2, y - h, w, h); g.clip(); vet(cx - w / 2, y - h, w, h); g.restore(); g.fillStyle = "#8D7253"; g.fillRect(cx - w / 2 - 11, y - h - 12, w + 22, 13); g.fillStyle = "#F4E2BC"; g.fillRect(cx - w / 2 - 11, y - h - 15, w + 22, 5); for (let i = 0; i < n; i++) { const X = cx + (i - (n - 1) / 2) * (w / n); cua(g, X, y - 8, cw + 14, ch + 9, "#B79B75"); cua(g, X, y - 8, cw, ch, "#3A2438"); } };
      tang(570, 372, 138, 3, 62, 106); tang(418, 296, 108, 3, 48, 80);
      g.fillStyle = lg(g, cx - 92, 0, cx + 92, 0, [[0, "#F2DFB6"], [0.5, vo], [1, toi]]); g.fillRect(cx - 92, 208, 184, 88); g.save(); g.beginPath(); g.rect(cx - 92, 208, 184, 88); g.clip(); vet(cx - 92, 208, 184, 88); g.restore(); g.fillStyle = "#B79B75"; g.beginPath(); g.arc(cx, 252, 32, 0, TAU); g.fill(); g.fillStyle = "#3A2438"; g.beginPath(); g.arc(cx, 252, 24, 0, TAU); g.fill();
      mai(g, cx, 214, 262, 66, 86, "#7C6A5C", "#A08C74", 24); g.fillStyle = "#E9D6AE"; g.beginPath(); g.arc(cx, 140, 8, 0, TAU); g.fill();
      g.strokeStyle = "#41683F"; g.lineWidth = 4; for (let i = 0; i < 46; i++) { const X = cx - 300 + nn() * 600, k = 1 - Math.pow((X - cx) / 330, 2); if (k < 0.05) continue; const Y = 604 - 40 * Math.sqrt(k) + 14 + nn() * 14; g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(X + 3, Y - 10, X + (nn() - 0.5) * 14, Y - 18); g.stroke(); }
    };
    hat = 77; bong(x, 606, thap, 0.42, 0.8); x.fillStyle = "rgba(255,226,160,.5)"; for (let i = 0; i < 26; i++) { const Y = 566 + i * 9; x.fillRect(330 - 60 + Math.sin(i * 1.7) * 22, Y, 120 - i * 2.4 + Math.sin(i) * 16, 3); } song(x, 570, H, "#FFDDB8", 80, 0.35); hat = 77; thap(x);
    // cành lộc vừng rủ ở góc trên
    x.strokeStyle = "#2B2038"; x.lineCap = "round"; x.lineWidth = 15; x.beginPath(); x.moveTo(1210, 34); x.quadraticCurveTo(1080, 60, 960, 28); x.stroke(); x.lineWidth = 8; x.beginPath(); x.moveTo(1120, 50); x.quadraticCurveTo(1060, 104, 1010, 98); x.stroke();
    for (let i = 0; i < 62; i++) { const X = 950 + nn() * 260, Y = 8 + nn() * 88; x.save(); x.translate(X, Y); x.rotate(nn() * TAU); x.fillStyle = ["#33284A", "#4A3557", "#5E3E58"][i % 3]; x.beginPath(); x.ellipse(0, 0, 25, 9, 0, 0, TAU); x.fill(); x.restore(); }
    for (let i = 0; i < 13; i++) { const X = 968 + i * 18, Y = 60 + nn() * 40, l = 90 + nn() * 130; x.strokeStyle = "#7E2B3E"; x.lineWidth = 2.4; x.beginPath(); x.moveTo(X, Y); x.lineTo(X, Y + l); x.stroke(); for (let k = 0; k < l / 13; k++) { x.fillStyle = k % 2 ? "#F0526A" : "#FF8C8F"; x.beginPath(); x.arc(X + (nn() - 0.5) * 7, Y + 16 + k * 13, 6, 0, TAU); x.fill(); } }
  };

  return { W, H, P, H_: { nn, lg, rg, dg, troi, matTroi, may, nui, vom, cay, cau, song, bong, mai, cua, dat: (v) => (hat = v) } };
})();
