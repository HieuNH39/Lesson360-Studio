/* 360° Arena – màn chiếu 16:9 (mở từ trang điều khiển, dùng tài khoản giáo viên trên cùng trình duyệt).
   Lớp từ dưới lên: cảnh chủ đề phủ kín cửa sổ (L360.Canh) → ánh sáng dưới (L360.Sang) → màn đang mở trong khung rộng 1600 co vừa cửa sổ (js/arena/*.js) → thanh trên → ánh sáng trên → lớp phủ.
   Tệp này chỉ điều phối: nghe dữ liệu, tính V một lần (js/core/arenanhin.js), chọn màn, nút bấm, phím tắt, nhạc. Màn nào vẽ gì nằm ở tệp của màn đó. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const S = L360.store;
  const A = L360.Arena;
  const { BG, Canh, AN, AHost: H, Nhin, Chieu: C, Sang } = L360;
  const { IC, vn } = C;
  const app = u.$("#app"), goc = document.documentElement;
  goc.classList.add("cx-html");
  const ma = (u.qs("ma") || "").replace(/\D/g, "").slice(0, 6);
  let D = null, V = null, sig = "", nth = 0; // D: dữ liệu thô của phiên; V: các con số đã tính để vẽ

  app.innerHTML = `<div class="cx"><div class="cx-c" id="cc"></div><div class="cx-m" id="cm"></div><div class="cx-s" id="cs"></div><div class="cx-k" id="ck"><main id="km"></main><div class="tin" id="kt" role="log" aria-live="off"></div><div class="cx-l" id="kl"></div></div><header class="t" id="kh"></header><div class="cx-s cx-s2" id="cu"></div><div class="cx-o" id="co"></div><div class="cx-t" id="ct"></div></div>`;
  const [cc, cm, cs, ck, km, kt, kl, kh, cu, co, ct] = ["cc", "cm", "cs", "ck", "km", "kt", "kl", "kh", "cu", "co", "ct"].map((x) => u.$("#" + x));
  const cfg = () => (D && D.meta && D.meta.cfg) || {};
  const calm = () => !!cfg().calm || (D && D.meta && D.meta.mode === "thi");
  const nho = (k, v) => { try { if (v === undefined) return localStorage.getItem(`l360:ch-${k}`) || ""; v ? localStorage.setItem(`l360:ch-${k}`, v) : localStorage.removeItem(`l360:ch-${k}`); } catch (e) {} return ""; };

  /* ---------- Khung ---------- rộng 1600, cao cao (≥ 900), dính mép trên; màn 4:3 thì khung cao hơn chứ không thừa dải đen */
  let tl = 1, cao = 900, trai = 0;
  const oS = { rong: 1600, cao: 900 };
  // Lớp ánh sáng phủ kín màn hình, chỉ hiện khi đang có hiệu ứng: lúc rảnh mà vẫn để đó thì máy không card hình phải hoà thêm mấy tấm trong suốt ở từng khung hình
  const lopSang = (el) => {
    const l = Sang.lop(el, oS), giu = new Set(), tam = [...el.children].filter((c) => c.classList.contains("sg-lop"));
    let hen = 0;
    const hien = (v) => tam.forEach((c) => (c.style.display = v ? "" : "none"));
    const bat = (ms) => (hien(true), clearTimeout(hen), (hen = setTimeout(() => giu.size || hien(false), ms)));
    const nhay = (f, t) => (x, y, o = {}) => (bat((o.t || t) + (o.cho || 0) + 300), l[f](x, y, o));
    const giuLai = (f) => (k, o) => (o ? giu.add(f + k) : giu.delete(f + k), bat(1500), l[f](k, o));
    hien(false);
    return { no: nhay("no", 620), vong: nhay("vong", 720), phao: nhay("phao", 7000), den: giuLai("den"), tia: giuLai("tia"), kim: (o) => (o ? giu.add("kim") : giu.delete("kim"), bat(6000), l.kim(o)), huy: () => (clearTimeout(hen), l.huy()), _kich: () => l._kich() };
  };
  const duoi = lopSang(cs);
  let tren = lopSang(cu);
  // Rời màn vinh danh: giấy kim đang bay biến mất cùng lúc, không rơi lên bảng số của màn sau
  const donTren = () => { tren.huy(); K.tren = tren = lopSang(cu); };
  const co1 = () => {
    tl = Math.min(innerWidth / 1600, innerHeight / 900);
    cao = Math.round(innerHeight / tl);
    trai = (innerWidth - 1600 * tl) / 2;
    ck.style.cssText = `height:${cao}px;transform:translate(${trai}px,0) scale(${tl})`;
    kh.style.cssText = `width:${innerWidth / tl}px;transform:scale(${tl})`;
    goc.style.setProperty("--tl", tl.toFixed(4));
    goc.style.setProperty("--H", cao + "px");
    oS.cao = cao;
    duoi._kich();
    tren._kich();
  };
  // Chỉ sửa phần đã đổi: ảnh không tải lại, thanh chạy liền mạch
  const thay = (el, h) => {
    if (el._h === h) return false;
    el._h = h;
    const t = document.createElement("div");
    t.innerHTML = h;
    u.morph(el, t);
    return true;
  };
  /* Cỡ chữ lớn nhất mà nội dung vẫn nằm gọn trong khung; chỉ tính lại khi nội dung đổi.
     Có ô [data-tl] (tư liệu kéo lên xuống được): thử cho tư liệu hiện đủ với chữ còn to; không được thì để tư liệu kéo, phần còn lại lấy chữ to nhất vừa khung */
  const vua = (e, k, tim = 0.44) => {
    if (e._k === k) return;
    e._k = k;
    const go = () => {
      const o = e.querySelector("[data-tl]"), dat = (z) => (e.style.setProperty("--z", z.toFixed(2)), e.scrollHeight <= e.clientHeight + 1 && ![...e.querySelectorAll("[data-vua]")].some((x) => x.scrollWidth > x.clientWidth + 2 || x.scrollHeight > x.clientHeight + 2));
      if (o) for (let z = 1.3; z > 0.72; z -= 0.05) if (dat(z) && o.scrollHeight <= o.clientHeight + 1) return;
      for (let z = o ? 0.94 : 1.3; z > tim; z -= 0.05) if (dat(z)) return;
    };
    go();
    u.$$("img", e).forEach((im) => !im.complete && (im.onload = go));
    document.fonts && document.fonts.ready.then(() => e._k === k && go());
  };

  /* ================= CẢNH ================= */
  let canh = null, cdId = "", mauCu = "", dong = true;
  const datMau = (id) => {
    if (mauCu === id) return;
    mauCu = id;
    const c = Canh.get(id), m = c.mau;
    Object.keys(m).forEach((k) => (Array.isArray(m[k]) ? m[k].forEach((v, i) => goc.style.setProperty(`--${k}${i}`, v)) : goc.style.setProperty(`--${k}`, m[k])));
    goc.classList.toggle("sang", c.toi === false);
    Sang.mau && Sang.mau(goc, id);
  };
  const datCanh = (id) => {
    datMau(id || "sandau");
    const k = calm() ? "" : id;
    if (k === cdId && (canh || !k)) return;
    cdId = k;
    const cu2 = canh;
    canh = null;
    if (k) {
      // Đổi chủ đề: cảnh mới hiện dần lên trên cảnh cũ
      const e = document.createElement("div");
      e.className = "cx-c1";
      cc.appendChild(e);
      canh = Canh.dung(e, k, { vai: "chieu", dong: true, khiCo: () => setTimeout(() => man && man.co && V && man.ve(V), 0) });
      canh.o = e;
      dong = true;
      canh.san && canh.san.then(() => setTimeout(() => requestAnimationFrame(demNhip), 2500)); // lúc mới nạp trang máy nào cũng khựng, đợi yên rồi mới đếm
    }
    if (cu2) setTimeout(() => (cu2.huy(), cu2.o && cu2.o.remove()), 700);
  };
  // Cảnh chỉ chuyển động ở màn lấy cảnh làm chính; lúc hiện bảng số thì đứng yên cho máy nhẹ
  // Cảnh đã đứng yên thì chụp lại thành một tấm ảnh thay cho khung vẽ: trình duyệt trải ảnh ra một lần, còn khung vẽ thì phải phóng lại ở từng khung hình
  const chupYen = (c) => {
    const cv = c.o && c.o.querySelector("canvas");
    if (!cv || !cv.toBlob || c.yen) return;
    cv.toBlob((b) => {
      if (!b || canh !== c || dong) return;
      const i = (c.yen = new Image());
      i.className = "cx-yen";
      i.alt = "";
      i.dataset.deDuoc = ""; // là nền, mọi thứ nằm trên nó
      i.onload = () => { URL.revokeObjectURL(i.src); if (c.yen === i && canh === c && !dong) (c.o.appendChild(i), (cv.style.display = "none")); };
      i.src = URL.createObjectURL(b);
    }, "image/webp", 0.92);
  };
  const boYen = (c) => { if (!c || !c.yen) return; c.yen.remove(); c.yen = null; const cv = c.o.querySelector("canvas"); if (cv) cv.style.display = ""; };
  // Đếm khung hình khi cảnh đang động. Hai giây liền dưới 28 khung hình là máy yếu, hai giây liền trên 45 là máy khoẻ lại
  let yeu = false, dN = 0, dT = 0, dC = 0;
  const demNhip = (t) => {
    if (!dong || !canh || document.hidden) return void (dT = 0);
    if (!dT || t - dT > 2500) ((dT = t), (dN = 0), (dC = 0));
    dN++;
    if (t - dT >= 1000) {
      const f = (dN * 1000) / (t - dT);
      dC = f < 28 ? Math.min(dC, 0) - 1 : f > 45 ? Math.max(dC, 0) + 1 : 0;
      if (dC <= -2 && !yeu) ((yeu = true), setTimeout(ve, 0));
      if (dC >= 2) yeu = false;
      dT = t;
      dN = 0;
    }
    requestAnimationFrame(demNhip);
  };
  const canhDong = (on) => {
    if (!canh || !canh.ngung || dong === on) return;
    dong = on;
    if (on) return boYen(canh), canh.ngung(false), requestAnimationFrame(demNhip);
    // chờ cảnh vẽ xong và đồ vật dạt ra mép rồi mới cho đứng yên
    const c = canh;
    Promise.resolve(c.san).then(() => setTimeout(() => canh === c && !dong && (c.ngung(true), goc.dataset.man !== "tinh" && chupYen(c)), yeu ? 900 : 4000)).catch(() => {});
  };
  // Vinh danh và Tổng kết của Tinh thông: núi nhoè dịu sau lưng. Chụp cảnh vào một ảnh nhỏ, làm nhoè một lần rồi phóng lên;
  // không dùng bộ lọc blur của trình duyệt vì máy phải lọc lại cả màn hình ở từng khung hình
  let mo0 = null, moH = 0;
  const nhoeVe = () => {
    const c = canh && canh.o && canh.o.querySelector("canvas");
    if (!mo0 || !c || !c.width) return;
    const w = 320, h = Math.round((w * c.height) / c.width), x = mo0.getContext("2d", { willReadFrequently: true });
    if (mo0.width !== w || mo0.height !== h) ((mo0.width = w), (mo0.height = h));
    x.imageSmoothingQuality = "high";
    x.drawImage(c, 0, 0, w, h);
    const im = x.getImageData(0, 0, w, h), d = im.data, r = 2, n = 2 * r + 1;
    // trung bình trượt: ngang rồi dọc, hai lượt
    const truot = (dai, so, buoc, nhay) => {
      const t = new Uint8Array(dai);
      for (let a = 0; a < so; a++) for (let k = 0; k < 3; k++) {
        const o = a * nhay + k;
        for (let i = 0; i < dai; i++) t[i] = d[o + i * buoc];
        let s = t[0] * (r + 1);
        for (let i = 1; i <= r; i++) s += t[Math.min(i, dai - 1)];
        for (let i = 0; i < dai; i++) { d[o + i * buoc] = s / n; s += t[Math.min(i + r + 1, dai - 1)] - t[Math.max(i - r, 0)]; }
      }
    };
    for (let lan = 0; lan < 2; lan++) (truot(w, h, 4, w * 4), truot(h, w, w * 4, 4));
    x.putImageData(im, 0, 0);
  };
  const nhoe = (on) => {
    const k = on && canh ? `${cdId}|${innerWidth}|${innerHeight}` : "";
    if ((mo0 ? mo0.k : "") === k) return;
    clearInterval(moH);
    if (!k) return mo0.remove(), void (mo0 = null);
    if (!mo0) mo0 = cc.appendChild(Object.assign(document.createElement("canvas"), { className: "cx-mo" }));
    mo0.k = k;
    nhoeVe();
    let lan = 0;
    moH = setInterval(() => (nhoeVe(), ++lan > 12 && clearInterval(moH)), 450); // cảnh còn sáng dần thêm vài giây rồi mới đứng yên
  };
  let gon = null;
  const canhGon = (on) => { if (canh && canh.codong && (gon !== on || canh._gon !== on)) ((gon = canh._gon = on), canh.codong(on)); };
  const phu = (x) => cm.style.setProperty("--phu", x);

  /* ================= ÂM THANH ================= */
  const keu = (ten, o) => !calm() && AN && AN.hieu(ten, Object.assign({ cd: cdId }, o));
  let nhacCu = "";
  const nhac = () => {
    if (!AN || !D || !D.meta) return;
    const m = D.meta, st = D.state || {}, tat = calm() || st.nhac === "", id = st.nhac || (A.khu(m) === "san" ? A.tro(m) : A.cd(m));
    if (A.khu(m) === "san" && m.status !== "wait") return; // trò tự lo nhạc
    if (tat) return void (nhacCu && ((nhacCu = ""), AN.dung()));
    const to = m.status === "wait" ? 0.5 : A.isOver(m) ? 0.42 : 0.34, k = `${id}|${to}`;
    if (k !== nhacCu) ((nhacCu = k), AN.phat(id, { vao: 900, to, moc: m.at, gio: S.now })); // mốc chung: máy các em phát đúng chỗ này của bài
    // Lúc công bố đáp án, tạm dừng, chữa bài: hạ nhạc để thầy cô giảng
    const i = st.i || 0, giang = m.status === "pause" || (m.pace === "gv" && (st.open || {})[i] === 2 && st.bd == null) || st.rv != null;
    if (nhac.g !== giang) ((nhac.g = giang), AN.diu(giang));
  };
  // Trình duyệt chỉ cho kêu sau lần bấm đầu tiên: chưa kêu được thì nút loa hiện là đang tắt, đừng báo nhầm
  const coTieng = () => !!AN && (!AN.dangTat("nhac") || !AN.dangTat("hieu")) && !(AN.ctx && AN.ctx.state !== "running");
  const emNghe = () => { const m = D.meta; return m.kind !== "live" || m.mode !== "toc" || calm() || cfg().paper ? null : cfg().nhacHs !== false; };

  /* ================= ĐỒ NGHỀ ĐƯA CHO TỪNG MÀN ================= */
  let the = "xep"; // thẻ đang mở ở nhịp độ: xep | cau | theo
  let henT = 0, henP = Number(nho("hen")) || 2; // hẹn tự bắt đầu
  const nhoK = `l360:ch-tk:${ma}`;
  let henKet = false;
  let xemKet = (() => { try { return sessionStorage.getItem(nhoK) === "1"; } catch (e) { return false; } })(), anDa = false; // đang ở màn tổng kết (tải lại trang vẫn nhớ); đang giấu đáp án khi chữa bài
  const K = {
    ma, thay, vua, keu, duoi, tren, nho, D: () => D, H: () => cao, canh: () => canh, the: () => the, hen: () => henT, henP: () => henP, lam: (a) => lam(a),
    khuc: (x) => AN && !calm() && AN.khuc(x, { to: 0.8 }),
    diem: (x, y) => ({ x: (x - trai) / tl, y: y / tl }), // điểm trên cửa sổ → toạ độ khung
    canhKhung: (x, y) => { const k = canh && canh.khung ? canh.khung() : (() => { const h = cc.clientHeight, s = Math.max(innerWidth / 1600, h / 900); return { s, x: (innerWidth - 1600 * s) / 2, y: (h - 900 * s) / 2 }; })(); return K.diem(k.x + x * k.s, k.y + y * k.s); }, // điểm trong cảnh → toạ độ khung
    chua: () => { const rv = (D.state || {}).rv, l = rv != null && A.isOver(D.meta) ? H.hard() : []; return l[rv] == null ? null : { i: l[rv], chu: `${rv + 1}/${l.length}`, an: anDa, cuoi: l[rv + 1] == null }; },
    tk: { the: "bang", giao: false }
  };

  /* ================= SÂN CHƠI ================= */
  // Trò vẽ ở lớp nền riêng, dưới thanh trên, sống từ phòng chờ tới lúc vinh danh; việc kế tiếp nằm trên thanh trên
  let tro = null, troE = null, troK = "";
  const datTro = (k) => {
    if (k === troK) return tro && tro.capNhat();
    troK = k;
    if (tro) (tro.huy(), (tro = null));
    if (troE) (troE.remove(), (troE = null));
    if (!k) return;
    troE = document.createElement("div");
    troE.className = "cx-c1 san";
    cc.appendChild(troE);
    if (!L360.San) return;
    // trò tự đặt kiểu cho khung của nó nên cho nó một khung riêng, kín khung ngoài
    const trong = troE.appendChild(document.createElement("div"));
    trong.style.cssText = "width:100%;height:100%";
    L360.San.mo(trong, "chieu", { ma, lay: () => D }).then((x) => (troK === k ? ((tro = x), x.capNhat(), ve()) : x.huy())).catch((e) => (console.warn(e), u.toast("Chưa mở được trò chơi. Thầy cô tải lại trang giúp.", "bad", 6000)));
  };
  const viecSan = () => { const v = tro && tro.viec && tro.viec(); return v && v.ten && D.meta.status !== "pause" ? v : null; };

  /* ================= CHỌN MÀN ================= */
  let manK = "", man = null, tung = false; // tung: đã thấy trận chạy trên màn này (để vinh danh có diễn)
  const vao = (k, tao) => {
    if (k === manK) return man;
    if (man && man.huy) man.huy();
    if (/^(buc|dinh)$/.test(manK)) donTren();
    manK = k;
    ck.dataset.man = goc.dataset.man = k.split(":")[0];
    km.innerHTML = "";
    const e = document.createElement("section");
    e.className = "man";
    km.appendChild(e);
    return (man = tao(e));
  };
  const loi = (t, d) => (vao("loi:" + t, (e) => ((e.innerHTML = `<div class="loi"><h1>${t}</h1><p>${d}</p></div>`), { ve() {} })), dauVe());
  const demNguoc = () => { const st = D.state || {}; return D.meta.status === "run" && st.go && S.now() < st.go + 850 && !calm() && D.meta.kind === "live"; };
  // Độ tối phủ lên cảnh ở từng màn
  const PHU = { cho: 0, dem: 0.42, lam: 0.22, xep: 0.22, dan: 0.4, thi: 0, tinh: 0, buc: 0.12, dinh: 0.1, tong: 0.4, san: 0, loi: 0.5 };
  function ve() {
    if (!D || !D.meta) return datMau("sandau"), (V = null), loi("Không mở được phiên", "Mở màn chiếu từ trang điều khiển, trên máy đang đăng nhập tài khoản giáo viên.");
    const m = D.meta, rows = H.rows(), st = D.state || {}, i = st.i || 0, khu = A.khu(m), het = A.isOver(m);
    V = Nhin.tinh(D, rows);
    goc.classList.toggle("yen", calm());
    // Sân chơi: phòng chờ đứng ở sân trống đồng như mọi khu (trò được nạp sẵn phía sau), bấm Bắt đầu mới đổi sang cảnh của trò
    if (het && henKet) ((henKet = false), (xemKet = true));
    const choi = khu === "san" && m.status !== "wait" && !(het && xemKet);
    datCanh(choi ? "" : khu === "san" ? "sandau" : A.cd(m));
    datTro(choi ? A.tro(m) : "");
    if (khu === "san" && !choi && !het && L360.San && !ve.nap) ((ve.nap = true), L360.San.nap(A.tro(m), "chieu").catch(() => {}));
    nhac();
    if (!het) (xemKet = false), m.status !== "wait" && (tung = true);
    else tin.xoa();
    try { xemKet && het ? sessionStorage.setItem(nhoK, "1") : sessionStorage.removeItem(nhoK); } catch (e) {}
    const dan = m.pace === "gv" && m.mode === "toc" && khu !== "san", xepGiua = dan && st.bd === i && !het; // bảng xếp hạng giữa hai câu
    let x;
    if (m.status === "wait") x = vao("cho", (e) => C.cho(e, K));
    else if (choi) x = vao("san", () => ({ ve() {} }));
    else if (het) {
      if (K.chua()) ((x = vao("dan:rv", (e) => C.dan(e, K))), (xemKet = true));
      else if (!rows.length) return loi("Phiên đã kết thúc", "Chưa có bạn nào tham gia.");
      else if (xemKet || V.kin) ((x = vao("tong", (e) => C.tong(e, K))), (xemKet = true));
      else x = khu === "tinh" ? vao("dinh", (e) => C.dinh(e, K, tung)) : vao("buc", (e) => C.buc(e, K, tung && !matchMedia("(prefers-reduced-motion:reduce)").matches));
    } else if (demNguoc()) x = vao("dem", (e) => C.dem(e, K));
    else if (m.mode === "thi") x = vao("thi", (e) => C.thi(e, K));
    else if (dan) x = xepGiua ? vao("xep", (e) => C.lam(e, K, true)) : vao("dan", (e) => C.dan(e, K));
    else if (!rows.length) return loi("Phòng đang mở", `Chờ các bạn vào bằng mã ${ma}.`);
    else x = khu === "tinh" ? vao("tinh", (e) => C.tinh(e, K)) : vao("lam", (e) => C.lam(e, K));
    const mk = manK.split(":")[0];
    phu(PHU[mk] || 0);
    goc.dataset.khu = khu;
    // Máy yếu (cảnh đã tự hạ tới mức thấp nhất mà vẫn chậm): cảnh đứng yên ở phòng chờ và đường leo, nhường sức cho nhân vật; trời vẫn sáng dần theo cả lớp
    canhDong(/^(dem|buc)$/.test(mk) || (/^(cho|tinh)$/.test(mk) && !yeu && !(canh && canh.S && canh.S.chat === 0)));
    nhoe(khu === "tinh" && /^(dinh|tong)$/.test(mk));
    canhGon(/^(lam|xep|dan|thi|tong|tinh)$/.test(mk)); // khung giữa dài xuống đáy: cảnh dạt đồ vật ra sát hai mép
    x.ve(V);
    x.nhip && x.nhip(Nhin.gio(D));
    dauVe();
    leVe();
    thay(co.nghi || (co.nghi = co.appendChild(u.html(`<div class="o-n"></div>`))), m.status === "pause" && !het ? `<div class="nghi" data-de-duoc><h1>Tạm dừng</h1><p>Cả lớp nghe thầy cô nhé</p><button type="button" class="nc" data-a="pause">Tiếp tục</button></div>` : "");
    veThe();
  }

  /* ---------- Thanh trên ---------- */
  const thanh = C.thanh(kh, K);
  let mo = "", tiengCu = null; // bảng đang mở ở lề phải: chude | tro | tieng
  function dauVe() {
    const mk = manK.split(":")[0];
    kh.hidden = /^(dem|buc)$/.test(mk);
    if (!V) return thay(kh, `<div class="t-l"><img src="assets/img/logo-arena-toi.svg" alt="360° Arena" width="128" height="33"></div>`);
    const m = D.meta, cho = V.tt === "cho", het = V.tt === "het", run = !cho && !het, rv = K.chua(), sn = V.khu === "san", v = sn && (run || mk === "san") ? viecSan() : null; // hết trận: cảnh vinh danh của trò còn đó, nút chính là Tổng kết
    thanh.ve(V, {
      mo, tieng: coTieng(), chude: (cho || run) && !sn && !calm(), phao: !calm() && !sn && !V.thi, ma: run && !V.giay,
      tam: run && m.kind === "live", ket: run,
      truoc: v ? { ten: v.ten + (v.con > 0 && v.con < 100 ? ` (${Math.ceil(v.con)})` : ""), a: "san", off: v.off } : null,
      phuTro: rv ? [["back", "Câu trước"], ["an", anDa ? "Hiện đáp án" : "Ẩn đáp án"]] : sn && run && tro && tro.dangDung ? [["giang", tro.dangDung() ? "Chơi tiếp" : "Dừng để giảng"]] : mk === "tong" && m.mode === "toc" && !V.kin ? [["phat", "Xem vinh danh"]] : mk === "dinh" ? [["phat", "Xem lại"]] : [],
      roi: cho ? ["dongP", "Kết thúc", "do"] : mk === "dinh" ? ["step", "Tiếp", "cam"] : het ? ["thoat", "Thoát"] : null
    });
  }

  /* ---------- Lề phải: bảng chủ đề, bảng trợ giúp, nút bước tiếp ---------- */
  function leVe() {
    if (!V) return thay(kl, "");
    const mk = manK.split(":")[0], m = D.meta, cf = cfg(), st = D.state || {}, bo = V.tt === "chay" ? A.boostNow(st, S.now()) : null;
    const xongHet = V.tt === "chay" && !V.gv && V.khu !== "san" && V.ban.length && V.caLop.xong === V.ban.length, s = H.nextStep() || {};
    const buoc = xongHet ? ["ket2", V.khu === "tinh" ? "Vinh danh" : V.thi ? "Xem kết quả" : "Trao giải"] : mk === "xep" && V.tt === "chay" ? ["step", s.ten] : null;
    const tg = mk === "lam" || mk === "tinh" ? [
      ...(V.khu === "nhip" && cf.tg !== "khong" && !V.kin ? [["sucB", IC.sao, "Nhân đôi điểm", "Mọi câu đúng trong 30 giây", bo && bo.k === 2, 'data-k2="2" data-d="30"'], ["sucB", IC.sao, "Nhân rưỡi điểm", "Mọi câu đúng trong 60 giây", bo && bo.k === 1.5, 'data-k2="1.5" data-d="60"']] : []),
      ["pick", IC.goi, "Gọi ngẫu nhiên", "Mời một bạn trả lời"], ["nhac1", IC.chuong, "Nhắc bạn", "Bạn nào đang chậm hoặc rời trang"],
      ...(Number(cf.total) ? [["themP", IC.gio, "Thêm 2 phút", "Cho cả lớp"]] : []),
      ["em", IC.cuoi, "Biểu cảm", cf.em ? "Đang bật trên máy các bạn" : "Đang tắt", cf.em]
    ] : [];
    if (!tg.length && mo === "tro") mo = "";
    if (!(V.tt === "cho" || V.tt === "chay") && mo === "chude") mo = "";
    thay(kl, `${mo === "chude" ? C.bangChuDe(V) : mo === "tieng" && AN ? C.bangTieng({ nhac: !AN.dangTat("nhac"), hieu: !AN.dangTat("hieu"), em: emNghe(), to: AN.amLuong() }) : mo === "tro" ? C.bangTro(V, tg) : ""}${buoc ? `<button type="button" class="nc le-n" data-a="${buoc[0]}">${buoc[1]}</button>` : tg.length && mo !== "tro" ? `<button type="button" class="le-t" data-a="tro" title="Hỗ trợ cả lớp" aria-label="Hỗ trợ cả lớp">${IC.sao}</button>` : ""}${bo ? `<p class="le-s"><b>×${String(bo.k).replace(".", ",")}</b><span>điểm mỗi câu đúng</span><em id="boT"></em></p>` : ""}`);
    ck.classList.toggle("co-nut", !!buoc);
    ck.classList.toggle("co-mo", !!mo);
  }

  /* ================= THẺ MỘT BẠN: bấm vào nhân vật hay một hàng ================= */
  let hsX = "";
  function veThe() {
    const r = hsX && D && D.meta ? H.rows().find((x) => x.uid === hsX) : null;
    ct.classList.toggle("mo", !!r);
    if (!r) return (hsX = ""), thay(ct, "");
    const m = D.meta, rows = H.rows(), khu = A.khu(m), cho = m.status === "wait", het = A.isOver(m), t = A.tinhTrang(r, m), v = Nhin.roi(r, m), lam = r.items.filter((x) => x.v != null), T = r.tinh;
    const o = (n, d, k = "") => `<div class="${k}"><b>${n}</b><span>${d}</span></div>`;
    const TT = { xong: "Đã xong", roi: `Đang rời màn hình ${BG.giay(t.lau)}`, mat: "Mất kết nối", lam: cho ? "Đang ở phòng chờ" : "Đang làm bài" };
    thay(ct, `<div class="hs" data-de-duoc data-k="${r.uid}" role="dialog" aria-label="${u.esc(r.show)}"><button class="hs-x" data-a="dongT" aria-label="Đóng">${IC.dong}</button><div class="hs-a">${A.th(r.p.av, 240, { khung: "than", tt: "vui" })}</div><div class="hs-b"><h1>${u.esc(r.show)}</h1><p class="hs-t" data-tt="${t.k}">${TT[t.k]}${v.lan ? ` · rời màn hình ${v.lan} lần, ${BG.giay(v.tong)}` : ""}</p>${cho ? "" : `<div class="hs-s">${T ? o(`${T.vung}<i>/${T.tong}</i>`, "câu đã vững") + o(T.sua, "câu sửa đúng", "d") + o(T.con.length, "còn phải sửa", T.con.length ? "s" : "") : (khu === "nhip" && m.mode === "toc" ? o(vn(r.game), `điểm, hạng ${rows.indexOf(r) + 1}`) : "") + o(r.ok, "câu đúng", "d") + o(r.wrong, "câu sai", "s") + o(m.n - lam.length, "chưa làm")}</div><div class="hs-d">${r.items.map((q, k) => `<i class="${q.v == null ? "" : q.r === 1 ? "d" : q.r > 0 ? "m" : q.r === 0 ? "s" : "c"}">${k + 1}</i>`).join("")}</div>`}<div class="hs-n">${m.mode === "toc" && !cho && !het ? `<button class="nc" data-a="goiHs">Mời trả lời</button>` : ""}${!het && !cfg().paper ? `${cho || r.fin ? "" : `<button class="np" data-a="nhacHs">Nhắc</button>`}<button class="np" data-a="khoaHs">${r.ctl.lock ? "Mở khoá" : "Khoá bài"}</button>${A.limitOf({}, cfg()) && m.mode === "toc" ? `<button class="np" data-a="gioHs">${(Number(r.ctl.x) || 1) > 1 ? "Thôi thời gian riêng" : "Thêm nửa thời gian"}</button>` : ""}<button class="np" data-a="moiHs">Mời ra</button>` : ""}</div></div></div>`);
  }
  const moThe = (id) => ((hsX = id), veThe());


  /* ================= TỪNG TÍCH TẮC ================= */
  let boC = "";
  function nhip() {
    if (!D || !D.meta || !V) return;
    const m = D.meta, g = Nhin.gio(D);
    // Hết đếm ngược thì sang màn làm bài
    if (manK === "dem" && !demNguoc()) return ve();
    man && man.nhip && man.nhip(g);
    const x = u.$("#tx");
    if (x) {
      const t = g.tran == null ? "" : `${Math.floor(g.tran / 60)}:${u.pad(Math.floor(g.tran % 60))}`;
      if (x.textContent !== t) x.textContent = t;
      x.classList.toggle("gap", g.tran != null && g.tran <= 60);
    }
    const bo = m.status === "run" ? A.boostNow(D.state || {}, S.now()) : null, k = bo ? String(bo.k) : "", e = u.$("#boT");
    if (k !== boC) ((boC = k), leVe());
    if (bo && e) { const t = String(Math.max(0, Math.ceil((bo.t + bo.d * 1000 - S.now()) / 1000))); if (e.textContent !== t) e.textContent = t; }
    if (tiengCu !== coTieng()) ((tiengCu = coTieng()), dauVe());
    if (tro && V.khu === "san" && V.tt === "chay") dauVe();
    if (henT && Date.now() >= henT) ((henT = 0), m.status === "wait" && H.rows().length ? H.start() : ve());
  }

  /* ---------- Gọi ngẫu nhiên một bạn ---------- chạy qua vài gương mặt rồi dừng ở bạn được chọn */
  let pkCu = 0, pkT = 0, goiThang = "";
  function goi() {
    const pk = (D.state || {}).pk, e = co.goi || (co.goi = co.appendChild(u.html(`<div class="o-g"></div>`)));
    if (!pk) return pkCu && ((pkCu = 0), clearTimeout(pkT), (e.innerHTML = ""));
    if (pk.t === pkCu) return;
    const muon = pkCu === 0 && S.now() - pk.t > 9000;
    pkCu = pk.t;
    if (muon) return;
    const rows = H.rows(), toi = rows.find((r) => r.uid === pk.u);
    if (!toi) return;
    clearTimeout(pkT);
    const l = u.shuffle(rows, pk.t);
    let k = 0, ms = goiThang === pk.u || calm() ? 999 : 70;
    goiThang = "";
    if (ms < 999) keu("quay");
    const mat = (r, cuoi) => (e.innerHTML = `<div class="goi ${cuoi ? "xong" : ""}" data-de-duoc data-a="goiX"><p>${cuoi ? "Mời bạn" : "Ai sẽ trả lời?"}</p>${A.th(r.p.av, cuoi ? 250 : 210, { khung: "than", tt: cuoi ? "reo" : "nghi" })}<h1>${u.esc(cuoi ? r.show : ((V && V.ban.find((b) => b.uid === r.uid)) || {}).ten || r.show)}</h1></div>`);
    const chay = () => {
      if (ms > 340) return mat(toi, 1), keu("nhan"), void (pkT = setTimeout(() => (e.innerHTML = ""), 14000));
      mat(l[k++ % l.length]);
      ms *= 1.14;
      pkT = setTimeout(chay, ms);
    };
    chay();
  }

  /* ---------- Biểu cảm học sinh thả ---------- bay lên màn chiếu và gửi tới máy các bạn khác (qua nhánh ctl mà máy học sinh vốn đang theo dõi) */
  const daThay = {};
  let emQ = [], emGui = 0, emH = 0;
  function guiEm() {
    if (!emQ.length || emH) return;
    const n = Object.keys(D.p || {}).length, gap = n > 120 ? 3500 : 1500;
    emH = setTimeout(() => {
      emH = 0;
      emGui = Date.now();
      const v = `${S.now().toString(36)}|${emQ.splice(0, emQ.length).slice(-8).map((x) => `${x.k}~${x.u}~${x.n.replace(/[~,|]/g, " ").slice(0, 14)}`).join(",")}`;
      if (!H.leading()) return;
      S.update(A.p(ma), Object.fromEntries(Object.keys(D.p || {}).map((x) => [`ctl/${x}/e`, v]))).catch((e) => console.warn(e));
    }, Math.max(60, gap - (Date.now() - emGui)));
  }
  function bieuCam() {
    if (!cfg().em) return;
    u.entries(D.em).forEach(([id, e]) => {
      if (daThay[id] === e.t) return;
      const cu3 = daThay[id] == null && S.now() - e.t > 5000;
      daThay[id] = e.t;
      if (cu3 || !(D.p || {})[id] || !A.EM[e.k]) return;
      emQ.push({ k: e.k, u: id.slice(-6), n: A.short(A.show(D.meta, id, D.p[id])) });
      // ở phòng chờ bay lên từ chính bạn ấy; lúc khác bay ở hai lề, không che bảng
      const q = man && man.cho && man.cho(id), x = q ? trai + q.x * tl : (Math.random() < 0.5 ? 0.02 + Math.random() * 0.1 : 0.88 + Math.random() * 0.1) * innerWidth, y = q ? q.y * tl : innerHeight * 0.94;
      const b = u.html(`<div class="bc" data-de-duoc style="left:${x}px;top:${y}px;--d:${(Math.random() - 0.5) * 60}px">${A.EM[e.k]}</div>`);
      co.appendChild(b);
      setTimeout(() => b.remove(), 2600);
      if (q && man.vui) man.vui(id);
    });
    guiEm();
  }

  /* ---------- Chuyện vừa xảy ra: tiếng động và dòng tin ---------- */
  const suKien = BG.suKien(), tin = BG.tin(kt, { so: 1, lau: 4200 });
  H.tin = (x) => tin.them([{ k: "day", r: x.a, b: A.short(x.b.show) }]);
  let guiCu = {};
  function chuyen() {
    const m = D.meta, rows = H.rows(), l = suKien({ D, m, rows });
    if (l.some((x) => x.k === "vao")) keu("vao");
    if (l.some((x) => x.k === "ra")) keu("ra");
    if (l.some((x) => x.k === "muc")) (keu("dich"), tren.kim({ so: 50 }), setTimeout(() => tren.kim(null), 5000));
    if (l.some((x) => x.k === "xong")) keu("trai");
    // Phòng chờ đã thấy bạn đáp xuống sân nên không cần thêm chữ
    if (m.status !== "wait" && !A.isOver(m)) tin.them(l);
    if (m.pace === "gv" && m.status === "run") {
      const i = (D.state || {}).i || 0, n = rows.filter((r) => r.items[i] && r.items[i].v != null).length;
      if (guiCu.i === i && n > guiCu.n) keu("bam");
      guiCu = { i, n };
    }
  }

  /* ================= VIỆC ================= */
  const NHA = `arena.html${/che-do=dien-tap/.test(location.search) ? "?che-do=dien-tap&dev=1" : ""}`;
  const phongTo = () => {
    document.fullscreenElement ? document.exitFullscreen() : (goc.requestFullscreen || goc.webkitRequestFullscreen || (() => {})).call(goc);
  };
  let buocT = 0;
  const hsR = () => H.rows().find((x) => x.uid === hsX), moB = (k) => ((mo = mo === k ? "" : k), dauVe(), leVe());
  // Hỏi lại trước khi kết thúc nếu còn bạn chưa xong
  const hoiKet = async () => {
    const c = V.ban.length - V.caLop.xong;
    if (c && !(await C.hoi({ ten: "Kết thúc phiên", chu: V.khu === "tinh" ? `Còn **${c} bạn** chưa lên đỉnh. Phần các em đã vững vẫn được ghi nhận. Dừng ở đây?` : V.khu === "san" ? "Dừng trận cho cả lớp?" : `Còn **${c} bạn** chưa làm xong. Các câu đã trả lời vẫn được tính. Kết thúc cho cả lớp?`, co: "Kết thúc", khong: "Chưa" }))) return;
    return H.end();
  };
  const VIEC = {
    step: () => {
      (D.state || {}).pk && H.pickOff();
      if (A.khu(D.meta) === "san" && !xemKet) return VIEC.san();
      if (!A.isOver(D.meta)) return D.meta.status === "run" && D.meta.pace !== "gv" ? hoiKet() : H.step();
      // Vinh danh → Tổng kết → từng câu chữa → về Tổng kết. Bấm đúp không nhảy hai bước
      if (Date.now() - buocT < 450) return;
      buocT = Date.now();
      if ((D.state || {}).rv != null) return H.review(1);
      if (!xemKet && H.rows().length) return (xemKet = true), ve();
      if (H.rows().length) H.review(1);
    },
    san: async () => {
      const v = tro && tro.viec && tro.viec();
      if (D.meta.status === "wait") return H.rows().length && H.start();
      if (!v || v.off || Date.now() - buocT < 450) return;
      buocT = Date.now();
      if (v.k === "tongket") return A.isOver(D.meta) ? ((xemKet = true), ve()) : ((henKet = true), H.end()); // trò tự hết mà phiên còn mở: đóng phiên rồi sang thẳng Tổng kết
      if (v.hoi && !(await C.hoi({ ten: v.ten, chu: typeof v.hoi === "string" ? v.hoi : "Làm bước này cho cả lớp?", nguy: false }))) return;
      tro.lam(v.k);
    },
    back: () => {
      if (!A.isOver(D.meta)) return;
      const rv = (D.state || {}).rv;
      if (rv != null) return rv > 0 ? H.review(-1) : H.reviewAt(null);
      if (xemKet) ((xemKet = false), (tung = false), ve());
    },
    dong: () => H.reviewAt(null),
    chua: () => H.review(1),
    an: () => ((anDa = !anDa), ve()),
    phat: () => ((xemKet = false), (tung = true), (manK = ""), ve()),
    thoat: () => (location.href = `${NHA}#/baocao/${ma}`),
    dongP: async () => {
      const n = V.ban.length;
      if (await C.hoi({ ten: "Đóng phòng", chu: n ? `**${n} bạn** đang chờ sẽ ra khỏi phòng. Đóng phòng này?` : "Đóng phòng này? Mã phòng sẽ **không** dùng được nữa.", co: "Đóng phòng", khong: "Chờ tiếp" })) (await H.end(), (location.href = `${NHA}#/lichsu`));
    },
    end: hoiKet,
    ket2: () => H.end(),
    the: (b) => ((the = b.dataset.i), ve()),
    tkt: (b) => ((K.tk.the = b.dataset.i), ve()),
giao: () => ((K.tk.giao = !K.tk.giao), ve()),
    giaoS: () => (location.href = `${NHA}#/baocao/${ma}/sai`),
    giaoC: () => (location.href = `${NHA}#/giao/${D.meta.set}`),
    lai: () => (location.href = `${NHA}#/tochuc/${D.meta.set}`),
    cau: (b) => H.reviewAt(Number(b.dataset.i)),
    pick: () => H.pick(),
    goiX: () => H.pickOff(),
    nhac1: () => H.nhac(),
    dongT: () => moThe(""),
    goiHs: () => { const id = hsX; moThe(""); goiThang = id; H.pick(id); },
    nhacHs: () => H.nhac([hsX]),
    khoaHs: () => H.khoa(hsR()),
    gioHs: () => H.gioRieng(hsR(), (Number(hsR().ctl.x) || 1) > 1 ? 1 : 1.5),
    moiHs: async () => { const r = hsR(); if (r && (await C.hoi({ ten: "Mời ra", chu: `Mời **${r.show}** ra khỏi phòng? Bài làm của em trong phiên này bị xoá.`, co: "Mời ra" }))) (moThe(""), H.moiRa(r)); },
    auto: () => H.setAuto(!(D.state || {}).auto),
    pause: () => H.pause(),
    // Sân chơi: giữ nguyên màn công bố đáp án để giảng, bấm lại thì chơi tiếp
    giang: () => (tro && tro.dung(!tro.dangDung()), setTimeout(dauVe, 300)),
    fs: phongTo,
    em: () => H.upd({ "meta/cfg/em": !cfg().em }),
    chude: () => moB("chude"),
    tro: () => moB("tro"),
    doiCd: (b) => H.upd({ "meta/cfg/cd": b.dataset.i }),
    henB: () => ((henT = Date.now() + henP * 60000), ve()),
    henH: () => ((henT = 0), ve()),
    tieng: () => moB("tieng"),
    tatTieng: () => { const t = coTieng() && !AN.vuaMo(); AN.tat(t, "nhac"); AN.tat(t, "hieu"); dauVe(); leVe(); }, // phím M: tắt, bật cả hai
    tiengN: () => { const on = AN.dangTat("nhac"); AN.tat(!on, "nhac"); dauVe(); leVe(); },
    tiengH: () => { const on = AN.dangTat("hieu"); AN.tat(!on, "hieu"); on && keu("nhan"); dauVe(); leVe(); },
    tiengEm: () => H.upd({ "meta/cfg/nhacHs": cfg().nhacHs === false }),
    phao: () => { [[260, -66], [1340, -114]].forEach(([x, g]) => tren.phao(x, cao + 8, { goc: g, luc: 1.35, so: 70 })); keu("chuoi", { bac: 5 }); },
    sucB: (b) => ((mo = ""), H.boost(Number(b.dataset.k2), Number(b.dataset.d)), keu("nhan")),
    them: () => H.more(15),
    themP: () => Number(cfg().total) && H.moreAll(120).then(() => u.toast("Đã thêm 2 phút.", "ok", 2200)),
    cm: () => u.copy(ma).then(() => u.toast("Đã sao chép mã.", "ok")),
    cdc: () => u.copy(`https://${A.diaChi()}`).then(() => u.toast("Đã sao chép địa chỉ.", "ok"))
  };
  function lam(a, b) {
    const n = b || u.$(`[data-a="${a}"]`);
    if (!D || !D.meta || !VIEC[a] || (n && n.disabled)) return;
    if (!n && !["step", "back", "goiX", "dongT", "pick", "nhac1", "themP", "auto", "pause", "them", "tatTieng", "fs"].includes(a)) return;
    VIEC[a](n);
  }
  function gan() {
    document.addEventListener("click", (e) => {
      if (e.target.closest(".modal-bg,.hh")) return;
      const b = e.target.closest("[data-a]");
      if (b) return b.blur && b.blur(), lam(b.dataset.a, b);
      const h = e.target.closest("[data-hs]");
      if (h) return moThe(h.dataset.hs);
      if (hsX && !e.target.closest(".hs")) moThe("");
      if (mo && !e.target.closest(".mn,.tg")) moB(mo);
    });
    document.addEventListener("input", (e) => { if (e.target.dataset.v === "loa") AN.amLuong(e.target.value / 100); });
    document.addEventListener("change", (e) => { if (e.target.dataset.v === "henP") ((henP = Number(e.target.value)), nho("hen", String(henP))); });
    // Yên chuột ba giây thì ẩn con trỏ
    let h = 0;
    const thuc = () => { goc.classList.remove("an"); clearTimeout(h); h = setTimeout(() => goc.classList.add("an"), 3000); };
    ["pointermove", "pointerdown"].forEach((k) => document.addEventListener(k, thuc));
    document.addEventListener("keydown", (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector(".modal,.hh") || /^(SELECT|INPUT)$/.test(e.target.tagName)) return;
      const m = D && D.meta, chay = m && m.status === "run" && !A.isOver(m), tu = chay && m.pace !== "gv", nh = tu && A.khu(m) === "nhip" && m.mode === "toc";
      const k = { " ": "step", ArrowRight: "step", PageDown: "step", Enter: "step", ArrowLeft: "back", PageUp: "back", g: chay ? "pick" : "", a: chay && !tu ? "auto" : "", p: chay || (m && m.status === "pause") ? "pause" : "", m: "tatTieng", f: "fs", n: tu ? "nhac1" : "", t: chay ? (tu ? "themP" : "them") : "", h: m && A.isOver(m) ? "an" : "", Escape: hsX ? "dongT" : mo ? mo : m && A.isOver(m) && (D.state || {}).rv != null ? "dong" : (D && (D.state || {}).pk && "goiX") || "" }[e.key.length === 1 ? e.key.toLowerCase() : e.key];
      if (nh && ["1", "2", "3"].includes(e.key)) return (the = ["xep", "cau", "theo"][e.key - 1]), ve();
      if (nh && e.key.toLowerCase() === "c") { const b = u.$('[data-l="ca"]'); return b && b.click(); }
      if (/^Arrow(Up|Down)$/.test(e.key) && man && man.cuon) return e.preventDefault(), man.cuon(e.key === "ArrowUp" ? -1 : 1);
      const tl = /^Arrow(Up|Down)$/.test(e.key) && u.$("[data-tl]");
      if (tl && tl._keo) return e.preventDefault(), tl._keo.di((e.key === "ArrowUp" ? -0.45 : 0.45) * tl.clientHeight);
      if (!k) return;
      e.preventDefault();
      // Bút trình chiếu bấm "tiếp" lúc cả lớp đang tự làm: không kết thúc trận, trừ khi mọi bạn đã xong
      if (k === "step" && tu && A.khu(m) !== "san") return u.$('[data-a="ket2"]') && H.end();
      lam(k);
    });
    thuc();
  }

  window.addEventListener("resize", () => (co1(), boYen(canh), clearTimeout(co1.h), (co1.h = setTimeout(() => (ve(), canh && !dong && setTimeout(() => canh && !dong && chupYen(canh), 1500)), 200))));
  (async function init() {
    datMau("sandau");
    co1();
    await S.ready;
    if (L360.isLocal) await S.auth.signInTeacher();
    if (!ma || !S.auth.user || S.auth.user.anonymous) return loi("Chưa đăng nhập giáo viên", "Mở màn chiếu từ trang điều khiển của 360° Arena, trên cùng trình duyệt.");
    H.open(ma, { onDraw: ve });
    H.mang((v) => {
      const e = co.mang || (co.mang = co.appendChild(u.html(`<div class="o-m" role="status"></div>`)));
      e.innerHTML = v ? "" : `<p>Mất mạng, đang nối lại. Bài các em đã gửi vẫn còn đủ.</p>`;
      if (v) u.toast("Đã nối lại mạng.", "ok", 2500);
    });
    gan();
    const son = A.every(() => {
      const s = JSON.stringify(D && [D.meta, D.state, D.p, D.ans, D.done, D.gr, D.pw, D.viol, D.back, D.san, u.entries(D.on).map(([k, x]) => [k, !!(x || {}).t]), u.entries(D.ctl).map(([k, x]) => [(x || {}).tm, (x || {}).x, (x || {}).lock])]);
      if (s !== sig) {
        sig = s;
        ve();
        if (D && D.meta) (chuyen(), goi(), nhip());
      }
      if (D && D.meta) H.work(H.rows());
    }, 260);
    // Mã sai hoặc phiên của tài khoản khác: máy chủ từ chối mà nhánh nghe không báo, nên hỏi riêng một lần
    S.get(A.p(ma, "meta")).then((m) => m || D || ve(), (e) => /permission/i.test(`${(e || {}).code} ${(e || {}).message}`) && !D && ve());
    S.onSlow(A.p(ma), (v) => {
      D = v;
      if (v) ((v.code = ma), (v.__n = ++nth), A.hyd(v), H.data(v), v.meta && bieuCam());
      son();
    });
    setInterval(nhip, 200);
    setInterval(() => D && D.meta && chuyen(), 2000);
  })();
})();
