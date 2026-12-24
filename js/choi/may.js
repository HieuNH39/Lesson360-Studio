/* 360° Arena – bộ máy trò chơi 2.5D chạy trên máy học sinh (canvas 2D, không cần WebGL).
   Lo phần chung cho mọi trò: sân khấu, hình vẽ SVG đổi sẵn thành ảnh, hạt sáng, nhân vật cử động theo khớp, trùm, điều khiển chạm/chuột/phím, bảng thông tin, âm thanh.
   Mỗi trò nằm ở một tệp riêng trong js/choi và đăng kí vào CHOI.TRO[mã kiểu chơi]. Hình cảnh vật ở js/choi/hinh.js. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const CH = (L360.CHOI = { TRO: {} });
  const kep = (x, a, b) => Math.max(a, Math.min(b, x));
  const tron = (a, b, t) => a + (b - a) * t;
  const muot = (x) => x * x * (3 - 2 * x);
  // Đuổi mượt, không phụ thuộc số hình mỗi giây
  const duoi = (a, b, k, dt) => b + (a - b) * Math.exp(-k * dt);
  Object.assign(CH, { kep, tron, muot, duoi });
  // Số ngẫu nhiên theo mã phòng: mọi máy trong phòng gặp cùng một bản đồ
  CH.xx = (s) => { let a = (typeof s === "number" ? s : u.hash(String(s))) >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

  // Safari trước bản 16 chưa có roundRect
  const RR = window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype;
  if (RR && !RR.roundRect) RR.roundRect = function (x, y, w, h, r) {
    const l = [].concat(r == null ? 0 : r), g = Math.min(Math.abs(w), Math.abs(h)) / 2, [a, b, c, d] = (l.length === 1 ? [l[0], l[0], l[0], l[0]] : l.length === 2 ? [l[0], l[1], l[0], l[1]] : l.length === 3 ? [l[0], l[1], l[2], l[1]] : l).map((v) => Math.min(Math.max(0, v), g));
    this.moveTo(x + a, y); this.arcTo(x + w, y, x + w, y + h, b); this.arcTo(x + w, y + h, x, y + h, c); this.arcTo(x, y + h, x, y, d); this.arcTo(x, y, x + w, y, a); this.closePath();
  };
  /* ---------- Hình ---------- */
  const DPR = () => Math.min(2, window.devicePixelRatio || 1), ANH = {}, HV = {}, NET = { n: 1 }; // NET.n: số điểm ảnh thật cho một điểm màn hình
  CH.anh = (url) => ANH[url] || (ANH[url] = new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => (delete ANH[url], no(new Error("Không tải được " + url))); i.src = url; }));
  // SVG → ảnh vẽ nhanh. h: [svg, rộng, cao, gốc x, gốc y]; n: số điểm ảnh cho một đơn vị vẽ
  const doi = async (svg, w, h, n, vb) => {
    const im = new Image(), url = URL.createObjectURL(new Blob([`<svg xmlns="http://www.w3.org/2000/svg" width="${Math.ceil(w * n)}" height="${Math.ceil(h * n)}" viewBox="${vb || `0 0 ${w} ${h}`}">${svg}</svg>`], { type: "image/svg+xml" })), c = document.createElement("canvas");
    im.src = url;
    await im.decode();
    c.width = Math.ceil(w * n); c.height = Math.ceil(h * n);
    c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
    URL.revokeObjectURL(url);
    return c;
  };
  // Bốn nấc cỡ, mỗi nấc nhỏ đi một nửa: vật ở xa vẽ bằng ảnh nhỏ nên nhẹ và không lấm tấm
  const nac = (c) => { const m = [c]; for (let i = 0; i < 3 && c.width > 60; i++) { const t = document.createElement("canvas"); t.width = Math.ceil(c.width / 2); t.height = Math.ceil(c.height / 2); const x = t.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(c, 0, 0, t.width, t.height); m.push((c = t)); } return m; };
  CH.hinh = (ten, a = [], n = 1) => {
    const k = ten + "|" + a.join(",") + "|" + n;
    return HV[k] || (HV[k] = (async () => { const [s, w, h, ax, ay] = L360.HINH[ten](...a); return { m: nac(await doi(s, w, h, n * DPR())), w, h, ax, ay }; })());
  };
  // Vẽ một hình: gốc của hình đặt tại (X, Y) trên màn hình, k: điểm ảnh cho một đơn vị vẽ
  CH.ve = (x, h, X, Y, k, { r = 0, sx = 1, sy = 1, mo = 1 } = {}) => {
    if (mo <= 0 || !sx || !sy) return;
    x.save();
    x.translate(X, Y);
    if (r) x.rotate(r);
    x.scale(k * sx, k * sy);
    if (mo < 1) x.globalAlpha *= mo;
    const d = (h.m[0].width / h.w / (k * Math.max(Math.abs(sx), Math.abs(sy)) * NET.n)) || 1, i = d >= 6 ? 3 : d >= 3 ? 2 : d >= 1.5 ? 1 : 0;
    x.drawImage(h.m[Math.min(i, h.m.length - 1)], -h.ax, -h.ay, h.w, h.h);
    x.restore();
  };
  // Thẻ tên trong cảnh
  CH.the = (x, txt, X, Y, co, { nen = "#7A33EA", mau = "#FFFFFF", giua = 1 } = {}) => {
    x.save();
    x.font = `800 ${co}px Montserrat, "Be Vietnam Pro", sans-serif`;
    const w = x.measureText(txt).width + co * 1.2, X0 = giua ? X - w / 2 : X;
    x.fillStyle = nen; x.beginPath(); x.roundRect(X0, Y - co * 0.8, w, co * 1.6, co * 0.8); x.fill();
    x.fillStyle = mau; x.textBaseline = "middle"; x.textAlign = "center"; x.fillText(txt, X0 + w / 2, Y + co * 0.06);
    x.restore();
  };
  // Trời và cảnh xa: mép dưới của tranh nằm ở Y, phủ kín bề ngang; lech: -1…1 trôi ngang
  CH.troi = (x, im, W, Y, lech = 0) => { const k = Math.max((W.w * 1.16) / im.width, Y / im.height), w = im.width * k, h = im.height * k; x.drawImage(im, (W.w - w) / 2 + kep(lech, -1, 1) * (w - W.w) / 2, Y - h, w, h); };
  CH.bong = (x, X, Y, rx, ry, mo = 0.3) => { x.fillStyle = `rgba(22,8,60,${mo})`; x.beginPath(); x.ellipse(X, Y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, 6.2832); x.fill(); };

  /* ---------- Hạt: sao, giấy, khói, đốm sáng ---------- toạ độ cảnh, chiếu ra màn hình bằng W.chieu */
  const hat = (W, N = 300) => {
    const H = Array.from({ length: N }, () => ({ s: 0 }));
    let i0 = 0;
    // Bắn n hạt từ p. q: mau, toc, goc, xoe, song, co, nang (trọng lực), can (cản), loai, no (nở to dần), duoi (vẽ dưới nhân vật)
    const ban = (p, n, q = {}) => {
      const ms = [].concat(q.mau || "#FFFFFF");
      for (let k = 0; k < n; k++) {
        const h = H[(i0 = (i0 + 1) % N)], a = q.goc == null ? Math.random() * 6.283 : q.goc + (Math.random() - 0.5) * (q.xoe || 0), v = (q.toc || 2) * (0.35 + Math.random() * 0.65);
        Object.assign(h, { s: (q.song || 0.7) * (0.6 + Math.random() * 0.4), x: p.x + (Math.random() - 0.5) * (q.rong || 0), y: p.y + (Math.random() - 0.5) * (q.day || 0), z: p.z || 0, vx: Math.cos(a) * v + (q.vx || 0), vy: Math.sin(a) * v + (q.vy || 0), vz: (Math.random() - 0.5) * (q.vz || 0) + (q.vz0 || 0), g: q.nang == null ? (q.loai === "khoi" || q.loai === "sang" ? 0 : -9) : q.nang, d: q.can == null ? 2.2 : q.can, c: (q.co || 0.4) * (0.6 + Math.random() * 0.6), m: ms[k % ms.length], l: q.loai || "sang", a: Math.random() * 6.28, w: (Math.random() - 0.5) * 12, no: q.no || 0, mo: q.mo || 1, lop: q.duoi || 0 });
        h.s0 = h.s;
      }
    };
    const buoc = (dt) => { for (const h of H) if (h.s > 0) { h.s -= dt; const e = Math.exp(-h.d * dt); h.vx *= e; h.vy = h.vy * e + h.g * dt; h.vz *= e; h.x += h.vx * dt; h.y += h.vy * dt; h.z += h.vz * dt; h.a += h.w * dt; } };
    const ve = (x, lop = 0) => {
      for (const h of H) {
        if (h.s <= 0 || h.lop !== lop) continue;
        const [X, Y, k] = W.chieu(h.x, h.y, h.z), q = kep(h.s / h.s0, 0, 1), r = (h.c * k * (h.no ? 1 + (1 - q) * h.no : 0.35 + 0.65 * q)) / 2;
        if (!(k > 0) || r < 0.4 || X < -60 || Y < -60 || X > W.w + 60 || Y > W.h + 60) continue;
        x.globalAlpha = h.mo * Math.min(1, q * 2.2) * (h.l === "khoi" ? 0.6 : 1);
        x.fillStyle = h.m;
        x.beginPath();
        if (h.l === "sao") for (let i = 0; i < 8; i++) { const a = h.a + (i * Math.PI) / 4, z = i % 2 ? r * 0.42 : r * 1.15; x[i ? "lineTo" : "moveTo"](X + Math.cos(a) * z, Y + Math.sin(a) * z); }
        else if (h.l === "la") { const c = Math.cos(h.a) * r, s = Math.sin(h.a) * r, z = Math.abs(Math.cos(h.a * 1.7)) * 0.6 + 0.2; x.moveTo(X - c + s * z, Y - s - c * z); x.lineTo(X + c + s * z, Y + s - c * z); x.lineTo(X + c - s * z, Y + s + c * z); x.lineTo(X - c - s * z, Y - s + c * z); }
        else x.arc(X, Y, r * (h.l === "sang" ? 0.62 : 1), 0, 6.2832);
        x.fill();
      }
      x.globalAlpha = 1;
    };
    return { ban, buoc, ve };
  };

  /* ---------- Con rối giấy: nhiều mảnh vẽ rời, mỗi mảnh xoay quanh khớp của nó ---------- */
  // ds: [[tên, svg, cha, khớp x, khớp y]] theo thứ tự xếp lớp; toạ độ bản vẽ, mặt đất y = 242, tâm x = 100
  const O = [292, 294, -46, -46];
  const sat = (c) => { const x = c.getContext("2d", { willReadFrequently: true }), n = 6, w = Math.ceil(c.width / n), h = Math.ceil(c.height / n), t = document.createElement("canvas"); t.width = w; t.height = h; const y = t.getContext("2d"); y.drawImage(c, 0, 0, w, h); const d = y.getImageData(0, 0, w, h).data; let a = w, b = h, e = -1, f = -1; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (d[(j * w + i) * 4 + 3] > 2) { if (i < a) a = i; if (i > e) e = i; if (j < b) b = j; if (j > f) f = j; } return e < 0 ? null : [Math.max(0, a - 1) * n, Math.max(0, b - 1) * n, Math.min(c.width, (e + 2) * n), Math.min(c.height, (f + 2) * n)]; };
  const manh = async (svg, def, n) => { if (!svg) return null; const c = await doi((def || "") + svg, O[0], O[1], n, O[2] + " " + O[3] + " " + O[0] + " " + O[1]), k = sat(c); if (!k) return null; const t = document.createElement("canvas"); t.width = k[2] - k[0]; t.height = k[3] - k[1]; t.getContext("2d").drawImage(c, -k[0], -k[1]); const q = O[0] / c.width; return { c: t, x: O[2] + k[0] * q, y: O[3] + k[1] * q, w: t.width * q, h: t.height * q }; };
  CH.roi = async (ds, { n = 1.4, def = "" } = {}) => {
    const J = {}, D = [];
    const A = await Promise.all(ds.map((d) => manh(d[1], def, n * DPR())));
    ds.forEach(([ten, , cha, px, py], i) => { const j = { ten, cha: J[cha] || null, px, py, r: 0, dx: 0, dy: 0, sx: 1, sy: 1, an: 0, a: A[i] }; J[ten] = j; D.push(j); });
    const theo = (x, j) => { if (j.cha) theo(x, j.cha); x.translate(j.px + j.dx, j.py + j.dy); if (j.r) x.rotate(j.r); if (j.sx !== 1 || j.sy !== 1) x.scale(j.sx, j.sy); x.translate(-j.px, -j.py); };
    // k: điểm ảnh cho một đơn vị vẽ; r: nghiêng cả người; sx, sy: bẹp, giãn; loe: chớp trắng
    const ve = (x, X, Y, k, { r = 0, sx = 1, sy = 1, mo = 1, loe = 0 } = {}) => {
      x.save();
      x.translate(X, Y);
      if (r) x.rotate(r);
      x.scale(k * sx, k * sy);
      x.translate(-100, -242);
      x.globalAlpha *= mo;
      for (const j of D) { if (!j.a || j.an) continue; x.save(); theo(x, j); x.drawImage(j.a.c, j.a.x, j.a.y, j.a.w, j.a.h); if (loe > 0) { x.globalCompositeOperation = "lighter"; x.globalAlpha *= loe; x.drawImage(j.a.c, j.a.x, j.a.y, j.a.w, j.a.h); } x.restore(); }
      x.restore();
    };
    return { J, D, ve };
  };

  /* ---------- Nhân vật của học sinh trong trò chơi ---------- cao: chiều cao trong cảnh; lung: nhìn từ phía sau */
  CH.nhan = async (code, cao = 1.6, { lung = 0, ne = "" } = {}) => {
    const V = L360.VE2, c0 = typeof code === "string" ? L360.NV.tach(code) : code, p = V.phan(c0, { lung, ne, id: "ch", dang: "thang" }), t0 = V.TILE, vx0 = (x) => x * t0.th + t0.x, vy0 = (y) => y * t0.th + t0.y;
    const trong = (s) => `<g transform="matrix(${t0.th} 0 0 ${t0.th} ${t0.x} ${t0.y})">${s}</g>`, lat = (s) => `<g transform="matrix(-1 0 0 1 200 0)">${s}</g>`, S0 = (a, i) => (i ? [200 - a[0], a[1]] : a);
    const vai = [vx0(69), vy0(103)], khuyu = [vx0(60), vy0(131)], ban = [vx0(63), vy0(160)];
    const than = [["than", p.than, "nguoi", 100, 210]], dau = [["tocSau", p.tocSau, "dau0", 100, 60], ["dau", p.dau, "dau0", 100, 148]], sau = [["dosau", p.sauThan + p.lung, "nguoi", 100, 160]];
    const tay = [0, 1].flatMap((i) => [["tay" + i, i ? lat(trong(p.tay[0])) : trong(p.tay[0]), "nguoi", ...S0(vai, i)], ["cang" + i, "", "tay" + i, ...S0(khuyu, i)], ...(i && p.vat ? [["vat", `<g transform="translate(${200 - ban[0]} ${ban[1]}) scale(${-t0.th} ${t0.th})">${p.vat}</g>`, "cang1", ...S0(ban, 1)]] : []), ["ongtay" + i, i ? lat(trong(p.tay[1])) : trong(p.tay[1]), "cang" + i, ...S0(khuyu, i)]]);
    const chan = [0, 1].map((i) => ["chan" + i, p.chan[i], "nguoi", i ? 115 : 85, 206]);
    // Thứ tự xếp lớp như bản vẽ: nhìn trước thì tóc, đồ sau lưng nằm dưới; nhìn sau thì nằm trên
    const goc = [["nguoi", "", "", 100, 242], ["dau0", "", "nguoi", 100, 148]];
    const r = await CH.roi([...goc, ...(lung ? [...chan, ...than, ...tay, ...sau, ...dau] : [dau[0], ...sau, ...chan, ...than, dau[1], ...tay])], { def: p.def }), J = r.J, N = J.nguoi, S = { ep: 0, ve: 0 };
    const R = Math.PI / 180, nghi = (V.gocTay(c0) || [0, 0, 0, 0]).slice(), dat = (j, dx = 0, dy = 0, sy = 1) => Object.assign(j, { dx, dy: -dy, sy });
    // Góc tay: dương là đưa ra ngoài và lên; món đồ cầm tay luôn đứng gần thẳng
    const dt = (i, v, k) => { const s = i ? -1 : 1; J["tay" + i].r = s * v * R; J["cang" + i].r = s * k * R; if (i && J.vat) J.vat.r = (v + k) * R * 0.8; };
    const co = (y = 0, z = 0, sy = 1) => { N.dy = -y; N.r = z; N.sy = sy; }, xoay = (j, d) => (j.r = d * R);
    let vx = 0, vy1 = 0, mo = 1;
    const c = {
      J, S, an: false, cao, r: 0,
      ve(x, X, Y, k, o = {}) { if (c.an) return; r.ve(x, X, Y, (k * cao) / 226, Object.assign({ r: c.r, sx: 1 - S.ep * 0.55, sy: 1 + S.ep, mo }, o)); },
      nen: (v) => (S.ve += v), mo: (v) => (mo = v),
      gio: (x, y) => ((vx = x), (vy1 = y)),
      buoc(t, dt2) {
        const f = -S.ep * 260 - S.ve * 17;
        S.ve += f * dt2; S.ep = kep(S.ep + S.ve * dt2, -0.3, 0.36);
        J.tocSau.r = duoi(J.tocSau.r, kep(vx * 0.16, -0.3, 0.3) + Math.sin(t * 2.2) * 0.02, 8, dt2); J.tocSau.sy = duoi(J.tocSau.sy, 1 + kep(-vy1 * 0.05, -0.12, 0.16), 8, dt2);
        J.dosau.r = J.tocSau.r * 0.6;
      },
      dung(t) { const h = Math.sin(t * 2.2); co(0, 0, 1 + h * 0.006); dat(J.dau0, 0, h * 0.8); xoay(J.dau0, Math.sin(t * 1.1) * 1.8); [0, 1].forEach((i) => (dat(J["chan" + i]), xoay(J["chan" + i], 0), dt(i, nghi[i * 2] + h * 2, nghi[i * 2 + 1]))); },
      // Chạy: hai chân thay nhau co lên, tay đánh so le, người nhún theo nhịp
      chay(q, k = 1) {
        const s = Math.sin(q), n = Math.abs(Math.cos(q));
        co(n * 10 * k, -s * 0.05 * k, 1 + (n - 0.5) * 0.03 * k);
        [0, 1].forEach((i) => { const e = i ? -s : s, l = Math.max(0, e); dat(J["chan" + i], (i ? -1 : 1) * l * 3 * k, l * 17 * k, 1 - l * 0.3 * k); xoay(J["chan" + i], (i ? -1 : 1) * Math.max(0, -e) * 9 * k); dt(i, 20 + 34 * k * (0.5 - e * 0.5), 26 + 74 * k * (0.5 + e * 0.5)); });
        dat(J.dau0, 0, -n * 2.5 * k); xoay(J.dau0, s * 3.2 * k);
      },
      // vy > 0: vươn lên, một chân co; vy < 0: dang tay rơi
      bay(vy, t, nghieng = 0) {
        const len = muot(kep(vy / 14 + 0.5, 0, 1)), w = Math.sin(t * 17) * 10 * (1 - len);
        co(0, 0, 1);
        dt(0, tron(84, 116, len) + w, tron(6, 22, len)); dt(1, tron(84, 118, len) + w, tron(6, 22, len));
        dat(J.chan0, 0, tron(4, 13, len), tron(0.92, 0.74, len)); dat(J.chan1, 0, tron(0, -3, len), tron(0.96, 1.08, len)); xoay(J.chan0, tron(16, 4, len)); xoay(J.chan1, -tron(16, 7, len));
        dat(J.dau0, 0, tron(-3, 2, len)); xoay(J.dau0, nghieng * 7);
      },
      truot(t) { co(-4, 0.05, 0.6); dt(0, 78, 10); dt(1, 78, 10); dat(J.chan0, -6, 0, 0.9); dat(J.chan1, 6, 0, 0.9); xoay(J.chan0, 26); xoay(J.chan1, -26); dat(J.dau0, 0, -5); xoay(J.dau0, Math.sin(t * 9) * 2); },
      // k: 0 lấy đà → 1 vung hết tay
      nem(k) { const q = muot(kep(k, 0, 1)); dt(1, tron(142, 30, q), tron(50, 6, q)); N.r = tron(-0.07, 0.05, q); },
      vuiMung(t) { const y = Math.abs(Math.sin(t * 6.5)), s = Math.sin(t * 6.5); co(y * 26, 0, 1); dt(0, 108 + s * 10, 30); dt(1, 112 - s * 10, 30); [0, 1].forEach((i) => (dat(J["chan" + i], 0, y * 8, 1 - y * 0.2), xoay(J["chan" + i], (i ? -1 : 1) * y * 8))); dat(J.dau0); xoay(J.dau0, s * 4); },
      buon(t) { co(0, 0, 0.97); dt(0, 0, 0); dt(1, 0, 0); [0, 1].forEach((i) => (dat(J["chan" + i]), xoay(J["chan" + i], 0))); dat(J.dau0, 0, -6); xoay(J.dau0, Math.sin(t * 5) * 4); }
    };
    c.dung(0.6);
    return c;
  };
  /* ---------- Trùm ---------- */
  CH.trum = async (th, cao = 6) => {
    const V = L360.VE2, q = V.trum(th), lat = (s) => `<g transform="matrix(-1 0 0 1 200 0)">${s}</g>`, [a, b] = q.vai;
    const r = await CH.roi([["nguoi", "", "", 100, 242], ["lung", q.lung, "nguoi", 100, 60], ["tay0", q.tay, "nguoi", a, b], ["tay1", lat(q.tayP || q.tay), "nguoi", 200 - a, b], ["than", q.than, "nguoi", 100, 242], ...[0, 1, 2].map((k) => ["mat" + k, q.mat(k), "nguoi", 100, 110]), ["truoc", q.truoc, "nguoi", 100, 60]], { n: 2 }), J = r.J;
    return { q, J, cao, mat: (k) => [0, 1, 2].forEach((i) => (J["mat" + i].an = i !== k)), ve: (x, X, Y, k, o) => r.ve(x, X, Y, (k * cao) / 236, o) };
  };

  /* ---------- Sân khấu ---------- */
  CH.san = (el, o = {}) => {
    const cv = document.createElement("canvas"), x = cv.getContext("2d", { alpha: false });
    cv.className = "ch-cv";
    el.append(cv);
    let n = DPR();
    const W = { x, el, cv, w: 1, h: 1, t: 0, dung: false, rung: 0, cham: 1, chieu: (a, b) => [a, b, 1] };
    const H = (W.H = hat(W, o.hat || 300));
    const co = () => {
      const w = el.clientWidth || innerWidth, h = el.clientHeight || innerHeight;
      if (w === W.w && h === W.h && cv.width === Math.round(w * n)) return;
      W.w = w; W.h = h;
      cv.width = Math.round(w * n); cv.height = Math.round(h * n);
      NET.n = n;
      x.imageSmoothingQuality = "medium";
      W.onco && W.onco();
    };
    co();
    const ro = window.ResizeObserver ? new ResizeObserver(co) : null;
    ro && ro.observe(el);
    // Máy yếu thì giảm độ nét từng nấc để giữ chuyển động mượt
    let lt = 0, tb = 0, nk = 0, raf = 0;
    const nhip = (t) => {
      if (W.dung) return;
      raf = requestAnimationFrame(nhip);
      const g = lt ? t - lt : 16;
      lt = t;
      if (document.hidden) return;
      if (g < 200) {
        tb += g;
        if (++nk >= 45) {
          if (tb / nk > 21 && n > 0.8) { n = Math.max(0.8, n * 0.8); co(); }
          tb = nk = 0;
        }
      }
      W.di(Math.min(0.034, g / 1000));
    };
    W.di = (dt0) => {
      const dt = dt0 * W.cham;
      W.t += dt;
      W.buoc && W.buoc(dt, W.t, dt0);
      H.buoc(dt);
      W.hien();
      W.rung = W.rung > 0.001 ? duoi(W.rung, 0, 9, dt0) : 0;
    };
    W.hien = () => {
      x.setTransform(n, 0, 0, n, 0, 0);
      if (W.rung > 0.004) { const r = W.rung * Math.min(W.w, W.h) * 0.045; x.translate((Math.random() - 0.5) * r, (Math.random() - 0.5) * r); }
      W.ve && W.ve(x, W.t);
      H.ve(x);
      W.vesau && W.vesau(x, W.t);
    };
    W.chay = () => (cancelAnimationFrame(raf), (raf = requestAnimationFrame(nhip)));
    W.huy = () => { W.dung = true; cancelAnimationFrame(raf); ro && ro.disconnect(); cv.remove(); };
    // Toạ độ màn hình của một điểm trong cảnh
    W.man = (a, b, c = 0) => W.chieu(a, b, c);
    return W;
  };

  /* ---------- Điều khiển: kéo ngón tay, di chuột, phím mũi tên ---------- */
  CH.lai = (el) => {
    const K = { trai: 0, phai: 0, dx: 0, cx: null, cham: 0, an: [], keo: null }, off = [], on = (e, n, f, o) => (e.addEventListener(n, f, o), off.push(() => e.removeEventListener(n, f, o)));
    let id = null, x0 = 0, y0 = 0, xl = 0, t0 = 0;
    on(el, "pointerdown", (e) => { if (e.target.closest("button")) return; id = e.pointerId; x0 = xl = e.clientX; y0 = e.clientY; t0 = performance.now(); K.cham = 1; K.x = e.clientX; K.y = e.clientY; K.an.push({ k: "xuong", x: e.clientX, y: e.clientY }); try { el.setPointerCapture(id); } catch (er) {} });
    on(el, "pointermove", (e) => {
      if (e.pointerType === "mouse") K.cx = e.clientX;
      if (e.pointerId !== id) return;
      K.dx += e.clientX - xl; xl = e.clientX; K.x = e.clientX; K.y = e.clientY;
      const X = e.clientX - x0, Y = e.clientY - y0;
      // Vuốt: báo một lần khi đi đủ xa
      if (K.vuot !== false && Math.max(Math.abs(X), Math.abs(Y)) > 26 && !K.da) { K.da = 1; K.an.push({ k: Math.abs(X) > Math.abs(Y) ? (X > 0 ? "phai" : "trai") : Y > 0 ? "xuongduoi" : "len" }); }
      if (K.da && K.lap && Math.abs(X) > 60) { K.da = 0; x0 = e.clientX; y0 = e.clientY; }
    });
    const tha = (e) => { if (e.pointerId !== id) return; id = null; K.cham = 0; if (!K.da && performance.now() - t0 < 350) K.an.push({ k: "go", x: e.clientX, y: e.clientY }); K.an.push({ k: "tha", x: e.clientX, y: e.clientY }); K.da = 0; };
    on(el, "pointerup", tha); on(el, "pointercancel", tha);
    const ph = (e, v) => {
      if (/^(INPUT|TEXTAREA)$/.test((e.target || {}).tagName)) return;
      const k = { ArrowLeft: "trai", a: "trai", A: "trai", ArrowRight: "phai", d: "phai", D: "phai", ArrowUp: "len", w: "len", W: "len", " ": "len", ArrowDown: "xuongduoi", s: "xuongduoi", S: "xuongduoi", Enter: "len" }[e.key];
      if (!k) return;
      e.preventDefault();
      if (k === "trai" || k === "phai") (K[k] = v), v && (K.cx = null);
      if (v && !e.repeat) K.an.push({ k, phim: 1 });
    };
    on(window, "keydown", (e) => ph(e, 1)); on(window, "keyup", (e) => ph(e, 0));
    on(el, "contextmenu", (e) => e.preventDefault());
    K.lay = () => K.an.splice(0);
    K.huy = () => off.forEach((f) => f());
    return K;
  };

  /* ---------- Âm thanh của trò chơi ---------- */
  const N5 = [523.3, 587.3, 659.3, 784, 880, 1046.5, 1174.7, 1318.5, 1568, 1760, 2093];
  CH.am = (k, n = 0) => {
    const s = L360.sound;
    if (!CH.tieng || !s || !s.tone) return;
    const t = s.tone, z = s.noise;
    ({
      nhay: () => t(300, { dur: 0.16, type: "sine", vol: 0.2, slide: 2.1 }),
      dat: () => (t(150, { dur: 0.09, type: "sine", vol: 0.16, slide: 0.6 }), z({ dur: 0.05, vol: 0.06, hp: 500 })),
      xu: () => { const f = N5[Math.min(10, n)]; t(f, { dur: 0.09, type: "triangle", vol: 0.2 }); t(f * 1.5, { t: 0.055, dur: 0.2, type: "triangle", vol: 0.17 }); },
      trong: () => { t(98, { dur: 0.55, type: "sine", vol: 0.5, slide: 0.62 }); t(392, { dur: 0.9, type: "triangle", vol: 0.14 }); t(587, { t: 0.02, dur: 0.8, type: "sine", vol: 0.1 }); },
      vut: () => { z({ dur: 0.35, vol: 0.14, hp: 900 }); t(240, { dur: 0.4, type: "sine", vol: 0.12, slide: 3.2 }); },
      nga: () => t(520, { dur: 0.6, type: "triangle", vol: 0.2, slide: 0.22 }),
      no: () => { z({ dur: 0.28, vol: 0.3, hp: 200 }); t(120, { dur: 0.3, type: "sine", vol: 0.4, slide: 0.4 }); },
      trung: () => { z({ dur: 0.08, vol: 0.18, hp: 700 }); t(220, { dur: 0.12, type: "square", vol: 0.1, slide: 0.5 }); },
      chuan: () => [0, 2, 4].forEach((i) => t(N5[Math.min(10, i + Math.min(5, n))], { t: i * 0.028, dur: 0.32, type: "triangle", vol: 0.17 })),
      thuong: () => [523.3, 659.3, 784, 1046.5, 1318.5].forEach((f, i) => t(f, { t: i * 0.06, dur: 0.4, type: "triangle", vol: 0.18 })),
      dem: () => t(660, { dur: 0.14, type: "triangle", vol: 0.22 }),
      vao: () => (t(988, { dur: 0.4, type: "triangle", vol: 0.24 }), t(1318, { t: 0.02, dur: 0.4, type: "sine", vol: 0.14 })),
      tich: () => t(1200, { dur: 0.03, type: "square", vol: 0.05 }),
      mo: () => { z({ dur: 0.2, vol: 0.1, hp: 2000 }); [392, 523.3, 659.3].forEach((f, i) => t(f, { t: 0.1 + i * 0.07, dur: 0.3, type: "triangle", vol: 0.17 })); },
      cuop: () => [659, 622, 587, 494].forEach((f, i) => t(f, { t: i * 0.09, dur: 0.18, type: "sawtooth", vol: 0.06 }))
    })[k]();
  };
  CH.rung = (x) => CH.tieng !== null && navigator.vibrate && navigator.vibrate(x);

  /* ---------- Bảng thông tin (DOM) ---------- */
  // "Vượt ai đó": một thẻ duy nhất ở phía trên, gộp nhiều bạn để không chồng chữ lên cảnh
  const vuot = (W, ten) => {
    const V = W.vuot || (W.vuot = { n: 0 });
    clearTimeout(V.h); V.n++;
    if (!V.e || !V.e.isConnected) { V.n = 1; V.e = u.html(`<b class="ch-vuot"></b>`); W.lop.append(V.e); }
    V.e.innerHTML = V.n > 1 ? `Vượt ${ten} và ${V.n - 1} bạn` : `Vượt ${ten}!`;
    V.e.classList.remove("nhap"); void V.e.offsetWidth; V.e.classList.add("nhap");
    V.h = setTimeout(() => V.e.remove(), 1500);
  };
  // Chữ nảy lên tại một điểm của cảnh
  CH.nay = (W, txt, x, y, cls = "", z = 0) => {
    const vq = /^Vượt (.+)!$/.exec(txt); if (vq) return vuot(W, vq[1]);
    const dau = String(txt).split(/[ !]/)[0]; u.$$(".ch-nay.to", W.lop).forEach((e) => e.dataset.d === dau && e.remove());
    const n = Math.min(3, u.$$(".ch-nay.to", W.lop).length), [a, b0] = W.man(x, y, z), b = b0 - (/\bto\b/.test(cls) && cls !== "vang to" ? n * 40 : 0), e = u.html(`<b class="ch-nay ${cls}" style="left:${a.toFixed(0)}px;top:${b.toFixed(0)}px">${txt}</b>`);
    e.dataset.d = dau;
    W.lop.append(e);
    const nua = e.offsetWidth / 2 + 10;
    e.style.left = kep(a, nua, Math.max(nua, W.w - nua)).toFixed(0) + "px"; // không để chữ tràn khỏi mép màn hình
    setTimeout(() => e.remove(), 1000);
  };
  // Chữ lớn giữa màn hình
  CH.lon = (W, txt, cls = "", ms = 1100) => {
    u.$$(".ch-lon", W.lop).forEach((x) => x.remove());
    const e = u.html(`<div class="ch-lon ${cls}">${txt}</div>`);
    W.lop.append(e);
    setTimeout(() => e.remove(), ms);
  };
  // Số chạy
  CH.so = (e, v, f = (x) => Math.round(x).toLocaleString("vi-VN")) => { if (e._v !== v) { e._v = v; e.textContent = f(v); } };

  /* ---------- Màn chuyển: vệt màu quét chéo, tên trò chơi nảy lên giữa ---------- */
  CH.chuyen = (img, giua, ms = 900) => new Promise((ok) => {
    const e = u.html(`<div class="ch-ch" aria-hidden="true"><i></i><i></i><i></i>${img ? `<img src="${img}" alt="">` : ""}</div>`);
    document.body.append(e);
    setTimeout(() => Promise.resolve(giua && giua()).catch((er) => console.warn(er)).then(() => setTimeout(() => { e.classList.add("ra"); ok(); setTimeout(() => e.remove(), 520); }, ms - 460)), 430);
  });

  /* ---------- Khung thông tin dùng chung: ô điểm, đồng hồ, hạng, số mạng, thanh đếm ----------
     nhan: chữ trên ô điểm; dv: đơn vị; T0: số giây một lượt; mang: số mạng; tim: mã hình thay trái tim; day: chữ dưới thanh đếm (bỏ trống thì không có thanh) */
  CH.hud = (W, o, { nhan, dv = "", T0 = 40, mang = 0, tim = "", day = "", goc = 0 }) => {
    const L = W.lop, ban = (o.ban || []).filter((x) => x.u !== o.uid).sort((a, b) => a.s - b.s);
    L.innerHTML = `<div class="ch-tren"><div class="ch-o to"><span>${nhan}</span><b><i id="cC">0</i>${dv}</b></div><div class="ch-gio"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19"/><circle id="cG" cx="22" cy="22" r="19"/></svg><b id="cS">${T0}</b></div><div class="ch-o phai" id="cH"></div></div><div class="ch-mang ${tim}" id="cM"></div>${day ? `<div class="ch-day"><div class="ch-thanh"><i id="cX"></i><img src="assets/arena/do-xu.svg" alt=""></div><span>${day}</span></div>` : ""}`;
    const E = (k) => u.$("#" + k, L), eM = E("cM"), eC = E("cC"), eG = E("cG"), eS = E("cS"), eH = E("cH"), eX = E("cX");
    const H = {
      m: mang, con: T0, vuot: [],
      tim() { eM.innerHTML = Array.from({ length: Math.max(mang, H.m) }, (_, i) => `<i class="${i < H.m ? "" : "het"}"></i>`).join(""); },
      mat() { H.m--; H.tim(); eM.classList.remove("rung"); void eM.offsetWidth; eM.classList.add("rung"); return H.m; },
      so: (v) => CH.so(eC, Math.floor(v)),
      thanh: (k) => eX && (eX.style.width = kep(k, 0, 1) * 100 + "%"),
      // tong: thành tích cả trận; trả về tên bạn vừa bị vượt (nếu có)
      hang(tong, dem = "") {
        const l = ban.filter((x) => x.s > tong), v = ban.filter((x) => x.s > goc && x.s <= tong && !H.vuot.includes(x.n)).map((x) => x.n);
        eH.innerHTML = ban.length ? `<span>Hạng</span><b>${l.length + 1}</b><em>${l.length ? `${u.esc(l[0].n)} hơn em ${Math.max(1, Math.round(l[0].s - tong)).toLocaleString("vi-VN")}${dem}` : "Em đang dẫn đầu"}</em>` : "";
        H.vuot.push(...v);
        return v[0] || "";
      },
      // Trôi thời gian; trả về "gio" khi hết lượt, "het" khi cả trận hết giờ
      gio(dt) { H.con -= dt; if (o.het) H.con = Math.min(H.con, o.het()); eG.style.strokeDashoffset = 119.4 * (1 - kep(H.con / T0, 0, 1)); CH.so(eS, Math.max(0, Math.ceil(H.con))); eS.parentNode.classList.toggle("gap", H.con < 6); return H.con <= 0 ? (o.het && o.het() <= 0.5 ? "het" : "gio") : ""; },
      them(s) { H.con = Math.min(T0, H.con + s); }
    };
    H.tim();
    H.hang(goc);
    return H;
  };
  // Lời dẫn đầu lượt rồi bắt đầu
  CH.mao = (W, hd, chay, dem = 1) => {
    CH.lon(W, `<span class="ch-tay">${"ontouchstart" in window && innerWidth < 900 ? hd[0] : hd[1]}</span>`, "huong", 1700);
    if (!dem) return void setTimeout(chay, 1300);
    [3, 2, 1].forEach((n, i) => setTimeout(() => !W.dung && (CH.lon(W, n, "", 620), CH.am("dem")), 500 + i * 620));
    setTimeout(() => { if (W.dung) return; chay(); CH.lon(W, "Bắt đầu!", "vang", 800); CH.am("vao"); }, 2360);
  };
  CH.loi = { nga: "Em đã hết mạng", het: "Hết giờ trận đấu", gio: "Hết lượt chơi" };

  /* ---------- Mở một lượt chơi ----------
     o: { kc, el, av, ten, seed, dung (số câu đúng của lượt), cau (số câu), luu (tiến độ các lượt trước), ban ([{u,n,a,s}] điểm của các bạn), hang, ma, th, het() → số giây còn lại của trận }
     Trả về { s: điểm cộng thêm, tong, luu, dong: [[nhãn, giá trị]…] } */
  CH.mo = async (o) => {
    const G = CH.TRO[o.kc], el = u.html(`<div class="ch" data-kc="${o.kc}"><div class="ch-lop"></div></div>`);
    let W = null, K = null, V = null;
    CH.tieng = o.tieng !== false;
    CH.dang = { dung: () => V && V.het && V.het("het") };
    const nap = Promise.resolve().then(() => (G.truoc ? G.truoc(o) : 0));
    nap.catch(() => {});
    await CH.chuyen(L360.Arena.LGO(o.kc), async () => {
      document.body.append(el);
      document.documentElement.classList.add("ch-mo");
      await nap;
      W = CH.san(el, G.san || {});
      W.lop = u.$(".ch-lop", el);
      K = CH.lai(el);
      V = await G.dung(W, K, o);
      W.di(0.016);
      W.chay();
    });
    if (!V) { el.remove(); document.documentElement.classList.remove("ch-mo"); CH.dang = null; throw new Error("Không mở được trò chơi"); }
    const kq = await new Promise((ok) => (V.xong = ok, V.batdau()));
    CH.dang = null;
    await ketLuot(el, W, o, kq);
    await CH.chuyen("", () => { K.huy(); W.huy(); el.remove(); document.documentElement.classList.remove("ch-mo"); }, 620);
    return kq;
  };
  // Bảng kết quả một lượt: tia sáng, số chạy, hạng mới
  const ketLuot = (el, W, o, kq) => new Promise((ok) => {
    const T0 = o.tren || [], v = CH.TRO[o.kc].dv || "", e = u.html(`<div class="ch-kq"><div class="ch-tia"></div><div class="ch-kqb"><p class="ch-kq1">${kq.loi || "Hết lượt chơi"}</p><b class="ch-kq2"><span>+0</span>${v}</b><div class="ch-kq3">${(kq.dong || []).map(([a, b]) => `<p><span>${a}</span><b>${b}</b></p>`).join("")}</div>${kq.vuot && kq.vuot.length ? `<p class="ch-kq4">Vừa vượt ${u.esc(kq.vuot.slice(0, 3).join(", "))}${kq.vuot.length > 3 ? ` và ${kq.vuot.length - 3} bạn` : ""}</p>` : ""}<button type="button" class="ch-nut">${o.tiep || "Trả lời tiếp"}</button></div></div>`);
    el.append(e);
    CH.am("thuong");
    const s = u.$(".ch-kq2 span", e), t0 = performance.now(), f = (t) => { const k = kep((t - t0 - 250) / 800, 0, 1); s.textContent = "+" + Math.round(kq.s * (1 - Math.pow(1 - k, 3))).toLocaleString("vi-VN"); k < 1 && e.isConnected && requestAnimationFrame(f); };
    requestAnimationFrame(f);
    let da = 0;
    const di = () => !da && ((da = 1), ok()), b = u.$(".ch-nut", e);
    b.onclick = di;
    setTimeout(di, o.nhanh ? 2200 : 3800);
  });
})();
