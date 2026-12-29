/* 360° Arena – Sân chơi: TRỐNG TRẬN, máy học sinh. Luật và lịch từng bước ở js/san/trongtran.js.
   Cảnh CÂU HỎI dùng đúng lớp câu hỏi chung của máy học sinh (L360.HS.Cau, các lớp .man-hoi .de .tl .dai trong hs.css): chọn phiến, rồi chọn chắc hay phân vân ngay trên dải đáy.
   Cảnh GÕ TRỐNG: một mặt trống lớn, vòng sáng thu về đúng phách thì gõ. */
(function () {
  const L360 = window.L360, u = L360.u, San = L360.San, A = L360.Arena, { kep } = San, $ = (s, e) => u.$(s, e);
  San.trongtranMay = (el, ctx) => {
    const { lich, so, xepHang, quan, dungTrong } = San.trongtran._, HS = L360.HS, v = San.V, Z = v.S, T = San.T, it = San.it(), uid = ctx.uid, AN = {}, CH = {}, CAU = {}, LN = [];
    el.classList.remove("sn"); // dùng trọn kiểu của máy học sinh (hs.css), không dính kiểu nút của màn chiếu
    el.innerHTML = `<div class="tt-hop"></div>`;
    const khung = $(".tt-hop", el);
    let s = null, san = false, buoc = "", M = null, S = null, N = null, dong = false;
    const tm = () => ctx.me.tm, doi = () => San.DOI[tm()] || San.DOI[0], e0 = () => (ctx.gio() - s.t) / 1000;
    // Bài đã làm từ trước (mở lại trang giữa trận)
    (async () => {
      const [a, k] = await Promise.all([ctx.lay(`ans/${uid}/${ctx.tr}`).catch(() => null), ctx.lay(`san/c/${uid}`).catch(() => null)]);
      Object.assign(AN, a || {}); Object.assign(CH, k || {}); san = true; if (!dong) nhip();
    })();

    /* ---------- Một màn ---------- */
    const bo = () => { if (M) { M.huy && M.huy(); M.nv && M.nv.huy(); clearInterval(M.dh); } M = null; if (S) { S.huy(); S = null; } if (HS.tanSang) HS.tanSang(); };
    const DAY = () => `<footer class="h-duoi"><div class="nv"><div class="nv-h"></div></div><b class="nv-ten">${u.esc(ctx.me.ten)}</b><div class="nv-b"></div><div class="dk ac-dock"></div></footer><div class="dai" role="status"></div>`;
    const man = (lop, h, tt = "thuong") => {
      bo(); khung.innerHTML = `<section class="man ${lop} vao">${h}${DAY()}</section>`;
      const goc = khung.firstElementChild; M = { goc, dai: $(".dai", goc) }; M.nv = L360.TH.song($(".nv-h", goc), ctx.me.av, { tt, khung: "ban" });
      M.bao = (loai, html, nut = "") => { goc.classList.toggle("co-dai", !!loai); M.dai.className = `dai ${loai ? "dai-" + loai : ""}`; M.dai.innerHTML = loai ? `<p class="dai-c">${html}</p><div class="dk">${nut}</div>` : ""; };
      return M;
    };
    const the = (o, tt) => { bo(); khung.innerHTML = `<section class="man man-bao vao">${HS.theGiua(o)}</section>`; const goc = khung.firstElementChild; M = { goc, nv: L360.TH.song($(".tg-nv", goc), ctx.me.av, { tt, khung: "ban" }) }; return M; };

    /* ---------- Cảnh câu hỏi ---------- */
    // Hiệp cuối: câu sai chưa gỡ → câu bỏ lỡ → câu đúng mà còn phân vân → câu bất kì
    const cauRieng = async () => {
      if (CAU[s.h] != null) return CAU[s.h];
      const mo = u.entries((ctx.state || {}).open).filter(([, x]) => x === 2).map(([i]) => Number(i)).sort((a, b) => a - b), sai = [], bo_ = [], van = [], con = [];
      for (const i of mo) { const a = AN[i]; if (!a) { bo_.push(i); continue; } const q = await ctx.layCau(i), k = await ctx.layKhoa(i); if (!q || !k || A.ks(q.type) || AN[A.L2 + i]) continue; const r = A.ratio(q.type, k.k, a.v, ctx.cfg.tf); (r !== 1 ? sai : CH[i] === 0 ? van : con).push(i); }
      const l = sai.length ? sai : bo_.length ? bo_ : van.length ? van : con; if (!l.length) return null;
      const i = sai.length || bo_.length ? l[0] : l[u.hash(uid + s.h) % l.length];
      return (CAU[s.h] = { i, o: AN[i] ? A.L2 + i : i });
    };
    const gui = async (o, val, k) => {
      try { await ctx.guiNhieu({ [`ans/${uid}/${ctx.tr}/${o}`]: { v: val, t: ctx.TS }, [`san/c/${uid}/${o}`]: k ? 1 : 0 }); }
      catch (e) { const a = await ctx.lay(`ans/${uid}/${ctx.tr}/${o}`).catch(() => null); if (!a) { console.warn(e); return false; } }
      AN[o] = { v: val, t: ctx.gio() }; CH[o] = k ? 1 : 0; return true;
    };
    const cauHoi = async () => {
      const h = s.h, rieng = s.i < 0, R = rieng ? await cauRieng() : { i: s.i, o: s.i };
      if (dong || !s || s.h !== h || s.b !== "hoi") return;
      if (!R) return void the({ de: "Em không còn câu nào để gỡ", chu: "Giỏi quá. Chuẩn bị gõ trống cùng đội nhé." }, "vui");
      const q = await ctx.layCau(R.i);
      if (dong || !s || s.h !== h || s.b !== "hoi") return;
      if (!q) { buoc = ""; return void the({ de: "Chưa tải được câu hỏi", chu: "Em kiểm tra mạng nhé, máy đang thử lại." }, "ngac"); }
      const m = man("man-hoi play", `<div class="h-cuon"><div class="h-de"><article class="de ac-qbox"></article></div><div class="tl ac-tl"></div></div>`), goc = m.goc, dk = $(".h-duoi .dk", goc), ngay = HS.Cau.ngay(q), ks = A.ks(q.type);
      m.q = q; m.R = R; m.h = h; m.buoc = "hoi";
      const cau = (m.cau = HS.Cau.dung(goc, q, { v: AN[R.o] ? AN[R.o].v : null, so: s.c ? "Hiệp cuối" : `${s.h + 1} / ${s.N}`, gui: () => cau.du() && chon(cau.v()), doi: (val, luon) => { if (luon) return void chon(val); const b = $("#send", dk); if (b) b.disabled = !cau.du(); } }));
      m.huy = () => cau.huy();
      const veNut = () => { dk.innerHTML = m.buoc === "hoi" && !ngay ? HS.nut("send", "Trả lời", "chinh", "", cau.du() ? "" : "disabled") : ""; const b = $("#send", dk); if (b) b.onclick = () => chon(cau.v()); };
      const moLai = () => { m.buoc = "hoi"; m.v = null; goc.classList.remove("da-khoa", "hoi-chac"); cau.khoa(false); m.bao(""); veNut(); };
      $(".tl", goc).addEventListener("pointerdown", () => m.buoc === "chac" && m.v != null && setTimeout(moLai, 0)); // chạm lại vào phiến: được chọn lại
      // Chọn xong: hỏi em chắc tới đâu ngay trên dải đáy
      const chon = (val) => {
        if (M !== m || m.buoc !== "hoi") return; if (ks) return void chot(val, 0);
        m.buoc = "chac"; m.v = val; cau.khoa(true); goc.classList.add("da-khoa"); HS.am("bam"); m.nv.doi("nghi");
        m.bao("cho", `<b><span>Em chắc tới đâu?</span></b>`, `${HS.nut("van", "Còn phân vân", "phu")}${HS.nut("chac", "Chắc chắn", "chinh")}`); goc.classList.add("hoi-chac");
        $("#van", m.dai).onclick = () => chot(val, 0); $("#chac", m.dai).onclick = () => chot(val, 1); $("#chac", m.dai).focus({ preventScroll: true });
      };
      const chot = async (val, c) => {
        if (M !== m || m.buoc === "gui" || m.buoc === "xong") return; m.buoc = "gui"; cau.khoa(true); goc.classList.add("da-khoa"); goc.classList.remove("hoi-chac"); clearInterval(m.dh); HS.Dau.gio(0, 0);
        const cham = setTimeout(() => M === m && m.bao("cho", `<b><span>Đang chờ mạng</span></b><small>Máy giữ câu trả lời của em và sẽ tự gửi.</small>`), 1800), ok = await gui(R.o, val, c); clearTimeout(cham);
        if (dong || M !== m) return;
        if (!ok) { m.bao("cho", `<b><span>Chưa gửi được</span></b><small>Em kiểm tra mạng rồi bấm gửi lại.</small>`, HS.nut("lai", "Gửi lại", "chinh")); m.buoc = "chac"; $("#lai", m.dai).onclick = () => chot(val, c); return; }
        m.buoc = "xong"; m.nv.doi("thuong");
        rieng ? chua(m) : m.bao("cho", `<b><span>Đã gửi</span></b><small>Chờ các bạn trong đội</small>`);
      };
      if (AN[R.o]) { cau.khoa(true); goc.classList.add("da-khoa"); m.buoc = "xong"; rieng ? chua(m) : m.bao("cho", `<b><span>Đã gửi</span></b><small>Chờ các bạn trong đội</small>`); return; }
      veNut(); HS.am("mo");
      const tong = s.d + (Number((ctx.state.more || {})[s.i]) || 0), dh = () => { if (M !== m || !s || s.h !== h || s.b !== "hoi" || m.buoc === "gui" || m.buoc === "xong") return; const c = tong - e0(); HS.Dau.gio(c, tong); if (c <= 0) chot(m.v != null ? m.v : cau.tam() || "", 0); }; // hết giờ: nộp phần em đã làm được
      m.dh = setInterval(dh, 150); dh();
    };
    // Chữa: phiến đúng xanh, phiến em chọn sai thì đỏ, lời giải nằm trong khoảng trống vừa mở
    const chua = async (m) => {
      const { q, R, goc, cau } = m, k = await ctx.layKhoa(R.i); if (dong || M !== m || m.da) return; m.da = 1; clearInterval(m.dh); HS.Dau.gio(0, 0);
      const a = AN[R.o], r = a && k ? A.ratio(q.type, k.k, a.v, ctx.cfg.tf) : null, c = CH[R.o] === 1, n = a ? quan({ tl: true, r, c, ks: A.ks(q.type), v: a.v }) : 0, ks = A.ks(q.type), ve = !a ? "cho" : ks ? "ok" : r === 1 ? "ok" : r > 0 ? "mid" : "no", lo = ctx.cfg.exp !== false;
      goc.classList.add("fb", "fb-" + ve, "da-khoa"); cau.cham({ k: k ? k.k : null, es: lo && k ? k.es : null, r, lo: !!k });
      m.bao(ve === "ok" ? "dung" : ve === "no" ? "sai" : ve === "mid" ? "nua" : "cho", `<b>${ve === "cho" ? "" : HS.ic(ve === "no" ? "sai" : "dung")}<span>${!a ? "Em chưa kịp trả lời" : ks ? "Cảm ơn em" : r === 1 ? (c ? "Đúng và chắc" : "Đúng rồi") : c && r === 0 ? "Chắc mà sai, nhớ câu này" : r > 0 ? "Đúng một phần" : "Chưa đúng"}</span>${n ? `<em>+${n} sức</em>` : ""}</b>`);
      m.nv.doi(ve === "ok" ? "reo" : ve === "no" ? "buon" : "thuong"); HS.am(ve === "ok" ? "dung" : ve === "no" ? "sai" : "bam");
      const tl = $(".tl", goc), pas = u.$$(".pa", tl), giu = pas.filter((b) => b.matches(".ok,.no,.nua")), phien = $(".pa.ok", tl);
      if (ve === "ok" && !it) { const nv = $(".nv", goc).getBoundingClientRect(); phien && HS.quet(phien, { t: 640, manh: 0.6 }); HS.no(nv.left + nv.width * 0.6, nv.top + nv.height * 0.4, 40, { goc: -58, xoe: 36, manh: 0.45 }); }
      const lg = lo && k ? HS.Cau.loiGiai(k.e) : ""; if (!lg) return;
      const x = u.html(lg), hop = $(".pas", tl), doc = HS.doc();
      setTimeout(() => {
        if (M !== m) return;
        if (hop && doc) { pas.forEach((b) => giu.includes(b) || (b.hidden = true)); hop.classList.add("gon"); hop.append(x); }
        else if (hop) { const cot = getComputedStyle(hop).gridTemplateColumns.split(" ").length, t = HS.Hoi.oTrong(cot, pas.length, giu.map((b) => pas.indexOf(b))); pas.forEach((b, p) => ((b.style.gridColumn = (p % cot) + 1), (b.style.gridRow = Math.floor(p / cot) + 1))); if (t) { x.style.gridColumn = `${t[0]}/${t[1] + 1}`; x.style.gridRow = `${t[2]}/${t[3] + 1}`; hop.append(x); for (const z of [26, 24, 22, 20, 18]) { x.style.fontSize = z + "px"; if (x.scrollHeight <= x.clientHeight + 1) break; } } else $(".de", goc).append(x); }
        else (tl.classList.add("co-lg"), tl.append(x));
        cau.vua(); HS.dong(x, [{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }], 260);
      }, it ? 0 : 340);
    };

    /* ---------- Cảnh gõ trống ---------- */
    const goTrong = () => {
      const L = lich(s), d = doi(), hat = v.hat(140), m = man("man-hoi play tt-go", `<div class="tt-san" role="button" tabindex="0" aria-label="Gõ trống"></div><p class="tt-loi"></p>`, "danh"), o = $(".tt-san", m.goc), loi = $(".tt-loi", m.goc), SG = HS.sang && HS.sang();
      N = { h: s.h, moc: L.m.map((x) => ({ t: L.danh + x * L.p * 0.5, r: 0 })), bua: 0, chuoi: 0, gui: [], lan: 0 };
      let sang = 0, vong = [], chu = "", chuT = 0, mauChu = "", tr = null, cuK = 0;
      loi.textContent = s.h ? "" : "Gõ khi vòng sáng chạm mặt trống";
      const ve = (x, dt, t, st) => {
        if (!s || s.b !== "danh") return; const e = e0(), W = st.VW, H = st.VH, R = Math.min(W * 0.35, H * 0.31), X = W / 2, Y = H * 0.5, xa = Math.min(0.95, (W * 0.5 - 10) / R - 0.9, (H * 0.5 - (s.h ? 10 : 72)) / R - 1.04), p = (e - L.trong) / L.p; sang = Math.max(0, sang - dt * 4);
        if (!tr || cuK !== st.K * R) { cuK = st.K * R; tr = dungTrong(d, R, Math.min(2, st.K), 1); }
        m.vat = [X, Y, R]; Z.den(x, X, Y, R * 2.3, d.s, 0.2 + sang * 0.45); const nay = 1 + sang * sang * 0.045; x.save(); x.translate(X, Y); x.scale(nay, nay); x.drawImage(tr.c, -tr.ox, -tr.oy, tr.w, tr.h); if (sang > 0.02) { x.globalCompositeOperation = "lighter"; x.globalAlpha = Math.min(0.85, sang); x.drawImage(tr.g, -tr.ox, -tr.oy, tr.w, tr.h); } x.restore();
        vong = vong.filter((q) => { q.t += dt; Z.vong(x, X, Y, R, R, q.t / 0.55, q.c, { k0: 0.15, k1: q.to ? 1.7 : 1.05, day: R * 0.1, a: q.to ? 1 : 0.6 }); return q.t < 0.55; });
        for (const y of N.moc) { if (!y.r && e > y.t + 0.18) { y.r = -1; N.chuoi = 0; } const k = (y.t - e) / (L.p * 1.7); if (y.r || k > 1 || k < -0.1) continue; x.strokeStyle = k < 0.12 ? "#FFE08A" : "#FFFFFF"; x.globalAlpha = kep(1.15 - k, 0, 1); x.lineWidth = R * 0.05 + (1 - k) * R * 0.03; x.beginPath(); x.arc(X, Y, R * (1.02 + Math.max(0, k) * xa), 0, 7); x.stroke(); x.globalAlpha = 1; }
        x.textAlign = "center"; x.textBaseline = "middle"; x.lineJoin = "round";
        if (p < 4 && p > -0.1) { const n = 4 - Math.floor(kep(p, 0, 3.99)), q = kep(p, 0, 4) % 1, z = q < 0.2 ? 1.25 - (q / 0.2) * 0.25 : 1; x.save(); x.translate(X, Y); x.scale(z, z); x.font = `800 ${R * 1.15}px Nunito`; x.lineWidth = R * 0.12; x.strokeStyle = "rgba(60,16,10,.85)"; x.strokeText(String(n), 0, R * 0.06); x.fillStyle = "#fff"; x.fillText(String(n), 0, R * 0.06); x.restore(); }
        else if (chuT > 0) { chuT -= dt; x.globalAlpha = Math.min(1, chuT * 5); x.font = `800 ${R * 0.42}px Nunito`; x.lineWidth = R * 0.1; x.strokeStyle = "rgba(9,8,16,.82)"; x.strokeText(chu, X, Y); x.fillStyle = mauChu; x.fillText(chu, X, Y); x.globalAlpha = 1; }
        hat.ve(x, dt);
      };
      S = v.canh(o, { cao: 900, minW: 700, docW: 700, ve, trong: true });
      const go = () => {
        if (!s || s.b !== "danh") return; const e = e0(); if (e < L.trong - 0.4 || e > L.hetTrong + 0.3) return;
        N.lan++; T.trong(0.45); m.nv.doi && 0; let b = null; for (const y of N.moc) if (!y.r && Math.abs(y.t - e) < 0.18 && (!b || Math.abs(y.t - e) < Math.abs(b.t - e))) b = y;
        if (!b) { if (e > N.moc[0].t - 0.3) { N.bua++; N.chuoi = 0; chu = "Lệch nhịp"; mauChu = "#FFC9B8"; chuT = 0.45; } vong.push({ t: 0, c: "#B9AFC4" }); sang = Math.max(sang, 0.25); return; }
        b.r = Math.abs(b.t - e) < 0.085 ? 2 : 1; N.chuoi++; sang = b.r === 2 ? 1 : 0.6; chu = b.r === 2 ? (N.chuoi > 3 ? `Chuẩn ×${N.chuoi}` : "Chuẩn") : "Được"; mauChu = b.r === 2 ? "#FFE08A" : "#FFFFFF"; chuT = 0.5; vong.push({ t: 0, c: b.r === 2 ? "#FFE3A0" : d.s, to: b.r === 2 }); navigator.vibrate && navigator.vibrate(b.r === 2 ? 18 : 10);
        if (!it && S && m.vat) { const [X, Y, R] = m.vat; hat.ban(X, Y, b.r === 2 ? 14 : 7, { c: ["#FFE7B8", d.s], v: 520, n: 700, r: 4.5, s: 0.7, l: "cat", rong: R * 1.2, cao: R * 0.6 }); }
        if (loi.textContent && N.chuoi > 1) loi.textContent = "";
      };
      const cham = (ev) => { ev.preventDefault(); T.mo && T.mo(); go(); }, phim = (ev) => { if ((ev.key === " " || ev.key === "Enter") && !ev.repeat && !/INPUT|TEXTAREA/.test(ev.target.tagName) && !ev.target.closest("#menu,.menu-n")) { ev.preventDefault(); go(); } };
      o.addEventListener("pointerdown", cham); addEventListener("keydown", phim); m.huy = () => removeEventListener("keydown", phim);
      if (T.ctx) { const e = e0(), t0 = T.gio() + (L.trong - e); if (t0 > T.gio()) for (let i = 0; i < 4; i++) T.go(t0 + i * L.p, i === 3, 0.5); }
    };
    const ptNhip = (den) => { const l = N.moc.filter((m) => m.t < den), d = l.reduce((a, m) => a + (m.r === 2 ? 1 : m.r === 1 ? 0.6 : 0), 0) - N.bua * 0.15; return l.length ? Math.round(100 * kep(d / l.length, 0, 1)) : 0; };
    // Gửi độ đúng nhịp ba lần: một phần ba, hai phần ba, hết bài. Không gõ lần nào thì không gửi
    const guiNhip = (e, L) => { if (!N || N.h !== s.h || !N.lan || tm() == null) return; const n = N.moc.length, k = e > L.hetTrong + 0.2 ? 3 : e > N.moc[Math.floor((n * 2) / 3)].t + 0.2 ? 2 : e > N.moc[Math.floor(n / 3)].t + 0.2 ? 1 : 0; if (k <= N.gui.length) return; while (N.gui.length < k) N.gui.push(ptNhip(e)); if (k === 3) LN[N.h] = N.gui[2]; ctx.gui(`san/nh/${N.h}/${tm()}/${uid}`, N.gui.join()).catch((x) => console.warn(x)); };
    const ketHiep = () => { const w = s.kq.w, toi = w === tm(), p = N && N.h === s.h && N.lan ? ptNhip(999) : null; if (!M || !M.bao) return; M.bao(w < 0 ? "cho" : toi ? "dung" : "sai", `<b><span>${w < 0 ? "Hai đội ngang sức" : toi ? "Đội em thắng hiệp này" : `${San.DOI[w].ten} thắng hiệp này`}</span></b>${p != null ? `<small>Em gõ đúng nhịp ${p}%</small>` : ""}`); M.nv.doi(toi ? "reo" : w < 0 ? "thuong" : "buon"); if (toi && !it) { const r = $(".nv", M.goc).getBoundingClientRect(); HS.no(r.left + r.width * 0.6, r.top + r.height * 0.4, 60, { goc: -62, xoe: 40, manh: 0.55 }); HS.am("dung"); } };

    /* ---------- Kết trận ---------- */
    const ket = async () => {
      const H = xepHang(s, 2), toi = H[0].i === tm(), hoa = H[0].cong === H[1].cong, mo = u.entries((ctx.state || {}).open).map(([i]) => Number(i)); let dung = 0, go = 0;
      for (const i of mo) { const q = await ctx.layCau(i), k = AN[i] ? await ctx.layKhoa(i) : null; if (!q || !k || A.ks(q.type)) continue; if (A.ratio(q.type, k.k, AN[i].v, ctx.cfg.tf) === 1) dung++; else if (AN[A.L2 + i] && A.ratio(q.type, k.k, AN[A.L2 + i].v, ctx.cfg.tf) === 1) go++; }
      if (dong || !s || s.b !== "ket") return;
      const l = LN.filter((x) => x != null), tb = l.length ? Math.round(l.reduce((a, b) => a + b, 0) / l.length) : 0;
      the({ nhan: `${San.DOI[0].ten} ${San.so(so(s.cong)[0] || 0)} · ${San.so(so(s.cong)[1] || 0)} ${San.DOI[1].ten}`, de: hoa ? "Hai đội hoà nhau" : toi ? "Đội em thắng trận!" : `${San.DOI[H[0].i].ten} thắng trận`, chu: toi || hoa ? "Đội em gõ trống rất đều tay." : "Trận sau đội em gỡ lại nhé.", them: `<div class="tt-so"><p><b>${dung}/${mo.length}</b>câu đúng</p>${go ? `<p><b>${go}</b>câu gỡ được</p>` : ""}<p><b>${tb}%</b>đúng nhịp</p></div>`, nut: HS.nut("xemkq", "Xem lại bài làm", "chinh") }, toi ? "reo" : "vui");
      $("#xemkq", M.goc).onclick = () => ctx.xong(); if (toi && !it) HS.no(innerWidth / 2, innerHeight * 0.5, 90, { goc: -90, xoe: 60 });
    };

    /* ---------- Mạch ---------- */
    const nhip = () => {
      s = ctx.san; if (dong) return; San.nhanDau(); if (!san) return;
      if (!s) { if (buoc !== "cho") { buoc = "cho"; the({ de: tm() == null ? "Đang chia đội" : `Em ở đội ${doi().ten}`, chu: "Nhìn lên màn chiếu, trận đấu sắp bắt đầu." }, "vui"); } return; }
      const L = s.b === "danh" ? lich(s) : null, e = e0(), b = s.b === "xem" ? "hoi" : s.b, k = `${s.h}|${b}|${b === "ket" ? s.t : ""}`;
      if (k !== buoc) { buoc = k; if (b === "danh") e < L.tran ? goTrong() : man("man-hoi play tt-go", `<div class="tt-san"></div>`); else if (b === "ket") ket(); else if (s.b === "hoi") cauHoi(); else chuaLai(); }
      if (s.b === "xem" && M && M.cau && !M.da && M.h === s.h) { if (M.buoc === "chac" && M.v != null) { M.buoc = "xong"; gui(M.R.o, M.v, 0).then(() => M && M.cau && chua(M)); } else if (M.buoc !== "gui") chua(M); }
      if (s.b === "danh") { guiNhip(e, L); if (s.kq && e > L.thang && M && !M.kq) { M.kq = 1; ketHiep(); } }
    };
    // Vào giữa lúc chữa bài: dựng lại câu vừa rồi rồi chữa luôn
    const chuaLai = async () => { if (s.i < 0) return void the({ de: "Chuẩn bị gõ trống", chu: "Cả đội cùng gõ đúng nhịp nhé." }, "vui"); const h = s.h, i = s.i, q = await ctx.layCau(i); if (dong || !q || !s || s.h !== h || s.b !== "xem") return; const m = man("man-hoi play", `<div class="h-cuon"><div class="h-de"><article class="de ac-qbox"></article></div><div class="tl ac-tl"></div></div>`); m.q = q; m.R = { i, o: i }; m.h = h; m.buoc = "xong"; m.cau = HS.Cau.dung(m.goc, q, { v: AN[i] ? AN[i].v : null, so: `${s.h + 1} / ${s.N}` }); m.huy = () => m.cau.huy(); m.cau.khoa(true); chua(m); };
    const h = setInterval(nhip, 120);
    window.__vat = () => (M && M.vat && S ? (() => { const r = S.hop.getBoundingClientRect(), k = S.w / S.VW, [X, Y, R] = M.vat; return [{ loai: "trống", ten: "của em", x: r.left + (X - R) * k, y: r.top + (Y - R) * k, w: R * 2 * k, h: R * 2 * k }]; })() : []);
    return { capNhat: nhip, huy() { dong = true; clearInterval(h); San.nhanDau(true); bo(); window.__vat = null; el.innerHTML = ""; }, get S() { return S; } };
  };
})();
