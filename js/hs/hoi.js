/* 360° Arena – máy học sinh: thanh đầu và màn câu hỏi, dùng chung cho nhịp độ, thầy cô dẫn, tinh thông.
   Một câu đi qua các bước NGAY TRÊN MỘT MÀN, không dựng lại: đang hỏi → đã khoá, chờ chấm → phản hồi (thu gọn phương án thừa, mở lời giải) → câu kế. */
(function () {
  const L360 = window.L360, u = L360.u, S = L360.store, A = L360.Arena, HS = L360.HS, G = HS.G;

  /* ================= Thanh đầu ================= */
  const Dau = (HS.Dau = {});
  let kieu = "", diemCu = 0, chuoiCu = 0;
  const e = (s) => u.$(s, HS.lopDau);
  const VONG = 2 * Math.PI * 17;
  Dau.dung = () => {
    const khu = G.khu(), biet = G.biet(), k = [khu, G.ma, G.tr, G.uid, G.P.av, biet, G.M.n, G.C.tm].join("|");
    if (kieu === k && HS.lopDau.firstElementChild) return;
    kieu = k;
    HS.lopDau.className = `hs-dau d-${khu}`;
    const doi = khu === "san" && L360.San && L360.San.DOI && G.C.tm != null ? L360.San.DOI[G.C.tm] : null;
    HS.lopDau.innerHTML = `<span class="d-av">${HS.dau(G.P.av, 44)}</span>${khu === "thi" ? `<p class="d-ten">${u.esc(G.M.title)}</p><p class="d-lam"><b></b> câu</p>`
      : khu === "san" ? `<p class="d-ten">${u.esc(A.tenKhu(G.M))}</p>${doi ? `<p class="d-doi" style="--d:${doi.m}">${L360.San.hieu(G.C.tm)}<span>${doi.ten}</span></p>` : ""}`
      : khu === "tinh"
      ? `<div class="d-cao" role="img"><div class="d-duong"><u></u>${[25, 50, 75].map((x) => `<i class="d-trai" style="left:${x}%" data-t="${x / 100}">${HS.ic("trai2")}</i>`).join("")}<i class="d-dich" data-t="1">${HS.ic("co")}</i><b class="d-toi">${HS.dau(G.P.av, 34)}</b></div></div><p class="d-vung"><b></b><span>đã vững</span></p>`
      : `<button type="button" class="d-cau" aria-label="Mở danh sách câu"><span>Câu</span> <b></b></button><div class="d-thanh" role="img"></div>${biet ? `<p class="d-diem" aria-live="off"><b>0</b></p>` : ""}<p class="d-chuoi" hidden></p><p class="d-hang" hidden></p>`}<p class="d-gio" hidden><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17"/><circle class="v" cx="20" cy="20" r="17" stroke-dasharray="${VONG.toFixed(1)}"/></svg><b></b></p>${HS.nutLoa()}`;
    HS.ganLoa(HS.lopDau);
    if (/thi|san/.test(khu)) return;
    if (e(".d-cau")) e(".d-cau").onclick = () => HS.Lam.ds();
    diemCu = biet && khu !== "tinh" ? G.tong() : 0;
    if (e(".d-diem b")) e(".d-diem b").textContent = HS.so(diemCu);
    khu === "tinh" ? Dau.cao(false) : Dau.thanh(false);
  };
  Dau.cau = (x, n) => { const b = e(".d-cau b"); if (b) b.innerHTML = `${x}<small>/${n}</small>`; };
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
    t.classList.toggle("day", G.M.n > 32);
    t.setAttribute("aria-label", biet ? `Đúng ${R.ok}, chưa đúng ${R.wrong}, còn ${con.length} câu` : `Đã làm ${lam.length}, còn ${con.length} câu`);
    // Đoạn mới lớn dần từ trái
    if (dong) u.$$("i.moi u", t).forEach((x) => HS.dong(x, [{ transform: "scaleX(0)" }, { transform: x.style.transform }], 380));
  };
  Dau.cho = () => { const t = e(".d-thanh"), l = t && u.$$("i[data-i]", t); return t && (l[l.length - 1] || t).getBoundingClientRect(); };
  // Điểm chạy lên, chuỗi đúng
  Dau.diem = (R) => {
    const b = e(".d-diem b"), d = G.tong(R);
    if (b && d !== diemCu) (HS.chaySo(b, diemCu, d), HS.dong(b.parentNode, [{ transform: "scale(1)" }, { transform: "scale(1.12)" }, { transform: "scale(1)" }], 320));
    diemCu = d;
    const c = e(".d-chuoi"), n = R.streak || 0;
    if (c) {
      c.hidden = n < 2;
      c.innerHTML = `${HS.ic("lua")}<b>${n}</b>`;
      c.setAttribute("aria-label", `Chuỗi ${n} câu đúng`);
      if (n > chuoiCu && n > 1) HS.dong(c, [{ transform: "scale(.6)" }, { transform: "scale(1.18)" }, { transform: "scale(1)" }], 360);
    }
    chuoiCu = n;
  };
  // Hạng của em (chỉ khi thầy cô bật bảng xếp hạng): tính theo bản mới nhất máy em có
  let hangCu = 0;
  Dau.hang = () => {
    const h = e(".d-hang"), c = G.cfg(), l = u.vals(G.LB || {}).filter((x) => x && x.u);
    if (!h || c.lb === false || G.nha() || G.dan() || !G.biet() || l.length < 3) return 0;
    const em = G.tong(), v = 1 + l.filter((x) => x.u !== G.uid && Number(x.s) > em).length, len = hangCu ? hangCu - v : 0;
    h.hidden = false;
    h.innerHTML = `<span>Hạng</span> <b>${v}</b>`;
    if (len > 0) HS.dong(h, [{ transform: "translateY(8px)", opacity: 0.3 }, { transform: "none", opacity: 1 }], 300);
    hangCu = v;
    return len;
  };
  // Độ cao ở khu tinh thông
  Dau.cao = (dong = true, T = G.tinh()) => {
    const d = e(".d-duong");
    if (!d) return;
    const x = Math.max(0, Math.min(1, T.vt)), ms = dong && !HS.yen() ? 700 : 0;
    d.classList.toggle("dong", !!ms);
    d.style.setProperty("--vt", x);
    u.$$("[data-t]", d).forEach((i) => i.classList.toggle("toi-roi", T.p >= Number(i.dataset.t) - 1e-9));
    e(".d-vung b").innerHTML = `${T.vung}<small>/${T.tong}</small>`;
    e(".d-cao").setAttribute("aria-label", `Đã vững ${T.vung} trên ${T.tong} câu`);
  };
  Dau.gio = (con, lim) => {
    const g = e(".d-gio");
    if (!g) return;
    g.hidden = !lim;
    if (!lim) return;
    const c = Math.max(0, con), s = lim >= 100 ? HS.phut(Math.ceil(c)) : String(Math.ceil(c)), b = u.$("b", g);
    if (b.textContent !== s) b.textContent = s;
    u.$(".v", g).style.strokeDashoffset = (VONG * (1 - Math.min(1, c / lim))).toFixed(1);
    g.classList.toggle("gap", c <= Math.min(10, lim * 0.25));
    g.classList.toggle("dai", lim >= 100);
  };

  /* ================= Màn câu hỏi ================= */
  const Hoi = (HS.Hoi = {});
  let H = null, clk = 0, tuTiep = 0;
  Hoi.dang = () => (H && H.goc.isConnected ? H : null);
  Hoi.khoa = () => (Hoi.dang() ? H.khoaMan : "");
  const CHAM = 180, DOC = 400; // mili giây: câu vừa hiện chưa nhận chạm; phản hồi vừa hiện chưa cho sang câu
  const DUNG = ["Chính xác!", "Chuẩn rồi!", "Đỉnh quá!", "Đúng luôn!"];
  Hoi.DUNG = DUNG;
  /* o: { khoaMan, i: câu, o: ô ghi (để cất bản nháp), ord, v, guiNgay: câu trả lời cất từ lần trước cần gửi ngay, so, phu, lim, t0, khoaGio (hết giờ là khoá),
         tra(v) → Promise<{r}|null>, xong(kq, v), quaCau: sang câu khác trong lúc chờ mạng, xongTre(kq, v): kết quả về khi em đã sang câu khác, boQua(), vp, cho: chữ khi đã gửi và đang chờ, bo, lai, cls } */
  Hoi.mo = (o) => {
    clearInterval(clk);
    clearTimeout(tuTiep);
    const q = G.Q[o.i], ngay = HS.Cau.ngay(q);
    const goc = HS.man(`hoi play ${o.cls || ""}`, `<article class="de ac-qbox"></article><div class="tl ac-tl"></div><div class="nv"><div class="nv-h"></div></div><div class="nv-b" role="status"></div><div class="dk ac-dock"></div>`, { che: "dam", dau: true });
    const tl = u.$(".tl", goc), nvb = u.$(".nv-b", goc), dk = u.$(".dk", goc);
    const me = (H = { goc, khoaMan: o.khoaMan, i: o.i, q, o, buoc: "hoi", tl, luc: performance.now() });
    // Câu vừa hiện thì chưa nhận chạm ngay: cú chạm thừa của câu trước không được rơi vào phương án của câu này
    tl.style.pointerEvents = "none";
    setTimeout(() => (tl.style.pointerEvents = ""), CHAM);
    const v0 = o.guiNgay != null ? o.guiNgay : o.v != null && o.v !== "" ? o.v : o.o != null ? G.nhap(o.o) : null;
    H.nv = HS.song(u.$(".nv-h", goc), G.P.av, o.lai != null ? "nghi" : "thuong");
    const cau = (H.cau = HS.Cau.dung(goc, q, { ord: o.ord, v: v0, so: o.so, phu: o.phu, gui: () => u.$("#send", dk) && !u.$("#send", dk).disabled && gui(cau.v()), doi: (v, luon) => { if (luon) return void gui(v); const s = u.$("#send", dk); if (s) s.disabled = !cau.du(); o.o != null && G.luuNhap(o.o, v); } }));
    HS.don(() => cau.huy());
    if (o.bo && o.bo.length) cau.bo(o.bo);
    if (o.lai != null) cau.lai(o.lai);
    // Thanh việc: Trả lời (dạng phải gửi), Để sau
    const veDk = () => {
      dk.innerHTML = H.buoc === "hoi" ? `${o.boQua ? HS.nut("nx", "Để sau", "phu") : ""}${ngay ? "" : HS.nut("send", "Trả lời", "chinh", "", cau.du() ? "" : "disabled")}` : "";
      if (u.$("#nx", dk)) u.$("#nx", dk).onclick = o.boQua;
      if (u.$("#send", dk)) u.$("#send", dk).onclick = () => gui(cau.v());
      goc.classList.toggle("co-dk", !!dk.innerHTML);
      cau.vua();
    };
    H.loi = (html) => { nvb.innerHTML = html || ""; goc.classList.toggle("co-loi", !!html); cau.vua(); if (html) HS.dong(nvb, [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], 200); };
    veDk();
    if (o.vp) veVp();
    if (!ngay && !("ontouchstart" in window)) cau.tro();

    async function gui(v) {
      if (H.buoc !== "hoi" || H.goc !== goc) return;
      H.buoc = "gui";
      clearInterval(clk);
      cau.khoa(true);
      goc.classList.add("da-khoa");
      const s = u.$("#send", dk), cham = setTimeout(choMang, 1800);
      if (s) s.classList.add("dang");
      const kq = await o.tra(v);
      clearTimeout(cham);
      if (kq && o.o != null) G.luuNhap(o.o, null);
      if (!goc.isConnected || H !== me) return void (kq && me.daQua && o.xongTre && o.xongTre(kq, v));
      if (me.choMang) H.loi("");
      goc.classList.remove("da-khoa");
      if (!kq) { H.buoc = "hoi"; cau.khoa(false); veDk(); return dongHo(); } // chưa gửi được: mở lại cho em bấm lại
      H.kq = kq;
      if (o.xong) o.xong(kq, v);
    }
    H.gui = gui;
    // Mạng chậm: báo cho em biết câu trả lời đã được giữ, và cho làm câu khác nếu còn
    function choMang() {
      if (H !== me || H.buoc !== "gui") return;
      const qua = o.quaCau && o.quaCau();
      me.choMang = 1;
      H.loi(`${HS.doc() ? HS.dau(G.P.av, 56, "nghi") : ""}<div class="loi-n"><b>Đang chờ mạng</b><span>Máy đã giữ câu trả lời của em và sẽ tự gửi. ${qua ? "Em làm câu khác trong lúc chờ nhé." : "Em giữ nguyên trang này nhé."}</span></div>`);
      if (!qua) return;
      dk.innerHTML = HS.nut("qua", "Làm câu khác", "chinh", ">tiep");
      goc.classList.add("co-dk");
      u.$("#qua", dk).onclick = () => { me.daQua = 1; qua(cau.v()); };
      cau.vua();
    }

    /* ----- Đồng hồ ----- */
    function dongHo() {
      clearInterval(clk);
      Dau.gio(0, 0);
      const lim = o.lim && o.lim();
      if (!lim) return;
      let het = false;
      const f = () => {
        if (!goc.isConnected || H.buoc !== "hoi") return clearInterval(clk);
        const L = o.lim(), con = L - (S.now() - o.t0()) / 1000;
        Dau.gio(con, L);
        if (con > 0) het = false;
        else if (!het) {
          het = true;
          if (o.khoaGio) (clearInterval(clk), gui(cau.tam())); // hết giờ thì nộp phần em đã làm được
          else HS.bao("gio", `${HS.ic("gio")}<span>Hết giờ tính điểm nhanh. Em vẫn trả lời được, điểm thấp hơn.</span>`, { ms: 5000 });
        }
      };
      f();
      clk = setInterval(f, 200);
    }
    if (o.cho != null) Hoi.cho(o.cho);
    else if (o.guiNgay != null) gui(o.guiNgay);
    else dongHo();

    /* ----- Vật phẩm ----- */
    function veVp() {
      const co = G.vpKho(), dang = G.vp()[o.i], P = A.pwSet(G.M), ks = [...new Set(co)];
      const ten = { x2: ["x2", "Nhân đôi"], bang: ["bang", "50:50"], khien: ["khien", "Chọn lại"], lua: ["cong300", "+300 điểm"] };
      if (dang) return H.loi(`<p class="vp-d">${HS.ic(ten[dang][0])}<span>Đang dùng <b>${P[dang][0]}</b></span></p>`);
      if (!ks.length) return H.loi(HS.doc() ? "" : `<p class="vp-c">Đúng <b>${G.vpThieu()} câu</b> nữa có vật phẩm</p>`);
      H.loi(`<div class="vp" role="group" aria-label="Vật phẩm">${ks.map((k) => { const n = co.filter((x) => x === k).length, d = G.vpDung(k, o.i); return `<button type="button" class="vp-n" data-pw="${k}" ${d ? "" : "disabled"} title="${u.esc(`${P[k][0]}. ${d ? P[k][1] : "Câu này chưa dùng được"}`)}">${HS.ic(ten[k][0])}<span>${ten[k][1]}</span>${n > 1 ? `<em>${n}</em>` : ""}</button>`; }).join("")}</div>`);
      u.$$("[data-pw]", nvb).forEach((b) => (b.onclick = async () => {
        if (H.buoc !== "hoi") return;
        u.$$("[data-pw]", nvb).forEach((x) => (x.disabled = true));
        HS.am("nhan");
        if (await G.vpGhi(o.i, b.dataset.pw)) (H.nv.doi("vui", { giu: 900 }), cau.bo(G.vpBo(o.i)));
        else u.toast("Chưa dùng được vật phẩm này.", "", 2200);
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
    H.goc.classList.add("cho-cb");
    u.$(".dk", H.goc).innerHTML = "";
    H.goc.classList.remove("co-dk");
    H.nv.doi("nghi");
    H.loi(`${HS.doc() ? HS.dau(G.P.av, 56, "nghi") : ""}<div class="loi-n"><b>Đã gửi</b><span>${chu}</span></div>`);
  };

  /* Phản hồi. x: { r (0…1 | null), lo (được lộ đáp án), dau: tiêu đề, phu, diem (điểm câu này), ve: 'ok' | 'mid' | 'no' | 'cho', lon (ăn mừng lớn), qua: vật phẩm mới,
     tu: số mili giây tự sang câu (0: chờ em bấm), nut: chữ nút, tiep(): sang câu, im: khỏi phát tiếng (đang mở lại màn) } */
  Hoi.phanHoi = (x) => {
    if (!Hoi.dang()) return;
    const { goc, tl, cau, i, q } = H, k = G.K[i] || {}, dk = u.$(".dk", goc), doc = HS.doc();
    H.buoc = "xong";
    H.phLuc = performance.now();
    clearInterval(clk);
    Dau.gio(0, 0);
    goc.classList.remove("cho-cb");
    goc.classList.add("fb", "fb-" + x.ve);
    if (x.ve === "ok" && x.tu) goc.dataset.giu = 1;
    const moc = u.$(".pa.on", tl) || tl, r0 = (cau.moc() || tl).getBoundingClientRect(), rc = moc.getBoundingClientRect();
    cau.cham({ k: k.k, es: x.lo && G.cfg().exp !== false ? k.es : null, r: x.r, lo: x.lo });
    const lg = x.lg !== undefined ? x.lg : x.lo && G.cfg().exp !== false ? HS.Cau.loiGiai(k.e) : "";
    // Tiếng, nhân vật, bột màu
    if (!x.im) {
      if (x.ve === "ok") {
        HS.am(x.lon ? "chuoi" : "dung", { bac: x.lon ? 6 : 2 });
        HS.no(rc.left + rc.width / 2, rc.top + rc.height * 0.4, x.lon ? 74 : 26, { manh: x.lon ? 1.25 : 1 });
        HS.dong(moc, [{ transform: "scale(1)" }, { transform: "scale(1.035)" }, { transform: "scale(1)" }], 260);
      } else if (x.ve === "no") {
        HS.am("sai");
        HS.dong(moc, [{ transform: "none" }, { transform: "translateX(-6px)" }, { transform: "translateX(5px)" }, { transform: "translateX(-3px)" }, { transform: "none" }], 260, { easing: "linear" });
        navigator.vibrate && navigator.vibrate(30);
      } else HS.am("bam");
    }
    H.nv.doi(x.ve === "ok" ? (x.lon ? "reo" : "vui") : x.ve === "no" ? "buon" : x.ve === "mid" ? "ngac" : "thuong");
    if (x.ve === "no") setTimeout(() => H && H.goc === goc && H.nv.doi("nghi"), 1500);
    H.loi(`${doc ? HS.dau(G.P.av, 56, x.ve === "ok" ? "reo" : x.ve === "no" ? "buon" : "vui") : ""}<div class="loi-n"><b>${x.dau}${x.diem ? ` <em>+${HS.so(x.diem)}</em>` : ""}</b>${x.phu ? `<span>${x.phu}</span>` : ""}${x.qua ? `<span class="qua">${HS.ic("sao")} Em có thêm <strong>${x.qua}</strong></span>` : ""}</div>`);
    // Lời giải: thu bớt phương án không liên quan để nhường chỗ, em vẫn thấy phiến mình chọn và phiến đúng
    const moLg = () => {
      if (!lg || u.$(".lg", tl)) return;
      delete goc.dataset.giu;
      const el = u.html(lg), pas = u.$$(".pa", tl), giu = pas.filter((b) => b.matches(".ok,.no:not(.bo)"));
      if (pas.length) {
        giu.forEach((b) => (b.style.height = "auto"));
        HS.truot(giu, () => { tl.classList.add("gon"); pas.forEach((b) => giu.includes(b) || (b.hidden = true)); tl.append(el); cau.vua(); }, 280);
      } else (tl.classList.add("gon"), tl.append(el), cau.vua());
      HS.dong(el, [{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "none" }], 280);
      if (doc && !HS.yen()) setTimeout(() => el.isConnected && goc.scrollHeight > goc.clientHeight + 4 && goc.scrollTo({ top: goc.scrollHeight, behavior: "smooth" }), 320);
    };
    const cham = /^(ghep|sapxep|phanloai)$/.test(q.type) && x.lo && x.r < 1 ? 1500 : 380;
    if (lg && x.ve !== "ok") x.im ? moLg() : setTimeout(() => goc.isConnected && moLg(), HS.yen() ? 0 : cham);
    if (!x.tiep) { dk.innerHTML = x.choChu ? `<p class="dk-c">${x.choChu}</p>` : ""; goc.classList.toggle("co-dk", !!x.choChu); return cau.vua(); }
    const nLg = lg && x.ve === "ok" && !tl.querySelector(".lg");
    dk.innerHTML = `${nLg ? HS.nut("giu", "Lời giải", "phu", "tin") : ""}${HS.nut("next", x.nut || "Câu tiếp", "chinh", ">tiep")}`;
    goc.classList.add("co-dk");
    const me = H, b = u.$("#next", dk), di = () => { if (!goc.isConnected || H !== me || me.daDi) return; clearTimeout(tuTiep); me.daDi = 1; x.tiep(); };
    // Bấm hai lần liền vào "Trả lời" thì cú thứ hai không được nhảy luôn qua phần phản hồi
    b.style.pointerEvents = "none";
    setTimeout(() => (b.style.pointerEvents = ""), DOC);
    b.onclick = () => performance.now() - me.phLuc >= DOC - 20 && di();
    if (u.$("#giu", dk)) u.$("#giu", dk).onclick = (ev) => { clearTimeout(tuTiep); b.classList.remove("dem"); ev.currentTarget.remove(); moLg(); };
    clearTimeout(tuTiep);
    if (x.tu) {
      b.style.setProperty("--t", x.tu + "ms");
      b.classList.add("dem");
      tuTiep = setTimeout(di, x.tu);
    } else b.focus({ preventScroll: true });
    cau.vua();
    return { r0 };
  };
  Hoi.dungTu = () => clearTimeout(tuTiep);
  Hoi.thoi = () => { clearInterval(clk); clearTimeout(tuTiep); H = null; };

  /* ---------- Bàn phím: 1–6 hoặc A–F chọn phương án, Enter gửi hoặc sang câu ----------
     Phím cách luôn bấm nút đang chọn. Enter trên một phương án: em vừa chọn bằng chuột thì là Trả lời; em đi bằng phím Tab thì là chọn phương án đó. */
  let tab = false;
  document.addEventListener("keydown", (ev) => ev.key === "Tab" && (tab = true), true);
  document.addEventListener("pointerdown", () => (tab = false), true);
  document.addEventListener("keydown", (ev) => {
    if (ev.defaultPrevented || ev.repeat || ev.ctrlKey || ev.metaKey || ev.altKey || ev.isComposing || !Hoi.dang() || u.$(".hop-n,.anh-n,.td,.che-gs")) return;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName)) return;
    const so = /^(?:Digit|Numpad)([1-6])$/.exec(ev.code || "") || /^([1-6])$/.exec(ev.key), n = so && !ev.shiftKey ? so[1] - 1 : /^[a-f]$/i.test(ev.key) ? "abcdef".indexOf(ev.key.toLowerCase()) : -1;
    if (performance.now() - H.luc < CHAM) return void ev.preventDefault();
    if (n >= 0) return H.buoc === "hoi" ? (ev.preventDefault(), void H.cau.so(n)) : undefined;
    if (ev.key === "Enter" || (ev.key === " " && ev.target.tagName !== "BUTTON")) {
      if (ev.target.tagName === "BUTTON" && ev.target.closest(".tl") && ((tab && H.q.type !== "sapxep") || !H.cau.du())) return;
      const b = u.$("#next", H.goc) || u.$("#send", H.goc) || u.$("#qua", H.goc);
      if (b && !b.disabled) (ev.preventDefault(), b.click());
    }
  });
})();
