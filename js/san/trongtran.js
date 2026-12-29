/* 360° Arena – Sân chơi: TRỐNG TRẬN. Hai đến bốn đội tập trận giả giành năm ải.
   Mỗi hiệp: Hiểu (trả lời + độ chắc) → Lệnh (đọc tin trinh sát, bỏ phiếu) → Trống (đánh nhịp cùng đội) → Trận (xem màn chiếu).
   Sức mỗi đội tối đa 100: quân từ câu trả lời 60, trúng thế trận 20, vững nhịp trống 20. Đội mạnh nhất cắm cờ lên ải.
   Người dẫn (máy giáo viên) ghi state/san; mọi máy tự chạy theo giờ máy chủ nên trễ mạng không làm lệch nhịp. */
(function () {
  const L360 = window.L360, u = L360.u, San = L360.San, A = L360.Arena, { kep, muot } = San;
  const $ = (s, e) => u.$(s, e);
  const AI = ["Ải Bắc", "Ải Đông", "Ải Nam", "Ải Tây", "Ải Trung"];
  /* ---------- Tin trinh sát ---------- c: cổng dồn quân, s: sườn có phục binh, x: sắp mở cổng xông ra. Học sinh tự suy ra thế trận */
  const TIN = [
    ["c", "Đuốc dồn hết về cổng chính. Hai bên sườn tối om, chỉ nghe tiếng dế."],
    ["s", "Chim rừng bay loạn phía sườn núi. Cổng chính chỉ còn vài bóng người."],
    ["x", "Cổng hé mở, bên trong có tiếng hô xếp hàng."],
    ["c", "Mười nồi cơm bốc khói ở cổng trước. Bên sườn núi chỉ có một bếp nhỏ."],
    ["s", "Bụi lau bên sườn rung dù trời lặng gió. Lính gác cổng ngồi tựa giáo ngủ gật."],
    ["x", "Trong thành tháo then cổng, dẹp hết chông trước lối ra."],
    ["c", "Dấu chân quanh thành đều hướng về cổng chính. Lối mòn bên sườn cỏ mọc kín."],
    ["s", "Từ chập tối, từng tốp lính lặng lẽ rời cổng leo lên sườn núi, chưa thấy ai quay về."],
    ["x", "Quân giữ ải ăn cơm sớm, gói theo lương khô, cờ lệnh đã dựng sát cửa."],
    ["c", "Lính gác sườn núi vừa bị gọi về khiêng gỗ chặn cổng."],
    ["s", "Khói bếp ở cổng chính tắt từ chiều. Trên sườn, ánh thép loé sau lùm cây."],
    ["x", "Mặt thành vắng người, nhưng sân trong chật cứng, trống thúc mỗi lúc một nhanh."],
    ["c", "Trống canh ở cổng đổ liên hồi. Cả canh giờ, bên sườn không nghe tiếng trống nào."],
    ["s", "Đàn dê hay gặm cỏ bên sườn núi hôm nay chạy dạt cả xuống trước cổng, cổng vắng tanh."],
    ["x", "Toán đi đầu đã đội nón sắt, nép sau cánh cổng khép hờ, chờ hiệu tù và."],
    ["c", "Trên mặt cổng cung thủ đứng kín, cửa cài ba lớp then. Tường bên thưa bóng người."],
    ["s", "Đường mòn sườn núi rải đá mới, có dây căng ngang. Cổng chính then cài hờ."],
    ["x", "Cầu treo đang hạ dần. Lính bên trong buộc lại dây giày, vác giáo lên vai."]
  ];
  const THE = {
    c: { tot: 1, kem: 0, ra: "Quân giữ ải dồn hết ở cổng", vi: "cổng dồn quân thì hai bên sườn bỏ trống" },
    s: { tot: 0, kem: 1, ra: "Quân giữ ải nấp sẵn bên sườn núi", vi: "phục binh ở sườn thì cổng chính ít người" },
    x: { tot: 2, kem: 0, ra: "Quân giữ ải mở cổng xông ra", vi: "địch xông ra thì đứng vững rồi phản đòn" }
  };
  const LENH = [["Đánh thẳng cổng", "Mạnh khi cổng ít người giữ"], ["Vòng sườn núi", "Mạnh khi cổng dồn quân"], ["Giữ trận, phản đòn", "Mạnh khi địch mở cổng xông ra"]];
  const HINH = ['<path d="M50 90V16M28 38 50 14l22 24"/>', '<path d="M12 88C14 44 40 24 84 30M66 10l22 20-20 22"/>', '<path d="M50 8 86 20c2 34-10 58-36 74C24 78 12 54 14 20Z"/>'];
  const THANH = '<svg viewBox="0 0 48 40" aria-hidden="true"><path d="M4 40V22h4v-4h4v4h5v-6h3v-5h-5l9-8 9 8h-5v5h3v6h5v-4h4v4h4v18H29v-7a5 5 0 0 0-10 0v7z"/></svg>';
  const hinh = (l) => `<svg viewBox="0 0 100 100" aria-hidden="true">${HINH[l]}</svg>`;
  // Mẫu trống tính theo nửa phách; tốc độ tăng dần theo hiệp
  const NHIP = [[96, [0, 2, 4, 6, 8, 10, 12]], [98, [0, 2, 4, 5, 6, 8, 10, 12, 13, 14]], [102, [0, 3, 4, 6, 8, 11, 12, 14]], [104, [0, 1, 2, 4, 6, 8, 9, 10, 12, 14]], [106, [0, 2, 3, 4, 7, 8, 10, 11, 12, 14]], [108, [0, 2, 4, 5, 6, 7, 8, 10, 12, 14]], [110, [0, 3, 4, 6, 7, 8, 11, 12, 14]], [112, [0, 1, 2, 4, 5, 6, 8, 9, 10, 12, 13, 14]]];
  const CUOI = [112, [0, 2, 4, 6, 8, 9, 10, 12, 14, 16, 18, 19, 20, 22, 24, 25, 26, 27, 28, 30]];
  const mauTrong = (s) => (s.c ? CUOI : NHIP[Math.min(NHIP.length - 1, s.h)]);
  /* Lịch của bước "danh", tính bằng giây kể từ s.t: Lệnh → sương tan → Trống → Trận */
  const GLENH = 10;
  const lich = (s) => { const [bpm, m] = mauTrong(s), p = 60 / bpm, trong = GLENH + 3.4, phach = s.c ? 16 : 8, het = trong + p * 4 + p * phach, tran = het + 1.5; return { p, m, phach, lenh: GLENH, trong, danh: trong + p * 4, hetTrong: het, tran, thang: tran + (s.c ? 11.4 : 8.8), xong: tran + (s.c ? 15.5 : 12) }; };
  const so = (v) => String(v == null ? "" : v).split(",").map((x) => (x === "" ? -1 : Number(x)));
  const MAU0 = "#8C7B6A";

  /* ================= LUẬT: tính ở máy giáo viên ================= */
  // Câu trả lời của một em ở hiệp s: { r: 0…1 | null, c: độ chắc, o: ô, i: câu, tl: đã trả lời }
  const traLoi = (ctx, s, uid) => {
    const an = u.get(ctx.D, `ans/${uid}/1`) || {}, C = u.get(ctx.D, `san/c/${uid}`) || {};
    let o = s.i;
    if (s.i < 0) { o = null; let t = 0; u.entries(an).forEach(([k, a]) => a && a.t >= s.t - 2500 && a.t >= t && ((o = Number(k)), (t = a.t))); if (o == null) return { tl: false }; }
    const a = an[o];
    if (!a) return { tl: false };
    const i = o >= A.L2 ? o - A.L2 : o, q = ctx.cau(i);
    return { tl: true, o, i, c: Number(C[o]) === 1 ? 1 : 0, r: a.v === "" ? 0 : San.cham(ctx, i, a.v), ks: q && A.ks(q.type), v: a.v };
  };
  // Chắc chắn: đúng 3 quân, sai 0. Còn phân vân: đúng 2, sai 1. (Chỉ nên chọn chắc khi tin mình đúng hơn một nửa)
  const quan = (x) => (!x.tl ? 0 : x.ks ? 2 : x.v === "" ? 0 : x.c ? Math.round(3 * (x.r || 0)) : 1 + Math.round(x.r || 0));
  const coMat = (ctx, s, tm) => ctx.doi[tm].nguoi.filter((x) => x.on || traLoi(ctx, s, x.uid).tl);
  const tinhQuan = (ctx, s) => ctx.doi.map((d) => { const l = coMat(ctx, s, d.i).map((x) => ({ x, t: traLoi(ctx, s, x.uid) })); return { n: l.length, tl: l.filter((y) => y.t.tl).length, dung: l.filter((y) => y.t.r === 1).length, chacSai: l.filter((y) => y.t.tl && y.t.c && y.t.r === 0).length, q: l.reduce((a, y) => a + quan(y.t), 0), l }; });
  const tinhHiep = (ctx, s) => {
    const Q = tinhQuan(ctx, s), ph = u.get(ctx.D, `san/ph/${s.h}`) || {}, nh = u.get(ctx.D, `san/nh/${s.h}`) || {}, tin = so(s.tin), dt = String(s.dt || "").split(",");
    const l = Q.map((d, tm) => {
      const phieu = [0, 0, 0], P = ph[tm] || {}, T = THE[(TIN[tin[tm]] || TIN[0])[0]];
      d.l.forEach((y) => { const v = P[y.x.uid]; if (v != null && phieu[v] != null) phieu[v] += y.t.r === 1 ? 2 : 1; });
      const mx = Math.max(...phieu), hoa = [0, 1, 2].filter((k) => phieu[k] === mx), cap = d.l.find((y) => y.x.uid.slice(0, 10) === dt[tm]), cv = cap ? P[cap.x.uid] : null;
      const lenh = s.lc ? so(s.lc)[tm] : !mx ? -1 : hoa.length === 1 ? hoa[0] : hoa.includes(cv) ? cv : hoa[0];
      const N = nh[tm] || {}, tr = d.n ? d.l.reduce((a, y) => a + (N[y.x.uid] ? Number(String(N[y.x.uid]).split(",").pop()) || 0 : 0), 0) / d.n : 0;
      const sq = d.n ? (60 * d.q) / (3 * d.n) : 0, st = lenh < 0 ? 0 : lenh === T.tot ? 20 : lenh === T.kem ? 0 : 10, sn = (20 * Math.min(100, tr)) / 100;
      return { tm, q: d.q, sq: Math.round(sq), st, sn: Math.round(sn), lenh, trung: lenh === T.tot, s: Math.round(sq) + st + Math.round(sn), nhip: Math.round(tr), n: d.n };
    });
    const giu = so(s.giu)[s.a], xep = l.slice().sort((a, b) => b.s - a.s || b.sq - a.sq || (b.tm === giu) - (a.tm === giu) || b.nhip - a.nhip || (u.hash(ctx.ma + s.h + a.tm) % 97) - (u.hash(ctx.ma + s.h + b.tm) % 97));
    return { l, thang: xep[0] && xep[0].s > 0 ? xep[0].tm : -1 };
  };
  const goiKq = (r) => ({ w: r.thang, s: r.l.map((x) => x.s).join(), sq: r.l.map((x) => x.sq).join(), st: r.l.map((x) => x.st).join(), sn: r.l.map((x) => x.sn).join(), l: r.l.map((x) => x.lenh).join(), q: r.l.map((x) => x.q).join(), nh: r.l.map((x) => x.nhip).join() });
  // Xếp hạng đội: số ải (Ải Trung tính hai) rồi tới công
  const xepHang = (s, n) => { const g = so(s.giu), c = so(s.cong); return Array.from({ length: n }, (_, i) => ({ i, ai: g.filter((x) => x === i).length, diem: g.reduce((a, x, k) => a + (x === i ? (k === 4 ? 2 : 1) : 0), 0), cong: Math.max(0, c[i] || 0), trung: g[4] === i })).sort((a, b) => b.diem - a.diem || b.cong - a.cong || a.i - b.i); };

  const dan = (ctx, G) => {
    const cs = () => San.cauChoi(ctx);
    // Danh sách hiệp: mỗi câu một hiệp; hiệp giữa (bộ từ 8 câu) và hiệp cuối là "câu của em quay lại"
    const kh = () => { const l = cs(), o = l.map((i) => ({ i })); if (l.length >= 8) o.splice(Math.ceil(l.length / 2), 0, { i: -1 }); o.push({ i: -1, c: 1 }); return o; };
    const chonAi = (h, cuoi, giu, n) => {
      if (cuoi) return 4;
      const trong_ = [0, 1, 2, 3].filter((a) => giu[a] < 0);
      if (trong_.length) return trong_[0];
      const dem = Array.from({ length: n }, (_, i) => giu.slice(0, 4).filter((x) => x === i).length), mx = Math.max(...dem), l = [0, 1, 2, 3].filter((a) => dem[giu[a]] === mx);
      return l[h % l.length]; // đánh vào ải của đội đang giữ nhiều nhất
    };
    const moHiep = (h, epCuoi) => {
      const K = kh(), N = K.length, x = epCuoi ? K[N - 1] : K[h], cu = ctx.san || {}, n = ctx.nDoi, giu = cu.giu ? so(cu.giu) : [-1, -1, -1, -1, -1], cong = cu.cong ? so(cu.cong) : Array(n).fill(0);
      const tin = Array.from({ length: n }, (_, tm) => u.shuffle(TIN.map((_, k) => k), `${ctx.ma}|tin|${tm}`)[h % TIN.length]);
      const dt = ctx.doi.map((d) => { const l = d.nguoi.filter((y) => y.on), m = l.length ? l : d.nguoi; return m.length ? m[h % m.length].uid.slice(0, 10) : ""; });
      const t = Math.round(ctx.gio() + 3000), i = x.i, q = i >= 0 ? ctx.cau(i) : null, d = (q && Number(q.time)) || Number(ctx.cfg.time) || 30;
      const s = { b: "hoi", h, N: epCuoi ? h + 1 : N, i, a: chonAi(h, x.c, giu, n), t, d, tin: tin.join(), dt: dt.join(), giu: giu.join(), cong: cong.join() };
      if (x.c) s.c = 1;
      const o = { "state/san": s };
      if (i >= 0) Object.assign(o, { "state/i": i, [`state/open/${i}`]: 1, [`state/at/${i}`]: t });
      return G.ghi(o);
    };
    const congBo = () => { const s = ctx.san, o = { "state/san/b": "xem", "state/san/t": Math.round(ctx.gio()), "state/san/qn": tinhQuan(ctx, s).map((x) => `${x.q}/${x.dung}/${x.n}`).join() }; if (s.i >= 0) o[`state/open/${s.i}`] = 2; return G.ghi(o); };
    const raTran = () => G.ghi({ "state/san/b": "danh", "state/san/t": Math.round(ctx.gio() + 900), "state/san/g": null });
    const chot = () => {
      const s = ctx.san, r = tinhHiep(ctx, s), giu = so(s.giu), cong = so(s.cong), kq = goiKq(r);
      r.l.forEach((x) => (cong[x.tm] = Math.max(0, cong[x.tm] || 0) + x.s * (s.c ? 2 : 1)));
      if (r.thang >= 0) giu[s.a] = r.thang;
      kq.gm = giu.join(); kq.cm = cong.join(); kq.a = s.a;
      return G.ghi({ "state/san/kq": kq, [`san/kq/${s.h}`]: kq });
    };
    const tiep = () => { const s = ctx.san, k = s.kq || {}; if (s.c || s.h + 1 >= s.N) return G.ghi({ "state/san": { b: "ket", h: s.h, N: s.N, t: Math.round(ctx.gio()), giu: k.gm || s.giu, cong: k.cm || s.cong, w: k.w == null ? -1 : k.w }, "meta/status": "end", "state/auto": null }); return Promise.resolve(G.ghi({ "state/san/giu": k.gm || s.giu, "state/san/cong": k.cm || s.cong })).then(() => { Object.assign(ctx.san || {}, { giu: k.gm || s.giu, cong: k.cm || s.cong }); return moHiep(s.h + 1); }); };
    const doc = (s) => { const k = s.i >= 0 ? ctx.khoa(s.i) : null; return Math.min(20, 7 + A.plain((k && k.e) || "").length / 24); }; // giây để đọc lời giải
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
        } else if (s.b === "xem") { if (!s.g && c <= 0) raTran(); }
        else if (s.b === "danh") { const e = (gio - s.t) / 1000, L = lich(s); if (!s.lc && !s.kq && e > L.lenh + 0.4) G.ghi({ "state/san/lc": tinhHiep(ctx, s).l.map((x) => x.lenh).join() }); else if (!s.kq && e > L.tran - 0.55) chot(); else if (s.kq && c <= 0) tiep(); }
      },
      viec(gio) {
        const s = ctx.san, c = Math.max(0, Math.ceil(con(gio)));
        if (s.b === "hoi") return { k: "xem", ten: "Công bố đáp án", con: c };
        if (s.b === "xem") return { k: "danh", ten: "Ra lệnh, đánh trống", con: s.g ? null : c, dung: !!s.g, giu: true };
        if (s.b === "danh") { const e = (gio - s.t) / 1000, L = lich(s); return e < L.thang ? { k: "", ten: e < L.trong ? "Các đội đang ra lệnh" : e < L.tran ? "Cả lớp đang đánh trống" : "Đang xung trận", off: true } : { k: "tiep", ten: s.c ? "Trao cờ thắng trận" : "Hiệp tiếp theo", con: c }; }
        return null;
      },
      phu: () => (ctx.san && ctx.san.b !== "ket" && !ctx.san.c ? [{ k: "cuoi", ten: "Vào hiệp cuối" }] : []),
      lam(k) {
        const s = ctx.san;
        if (k === "xem" && s.b === "hoi") return congBo();
        if (k === "danh" && s.b === "xem") return raTran();
        if (k === "tiep" && s.b === "danh" && s.kq) return tiep();
        if (k === "cuoi" && s.b !== "ket") { const q = s.kq || {}; Object.assign(s, { giu: q.gm || s.giu, cong: q.cm || s.cong }); return moHiep(s.b === "danh" ? s.h + 1 : s.h, true); }
      },
      dung: (on) => ctx.san.b === "xem" && G.ghi({ "state/san/g": on ? 1 : null, ...(on ? {} : { "state/san/t": Math.round(ctx.gio() - 4000) }) }),
      doiGio: (ms) => ctx.san && ctx.san.t && G.ghi({ "state/san/t": Math.round(ctx.san.t + ms) })
    };
  };

  /* ================= HÌNH VẼ RIÊNG ================= */
  const V = () => San.V, C = () => San.V.C;
  const GIAI = {
    hoang: { b: "hoang", lop: ["#8E3A2B", "#702C2A", "#4F2029", "#32141F"], sg: [null, "#D0703A", "#A04A32", "#5C2428"], duong: "rgba(236,158,92,.16)", da: "#6E4240", lau: "#17080F", lau2: "#E0A062", tia: "#FFC27E", khoi: "#E8955A", bui: "#FFD9A0" },
    dem: { b: "dem", lop: ["#2C5A63", "#234A53", "#1A3741", "#10222C"], sg: [null, "#4E8C8A", "#356A6E", "#1F444B"], duong: "rgba(160,214,200,.11)", da: "#40555C", lau: "#050B12", lau2: "#8FC9BB", tia: "#A9DED2", khoi: "#6FA59E", bui: "#CFF5EA" },
    rang: { b: "rang", lop: ["#A65C62", "#7F4658", "#59314A", "#321D36"], sg: [null, "#EE9A74", "#B9606A", "#6E3A56"], duong: "rgba(255,206,150,.16)", da: "#6F4F60", lau: "#1A0D20", lau2: "#F2B98C", tia: "#FFD9A0", khoi: "#F0A98A", bui: "#FFEBC4" }
  };
  const bang = (g) => { const B = C().BANG; B.rang = B.rang || { troi: [[0, "#1D1A3C"], [0.3, "#5A3262"], [0.56, "#B8535C"], [0.8, "#F3A06C"], [1, "#FFE2A6"]], nui: ["#C27470", "#8D5063", "#5B3450", "#30203A"], suong: "#F9C08F", dat: ["#8A4B4E", "#2C1730"], mat: "#FFF1C8", vien: "#FFDCA6", toi: "#1B1030" }; return B[GIAI[g].b]; };
  const giaiCua = (s) => (!s || s.b === "ket" || s.c ? "rang" : s.h / Math.max(1, s.N - 1) < 0.45 ? "hoang" : "dem");
  /* Cảnh nền: trời, mặt trời trống đồng, ba lớp đồi. san: sân tập phẳng ở phía trước (đặt người, trống); không thì có đường dẫn tới chân thành ở y = chan.
     cx, my, mr: tâm và cỡ mặt trời; bong: bề rộng thành để đổ bóng */
  const phongCanh = (x, W, H, g, o = {}) => {
    const c = C(), B = bang(g), G = GIAI[g], cx = o.cx || W / 2, k = W / 1600, X = (d) => cx + d * k, my = o.my || 226, mr = o.mr || 128, Y0 = o.chan || 612, dy = Y0 - 612;
    c.troi(x, W, H, B, { ng: o.san ? 450 : 330, mx: cx, my, mr, seed: 5 });
    if (g === "dem") { const rd = c.rd(77); for (let i = 0; i < 130; i++) { const q = rd(); x.globalAlpha = 0.25 + rd() * 0.6; x.fillStyle = "#E9F6EE"; x.beginPath(); x.arc(rd() * W, rd() * 250, 0.6 + q * q * 1.8, 0, 7); x.fill(); } x.globalAlpha = 1; }
    const h1 = o.san ? 118 : 0; // sân tập: đồi thấp xuống để thấy trọn mặt trời
    c.nui(x, W, 300 + h1 * 1.1, o.san ? 74 : 130, B.nui[0], { seed: 8, n: 7, suong: B.suong, day: 90, mu: 0.95 }); c.suong(x, W, 298 + h1 * 1.1, 46, B.suong, 0.4);
    c.nui(x, W, 400 + h1, o.san ? 62 : 74, G.lop[0], { seed: 31, n: 6, suong: B.suong, day: 120, mu: 0.8, cay: 12, vien: B.vien, vmo: 0.35 });
    c.nui(x, W, 520 + h1 * 0.7, 56, G.lop[1], { seed: 45, n: 5, suong: G.sg[1], day: 150, mu: 0.6, cay: 18, vien: B.vien, vmo: 0.3 });
    if (!o.cx) [[-756, 505, 150, 0.06], [-716, 512, 108, -0.05], [712, 510, 118, 0.05], [762, 502, 156, -0.06]].forEach(([d, y, h, n]) => c.cau(x, X(d), y + h1 * 0.7, h, San.V.pha(G.lop[1], "#000000", 0.34), n));
    if (o.san) {
      c.nui(x, W, 716, 34, G.lop[2], { seed: 63, n: 5, suong: G.lop[3], day: 240, mu: 0.8, vien: B.vien, vmo: 0.16 });
      x.save(); x.translate(cx, 740); x.scale(1, 0.24); c.quang(x, 0, 0, 760 * k, B.suong, 0.36); x.restore();
      return;
    }
    c.nui(x, W, 625 + dy, 50, G.lop[2], { seed: 58, n: 5, suong: G.sg[2], day: 330, mu: 0.42, vien: B.vien, vmo: 0.4 });
    x.save(); x.translate(cx, 560 + dy); x.scale(1, 0.5); c.quang(x, 0, 0, 620 * k, B.suong, 0.34); x.restore();
    const duong = (P, w0, w1) => { x.save(); for (let i = 0; i < 60; i++) { const t = i / 60, q = (j) => (1 - t) ** 2 * P[0][j] + 2 * (1 - t) * t * P[1][j] + t * t * P[2][j], w = San.V.tron(w0, w1, t); x.fillStyle = G.duong; x.beginPath(); x.ellipse(X(q(0)), q(1) + dy, w, w * 0.26, 0, 0, 7); x.fill(); } x.restore(); };
    duong([[0, 616], [40, 700], [0, 900]], 70, 420);
    // Bóng thành: hai vạt tối hai bên, chừa lối sáng hắt ra từ cổng
    const bg = o.bong || 460; x.save(); x.globalAlpha = 0.5; [-1, 1].forEach((h) => { x.fillStyle = c.lg(x, 0, Y0, 0, Y0 + 150, [[0, San.V.mo(B.toi, 0.62)], [1, San.V.mo(B.toi, 0)]]); x.beginPath(); x.moveTo(cx + h * bg * 0.09, Y0); x.lineTo(cx + h * bg * 0.52, Y0); x.lineTo(cx + h * bg * 0.86, Y0 + 152); x.lineTo(cx + h * bg * 0.2, Y0 + 152); x.fill(); }); x.restore();
    x.fillStyle = c.lg(x, 0, Y0 + 60, 0, H, [[0, San.V.mo(B.toi, 0)], [1, San.V.mo(B.toi, 0.55)]]); x.fillRect(0, Y0 + 60, W, H - Y0 - 60);
  };
  // Lính rơm giữ ải: bù nhìn đội nón, không gán cho ai
  const rom = (x, X, Y, h, { nga = 0, mau = "#B98A3E", mo = 1, gio = 0, so = 0 } = {}) => {
    const v = San.V, k = h / 100; x.save(); x.translate(X, Y); x.rotate(nga + Math.sin(gio) * 0.03); x.scale(k, k); x.globalAlpha *= mo;
    x.strokeStyle = "#5B3A1C"; x.lineWidth = 5; x.lineCap = "round"; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -40); x.moveTo(-25, -50 - so * 16); x.lineTo(0, -48); x.lineTo(25, -50 - so * 16); x.stroke();
    x.fillStyle = v.C.lg(x, -20, 0, 20, 0, [[0, "#7A5524"], [0.6, "#D3A653"], [1, "#F2D489"]]); x.beginPath(); x.moveTo(-13, -60); x.quadraticCurveTo(-20, -34, -19, -14); x.lineTo(-12, -20); x.lineTo(-7, -9); x.lineTo(0, -18); x.lineTo(7, -9); x.lineTo(12, -20); x.lineTo(19, -14); x.quadraticCurveTo(20, -34, 13, -60); x.fill();
    [-1, 1].forEach((s) => { const u1 = so * 17; x.beginPath(); x.moveTo(s * 10, -56); x.lineTo(s * 30, -53 - u1); x.lineTo(s * 26, -48 - u1); x.lineTo(s * 31, -44 - u1); x.lineTo(s * 10, -46); x.fill(); });
    x.fillStyle = mau; x.fillRect(-16, -40, 32, 7);
    x.fillStyle = v.C.rg(x, 3, -74, 18, [[0, "#F5DDA0"], [1, "#B98A3E"]]); x.beginPath(); x.arc(0, -70, 13, 0, 7); x.fill();
    x.strokeStyle = "#4A2C16"; x.lineWidth = 2.4; x.beginPath(); [[-5, -71], [5, -71]].forEach(([a, b]) => { x.moveTo(a - 2, b - 2); x.lineTo(a + 2, b + 2); x.moveTo(a + 2, b - 2); x.lineTo(a - 2, b + 2); }); if (so < 0.3) { x.moveTo(-4, -64); x.lineTo(4, -64); } x.stroke(); if (so >= 0.3) { x.fillStyle = "#4A2C16"; x.beginPath(); x.ellipse(0, -63.5, 3, 4, 0, 0, 7); x.fill(); }
    x.fillStyle = v.C.lg(x, -24, 0, 24, 0, [[0, "#8A6431"], [0.6, "#E2BE74"], [1, "#FFEAB4"]]); x.save(); x.translate(0, -so * 7); x.rotate(so * 0.12); x.beginPath(); x.moveTo(0, -100); x.quadraticCurveTo(14, -86, 27, -76); x.quadraticCurveTo(0, -70, -27, -76); x.quadraticCurveTo(-14, -86, 0, -100); x.fill(); x.strokeStyle = "rgba(110,74,30,.45)"; x.lineWidth = 1; x.beginPath(); [-18, -9, 0, 9, 18].forEach((q) => { x.moveTo(0, -99); x.lineTo(q, -74.5); }); x.stroke(); x.restore();
    x.restore();
  };
  // Bục gỗ cho nhân vật thấp đứng đánh trống lớn: ván ghép, đinh tán, cạnh sáng
  const buc = (x, X, Y, w, h) => {
    const v = San.V, c = v.C, T = h * 0.24; x.save(); x.translate(X, Y);
    x.fillStyle = c.lg(x, 0, -h, 0, 0, [[0, "#7E4A28"], [1, "#3A1D12"]]); x.beginPath(); x.roundRect(-w / 2 + w * 0.03, -h + T * 0.6, w * 0.94, h - T * 0.6, 3); x.fill();
    const n = 5; for (let i = 0; i < n; i++) { const a = -w / 2 + w * 0.03 + (i * w * 0.94) / n, b = (w * 0.94) / n; x.fillStyle = `rgba(${i % 2 ? "255,205,150" : "30,8,6"},.09)`; x.fillRect(a, -h + T, b, h - T); x.fillStyle = "rgba(22,6,6,.6)"; x.fillRect(a + b - 1, -h + T, 2, h - T); x.strokeStyle = "rgba(24,8,6,.28)"; x.lineWidth = 1.2; x.beginPath(); for (let k = 0; k < 3; k++) { const q = a + b * (0.22 + k * 0.26); x.moveTo(q, -h + T); x.bezierCurveTo(q + 4, -h * 0.7, q - 4, -h * 0.35, q + 2, 0); } x.stroke(); [-h + T + 8, -8].forEach((y) => { x.fillStyle = "#1C0C08"; x.beginPath(); x.arc(a + b / 2, y, 2.8, 0, 7); x.fill(); x.fillStyle = "#D9A66A"; x.beginPath(); x.arc(a + b / 2 - 0.8, y - 0.9, 1.3, 0, 7); x.fill(); }); }
    x.fillStyle = c.lg(x, -w / 2, 0, w / 2, 0, [[0, "#6A3A20"], [0.6, "#B87842"], [1, "#E9B377"]]); x.beginPath(); x.moveTo(-w * 0.47, -h); x.lineTo(w * 0.47, -h); x.lineTo(w * 0.52, -h + T); x.lineTo(-w * 0.52, -h + T); x.closePath(); x.fill(); x.fillStyle = "rgba(255,226,176,.55)"; x.fillRect(-w * 0.47, -h, w * 0.94, 2); x.restore();
  };
  /* Một bạn đánh trống lớn ở bên phải mình. pha .25, .75: hai tay thay nhau giáng dùi; 0: giơ dùi chờ nhịp. d: -1 quay sang trái */
  const coDanh = () => !!(L360.TH && L360.TH.TT && L360.TH.TT.includes("danh"));
  const nguoiTrong = (x, ma, X, Y, cao, { d = 1, tt = "trong", pha = 0, mau, sx = 1, sy = 1, co, sang, den, lua = 0 } = {}) => {
    const v = San.V; if (tt === "trong" && coDanh()) tt = "danh";
    const op = { tt, co: co || 260, mau, sang }, dem = tt === "danh" || tt === "trong";
    if (tt === "danh") [0, 0.25, 0.75].forEach((p) => v.nv(ma, Object.assign({ pha: p }, op))); // dựng sẵn cả ba dáng để đổi tay không nháy
    const ph = dem ? pha : undefined, k = v.nv(ma, Object.assign({ pha: ph }, op)) || (dem && v.nv(ma, Object.assign({ pha: 0 }, op)));
    v.datNv(x, k || null, X, Y, cao, { lat: d < 0, sx, sy, mau });
    if (den && lua > 0.03) { const l = v.nv(ma, Object.assign({ pha: ph, den: d < 0 ? (den === "p" ? "t" : "p") : den }, op, { sang })); if (l) { x.save(); x.globalCompositeOperation = "lighter"; v.datNv(x, l, X, Y, cao, { lat: d < 0, sx, sy, mo: Math.min(1, lua) }); x.restore(); } }
  };
  const PHA = (dem) => (dem ? (dem % 2 ? 0.25 : 0.75) : 0);

  /* ================= MÀN CHIẾU =================
     Hai cảnh tách bạch: SÂN TẬP (người đánh trống đứng thành hàng ở dưới, khung chính ở trên) và ẢI (thành ở giữa, quân xếp hàng ngay ngắn, cột cờ hai bên).
     Mỗi bước một khung chính. Mỗi vật có ô riêng tính theo số đội, số bạn nên không vật nào đè lên vật nào (window.__vat để kiểm tra). */
  const COI = '<svg viewBox="0 0 22 26" aria-hidden="true"><path d="M3 1v24M3 2l17 5-17 6z"/></svg>', COI2 = '<svg viewBox="0 0 22 26" class="to" aria-hidden="true"><path d="M3 1v24M3 1l18 7-18 7z"/></svg>';
  const chieu = (el, ctx, D) => {
    const v = V(), c = C(), T = San.T, Z = v.S, it = San.it(), hat = v.hat(360);
    el.innerHTML = `<main class="sn-chinh"></main>`;
    const H = San.hang(el, ctx), giua = $(".sn-chinh", el), SG = L360.Sang ? L360.Sang.lop(el, { z: 1 }) : null; let SD = null; // SG: loé, pháo giấy ở trước · SD: đèn rọi, tia sáng ở sau nhân vật
    const NEN = {}, SP = {}; // nền từng cảnh, thành và trống dựng sẵn
    let s = null, giai = "", canh = "", Q = [], R = [], co = {}, S, suong = 0, rong = 0, trongMo = 1, VAT = [], dem = null, mocAm = {}, hiepCu = -2, khungCu = "", ketRoi = "";
    const W = () => S.VW, vat = (loai, ten, x, y, w, h, nhom) => VAT.push({ loai, ten, x, y, w, h, nhom }), px = (n) => (n * S.w) / S.VW; // px: đơn vị cảnh → điểm ảnh của khung
    const datCanh = (k) => { if (canh === k) return; canh = k; if (!S) return; S.lamNen(); S.hop.classList.remove("sn-hien"); void S.hop.offsetWidth; S.hop.classList.add("sn-hien"); };
    // Hình đã dựng của Tò He → hộp ôm sát phần nhìn thấy (chỉ tính khi kiểm tra)
    const vatHinh = (loai, ten, k, X, Y, cao, lat, nhom) => VAT.push({ loai, ten, hinh: k, X, Y, cao, lat, nhom });

    /* --- Cảnh nền --- */
    const YA = () => (canh === "mo" ? 672 : 600), WA = () => 460 * Math.min(1, W() / 1500);
    const thanh = (w, ten) => { const k = `t${Math.round(w)}${ten}`; if (!SP[k]) { const m = S.K * 1.05, a = v.mk((w + 60) * m, w * 0.72 * m), y = a.getContext("2d"), B = bang(giai); y.scale(m, m); c.cong(y, (w + 60) / 2, w * 0.68, w, { bien: ten.toUpperCase(), mo: 0.9, da: GIAI[giai].da, vien: B.vien }); y.globalCompositeOperation = "source-atop"; y.fillStyle = c.lg(y, 0, w * 0.2, 0, w * 0.68, [[0, v.mo(B.toi, 0)], [1, v.mo(B.toi, 0.34)]]); y.fillRect(0, 0, w + 60, w); SP[k] = { c: a, w: w + 60, h: w * 0.72, dy: w * 0.68 }; } return SP[k]; };
    // Phần tường được đuốc hắt sáng, đậm nhạt theo ngọn lửa
    const tuongSang = (w, ten) => { const k = `ts${Math.round(w)}${ten}`; if (!SP[k]) { const t = thanh(w, ten), a = v.mk(t.c.width, t.c.height), y = a.getContext("2d"), m = t.c.width / t.w; y.drawImage(t.c, 0, 0); y.globalCompositeOperation = "source-in"; y.scale(m, m); const g = v.mk(t.c.width, t.c.height), z = g.getContext("2d"); z.scale(m, m); [-0.3, 0.3].forEach((p) => { z.fillStyle = c.rg(z, t.w / 2 + p * w, t.dy - 74, w * 0.24, [[0, "rgba(255,150,62,.95)"], [0.3, "rgba(255,122,40,.55)"], [0.65, "rgba(230,84,24,.16)"], [1, "rgba(230,84,24,0)"]]); z.fillRect(0, 0, t.w, t.h); }); y.setTransform(1, 0, 0, 1, 0, 0); y.drawImage(g, 0, 0); SP[k] = { c: a, w: t.w, h: t.h, dy: t.dy }; } return SP[k]; };
    const tamKet = () => W() * 0.31;
    // Bục: ba trụ tròn tối sát nhau như bục thật; hạng nhất ở giữa
    const TRU = () => { const k = Math.min(1, W() / 1500), w = 212 * k, l = [[0, 604, "#FFC94D"], [-w, 672, "#E9EDF4"], [w, 716, "#E79A63"]].slice(0, Math.min(3, ctx.nDoi)); if (l.length === 2) l.forEach((o, i) => (o[0] = i ? -w / 2 : w / 2)); return l.map(([dx, y, m], i) => ({ x: tamKet() + dx, y, w, m, so: i + 1 })); };
    const veTru = (x, o) => { const e = o.w * 0.12, X = o.x, Y = o.y, a = o.w / 2; x.fillStyle = c.lg(x, X - a, 0, X + a, 0, [[0, "#07060B"], [0.28, "#2A2733"], [0.55, "#17151E"], [1, "#050409"]]); x.beginPath(); x.moveTo(X - a, Y); x.lineTo(X - a, 960); x.lineTo(X + a, 960); x.lineTo(X + a, Y); x.fill(); x.fillStyle = "#24212D"; x.beginPath(); x.ellipse(X, Y, a, e, 0, 0, 7); x.fill(); x.strokeStyle = "rgba(255,240,214,.34)"; x.lineWidth = 2; x.stroke(); x.fillStyle = "#100E16"; x.beginPath(); x.ellipse(X, Y + 1, a * 0.84, e * 0.8, 0, 0, 7); x.fill(); x.font = "800 76px Nunito"; x.textAlign = "center"; x.textBaseline = "alphabetic"; x.fillStyle = o.m; x.fillText(String(o.so), X, Y + e + 84); };
    const veNen = (x, st) => {
      S = st; s = ctx.san; if (!giai) giai = giaiCua(s); if (!canh) canh = "trai";
      const kk = `${giai}|${Math.round(st.VW)}|${st.K.toFixed(2)}|${canh}|${canh === "mo" || canh === "ai" ? s && s.a : ""}|${canh === "ket" ? ctx.nDoi : ""}`;
      if (!NEN[kk]) {
        const a = v.mk(st.VW * st.K, st.VH * st.K), y = a.getContext("2d", { alpha: false }), ai = canh === "mo" || canh === "ai"; y.scale(st.K, st.K);
        phongCanh(y, st.VW, st.VH, giai, ai ? { chan: YA(), bong: WA() } : { san: 1, cx: canh === "ket" ? tamKet() : 0, my: canh === "ket" ? 330 : 0, mr: canh === "ket" ? 190 : 0 });
        if (ai) { const w = WA(), X = st.VW / 2, Y = YA(), t = thanh(w, AI[s ? s.a : 4]); y.save(); y.translate(X, Y + 2); y.scale(1, 0.2); c.quang(y, 0, 0, w * 0.95, "#FF9A3C", 0.45); y.restore(); y.drawImage(t.c, X - t.w / 2, Y - t.dy, t.w, t.h); }
        if (canh === "ket") TRU().slice().reverse().forEach((o) => veTru(y, o));
        NEN[kk] = a; const ks = Object.keys(NEN); if (ks.length > 4) delete NEN[ks[0]];
      }
      x.drawImage(NEN[kk], 0, 0, st.VW, st.VH);
    };

    /* --- Sân tập: người đánh trống --- */
    const YD = 846, H0 = 300, R0 = 76;
    // Ô của đội tm: rộng W/n; trong ô, bạn đánh trống và trống đứng cách nhau, hai nửa sân đối xứng
    const o1 = (tm) => { const n = ctx.nDoi || 4, sp = (W() - 50) / n, z = Math.min(1.1, sp / 344), X = 25 + sp * (tm + 0.5), h = tm < n / 2 ? 1 : -1; return { z, X, h, sp, xn: X - h * 82 * z, xt: X + h * 44 * z, yt: YD - 114 * z }; };
    const duoc = () => { const n = ctx.nDoi || 4, sp = (W() - 50) / n, l = Array.from({ length: n - 1 }, (_, i) => 25 + sp * (i + 1)); if (sp > 480) l.push(58, W() - 58); return l; };
    const veDuoc = (x, t, dt, a) => duoc().forEach((X, i) => { const Y = 612; x.globalAlpha = a; Z.bong(x, X, YD - 2, 13, 30, ((X - W() / 2) / W()) * 1.4, 0.5); c.coc(x, X, YD, YD - Y - 4, 8); x.fillStyle = "#2A100E"; x.beginPath(); x.moveTo(X - 15, Y - 5); x.lineTo(X + 15, Y - 5); x.lineTo(X + 8, Y + 17); x.lineTo(X - 8, Y + 17); x.fill(); x.fillStyle = "#C98542"; x.fillRect(X - 15, Y - 6, 30, 3); Z.duoc(x, X, Y - 3, 20, t, i * 2.6 + 1, a); x.globalAlpha = 1; if (!it && a > 0.9 && Math.random() < dt * 2.2) hat.ban(X, Y - 26, 1, { c: "#FF8A2E", v: 34, g: -1.57, xoe: 1, n: -46, l: "lua", r: 2.6, s: 1.7 }); vat("đuốc", String(i), X - 15, Y - 34, 30, YD - Y + 34); });
    const veTrong = (x, t, dt, a) => {
      if (a < 0.02) return;
      const n = ctx.nDoi || 4, ds = String((s && s.dt) || "").split(","), D0 = duoc(); veDuoc(x, t, dt, a);
      for (let tm = 0; tm < n; tm++) {
        const d = San.DOI[tm], { z, h, xn, xt, yt } = o1(tm), o = (co[tm] = co[tm] || { danh: 0, dem: 0, vong: [] }), doi = ctx.doi[tm] || { nguoi: [] }, ng = doi.nguoi.find((y) => y.uid.slice(0, 10) === ds[tm]) || doi.nguoi[0], ten = ng ? San.tenNgan(ng.ten) : "";
        o.danh = Math.max(0, o.danh - dt * 4.6); x.globalAlpha = a;
        Z.bong(x, xt + h * 26 * z, YD - 2, 70 * z, 34, -h * 0.4, 0.62); Z.bong(x, xn, YD - 4, 56 * z, 38, -h * 0.4, 0.66);
        const key = `tr${tm}|${z.toFixed(2)}`; if (!SP[key]) { const m = Math.min(1.7, S.K * 1.15), k = v.mk(236 * z * m, 224 * z * m), y = k.getContext("2d"); y.scale(m * z, m * z); c.gia(y, 100, 92, R0 * 0.96, 58); c.trong(y, 58, 92, R0, 0.46, { dai: 0.94, mau: d.m, hieu: d.id }); const g = v.mk(k.width, k.height), q = g.getContext("2d"); q.scale(m * z, m * z); q.save(); q.translate(58, 92); q.scale(0.46, 1); c.saoDong(q, 0, 0, R0 * 0.84, "#FFE9A8", 1); q.restore(); SP[key] = { c: Z.vien(k, Object.assign({}, Z.KIEU[giai], { day: 0.009, toiMo: 0.42 })), g, w: 236 * z, h: 224 * z }; }
        const tr = SP[key], nay = 1 + o.danh * o.danh * 0.055, m0 = o.m || 0.7; x.save(); x.translate(xt, yt); x.scale(h * nay, nay); x.drawImage(tr.c, -58 * z, -92 * z, tr.w, tr.h); if (o.danh > 0.03) { x.globalCompositeOperation = "lighter"; x.globalAlpha = Math.min(1, o.danh * 1.1 * m0) * a; x.drawImage(tr.g, -58 * z, -92 * z, tr.w, tr.h); } x.restore(); x.globalAlpha = a;
        if (o.danh > 0.03) Z.den(x, xt - h * 14 * z, yt, 172 * z, "#FFB452", o.danh * 0.62 * m0);
        o.vong = o.vong.filter((q) => { q.t += dt; Z.vong(x, xt, yt, R0 * 0.44 * z, R0 * 0.94 * z, q.t / 0.42, "#FFF0C2", { k0: 0.14, k1: 1, day: 9 * z, a: q.m }); Z.vong(x, xt, yt, R0 * 0.47 * z, R0 * z, (q.t - 0.1) / 0.62, d.s, { k0: 1, k1: 1.7, day: 8 * z, a: q.m * 0.6 }); return q.t < 0.75; });
        const gan = D0.reduce((b, y, i) => (Math.abs(y - xn) < Math.abs(D0[b] - xn) ? i : b), 0), xa = Math.abs(D0[gan] - xn), lua = kep(1.15 - xa / 330, 0, 1) * Z.bap(t, gan * 2.6 + 1) * 0.86, tho = 1 + Math.sin(t * 2.1 + tm) * 0.012, ma = ng ? ng.av : L360.TH.rand("doi" + tm);
        nguoiTrong(x, ma, xn, YD - 4, H0 * z, { d: h, tt: "trong", pha: o.danh > 0.42 ? PHA(o.dem) : 0, mau: d.m, sy: tho, sx: 2 - tho, co: 280, sang: giai, den: D0[gan] > xn ? "p" : "t", lua: (lua + o.danh * 0.35) * a });
        vatHinh("người", ten || d.ten, v.nv(ma, { tt: coDanh() ? "danh" : "trong", pha: 0, co: 280, mau: d.m, sang: giai }), xn, YD - 4, H0 * z, h < 0, "doi" + tm); vat("trống", d.ten, h > 0 ? xt - 36 * z : xt - 108 * z, yt - 82 * z, 144 * z, 196 * z, "doi" + tm);
        if (ten) { x.globalAlpha = a; x.font = "700 22px Nunito"; x.textAlign = "center"; x.textBaseline = "alphabetic"; x.lineWidth = 5; x.lineJoin = "round"; x.strokeStyle = "rgba(9,8,16,.7)"; x.strokeText(ten, xn, YD + 34); x.fillStyle = "#FFFFFF"; x.fillText(ten, xn, YD + 34); const w = x.measureText(ten).width; vat("nhãn", ten, xn - w / 2, YD + 15, w, 25); }
      }
      x.globalAlpha = 1;
    };
    // Một nhịp trống: mặt trống sáng lên, vòng sáng lan, bụi bật khỏi mặt da. m: độ vững nhịp của đội 0…1
    const danhTrong = (tm, m) => {
      const o = (co[tm] = co[tm] || { danh: 0, dem: 0, vong: [] }), { z, h, xt, yt } = o1(tm); o.danh = 1; o.dem++; o.m = 0.45 + m * 0.55; o.vong.push({ t: 0, m: 0.35 + m * 0.65 });
      if (it) return;
      hat.ban(xt - h * 22 * z, yt - 6 * z, 5 + Math.round(m * 7), { c: ["#FFE7B8", "#E9B27A"], v: 330, g: h > 0 ? -2.25 : -0.89, xoe: 1.5, cao: 70 * z, n: 760, r: 2.7, s: 0.75, l: "cat" });
      hat.ban(xt - h * 26 * z, yt, 2, { c: "#E9B27A", v: 70, g: h > 0 ? -2.4 : -0.74, xoe: 0.8, cao: 60 * z, n: -30, r: 8, s: 0.8, l: "bui", mo: 0.3 });
    };
    // Độ vững nhịp hiện tại của một đội, lấy từ số liệu các máy gửi về
    const vung = (tm) => { const nh = (u.get(ctx.D, `san/nh/${s.h}`) || {})[tm] || {}, l = Object.values(nh).map((y) => Number(String(y).split(",").pop()) || 0), n = coMat(ctx, s, tm).length; return l.length && n ? kep(l.reduce((a, b) => a + b, 0) / n / 100, 0.15, 1) : 0.72; };
    // Mặt trời trống đồng làm nhạc trưởng: số đếm nằm trong mặt trời, vòng sáng thu về đúng phách, chạm là loé
    const MT = { y: 226, r: 128 };
    const veNhac = (x, t, e, L) => {
      const X = W() / 2, p = (e - L.trong) / L.p; if (e < L.trong - 0.3 || e > L.hetTrong + 0.4) return;
      const cho = L.m.map((m) => L.danh + m * L.p * 0.5).filter((y) => y >= e)[0], k = cho == null ? 1 : (cho - e) / (L.p * 1.1);
      if (p >= 0 && p < 4) { const n = 4 - Math.floor(p), q = p % 1, z = q < 0.22 ? 1.35 - (q / 0.22) * 0.35 : 1; Z.vong(x, X, MT.y, MT.r, MT.r, q, "#FFE9B4", { k0: 1, k1: 1.6, day: 9 }); x.save(); x.translate(X, MT.y); x.scale(z, z); x.globalAlpha = 1 - Math.max(0, q - 0.75) * 3; x.font = "800 190px Nunito"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = giai === "dem" ? "#17434B" : "#7A2618"; x.fillText(String(n), 0, 10); x.restore(); }
      else if (e < L.hetTrong && k < 1 && k >= 0) { const g = x.globalCompositeOperation; x.globalCompositeOperation = "lighter"; x.strokeStyle = "#FFE3A0"; x.globalAlpha = (1 - k) * 0.85; x.lineWidth = 4; x.beginPath(); x.arc(X, MT.y, MT.r * (1 + k * 0.62), 0, 7); x.stroke(); x.globalCompositeOperation = g; x.globalAlpha = 1; }
      if (dem && dem.t < 0.5) { dem.t += 1 / 60; const q = dem.t / 0.5; Z.den(x, X, MT.y, 330, "#FFD98A", 0.75 * (1 - q)); Z.vong(x, X, MT.y, MT.r, MT.r, q, "#FFE9B4", { k0: 1, k1: 1.7, day: 9 }); }
    };

    /* --- Ải: quân xếp hàng, mỗi bạn một chỗ --- */
    const YQ = 884;
    const xepQuan = () => {
      const n = ctx.nDoi || 4, l = ctx.doi.map((d) => d.nguoi.filter((y) => y.on || traLoi(ctx, s, y.uid).tl).slice(0, 24)), m = Math.max(1, ...l.map((y) => y.length)), hang = m <= 4 ? 1 : 2, cot = Math.ceil(m / hang), ke = 0.8, o = Math.min(118, (W() - 70) / (n * cot + (n - 1) * ke)), cao = Math.min(o * 1.56, hang > 1 ? 126 : 176), tong = o * (n * cot + (n - 1) * ke), x0 = (W() - tong) / 2; Q = [];
      l.forEach((ds, i) => ds.forEach((y, j) => { const h = Math.floor(j / cot), dong = Math.min(cot, ds.length - h * cot), X = x0 + o * (i * (cot + ke) + (cot - dong) / 2 + (j % cot) + 0.5); Q.push({ ma: y.av, ten: y.ten, tm: i, x: X, y: YQ - (hang - 1 - h) * cao * 0.97, cao, h, pha: ((j * 0.37) % 1) }); }));
    };
    const veQuan = (x, dt, t, e, L) => {
      const f = e - L.tran, vao = 1 - muot(f / 1.35), thang = s.kq && e > L.thang ? s.kq.w : -1, giap = f > 1.4 && f < 4.3;
      Q.forEach((q) => {
        const d = San.DOI[q.tm], trai = q.tm < ctx.nDoi / 2, X = q.x + (trai ? -1 : 1) * vao * W() * 0.7, nh = it ? 0 : giap ? Math.max(0, Math.sin(t * 9 + q.tm)) * 6 : 0, Y = q.y - nh, kieu = vao > 0.01 ? "chay" : giap ? "danh" : thang === q.tm ? "reo" : "";
        if (X < -80 || X > W() + 80) return;
        Z.bong(x, X, q.y - 1, q.cao * 0.2, 16, ((X - W() / 2) / W()) * 1.4, 0.5);
        const dai = kieu && !it ? v.dai(q.ma, { tt: kieu, co: 120, mau: d.m, sang: giai, dui: kieu === "danh" ? false : undefined }) : null;
        if (dai) dai.ve(x, t + (kieu === "reo" ? q.h * 0.2 : q.pha * dai.giay), X, Y, q.cao, { lat: !trai });
        else v.datNv(x, v.nv(q.ma, { tt: thang < 0 ? "thuong" : thang === q.tm ? "reo" : "buon", co: 120, mau: d.m, sang: giai }), X, Y, q.cao, { lat: !trai, mau: d.m });
        if (vao > 0.01 && Math.random() < dt * 3) hat.ban(X, q.y, 1, { c: "#D79A6A", v: 30, g: -1.6, xoe: 2, n: -10, l: "bui", r: 6, s: 0.8, mo: 0.3 });
        if (vao <= 0.01) vatHinh("người", q.ten, v.nv(q.ma, { tt: "thuong", co: 120, mau: d.m, sang: giai }), X, q.y, q.cao, !trai);
      });
    };
    /* --- Lính rơm giữ ải --- */
    const mauGiu = () => { const g = s && s.giu ? so(s.giu)[s.a] : -1; return g >= 0 ? San.DOI[g].m : MAU0; }; // khăn lính rơm theo màu đội đang giữ ải
    const datRom = () => { R = Array.from({ length: 7 }, (_, i) => ({ dx: (i - 3) * 50, h: 66, pha: i, nga: 0, vx: 0, vy: 0, mo: 1, gx: 0, gy: 0, so: 0, lui: 0 })); };
    const romSan = (mau, so_) => { const k = `rom${mau}${so_}`; if (!SP[k]) { const a = v.mk(150, 180), y = a.getContext("2d"); rom(y, 75, 168, 150, { mau, so: so_ }); SP[k] = Z.vien(a, Object.assign({}, Z.KIEU[giai], { x: 0, y: -1, day: 0.013, toiMo: 0.5 })); } return SP[k]; };
    const veRom = (x, dt, t, f) => { const m = mauGiu(), X0 = W() / 2, Y0 = YA() + 30; R.forEach((r, i) => { const sap = f > 0.5 && !r.bay; r.so += ((sap || r.bay ? 1 : 0) - r.so) * Math.min(1, dt * 7); if (sap) { r.nga = Math.sin(t * 34 + r.pha * 2) * 0.05 * r.so + r.lui * 0.3; r.lui = Math.max(0, r.lui - dt * 2.6); r.gy = -Math.abs(Math.sin(r.lui * 3.14)) * 10; } if (r.bay) { r.vy += 900 * dt; r.gx += r.vx * dt; r.gy += r.vy * dt; r.nga += r.vx * dt * 0.012; r.mo -= dt * 0.9; } if (r.mo < 0.02) return; if (!r.bay) { Z.bong(x, X0 + r.dx, Y0, 14, 18, 0, 0.5); vat("rơm", String(i), X0 + r.dx - 19, Y0 - r.h, 38, r.h); } const k = r.h / 150; x.save(); x.translate(X0 + r.dx + r.gx, Y0 + r.gy); x.rotate(r.nga + Math.sin(t * 1.6 + r.pha) * 0.03); x.scale(k, k); x.globalAlpha = kep(r.mo, 0, 1); x.drawImage(romSan(m, r.so > 0.4 ? 1 : 0), -75, -168); x.restore(); }); };

    /* --- Cột cờ đo sức: hai bên thành, cờ bay ra ngoài --- */
    const COT = { 2: [-400, 400], 3: [-430, 330, 530], 4: [-530, -330, 330, 530] }, YC = 604, HC = 318, FW = 118;
    const kC = () => Math.min(1, W() / 1500), CX = (i) => W() / 2 + ((COT[ctx.nDoi] || COT[4])[i] || 0) * kC(), caoCo = (h) => YC - 40 - (HC - 118) * (h / 100) - 78;
    const veCot = (x, dt, t, e, L) => {
      const n = ctx.nDoi, kq = s.kq, z = s.c ? 1.3 : 1, e0 = e - L.tran - 3.9, moc = [so(kq.sq), so(kq.st), so(kq.sn)], hien = muot(e0 / 0.5), k = kC();
      if (hien <= 0) return;
      const p1 = muot((e0 - 0.6) / (1.3 * z)), p2 = muot((e0 - (0.6 + 1.5 * z)) / 0.7), p3 = muot((e0 - (0.6 + 2.5 * z)) / 0.7);
      for (let i = 0; i < n; i++) {
        const X = CX(i), d = San.DOI[i], h = p1 * moc[0][i] + p2 * Math.max(0, moc[1][i]) + p3 * moc[2][i], roi = e > L.thang && kq.w === i, dv = X < W() / 2 ? -1 : 1, yc = caoCo(h) + (1 - hien) * 40, w = FW * k, xt = X + (dv * w) / 2 + dv * 4, chu = String(Math.round(h));
        x.globalAlpha = hien; Z.bong(x, X, YC, 18, 20, ((X - W() / 2) / W()) * 1.4, 0.5); c.can(x, X, YC, YC - HC * hien, 8);
        if (!roi) { Z.den(x, X + dv * w * 0.5, yc + 36, 118, d.s, (0.14 + (p1 > 0 && p3 < 1 ? 0.16 * Z.bap(t, i) : 0)) * hien); c.co(x, X, yc, w, w * 0.66, t + i, d.m, { hieu: d.id, vien: "#F0C873", dv }); vat("cờ", d.ten, dv > 0 ? X : X - w * 1.08, yc - 4, w * 1.08, w * 0.72); }
        x.font = "800 42px Nunito"; x.textAlign = "center"; x.textBaseline = "alphabetic"; x.lineWidth = 7; x.lineJoin = "round"; x.strokeStyle = "rgba(9,8,16,.72)"; x.fillStyle = "#FFFFFF"; const yt = yc - 18; x.strokeText(chu, xt, yt); x.fillText(chu, xt, yt); x.globalAlpha = 1; vat("số", d.ten, xt - 28, yt - 31, 56, 33);
      }
    };
    const viCo = () => ({ x: W() / 2, y: YA() - WA() * 0.752, w: WA() * 0.32 });
    // Cờ đội thắng bay từ cột lên vọng lâu
    const veCoBay = (x, t, e, L) => { const kq = s.kq, q = muot((e - L.thang) / 0.95), F = viCo(), X = CX(kq.w), d = San.DOI[kq.w], y0 = caoCo(so(kq.s)[kq.w]), bx = v.tron(X, F.x, q), by = v.tron(y0, F.y, q) - Math.sin(q * 3.14) * 70, w = v.tron(FW, F.w, q); if (q < 1) Z.den(x, bx + w / 2, by + w * 0.3, 170, d.s, 0.5); c.co(x, bx, by, w, w * 0.67, t, d.m, { hieu: d.id, vien: "#F0C873", dv: X < W() / 2 && q < 0.4 ? -1 : 1 }); quetCo(x, t, bx, by, w, q); vat("cờ", "trên thành", bx, by - 4, w * 1.08, w * 0.72); };
    // Vệt sáng quét ngang lá cờ
    const quetCo = (x, t, X, Y, w, a) => { const k = (t * 0.62) % 1.5; if (k < 1) Z.den(x, X + w * (0.05 + k * 0.92), Y + w * 0.36, w * 0.34, "#FFF6DC", 0.62 * a * Math.sin(k * 3.14), 1.25); };

    /* --- Vẽ một khung --- */
    const mot = (k, f) => { if (!mocAm[k]) { mocAm[k] = 1; f(); } };
    const ve = (x, dt, t, st) => {
      S = st; s = ctx.san; VAT = []; Z.nhe = st.net < 0.99;
      const gio = ctx.gio(), e = s && s.b === "danh" ? (gio - s.t) / 1000 : -1, L = s && s.b === "danh" ? lich(s) : null, B = bang(giai), G = GIAI[giai];
      if (canh === "ket") return veKet(x, dt, t, B);
      if (canh === "trai") {
        Z.den(x, W() / 2, MT.y, 400, B.vien, 0.14 + 0.03 * Math.sin(t * 0.8));
        trongMo += ((rong ? 0 : 1) - trongMo) * Math.min(1, dt * 7); if (L) veNhac(x, t, e, L); veTrong(x, t, dt, trongMo);
      } else {
        const F = { x: W() / 2, y: YA(), w: WA() }, f = L ? e - L.tran : -9, cs = L && s.kq && s.kq.w >= 0 ? muot((e - L.thang + 0.2) / 0.35) : 0, V0 = viCo(), g = s ? so(s.giu)[s.a] : -1, d = g >= 0 ? San.DOI[g] : null, chay = canh === "mo" ? muot((gio - s.t + 2500) / 600) : 1;
        c.can(x, F.x, F.y - F.w * 0.58, V0.y - 3, 6); if (!(cs > 0 && e > L.thang)) { c.co(x, V0.x, V0.y, V0.w, V0.w * 0.67, t, d ? d.m : MAU0, { hieu: d ? d.id : null, vien: d ? "#F0C873" : "#C9BBA6" }); vat("cờ", "trên thành", V0.x, V0.y - 4, V0.w * 1.08, V0.w * 0.72); }
        const ts = tuongSang(F.w, AI[s ? s.a : 4]); x.save(); x.globalCompositeOperation = "lighter"; x.globalAlpha = kep(chay * Z.bap(t, 0) * 0.66, 0, 1); x.drawImage(ts.c, F.x - ts.w / 2, F.y - ts.dy, ts.w, ts.h); x.restore();
        [[-0.3, 0], [0.3, 1.7]].forEach(([p, k]) => { const X = F.x + p * F.w; c.coc(x, X, F.y + 4, 78, 6); Z.duoc(x, X, F.y - 72, 16 * (0.3 + chay * 0.7), t, k, chay); });
        if (R.length) veRom(x, dt, t, f);
        if (L && s.kq) veCot(x, dt, t, e, L);
        if (cs > 0 && e > L.thang) veCoBay(x, t, e, L);
        if (Q.length && L) veQuan(x, dt, t, e, L);
        if (cs > 0 && !it && e > L.thang + 0.9 && Math.random() < dt * 26) hat.ban(F.x + (Math.random() - 0.5) * F.w * 0.9, F.y - 30, 1, { c: ["#FF8A2E", "#FFB24A"], v: 60, g: -1.57, xoe: 1.2, n: -105, l: "lua", r: 3.4, s: 2.6 });
      }
      hat.ve(x, dt);
      if (L) dienBien(e, L);
    };
    // Việc theo mốc giờ trong bước "danh"
    const dienBien = (e, L) => {
      const n = ctx.nDoi, k = `${s.h}|`;
      if (e < 0) return;
      if (e > L.trong - 0.5 && e < L.hetTrong + 0.5) {
        mot(k + "nhip", () => {
          L360.AN && L360.AN.diu && L360.AN.diu(true);
          if (T.ctx) { const t0 = T.gio() + (L.trong - e); for (let i = 0; i < 4; i++) T.go(t0 + i * L.p, i === 3); L.m.forEach((m) => { const tt = t0 + L.p * 4 + m * L.p * 0.5; T.trong(0.62, tt); T.trongXa(0.3, tt + 0.02); }); for (let i = 0; i < L.phach; i++) T.go(t0 + L.p * (4 + i), 0, 0.5); }
        });
        L.m.forEach((m, j) => { const tt = L.danh + m * L.p * 0.5; if (e >= tt && e < tt + 0.3) mot(`${k}g${j}`, () => { for (let i = 0; i < n; i++) danhTrong(i, vung(i)); dem = { t: 0 }; }); });
      }
      if (e > L.tran) {
        const f = e - L.tran, X0 = W() / 2;
        mot(k + "xung", () => { L360.AN && L360.AN.diu && L360.AN.diu(false); T.chieng(0.5); T.ho(0.6); T.ho(0.5, T.gio() + 0.4); });
        if (f > 1.5 && f < 4.2) { const i = Math.floor((f - 1.5) / 0.26); mot(`${k}va${i}`, () => {
          T.va(0.5); S.lac(0.2); R.forEach((y) => { if (!y.bay && Math.random() < 0.6) y.lui = 1; });
          const r = R.filter((y) => !y.bay)[0]; if (r && i > 1) Object.assign(r, { bay: 1, vx: (Math.random() - 0.5) * 420, vy: -360 - Math.random() * 140 });
          if (!it) { const X = X0 + (Math.random() - 0.5) * 260, Y = YA() + 14; hat.ban(X, Y, 8, { c: ["#FFB24A", "#FF7A2E", "#FFE3A0"], v: 330, r: 3.2, s: 0.5 }); hat.ban(X, Y + 16, 4, { c: "#D9A071", v: 90, l: "bui", r: 14, n: -26, s: 1.1, mo: 0.4 }); SG && SG.no(px(X), px(Y), { mau: "#FFB24A", co: px(170), t: 360, manh: 0.7 }); }
        }); }
        if (s.kq) {
          const z = s.c ? 1.3 : 1; [0.6, 0.6 + 1.5 * z, 0.6 + 2.5 * z].forEach((m, j) => { if (f > 3.9 + m && e < L.thang) mot(`${k}nac${j}`, () => { [0, 1, 2, 3, 4].forEach((q) => T.day(T.NG[j * 2 + q], 0.14, T.gio() + q * 0.11, 0.5)); hienSuc(j + 1); }); });
          if (e > L.thang) mot(k + "thang", () => {
            hienSuc(4); const w = s.kq.w; if (w < 0) return;
            T.thang(); T.do(); S.lac(0.5); toi(true);
            const d = San.DOI[w], F = viCo(), X = px(F.x + F.w * 0.5), Y = px(F.y + F.w * 0.33);
            if (SG && !it) { // hai đèn rọi quét từ ngoài vào lá cờ, cờ cắm xuống thì nở sáng, pháo giấy
              SD.den("a", { x: 0, y: S.h * 0.02, tx: S.w * 0.1, ty: S.h, rong: px(250), mau: d.s, manh: 0.95 }).den("b", { x: S.w, y: S.h * 0.02, tx: S.w * 0.9, ty: S.h, rong: px(250), mau: "#FFE7B8", manh: 0.95 });
              setTimeout(() => el.isConnected && SD.den("a", { tx: X, ty: Y }).den("b", { tx: X, ty: Y }), 120);
              setTimeout(() => el.isConnected && (SG.no(X, Y, { mau: d.s, co: px(620), t: 900 }), SG.vong(X, Y, { mau: d.s, co: px(760), t: 900 }), SG.phao(px(60), S.h * 0.6, { goc: -58, luc: 1.05 * px(1), so: 70, mau: [d.m, d.s, "#FFE08A", "#FFFFFF"] }), SG.phao(S.w - px(60), S.h * 0.6, { goc: -122, luc: 1.05 * px(1), so: 70, mau: [d.m, d.s, "#FFE08A", "#FFFFFF"] })), 950);
            }
          });
        }
      }
    };
    const toi = (on) => { S.n.style.transition = "opacity .5s"; S.n.style.opacity = on ? 0.5 : 1; };
    const tatDen = () => { if (S) toi(false); SD && SD.den("a", null).den("b", null).tia("w", null); SG && SG.kim(null); };

    /* --- Khung chính --- */
    const dat = (k, lop, h) => { if (khungCu === k) return; khungCu = k; giua.className = `sn-chinh ${lop}`; giua.innerHTML = h; vua(); };
    // Khung cao quá phần trên sân tập thì cảnh trống lùi đi nhường chỗ, dài nữa thì thu nhỏ chữ
    const vua = () => { rong = 0; if (!/\b(cau|lenh)\b/.test(giua.className) || !giua.firstElementChild) return; const cao = () => [...giua.children].reduce((a, e) => Math.max(a, e.offsetTop + e.offsetHeight), 0), dv = Number(el.style.getPropertyValue("--u")) || 1; let z = 1; giua.style.setProperty("--z", 1); if (cao() <= 436 * dv) return; for (; cao() > 436 * dv && z > 0.86; ) giua.style.setProperty("--z", (z -= 0.03).toFixed(2)); if (cao() <= 436 * dv) return; rong = 1; z = 1; giua.style.setProperty("--z", 1); while (cao() > 756 * dv && z > 0.56) giua.style.setProperty("--z", (z -= 0.03).toFixed(2)); };
    const tenHiep = () => (s.c ? "Hiệp cuối" : `Hiệp ${s.h + 1} / ${s.N}`), gioHiep = () => H.gio(s.c ? "Cuối" : `${s.h + 1}/${s.N}`, "Hiệp");
    const cauHoi = (xem) => {
      const Q0 = tinhQuan(ctx, s), n = Q0.reduce((a, x) => a + x.n, 0), d = Q0.reduce((a, x) => a + x.dung, 0), cs = Q0.reduce((a, x) => a + x.chacSai, 0), k = `${s.h}|cau|${xem}`;
      if (khungCu === k) return;
      if (s.i < 0) return dat(k, "rieng", `<section class="sn-khung"><i class="sn-vien">${tenHiep()}</i><h1>${s.c ? "Hiệp cuối" : "Câu của em quay lại"}</h1><p>${xem ? `${d} / ${n} bạn gỡ được câu của mình` : s.c ? "Ải Trung tính bằng hai ải. Mỗi bạn nhận lại một câu mình từng sai." : "Mỗi bạn nhận lại một câu mình từng sai."}</p></section>`);
      const q = ctx.cau(s.i), key = xem ? ctx.khoa(s.i) : null; if (!q) return;
      const l = ctx.nguoi.map((x) => u.get(ctx.D, `ans/${x.uid}/1/${s.i}`)).filter((a) => a && a.v !== ""), cl = San.cauChoi(ctx).length;
      dat(k, `cau ${xem ? "xem" : ""}`, San.Cau.bang(q, { nhan: `Câu ${s.h + 1 - (s.h >= Math.ceil(cl / 2) + 1 && cl >= 8 ? 1 : 0)}`, key, dem: xem ? San.Cau.dem(q, l.map((a) => a.v)) : null, tong: l.length, dung: d, n, cs, giai: key && ctx.cfg.exp !== false && A.plain(key.e) ? A.clean(key.e) : "" }));
      u.$$("img", giua).forEach((im) => im.complete || im.addEventListener("load", vua, { once: true }));
    };
    const hienSuc = (n) => { const k = s.kq; if (!k) return; const q = so(k.sq), t = so(k.st), h = so(k.sn), w = k.w; ctx.doi.forEach((d) => { const a = q[d.i] + (n > 1 ? t[d.i] : 0) + (n > 2 ? h[d.i] : 0); H.dat(d.i, String(n > 3 ? so(k.s)[d.i] : a), a / 100, n > 3 ? (w === d.i ? "nhat" : "mo") : ""); }); if (n < 4) return dat(`${s.h}|nac${n}`, "nac", `<p>${["Quân", "Thế trận", "Nhịp trống"].map((x, i) => `<b class="${i < n ? "on" : ""}">${x}</b>`).join("")}</p>`); const cu = so(s.giu)[s.a], T0 = w >= 0 ? THE[TIN[so(s.tin)[w]][0]] : null; dat(`${s.h}|thang`, "to", w < 0 ? `<h1>Chưa đội nào ra trận</h1><p>Hiệp sau cả đội cùng trả lời nhé</p>` : `<h1>Đội ${San.DOI[w].ten} ${cu === w ? "giữ vững" : "chiếm"} ${AI[s.a]}</h1><p>${so(k.st)[w] === 20 ? `Đọc đúng thế trận: ${T0.vi}` : `Giữ nhịp trống ${so(k.nh)[w]}%`}</p>`); };
    const coAi = () => { const e = s && s.b === "danh" ? (ctx.gio() - s.t) / 1000 : 0, g = s ? so(s.b === "danh" && s.kq && e > lich(s).thang + 0.9 ? s.kq.gm : s.giu) : []; ctx.doi.forEach((d) => H.co(d.i, g.map((x, i) => (x === d.i ? (i === 4 ? COI2 : COI) : "")).join(""))); };

    const capNhat = () => {
      s = ctx.san; H.dung(); coAi();
      if (!s) { H.gio("", ""); ctx.doi.forEach((d) => H.dat(d.i, `${d.nguoi.length}<small> bạn</small>`, 0)); datCanh("trai"); return; }
      const g = giaiCua(s); if (g !== giai) { giai = g; Object.keys(SP).forEach((k) => delete SP[k]); if (S) S.lamNen(); }
      if (hiepCu !== s.h) { hiepCu = s.h; mocAm = {}; Q = []; khungCu = ""; tatDen(); datRom(); }
      nhip();
    };
    // Phần đổi theo giờ (gọi mỗi 150 ms)
    const nhip = () => {
      s = ctx.san; if (!s || !S) return;
      const e = (ctx.gio() - s.t) / 1000;
      el.classList.toggle("nghi", ctx.meta.status === "pause"); coAi();
      if (s.b === "ket") return ket();
      if (s.b === "hoi" && e < 0) {
        datCanh("mo"); gioHiep(); const g = so(s.giu);
        mot(`${s.h}|mo`, () => { T.chieng(0.35); T.vut(0.25); if (SD && !it) SD.tia("m", { x: S.w / 2, y: px(MT.y), co: px(1500), mau: GIAI[giai].tia, manh: 0.5 }); setTimeout(() => SD && SD.tia("m", null), 2600); });
        dat(`${s.h}|mo`, "to mo", `<h1>${AI[s.a]}</h1><p>${s.c ? "Trận cuối, tính bằng hai ải" : g[s.a] < 0 ? "Chưa đội nào giữ" : `Đội ${San.DOI[g[s.a]].ten} đang giữ`}</p><section class="sn-khung tt-nam">${AI.map((t, i) => `<div class="${i === s.a ? "nay" : ""}" style="--s:${g[i] >= 0 ? San.DOI[g[i]].s : "rgb(255 255 255/.45)"}">${THANH}<b>${t}</b></div>`).join("")}</section>`);
        ctx.doi.forEach((d) => H.dat(d.i, `${San.so(Math.max(0, so(s.cong)[d.i] || 0))}<small> công</small>`, 0));
      } else if (s.b === "hoi") {
        datCanh("trai"); cauHoi(false);
        const tong = s.d + (Number((ctx.state.more || {})[s.i]) || 0), con = tong - e, Q0 = tinhQuan(ctx, s); H.gio(Math.max(0, Math.ceil(con)), "", con <= 5);
        if (con <= 5 && con > 0) mot(`${s.h}|gap${Math.ceil(con)}`, () => T.go(null, 0, 0.5));
        ctx.doi.forEach((d) => H.dat(d.i, `${Q0[d.i].tl}<small>/${Q0[d.i].n}</small>`, Q0[d.i].n ? Q0[d.i].tl / Q0[d.i].n : 0));
      } else if (s.b === "xem") {
        datCanh("trai"); gioHiep(); mot(`${s.h}|xem`, () => T.dungCau()); cauHoi(true);
        const qn = String(s.qn || "").split(","); ctx.doi.forEach((d) => { const [q, , n] = (qn[d.i] || "0/0/0").split("/").map(Number); H.dat(d.i, `+${q}<small> quân</small>`, n ? q / (3 * n) : 0); });
      } else if (s.b === "danh") {
        const L = lich(s);
        if (e < L.lenh) {
          datCanh("trai"); mot(`${s.h}|lenh`, () => T.trongXa(0.8)); const con = Math.ceil(L.lenh - e); H.gio(con, "", con <= 3); if (con <= 3) mot(`${s.h}|l${con}`, () => T.go(null, 0, 0.6));
          dat(`${s.h}|lenh`, "lenh", `<section class="sn-khung sn-de"><i class="sn-vien">${AI[s.a]}</i><h2>Đọc tin trinh sát, chọn cách đánh</h2></section><div class="sn-p hang n3">${LENH.map((l, i) => `<div style="--i:${i}">${hinh(i)}<span>${l[0]}</span><small>${l[1]}</small></div>`).join("")}</div>`);
          const ph = u.get(ctx.D, `san/ph/${s.h}`) || {}; ctx.doi.forEach((d) => { const n = coMat(ctx, s, d.i).length, k = Object.keys(ph[d.i] || {}).length; H.dat(d.i, `${k}<small>/${n}</small>`, n ? k / n : 0); });
        } else if (e < L.tran - 0.2) {
          datCanh("trai"); gioHiep(); dat(`${s.h}|trong`, "trong", "");
          ctx.doi.forEach((d) => { const co_ = Object.keys((u.get(ctx.D, `san/nh/${s.h}`) || {})[d.i] || {}).length, p = co_ ? vung(d.i) : 0; H.dat(d.i, co_ ? `${Math.round(p * 100)}<small>%</small>` : "", p); });
        } else { datCanh("ai"); gioHiep(); mot(`${s.h}|dx`, () => { xepQuan(); dat(`${s.h}|tran`, "", ""); ctx.doi.forEach((d) => H.dat(d.i, "", 0)); }); }
      }
    };

    /* --- Kết trận: bục ba trụ, đại diện mỗi đội; bảng tổng kết bên phải --- */
    let DD = [];
    const veKet = (x, dt, t, B) => {
      Z.den(x, tamKet(), 330, 480, B.vien, 0.2 + 0.04 * Math.sin(t));
      TRU().forEach((o, i) => {
        const q = DD[i]; if (!q) return; const e = (ctx.gio() - s.t) / 1000 - [2.2, 1.2, 0.3][i], hien = it ? 1 : muot(e / 0.45); if (hien <= 0) return;
        const d = San.DOI[q.tm], cao = [336, 296, 276][i] * kC(), Y = o.y + 9, nay = it || i ? 0 : Math.abs(Math.sin(t * 5)) * 16 * hien, k = v.nv(q.ma, { tt: i === 0 ? "reo" : i === 1 ? "vui" : "thuong", co: 320, mau: d.m, sang: giai });
        x.globalAlpha = hien; Z.bong(x, o.x, Y, cao * 0.17, 14, 0, 0.7); v.datNv(x, k, o.x, Y - nay - (1 - hien) * 90, cao, { mau: d.m, mo: hien }); vatHinh("người", d.ten, k, o.x, Y, cao);
        const chu = `Đội ${d.ten}`; x.font = "800 27px Nunito"; const w = x.measureText(chu).width + 32, y = Y - cao * 0.965 - 62; x.fillStyle = "#FFFFFF"; x.beginPath(); x.roundRect(o.x - w / 2, y, w, 46, 6); x.fill(); x.fillStyle = "#17131C"; x.textAlign = "center"; x.textBaseline = "alphabetic"; x.fillText(chu, o.x, y + 32); x.globalAlpha = 1; vat("nhãn", chu, o.x - w / 2, y, w, 46);
      });
      hat.ve(x, dt);
    };
    const ket = () => {
      const k = `${s.t}`; if (ketRoi === k) return; ketRoi = k;
      const X = xepHang(s, ctx.nDoi), d = San.DOI[X[0].i], KQ = tinh(ctx);
      DD = X.slice(0, 3).map((h) => { const l = (ctx.doi[h.i] || { nguoi: [] }).nguoi.slice().sort((a, b) => ((KQ.hs[b.uid] || {}).quan || 0) - ((KQ.hs[a.uid] || {}).quan || 0)); return { tm: h.i, ma: l[0] ? l[0].av : L360.TH.rand("k" + h.i) }; });
      R = []; Q = []; H.an(true); giai = "rang"; Object.keys(SP).forEach((q) => delete SP[q]); datCanh("ket"); S.lamNen();
      dat(`ket${k}`, "ket", `<section class="sn-khung tt-kq"><h1>Đội ${d.ten} thắng trận</h1><ol>${X.map((h, i) => `<li style="--c:${San.DOI[h.i].m};--s:${San.DOI[h.i].s}"><b>${i + 1}</b><i>${San.hieu(h.i)}</i><span>${San.DOI[h.i].ten}</span><u>${so(s.giu).map((y, j) => (y === h.i ? (j === 4 ? COI2 : COI) : "")).join("")}</u><em>${San.so(h.cong)}<small> công</small></em></li>`).join("")}</ol>${KQ.giai.length ? `<dl>${KQ.giai.slice(0, 3).map((g) => `<div><dt>${g.ten}</dt><dd>${u.esc(g.nguoi)}</dd></div>`).join("")}</dl>` : ""}${KQ.kho.length ? `<h2>Cả lớp cần xem lại</h2>${KQ.kho.map((y) => `<p><b>${y.pt}%</b><span>${u.esc(cat(A.plain((ctx.cau(y.i) || {}).q || ""), 80))}</span></p>`).join("")}` : ""}</section>`);
      const kh = giua.firstElementChild, cao = giua.clientHeight; if (kh.offsetHeight > cao) kh.style.zoom = (cao / kh.offsetHeight).toFixed(3);
      T.thang(); L360.AN && L360.AN.khuc && L360.AN.khuc("vinhdanh");
      if (SG && !it) {
        tatDen(); const cx = px(tamKet()); SD.tia("w", { x: cx, y: px(330), co: px(1500), mau: "#FFE3AC", manh: 0.55 });
        SD.den("a", { x: cx - px(420), y: 0, tx: cx - px(212), ty: px(700), rong: px(260), mau: d.s, manh: 0.85 }).den("b", { x: cx + px(420), y: 0, tx: cx + px(212), ty: px(700), rong: px(260), mau: "#FFE7B8", manh: 0.85 });
        setTimeout(() => el.isConnected && ketRoi === k && (SD.den("a", { tx: cx, ty: px(560) }).den("b", { tx: cx, ty: px(560) }), SG.phao(cx - px(330), px(560), { goc: -66, luc: px(1), so: 80, mau: [d.m, d.s, "#FFE08A", "#FFFFFF"] }), SG.phao(cx + px(330), px(560), { goc: -114, luc: px(1), so: 80, mau: [d.m, d.s, "#FFE08A", "#FFFFFF"] }), SG.kim({ so: 46, mau: "#FFE3A0" })), 2300);
      }
    };
    S = v.canh(el, { cao: 900, veNen, ve, doi: () => { Object.keys(SP).forEach((k) => delete SP[k]); } });
    if (L360.Sang) { const g = document.createElement("div"); g.className = "sn-sau"; S.hop.insertBefore(g, S.d); SD = L360.Sang.lop(g); }
    const doU = () => { const r = el.getBoundingClientRect(); el.style.setProperty("--u", Math.min(r.width / 1600, r.height / 900).toFixed(4)); vua(); };
    doU(); const ro = new ResizeObserver(doU); ro.observe(el);
    datRom();
    window.__vat = () => VAT.map((o) => { const k = S.w / S.VW, r = el.getBoundingClientRect(); if (o.hinh !== undefined) { if (!o.hinh) return null; const b = v.hop(o.hinh), w = (o.cao * o.hinh.width) / o.hinh.height, x0 = o.lat ? 1 - b[2] : b[0]; return { loai: o.loai, ten: o.ten, nhom: o.nhom, x: r.left + (o.X - w / 2 + x0 * w) * k, y: r.top + (o.Y - o.cao * v.CHAN() + b[1] * o.cao) * k, w: (b[2] - b[0]) * w * k, h: (b[3] - b[1]) * o.cao * k }; } return { loai: o.loai, ten: o.ten, nhom: o.nhom, x: r.left + o.x * k, y: r.top + o.y * k, w: o.w * k, h: o.h * k }; }).filter(Boolean);
    L360.AN && L360.AN.phat && L360.AN.phat("trongtran", { to: 0.5 });
    const h = setInterval(nhip, 150);
    return { capNhat, huy() { clearInterval(h); ro.disconnect(); SG && SG.huy(); SD && SD.huy(); S.huy(); window.__vat = null; L360.AN && L360.AN.diu && L360.AN.diu(false); el.innerHTML = ""; el.classList.remove("nghi"); }, S };
  };
  const cat = (s, n) => (s.length <= n ? s : s.slice(0, s.lastIndexOf(" ", n)) + "…");

  /* ================= TỔNG KẾT ================= */
  const tinh = (ctx) => {
    const D = ctx.D || {}, n = ctx.meta.n || 0, kq = u.get(D, "san/kq") || {}, hs = {}, cau = [], S0 = ctx.san || {};
    const l = ctx.nguoi;
    for (let i = 0; i < n; i++) {
      const c = { i, dung: 0, lam: 0, chacSai: 0 };
      l.forEach((x) => { const a = u.get(D, `ans/${x.uid}/1/${i}`); if (!a) return; const r = San.cham(ctx, i, a.v), ch = Number(u.get(D, `san/c/${x.uid}/${i}`)) === 1; if (r == null) return; c.lam++; if (r === 1) c.dung++; else if (ch && r === 0) c.chacSai++; });
      c.pt = c.lam ? Math.round((c.dung / c.lam) * 100) : null; cau.push(c);
    }
    l.forEach((x) => {
      const an = u.get(D, `ans/${x.uid}/1`) || {}, C = u.get(D, `san/c/${x.uid}`) || {}, o = { dung: 0, lam: 0, chacSai: 0, go: 0, hieu: 0, trung: 0, phieu: 0, nhip: [], quan: 0 };
      u.entries(an).forEach(([k, a]) => { const oo = Number(k), i = oo >= A.L2 ? oo - A.L2 : oo, r = San.cham(ctx, i, a.v), ch = Number(C[oo]) === 1; if (r == null) return; if (oo < A.L2) { o.lam++; if (r === 1) o.dung++; } else if (r === 1 && San.cham(ctx, i, (an[i] || {}).v) !== 1) o.go++; if (ch && r === 0) o.chacSai++; if ((ch && r === 1) || (!ch && r < 1)) o.hieu++; o.quan += quan({ tl: true, r, c: ch, v: a.v }); });
      u.entries(kq).forEach(([h, k]) => { const p = u.get(D, `san/ph/${h}/${x.tm}/${x.uid}`), t = u.get(D, `san/nh/${h}/${x.tm}/${x.uid}`); if (p != null) { o.phieu++; const tn = u.shuffle(TIN.map((_, j) => j), `${ctx.ma}|tin|${x.tm}`)[h % TIN.length]; if (THE[TIN[tn][0]].tot === Number(p)) o.trung++; } if (t) o.nhip.push(Number(String(t).split(",").pop()) || 0); });
      o.trong = o.nhip.length ? Math.round(o.nhip.reduce((a, b) => a + b, 0) / o.nhip.length) : 0; hs[x.uid] = o;
    });
    const giai = [], da = new Set(), them = (ten, f, chu, min) => { const m = l.filter((x) => !da.has(x.uid) && hs[x.uid]).map((x) => [f(hs[x.uid]), x]).filter((y) => y[0] >= min).sort((a, b) => b[0] - a[0])[0]; if (m) (da.add(m[1].uid), giai.push({ ten, uid: m[1].uid, nguoi: m[1].ten, chu: chu(m[0]) })); };
    them("Vững nhịp trống nhất", (o) => (o.nhip.length >= Math.max(1, u.entries(kq).length / 2) ? o.trong : 0), (v) => `${v}%`, 50);
    them("Đọc thế trận giỏi nhất", (o) => o.trung, (v) => `trúng ${v} lần`, 2);
    them("Gỡ được câu sai", (o) => o.go, (v) => `${v} câu`, 1);
    them("Góp nhiều quân nhất", (o) => o.quan, (v) => `${v} quân`, 3);
    them("Hiểu rõ mình nhất", (o) => (o.lam >= 3 ? o.hieu / o.lam : 0), () => "biết khi nào mình chắc", 0.7);
    const kho = cau.filter((c) => c.lam && c.pt < 75).sort((a, b) => a.pt - b.pt || b.chacSai - a.chacSai).slice(0, 2);
    return { doi: xepHang(S0, ctx.nDoi).map((h) => ({ i: h.i, ten: `Đội ${San.DOI[h.i].ten}`, mau: San.DOI[h.i].m, ai: h.ai, diem: h.cong })), cau, hs, giai, kho };
  };

  San.trongtran = { ten: "Trống Trận", mo: San.get("trongtran").mo, luat: San.get("trongtran").luat, can: { doi: [2, 4], nhip: "gv" }, dan, chieu, may: (el, ctx) => L360.San.trongtranMay(el, ctx), tinh, _: { buc, TIN, THE, LENH, AI, hinh, lich, so, mauTrong, nguoiTrong, rom, phongCanh, giaiCua, GIAI, bang, xepHang, quan, PHA, MAU0, cat, traLoi, tinhHiep, tinhQuan } };
})();
