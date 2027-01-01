/* 360° Arena – máy học sinh: thanh trên và màn câu hỏi, dùng chung cho nhịp độ, thầy cô dẫn, tinh thông, luyện lại câu sai.
   Bố cục: thanh trên 58 (hạng, điểm · thanh câu · mã, menu) · khung câu hỏi giữa màn · phiến đáp án một hàng ngang (điện thoại dọc: bốn hàng) · thanh đáy 64 (Tò He, quyền trợ giúp, nút Trả lời).
   Một câu đi qua các bước NGAY TRÊN MỘT MÀN, không dựng lại: đang hỏi → vừa chọn (các phiến khác biến mất) → dải đúng/sai trồi từ đáy; sai thì lời giải mở ra trong khoảng trống giữa các phiến → câu kế.
   Xem đúng sai xong máy tự sang câu, em không phải bấm: đúng chừng 1,3 giây, sai chừng 3 giây (vạch sáng ở mép dải chạy hết là sang). Chạm vào lời giải thì dừng lại để đọc.
   Không muốn chờ thì bấm một phím mũi tên bất kì (máy cảm ứng: chạm mũi tên ở góc dải) là sang câu ngay. Lúc đang làm, phím lên xuống để kéo tư liệu dài. */
(function () {
  const L360 = window.L360, u = L360.u, S = L360.store, A = L360.Arena, HS = L360.HS, G = HS.G;

  /* ================= Thanh trên ================= */
  const Dau = (HS.Dau = {});
  let kieu = "", diemCu = 0, chuoiCu = 0;
  const e = (s) => u.$(s, HS.lopDau);
  const o1 = (c, ic, an) => `<p class="d-o ${c}" ${an ? "hidden" : ""}>${HS.ic(ic)}<b></b></p>`;
  Dau.khu = () => (HS.KQ && HS.KQ.dangLuyen ? "luyen" : G.khu());
  Dau.dung = () => {
    const khu = Dau.khu(), biet = G.biet(), k = [khu, G.ma, G.tr, G.uid, G.P.av, biet, G.M.n, G.C.tm].join("|");
    if (kieu === k && HS.lopDau.firstElementChild) return;
    kieu = k;
    const nhip = khu === "nhip";
    HS.lopDau.className = `hs-dau d-${khu}`;
    HS.lopDau.innerHTML = `<div class="d-t">${khu === "luyen" ? `<button type="button" class="d-n" id="thoat" aria-label="Thôi luyện">${HS.ic("sai")}</button>` : `<img class="d-logo" src="assets/img/logo-arena.svg" alt="360° Arena">`}${nhip ? `${o1("d-hang", "cup", 1)}${biet ? o1("d-diem", "sao") : ""}${o1("d-chuoi", "lua", 1)}${o1("d-nhan", "x2", 1)}` : khu === "tinh" ? `<p class="d-o d-bac"><i></i><b></b></p>${o1("d-vung", "dung")}` : ""}</div>
      <div class="d-g">${khu === "thi" ? `<p class="d-ten">${u.esc(G.M.title)}</p><p class="d-lam"><b></b> câu</p>`
        : khu === "san" ? `<p class="d-ten">${u.esc(A.tenKhu(G.M))}</p>${HS.nhanDoi()}`
        : khu === "tinh" ? `<div class="d-cao" role="img"></div>` : `<div class="d-thanh" role="img"></div>`}</div>
      <div class="d-p">${khu === "thi" ? `<p class="d-o d-tg" hidden>${HS.ic("gio")}<b></b></p>` : ""}<p class="d-o d-ma" aria-label="Mã phòng">${HS.maPhong(G.ma)}</p><button type="button" class="d-n" id="menu" aria-label="Cài đặt" aria-haspopup="true">${HS.ic("menu")}</button>${HS.GS && HS.GS.toanMan() ? `<button type="button" class="d-n d-full" id="full" aria-label="Toàn màn hình">${HS.ic("phong")}</button>` : ""}</div>
      <i class="d-net" hidden><u></u></i>`;
    e("#menu").onclick = (ev) => HS.menu(ev.currentTarget);
    if (e("#full")) e("#full").onclick = () => HS.GS.doiFs();
    if (/thi|san|luyen/.test(khu)) return;
    diemCu = biet && nhip ? G.tong() : 0;
    chuoiCu = 0;
    if (e(".d-diem b")) e(".d-diem b").textContent = HS.so(diemCu);
    khu === "tinh" ? Dau.cao(false) : (Dau.thanh(false), Dau.hang());
  };
  // Thanh điểm tối đa: đoạn đã làm xếp theo thứ tự trả lời, rồi tới các câu còn trống, bề rộng theo điểm của câu (đúng như màn giáo viên)
  Dau.thanh = (dong = true) => {
    const t = e(".d-thanh");
    if (!t) return;
    // Đủ số ô như số câu: câu khảo sát, đám mây từ không tính điểm nên lấy bề rộng trung bình và màu trung tính
    const D = G.D(), biet = G.biet(), R = G.run(), th = A.thanh(R, D), td = {}, bay = G.bay(), ks = (i) => A.ks((G.Q[i] || {}).type);
    th.doan.forEach((d) => (td[d.i] = d));
    const rong = u.vals(G.Q).filter((q) => !A.ks(q.type)), tb = rong.length ? rong.reduce((s, q) => s + A.toiDa(q, G.M), 0) / rong.length : 1000, w = (i) => (!G.Q[i] || ks(i) ? tb : A.toiDa(G.Q[i], G.M));
    const lam = Object.keys(bay).filter((o) => o < A.L2).map(Number).sort((a, b) => bay[a].t - bay[b].t || a - b).map((i) => (ks(i) ? { i, p: 1, k: "n" } : biet && td[i] ? td[i] : { i, p: 1, k: "c" }));
    const co = new Set(lam.map((d) => d.i)), con = (G.dan() ? Array.from({ length: G.M.n }, (_, i) => i) : G.ord()).filter((i) => !co.has(i)), cu = u.$$("i[data-i]", t).length;
    t.innerHTML = lam.map((d, j) => `<i class="k-${d.k} ${dong && j >= cu ? "moi" : ""}" data-i="${d.i}" style="flex:${w(d.i)}"><u style="transform:scaleX(${/[dm]/.test(d.k) ? d.p.toFixed(3) : 1})"></u></i>`).join("") + con.map((i) => `<i style="flex:${w(i)}"></i>`).join("");
    t.classList.toggle("day", G.M.n > 24);
    t.setAttribute("aria-label", biet ? `Đúng ${R.ok}, chưa đúng ${R.wrong}, còn ${con.length} câu` : `Đã làm ${lam.length}, còn ${con.length} câu`);
    if (dong) u.$$("i.moi u", t).forEach((x) => HS.dong(x, [{ transform: "scaleX(0)" }, { transform: x.style.transform }], 380));
  };
  // Luyện lại câu sai: thanh chỉ cho biết đã xong mấy câu
  Dau.tien = (xong, n) => { const t = e(".d-thanh"); if (t) ((t.innerHTML = Array.from({ length: n }, (_, i) => `<i class="${i < xong ? "k-d" : ""}" style="flex:1">${i < xong ? "<u></u>" : ""}</i>`).join("")), t.setAttribute("aria-label", `Đã xong ${xong} trên ${n} câu`)); };
  // Giờ máy chủ vừa về, điểm lệch vài đơn vị thì thay số lặng lẽ
  Dau.chinh = () => { const b = e(".d-diem b"), d = b && G.khu() === "nhip" ? G.tong() : diemCu; if (b && d !== diemCu && !Dau.dangBay) ((b.textContent = HS.so(d)), (diemCu = d)); };
  // Điểm chạy lên, chuỗi đúng
  Dau.diem = (R) => {
    const b = e(".d-diem b"), d = G.tong(R);
    if (b && d !== diemCu) (HS.chaySo(b, diemCu, d), HS.dong(b.parentNode, [{ transform: "scale(1)" }, { transform: "scale(1.08)" }, { transform: "scale(1)" }], 320), HS.quet(b.parentNode, { t: 700 }));
    diemCu = d;
    const c = e(".d-chuoi"), n = R.streak || 0;
    if (c) {
      c.hidden = n < 2;
      u.$("b", c).textContent = n;
      c.setAttribute("aria-label", `Chuỗi ${n} câu đúng`);
      if (n > chuoiCu && n > 1) HS.dong(c, [{ transform: "scale(.7)" }, { transform: "scale(1.12)" }, { transform: "scale(1)" }], 360);
    }
    chuoiCu = n;
  };
  /* Tinh thông: lều → các đoạn, mỗi câu một ô, cuối mỗi đoạn là chốt (thanh chắn mở ra khi qua) → đỉnh có cờ. Đầu Tò He đi trên thanh.
     Ô xanh: đã vững; đỏ: chưa đúng, còn quay lại; vàng: đã sửa đúng, chờ hỏi lại (chỉ có ở phiên theo luật cũ). giu: số chốt được hiện là đã mở (giữ chốt đóng tới khoảnh khắc qua chốt) */
  const CHOT = `<svg viewBox="0 0 16 22" aria-hidden="true"><path d="M2.500 5v16M13.500 5v16"/><path class="g" d="M2.500 9.500h11M2.500 14.500h11"/></svg>`;
  Dau.cao = (dong = true, T = G.tinh(), giu) => {
    const d = e(".d-cao");
    if (!d) return;
    const ord = G.ord(), L = A.lichTinh(ord, T.kq, G.D()), tt = (i) => (T.cau[i] || {}).tt || 0, chot = giu != null ? giu : L.hang.length ? L.doan : L.tong;
    if (d.dataset.n !== ord.join()) {
      d.dataset.n = ord.join();
      d.innerHTML = `${HS.ic("trai2")}<div class="d-doan ${ord.length > 24 ? "day" : ""}">${A.doan(ord).map((x) => `<span style="flex:${x.length}">${x.map((i) => `<i data-i="${i}"></i>`).join("")}</span><b class="d-chot">${CHOT}</b>`).join("")}<span class="d-toi">${HS.dau(G.P.av, 30)}</span></div>${HS.ic("dinh")}`;
    }
    u.$$("i[data-i]", d).forEach((x) => (x.className = "t" + tt(x.dataset.i)));
    const cs = u.$$(".d-chot", d);
    cs.forEach((x, j) => x.classList.toggle("mo", j < chot));
    // Đầu Tò He: đang làm câu nào thì đứng trên ô ấy; hỏi lại ở chốt nào thì đứng ở chốt ấy; xong hết thì ở đỉnh
    const cu = L.hang[0], hop = u.$(".d-doan", d), moc = cu == null ? null : tt(cu) < 2 ? u.$(`[data-i="${cu}"]`, d) : cs[Math.min(L.doan, cs.length - 1)], t = u.$(".d-toi", d);
    t.style.transitionDuration = dong && !HS.yen() ? "" : "0s";
    t.style.left = moc ? `${(((moc.offsetLeft + moc.offsetWidth / 2) / (hop.offsetWidth || 1)) * 100).toFixed(2)}%` : "calc(100% + 22px)";
    // Bậc khoa bảng em đang đứng, cùng cách chia với màn chiếu
    const bc = e(".d-bac"), kb = A.bac(T);
    if (bc && bc.dataset.b !== String(kb)) { const len = bc.dataset.b && Number(bc.dataset.b) > kb; bc.dataset.b = kb; bc.title = A.BAC[kb].ten; bc.innerHTML = `${A.bacIc(kb)}<b>${A.BAC[kb].ten}</b>`; if (len && dong) (HS.dong(bc, [{ transform: "scale(.7)" }, { transform: "scale(1.14)" }, { transform: "scale(1)" }], 460), HS.quet(bc, { t: 800 })); }
    if (e(".d-vung b")) e(".d-vung b").textContent = A.chang(G.M) && L.hang.length ? `Chặng ${Math.min(chot, L.tong - 1) + 1}/${L.tong}` : `${T.vung}/${T.tong} câu vững`;
    d.setAttribute("aria-label", `Đã vững ${T.vung} trên ${T.tong} câu, qua ${L.doan} trên ${L.tong} chặng`);
  };
  window.addEventListener("resize", () => HS.lopDau && !HS.lopDau.hidden && e(".d-cao") && G.M && Dau.cao(false));
  // Thầy cô bật nhân điểm cho cả lớp: ô đếm giây cạnh ô điểm. b: { k: hệ số, t, d } hoặc null
  Dau.nhan = (b) => {
    const o = e(".d-nhan");
    if (!o) return;
    const mo = !!b && HS.tenMan() === "hoi";
    if (mo && o.hidden) HS.dong(o, [{ transform: "scale(.6)" }, { transform: "scale(1.12)" }, { transform: "scale(1)" }], 360);
    o.hidden = !mo;
    if (!mo) return;
    const s = Math.max(0, Math.ceil((b.t + b.d * 1000 - S.now()) / 1000));
    u.$("b", o).textContent = `×${String(b.k).replace(".", ",")} điểm · ${s} giây`;
    o.setAttribute("aria-label", `Cả lớp nhân ${b.k} điểm, còn ${s} giây`);
  };
  // Hạng của em (chỉ khi thầy cô bật bảng xếp hạng): tính theo bản mới nhất máy em có. Trả về số bạn vừa vượt
  let hangCu = 0;
  Dau.hang = () => {
    const h = e(".d-hang"), c = G.cfg(), l = u.vals(G.LB || {}).filter((x) => x && x.u);
    if (!h || c.lb === false || G.nha() || G.dan() || !G.biet() || l.length < 3) return 0;
    const em = G.tong(), v = 1 + l.filter((x) => x.u !== G.uid && Number(x.s) > em).length, len = hangCu ? hangCu - v : 0;
    h.hidden = false;
    u.$("b", h).textContent = `Hạng ${v}`;
    if (len > 0) (HS.dong(h, [{ transform: "translateY(6px)", opacity: 0.3 }, { transform: "none", opacity: 1 }], 300), HS.quet(h, { t: 700 }));
    hangCu = v;
    return len;
  };
  Dau.oDiem = () => (e(".d-diem") || e(".d-vung") || HS.lopDau).getBoundingClientRect();
  // Đồng hồ: một nét sáng mảnh chạy lùi ngay dưới thanh trên; số giây nằm cạnh số câu trên khung câu hỏi. Phòng Thi hiện phút giây ở thanh trên
  Dau.gio = (con, lim) => {
    const n = e(".d-net"), tg = e(".d-tg"), c = Math.max(0, con), so = tg ? null : u.$(".de-gio", HS.manEl() || document.body), gap = lim > 0 && c <= 5;
    if (tg) { tg.hidden = !lim; u.$("b", tg).textContent = lim ? HS.phut(Math.ceil(c)) : ""; tg.classList.toggle("gap", lim > 0 && c <= 60); }
    if (n) { n.hidden = !lim; if (lim) n.firstElementChild.style.transform = `scaleX(${Math.min(1, c / lim).toFixed(4)})`; n.classList.toggle("gap", gap); }
    if (so) { so.hidden = !lim; const t = lim >= 100 ? HS.phut(Math.ceil(c)) : String(Math.ceil(c)); const b = u.$("b", so); if (b.textContent !== t) b.textContent = t; so.classList.toggle("gap", gap); }
  };

  /* ---------- Menu cài đặt: mở từ thanh trên và phòng chờ ---------- */
  const NUT = [["hieu", "trong", "Tiếng động"], ["nhac", "nhac", "Nhạc"], ["doc", "doc", "Tự đọc to câu hỏi"], ["chu", "chu", "Chữ to"]];
  HS.caiDat = { // đọc, đặt từng lựa chọn, nhớ theo máy
    lay: (k) => (k === "hieu" || k === "nhac" ? !(L360.AN && L360.AN.dangTat(k)) : k === "doc" ? HS.nho("l360:ar-doc") === "1" : document.documentElement.classList.contains("chu-to")),
    dat: (k, on) => { if (k === "hieu" || k === "nhac") L360.AN && L360.AN.tat(!on, k); else if (k === "doc") (HS.nho("l360:ar-doc", on ? "1" : "0"), HS.Cau.docLai && HS.Cau.docLai(on)); else (document.documentElement.classList.toggle("chu-to", on), HS.nho("l360:ar-chu", on ? "1" : "0"), window.dispatchEvent(new Event("resize"))); HS.am("bam"); },
    // Thầy cô tắt nhạc cho cả lớp thì mục Nhạc nói rõ điều đó, không để em bấm mãi mà không nghe gì
    html: (ds) => NUT.filter((x) => ds.includes(x[0]) && (x[0] !== "doc" || window.speechSynthesis) && !(x[0] === "nhac" && G.M && (G.khu() === "thi" || G.cfg().calm))).map(([k, ic, t]) => { const cam = k === "nhac" && G.M && HS.coNhac && !HS.coNhac(); return `<button type="button" class="ct" role="switch" data-ct-k="${k}" data-im="1" aria-checked="${!cam && HS.caiDat.lay(k)}" ${cam ? "disabled" : ""}>${HS.ic(ic)}<span>${t}${cam ? "<small>Thầy cô đang tắt</small>" : ""}</span><i></i></button>`; }).join(""),
    gan: (r) => u.$$("[data-ct-k]", r).forEach((b) => (b.onclick = () => {
      // Máy vừa được chạm lần đầu, nhạc đang bật mà chưa kêu: cú chạm này là để nghe, không phải để tắt
      const k = b.dataset.ctK, on = b.getAttribute("aria-checked") !== "true" || (k === "nhac" && L360.AN && L360.AN.dangPhat() && L360.AN.vuaMo());
      HS.caiDat.dat(k, on);
      b.setAttribute("aria-checked", on);
      if (k === "nhac" && on && HS.nhac) HS.nhac();
      if (k === "nhac" && on && HS.iOS && !navigator.audioSession) u.toast("Chưa nghe thấy thì em gạt nút im lặng ở cạnh máy và tăng âm lượng nhé.", "", 5000);
    }))
  };
  HS.menu = (nut) => {
    const co = u.$(".menu-n");
    if (co) return co.tat();
    const ds = G.P && G.M && HS.tenMan() === "hoi" && Dau.khu() === "nhip", n = u.html(`<div class="menu-n"><div class="menu" role="menu">${HS.caiDat.html(["hieu", "nhac", "doc", "chu"])}${ds ? `<button type="button" class="ct" data-ds>${HS.ic("luoi")}<span>Các câu trong bài</span>${HS.ic("phai")}</button>` : ""}</div></div>`), r = nut.getBoundingClientRect();
    n.firstElementChild.style.cssText = `top:${Math.round(r.bottom + 10)}px;right:${Math.round(Math.max(8, innerWidth - r.right))}px`;
    const phim = (x) => x.key === "Escape" && (x.stopPropagation(), n.tat());
    n.tat = () => { document.removeEventListener("keydown", phim, true); nut.setAttribute("aria-expanded", "false"); HS.goc.removeAttribute("aria-hidden"); HS.goc.classList.remove("mo-menu"); n.remove(); nut.isConnected && nut.focus({ preventScroll: true }); };
    n.onclick = (x) => x.target === n && n.tat();
    document.addEventListener("keydown", phim, true);
    document.body.append(n);
    HS.goc.setAttribute("aria-hidden", "true");
    HS.goc.classList.add("mo-menu");
    nut.setAttribute("aria-expanded", "true");
    HS.caiDat.gan(n);
    if (u.$("[data-ds]", n)) u.$("[data-ds]", n).onclick = () => (n.tat(), HS.Lam.ds());
    u.$("button", n).focus({ preventScroll: true });
  };
  HS.maPhong = (ma) => String(ma || "").replace(/^(\d{3})(\d{3})$/, "$1 $2");

  /* ================= Màn câu hỏi ================= */
  const Hoi = (HS.Hoi = {});
  let H = null, clk = 0, tuTiep = 0;
  Hoi.dang = () => (H && H.goc.isConnected ? H : null);
  Hoi.khoa = () => (Hoi.dang() ? H.khoaMan : "");
  const CHAM = 180, DOC = 400; // mili giây: câu vừa hiện chưa nhận chạm; phản hồi vừa hiện chưa cho sang câu
  Hoi.TU = 1300; // trả lời đúng thì tự sang câu sau chừng này
  Hoi.SAI = 3000; // chưa đúng thì để em xem đáp án chừng này rồi tự sang câu
  const LAU = 2200; // gửi quá chừng này chưa xong thì không bắt em đứng chờ nữa
  const DUNG = ["Đúng rồi", "Chính xác", "Chuẩn luôn", "Quá đúng"];
  Hoi.DUNG = DUNG;
  /* o: { khoaMan, i: câu, o: ô ghi (để cất bản nháp), dem: "3 / 20", nhan: nhãn góc phải ("Lần 2"), ord, v, guiNgay: câu trả lời cất từ lần trước cần gửi ngay, lim, t0, khoaGio (hết giờ là khoá),
         tra(v) → Promise<{r}|null>, xong(kq, v), quaCau: máy chủ trả lời chậm thì sang câu khác ngay, xongTre(kq, v): kết quả về khi em đã sang câu khác, boQua(), vp, cho: chữ khi đã gửi và đang chờ, bo, lai, cls } */
  Hoi.mo = (o) => {
    clearInterval(clk);
    clearTimeout(tuTiep);
    const q = G.Q[o.i], ngay = HS.Cau.ngay(q);
    const goc = HS.man(`hoi play ${o.cls || ""}`, `<div class="h-cuon"><div class="h-de"><article class="de ac-qbox"></article></div><div class="tl ac-tl"></div></div>${o.nhan ? `<p class="h-nhan">${o.nhan}</p>` : ""}
      <footer class="h-duoi"><div class="nv"><div class="nv-h"></div></div><b class="nv-ten">${u.esc(G.ten())}</b><div class="nv-b"></div><div class="dk ac-dock"></div></footer><div class="dai" role="status"></div>`, { che: "mo", dau: true });
    const tl = u.$(".tl", goc), nvb = u.$(".nv-b", goc), dk = u.$(".h-duoi .dk", goc), dai = u.$(".dai", goc);
    const me = (H = { goc, khoaMan: o.khoaMan, i: o.i, q, o, buoc: "hoi", tl, luc: performance.now() });
    // Câu vừa hiện thì chưa nhận chạm ngay: cú chạm thừa của câu trước không được rơi vào phương án của câu này
    tl.style.pointerEvents = "none";
    setTimeout(() => (tl.style.pointerEvents = ""), CHAM);
    const v0 = o.guiNgay != null ? o.guiNgay : o.v != null && o.v !== "" ? o.v : o.o != null ? G.nhap(o.o) : null;
    H.nv = HS.song(u.$(".nv-h", goc), G.P.av, o.lai != null ? "nghi" : "thuong", { khung: "ban" });
    HS.tanSang(); // pháo giấy của câu trước tan ngay, không bay lên phiến câu này
    const cau = (H.cau = HS.Cau.dung(goc, q, { ord: o.ord, v: v0, so: o.dem, gui: () => u.$("#send", dk) && !u.$("#send", dk).disabled && gui(cau.v()), doi: (v, luon) => { if (luon) return void gui(v); const s = u.$("#send", dk); if (s) s.disabled = !cau.du(); o.o != null && G.luuNhap(o.o, v); } }));
    HS.don(() => cau.huy());
    if (o.bo && o.bo.length) cau.bo(o.bo);
    if (o.lai != null) cau.lai(o.lai);
    // Thanh việc: Trả lời (dạng phải gửi), Để sau
    const veDk = () => {
      dk.innerHTML = H.buoc === "hoi" ? `${o.boQua ? HS.nut("nx", "Để sau", "phu") : ""}${ngay ? "" : HS.nut("send", "Trả lời", "chinh", "", cau.du() ? "" : "disabled")}` : "";
      if (u.$("#nx", dk)) u.$("#nx", dk).onclick = o.boQua;
      if (u.$("#send", dk)) u.$("#send", dk).onclick = () => gui(cau.v());
    };
    // Chữ nhỏ giữa thanh đáy (quyền trợ giúp, bạn thả dây) và dải màu trồi lên thay thanh đáy
    H.tin = (html) => { nvb.innerHTML = html || ""; };
    H.dai = (loai, html) => {
      const cu = goc.classList.contains("co-dai");
      goc.classList.toggle("co-dai", !!loai);
      dai.className = `dai ${loai ? "dai-" + loai : ""}`;
      dai.innerHTML = html || "";
      if (loai && !cu) HS.dong(dai, [{ transform: "translateY(100%)" }, { transform: "none" }], 200);
    };
    veDk();
    if (o.vp) veVp();
    if (!ngay && !("ontouchstart" in window)) cau.tro();

    async function gui(v) {
      if (H !== me || H.buoc !== "hoi") return;
      H.buoc = "gui";
      clearInterval(clk);
      cau.khoa(true);
      goc.classList.add("da-khoa");
      const s = u.$("#send", dk), cham = setTimeout(choLau, LAU);
      if (s) s.classList.add("dang");
      const kq = await o.tra(v);
      clearTimeout(cham);
      if (kq && o.o != null) G.luuNhap(o.o, null);
      if (!goc.isConnected || H !== me) return void (kq && me.daQua && o.xongTre && o.xongTre(kq, v));
      if (me.choLau) H.dai("");
      if (!kq) { H.buoc = "hoi"; goc.classList.remove("da-khoa"); cau.khoa(false); veDk(); return dongHo(); } // chưa gửi được: mở lại cho em bấm lại
      H.kq = kq;
      if (o.xong) o.xong(kq, v);
    }
    H.gui = gui;
    /* Máy chủ trả lời chậm. Còn câu khác thì sang luôn, kết quả câu này báo sau; không còn thì hiện "Đang gửi".
       Chỉ nói mất mạng khi đã thử và máy chủ thật sự không trả lời, vì nhiều lúc mạng vẫn tốt mà chỉ một lệnh bị kẹt. */
    async function choLau() {
      const dang = () => H === me && H.buoc === "gui";
      if (!dang() || G.M.status === "pause" || G.C.lock) return;
      const qua = o.quaCau && o.quaCau();
      if (qua) return (me.daQua = 1), void qua(cau.v());
      me.choLau = 1;
      H.dai("cho", `<p class="dai-c"><b>Đang gửi câu trả lời</b><small>Em đợi một chút nhé.</small></p>`);
      for (; dang(); await HS.nghi(3000)) {
        const co = await S.thu();
        if (dang() && !co) H.dai("cho", `<p class="dai-c"><b>Máy em đang mất mạng</b><small>Câu trả lời đã được giữ, có mạng là tự gửi.</small></p>`);
      }
    }

    /* ----- Đồng hồ ----- */
    function dongHo() {
      clearInterval(clk);
      Dau.gio(0, 0);
      const lim = o.lim && o.lim();
      if (!lim) return;
      let het = false;
      const f = () => {
        if (!goc.isConnected || H !== me || H.buoc !== "hoi") return clearInterval(clk);
        const L = o.lim(), con = L - (S.now() - o.t0()) / 1000;
        Dau.gio(con, L);
        if (con > 0) het = false;
        else if (!het) {
          het = true;
          if (o.khoaGio) (clearInterval(clk), gui(cau.tam())); // hết giờ thì nộp phần em đã làm được
          else HS.bao("gio", `${HS.ic("gio")}<span>Hết giờ tính điểm nhanh. Em vẫn trả lời được, điểm thấp hơn.</span>`, { ms: 4000 });
        }
      };
      f();
      clk = setInterval(f, 100);
    }
    if (o.cho != null) Hoi.cho(o.cho);
    else if (o.guiNgay != null) gui(o.guiNgay);
    else dongHo();

    /* ----- Quyền trợ giúp ----- */
    function veVp() {
      const co = G.vpKho(), dang = G.vp()[o.i], P = A.pwSet(G.M), ks = [...new Set(co)];
      const ten = { x2: "x2", bang: "bang", khien: "khien", lua: "cong300" };
      if (dang) return H.tin(`<p class="vp-d vp-${dang}">${HS.ic(ten[dang])}<span>${P[dang][0]}</span></p>`);
      if (!ks.length) return H.tin(`<p class="vp-c">Đúng thêm ${G.vpThieu()} câu để có quyền trợ giúp</p>`);
      H.tin(`<div class="vp" role="group" aria-label="Quyền trợ giúp">${ks.map((k) => { const n = co.filter((x) => x === k).length, d = G.vpDung(k, o.i); return `<button type="button" class="vp-n vp-${k}" data-pw="${k}" ${d ? "" : "disabled"} aria-label="${u.esc(`${P[k][0]}. ${d ? P[k][1] : "Câu này chưa dùng được"}${n > 1 ? `. Em có ${n}` : ""}`)}" title="${u.esc(`${P[k][0]}: ${P[k][1]}`)}">${HS.ic(ten[k])}${n > 1 ? `<em>${n}</em>` : ""}</button>`; }).join("")}</div>`);
      u.$$("[data-pw]", nvb).forEach((b) => (b.onclick = async () => {
        if (H !== me || H.buoc !== "hoi") return;
        u.$$("[data-pw]", nvb).forEach((x) => (x.disabled = true));
        HS.am("nhan");
        const r = b.getBoundingClientRect(), s = HS.sang();
        s && s.vong(r.left + r.width / 2, r.top + r.height / 2, { co: 190, t: 520 });
        if (await G.vpGhi(o.i, b.dataset.pw)) (H.nv.doi("vui", { giu: 900 }), cau.bo(G.vpBo(o.i)));
        else u.toast("Chưa dùng được quyền trợ giúp này.", "", 2200);
        veVp();
      }));
    }
    HS.am("mo");
    return H;
  };
  // Đã gửi, đang chờ thầy cô công bố
  Hoi.cho = (chu) => {
    if (!Hoi.dang()) return;
    H.buoc = "cho";
    clearInterval(clk);
    Dau.gio(0, 0);
    H.cau.khoa(true);
    H.goc.classList.add("da-khoa");
    H.nv.doi("nghi");
    H.dai("cho", `<p class="dai-c"><b>Đã gửi</b><small>${chu}</small></p>`);
  };

  /* Khoảng trống lớn nhất trong lưới phiến khi các phiến thừa đã biến mất: [cột đầu, cột cuối, hàng đầu, hàng cuối], tính từ 1; null nếu không còn ô nào.
     cot: số cột, n: số phiến, giu: vị trí những phiến còn lại. Bằng nhau thì lấy chỗ gần giữa màn hơn */
  Hoi.oTrong = (cot, n, giu) => {
    const hang = Math.ceil(n / cot);
    let tot = null, diem = 0;
    for (let h0 = 0; h0 < hang; h0++) for (let h1 = h0; h1 < hang; h1++) for (let c0 = 0; c0 < cot; c0++) for (let c1 = c0; c1 < cot; c1++) {
      let ok = true;
      for (let h = h0; h <= h1 && ok; h++) for (let c = c0; c <= c1; c++) if (giu.includes(h * cot + c)) { ok = false; break; }
      if (!ok) continue;
      const d = (h1 - h0 + 1) * (c1 - c0 + 1) * 10 - Math.abs((c0 + c1) / 2 - (cot - 1) / 2);
      if (!tot || d > diem) ((tot = [c0 + 1, c1 + 1, h0 + 1, h1 + 1]), (diem = d));
    }
    return tot;
  };

  /* Phản hồi. x: { r (0…1 | null), lo (được lộ đáp án), dau: tiêu đề, phu, diem (điểm câu này), ve: 'ok' | 'mid' | 'no' | 'cho', lon (ăn mừng lớn), qua: quyền trợ giúp mới,
     tu: số mili giây tự sang câu, nut: chữ nút khi em dừng lại đọc lời giải, tiep(): sang câu, cap(): cập nhật điểm trên thanh, im: khỏi phát tiếng (đang mở lại màn) } */
  Hoi.phanHoi = (x) => {
    if (!Hoi.dang()) return;
    const me = H, { goc, tl, cau, i, q } = H, k = G.K[i] || {}, dai = u.$(".dai", goc);
    H.buoc = "xong";
    H.phLuc = performance.now();
    clearInterval(clk);
    Dau.gio(0, 0);
    goc.classList.add("fb", "fb-" + x.ve, "da-khoa");
    cau.cham({ k: k.k, es: x.lo && G.cfg().exp !== false ? k.es : null, r: x.r, lo: x.lo });
    const lg = x.lg !== undefined ? x.lg : x.lo && G.cfg().exp !== false ? HS.Cau.loiGiai(k.e) : "";
    const phien = u.$(".pa.ok.on", tl) || u.$(".pa.on", tl), moc = phien || tl, rm = moc.getBoundingClientRect(), rn = u.$(".nv", goc).getBoundingClientRect(), cap = x.cap || (() => {});
    // Dải đúng/sai ở đáy
    const nut = (x.tiep && lg && x.ve === "ok" ? HS.nut("giu", "Lời giải", "phu", "tin") : "") + (x.tiep ? `<button type="button" class="dai-p" id="sang" data-im="1" aria-label="Sang câu tiếp ngay"><span>Phím mũi tên để đi tiếp</span><i>${HS.ic("tiep")}</i></button>` : "");
    // Dọc và ngang ghi điểm ở hai chỗ khác nhau; viết sẵn cả hai, CSS chọn theo chiều màn nên xoay máy vẫn đúng chỗ
    const eN = x.diem && !phien, eD = x.diem && x.ve === "ok", sD = x.diem && x.ve !== "ok", them = x.qua ? `Thêm quyền ${x.qua}` : [x.phu && x.choChu ? x.phu.replace(/\.$/, "") : x.phu, x.choChu].filter(Boolean).join(" · ");
    H.dai(x.ve === "ok" ? "dung" : x.ve === "no" ? "sai" : x.ve === "mid" ? "nua" : "cho", `<p class="dai-c"><b>${x.ve === "cho" ? "" : HS.ic(x.ve === "no" ? "sai" : "dung")}<span>${x.dau}</span>${eN || eD ? `<em class="${eN && eD ? "" : eN ? "chi-ngang" : "chi-doc"}">+${HS.so(x.diem)}</em>` : ""}</b>${sD ? `<small class="chi-doc">+${HS.so(x.diem)} điểm</small>` : ""}${them ? `<small class="${sD ? "chi-ngang" : ""}">${them}</small>` : ""}</p><div class="dk">${nut || ""}</div>`);
    // Điểm nổi trên phiến rồi đốm sáng bay về ô điểm
    if (x.diem && phien && !HS.doc()) phien.insertAdjacentHTML("beforeend", `<i class="cong" data-de-duoc>+${HS.so(x.diem)}</i>`);
    if (x.im) cap();
    else if (x.ve === "ok") {
      HS.am(x.lon ? "chuoi" : "dung", { bac: x.lon ? 6 : 2 });
      const s = HS.sang();
      s && s.no(rm.left + rm.width / 2, rm.top + rm.height / 2, { mau: "#B9FF9A", co: Math.max(rm.width, rm.height) * 1.5, t: 620, manh: 0.7 });
      if (phien) HS.quet(phien, { t: 640, manh: 0.6 });
      HS.no(rn.left + rn.width * (HS.doc() ? 0.4 : 0.6), rn.top + rn.height * (HS.doc() ? 0.1 : 0.45), HS.doc() ? (x.lon ? 40 : 26) : x.lon ? 80 : 46, HS.doc() ? { goc: -90, xoe: 20, manh: 0.55 } : { goc: -48, xoe: 40, manh: x.lon ? 0.55 : 0.4 }); // phụt thấp dọc theo dải, không che chữ trên phiến; màn dọc thì phụt thẳng lên vì chữ đứng sát bên
      x.diem ? setTimeout(() => (goc.isConnected ? HS.bay(rm, Dau.oDiem(), () => { cap(); HS.am("cong"); }) : cap()), 240) : cap();
    } else {
      if (x.ve === "no") (HS.am("sai"), HS.dong(moc, [{ transform: "none" }, { transform: "translateX(-7px)" }, { transform: "translateX(6px)" }, { transform: "translateX(-3px)" }, { transform: "none" }], 260, { easing: "linear" }), navigator.vibrate && navigator.vibrate(30));
      else HS.am("bam");
      cap();
    }
    H.nv.doi(x.ve === "ok" ? (x.lon ? "reo" : "vui") : x.ve === "no" ? "buon" : x.ve === "mid" ? "ngac" : "thuong");
    if (x.ve === "no") setTimeout(() => H === me && goc.isConnected && H.nv.doi("nghi"), 1700);

    /* Lời giải nằm trong khoảng trống vừa mở ra giữa các phiến. Điện thoại dọc: các phiến thừa thu lại, lời giải nằm ngay dưới.
       Dạng không có phiến (đúng/sai, ghép, xếp…): lời giải đứng cạnh phần trả lời, điện thoại thì nằm dưới. */
    const co = (el) => { for (const c of [26, 24, 22, 20, 18]) { el.style.fontSize = c + "px"; if (el.scrollHeight <= el.clientHeight + 1) break; } }; // chữ to nhất còn vừa khung
    const moLg = () => {
      if (!lg || !goc.isConnected || u.$(".lg", goc)) return;
      const el = u.html(lg), hop = u.$(".pas", tl), pas = u.$$(".pa", tl), giu = pas.filter((b) => b.matches(".ok,.no,.nua"));
      const dat = () => {
        if (hop && HS.doc()) (pas.forEach((b) => giu.includes(b) || (b.hidden = true)), hop.classList.add("gon"), hop.append(el), cau.vua());
        else if (hop) {
          const cot = getComputedStyle(hop).gridTemplateColumns.split(" ").length, t = Hoi.oTrong(cot, pas.length, giu.map((b) => pas.indexOf(b)));
          pas.forEach((b, p) => ((b.style.gridColumn = (p % cot) + 1), (b.style.gridRow = Math.floor(p / cot) + 1))); // ghim chỗ từng phiến: lưới không xếp lại, phiến giữ nguyên chiều cao
          if (t) ((el.style.gridColumn = `${t[0]}/${t[1] + 1}`), (el.style.gridRow = `${t[2]}/${t[3] + 1}`), hop.append(el), co(el));
          else (u.$(".de", goc).append(el), cau.vua()); // mọi phiến đều còn: lời giải nối vào khung câu hỏi
        } else (tl.classList.add("co-lg"), tl.append(el), cau.vua(), HS.doc() || co(el));
      };
      hop && HS.doc() ? HS.truot(giu, dat, 260) : dat();
      HS.dong(el, [{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }], 260);
      const cu = u.$(".h-cuon", goc);
      if (HS.doc()) setTimeout(() => el.isConnected && cu.scrollHeight > cu.clientHeight + 4 && cu.scrollTo({ top: cu.scrollHeight, behavior: HS.yen() ? "auto" : "smooth" }), 320);
      // Xoay màn hay đổi cỡ cửa sổ lúc đang xem lời giải: gỡ ra, đo lại rồi đặt theo chiều mới
      let hr = 0;
      const thao = () => { el.remove(); el.removeAttribute("style"); tl.classList.remove("co-lg"); hop && hop.classList.remove("gon"); pas.forEach((b) => ((b.hidden = false), (b.style.gridColumn = b.style.gridRow = ""))); };
      const lai = () => (clearTimeout(hr), (hr = setTimeout(() => el.isConnected && H === me && (thao(), cau.vua(true), dat()), 140)));
      window.addEventListener("resize", lai);
      HS.don(() => (window.removeEventListener("resize", lai), clearTimeout(hr)));
    };
    const cho = /^(ghep|sapxep|phanloai)$/.test(q.type) && x.lo && x.r < 1 ? 1500 : 340;
    if (lg && x.ve !== "ok") x.im ? moLg() : setTimeout(moLg, HS.yen() ? 0 : cho);
    if (!x.tiep) return;
    const di = () => { if (!goc.isConnected || H !== me || me.daDi) return; clearTimeout(tuTiep); me.daDi = 1; x.tiep(); };
    H.di = () => performance.now() - me.phLuc >= DOC - 20 && di();
    H.sang = di; // phím mũi tên: không dùng để trả lời nên không sợ bấm đúp, sang ngay
    u.$("#sang", dai).onclick = H.di;
    // Em muốn đọc kĩ lời giải: máy đứng lại, đọc xong bấm đi tiếp
    const giu = () => {
      if (me.daDi || me.giu || H !== me) return;
      me.giu = 1;
      clearTimeout(tuTiep);
      dai.classList.remove("chay");
      u.$(".dk", dai).innerHTML = HS.nut("next", x.nut || "Câu tiếp", "chinh", ">tiep");
      moLg();
      const b = u.$("#next", dai);
      b.onclick = H.di;
      b.focus({ preventScroll: true });
    };
    if (u.$("#giu", dai)) u.$("#giu", dai).onclick = giu;
    if (lg) tl.addEventListener("click", (v) => v.target.closest(".lg") && giu());
    clearTimeout(tuTiep);
    const tu = Math.max(x.tu || 0, x.ve === "no" || x.ve === "mid" ? Hoi.SAI : 0) || Hoi.TU;
    if (tu >= 2000) ((dai.style.getPropertyValue("--tu") !== `${tu}ms` && dai.style.setProperty("--tu", `${tu}ms`)), dai.classList.add("chay"));
    tuTiep = setTimeout(di, tu);
  };
  // Thêm vào dòng chữ nhỏ trên dải đúng/sai (vừa vượt mấy bạn)
  Hoi.phu = (chu) => { const c = Hoi.dang() && u.$(".dai-c", H.goc); if (!c) return; let s = u.$$("small", c).find((e) => getComputedStyle(e).display !== "none"); if (!s) c.append((s = document.createElement("small"))); s.textContent = s.textContent && !HS.doc() ? `${s.textContent} · ${chu}` : chu[0].toUpperCase() + chu.slice(1); HS.dong(s, [{ opacity: 0.2 }, { opacity: 1 }], 220); };
  // Màn chuyển tiếp ngắn (sắp làm lại câu sai, qua chặng): chạm, Enter, phím cách hay mũi tên đều đi luôn
  HS.diLuon = (r, di) => {
    const phim = (e) => { if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || !r.isConnected || u.$(".hop-n,.menu-n,.che-gs,.che-nghi") || !/^(Enter| |Arrow(Up|Down|Left|Right))$/.test(e.key)) return; e.preventDefault(); di(); };
    r.onclick = di;
    document.addEventListener("keydown", phim);
    HS.don(() => document.removeEventListener("keydown", phim));
  };
  Hoi.dungTu = () => clearTimeout(tuTiep);
  Hoi.thoi = () => { clearInterval(clk); clearTimeout(tuTiep); H = null; };

  /* ---------- Bàn phím: 1–6 hoặc A–F chọn phương án, Enter gửi hoặc sang câu, mũi tên sang câu ngay ----------
     Phím cách luôn bấm nút đang chọn. Enter trên một phương án: em vừa chọn bằng chuột thì là Trả lời; em đi bằng phím Tab thì là chọn phương án đó. */
  let tab = false;
  document.addEventListener("keydown", (ev) => ev.key === "Tab" && (tab = true), true);
  document.addEventListener("pointerdown", () => (tab = false), true);
  /* Mũi tên: đã hiện đúng sai thì phím nào cũng sang câu tiếp ngay; em đang dừng đọc lời giải dài thì lên xuống để kéo lời giải.
     Giữ phím từ câu trước sang thì không tính là một lần bấm mới. Đang làm thì để yên: lên xuống kéo tư liệu, js/hs/cau.js lo. */
  const muiTen = (ev, huong) => {
    if (H.buoc !== "xong" || !H.sang) return;
    ev.preventDefault();
    const lg = H.giu && /Up|Down/.test(huong) && u.$$(".lg", H.goc).find((e) => e.scrollHeight > e.clientHeight + 4);
    if (lg) lg.scrollBy({ top: huong === "Up" ? -70 : 70, behavior: ev.repeat || HS.yen() ? "auto" : "smooth" });
    else if (!ev.repeat) H.sang();
  };
  document.addEventListener("keydown", (ev) => {
    if (ev.defaultPrevented || ev.ctrlKey || ev.metaKey || ev.altKey || ev.isComposing || !Hoi.dang() || u.$(".hop-n,.anh-n,.td,.che-gs,.che-nghi,.menu-n")) return;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName)) return;
    const mt = /^Arrow(Up|Down|Left|Right)$/.exec(ev.key);
    if (mt) return muiTen(ev, mt[1]);
    if (ev.repeat) return;
    const so = /^(?:Digit|Numpad)([1-6])$/.exec(ev.code || "") || /^([1-6])$/.exec(ev.key), n = so && !ev.shiftKey ? so[1] - 1 : /^[a-f]$/i.test(ev.key) ? "abcdef".indexOf(ev.key.toLowerCase()) : -1;
    if (performance.now() - H.luc < CHAM) return void ev.preventDefault();
    if (n >= 0) return H.buoc === "hoi" ? (ev.preventDefault(), void H.cau.so(n)) : undefined;
    if (ev.key === "Enter" || (ev.key === " " && ev.target.tagName !== "BUTTON")) {
      if (ev.target.tagName === "BUTTON" && ev.target.closest(".tl") && ((tab && H.q.type !== "sapxep") || !H.cau.du())) return;
      if (H.buoc === "xong" && H.di) return ev.preventDefault(), void H.di();
      const b = u.$("#send", H.goc);
      if (b && !b.disabled) (ev.preventDefault(), b.click());
    }
  });
})();
