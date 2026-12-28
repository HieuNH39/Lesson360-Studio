/* 360° Arena – Sân chơi: TRỐNG TRẬN, máy học sinh. Luật, lịch từng bước, hình vẽ riêng nằm ở js/san/trongtran.js. */
(function () {
  const L360 = window.L360, u = L360.u, San = L360.San, A = L360.Arena, { kep, muot } = San, $ = (s, e) => u.$(s, e);
  San.trongtranMay = (el, ctx) => {
    const { buc, TIN, THE, LENH, AI, hinh, lich, so, nguoiTrong, rom, giaiCua, GIAI, bang, xepHang, quan, PHA, MAU0, cat } = San.trongtran._;
    const v = San.V, c = v.C, T = San.T, hat = v.hat(180), bay = v.chuBay(), it = San.it();
    T.bat = !!ctx.cfg.mh; // trong lớp chỉ màn chiếu phát tiếng, trừ khi thầy cô bật tiếng trên máy học sinh
    el.innerHTML = `<div class="sn-hat"></div><header class="tt-hud"></header><main class="tt-m"></main>`;
    const hud = $(".tt-hud", el), main = $(".tt-m", el);
    $(".sn-hat", el).style.backgroundImage = `url(${c.hat(220, 34).toDataURL()})`;
    const uid = ctx.uid, AN = {}, CH = {}, CAU = {}; // câu trả lời, độ chắc, câu của hiệp riêng: { hiệp: ô }
    let s = null, S = null, canh = "trai", giai = "hoang", X = null, buoc = "", san = false, tatPh = null, PH = {}, phieu = null, SP = {}, N = null, danhT = { danh: 0, dem: 0 }, mat = "", Q = [], suong = 1, kqR = null;
    const tm = () => ctx.me.tm, doi = () => San.DOI[tm()] || San.DOI[0], laCap = () => s && tm() != null && String(s.dt || "").split(",")[tm()] === uid.slice(0, 10);
    const toast = (m) => u.toast(m, "bad", 3500);
    // Bài đã làm từ trước (mở lại trang giữa trận)
    (async () => {
      const [a, k] = await Promise.all([ctx.lay(`ans/${uid}/${ctx.tr}`).catch(() => null), ctx.lay(`san/c/${uid}`).catch(() => null)]);
      Object.assign(AN, a || {}); Object.assign(CH, k || {}); san = true; buoc = ""; capNhat();
    })();

    /* ---------- Cảnh ---------- */
    const trai = (st) => (st.doc ? { oy: st.VH * 0.47 - 572, tx: 414, ty: st.VH * 0.47 + 26, r: 158, nx: 236, cao: 450, buc: 74 } : { oy: 0, tx: 372, ty: 596, r: 168, nx: 182, cao: 480, buc: 66 });
    const aiO = (st) => (st.doc ? { x: st.VW / 2, y: st.VH * 0.5, w: 560 } : { x: st.VW * 0.52, y: 628, w: 600 });
    const veNen = (x, st) => {
      const W = st.VW, H = st.VH, B = bang(giai);
      if (canh === "trai") {
        const { oy } = trai(st);
        c.troi(x, W, H, B, { ng: 570 + oy, mx: W * (st.doc ? 0.76 : 0.72), my: (st.doc ? 260 : 330) + oy, mr: st.doc ? 96 : 128 });
        x.save(); x.translate(0, oy); c.nui(x, W, 512, 250, B.nui[0], { seed: 4, n: 7, suong: B.suong, day: 160, mu: 0.95 }); c.suong(x, W, 512, 80, B.suong, 0.35); c.nui(x, W, 562, 210, B.nui[1], { seed: 12, n: 6, suong: B.suong, day: 160, mu: 0.8, vien: B.vien, vmo: 0.3 }); c.nui(x, W, 600, 110, B.nui[2], { seed: 21, n: 8, suong: B.suong, day: 90, mu: 0.3, cay: 15, vien: B.vien, vmo: 0.35 }); x.restore();
        c.dat(x, W, 598 + oy, H, B);
        x.save(); x.translate(330, 850 + oy); x.scale(1, 0.24); c.quang(x, 0, 0, 380, "#FF9A3C", 0.45); x.restore();
      } else {
        const F = aiO(st), ng = F.y - 82;
        c.troi(x, W, H, B, { ng, mx: F.x + F.w * 0.36, my: ng - 250, mr: st.doc ? 104 : 124 });
        x.save(); x.translate(0, F.y - 628); c.nui(x, W, 486, 200, B.nui[0], { seed: 4, n: 6, suong: B.suong, day: 120, mu: 0.95 }); c.suong(x, W, 486, 60, B.suong, 0.35); c.nui(x, W, 545, 110, B.nui[2], { seed: 27, n: 6, suong: B.suong, day: 80, mu: 0.35, cay: 14, vien: B.vien, vmo: 0.4 }); x.restore();
        c.dat(x, W, F.y - 70, H, B); x.save(); x.translate(F.x, F.y + 4); x.scale(1, 0.2); c.quang(x, 0, 0, F.w * 0.8, "#FF9A3C", 0.5); x.restore();
        const T0 = theHienTai(); c.cong(x, F.x, F.y, F.w, { bien: (AI[s ? s.a : 4] || "").toUpperCase(), mo: T0 === "x" ? 0.8 : 0, da: GIAI[giai].da, vien: B.vien });
      }
    };
    const theHienTai = () => { if (!s || tm() == null) return "c"; const t = TIN[so(s.tin)[tm()]]; return t ? t[0] : "c"; };
    const trongTo = (st) => { const z = trai(st), k = `tr${z.r}${st.K.toFixed(2)}|${tm()}`; if (!SP[k]) { const m = Math.min(1.5, st.K), a = v.mk(z.r * 3.3 * m, z.r * 3.5 * m), y = a.getContext("2d"); y.scale(m, m); c.gia(y, z.r * 1.58, z.r * 1.5, z.r, z.r * 0.82); c.trong(y, z.r * 1.14, z.r * 1.5, z.r, 0.43, { dai: 1.0, mau: doi().m, hieu: doi().id }); SP[k] = { c: a, w: z.r * 3.3, h: z.r * 3.5, ox: z.r * 1.14, oy: z.r * 1.5 }; } return SP[k]; };
    const veSuong = (x, st, F, t, a) => { if (a < 0.02) return; if (!SP.suong) { const q = v.mk(420, 220), y = q.getContext("2d"), B = bang(giai); y.translate(210, 110); y.scale(1, 0.5); y.fillStyle = c.rg(y, 0, 0, 205, [[0, v.mo(B.suong, 0.85)], [0.5, v.mo(B.suong, 0.45)], [1, v.mo(B.suong, 0)]]); y.fillRect(-210, -210, 420, 420); SP.suong = q; } x.globalAlpha = a; for (let i = 0; i < 9; i++) { const X = F.x + (i - 4) * F.w * 0.15 + Math.sin(t * 0.25 + i * 1.7) * 40, Y = F.y - 30 + ((i * 37) % 60) - 20 + Math.sin(t * 0.4 + i) * 8; x.drawImage(SP.suong, X - 210, Y - 110); } x.globalAlpha = 1; };
    const ve = (x, dt, t, st) => {
      const d = doi(), W = st.VW, e = s && s.b === "danh" ? (ctx.gio() - s.t) / 1000 : -1, L = s && s.b === "danh" ? lich(s) : null;
      danhT.danh = Math.max(0, danhT.danh - dt * 5);
      if (canh === "trai") {
        const z = trai(st), oy = z.oy, Y = st.doc ? z.ty + z.r * 1.62 : 852, me = ctx.me;
        [[st.doc ? 40 : 40, 318, 0], [st.doc ? 640 : 640, 404, 1]].forEach(([X, y1, i]) => { c.can(x, X, 790 + oy - i * 60, y1 + oy, 8); c.co(x, X, y1 + 8 + oy, 150 - i * 30, 100 - i * 20, t + i * 2, d.m, { hieu: d.id, vien: "#F0C873", dv: st.doc && i ? -1 : 1 }); });
        if (!st.doc) { c.coc(x, 740, 740 + oy, 120, 7); c.lua(x, 740, 620 + oy, 28, t); }
        const tr = trongTo(st), nay = 1 + danhT.danh * 0.04; v.bong(x, z.tx + z.r * 0.5, z.ty + z.r * 1.66, z.r * 1.2, 0.45);
        x.save(); x.translate(z.tx, z.ty); x.scale(nay, nay); x.drawImage(tr.c, -tr.ox, -tr.oy, tr.w, tr.h); if (danhT.danh > 0.02) { x.globalCompositeOperation = "lighter"; x.globalAlpha = danhT.danh * 0.7; x.fillStyle = "#FFC76A"; x.beginPath(); x.ellipse(0, 0, z.r * 0.4, z.r * 0.9, 0, 0, 7); x.fill(); } x.restore();
        for (const q of danhT.song || []) { q.t += dt; const k = q.t / 0.7; if (k < 1) { x.save(); x.globalCompositeOperation = "lighter"; x.globalAlpha = (1 - k) * 0.8; x.strokeStyle = q.c; x.lineWidth = 12 * (1 - k) + 1; x.beginPath(); x.ellipse(z.tx, z.ty, z.r * 0.42 + k * 270, z.r + k * 320, 0, 0, 7); x.stroke(); x.restore(); } }
        danhT.song = (danhT.song || []).filter((q) => q.t < 0.7);
        const tho = 1 + Math.sin(t * 2.2) * 0.012, dangTrong = L && e > L.trong - 0.6 && e < L.tran; v.bong(x, z.nx, Y + 2, 126, 0.5); buc(x, z.nx, Y + 4, 214, z.buc);
        nguoiTrong(x, me.av, z.nx, Y - z.buc + 10, z.cao, { d: 1, tt: dangTrong ? "trong" : mat || "thuong", pha: danhT.danh > 0.3 ? PHA(danhT.dem) : 0, mau: d.m, sy: tho + danhT.danh * 0.02, sx: 2 - tho, co: 380 });
      } else {
        const F = aiO(st), th = theHienTai(), y1 = F.y - F.w * 0.78, g = s ? so(e > 0 && L && e > L.thang + 0.9 && s.kq ? s.kq.gm : s.giu)[s.a] : -1, dg = g >= 0 ? San.DOI[g] : null;
        c.can(x, F.x, F.y - F.w * 0.58, y1, 6); c.co(x, F.x, y1 + 6, 110, 74, t + 3, dg ? dg.m : MAU0, { hieu: dg ? dg.id : null, vien: dg ? "#F0C873" : "#C9BBA6" });
        (th === "c" ? [-0.3, -0.24, -0.18, 0.18, 0.24, 0.3] : [-0.36, 0.36]).forEach((k) => { c.coc(x, F.x + k * F.w, F.y + 6, 84, 5); c.lua(x, F.x + k * F.w, F.y - 76, 18, t + k * 9); });
        const lo = 1 - suong * 0.75; // sương dày: quân giữ ải chỉ thấy mờ
        const dan = th === "c" ? Array.from({ length: 9 }, (_, i) => [(i - 4) * 44, (i % 2) * 24 + 8]) : th === "s" ? [[-36, 10], [40, 16], ...Array.from({ length: 6 }, (_, i) => [-F.w * 0.62 + i * 26, -36 + (i % 3) * 16])] : Array.from({ length: 8 }, (_, i) => [((i % 4) - 1.5) * 42, 10 + Math.floor(i / 4) * 30]);
        const run = L && e > L.tran + 1.4 ? kep((e - L.tran - 1.4) / 2.4, 0, 1) : 0;
        dan.forEach(([a, b], i) => { const roi = run * dan.length > i + 0.5; if (roi && run >= 1) return; v.bong(x, F.x + a, F.y + b + 2, 22, 0.3 * lo); rom(x, F.x + a + (roi ? 60 * Math.sin(i) : 0), F.y + b, 86, { mo: lo * (roi ? 1 - run : 1), nga: roi ? 1.2 : 0, gio: t * 1.6 + i, mau: dg ? dg.m : MAU0 }); });
        if (th === "s" && lo > 0.4) for (let i = 0; i < 7; i++) { const k = t * 1.5 + i * 0.9, X = F.x - F.w * 0.6 + Math.sin(k * 0.8 + i) * 70 + i * 12, Y = F.y - 210 + Math.cos(k + i) * 28 - i * 6, w = Math.sin(t * 13 + i) * 8; x.strokeStyle = "#1C0B12"; x.lineWidth = 2.6; x.beginPath(); x.moveTo(X - 11, Y - w); x.quadraticCurveTo(X - 4, Y - 3, X, Y); x.quadraticCurveTo(X + 4, Y - 3, X + 11, Y - w); x.stroke(); }
        veQuan(x, dt, t, F, L, e);
        veSuong(x, st, F, t, suong);
        if (!st.doc) { const m2 = ctx.me; v.bong(x, 120, 842, 90, 0.5); v.datNv(x, v.nv(m2.av, { tt: mat || "nghi", co: 340, mau: d.m }), 136, 852, 430, { sy: 1 + Math.sin(t * 2.2) * 0.012, mau: d.m }); }
      }
      const dich = s && (s.b === "ket" || (s.b === "danh" && L && e > L.lenh)) ? 0 : 1; suong += (dich - suong) * Math.min(1, dt * 2.2);
      hat.ve(x, dt); bay.ve(x, dt);
      if (N && canh === "trai") veNhip(x, st, e, L);
    };
    const veQuan = (x, dt, t, F, L, e) => {
      if (!L || e < L.tran) return void (Q = []);
      if (!Q.length) { const l = (ctx.doi[tm()] || { nguoi: [] }).nguoi.slice(0, 12), m = l.length ? l : [ctx.me]; Q = Array.from({ length: Math.max(8, m.length) }, (_, i) => ({ ma: m[i % m.length].av, x: -60 - (i % 4) * 46 - Math.random() * 40, y: F.y + 56 + (i % 5) * 24, tx: F.x - 60 + (((i * 0.618) % 1) - 0.5) * 230, pha: Math.random(), v: 300 + Math.random() * 80 })); }
      Q.sort((a, b) => a.y - b.y);
      const d = doi(), thang = s.kq && s.kq.w === tm() && e > L.thang;
      Q.forEach((q) => { const l = q.tx - q.x, chay = Math.abs(l) > 5; if (chay) { q.x += Math.sign(l) * Math.min(Math.abs(l), q.v * dt); q.pha += dt * 1.7; if (Math.random() < dt * 4) hat.ban(q.x, q.y, 1, { c: "#D79A6A", v: 30, g: -1.6, xoe: 2, n: -10, l: "bui", r: 6, s: 0.6 }); } else if (e < L.tran + 4.2 && Math.random() < dt * 3) { hat.ban(q.x + 24, q.y - 40, 4, { c: ["#FFE3A0", "#F0793C", "#FFFFFF"], v: 240, r: 4, s: 0.4 }); }
        const S0 = chay ? v.dai(q.ma, { tt: "chay", co: 120, mau: d.m }) : null, Y = q.y - (thang && !it ? Math.abs(Math.sin(t * 6 + q.pha * 6)) * 18 : 0); v.bong(x, q.x, q.y + 2, 26, 0.3); S0 ? S0.ve(x, q.pha * (S0.giay || 0.6), q.x, Y, 118, {}) : v.datNv(x, v.nv(q.ma, { tt: thang ? "reo" : "thuong", co: 120, mau: d.m }), q.x, Y, 118, { mau: d.m }); });
    };

    /* ---------- Trống ---------- */
    const moTrong = (L) => { N = { h: s.h, moc: L.m.map((m) => ({ t: L.danh + m * L.p * 0.5, r: 0 })), chuoi: 0, max: 0, diem: 0, bua: 0, loe: 0, chu: "", chuT: 0, gui: 0, lan: [] }; danhT.dem = 0; };
    const pt = (den) => { const l = N.moc.filter((m) => m.t < den), d = l.reduce((a, m) => a + (m.r === 2 ? 1 : m.r === 1 ? 0.6 : 0), 0) - N.bua * 0.2; return l.length ? Math.round(100 * kep(d / l.length, 0, 1)) : 0; };
    const danh = () => {
      if (!s || s.b !== "danh" || !N) return;
      const e = (ctx.gio() - s.t) / 1000, L = lich(s);
      if (e < L.trong - 0.4 || e > L.hetTrong + 0.3) return;
      danhT.danh = 1; danhT.dem++; T.trong(0.8);
      const z = trai(S); hat.ban(z.tx - 10, z.ty, 7, { c: [doi().s, "#FFE3A0"], v: 260, n: 300, r: 4, s: 0.5 });
      let b = null; for (const m of N.moc) if (!m.r && Math.abs(m.t - e) < 0.18 && (!b || Math.abs(m.t - e) < Math.abs(b.t - e))) b = m;
      if (!b) { if (e > N.moc[0].t - 0.3) { N.chuoi = 0; N.bua++; N.chu = "Lệch nhịp"; N.mau = "#E8BFAE"; N.chuT = 0.5; } return; }
      const k = Math.abs(b.t - e); b.r = k < 0.085 ? 2 : 1; N.chuoi++; N.max = Math.max(N.max, N.chuoi); N.chu = b.r === 2 ? "Chuẩn!" : "Được"; N.mau = b.r === 2 ? "#FFE08A" : "#F3E6CF"; N.chuT = 0.6; N.loe = 1; S.lac(b.r === 2 ? 0.3 : 0.14); (danhT.song = danhT.song || []).push({ t: 0, c: b.r === 2 ? "#FFC76A" : "#D8704A" }); navigator.vibrate && navigator.vibrate(12);
    };
    const veNhip = (x, st, t, L) => {
      if (!L || t > L.tran) return;
      const W = st.VW, w = st.doc ? W * 0.95 : Math.min(W * 0.88, 1240), X0 = (W - w) / 2, Y = st.doc ? st.VH - 250 : 792, R = st.doc ? 50 : 46, HX = X0 + (st.doc ? 78 : 96), vt = (w - (HX - X0) - 34) / (L.p * (st.doc ? 3 : 4));
      x.fillStyle = "rgba(24,8,12,.9)"; x.beginPath(); x.roundRect(X0, Y - 60, w, 120, 60); x.fill(); x.strokeStyle = "#B8823A"; x.lineWidth = 2.5; x.stroke(); x.strokeStyle = "rgba(233,180,76,.35)"; x.lineWidth = 2; x.beginPath(); x.moveTo(HX, Y); x.lineTo(X0 + w - 40, Y); x.stroke();
      for (let i = 0; i < 4 + L.phach + 1; i++) { const q = HX + (L.trong + L.p * i - t) * vt; if (q > HX && q < X0 + w - 36) { x.fillStyle = i < 4 ? "rgba(243,230,207,.5)" : "rgba(233,180,76,.35)"; x.fillRect(q - 1.5, Y - 24, 3, 48); } }
      N.loe *= 0.88; x.fillStyle = `rgba(255,199,106,${0.16 + N.loe * 0.6})`; x.beginPath(); x.arc(HX, Y, R + 4 + N.loe * 14, 0, 7); x.fill(); x.strokeStyle = "#FFE3A0"; x.lineWidth = 5; x.beginPath(); x.arc(HX, Y, R, 0, 7); x.stroke();
      if (!SP.not) { const m = 2, a = v.mk(84 * m, 84 * m), y = a.getContext("2d"); y.scale(m, m); const d = doi(); y.fillStyle = v.pha(d.m, "#14070C", 0.55); y.beginPath(); y.arc(42, 45, 35, 0, 7); y.fill(); y.fillStyle = d.m; y.beginPath(); y.arc(42, 42, 34, 0, 7); y.fill(); y.fillStyle = "#F3DDB4"; y.beginPath(); y.arc(42, 42, 25, 0, 7); y.fill(); c.saoDong(y, 42, 42, 23, "#7E2F1D", 0.8); SP.not = a; }
      for (const m of N.moc) { if (!m.r && t > m.t + 0.18) { m.r = -1; N.chuoi = 0; } const q = HX + (m.t - t) * vt; if (m.r > 0 || q > X0 + w - 40 || q < X0 + 24) continue; x.globalAlpha = m.r < 0 ? 0.3 : 1; x.drawImage(SP.not, q - 42, Y - 42, 84, 84); x.globalAlpha = 1; }
      const dem = Math.ceil((L.danh - t) / L.p); if (dem > 0 && dem <= 4) chuTo(x, String(dem), W / 2, st.doc ? st.VH * 0.24 : 270, 170, "#FFE3A0");
      if (N.chuT > 0) { N.chuT -= 1 / 60; x.globalAlpha = Math.min(1, N.chuT * 3); chuTo(x, N.chu + (N.chuoi > 2 ? "  ×" + N.chuoi : ""), W / 2, Y - 100, st.doc ? 66 : 62, N.mau); x.globalAlpha = 1; }
    };
    const chuTo = (x, s0, X, Y, co, mau) => { x.font = `900 ${co}px Phudu`; x.textAlign = "center"; x.textBaseline = "alphabetic"; x.lineWidth = co * 0.16; x.lineJoin = "round"; x.strokeStyle = "#1B0810"; x.strokeText(s0, X, Y); x.fillStyle = mau; x.fillText(s0, X, Y); };
    const guiNhip = (p) => ctx.gui(`san/nh/${N.h}/${tm()}/${uid}`, p).catch((e) => console.warn(e));

    /* ---------- Chữ ---------- */
    const veHud = () => { const h = s ? xepHang(s.b === "danh" && s.kq && (ctx.gio() - s.t) / 1000 > lich(s).thang ? { giu: s.kq.gm, cong: s.kq.cm } : s, ctx.nDoi).find((y) => y.i === tm()) : null; San.hud(hud, ctx, { doi: tm(), giua: !s || s.b === "ket" ? "" : s.c ? "Hiệp cuối" : `Hiệp ${s.h + 1} / ${s.N}`, phai: h ? `${h.ai} ải · ${San.so(h.cong)} công` : "" }); };
    const doiCanh = (k) => { if (canh === k && S) return; canh = k; if (S) { S.lamNen(); S.hop.classList.remove("sn-hien"); void S.hop.offsetWidth; S.hop.classList.add("sn-hien"); } };
    const dat = (lop, h) => { if (X) { X.huy(); X = null; } main.className = `tt-m ${lop}`; main.innerHTML = h; main.scrollTop = 0; };
    const biCho = (chu) => `<p class="tt-cho">${chu}</p>`;
    // Câu của hiệp "câu của em quay lại": câu sai chưa gỡ → câu bỏ lỡ → câu đúng mà còn phân vân → câu bất kì
    const cauRieng = async () => {
      if (CAU[s.h] != null) return CAU[s.h];
      const mo = u.entries((ctx.state || {}).open).filter(([, x]) => x === 2).map(([i]) => Number(i)).sort((a, b) => a - b), sai = [], bo = [], van = [], con = [];
      for (const i of mo) { const a = AN[i]; if (!a) { bo.push(i); continue; } const q = await ctx.layCau(i), k = await ctx.layKhoa(i); if (!q || !k || A.ks(q.type) || AN[A.L2 + i]) continue; const r = A.ratio(q.type, k.k, a.v, ctx.cfg.tf); (r !== 1 ? sai : CH[i] === 0 ? van : con).push(i); }
      const l = sai.length ? sai : bo.length ? bo : van.length ? van : con; if (!l.length) return null;
      const i = sai.length || bo.length ? l[0] : l[u.hash(uid + s.h) % l.length];
      return (CAU[s.h] = { i, o: AN[i] ? A.L2 + i : i, sai: !!sai.length, bo: !sai.length && !!bo.length });
    };
    const guiCau = async (o, val, k) => {
      const t0 = { v: val, t: ctx.TS };
      try { await ctx.guiNhieu({ [`ans/${uid}/${ctx.tr}/${o}`]: t0, [`san/c/${uid}/${o}`]: k ? 1 : 0 }); }
      catch (e) { const a = await ctx.lay(`ans/${uid}/${ctx.tr}/${o}`).catch(() => null); if (!a) { console.warn(e); toast("Chưa gửi được. Em kiểm tra mạng rồi chọn lại nhé."); return false; } }
      AN[o] = { v: val, t: ctx.gio() }; CH[o] = k ? 1 : 0; return true;
    };
    const NUT = [{ k: 1, ten: "Chắc chắn", mo: "đúng 3 quân, sai 0 quân" }, { k: 0, ten: "Còn phân vân", mo: "đúng 2 quân, sai vẫn 1 quân" }];
    const con = () => s.d - (ctx.gio() - s.t) / 1000 + (Number((ctx.state.more || {})[s.i]) || 0);
    let hoiK = "";
    const hoi = async () => {
      const h = s.h, rieng = s.i < 0, k = `${h}|hoi`;
      if (hoiK === k) return; hoiK = k;
      dat("hoi", biCho("Đang mở câu hỏi"));
      const R = rieng ? await cauRieng() : { i: s.i, o: s.i };
      if (!s || s.h !== h || s.b !== "hoi") return;
      if (!R) return dat("hoi", biCho("Em chưa có câu nào để làm lại. Chờ hiệp sau cùng cả đội nhé."));
      const q = await ctx.layCau(R.i);
      if (!s || s.h !== h || s.b !== "hoi") return;
      if (!q) { hoiK = ""; return dat("hoi", biCho("Chưa tải được câu hỏi. Em kiểm tra mạng nhé.")); }
      const nhan = rieng ? (R.sai ? "Câu em từng sai" : R.bo ? "Câu em bỏ lỡ" : "Câu em cần chắc hơn") : `Câu ${soCau(R.i)}`, ks = A.ks(q.type);
      dat("hoi", `<div class="tt-cau"></div>`);
      const gui = async (val, kk) => { if (!X) return; X.khoa("Đang gửi…"); const ok = await guiCau(R.o, val, kk); if (!ok) { hoiK = ""; return hoi(); } if (!X || s.h !== h) return; if (rieng) return hienGiai(R.i, R.o, q); X.khoa("Đã gửi. Chờ các bạn trong đội"); mat = "thuong"; };
      X = San.Cau.hien($(".tt-cau", main), q, { vua: main, nhan, con, tong: s.d, nut: ks ? [{ k: 0, ten: "Gửi ý kiến", mo: "đội có thêm 2 quân" }] : NUT, gui, het: (val) => gui(val, 0) });
      mat = "nghi";
      if (AN[R.o]) { X.khoa("Đã gửi. Chờ các bạn trong đội"); if (rieng) hienGiai(R.i, R.o, q); }
    };
    const soCau = (i) => i + 1;
    const hienGiai = async (i, o, q) => {
      const h = s.h, k = await ctx.layKhoa(i); if (!s || s.h !== h) return;
      const a = AN[o]; q = q || (await ctx.layCau(i)); if (!q) return;
      if (!X) { dat("hoi", `<div class="tt-cau"></div>`); X = San.Cau.hien($(".tt-cau", main), q, { vua: main, nhan: `Câu ${soCau(i)}`, v: a ? a.v : "", nut: [] }); }
      if (!a) return X.cham(null, `<div class="sn-giai ko"><div><h3>Em chưa kịp trả lời</h3><p>Nhìn lên màn chiếu xem đáp án. Em vẫn ra lệnh và đánh trống cùng đội.</p></div></div>`);
      const r = k ? A.ratio(q.type, k.k, a.v, ctx.cfg.tf) : null, ch = CH[o] === 1, n = quan({ tl: true, r, c: ch, ks: A.ks(q.type), v: a.v }), ok = r === 1, e = k && ctx.cfg.exp !== false && A.plain(k.e) ? A.clean(k.e) : "";
      mat = ok ? "reo" : r == null ? "vui" : "buon"; setTimeout(() => (mat = ok ? "vui" : "thuong"), 2600);
      ok ? T.dungCau() : r != null && T.saiCau();
      if (ok && S) { const z = trai(S); bay.them(`+${n} quân`, z.nx, z.ty - z.r * 1.3, { co: 58, c: "#FFE08A" }); }
      X.cham(k, `<div class="sn-giai ${r == null ? "ok" : ok ? "ok" : "ko"}"><div><h3>${r == null ? "Cảm ơn em" : ok ? (o >= A.L2 ? "Gỡ được rồi!" : ch ? "Đúng và chắc!" : "Đúng rồi!") : a.v === "" ? "Hết giờ" : ch ? "Chắc mà sai, nhớ câu này" : r > 0 ? "Đúng một phần" : "Chưa đúng"}</h3>${e ? `<p>${e}</p>` : ""}${ok && !ch ? `<p class="con">Em đúng mà còn phân vân. Lần sau hãy tin mình hơn.</p>` : !ok && r != null ? `<p class="con">Em vẫn ra lệnh và đánh trống cùng đội.</p>` : ""}</div><div class="quan"><b>+${n}</b><span>quân</span></div></div>`);
    };
    /* --- Lệnh --- */
    const lenh = () => {
      const th = TIN[so(s.tin)[tm()]] || TIN[0], dungCau = (() => { const o = CAU[s.h] ? CAU[s.h].o : s.i, i = o >= A.L2 ? o - A.L2 : o, q = ctx.cau(i), k = ctx.khoa(i); return !!(q && k && AN[o] && A.ratio(q.type, k.k, AN[o].v, ctx.cfg.tf) === 1); })();
      doiCanh("ai"); suong = 1; mat = "nghi"; phieu = null; PH = {};
      dat("lenh", `<section class="sn-go tt-ts"><div><i>Trinh sát báo về ${AI[s.a]}</i><p>${th[1]}</p></div><em></em></section><div class="tt-duoi"><p class="tt-nhac">${laCap() ? "Em là đội trưởng hiệp này: hoà phiếu thì theo em." : dungCau ? "Em vừa trả lời đúng, phiếu tính gấp đôi." : "Đội cần phiếu của em."}</p><div class="tt-ba">${LENH.map((l, i) => `<button type="button" data-l="${i}">${hinh(i)}<b>${l[0]}</b><span>${l[1]}</span><em></em></button>`).join("")}</div></div>`);
      u.$$("[data-l]", main).forEach((b) => (b.onclick = () => bau(Number(b.dataset.l))));
      tatPh && tatPh(); if (tm() != null) tatPh = ctx.nghe(`san/ph/${s.h}/${tm()}`, (x) => { PH = x || {}; vePhieu(); }, 1600);
    };
    const bau = (l) => { if (!s || s.b !== "danh" || (ctx.gio() - s.t) / 1000 > lich(s).lenh || phieu === l) return; phieu = l; PH = Object.assign({}, PH, { [uid]: l }); T.cham(); vePhieu(); ctx.gui(`san/ph/${s.h}/${tm()}/${uid}`, l).catch((e) => console.warn(e)); };
    const vePhieu = () => { u.$$("[data-l]", main).forEach((b) => { const l = Number(b.dataset.l), ds = u.entries(PH).filter(([, x]) => Number(x) === l).map(([id]) => id), em = $("em", b); b.classList.toggle("chon", phieu === l || (phieu == null && Number(PH[uid]) === l)); b.setAttribute("aria-pressed", b.classList.contains("chon")); em.innerHTML = ds.slice(0, 5).map((id) => { const n = id === uid ? ctx.me : ctx.nguoi.find((x) => x.uid === id.slice(0, 10)); return n && n.av ? `<s>${L360.TH.svg(n.av, { khung: "dau", mau2: doi().m })}</s>` : "<s></s>"; }).join("") + (ds.length ? `<span>${ds.length} phiếu</span>` : ""); }); };
    let lcCu = "";
    const suongTan = (e, L) => {
      const lc = s.lc ? so(s.lc)[tm()] : null, k = `${s.h}|${lc}`; if (lcCu === k) return; lcCu = k;
      const T0 = THE[theHienTai()], ba = $(".tt-duoi", main); if (!ba) return;
      u.$$("[data-l]", main).forEach((b) => { b.disabled = true; b.classList.toggle("an", lc != null && Number(b.dataset.l) !== lc); b.classList.toggle("chon", lc != null && Number(b.dataset.l) === lc); });
      const ts = $(".tt-ts", main); if (ts) ts.innerHTML = `<div><i>Sương tan</i><p>${T0.ra}.</p></div>`;
      const nh = $(".tt-nhac", main); if (nh && lc != null) { const ok = lc === T0.tot; nh.className = `tt-nhac ${lc < 0 ? "" : ok ? "ok" : "ko"}`; nh.textContent = lc < 0 ? "Đội chưa ra lệnh nào. Đánh trống thật vững nhé!" : ok ? `Đội em đọc đúng: ${T0.vi}.` : `Chưa trúng: ${T0.vi}.`; mat = ok ? "vui" : "ngac"; }
    };
    /* --- Trống, trận --- */
    const trong = (L) => { doiCanh("trai"); mat = ""; moTrong(L); dat("trong", `<p class="tt-hd">Chạm màn hình hoặc phím cách khi mặt trống vào vòng tròn</p>`); if (T.bat && T.ctx) { const e = (ctx.gio() - s.t) / 1000, t0 = T.gio() + (L.trong - e); for (let i = 0; i < 4; i++) T.go(t0 + i * L.p, i === 3); for (let i = 0; i < L.phach; i++) T.go(t0 + L.p * (4 + i), 0, 0.5); } };
    const tran = () => { const n = N && N.h === s.h ? N.moc.reduce((a, m) => a + (m.r > 0 ? 1 : 0), 0) : 0; doiCanh("ai"); suong = 0; mat = "chay"; dat("tran", `<section class="sn-go tt-nhin"><b>Nhìn lên màn chiếu</b><span>${N && N.h === s.h ? `Em giữ nhịp ${pt(999)}%, trúng ${n} trên ${N.moc.length} nhịp` : "Các đội đang tiến đánh"}</span></section><div class="tt-dua">${ctx.doi.map((d) => `<div data-c="${d.i}" class="${d.i === tm() ? "em" : ""}" style="--c:${d.m};--s:${d.s}"><b>0</b><i>${San.hieu(d.i)}</i><u></u><span>${d.ten}</span></div>`).join("")}</div>`); };
    const dua = (e, L) => {
      const k = s.kq; if (!k) return; const z = s.c ? 1.3 : 1, e0 = e - L.tran - 3.9, a = [so(k.sq), so(k.st), so(k.sn)], p = [muot((e0 - 0.6) / (1.3 * z)), muot((e0 - 0.6 - 1.5 * z) / 0.7), muot((e0 - 0.6 - 2.5 * z) / 0.7)];
      ctx.doi.forEach((d) => { const o = $(`[data-c="${d.i}"]`, main); if (!o) return; const h = p[0] * a[0][d.i] + p[1] * a[1][d.i] + p[2] * a[2][d.i]; o.style.setProperty("--h", (h / 100).toFixed(3)); const b = $("b", o), t = String(Math.round(h)); if (b.textContent !== t) b.textContent = t; o.classList.toggle("nhat", e > L.thang && k.w === d.i); });
      if (e > L.thang && kqR !== s.h) { kqR = s.h; const w = k.w, m = tm(), nh = $(".tt-nhin", main), T0 = m != null ? so(k.s)[m] : 0; mat = w === m ? "reo" : "thuong"; if (nh) nh.innerHTML = `<b>${w < 0 ? "Chưa đội nào chiếm được ải" : w === m ? `Đội em ${so(s.giu)[s.a] === m ? "giữ vững" : "chiếm"} ${AI[s.a]}!` : `Đội ${San.DOI[w].ten} ${so(s.giu)[s.a] === w ? "giữ vững" : "chiếm"} ${AI[s.a]}`}</b><span>Đội em ${T0} sức: quân ${so(k.sq)[m]}, thế trận ${so(k.st)[m]}, trống ${so(k.sn)[m]}</span>`; if (w === m) { T.thang(); const F = aiO(S); for (let i = 0; i < 4; i++) hat.ban(F.x + (Math.random() - 0.5) * 420, F.y - 380, 12, { c: [doi().m, doi().s, "#FFE3A0"], v: 220, n: 170, r: 7, s: 2.6, l: "giay" }); } }
    };
    /* --- Kết --- */
    const ket = async () => {
      const H = xepHang(s, ctx.nDoi), toi = H.findIndex((h) => h.i === tm()), n = ctx.meta.n, sai = [], kqs = (await ctx.lay("san/kq").catch(() => null)) || {}; let dung = 0, lam = 0, cs = 0, q0 = 0;
      const mo = u.entries((ctx.state || {}).open).map(([i]) => Number(i)).sort((a, b) => a - b);
      for (const i of mo) { const q = await ctx.layCau(i), a = AN[i], k = a ? await ctx.layKhoa(i) : null; if (!q || !a || !k || A.ks(q.type)) continue; const r = A.ratio(q.type, k.k, a.v, ctx.cfg.tf); lam++; q0 += quan({ tl: true, r, c: CH[i] === 1, v: a.v }); if (r === 1) dung++; else { const g = AN[A.L2 + i], go = g && A.ratio(q.type, k.k, g.v, ctx.cfg.tf) === 1; if (go) q0 += quan({ tl: true, r: 1, c: CH[A.L2 + i] === 1, v: g.v }); if (CH[i] === 1) cs++; sai.push({ i, q, k, go, cs: CH[i] === 1 }); } }
      if (!s || s.b !== "ket") return;
      const thang = toi === 0; doiCanh("ai"); suong = 0; mat = thang ? "reo" : "vui"; if (S) S.lamNen();
      dat("ket", `<section class="sn-ban tt-kq"><h1>${thang ? "Đội em thắng trận!" : `Đội em về thứ ${toi + 1}`}</h1><p class="phu">${thang ? `Cờ ${doi().ten} bay trên ${H[0].trung ? "Ải Trung" : "nhiều ải nhất"}.` : `Đội ${San.DOI[H[0].i].ten} giành ${H[0].ai} ải. Trận sau đội em phục thù nhé.`}</p><div class="so"><div><b>${dung}<small>/${mo.length}</small></b><span>câu đúng</span></div><div><b>${q0}</b><span>quân em góp</span></div><div><b>${nhipTB()}%</b><span>giữ nhịp trống</span></div></div>${sai.length ? `<h2>Em cần xem lại</h2><ul>${sai.slice(0, 12).map((x) => `<li class="${x.go ? "go" : ""}"><b>${A.clean(x.q.q).replace(/\[\[\d+\]\]/g, "____")}</b><span>${u.esc(A.choice(x.q.type) ? x.k.k.split(",").map((j) => A.plain(x.q.opts[j]) || "[hình]").join("; ") : A.vText(x.q, x.k.k))}${ctx.cfg.exp !== false && A.plain(x.k.e) ? `. ${A.clean(x.k.e)}` : ""}</span>${x.go ? "<em>Đã gỡ được</em>" : x.cs ? "<em>Em chắc chắn mà sai</em>" : ""}</li>`).join("")}</ul>` : `<h2>${!lam ? "Em chưa trả lời câu nào" : lam < mo.length ? `Em bỏ lỡ ${mo.length - lam} câu` : "Không sai câu nào"}</h2>`}${cs ? `<p class="cs">Có ${cs} câu em chắc chắn mà lại sai. Đó là chỗ đáng ôn nhất.</p>` : ""}<div class="cuoi"><button type="button" class="sn-nut" data-lai>Xem lại bài làm</button></div></section>`);
      $("[data-lai]", main).onclick = () => ctx.xong();
      if (thang) { T.thang(); let k = 0; const iv = setInterval(() => { if (k++ > 14 || !el.isConnected) return clearInterval(iv); hat.ban(Math.random() * S.VW, 40, 8, { c: [doi().m, doi().s, "#FFE08A"], v: 190, n: 150, r: 7, s: 3.2, l: "giay" }); }, 260); }
    };
    const LN = []; const nhipTB = () => (LN.length ? Math.round(LN.reduce((a, b) => a + b, 0) / LN.length) : 0);

    /* ---------- Mạch ---------- */
    const capNhat = () => { s = ctx.san; if (!S || !san) return; veHud(); const g = giaiCua(s); if (g !== giai && s) { giai = g; SP = {}; S.lamNen(); } nhip(); };
    let moCu = "";
    const nhip = () => {
      s = ctx.san; if (!S || !san) return;
      const m = ctx.meta; el.classList.toggle("nghi", m.status === "pause"); el.classList.toggle("doc", S.doc);
      if (!s) { if (buoc !== "cho") { buoc = "cho"; doiCanh("trai"); mat = "vui"; dat("cho", `<section class="sn-go tt-nhin"><b>Chuẩn bị vào trận</b><span>${tm() == null ? "Đang chia đội" : `Em ở Đội ${doi().ten}`}</span></section>`); } return; }
      const e = (ctx.gio() - s.t) / 1000, L = s.b === "danh" ? lich(s) : null, b = s.b === "hoi" ? (e < 0 ? "mo" : "hoi") : s.b === "danh" ? (e < L.lenh ? "lenh" : e < L.trong - 0.9 ? "tan" : e < L.tran - 0.4 ? "trong" : "tran") : s.b, k = `${s.h}|${b}`;
      if (k !== buoc) {
        const cu = buoc; buoc = k;
        if (b !== "lenh" && b !== "tan" && tatPh) { tatPh(); tatPh = null; }
        if (b === "mo") { doiCanh("trai"); Q = []; mat = laCap() ? "reo" : "vui"; const gi = so(s.giu)[s.a]; dat("mo", `<div class="tt-mo"><h1>${s.c ? "Ải Trung mở cổng" : AI[s.a]}</h1><p>${s.c ? "Trận cuối, tính bằng hai ải" : gi < 0 ? "Chưa đội nào giữ" : gi === tm() ? "Đội em đang giữ, cố thủ nhé" : `Đội ${San.DOI[gi].ten} đang giữ`}</p>${laCap() ? `<p class="cap">Hiệp này em là đội trưởng</p>` : ""}</div>`); T.chieng(0.3); if (s.i >= 0) ctx.layCau(s.i); }
        else if (b === "hoi") { doiCanh("trai"); hoi(); }
        else if (b === "xem") { doiCanh("trai"); if (s.i >= 0) hienGiai(s.i, s.i); else if (!X || !$(".sn-giai", main)) { const R = CAU[s.h]; R && AN[R.o] ? hienGiai(R.i, R.o) : dat("hoi", biCho("Hiệp này em chưa kịp gỡ câu nào. Còn lệnh và trống đang chờ em.")); } }
        else if (b === "lenh") lenh();
        else if (b === "tan") { if (canh !== "ai" || !$(".tt-duoi", main)) lenh(); lcCu = ""; }
        else if (b === "trong") trong(L);
        else if (b === "tran") { if (N && N.h === s.h && !N.xong) ketNhip(L); tran(); }
        else if (b === "ket") ket();
        veHud();
      }
      if (b === "lenh") { const em = $(".tt-ts em", main), n = Math.max(0, Math.ceil(L.lenh - e)); if (em && em.textContent !== String(n)) em.textContent = n; }
      if (b === "tan") suongTan(e, L);
      if (b === "trong" && N) { // gửi giữa chừng để màn chiếu thấy khí thế lên dần
        const q = (e - L.danh) / (L.hetTrong - L.danh); if (!L360.store.light && q > 0 && ((N.gui === 0 && q > 0.36) || (N.gui === 1 && q > 0.7))) { N.gui++; N.lan.push(pt(e - 0.2)); guiNhip(N.lan.join()); }
        if (e > L.hetTrong + 0.12) ketNhip(L);
      }
      if (b === "tran") dua(e, L);
    };
    const ketNhip = () => { if (!N || N.xong) return; N.xong = 1; const p = pt(999); LN.push(p); N.lan.push(p); const g = () => guiNhip(N.lan.slice(-4).join()); setTimeout(g, Math.random() * 220); const hd = $(".tt-hd", main); if (hd) hd.textContent = p >= 85 ? `Giữ nhịp ${p}%. Quá vững!` : p >= 55 ? `Giữ nhịp ${p}%` : `Giữ nhịp ${p}%. Nghe kĩ nhịp hơn ở hiệp sau nhé`; };
    S = v.canh(el, { cao: 900, minW: 1120, docW: 700, veNen, ve, doi: () => { SP = {}; } });
    const doU = () => { const r = el.getBoundingClientRect(), doc = r.height > r.width * 1.05; el.style.setProperty("--u", doc ? kep(r.width / 520, 0.72, 1.25).toFixed(4) : kep(Math.min(r.width / 1240, r.height / 830), 0.62, 1.35).toFixed(4)); el.classList.toggle("doc", doc); el.classList.toggle("thap", !doc && r.height < 460); };
    doU(); const ro = new ResizeObserver(doU); ro.observe(el);
    const cham = (e) => { if (/\|trong$/.test(buoc) && !(e.target.closest && e.target.closest("button,a,input"))) { e.preventDefault(); danh(); } };
    const phim = (e) => { if (e.repeat) return; if (/\|trong$/.test(buoc) && (e.key === " " || e.key === "Enter" || e.key === "f" || e.key === "j")) { e.preventDefault(); return danh(); } if (/\|lenh$/.test(buoc) && /^[1-3]$/.test(e.key)) bau(e.key - 1); };
    el.addEventListener("pointerdown", cham, { passive: false }); addEventListener("keydown", phim);
    const h = setInterval(nhip, 120);
    return { capNhat, huy() { clearInterval(h); ro.disconnect(); tatPh && tatPh(); X && X.huy(); el.removeEventListener("pointerdown", cham); removeEventListener("keydown", phim); S.huy(); el.innerHTML = ""; el.classList.remove("doc", "thap", "nghi"); } };
  };
})();
