/* 360° Arena – Sân chơi: phần vẽ của trò Lật tranh. Gạch bông (gạch xi măng hoa) che bức tranh trong khung sơn son.
   L360.San.latVe:
     luoi(T, tl)          chia T mảnh thành cột × hàng cho hợp tỉ lệ rộng/cao của tranh → [cột, hàng]
     thuTu(T, cot, mam)   thứ tự lật: mép tranh trước, giữa tranh sau, có xáo; cùng mã phòng thì cùng thứ tự
     gach(kieu, d)        một viên gạch vuông cạnh d điểm ảnh (hai kiểu đặt so le; bốn góc ghép lại thành vòng tròn)
     khung(W, H, s)       khung sơn son thếp vàng, lòng trong W × H → { c, w, h, ox, oy } */
(function () {
  const San = window.L360.San, TAU = Math.PI * 2, M = { kem: "#F4E8CC", son: "#B5432B", ngoc: "#1E6163", vang: "#DDA83F", cham: "#233C63" };
  const R = (San.latVe = {});
  const the = {}, vai = (w, h) => { const c = document.createElement("canvas"); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };

  R.luoi = (T, tl) => {
    let hay = [4, 3], d = 1e9;
    for (let h = 2; h <= 7; h++) for (let c = 2; c <= 8; c++) if (c * h === T) { const o = (tl * h) / c, e = Math.abs(Math.log(o / 1.08)); if (e < d) ((d = e), (hay = [c, h])); }
    return hay;
  };
  R.thuTu = (T, cot, mam) => {
    let s = 0; for (const k of String(mam)) s = (s * 31 + k.charCodeAt(0)) >>> 0;
    const nn = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296), hang = T / cot;
    return Array.from({ length: T }, (_, i) => { const x = ((i % cot) + 0.5) / cot - 0.5, y = (Math.floor(i / cot) + 0.5) / hang - 0.5; return [i, nn() * 0.62 - Math.hypot(x, y) * 0.9]; }).sort((a, b) => a[1] - b[1]).map((x) => x[0]);
  };

  /* ---------- Gạch bông ---------- */
  const canh = (x, a, r1, r2, w, mau) => { x.save(); x.rotate(a); x.fillStyle = mau; x.beginPath(); x.moveTo(r1, 0); x.bezierCurveTo(r1 + (r2 - r1) * 0.22, -w, r1 + (r2 - r1) * 0.72, -w, r2, 0); x.bezierCurveTo(r1 + (r2 - r1) * 0.72, w, r1 + (r2 - r1) * 0.22, w, r1, 0); x.fill(); x.restore(); };
  const goc = (x, m1, m2, m3) => { for (let i = 0; i < 4; i++) { x.save(); x.rotate((i * TAU) / 4); x.translate(-50, -50); [[27, m1], [21, m2]].forEach(([r, m]) => { x.fillStyle = m; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, r, 0, TAU / 4); x.fill(); }); for (let k = 0; k < 3; k++) canh(x, (TAU / 4) * ((k + 0.5) / 3), 5, 19.5, 3, m3); x.restore(); } }; // bốn viên ghép lại thì bốn góc thành một bông hoa tròn
  const tron = (x, r, m) => { x.fillStyle = m; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fill(); };
  const VE = [
    (x) => { // nền kem, hoa tám cánh
      x.fillStyle = M.kem; x.fillRect(-50, -50, 100, 100);
      x.fillStyle = M.vang; for (let i = 0; i < 4; i++) { x.save(); x.rotate((i * TAU) / 4); x.beginPath(); x.moveTo(-13, -50); x.quadraticCurveTo(0, -45, 0, -36); x.quadraticCurveTo(0, -45, 13, -50); x.fill(); x.restore(); }
      goc(x, M.ngoc, M.kem, M.son);
      x.strokeStyle = M.ngoc; x.lineWidth = 1.7; x.beginPath(); x.arc(0, 0, 32.5, 0, TAU); x.stroke();
      for (let i = 0; i < 4; i++) canh(x, (i * TAU) / 4 + TAU / 8, 6, 30, 9.5, M.son);
      for (let i = 0; i < 4; i++) canh(x, (i * TAU) / 4, 6, 30.5, 7, M.cham);
      for (let i = 0; i < 4; i++) canh(x, (i * TAU) / 4 + TAU / 8, 11, 24, 3, M.kem);
      tron(x, 7.6, M.vang); tron(x, 3.2, M.son);
    },
    (x) => { // nền ngọc, ô trám và hoa sen bốn cánh
      x.fillStyle = M.ngoc; x.fillRect(-50, -50, 100, 100);
      goc(x, M.kem, M.ngoc, M.vang);
      x.fillStyle = M.kem; x.beginPath(); for (let i = 0; i < 4; i++) { const a = (i * TAU) / 4; x[i ? "lineTo" : "moveTo"](Math.cos(a) * 47, Math.sin(a) * 47); const b = a + TAU / 8; x.quadraticCurveTo(Math.cos(b) * 23, Math.sin(b) * 23, Math.cos(a + TAU / 4) * 47, Math.sin(a + TAU / 4) * 47); } x.fill();
      x.strokeStyle = M.son; x.lineWidth = 1.6; x.beginPath(); for (let i = 0; i < 4; i++) { const a = (i * TAU) / 4; x[i ? "lineTo" : "moveTo"](Math.cos(a) * 40, Math.sin(a) * 40); const b = a + TAU / 8; x.quadraticCurveTo(Math.cos(b) * 19, Math.sin(b) * 19, Math.cos(a + TAU / 4) * 40, Math.sin(a + TAU / 4) * 40); } x.stroke();
      for (let i = 0; i < 4; i++) canh(x, (i * TAU) / 4, 4, 34, 8, M.son);
      for (let i = 0; i < 4; i++) canh(x, (i * TAU) / 4, 9, 27, 3, M.vang);
      for (let i = 0; i < 4; i++) canh(x, (i * TAU) / 4 + TAU / 8, 4, 17, 4.6, M.cham);
      tron(x, 5.4, M.vang); tron(x, 2.2, M.kem);
    }
  ];
  R.gach = (kieu, d) => {
    const k = `${kieu}|${Math.round(d)}`; if (the[k]) return the[k];
    const c = vai(d, d), x = c.getContext("2d"), s = c.width / 100;
    x.setTransform(s, 0, 0, s, c.width / 2, c.height / 2); VE[kieu % 2](x);
    // men hơi bóng, mép vát nhẹ
    let g = x.createLinearGradient(-50, -50, 50, 50); g.addColorStop(0, "rgba(255,255,255,.22)"); g.addColorStop(0.42, "rgba(255,255,255,.03)"); g.addColorStop(1, "rgba(20,10,30,.2)"); x.fillStyle = g; x.fillRect(-50, -50, 100, 100);
    x.fillStyle = "rgba(255,255,255,.34)"; x.fillRect(-50, -50, 100, 1.3); x.fillRect(-50, -50, 1.3, 100); x.fillStyle = "rgba(20,10,24,.42)"; x.fillRect(-50, 48.7, 100, 1.3); x.fillRect(48.7, -50, 1.3, 100);
    return (the[k] = c);
  };

  /* ---------- Khung sơn son thếp vàng ---------- */
  R.khung = (W, H, s) => {
    const D = 34, L = 22, w = W + (D + L) * 2, h = H + (D + L) * 2, c = vai(w * s, h * s), x = c.getContext("2d"), o = D + L;
    x.setTransform(s, 0, 0, s, 0, 0);
    const vuong = (l, r) => { x.beginPath(); x.roundRect(o - l, o - l, W + l * 2, H + l * 2, r); };
    x.save(); x.shadowColor = "rgba(4,2,12,.7)"; x.shadowBlur = 26 * s; x.shadowOffsetY = 12 * s; x.fillStyle = "#5A130E"; vuong(D, 12); x.fill(); x.restore();
    let g = x.createLinearGradient(0, o - D, 0, o + H + D); g.addColorStop(0, "#A32B1D"); g.addColorStop(0.5, "#7C1C13"); g.addColorStop(1, "#4E100B"); x.fillStyle = g; vuong(D, 12); x.fill();
    g = x.createLinearGradient(0, 0, w, h); ["#FFE9A8", "#D9A038", "#FFF0BC", "#B87A22", "#F6CF73"].forEach((m, i) => g.addColorStop(i / 4, m));
    x.strokeStyle = g; x.lineWidth = 4; vuong(D - 3, 10); x.stroke(); x.lineWidth = 6; vuong(4, 3); x.stroke();
    // dây hoa văn chữ công chạy quanh, bốn góc là lá đề
    x.fillStyle = g; x.globalAlpha = 0.9; const cham = (X, Y) => { x.beginPath(); x.arc(X, Y, 3, 0, TAU); x.fill(); }, trong = D / 2 + 2;
    const nx = Math.round(W / 46), ny = Math.round(H / 46); for (let i = 1; i < nx; i++) [o - trong, o + H + trong].forEach((Y) => { const X = o + (W * i) / nx; if (i % 2) { x.save(); x.translate(X, Y); x.rotate(TAU / 8); x.fillRect(-4.6, -4.6, 9.2, 9.2); x.restore(); } else cham(X, Y); });
    for (let i = 1; i < ny; i++) [o - trong, o + W + trong].forEach((X) => { const Y = o + (H * i) / ny; if (i % 2) { x.save(); x.translate(X, Y); x.rotate(TAU / 8); x.fillRect(-4.6, -4.6, 9.2, 9.2); x.restore(); } else cham(X, Y); });
    x.globalAlpha = 1;
    x.save(); vuong(D, 12); x.clip();
    [[0, 0, 0], [1, 0, 1], [1, 1, 2], [0, 1, 3]].forEach(([a, b, q]) => {
      x.save(); x.translate(o + W * a + (a ? 1 : -1) * D, o + H * b + (b ? 1 : -1) * D); x.rotate((q * TAU) / 4);
      const v = x.createLinearGradient(0, 0, 44, 44); v.addColorStop(0, "#FFE7A3"); v.addColorStop(0.45, "#D29A35"); v.addColorStop(1, "#A9701F"); x.fillStyle = v;
      const la = () => { x.beginPath(); x.moveTo(0, 0); x.lineTo(66, 0); x.bezierCurveTo(56, 5, 54, 14, 44, 15); x.bezierCurveTo(36, 16, 32, 22, 29, 29); x.bezierCurveTo(22, 32, 16, 36, 15, 44); x.bezierCurveTo(14, 54, 5, 56, 0, 66); x.closePath(); };
      la(); x.fill(); x.strokeStyle = "#5A130E"; x.lineWidth = 1.6; x.stroke(); x.save(); x.translate(6, 6); x.scale(0.7, 0.7); la(); x.strokeStyle = "rgba(110,40,14,.55)"; x.lineWidth = 2; x.stroke(); x.restore();
      x.translate(17, 17); for (let i = 0; i < 6; i++) { x.save(); x.rotate((i * TAU) / 6); x.fillStyle = "#8E2217"; x.beginPath(); x.ellipse(5.4, 0, 3.9, 2.2, 0, 0, TAU); x.fill(); x.restore(); } x.fillStyle = "#FFF1BE"; x.beginPath(); x.arc(0, 0, 2.4, 0, TAU); x.fill(); x.restore();
    });
    x.restore();
    x.fillStyle = "#1B1024"; vuong(0, 0); x.fill();
    return { c, w, h, ox: o, oy: o };
  };
})();
