/* 360° Arena – Sân chơi, máy học sinh: phần dùng chung cho các trò cả lớp cùng một câu (Đua thuyền rồng, Lật tranh).
   Câu hỏi dùng đúng lớp câu hỏi chung của máy học sinh (L360.HS.Cau, hs.css): chọn là gửi, hết giờ thì nộp phần đã làm, công bố thì phiến đúng xanh lên và lời giải mở ra.
     K = San.mayChung(el, ctx, { cho(), nhip(s, e), canh(b, s), daGui(s), loi({a, r, ks, s}), ket(s) })
       cho()            chữ ở thẻ đợi trước khi trận mở → { de, chu }
       canh(b, s)       dựng cảnh riêng của trò khi s.b đổi sang một bước không phải hoi, xem, ket
       nhip(s, e)       gọi 8 lần mỗi giây; e: giây kể từ s.t
       daGui(s)         dòng nhỏ sau khi gửi · loi(…) → { dau, phu } chữ ở dải kết quả · ket(s) dựng màn kết trận
     K.man(lớp, html, tt) · K.the(o, tt) · K.M màn đang mở · K.AN các câu đã làm · K.e(s) · K.dong đã đóng */
(function () {
  const L360 = window.L360, u = L360.u, San = L360.San, A = L360.Arena, $ = (s, e) => u.$(s, e);
  San._may = 1;
  San.mayChung = (el, ctx, O) => {
    const HS = L360.HS, it = San.it(), uid = ctx.uid, AN = {}, K = { AN, M: null, S: null, dong: false, it };
    el.classList.remove("sn"); // dùng trọn kiểu của máy học sinh, không dính kiểu nút của màn chiếu
    el.innerHTML = `<div class="tt-hop"></div>`;
    const khung = $(".tt-hop", el);
    let s = null, san = false, buoc = "";
    K.e = () => (ctx.gio() - s.t) / 1000;
    // Bài đã làm từ trước (mở lại trang giữa trận)
    ctx.lay(`ans/${uid}/${ctx.tr}`).catch(() => null).then((a) => { Object.assign(AN, a || {}); san = true; if (!K.dong) nhip(); });

    /* ---------- Một màn ---------- */
    const bo = () => { const M = K.M; if (M) { M.huy && M.huy(); M.nv && M.nv.huy(); clearInterval(M.dh); } K.M = null; if (K.S) { K.S.huy(); K.S = null; } if (HS.tanSang) HS.tanSang(); };
    const DAY = () => `<footer class="h-duoi"><div class="nv"><div class="nv-h"></div></div><b class="nv-ten">${u.esc(ctx.me.ten)}</b><div class="nv-b"></div><div class="dk ac-dock"></div></footer><div class="dai" role="status"></div>`;
    K.man = (lop, h, tt = "thuong") => {
      bo(); khung.innerHTML = `<section class="man ${lop} vao">${h}${DAY()}</section>`;
      const goc = khung.firstElementChild, M = (K.M = { goc, dai: $(".dai", goc) });
      M.nv = L360.TH.song($(".nv-h", goc), ctx.me.av, { tt, khung: "ban" });
      M.bao = (loai, html, nut = "") => { goc.classList.toggle("co-dai", !!loai); M.dai.className = `dai ${loai ? "dai-" + loai : ""}`; M.dai.innerHTML = loai ? `<p class="dai-c">${html}</p><div class="dk">${nut}</div>` : ""; };
      return M;
    };
    K.the = (o, tt) => { bo(); khung.innerHTML = `<section class="man man-bao vao">${HS.theGiua(o)}</section>`; const goc = khung.firstElementChild; return (K.M = { goc, nv: L360.TH.song($(".tg-nv", goc), ctx.me.av, { tt, khung: "ban" }) }); };

    /* ---------- Câu hỏi ---------- */
    const KHUNG = `<div class="h-cuon"><div class="h-de"><article class="de ac-qbox"></article></div><div class="tl ac-tl"></div></div>`;
    const gui = async (i, val) => {
      try { await ctx.guiNhieu({ [`ans/${uid}/${ctx.tr}/${i}`]: { v: val, t: ctx.TS } }); }
      catch (e) { const a = await ctx.lay(`ans/${uid}/${ctx.tr}/${i}`).catch(() => null); if (!a) { console.warn(e); return false; } }
      AN[i] = { v: val, t: ctx.gio() };
      return true;
    };
    const cauHoi = async () => {
      const h = s.h, i = s.i, q = await ctx.layCau(i), con = () => !K.dong && s && s.h === h && s.b === "hoi";
      if (!con()) return;
      if (!q) { buoc = ""; return void K.the({ de: "Chưa tải được câu hỏi", chu: "Em kiểm tra mạng nhé, máy đang thử lại." }, "ngac"); }
      const m = K.man("man-hoi play", KHUNG), goc = m.goc, dk = $(".h-duoi .dk", goc), ngay = HS.Cau.ngay(q);
      Object.assign(m, { q, i, h, buoc: "hoi" });
      const cau = (m.cau = HS.Cau.dung(goc, q, { v: AN[i] ? AN[i].v : null, so: s.c ? "Chặng cuối" : `${s.h + 1} / ${s.N}`, gui: () => cau.du() && chot(cau.v()), doi: (val, luon) => { if (luon) return void chot(val); const b = $("#send", dk); if (b) b.disabled = !cau.du(); } }));
      m.huy = () => cau.huy();
      const xong = () => { m.buoc = "xong"; m.bao("cho", `<b><span>Đã gửi</span></b><small>${O.daGui ? O.daGui(s) : "Chờ các bạn"}</small>`); };
      const chot = async (val) => {
        if (K.M !== m || m.buoc !== "hoi") return;
        m.buoc = "gui"; m.v = val; cau.khoa(true); goc.classList.add("da-khoa"); clearInterval(m.dh); HS.Dau.gio(0, 0); HS.am("bam");
        const thoi = ctx.bapLau(() => K.M === m && m.buoc === "gui", (t, x) => m.bao("cho", `<b><span>${t}</span></b><small>${x}</small>`)), ok = await gui(i, val);
        thoi();
        if (K.dong || K.M !== m) return;
        if (!ok) { m.buoc = "hoi"; m.bao("cho", `<b><span>Chưa gửi được</span></b><small>Em bấm gửi lại nhé.</small>`, HS.nut("lai", "Gửi lại", "chinh")); $("#lai", m.dai).onclick = () => chot(val); return; }
        xong();
      };
      if (AN[i]) { cau.khoa(true); goc.classList.add("da-khoa"); return xong(); }
      dk.innerHTML = ngay ? "" : HS.nut("send", "Trả lời", "chinh", "", cau.du() ? "" : "disabled");
      if ($("#send", dk)) $("#send", dk).onclick = () => chot(cau.v());
      HS.am("mo");
      const dh = () => { if (K.M !== m || !con() || m.buoc !== "hoi") return; const tong = s.d + (Number((ctx.state.more || {})[s.i]) || 0), c = tong - K.e(); HS.Dau.gio(c, tong); if (c <= 0) chot(cau.tam() || ""); }; // hết giờ: nộp phần em đã làm được
      m.dh = setInterval(dh, 150); dh();
    };
    // Chữa: phiến đúng xanh, phiến em chọn sai thì đỏ, lời giải nằm trong khoảng trống vừa mở
    const chua = async (m) => {
      const { q, i, goc, cau } = m, k = await ctx.layKhoa(i);
      if (K.dong || K.M !== m || m.da) return;
      m.da = 1; clearInterval(m.dh); HS.Dau.gio(0, 0);
      const a = AN[i], ks = A.ks(q.type), r = a && k ? A.ratio(q.type, k.k, a.v, ctx.cfg.tf) : null, ve = !a ? "cho" : ks ? "ok" : r === 1 ? "ok" : r > 0 ? "mid" : "no", lo = ctx.cfg.exp !== false, L = (O.loi && O.loi({ a, r, ks, s })) || {};
      goc.classList.add("fb", "fb-" + ve, "da-khoa"); cau.khoa(true); cau.cham({ k: k ? k.k : null, es: lo && k ? k.es : null, r, lo: !!k });
      m.bao(ve === "ok" ? "dung" : ve === "no" ? "sai" : ve === "mid" ? "nua" : "cho", `<b>${ve === "cho" ? "" : HS.ic(ve === "no" ? "sai" : "dung")}<span>${!a ? "Em chưa kịp trả lời" : ks ? "Cảm ơn em" : r === 1 ? HS.Hoi.DUNG[i % HS.Hoi.DUNG.length] : r > 0 ? "Đúng một phần" : "Chưa đúng"}</span></b>${L.phu ? `<small>${L.phu}</small>` : ""}`);
      m.nv.doi(ve === "ok" ? "reo" : ve === "no" ? "buon" : "thuong"); HS.am(ve === "ok" ? "dung" : ve === "no" ? "sai" : "bam");
      const tl = $(".tl", goc), pas = u.$$(".pa", tl), giu = pas.filter((b) => b.matches(".ok,.no,.nua")), phien = $(".pa.ok", tl);
      if (ve === "ok" && !it) { const nv = $(".nv", goc).getBoundingClientRect(); phien && HS.quet(phien, { t: 640, manh: 0.6 }); HS.no(nv.left + nv.width * 0.6, nv.top + nv.height * 0.4, 40, { goc: -58, xoe: 36, manh: 0.45 }); }
      const lg = lo && k ? HS.Cau.loiGiai(k.e) : "";
      if (!lg) return;
      const x = u.html(lg), hop = $(".pas", tl), doc = HS.doc();
      setTimeout(() => {
        if (K.M !== m) return;
        if (hop && doc) { pas.forEach((b) => giu.includes(b) || (b.hidden = true)); hop.classList.add("gon"); hop.append(x); }
        else if (hop) { const cot = getComputedStyle(hop).gridTemplateColumns.split(" ").length, t = HS.Hoi.oTrong(cot, pas.length, giu.map((b) => pas.indexOf(b))); pas.forEach((b, p) => ((b.style.gridColumn = (p % cot) + 1), (b.style.gridRow = Math.floor(p / cot) + 1))); if (t) { x.style.gridColumn = `${t[0]}/${t[1] + 1}`; x.style.gridRow = `${t[2]}/${t[3] + 1}`; hop.append(x); for (const z of [26, 24, 22, 20, 18]) { x.style.fontSize = z + "px"; if (x.scrollHeight <= x.clientHeight + 1) break; } } else $(".de", goc).append(x); }
        else (tl.classList.add("co-lg"), tl.append(x));
        cau.vua(); HS.dong(x, [{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }], 260);
      }, it ? 0 : 340);
    };
    // Vào giữa lúc chữa bài: dựng lại câu vừa rồi rồi chữa luôn
    const chuaLai = async () => { const h = s.h, i = s.i, q = await ctx.layCau(i); if (K.dong || !q || !s || s.h !== h || s.b !== "xem") return; const m = K.man("man-hoi play", KHUNG); Object.assign(m, { q, i, h, buoc: "xong" }); m.cau = HS.Cau.dung(m.goc, q, { v: AN[i] ? AN[i].v : null, so: `${s.h + 1} / ${s.N}` }); m.huy = () => m.cau.huy(); m.cau.khoa(true); chua(m); };

    /* ---------- Mạch ---------- */
    const nhip = (K.nhip = () => {
      s = ctx.san; K.s = s;
      if (K.dong) return;
      San.nhanDau();
      if (!san) return;
      if (!s) { if (buoc !== "cho") { buoc = "cho"; K.the(O.cho ? O.cho() : { de: "Sắp bắt đầu", chu: "Em nhìn lên màn chiếu nhé." }, "vui"); } return; }
      const b = s.b === "xem" ? "hoi" : s.b, k = `${s.h}|${b}|${b === "ket" ? s.t : ""}`;
      if (k !== buoc) { buoc = k; if (s.b === "hoi") cauHoi(); else if (s.b === "xem") chuaLai(); else if (s.b === "ket") O.ket(s); else O.canh(s.b, s); }
      const M = K.M;
      if (s.b === "xem" && M && M.cau && !M.da && M.h === s.h) { if (M.buoc === "hoi" && M.cau.du() && !AN[M.i]) { M.buoc = "xong"; gui(M.i, M.cau.v()).then(() => K.M === M && chua(M)); } else if (M.buoc !== "gui") chua(M); }
      O.nhip && O.nhip(s, K.e());
    });
    const h = setInterval(nhip, 120);
    // Số câu đúng của em từ đầu trận
    K.demDung = async () => { const mo = u.entries((ctx.state || {}).open).map(([i]) => Number(i)); let dung = 0, n = 0; for (const i of mo) { const q = await ctx.layCau(i), k = AN[i] ? await ctx.layKhoa(i) : null; if (!q || A.ks(q.type)) continue; n++; if (k && A.ratio(q.type, k.k, AN[i].v, ctx.cfg.tf) === 1) dung++; } return { dung, n }; };
    K.huy = () => { K.dong = true; clearInterval(h); San.nhanDau(true); bo(); window.__vat = null; el.innerHTML = ""; };
    return K;
  };
})();
