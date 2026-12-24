/* Săn kho báu – móc đung đưa, chạm để thả xuống lòng đất kéo đá quý lên. Vật nặng kéo lâu; đang kéo đá tảng thì chạm lần nữa để dùng thuốc nổ. */
(function () {
  const CH = L360.CHOI, u = L360.u, { kep, tron, duoi } = CH, V = L360.VE2;
  // Lòng đất của từng chủ đề: ba lớp đất từ trên xuống, màu mặt đất
  const DAT = { kinhbac: ["#B9794E", "#96583C", "#6E3C31", "#7DA86F"], tet: ["#B5574E", "#8E3D48", "#642A40", "#C1606C"], vutru: ["#6A57D0", "#4C3BA8", "#33257E", "#8573EC"], noel: ["#8FB0E6", "#6C8ED0", "#4B69AE", "#F4F9FF"], fpt: ["#C08552", "#9A6340", "#744532", "#6CCB6E"], trungthu: ["#7E6A9E", "#5E4D82", "#433766", "#4C8A8A"], bien: ["#E3C182", "#C9A062", "#A67C48", "#F5E3B2"], rung: ["#9A6A42", "#774D33", "#563627", "#5DB866"], aicap: ["#E0AE68", "#C28A4C", "#98653A", "#F2D49C"], neon: ["#4A2F9E", "#33207C", "#22145A", "#FF4FB8"] };
  // Loại vật: hình, điểm, cỡ, sức nặng (kéo chậm)
  const VAT = { xu: ["xu", 10, 0.34, 0.9], ngoc0: ["n0", 40, 0.36, 0.55], ngoc1: ["n1", 60, 0.42, 0.62], ngoc2: ["n2", 90, 0.46, 0.7], da: ["da", 4, 0.62, 2.6], dalon: ["da", 8, 0.86, 3.6], hom: ["hom", 150, 0.62, 1.7], bi: ["bi", 0, 0.42, 1] };
  CH.TRO.kho = {
    dv: " điểm", diem: 0.95, hd: ["Chạm để thả móc. Đang kéo đá tảng, chạm lần nữa để nổ mìn", "Bấm chuột hoặc phím cách để thả móc, bấm lần nữa để phá đá"],
    san: { hat: 240 },
    async dung(W, K, o) {
      const th = DAT[o.th] ? o.th : "kinhbac", D = DAT[th], Rr = CH.xx("kho" + o.seed);
      const anh = async (k) => { const i = await CH.anh(`assets/arena/${k}.svg`); return i; };
      const [nv, TR, XU, HOM, N0, N1, N2, QUA] = await Promise.all([CH.nhan(o.av, 1.35), CH.anh(`assets/arena/${th}-xa.webp`), CH.hinh("xu"), anh("do-ruong"), anh("do-ngoc0"), anh("do-ngoc1"), anh("do-ngoc4"), CH.hinh("qua")]);
      const goc = (o.luu || {}).t || 0, HU = CH.hud(W, o, { nhan: "Kho báu", T0: 40, mang: 1 + (o.dung || 0), tim: "min", goc });
      let KK = 80, dang = 0, het = 0, rong = 9, sau = 6;
      const TY = 1.15; // chiều cao chỗ em đứng so với mặt đất
      W.onco = () => { const doc = W.w < W.h; rong = doc ? 6 : 11; KK = W.w / rong; if (!doc) (KK = Math.min(W.h / 8.6, W.w / 9.5)), (rong = W.w / KK); sau = (W.h * (doc ? 0.63 : 0.61)) / KK; };
      W.onco();
      const Y0 = () => W.h - sau * KK; // mặt đất
      W.chieu = (x, y) => [W.w / 2 + x * KK, Y0() - y * KK, KK]; // y âm: dưới lòng đất
      const P = { s: 0, vong: 0, thu: 0 }, M = { g: 0, pha: 0, d: 0.7, tt: 0, vat: null }; // móc: góc, độ dài dây, tt 0 đung đưa 1 thả 2 kéo
      let L = [];
      const xep = () => {
        // Xếp đồ tránh chồng nhau; càng sâu càng quý. Bề ngang tính theo phần trăm nên máy nào cũng cùng một bản đồ
        L = []; const n = P.vong, ds = ["hom", "ngoc2", "ngoc2", "ngoc1", "ngoc1", "ngoc0", "ngoc0", "ngoc0", "xu", "xu", "xu", "bi", "da", "da", "dalon", ...(n ? ["da", "dalon", "ngoc2"] : [])];
        for (const k of ds) { const v = VAT[k], quy = { hom: 0.78, ngoc2: 0.68, dalon: 0.5, ngoc1: 0.46, bi: 0.5, da: 0.3 }[k] || 0.12; for (let t = 0; t < 40; t++) { const x = (Rr() - 0.5) * (rong - 1.3), y = -(1.0 + (quy + Rr() * (1 - quy)) * (sau - 1.9)); if (L.every((q) => Math.hypot(q.x - x, q.y - y) > q.r + v[2] + 0.12)) { L.push({ k, x, y, r: v[2], xoay: (Rr() - 0.5) * 0.5, hien: 0 }); break; } } }
      };
      xep();
      const Z = {
        batdau() { CH.mao(W, CH.TRO.kho.hd, () => (dang = 1), 0); },
        het(vi) { if (het) return; het = 1; dang = 2; const t = goc + P.s; setTimeout(() => Z.xong({ s: P.s, tong: t, luu: { t }, vuot: HU.vuot, loi: CH.loi[vi], dong: [["Món kéo được", P.thu], ["Tầng đất đã đào", P.vong + 1]] }), 700); }
      };
      const goc0 = () => [0, TY * 0.62]; // đầu ròng rọc
      const dau = () => { const [a, b] = goc0(); return [a + Math.sin(M.g) * M.d, b - Math.cos(M.g) * M.d]; };
      const nhan = (q) => {
        let s = VAT[q.k][1], ten = "+" + s;
        if (q.k === "bi") { const r = Math.random(); if (r < 0.4) (s = 0), HU.them(8), (ten = "+8 giây"); else if (r < 0.7) (s = 0), HU.m++, HU.tim(), (ten = "Thêm mìn!"); else (s = 120), (ten = "+120"); }
        P.s += s; P.thu++;
        const quy = s >= 60 || q.k === "bi";
        CH.nay(W, ten, 1.9, TY - 0.1, quy ? "vang to" : s > 8 ? "xanh" : ""); CH.am(quy ? "thuong" : "xu", 4); nv.nen(quy ? -7 : -4);
        W.H.ban({ x: 0, y: TY * 0.6 }, quy ? 30 : 10, { mau: ["#FFD84A", "#FFFFFF", "#8FF5FF"], toc: quy ? 6 : 3.5, co: 0.26, loai: "sao", song: 0.7 });
        const v = HU.hang(goc + P.s); if (v) CH.nay(W, `Vượt ${u.esc(v)}!`, 0, -0.9, "xanh to");
        if (L.filter((x) => !/^da/.test(x.k)).length <= 2) { P.vong++; xep(); CH.lon(W, `<small>Đào sâu hơn</small>Tầng ${P.vong + 1}`, "vang", 1300); CH.am("mo"); }
      };
      W._kho = { M, get L() { return L; }, goc0, dau, get dang() { return dang; } };
      W.buoc = (dt, t, dt0) => {
        const a = K.lay().some((e) => e.k === "xuong" || (e.phim && (e.k === "len" || e.k === "xuongduoi")));
        K.dx = 0;
        if (dang === 1 && a) {
          if (M.tt === 0) (M.tt = 1), CH.am("vut");
          else if (M.tt === 2 && M.vat && /^da/.test(M.vat.k) && HU.m > 0) { const [x, y] = dau(); HU.mat(); M.vat = null; CH.am("no"); W.rung = 0.35; CH.rung(50); W.H.ban({ x, y }, 34, { mau: ["#8A7A94", "#C9BBD0", "#FFB52E"], toc: 6, co: 0.42, loai: "la", song: 0.7 }); W.H.ban({ x, y }, 10, { mau: "#FFFFFF", toc: 2, co: 0.9, loai: "khoi", song: 0.6, no: 1, mo: 0.6 }); }
        }
        if (M.tt === 0) { M.pha += dt * (1.75 + P.vong * 0.12); M.g = Math.sin(M.pha) * 1.22; M.d = duoi(M.d, 0.7, 10, dt); }
        else if (M.tt === 1) {
          M.d += dt * 7.4;
          const [x, y] = dau(), i = L.findIndex((q) => Math.hypot(q.x - x, q.y - y) < q.r + 0.1);
          if (i >= 0) { M.vat = L[i]; L.splice(i, 1); M.tt = 2; CH.am(/^da/.test(M.vat.k) ? "dat" : "vao"); W.H.ban({ x, y }, 10, { mau: [D[0], D[1], "#FFFFFF"], toc: 3, co: 0.2, loai: "la", song: 0.5 }); }
          else if (Math.abs(x) > rong / 2 - 0.1 || y < -sau + 0.2) M.tt = 2;
        } else {
          M.d -= (dt * 7.2) / (M.vat ? VAT[M.vat.k][3] : 0.62);
          if (M.d <= 0.7) { M.d = 0.7; M.tt = 0; if (M.vat) { const q = M.vat; M.vat = null; dang === 1 && nhan(q); } }
        }
        for (const q of L) q.hien = duoi(q.hien, 1, 5, dt);
        if (dang === 2) nv.vuiMung(t);
        else { nv.dung(t); const k = M.tt === 2 ? 1 : 0, s = Math.sin(t * (M.vat && VAT[M.vat.k][3] > 2 ? 9 : 16)); [0, 1].forEach((i) => { const e = i ? 1 : -1; nv.J["tay" + i].r = e * (0.5 + k * 0.25 + k * s * (i ? 0.25 : -0.25)); nv.J["cang" + i].r = e * (0.5 + k * 0.2); }); if (k && M.vat && VAT[M.vat.k][3] > 2) nv.J.nguoi.r = s * 0.03; }
        nv.buoc(t, dt);
        HU.so(goc + P.s);
        if (dang === 1) { const h = HU.gio(dt0); h && Z.het(h); }
      };
      /* --- Vẽ --- */
      const da = (x, X, Y, r, s) => { const p = (k, c, a0, b0) => { x.fillStyle = c; x.beginPath(); for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283, z = r * k * (0.86 + ((i * 37 + s * 13) % 7) * 0.03); x[i ? "lineTo" : "moveTo"](X + a0 * r + Math.cos(a) * z, Y + b0 * r + Math.sin(a) * z * 0.86); } x.closePath(); x.fill(); }; p(1.06, "#5A5068", 0.03, 0.05); p(1, "#8A7F9C", 0, 0); x.save(); x.beginPath(); x.rect(X + r * 0.2, Y - r * 2, r * 3, r * 4); x.clip(); p(1, "#6E6382", 0, 0); x.restore(); x.strokeStyle = "#B7AEC6"; x.lineWidth = r * 0.12; x.lineCap = "round"; x.beginPath(); x.moveTo(X - r * 0.5, Y - r * 0.38); x.lineTo(X - r * 0.1, Y - r * 0.56); x.stroke(); };
      const ve = (x, q, X, Y, mo = 1) => {
        const r = q.r * KK * mo; if (r < 1) return;
        if (/^da/.test(q.k)) return da(x, X, Y, r, Math.round(q.x * 10) & 7);
        x.save(); x.translate(X, Y); x.rotate(q.xoay);
        const im = { hom: HOM, ngoc0: N0, ngoc1: N1, ngoc2: N2 }[q.k];
        if (im) { const w = r * 2.1, h = (w * im.height) / im.width; x.drawImage(im, -w / 2, -h / 2, w, h); }
        x.restore();
        if (q.k === "xu") CH.ve(x, XU, X, Y, (r * 2.1) / 100); else if (q.k === "bi") CH.ve(x, QUA, X, Y + r, (r * 2) / 100);
      };
      let nenA = null, nenK = "";
      const nen = () => { // lòng đất vẽ sẵn một lần
        const k = W.w + "x" + W.h; if (nenK === k) return nenA; nenK = k;
        nenA = document.createElement("canvas"); nenA.width = Math.ceil(W.w); nenA.height = Math.ceil(sau * KK + KK * 0.3); const x = nenA.getContext("2d"), h = nenA.height, R = CH.xx(5);
        [0, 0.36, 0.7].forEach((a, i) => { x.fillStyle = D[i]; x.beginPath(); x.moveTo(0, a * h + (i ? 0 : KK * 0.3)); for (let j = 0; j <= 24; j++) x.lineTo((j / 24) * W.w, a * h + (i ? Math.sin(j * 1.3 + i * 2) * KK * 0.12 : KK * 0.3)); x.lineTo(W.w, h); x.lineTo(0, h); x.fill(); });
        for (let i = 0; i < 46; i++) { const X = R() * W.w, Y = KK * 0.7 + R() * (h - KK), r = KK * (0.04 + R() * 0.1); x.fillStyle = R() < 0.5 ? "rgba(255,255,255,.12)" : "rgba(20,8,40,.14)"; x.beginPath(); x.ellipse(X, Y, r * 1.5, r, 0, 0, 6.283); x.fill(); }
        x.fillStyle = V.toi(D[3], 0.2); x.fillRect(0, KK * 0.18, W.w, KK * 0.24); x.fillStyle = D[3]; x.beginPath(); x.moveTo(0, KK * 0.3); for (let j = 0; j <= 40; j++) x.lineTo((j / 40) * W.w, KK * (0.3 + (j % 2 ? 0.05 : -0.03))); x.lineTo(W.w, 0); x.lineTo(0, 0); x.fill();
        return nenA;
      };
      W.ve = (x, t) => {
        const y0 = Y0();
        CH.troi(x, TR, W, y0 + 2, 0);
        x.drawImage(nen(), 0, y0);
        for (const q of L) { const [X, Y] = W.chieu(q.x, q.y); ve(x, q, X, Y, q.hien); if (/ngoc|hom/.test(q.k) && Math.sin(t * 2.4 + q.x * 5) > 0.93) { x.fillStyle = "#FFFFFF"; const s = KK * 0.12, a = X - q.r * KK * 0.4, b = Y - q.r * KK * 0.4; x.beginPath(); x.moveTo(a, b - s); x.lineTo(a + s * 0.25, b - s * 0.25); x.lineTo(a + s, b); x.lineTo(a + s * 0.25, b + s * 0.25); x.lineTo(a, b + s); x.lineTo(a - s * 0.25, b + s * 0.25); x.lineTo(a - s, b); x.lineTo(a - s * 0.25, b - s * 0.25); x.fill(); } }
        /* Bệ gỗ, ròng rọc, em */
        const g = (a, b, w, h, c, r = 0.05) => { x.fillStyle = c; x.beginPath(); x.roundRect(W.w / 2 + a * KK, y0 - b * KK, w * KK, h * KK, r * KK); x.fill(); };
        g(-1.15, TY * 0.78, 0.17, TY * 0.8, "#7A4A2A"); g(0.98, TY * 0.78, 0.17, TY * 0.8, "#7A4A2A"); g(-1.35, TY, 2.7, 0.25, "#B87A47"); g(0.5, TY, 0.85, 0.25, "#9A6238"); g(-1.35, TY - 0.2, 2.7, 0.07, "#7A4A2A", 0.02);
        nv.ve(x, W.w / 2 - KK * 0.78, y0 - TY * KK, KK);
        const [gx, gy] = goc0(), [A, B] = W.chieu(gx, gy), [hx, hy] = dau(), [X, Y] = W.chieu(hx, hy);
        x.strokeStyle = "#2E2256"; x.lineWidth = KK * 0.055; x.lineCap = "round"; x.beginPath(); x.moveTo(A, B); x.lineTo(X, Y); x.stroke();
        x.fillStyle = "#4B3A86"; x.beginPath(); x.arc(A, B, KK * 0.2, 0, 6.283); x.fill(); x.fillStyle = "#FFC93C"; x.beginPath(); x.arc(A, B, KK * 0.1, 0, 6.283); x.fill();
        if (M.vat) { const q = M.vat, d = q.r * 0.82; ve(x, q, X + Math.sin(M.g) * d * KK, Y + Math.cos(M.g) * d * KK); }
        // Móc ba ngạnh
        x.save(); x.translate(X, Y); x.rotate(-M.g); x.strokeStyle = "#D5DBE8"; x.lineWidth = KK * 0.085; x.lineJoin = "round"; const m = M.vat ? 0.16 : 0.24; [-1, 1].forEach((s) => { x.beginPath(); x.moveTo(0, -KK * 0.04); x.quadraticCurveTo(s * KK * m * 1.5, 0, s * KK * m, KK * 0.27); x.stroke(); }); x.fillStyle = "#8E9AB5"; x.beginPath(); x.arc(0, -KK * 0.03, KK * 0.095, 0, 6.283); x.fill(); x.restore();
      };
      return Z;
    }
  };
})();
