/* 360° Arena – máy học sinh: điểm vào trang và bộ chọn màn.
   Mã chia theo việc trong js/hs: khung (cảnh, màu, chuyển động) · phien (dữ liệu, gửi bài) · cau (mọi dạng câu) · hoi (thanh đầu, màn câu hỏi) ·
   vao (nhập mã, tên, Tò He, phòng chờ) · lam (nhịp độ, thầy cô dẫn) · tinh (tinh thông) · thi (phòng thi) · ketqua · giamsat.
   Trang này không bao giờ có đáp án của câu chưa trả lời. */
(function () {
  const L360 = window.L360, u = L360.u, S = L360.store, A = L360.Arena, HS = L360.HS, G = HS.G;
  // iPhone, iPad: không tự phóng to trang khi chạm nhanh hai lần hoặc khi gõ tên
  if (HS.iOS) u.$('meta[name="viewport"]').content += ",maximum-scale=1";
  HS.dung(u.$("#app"));

  /* ---------- Thông báo toàn màn ---------- */
  HS.thongBao = (tt, ten, chu, nut = "") => {
    const k = tt + ten + chu;
    if (HS.tenMan() === "bao" && HS.manEl()._k === k) return HS.manEl();
    const r = HS.man("bao msg", HS.theGiua({ de: ten, chu, nut }), { che: "mo" });
    r._k = k;
    HS.ganThe(r, (G.P && G.P.av) || (L360.TD && L360.TD.look) || "", tt);
    return r;
  };
  const cho = (t) => { if (HS.tenMan() !== "cho-tai") HS.man("cho-tai msg", HS.cho(t), { che: "mo" }); };
  HS.bao2 = () => (HS.GS.tat(), HS.thongBao("buon", "Phòng đã đóng", "Thầy cô đã đóng phòng này.", `<a class="nut chinh" href="arenachoi.html"><span>Nhập mã khác</span></a>`));

  /* ---------- Nhạc trên máy em ---------- kêu từ phòng chờ tới hết phiên, đúng chỗ của bài đang phát ở màn chiếu.
     Thầy cô tắt được cho cả lớp (cfg.nhacHs), em tắt được trên máy mình. Tạm dừng, thầy cô giảng đáp án, cả đội gõ trống thì lặng hẳn; các tổ bàn bạc thì nhỏ đi */
  HS.coNhac = () => { const M = G.M; return !!M && M.mode === "toc" && G.khu() !== "thi" && !G.cfg().calm && !L360.xem && (G.nha() || G.cfg().nhacHs !== false); };
  const nhac = () => {
    const AN = L360.AN, M = G.M, ST = G.ST || {};
    if (!AN) return;
    if (!HS.coNhac() || !G.P || G.het() || (G.nha() && (!G.begun || G.DONE))) return AN.dung({ ra: 700 });
    const san = G.khu() === "san", sn = (san && ST.san) || {}, lang = M.status === "pause" || sn.g || sn.b === "danh" || (M.pace === "gv" && !san && (ST.open || {})[ST.i || 0] === 2 && ST.bd == null);
    AN.phat(san ? A.tro(M) : A.cd(M), { to: lang ? 0 : sn.b === "hop" ? 0.12 : 0.34, moc: M.at, gio: G.nha() ? null : S.now });
  };
  HS.nhac = nhac;
  HS.doiTrangThai = (cu, moi) => { if (cu === "wait" && moi === "run" && !G.cfg().calm) HS.am("mo"); };

  HS.batDau = () => { G.begun = true; S.pull && S.pull(/\/ctl\//); /* bài về nhà: từ lúc này hỏi máy chủ dày hơn, giữ cho đường nối luôn sống */ if (G.cfg().guard) HS.GS.bat(); HS.ve(true); };

  /* ---------- Sân chơi: trò tự vẽ trong khung, khung chỉ lo thanh đầu ---------- */
  let tro = null, dangMoTro = false;
  const boTro = () => { if (tro) (tro.huy(), (tro = null)); };
  async function san() {
    if (HS.tenMan() !== "san") {
      boTro();
      HS.chuDe(A.cd(G.M));
      HS.Dau.dung();
      const r = HS.man("san", `<div class="san-k"></div>`, { che: "dam", dau: true, vao: false });
      HS.don(boTro);
      if (dangMoTro) return;
      dangMoTro = true;
      try {
        if (!L360.San || !L360.San.mo) throw new Error("Chưa có Sân chơi");
        const t = await L360.San.mo(u.$(".san-k", r), "may", { ma: G.ma, uid: G.uid, lay: () => ({ meta: G.M, state: G.ST, p: G.P, ctl: G.C }), xong: () => { G.xemKq = true; HS.ve(true); } });
        r.isConnected ? (tro = t) : t.huy();
      } catch (e) {
        console.warn(e);
        HS.thongBao("ngac", "Chưa mở được trò chơi", "Em tải lại trang giúp nhé. Chỗ của em trong đội vẫn còn.", HS.nut("lai", "Tải lại"));
        u.$("#lai").onclick = () => location.reload();
      }
      dangMoTro = false;
    }
    tro && tro.capNhat();
  }

  /* ---------- Chọn màn theo trạng thái ---------- */
  let napSan = false, kyCu = "", choGo = 0, hen = 0, dangTai = false, taiKhoa = "";
  // Chỉ xét lại khi trạng thái chung đổi, để không động vào câu em đang làm
  HS.ve = (buoc) => {
    if (!G.san) return;
    const M = G.M || {}, ST = G.ST, C = G.C, k = JSON.stringify([M.status, M.review, M.end, ST.i, ST.open, ST.go, ST.san, C.kick, C.lock, C.tm, C.so, !!G.P, G.DONE]);
    if (k === kyCu && !buoc) return tro && tro.capNhat();
    kyCu = k;
    chon();
    nhac();
    HS.xetCho();
    HS.GS.dongBo();
  };
  function chon() {
    clearTimeout(hen);
    const M = G.M, ST = G.ST, C = G.C, sau = (ms) => (hen = setTimeout(() => HS.ve(true), ms));
    if (!M) return HS.bao2();
    if (C.kick) return HS.GS.nghi(false), HS.GS.tat(), HS.thongBao("buon", "Em đã được mời ra khỏi phòng", "Em gặp thầy cô để được vào lại nhé.");
    G.nhoPhong();
    const khu = G.khu(), het = G.het();
    HS.GS.nghi(M.status === "pause" && !!G.P && !G.DONE && G.begun);
    if (!G.P) return het ? HS.thongBao("thuong", "Phiên này đã kết thúc", "Mã phòng đã hết hiệu lực.", `<a class="nut chinh" href="arenachoi.html"><span>Nhập mã khác</span></a>`) : HS.Vao.dangGo() ? undefined : HS.Vao.ten(); // đang gõ tên thì giữ nguyên, tránh mất chữ và đóng bàn phím
    if (khu === "san" && !het && !napSan && L360.San) ((napSan = true), L360.San.nap(A.tro(M), "may").catch(() => (napSan = false))); // tải trò ngay từ phòng chờ, bấm Bắt đầu là chơi được
    // Sân chơi giữ cảnh vinh danh của trò tới khi em bấm xem bài làm
    if (khu === "san" && M.status !== "wait" && !(het && (G.xemKq || !(ST.san || HS.tenMan() === "san")))) return dem(sau) || ((G.begun = true), san());
    if (G.DONE || het) return HS.GS.tat(), HS.Hoi.thoi(), HS.KQ.dangLuyen ? undefined : HS.KQ.mo();
    if (M.status === "wait" || (M.start && S.now() < M.start)) return HS.Vao.cho();
    if (dem(sau)) return;
    // Trận trực tiếp không giám sát màn hình thì vào thẳng câu hỏi, đỡ một lần bấm
    if (!G.begun && M.kind === "live" && M.mode === "toc" && !G.cfg().guard) G.begun = true;
    if (!G.begun) return sanSang();
    if (G.thieuCau()) return void taiCau();
    if (taiKhoa !== `${G.ma}.${G.uid}.${G.tr}`) {
      taiKhoa = `${G.ma}.${G.uid}.${G.tr}`;
      if (G.biet()) return void G.taiKhoaCu().then(() => HS.ve(true));
    }
    if (G.dan()) return HS.Lam.dan();
    if (khu === "thi") return HS.Thi.mo();
    if (khu === "tinh") return HS.Tinh.mo();
    return HS.Lam.nhip();
  }
  // Đếm ngược cùng màn chiếu. Đã vào câu hỏi thì không quay lại đếm ngược, kể cả khi đồng hồ được chỉnh lại
  function dem(sau) {
    const M = G.M, ST = G.ST;
    if (G.begun || M.kind !== "live" || M.status !== "run") return false;
    const go = ST.go ? ST.go - S.now() : 0;
    if (go > 150 && go < 6000) { const n = Math.ceil(go / 1000); HS.Vao.dem(n > 3 ? "" : n); sau(go - (n - 1) * 1000 + 30); return true; }
    // Biết trận đã chạy nhưng giờ bắt đầu chưa kịp về máy: giữ màn chờ, đừng hiện câu hỏi rồi lại đếm ngược
    if (M.mode === "toc" && !G.cfg().calm && !ST.t0 && Date.now() - (choGo || (choGo = Date.now())) < 5000) { HS.Vao.dem(""); sau(1200); return true; }
    if (HS.tenMan() === "dem") HS.am("batdau");
    return false;
  }
  async function taiCau() {
    if (dangTai) return;
    dangTai = true;
    if (HS.tenMan() !== "hoi") cho("Đang mở câu hỏi…");
    let loi = false;
    try { await G.taiCau(); } catch (e) { console.warn(e); loi = true; }
    dangTai = false;
    if (!loi && !G.thieuCau()) return HS.ve(true);
    HS.thongBao("ngac", "Chưa tải được câu hỏi", "Em kiểm tra mạng rồi thử lại nhé.", HS.nut("lai", "Thử lại"));
    u.$("#lai").onclick = () => (cho("Đang mở câu hỏi…"), HS.ve(true));
  }
  // Bài về nhà, phòng thi, phiên có giám sát: em bấm Bắt đầu
  function sanSang() {
    const c = G.cfg(), M = G.M, thi = G.khu() === "thi", dl = Object.keys(G.bay()).length;
    HS.chuDe(A.cd(M), { nghiem: thi || !!c.calm });
    const y = [`${G.WR ? `Sửa ${G.WR.length} câu sai` : `${M.n} câu`}`, c.total ? `${c.total} phút` : "", M.end ? `Hạn ${u.fmtDateTime(M.end)}` : "", G.tr > 1 && G.khu() !== "tinh" ? `Lượt ${G.tr}` : ""].filter(Boolean);
    const dan = c.guard ? ["Bài làm mở toàn màn hình.", "Rời màn hình sẽ được ghi lại và báo ngay cho thầy cô.", c.act === "nop" ? `Rời ${c.nv || 3} lần: bài tự nộp.` : c.act === "khoa" ? `Rời ${c.nv || 3} lần: bài bị khoá, chờ thầy cô mở.` : "", HS.GS.toanMan() ? "" : "Em giữ nguyên trang này trong lúc làm bài."] : A.luat(M);
    const r = HS.man("ss ready", HS.thanhGoc({ ra: false }) + HS.theGiua({ nhan: u.esc(A.tenKhu(M)), de: u.esc(M.title), nv: !thi, them: `<p class="ss-y">${y.map((x) => `<span>${x}</span>`).join("")}</p><ul class="ss-l">${dan.filter(Boolean).map((x) => `<li>${HS.ic("dung")}<span>${x}</span></li>`).join("")}</ul>`, nut: HS.nut("go", dl ? "Làm tiếp" : "Bắt đầu", "chinh") }), { che: "mo" });
    HS.ganGoc(r);
    if (!thi) HS.ganThe(r, G.P.av, "vui");
    u.$("#go", r).onclick = HS.batDau;
  }

  /* ---------- Khởi động ---------- */
  // Mạng trường vừa có quá nhiều máy mới: vào bằng Google là được ngay, không thì máy tự thử lại
  function dongVao(lai) {
    HS.thongBao("nghi", "Đang có rất nhiều máy mới vào", "Em bấm “Đăng nhập Google” để vào ngay. Nếu chưa có tài khoản, em giữ nguyên trang này, máy tự thử lại.", HS.nut("dgg", "Đăng nhập Google"));
    const h = setTimeout(lai, 30000 + Math.random() * 15000);
    u.$("#dgg").onclick = async () => (await L360.TD.login()) && (clearTimeout(h), lai());
  }
  (async function init() {
    HS.chuDe("sandau");
    cho("Đang mở Arena…");
    await S.ready;
    try {
      await S.auth.signInStudent();
    } catch (e) {
      console.warn(e);
      if (e.dong) return dongVao(init);
      HS.thongBao("ngac", "Chưa kết nối được", "Em kiểm tra mạng rồi tải lại trang nhé.", HS.nut("lai", "Tải lại"));
      return (u.$("#lai").onclick = () => location.reload());
    }
    G.uid = S.auth.user.uid;
    await L360.TD.load();
    if (L360.xem) return xemTruoc();
    G.ma = (u.qs("ma") || "").replace(/\D/g, "").slice(0, 6);
    if (G.ma.length !== 6) return HS.Vao.ma();
    cho("Đang vào phòng…");
    const l = await G.noi(G.ma);
    if (l) HS.Vao.ma(l);
  })();

  // Xem trước từ trang giáo viên: nhận câu hỏi của khung mẹ, dựng một bài trong bộ nhớ rồi làm như học sinh
  function xemTruoc() {
    document.documentElement.classList.add("xem-truoc");
    window.addEventListener("message", async (e) => {
      if (e.origin !== location.origin || !e.data || !e.data.xemTruoc || G.ma) return;
      const { qs, th, title } = e.data;
      G.ma = await A.create("xem", { title, id: "" }, qs, { mode: "toc", kind: "home", pace: "hs", title, status: "run", show: 2, review: 2, tries: 0, edit: false, cfg: { time: 0, khu: "nhip", cd: th || "phoden", tg: "khong", va: 0, exp: true, pw: qs.length > 1 ? 2 : false, em: false, team: 0, tf: "bo" } });
      await S.set(A.p(G.ma, `p/${G.uid}`), { name: "Xem trước", av: L360.TD.look, try: 1, at: Date.now() });
      G.begun = true;
      G.noi(G.ma);
    });
    window.parent.postMessage({ xemSan: 1 }, location.origin);
  }
})();
