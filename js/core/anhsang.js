/* 360° Arena – hệ ánh sáng dùng chung cho mọi màn (màn chiếu, máy học sinh, sân chơi).
   Mọi quầng sáng, chùm sáng đều vẽ sẵn thành ảnh nhỏ rồi mới dán, nên máy yếu vẫn mượt. Hai mặt vẽ: "mềm" (ánh sáng, nửa độ mịn, hoà kiểu screen)
   và "nét" (giấy kim, đốm sao). Không có việc gì thì vòng vẽ tự nghỉ.

   DÙNG NHANH
   const s = L360.Sang.lop(el, { z: 5 });           // phủ lên el (el phải position khác static); toạ độ theo điểm CSS của el, hoặc đặt {rong, cao} để dùng khung ảo 1600×900
   s.no(x, y, { mau, co, t, manh })                  // nở sáng tại một điểm: đầu thanh điểm, nút, chỗ chạm
   s.vong(x, y, { mau, co, t })                      // vòng sáng lan ra: nhịp trống, nhấn nút lớn, lên trại
   s.bay({x,y}, {x,y}, { mau, so, t, cong, xong })   // đốm sáng bay theo đường cong tới đích (điểm về thanh điểm)
   s.phao(x, y, { goc, luc, so, mau })               // giấy kim phụt ra, lật mặt lấp lánh
   s.kim({ so, mau })                                // bụi kim rơi chậm khắp khung; s.kim(null) để ngừng
   s.den("a", { x, y, tx, ty, rong, mau, manh })     // đèn rọi từ (x,y) tới (tx,ty); gọi lại cùng tên để di chuyển êm; s.den("a", null) tắt
   s.tia("w", { x, y, co, mau, manh })               // quầng tia xoay chậm phía sau người thắng; null để tắt
   s.hat({ kieu: "bui"|"dom"|"tan"|"tuyet", so, mau, vung:[x0,y0,x1,y1] })  // hạt lơ lửng trong không khí
   s.hoi() → đang vẽ hay nghỉ · s.huy()
   L360.Sang.quet(el, { mau, t })                    // một vệt sáng lướt ngang qua thẻ, thanh, nút (CSS)
   L360.Sang.mau(gốc, chủ đề)                         // đặt biến màu đèn --den, --den2, --vien-sang lên một phần tử theo L360.Canh
   L360.Sang.muc()                                   // 0 yên tĩnh · 1 nhẹ · 2 đủ; tự hạ khi máy chậm. L360.Sang.muc(n) để đặt tay */
(function () {
  const L360 = (window.L360 = window.L360 || {}), Sang = (L360.Sang = {});
  const TAU = Math.PI * 2, kep = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), rd = Math.random;
  const yen = !!(window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches);
  let MUC = yen ? 0 : (navigator.hardwareConcurrency || 4) <= 2 && /Android/.test(navigator.userAgent) ? 1 : 2;
  Sang.muc = (n) => { if (n != null) MUC = kep(n | 0, 0, 2); return MUC; };

  /* ---------- Màu ---------- */
  const rgb = (c) => { if (Array.isArray(c)) return c; const h = String(c || "#fff").replace("#", ""), f = h.length === 3 ? h.replace(/./g, "$&$&") : h; return [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16) || 0); };
  const pha = (a, b, t) => rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * t));
  const css = (c, a) => { const [r, g, b] = rgb(c); return `rgba(${r},${g},${b},${a})`; };
  Sang.css = css; Sang.pha = pha;

  /* ---------- Ảnh vẽ sẵn ---------- */
  const mk = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h || w; return c; };
  const NHO = new Map();
  const san = (k, f) => { let v = NHO.get(k); if (!v) { if (NHO.size > 160) NHO.clear(); NHO.set(k, (v = f())); } return v; };
  // quầng tròn: lõi sáng gần trắng, rìa tan rất êm
  const quang = (m) => san("q" + m, () => { const r = 96, c = mk(r * 2), x = c.getContext("2d"), g = x.createRadialGradient(r, r, 0, r, r, r), t = pha(m, "#ffffff", 0.72);
    [[0, t, 1], [0.08, t, 0.86], [0.2, pha(m, "#ffffff", 0.3), 0.5], [0.38, m, 0.22], [0.6, m, 0.075], [0.82, m, 0.016], [1, m, 0]].forEach(([p, k, a]) => g.addColorStop(p, css(k, a)));
    x.fillStyle = g; x.fillRect(0, 0, r * 2, r * 2); return c; });
  // quầng dịu, không có lõi: vũng sáng trên đất, hào quang
  const diu = (m) => san("d" + m, () => { const r = 96, c = mk(r * 2), x = c.getContext("2d"), g = x.createRadialGradient(r, r, 0, r, r, r);
    [[0, 0.5], [0.25, 0.4], [0.5, 0.2], [0.75, 0.06], [1, 0]].forEach(([p, a]) => g.addColorStop(p, css(m, a))); x.fillStyle = g; x.fillRect(0, 0, r * 2, r * 2); return c; });
  const vanh = (m) => san("v" + m, () => { const r = 128, c = mk(r * 2), x = c.getContext("2d"), g = x.createRadialGradient(r, r, 0, r, r, r), t = pha(m, "#ffffff", 0.55);
    [[0.62, 0], [0.8, 0.1], [0.91, 0.55], [0.945, 1], [0.97, 0.45], [1, 0]].forEach(([p, a]) => g.addColorStop(p, css(p > 0.9 ? t : m, a))); x.fillStyle = g; x.fillRect(0, 0, r * 2, r * 2); return c; });
  // đốm sao bốn cánh
  const sao = (m) => san("s" + m, () => { const r = 48, c = mk(r * 2), x = c.getContext("2d"), t = pha(m, "#ffffff", 0.75); x.translate(r, r); x.globalCompositeOperation = "lighter";
    for (let i = 0; i < 2; i++) { x.save(); x.rotate((i * Math.PI) / 2); x.scale(1, 0.045); const g = x.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, css(t, 1)); g.addColorStop(0.35, css(m, 0.5)); g.addColorStop(1, css(m, 0)); x.fillStyle = g; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fill(); x.restore(); }
    const g = x.createRadialGradient(0, 0, 0, 0, 0, r * 0.3); g.addColorStop(0, css("#ffffff", 1)); g.addColorStop(1, css(m, 0)); x.fillStyle = g; x.beginPath(); x.arc(0, 0, r * 0.3, 0, TAU); x.fill(); return c; });
  // chùm đèn rọi: tính từng điểm ảnh để mép mềm, có vân bụi mảnh chạy dọc; gốc ở giữa cạnh trên
  const chum = (m) => san("c" + m, () => { const W = 160, H = 320, c = mk(W, H), x = c.getContext("2d"), d = x.createImageData(W, H), [r, g, b] = rgb(m), van = Array.from({ length: 9 }, () => [rd() * 2 - 1, 0.04 + rd() * 0.09, 0.08 + rd() * 0.2]);
    for (let j = 0; j < H; j++) { const v = j / H, nua = 0.07 + 0.93 * v; for (let i = 0; i < W; i++) { const u = ((i + 0.5) / W) * 2 - 1, k = u / nua; if (k < -1 || k > 1) continue; let a = Math.pow(1 - k * k, 1.6); let s = 0; for (const [p, w, n] of van) s += n * Math.exp(-((k - p) * (k - p)) / (2 * w * w)); a *= (0.62 + s * 0.6) * Math.pow(1 - v, 0.75) * Math.min(1, v * 14 + 0.25) * (0.5 + 0.28 / (0.3 + v)); const o = (j * W + i) * 4, t = Math.max(0, 1 - v * 3.2) * 0.6; d.data[o] = r + (255 - r) * t; d.data[o + 1] = g + (255 - g) * t; d.data[o + 2] = b + (255 - b) * t; d.data[o + 3] = kep(a) * 255; } }
    x.putImageData(d, 0, 0); return c; });
  // bánh xe tia sáng
  const banh = (m) => san("b" + m, () => { const r = 200, c = mk(r * 2), x = c.getContext("2d"), d = x.createImageData(r * 2, r * 2), [R, G, B] = rgb(m);
    for (let j = 0; j < r * 2; j++) for (let i = 0; i < r * 2; i++) { const X = i - r, Y = j - r, q = Math.hypot(X, Y) / r; if (q >= 1) continue; const g = Math.atan2(Y, X), n = 0.5 + 0.5 * Math.cos(g * 9), n2 = 0.5 + 0.5 * Math.cos(g * 14 + 1.3), a = (Math.pow(n, 5) * 0.75 + Math.pow(n2, 7) * 0.45) * Math.pow(1 - q, 1.35) * Math.min(1, q * 5), o = (j * r * 2 + i) * 4; d.data[o] = R; d.data[o + 1] = G; d.data[o + 2] = B; d.data[o + 3] = kep(a) * 255; }
    x.putImageData(d, 0, 0); return c; });
  Object.assign(Sang, { quang, diu, vanh, sao, chum, banh });

  /* ---------- Vòng vẽ chung ---------- */
  const DS = new Set(); let raf = 0, truoc = 0, dem = 0, tong = 0, cham = 0;
  const chay = () => { if (!raf) { truoc = performance.now(); raf = requestAnimationFrame(nhip); } };
  function nhip(now) {
    raf = 0; const g = now - truoc, dt = Math.min(0.05, g / 1000); truoc = now; let ban = false;
    DS.forEach((s) => { if (s._ve(dt)) ban = true; });
    if (ban) raf = requestAnimationFrame(nhip);
    if (g < 300) { tong += g; if (++dem >= 80) { const tb = tong / dem; dem = tong = 0; if (tb > 27 && MUC > 0) { if (++cham >= 2) { MUC--; cham = 0; DS.forEach((s) => s._kich()); } } else cham = 0; } }
  }
  const ra = (t) => 1 - Math.pow(1 - t, 3), vao = (t) => t * t * t, em = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  Sang.lop = (el, o = {}) => {
    const mem = mk(2), net = mk(2), A = mem.getContext("2d"), B = net.getContext("2d");
    [mem, net].forEach((c, i) => { c.className = "sg-lop"; c.setAttribute("aria-hidden", "true"); c.style.cssText = `position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:${o.z || 0};${i ? "" : "mix-blend-mode:screen"}`; });
    if (o.truoc) el.prepend(mem, net); else el.append(mem, net);
    let W = 0, H = 0, k = 1, ox = 0, oy = 0, km = 0.5, kn = 1, sach = [true, true], tg = 0;
    const N = [], V = [], Y = [], P = [], K = [], HT = [], D = new Map(), T = new Map(); let kim = null;
    const kich = () => {
      const w = el.clientWidth || 1, h = el.clientHeight || 1, d = window.devicePixelRatio || 1; W = w; H = h;
      if (o.rong) { k = o.phu ? Math.max(w / o.rong, h / o.cao) : Math.min(w / o.rong, h / o.cao); ox = (w - o.rong * k) / 2; oy = (h - o.cao * k) / 2; }
      km = [0.34, 0.42, 0.55][MUC]; kn = Math.min(d, [0.8, 1, 1.35][MUC]);
      [[mem, km], [net, kn]].forEach(([c, s]) => { const a = Math.round(w * s), b = Math.round(h * s); if (c.width !== a || c.height !== b) { c.width = a; c.height = b; } }); sach = [true, true]; chay();
    };
    // dán ảnh tâm (X,Y), rộng w cao h theo toạ độ dùng
    const dan = (x, s, img, X, Y, w, h, a, goc) => { if (a <= 0.004) return; x.globalAlpha = a > 1 ? 1 : a; const px = (ox + X * k) * s, py = (oy + Y * k) * s, pw = w * k * s, ph = h * k * s; if (goc) { x.setTransform(Math.cos(goc), Math.sin(goc), -Math.sin(goc), Math.cos(goc), px, py); x.drawImage(img, -pw / 2, -ph / 2, pw, ph); x.setTransform(1, 0, 0, 1, 0, 0); } else x.drawImage(img, px - pw / 2, py - ph / 2, pw, ph); };
    const bez = (b, t) => { const u = 1 - t; return [u * u * b.a.x + 2 * u * t * b.c.x + t * t * b.b.x, u * u * b.a.y + 2 * u * t * b.c.y + t * t * b.b.y]; };
    const S = {
      get rong() { return o.rong || W; }, get cao() { return o.cao || H; },
      no(x, y, { mau = "#FFD27A", co = 130, t = 620, manh = 1, cho = 0 } = {}) { N.push({ x, y, mau, co, t: t / 1000, manh, g: -cho / 1000 }); if (N.length > 90) N.shift(); chay(); return S; },
      vong(x, y, { mau = "#FFD27A", co = 220, t = 720, manh = 0.9, det = 1, cho = 0 } = {}) { if (MUC) V.push({ x, y, mau, co, t: t / 1000, manh, det, g: -cho / 1000 }); chay(); return S; },
      bay(a, b, { mau = "#FFD27A", so = 5, t = 640, cong = 0.28, co = 26, xong, le = 40 } = {}) {
        if (!MUC) { S.no(b.x, b.y, { mau, co: co * 4 }); xong && setTimeout(xong, 60); return S; }
        const dx = b.x - a.x, dy = b.y - a.y, n = MUC < 2 ? Math.ceil(so / 2) : so;
        for (let i = 0; i < n; i++) { const l = (rd() - 0.5) * 0.5 + (i % 2 ? cong : -cong * 0.55), f = { x: a.x + (rd() - 0.5) * 26, y: a.y + (rd() - 0.5) * 18 }; Y.push({ a: f, b, c: { x: (f.x + b.x) / 2 - dy * l, y: (f.y + b.y) / 2 + dx * l * 0.6 - 20 }, mau, co: co * (0.7 + rd() * 0.6), t: (t / 1000) * (0.86 + rd() * 0.28), g: -(i * le) / 1000, xong: i === 0 ? xong : null }); }
        chay(); return S;
      },
      phao(x, y, { goc = -90, xoe = 34, luc = 1, so = 60, mau = ["#FFD36B", "#FFF3D0", "#FF8A5C", "#6FE0C8", "#7FB4FF"] } = {}) {
        const n = Math.round(so * [0.25, 0.6, 1][MUC]);
        for (let i = 0; i < n; i++) { const g = ((goc + (rd() + rd() - 1) * xoe) * Math.PI) / 180, v = (560 + rd() * 760) * luc; P.push({ x, y, vx: Math.cos(g) * v, vy: Math.sin(g) * v, w: 7 + rd() * 9, h: 4 + rd() * 6, q: rd() * TAU, vq: (rd() - 0.5) * 9, l: rd() * TAU, vl: 6 + rd() * 11, dau: rd() * TAU, m: rgb(mau[(rd() * mau.length) | 0]), t: 2.4 + rd() * 1.5, g: 0, tron: rd() < 0.16 }); }
        while (P.length > 420) P.shift(); S.no(x, y, { co: 260 * luc, t: 420, mau: mau[0] }); chay(); return S;
      },
      kim(c) { kim = c && MUC ? { so: Math.round((c.so || 60) * (MUC < 2 ? 0.5 : 1)), mau: c.mau || "#FFD98A" } : null; if (!kim) K.forEach((q) => (q.tan = true)); chay(); return S; },
      hat(c) {
        if (!c) { HT.forEach((q) => (q.tan = true)); return S; }
        const n = Math.round((c.so || 30) * [0, 0.5, 1][MUC]), z = c.vung || [0, 0, S.rong, S.cao];
        for (let i = 0; i < n; i++) HT.push({ kieu: c.kieu || "bui", mau: c.mau || "#FFE2AE", z, x: z[0] + rd() * (z[2] - z[0]), y: z[1] + rd() * (z[3] - z[1]), s: rd() * TAU, s2: rd() * TAU, c: 0.5 + rd(), a: 0 }); chay(); return S;
      },
      den(ten, c) {
        let d = D.get(ten); if (!c) { if (d) d.tat = true; chay(); return S; }
        if (!d) { d = { x: c.x, y: c.y, tx: c.tx, ty: c.ty, rong: c.rong || 260, mau: c.mau || "#FFE7B8", manh: 0, s: rd() * TAU }; D.set(ten, d); }
        d.tat = false; d.dich = Object.assign({}, d.dich, c, { manh: c.manh == null ? (d.dich ? d.dich.manh : 0.8) : c.manh }); if (c.mau) d.mau = c.mau; chay(); return S;
      },
      tia(ten, c) { let d = T.get(ten); if (!c) { if (d) d.tat = true; chay(); return S; } if (!d) { d = { a: 0, q: rd() * TAU }; T.set(ten, d); } Object.assign(d, { mau: "#FFD98A", co: 620, manh: 0.6, toc: 0.12, tat: false }, c); chay(); return S; },
      hoi: () => !!raf, _kich: kich,
      huy() { DS.delete(S); ro && ro.disconnect(); mem.remove(); net.remove(); },
      _ve(dt) {
        if (!el.isConnected) { DS.delete(S); ro && ro.disconnect(); return false; }
        tg += dt; const coMem = N.length || V.length || Y.length || HT.length || D.size || T.size, coNet = P.length || K.length || kim;
        if (coMem || !sach[0]) { A.setTransform(1, 0, 0, 1, 0, 0); A.globalAlpha = 1; A.globalCompositeOperation = "source-over"; A.clearRect(0, 0, mem.width, mem.height); A.globalCompositeOperation = "lighter"; sach[0] = !coMem; }
        if (coNet || !sach[1]) { B.setTransform(1, 0, 0, 1, 0, 0); B.globalAlpha = 1; B.globalCompositeOperation = "source-over"; B.clearRect(0, 0, net.width, net.height); sach[1] = !coNet; }
        // bánh tia
        T.forEach((d, i) => { d.a += ((d.tat ? 0 : d.manh) - d.a) * Math.min(1, dt * 3.2); d.q += dt * d.toc; if (d.tat && d.a < 0.01) return T.delete(i); const c = d.co * (1 + Math.sin(tg * 1.3) * 0.02); dan(A, km, banh(d.mau), d.x, d.y, c, c, d.a, d.q); dan(A, km, banh(d.mau), d.x, d.y, c * 0.8, c * 0.8, d.a * 0.55, -d.q * 1.4); dan(A, km, diu(d.mau), d.x, d.y, c * 0.9, c * 0.9, d.a * 0.75); });
        // đèn rọi
        D.forEach((d, i) => {
          const z = d.dich, e = Math.min(1, dt * 4.2); d.x += (z.x - d.x) * e; d.y += (z.y - d.y) * e; d.tx += (z.tx - d.tx) * e; d.ty += (z.ty - d.ty) * e; d.rong += ((z.rong || d.rong) - d.rong) * e; d.manh += ((d.tat ? 0 : z.manh) - d.manh) * Math.min(1, dt * 5); if (d.tat && d.manh < 0.01) return D.delete(i);
          const l = z.lac === false || !MUC ? 0 : Math.sin(tg * 0.9 + d.s) * 10, dx = d.tx + l - d.x, dy = d.ty - d.y, dai = Math.hypot(dx, dy), g = Math.atan2(dy, dx) - Math.PI / 2;
          A.globalAlpha = kep(d.manh * (0.94 + Math.sin(tg * 7 + d.s) * 0.02)); const px = (ox + d.x * k) * km, py = (oy + d.y * k) * km, s = k * km; A.setTransform(Math.cos(g) * s, Math.sin(g) * s, -Math.sin(g) * s, Math.cos(g) * s, px, py); A.drawImage(chum(d.mau), -d.rong / 2, 0, d.rong, dai * 1.04); A.setTransform(1, 0, 0, 1, 0, 0);
          if (z.vung !== false) dan(A, km, diu(d.mau), d.tx + l, d.ty, d.rong * 1.25, d.rong * 0.34, d.manh * 0.95);
          dan(A, km, quang(d.mau), d.x, d.y, 90, 90, d.manh * 0.9);
        });
        // hạt trong không khí
        for (let i = HT.length - 1; i >= 0; i--) { const q = HT[i], w = q.z[2] - q.z[0], h = q.z[3] - q.z[1]; q.a += ((q.tan ? 0 : 1) - q.a) * Math.min(1, dt * 1.6); if (q.tan && q.a < 0.02) { HT.splice(i, 1); continue; }
          let a, c; if (q.kieu === "tan") { q.y -= dt * (30 + 46 * q.c); q.x += Math.sin(tg * 1.7 + q.s) * dt * 26; a = 0.35 + 0.45 * Math.abs(Math.sin(tg * 5 + q.s2)); c = 9 + 9 * q.c; } else if (q.kieu === "dom") { q.x += Math.cos(tg * 0.5 + q.s) * dt * 22; q.y += Math.sin(tg * 0.7 + q.s2) * dt * 18; a = Math.pow(Math.max(0, Math.sin(tg * 1.1 * q.c + q.s)), 3); c = 22 + 16 * q.c; } else if (q.kieu === "tuyet") { q.y += dt * (24 + 30 * q.c); q.x += Math.sin(tg * 0.8 + q.s) * dt * 18; a = 0.55; c = 9 + 6 * q.c; } else { q.y -= dt * 5 * q.c; q.x += Math.sin(tg * 0.35 + q.s) * dt * 9; a = 0.1 + 0.3 * Math.pow(0.5 + 0.5 * Math.sin(tg * 0.9 * q.c + q.s2), 2); c = 7 + 9 * q.c; }
          if (q.y < q.z[1] - 20) q.y += h + 40; if (q.y > q.z[3] + 20) q.y -= h + 40; if (q.x < q.z[0] - 20) q.x += w + 40; if (q.x > q.z[2] + 20) q.x -= w + 40; dan(A, km, quang(q.mau), q.x, q.y, c, c, a * q.a); }
        for (let i = V.length - 1; i >= 0; i--) { const q = V[i]; q.g += dt; if (q.g < 0) continue; const t = q.g / q.t; if (t >= 1) { V.splice(i, 1); continue; } const c = q.co * (0.18 + 0.82 * ra(t)); dan(A, km, vanh(q.mau), q.x, q.y, c, c * q.det, q.manh * (1 - t) * (1 - t)); }
        for (let i = N.length - 1; i >= 0; i--) { const q = N[i]; q.g += dt; if (q.g < 0) continue; const t = q.g / q.t; if (t >= 1) { N.splice(i, 1); continue; } const a = t < 0.12 ? t / 0.12 : Math.pow(1 - (t - 0.12) / 0.88, 2.1), c = q.co * (0.55 + 0.45 * ra(Math.min(1, t * 2.4))); dan(A, km, quang(q.mau), q.x, q.y, c, c, a * q.manh); if (MUC > 1 && q.co > 90 && t < 0.6) dan(A, km, sao(q.mau), q.x, q.y, q.co * 1.25 * (0.6 + t), q.co * 1.25 * (0.6 + t), a * 0.75 * q.manh); }
        for (let i = Y.length - 1; i >= 0; i--) { const q = Y[i]; q.g += dt; if (q.g < 0) continue; const t = q.g / q.t; if (t >= 1) { Y.splice(i, 1); N.push({ x: q.b.x, y: q.b.y, mau: q.mau, co: q.co * 3.4, t: 0.42, manh: 0.8, g: 0 }); q.xong && q.xong(); continue; } const e = em(t); for (let j = 0; j < 6; j++) { const u = e - j * 0.028; if (u < 0) break; const [x, y] = bez(q, u), c = q.co * (1 - j * 0.12); dan(A, km, quang(q.mau), x, y, c, c, (1 - j / 6) * 0.9); } }
        // giấy kim
        for (let i = P.length - 1; i >= 0; i--) { const q = P[i]; q.g += dt; if (q.g > q.t) { P.splice(i, 1); continue; } const c = Math.exp(-dt * 2.6); q.vx *= c; q.vy = q.vy * c + 760 * dt * 0.62; q.dau += dt * 3; q.x += (q.vx + Math.sin(q.dau) * 34) * dt; q.y += q.vy * dt; q.q += q.vq * dt; q.l += q.vl * dt; const f = Math.cos(q.l), sg = 0.62 + 0.5 * Math.abs(f), tr = f > 0.86 ? (f - 0.86) * 5 : 0, a = kep((q.t - q.g) * 2.2), s = k * kn, [r, g, b] = q.m; B.globalAlpha = a; B.fillStyle = `rgb(${kep(r * sg + 255 * tr, 0, 255) | 0},${kep(g * sg + 255 * tr, 0, 255) | 0},${kep(b * sg + 255 * tr, 0, 255) | 0})`; const cs = Math.cos(q.q), sn = Math.sin(q.q); B.setTransform(cs * s, sn * s, -sn * f * s, cs * f * s, (ox + q.x * k) * kn, (oy + q.y * k) * kn); if (q.tron) { B.beginPath(); B.arc(0, 0, q.h * 0.62, 0, TAU); B.fill(); } else B.fillRect(-q.w / 2, -q.h / 2, q.w, q.h); }
        // bụi kim rơi
        if (kim) while (K.length < kim.so) K.push({ x: rd() * S.rong, y: K.length < kim.so * 0.6 && tg < 0.2 ? rd() * S.cao : -20 - rd() * 260, v: 34 + rd() * 62, s: rd() * TAU, l: rd() * TAU, c: 0.6 + rd() * 0.9, mau: kim.mau });
        if (K.length) { B.setTransform(1, 0, 0, 1, 0, 0); for (let i = K.length - 1; i >= 0; i--) { const q = K[i]; q.y += q.v * dt; q.x += Math.sin(tg * 0.9 + q.s) * 16 * dt; q.l += dt * (2 + q.c * 2); if (q.y > S.cao + 20) { if (q.tan) { K.splice(i, 1); continue; } q.y = -20; q.x = rd() * S.rong; } const n = Math.pow(Math.abs(Math.sin(q.l)), 9); dan(B, kn, quang(q.mau), q.x, q.y, 6 * q.c, 6 * q.c, 0.5 + 0.4 * n); if (n > 0.5) dan(B, kn, sao(q.mau), q.x, q.y, 30 * q.c * n, 30 * q.c * n, n * 0.9); } }
        return !!(N.length || V.length || Y.length || HT.length || D.size || T.size || P.length || K.length || kim);
      }
    };
    const ro = typeof ResizeObserver === "function" ? new ResizeObserver(kich) : null; ro && ro.observe(el); DS.add(S); kich(); return S;
  };

  /* ---------- Vệt sáng lướt qua một phần tử (thẻ, thanh, nút) ---------- */
  Sang.quet = (el, { mau, t = 620, manh = 1 } = {}) => {
    if (!el || !MUC) return; const i = document.createElement("i"); i.className = "sg-quet"; i.setAttribute("aria-hidden", "true"); i.style.cssText = `--t:${t}ms;--a:${manh};${mau ? `--m:${rgb(mau).join(" ")}` : ""}`;
    if (getComputedStyle(el).position === "static") el.style.position = "relative"; el.append(i); const x = () => i.remove(); i.addEventListener("animationend", x); setTimeout(x, t + 200);
  };
  /* ---------- Màu đèn theo chủ đề ---------- */
  Sang.mau = (goc, id) => {
    const C = L360.Canh && L360.Canh.get(id); if (!C || !goc) return; const m = C.mau, s = C.sang || {};
    const d = s.den || m.nhan, v = s.vien || pha(d, "#ffffff", 0.45), t = s.troi || m.nen2; goc.style.setProperty("--den", css(d, 1)); goc.style.setProperty("--den-rgb", rgb(d).join(" ")); goc.style.setProperty("--den2-rgb", rgb(m.nhan2).join(" ")); goc.style.setProperty("--vien-rgb", rgb(v).join(" ")); goc.style.setProperty("--troi-rgb", rgb(t).join(" ")); goc.style.setProperty("--toi-rgb", rgb(pha(m.nen, "#05070B", 0.45)).join(" "));
    goc.classList.toggle("sg-sang", !C.toi);
  };
  /* ---------- Kính mờ: làm sẵn một ảnh cảnh thật mờ rồi dùng làm nền cho .kinh, khớp đúng vị trí trên cảnh ----------
     Sang.kinh(gốc, chủ đề, { rong:1600, cao:900, doc }) một lần; rồi Sang.khop(gốc) mỗi khi bố cục đổi (đọc vị trí từng .kinh). */
  Sang.kinh = (goc, id, { rong = 1600, cao = 900, doc } = {}) => new Promise((ok) => {
    const C = L360.Canh; if (!C) return ok(false); const im = new Image(); im.crossOrigin = "anonymous";
    im.onload = () => {
      // thu rất nhỏ rồi phóng lại nhiều nhịp, mỗi nhịp chồng bốn bản lệch nhau: mờ êm như kính thật, chạy trên mọi trình duyệt
      let a = mk(doc ? 36 : 64, doc ? 64 : 36), x = a.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(im, 0, 0, a.width, a.height);
      for (const f of [2, 2, 2]) { const b = mk(a.width * f, a.height * f), y = b.getContext("2d"); y.imageSmoothingEnabled = true; y.imageSmoothingQuality = "high"; y.drawImage(a, 0, 0, b.width, b.height); y.globalAlpha = 0.5; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([p, q], i) => { y.globalAlpha = 1 / (i + 2); y.drawImage(a, p * f * 0.9, q * f * 0.9, b.width, b.height); }); a = b; }
      goc.style.setProperty("--kinh-anh", `url(${a.toDataURL("image/jpeg", 0.86)})`); goc.style.setProperty("--kinh-w", rong + "px"); goc.style.setProperty("--kinh-h", cao + "px"); Sang.khop(goc); ok(true);
    };
    im.onerror = () => ok(false); im.src = C.anh(id, doc ? "doc" : "nen");
  });
  Sang.khop = (goc) => { const g = goc.getBoundingClientRect(), k = goc.offsetWidth ? g.width / goc.offsetWidth : 1; goc.querySelectorAll(".kinh").forEach((e) => { const r = e.getBoundingClientRect(); e.style.setProperty("--kx", ((r.left - g.left) / k).toFixed(1)); e.style.setProperty("--ky", ((r.top - g.top) / k).toFixed(1)); }); };
  document.addEventListener("visibilitychange", () => { if (!document.hidden && DS.size) chay(); });
})();
