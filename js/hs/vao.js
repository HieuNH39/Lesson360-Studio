/* 360° Arena – máy học sinh: nhập mã → tên của em → phòng chờ (Tò He đứng trên bục) → đếm ngược.
   Tên được ghi lên phòng ngay khi em bấm vào, nên thầy cô thấy em liền; em đổi tên, đổi đồ lúc nào cũng được, trận bắt đầu thì máy tự vào. */
(function () {
  const L360 = window.L360, u = L360.u, S = L360.store, A = L360.Arena, HS = L360.HS, G = HS.G, TD = () => L360.TD;
  const Vao = (HS.Vao = {});
  const themQs = (ma) => A.qs(ma);

  /* ---------- Cài thành biểu tượng trên máy ---------- */
  let caiDc = null;
  const daCai = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  window.addEventListener("beforeinstallprompt", (e) => (e.preventDefault(), (caiDc = e), u.$("#cai") && (u.$("#cai").hidden = false)));
  const moCai = () => {
    if (caiDc) return caiDc.prompt(), (caiDc = null), void (u.$("#cai").hidden = true);
    HS.hop(`<h2>Thêm 360° Arena vào màn hình chính</h2><ol class="buoc"><li>Bấm nút <b>Chia sẻ</b> của Safari (ô vuông có mũi tên lên).</li><li>Chọn <b>Thêm vào Màn hình chính</b>.</li><li>Lần sau bấm biểu tượng 360° Arena là tới thẳng ô nhập mã.</li></ol>`, { ten: "Thêm vào màn hình chính" });
  };

  /* ---------- Tài khoản, tủ đồ ---------- */
  const noiLai = async () => { G.uid = S.auth.user.uid; if (G.ma && G.M) { const l = await G.noi(G.ma); l && Vao.ma(l); } };
  Vao.noiLai = noiLai;
  const ganTk = (r, veLai) => {
    const g = u.$("[data-gg]", r), t = u.$("[data-td]", r);
    if (g) g.onclick = async () => (await TD().login()) && (G.M ? noiLai() : ((G.uid = S.auth.user.uid), veLai()));
    if (t) t.onclick = () => TD().open({ onDone: async (c) => { if (G.P) await G.doiAv(c); veLai(c); }, onLogin: noiLai });
  };
  Vao.ganTk = ganTk;

  /* ================= Nhập mã ================= logo và ô nhập ở giữa; dưới là bài được giao, phòng đã vào */
  const han = (t) => { const d = new Date(t); return `${u.pad(d.getDate())}/${u.pad(d.getMonth() + 1)}, ${u.pad(d.getHours())}:${u.pad(d.getMinutes())}`; };
  Vao.ma = (loi = "") => {
    const l = G.gan().filter((x) => S.now() - x.at < 60 * 864e5), con = (x) => x.k === "home" && !x.x && (!x.e || x.e > S.now()), giao = l.filter(con).slice(0, 8), cu = l.filter((x) => !con(x)).slice(0, 8);
    HS.chuDe("sandau");
    const the = (x) => `<a class="phong" href="arenachoi.html${themQs(x.ma)}"><i style="background-image:url('${L360.Canh ? L360.Canh.anh(x.th, "the") : ""}')"><em>${x.n} câu</em></i><b>${HS.Cau.viet(u.esc(x.t))}</b><small>${con(x) ? (x.e ? `Hạn ${han(x.e)}` : "Chưa nộp") : x.x ? "Xem lại kết quả" : `Mã ${HS.maPhong(x.ma)}`}</small>${con(x) ? `<u role="img" aria-label="Đã làm ${x.d} trên ${x.n} câu"><s style="transform:scaleX(${x.n ? x.d / x.n : 0})"></s></u>` : ""}</a>`;
    const dayThe = (ten, ds) => (ds.length ? `<section class="ma-d"><h2>${ten}</h2><div>${ds.map(the).join("")}</div></section>` : "");
    const r = HS.man("ma code", `<header class="goc-t"><img class="d-logo" src="assets/img/logo-arena.svg" alt=""><div class="d-p"><span class="ma-nv" aria-hidden="true"></span><button type="button" class="nut phu" data-td>${HS.ic("tudo")}<span>Tủ đồ</span>${TD().member() ? TD().xu(TD().c) : ""}</button>${TD().member() ? "" : `<button type="button" class="nut phu gg" data-gg><img src="assets/img/google-g.svg" alt="" width="20" height="20"><span>Đăng nhập</span></button>`}</div></header>
      <div class="ma-g ${giao.length || cu.length ? "" : "trong"}"><div class="ma-t"><h1><img class="logo" src="assets/img/logo-arena-toi.svg" alt="360° Arena"></h1>
        <form id="f" class="ma-f khung" autocomplete="off"><div class="ma-o"><input id="ma" inputmode="numeric" autocomplete="off" maxlength="9" placeholder="Nhập mã phòng" value="${u.esc(G.ma)}" aria-label="Mã phòng 6 chữ số" ${loi ? 'aria-invalid="true"' : ""}><button class="nut chinh ac-btn"><span>Vào phòng</span></button></div><p class="loi ac-err" role="alert">${loi}</p><p class="nho">Mã 6 chữ số nằm trên màn chiếu, hoặc thầy cô gửi cho em.</p></form>
        ${daCai() ? "" : `<button type="button" id="cai" class="nut chu" ${caiDc || HS.iOS ? "" : "hidden"}>${HS.ic("tai")}<span>Thêm biểu tượng vào máy</span></button>`}</div>
      ${dayThe("Bài được giao", giao)}${dayThe("Phòng em đã vào", cu)}</div>`);
    HS.song(u.$(".ma-nv", r), TD().look, "vui", { khung: "ban" });
    ganTk(r, () => HS.tenMan() === "ma" && Vao.ma());
    const el = u.$("#ma", r), f = u.$("#f", r);
    const sach = () => el.value.toUpperCase().replace(/[^A-Z0-9]/g, "");
    let gui = false;
    const vao = async () => {
      const v = sach();
      if (/^[A-Z0-9]{5}$/.test(v) && /[A-Z]/.test(v)) return void (location.href = `hocsinh.html?phong=${v}`); // mã lớp học của Lesson 360°
      if (!/^\d{6}$/.test(v)) return baoLoi("Mã phòng có đúng 6 chữ số.");
      if (gui) return;
      gui = true;
      const b = u.$("button", f);
      b.classList.add("dang");
      history.replaceState(null, "", "arenachoi.html" + themQs(v));
      const l = await G.noi(v);
      if (l) { gui = false; b.classList.remove("dang"); baoLoi(l); }
    };
    const baoLoi = (t) => { u.$(".loi", r).textContent = t; el.setAttribute("aria-invalid", "true"); HS.am("sai"); HS.dong(u.$(".ma-o", r), [{ transform: "none" }, { transform: "translateX(-7px)" }, { transform: "translateX(6px)" }, { transform: "translateX(-4px)" }, { transform: "none" }], 280, { easing: "linear" }); el.focus({ preventScroll: true }); el.select(); };
    el.oninput = () => { u.$(".loi", r).textContent = ""; el.removeAttribute("aria-invalid"); const v = sach().slice(0, 6); if (el.value !== v) el.value = v; if (/^\d{6}$/.test(v)) setTimeout(() => /^\d{6}$/.test(sach()) && el.isConnected && vao(), 220); };
    f.onsubmit = (e) => (e.preventDefault(), vao());
    if (innerWidth > 700 && !("ontouchstart" in window)) el.focus({ preventScroll: true });
    if (u.$("#cai", r)) u.$("#cai", r).onclick = moCai;
  };

  /* ================= Tên của em ================= khung giữa: tên và nút vào phòng; dưới là cài đặt âm thanh. Lớp có danh sách thì em chọn tên mình */
  let ten = HS.nho("l360:ar-name") || "", sid = "", dangVao = false;
  Vao.dangGo = () => HS.tenMan() === "ten";
  Vao.ten = (loi = "") => {
    const ls = G.M.ls && u.entries(G.M.ls).sort((a, b) => a[0].localeCompare(b[0], "vi", { numeric: true })), n = ls ? ls.length : 0;
    HS.chuDe(A.cd(G.M), { nghiem: G.khu() === "thi" });
    const r = HS.man("ten join", `${HS.thanhGoc({ menu: false })}<div class="ten-g ${ls ? "co-ds" : ""}"><form id="f" class="khung"><p class="nho ten-b">${u.esc(G.M.title)}</p>${ls ? `<h1>Em là ai?</h1><div class="ds-ten ac-names" role="listbox" aria-label="Danh sách lớp" style="--h:${Math.ceil(n / 5)};--h3:${Math.ceil(n / 3)}">${ls.map(([k, t]) => { const co = G.claims[k] && G.claims[k] !== G.uid; return `<button type="button" role="option" data-sid="${u.esc(k)}" aria-selected="${sid === k}" class="${sid === k ? "on" : ""}" ${co ? "disabled" : ""}><span>${u.esc(t)}</span></button>`; }).join("")}</div>` : `<label for="nm"><h1>Tên của em</h1></label><input id="nm" class="o-lon" maxlength="24" autocomplete="off" autocapitalize="words" spellcheck="false" placeholder="Ví dụ: Minh Anh" value="${u.esc(ten)}">`}
        <p class="loi ac-err" role="alert">${loi}</p><button class="nut xanh ac-btn chinh-x" ${ls && !sid ? "disabled" : ""}><span>Vào phòng</span></button></form>
      <section class="khung ten-c" aria-label="Cài đặt"><h2>Cài đặt</h2>${HS.caiDat.html(["nhac", "hieu", "doc"])}</section></div>`);
    HS.caiDat.gan(r);
    u.$("#thoat", r).onclick = () => { history.replaceState(null, "", "arenachoi.html" + (/che-do=dien-tap/.test(location.search) ? "?che-do=dien-tap&dev=1" : "")); G.roi(); G.san = false; G.ma = ""; Vao.ma(); };
    const nm = u.$("#nm", r), b = u.$(".chinh-x", r);
    if (nm) ((nm.oninput = () => (ten = nm.value)), innerWidth > 700 && !("ontouchstart" in window) && nm.focus({ preventScroll: true }));
    u.$$("[data-sid]", r).forEach((x) => (x.onclick = () => { sid = x.dataset.sid; HS.am("bam"); u.$$("[data-sid]", r).forEach((y) => (y.classList.toggle("on", y === x), y.setAttribute("aria-selected", y === x))); b.disabled = false; }));
    const loiO = (t) => { u.$(".loi", r).textContent = t; HS.am("sai"); };
    u.$("#f", r).onsubmit = async (e) => {
      e.preventDefault();
      const t = ls ? G.M.ls[sid] : tenSach(ten);
      if (!t) return loiO(ls ? "Em chọn tên của mình nhé." : "Em gõ tên của mình nhé."), nm && nm.focus();
      if (!ls && A.badName(t)) return loiO(TEN_XAU);
      if (dangVao) return;
      dangVao = true;
      b.classList.add("dang");
      if (!ls) HS.nho("l360:ar-name", t);
      const l = await G.vao(t, ls ? sid : "");
      dangVao = false;
      if (l) return ls ? Vao.ten(l) : (b.classList.remove("dang"), loiO(l));
      HS.am("vao");
    };
  };
  const TEN_XAU = "Tên này chưa phù hợp. Em dùng tên thật để thầy cô nhận ra nhé.", tenSach = (t) => String(t || "").normalize("NFC").replace(/\s+/g, " ").trim().slice(0, 24);
  // Sửa tên lúc chờ (phòng không có danh sách lớp)
  const suaTen = () => {
    const h = HS.hop(`<form id="fst"><h2>Sửa tên của em</h2><input class="o-lon" maxlength="24" autocomplete="off" autocapitalize="words" spellcheck="false" value="${u.esc(G.P.name)}" aria-label="Tên của em"><p class="loi" role="alert"></p><div class="hop-nut">${HS.nut("", "Thôi", "phu", "", "data-x")}<button class="nut xanh"><span>Lưu tên</span></button></div></form>`, { ten: "Sửa tên", tro: "input" });
    u.$("input", h.el).select();
    u.$("#fst", h.el).onsubmit = async (e) => {
      e.preventDefault();
      const t = tenSach(u.$("input", h.el).value), loi = (x) => (u.$(".loi", h.el).textContent = x);
      if (!t) return loi("Em gõ tên của mình nhé.");
      if (A.badName(t)) return loi(TEN_XAU);
      try { await S.set(G.p(`p/${G.uid}/name`), t); } catch (x) { return console.warn(x), loi("Chưa đổi được tên. Em thử lại nhé."); }
      ten = t;
      HS.nho("l360:ar-name", t);
      G.P = Object.assign({}, G.P, { name: t });
      h.tat();
      HS.ve(true);
    };
  };

  /* ================= Phòng chờ ================= Tò He của em đứng trên bục, tên chạy quanh bục, đèn rọi từ trên xuống. Bạn bè chỉ hiện bằng con số và một dòng "vừa vào" cho đỡ rối */
  const EM5 = (Vao.EM5 = ["tim", "cuoi", "vo", "lua", "sao"]), QUYEN = [["x2", "x2", "Nhân đôi"], ["bang", "bang", "50:50"], ["khien", "khien", "Chọn lại"], ["lua", "cong300", "+300 điểm"]];
  let sCho = null, soBan = 0, banCu = null;
  Vao.cho = () => {
    const m = G.M, c = G.cfg(), khu = G.khu(), hen = m.start && S.now() < m.start, thi = khu === "thi", toc = m.mode === "toc" && !L360.xem, k = [m.status, hen ? 1 : 0, G.C.tm, G.ten(), G.P.av, G.begun ? 1 : 0, m.title].join("|");
    if (HS.tenMan() === "cho" && HS.manEl()._k === k) return veBan(G.LB);
    const lan2 = HS.tenMan() === "cho";
    HS.chuDe(A.cd(m), { nghiem: thi || !!c.calm, vai: thi || c.calm ? "mo" : "san" });
    // Phòng Thi: một thẻ tĩnh giữa màn, không bục, không nhân vật
    if (thi) {
      const r = HS.man("cho lobby", HS.thanhGoc({ ra: false }) + HS.theGiua({ nv: false, nhan: "Phòng Thi", de: u.esc(m.title), chu: hen ? `Bài mở lúc ${u.fmtDateTime(m.start)}` : "Chờ thầy cô phát đề", them: `<p class="cho-w" role="status">${m.ls || c.anon ? `<b class="te">${u.esc(G.ten())}</b>` : `<button type="button" class="te" id="st" aria-label="Sửa tên">${u.esc(G.ten())}${HS.ic("but")}</button>`}<span class="cho-n" hidden>${HS.ic("nhom")}<b></b></span></p>`, nut: !G.begun && c.guard ? HS.nut("go", "Sẵn sàng", "chinh") : "" }), { che: "mo", vao: !lan2 });
      r._k = k;
      HS.ganGoc(r);
      if (u.$("#st", r)) u.$("#st", r).onclick = suaTen;
      if (u.$("#go", r)) u.$("#go", r).onclick = HS.batDau;
      veBan(G.LB);
      if (hen) { const h = setTimeout(() => HS.ve(true), Math.min(30000, m.start - S.now() + 500)); HS.don(() => clearTimeout(h)); }
      return;
    }
    const quyen = c.pw === 2 && khu === "nhip" && !G.dan() && toc, luat = (A.KHU[A.khu(m)] || {}).luat || [];
    const r = HS.man("cho lobby", `<div class="cho-tl">${quyen ? `<section class="cho-tr" data-vat="dải quyền"><h2>Cứ đúng ${A.PWN} câu, em được một quyền trợ giúp</h2><div class="cho-q">${QUYEN.map(([q, ic, t]) => `<p class="vp-d vp-${q}">${HS.ic(ic)}<span>${t}</span></p>`).join("")}</div></section>` : ""}
      ${toc ? `<button type="button" class="cho-tu" data-td><i>${HS.ic("tudo")}</i><span><b>Tủ đồ</b>${TD().member() ? `<small>${TD().xu(TD().c)}</small>` : "<small>Đổi trang phục</small>"}</span></button>` : ""}</div>
      <div class="cho-gi" data-vat="thẻ giữa"><p class="cho-w" role="status">${hen ? `Bài mở lúc ${u.fmtDateTime(m.start)}` : "Chờ thầy cô bắt đầu"}<span class="cho-n" hidden>${HS.ic("nhom")}<b></b></span></p><p class="nho cho-b"><span>${u.esc(m.title)}</span></p></div>
      <div class="cho-ph" data-vat="góc phải"><p class="d-o d-ma" aria-label="Mã phòng">${HS.maPhong(G.ma)}</p><button type="button" class="d-n" id="menu" aria-label="Cài đặt" aria-haspopup="true">${HS.ic("menu")}</button>${HS.GS.toanMan() ? `<button type="button" class="d-n d-full" id="full" aria-label="Toàn màn hình">${HS.ic("phong")}</button>` : ""}${luat.length ? `<p class="cho-m">${u.esc(luat[0])}</p>` : ""}</div>
      <button type="button" class="cho-em" aria-label="Tò He của em" data-im="1"><div></div></button>
      <div class="cho-te">${HS.nhanDoi()}${m.ls || c.anon ? `<b class="te">${u.esc(G.ten())}</b>` : `<button type="button" class="te" id="st" aria-label="Sửa tên">${u.esc(G.ten())}${HS.ic("but")}</button>`}${toc ? `<button type="button" class="te" id="doi" aria-label="Đổi bạn khác">${HS.ic("xucxac")}<span>Đổi bạn khác</span></button>` : ""}${!G.begun && c.guard ? HS.nut("go", "Sẵn sàng", "chinh") : ""}</div>
      ${toc && m.kind === "live" && c.em ? `<div class="em5 cho-e ac-em" data-vat="khay biểu cảm" role="group" aria-label="Thả biểu cảm">${EM5.map((x) => `<button type="button" data-em="${x}" data-im="1">${A.EM[x]}</button>`).join("")}</div>` : ""}`, { che: c.calm ? "mo" : "san", vao: !lan2 });
    r._k = k;
    const em = u.$(".cho-em", r), hinh = em.firstElementChild;
    sCho = HS.song(hinh, G.P.av, lan2 ? "thuong" : "vui");
    // Đặt Tò He đúng mặt bục; đổi cỡ màn thì đặt lại
    const dat = () => {
      const K = HS.canh && HS.canh.buc ? HS.canh.buc() : { x: innerWidth / 2, y: innerHeight * 0.62, cao: innerHeight * 0.3 }, cao = K.cao * 1.12;
      em.style.cssText = `left:${K.x.toFixed(1)}px;top:${(K.y - cao * L360.TH.CHAN).toFixed(1)}px;height:${cao.toFixed(1)}px;width:${(cao * 0.8).toFixed(1)}px`;
      // Hàng nhãn dưới bục luôn cách khay biểu cảm: chật thì gộp hàng, vẫn chật thì nhích lên sát bục
      const te = u.$(".cho-te", r), khay = u.$(".cho-e", r), buc = Math.round(K.duoi ? K.duoi.y + K.duoi.ry : K.y + 60), day = () => (khay ? khay.offsetTop : r.clientHeight) - 12 - te.offsetHeight;
      // Màn ngang mà thấp hoặc hẹp (điện thoại xoay ngang, cửa sổ nhỏ): nhãn về góc trái dưới, khay biểu cảm về góc phải dưới
      const thap = innerWidth > innerHeight * 1.02 && (innerHeight <= 590 || innerWidth < 1000);
      r.classList.toggle("thap", thap);
      r.style.setProperty("--rong", `${Math.max(150, Math.round(K.x - (K.duoi ? K.duoi.rx : 120) - 24))}px`);
      te.classList.remove("gon");
      te.classList.toggle("gon", !thap && buc + 14 > day());
      te.style.top = thap ? "" : `${Math.max(buc + 4, Math.min(buc + 14, day()))}px`;
    };
    dat();
    let hr = 0;
    const cu = () => (clearTimeout(hr), (hr = setTimeout(dat, 130)));
    window.addEventListener("resize", cu);
    HS.don(() => (window.removeEventListener("resize", cu), clearTimeout(hr)));
    if (HS.canh && HS.canh.ten) HS.canh.ten(G.ten());
    const sang = (co = 1) => { const s = HS.sang(), K = HS.canh && HS.canh.buc && HS.canh.buc(); if (s && K) (s.vong(K.x, K.y, { co: K.cao * 2.6 * co, det: 0.3, t: 800, manh: 0.8 }), s.no(K.x, K.y - K.cao * 0.5, { co: K.cao * 2 * co, t: 700, manh: 0.5 })); };
    const xuong = () => { HS.dong(hinh, [{ transform: "translateY(-60vh)", opacity: 0 }, { transform: "none", opacity: 1, offset: 0.62 }, { transform: "scale(1.08,.88)", offset: 0.74 }, { transform: "none" }], 640, { easing: "cubic-bezier(.4,0,.8,1)" }); setTimeout(() => sang(), HS.yen() ? 0 : 400); };
    if (!lan2) (xuong(), setTimeout(() => em.isConnected && sCho.doi("thuong"), 2200));
    em.onclick = () => { sCho.doi("reo", { giu: 1100 }); HS.am("vao"); HS.dong(hinh, [{ transform: "scale(1.04,.94)" }, { transform: "translateY(-46px) scale(.97,1.05)", offset: 0.45 }, { transform: "scale(1.05,.93)", offset: 0.88 }, { transform: "none" }], 560); };
    if (u.$("#doi", r)) u.$("#doi", r).onclick = () => { // đổi ngẫu nhiên trong những món em đang có; bấm liền tay thì chỉ lưu lần cuối
      const x = TD().allow(L360.TH.rand());
      G.P.av = x;
      r._k = r._k.split("|").map((y, i) => (i === 4 ? x : y)).join("|");
      sCho.dat(x);
      sCho.doi("reo", { giu: 900 });
      HS.am("nhan");
      sang(0.8);
      HS.dong(hinh, [{ transform: "scale(.7,.5)", opacity: 0.2 }, { transform: "scale(1.08,.92)", opacity: 1, offset: 0.6 }, { transform: "none" }], 380);
      clearTimeout(Vao._h);
      Vao._h = setTimeout(async () => { await TD().save(x); G.doiAv(x); }, 500);
    };
    if (u.$("#st", r)) u.$("#st", r).onclick = suaTen;
    if (u.$("#menu", r)) u.$("#menu", r).onclick = (e) => HS.menu(e.currentTarget);
    if (u.$("#full", r)) u.$("#full", r).onclick = () => HS.GS.doiFs();
    if (u.$("#go", r)) u.$("#go", r).onclick = HS.batDau;
    soBan = lan2 ? soBan : 0;
    veBan(G.LB);
    ganTk(r, () => HS.ve(true));
    ganBc(r);
    // Dòng mẹo đổi sau mỗi sáu giây
    let mi = 0;
    const me = u.$(".cho-m", r), hm = me && luat.length > 1 && !HS.yen() ? setInterval(() => { mi = (mi + 1) % luat.length; me.textContent = luat[mi]; HS.dong(me, [{ opacity: 0 }, { opacity: 1 }], 300); }, 6000) : 0;
    HS.don(() => clearInterval(hm));
    if (hen) { const h = setTimeout(() => HS.ve(true), Math.min(30000, m.start - S.now() + 500)); HS.don(() => clearTimeout(h)); }
  };
  // Số bạn trong phòng, và ai vừa vào
  const veBan = (l) => {
    const n = u.$(".cho-n"), b = u.$(".cho-b span");
    if (!n || HS.tenMan() !== "cho") return;
    const ds = u.vals(l || {}).filter((x) => x && x.u && x.u !== G.uid), so = Math.max(ds.length + 1, Number((l || {}).n) || 0), moi = banCu && ds.filter((x) => !banCu.has(x.u));
    n.hidden = so < 2;
    u.$("b", n).textContent = `${so} bạn`;
    if (soBan && so > soBan) HS.dong(n, [{ transform: "scale(1)" }, { transform: "scale(1.14)" }, { transform: "scale(1)" }], 320);
    soBan = so;
    if (l) banCu = new Set(ds.map((x) => x.u)); // lần đầu nhận danh sách thì không báo "vừa vào"
    if (!moi || !moi.length || !b) return;
    HS.am("vao");
    const x = moi[moi.length - 1];
    b.innerHTML = `${HS.dau(x.a || "", 24, "vui")}${u.esc(A.short(x.n))}${moi.length > 1 ? ` và ${moi.length - 1} bạn` : ""} vừa vào`;
    HS.dong(b, [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], 260);
    clearTimeout(veBan.h);
    veBan.h = setTimeout(() => b.isConnected && ((b.textContent = G.M.title), HS.dong(b, [{ opacity: 0 }, { opacity: 1 }], 260)), 3000);
  };
  HS.coBan = (l) => veBan(l);

  /* ---------- Biểu cảm: bay trên máy mình ngay, màn chiếu nhận rồi gửi tiếp tới máy các bạn ---------- */
  let emT = 0, emN = 0, emB = 0;
  // Bay lên từ hai bên bục (màn kết quả: hai bên cột thẻ), không bao giờ ngang qua ô tên hay chữ
  const bay = (k, tenB, tre = 0) => {
    if (!A.EM[k] || emN > 36 || HS.yen()) return;
    const cho = HS.tenMan() === "cho", K = cho && HS.canh && HS.canh.buc && HS.canh.buc(), g = !cho && u.$(".kq-g", HS.manEl()), ben = emB++ % 2 ? 1 : -1;
    let x, y, rong;
    if (K) { const r = K.dai ? K.dai.rx : K.cao * 0.6; rong = Math.max(0, Math.min(130, innerWidth / 2 - r - 66)); x = K.x + ben * (r + 32 + Math.random() * rong); y = K.y + 20; }
    else {
      const a = g && u.$(".kq-c", g), z = a && a.getBoundingClientRect(), t = g && u.$(".kq-p", g), p = t && t.children.length ? t.getBoundingClientRect() : z, le = z ? Math.min(z.left, innerWidth - 96 - p.right) : 0;
      if (le < 74) return; // màn hẹp: hai bên không còn chỗ trống
      rong = Math.min(110, le - 74);
      x = ben < 0 ? z.left - 37 - Math.random() * rong : p.right + 37 + Math.random() * rong;
      y = innerHeight * 0.86;
    }
    emN++;
    const e = u.html(`<div class="bc-b" style="left:${x.toFixed(0)}px;top:${y.toFixed(0)}px;--d:${(ben * Math.random() * Math.min(30, rong / 2)).toFixed(0)}px;--c:${(cho ? 26 + Math.random() * 14 : 40 + Math.random() * 24).toFixed(0)}vh;animation-delay:${tre}ms">${A.EM[k]}${tenB ? `<span>${u.esc(tenB)}</span>` : ""}</div>`);
    HS.lopBay().append(e);
    setTimeout(() => (e.remove(), emN--), 3000 + tre);
  };
  // Chỉ hiện biểu cảm của bạn ở phòng chờ và màn kết quả để khỏi che câu hỏi. Gói tin: "dấu|loại~em~tên,…"
  HS.nhanEm = (v) => {
    if (!G.cfg().em || document.hidden || !/^(cho|kq)$/.test(HS.tenMan())) return;
    String(v).split("|")[1].split(",").forEach((x, i) => { const [k, id, t] = x.split("~"); if (id !== G.uid.slice(-6)) bay(k, t, i * 160); });
  };
  const ganBc = (Vao.ganBc = (r) => u.$$("[data-em]", r).forEach((b) => (b.onclick = () => {
    if (Date.now() - emT < 750) return;
    emT = Date.now();
    HS.am("bam");
    if (sCho && HS.tenMan() === "cho") sCho.doi({ wow: "ngac", cuoi: "vui" }[b.dataset.em] || "reo", { giu: 1000 });
    HS.dong(b, [{ transform: "scale(.8)" }, { transform: "scale(1.2)" }, { transform: "none" }], 320);
    [0, 1, 2, 3].forEach((i) => bay(b.dataset.em, "", i * 110));
    navigator.vibrate && navigator.vibrate(12);
    G.bieuCam(b.dataset.em);
  })));

  /* ================= Đếm ngược ================= */
  const MEO = ["Đọc hết câu hỏi rồi mới chọn, đừng vội bấm theo từ đầu tiên em thấy.", "Loại dần phương án chắc chắn sai, phần còn lại sẽ dễ hơn.", "Để ý các chữ “**không**”, “**chưa**”, “**duy nhất**” trong câu hỏi.", "Sai một câu cũng là một lần học, đọc lời giải rồi đi tiếp.", "Chạm vào ảnh trong câu hỏi để phóng to."];
  let soCu = null;
  // n: số giây còn lại, hoặc "" khi mới biết trận sắp chạy
  Vao.dem = (n) => {
    if (HS.tenMan() !== "dem") {
      HS.chuDe(A.cd(G.M), { nghiem: !!G.cfg().calm });
      const m = MEO.concat(G.khu() === "nhip" ? ["Đúng liên tiếp được cộng thêm điểm chuỗi."] : G.khu() === "tinh" ? ["Cứ thong thả đọc kĩ, ở đây chỉ cần làm đúng."] : []);
      HS.man("dem", `<p class="dem-o"><b aria-live="assertive"></b></p><p class="dem-m"><b>Mẹo nhỏ</b><span>${u.rich(m[u.hash(G.ma + G.uid) % m.length])}</span></p>`);
      soCu = null;
    }
    if (n === soCu) return;
    soCu = n;
    const b = u.$(".dem-o b");
    b.textContent = n || "Sẵn sàng";
    HS.dong(b, [{ transform: "scale(2.1)", opacity: 0 }, { transform: "scale(1)", opacity: 1, offset: 0.28 }, { transform: "scale(.96)", opacity: 0.9 }], 940);
    if (!n) return;
    HS.am("dem");
    const s = HS.sang(), z = u.$(".dem-o").getBoundingClientRect();
    if (s) (s.vong(innerWidth / 2, z.top + z.height / 2, { co: Math.min(innerWidth, 250), t: 700, manh: 0.7 }), s.no(innerWidth / 2, z.top + z.height / 2, { co: 300, t: 600, manh: 0.5 }));
  };
})();
