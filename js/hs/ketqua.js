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

  // Hạng, điểm của em. Trận còn chạy thì theo bảng mới nhất; hết trận thì theo bản chốt của máy thầy cô
  const hangCua = () => {
    const c = G.C.r ? String(G.C.r).split(",").map(Number) : null, l = u.vals(G.LB || {}).filter((x) => x && x.u), e = l.find((x) => x.u === G.uid), a = c && { h: c[0], s: c[1], c: c[2], n: c[4] || 0 }, b = e && { h: Number(e.h) || 0, s: Number(e.s) || 0, c: Number(e.c) || 0, n: l.length };
    return G.het() ? a || b : b || a;
  };
  const oHang = (x) => `${x.h}${x.n ? `<small>/${x.n}</small>` : ""}`;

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

    const T = khu === "tinh" ? G.tinh() : null, R = G.run(), biet = (M.show >= 1 && !M.edit) || mo, sai = chuaDung(), row = khu === "nhip" && G.cfg().lb !== false ? hangCua() : null;
    const tinhDc = R.items.filter((x) => !A.ks((G.Q[x.i] || {}).type)), lam = tinhDc.filter((x) => x.v != null);
    const nT = Math.max(1, u.vals(G.Q).filter((q) => q && !A.ks(q.type)).length || M.n), daDung = G.suaSai() ? nT - sai.length : lam.filter((x) => x.r === 1).length; // có vòng sửa thì tính cả câu đã đúng ở vòng trước
    const pt = T ? Math.round(T.v * 100) : !biet ? null : G.suaSai() ? Math.round((daDung / nT) * 100) : A.phanTram(R);
    const va = A.va(M), conLuot = !het && (M.tries === 0 || G.tr < (M.tries || 1)), vong = khu === "nhip" && va && conLuot && sai.length, lamLai = khu !== "tinh" && !va && conLuot && M.mode === "toc" && !G.dan();
    const daLam = Object.keys(G.bay()).filter((x) => Number(x) < A.L2).length, xemDc = u.vals(G.AA).some((x) => Object.keys(x || {}).length) && ((M.review >= 1 && het) || (M.show === 2 && !M.edit)), luyen = !vong && khu !== "tinh" && M.mode === "toc" && !G.dan() && M.show === 2 && sai.filter((i) => G.K[i]).length;
    const thuoc = mo ? Object.keys(G.Q).filter((i) => G.K[i] && G.Q[i].type !== "essay" && !A.ks(G.Q[i].type)) : [];
    const ky = JSON.stringify([G.ma, G.tr, het, pt, het && G.C.r, G.C.bd, G.aw, G.awNhan, G.C.tm, sai.length, xemDc, thuoc.length, G.P.av, T && G.ST.lop, HS.duocCho()]);
    if (HS.tenMan() === "kq" && ky === kyCu) return;
    const dau = HS.tenMan() !== "kq";
    kyCu = ky;

    /* ----- Lời khen, hai con số chính ----- */
    const ten = u.esc(A.short(G.cfg().anon ? G.ten() : G.P.name)).replace(/ /g, "\u00a0"); // tên không bị ngắt dòng
    const khen = T ? (T.dinh ? `Lên tới đỉnh rồi, ${ten}!` : `Em đã vững ${T.vung} câu, ${ten}`) : pt == null ? (G.DONE ? `Em đã nộp bài rồi, ${ten}!` : "Phiên đã kết thúc") : pt >= 90 ? `Xuất sắc, ${ten}!` : pt >= 70 ? `Làm tốt lắm, ${ten}!` : pt >= 40 ? `Khá ổn rồi, ${ten}!` : `Mình cùng xem lại nhé, ${ten}!`;
    const phu = T ? (T.dinh ? (T.sua ? `Có ${T.sua} câu em từng sai rồi tự sửa đúng.` : "Đúng hết ngay từ lần đầu.") : "Những câu còn lại vẫn chờ em chinh phục.") : pt == null ? "Kết quả hiện khi thầy cô cho xem." : pt >= 90 ? "Em nắm rất chắc bài này." : pt >= 70 ? "Chỉ còn vài chỗ cần xem lại." : pt >= 40 ? "Em xem lại câu sai rồi thử lần nữa nhé." : "Em đọc lời giải từng câu rồi luyện lại nhé.";
    const diem = khu !== "nhip" ? null : het && row ? row.s : biet && !G.dan() ? G.tong(R) : row ? row.s : biet ? R.game : null, cham10 = khu === "thi" && pt != null;
    const o = (b, t, c = "") => `<p class="${c}"><b>${b}</b><span>${t}</span></p>`;
    const so = T ? [o(`${T.vung}<small>/${T.tong}</small>`, "Đã vững"), T.sua ? o(T.sua, "Tự sửa đúng") : ""] : pt == null ? [o(`${daLam}<small>/${M.n}</small>`, "Câu đã làm")]
      : cham10 ? [o(`${u.round1(R.d10)}<small>/10</small>`.replace(".", ","), "Điểm"), o(`${daDung}<small>/${nT}</small>`, "Câu đúng")]
      : [row && row.h ? o(oHang(row), het ? "Thứ hạng" : "Hạng lúc này", "kq-h") : "", diem != null ? o(HS.so(diem), "Điểm số", "kq-m") : "", row && row.h && diem != null ? "" : o(`${daDung}<small>/${nT}</small>`, "Câu đúng")];
    const nhan = HS.nhanDoi(), doi = nhan ? `<p class="kq-doi">${nhan}</p>` : "";
    const xu = M.mode === "toc" && !L360.xem ? (G.aw ? (G.awNhan || TD().cl[G.ma] ? `<p class="xu-n">Em nhận được ${TD().xu(G.aw)}</p>` : TD().member() ? `<p class="xu-n">${TD().xu(G.aw)}</p>` : `<p class="xu-n">Em được ${TD().xu(G.aw)} ${HS.nut("", "Đăng nhập để giữ xu", "chu", "", "data-gg")}</p>`) : het ? "<p></p>" : `<p class="nho">${G.nha() ? "Xu được cộng khi thầy cô xem kết quả." : "Xu được cộng khi trận kết thúc."}</p>`) : "<p></p>";

    /* ----- Thanh câu đúng, các viên số liệu ----- */
    const daCham = lam.filter((x) => x.r != null).length, xanh = pt || 0, vang = T ? Math.round(((T.dung - T.vung) / T.tong) * 100) : 0, do_ = T || pt == null ? 0 : Math.max(0, Math.round(((G.suaSai() ? nT : daCham) / nT) * 100) - xanh);
    const lop = T && G.ST.lop && G.ST.lop.n > 1 ? G.ST.lop : null;
    const thanh = pt == null ? "" : `<section class="khung kq-2"><h2>${T ? "Câu đã vững" : "Câu đúng"}</h2><div class="kq-b" role="img" aria-label="${pt}%"><span>${xanh ? `<i class="d" style="flex:${xanh}"></i>` : ""}${vang ? `<i class="m" style="flex:${vang}"></i>` : ""}${do_ ? `<i class="s" style="flex:${do_}"></i>` : ""}<i style="flex:${Math.max(0, 100 - xanh - vang - do_)}"></i></span><b style="left:clamp(26px,${pt}%,calc(100% - 26px))">${pt}%</b></div>${lop ? `<p class="nho">Cả lớp đã vững ${Math.round((lop.p || 0) * 100)}%, mục tiêu ${Math.round((lop.g || 0.8) * 100)}%.${lop.dich ? ` ${lop.dich} bạn đã lên đỉnh.` : ""}</p>` : ""}</section>`;
    const V = (c, ic, t) => `<p class="v-${c}">${HS.ic(ic)}<span>${t}</span></p>`, mot = lam.filter((x) => x.r > 0 && x.r < 1).length, choCham = lam.filter((x) => x.r == null).length, giay = lam.length && R.ms && khu !== "thi" ? Math.round(R.ms / lam.length / 1000) : 0, saiN = G.suaSai() ? sai.length : lam.filter((x) => x.r === 0).length, chua = G.suaSai() ? 0 : tinhDc.length - lam.length;
    const vien = T ? [`<p class="v-t">${A.bacIc(A.bac(T))}<span>Bậc ${A.BAC[A.bac(T)].ten}</span></p>`, T.con.length ? V("s", "lap", `${T.con.length} câu còn phải chinh phục`) : "", V("t", "the", `${T.kq.length} lần trả lời`), T.lai ? V("l", "lap", `Làm lại ${T.lai} lần`) : ""]
      : pt == null ? [] : [V("d", "dung", `${daDung} đúng`), mot ? V("m", "nua", `${mot} đúng một phần`) : "", saiN ? V("s", "sai", `${saiN} chưa đúng`) : "", choCham && !mo ? V("x", "gio", `${choCham} chờ chấm`) : "", chua ? V("x", "bo", `${chua} chưa làm`) : "", giay ? V("t", "gio", `${giay} giây mỗi câu`) : "", R.fix ? V("d", "lap", `Sửa đúng ${R.fix} câu`) : "", R.best > 1 && khu === "nhip" ? V("l", "lua", `Chuỗi dài nhất ${R.best}`) : ""];

    /* ----- Việc tiếp theo: một nút chính ----- */
    const thaDuoc = T && T.dinh && !het && M.kind === "live", viec = vong ? [`${sai.length} câu chờ em sửa`, "Sửa đúng câu nào, em được cộng nửa số điểm câu đó.", HS.nut("again", "Sửa câu sai", "chinh", "lap")]
      : luyen ? [`${luyen} câu em chưa đúng`, "Luyện lại cho nhớ lâu. Phần này để tự luyện, điểm giữ nguyên.", HS.nut("luyen", "Luyện lại câu sai", "chinh", "lap")]
      : lamLai ? ["Làm lại từ đầu", M.tries ? `Lượt ${G.tr + 1} trên ${M.tries}.` : "Em được làm lại không giới hạn.", HS.nut("again", "Làm lại", "chinh", "lap")]
      : thaDuoc ? ["Giúp một bạn đang kẹt", "Bạn ấy sẽ được bớt một phương án sai.", HS.nut("day", "Thả dây cho bạn", "chinh", "noi")] : null;
    const phuNut = [lamLai && viec[2].indexOf('id="again"') < 0 ? HS.nut("again", `Làm lại từ đầu${M.tries ? ` (lượt ${G.tr + 1}/${M.tries})` : ""}`, "phu", "lap") : "", thuoc.length ? HS.nut("tn", "Ôn bằng thẻ ghi nhớ", "phu", "the") : ""].join("");
    const bds = String(G.C.bd || "").split(",").filter((x) => A.BD[x]);
    const choi = HS.duocCho(); // làm xong trước các bạn: có trò chơi nhỏ để đợi
    const phai = (viec || phuNut ? `<section class="khung kq-v"><h2>${viec ? viec[0] : "Ôn thêm"}</h2>${viec ? `<p>${viec[1]}</p>${viec[2]}` : "<p>Lật từng thẻ, câu nào chưa thuộc sẽ quay lại.</p>"}${phuNut}</section>` : "") + (choi ? `<section class="khung kq-v kq-tro"><h2>Chơi trong lúc chờ</h2><p>Các bạn còn đang làm bài. Khi trận kết thúc, trò tự đóng.</p><div>${HS.TRO.map((x) => `<button type="button" data-tro="${x.id}">${x.anh}<span>${x.ten}</span></button>`).join("")}</div></section>` : "") + (bds.length ? `<section class="khung kq-hh"><h2>Huy hiệu em đạt được</h2><div>${bds.map((x) => `<figure>${A.badge(x, 76)}<figcaption>${A.BD[x].ten}</figcaption></figure>`).join("")}</div></section>` : "");
    const em = M.mode === "toc" && M.kind === "live" && !het && G.cfg().em;

    HS.chuDe(A.cd(M), { nghiem: khu === "thi" || !!G.cfg().calm });
    const r = HS.man("kq res", `${HS.thanhGoc({ ra: het && !L360.xem })}
      <div class="kq-g ${phai ? "" : "mot"}"><div class="kq-c">
        <section class="khung kq-1"><div class="kq-l"><h1>${HS.Cau.viet(u.esc(M.title))}</h1><p class="kq-khen">${khen}</p><p class="nho">${phu}</p>${doi}<div class="kq-s">${so.join("")}</div></div><div class="kq-nv" id="nv"></div><div class="kq-d">${xu}${M.mode === "toc" && !L360.xem ? HS.nut("", "Tủ đồ", "trang", "tudo", "data-td") : ""}</div></section>
        ${thanh}${vien.length ? `<section class="khung kq-3"><header><h2>Bài làm của em</h2><p class="nho">${M.n} câu</p></header><div>${vien.join("")}</div></section>` : ""}
        ${xemDc ? `<section class="khung kq-4"></section>` : ""}
      </div>${phai ? `<aside class="kq-p">${phai}</aside>` : ""}</div>
      ${em ? `<div class="em5 kq-e" role="group" aria-label="Thả biểu cảm">${HS.Vao.EM5.map((x) => `<button type="button" data-em="${x}" data-im="1">${A.EM[x]}</button>`).join("")}</div>` : ""}`, { che: "mo", vao: dau });
    HS.ganGoc(r);
    if (u.$("#thoat", r)) u.$("#thoat", r).onclick = () => (location.href = `arenachoi.html${/che-do=dien-tap/.test(location.search) ? "?che-do=dien-tap&dev=1" : ""}`);
    const vui = pt == null || pt >= 40, s = HS.song(u.$("#nv", r), G.P.av, vui ? "reo" : "thuong");
    setTimeout(() => r.isConnected && s.doi("vui"), 2200);
    if (dau) {
      HS.am(vui ? "dich" : "mo");
      const b = u.$(".kq-m b", r);
      if (b && diem) HS.chaySo(b, 0, diem, 900);
    }
    // Hạng nhất, đúng hết hoặc lên đỉnh: đèn rọi vào nhân vật, pháo giấy phụt lên một lần
    if ((T ? T.dinh : (row && row.h === 1 && het) || pt === 100) && daNo !== G.ma + G.tr) { daNo = G.ma + G.tr; setTimeout(() => { const z = u.$(".kq-nv", r), S2 = HS.sang(); if (!z || !S2) return; const b = z.getBoundingClientRect(), x = b.left + b.width / 2; S2.vong(x, b.top + b.height * 0.55, { co: 340, t: 760, manh: 0.7 }); HS.no(x, b.top + b.height * 0.2, 60, { manh: 0.5, xoe: 34 }); }, 380); }
    HS.Vao.ganTk(r, () => { kyCu = ""; HS.ve(true); });
    HS.Vao.ganBc(r);
    if (xemDc) KQ.xem(u.$(".kq-4", r), mo);
    const bam = (id, f) => { const b = u.$("#" + id, r); if (b) b.onclick = () => f(b); };
    u.$$("[data-tro]", r).forEach((b) => (b.onclick = () => HS.moCho(b.dataset.tro, b)));
    bam("tn", () => KQ.the(thuoc.sort((a, b) => (G.cua(a) ? G.cham(a) : 0) - (G.cua(b) ? G.cham(b) : 0) || a - b)));
    bam("luyen", () => KQ.luyen(sai.filter((i) => G.K[i])));
    bam("day", async (b) => { b.disabled = true; await S.set(G.p(`on/${G.uid}/day`), S.TS).then(() => u.toast("Em đã thả dây. Một bạn đang kẹt sẽ nhận được.", "ok", 3200), () => u.toast("Chưa thả được dây. Em thử lại nhé.", "bad")); setTimeout(() => b.isConnected && (b.disabled = false), 20500); });
    bam("again", async (b) => { b.disabled = true; HS.Lam.moi(); HS.Thi.moi(); kyCu = ""; await G.luotMoi(va ? sai : null, va ? (G.G0 == null ? null : G.tong(R)) : 0); });
  };
  // Bảng xếp hạng vừa đổi lúc em đang ở màn kết quả: chỉ thay con số hạng
  const coBan = HS.coBan;
  HS.coBan = (l) => {
    coBan && coBan(l);
    const e = HS.tenMan() === "kq" && !G.het() && u.$(".kq-h b", HS.manEl()), x = e && hangCua();
    if (x && x.h && e.innerHTML !== oHang(x)) ((e.innerHTML = oHang(x)), HS.dong(e, [{ opacity: 0.3, transform: "translateY(5px)" }, { opacity: 1, transform: "none" }], 260));
  };

  /* ---------- Xem lại từng câu ---------- chạm một câu để mở đáp án và lời giải ngay tại chỗ; mở sẵn câu sai đầu tiên */
  // het: hết phiên, được xem đáp án mọi câu; chưa hết thì chỉ các câu em đã làm và đã được báo đáp án
  KQ.xem = (hop, het) => {
    const lo = het || G.M.show === 2, ds = Array.from({ length: G.M.n }, (_, i) => i).filter((i) => G.Q[i] && (G.M.review >= 1 && G.het() ? true : G.cua(i) && G.K[i]));
    const v = Object.fromEntries(ds.map((i) => [i, cuoi(i)])), r = Object.fromEntries(ds.map((i) => { const q = G.Q[i], g = u.get(G.GRA, `${G.tr}/${i}`); return [i, q.type === "essay" ? (g != null ? Number(g) : null) : G.K[i] && v[i] != null ? A.ratio(q.type, G.K[i].k, v[i], G.cfg().tf) : A.ks(q.type) ? null : v[i] == null ? -1 : null]; }));
    const sai = ds.filter((i) => r[i] != null && r[i] < 1), kh = (i) => (r[i] == null ? "c" : r[i] === 1 ? "d" : r[i] > 0 ? "m" : r[i] < 0 ? "0" : "s"), CHU = { c: "Đã gửi", d: "Đúng", m: "Đúng một phần", s: "Chưa đúng", 0: "Chưa làm" }, IC = { c: "chia", d: "dung", m: "nua", s: "sai", 0: "bo" };
    let loc = sai.length ? "sai" : "all";
    if (!ds.length) return hop.remove();
    hop.innerHTML = `<header><h2>Xem lại từng câu</h2>${sai.length && sai.length < ds.length ? `<div class="loc" role="group" aria-label="Lọc câu"><button type="button" data-l="sai" aria-pressed="true">Chưa đúng ${sai.length}</button><button type="button" data-l="all" aria-pressed="false">Tất cả ${ds.length}</button></div>` : ""}</header><p class="nho">Chạm vào câu để xem đáp án và lời giải.</p><div class="xl"></div>`;
    const cho = u.$(".xl", hop);
    const mo = (e, on) => {
      const n = u.$(".xl-n", e), b = u.$(".xl-d", e), i = Number(e.dataset.i);
      b.setAttribute("aria-expanded", on);
      e.classList.toggle("mo", on);
      n.hidden = !on;
      if (!on || n.firstChild) return;
      const k = G.K[i] || {}, q = G.Q[i];
      n.innerHTML = `<article class="de"></article><div class="tl"></div>`;
      n.classList.toggle("co-de", !!(q.img || A.plain(q.mat) || A.media(q) || q.type === "chotrong"));
      const c = HS.Cau.dung(n, q, { v: v[i], xem: "gon", phu: "" });
      HS.don(() => c.huy());
      if (lo && G.K[i] && q.type !== "essay" && !A.ks(q.type)) c.cham({ k: k.k, es: k.es, r: v[i] == null ? null : r[i], lo: true });
      n.insertAdjacentHTML("beforeend", (lo && q.type === "essay" ? `${r[i] != null ? `<p class="dap-an"><span>Điểm</span><b>${u.round1(r[i] * (q.pt || 1))}/${q.pt || 1}</b></p>` : ""}${HS.Cau.loiGiai(k.g, "Gợi ý chấm")}` : "") + (lo ? HS.Cau.loiGiai(k.e) : ""));
    };
    const ve = () => {
      const l = loc === "sai" ? sai : ds;
      cho.innerHTML = l.map((i) => `<article class="xl-c k-${kh(i)}" data-i="${i}"><button type="button" class="xl-d" aria-expanded="false" data-im="1"><b>${i + 1}</b><span class="xl-q">${HS.Cau.viet(G.Q[i].q || "Câu có hình").replace(/\[\[\d+\]\]/g, "<u>____</u>")}</span><i class="xl-k" role="img" aria-label="${CHU[kh(i)]}">${HS.ic(IC[kh(i)])}</i>${HS.ic("xuong", "xl-m")}</button><div class="xl-n" hidden></div></article>`).join("");
      u.$$(".xl-c", cho).forEach((e) => (u.$(".xl-d", e).onclick = () => { const on = !e.classList.contains("mo"); HS.am("bam"); mo(e, on); }));
      if (sai.length) { const e = u.$(`[data-i="${sai[0]}"]`, cho); e && mo(e, true); }
    };
    u.$$("[data-l]", hop).forEach((b) => (b.onclick = () => { loc = b.dataset.l; HS.am("bam"); u.$$("[data-l]", hop).forEach((x) => x.setAttribute("aria-pressed", x === b)); ve(); }));
    ve();
  };

  /* ---------- Luyện lại câu sai ---------- ngay trên máy em, không ghi gì lên phòng: sai thì câu quay lại cuối hàng, đúng hết thì xong */
  KQ.luyen = (ds) => {
    const n = ds.length, lan = {}, Hoi = HS.Hoi, Dau = HS.Dau;
    let hang = ds.slice(), xong = 0;
    const thoat = () => { KQ.dangLuyen = false; kyCu = ""; Hoi.thoi(); HS.ve(true); };
    const ve = () => {
      Hoi.thoi();
      if (!hang.length) {
        const r = HS.man("conlai xongl", HS.theGiua({ nhan: "Luyện lại câu sai", de: `Xong cả <b>${n} câu</b>!`, chu: "Những câu từng sai giờ em đã làm đúng. Mai xem lại một lần nữa là nhớ rất lâu.", nut: HS.nut("ve", "Về kết quả", "chinh") }), { che: "mo" });
        HS.ganThe(r, G.P.av, "reo");
        HS.am("dich");
        { const z = u.$(".tg-nv", r).getBoundingClientRect(); HS.no(z.left + z.width / 2, z.top + z.height * 0.4, 70, { manh: 0.6, xoe: 60 }); }
        u.$("#ve", r).onclick = thoat;
        return;
      }
      const i = hang[0], q = G.Q[i], k = G.K[i], l = (lan[i] = (lan[i] || 0) + 1);
      Dau.dung();
      u.$("#thoat", HS.lopDau).onclick = thoat;
      Dau.tien(xong, n);
      Hoi.mo({
        khoaMan: `luyen${i}.${l}`, i, dem: `${xong + 1} / ${n}`, nhan: l > 1 ? `Lần ${l}` : "", ord: /^(mcq|multi)$/.test(q.type) && !q.fix ? u.shuffle(q.opts.map((_, j) => j), `${G.uid}luyen${i}.${l}`) : null,
        tra: async (v) => ({ r: A.ratio(q.type, k.k, v, G.cfg().tf) }),
        xong: ({ r }, v) => {
          const ok = r === 1, y = HS.Loai.dem(q, k.k, v);
          hang.shift();
          ok ? xong++ : hang.push(i);
          Hoi.phanHoi({ r, lo: true, ve: ok ? "ok" : r > 0 ? "mid" : "no", dau: ok ? "Đúng rồi" : r > 0 && y ? `Đúng ${y.ok}/${y.n} ${y.ten}` : "Chưa đúng", phu: ok ? (l > 1 ? "Lần này em nhớ rồi." : "") : "Câu này sẽ quay lại lần nữa.", tu: ok ? Hoi.TU : Hoi.SAI, nut: hang.length ? "Câu tiếp" : "Hoàn thành", tiep: ve, cap: () => Dau.tien(xong, n) });
        }
      });
    };
    KQ.dangLuyen = true;
    ve();
  };

  /* ---------- Thẻ ghi nhớ ---------- mặt trước là câu hỏi, lật ra đáp án. Câu chưa thuộc quay lại cuối chồng cho đến khi thuộc hết */
  KQ.the = (ds) => {
    let q = ds.slice(), xong = 0, lat = false;
    const el = u.html(`<div class="tn" role="dialog" aria-modal="true" aria-label="Thẻ ghi nhớ"></div>`);
    const sau = (i) => { const x = G.Q[i], k = G.K[i].k, ks = String(k).split(",").map(Number); return `${x.type === "tf" ? `<ul class="tn-tf">${x.opts.map((t, j) => `<li><b class="${String(k)[j] === "1" ? "d" : "s"}">${String(k)[j] === "1" ? "Đúng" : "Sai"}</b><span>${A.clean(t)}</span></li>`).join("")}</ul>` : A.choice(x.type) ? ks.map((j) => `<p class="tn-da">${A.clean(x.opts[j])}</p>`).join("") : `<p class="tn-da nho">${u.esc(A.vText(x, k))}</p>`}${HS.Cau.loiGiai(G.K[i].e)}`; };
    const truoc = (i) => { const x = G.Q[i]; return `${A.plain(x.mat) ? `<div class="tn-tl">${A.clean(x.mat)}</div>` : ""}${/^data:image|^https:/.test(x.img || "") ? `<img src="${u.esc(x.img)}" alt="">` : ""}<div class="tn-q">${A.clean(x.q).replace(/\[\[\d+\]\]/g, "<u>____</u>")}</div>${x.type === "tf" ? `<ul class="tn-tf">${x.opts.map((t, j) => `<li><b>${"abcdefgh"[j]}</b><span>${A.clean(t)}</span></li>`).join("")}</ul>` : ""}`; };
    const dong = () => (document.removeEventListener("keydown", phim, true), HS.goc.removeAttribute("aria-hidden"), el.remove());
    const ke = (ok) => { if (!lat) return void ((lat = true), ve()); const i = q.shift(); ok ? xong++ : q.push(i); lat = false; HS.am(ok ? "dung" : "bam"); ve(ok ? "ok" : "no"); };
    const phim = (e) => { if (e.key === "Escape") dong(); else if (e.key === " " || e.key === "Enter") (e.preventDefault(), q.length ? ((lat = !lat), ve()) : dong()); else if (e.key === "ArrowRight") ke(true); else if (e.key === "ArrowLeft") ke(false); else return; e.stopPropagation(); };
    const ve = (vao = "") => {
      const c0 = u.$(".tn-c", el);
      if (c0 && !vao && q.length) return c0.classList.toggle("lat", lat), u.$(".tn-f", el).classList.toggle("lat", lat);
      el.innerHTML = `<header><b>${xong}/${ds.length} thẻ đã thuộc</b><i><u style="transform:scaleX(${xong / ds.length})"></u></i><button type="button" class="d-n" aria-label="Đóng">${HS.ic("sai")}</button></header>${q.length ? `<div class="tn-c ${vao}" role="button" tabindex="0" aria-label="Lật thẻ"><div class="tn-m"><small>Câu ${Number(q[0]) + 1}</small><div>${truoc(q[0])}</div><em>Chạm để xem đáp án</em></div><div class="tn-m sau"><small>Đáp án</small><div>${sau(q[0])}</div></div></div><footer class="tn-f">${HS.nut("", "Chưa thuộc", "phu", "lap", "data-k=0")}${HS.nut("", "Đã thuộc", "xanh", "dung", "data-k=1")}</footer>` : `<div class="tn-x"><h2>Em đã thuộc cả ${ds.length} thẻ</h2>${HS.nut("", "Học lại từ đầu", "phu", "lap", "data-h")}${HS.nut("", "Đóng", "chinh", "", "data-d")}</div>`}`;
      u.$("header button", el).onclick = dong;
      const c = u.$(".tn-c", el);
      if (c) ((c.onclick = () => { lat = !lat; HS.am("bam"); ve(); }), u.$$("[data-k]", el).forEach((b) => (b.onclick = () => ke(b.dataset.k === "1"))));
      else ((u.$("[data-h]", el).onclick = () => ((q = ds.slice()), (xong = 0), (lat = false), ve())), (u.$("[data-d]", el).onclick = dong), HS.no(innerWidth / 2, innerHeight * 0.45, 70), HS.am("dich"));
    };
    document.addEventListener("keydown", phim, true);
    document.body.append(el);
    HS.goc.setAttribute("aria-hidden", "true");
    ve();
  };
})();
