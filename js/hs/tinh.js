/* 360° Arena – máy học sinh: khu Tinh thông.
   Bài chia thành từng chặng. Câu sai xuống cuối chặng rồi quay lại, phương án đảo chỗ ("Lần 2", "Lần 3"…), đúng hết các câu của chặng thì cổng mở, em sang chặng sau.
   Phiên tạo trước ngày 29/12/2026 giữ luật cũ: sai thì làm lại ngay, tới chốt sau hỏi lại một lần ("Kiểm lại").
   Câu tiếp theo, chặng và số câu vững đều lấy từ lõi (A.tinh, A.lichTinh) nên tải lại trang, đổi máy vẫn đúng chỗ. */
(function () {
  const L360 = window.L360, u = L360.u, S = L360.store, A = L360.Arena, HS = L360.HS, G = HS.G, Hoi = HS.Hoi, Dau = HS.Dau;
  const Tinh = (HS.Tinh = {});
  let dangQua = false, doi = false;
  Tinh.moi = () => ((dangQua = false), Hoi.thoi());
  const lich = (T) => A.lichTinh(G.ord(), T.kq, G.D());
  const nen = () => HS.chuDe(A.cd(G.M), { nghiem: !!G.cfg().calm });

  Tinh.mo = async () => {
    if (dangQua || doi || Hoi.khoa().startsWith("tinh")) return;
    const T = G.tinh(), L = lich(T);
    L.hang.length ? mo(L.hang[0], T, L) : G.nop();
  };
  async function mo(i, T, L) {
    const c = Object.assign({ lan: 0, sai: 0, lien: 0, tt: 0 }, T.cau[i]), q = G.Q[i], n = G.M.n, lan = T.kq.filter((x) => x.i === i && x.tr === G.tr).length, o = A.o(i, lan, n);
    if (o > A.O_MAX) { // hết chỗ ghi của lượt này: nộp rồi mở lượt kế, số câu đã vững vẫn giữ
      doi = true;
      await S.set(G.p(`done/${G.uid}/${G.tr}`), S.TS).catch(() => {});
      await S.update(G.p(`p/${G.uid}`), { try: G.tr + 1 }).catch((e) => console.warn(e));
      G.P = Object.assign({}, G.P, { try: G.tr + 1 });
      await G.taiBai();
      await G.taiKhoaCu();
      doi = false;
      return Tinh.mo();
    }
    // Bạn thả dây: loại sẵn một phương án sai ở đúng câu này. ctl/day = "câu,phương án,tên,giờ"
    const d = String(G.C.day || "").split(","), bo = d.length > 1 && Number(d[0]) === i && q.type === "mcq" && q.opts.length > 2 ? [Number(d[1])] : [];
    G.thay(o);
    nen();
    Dau.dung();
    Dau.cao(false, T);
    Hoi.mo({
      khoaMan: `tinh${G.tr}.${o}`, i, o, dem: L.cau ? `${L.cau.indexOf(i) + 1} / ${L.cua}` : `${G.ord().indexOf(i) + 1} / ${n}`, nhan: A.nhanTinh(c), ord: G.pa(i, c.lan), guiNgay: G.canGui(o), cls: "toi", bo,
      tra: (v) => G.tra(i, o, v),
      xong: (kq, v) => xong(i, kq, v, L, c)
    });
    if (bo.length) Hoi.dang().tin(`<p class="vp-d">${HS.ic("noi")}<span><b>${u.esc(d[2] || "Một bạn")}</b> thả dây cho em: bớt một phương án sai</span></p>`);
  }
  // L0, c: lịch và tình trạng của câu trước khi em trả lời
  function xong(i, kq, v, L0, c) {
    const T = G.tinh(), L = lich(T), q = G.Q[i], tt = (T.cau[i] || {}).tt, r = kq.r, dinh = !L.hang.length, chot = L.doan > L0.doan, chang = !!L.cau, con = L.cua - L.xong, bac = A.bac(T), len = bac < A.bac(Object.assign({}, T, { vung: T.vung - (tt === 3 && c.tt !== 3 ? 1 : 0) })) ? `Em lên bậc ${A.BAC[bac].ten}!` : "";
    const tiep = () => (dinh || chot ? qua(L, T, dinh) : (Hoi.thoi(), HS.ve(true)));
    let x;
    if (!A.tinhDuoc(q)) x = { ve: "cho", dau: A.ks(q.type) ? "Đã gửi ý kiến" : "Đã gửi", phu: q.type === "essay" ? "Thầy cô sẽ đọc câu này." : "Cảm ơn em đã góp ý.", tu: 1000 };
    else if (tt === 3) x = c.tt === 2 ? { ve: "ok", lon: true, lo: true, dau: "Vững rồi", phu: HS.doc() ? "Giờ em đã nắm chắc." : "Câu từng sai, giờ em đã nắm chắc.", tu: Hoi.TU + 400 } : { ve: "ok", lo: true, dau: Hoi.DUNG[i % Hoi.DUNG.length], phu: len || (!chang ? `Đã vững ${T.vung} trên ${T.tong} câu` : dinh || chot ? "Xong cả chặng!" : `Chặng này còn ${con} câu`), tu: len ? Hoi.TU + 500 : Hoi.TU };
    else if (tt === 2) x = { ve: "ok", lo: true, dau: "Đúng rồi", phu: HS.doc() ? "Tới chốt sẽ hỏi lại." : "Tới chốt, câu này được hỏi lại một lần.", tu: Hoi.TU + 600 };
    else { const y = G.K[i] ? HS.Loai.dem(q, G.K[i].k, v) : null; x = { ve: r > 0 ? "mid" : "no", lo: true, dau: r > 0 && y ? `Đúng ${y.ok}/${y.n} ${y.ten}` : "Chưa đúng", phu: chang ? (L.hang[0] === i ? "Em làm lại câu này nhé." : "Câu này quay lại ở cuối chặng.") : r > 0 ? (HS.doc() ? "Cần đúng hết." : "Đúng hết mới qua được câu này.") : "Em làm lại câu này nhé.", tu: Hoi.SAI }; }
    Hoi.phanHoi(Object.assign(x, { r, nut: chang && L.hang[0] !== i ? "Câu tiếp" : "Làm lại", tiep, cap: () => Dau.cao(true, T, L0.doan) }));
  }

  /* ---------- Qua chặng, lên đỉnh ---------- khoảnh khắc 1,2 giây: cổng tre mở hai cánh, ánh sáng ùa ra, rồi đi tiếp ngay. Chạm vào màn là đi luôn */
  const tre = (x, y, w, h, id) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w / 2.6}" fill="url(#${id})"/>${[0.24, 0.5, 0.76].map((k) => `<path d="M${x + 1} ${y + h * k}q${w / 2 - 1} 4 ${w - 2} 0" stroke="#5B3A12" stroke-opacity=".5" stroke-width="2.200" fill="none"/>`).join("")}`;
  const mauTre = (id, a = "#6E4A1B", b = "#E2B25C", c = "#8C6128") => `<linearGradient id="${id}"><stop offset="0" stop-color="${a}"/><stop offset=".38" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
  const canhCua = (id) => `<svg viewBox="0 0 160 220"><defs>${mauTre(id, "#7A5420", "#D9A54C", "#80581F")}</defs>${[2, 34, 66, 98, 130].map((x) => tre(x, 2, 28, 216, id)).join("")}<path d="M4 58h152M4 164h152" stroke="#5B3A12" stroke-width="12" stroke-linecap="round"/><path d="M4 55h152M4 161h152" stroke="#C99544" stroke-width="5" stroke-linecap="round"/></svg>`;
  const long = (x) => `<g><path d="M${x} 52v18" stroke="#3A230A" stroke-width="3"/><ellipse cx="${x}" cy="88" rx="17" ry="20" fill="#F2622E"/><ellipse cx="${x}" cy="88" rx="8" ry="20" fill="#FFB43F"/><path d="M${x - 9} 69h18M${x - 9} 107h18" stroke="#7A2A0C" stroke-width="4" stroke-linecap="round"/><path d="M${x} 109v13" stroke="#FFB43F" stroke-width="3" stroke-linecap="round"/></g>`;
  const CONG = `<div class="cg-s"></div><div class="cg-w"><div class="cg-l">${canhCua("cgt1")}</div><div class="cg-r">${canhCua("cgt2")}</div></div>
    <svg class="cg-k" viewBox="0 0 440 300"><defs>${mauTre("cgt3")}</defs>${tre(38, 34, 26, 262, "cgt3")}${tre(376, 34, 26, 262, "cgt3")}<path d="M4 50Q220 4 436 50l-5 20Q220 30 9 70z" fill="#7C4B17"/><path d="M4 50Q220 4 436 50l-2 7Q220 13 6 57z" fill="#E9B65E"/><circle cx="220" cy="38" r="21" fill="#5B3410"/><circle cx="220" cy="38" r="17" fill="none" stroke="#FFD58A" stroke-width="2.500"/><path d="M220 25l3 9.500 9.800-1.200-8 5.700 5 8.500-9.800-4.500-9.800 4.500 5-8.500-8-5.700 9.800 1.200z" fill="#FFD58A"/>${long(104)}${long(336)}</svg>`;
  const DINH = `<div class="cg-s"></div><svg class="cg-k" viewBox="0 0 440 300"><defs><linearGradient id="cgd1" x2="0" y2="1"><stop offset="0" stop-color="#5E78B4"/><stop offset=".55" stop-color="#2C3D70"/><stop offset="1" stop-color="#16204A" stop-opacity="0"/></linearGradient><linearGradient id="cgd2" x2="0" y2="1"><stop offset="0" stop-color="#93ABDD"/><stop offset=".6" stop-color="#4A62A0"/><stop offset="1" stop-color="#24346B" stop-opacity="0"/></linearGradient></defs>
    <path d="M-20 300L96 226l22-6 34-28q22-15 46-15h50q22 0 42 14l40 30 26 4 104 75z" fill="url(#cgd1)"/><path d="M-20 300L96 226l22-6 34-28q22-15 46-15h26l-22 26-34 10-18 36-46 14-30 37z" fill="url(#cgd2)"/><path d="M248 177l12 24 30 12 10 26 40 18M224 177l-4 30 18 26-8 34" fill="none" stroke="#1A2754" stroke-opacity=".5" stroke-width="3" stroke-linejoin="round"/><path d="M152 192q22-15 46-15h50q22 0 42 14l-26-2-20 9-26-7-24 10-20-9z" fill="#EAF2FF"/>
    <path d="M310 212V26" stroke="#E9B65E" stroke-width="7" stroke-linecap="round"/><circle cx="310" cy="22" r="7" fill="#FFD58A"/><g class="cg-co"><path d="M314 34c30-13 52 13 88 0v54c-36 13-58-13-88 0z" fill="#F2622E"/><path d="M314 34c30-13 52 13 88 0v9c-36 13-58-13-88 0z" fill="#FFB43F"/><circle cx="358" cy="63" r="12" fill="none" stroke="#FFE3A8" stroke-width="3"/><circle cx="358" cy="63" r="4" fill="#FFE3A8"/></g></svg>`;
  async function qua(L, T, dinh) {
    dangQua = true;
    Hoi.thoi();
    nen();
    const con = T.tong - T.vung, r = HS.man("qua", `<div class="cg ${dinh ? "cg-dinh" : ""}" aria-hidden="true">${dinh ? DINH : CONG}<div class="cg-nv"></div></div><div class="cg-c" role="status"><h1>${dinh ? "Lên tới đỉnh!" : L.cau ? `Qua chặng ${L.doan}!` : `Qua chốt ${L.doan} trên ${L.tong}`}</h1><p>${dinh ? `Em đã vững cả ${T.tong} câu, đỗ ${A.BAC[0].ten}` : L.cau ? `Còn ${L.tong - L.doan} chặng, ${con} câu nữa là tới đỉnh` : `Còn ${con} câu nữa là vững cả bài`}</p></div>`, { dau: true, vao: false }), s = HS.song(u.$(".cg-nv", r), G.P.av, dinh ? "vui" : "thuong");
    let di = null;
    const cho = new Promise((ok) => (di = ok));
    HS.diLuon(r, di);
    HS.dong(r, [{ opacity: 0 }, { opacity: 1 }], 140);
    await HS.nghi(HS.yen() ? 0 : 160);
    if (!r.isConnected) return void (dangQua = false);
    r.classList.add("mo");
    Dau.cao(true, T);
    HS.am(dinh ? "dich" : "trai");
    s.doi("reo");
    const z = u.$(".cg", r).getBoundingClientRect(), k = HS.sang(), x = z.left + z.width / 2, y = z.top + z.height * 0.55;
    if (k) (k.no(x, y, { co: z.width * 1.5, t: 760, manh: 0.8 }), k.vong(x, y, { co: z.width * 1.9, t: 860, manh: 0.6, det: 0.5 }));
    if (dinh) HS.no(x, y - z.height * 0.3, 70, { manh: 0.7, xoe: 60 });
    setTimeout(di, dinh ? 1900 : 1040);
    await cho;
    dangQua = false;
    if (r.isConnected) HS.ve(true);
  }

  // Có bạn vừa thả dây
  HS.thaDay = (v) => {
    const d = String(v).split(",");
    if (G.DONE || d.length < 3 || S.now() - Number(d[3] || 0) > 60000) return;
    HS.am("nhan");
    HS.bao("day", `${HS.ic("noi")}<span><b>${u.esc(d[2])}</b> thả dây cho em. Lần tới gặp câu khó, một phương án sai sẽ được gạch sẵn.</span>`, { ms: 5200, cls: "tot" });
  };
})();
