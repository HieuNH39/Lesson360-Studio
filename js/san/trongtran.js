/* 360° Arena – Sân chơi: TRỐNG TRẬN. Hai đội, một thanh trận.
   Mỗi hiệp hai cảnh: CÂU HỎI (trả lời, chọn chắc chắn hay phân vân) rồi GÕ TRỐNG (cả đội gõ đúng nhịp). Hiệp cuối mỗi bạn gỡ lại một câu mình từng sai, sức tính gấp đôi.
   Sức một hiệp tối đa 100: câu trả lời 70, nhịp trống 30. Thanh trận nghiêng về đội có tổng sức lớn hơn; hết trận đội ấy thắng.
   Người dẫn (máy giáo viên) ghi state/san; mọi máy tự chạy theo giờ máy chủ nên trễ mạng không làm lệch nhịp. */
(function () {
  const L360 = window.L360, u = L360.u, San = L360.San, A = L360.Arena, { kep, muot } = San;
  const $ = (s, e) => u.$(s, e);
  // Mẫu trống tính theo nửa phách; tốc độ tăng dần theo hiệp
  const NHIP = [[96, [0, 2, 4, 6, 8, 10, 12]], [98, [0, 2, 4, 5, 6, 8, 10, 12, 13, 14]], [102, [0, 3, 4, 6, 8, 11, 12, 14]], [104, [0, 1, 2, 4, 6, 8, 9, 10, 12, 14]], [106, [0, 2, 3, 4, 7, 8, 10, 11, 12, 14]], [108, [0, 2, 4, 5, 6, 7, 8, 10, 12, 14]], [110, [0, 3, 4, 6, 7, 8, 11, 12, 14]], [112, [0, 1, 2, 4, 5, 6, 8, 9, 10, 12, 13, 14]]];
  const CUOI = [112, [0, 2, 4, 6, 8, 9, 10, 12, 14, 16, 18, 19, 20, 22, 24, 25, 26, 27, 28, 30]];
  const mauTrong = (s) => (s.c ? CUOI : NHIP[Math.min(NHIP.length - 1, s.h)]);
  /* Lịch của cảnh gõ trống, giây kể từ s.t: vào cảnh → đếm bốn phách → gõ → chốt số → thanh trận đổi */
  const VAO = 1.6;
  const lich = (s) => { const [bpm, m] = mauTrong(s), p = 60 / bpm, phach = s.c ? 16 : 8, danh = VAO + p * 4, het = danh + p * phach, tran = het + 1.2, thang = tran + 0.5; return { p, m, phach, trong: VAO, danh, hetTrong: het, tran, thang, xong: thang + (s.c ? 5.5 : 4.4) }; };
  const so = (v) => String(v == null ? "" : v).split(",").map((x) => (x === "" ? 0 : Number(x) || 0));
  const LON = 2; // hệ số sức của hiệp cuối

  /* ================= LUẬT: tính ở máy giáo viên ================= */
  // Câu trả lời của một em ở hiệp s: { tl: đã trả lời, r: 0…1 | null, c: độ chắc, o: ô, i: câu }. Hiệp cuối (s.i < 0) lấy câu em vừa làm lại
  const traLoi = (ctx, s, uid) => {
    const an = u.get(ctx.D, `ans/${uid}/1`) || {}, C = u.get(ctx.D, `san/c/${uid}`) || {};
    let o = s.i;
    if (s.i < 0) { o = null; let t = 0; u.entries(an).forEach(([k, a]) => a && a.t >= s.t - 2500 && a.t >= t && ((o = Number(k)), (t = a.t))); if (o == null) return { tl: false }; }
    const a = an[o];
    if (!a) return { tl: false };
    const i = o >= A.L2 ? o - A.L2 : o, q = ctx.cau(i);
    return { tl: true, o, i, c: Number(C[o]) === 1 ? 1 : 0, r: a.v === "" ? 0 : San.cham(ctx, i, a.v), ks: q && A.ks(q.type), v: a.v };
  };
  // Chắc chắn: đúng 3 phần sức, sai 0. Còn phân vân: đúng 2, sai vẫn 1. Chỉ nên chọn chắc khi tin mình đúng hơn một nửa
  const quan = (x) => (!x.tl ? 0 : x.ks ? 2 : x.v === "" ? 0 : x.c ? Math.round(3 * (x.r || 0)) : 1 + Math.round(x.r || 0));
  const tinhQuan = (ctx, s) => ctx.doi.map((d) => { const l = d.nguoi.map((x) => ({ x, t: traLoi(ctx, s, x.uid) })).filter((y) => y.x.on || y.t.tl); return { n: l.length, tl: l.filter((y) => y.t.tl).length, dung: l.filter((y) => y.t.r === 1).length, chacSai: l.filter((y) => y.t.tl && y.t.c && y.t.r === 0).length, q: l.reduce((a, y) => a + quan(y.t), 0), l }; });
  const nhipDoi = (ctx, h, d) => { const N = (u.get(ctx.D, `san/nh/${h}`) || {})[d.i] || {}, l = d.nguoi.map((x) => N[x.uid]).filter(Boolean).map((v) => Number(String(v).split(",").pop()) || 0); return { co: l.length, tong: l.reduce((a, b) => a + b, 0) }; };
  const tinhHiep = (ctx, s) => {
    const l = tinhQuan(ctx, s).map((d, i) => { const N = nhipDoi(ctx, s.h, ctx.doi[i]), nh = d.n ? N.tong / Math.max(d.n, N.co) : 0, sq = d.n ? (70 * d.q) / (3 * d.n) : 0, sn = (30 * Math.min(100, nh)) / 100; return { i, nh: Math.round(nh), sq: Math.round(sq), sn: Math.round(sn), s: Math.round(sq) + Math.round(sn), dung: d.dung }; });
    const x = l.slice().sort((a, b) => b.s - a.s || b.sq - a.sq || b.nh - a.nh);
    return { l, thang: x.length > 1 && x[0].s > 0 && (x[0].s !== x[1].s || x[0].sq !== x[1].sq || x[0].nh !== x[1].nh) ? x[0].i : -1 }; // -1: hai đội ngang sức
  };
  const xepHang = (s, n) => { const c = so(s.cong); return Array.from({ length: n }, (_, i) => ({ i, cong: c[i] || 0 })).sort((a, b) => b.cong - a.cong || a.i - b.i); };
  // Vị trí khuyên trên thanh trận: 0,5 là ngang nhau; hơn 40 sức thì nghiêng rõ
  const viTri = (cong) => { const c = so(cong), d = (c[0] || 0) - (c[1] || 0); return 0.5 + 0.17 * Math.tanh(d / 46); };

  const dan = (ctx, G) => {
    const kh = () => San.cauChoi(ctx).map((i) => ({ i })).concat({ i: -1, c: 1 }); // mỗi câu một hiệp, thêm hiệp cuối gỡ lại câu sai
    const moHiep = (h, epCuoi) => {
      const K = kh(), N = K.length, x = epCuoi ? K[N - 1] : K[h], cu = ctx.san || {}, cong = cu.cong || ctx.doi.map(() => 0).join();
      const dt = ctx.doi.map((d) => { const l = d.nguoi.filter((y) => y.on), m = l.length ? l : d.nguoi; return m.length ? m[h % m.length].uid.slice(0, 10) : ""; }); // bạn đánh trống lớn, mỗi hiệp một bạn
      const t = Math.round(ctx.gio() + (h ? 700 : 1800)), i = x.i, q = i >= 0 ? ctx.cau(i) : null, d = (q && Number(q.time)) || Number(ctx.cfg.time) || 30;
      const s = { b: "hoi", h, N: epCuoi ? h + 1 : N, i, t, d, dt: dt.join(), cong };
      if (x.c) s.c = 1;
      const o = { "state/san": s };
      if (i >= 0) Object.assign(o, { "state/i": i, [`state/open/${i}`]: 1, [`state/at/${i}`]: t });
      return G.ghi(o);
    };
    const congBo = () => { const s = ctx.san, o = { "state/san/b": "xem", "state/san/t": Math.round(ctx.gio()) }; if (s.i >= 0) o[`state/open/${s.i}`] = 2; return G.ghi(o); };
    const raTrong = () => G.ghi({ "state/san/b": "danh", "state/san/t": Math.round(ctx.gio() + 700), "state/san/g": null });
    const chot = () => { const s = ctx.san, r = tinhHiep(ctx, s), c = so(s.cong), k = s.c ? LON : 1, kq = { w: r.thang, s: r.l.map((x) => x.s).join(), sq: r.l.map((x) => x.sq).join(), sn: r.l.map((x) => x.sn).join(), nh: r.l.map((x) => x.nh).join(), cm: r.l.map((x) => (c[x.i] || 0) + x.s * k).join() }; return G.ghi({ "state/san/kq": kq, [`san/kq/${s.h}`]: kq }); };
    const tiep = () => { const s = ctx.san, k = s.kq || {}; if (s.c || s.h + 1 >= s.N) return G.ghi({ "state/san": { b: "ket", h: s.h, N: s.N, t: Math.round(ctx.gio()), cong: k.cm || s.cong }, "meta/status": "end", "state/auto": null }); Object.assign(ctx.san, { cong: k.cm || s.cong }); return moHiep(s.h + 1); };
    const doc = (s) => { const k = s.i >= 0 ? ctx.khoa(s.i) : null; return s.i < 0 ? 4 : Math.min(20, 6 + A.plain((k && k.e) || "").length / 24); }; // giây để đọc lời giải
    let du = 0;
    const con = (gio) => { const s = ctx.san; return s.b === "hoi" ? s.d - (gio - s.t) / 1000 + (Number((ctx.state.more || {})[s.i]) || 0) : s.b === "xem" ? doc(s) - (gio - s.t) / 1000 : s.b === "danh" ? lich(s).xong - (gio - s.t) / 1000 : 0; };
    return {
      mo: () => moHiep(0),
      nhip(gio) {
        const s = ctx.san, c = con(gio);
        if (s.b === "hoi") {
          if (gio < s.t + 1500) return void (du = 0);
          const l = ctx.nguoi.filter((x) => x.on), het = l.length && l.every((x) => traLoi(ctx, s, x.uid).tl);
          if (het) du = du || gio;
          if ((het && gio - du > 900) || c < -1.6) { du = 0; congBo(); }
        } else if (s.b === "xem") { if (!s.g && c <= 0) raTrong(); }
        else if (s.b === "danh") { const e = (gio - s.t) / 1000, L = lich(s); if (!s.kq && e > L.tran - 0.1) chot(); else if (s.kq && c <= 0) tiep(); }
      },
      viec(gio) {
        const s = ctx.san, c = Math.max(0, Math.ceil(con(gio)));
        if (s.b === "hoi") return { k: "xem", ten: "Công bố đáp án", con: c };
        if (s.b === "xem") return { k: "danh", ten: "Gõ trống", con: s.g ? null : c, dung: !!s.g, giu: true };
        if (s.b === "danh") return (gio - s.t) / 1000 < lich(s).thang || !s.kq ? { k: "", ten: "Đang gõ trống", off: true } : { k: "tiep", ten: s.c ? "Vinh danh" : "Câu tiếp", con: c };
        return null;
      },
      phu: () => (ctx.san && ctx.san.b !== "ket" && !ctx.san.c ? [{ k: "cuoi", ten: "Vào hiệp cuối" }] : []),
      lam(k) {
        const s = ctx.san;
        if (k === "xem" && s.b === "hoi") return congBo();
        if (k === "danh" && s.b === "xem") return raTrong();
        if (k === "tiep" && s.b === "danh" && s.kq) return tiep();
        if (k === "cuoi" && s.b !== "ket") { const q = s.kq || {}; Object.assign(s, { cong: q.cm || s.cong }); return moHiep(s.b === "danh" && s.kq ? s.h + 1 : s.h, true); }
      },
      dung: (on) => ctx.san.b === "xem" && G.ghi({ "state/san/g": on ? 1 : null, ...(on ? {} : { "state/san/t": Math.round(ctx.gio() - 4000) }) }),
      doiGio: (ms) => ctx.san && ctx.san.t && G.ghi({ "state/san/t": Math.round(ctx.san.t + ms) })
    };
  };

  /* ================= HÌNH VẼ ================= */
  const V = () => San.V;
  const PHA = (dem) => (dem ? (dem % 2 ? 0.25 : 0.75) : 0); // hai tay thay nhau giáng dùi
  const SANGD = "dau"; // kiểu viền sáng của nhân vật trên sân trống đồng
  // Trống lớn dựng sẵn: thân, giá, và riêng lớp hoa văn mặt trống sáng vàng để chồng lên khi có nhịp. e: độ nghiêng mặt trống (1 là nhìn thẳng)
  const dungTrong = (d, r, m, e = 0.46) => {
    const v = V(), c = v.C, w = r * (e < 0.98 ? 3.1 : 2.3), h = r * (e < 0.98 ? 2.94 : 2.3), ox = r * (e < 0.98 ? 0.76 : 1.15), oy = r * (e < 0.98 ? 1.21 : 1.15), a = v.mk(w * m, h * m), y = a.getContext("2d"), g = v.mk(a.width, a.height), q = g.getContext("2d");
    y.scale(m, m); q.scale(m, m);
    if (e < 0.98) c.gia(y, r * 1.32, oy, r * 0.96, r * 0.76);
    c.trong(y, ox, oy, r, e, { dai: 0.94, mau: d.m, hieu: d.id });
    q.translate(ox, oy); q.scale(e, 1); c.saoDong(q, 0, 0, r * 0.84, "#FFE9A8", 1);
    return { c: v.S.vien(a, Object.assign({}, v.S.KIEU[SANGD], { day: 0.008, toiMo: 0.36 })), g, w, h, ox, oy };
  };

  /* ================= MÀN CHIẾU =================
     Nền là Sân trống đồng dùng chung (L360.Canh "sandau"). Thanh trận luôn ở trên: hai màu đội lấn nhau, khuyên trắng cho biết đội nào đang dẫn.
     Cảnh CÂU HỎI: khung câu hỏi, bốn phiến, hai hàng đầu các bạn sáng lên khi đã gửi. Cảnh GÕ TRỐNG: hai trống lớn, cả đội đứng sau thành hàng.
     Mỗi vật có ô riêng tính theo số bạn nên không vật nào đè lên vật nào (window.__vat để kiểm tra). */
  const chieu = (el, ctx, D) => {
    const v = V(), c = C_(), T = San.T, Z = v.S, it = San.it(), hat = v.hat(320), { Canh, TH, Sang } = L360;
    el.innerHTML = `<div class="tt-che"></div><div class="tt-thanh"><u class="fa"></u><u class="fb"></u><div class="da"><i></i><b></b><em></em></div><div class="db"><em></em><b></b><i></i></div><p class="kh" data-de-duoc><i></i><span></span></p></div><main class="tt-hoi"></main><div class="tt-ben a"></div><div class="tt-ben b"></div><p class="sn-gio tt-gio" hidden><b></b></p><div class="tt-tr" hidden><p class="so a"></p><p class="so b"></p><p class="giua"></p><h1></h1></div><div class="tt-vd" hidden></div>`;
    const E = { thanh: $(".tt-thanh", el), hoi: $(".tt-hoi", el), ben: u.$$(".tt-ben", el), gio: $(".tt-gio", el), tr: $(".tt-tr", el), so: u.$$(".tt-tr .so", el), giua: $(".tt-tr .giua", el), h1: $(".tt-tr h1", el), vd: $(".tt-vd", el), kh: $(".kh", el) };
    const nen = Canh ? Canh.dung(el, "sandau", { vai: "chieu" }) : null, SP = {}, sanE = document.createElement("div"); let nen2 = null; // nen: cả đấu trường · nen2: sàn trống cho cảnh gõ trống
    sanE.className = "sn-nen2"; el.insertBefore(sanE, nen ? el.children[1] : el.firstChild); if (Canh) { nen2 = Canh.dung(sanE, "sandau", { vai: "san" }); const m = (Canh.get("sandau").mau || {}).phieu; if (m) { el.style.setProperty("--p1", m[0]); el.style.setProperty("--p2", m[1]); } }
    let S, SD = null, SG = null, s = null, mo = 0, co = [0, 1].map(() => ({ danh: 0, dem: 0, vong: [], m: 0.7 })), HG = [[], []], VAT = [], mocAm = {}, hiepCu = -2, khungCu = "", benCu = "", canh = "", dan_ = -2, nhanP = 0.5, nv = [], ketRoi = "", nao = 0;
    const W = () => S.VW, px = (n) => (n * S.w) / S.VW, X0 = (i) => (i ? 1 : -1), vat = (loai, ten, x, y, w, h, nhom) => VAT.push({ loai, ten, x, y, w, h, nhom });
    const mot = (k, f) => { if (!mocAm[k]) { mocAm[k] = 1; f(); } };
    const viet = (e, h) => { if (e._h !== h) { e._h = h; e.innerHTML = h; } };

    /* --- Thanh trận --- */
    const veThanh = (cong, im) => {
      const a = so(cong), p = viTri(cong), d = San.DOI, dau = a[0] === a[1] ? -1 : a[0] > a[1] ? 0 : 1, B = [$(".da", E.thanh), $(".db", E.thanh)];
      B.forEach((b, i) => { viet($("i", b), San.hieu(i)); viet($("b", b), d[i].ten); const m = $("em", b), cu = Number(m._n || 0); if (cu !== a[i] || m.textContent === "") { if (im || it || !L360.BG) m.textContent = San.so(a[i]); else L360.BG.so(m, a[i], 900); m._n = a[i]; } b.classList.toggle("dan", dau === i); });
      E.thanh.style.setProperty("--p", p.toFixed(4));
      if (dan_ !== dau) { dan_ = dau; E.kh.style.setProperty("--c", dau < 0 ? "#5B5566" : d[dau].m); viet($("i", E.kh), dau < 0 ? '<svg viewBox="-60 -60 120 120" aria-hidden="true"><path d="M-30-12H30M-30 14H30" fill="none" stroke="currentColor" stroke-width="13" stroke-linecap="round"/></svg>' : San.hieu(dau)); viet($("span", E.kh), dau < 0 ? "ngang sức" : "đang dẫn"); }
      if (!im && Math.abs(p - nhanP) > 0.004 && SG && !it) { const r = E.thanh.getBoundingClientRect(), g = el.getBoundingClientRect(), y = r.top - g.top + r.height / 2; setTimeout(() => SG && (SG.no(r.left - g.left + r.width * p, y, { mau: d[p > nhanP0 ? 0 : 1].s, co: px(420), t: 700 }), SG.vong(r.left - g.left + r.width * p, y, { mau: d[p > nhanP0 ? 0 : 1].s, co: px(360), t: 700 })), 620); }
      nhanP0 = nhanP; nhanP = p;
    };
    let nhanP0 = 0.5;

    /* --- Hai trống, người đánh trống, cả đội --- */
    const YT = 372, R0 = 116, YN = 560, CN = 318;
    const ben = (i) => { const h = X0(i), k = Math.min(1, W() / 1500); return { h, xt: W() / 2 + h * 300 * k, xn: W() / 2 + h * 548 * k, k }; };
    // Cả đội (trừ bạn đang đánh trống lớn) đứng một hoặc hai hàng ở nửa sân của mình
    const xepHang2 = () => {
      const ds = String((s && s.dt) || "").split(",");
      HG = [0, 1].map((i) => {
        const l = ((ctx.doi[i] || {}).nguoi || []).filter((y) => y.on && y.uid.slice(0, 10) !== ds[i]).slice(0, 26), hang = l.length > 7 ? 2 : 1, cot = Math.ceil(l.length / hang) || 1, rong = W() / 2 - 70, o = Math.min(118, rong / cot), cao = Math.min(o * 1.6, hang > 1 ? 134 : 178), tam = W() / 2 + X0(i) * (W() / 4 + 4);
        return l.map((y, j) => { const h = Math.floor(j / cot), dong = Math.min(cot, l.length - h * cot); return { ma: y.av, ten: y.ten, x: tam + ((j % cot) - (dong - 1) / 2) * o, y: (hang > 1 ? 746 : 812) + h * (cao * 0.97 + 4), cao, pha: (j * 0.37) % 1 }; });
      });
    };
    const veTrong = (x, t, dt) => {
      const ds = String((s && s.dt) || "").split(","), e = s && s.b === "danh" ? (ctx.gio() - s.t) / 1000 : 0, L = s && s.b === "danh" ? lich(s) : null, w = L && s.kq && e > L.thang ? s.kq.w : -2;
      [0, 1].forEach((i) => {
        const B = ben(i), d = San.DOI[i], o = co[i], ng = ((ctx.doi[i] || {}).nguoi || []).find((y) => y.uid.slice(0, 10) === ds[i]) || ((ctx.doi[i] || {}).nguoi || [])[0], k = `t${i}|${S.K.toFixed(2)}`;
        o.danh = Math.max(0, o.danh - dt * 4.2);
        const tr = SP[k] || (SP[k] = dungTrong(d, R0, Math.min(1.7, S.K * 1.15))), nay = 1 + o.danh * o.danh * 0.05, h = -B.h; // mặt trống quay ra phía người đánh
        Z.bong(x, B.xt, YN - 6, 104, 26, 0, 0.6); Z.den(x, B.xt, YN + 4, 240, d.s, 0.16 + o.danh * 0.4, 0.2);
        x.save(); x.translate(B.xt + B.h * 44, YT); x.scale(h * nay, nay); x.drawImage(tr.c, -tr.ox, -tr.oy, tr.w, tr.h); if (o.danh > 0.02) { x.globalCompositeOperation = "lighter"; x.globalAlpha = Math.min(0.8, o.danh * 0.9 * o.m); x.drawImage(tr.g, -tr.ox, -tr.oy, tr.w, tr.h); } x.restore();
        const mx = B.xt + B.h * 44; if (o.danh > 0.02) Z.den(x, mx, YT, 280, "#FFC060", o.danh * 0.42 * o.m);
        o.vong = o.vong.filter((q) => { q.t += dt; Z.vong(x, mx, YT, R0 * 0.44, R0 * 0.94, q.t / 0.4, "#FFF3CF", { k0: 0.12, k1: 1, day: 13, a: q.m }); Z.vong(x, mx, YT, R0 * 0.47, R0, (q.t - 0.08) / 0.6, d.s, { k0: 1, k1: 1.9, day: 12, a: q.m * 0.8 }); return q.t < 0.75; });
        if (ng) {
          const tt = w === i ? "reo" : w >= 0 ? "buon" : "danh", ph = tt === "danh" ? (o.danh > 0.42 ? PHA(o.dem) : 0) : undefined, op = { tt, pha: ph, co: 300, mau: d.m, sang: SANGD }, hinh = v.nv(ng.av, op) || v.nv(ng.av, Object.assign({}, op, { pha: 0, tt: "danh" })), nh = w === i && !it ? Math.abs(Math.sin(t * 6)) * 16 : 0;
          [0, 0.25, 0.75].forEach((p) => v.nv(ng.av, Object.assign({}, op, { tt: "danh", pha: p })));
          Z.bong(x, B.xn, YN - 4, 58, 22, 0, 0.6); v.datNv(x, hinh, B.xn, YN - 4 - nh, CN, { lat: B.h > 0, mau: d.m, sy: 1 + Math.sin(t * 2.1 + i) * 0.01 });
          VAT.push({ loai: "người", ten: ng.ten, hinh, X: B.xn, Y: YN - 4, cao: CN, lat: B.h > 0, nhom: "d" + i });
          const ten = San.tenNgan(ng.ten); x.font = "800 25px Nunito"; x.textAlign = "center"; x.textBaseline = "alphabetic"; const r = x.measureText(ten).width + 28; x.fillStyle = "rgba(9,8,16,.82)"; x.beginPath(); x.roundRect(B.xn - r / 2, YN + 10, r, 36, 8); x.fill(); x.fillStyle = "#fff"; x.fillText(ten, B.xn, YN + 36); vat("tên", ten, B.xn - r / 2, YN + 10, r, 36);
        }
        vat("trống", d.ten, B.h < 0 ? mx - R0 * 0.5 : mx - R0 * 1.45, YT - R0 * 1.14, R0 * 1.95, R0 * 2.74, "d" + i);
        HG[i].forEach((q) => {
          const reo = w === i, nay2 = it ? 0 : reo ? Math.abs(Math.sin(t * 6 + q.pha)) * 7 : o.danh * 9 * o.m, kieu = reo ? "reo" : w >= 0 ? "buon" : L && e > L.trong - 0.4 && e < L.hetTrong ? "vui" : "thuong", hinh = v.nv(q.ma, { tt: kieu, co: 120, mau: d.m, sang: SANGD }) || v.nv(q.ma, { tt: "thuong", co: 120, mau: d.m, sang: SANGD });
          Z.bong(x, q.x, q.y - 1, q.cao * 0.2, 10, 0, 0.55); v.datNv(x, hinh, q.x, q.y - nay2, q.cao, { lat: B.h > 0, mau: d.m }); VAT.push({ loai: "người", ten: q.ten, hinh, X: q.x, Y: q.y, cao: q.cao, lat: B.h > 0 });
        });
      });
    };
    // Một nhịp: mặt trống bừng sáng, vòng sáng lan, đèn rọi loé theo; đội gõ càng đều thì càng sáng
    const nhip1 = (i) => {
      const o = co[i], N = nhipDoi(ctx, s.h, ctx.doi[i] || { nguoi: [], i }), m = N.co ? kep(N.tong / N.co / 100, 0.2, 1) : 0.7, B = ben(i), X = B.xt + B.h * 44; o.danh = 1; o.dem++; o.m = 0.4 + m * 0.6; o.vong.push({ t: 0, m: 0.35 + m * 0.65 });
      if (it) return;
      hat.ban(X - B.h * -20, YT, 6 + Math.round(m * 8), { c: ["#FFE7B8", "#F2C27E"], v: 380, g: B.h < 0 ? -2.3 : -0.84, xoe: 1.5, cao: 100, n: 760, r: 3, s: 0.8, l: "cat" });
      SD && SD.vong(px(X), px(YT), { mau: San.DOI[i].s, co: px(420 + m * 300), t: 620, manh: 0.4 + m * 0.6 }).vong(px(B.xt), px(YN), { mau: San.DOI[i].s, co: px(520 + m * 220), det: 0.2, t: 700, manh: 0.5 + m * 0.5 });
      if (SD) { SD.den("d" + i, { x: px(B.xt - B.h * 60), y: -20, tx: px(X), ty: px(YN), rong: px(330), mau: San.DOI[i].s, manh: 0.55 + m * 0.45 }); clearTimeout(o.hen); o.hen = setTimeout(() => SD && canh === "trong" && SD.den("d" + i, { manh: 0.34 }), 130); }
    };
    // Giữa sân: số đếm, rồi vòng sáng thu về đúng phách để cả lớp cùng thấy nhịp
    const veNhac = (x, e, L) => {
      const X = W() / 2, Y = YT, p = (e - L.trong) / L.p; if (e < L.trong - 0.2 || e > L.hetTrong + 0.3) return;
      if (p < 4) { const n = 4 - Math.floor(kep(p, 0, 3.99)), q = kep(p, 0, 4) % 1, z = q < 0.2 ? 1.3 - (q / 0.2) * 0.3 : 1; Z.vong(x, X, Y, 92, 92, q, "#FFD98A", { k0: 1, k1: 1.5, day: 9 }); x.save(); x.translate(X, Y); x.scale(z, z); x.font = "800 180px Nunito"; x.textAlign = "center"; x.textBaseline = "middle"; x.shadowColor = "rgba(9,8,16,.7)"; x.shadowBlur = 24; x.fillStyle = "#FFFFFF"; x.fillText(String(n), 0, 8); x.restore(); return; }
      const ke = L.m.map((m) => L.danh + m * L.p * 0.5).find((y) => y >= e - 0.02), k = ke == null ? 1 : (ke - e) / (L.p * 0.95); nao = Math.max(0, nao - 0.06);
      Z.den(x, X, Y, 190, "#FFC872", 0.22 + nao * 0.6); x.strokeStyle = "rgba(255,240,205,.9)"; x.lineWidth = 6; x.beginPath(); x.arc(X, Y, 62 + nao * 8, 0, 7); x.stroke(); v.C.saoDong(x, X, Y, 52, "#FFE3A0", 0.55 + nao * 0.45);
      if (k < 1 && k > 0) { x.strokeStyle = "#FFFFFF"; x.globalAlpha = 1 - k * 0.7; x.lineWidth = 5; x.beginPath(); x.arc(X, Y, 62 + k * 92, 0, 7); x.stroke(); x.globalAlpha = 1; }
    };
    const ve = (x, dt, t, st) => {
      S = st; s = ctx.san; VAT = []; Z.nhe = st.net < 0.99;
      if (canh === "trong") { const e = (ctx.gio() - s.t) / 1000, L = lich(s); veTrong(x, t, dt); veNhac(x, e, L); dienBien(e, L); }
      hat.ve(x, dt);
    };
    const dienBien = (e, L) => {
      const k = `${s.h}|`; if (e < 0) return;
      if (e > L.trong - 0.5 && e < L.hetTrong + 0.5) {
        mot(k + "nhip", () => { L360.AN && L360.AN.diu && L360.AN.diu(true); if (T.ctx) { const t0 = T.gio() + (L.trong - e); for (let i = 0; i < 4; i++) T.go(t0 + i * L.p, i === 3); L.m.forEach((m) => { const tt = t0 + L.p * 4 + m * L.p * 0.5; T.trong(0.7, tt); T.trongXa(0.34, tt + 0.02); }); } });
        L.m.forEach((m, j) => { const tt = L.danh + m * L.p * 0.5; if (e >= tt && e < tt + 0.3) mot(`${k}g${j}`, () => { nhip1(0); nhip1(1); nao = 1; E.thanh.classList.remove("rung"); void E.thanh.offsetWidth; E.thanh.classList.add("rung"); }); });
      }
      if (s.kq && e > L.thang) mot(k + "thang", () => ketHiep());
    };
    const ketHiep = () => {
      const q = s.kq, w = q.w, X = so(q.s); L360.AN && L360.AN.diu && L360.AN.diu(false);
      E.so.forEach((e, i) => { e.className = `so ${i ? "b" : "a"} kq ${w === i ? "hon" : w >= 0 ? "kem" : ""}`; viet(e, `<b>${X[i]}</b>${s.c ? "<small>×2</small>" : ""}`); });
      viet(E.h1, w < 0 ? "Ngang sức" : `${San.DOI[w].ten} thắng hiệp này`); E.h1.className = "hien";
      veThanh(q.cm); T.do(); w < 0 ? T.chieng(0.4) : T.thang();
      if (w >= 0 && SG && !it) { const B = ben(w), d = San.DOI[w]; SD.den("d" + w, { tx: px((B.xt + B.xn) / 2), rong: px(620), manh: 1 }); SD.den("d" + (1 - w), { manh: 0.08 }); SG.phao(px(B.xn + B.h * 170), S.h * 0.98, { goc: w ? -104 : -76, luc: 1.25 * px(1), so: 90, mau: [d.m, d.s, "#FFE08A", "#FFFFFF"] }); }
    };

    /* --- Cảnh câu hỏi --- */
    const vua = () => { if (!E.hoi.firstElementChild || canh !== "hoi") return; const u1 = Number(el.style.getPropertyValue("--u")) || 1, cao = () => [...E.hoi.children].reduce((a, e) => Math.max(a, e.offsetTop + e.offsetHeight), 0), max = E.hoi.clientHeight; let z = 1; E.hoi.style.setProperty("--z", 1); while (cao() > max + 2 && z > 0.5) E.hoi.style.setProperty("--z", (z -= 0.03).toFixed(2)); };
    const cauHoi = (xem) => {
      const Q0 = tinhQuan(ctx, s), n = Q0.reduce((a, x) => a + x.n, 0), d = Q0.reduce((a, x) => a + x.dung, 0), k = `${s.h}|${xem}`;
      if (khungCu === k) return; khungCu = k;
      const nhan = s.c ? "Hiệp cuối" : `${s.h + 1} / ${s.N}`;
      if (s.i < 0) E.hoi.innerHTML = `<section class="sn-khung sn-de tt-rieng"><i class="sn-vien">${nhan}</i><h2>${xem ? `${d} / ${n} bạn gỡ được câu của mình` : "Mỗi bạn gỡ lại một câu mình từng sai"}</h2><p>Sức hiệp này tính gấp đôi</p></section>`;
      else {
        const q = ctx.cau(s.i), key = xem ? ctx.khoa(s.i) : null; if (!q) return void (khungCu = "");
        const l = ctx.nguoi.map((x) => u.get(ctx.D, `ans/${x.uid}/1/${s.i}`)).filter((a) => a && a.v !== "");
        E.hoi.innerHTML = San.Cau.bang(q, { nhan, key, dem: xem ? San.Cau.dem(q, l.map((a) => a.v)) : null, tong: l.length, dung: d, n, cs: Q0.reduce((a, x) => a + x.chacSai, 0), giai: key && ctx.cfg.exp !== false && A.plain(key.e) ? A.clean(key.e) : "" });
      }
      E.hoi.className = `tt-hoi ${xem ? "xem" : ""}`; vua(); u.$$("img", E.hoi).forEach((im) => im.complete || im.addEventListener("load", vua, { once: true }));
    };
    // Hai hàng đầu các bạn: đã gửi thì sáng; công bố rồi thì bạn đúng giữ sáng, viền xanh
    const veBen = (xem) => {
      const Q0 = tinhQuan(ctx, s), k = JSON.stringify([s.h, xem, Q0.map((q) => q.l.map((y) => [y.x.uid, y.x.av, y.t.tl ? 1 : 0, xem ? y.t.r : 0]))]);
      if (benCu === k) return; benCu = k;
      Q0.forEach((q, i) => { const e = E.ben[i]; e.style.setProperty("--c", San.DOI[i].m); e.style.setProperty("--s", San.DOI[i].s); const cot = q.l.length > 9 ? Math.ceil(q.l.length / 2) : q.l.length || 1; e.style.setProperty("--cot", cot); e.dataset.n = cot > 9 ? "nhieu" : "";
        const con = new Map([...e.querySelectorAll("[data-k]")].map((x) => [x.dataset.k, x])); let g = $("div", e), p = $("p", e); if (!g) { e.innerHTML = "<p></p><div></div>"; g = $("div", e); p = $("p", e); }
        viet(p, xem ? `<b>${q.dung}<small>/${q.n}</small></b> đúng` : `<b>${q.tl}<small>/${q.n}</small></b> đã trả lời`);
        q.l.forEach((y) => { let x = con.get(y.x.uid); if (!x) { x = document.createElement("span"); x.dataset.k = y.x.uid; g.appendChild(x); } con.delete(y.x.uid); if (x._av !== y.x.av) { x._av = y.x.av; x.innerHTML = `<img src="${TH.anh(y.x.av, { khung: "dau", co: 96, mau2: San.DOI[i].m })}" alt="">`; } x.title = y.x.ten; x.className = xem ? (y.t.r === 1 ? "co d" : "") : y.t.tl ? "co" : ""; }); con.forEach((x) => x.remove()); });
    };
    const datCanh = (k) => {
      if (canh === k) return; canh = k; el.dataset.canh = k; E.hoi.hidden = k !== "hoi"; E.ben.forEach((x) => (x.hidden = k !== "hoi")); E.tr.hidden = k !== "trong"; E.vd.hidden = k !== "ket"; if (k !== "hoi") E.gio.hidden = true; if (k !== "hoi") khungCu = benCu = "";
      if (nen && nen.ngung) nen.ngung(k === "trong"); sanE.classList.toggle("hien", k === "trong");
      if (SD) [0, 1].forEach((i) => { const B = ben(i); SD.den("d" + i, k === "trong" ? { x: px(B.xt - B.h * 60), y: -20, tx: px(B.xt), ty: px(YN), rong: px(330), mau: San.DOI[i].s, manh: 0.34 } : null); });
    };

    const capNhat = () => {
      s = ctx.san; if (!S) return;
      if (!s) { veThanh("0,0", true); datCanh("cho"); return; }
      if (hiepCu !== s.h) { hiepCu = s.h; mocAm = {}; khungCu = benCu = ""; veThanh(s.cong, hiepCu < 0 || s.h === 0 || !mo); mo = 1; }
      nhip();
    };
    const nhip = () => {
      s = ctx.san; if (!s || !S) return; const e = (ctx.gio() - s.t) / 1000;
      el.classList.toggle("nghi", ctx.meta.status === "pause");
      if (s.b === "ket") return ket();
      if (s.b === "hoi" || s.b === "xem") {
        datCanh("hoi"); const xem = s.b === "xem"; if (xem) mot(`${s.h}|xem`, () => T.dungCau()); else mot(`${s.h}|mo`, () => { T.chieng(0.3); T.vut(0.2); });
        cauHoi(xem); veBen(xem); E.gio.hidden = xem;
        if (!xem) { const tong = s.d + (Number((ctx.state.more || {})[s.i]) || 0), n = Math.max(0, Math.ceil(Math.min(tong, tong - e))); viet(E.gio.firstChild, String(n)); E.gio.classList.toggle("gap", n <= 5); if (n <= 5 && n > 0) mot(`${s.h}|g${n}`, () => T.go(null, 0, 0.5)); }
      } else if (s.b === "danh") {
        const L = lich(s); if (canh !== "trong") { datCanh("trong"); xepHang2(); E.h1.className = ""; viet(E.h1, ""); co.forEach((o) => ((o.dem = 0), (o.vong = []))); }
        if (e < L.thang || !s.kq) { [0, 1].forEach((i) => { const N = nhipDoi(ctx, s.h, ctx.doi[i] || { nguoi: [], i }); E.so[i].className = `so ${i ? "b" : "a"}`; viet(E.so[i], N.co ? `<b>${Math.round(N.tong / N.co)}<small>% đúng nhịp</small></b>` : ""); }); }
      }
    };

    /* --- Vinh danh: ba trống đồng dùng chung, ba bạn góp sức nhiều nhất của đội thắng --- */
    const ket = () => {
      const k = `${s.t}`; if (ketRoi === k) return; ketRoi = k; datCanh("ket");
      const H = xepHang(s, 2), hoa = H[0].cong === H[1].cong, w = H[0].i, d = San.DOI[w], KQ = tinh(ctx), VD = Canh.bucVD, TR = [1, 2, 3].map(Canh.trong), CAO = [322, 276, 258];
      const l = (hoa ? ctx.nguoi : (ctx.doi[w] || { nguoi: [] }).nguoi).slice().sort((a, b) => ((KQ.hs[b.uid] || {}).sao || 0) - ((KQ.hs[a.uid] || {}).sao || 0)).slice(0, 3);
      veThanh(s.cong, true);
      E.vd.innerHTML = `<h1>${hoa ? "Hai đội hoà nhau" : `Đội ${d.ten} thắng trận`}</h1><p class="ts">${H.map((h) => `<span style="--c:${San.DOI[h.i].m}"><i>${San.hieu(h.i)}</i>${San.DOI[h.i].ten} <b>${San.so(h.cong)}</b></span>`).join("")}</p><div class="buc">${[1, 2, 0].map((j) => (l[j] || j < 1 ? `<img src="${TR[j].src}" alt="Hạng ${j + 1}" data-de-duoc style="left:${VD[j].x - TR[j].mat.x * VD[j].k}px;bottom:${VD[j].mat + TR[j].mat.y * VD[j].k - TR[j].h * VD[j].k}px;width:${TR[j].w * VD[j].k}px">` : "")).join("")}${l.map((p, j) => { const o = KQ.hs[p.uid] || {}, cao = CAO[j], w1 = (cao * 304) / 380, tt = j ? "vui" : "reo", dinh = Math.min(...[0, 0.2, 0.4, 0.6, 0.8].map((pha) => TH.hop(p.av, { khung: "than", tt, co: w1, pha, dauHieu: false }).y)); return `<div class="nv" data-j="${j}" style="left:${VD[j].x - w1 / 2}px;bottom:${VD[j].mat - cao * (1 - A.CHAN())}px;width:${w1}px;height:${cao}px"></div><p class="ten" data-j="${j}" style="left:${VD[j].x}px;bottom:${VD[j].mat + cao * A.CHAN() - dinh + 12}px"><b>${u.esc(p.ten)}</b><span>${(o.dung || 0) + (o.go || 0)} câu đúng, nhịp ${o.trong || 0}%</span></p>`; }).join("")}</div>`;
      nv.forEach((n) => n.huy()); nv = [];
      [2, 1, 0].forEach((j, i) => setTimeout(() => {
        const o = $(`.nv[data-j="${j}"]`, E.vd), t = $(`.ten[data-j="${j}"]`, E.vd); if (!o || ketRoi !== k || !el.isConnected) return;
        nv.push(TH.song(o, l[j].av, { tt: j ? "vui" : "reo", sang: { vien: "#FFC98A", huong: [-0.8, -0.6], vien2: "#8FD0E8", huong2: [0.8, -0.6], troi: "#3A2208", dam: 0.1 }, dat: { rx: TR[j].mat.rx * VD[j].k, ry: TR[j].mat.ry * VD[j].k, mau: "#1E0D03", bong: 0.62, phan: 0.16 } }));
        o.classList.add("hien"); t.classList.add("hien"); T.trong(0.8);
        const g = el.getBoundingClientRect(), r = o.getBoundingClientRect(), X = r.left - g.left + r.width / 2, Y = r.bottom - g.top - r.height * (1 - A.CHAN());
        SD && SD.den("b" + j, { x: X, y: -20, tx: X, ty: Y, rong: px(300), mau: ["#FFE3A6", "#E9F2F0", "#FFD9B8"][j], manh: 0.85 }); SD && !it && SD.vong(X, Y, { mau: "#FFE3B0", co: px(420), det: 0.2, t: 800 });
        if (!j && SG && !it) { SD.tia("w", { x: X, y: Y - px(170), co: px(900), mau: "#FFD98A", manh: 0.5 }); [[0.16, -62], [0.84, -118]].forEach(([p, goc]) => SG.phao(S.w * p, S.h, { goc, luc: 1.4 * px(1), so: 90, mau: [d.m, d.s, "#FFE08A", "#FFFFFF"] })); SG.kim({ so: 60 }); }
      }, it ? 0 : 500 + i * 1300));
      T.thang(); L360.AN && L360.AN.khuc && L360.AN.khuc("vinhdanh");
    };

    S = v.canh(el, { cao: 900, ve, trong: true, doi: () => { Object.keys(SP).forEach((k) => delete SP[k]); } });
    el.insertBefore(S.hop, $(".tt-thanh", el)); el.insertBefore($(".tt-che", el), S.hop);
    if (Sang) { const g = document.createElement("div"); g.className = "sn-sau"; el.insertBefore(g, S.hop); SD = Sang.lop(g); SG = Sang.lop(el, { z: 4 }); }
    const doU = () => { const r = el.getBoundingClientRect(); if (r.width < 10) return; const k = Math.min(r.width / 1600, r.height / 825); el.style.setProperty("--u", k.toFixed(4)); el.style.setProperty("--v", `${(r.height / 900).toFixed(4)}px`); el.style.setProperty("--dx", `${((r.height / 900) * 424 * Math.min(1, (r.width / r.height) * 0.6)).toFixed(1)}px`); if (s && canh === "trong") xepHang2(); vua(); };
    doU(); const ro = new ResizeObserver(doU); ro.observe(el);
    window.__vat = () => VAT.map((o) => { const k = S.w / S.VW, r = el.getBoundingClientRect(); if ("hinh" in o) { if (!o.hinh) return null; const b = v.hop(o.hinh), w = (o.cao * o.hinh.width) / o.hinh.height, x0 = o.lat ? 1 - b[2] : b[0]; return { loai: o.loai, ten: o.ten, nhom: o.nhom, x: r.left + (o.X - w / 2 + x0 * w) * k, y: r.top + (o.Y - o.cao * v.CHAN() + b[1] * o.cao) * k, w: (b[2] - b[0]) * w * k, h: (b[3] - b[1]) * o.cao * k }; } return { loai: o.loai, ten: o.ten, nhom: o.nhom, x: r.left + o.x * k, y: r.top + o.y * k, w: o.w * k, h: o.h * k }; }).filter(Boolean);
    L360.AN && L360.AN.phat && L360.AN.phat("trongtran", { to: 0.5 });
    const h = setInterval(nhip, 120);
    return { capNhat, huy() { clearInterval(h); ro.disconnect(); nv.forEach((n) => n.huy()); SG && SG.huy(); SD && SD.huy(); S.huy(); nen && nen.huy && nen.huy(); nen2 && nen2.huy && nen2.huy(); window.__vat = null; L360.AN && L360.AN.diu && L360.AN.diu(false); el.innerHTML = ""; el.classList.remove("nghi"); }, S };
  };
  const C_ = () => San.V.C;
  const cat = (s, n) => (s.length <= n ? s : s.slice(0, s.lastIndexOf(" ", n)) + "…");

  /* ================= TỔNG KẾT ================= */
  const tinh = (ctx) => {
    const D = ctx.D || {}, n = ctx.meta.n || 0, kq = u.get(D, "san/kq") || {}, hs = {}, cau = [], S0 = ctx.san || {}, l = ctx.nguoi;
    for (let i = 0; i < n; i++) {
      const c = { i, dung: 0, lam: 0, chacSai: 0 };
      l.forEach((x) => { const a = u.get(D, `ans/${x.uid}/1/${i}`); if (!a) return; const r = San.cham(ctx, i, a.v), ch = Number(u.get(D, `san/c/${x.uid}/${i}`)) === 1; if (r == null) return; c.lam++; if (r === 1) c.dung++; else if (ch && r === 0) c.chacSai++; });
      c.pt = c.lam ? Math.round((c.dung / c.lam) * 100) : null; cau.push(c);
    }
    l.forEach((x) => {
      const an = u.get(D, `ans/${x.uid}/1`) || {}, C = u.get(D, `san/c/${x.uid}`) || {}, o = { dung: 0, lam: 0, chacSai: 0, go: 0, hieu: 0, nhip: [], quan: 0 };
      u.entries(an).forEach(([k, a]) => { const oo = Number(k), i = oo >= A.L2 ? oo - A.L2 : oo, r = San.cham(ctx, i, a.v), ch = Number(C[oo]) === 1; if (r == null) return; if (oo < A.L2) { o.lam++; if (r === 1) o.dung++; } else if (r === 1 && San.cham(ctx, i, (an[i] || {}).v) !== 1) o.go++; if (ch && r === 0) o.chacSai++; if ((ch && r === 1) || (!ch && r < 1)) o.hieu++; o.quan += quan({ tl: true, r, c: ch, v: a.v }); });
      u.entries(kq).forEach(([h]) => { const t = u.get(D, `san/nh/${h}/${x.tm}/${x.uid}`); if (t) o.nhip.push(Number(String(t).split(",").pop()) || 0); });
      o.trong = o.nhip.length ? Math.round(o.nhip.reduce((a, b) => a + b, 0) / o.nhip.length) : 0; o.sao = o.quan * 10 + o.trong / 10; hs[x.uid] = o;
    });
    const giai = [], da = new Set(), them = (ten, f, chu, min) => { const m = l.filter((x) => !da.has(x.uid) && hs[x.uid]).map((x) => [f(hs[x.uid]), x]).filter((y) => y[0] >= min).sort((a, b) => b[0] - a[0])[0]; if (m) (da.add(m[1].uid), giai.push({ ten, uid: m[1].uid, nguoi: m[1].ten, chu: chu(m[0]) })); };
    them("Vững nhịp trống nhất", (o) => (o.nhip.length >= Math.max(1, u.entries(kq).length / 2) ? o.trong : 0), (v) => `${v}%`, 50);
    them("Gỡ được câu sai", (o) => o.go, (v) => `${v} câu`, 1);
    them("Hiểu rõ mình nhất", (o) => (o.lam >= 3 ? o.hieu / o.lam : 0), () => "biết khi nào mình chắc", 0.7);
    const kho = cau.filter((c) => c.lam && c.pt < 75).sort((a, b) => a.pt - b.pt || b.chacSai - a.chacSai).slice(0, 2);
    return { doi: xepHang(S0, ctx.nDoi).map((h) => ({ i: h.i, ten: `Đội ${San.DOI[h.i].ten}`, mau: San.DOI[h.i].m, diem: h.cong })), cau, hs, giai, kho };
  };

  San.trongtran = { ten: "Trống Trận", mo: San.get("trongtran").mo, luat: San.get("trongtran").luat, can: { doi: [2, 2], nhip: "gv" }, dan, chieu, may: (el, ctx) => L360.San.trongtranMay(el, ctx), tinh, _: { lich, so, mauTrong, xepHang, quan, PHA, cat, traLoi, tinhHiep, tinhQuan, viTri, dungTrong, SANGD } };
})();
