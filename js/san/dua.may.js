/* 360° Arena – Sân chơi: ĐUA THUYỀN RỒNG, máy học sinh. Câu hỏi dùng js/san/may.js; ở đây có cảnh chèo: chạm vào đâu cũng được, mỗi lần chạm là một nhịp chèo. */
(function () {
  const L360 = window.L360, u = L360.u, San = L360.San, { kep } = San, $ = (s, e) => u.$(s, e);
  San.duaMay = (el, ctx) => {
    const { lich, so, xepHang, DU } = San.dua._, HS = L360.HS, v = San.V, Z = v.S, R = San.duaVe, T = San.T, uid = ctx.uid, LN = {};
    const tm = () => ctx.me.tm, doi = () => San.DOI[tm()] || San.DOI[0];
    let N = null; // { h, dem: số nhịp, gui: các lần đã gửi }
    const K = San.mayChung(el, ctx, {
      cho: () => ({ de: tm() == null ? "Đang chia đội" : `Em ở thuyền ${doi().ten}`, chu: "Em nhìn lên màn chiếu, cuộc đua sắp bắt đầu." }),
      daGui: () => "Xong câu này, cả đội cùng chèo",
      loi: ({ a, r, ks }) => ({ phu: !a ? "" : ks || r === 1 ? "Thuyền em có thêm sức" : "Lát nữa em chèo bù nhé" }),
      canh: () => cheo(),
      nhip(s, e) { if (s.b !== "cheo") return; gui(s, e); const L = lich(s); if (s.kq && e > L.thang && K.M && K.M.cheo && !K.M.kq) { K.M.kq = 1; ketChang(s); } },
      ket: (s) => ket(s)
    });

    /* ---------- Cảnh chèo ---------- */
    const cheo = () => {
      const s = K.s, L = lich(s), d = doi();
      if (K.e() > L.het + 0.4) { const M = K.the({ de: "Cả đội vừa chèo xong", chu: "Em chờ kết quả chặng này nhé." }, "vui"); M.cheo = 1; M.bao = () => {}; return; }
      if (!N || N.h !== s.h) N = { h: s.h, dem: 0, gui: [] };
      const m = K.man("man-hoi play tt-go", `<div class="tt-san" role="button" tabindex="0" aria-label="Chèo"></div><p class="dt-loi"></p>`, "vui"), o = $(".tt-san", m.goc), loi = $(".dt-loi", m.goc), hat = v.hat(160);
      m.cheo = 1;
      let thuyen = null, cuK = 0, cuon = 0, toc = 40, pha = 0.25, dich = 0.25, sang = 0, chu = [], nay = 0;
      const ve = (x, dt, t, st) => {
        const s1 = K.s; if (!s1 || s1.b !== "cheo") return;
        const e = K.e(), W = st.VW, H = st.VH, NUOC = H * 0.4, k = kep(W / 430, 1.35, 2.5), X = W / 2, Y = NUOC + (H - NUOC) * 0.46, dang = e > L.cheo && e < L.het;
        if (!thuyen || Math.abs(cuK - st.K * k) > 0.01) { cuK = st.K * k; thuyen = R.dung(d, 520, Math.min(3, cuK)); }
        toc += ((dang ? 120 : 40) - toc) * Math.min(1, dt * 1.6); cuon += toc * dt; sang = Math.max(0, sang - dt * 4); nay = Math.max(0, nay - dt * 5);
        // trời, nước
        x.fillStyle = v.C.lg(x, 0, 0, 0, NUOC, [[0, "#2B3278"], [0.45, "#8A5698"], [0.8, "#E88672"], [1, "#FFD39A"]]); x.fillRect(0, 0, W, NUOC + 1);
        Z.den(x, W * 0.85, NUOC * 0.74, 190, "#FFE1A8", 0.5); x.fillStyle = "#FFF6DE"; x.beginPath(); x.arc(W * 0.85, NUOC * 0.74, 34, 0, 7); x.fill();
        x.fillStyle = "#6A5088"; x.beginPath(); x.moveTo(0, NUOC); for (let i = 0; i <= W + 20; i += 20) x.lineTo(i, NUOC - 26 - 30 * Math.abs(Math.sin((i + cuon * 0.06) * 0.008)) - 10 * Math.sin((i + cuon * 0.06) * 0.027)); x.lineTo(W + 20, NUOC); x.fill();
        x.fillStyle = v.C.lg(x, 0, NUOC, 0, H, [[0, "#E79A86"], [0.08, "#8E6796"], [0.34, "#3C5595"], [1, "#132C5C"]]); x.fillRect(0, NUOC, W, H - NUOC);
        x.lineCap = "round"; for (let i = 0; i < 34; i++) { const p = ((i * 0.618) % 1) * 0.94 + 0.04, l = (30 + ((i * 37) % 60)) * (0.5 + p) * (1 + toc / 260), Q = W + 420, x1 = ((((i * 211) % Q) - cuon * (0.5 + p)) % Q + Q) % Q - 210; x.globalAlpha = 0.14 + p * 0.2; x.strokeStyle = p < 0.3 ? "#FFD9B0" : "#B5D5FA"; x.lineWidth = 2 + p * 5; x.beginPath(); x.moveTo(x1 - l, NUOC + p * (H - NUOC)); x.lineTo(x1 + l, NUOC + p * (H - NUOC)); x.stroke(); } x.globalAlpha = 1;
        // thuyền của đội, em ngồi giữa
        pha += (dich - pha) * Math.min(1, dt * 22);
        const f = ((pha % 1) + 1) % 1, nghieng = Math.sin(t * 2) * 0.008 - nay * 0.02, a = v.nv(v.gon(ctx.me.av), { khung: "ban", co: 280, tt: dang ? "vui" : "thuong", mau: d.m });
        x.save(); x.translate(X, Y + Math.sin(t * 2.2) * 3); x.rotate(nghieng); x.scale(k, k);
        x.fillStyle = "rgba(10,18,48,.4)"; x.beginPath(); x.ellipse(0, 18, 330, 14, 0, 0, 7); x.fill();
        const w = 104, nga = Math.sin(f * 6.283 + 0.6) * 7; if (a) x.drawImage(a, -w / 2 + nga, -24 - (w * a.height) / a.width + 14, w, (w * a.height) / a.width);
        x.drawImage(thuyen.c, -thuyen.ox, -thuyen.oy, thuyen.w, thuyen.h);
        x.save(); x.scale(1.7, 1.7); const r = R.cheo(x, 16, -2, f, 40, d.s); x.restore(); m.bot = [X + r[0] * 1.7 * k, Y + r[1] * 1.7 * k];
        x.restore();
        hat.ve(x, dt);
        // số nhịp của em
        x.textAlign = "center"; x.textBaseline = "middle"; x.lineJoin = "round";
        const hang = NUOC * 0.42, viet = (c, co, mau = "#FFFFFF", z = 1) => { x.save(); x.translate(X, hang); x.scale(z, z); x.font = `800 ${co}px Nunito`; x.lineWidth = co * 0.14; x.strokeStyle = "rgba(24,14,48,.75)"; x.strokeText(c, 0, 0); x.fillStyle = mau; x.fillText(c, 0, 0); x.restore(); };
        const con = L.cheo - e;
        if (con > 0 && con < 1.8) { const q = (con / 0.6) % 1; viet(String(Math.ceil(con / 0.6)), 190, "#FFFFFF", 0.85 + q * 0.3); }
        else if (con >= 1.8) viet("Chuẩn bị", 84);
        else viet(String(N.dem), 170, N.dem >= DU ? "#FFE08A" : "#FFFFFF", 1 + sang * 0.12);
        const t1 = e < L.cheo ? "" : dang ? (N.dem ? "" : "Chạm liên tục để chèo") : "Cả đội đang về bờ"; if (loi._t !== t1) loi.textContent = loi._t = t1;
        HS.Dau.gio(dang ? L.het - e : 0, dang ? L.het - L.cheo : 0);
      };
      K.S = v.canh(o, { cao: 900, minW: 700, docW: 700, ve, trong: true });
      const go = () => {
        const s1 = K.s; if (!s1 || s1.b !== "cheo") return;
        const e = K.e(); if (e < L.cheo - 0.05 || e > L.het) return;
        N.dem++; dich = Math.floor(dich) + 1.25; sang = 1; nay = 1; toc = Math.min(760, toc + 74); T.vut(0.16, 0);
        navigator.vibrate && navigator.vibrate(9);
        if (!K.it && m.bot) hat.ban(m.bot[0], m.bot[1], 9, { c: ["#FFFFFF", "#CFE6FF", d.s], v: 420, g: -2.2, xoe: 1.5, n: 1100, r: 6, s: 0.6, l: "cat" });
      };
      const cham = (ev) => { ev.preventDefault(); T.mo && T.mo(); go(); }, phim = (ev) => { if ((ev.key === " " || ev.key === "Enter") && !ev.repeat && !/INPUT|TEXTAREA/.test(ev.target.tagName) && !(ev.target.closest && ev.target.closest("#menu,.menu-n"))) { ev.preventDefault(); go(); } };
      o.addEventListener("pointerdown", cham); addEventListener("keydown", phim);
      m.huy = () => { removeEventListener("keydown", phim); HS.Dau.gio(0, 0); };
    };
    // Gửi số nhịp bốn lần trong lúc chèo để thuyền trên màn chiếu chạy theo; không chèo thì không gửi. Mỗi giây tính tối đa 12 nhịp
    const gui = (s, e) => {
      if (!N || N.h !== s.h || !N.dem || tm() == null) return;
      const L = lich(s), k = e > L.het + 0.05 ? 4 : e > L.cheo + 3.6 ? 3 : e > L.cheo + 2.3 ? 2 : e > L.cheo + 1 ? 1 : 0;
      if (k <= N.gui.length) return;
      while (N.gui.length < k) N.gui.push(Math.min(N.dem, Math.round(kep(e - L.cheo, 0.5, 5) * 12)));
      if (k === 4) LN[N.h] = N.gui[3];
      ctx.gui(`san/nh/${N.h}/${tm()}/${uid}`, N.gui.join()).catch((x) => console.warn(x));
    };
    const ketChang = (s) => {
      const w = s.kq.w, toi = w === tm(), H = xepHang({ cong: s.kq.cm }, ctx.nDoi), hg = H.findIndex((x) => x.i === tm()) + 1, n = N && N.h === s.h ? N.gui[N.gui.length - 1] || N.dem : 0;
      K.M.bao(toi ? "dung" : "cho", `<b><span>${w < 0 ? "Các thuyền ngang nhau" : toi ? "Thuyền em chèo khoẻ nhất!" : `${San.DOI[w].ten} chèo khoẻ nhất`}</span></b><small>${n ? `${n} nhịp chèo, thuyền` : "Thuyền"} em hạng ${hg}</small>`);
      K.M.nv.doi(toi ? "reo" : "vui");
      if (toi && !K.it) { const r = $(".nv", K.M.goc).getBoundingClientRect(); HS.no(r.left + r.width * 0.6, r.top + r.height * 0.4, 60, { goc: -62, xoe: 40, manh: 0.55 }); HS.am("dung"); }
    };

    /* ---------- Về đích ---------- */
    const ket = async (s) => {
      const H = xepHang(s, ctx.nDoi), hg = H.findIndex((x) => x.i === tm()) + 1, toi = hg === 1, d = await K.demDung(), tong = Object.values(LN).reduce((a, b) => a + (b || 0), 0);
      if (K.dong || !K.s || K.s.b !== "ket") return;
      K.the({ nhan: H.slice(0, 3).map((x) => `${San.DOI[x.i].ten} ${San.so(x.cong)}`).join(" · "), de: toi ? "Thuyền em về nhất!" : `Thuyền em về thứ ${hg}`, chu: toi ? "Cả đội chèo rất đều tay." : `${San.DOI[H[0].i].ten} về nhất. Lần sau đội em gỡ lại nhé.`, them: `<div class="tt-so"><p><b>${d.dung}/${d.n}</b>câu đúng</p><p><b>${San.so(tong)}</b>nhịp chèo</p></div>`, nut: HS.nut("xemkq", "Xem lại bài làm", "chinh") }, toi ? "reo" : "vui");
      $("#xemkq", K.M.goc).onclick = () => ctx.xong();
      if (toi && !K.it) HS.no(innerWidth / 2, innerHeight * 0.5, 90, { goc: -90, xoe: 60 });
    };
    return { capNhat: K.nhip, huy: K.huy, get S() { return K.S; } };
  };
})();
