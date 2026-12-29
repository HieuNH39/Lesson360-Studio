/* 360° Arena – Sân chơi: VỤ ÁN 0 GIỜ, máy học sinh. Luật và lịch từng bước ở js/san/vuan.js.
   Điều tra: câu hỏi dùng đúng lớp câu hỏi chung (L360.HS.Cau); làm đúng thì ngăn hồ sơ của tổ mở thêm một nấc, làm sai thì câu ấy quay lại sau.
   Ngăn mở ra, manh mối về tay MỘT bạn; bạn ấy cất vào sổ tay rồi kể cho tổ. Họp tổ: gạch bỏ dần và chọn một thẻ. */
(function () {
  const L360 = window.L360, u = L360.u, San = L360.San, A = L360.Arena, $ = (s, e) => u.$(s, e);
  San.vuanMay = (el, ctx) => {
    const { K, NHO, nho1, so, toMo, buocPha, vu, oCau, anh } = San.vuan._, HS = L360.HS, T = San.T, it = San.it(), uid = ctx.uid, ngan = uid.slice(0, 10), AN = {}, bo = new Set(), daMo = new Set(), tat = [], cho = [], KHO = `l360:va:${ctx.ma}`;
    el.classList.remove("sn"); el.innerHTML = `<div class="tt-hop"></div>`;
    const khung = $(".tt-hop", el);
    let s = null, W = null, M = null, san = false, buoc = "", TO = {}, PH = {}, chon = null, dong = false, nhap = null, xemPh = false;
    try { JSON.parse(localStorage.getItem(KHO) || "[]").forEach((x) => bo.add(x)); } catch (e) {}
    const luuBo = () => { try { localStorage.setItem(KHO, JSON.stringify([...bo])); } catch (e) {} };
    const tm = () => ctx.me.tm, doi = () => San.DOI[tm()] || San.DOI[0], to = () => toMo(TO[tm()]), n = () => ctx.meta.n, need = () => Math.max(1, so(s && s.need)[tm()] || 1), daNgan = () => Math.min(K, to().giu.length);
    const cuaEm = () => { if (!W || tm() == null) return []; const l = San.vuTo(ctx.ma, tm()); return to().giu.map((x, k) => (x === ngan ? { k, m: W.mm[l[k]] } : null)).filter((x) => x && x.m); };
    (async () => { Object.assign(AN, (await ctx.lay(`ans/${uid}/${ctx.tr}`).catch(() => null)) || {}); await chamCu(); san = true; if (!dong) nhip(); })();
    tat.push(ctx.nghe("san/kq/to", (x) => { TO = x || {}; nhip(); }, () => (ctx.san && ctx.san.b === "dieutra" ? 4000 : 12000)));
    // Chấm lại những câu đã làm khi mở lại trang
    const cham = async (i, v) => { const q = await ctx.layCau(i), k = await ctx.layKhoa(i); return q && k ? (A.ks(q.type) ? 1 : A.ratio(q.type, k.k, v, ctx.cfg.tf)) : null; };
    const chamCu = async () => { for (const [o, a] of u.entries(AN)) if (a.r == null) a.r = await cham(oCau(Number(o), n()), a.v).catch(() => null); };
    // Hàng câu: câu sai chen lại sau ba câu khác, tới khi đúng thì thôi
    const hang = () => { const l = u.shuffle(Array.from({ length: n() }, (_, i) => i), uid + ctx.ma); u.entries(AN).sort((a, b) => a[1].t - b[1].t).forEach(([o, a]) => { const i = oCau(Number(o), n()), j = l.indexOf(i); if (j < 0) return; l.splice(j, 1); if (a.r !== 1) l.splice(Math.min(3, l.length), 0, i); }); return l; };
    const oMoi = (i) => { if (!AN[i]) return i; for (let k = 0; k < 40; k++) { const o = A.L2 + i + n() * k; if (o > 999) return null; if (!AN[o]) return o; } return null; };

    /* ---------- Một màn ---------- */
    const don = () => { if (M) { M.huy && M.huy(); M.nv && M.nv.huy(); clearTimeout(M.hen); } M = null; if (HS.tanSang) HS.tanSang(); };
    const man = (lop, h, tt = "thuong") => {
      don(); khung.innerHTML = `<section class="man ${lop} vao">${h}<footer class="h-duoi"><div class="nv"><div class="nv-h"></div></div><b class="nv-ten">${u.esc(ctx.me.ten)}</b><div class="nv-b"></div><div class="dk ac-dock"></div></footer><div class="dai" role="status"></div></section>`;
      const goc = khung.firstElementChild; M = { goc, dai: $(".dai", goc), dk: $(".h-duoi .dk", goc) }; M.nv = L360.TH.song($(".nv-h", goc), ctx.me.av, { tt, khung: "ban" });
      M.bao = (loai, html, nut = "") => { goc.classList.toggle("co-dai", !!loai); M.dai.className = `dai ${loai ? "dai-" + loai : ""}`; M.dai.innerHTML = loai ? `<p class="dai-c">${html}</p><div class="dk">${nut}</div>` : ""; };
      return M;
    };
    const the = (o, tt = "thuong") => { don(); khung.innerHTML = `<section class="man man-bao vao">${HS.theGiua(o)}</section>`; const goc = khung.firstElementChild; M = { goc, nv: L360.TH.song($(".tg-nv", goc), ctx.me.av, { tt, khung: "ban" }) }; return M; };
    const nutSo = (kieu = "phu") => { const c = cuaEm().length; return HS.nut("so", `Sổ tay${c ? ` <em class="va-dem">${c}</em>` : ""}`, kieu); };

    /* ---------- Điều tra: câu hỏi ---------- */
    const cau = async () => {
      const l = hang(), i = l[0], o = i == null ? null : oMoi(i), luot = (cau.luot = (cau.luot || 0) + 1);
      if (i == null || o == null) { const m = the({ de: "Em đã trả lời đúng hết câu của mình", chu: "Mở sổ tay, bàn với tổ và gạch bỏ dần nhé.", nut: nutSo("chinh") }, "reo"); m.loai = "het"; $("#so", m.goc).onclick = () => ban(false); return; }
      const q = await ctx.layCau(i).catch(() => null); if (dong || !s || s.b !== "dieutra" || luot !== cau.luot) return;
      if (!q) { const m = the({ de: "Chưa tải được câu hỏi", chu: "Em kiểm tra mạng nhé, máy đang thử lại." }, "ngac"); m.hen = setTimeout(() => M === m && cau(), 2500); return; }
      const m = man("man-hoi play", `<div class="h-cuon"><div class="h-de"><article class="de ac-qbox"></article></div><div class="tl ac-tl"></div></div>`), { goc, dk } = m, ngay = HS.Cau.ngay(q), ks = A.ks(q.type), du = daNgan() >= K;
      m.loai = "cau"; m.buoc = "hoi"; m.o = o;
      const c = (m.cau = HS.Cau.dung(goc, q, { v: nhap && nhap.o === o ? nhap.v : null, so: o >= A.L2 ? "Câu quay lại" : du ? "Luyện thêm" : `Ngăn ${daNgan() + 1}`, gui: () => c.du() && gui(c.v()), doi: (val, luon) => { if (luon) return void gui(val); nhap = { o, v: val }; const b = $("#send", dk); if (b) b.disabled = !c.du(); } }));
      m.huy = () => c.huy(); m.nut = () => { if (m.buoc !== "hoi") return; dk.innerHTML = nutSo() + (ngay ? "" : HS.nut("send", "Trả lời", "chinh", "", c.du() ? "" : "disabled")); $("#so", dk).onclick = () => ban(false); const b = $("#send", dk); if (b) b.onclick = () => gui(c.v()); }; m.nut();
      const gui = async (val) => {
        if (M !== m || m.buoc !== "hoi") return; m.buoc = "gui"; nhap = null; c.khoa(true); goc.classList.add("da-khoa"); HS.am("bam");
        const thoi = ctx.bapLau(() => M === m && m.buoc === "gui", (t, x) => m.bao("cho", `<b><span>${t}</span></b><small>${x}</small>`)); let ok = true;
        try { await ctx.gui(`ans/${uid}/${ctx.tr}/${o}`, { v: val, t: ctx.TS }); } catch (e) { ok = !!(await ctx.lay(`ans/${uid}/${ctx.tr}/${o}`).catch(() => null)); }
        thoi(); if (dong || M !== m) return;
        if (!ok) { m.buoc = "hoi"; m.bao("cho", `<b><span>Chưa gửi được</span></b><small>Em bấm gửi lại nhé.</small>`, HS.nut("lai", "Gửi lại", "chinh")); $("#lai", m.dai).onclick = () => gui(val); return; }
        AN[o] = { v: val, t: ctx.gio() }; const k = await ctx.layKhoa(i).catch(() => null), r = k ? (ks ? 1 : A.ratio(q.type, k.k, val, ctx.cfg.tf)) : null; AN[o].r = r; if (dong || M !== m) return;
        const dung = r === 1, lo = dung && ctx.cfg.exp !== false, lg = lo ? HS.Cau.loiGiai(k.e) : "", con = need() - (to().r % need()); m.buoc = "xong";
        goc.classList.add("fb", dung ? "fb-ok" : "fb-no"); c.cham({ k: dung ? k.k : null, es: lo ? k.es : null, r, lo: dung });
        m.bao(dung ? "dung" : "sai", `<b>${HS.ic(dung ? "dung" : "sai")}<span>${ks ? "Cảm ơn em" : dung ? "Đúng rồi" : "Chưa đúng"}</span></b><small>${!dung ? "Câu này sẽ quay lại sau, em nghĩ thêm nhé." : du ? "Tổ em đã mở đủ tám ngăn." : con <= 1 ? "Ngăn hồ sơ của tổ sắp mở." : `Ngăn ${daNgan() + 1} thêm một nấc.`}</small>`, lg ? HS.nut("giu", "Lời giải", "phu", "tin") : "");
        m.nv.doi(dung ? "reo" : "buon"); HS.am(dung ? "dung" : "sai");
        const pas = u.$$(".pa", goc), phien = $(".pa.ok", goc); if (dung && !it) { const nv = $(".nv", goc).getBoundingClientRect(); phien && HS.quet(phien, { t: 640, manh: 0.6 }); HS.no(nv.left + nv.width * 0.6, nv.top + nv.height * 0.4, 36, { goc: -58, xoe: 36, manh: 0.45 }); }
        // Tự sang câu, em không phải bấm; muốn đọc lời giải thì bấm "Lời giải", máy đứng lại chờ
        m.hen = setTimeout(() => M === m && cau(), dung ? 1700 : HS.Hoi.SAI);
        if (!dung) (m.dai.style.setProperty("--tu", `${HS.Hoi.SAI}ms`), m.dai.classList.add("chay"));
        if (lg) $("#giu", m.dai).onclick = () => { clearTimeout(m.hen); $(".dk", m.dai).innerHTML = HS.nut("tiep", "Tiếp", "chinh"); const b = $("#tiep", m.dai); b.onclick = cau; b.focus({ preventScroll: true }); loiGiai(goc, c, pas, u.html(lg)); };
      };
    };
    // Lời giải nằm trong khoảng trống của các phiến vừa tắt
    const loiGiai = (goc, c, pas, x) => {
      const tl = $(".tl", goc), hop = $(".pas", tl), giu = pas.filter((b) => b.matches(".ok,.no,.nua"));
      if (hop && HS.doc()) { pas.forEach((b) => giu.includes(b) || (b.hidden = true)); hop.classList.add("gon"); hop.append(x); }
      else if (hop) { const cot = getComputedStyle(hop).gridTemplateColumns.split(" ").length, t = HS.Hoi.oTrong(cot, pas.length, giu.map((b) => pas.indexOf(b))); pas.forEach((b, p) => ((b.style.gridColumn = (p % cot) + 1), (b.style.gridRow = Math.floor(p / cot) + 1))); if (t) { x.style.gridColumn = `${t[0]}/${t[1] + 1}`; x.style.gridRow = `${t[2]}/${t[3] + 1}`; hop.append(x); for (const z of [26, 24, 22, 20, 18]) { x.style.fontSize = z + "px"; if (x.scrollHeight <= x.clientHeight + 1) break; } } else $(".de", goc).append(x); }
      else (tl.classList.add("co-lg"), tl.append(x));
      c.vua(); HS.dong(x, [{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }], 260);
    };
    // Ngăn vừa mở và manh mối về tay em
    const manhMoi = ({ k, m: x }) => { const m = the({ nhan: `Ngăn ${k + 1} đã mở`, de: x.tx, chu: "Chỉ mình em có manh mối này. Em kể cho cả tổ nghe nhé.", nut: HS.nut("cat", "Cất vào sổ tay", "chinh") }, "reo"); m.loai = "mm"; const b = $("#cat", m.goc); b.onclick = () => (cho.length ? manhMoi(cho.shift()) : cau()); b.focus({ preventScroll: true }); HS.am("dung"); navigator.vibrate && navigator.vibrate([60, 60, 120]); if (!it) HS.no(innerWidth / 2, innerHeight * 0.3, 50, { goc: -90, xoe: 60, manh: 0.5 }); };

    /* ---------- Sổ tay và họp tổ: manh mối của em, chín thẻ để gạch bỏ ---------- */
    const theM = (i, hop) => `<div class="va-t" data-i="${i}"><button type="button" class="g" aria-pressed="false" aria-label="Gạch bỏ ${W.V.ds[i]}"><img alt=""><span><b>${W.V.ds[i]}</b>${W.V.o[i].map((g, d) => `<i>${W.V.dd[d][g]}</i>`).join("")}</span></button>${hop ? `<button type="button" class="kl">Chọn</button><span class="ph"></span>` : ""}</div>`;
    const ban = (hop) => {
      const l = cuaEm(), khac = to().giu.map((x, k) => { const p = x !== ngan && ctx.nguoi.find((y) => y.uid === x); return p ? `${k + 1}. ${u.esc(San.tenNgan(p.ten))}` : ""; }).filter(Boolean);
      const m = man(`man-va ${hop ? "va-hop" : ""}`, `<div class="va-b"><aside class="va-mm"><h2>Manh mối của em</h2>${l.length ? l.map(({ k, m: x }) => `<p><b>Ngăn ${k + 1}</b>${x.tx}</p>`).join("") : `<p class="trong">${hop ? "Em nghe các bạn đọc manh mối rồi gạch bỏ dần nhé." : "Chưa có manh mối nào về tay em. Trả lời đúng để tổ mở ngăn hồ sơ."}</p>`}${khac.length ? `<small>Các ngăn khác: ${khac.join(", ")}</small>` : ""}</aside><div class="va-ds">${W.V.ds.map((_, i) => theM(i, hop)).join("")}</div></div>`, hop ? "nghi" : "soi");
      m.loai = hop ? "hop" : "so"; m.mm = l.length; u.$$(".va-t", m.goc).forEach((e) => { const i = Number(e.dataset.i), im = $("img", e); anh(W.V, i).then((x) => (im.src = x)); $(".g", e).onclick = () => { bo.has(i) ? bo.delete(i) : bo.add(i); luuBo(); HS.am("bam"); veBan(); }; const kl = $(".kl", e); if (kl) kl.onclick = () => { if (s.b !== "hop") return; chon = i; bo.delete(i); luuBo(); PH = Object.assign({}, PH, { [uid]: i }); HS.am("bam"); veBan(); ctx.gui(`san/ph/1/${tm()}/${uid}`, i).catch((er) => console.warn(er)); }; });
      if (hop) { $(".nv-ten", m.goc).textContent = ""; if (!xemPh && tm() != null) { xemPh = true; tat.push(ctx.nghe(`san/ph/1/${tm()}`, (x) => { PH = x || {}; if (chon == null && PH[uid] != null) chon = Number(PH[uid]); veBan(); }, 2000)); } }
      else { m.dk.innerHTML = HS.nut("cau", "Làm câu tiếp", "chinh"); $("#cau", m.dk).onclick = cau; }
      veBan();
    };
    const veBan = () => {
      if (!M || !/hop|so/.test(M.loai)) return; const con = 9 - bo.size;
      u.$$(".va-t", M.goc).forEach((e) => {
        const i = Number(e.dataset.i); e.classList.toggle("bo", bo.has(i)); e.classList.toggle("chon", chon === i); $(".g", e).setAttribute("aria-pressed", bo.has(i)); const kl = $(".kl", e), p = $(".ph", e); if (!kl) return; kl.textContent = chon === i ? "Đã chọn" : "Chọn";
        const ds = u.entries(PH).filter(([id, x]) => Number(x) === i && id !== uid).map(([id]) => ctx.nguoi.find((y) => y.uid === id.slice(0, 10))).filter(Boolean), k = ds.map((x) => x.uid).join(); if (p._k !== k) { p._k = k; p.innerHTML = ds.slice(0, 3).map((x) => `<img src="${L360.TH.anh(x.av, { khung: "dau", co: 72, mau2: doi().m })}" alt="${u.esc(San.tenNgan(x.ten))}">`).join("") + (ds.length > 3 ? `<b>+${ds.length - 3}</b>` : ""); }
      });
      if (M.loai === "hop") M.goc.classList.add("co-huong"), ($(".nv-b", M.goc).innerHTML = `<p class="va-hd">${chon == null ? `Chạm thẻ để gạch bỏ, còn <b>${con}</b> thẻ. Bấm Chọn ở thẻ em tin là đúng.` : `Em chọn <b>${W.V.ds[chon]}</b>. Vẫn đổi được tới khi hết giờ.`}</p>`);
    };

    /* ---------- Phá án, kết trận ---------- */
    const pha = (e) => {
      const B = buocPha(W), k = Math.min(B.length, Math.floor(e / NHO)), x = B[k] ? W.mm[B[k].i] : null, id = `pha${k}`; if (buoc === id) return; buoc = id;
      if (x) return void the({ nhan: `Manh mối ${k + 1}`, de: `Loại: <b>${nho1(W.V.dd[x.d][x.g])}</b>`, chu: x.tx }, "soi");
      const kl = so(s.kl)[tm()], ok = kl === W.dap, m = the({ nhan: "Đáp án", de: W.V.ds[W.dap], chu: ok ? "Tổ em chỉ đúng!" : kl == null || kl < 0 ? "Tổ em chưa kịp chọn." : `Tổ em đã chọn ${W.V.ds[kl]}.`, them: `<img class="va-anh" alt="">` }, ok ? "reo" : "ngac"); anh(W.V, W.dap).then((d) => { const im = $(".va-anh", m.goc); if (im) im.src = d; }); if (ok) { HS.am("dung"); if (!it) HS.no(innerWidth / 2, innerHeight * 0.4, 80, { goc: -90, xoe: 60 }); }
    };
    const ket = () => {
      const kl = so(s.kl)[tm()], ok = kl === W.dap, l = Object.values(AN).filter((a) => a.r === 1).length, mm = Math.max(0, so(s.tt)[tm()] || 0, daNgan());
      const m = the({ nhan: `Đáp án: ${W.V.ds[W.dap]}`, de: ok ? "Tổ em phá án!" : kl == null || kl < 0 ? "Vụ án còn bỏ ngỏ" : "Tổ em chỉ nhầm rồi", chu: W.V.ket, them: `<div class="tt-so"><p><b>${l}</b>câu đúng</p><p><b>${mm}</b>manh mối của tổ</p></div>`, nut: HS.nut("xemkq", "Xem lại bài làm", "chinh") }, ok ? "reo" : "vui"); $("#xemkq", m.goc).onclick = () => ctx.xong();
    };

    /* ---------- Mạch ---------- */
    const nhip = () => {
      s = ctx.san; if (dong) return; San.nhanDau(); if (!san) return;
      if (!s) { if (buoc !== "cho") { buoc = "cho"; the({ de: tm() == null ? "Đang chia tổ" : `Em ở tổ ${doi().ten}`, chu: tm() == null ? "" : "Tìm các bạn cùng tổ và ngồi gần nhau nhé." }, "vui"); } return; }
      if (!W || W.V.id !== s.v) W = vu(ctx);
      const e = (ctx.gio() - s.t) / 1000;
      if (s.b === "mo") { if (buoc !== "mo") { buoc = "mo"; the({ nhan: W.V.noi, de: W.V.hoi, chu: W.V.ke }, "ngac"); if (ctx.layHetCau) ctx.layHetCau(); } }
      else if (s.b === "dieutra") {
        const moi = cuaEm().filter((x) => !daMo.has(x.k)); moi.forEach((x) => daMo.add(x.k));
        if (buoc !== "dt") { buoc = "dt"; cau(); } // mở lại trang: manh mối cũ nằm sẵn trong sổ tay
        else { cho.push(...moi); if (moi.length && M && M.nut) M.nut(); }
        if (cho.length && M && M.loai !== "mm" && M.buoc !== "gui") { if (M.loai === "cau" && M.buoc === "hoi" && M.cau) { const v = M.cau.v(); if (v) nhap = { o: M.o, v }; } manhMoi(cho.shift()); }
        HS.Dau.gio(s.d - e, s.d);
      } else if (s.b === "hop") { if (buoc !== "hop" || (M && M.loai === "hop" && M.mm !== cuaEm().length)) { buoc = "hop"; cho.length = 0; ban(true); } HS.Dau.gio(s.d - e, s.d); }
      else { if (buoc === "hop" || buoc === "dt") HS.Dau.gio(0, 0); if (s.b === "pha") pha(e); else if (s.b === "ket" && buoc !== "ket") { buoc = "ket"; HS.Dau.gio(0, 0); ket(); } }
    };
    const h = setInterval(nhip, 200);
    return { capNhat: nhip, huy() { dong = true; clearInterval(h); San.nhanDau(true); tat.forEach((f) => f()); don(); HS.Dau.gio(0, 0); el.innerHTML = ""; } };
  };
})();
