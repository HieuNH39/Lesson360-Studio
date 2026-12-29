/* 360° Arena – đồ dùng chung cho màn chiếu và trang điều khiển: biểu tượng, cách đọc giây, số chạy, chuyện vừa xảy ra, dòng tin.
     BG.suKien()  so hai lần dữ liệu để biết ai vào, ra, rời màn hình, mất mạng, đã xong, đúng liền, lên trại, lên đỉnh
     BG.tin(el)   dòng tin: mỗi lúc một viên nhỏ, nhiều bạn cùng một việc thì gộp
     BG.so(e, b)  chữ số chạy tới giá trị mới
   Các bảng của màn chiếu nằm ở js/arena/*.js. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const A = L360.Arena;
  const S = L360.store;
  const N = L360.Nhin;
  const BG = (L360.BG = {});
  const NF = new Intl.NumberFormat("vi-VN"), vn = (BG.vn = (x) => NF.format(Math.round(x)));
  const yen = () => !!(window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches);
  const I = (p, w = 24) => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const IC = (BG.IC = {
    vao: I('<path d="M13 4h5a1.500 1.500 0 0 1 1.500 1.500v13A1.500 1.500 0 0 1 18 20h-5M4 12h10M10.500 8l4 4-4 4"/>'),
    ra: I('<path d="M11 4H6a1.500 1.500 0 0 0-1.500 1.500v13A1.500 1.500 0 0 0 6 20h5M10 12h10M16.500 8l4 4-4 4"/>'),
    roi: I('<path d="M4 4l16 16M9.800 5.800A9 9 0 0 1 12 5.500c4 0 7 2.300 9 6.500a14 14 0 0 1-2.500 3.600M6.200 7.600A14 14 0 0 0 3 12c2 4.200 5 6.500 9 6.500 1.500 0 2.900-.3 4.100-.9"/>'),
    mat: I('<path d="M4 4l16 16M5 12.500a10 10 0 0 1 4.200-2.600M12.500 9.500c2.500.1 4.800 1.200 6.500 3M8.500 16a5 5 0 0 1 5.500-.9M12 19.500h.01"/>'),
    xong: I('<path d="M5 12.500l4.500 4.500L19 7.500"/>'),
    dinh: I('<path d="M6 21V4h12l-3 4 3 4H6"/>'),
    trai: I('<path d="M12 5L3 19h18zM12 5v14M9 19l3-5 3 5"/>'),
    chuoi: I('<path d="M12 3c1 3.500 5.500 5.500 5.500 10.500a5.500 5.500 0 0 1-11 0c0-2 .8-3.300 2-4.500.3 1.500 1 2.300 2 2.700C10 9 10.300 6 12 3z"/>'),
    day: I('<path d="M7 3v7a5 5 0 0 0 10 0V8.500M14.500 11L17 8.500l2.500 2.500"/>'),
    kho: I('<path d="M12 8v5M12 16.500h.01M10.500 4.500L3 18a1.700 1.700 0 0 0 1.500 2.500h15A1.700 1.700 0 0 0 21 18L13.500 4.500a1.700 1.700 0 0 0-3 0z"/>')
  });

  const giay = (ms) => { const s = Math.max(0, Math.round(ms / 1000)); return s < 60 ? `${s} giây` : `${Math.floor(s / 60)} phút${s % 60 ? ` ${s % 60} giây` : ""}`; };
  const dongHo = (ms) => { const s = Math.max(0, Math.floor(ms / 1000)); return `${Math.floor(s / 60)}:${u.pad(s % 60)}`; };
  BG.giay = giay;

  /* ---------- Số chạy ---------- một vòng lặp chung */
  const chay = new Set();
  let vong = 0, luot = 0;
  const lap = (t) => {
    vong = 0;
    // số chạy 30 nhịp một giây là đủ mượt, đỡ một nửa công vẽ chữ
    if (luot && t - luot < 30) return void (vong = requestAnimationFrame(lap));
    luot = t;
    chay.forEach((x) => {
      if (!x.t0) x.t0 = t;
      const k = Math.min(1, (t - x.t0) / x.ms), v = x.a + (x.b - x.a) * (1 - Math.pow(1 - k, 3));
      x.e.textContent = vn(v);
      if (k >= 1 || !x.e.isConnected) (chay.delete(x), (x.e._so = null));
    });
    if (chay.size) vong = requestAnimationFrame(lap);
  };
  BG.so = (e, b, ms = 700) => {
    const a = Number(e.dataset.v || 0);
    if (a === b && (e._so || e.textContent === vn(b))) return; // đã đúng số, hoặc đang chạy tới đúng số ấy
    e.dataset.v = b;
    if (e._so) chay.delete(e._so);
    if (a === b || !ms || yen()) return void (e.textContent = vn(b));
    chay.add((e._so = { e, a, b, ms, t0: 0 }));
    if (!vong) vong = requestAnimationFrame(lap);
  };

  /* ================= DÒNG TIN ================= */
  /* So hai lần dữ liệu liên tiếp để biết chuyện gì vừa xảy ra. Trả về [{ k, r, … }]
     k: vao, ra, roi (đã quay lại, kèm giay), dangroi, mat, lai (nối lại), xong, chuoi (n), chang (n: vừa qua chặng thứ mấy), trai (n: 25|50|75, phiên theo luật cũ), dinh, muc (cả lớp đạt mục tiêu) */
  BG.suKien = () => {
    let cu = null, muc = false;
    return ({ D, m, rows }) => {
      const tin = [], nay = {}, now = S.now(), khu = A.khu(m), chay = m.status === "run";
      rows.forEach((r) => {
        const v = r.viol[r.viol.length - 1], x = (nay[r.uid] = { r, on: !!r.on, fin: !!r.fin, v: r.viol.length, bk: r.viol.filter((q) => q.back).length, lau: v && !v.back ? now - v.t : 0, bao: 0, st: r.streak || 0, tr: r.tinh ? r.tinh.trai : 0, off: 0 }), c = cu && cu[r.uid];
        if (!cu) return void (x.bao = 1);
        if (!c) return tin.push({ k: "vao", r });
        x.bao = c.v === x.v ? c.bao : 0;
        x.off = x.on ? 0 : c.off || now;
        x.mb = c.mb;
        if (x.fin && !c.fin) tin.push(khu === "tinh" ? { k: "dinh", r } : { k: "xong", r });
        else if (r.tinh && x.tr > c.tr && !r.tinh.dinh && (A.chang(m) || x.tr < 4)) tin.push(A.chang(m) ? { k: "chang", r, n: x.tr } : { k: "trai", r, n: x.tr * 25 });
        else if (khu === "nhip" && x.st > c.st && [5, 8, 12, 16, 20].includes(x.st)) tin.push({ k: "chuoi", r, n: x.st });
        if (m.kind === "home" || !chay || x.fin) return;
        if (x.bk > c.bk && v.back && v.back - v.t >= 1500) tin.push({ k: "roi", r, giay: v.back - v.t });
        else if (x.lau > 6000 && !x.bao) (tin.push({ k: "dangroi", r }), (x.bao = 1));
        // Mất kết nối quá 6 giây mới báo, để mạng chớp tắt không gây ồn
        if (!x.on && now - x.off > 6000 && !x.mb && !x.lau) (tin.push({ k: "mat", r }), (x.mb = 1));
        if (x.on && x.mb) (tin.push({ k: "lai", r }), (x.mb = 0));
      });
      if (cu) Object.keys(cu).forEach((id) => nay[id] || tin.push({ k: "ra", r: cu[id].r }));
      if (khu === "tinh" && rows.length) {
        const ok = A.climb(rows, m).ok;
        if (ok && !muc && cu) tin.push({ k: "muc" });
        muc = ok;
      }
      cu = nay;
      return tin;
    };
  };
  const CHU = {
    vao: (t) => `${t} vào phòng`, ra: (t) => `${t} đã rời phòng`, roi: (t, x) => `${t} rời màn hình ${giay(x.giay)}`, dangroi: (t) => `${t} đang rời màn hình`, mat: (t) => `${t} mất kết nối`, lai: (t) => `${t} đã nối lại`,
    xong: (t) => `${t} đã xong`, dinh: (t) => `${t} đã lên đỉnh`, chang: (t, x) => `${t} qua chặng ${x.n}`, trai: (t, x) => `${t} tới trại ${x.n}%`, chuoi: (t, x) => `${t} đúng ${x.n} câu liền`, day: (t, x) => `${t} thả dây cho ${x.b}`, muc: () => "Cả lớp đã đạt mục tiêu!"
  };
  const HINH = { vao: "vao", ra: "ra", roi: "roi", dangroi: "roi", mat: "mat", lai: "vao", xong: "xong", dinh: "dinh", trai: "trai", chang: "trai", chuoi: "chuoi", day: "day", muc: "dinh" };
  // Dòng tin: mỗi lúc tối đa `so` tin, nhiều bạn cùng một việc thì gộp "Hải Yến và 5 bạn vào phòng"
  BG.tin = (el, { so = 3, lau = 6500 } = {}) => {
    const cho = [];
    let hen = 0;
    el.classList.add("dt");
    const day = () => {
      hen = 0;
      if (!cho.length) return;
      const k = cho[0].k, l = k === "roi" || k === "trai" || k === "chang" || k === "chuoi" || k === "day" ? [cho[0]] : cho.filter((x) => x.k === k);
      l.forEach((x) => cho.splice(cho.indexOf(x), 1));
      const x = l[0], ten = x.ten ? `<b>${u.esc(x.ten)}</b>${l.length > 1 ? ` và ${l.length - 1} bạn` : ""}` : "";
      const e = u.html(`<p class="dt-m" data-k="${k}">${IC[HINH[k]]}<span>${CHU[k](ten, Object.assign({}, x, { b: x.b ? `<b>${u.esc(x.b)}</b>` : "" }))}</span></p>`);
      el.prepend(e);
      while (el.children.length > so) el.lastElementChild.remove();
      setTimeout(() => (e.classList.add("di"), setTimeout(() => e.remove(), 350)), lau);
      if (cho.length) hen = setTimeout(day, 850);
    };
    return {
      them(l) {
        l.forEach((x) => cho.push(Object.assign({}, x, { ten: x.r ? A.short(x.r.show) : "" })));
        if (cho.length > 24) cho.splice(0, cho.length - 24);
        if (cho.length && !hen) hen = setTimeout(day, 260);
      },
      xoa() { clearTimeout(hen); hen = 0; cho.length = 0; if (el.firstChild) el.innerHTML = ""; },
      huy() { clearTimeout(hen); el.innerHTML = ""; }
    };
  };
})();
