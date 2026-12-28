/* 360° Arena – máy học sinh: nhập mã → chọn tên → gặp Tò He của mình → phòng chờ → đếm ngược.
   Tên được ghi lên phòng ngay khi em chọn, nên thầy cô thấy em liền; em ngắm Tò He, đổi đồ xong lúc nào cũng được, trận bắt đầu thì máy tự vào. */
(function () {
  const L360 = window.L360, u = L360.u, S = L360.store, A = L360.Arena, HS = L360.HS, G = HS.G, TD = () => L360.TD;
  const Vao = (HS.Vao = {});
  const CD0 = ["phoden", "gatroi", "domdom", "vinhdem", "sanhe", "chuyentau"];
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
  const viXu = () => (TD().member() ? `<p class="vi">${TD().xu(TD().c)}</p>` : `<button type="button" class="nut phu gg" data-gg><img src="assets/img/google-g.svg" alt="" width="20" height="20"><span>Đăng nhập để giữ xu</span></button>`);
  const noiLai = async () => { G.uid = S.auth.user.uid; if (G.ma && G.M) { const l = await G.noi(G.ma); l && Vao.ma(l); } };
  Vao.noiLai = noiLai;
  const ganTk = (r, veLai) => {
    const g = u.$("[data-gg]", r), t = u.$("[data-td]", r);
    if (g) g.onclick = async () => (await TD().login()) && (G.M ? noiLai() : ((G.uid = S.auth.user.uid), veLai()));
    if (t) t.onclick = () => TD().open({ onDone: async (c) => { if (G.P) await G.doiAv(c); veLai(c); }, onLogin: noiLai });
  };
  Vao.ganTk = ganTk;

  /* ================= Nhập mã ================= */
  Vao.ma = (loi = "") => {
    const l = G.gan().filter((x) => S.now() - x.at < 60 * 864e5), con = (x) => x.k === "home" && !x.x && (!x.e || x.e > S.now()), giao = l.filter(con).slice(0, 6), cu = l.filter((x) => !con(x)).slice(0, 6);
    HS.chuDe(CD0[Math.floor(Date.now() / 864e5) % CD0.length]);
    const the = (x) => `<a class="phong" href="arenachoi.html${themQs(x.ma)}"><i style="background-image:url('${L360.Canh ? L360.Canh.anh(x.th, "the") : ""}')"></i><span><b>${u.esc(x.t)}</b><small>${con(x) ? `${x.e ? `Hạn ${u.fmtDateTime(x.e)}` : "Chưa nộp"} · còn ${Math.max(0, x.n - x.d)} câu` : x.x ? "Xem lại kết quả" : `Mã ${x.ma.slice(0, 3)} ${x.ma.slice(3)}`}</small>${con(x) ? `<em><u style="transform:scaleX(${x.n ? x.d / x.n : 0})"></u></em>` : ""}</span></a>`;
    const r = HS.man("ma code", `<div class="ma-g"><img class="logo" src="assets/img/logo-arena-toi.svg" alt="360° Arena"><h1>Nhập mã phòng</h1>
        <form id="f" class="ma-f" autocomplete="off"><label class="ma-o"><input id="ma" inputmode="numeric" autocomplete="off" maxlength="9" value="${u.esc(G.ma)}" aria-label="Mã phòng 6 chữ số" ${loi ? 'aria-invalid="true"' : ""}><span aria-hidden="true">${"<i></i>".repeat(6)}</span></label><p class="loi ac-err" role="alert">${loi}</p><button class="nut chinh ac-btn"><span>Vào phòng</span>${HS.ic("tiep")}</button></form>
        <p class="nho">Mã 6 chữ số nằm trên màn chiếu, hoặc thầy cô gửi cho em.</p></div>
      ${giao.length || cu.length ? `<div class="ma-d">${giao.length ? `<section><h2>Bài em đang làm dở</h2><div>${giao.map(the).join("")}</div></section>` : ""}${cu.length ? `<section><h2>Phòng em đã vào</h2><div>${cu.map(the).join("")}</div></section>` : ""}</div>` : ""}
      <div class="ma-nv" id="nv"></div>${daCai() ? "" : `<button type="button" id="cai" class="nut chu" ${caiDc || HS.iOS ? "" : "hidden"}>${HS.ic("tai")}<span>Thêm biểu tượng vào máy</span></button>`}`);
    HS.song(u.$("#nv", r), TD().look, "vui");
    const el = u.$("#ma", r), o = u.$$(".ma-o i", r), f = u.$("#f", r);
    const sach = () => el.value.toUpperCase().replace(/[^A-Z0-9]/g, "");
    const ve = () => { const v = sach().slice(0, 6), t = document.activeElement === el; if (el.value !== v) el.value = v; o.forEach((b, i) => { b.textContent = v[i] || ""; b.className = `${v[i] ? "co" : ""} ${t && i === Math.min(v.length, 5) ? "tro" : ""}`; }); };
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
    el.oninput = () => { u.$(".loi", r).textContent = ""; el.removeAttribute("aria-invalid"); ve(); if (/^\d{6}$/.test(sach())) setTimeout(() => /^\d{6}$/.test(sach()) && el.isConnected && vao(), 220); };
    el.onfocus = el.onblur = () => setTimeout(ve, 0);
    f.onsubmit = (e) => (e.preventDefault(), vao());
    ve();
    if (innerWidth > 700 && !("ontouchstart" in window)) el.focus({ preventScroll: true });
    if (u.$("#cai", r)) u.$("#cai", r).onclick = moCai;
  };

  /* ================= Chọn tên ================= */
  let ten = HS.nho("l360:ar-name") || "", sid = "", dangVao = false, gap = false;
  Vao.dangGo = () => HS.tenMan() === "ten";
  const thongTin = () => `<p class="nhan">${u.esc(A.tenKhu(G.M))}${G.M.cls ? ` · Lớp ${u.esc(G.M.cls)}` : ""}</p><h1>${u.esc(G.M.title)}</h1>`;
  Vao.ten = (loi = "") => {
    const ls = G.M.ls && u.entries(G.M.ls).sort((a, b) => a[0].localeCompare(b[0], "vi", { numeric: true }));
    HS.chuDe(A.cd(G.M), { nghiem: G.khu() === "thi" });
    const r = HS.man("ten join", `<div class="ten-nv" id="nv"></div>
      <form id="f" class="the-l ${ls ? "co-ds" : ""}"><header>${thongTin()}</header>${ls ? `<h2>Em là ai?</h2><div class="ds-ten ac-names" role="listbox" aria-label="Danh sách lớp">${ls.map(([k, n]) => { const co = G.claims[k] && G.claims[k] !== G.uid; return `<button type="button" role="option" data-sid="${u.esc(k)}" aria-selected="${sid === k}" class="${sid === k ? "on" : ""}" ${co ? "disabled" : ""}>${u.esc(n)}${co ? HS.ic("khoa") : ""}</button>`; }).join("")}</div>` : `<label for="nm"><h2>Tên của em</h2></label><input id="nm" class="o-lon" maxlength="24" autocomplete="off" autocapitalize="words" spellcheck="false" placeholder="Ví dụ: Minh Anh" value="${u.esc(ten)}">`}
        <p class="loi ac-err" role="alert">${loi}</p><button class="nut chinh ac-btn" ${ls && !sid ? "disabled" : ""}><span>Vào phòng</span>${HS.ic("tiep")}</button></form>`);
    HS.song(u.$("#nv", r), TD().look, "vui");
    const nm = u.$("#nm", r), b = u.$(".nut.chinh", r);
    if (nm) ((nm.oninput = () => (ten = nm.value)), innerWidth > 700 && !("ontouchstart" in window) && nm.focus({ preventScroll: true }));
    u.$$("[data-sid]", r).forEach((x) => (x.onclick = () => { sid = x.dataset.sid; HS.am("bam"); u.$$("[data-sid]", r).forEach((y) => (y.classList.toggle("on", y === x), y.setAttribute("aria-selected", y === x))); b.disabled = false; }));
    const loiO = (t) => { u.$(".loi", r).textContent = t; HS.am("sai"); };
    u.$("#f", r).onsubmit = async (e) => {
      e.preventDefault();
      const n = ls ? G.M.ls[sid] : ten.normalize("NFC").replace(/\s+/g, " ").trim().slice(0, 24);
      if (!n) return loiO(ls ? "Em chọn tên của mình nhé." : "Em gõ tên của mình nhé."), nm && nm.focus();
      if (!ls && A.badName(n)) return loiO("Tên này chưa phù hợp. Em dùng tên thật để thầy cô nhận ra nhé.");
      if (dangVao) return;
      dangVao = true;
      b.classList.add("dang");
      if (!ls) HS.nho("l360:ar-name", n);
      gap = G.M.mode === "toc" && !G.cfg().calm && !L360.xem && (TD().moi || HS.nho("l360:ar-gap") !== "1");
      const l = await G.vao(n, ls ? sid : "");
      dangVao = false;
      if (l) return (gap = false), ls ? Vao.ten(l) : (b.classList.remove("dang"), loiO(l));
      HS.am("vao");
    };
  };

  /* ================= Gặp Tò He của em ================= */
  Vao.conGap = () => gap;
  Vao.thoiGap = () => (gap = false);
  Vao.gap = () => {
    if (HS.tenMan() === "gap") return;
    HS.chuDe(A.cd(G.M));
    const r = HS.man("gap", `<div class="gap-t"><p class="nhan">${u.esc(G.ten())}, đây là</p><h1>Tò He của em</h1><p class="nho">Bạn ấy sẽ vui buồn cùng em suốt trận. Chưa hợp ý thì đổi bạn khác.</p></div>
      <div class="gap-n"><i class="vong"></i><div id="nv"></div></div>
      <div class="gap-d">${HS.nut("doi", "Đổi bạn khác", "phu", "xucxac")}${HS.nut("", "Tủ đồ", "phu", "tudo", "data-td")}${HS.nut("vao", "Vào phòng chờ", "chinh", ">tiep")}</div>`, { che: "vua" });
    const s = HS.song(u.$("#nv", r), G.P.av, "reo"), h = u.$("#nv", r);
    const nan = () => HS.dong(h, [{ transform: "scale(.5,.2) rotate(-24deg)", opacity: 0 }, { transform: "scale(1.12,.86) rotate(6deg)", opacity: 1, offset: 0.55 }, { transform: "scale(.96,1.05)", offset: 0.8 }, { transform: "none" }], 520);
    nan();
    HS.am("nhan");
    setTimeout(() => h.isConnected && s.doi("vui"), 1500);
    u.$("#doi", r).onclick = async () => { const m = TD().allow(L360.TH.rand()); s.dat(m); s.doi("reo", { giu: 900 }); nan(); G.P.av = m; clearTimeout(r._h); r._h = setTimeout(async () => { await TD().save(m); G.doiAv(m); }, 500); };
    ganTk(r, (c) => c && (s.dat(c), nan()));
    u.$("#vao", r).onclick = () => { gap = false; HS.nho("l360:ar-gap", "1"); TD().save(G.P.av); HS.ve(true); };
  };

  /* ================= Phòng chờ ================= */
  let ban = new Map(), sCho = null;
  Vao.cho = () => {
    const m = G.M, hen = m.start && S.now() < m.start, thi = G.khu() === "thi", k = [m.status, hen ? 1 : 0, G.C.tm, G.ten(), G.P.av, G.begun ? 1 : 0, m.title].join("|");
    if (HS.tenMan() === "cho" && HS.manEl()._k === k) return veBan(G.LB);
    HS.chuDe(A.cd(m), { nghiem: thi || !!G.cfg().calm });
    ban = new Map();
    const luat = (A.KHU[A.khu(m)] || {}).luat || [], doi = G.C.tm != null && G.cfg().team ? (L360.San && G.khu() === "san" && L360.San.DOI ? L360.San.DOI[G.C.tm] : null) : null;
    const r = HS.man("cho lobby", `<div class="cho-t">${thongTin()}<p class="cho-w" role="status">${hen ? `Bài mở lúc <b>${u.fmtDateTime(m.start)}</b>` : `<span>Chờ thầy cô bắt đầu</span><i></i><i></i><i></i>`}</p></div>
      <div class="cho-s" id="san"></div>
      <div class="cho-e"><p class="cho-ten"><b>${u.esc(G.ten())}</b>${doi ? `<span class="doi" style="--d:${doi.mau || "var(--nhan)"}">${u.esc(doi.ten)}</span>` : ""}</p>${Number(G.C.so) > 1 ? `<p class="nho">Trong phòng đã có bạn cùng tên, nên tên em có thêm số.</p>` : ""}</div>
      <div class="cho-d">${m.mode === "toc" && !L360.xem ? HS.nut("", "Tủ đồ", "phu", "tudo", "data-td") : ""}${luat.length ? HS.nut("luat", "Cách chơi", "phu", "tin") : ""}${!G.begun && G.cfg().guard ? HS.nut("go", "Sẵn sàng", "chinh") : ""}</div>
      ${m.mode === "toc" && m.kind === "live" && G.cfg().em ? `<div class="bc ac-em" role="group" aria-label="Thả biểu cảm">${u.entries(A.EM).map(([x, h]) => `<button type="button" data-em="${x}" data-im="1">${h}</button>`).join("")}</div>` : ""}`, { che: thi ? "dam" : "" });
    r._k = k;
    const san = u.$("#san", r), em = u.html(`<div class="cho-em"><div></div></div>`);
    san.append(em);
    sCho = HS.song(em.firstElementChild, G.P.av, "vui");
    em.onclick = () => { sCho.doi("reo", { giu: 1100 }); HS.am("vao"); HS.dong(em, [{ transform: "translateY(0) scale(1.04,.94)" }, { transform: "translateY(-46px) scale(.97,1.05)", offset: 0.45 }, { transform: "translateY(0) scale(1.05,.93)", offset: 0.88 }, { transform: "none" }], 560); };
    setTimeout(() => em.isConnected && sCho.doi("thuong"), 1800);
    veBan(G.LB, true);
    ganTk(r, () => HS.ve(true));
    ganBc(r);
    if (u.$("#luat", r)) u.$("#luat", r).onclick = () => HS.hop(`<h2>${u.esc(A.tenKhu(m))}</h2><ol class="buoc">${luat.map((x) => `<li>${x}</li>`).join("")}</ol>${G.cfg().pw === 2 && G.khu() === "nhip" && !G.dan() ? `<h3>Đúng ${A.PWN} câu được một vật phẩm</h3><ul class="vp-l">${u.entries(A.PW).map(([x, y]) => `<li>${HS.ic({ x2: "x2", bang: "bang", khien: "khien", lua: "cong300" }[x])}<span><b>${y[0]}</b>${y[1]}</span></li>`).join("")}</ul>` : ""}${"ontouchstart" in window ? "" : `<p class="nho">Trên máy tính, em bấm phím 1 đến 4 để chọn, Enter để sang câu.</p>`}`, { ten: "Cách chơi" });
    if (u.$("#go", r)) u.$("#go", r).onclick = HS.batDau;
    if (hen) { const h = setTimeout(() => HS.ve(true), Math.min(30000, m.start - S.now() + 500)); HS.don(() => clearTimeout(h)); }
  };
  // Bạn bè đứng hai bên và phía sau em. Bạn mới vào nhảy từ trên xuống, tên hiện ít giây rồi ẩn cho đỡ rối; chạm vào bạn để xem lại tên
  // Chỗ đứng: [x theo %, độ cao so với chân em (px), cỡ]. Mặt đất của từng cảnh lấy từ Canh.cho nên hàng sau không bao giờ lơ lửng
  const cho2 = (n, doc) => {
    const C = L360.Canh, K = HS.canh && HS.canh.khung ? HS.canh.khung() : null, san = u.$("#san"), H = (san && san.clientHeight) || innerHeight, day = parseFloat(getComputedStyle(san).getPropertyValue("--dat")) || 140;
    let sau = H * 0.16;
    if (C && C.cho && K) { const ys = C.cho(HS.cd(), 24, doc).map((p) => K.y + p.y * K.s); sau = Math.max(30, Math.min(H * 0.24, H - day - Math.min(...ys))); }
    const hg = doc ? 3 : 6, hs = Math.ceil(n / 2 / hg);
    return Array.from({ length: n }, (_, i) => {
      const h = i % 2 ? 1 : -1, b = Math.floor(i / 2), hang = Math.floor(b / hg), c = b % hg, k = hs > 1 ? hang / (hs - 1) : 0;
      return { x: 50 + h * ((doc ? 25 : 14.5) + c * (doc ? 9.5 : 6.3) + (hang % 2 ? (doc ? -5 : 3.1) : 0)), y: 14 + (sau - 14) * (0.35 + 0.65 * k), s: (doc ? 0.6 : 0.62) - k * 0.15 };
    });
  };
  const veBan = (l, dau) => {
    const san = u.$("#san"), dem = u.$(".cho-dem");
    if (!san || HS.tenMan() !== "cho") return;
    const ds = u.vals(l || {}).filter((x) => x && x.u && x.u !== G.uid), doc = HS.doc(), toi = doc ? 12 : 24, xem = ds.slice(-toi), vt = cho2(toi, doc);
    if (ds.length && !dem) san.insertAdjacentHTML("beforebegin", `<p class="cho-dem"><b></b><span>bạn trong phòng</span></p>`);
    if (u.$(".cho-dem b")) u.$(".cho-dem b").textContent = ds.length + 1;
    const giu = new Set(xem.map((x) => x.u)), trong = [];
    ban.forEach((b, id) => { if (!giu.has(id)) (b.e.classList.add("ra"), setTimeout(() => b.e.remove(), 250), trong.push(b.o), ban.delete(id)); });
    const dung = new Set([...ban.values()].map((b) => b.o));
    let tre = 0, o = 0;
    xem.forEach((x) => {
      const c = ban.get(x.u);
      if (c) { if (c.a !== x.a) ((c.a = x.a), hinh(c.e, x.a)); return; }
      while (dung.has(o)) o++;
      dung.add(o);
      const v = vt[o], e = u.html(`<button type="button" class="ban-b" data-im="1" style="left:${v.x}%;--y:${v.y.toFixed(0)};--s:${v.s.toFixed(3)};z-index:${100 - Math.round(v.y / 4)}" aria-label="${u.esc(x.n || "Bạn")}"><span></span><em>${u.esc(A.short(x.n))}</em></button>`);
      ban.set(x.u, { e, o, a: x.a });
      hinh(e, x.a);
      san.append(e);
      const hien = () => { e.classList.add("ten"); clearTimeout(e._h); e._h = setTimeout(() => e.classList.remove("ten"), 2600); };
      e.onclick = () => { hien(); HS.dong(e.firstElementChild, [{ transform: "none" }, { transform: "translateY(-24px)" }, { transform: "none" }], 380); };
      const d = dau ? Math.min(900, tre++ * 45) : tre++ * 120;
      if (!HS.yen()) e.firstElementChild.animate([{ transform: "translateY(-320px) rotate(-10deg)", opacity: 0 }, { transform: "translateY(0) scale(1.12,.84)", opacity: 1, offset: 0.62 }, { transform: "translateY(-18px)", offset: 0.8 }, { transform: "none" }], { duration: 620, delay: d, easing: "cubic-bezier(.4,0,.7,1)", fill: "backwards" });
      if (!dau) setTimeout(() => (hien(), HS.am("vao")), d + 380);
    });
  };
  // Hình tĩnh của bạn: vẽ một lần ra canvas nhỏ cho nhẹ máy
  const hinh = (e, ma) => { const o = e.firstElementChild; L360.TH.canvas(ma || "", { co: 150, tt: "vui" }).then((c) => { const k = document.createElement("canvas"); k.width = c.width; k.height = c.height; k.getContext("2d").drawImage(c, 0, 0); o.replaceChildren(k); }).catch(() => (o.innerHTML = L360.TH.svg(ma || "", { khung: "than" }))); };
  HS.coBan = (l) => veBan(l);

  /* ---------- Biểu cảm: bay trên máy mình ngay, màn chiếu nhận rồi gửi tiếp tới máy các bạn ---------- */
  let emT = 0, emN = 0;
  const bay = (k, tenB, x, tre = 0) => {
    if (!A.EM[k] || emN > 36 || HS.yen()) return;
    emN++;
    const e = u.html(`<div class="bc-b" style="left:${x == null ? 8 + Math.random() * 84 : x}vw;--d:${((Math.random() - 0.5) * 90).toFixed(0)}px;--c:${(46 + Math.random() * 30).toFixed(0)}vh;animation-delay:${tre}ms">${A.EM[k]}${tenB ? `<span>${u.esc(tenB)}</span>` : ""}</div>`);
    HS.lopBay().append(e);
    setTimeout(() => (e.remove(), emN--), 3000 + tre);
  };
  // Chỉ hiện biểu cảm của bạn ở phòng chờ và màn kết quả để khỏi che câu hỏi. Gói tin: "dấu|loại~em~tên,…"
  HS.nhanEm = (v) => {
    if (!G.cfg().em || document.hidden || !/^(cho|kq)$/.test(HS.tenMan())) return;
    String(v).split("|")[1].split(",").forEach((x, i) => { const [k, id, t] = x.split("~"); if (id !== G.uid.slice(-6)) bay(k, t, null, i * 160); });
  };
  const ganBc = (Vao.ganBc = (r) => u.$$("[data-em]", r).forEach((b) => (b.onclick = () => {
    if (Date.now() - emT < 750) return;
    emT = Date.now();
    HS.am("bam");
    if (sCho && HS.tenMan() === "cho") sCho.doi({ wow: "ngac", cuoi: "vui" }[b.dataset.em] || "reo", { giu: 1000 });
    const z = b.getBoundingClientRect(), x = ((z.left + z.width / 2) / innerWidth) * 100;
    [0, 1, 2].forEach((i) => bay(b.dataset.em, "", Math.max(6, Math.min(94, x + (i - 1) * 5)), i * 110));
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
      HS.man("dem", `<div class="dem-o"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="88"/><circle class="v" cx="100" cy="100" r="88"/></svg><b aria-live="assertive"></b></div><p class="dem-m"><b>Mẹo</b><span>${u.rich(m[u.hash(G.ma + G.uid) % m.length])}</span></p><div class="dem-n" id="nv"></div>`, { che: "vua" });
      HS.song(u.$("#nv"), G.P.av, "chay");
      soCu = null;
    }
    if (n === soCu) return;
    soCu = n;
    const b = u.$(".dem-o b"), o = u.$(".dem-o");
    b.textContent = n || "Sẵn sàng";
    b.classList.toggle("chu", !n);
    o.classList.remove("chay");
    if (!n) return;
    void o.offsetWidth;
    o.classList.add("chay");
    HS.dong(b, [{ transform: "scale(1.7)", opacity: 0 }, { transform: "scale(1)", opacity: 1, offset: 0.3 }, { transform: "scale(.94)", opacity: 1 }], 900);
    HS.am("dem");
  };
})();
