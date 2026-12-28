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
  // Cảnh nền: trời, bốn lớp đồi, đường dẫn tới ải giữa, bóng thành đổ về phía người xem. cx: tâm ngang
  const phongCanh = (x, W, H, g, o = {}) => {
    const c = C(), B = bang(g), G = GIAI[g], cx = o.cx || W / 2, k = W / 1600, X = (d) => cx + d * k, my = o.my || 226, mr = o.mr || 128;
    c.troi(x, W, H, B, { ng: 330, mx: cx, my, mr, seed: 5 });
    if (g === "dem") { const rd = c.rd(77); for (let i = 0; i < 130; i++) { const q = rd(); x.globalAlpha = 0.25 + rd() * 0.6; x.fillStyle = "#E9F6EE"; x.beginPath(); x.arc(rd() * W, rd() * 250, 0.6 + q * q * 1.8, 0, 7); x.fill(); } x.globalAlpha = 1; }
    c.nui(x, W, 270, 150, B.nui[0], { seed: 8, n: 7, suong: B.suong, day: 90, mu: 0.95 }); c.suong(x, W, 268, 46, B.suong, 0.4);
    c.nui(x, W, 336, 74, G.lop[0], { seed: 31, n: 6, suong: B.suong, day: 120, mu: 0.8, cay: 13, vien: B.vien, vmo: 0.4 });
    c.nui(x, W, 466, 60, G.lop[1], { seed: 45, n: 5, suong: G.sg[1], day: 150, mu: 0.6, cay: 19, vien: B.vien, vmo: 0.35 });
    if (!o.cx) [[-742, 440, 128, 0.06], [-700, 452, 96, -0.05], [-452, 438, 84, 0.09], [472, 436, 92, -0.08], [716, 446, 118, 0.05], [764, 438, 142, -0.06]].forEach(([d, y, h, n]) => c.cau(x, X(d), y, h, San.V.pha(G.lop[1], "#000000", 0.34), n));
    c.nui(x, W, 625, 50, G.lop[2], { seed: 58, n: 5, suong: G.sg[2], day: 190, mu: 0.42, vien: B.vien, vmo: 0.4 });
    x.save(); x.translate(cx, 560); x.scale(1, 0.5); c.quang(x, 0, 0, 620 * k, B.suong, 0.34); x.restore();
    const duong = (P, w0, w1) => { x.save(); for (let i = 0; i < 60; i++) { const t = i / 60, q = (j) => (1 - t) ** 2 * P[0][j] + 2 * (1 - t) * t * P[1][j] + t * t * P[2][j], w = San.V.tron(w0, w1, t); x.fillStyle = G.duong; x.beginPath(); x.ellipse(X(q(0)), q(1), w, w * 0.26, 0, 0, 7); x.fill(); } x.restore(); };
    duong([[0, 616], [240, 664], [430, 840]], 66, 140); duong([[0, 616], [-240, 664], [-430, 840]], 66, 140); duong([[0, 606], [110, 552], [370, 528]], 48, 26); duong([[0, 606], [-110, 552], [-370, 514]], 48, 26);
    // Bóng thành: hai vạt tối hai bên, chừa lối sáng hắt ra từ cổng
    const bg = o.bong || 520; x.save(); x.globalAlpha = 0.5; [-1, 1].forEach((h) => { x.fillStyle = c.lg(x, 0, 612, 0, 760, [[0, San.V.mo(B.toi, 0.62)], [1, San.V.mo(B.toi, 0)]]); x.beginPath(); x.moveTo(cx + h * bg * 0.09, 612); x.lineTo(cx + h * bg * 0.52, 612); x.lineTo(cx + h * bg * 0.86, 764); x.lineTo(cx + h * bg * 0.2, 764); x.fill(); }); x.restore();
    c.nui(x, W, 822, 36, G.lop[3], { seed: 66, n: 4, suong: G.sg[3], day: 220, mu: 0.25, vien: B.vien, vmo: 0.35 });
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

  /* ================= MÀN CHIẾU ================= */
  // Chỗ đứng của từng đội tính từ tâm màn rộng 1600: [lệch ngang, cỡ] · cột cờ đo sức · đuốc đứng cạnh người đánh trống
  const BO = { 2: [[-566, 1.16], [566, 1.16]], 3: [[-632, 0.9], [-380, 0.9], [566, 1.12]], 4: [[-632, 0.9], [-380, 0.9], [380, 0.9], [632, 0.9]] };
  const COT = { 2: [-330, 330], 3: [-458, -334, 334], 4: [-458, -334, 334, 458] }, DUOC = { 2: [-398, 398], 3: [-505, 398], 4: [-505, 505] };
  const SAO = `<svg viewBox="-50 -50 100 100" class="sao" aria-hidden="true"><path d="M${Array.from({ length: 28 }, (_, i) => { const g = (i / 28) * 6.28318 - 1.5708, q = i % 2 ? 14 : 38; return `${(Math.cos(g) * q).toFixed(1)},${(Math.sin(g) * q).toFixed(1)}`; }).join("L")}Z"/></svg>`;
  const chieu = (el, ctx, D) => {
    const v = V(), c = C(), T = San.T, Z = v.S, it = San.it(), hat = v.hat(460), bay = v.chuBay(), khoi = Z.lopKhoi(8, { y0: 486, y1: 640, r0: 210, r1: 430 }), bui = Z.bui(40);
    el.innerHTML = `<div class="sn-hat"></div><header class="tt-hang"><div class="ben"></div><div class="tt-tam"><span data-h></span><div class="hu"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="45"/><circle data-v cx="50" cy="50" r="45" pathLength="100"/></svg><b data-s></b></div><span data-a></span></div><div class="ben p"></div></header><main class="tt-giua"></main><div class="tt-tin" hidden></div>`;
    const E = { ben: u.$$(".ben", el), hang: $(".tt-hang", el), h: $("[data-h]", el), a: $("[data-a]", el), so: $("[data-s]", el), v: $("[data-v]", el), giua: $(".tt-giua", el), tin: $(".tt-tin", el), hat: $(".sn-hat", el) };
    E.hat.style.backgroundImage = `url(${c.hat(220, 34).toDataURL()})`;
    const NEN = {}, SP = {}; // nền theo giờ trong ngày, hình thành và trống dựng sẵn
    let s = null, giai = "", Q = [], co = {}, buocCu = "", hiepCu = -2, S, suong = 0, vongTam = [], lua0 = 1;
    const ben = (tm) => ((BO[ctx.nDoi] || BO[4])[tm] || [0, 1])[0];
    // Thành: dựng sẵn. Ải ở xa phủ một lớp hơi sương cho lùi vào nền
    const thanh = (w, mo, ten) => { const xa = w < 300, k = `t${w}${mo ? "m" : ""}${ten || ""}`; if (!SP[k]) { const m = S.K * 1.05, a = v.mk((w + 60) * m, w * 0.72 * m), y = a.getContext("2d"), B = bang(giai); y.scale(m, m); c.cong(y, (w + 60) / 2, w * 0.68, w, { bien: (ten || "").toUpperCase(), mo: mo ? 0.9 : 0, da: GIAI[giai].da, vien: B.vien }); y.globalCompositeOperation = "source-atop"; y.fillStyle = xa ? v.mo(B.suong, giai === "dem" ? 0.16 : 0.26) : c.lg(y, 0, w * 0.2, 0, w * 0.68, [[0, v.mo(B.toi, 0)], [1, v.mo(B.toi, 0.34)]]); y.fillRect(0, 0, w + 60, w); SP[k] = { c: a, w: w + 60, h: w * 0.72, dy: w * 0.68 }; } return SP[k]; };
    // Phần tường thành được đuốc hắt sáng: chỉ nằm trên mặt tường, đậm nhạt theo ngọn lửa
    const tuongSang = (w, ten) => { const k = `ts${w}${ten}`; if (!SP[k]) { const t = thanh(w, true, ten), a = v.mk(t.c.width, t.c.height), y = a.getContext("2d"), m = t.c.width / t.w; y.drawImage(t.c, 0, 0); y.globalCompositeOperation = "source-in"; y.scale(m, m); y.fillStyle = "#000"; const g = v.mk(t.c.width, t.c.height), z = g.getContext("2d"); z.scale(m, m); [-0.3, 0.3].forEach((p) => { z.fillStyle = c.rg(z, t.w / 2 + p * w, t.dy - 74, w * 0.24, [[0, "rgba(255,150,62,.95)"], [0.3, "rgba(255,122,40,.55)"], [0.65, "rgba(230,84,24,.16)"], [1, "rgba(230,84,24,0)"]]); z.fillRect(0, 0, t.w, t.h); }); y.setTransform(1, 0, 0, 1, 0, 0); y.drawImage(g, 0, 0); SP[k] = { c: a, w: t.w, h: t.h, dy: t.dy }; } return SP[k]; };
    const VT = () => { const W = S.VW, k = W / 1600; return [[0, 612, 520], [-566 * k, 372, 140], [566 * k, 372, 140], [-690 * k, 526, 150], [690 * k, 526, 150]].map(([x, y, w]) => ({ x: W / 2 + x, y, w })); };
    // Ải đang tranh đứng giữa, bốn ải còn lại ở xa
    const xepAi = () => { if (s && s.b === "ket") { const w = xepHang(s, ctx.nDoi)[0], g = so(s.giu), id = g[4] === w.i || !w.ai ? 4 : g.indexOf(w.i); return [{ id, x: S.VW * 0.31, y: 640, w: 600 }]; } const a = s && s.a != null ? s.a : 4, l = [0, 1, 2, 3, 4].filter((x) => x !== a), P = VT(); return [a, ...l].map((id, i) => Object.assign({ id }, P[i])); };
    const veNen = (x, st) => {
      S = st; s = ctx.san;
      const g = giai || (giai = giaiCua(ctx.san)), kt = s && s.b === "ket", kk = `${g}|${Math.round(st.VW)}|${st.K.toFixed(2)}${kt ? "|k" : ""}`;
      if (!NEN[kk]) { const a = v.mk(st.VW * st.K, st.VH * st.K), y = a.getContext("2d", { alpha: false }); y.scale(st.K, st.K); phongCanh(y, st.VW, st.VH, g, kt ? { cx: st.VW * 0.31, my: 250, mr: 176, bong: 600 } : {}); NEN[kk] = a; const ks = Object.keys(NEN); if (ks.length > 4) delete NEN[ks[0]]; }
      x.drawImage(NEN[kk], 0, 0, st.VW, st.VH);
      xepAi().slice().sort((a, b) => a.y - b.y).forEach((a) => { const to = a.w > 300, t = thanh(a.w, to, to ? AI[a.id] : ""); x.save(); x.translate(a.x, a.y + 2); x.scale(1, 0.2); c.quang(x, 0, 0, a.w * 0.95, "#FF9A3C", to ? 0.45 : 0.3); x.restore(); x.drawImage(t.c, a.x - t.w / 2, a.y - t.dy, t.w, t.h); if (!to) { x.font = "800 21px Phudu"; x.textAlign = "center"; x.textBaseline = "alphabetic"; x.shadowColor = "rgba(18,6,14,.9)"; x.shadowBlur = 9 * st.K; x.fillStyle = "#FFE9C2"; x.fillText(AI[a.id], a.x, a.y + 27); x.fillText(AI[a.id], a.x, a.y + 27); x.shadowBlur = 0; } });
    };

    /* --- Trống của từng đội --- */
    // Một đơn vị rộng 280·z: Tò He bên ngoài, trống quay mặt về phía bạn ấy; mép ngoài luôn cách mép màn 40 px trở lên
    const H0 = 304, R0 = 76, YD = 850;
    const donVi = (tm) => { const W = S.VW, k = W / 1600, [dx, z0] = (BO[ctx.nDoi] || BO[4])[tm] || [0, 0.9], z = z0 * Math.min(1, k * 1.02), X = W / 2 + dx * k, h = dx < 0 ? 1 : -1; return { z, X, h, xn: X - h * 64 * z, xt: X + h * 54 * z, yt: YD - 116 * z }; };
    const veDuoc = (x, t, dt) => (DUOC[ctx.nDoi] || DUOC[4]).forEach((dx, i) => { const X = S.VW / 2 + (dx * S.VW) / 1600, Y = 566; c.coc(x, X, 812, 812 - Y - 4, 8); x.fillStyle = "#2A100E"; x.beginPath(); x.moveTo(X - 15, Y - 5); x.lineTo(X + 15, Y - 5); x.lineTo(X + 8, Y + 17); x.lineTo(X - 8, Y + 17); x.fill(); x.fillStyle = "#C98542"; x.fillRect(X - 15, Y - 6, 30, 3); Z.duoc(x, X, Y - 3, 21, t, i * 2.6 + 1); if (!it && Math.random() < dt * 2.4) hat.ban(X, Y - 26, 1, { c: "#FF8A2E", v: 34, g: -1.57, xoe: 1, n: -46, l: "lua", r: 2.6, s: 1.9 }); });
    const veTrongDoi = (x, t, dt) => {
      const n = ctx.nDoi || 4, W = S.VW, ds = String((s && s.dt) || "").split(","), ten = !s || s.b === "hoi" || s.b === "xem", dc = (DUOC[n] || DUOC[4]).map((d) => W / 2 + (d * W) / 1600);
      veDuoc(x, t, dt);
      for (let tm = 0; tm < n; tm++) {
        const d = San.DOI[tm], { z, X, h, xn, xt, yt } = donVi(tm), o = (co[tm] = co[tm] || { danh: 0, dem: 0, vong: [] }), doi = ctx.doi[tm] || { nguoi: [] }, ng = doi.nguoi.find((y) => y.uid.slice(0, 10) === ds[tm]) || doi.nguoi[0];
        o.danh = Math.max(0, o.danh - dt * 4.6); o.vui = Math.max(0, (o.vui || 0) - dt); o.buon = Math.max(0, (o.buon || 0) - dt);
        Z.bong(x, xt, YD - 2, 78 * z, 34, -h * 0.55, 0.62); Z.bong(x, xn, YD - 4, 58 * z, 38, -h * 0.55, 0.66);
        const key = `tr${tm}|${z.toFixed(2)}`; if (!SP[key]) { const m = Math.min(1.7, S.K * 1.15), a = v.mk(236 * z * m, 224 * z * m), y = a.getContext("2d"); y.scale(m * z, m * z); c.gia(y, 100, 92, R0 * 0.96, 58); c.trong(y, 58, 92, R0, 0.46, { dai: 0.94, mau: d.m, hieu: d.id }); const g = v.mk(a.width, a.height), q = g.getContext("2d"); q.scale(m * z, m * z); q.save(); q.translate(58, 92); q.scale(0.46, 1); c.saoDong(q, 0, 0, R0 * 0.84, "#FFE9A8", 1); q.restore(); SP[key] = { c: Z.vien(a, Object.assign({}, Z.KIEU[giai], { day: 0.009, toiMo: 0.42 })), g, w: 236 * z, h: 224 * z }; }
        const tr = SP[key], nay = 1 + o.danh * o.danh * 0.055, m0 = o.m || 0.7; x.save(); x.translate(xt, yt); x.scale(h * nay, nay); x.drawImage(tr.c, -58 * z, -92 * z, tr.w, tr.h); if (o.danh > 0.03) { x.globalCompositeOperation = "lighter"; x.globalAlpha = Math.min(1, o.danh * 1.1 * m0); x.drawImage(tr.g, -58 * z, -92 * z, tr.w, tr.h); } x.restore();
        if (o.danh > 0.03) Z.den(x, xt - h * 14 * z, yt, 172 * z, "#FFB452", o.danh * 0.62 * m0);
        o.vong = o.vong.filter((q) => { q.t += dt; Z.vong(x, xt, yt, R0 * 0.44 * z, R0 * 0.94 * z, q.t / 0.42, "#FFF0C2", { k0: 0.14, k1: 1, day: 9 * z, a: q.m }); Z.vong(x, xt, yt, R0 * 0.47 * z, R0 * z, (q.t - 0.1) / 0.62, d.s, { k0: 1, k1: 2.15, day: 8 * z, a: q.m * 0.6 }); return q.t < 0.75; });
        // Ánh đuốc gần nhất và ánh mặt trống hắt lên bạn đánh trống
        const gan = dc.reduce((a, b, i) => (Math.abs(b - xn) < Math.abs(dc[a] - xn) ? i : a), 0), xa = Math.abs(dc[gan] - xn), lua = kep(1.12 - xa / 300, 0, 1) * Z.bap(t, gan * 2.6 + 1) * 0.86, vui = o.vui > 0, nhun = vui && !it ? Math.abs(Math.sin(t * 7 + tm)) * 18 : 0, tho = 1 + Math.sin(t * 2.1 + tm) * 0.012;
        nguoiTrong(x, ng ? ng.av : L360.TH.rand("doi" + tm), xn, YD - 4 - nhun, H0 * z, { d: h, tt: vui ? "reo" : o.buon > 0 ? "buon" : "trong", pha: o.danh > 0.42 ? PHA(o.dem) : 0, mau: d.m, sy: tho, sx: 2 - tho, co: 260, sang: giai, den: dc[gan] > xn ? "p" : "t", lua: lua + o.danh * 0.35 });
        if (ng && ten) { x.font = "700 22px 'Be Vietnam Pro'"; x.textAlign = "center"; x.textBaseline = "alphabetic"; x.lineWidth = 5; x.lineJoin = "round"; x.strokeStyle = "rgba(16,5,12,.72)"; const tn = San.tenNgan(ng.ten); x.strokeText(tn, xn, YD + 30); x.fillStyle = "#FFF3DC"; x.fillText(tn, xn, YD + 30); }
      }
    };
    // Một nhịp trống: mặt trống sáng lên, vòng sáng lan, bụi bật khỏi mặt da. m: độ vững nhịp của đội 0…1
    const danhTrong = (tm, m = 0.8) => {
      const o = (co[tm] = co[tm] || { danh: 0, dem: 0, vong: [] }), { z, h, xt, yt } = donVi(tm); o.danh = 1; o.dem++; o.m = 0.45 + m * 0.55; (o.vong = o.vong || []).push({ t: 0, m: 0.35 + m * 0.65 });
      if (it) return;
      hat.ban(xt - h * 22 * z, yt - 6 * z, 5 + Math.round(m * 7), { c: ["#FFE7B8", "#E9B27A"], v: 330, g: h > 0 ? -2.25 : -0.89, xoe: 1.5, cao: 70 * z, n: 760, r: 2.7, s: 0.75, l: "cat" });
      hat.ban(xt - h * 26 * z, yt, 2, { c: "#E9B27A", v: 70, g: h > 0 ? -2.4 : -0.74, xoe: 0.8, cao: 60 * z, n: -30, r: 8, s: 0.8, l: "bui", mo: 0.3 });
      if (m > 0.7) hat.ban(xt - h * 20 * z, yt, 2, { c: "#FFB24A", v: 210, g: h > 0 ? -2.3 : -0.84, xoe: 1.3, n: 200, r: 3, s: 0.6 });
    };
    // Độ vững nhịp hiện tại của một đội, lấy từ số liệu các máy gửi về
    const vung = (tm) => { const nh = (u.get(ctx.D, `san/nh/${s.h}`) || {})[tm] || {}, l = Object.values(nh).map((y) => Number(String(y).split(",").pop()) || 0), n = coMat(ctx, s, tm).length; return l.length && n ? kep(l.reduce((a, b) => a + b, 0) / n / 100, 0.15, 1) : 0.72; };

    /* --- Quân --- */
    const NHA = (tm) => { const x = ben(tm), W = S.VW, k = W / 1600; return { x: W / 2 + (x < 0 ? -1 : 1) * (Math.abs(x) > 500 ? 770 : 640) * k, y: Math.abs(x) > 500 ? 800 : 706 }; };
    const DICH = (tm) => { const x = ben(tm), W = S.VW, k = W / 1600; return { x: W / 2 + (x < 0 ? -1 : 1) * (Math.abs(x) > 500 ? 176 : 104) * k, y: Math.abs(x) > 500 ? 728 : 688 }; };
    const goiQuan = () => {
      Q = [];
      const qn = String(s.qn || "").split(",").map((x) => Number(x.split("/")[0]) || 0);
      ctx.doi.forEach((d) => {
        const N0 = NHA(d.i), D0 = DICH(d.i), l = d.nguoi.filter((y) => y.on || traLoi(ctx, s, y.uid).tl).slice(0, 12), them = Math.max(0, Math.min(9, Math.round((qn[d.i] - l.length) / 2)));
        const tat = l.map((y) => ({ ma: y.av, z: 1 })).concat(Array.from({ length: them }, (_, j) => ({ ma: (l[j % Math.max(1, l.length)] || {}).av || (l[j % Math.max(1, l.length)] || {}).ma || "~0000000", z: 0.66 })));
        tat.forEach((y, j) => Q.push({ ma: y.ma || L360.TH.rand("q" + d.i + j), z: y.z, tm: d.i, x: N0.x + (Math.random() - 0.5) * 130, y: N0.y + ((j % 5) - 2) * 15, tx: D0.x + (((j * 0.618) % 1) - 0.5) * 190, ty: D0.y + ((j % 5) - 2) * 13, pha: Math.random(), v: 300 + Math.random() * 90, cho: j * 0.035, tt: "nghi", co: j % 4 === 0 }));
      });
    };
    const veQuan = (x, dt, t) => {
      Q.sort((a, b) => a.y - b.y);
      for (const q of Q) {
        if (q.tt === "chay") { if (q.cho > 0) q.cho -= dt; else { const ax = q.tx - q.x, ay = q.ty - q.y, l = Math.hypot(ax, ay); if (l > 5) { const b = Math.min(l, q.v * dt); q.x += (ax / l) * b; q.y += (ay / l) * b; q.pha += dt * 1.7; q.h = ax < 0; if (Math.random() < dt * 5) hat.ban(q.x, q.y, 1, { c: "#D79A6A", v: 30, g: -1.6, xoe: 2, n: -10, l: "bui", r: 6, s: 0.8, mo: 0.32 }); } else q.tt = q.sau || "nghi"; } }
        const d = San.DOI[q.tm], cao = 106 * q.z * v.tron(0.82, 1.12, kep((q.y - 640) / 200, 0, 1)), trai = q.x < S.VW / 2, lat = q.tt === "chay" ? q.h : !trai, X = q.x + (q.tt === "danh" ? (trai ? 1 : -1) * Math.max(0, Math.sin(t * 9 + q.pha * 7)) * 13 : 0), Y = q.y;
        Z.bong(x, X, Y - 1, 21 * q.z, 20, ((X - S.VW / 2) / S.VW) * 1.4, 0.5);
        if (q.co) { const yc = Y - cao * 0.62, h = lat ? -1 : 1; x.strokeStyle = "#3A1A12"; x.lineWidth = 2.6; x.beginPath(); x.moveTo(X - h * 9, Y - cao * 0.3); x.lineTo(X - h * 15, yc - 38); x.stroke(); x.fillStyle = d.m; x.beginPath(); const f = Math.sin(t * 8 + q.pha * 9) * 4; x.moveTo(X - h * 15, yc - 38); x.quadraticCurveTo(X - h * 30, yc - 44 + f, X - h * 46, yc - 36 + f); x.lineTo(X - h * 38, yc - 28 + f); x.lineTo(X - h * 45, yc - 19 + f); x.quadraticCurveTo(X - h * 30, yc - 26 + f, X - h * 14, yc - 19); x.fill(); x.strokeStyle = v.mo("#FFE3A0", 0.5); x.lineWidth = 1.2; x.beginPath(); x.moveTo(X - h * 15, yc - 38); x.quadraticCurveTo(X - h * 30, yc - 44 + f, X - h * 46, yc - 36 + f); x.stroke(); }
        const kieu = q.tt === "chay" ? "chay" : q.tt === "danh" ? "danh" : q.tt === "vui" ? "reo" : "", dai = kieu && !it ? v.dai(q.ma, { tt: kieu, co: 120, mau: d.m, sang: giai, dui: kieu === "danh" ? false : undefined }) : null;
        if (dai) dai.ve(x, kieu === "chay" ? q.pha * (dai.giay || 0.6) : t + q.pha, X, Y, cao, { lat });
        else v.datNv(x, v.nv(q.ma, { tt: q.tt === "vui" ? "reo" : q.tt === "danh" ? "vui" : q.tt === "buon" ? "buon" : "thuong", co: 120, mau: d.m, sang: giai }), X, Y, cao, { lat, mau: d.m });
      }
    };

    /* --- Lính rơm giữ ải --- */
    let R = [];
    const mauGiu = () => { const g = s && s.giu ? so(s.giu)[s.a] : -1; return g >= 0 ? San.DOI[g].m : MAU0; }; // khăn lính rơm theo màu đội đang giữ ải
    const datRom = () => { const W = S.VW / 2; R = Array.from({ length: 7 }, (_, i) => ({ x: W + (i - 3) * 50, y: 642 + (i % 2) * 20, h: 84, pha: i, nga: 0, vx: 0, vy: 0, mo: 1, gx: 0, gy: 0 })); };
    // Hình lính rơm dựng sẵn hai nét mặt, có viền nắng; lúc sợ thì đổi hình
    const romSan = (mau, so_) => { const k = `rom${mau}${so_}`; if (!SP[k]) { const a = v.mk(150, 180), y = a.getContext("2d"); rom(y, 75, 168, 150, { mau, so: so_ }); SP[k] = Z.vien(a, Object.assign({}, Z.KIEU[giai], { x: 0, y: -1, day: 0.013, toiMo: 0.5 })); } return SP[k]; };
    const veRom = (x, dt, t) => { const m = mauGiu(); for (const r of R) { r.so = r.so || 0; const L0 = s && s.b === "danh" ? (ctx.gio() - s.t) / 1000 - lich(s).tran : -9, sap = L0 > 0.5 && !r.bay; r.so += ((sap || r.bay ? 1 : 0) - r.so) * Math.min(1, dt * 7); if (sap) { r.nga = Math.sin(t * 34 + r.pha * 2) * 0.05 * r.so + (r.lui || 0) * 0.35; r.lui = Math.max(0, (r.lui || 0) - dt * 2.6); r.gy = -Math.abs(Math.sin((r.lui || 0) * 3.14)) * 12; } if (r.bay) { r.vy += 900 * dt; r.gx += r.vx * dt; r.gy += r.vy * dt; r.nga += r.vx * dt * 0.012; r.mo -= dt * 0.55; if (r.gy > 10) { r.gy = 10; r.vy *= -0.35; r.vx *= 0.6; } } if (r.mo > 0.02) { if (!r.bay) Z.bong(x, r.x, r.y, 17, 22, ((r.x - S.VW / 2) / S.VW) * 1.5, 0.5); const k = r.h / 150; x.save(); x.translate(r.x + r.gx, r.y + r.gy); x.rotate(r.nga + Math.sin(t * 1.6 + r.pha) * 0.03); x.scale(k, k); x.globalAlpha = kep(r.mo, 0, 1); x.drawImage(romSan(m, r.so > 0.4 ? 1 : 0), -75, -168); x.restore(); } } };

    /* --- Cột cờ đo sức --- */
    const CX = (i, n) => S.VW / 2 + ((COT[n] || COT[4])[i] || 0) * Math.min(1, S.VW / 1500);
    const YC = 646, HC = 380, caoCo = (h) => YC - 36 - (HC - 74) * (h / 100) - 38;
    const veCot = (x, dt, t, e, L) => {
      const n = ctx.nDoi, kq = s.kq, z = s.c ? 1.3 : 1, e0 = e - L.tran - 3.9, moc = [so(kq.sq), so(kq.st), so(kq.sn)], hien = muot(e0 / 0.5);
      if (hien <= 0) return;
      const p1 = muot((e0 - 0.6) / (1.3 * z)), p2 = muot((e0 - (0.6 + 1.5 * z)) / 0.7), p3 = muot((e0 - (0.6 + 2.5 * z)) / 0.7);
      for (let i = 0; i < n; i++) {
        const X = CX(i, n), d = San.DOI[i], h = p1 * moc[0][i] + p2 * Math.max(0, moc[1][i]) + p3 * moc[2][i], thang = kq.w === i, bayRoi = e > L.thang && thang, dv = X < S.VW / 2 ? 1 : -1, yc = caoCo(h) + (1 - hien) * 60, dang = p1 > 0 && p3 < 1 ? 1 : 0;
        x.globalAlpha = hien; Z.bong(x, X, YC, 20, 22, ((X - S.VW / 2) / S.VW) * 1.4, 0.5); c.can(x, X, YC, YC - HC * hien, 9);
        if (!bayRoi) { Z.den(x, X + dv * 54, yc + 36, 128, d.s, (0.16 + dang * 0.16 * Z.bap(t, i)) * hien); c.co(x, X, yc, 106, 71, t + i, d.m, { hieu: d.id, vien: "#F0C873", dv }); }
        x.font = "900 42px Phudu"; x.textAlign = "center"; x.textBaseline = "alphabetic"; x.lineWidth = 8; x.lineJoin = "round"; x.strokeStyle = "rgba(20,6,12,.85)"; x.fillStyle = bayRoi ? "#FFE08A" : "#FFF3DC"; const yt = yc - 17, xt = X + dv * 54; x.strokeText(Math.round(h), xt, yt); x.fillText(Math.round(h), xt, yt); x.globalAlpha = 1;
      }
    };
    // Cờ đội thắng bay từ cột lên vọng lâu
    const veCoBay = (x, t, e, L) => { const kq = s.kq; if (!kq || kq.w < 0 || e < L.thang) return; const q = muot((e - L.thang) / 0.95), P = VT()[0], X = CX(kq.w, ctx.nDoi), d = San.DOI[kq.w], y0 = caoCo(so(kq.s)[kq.w]), y1 = P.y - P.w * 0.735, bx = v.tron(X, P.x, q), by = v.tron(y0, y1, q) - Math.sin(q * 3.14) * 130, w = v.tron(106, 184, q); if (q < 1) Z.den(x, bx + w / 2, by + w * 0.3, 190, d.s, 0.5); c.co(x, bx, by, w, w * 0.67, t, d.m, { hieu: d.id, vien: "#F0C873", dv: X < S.VW / 2 || q > 0.5 ? 1 : -1 }); quetCo(x, t, bx, by, w, q); };
    // Vệt sáng quét ngang lá cờ
    const quetCo = (x, t, X, Y, w, a) => { const k = (t * 0.62) % 1.5; if (k < 1) Z.den(x, X + w * (0.05 + k * 0.92), Y + w * 0.36, w * 0.34, "#FFF6DC", 0.62 * a * Math.sin(k * 3.14), 1.25); };

    /* --- Vẽ một khung --- */
    let mocAm = {};
    const mot = (k, f) => { if (!mocAm[k]) { mocAm[k] = 1; f(); } };
    const veLau = (x, t, kt) => {
      const W = S.VW, st = S;
      if (!SP["lau" + giai]) { const rd = c.rd(11), m = Math.min(1.4, st.K); SP["lau" + giai] = Array.from({ length: 4 }, () => { const a = v.mk(300 * m, 320 * m), y = a.getContext("2d"); y.scale(m, m); c.lau(y, 80, 318, 210 + rd() * 70, GIAI[giai].lau, 1, 0.16 + rd() * 0.2, GIAI[giai].lau2); return a; }); }
      const r2 = c.rd(5); if (!SP.lauV) SP.lauV = Array.from({ length: 14 }, (_, i) => ({ i: i % 4, d: r2() * 118 - 30, h: i % 2 ? 1 : -1, s: 0.42 + r2() * 0.42, p: r2() * 6 }));
      SP.lauV.forEach((l) => { if (kt && l.h > 0) return; const o = SP["lau" + giai][l.i]; x.save(); x.translate(l.h < 0 ? l.d : W - l.d, 944); if (l.h > 0) x.scale(-1, 1); x.rotate((it ? 0 : Math.sin(t * 1.3 + l.p) * 0.045) + 0.03); x.scale(l.s, l.s); x.drawImage(o, -80, -318, 300, 320); x.restore(); });
    };
    const ve = (x, dt, t, st) => {
      S = st; s = ctx.san; Z.nhe = st.net < 0.99;
      const gio = ctx.gio(), e = s && s.b === "danh" ? (gio - s.t) / 1000 : -1, L = s && s.b === "danh" ? lich(s) : null, W = st.VW, G = GIAI[giai], P = xepAi(), F = P[0], kt = s && s.b === "ket", giu = s ? so(e > 0 && L && e > L.thang + 0.9 && s.kq ? s.kq.gm : s.giu) : [-1, -1, -1, -1, -1], mx = kt ? W * 0.31 : W / 2, my = kt ? 250 : 226, B = bang(giai);
      if (kt) return veKet(x, t, dt, G, B);
      const mo0 = s && s.b === "hoi" ? kep(1 - (gio - s.t) / 900, 0, 1) : 0, cs = L && s.kq && s.kq.w >= 0 ? muot((e - L.thang + 0.2) / 0.35) * (1 - muot((e - L.thang - 3.7) / 0.9)) : 0, trongDay = L && e > L.danh - 0.1 && e < L.hetTrong ? 1 : 0;
      if (cs > 0) { x.fillStyle = `rgba(9,3,14,${0.56 * cs})`; x.fillRect(-30, -30, W + 60, 960); }
      // Mặt trời, tia nắng xuyên khói
      const sang = (0.2 + 0.05 * Math.sin(t * 0.8) + mo0 * 0.24 + trongDay * 0.1) * (1 - cs * 0.55); Z.den(x, mx, my, 430, B.vien, sang); Z.veTia(x, mx, my, 1060, t, G.tia, (0.5 + mo0 * 0.4 + trongDay * 0.14) * (1 - cs * 0.6)); khoi.ve(x, dt, t, W, G.khoi, (giai === "dem" ? 0.2 : 0.26) * (1 - cs * 0.5));
      // Cờ trên các ải
      P.forEach((a, i) => { const g = giu[a.id], d = g >= 0 ? San.DOI[g] : null, y1 = a.y - a.w * (i ? 0.78 : 0.75), w = Math.max(2.5, a.w * 0.013); c.can(x, a.x, a.y - a.w * 0.58, y1, w); if (!i && L && e > L.thang && s.kq && s.kq.w >= 0) return; c.co(x, a.x, y1 + 3, a.w * (i ? 0.38 : 0.34), a.w * (i ? 0.255 : 0.228), t + a.x * 0.01, d ? d.m : MAU0, { hieu: d ? d.id : null, vien: d ? "#F0C873" : "#C9BBA6" }); });
      // Đuốc trước cổng: tường và người đứng gần sáng theo ngọn lửa
      const chay = s && s.b === "hoi" && gio < s.t ? muot((gio - s.t + 2500) / 600) : 1; lua0 += (chay - lua0) * Math.min(1, dt * 9); const ts = tuongSang(F.w, AI[F.id]); x.save(); x.globalCompositeOperation = "lighter"; x.globalAlpha = kep(lua0 * (Z.bap(t, 0) * 0.62 + trongDay * 0.12), 0, 1); x.drawImage(ts.c, F.x - ts.w / 2, F.y - ts.dy, ts.w, ts.h); x.restore();
      [[-0.3, 0], [0.3, 1.7]].forEach(([p, k]) => { const X = F.x + p * F.w; c.coc(x, X, F.y + 4, 84, 6); Z.duoc(x, X, F.y - 78, 18 * (0.3 + lua0 * 0.7), t, k, lua0); });
      [P[1], P[2], P[3], P[4]].forEach((a) => a && [[-0.3, 1], [0.3, 2]].forEach(([p, k]) => { const X = a.x + p * a.w; Z.den(x, X, a.y - 24, 30, "#FF9A3C", 0.75 * Z.bap(t, k + a.x)); }));
      if (R.length) veRom(x, dt, t);
      const dich = s && s.b === "danh" && e > 0 && e < L.lenh ? 1 : 0; suong += (dich - suong) * Math.min(1, dt * (dich ? 2.6 : 1.9)); Z.suong(x, F.x, F.y - 6, F.w * 1.5, t, B.suong, suong * 0.82);
      if (L && s.kq && e > L.tran) veCot(x, dt, t, e, L);
      if (cs > 0) { const f = e - L.thang, X1 = F.x + 92, Y1 = F.y - F.w * 0.63, d = San.DOI[s.kq.w]; [-1, 1].forEach((h, i) => Z.non(x, W / 2 + h * W * 0.46, 940, X1 + (1 - muot(f / 0.95)) * h * 640 + Math.sin(t * 0.9 + i * 2) * 14, Y1, 230, i ? "#FFF0C8" : d.s, 0.85 * cs)); veCoBay(x, t, e, L); const q = f - 0.93; if (q > 0 && q < 0.9) { Z.loe(x, X1, Y1, 300, "#FFE3A0", Math.pow(1 - q / 0.9, 1.6)); Z.vong(x, X1, Y1, 460, 460, q / 0.9, d.s, { day: 16 }); } if (q > 0 && !it && Math.random() < dt * 34) hat.ban(F.x + (Math.random() - 0.5) * 460, F.y - 30, 1, { c: ["#FF8A2E", "#FFB24A"], v: 60, g: -1.57, xoe: 1.2, n: -105, l: "lua", r: 3.6, s: 2.8 }); }
      else if (L && e > L.thang) veCoBay(x, t, e, L);
      if (Q.length) veQuan(x, dt, t);
      veTrongDoi(x, t, dt);
      vongTam = vongTam.filter((q) => { q.t += dt; Z.vong(x, W / 2, 380, 330, 330, q.t / 0.7, "#FFD98A", { k0: 0.35, day: 15, a: 0.8 }); return q.t < 0.7; });
      hat.ve(x, dt); bay.ve(x, dt); bui.ve(x, dt, t, W, 720, G.bui, 0.5 * (1 - cs));
      veLau(x, t);
      if (L) dienBien(e, L);
    };
    // Việc theo mốc giờ trong bước "danh"
    const dienBien = (e, L) => {
      const n = ctx.nDoi, k = `${s.h}|`;
      if (e < 0) return;
      if (e > L.lenh && e < L.trong) mot(k + "suong", () => T.vut(0.25));
      if (e > L.trong - 0.5 && e < L.hetTrong + 0.5) {
        mot(k + "nhip", () => {
          L360.AN && L360.AN.diu && L360.AN.diu(true);
          if (T.ctx) { const t0 = T.gio() + (L.trong - e); for (let i = 0; i < 4; i++) T.go(t0 + i * L.p, i === 3); L.m.forEach((m) => { const tt = t0 + L.p * 4 + m * L.p * 0.5; T.trong(0.62, tt); T.trongXa(0.3, tt + 0.02); }); for (let i = 0; i < L.phach; i++) T.go(t0 + L.p * (4 + i), 0, 0.5); }
        });
        L.m.forEach((m, j) => { const tt = L.danh + m * L.p * 0.5; if (e >= tt && e < tt + 0.3) mot(`${k}g${j}`, () => { for (let i = 0; i < n; i++) danhTrong(i, vung(i)); S.lac(0.12); }); });
      }
      if (e > L.tran) {
        const f = e - L.tran, W = S.VW / 2;
        mot(k + "xung", () => { L360.AN && L360.AN.diu && L360.AN.diu(false); T.chieng(0.5); T.ho(0.6); T.ho(0.5, T.gio() + 0.4); if (!Q.length) goiQuan(); if (!R.length) datRom(); Q.forEach((q) => { q.tt = "chay"; q.sau = "danh"; }); S.nhin(1.06, 0.5, 0.94, 2.2); });
        if (f > 1.5 && f < 4.4) { const i = Math.floor((f - 1.5) / 0.24); mot(`${k}va${i}`, () => {
          const X = W + (Math.random() - 0.5) * 280; T.va(0.5); S.lac(0.26);
          if (!it) { hat.ban(X, 664, 8, { c: ["#FFB24A", "#FF7A2E", "#FFE3A0"], v: 360, r: 3.4, s: 0.55 }); hat.ban(X, 706, 4, { c: "#D9A071", v: 90, l: "bui", r: 15, n: -26, s: 1.1, mo: 0.42 }); hat.ban(X, 650, 3, { c: "#FF8A2E", v: 90, g: -1.57, xoe: 1.4, n: -80, r: 3, s: 1.6, l: "lua" }); }
          R.forEach((y) => { if (!y.bay && Math.random() < 0.5) { y.lui = 1; y.y = Math.max(622, y.y - 5); } }); const r = R.filter((y) => !y.bay)[0]; if (r && i > 3) { Object.assign(r, { bay: 1, vx: (Math.random() - 0.5) * 420, vy: -380 - Math.random() * 160 }); hat.ban(r.x, r.y - 40, 12, { c: ["#F2D489", "#C99A4A"], v: 240, r: 3, s: 1, l: "cat", n: 420 }); }
        }); }
        if (f > 4.4) mot(k + "cot", () => { Q.forEach((q) => { q.tt = "chay"; q.sau = "nghi"; q.cho = Math.random() * 0.2; q.tx += (q.x < W ? -1 : 1) * 40; q.ty += 14; }); S.nhin(1, 0.5, 0.5, 2); T.vut(0.3); });
        if (s.kq) {
          const z = s.c ? 1.3 : 1; [0.6, 0.6 + 1.5 * z, 0.6 + 2.5 * z].forEach((m, j) => { if (f > 3.9 + m && e < L.thang) mot(`${k}nac${j}`, () => { [0, 1, 2, 3, 4].forEach((q) => T.day(T.NG[j * 2 + q], 0.14, T.gio() + q * 0.11, 0.5)); hienSuc(j + 1); }); });
          if (e > L.thang) mot(k + "thang", () => {
            hienSuc(4); const w = s.kq.w; if (w < 0) return;
            T.thang(); T.do(); S.lac(0.6); let i = 0;
            Q.forEach((q) => { q.tt = "chay"; if (q.tm === w) { q.sau = "vui"; q.cho = i * 0.02; q.tx = W + ((i % 7) - 3) * 60 + (i % 2) * 20; q.ty = 684 + Math.floor(i / 7) * 32; i++; } else { q.sau = "buon"; q.cho = Math.random() * 0.2; q.tx += (q.x < W ? -1 : 1) * 120; } });
            for (let j = 0; j < n; j++) if (co[j]) j === w ? (co[j].vui = 5) : (co[j].buon = 2.8);
            const P0 = VT()[0], d = San.DOI[w]; setTimeout(() => { if (!it && el.isConnected) for (let j = 0; j < 6; j++) hat.ban(P0.x + (Math.random() - 0.5) * 460, P0.y - 330, 12, { c: [d.m, d.s, "#F4C95D", "#FFE9B8"], v: 260, n: 210, r: 7, s: 3.2, l: "giay" }); }, 900);
          });
        }
      }
    };

    /* --- Hàng đội mảnh trên cùng --- */
    const COI = '<svg viewBox="0 0 22 26" aria-hidden="true"><path d="M3 1v24M3 2l17 5-17 6z"/></svg>', COT_ = '<svg viewBox="0 0 22 26" class="to" aria-hidden="true"><path d="M3 1v24M3 1l18 7-18 7z"/></svg>';
    const the = (d) => `<article class="tt-d" data-tm="${d.i}" style="--c:${d.m};--s:${d.s}">${San.hieu(d.i)}<b>${d.ten}</b><em data-ai></em><span data-chu></span><u><i></i></u></article>`;
    let ngCu = "";
    const veThe = () => { if (ngCu === String(ctx.nDoi)) return; ngCu = String(ctx.nDoi); const l = ctx.doi, g = l.filter((d) => ben(d.i) < 0).length || Math.ceil(l.length / 2); E.ben[0].innerHTML = l.slice(0, g).map(the).join(""); E.ben[1].innerHTML = l.slice(g).map(the).join(""); el.classList.toggle("d2", ctx.nDoi === 2); };
    const datThe = (tm, chu, p, lop = "") => { const e = $(`.tt-d[data-tm="${tm}"]`, el); if (!e) return; const c0 = $("[data-chu]", e); if (c0.innerHTML !== chu) c0.innerHTML = chu; $("u i", e).style.width = `${kep(p, 0, 1) * 100}%`; const k = `tt-d ${lop}`; if (e.className !== k) e.className = k; };
    const veAi = () => { const e = s && s.b === "danh" ? (ctx.gio() - s.t) / 1000 : 0, g = s ? so(s.b === "danh" && s.kq && e > lich(s).thang + 0.9 ? s.kq.gm : s.giu) : []; ctx.doi.forEach((d) => { const o = $(`.tt-d[data-tm="${d.i}"] [data-ai]`, el); if (!o) return; const h = g.map((x, i) => (x === d.i ? (i === 4 ? COT_ : COI) : "")).join(""); if (o._h !== h) { o._h = h; o.innerHTML = h; o.title = "Số ải đang giữ"; } }); };
    // Vòng giữa: số giây còn lại, hết đếm thì hiện ngôi sao trống đồng
    const tam = (h, so_, a, p = 0) => { if (E.h.textContent !== h) E.h.textContent = h; if (E.a.textContent !== a) E.a.textContent = a; const k = so_ == null ? "sao" : String(so_); if (E.so._k !== k) { E.so._k = k; E.so.innerHTML = so_ == null ? SAO : k; E.so.className = so_ != null && so_ <= 5 ? "gap" : ""; } E.v.style.strokeDashoffset = String(100 - kep(p, 0, 1) * 100); };
    const hienSuc = (n) => { const k = s.kq; if (!k) return; const q = so(k.sq), t = so(k.st), h = so(k.sn); ctx.doi.forEach((d) => { const a = q[d.i] + (n > 1 ? t[d.i] : 0) + (n > 2 ? h[d.i] : 0); datThe(d.i, String(n > 3 ? so(k.s)[d.i] : a), a / 100, n > 3 ? (k.w === d.i ? "nhat" : "mo") : ""); }); E.giua.className = `tt-giua nac ${n > 3 ? "an" : ""}`; if (n < 4) E.giua.innerHTML = `<p>${["Quân", "Thế trận", "Nhịp trống"].map((x, i) => `<b class="${i < n ? "on" : ""}">${x}</b>`).join("")}</p>`; if (n === 4) baoThang(); };
    const baoThang = () => { const k = s.kq, w = k.w; if (w < 0) return tin("Chưa đội nào ra trận", "Hiệp sau cả đội cùng trả lời nhé"); const cu = so(s.giu)[s.a], T0 = THE[TIN[so(s.tin)[w]][0]]; tin(`Đội ${San.DOI[w].ten} ${cu === w ? "giữ vững" : "chiếm"} ${AI[s.a]}`, so(k.st)[w] === 20 ? `Đọc đúng thế trận: ${T0.vi}` : `Giữ nhịp trống ${so(k.nh)[w]}%`, San.DOI[w]); };
    const tin = (a, b, d) => { E.tin.hidden = !a; if (!a) return; E.tin.style.setProperty("--s", d ? d.s : "#ffe3a0"); E.tin.innerHTML = `<b>${a}</b>${b ? `<span>${b}</span>` : ""}`; };

    /* --- Khung chính của từng bước --- */
    let cauCu = "", lenhCu = "";
    const cauHoi = (xem) => {
      const k = `${s.h}|${s.b}|${xem}`;
      if (cauCu === k && !xem) return;
      const Q0 = tinhQuan(ctx, s), n = Q0.reduce((a, x) => a + x.n, 0), d = Q0.reduce((a, x) => a + x.dung, 0);
      if (s.i < 0) {
        E.giua.className = "tt-giua rieng"; E.giua.innerHTML = `<section class="tt-khung"><h1>${s.c ? "Hiệp cuối" : "Câu của em quay lại"}</h1><p>${xem ? `<b>${d} / ${n}</b> bạn gỡ được câu của mình` : s.c ? "Ải Trung tính bằng hai ải. Mỗi bạn nhận lại một câu mình từng sai." : "Mỗi bạn nhận lại một câu mình từng sai."}</p></section>`;
      } else {
        const q = ctx.cau(s.i), key = xem ? ctx.khoa(s.i) : null; if (!q) return;
        const l = ctx.nguoi.map((x) => u.get(ctx.D, `ans/${x.uid}/1/${s.i}`)).filter((a) => a && a.v !== ""), dem = xem ? San.Cau.dem(q, l.map((a) => a.v)) : null, cl = San.cauChoi(ctx).length;
        E.giua.className = `tt-giua cau ${xem ? "xem" : ""}`;
        E.giua.innerHTML = `<section class="tt-khung">${San.Cau.bang(q, { nhan: `Câu ${s.h + 1 - (s.h >= Math.ceil(cl / 2) + 1 && cl >= 8 ? 1 : 0)}`, key, dem, tong: l.length })}${xem ? giaiThich(q, key, Q0, n, d) : ""}</section>`;
        coChu(E.giua);
      }
      cauCu = k;
    };
    // Câu dài: thu nhỏ dần cho vừa khung thay vì tràn màn
    const coChu = (e) => { let z = 1; e.style.setProperty("--z", 1); while (e.firstElementChild.offsetHeight > e.clientHeight + 2 && z > 0.6) e.style.setProperty("--z", (z -= 0.04).toFixed(2)); };
    const giaiThich = (q, key, Q0, n, d) => { const cs = Q0.reduce((a, x) => a + x.chacSai, 0), e = key && A.plain(key.e) && ctx.cfg.exp !== false ? A.clean(key.e) : ""; return `<div class="sn-giai ${e ? "" : "tr"}"><div class="ty"><b>${A.ks(q.type) ? n : `${d}<small>/${n}</small>`}</b><span>${A.ks(q.type) ? "bạn nêu ý kiến" : "bạn đúng"}</span></div>${e || cs ? `<div>${e ? `<p>${e}</p>` : ""}${cs ? `<p class="cs">${cs} bạn chắc chắn mà sai</p>` : ""}</div>` : ""}</div>`; };
    const lenh = (e, L) => {
      const con = Math.max(0, Math.ceil(L.lenh - e)), lock = e > L.lenh, k = `${s.h}|${lock}`;
      if (lenhCu !== k) { lenhCu = k; E.giua.className = `tt-giua lenh ${lock ? "an" : ""}`; if (!lock) E.giua.innerHTML = `<section class="tt-khung"><h2>Đọc tin trinh sát, chọn cách đánh</h2><div class="tt-ba">${LENH.map((l, i) => `<div>${hinh(i)}<b>${l[0]}</b><span>${l[1]}</span></div>`).join("")}</div></section>`; }
      tam(tenHiep(), lock ? null : con, AI[s.a], lock ? 0 : (L.lenh - e) / L.lenh);
      if (!lock && con <= 3 && con > 0) mot(`${s.h}|l${con}`, () => T.go(null, 0, 0.6));
    };
    const demNguoc = (e, L) => { const b = Math.ceil((L.danh - e) / L.p), k = b > 0 && b <= 4 ? String(b) : ""; if (E.giua.dataset.d === k) return; E.giua.dataset.d = k; E.giua.className = "tt-giua trong"; E.giua.innerHTML = k ? `<div class="tt-dem">${k}</div>` : ""; if (k) vongTam.push({ t: 0 }); };
    const tenHiep = () => (s.c ? "Hiệp cuối" : `Hiệp ${s.h + 1} / ${s.N}`);
    const capNhat = () => {
      s = ctx.san; veThe(); veAi();
      if (!s) { tam("Trống Trận", null, "Sắp vào trận"); tin(""); E.giua.innerHTML = ""; ctx.doi.forEach((d) => datThe(d.i, `${d.nguoi.length} bạn`, 0)); if (S && !giai) S.lamNen(); return; }
      const g = giaiCua(s), nk = `${s.a}|${g}`;
      if (buocCu !== nk) { buocCu = nk; giai = g; Object.keys(SP).forEach((k) => k !== "lauV" && delete SP[k]); if (S) S.lamNen(); }
      if (hiepCu !== s.h) { hiepCu = s.h; mocAm = {}; Q = []; R = []; cauCu = lenhCu = ""; S && S.nhin(1); S && s.b !== "ket" && datRom(); }
      nhip();
    };
    // Phần đổi theo giờ (gọi mỗi 150 ms)
    const nhip = () => {
      s = ctx.san; if (!s || !S) return;
      const gio = ctx.gio(), e = (gio - s.t) / 1000;
      el.classList.toggle("nghi", ctx.meta.status === "pause"); veAi();
      if (s.b === "ket") return ket();
      if (s.b === "hoi") {
        if (e < 0) { mot(`${s.h}|mo`, () => { E.giua.className = "tt-giua mo"; const gi = so(s.giu)[s.a]; E.giua.innerHTML = `<div class="tt-mo"><h1>${s.c ? "Ải Trung mở cổng" : AI[s.a]}</h1><p>${s.c ? "Trận cuối, tính bằng hai ải" : gi < 0 ? "Chưa đội nào giữ" : `Đội ${San.DOI[gi].ten} đang giữ`}</p></div>`; tin(""); tam(tenHiep(), null, ""); T.chieng(0.35); T.vut(0.25); S.nhin(1.16, 0.5, 0.52, 2.4); setTimeout(() => S.nhin(1, 0.5, 0.5, 2), 1700); }); ctx.doi.forEach((d) => datThe(d.i, `${San.so(Math.max(0, so(s.cong)[d.i] || 0))}<small>công</small>`, 0)); return; }
        cauHoi(false);
        const tong = s.d + (Number((ctx.state.more || {})[s.i]) || 0), con = tong - e, Q0 = tinhQuan(ctx, s); tam(tenHiep(), Math.max(0, Math.ceil(con)), AI[s.a], con / tong);
        if (con <= 5 && con > 0) mot(`${s.h}|gap${Math.ceil(con)}`, () => T.go(null, 0, 0.5));
        ctx.doi.forEach((d) => datThe(d.i, `${Q0[d.i].tl}<small>/${Q0[d.i].n}</small>`, Q0[d.i].n ? Q0[d.i].tl / Q0[d.i].n : 0, Q0[d.i].n && Q0[d.i].tl >= Q0[d.i].n ? "du" : ""));
      } else if (s.b === "xem") {
        mot(`${s.h}|xem`, () => { cauHoi(true); T.dungCau(); }); tam(tenHiep(), null, AI[s.a]);
        const qn = String(s.qn || "").split(","); ctx.doi.forEach((d) => { const [q, , n] = (qn[d.i] || "0/0/0").split("/").map(Number); datThe(d.i, `+${q}<small>quân</small>`, n ? q / (3 * n) : 0); });
      } else if (s.b === "danh") {
        const L = lich(s);
        if (e < L.trong) {
          mot(`${s.h}|lenh`, () => { goiQuan(); T.trongXa(0.8); });
          lenh(e, L);
          const ph = u.get(ctx.D, `san/ph/${s.h}`) || {}, Q0 = ctx.doi.map((d) => coMat(ctx, s, d.i).length); ctx.doi.forEach((d) => { const k = Object.keys(ph[d.i] || {}).length; datThe(d.i, `${k}<small>/${Q0[d.i]}</small>`, Q0[d.i] ? k / Q0[d.i] : 0, Q0[d.i] && k >= Q0[d.i] ? "du" : ""); });
        } else if (e < L.tran) {
          tam(tenHiep(), null, AI[s.a]); demNguoc(e, L);
          ctx.doi.forEach((d) => { const co_ = Object.keys((u.get(ctx.D, `san/nh/${s.h}`) || {})[d.i] || {}).length, p = co_ ? vung(d.i) : 0; datThe(d.i, co_ ? `${Math.round(p * 100)}<small>% nhịp</small>` : "", p); });
        } else { tam(tenHiep(), null, AI[s.a]); mot(`${s.h}|dx`, () => { E.giua.className = "tt-giua"; E.giua.innerHTML = ""; ctx.doi.forEach((d) => datThe(d.i, "", 0)); }); }
      }
    };

    /* --- Kết trận --- */
    // Đội thắng đứng trước thành lúc rạng đông: hàng đầu năm bạn, cờ đội dựng ở giữa, hai luồng đèn bắt chéo
    const veKet = (x, t, dt, G, B) => {
      const w = xepHang(s, ctx.nDoi)[0], d = San.DOI[w.i], l = (ctx.doi[w.i] || { nguoi: [] }).nguoi, W = S.VW, cx = W * 0.31, P = xepAi()[0], y1 = P.y - P.w * 0.78;
      Z.den(x, cx, 250, 560, B.vien, 0.24 + 0.05 * Math.sin(t)); Z.veTia(x, cx, 250, 1100, t, G.tia, 0.72); khoi.ve(x, dt, t, W, G.khoi, 0.2);
      c.can(x, P.x, P.y - P.w * 0.58, y1, 7); c.co(x, P.x, y1 + 5, 150, 100, t + 2, d.m, { hieu: d.id, vien: "#F0C873" });
      [-1, 1].forEach((h) => Z.non(x, cx + h * W * 0.3, 940, cx - h * (120 + Math.sin(t * 0.5) * 60), 330, 250, h < 0 ? d.s : "#FFF0C8", 0.42));
      const H = [[5, 846, 340, 172], [5, 756, 262, 146], [4, 702, 204, 128]], dat = []; let i = 0;
      H.forEach(([n, y, cao, gian], h) => { const m = Math.min(n, l.length - i); for (let j = 0; j < m; j++) dat.push({ p: l[i + j], x: cx + (j - (m - 1) / 2) * gian, y: y - (j % 2) * 10, cao, i: i + j }); i += Math.max(0, m); if (h === 1) dat.push({ co: 1, y: 757 }); });
      dat.sort((a, b) => a.y - b.y).forEach((q) => {
        if (q.co) { c.can(x, cx + 96, 846, 318, 9); c.co(x, cx + 96, 326, 236, 156, t, d.m, { hieu: d.id, vien: "#F0C873", dv: -1 }); quetCo(x, t, cx + 96 - 236, 326, 236, 1); return; }
        const nh = it ? 0 : Math.abs(Math.sin(t * 5.4 + q.i * 1.3)) * 20; Z.bong(x, q.x, q.y, q.cao * 0.19, 40, ((q.x - cx) / W) * 1.8, 0.6);
        v.datNv(x, v.nv(q.p.av || L360.TH.rand("k" + q.i), { tt: q.i % 3 === 1 ? "vui" : "reo", pha: 0.3, co: q.cao > 300 ? 300 : 220, mau: d.m, sang: giai }), q.x, q.y - nh, q.cao, { mau: d.m, lat: q.x > cx + 10 });
      });
      hat.ve(x, dt); bui.ve(x, dt, t, W * 0.64, 800, G.bui, 0.6); veLau(x, t, true);
    };
    let ketRoi = "";
    const ket = () => {
      const k = `${s.t}`; if (ketRoi === k) return; ketRoi = k;
      const H = xepHang(s, ctx.nDoi), w = H[0], d = San.DOI[w.i], KQ = tinh(ctx);
      tin(""); el.classList.add("ket"); R = [];
      E.giua.className = "tt-giua kq";
      E.giua.innerHTML = `<section class="tt-khung tt-kq" style="--s:${d.s}"><h1>Đội ${d.ten}<br>thắng trận</h1><ol>${H.map((h, i) => `<li style="--c:${San.DOI[h.i].m};--s:${San.DOI[h.i].s}"><b>${i + 1}</b>${San.hieu(h.i)}<span>${San.DOI[h.i].ten}</span><i>${so(s.giu).map((x, j) => (x === h.i ? (j === 4 ? COT_ : COI) : "")).join("")}</i><em>${San.so(h.cong)}<small> công</small></em></li>`).join("")}</ol>${KQ.giai.length ? `<dl>${KQ.giai.slice(0, 3).map((g) => `<div><dt>${g.ten}</dt><dd>${u.esc(g.nguoi)}${g.chu ? `<small>${g.chu}</small>` : ""}</dd></div>`).join("")}</dl>` : ""}${KQ.kho.length ? `<h2>Cả lớp cần xem lại</h2>${KQ.kho.map((x) => `<p><b>${x.pt}%</b><span>Câu ${x.i + 1}. ${u.esc(cat(A.plain((ctx.cau(x.i) || {}).q || ""), 84))}${x.chacSai ? `<small>${x.chacSai} bạn chắc chắn mà sai</small>` : ""}</span></p>`).join("")}` : ""}</section>`;
      T.thang(); L360.AN && L360.AN.khuc && L360.AN.khuc("vinhdanh");
      Q = []; const W = S.VW, kh = E.giua.firstElementChild, cao = E.giua.clientHeight; if (kh.offsetHeight > cao) kh.style.zoom = (cao / kh.offsetHeight).toFixed(3);
      S.nhin(1); S.lamNen();
      let n = 0; const iv = setInterval(() => { if (n++ > 30 || !el.isConnected || ketRoi !== k) return clearInterval(iv); if (!it) hat.ban(Math.random() * W * 0.62, 40, 7, { c: [d.m, d.s, "#F4C95D", "#FFE9B8"], v: 190, n: 150, r: 7.5, s: 4.2, l: "giay" }); }, 260);
    };
    S = v.canh(el, { cao: 900, veNen, ve, doi: () => { Object.keys(SP).forEach((k) => delete SP[k]); } });
    const doU = () => { const r = el.getBoundingClientRect(); el.style.setProperty("--u", Math.min(r.width / 1600, r.height / 900).toFixed(4)); };
    doU(); const ro = new ResizeObserver(doU); ro.observe(el);
    datRom();
    L360.AN && L360.AN.phat && L360.AN.phat("trongtran", { to: 0.5 });
    const h = setInterval(nhip, 150);
    return { capNhat, huy() { clearInterval(h); ro.disconnect(); S.huy(); L360.AN && L360.AN.diu && L360.AN.diu(false); el.innerHTML = ""; el.classList.remove("ket", "nghi", "d2"); }, S };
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
