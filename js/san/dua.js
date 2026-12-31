/* 360° Arena – Sân chơi: ĐUA THUYỀN RỒNG. Hai tới sáu đội, mỗi đội một thuyền trên sông.
   Mỗi câu hỏi là một chặng: CÂU HỎI (cả lớp cùng trả lời) rồi CHÈO (cả đội chạm máy năm giây). Chặng cuối tính gấp đôi, thuyền nào đi xa nhất về nhất.
   Một chặng tối đa 100 sải: câu trả lời đúng 70, sức chèo 30, đều chia theo số bạn trong đội nên đội đông, đội ít như nhau.
   Người dẫn (máy giáo viên) ghi state/san; mọi máy tự chạy theo giờ máy chủ nên trễ mạng không làm lệch.
   Cách vẽ ở js/san/dua.ve.js, máy học sinh ở js/san/dua.may.js. */
(function () {
  const L360 = window.L360, u = L360.u, San = L360.San, A = L360.Arena, { kep, muot } = San, $ = (s, e) => u.$(s, e);
  const DU = 30, LON = 2; // số nhịp chèo coi là đủ sức; hệ số của chặng cuối
  /* Lịch của cảnh chèo, giây kể từ s.t: đếm ngược → chèo → chốt số → biết ai về nhất */
  const lich = (s) => ({ dem: 0.2, cheo: 2, het: 7, chot: 8.1, thang: 8.7, xong: s.c ? 13 : 11.9 });
  const so = (v) => String(v == null ? "" : v).split(",").map((x) => (x === "" ? 0 : Number(x) || 0));

  /* ================= LUẬT: tính ở máy giáo viên ================= */
  const traLoi = (ctx, s, uid) => { const a = u.get(ctx.D, `ans/${uid}/1/${s.i}`), q = ctx.cau(s.i); if (!a) return { tl: false }; const ks = q && A.ks(q.type); return { tl: true, ks, v: a.v, r: a.v === "" ? 0 : ks ? 1 : San.cham(ctx, s.i, a.v) || 0 }; };
  const doiCau = (ctx, s) => ctx.doi.map((d) => { const l = d.nguoi.map((x) => ({ x, t: traLoi(ctx, s, x.uid) })).filter((y) => y.x.on || y.t.tl); return { l, n: l.length, tl: l.filter((y) => y.t.tl).length, dung: l.filter((y) => y.t.r === 1).length, r: l.reduce((a, y) => a + (y.t.r || 0), 0) }; });
  const nhipCua = (ctx, h, d) => { const N = (u.get(ctx.D, `san/nh/${h}`) || {})[d.i] || {}; return d.nguoi.map((x) => [x, N[x.uid] == null ? null : Number(String(N[x.uid]).split(",").pop()) || 0]); };
  const sucCheo = (l, n) => (n ? l.reduce((a, [, v]) => a + Math.min(1, (v || 0) / DU), 0) / n : 0); // 0…1
  const tinhChang = (ctx, s) => {
    const l = doiCau(ctx, s).map((d, i) => { const N = nhipCua(ctx, s.h, ctx.doi[i]), n = Math.max(d.n, N.filter((x) => x[1] != null).length); return { i, sq: n ? Math.round((70 * d.r) / n) : 0, sn: Math.round(30 * sucCheo(N, n)), nh: N.reduce((a, x) => a + (x[1] || 0), 0) }; });
    l.forEach((x) => (x.s = x.sq + x.sn));
    const x = l.slice().sort((a, b) => b.s - a.s || b.sq - a.sq || b.nh - a.nh);
    return { l, w: x.length > 1 && x[0].s > 0 && (x[0].s !== x[1].s || x[0].sq !== x[1].sq || x[0].nh !== x[1].nh) ? x[0].i : -1 };
  };
  const xepHang = (s, n) => { const c = so(s.cong); return Array.from({ length: n }, (_, i) => ({ i, cong: c[i] || 0 })).sort((a, b) => b.cong - a.cong || a.i - b.i); };

  const dan = (ctx, G) => {
    const kh = () => { const l = San.cauChoi(ctx); return l.map((i, k) => ({ i, c: l.length > 1 && k === l.length - 1 ? 1 : 0 })); };
    const mo = (h) => {
      const K = kh(), x = K[h], cu = ctx.san || {}, q = ctx.cau(x.i), t = Math.round(ctx.gio() + (h ? 500 : 1500)), s = { b: "hoi", h, N: K.length, i: x.i, t, d: (q && Number(q.time)) || Number(ctx.cfg.time) || 30, cong: cu.cong || ctx.doi.map(() => 0).join() };
      if (x.c) s.c = 1;
      return G.ghi({ "state/san": s, "state/i": x.i, [`state/open/${x.i}`]: 1, [`state/at/${x.i}`]: t });
    };
    const congBo = () => G.ghi({ "state/san/b": "xem", "state/san/t": Math.round(ctx.gio()), [`state/open/${ctx.san.i}`]: 2 });
    const raCheo = () => G.ghi({ "state/san/b": "cheo", "state/san/t": Math.round(ctx.gio() + 700), "state/san/g": null });
    const chot = () => { const s = ctx.san, r = tinhChang(ctx, s), c = so(s.cong), k = s.c ? LON : 1, m = (f) => r.l.map(f).join(), kq = { w: r.w, s: m((x) => x.s), sq: m((x) => x.sq), sn: m((x) => x.sn), nh: m((x) => x.nh), cm: m((x) => (c[x.i] || 0) + x.s * k) }; return G.ghi({ "state/san/kq": kq, [`san/kq/${s.h}`]: kq }); };
    const tiep = () => { const s = ctx.san, k = s.kq || {}; Object.assign(s, { cong: k.cm || s.cong }); if (s.h + 1 >= s.N) return G.ghi({ "state/san": { b: "ket", h: s.h, N: s.N, t: Math.round(ctx.gio()), cong: s.cong }, "meta/status": "end", "state/auto": null }); return mo(s.h + 1); };
    const doc = (s) => { const k = ctx.khoa(s.i); return Math.min(20, 6 + A.plain((k && k.e) || "").length / 24); }; // giây để đọc lời giải
    let du = 0;
    const con = (gio) => { const s = ctx.san, e = (gio - s.t) / 1000; return s.b === "hoi" ? s.d - e + (Number((ctx.state.more || {})[s.i]) || 0) : s.b === "xem" ? doc(s) - e : s.b === "cheo" ? lich(s).xong - e : 0; };
    return {
      mo: () => mo(0),
      nhip(gio) {
        const s = ctx.san, c = con(gio);
        if (s.b === "hoi") {
          if (gio < s.t + 1500) return void (du = 0);
          const l = ctx.nguoi.filter((x) => x.on), het = l.length && l.every((x) => traLoi(ctx, s, x.uid).tl);
          if (het) du = du || gio;
          if ((het && gio - du > 900) || c < -1.6) { du = 0; congBo(); }
        } else if (s.b === "xem") { if (!s.g && c <= 0) raCheo(); }
        else if (s.b === "cheo") { const e = (gio - s.t) / 1000; if (!s.kq && e > lich(s).chot) chot(); else if (s.kq && c <= 0) tiep(); }
      },
      viec(gio) {
        const s = ctx.san, c = Math.max(0, Math.ceil(con(gio)));
        if (s.b === "hoi") return { k: "xem", ten: "Công bố đáp án", con: c };
        if (s.b === "xem") return { k: "cheo", ten: "Chèo thuyền", con: s.g ? null : c, dung: !!s.g, giu: true };
        if (s.b === "cheo") return !s.kq || (gio - s.t) / 1000 < lich(s).thang ? { k: "", ten: "Đang chèo", off: true } : { k: "tiep", ten: s.h + 1 >= s.N ? "Vinh danh" : "Câu tiếp", con: c };
        return null;
      },
      lam(k) {
        const s = ctx.san;
        if (k === "xem" && s.b === "hoi") return congBo();
        if (k === "cheo" && s.b === "xem") return raCheo();
        if (k === "tiep" && s.b === "cheo" && s.kq) return tiep();
      },
      dung: (on) => ctx.san.b === "xem" && G.ghi({ "state/san/g": on ? 1 : null, ...(on ? {} : { "state/san/t": Math.round(ctx.gio() - 4000) }) }),
      doiGio: (ms) => ctx.san && ctx.san.t && G.ghi({ "state/san/t": Math.round(ctx.san.t + ms) })
    };
  };

  /* ================= MÀN CHIẾU =================
     Hàng đội luôn ở trên. Cảnh CÂU HỎI: khung câu hỏi, bốn phiến, dưới là các bạn từng đội sáng lên khi đã gửi. Cảnh CHÈO: mỗi thuyền một làn, không thuyền nào chạm làn khác.
     Thuyền dẫn đầu ở gần mép phải, các thuyền khác cách ra theo số sải đang kém; nước và bờ trôi ngược lại. */
  const chieu = (el, ctx, D) => {
    const v = San.V, Z = v.S, T = San.T, R = San.duaVe, it = San.it(), hat = v.hat(320), { Canh, TH, Sang } = L360;
    el.innerHTML = `<div class="tt-che"></div><main class="tt-hoi"></main><div class="dt-ben"></div><div class="dt-tr" hidden><h1></h1><p></p></div><div class="tt-vd" hidden></div>`;
    const E = { hoi: $(".tt-hoi", el), ben: $(".dt-ben", el), tr: $(".dt-tr", el), h1: $(".dt-tr h1", el), phu: $(".dt-tr p", el), vd: $(".tt-vd", el) }, H = San.hang(el, ctx, "Đội"), sanE = document.createElement("div");
    sanE.className = "sn-nen2"; el.insertBefore(sanE, el.firstChild); // sân trống đồng, chỉ hiện lúc vinh danh
    if (Canh) { const m = (Canh.get("sandau").mau || {}).phieu; if (m) { el.style.setProperty("--p1", m[0]); el.style.setProperty("--p2", m[1]); } }
    let S, SD = null, SG = null, nen = null, N = null, TH_ = [], TY = [], s = null, canh = "", hiepCu = -2, khungCu = "", benCu = "", mocAm = {}, cuon = 0, toc = 0, VAT = [], VD = null, ketRoi = "", dichX = null, nhipC = 0, sucT = [], XT = [];
    const px = (n) => (n * S.w) / S.VW, mot = (k, f) => { if (!mocAm[k]) { mocAm[k] = 1; f(); } }, viet = (e, h) => { if (e._h !== h) { e._h = h; e.innerHTML = h; } };
    const n = () => Math.max(1, ctx.nDoi);
    const dungThuyen = () => {
      if (!S || !S.VW) return;
      const k = Math.min(1.6, S.K), lan = (S.VH - R.NUOC - 26) / n(), sc = Math.min(1.36, lan / 160), dai = n() < 3 ? 560 : 440;
      N = { k, xa: R.nenXa(S.VW, k), nui: R.nui(Math.min(1.1, k)), bo: R.bo(Math.min(1.2, k)), lan, sc, dai };
      TH_ = Array.from({ length: n() }, (_, i) => R.dung(San.DOI[i], dai, Math.min(2.2, sc * k)));
    };
    // Tay chèo hiện trên thuyền: đủ chỗ thì cả đội; đội đông thì mỗi chặng một tốp khác
    const tay = (d) => { const l = d.nguoi.filter((x) => x.on), c = Math.floor((N.dai - 96) / 44), h = (s && s.h) || 0; return l.length <= c ? l : Array.from({ length: c }, (_, j) => l[(h * c + j) % l.length]); };

    const veDua = (x, t, dt) => {
      const e = (ctx.gio() - s.t) / 1000, L = lich(s), q = s.kq, c0 = so(s.cong), k = s.c ? LON : 1, W = S.VW, HH = S.VH, dang = e > L.cheo && e < L.het + 0.25;
      const Q0 = doiCau(ctx, s), P = Array.from({ length: n() }, (_, i) => {
        const d = Q0[i] || { n: 0, r: 0 }, Nn = ctx.doi[i] ? nhipCua(ctx, s.h, ctx.doi[i]) : [], suc = sucCheo(Nn, Math.max(1, d.n));
        sucT[i] = (sucT[i] || 0) + (suc - (sucT[i] || 0)) * Math.min(1, dt * 2.6);
        const sq = q ? so(q.sq)[i] : d.n ? (70 * d.r) / d.n : 0, sn = q ? so(q.sn)[i] : 30 * sucT[i];
        return (c0[i] || 0) + k * (sq * muot((e - L.cheo) / 3) + sn * (q ? muot(Math.max((e - L.cheo) / 5, (e - L.chot) / 0.8)) : 1) * (e > L.cheo ? 1 : 0));
      }), dau = Math.max(...P), cuoi = Math.min(...P);
      const boat = (N.dai + 252) * N.sc, X1 = W - 96 - (s.c ? 70 : 0), px1 = Math.min(7 * N.sc + 2, (X1 - boat - 40) / Math.max(1, dau - cuoi)); // một sải dài bao nhiêu điểm: thuyền cuối vẫn trọn trong khung
      const muonToc = dang ? 420 + 460 * Math.max(0, ...sucT) : e >= L.het ? 150 : 46; toc += (muonToc - toc) * Math.min(1, dt * 2.2); cuon += toc * dt;
      R.xa(x, N, cuon, W); R.nuoc(x, W, HH, cuon, t, kep((toc - 46) / 700, 0, 1));
      const xD = s.c && e > L.het - 1.2 ? X1 + 34 * N.sc + 900 * (1 - muot((e - L.het + 1.2) / (L.thang - L.het + 1.2))) : null; dichX = xD; if (xD != null) R.dich(x, xD, HH, t);
      nhipC += dt * (dang ? 1.5 + 0.9 * Math.max(0, ...sucT) : 0.42);
      if (dang) { const j = Math.floor(nhipC + 0.25); mot(`${s.h}|b${j}`, () => { T.trong(0.55); T.trongXa(0.3, T.gio() + 0.02); }); }
      P.forEach((p, i) => {
        const muon = X1 - (dau - p) * px1 - (N.dai / 2 + 124) * N.sc; XT[i] = XT[i] == null || it ? muon : XT[i] + (muon - XT[i]) * Math.min(1, dt * 3.2);
        const X = XT[i], nhap = Math.sin(t * 1.9 + i * 1.7) * 2.2, Y = R.NUOC + 14 + N.lan * (i + 1) - 32 * N.sc + nhap, d = San.DOI[i], q1 = TH_[i], l = ctx.doi[i] ? tay(ctx.doi[i]) : [], thang = q && e > L.thang ? q.w : -2, hun = dang ? kep((toc - 80) / 500, 0, 1) : 0;
        x.save(); x.translate(X, Y); x.scale(N.sc, N.sc); x.rotate(-0.012 * hun);
        x.fillStyle = "rgba(12,20,56,.42)"; x.beginPath(); x.ellipse(-6, 15, N.dai / 2 + 38, 11, 0, 0, 7); x.fill();
        // sóng rẽ hai bên mũi, vệt nước sau lái
        x.strokeStyle = "#E9F4FF"; x.lineCap = "round"; for (let j = 0; j < 7; j++) { const z = (t * (0.5 + hun * 1.7) + j / 7) % 1, w = N.dai / 2 - 10 - z * (N.dai + 170); x.globalAlpha = (0.12 + hun * 0.42) * (1 - z) * Math.min(1, z * 8); x.lineWidth = 3.4 - z * 2; x.beginPath(); x.moveTo(w, 16 + z * 9); x.quadraticCurveTo(w - 26, 21 + z * 10, w - 56 - hun * 34, 18 + z * 11); x.stroke(); } x.globalAlpha = 1;
        const c = l.length, buoc = c > 1 ? Math.min(58, (N.dai - 124) / (c - 1)) : 0, x0 = (-buoc * (c - 1)) / 2 - 6;
        l.forEach((y, j) => { const a = v.nv(v.gon(y.av), { khung: "ban", co: N.sc * S.K > 1.3 ? 160 : 120, tt: thang === i ? "reo" : thang >= 0 && q ? "thuong" : "vui", mau: d.m }), nga = Math.sin(nhipC * 6.283 + 0.6) * (dang ? 5 : 1.6), nh = thang === i && !it ? Math.abs(Math.sin(t * 6 + j)) * 7 : 0; if (a) x.drawImage(a, x0 + j * buoc - 28 + nga, -77 - nh, 56, (56 * a.height) / a.width); });
        x.drawImage(q1.c, -q1.ox, -q1.oy, q1.w, q1.h);
        l.forEach((y, j) => { const f = nhipC + j * 0.018, r = R.cheo(x, x0 + j * buoc + 10, -12, thang === i ? 0.75 : ((f % 1) + 1) % 1, 44, d.s); if (dang && r[2] && !it && Math.random() < dt * 9) hat.ban(X + r[0] * N.sc, Y + r[1] * N.sc, 2, { c: ["#FFFFFF", "#CFE6FF"], v: 150 * N.sc, g: -2.3, xoe: 1.1, n: 620, r: 3.4 * N.sc, s: 0.5, l: "cat" }); });
        x.restore();
        if (hun > 0.3 && !it && Math.random() < dt * 26) hat.ban(X + (N.dai / 2 + 26) * N.sc, Y + 6 * N.sc, 3, { c: ["#FFFFFF", "#DCEEFF", d.s], v: 260 * N.sc, g: -2.2, xoe: 1.3, n: 760, r: 4 * N.sc, s: 0.6, l: "cat" });
        VAT.push({ loai: "thuyền", ten: d.ten, x: X - (N.dai / 2 + 92) * N.sc, y: Y - 128 * N.sc, w: (N.dai + 200) * N.sc, h: 158 * N.sc, nhom: "t" + i });
      });
      hat.ve(x, dt);
      // Lời dẫn: 3, 2, 1, rồi ai về nhất
      const m = L.cheo - e;
      if (m > 0 && m < 1.8) { const so1 = Math.ceil(m / 0.6); viet(E.h1, String(so1)); viet(E.phu, "Chuẩn bị chèo"); E.tr.className = "dt-tr so"; mot(`${s.h}|d${so1}`, () => T.go(null, 0, 0.8)); }
      else if (m >= 1.8) { viet(E.h1, s.c ? "Chặng cuối, tính gấp đôi" : `Chặng ${s.h + 1}`); viet(E.phu, ""); E.tr.className = "dt-tr"; }
      else if (e < L.het + 0.3) { viet(E.h1, "Chèo!"); viet(E.phu, "Chạm máy thật nhanh"); E.tr.className = "dt-tr so"; mot(`${s.h}|di`, () => { T.chieng(0.5); T.ho(0.5); }); }
      else if (!q || e < L.thang) { E.tr.className = "dt-tr an"; }
      else mot(`${s.h}|kq`, () => {
        const w = q.w, X = w >= 0 ? XT[w] + (N.dai / 2) * N.sc : 0, Y = R.NUOC + N.lan * ((w < 0 ? 0 : w) + 0.7), H1 = xepHang({ cong: q.cm }, n())[0];
        viet(E.h1, w < 0 ? "Các thuyền ngang nhau" : s.c ? `${San.DOI[H1.i].ten} về đích đầu tiên` : `${San.DOI[w].ten} chèo khoẻ nhất chặng này`); viet(E.phu, w >= 0 && !s.c && H1.i !== w ? `${San.DOI[H1.i].ten} vẫn đang dẫn đầu` : ""); E.tr.className = "dt-tr kq";
        diem(q.cm, false, q); T.do(); w < 0 ? T.chieng(0.4) : T.thang();
        if (w >= 0 && SG && !it) { SG.no(px(X), px(Y), { mau: San.DOI[w].s, co: px(520), t: 760 }); SG.vong(px(X), px(Y), { mau: San.DOI[w].s, co: px(560), t: 800 }); SG.phao(S.w * 0.5, S.h * 0.99, { goc: -90, luc: 1.3 * px(1), so: s.c ? 130 : 70, xoe: 70, mau: [San.DOI[w].m, San.DOI[w].s, "#FFE08A", "#FFFFFF"] }); }
      });
    };
    const ve = (x, dt, t, st) => {
      S = st; s = ctx.san; VAT = []; Z.nhe = st.net < 0.99;
      if (!N) dungThuyen();
      if (!N || canh === "ket") return;
      if (canh === "dua" && s) return veDua(x, t, dt);
      cuon += 26 * dt; R.xa(x, N, cuon, S.VW); R.nuoc(x, S.VW, S.VH, cuon, t);
    };

    /* --- Hàng đội: số sải, đội dẫn đầu sáng lên --- */
    const diem = (cong, im, q) => {
      const c = so(cong), max = Math.max(1, ...c), dau = c.filter((x) => x === max).length === 1 && max > 1 ? c.indexOf(max) : -1;
      ctx.doi.forEach((d) => { const cs = q ? so(q.s)[d.i] : 0; H.dat(d.i, `${San.so(c[d.i] || 0)}<small> sải</small>`, (c[d.i] || 0) / max, dau === d.i ? "nhat" : ""); H.co(d.i, cs && !im ? `<b class="dt-c">+${cs * (s.c ? LON : 1)}</b>` : ""); });
    };

    /* --- Cảnh câu hỏi --- */
    const vua = () => { if (!E.hoi.firstElementChild || canh !== "hoi") return; const cao = () => [...E.hoi.children].reduce((a, e) => Math.max(a, e.offsetTop + e.offsetHeight), 0), max = E.hoi.clientHeight; let z = 1; E.hoi.style.setProperty("--z", 1); while (cao() > max + 2 && z > 0.5) E.hoi.style.setProperty("--z", (z -= 0.03).toFixed(2)); };
    const cauHoi = (xem) => {
      const Q0 = doiCau(ctx, s), nn = Q0.reduce((a, x) => a + x.n, 0), d = Q0.reduce((a, x) => a + x.dung, 0), k = `${s.h}|${xem}`;
      if (khungCu === k) return;
      khungCu = k;
      const q = ctx.cau(s.i), key = xem ? ctx.khoa(s.i) : null;
      if (!q) return void (khungCu = "");
      const l = ctx.nguoi.map((x) => u.get(ctx.D, `ans/${x.uid}/1/${s.i}`)).filter((a) => a && a.v !== "");
      E.hoi.innerHTML = San.Cau.bang(q, { nhan: s.c ? "Chặng cuối, tính gấp đôi" : `${s.h + 1} / ${s.N}`, key, dem: xem ? San.Cau.dem(q, l.map((a) => a.v)) : null, tong: l.length, dung: d, n: nn, cs: 0, giai: key && ctx.cfg.exp !== false && A.plain(key.e) ? A.clean(key.e) : "" });
      E.hoi.className = `tt-hoi ${xem ? "xem" : ""}`; vua(); u.$$("img", E.hoi).forEach((im) => im.complete || im.addEventListener("load", vua, { once: true }));
    };
    // Các bạn từng đội: đã gửi thì sáng; công bố rồi thì bạn đúng giữ sáng, viền xanh
    const veBen = (xem) => {
      const Q0 = doiCau(ctx, s), k = JSON.stringify([s.h, xem, Q0.map((q) => q.l.map((y) => [y.x.uid, y.x.av, y.t.tl ? 1 : 0, xem ? y.t.r : 0]))]);
      if (benCu === k) return;
      benCu = k;
      E.ben.dataset.n = n(); E.ben.dataset.dong = Math.max(0, ...Q0.map((q) => q.n)) > (n() > 4 ? 8 : n() > 2 ? 14 : 20) ? 1 : 0;
      Q0.forEach((q, i) => {
        let e = E.ben.children[i]; if (!e) { e = document.createElement("section"); e.innerHTML = "<p></p><div></div>"; e.style.setProperty("--c", San.DOI[i].m); e.style.setProperty("--s", San.DOI[i].s); E.ben.appendChild(e); }
        const [p, g] = e.children, con = new Map([...g.children].map((x) => [x.dataset.k, x]));
        viet(p, xem ? `<b>${q.dung}<small>/${q.n}</small></b> đúng` : `<b>${q.tl}<small>/${q.n}</small></b> đã trả lời`);
        q.l.forEach((y) => { let x = con.get(y.x.uid); if (!x) { x = document.createElement("span"); x.dataset.k = y.x.uid; g.appendChild(x); } con.delete(y.x.uid); if (x._av !== y.x.av) { x._av = y.x.av; x.innerHTML = `<img src="${TH.anh(y.x.av, { khung: "dau", co: 96, mau2: San.DOI[i].m })}" alt="">`; } x.title = y.x.ten; x.className = xem ? (y.t.r === 1 ? "co d" : "") : y.t.tl ? "co" : ""; });
        con.forEach((x) => x.remove());
      });
      while (E.ben.children.length > Q0.length) E.ben.lastChild.remove();
    };
    const datCanh = (k) => {
      if (canh === k) return;
      canh = k; el.dataset.canh = k; E.hoi.hidden = E.ben.hidden = k !== "hoi"; E.tr.hidden = k !== "dua"; E.vd.hidden = k !== "ket"; H.an(k === "ket");
      if (k !== "hoi") khungCu = benCu = "";
      if (k === "dua") { XT = []; sucT = []; viet(E.h1, ""); viet(E.phu, ""); ctx.doi.forEach((d) => H.co(d.i, "")); }
      if (k === "ket" && Canh && !nen) nen = Canh.dung(sanE, "sandau", { vai: "chieu" });
      sanE.classList.toggle("hien", k === "ket");
      if (S && S.ngung) S.ngung(k === "ket");
    };

    const capNhat = () => {
      s = ctx.san; H.dung();
      if (!S) return;
      if (!s) { diem(ctx.doi.map(() => 0).join(), true); datCanh("cho"); return; }
      if (hiepCu !== s.h) { hiepCu = s.h; mocAm = {}; khungCu = benCu = ""; if (N && TH_.length !== n()) dungThuyen(); }
      nhip();
    };
    const nhip = () => {
      s = ctx.san; if (!s || !S) return;
      const e = (ctx.gio() - s.t) / 1000;
      el.classList.toggle("nghi", ctx.meta.status === "pause");
      if (s.b === "ket") return ket();
      if (s.b === "hoi" || s.b === "xem") {
        const xem = s.b === "xem", moi = canh !== "hoi"; datCanh("hoi");
        if (moi || H._h !== s.h) { H._h = s.h; diem(s.cong, true); }
        if (xem) mot(`${s.h}|xem`, () => T.dungCau()); else mot(`${s.h}|mo`, () => { T.chieng(0.3); T.vut(0.2); });
        cauHoi(xem); veBen(xem);
        if (!xem) { const tong = s.d + (Number((ctx.state.more || {})[s.i]) || 0), c = Math.max(0, Math.ceil(Math.min(tong, tong - e))); H.gio(c, "", c <= 5); if (c <= 5 && c > 0) mot(`${s.h}|g${c}`, () => T.go(null, 0, 0.5)); } else H.gio("");
      } else if (s.b === "cheo") { if (canh !== "dua") { diem(s.cong, true); datCanh("dua"); } const L = lich(s), c = Math.ceil(L.het - e); H.gio(e > L.cheo && c > 0 && c <= 5 ? c : "", "", c <= 2); }
    };

    /* --- Vinh danh --- */
    const ket = () => {
      const k = `${s.t}`; if (ketRoi === k) return;
      ketRoi = k; datCanh("ket"); H.gio("");
      const X = xepHang(s, n()), hoa = X.length > 1 && X[0].cong === X[1].cong, w = X[0].i, d = San.DOI[w], KQ = tinh(ctx), o = (x) => KQ.hs[x.uid] || {}, l = (hoa ? ctx.nguoi : (ctx.doi[w] || { nguoi: [] }).nguoi).slice().sort((a, b) => (o(b).sao || 0) - (o(a).sao || 0)).slice(0, 3);
      VD && VD.huy();
      VD = v.vinhDanh(el, E.vd, { h1: hoa ? "Hai thuyền cùng về đích" : `Thuyền ${d.ten} về nhất`, ts: X.map((h, j) => ({ i: h.i, ten: San.DOI[h.i].ten, chu: `${San.so(h.cong)} sải`, mo: j > 0 && n() > 3 })), ds: l.map((p) => ({ av: p.av, ten: p.ten, chu: `${o(p).dung || 0} câu đúng, ${San.so(o(p).cheo || 0)} nhịp chèo` })), mau: [d.m, d.s], SD, SG, S, con: () => ketRoi === k && el.isConnected });
    };

    S = v.canh(el, { cao: 900, ve, trong: true, doi: (st) => { S = st; N = null; } });
    el.insertBefore(S.hop, $(".tt-che", el));
    if (Sang) { const g = document.createElement("div"); g.className = "sn-sau"; el.insertBefore(g, $(".tt-che", el).nextSibling); SD = Sang.lop(g); SG = Sang.lop(el, { z: 4 }); }
    const doU = () => { const r = el.getBoundingClientRect(); if (r.width < 10) return; el.style.setProperty("--u", Math.min(r.width / 1600, r.height / 825).toFixed(4)); el.style.setProperty("--v", `${(r.height / 900).toFixed(4)}px`); el.style.setProperty("--dx", `${((r.height / 900) * 424 * Math.min(1, (r.width / r.height) * 0.6)).toFixed(1)}px`); vua(); };
    doU();
    const ro = new ResizeObserver(doU); ro.observe(el);
    window.__vat = () => (canh === "dua" ? VAT : []).map((o) => { const k = S.w / S.VW, r = el.getBoundingClientRect(); return { loai: o.loai, ten: o.ten, nhom: o.nhom, x: r.left + o.x * k, y: r.top + o.y * k, w: o.w * k, h: o.h * k }; });
    L360.AN && L360.AN.phat && L360.AN.phat("dua", { to: 0.5, moc: ctx.meta.at, gio: ctx.gio });
    const h = setInterval(nhip, 120);
    return { capNhat, huy() { clearInterval(h); ro.disconnect(); VD && VD.huy(); SG && SG.huy(); SD && SD.huy(); S.huy(); nen && nen.huy && nen.huy(); window.__vat = null; el.innerHTML = ""; el.classList.remove("nghi"); delete el.dataset.canh; }, S };
  };

  /* ================= TỔNG KẾT ================= */
  const tinh = (ctx) => {
    const D = ctx.D || {}, nq = ctx.meta.n || 0, kq = u.get(D, "san/kq") || {}, hs = {}, cau = [], l = ctx.nguoi;
    for (let i = 0; i < nq; i++) { const c = { i, dung: 0, lam: 0, chacSai: 0 }; l.forEach((x) => { const a = u.get(D, `ans/${x.uid}/1/${i}`), r = a ? San.cham(ctx, i, a.v) : null; if (r == null) return; c.lam++; if (r === 1) c.dung++; }); c.pt = c.lam ? Math.round((c.dung / c.lam) * 100) : null; cau.push(c); }
    l.forEach((x) => {
      const o = { dung: 0, lam: 0, chacSai: 0, go: 0, cheo: 0 };
      u.entries(u.get(D, `ans/${x.uid}/1`) || {}).forEach(([i, a]) => { const r = San.cham(ctx, Number(i), a.v); if (r == null) return; o.lam++; if (r === 1) o.dung++; });
      u.entries(kq).forEach(([h]) => { const t = u.get(D, `san/nh/${h}/${x.tm}/${x.uid}`); if (t) o.cheo += Number(String(t).split(",").pop()) || 0; });
      o.sao = o.dung * 100 + o.cheo / 10; hs[x.uid] = o;
    });
    const giai = [], da = new Set(), them = (ten, f, chu, min) => { const m = l.filter((x) => !da.has(x.uid)).map((x) => [f(hs[x.uid]), x]).filter((y) => y[0] >= min).sort((a, b) => b[0] - a[0])[0]; if (m) (da.add(m[1].uid), giai.push({ ten, uid: m[1].uid, nguoi: m[1].ten, chu: chu(m[0]) })); };
    them("Đúng nhiều nhất", (o) => o.dung, (x) => `${x} câu`, 1); them("Tay chèo khoẻ nhất", (o) => o.cheo, (x) => `${San.so(x)} nhịp`, 20);
    const kho = cau.filter((c) => c.lam && c.pt < 75).sort((a, b) => a.pt - b.pt).slice(0, 2);
    return { doi: xepHang(ctx.san || {}, ctx.nDoi).map((h) => ({ i: h.i, ten: `Đội ${San.DOI[h.i].ten}`, mau: San.DOI[h.i].m, diem: h.cong })), cau, hs, giai, kho };
  };

  San.dua = { ten: "Đua thuyền rồng", mo: San.get("dua").mo, luat: San.get("dua").luat, can: { doi: [2, 6], nhip: "gv" }, dan, chieu, may: (el, ctx) => San.duaMay(el, ctx), tinh, _: { lich, so, xepHang, DU, doiCau, tinhChang, traLoi } };
})();
