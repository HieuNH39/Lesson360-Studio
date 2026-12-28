/* 360° Arena – máy học sinh: kết quả, xem lại từng câu, luyện lại câu sai, thẻ ghi nhớ.
   Phần trăm và lời khen tính trên TẤT CẢ câu của phiên (A.phanTram), câu chưa làm là chưa nắm. */
(function () {
  const L360 = window.L360, u = L360.u, S = L360.store, A = L360.Arena, HS = L360.HS, G = HS.G, TD = () => L360.TD;
  const KQ = (HS.KQ = {});
  let kyCu = "", daNo = "", keyHet = "";
  const taiQ = async () => u.entries((await S.get(G.p("q")).catch(() => null)) || {}).forEach(([i, q]) => (G.Q[i] = A.norm(q)));
  // Câu trả lời gần nhất của em qua mọi lượt
  const cuoi = (i) => { const l = A.cacLan(G.D(), G.uid).filter((x) => x.i === i); return l.length ? l[l.length - 1].v : undefined; };
  const chuaDung = () => {
    if (G.khu() === "tinh") return G.tinh().con;
    return (G.suaSai() && G.WR ? G.WR : Array.from({ length: G.M.n }, (_, i) => i)).filter((i) => { const q = G.Q[i]; return q && q.type !== "essay" && !A.ks(q.type) && (!G.cua(i) || (G.K[i] && G.cham(i) !== 1)); });
  };

  KQ.mo = async () => {
    const M = G.M, het = G.het(), khu = G.khu(), mo = M.review === 2 && het;
    // Hết phiên và thầy cô cho xem đáp án: tải đủ đề, đáp án, điểm chấm tay một lần
    if (mo && keyHet !== G.ma + G.tr) {
      keyHet = G.ma + G.tr;
      const [k, g] = await Promise.all([S.get(G.p("key")).catch(() => null), S.get(G.p(`gr/${G.uid}`)).catch(() => null)]);
      u.entries(k).forEach(([i, x]) => (G.K[i] = x));
      if (g) G.GRA = g;
    }
    if ((M.review >= 1 && het) || (!het && !Object.keys(G.Q).length)) if (Object.keys(G.Q).length < M.n) await taiQ();
    if (M.show >= 1 && !M.edit && !G.dan()) await G.taiKhoaCu();
    if (!G.C.r && !G.LB && M.mode === "toc" && G.DONE && !G.nha() && khu === "nhip") await G.layLb();
    if (!(G.DONE || G.het()) || !G.P) return;

    const T = khu === "tinh" ? G.tinh() : null, R = G.run(), biet = (M.show >= 1 && !M.edit) || mo, sai = chuaDung(), lam = u.vals(R.items).filter((x) => x.v != null).length;
    const cr = G.C.r ? String(G.C.r).split(",").map(Number) : null, row = khu !== "nhip" ? null : cr ? { h: cr[0], s: cr[1], c: cr[2], dh: cr[3], n: cr[4] || 0 } : u.vals(G.LB || {}).find((r) => r && r.u === G.uid);
    // Có vòng sửa thì tính cả câu đã đúng ở vòng trước
    const nT = Math.max(1, u.vals(G.Q).filter((q) => q && !A.ks(q.type)).length || M.n), pt = T ? Math.round(T.p * 100) : !biet ? null : G.suaSai() ? Math.round(((nT - sai.length) / nT) * 100) : A.phanTram(R);
    const va = A.va(M), conLuot = !het && (M.tries === 0 || G.tr < (M.tries || 1)), vong = khu === "nhip" && va && conLuot && sai.length, lamLai = khu !== "tinh" && !va && conLuot && M.mode === "toc" && !G.dan();
    const xemDc = u.vals(R.items).some((x) => x.v != null) && ((M.review >= 1 && het) || (M.show === 2 && !M.edit)), luyen = !vong && khu !== "tinh" && M.mode === "toc" && !G.dan() && M.show === 2 && sai.filter((i) => G.K[i]).length;
    const thuoc = mo ? Object.keys(G.Q).filter((i) => G.K[i] && G.Q[i].type !== "essay" && !A.ks(G.Q[i].type)) : [];
    const hang = row && row.h && (row.h <= 3 || !row.n || row.h <= row.n / 2) ? row.h : 0; // chỉ báo hạng cho nửa trên của lớp
    const ky = JSON.stringify([G.ma, G.tr, het, pt, G.C.r, G.C.bd, G.aw, G.awNhan, G.C.tm, sai.length, xemDc, thuoc.length, G.P.av, T && G.ST.lop]);
    if (HS.tenMan() === "kq" && ky === kyCu) return;
    const dau = HS.tenMan() !== "kq";
    kyCu = ky;

    const khen = T ? (T.dinh ? "Em đã vững cả bài!" : `Em đã vững ${T.vung} trên ${T.tong} câu`) : pt == null ? (G.DONE ? "Em đã nộp bài" : "Phiên đã kết thúc") : pt >= 90 ? "Xuất sắc!" : pt >= 70 ? "Làm tốt lắm!" : pt >= 40 ? "Khá ổn rồi!" : "Mình cùng xem lại nhé";
    const phu = T ? (T.dinh ? (T.sua ? `Có ${T.sua} câu em từng sai rồi tự sửa đúng. Kiên trì lắm!` : "Đúng hết ngay từ lần đầu, quá vững!") : "Trận đã kết thúc. Những câu dang dở vẫn chờ em chinh phục.") : pt == null ? "Kết quả hiện khi thầy cô cho xem." : pt >= 90 ? "Em nắm rất chắc bài này." : pt >= 70 ? "Chỉ còn vài chỗ cần xem lại." : pt >= 40 ? "Xem lại câu sai rồi thử lần nữa nhé." : "Đọc lời giải từng câu rồi làm lại, lần sau sẽ khác.";
    const diem = khu === "nhip" ? (row ? row.s : biet && !G.dan() ? G.tong(R) : biet ? R.game : null) : null, giay = lam && R.ms && khu === "nhip" ? Math.round(R.ms / lam / 1000) : 0;
    const o = (b, t, c = "") => `<div class="${c}"><b>${b}</b><span>${t}</span></div>`;
    const so = T ? [o(`${T.vung}<small>/${T.tong}</small>`, "câu đã vững", "d"), T.sua ? o(T.sua, "câu sửa được", "n") : "", o(T.kq.length, "lần trả lời")] : pt == null ? [o(`${lam}<small>/${M.n}</small>`, "câu đã làm")] : [diem != null ? o(HS.so(diem), "điểm", "n") : "", o(`${nT - sai.length > R.ok || G.suaSai() ? nT - sai.length : R.ok}<small>/${nT}</small>`, "câu đúng", "d"), hang ? o(`${hang}${row.n ? `<small>/${row.n}</small>` : ""}`, "hạng") : "", R.best > 2 ? o(R.best, "chuỗi đúng") : "", giay ? o(`${giay}<small>s</small>`, "mỗi câu") : ""];
    const bds = String(G.C.bd || "").split(",").filter((x) => A.BD[x]), lop = T && G.ST.lop && G.ST.lop.n > 1 ? G.ST.lop : null, thaDuoc = T && T.dinh && !het && M.kind === "live";
    const xu = M.mode === "toc" && !L360.xem ? (G.aw ? (G.awNhan || TD().cl[G.ma] ? `<p class="xu-n">Em nhận được ${TD().xu(G.aw)}</p>` : TD().member() ? `<p class="xu-n">${TD().xu(G.aw)}</p>` : `<p class="xu-n">Em được ${TD().xu(G.aw)}. ${HS.nut("", "Đăng nhập để giữ xu", "chu", "", "data-gg")}</p>`) : het ? "" : `<p class="nho">${G.nha() ? "Xu được cộng khi thầy cô xem kết quả." : "Xu được cộng khi thầy cô kết thúc phiên."}</p>`) : "";
    // Một việc chính: sửa câu sai, làm lại, hoặc xem lại
    const chinh = vong ? HS.nut("again", `Sửa ${sai.length} câu sai`, "chinh", "lap") : luyen ? HS.nut("luyen", `Luyện lại ${luyen} câu sai`, "chinh", "lap") : lamLai ? HS.nut("again", `Làm lại${M.tries ? ` (lượt ${G.tr + 1}/${M.tries})` : ""}`, "chinh", "lap") : thaDuoc ? HS.nut("day", "Thả dây cho bạn", "chinh", "noi") : xemDc ? HS.nut("xl", "Xem lại từng câu", "chinh", "the") : "";
    const phuNut = [chinh.includes('id="xl"') || !xemDc ? "" : HS.nut("xl", "Xem lại từng câu", "phu", "the"), lamLai && !chinh.includes("again") ? HS.nut("again", "Làm lại từ đầu", "phu", "lap") : "", thuoc.length ? HS.nut("tn", "Thẻ ghi nhớ", "phu", "the") : "", M.mode === "toc" && !L360.xem ? HS.nut("", "Tủ đồ", "phu", "tudo", "data-td") : "", het && !L360.xem ? `<a class="nut phu" href="arenachoi.html${/che-do=dien-tap/.test(location.search) ? "?che-do=dien-tap&dev=1" : ""}">${HS.ic("nha")}<span>Nhập mã khác</span></a>` : ""].join("");
    HS.chuDe(A.cd(M), { nghiem: khu === "thi" || !!G.cfg().calm });
    const r = HS.man("kq res", `<div class="kq-n"><i class="vong"></i><div id="nv"></div><p><b>${u.esc(G.ten())}</b>${G.C.tm != null && G.cfg().team ? A.team(G.C.tm) : ""}</p></div>
      <div class="kq-t"><p class="nhan">${u.esc(M.title)}</p><h1>${khen}</h1><p class="kq-p">${phu}</p>
        ${pt != null ? `<div class="kq-b" role="img" aria-label="${pt}%"><u style="--p:${pt / 100}"></u><b style="left:${Math.max(7, Math.min(93, pt))}%">${pt}%</b>${T ? [25, 50, 75].map((x) => `<i style="left:${x}%"></i>`).join("") : ""}</div>` : ""}
        <div class="kq-s">${so.join("")}</div>
        ${lop ? `<p class="cl-l">Cả lớp đã vững <b>${Math.round((lop.p || 0) * 100)}%</b>, mục tiêu ${Math.round((lop.g || 0.8) * 100)}%. ${lop.dich ? `${lop.dich} bạn đã lên đỉnh.` : ""}</p>` : ""}
        ${vong ? `<p class="kq-g">Sửa đúng câu nào, em được cộng nửa số điểm câu đó.</p>` : luyen ? `<p class="kq-g">Luyện thêm để nhớ lâu, phần này để tự luyện, giữ nguyên điểm.</p>` : thaDuoc ? `<p class="kq-g">Bạn đang kẹt sẽ được bớt một phương án sai.</p>` : ""}
        <div class="kq-d">${chinh}${phuNut}</div>
        ${bds.length ? `<div class="kq-h"><h2>Huy hiệu em đạt được</h2><div>${bds.map((x) => `<figure>${A.badge(x, 72)}<figcaption>${A.BD[x].ten}</figcaption></figure>`).join("")}</div></div>` : ""}${xu}</div>
      ${M.mode === "toc" && M.kind === "live" && !het && G.cfg().em ? `<div class="bc ac-em" role="group" aria-label="Thả biểu cảm">${u.entries(A.EM).map(([x, h]) => `<button type="button" data-em="${x}" data-im="1">${h}</button>`).join("")}</div>` : ""}`, { che: "vua", vao: dau });
    const vui = pt == null || pt >= 40, s = HS.song(u.$("#nv", r), G.P.av, vui ? "reo" : "thuong");
    setTimeout(() => u.$("#nv", r) && r.isConnected && s.doi("vui"), 2200);
    if (dau) HS.am(vui ? "dich" : "mo");
    if ((T ? T.dinh : hang === 1 || pt === 100) && daNo !== G.ma + G.tr) { daNo = G.ma + G.tr; setTimeout(() => { const z = u.$(".kq-n", r); if (z) { const b = z.getBoundingClientRect(); HS.no(b.left + b.width / 2, b.top + b.height * 0.4, 90, { manh: 1.2 }); } }, 350); }
    HS.Vao.ganTk(r, () => { kyCu = ""; HS.ve(true); });
    HS.Vao.ganBc(r);
    const bam = (id, f) => { const b = u.$("#" + id, r); if (b) b.onclick = () => f(b); };
    bam("xl", () => KQ.xem(mo));
    bam("tn", () => KQ.the(thuoc.sort((a, b) => (G.cua(a) ? G.cham(a) : 0) - (G.cua(b) ? G.cham(b) : 0) || a - b)));
    bam("luyen", () => KQ.luyen(sai.filter((i) => G.K[i])));
    bam("day", async (b) => { b.disabled = true; await S.set(G.p(`on/${G.uid}/day`), S.TS).then(() => u.toast("Em đã thả dây. Một bạn đang kẹt sẽ nhận được.", "ok", 3200), () => u.toast("Chưa thả được dây. Em thử lại nhé.", "bad")); setTimeout(() => b.isConnected && (b.disabled = false), 20500); });
    bam("again", async (b) => { b.disabled = true; HS.Lam.moi(); HS.Thi.moi(); kyCu = ""; await G.luotMoi(va ? sai : null, va ? (G.G0 == null ? null : G.tong(R)) : 0); });
  };

  /* ---------- Xem lại từng câu ---------- */
  // het: hết phiên, được xem đáp án mọi câu; chưa hết thì chỉ các câu em đã làm và đã được báo đáp án
  KQ.xem = (het) => {
    const lo = het || G.M.show === 2, ds = Array.from({ length: G.M.n }, (_, i) => i).filter((i) => G.Q[i] && (G.M.review >= 1 && G.het() ? true : G.cua(i) && G.K[i]));
    let loc = "all";
    const v = Object.fromEntries(ds.map((i) => [i, cuoi(i)])), r = Object.fromEntries(ds.map((i) => { const q = G.Q[i], g = u.get(G.GRA, `${G.tr}/${i}`); return [i, q.type === "essay" ? (g != null ? Number(g) : null) : G.K[i] && v[i] != null ? A.ratio(q.type, G.K[i].k, v[i], G.cfg().tf) : A.ks(q.type) ? null : v[i] == null ? -1 : null]; }));
    const sai = ds.filter((i) => r[i] != null && r[i] < 1), kh = (i) => (r[i] == null ? "c" : r[i] === 1 ? "d" : r[i] > 0 ? "m" : r[i] < 0 ? "0" : "s"), CHU = { c: "Đã gửi", d: "Đúng", m: "Đúng một phần", s: "Chưa đúng", 0: "Chưa làm" };
    const h = HS.hop(`<header class="xl-h"><h2>Xem lại từng câu</h2>${sai.length && sai.length < ds.length ? `<div class="vien" role="group"><button type="button" data-l="all" class="on">Tất cả ${ds.length}</button><button type="button" data-l="sai">Chưa đúng ${sai.length}</button></div>` : ""}</header><div class="xl"></div>`, { ten: "Xem lại từng câu", cls: "to" });
    const hop = u.$(".xl", h.el);
    // Dựng dần khi cuộn tới để máy yếu khỏi khựng lúc mở bộ câu dài
    const io = window.IntersectionObserver ? new IntersectionObserver((l) => l.forEach((x) => x.isIntersecting && (io.unobserve(x.target), dung(x.target))), { root: hop, rootMargin: "600px" }) : null;
    const dung = (e) => {
      const i = Number(e.dataset.i), k = G.K[i] || {}, q = G.Q[i], c = HS.Cau.dung(e, q, { v: v[i], xem: "gon", so: `Câu ${i + 1}`, phu: `<b class="k-${kh(i)}">${CHU[kh(i)]}</b>` });
      if (lo && G.K[i] && q.type !== "essay") c.cham({ k: k.k, es: k.es, r: v[i] == null ? null : r[i], lo: true });
      e.insertAdjacentHTML("beforeend", (lo ? HS.Cau.loiGiai(k.e) : "") + (lo && q.type === "essay" ? `${r[i] != null ? `<p class="dap-an"><span>Điểm</span><b>${u.round1(r[i] * (q.pt || 1))}/${q.pt || 1}</b></p>` : ""}${HS.Cau.loiGiai(k.g, "Gợi ý chấm")}` : ""));
    };
    const ve = () => { hop.innerHTML = (loc === "sai" ? sai : ds).map((i) => `<section class="xl-c" data-i="${i}"><article class="de"></article><div class="tl"></div></section>`).join(""); hop.scrollTop = 0; u.$$(".xl-c", hop).forEach((e) => (io ? io.observe(e) : dung(e))); };
    u.$$("[data-l]", h.el).forEach((b) => (b.onclick = () => { loc = b.dataset.l; u.$$("[data-l]", h.el).forEach((x) => x.classList.toggle("on", x === b)); ve(); }));
    ve();
  };

  /* ---------- Luyện lại câu sai ---------- ngay trên máy em, không ghi gì lên phòng: sai thì câu quay lại cuối hàng, đúng hết thì xong */
  KQ.luyen = (ds) => {
    const n = ds.length, lan = {};
    let hang = ds.slice(), xong = 0;
    HS.lopDau.hidden = true;
    const ve = () => {
      if (!hang.length) {
        const r = HS.man("conlai xongl", `<div class="cl"><p class="nhan">Luyện lại câu sai</p><h1>Xong cả <b>${n} câu</b>!</h1><p>Những câu từng sai giờ em đã làm đúng. Mai xem lại một lần nữa là nhớ rất lâu.</p>${HS.nut("ve", "Về kết quả", "chinh")}</div><div class="cl-n" id="nv"></div>`, { che: "vua" });
        HS.song(u.$("#nv", r), G.P.av, "reo");
        HS.am("dich");
        HS.no(innerWidth / 2, innerHeight * 0.4, 80);
        u.$("#ve", r).onclick = thoat;
        return;
      }
      const i = hang[0], q = G.Q[i], k = G.K[i], l = (lan[i] = (lan[i] || 0) + 1), ngay = HS.Cau.ngay(q);
      const r = HS.man("hoi luyen", `<article class="de"></article><div class="tl"></div><div class="nv"><div class="nv-h"></div><div class="nv-b" role="status"></div></div><div class="dk"></div><div class="luyen-t"><button type="button" class="tron" id="thoat" aria-label="Thôi luyện">${HS.ic("sai")}</button><i><u style="transform:scaleX(${xong / n})"></u></i><b>${xong}/${n}</b></div>`, { che: "dam" });
      const nv = HS.doc() ? { doi() {} } : HS.song(u.$(".nv-h", r), G.P.av, "thuong"), dk = u.$(".dk", r), tl = u.$(".tl", r);
      let khoa = false;
      const cham = (v) => {
        if (khoa) return;
        khoa = true;
        const x = A.ratio(q.type, k.k, v, G.cfg().tf), ok = x === 1;
        c.cham({ k: k.k, es: k.es, r: x, lo: true });
        hang.shift();
        ok ? xong++ : hang.push(i);
        r.classList.add("fb", ok ? "fb-ok" : "fb-no");
        nv.doi(ok ? "vui" : "buon");
        HS.am(ok ? "dung" : "sai");
        u.$(".luyen-t u", r).style.transform = `scaleX(${xong / n})`;
        u.$(".luyen-t b", r).textContent = `${xong}/${n}`;
        u.$(".nv-b", r).innerHTML = `${HS.doc() ? HS.dau(G.P.av, 56, ok ? "reo" : "buon") : ""}<div class="loi-n"><b>${ok ? "Đúng rồi!" : "Chưa đúng"}</b><span>${ok ? (l > 1 ? "Lần này em nhớ rồi." : "") : "Câu này sẽ quay lại lần nữa."}</span></div>`;
        r.classList.add("co-loi");
        const lg = HS.Cau.loiGiai(k.e);
        if (lg) setTimeout(() => { if (!r.isConnected) return; const e = u.html(lg), pas = u.$$(".pa", tl), giu = pas.filter((b) => b.matches(".ok,.no")); giu.forEach((b) => (b.style.height = Math.min(b.offsetHeight, 132) + "px")); HS.truot(giu, () => { tl.classList.add("gon"); pas.forEach((b) => giu.includes(b) || (b.hidden = true)); tl.append(e); c.vua(); }, 260); }, /^(ghep|sapxep|phanloai)$/.test(q.type) && !ok ? 1500 : 300);
        dk.innerHTML = HS.nut("next", hang.length ? "Câu tiếp" : "Hoàn thành", "chinh", ">tiep");
        r.classList.add("co-dk");
        u.$("#next", dk).onclick = ve;
        u.$("#next", dk).focus({ preventScroll: true });
        c.vua();
      };
      const c = HS.Cau.dung(r, q, { ord: /^(mcq|multi)$/.test(q.type) && !q.fix ? u.shuffle(q.opts.map((_, j) => j), `${G.uid}luyen${i}.${l}`) : null, v: HS.Cau.dau(q), so: `${HS.ic("lap")} Luyện lại`, gui: () => HS.Cau.du(q, c.v()) && cham(c.v()), doi: (v, luon) => { const b = u.$("#send", dk); if (b) b.disabled = !HS.Cau.du(q, v); luon && cham(v); } });
      HS.don(() => c.huy());
      if (!ngay) { dk.innerHTML = HS.nut("send", "Trả lời", "chinh", "", HS.Cau.du(q, c.v()) ? "" : "disabled"); r.classList.add("co-dk"); u.$("#send", dk).onclick = () => cham(c.v()); c.vua(); }
      u.$("#thoat", r).onclick = thoat;
      r._so = (j) => c.so(j);
    };
    const phim = (e) => { const m = HS.manEl(); if (!m || !m._so || /^(INPUT|TEXTAREA)$/.test(e.target.tagName) || u.$(".hop-n,.anh-n")) return; const s = /^(?:Digit|Numpad)([1-6])$/.exec(e.code || ""); if (s) m._so(s[1] - 1); else if (e.key === "Enter" && e.target.tagName !== "BUTTON") { const b = u.$("#next,#send", m); b && !b.disabled && b.click(); } };
    const thoat = () => { KQ.dangLuyen = false; document.removeEventListener("keydown", phim); kyCu = ""; HS.ve(true); };
    KQ.dangLuyen = true;
    document.addEventListener("keydown", phim);
    ve();
  };

  /* ---------- Thẻ ghi nhớ ---------- mặt trước là câu hỏi, lật ra đáp án. Câu chưa thuộc quay lại cuối chồng cho đến khi thuộc hết */
  KQ.the = (ds) => {
    let q = ds.slice(), xong = 0, lat = false;
    const el = u.html(`<div class="tn" role="dialog" aria-modal="true" aria-label="Thẻ ghi nhớ"></div>`);
    const sau = (i) => { const x = G.Q[i], k = G.K[i].k, ks = String(k).split(",").map(Number); return `${x.type === "tf" ? `<ul class="tn-tf">${x.opts.map((t, j) => `<li><b class="${String(k)[j] === "1" ? "d" : "s"}">${String(k)[j] === "1" ? "Đúng" : "Sai"}</b><span>${A.clean(t)}</span></li>`).join("")}</ul>` : A.choice(x.type) ? ks.map((j) => `<p class="tn-da">${A.clean(x.opts[j])}</p>`).join("") : `<p class="tn-da nho">${u.esc(A.vText(x, k))}</p>`}${HS.Cau.loiGiai(G.K[i].e)}`; };
    const truoc = (i) => { const x = G.Q[i]; return `${A.plain(x.mat) ? `<div class="tn-tl">${A.clean(x.mat)}</div>` : ""}${/^data:image|^https:/.test(x.img || "") ? `<img src="${u.esc(x.img)}" alt="">` : ""}<div class="tn-q">${A.clean(x.q).replace(/\[\[\d+\]\]/g, "<u>____</u>")}</div>${x.type === "tf" ? `<ul class="tn-tf">${x.opts.map((t, j) => `<li><b>${"abcdefgh"[j]}</b><span>${A.clean(t)}</span></li>`).join("")}</ul>` : ""}`; };
    const dong = () => (document.removeEventListener("keydown", phim, true), el.remove());
    const ke = (ok) => { if (!lat) return void ((lat = true), ve()); const i = q.shift(); ok ? xong++ : q.push(i); lat = false; HS.am(ok ? "dung" : "bam"); ve(ok ? "ok" : "no"); };
    const phim = (e) => { if (e.key === "Escape") dong(); else if (e.key === " " || e.key === "Enter") (e.preventDefault(), q.length ? ((lat = !lat), ve()) : dong()); else if (e.key === "ArrowRight") ke(true); else if (e.key === "ArrowLeft") ke(false); else return; e.stopPropagation(); };
    const ve = (vao = "") => {
      const c0 = u.$(".tn-c", el);
      if (c0 && !vao && q.length) return c0.classList.toggle("lat", lat), u.$(".tn-f", el).classList.toggle("lat", lat);
      el.innerHTML = `<header><b>${xong}/${ds.length} thẻ đã thuộc</b><i><u style="transform:scaleX(${xong / ds.length})"></u></i><button type="button" class="tron" aria-label="Đóng">${HS.ic("sai")}</button></header>${q.length ? `<div class="tn-c ${vao}" role="button" tabindex="0" aria-label="Lật thẻ"><div class="tn-m"><small>Câu ${Number(q[0]) + 1}</small><div>${truoc(q[0])}</div><em>Chạm để xem đáp án</em></div><div class="tn-m sau"><small>Đáp án</small><div>${sau(q[0])}</div></div></div><footer class="tn-f">${HS.nut("", "Chưa thuộc", "phu", "lap", "data-k=0")}${HS.nut("", "Đã thuộc", "chinh", "dung", "data-k=1")}</footer>` : `<div class="tn-x"><h2>Em đã thuộc cả ${ds.length} thẻ</h2>${HS.nut("", "Học lại từ đầu", "phu", "lap", "data-h")}${HS.nut("", "Đóng", "chinh", "", "data-d")}</div>`}`;
      u.$("header button", el).onclick = dong;
      const c = u.$(".tn-c", el);
      if (c) ((c.onclick = () => { lat = !lat; HS.am("bam"); ve(); }), u.$$("[data-k]", el).forEach((b) => (b.onclick = () => ke(b.dataset.k === "1"))));
      else ((u.$("[data-h]", el).onclick = () => ((q = ds.slice()), (xong = 0), (lat = false), ve())), (u.$("[data-d]", el).onclick = dong), HS.no(innerWidth / 2, innerHeight * 0.45, 70), HS.am("dich"));
    };
    document.addEventListener("keydown", phim, true);
    document.body.append(el);
    ve();
  };
})();
