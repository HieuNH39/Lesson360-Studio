/* 360° Arena – máy học sinh: khung dùng chung cho mọi màn.
   Các lớp chỉ dựng một lần rồi giữ nguyên suốt trận: cảnh chủ đề → màn che → thanh đầu → màn đang mở → lớp bay (điểm, bột màu, biểu cảm).
   Đổi màn chỉ thay phần giữa nên cảnh, nhạc và thanh điểm không bị dựng lại, chạm vào đâu là có phản hồi ngay ở khung hình kế tiếp. */
(function () {
  const L360 = window.L360, u = L360.u;
  const HS = (L360.HS = L360.HS || {});
  const de = document.documentElement;
  const nho = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} return null; };
  HS.nho = nho;
  HS.nghi = (ms) => new Promise((r) => setTimeout(r, ms));
  HS.so = (n) => Math.round(Number(n) || 0).toLocaleString("vi-VN");
  HS.phut = (s) => `${Math.floor(Math.max(0, s) / 60)}:${u.pad(Math.floor(Math.max(0, s) % 60))}`;
  HS.iOS = /iPhone|iPad/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  const mq = window.matchMedia ? matchMedia("(prefers-reduced-motion:reduce)") : { matches: false };
  // Đứng yên: máy đặt giảm chuyển động, phòng thi, hoặc thầy cô chọn giao diện nghiêm túc
  HS.nghiem = false;
  HS.yen = () => mq.matches || HS.nghiem;
  HS.doc = () => innerHeight > innerWidth * 1.02 || innerWidth < 720;

  /* ---------- Biểu tượng: một bộ nét duy nhất, 24×24, nét 2 ---------- */
  const IC = {
    tiep: '<path d="M5 12h14M13 6l6 6-6 6"/>', lui: '<path d="M19 12H5M11 6l-6 6 6 6"/>', trai: '<path d="M14.500 6l-6 6 6 6"/>', phai: '<path d="M9.500 6l6 6-6 6"/>',
    dung: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', sai: '<path d="M6.500 6.500l11 11M17.500 6.500l-11 11"/>', cong: '<path d="M12 5v14M5 12h14"/>',
    loa: '<path d="M4 9.500v5h3.600L12 18.500v-13L7.600 9.500z"/><path d="M15.800 9.200a4 4 0 0 1 0 5.600M18.400 6.800a7.400 7.400 0 0 1 0 10.400"/>', loatat: '<path d="M4 9.500v5h3.600L12 18.500v-13L7.600 9.500z"/><path d="M16.500 9.500l5 5M21.500 9.500l-5 5"/>',
    doc: '<path d="M4 5.500c3-1.200 5.600-1 8 .700 2.400-1.700 5-1.900 8-.700v12.800c-3-1.200-5.600-1-8 .700-2.400-1.700-5-1.900-8-.700z"/><path d="M12 6.200V19"/>', chu: '<path d="M3 18l4.500-12L12 18M4.600 14h5.800"/><path d="M14 18l2.700-7 2.800 7M15 15.700h3.600"/>',
    phong: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', gio: '<circle cx="12" cy="13" r="7.500"/><path d="M12 9v4.200l2.600 1.600M9.500 2.500h5"/>', keo: '<path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01" stroke-width="3"/>',
    khoa: '<rect x="5" y="11" width="14" height="9" rx="2.500"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', nghi: '<path d="M9 6v12M15 6v12" stroke-width="3"/>', mang: '<path d="M3 9.500a13 13 0 0 1 18 0M6.200 13a8.400 8.400 0 0 1 11.600 0M9.400 16.400a3.800 3.800 0 0 1 5.200 0"/><path d="M12 19.500h.01" stroke-width="3"/>', matmang: '<path d="M3 9.500a13 13 0 0 1 5-3M21 9.500a13 13 0 0 0-8.500-3.600M6.200 13a8.400 8.400 0 0 1 3.600-2.200M9.400 16.400a3.800 3.800 0 0 1 5.200 0M4 4l16 16"/><path d="M12 19.500h.01" stroke-width="3"/>',
    tudo: '<path d="M12 8.500V7a2.300 2.300 0 1 0-2.300-2.300"/><path d="M12 8.500l8.300 6.300c1.200.9.600 2.700-.9 2.700H4.600c-1.500 0-2.100-1.800-.9-2.700z"/>', xucxac: '<rect x="4" y="4" width="16" height="16" rx="4.500"/><path d="M8.700 8.700h.01M15.300 15.300h.01M15.300 8.700h.01M8.700 15.300h.01M12 12h.01" stroke-width="2.800"/>',
    nui: '<path d="M2.500 19.500L9 7l4 7 2.500-4 6 9.500z"/><path d="M7.300 10.300L9 12l1.700-1.800"/>', trai2: '<path d="M12 5L3 19.500h18z"/><path d="M12 11.500l-4 8M12 11.500l4 8M12 5V2.500"/>', co: '<path d="M6 21V4M6 4.500c4-2 7 2 12 0v9c-5 2-8-2-12 0"/>',
    lap: '<path d="M4 11a8 8 0 0 1 13.700-4.700L20 8.500M20 4v4.500h-4.500M20 13a8 8 0 0 1-13.700 4.700L4 15.500M4 20v-4.500h4.500"/>', the: '<rect x="4" y="7.500" width="12" height="13" rx="2.500"/><path d="M8.500 4h9.200A2.300 2.300 0 0 1 20 6.300V16"/>', nha: '<path d="M4 11l8-7 8 7v8.500a1 1 0 0 1-1 1h-4.500v-6h-5v6H5a1 1 0 0 1-1-1z"/>',
    lua: '<path d="M12 3c.6 3.700 5.500 5.600 5.500 10.800A5.500 5.500 0 0 1 12 19.500a5.500 5.500 0 0 1-5.500-5.700c0-2 .9-3.300 2-4.300.2 1.500.9 2.300 1.700 2.600C9.700 8.700 10.300 5.500 12 3z"/>', sao: '<path d="M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900-4.300-4.100 5.900-.8z"/>',
    luoi: '<rect x="4" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="13.500" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="4" y="13.500" width="6.500" height="6.500" rx="1.500"/><rect x="13.500" y="13.500" width="6.500" height="6.500" rx="1.500"/>', tin: '<circle cx="12" cy="12" r="8.500"/><path d="M12 11v5M12 8h.01"/>', but: '<path d="M4.500 19.500l1-4L16.700 4.300a1.700 1.700 0 0 1 2.400 0l.6.600a1.700 1.700 0 0 1 0 2.400L8.500 18.500z"/>',
    tai: '<path d="M12 4v11M7 10.500l5 5 5-5M5 20h14"/>', anh: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.500"/>', nguoi: '<circle cx="12" cy="8.500" r="4"/><path d="M4.500 20c.8-3.700 3.800-5.500 7.500-5.500s6.700 1.800 7.500 5.500"/>', dau: '<path d="M6 3.500h12V20l-6-4.200L6 20z"/>',
    x2: '<path d="M4 8l7 8M11 8l-7 8M14.500 9.500c.2-1.700 1.300-2.500 2.700-2.500 1.500 0 2.600.9 2.600 2.400 0 2.600-5.300 3.600-5.300 7.100h5.500"/>', bang: '<path d="M18 5L6 19"/><circle cx="7.500" cy="7.500" r="2.800"/><circle cx="16.500" cy="16.500" r="2.800"/>', khien: '<path d="M12 3l7.500 2.500v6c0 4.500-3 7.600-7.500 9.500-4.500-1.900-7.500-5-7.500-9.500v-6z"/><path d="M8.800 11.800l2.300 2.300 4.200-4.400"/>', cong300: '<path d="M7 5v8M3 9h8"/><path d="M13.500 19.500l3.700-9 3.800 9M14.800 16.500h5"/>', chia: '<path d="M12 15V4M7.500 8L12 3.500 16.500 8M5 13v6.500h14V13"/>', thoat: '<path d="M14 4H6a1.500 1.500 0 0 0-1.500 1.500v13A1.500 1.500 0 0 0 6 20h8M10 12h10.500M17 8.500l3.500 3.500-3.500 3.500"/>', noi: '<path d="M4 6h5v5H4zM15 13h5v5h-5zM9 8.500c5 0 1 7 6 7"/>'
  };
  HS.ic = (k, c = "") => `<svg class="ic ${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.100" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k] || ""}</svg>`;
  // Nút: c = "chinh" (việc chính của màn, mỗi màn một nút), "phu" (việc phụ), "tron" (chỉ có biểu tượng)
  HS.nut = (id, chu, c = "chinh", ic = "", them = "") => `<button type="button" class="nut ac-btn ${c} ${c.includes("chinh") ? "" : "ghost"}" ${id ? `id="${id}"` : ""} ${them}>${ic && !/^>/.test(ic) ? HS.ic(ic) : ""}<span>${chu}</span>${/^>/.test(ic) ? HS.ic(ic.slice(1)) : ""}</button>`;
  // Sợi bột xoắn hai màu: dấu riêng của Arena, dùng làm vạch dưới tên màn, vòng chờ
  HS.soi = (w = 120, n = 6) => {
    const d = (o) => { let s = `M0 ${8 + o * 5}`; for (let i = 0; i < n; i++) { const a = (w / n) * i, b = w / n, q = (i % 2 ? -1 : 1) * o; s += `C${(a + b * 0.35).toFixed(1)} ${8 + q * 5} ${(a + b * 0.65).toFixed(1)} ${8 - q * 5} ${(a + b).toFixed(1)} ${8 - q * 5}`; } return s; };
    return `<svg class="soi" viewBox="-4 0 ${w + 8} 16" width="${w}" aria-hidden="true"><path d="${d(1)}"/><path d="${d(-1)}"/></svg>`;
  };
  HS.cho = (t) => `<div class="cho-tai" role="status">${HS.soi(96, 4)}<p>${t}</p></div>`;

  /* ---------- Màu ---------- */
  const rgb = (h) => { const x = parseInt(String(h).replace("#", "").replace(/^(.)(.)(.)$/, "$1$1$2$2$3$3"), 16); return [x >> 16, (x >> 8) & 255, x & 255]; };
  const hex = (a) => "#" + a.map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, "0")).join("");
  const tron = (a, b, k) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * k)); };
  const sang = (h) => { const [r, g, b] = rgb(h).map((v) => ((v /= 255), v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4))); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const tuong = (a, b) => { const x = sang(a), y = sang(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  // Đẩy màu c về phía "ve" tới khi đọc được trên nền n
  const ro = (c, n, muc, ve) => { let x = c; for (let i = 0; i < 24 && tuong(x, n) < muc; i++) x = tron(x, ve, 0.08); return x; };
  Object.assign(HS, { tron, tuong, rgba: (h, a) => `rgba(${rgb(h).join(",")},${a})` });

  /* ---------- Dựng khung ---------- */
  let goc, lopCanh, lopDau, lopMan, lopBay, canh = null, cdId = "", man = null, viec = [];
  HS.dung = (app) => {
    app.innerHTML = `<div class="hs"><div class="hs-canh" aria-hidden="true"></div><div class="hs-phu" aria-hidden="true"></div><header class="hs-dau" hidden></header><main class="hs-man"></main><div class="hs-bay" aria-hidden="true"></div><div class="hs-bao" role="status" aria-live="polite"></div></div>`;
    goc = app.firstElementChild;
    [lopCanh, , lopDau, lopMan, lopBay, HS.lopBao] = goc.children;
    HS.goc = goc;
    HS.lopDau = lopDau;
    // Bàn phím ảo che nửa dưới: báo chiều cao còn lại để nút Trả lời luôn nằm trên bàn phím
    const vv = window.visualViewport;
    if (vv) {
      const f = () => { const k = Math.max(0, innerHeight - vv.height - vv.offsetTop); goc.style.setProperty("--phim", (k > 90 ? k : 0) + "px"); goc.classList.toggle("go", k > 90); };
      vv.addEventListener("resize", f);
      vv.addEventListener("scroll", f);
    }
    document.addEventListener("pointerdown", (e) => { const b = e.target.closest && e.target.closest(".nut,.tron"); if (b && !b.disabled && !b.dataset.im) HS.am("bam"); }, { passive: true });
  };

  /* ---------- Chủ đề ---------- */
  HS.chuDe = (id, { nghiem = false, dong = true } = {}) => {
    const C = L360.Canh, c = C ? C.get(id) : { id: "", mau: {} }, m = Object.assign({ nen: "#0F1B2D", nen2: "#1B3350", phien: "#12213A", chu: "#F6F3EA", chu2: "#B9C5D6", nhan: "#FFB84D", nhan2: "#5CC8BE", chuNhan: "#2A1702", vien: "#33486A", o: ["#2C4E86", "#1C6374", "#854A33", "#6E5726"], dung: "#1F7046", sai: "#A33A33", dungS: "#5FD08C", saiS: "#FF8A78" }, c.mau);
    const toi = sang(m.phien) < 0.3, muc = toi ? tron(m.phien, "#0A0A12", 0.35) : m.chu, giay = toi ? tron("#FFFDF7", m.nhan, 0.045) : tron("#FFFFFF", m.phien, 0.35);
    const bien = {
      nen: m.nen, nen2: m.nen2, phien: m.phien, "phien-a": HS.rgba(m.phien, 0.94), "phien-m": HS.rgba(m.phien, 0.72), chu: m.chu, chu2: ro(m.chu2 || tron(m.chu, m.phien, 0.3), m.phien, 4.6, m.chu), nhan: m.nhan, nhan2: m.nhan2, "chu-nhan": tuong(m.chuNhan || "#fff", m.nhan) >= 4.5 ? m.chuNhan : tuong("#14111E", m.nhan) > tuong("#fff", m.nhan) ? "#14111E" : "#fff", "nhan-canh": tron(m.nhan, "#0B0710", 0.36), "nhan-ro": ro(m.nhan, m.phien, 4.6, m.chu), vien: m.vien,
      giay, "giay-canh": tron(giay, muc, 0.3), "giay-2": tron(giay, muc, 0.07), "giay-3": tron(giay, muc, 0.16), muc, muc2: ro(tron(muc, giay, 0.34), giay, 4.6, muc),
      dung: ro(toi ? m.dung : m.dungS, "#FFFFFF", 4.6, "#04120B"), sai: ro(toi ? m.sai : m.saiS, "#FFFFFF", 4.6, "#1B0504"), dungs: m.dungS, sais: m.saiS, "dung-nhat": tron(giay, toi ? m.dung : m.dungS, 0.16), "sai-nhat": tron(giay, toi ? m.sai : m.saiS, 0.17), "dung-canh": tron(ro(toi ? m.dung : m.dungS, "#FFFFFF", 4.6, "#04120B"), "#04120B", 0.4)
    };
    m.o.forEach((x, i) => { const d = toi ? tron(x, m.nhan, 0.05) : ro(tron(x, m.chu, 0.45), "#FFFFFF", 4.6, m.chu); bien["o" + (i + 1)] = ro(d, "#FFFFFF", 4.7, "#07060C"); });
    Object.keys(bien).forEach((k) => de.style.setProperty("--" + k, bien[k]));
    de.dataset.nen = toi ? "toi" : "sang";
    HS.nghiem = nghiem;
    goc.classList.toggle("nghiem", nghiem);
    const tc = u.$('meta[name="theme-color"]');
    if (tc) tc.content = m.nen;
    const k = (nghiem ? "" : c.id) + (dong ? "" : "-");
    if (k === cdId) return c;
    cdId = k;
    if (canh) canh.huy();
    canh = null;
    if (!nghiem && C) try { canh = C.dung(lopCanh, c.id, { vai: "may", dong: dong && !mq.matches }); } catch (e) { console.warn(e); }
    HS.canh = canh;
    return c;
  };
  HS.cd = () => cdId.replace("-", "");

  /* ---------- Đổi màn ----------
     ten: tên màn, cũng là tên lớp css; che: độ che cảnh ("" thấy rõ cảnh, "vua", "dam"). Việc dọn dẹp của màn cũ đăng kí bằng HS.don(f). */
  HS.don = (f) => (viec.push(f), f);
  HS.tenMan = () => (man ? man.dataset.ten : "");
  HS.manEl = () => man;
  HS.man = (ten, html, { che = "", dau = false, vao = true } = {}) => {
    viec.splice(0).forEach((f) => { try { f(); } catch (e) { console.warn(e); } });
    if (window.speechSynthesis && speechSynthesis.speaking) speechSynthesis.cancel();
    const cu = man, [t] = ten.split(" ");
    man = document.createElement("section");
    man.className = `man man-${ten}${vao && !HS.yen() ? " vao" : ""}`;
    man.dataset.ten = t;
    man.innerHTML = html;
    if (cu) cu.remove();
    lopMan.append(man);
    lopMan.scrollTop = 0;
    goc.dataset.man = t;
    goc.dataset.che = che;
    lopDau.hidden = !dau;
    if (canh && canh.ngung) canh.ngung(che === "dam");
    return man;
  };
  // Nhân vật sống trong một ô của màn đang mở, tự dọn khi đổi màn
  HS.song = (el, ma, tt = "thuong", o = {}) => {
    if (!el) return { doi() {}, dat() {}, huy() {} };
    const s = L360.TH.song(el, ma, Object.assign({ tt }, o));
    HS.don(() => s.huy());
    return s;
  };
  HS.dau = (ma, co = 48, tt = "thuong") => `<span class="dau-th" style="width:${co}px;height:${co}px">${L360.TH.svg(ma, { khung: "dau", tt })}</span>`;

  /* ---------- Âm thanh ---------- */
  const AN = () => L360.AN;
  HS.am = (ten, o) => { if (HS.nghiem || HS.im || !AN()) return; try { AN().hieu(ten, Object.assign({ cd: HS.cd() }, o)); } catch (e) {} };
  HS.dangTat = () => !AN() || AN().dangTat();
  HS.nutLoa = () => `<button type="button" class="tron loa" data-im="1" aria-label="${HS.dangTat() ? "Bật âm thanh" : "Tắt âm thanh"}">${HS.ic(HS.dangTat() ? "loatat" : "loa")}</button>`;
  HS.ganLoa = (r) => u.$$(".loa", r).forEach((b) => (b.onclick = () => { AN().tat(!HS.dangTat()); u.$$(".loa").forEach((x) => ((x.innerHTML = HS.ic(HS.dangTat() ? "loatat" : "loa")), x.setAttribute("aria-label", HS.dangTat() ? "Bật âm thanh" : "Tắt âm thanh"))); HS.am("bam"); }));

  /* ---------- Chuyển động ---------- */
  const ev = "cubic-bezier(.22,.9,.3,1)";
  HS.ev = ev;
  HS.dong = (el, kf, ms, o = {}) => (el && el.animate && !HS.yen() ? el.animate(kf, Object.assign({ duration: ms, easing: ev, fill: "none" }, o)) : { finished: Promise.resolve(), cancel() {} });
  // Đổi bố cục mà vẫn mượt: đo chỗ cũ, đổi, rồi trượt từ chỗ cũ sang chỗ mới (chỉ dùng transform)
  HS.truot = (els, f, ms = 260) => {
    const a = els.map((e) => e.getBoundingClientRect());
    f();
    els.forEach((e, i) => {
      if (!e.isConnected) return;
      const b = e.getBoundingClientRect(), x = a[i].left - b.left, y = a[i].top - b.top;
      if (Math.abs(x) + Math.abs(y) > 1) HS.dong(e, [{ transform: `translate(${x}px,${y}px)` }, { transform: "none" }], ms);
    });
  };
  HS.chaySo = (el, a, b, ms = 620) => {
    if (!el) return;
    if (HS.yen() || a === b) return void (el.textContent = HS.so(b));
    const t0 = performance.now(), n = (el._n = (el._n || 0) + 1);
    const f = (t) => {
      if (el._n !== n || !el.isConnected) return;
      const k = Math.min(1, Math.max(0, (t - t0) / ms));
      el.textContent = HS.so(a + (b - a) * (1 - Math.pow(1 - k, 3)));
      k < 1 && requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  };
  // Chữ điểm bay theo đường cong từ phiến vừa chọn về thanh điểm
  HS.bayDiem = (tu, den, chu, xong) => {
    if (!tu || !den || HS.yen()) return void (xong && xong());
    const x0 = tu.left + tu.width / 2, y0 = tu.top + tu.height / 2, x1 = den.left + den.width / 2, y1 = den.top + den.height / 2;
    const e = u.html(`<span class="bay-d" style="left:${x0}px;top:${y0}px"><b>${chu}</b></span>`), b = e.firstElementChild;
    lopBay.append(e);
    b.animate([{ transform: "translateY(0) scale(.6)", opacity: 0 }, { transform: "translateY(-14px) scale(1.15)", opacity: 1, offset: 0.24 }, { transform: "translateY(-10px) scale(1)", opacity: 1, offset: 0.46 }, { transform: `translateY(${y1 - y0}px) scale(.5)`, opacity: 1 }], { duration: 860, easing: "cubic-bezier(.4,0,.5,1)", fill: "forwards" });
    e.animate([{ transform: "translateX(0)" }, { transform: "translateX(0)", offset: 0.46 }, { transform: `translateX(${x1 - x0}px)` }], { duration: 860, easing: "cubic-bezier(.3,0,.8,1)", fill: "forwards" }).onfinish = () => (e.remove(), xong && xong());
  };
  /* Bột màu bắn ra: những mẩu bột tròn, dẹt và sợi ngắn theo màu chủ đề. Một canvas dùng chung, chỉ chạy khi có hạt. */
  let cv = null, cx = null, hat = [], rf = 0, tl = 1;
  const mauBot = () => { const s = getComputedStyle(de); return ["--nhan", "--nhan2", "--dungs", "--giay", "--nhan"].map((k) => s.getPropertyValue(k).trim() || "#fff"); };
  HS.no = (x, y, n = 28, { mau, manh = 1, len = 0 } = {}) => {
    if (HS.yen()) return;
    if (!cv) {
      cv = document.createElement("canvas");
      cv.className = "hs-bot";
      cx = cv.getContext("2d");
      goc.append(cv);
    }
    if (!hat.length) ((tl = Math.min(1.5, devicePixelRatio || 1)), (cv.width = innerWidth * tl), (cv.height = innerHeight * tl), (cv.style.display = "block"));
    const m = mau || mauBot(), H = Math.min(900, innerHeight);
    for (let i = 0; i < n; i++) {
      const g = -Math.PI / 2 + (Math.random() - 0.5) * (len ? 1.2 : 2.7), v = H * (0.28 + Math.random() * 0.62) * manh;
      hat.push({ x: x * tl, y: y * tl, vx: Math.cos(g) * v * tl, vy: Math.sin(g) * v * tl, r: (3.5 + Math.random() * 5.5) * tl, a: Math.random() * 6.3, w: (Math.random() - 0.5) * 11, c: m[i % m.length], k: i % 3, t: 0, d: 0.85 + Math.random() * 0.6 });
    }
    if (rf) return;
    let l = performance.now();
    const f = (t) => {
      const q = Math.min(0.033, (t - l) / 1000);
      l = t;
      cx.clearRect(0, 0, cv.width, cv.height);
      hat = hat.filter((p) => (p.t += q) < p.d);
      hat.forEach((p) => {
        p.vy += H * 2.1 * tl * q;
        p.vx *= 1 - 1.5 * q;
        p.x += p.vx * q;
        p.y += p.vy * q;
        p.a += p.w * q;
        cx.globalAlpha = Math.min(1, (p.d - p.t) * 4);
        cx.fillStyle = p.c;
        cx.save();
        cx.translate(p.x, p.y);
        cx.rotate(p.a);
        cx.beginPath();
        p.k === 2 ? (cx.roundRect ? cx.roundRect(-p.r * 1.7, -p.r * 0.38, p.r * 3.4, p.r * 0.76, p.r * 0.38) : cx.rect(-p.r * 1.7, -p.r * 0.38, p.r * 3.4, p.r * 0.76)) : cx.ellipse(0, 0, p.r, p.r * (p.k ? 0.62 : 0.92), 0, 0, 6.3);
        cx.fill();
        cx.restore();
      });
      hat.length ? (rf = requestAnimationFrame(f)) : ((rf = 0), cx.clearRect(0, 0, cv.width, cv.height), (cv.style.display = "none"));
    };
    rf = requestAnimationFrame(f);
  };
  HS.lopBay = () => lopBay;

  /* ---------- Hộp nổi: điện thoại trồi từ dưới lên, máy lớn nằm giữa ---------- */
  HS.hop = (html, { cls = "", ten = "", dong = true, khiDong } = {}) => {
    const truoc = document.activeElement, e = u.html(`<div class="hop-n"><div class="hop ${cls}" role="dialog" aria-modal="true" ${ten ? `aria-label="${u.esc(ten)}"` : ""}>${dong ? `<button type="button" class="tron hop-x" data-x aria-label="Đóng">${HS.ic("sai")}</button>` : ""}${html}</div></div>`);
    const phim = (k) => {
      if (k.key === "Escape" && dong && document.body.lastElementChild === e) (k.stopPropagation(), tat());
      if (k.key === "Tab") { const l = u.$$("button:not([disabled]),a[href],input,textarea", e); if (l.length && !e.contains(document.activeElement)) (k.preventDefault(), l[0].focus()); }
    };
    let xong = false;
    const tat = () => { if (xong) return; xong = true; document.removeEventListener("keydown", phim, true); e.classList.add("ra"); setTimeout(() => e.remove(), HS.yen() ? 0 : 160); truoc && truoc.focus && truoc.isConnected && truoc.focus({ preventScroll: true }); khiDong && khiDong(); };
    document.addEventListener("keydown", phim, true);
    e.addEventListener("click", (k) => { if ((k.target === e && dong) || k.target.closest("[data-x]")) tat(); });
    document.body.append(e);
    const f = u.$(".nut.chinh", e) || u.$("button", e);
    f && f.focus({ preventScroll: true });
    HS.am("mo");
    return { el: e.firstElementChild, tat };
  };

  /* ---------- Dải báo ở mép trên: mất mạng, được gọi tên, cả lớp nhân điểm ---------- */
  const bao = {};
  HS.bao = (k, html, { ms = 0, cls = "" } = {}) => {
    clearTimeout((bao[k] || {}).h);
    if (!html) { const x = bao[k]; delete bao[k]; if (x) (x.e.classList.add("ra"), setTimeout(() => x.e.remove(), 200)); return; }
    let x = bao[k];
    if (!x) { x = bao[k] = { e: document.createElement("div") }; HS.lopBao.append(x.e); }
    x.e.className = "bao-d " + cls;
    if (x.s !== html) x.e.innerHTML = x.s = html;
    if (ms) x.h = setTimeout(() => HS.bao(k), ms);
    return x.e;
  };

  /* ---------- Xem ảnh lớn: chụm hai ngón hoặc chạm đúp để phóng, kéo để xem ---------- */
  HS.xemAnh = (src) => {
    const e = u.html(`<div class="anh-n" role="dialog" aria-modal="true" aria-label="Ảnh phóng to"><img src="${u.esc(src)}" alt="Ảnh trong câu hỏi, đã phóng to" draggable="false"><button type="button" class="tron" aria-label="Đóng ảnh">${HS.ic("sai")}</button><p>Chạm hai lần để phóng to</p></div>`), im = e.firstElementChild;
    let k = 1, x = 0, y = 0, tx = 0, dau = null;
    const P = new Map(), dat = (m) => ((im.style.transition = m ? "transform .22s" : "none"), (im.style.transform = `translate(${x}px,${y}px) scale(${k})`)), het = () => (document.removeEventListener("keydown", ph, true), e.remove()), ph = (v) => v.key === "Escape" && (v.stopPropagation(), het());
    const gh = () => { const w = (im.offsetWidth * (k - 1)) / 2 + 40, h = (im.offsetHeight * (k - 1)) / 2 + 40; x = k === 1 ? 0 : Math.max(-w, Math.min(w, x)); y = k === 1 ? 0 : Math.max(-h, Math.min(h, y)); };
    e.onpointerdown = (v) => { if (v.target.closest("button")) return; P.set(v.pointerId, [v.clientX, v.clientY]); e.setPointerCapture(v.pointerId); const l = [...P.values()]; dau = l.length > 1 ? { d: Math.hypot(l[0][0] - l[1][0], l[0][1] - l[1][1]), k } : { x: v.clientX - x, y: v.clientY - y, x0: v.clientX, y0: v.clientY }; };
    e.onpointermove = (v) => {
      if (!P.has(v.pointerId)) return;
      P.set(v.pointerId, [v.clientX, v.clientY]);
      const l = [...P.values()];
      if (l.length > 1 && dau.d) k = Math.max(1, Math.min(5, (dau.k * Math.hypot(l[0][0] - l[1][0], l[0][1] - l[1][1])) / dau.d));
      else if (dau && dau.x != null && k > 1) ((x = v.clientX - dau.x), (y = v.clientY - dau.y));
      gh(); dat();
    };
    e.onpointerup = e.onpointercancel = (v) => {
      P.delete(v.pointerId);
      if (dau && dau.x0 != null && Math.hypot(v.clientX - dau.x0, v.clientY - dau.y0) < 8 && v.type === "pointerup") {
        const n = Date.now();
        if (n - tx < 320) ((tx = 0), (k = k > 1 ? 1 : 2.4), (x = k > 1 ? (innerWidth / 2 - v.clientX) * 1.2 : 0), (y = k > 1 ? (innerHeight / 2 - v.clientY) * 1.2 : 0), gh(), dat(1));
        else ((tx = n), v.target === e && k === 1 && setTimeout(() => tx === n && het(), 330));
      }
      dau = null;
    };
    e.onwheel = (v) => (v.preventDefault(), (k = Math.max(1, Math.min(5, k * (v.deltaY < 0 ? 1.15 : 0.87)))), gh(), dat());
    u.$("button", e).onclick = het;
    document.addEventListener("keydown", ph, true);
    document.body.append(e);
    u.$("button", e).focus();
  };

  // Lời nhắn ngắn của u.toast dùng chung khuôn với cả trang
  u.toast = (msg, type = "", ms = 2600) => HS.bao("tin", `${type === "bad" ? HS.ic("tin") : type === "ok" ? HS.ic("dung") : ""}<span>${u.esc(msg)}</span>`, { ms, cls: type === "bad" ? "xau" : type === "ok" ? "tot" : "" });
  u.confirm = (msg, ok = "Đồng ý") => new Promise((r) => { let kq = false; const h = HS.hop(`<p class="hop-c">${u.rich(msg)}</p><div class="hop-nut">${HS.nut("", "Thôi", "phu", "", "data-x")}${HS.nut("", u.esc(ok), "chinh", "", "data-ok")}</div>`, { khiDong: () => r(kq) }); u.$("[data-ok]", h.el).onclick = () => ((kq = true), h.tat()); });
})();
