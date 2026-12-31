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
    cup: '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 5.500H3.500V7A4 4 0 0 0 7.500 11M17 5.500h3.500V7a4 4 0 0 1-4 4M12 14v3.500M8 20.500h8M9.500 17.500h5v3h-5z"/>', menu: '<path d="M5 7h14M5 12h14M5 17h14"/>', nhac: '<path d="M9 18V6l10-2v12"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="16.500" cy="16" r="2.500"/>', trong: '<ellipse cx="12" cy="9" rx="8" ry="3.500"/><path d="M4 9v6c0 2 3.600 3.500 8 3.500s8-1.500 8-3.500V9M7 11.800v5.400M12 12.500v6M17 11.800v5.400M14 6.500l5-4"/>', nhom: '<circle cx="9" cy="9" r="3.200"/><path d="M3.500 19c.6-3.200 2.800-4.800 5.500-4.800s4.900 1.600 5.500 4.800M15.500 6.200a3 3 0 0 1 0 5.700M17 14.600c2 .5 3.200 2 3.600 4.400"/>', phong: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', gio: '<circle cx="12" cy="13" r="7.500"/><path d="M12 9v4.200l2.600 1.600M9.500 2.500h5"/>', keo: '<path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01" stroke-width="3"/>',
    khoa: '<rect x="5" y="11" width="14" height="9" rx="2.500"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', nghi: '<path d="M9 6v12M15 6v12" stroke-width="3"/>', mang: '<path d="M3 9.500a13 13 0 0 1 18 0M6.200 13a8.400 8.400 0 0 1 11.600 0M9.400 16.400a3.800 3.800 0 0 1 5.200 0"/><path d="M12 19.500h.01" stroke-width="3"/>', matmang: '<path d="M3 9.500a13 13 0 0 1 5-3M21 9.500a13 13 0 0 0-8.500-3.600M6.200 13a8.400 8.400 0 0 1 3.600-2.200M9.400 16.400a3.800 3.800 0 0 1 5.200 0M4 4l16 16"/><path d="M12 19.500h.01" stroke-width="3"/>',
    tudo: '<path d="M12 8.500V7a2.300 2.300 0 1 0-2.300-2.300"/><path d="M12 8.500l8.300 6.300c1.200.9.600 2.700-.9 2.700H4.600c-1.500 0-2.100-1.800-.9-2.700z"/>', xucxac: '<rect x="4" y="4" width="16" height="16" rx="4.500"/><path d="M8.700 8.700h.01M15.300 15.300h.01M15.300 8.700h.01M8.700 15.300h.01M12 12h.01" stroke-width="2.800"/>',
    nui: '<path d="M2.500 19.500L9 7l4 7 2.500-4 6 9.500z"/><path d="M7.300 10.300L9 12l1.700-1.800"/>', trai2: '<path d="M12 5L3 19.500h18z"/><path d="M12 11.500l-4 8M12 11.500l4 8M12 5V2.500"/>', co: '<path d="M6 21V4M6 4.500c4-2 7 2 12 0v9c-5 2-8-2-12 0"/>',
    lap: '<path d="M4 11a8 8 0 0 1 13.700-4.700L20 8.500M20 4v4.500h-4.500M20 13a8 8 0 0 1-13.700 4.700L4 15.500M4 20v-4.500h4.500"/>', the: '<rect x="4" y="7.500" width="12" height="13" rx="2.500"/><path d="M8.500 4h9.200A2.300 2.300 0 0 1 20 6.300V16"/>', nha: '<path d="M4 11l8-7 8 7v8.500a1 1 0 0 1-1 1h-4.500v-6h-5v6H5a1 1 0 0 1-1-1z"/>',
    lua: '<path d="M12 3c.6 3.700 5.500 5.600 5.500 10.800A5.500 5.500 0 0 1 12 19.500a5.500 5.500 0 0 1-5.500-5.700c0-2 .9-3.300 2-4.300.2 1.500.9 2.300 1.700 2.600C9.700 8.700 10.300 5.500 12 3z"/>', sao: '<path d="M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900-4.300-4.100 5.900-.8z"/>',
    dinh: '<path d="M2.500 20.500L10 9.500l4.200 6 2.300-3 5 8z"/><path d="M10 9.500V2.500l5.500 2L10 6.500" fill="currentColor"/>',
    nua: '<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/>', bo: '<circle cx="12" cy="12" r="8" stroke-dasharray="3.200 3.400"/>', xuong: '<path d="M6 9.500l6 6 6-6"/>',
    luoi: '<rect x="4" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="13.500" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="4" y="13.500" width="6.500" height="6.500" rx="1.500"/><rect x="13.500" y="13.500" width="6.500" height="6.500" rx="1.500"/>', tin: '<circle cx="12" cy="12" r="8.500"/><path d="M12 11v5M12 8h.01"/>', but: '<path d="M4.500 19.500l1-4L16.700 4.300a1.700 1.700 0 0 1 2.400 0l.6.600a1.700 1.700 0 0 1 0 2.400L8.500 18.500z"/>',
    tro: '<path d="M7.500 7h9a5 5 0 0 1 5 5.500c-.2 2.900-1 5.500-2.900 5.500-1.700 0-2.300-2.500-4-2.500H9.400c-1.700 0-2.300 2.500-4 2.500-1.900 0-2.700-2.600-2.900-5.500a5 5 0 0 1 5-5.500z"/><path d="M8.500 9.800v3.400M6.800 11.500h3.400M15 10.300h.01M17.300 12.600h.01"/>',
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
    app.innerHTML = `<div class="hs"><div class="hs-canh" aria-hidden="true"></div><div class="hs-phu" aria-hidden="true"></div><header class="hs-dau" hidden></header><main class="hs-man"></main><div class="hs-bay" aria-hidden="true"></div></div>`;
    goc = app.firstElementChild;
    [lopCanh, , lopDau, lopMan, lopBay] = goc.children;
    document.body.append((HS.lopBao = u.html(`<div class="hs-bao" role="status" aria-live="polite"></div>`))); // đứng ngoài khung để tủ đồ, hộp nổi không che mất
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
  // Phiến đáp án: một dải hai màu theo chủ đề (mau.phieu), chủ đề chưa có thì pha từ màu nhấn và màu nền của nó. Chữ trắng luôn đọc được
  HS.phieu = (c) => ((c.mau || {}).phieu || [tron((c.mau || {}).nhan2 || "#B8323F", "#200810", 0.2), tron((c.mau || {}).nen2 || "#27397F", "#101030", 0.2)]).map((x) => ro(x, "#FFFFFF", 4.7, "#05050A"));
  HS.chuDe = (id, { nghiem = false, dong = true, vai = "mo" } = {}) => {
    const C = L360.Canh, c = C ? C.get(id) : { id: "", mau: {} }, m = Object.assign({ nen: "#12101C", nen2: "#241C3A" }, c.mau), p = HS.phieu(c);
    const bien = {
      nen: nghiem ? "#14131C" : m.nen, nen2: nghiem ? "#1B1A26" : m.nen2, p1: p[0], p2: p[1], vp: (!nghiem && m.vienPhieu) || "#FFFFFF", // vp: nét sáng ở mép trên phiến
      phien: "#14131C", "phien-a": "rgb(9 8 16/.86)", "phien-m": "rgb(255 255 255/.1)", chu: "#FFFFFF", chu2: "#CDCADA", nhan: "#FFC04D", nhan2: "#F2622E", "chu-nhan": "#2A1400", "nhan-canh": "#B4481C", "nhan-ro": "#FFC04D", vien: "rgb(255 255 255/.16)",
      giay: "#FFFFFF", "giay-canh": "#D6D3E2", "giay-2": "#F1EFF7", "giay-3": "#DCD9E7", muc: "#1A1824", muc2: "#565267", dung: "#2B8A3C", sai: "#CB3A38", dungs: "#5FDB7C", sais: "#FF8B80", "dung-nhat": "#DDF3E0", "sai-nhat": "#FBE1DE", "dung-canh": "#175A24"
    };
    [p[0], tron(p[0], p[1], 0.4), tron(p[0], p[1], 0.7), p[1]].forEach((x, i) => (bien["o" + (i + 1)] = x));
    Object.keys(bien).forEach((k) => de.style.setProperty("--" + k, bien[k]));
    de.dataset.nen = "toi";
    if (L360.Sang) L360.Sang.mau(goc, c.id);
    HS.nghiem = nghiem;
    goc.classList.toggle("nghiem", nghiem);
    const tc = u.$('meta[name="theme-color"]');
    if (tc) tc.content = "#0B0A14";
    const k = (nghiem ? "" : c.id) + "|" + vai + (dong ? "" : "-");
    if (k === cdId) return c;
    cdId = k;
    goc.dataset.cd = c.id || "";
    if (canh) canh.huy();
    canh = null;
    if (C) de.style.setProperty("--canh", `linear-gradient(rgb(7 6 14/.55),rgb(7 6 14/.55)),url("${C.anh(c.id, "the")}")`); // hiện tạm trong lúc tranh lớn đang tải
    if (!nghiem && C && vai !== "mo") try { canh = C.dung(lopCanh, c.id, { vai, dong: dong && !mq.matches }); } catch (e) { console.warn(e); }
    HS.canh = canh;
    return c;
  };
  HS.cd = () => cdId.split("|")[0];
  /* Nền lúc trả lời: ảnh tĩnh bản tối của chủ đề. Sân trống đồng vẽ sẵn để trống giữa nên giữ nguyên nét; cảnh nhiều chi tiết thì làm mờ nhẹ, tối bớt một lần rồi dùng mãi */
  let moId = "";
  const moCanh = () => {
    const id = HS.cd(), d = HS.doc(), k = id + d, C = L360.Canh;
    if (!C || !id || moId === k) return;
    moId = k;
    const src = id === "sandau" ? C.anh(id, "toi", d) : C.anh(id, d ? "doc" : "nen"), dat = (x, c = "") => moId === k && de.style.setProperty("--mo", `${c}url("${x}")`), toi = "linear-gradient(rgb(7 6 14/.52) 0,rgb(7 6 14/.36) 26%,rgb(7 6 14/.36) 70%,rgb(7 6 14/.84) 93%),"; // chữ ở thanh đáy đứng trên phần tối
    if (id === "sandau") return dat(src);
    const im = new Image();
    im.onload = () => {
      try {
        const w = d ? 270 : 480, h = d ? 480 : 270, a = document.createElement("canvas"), x = a.getContext("2d");
        a.width = w; a.height = h; x.imageSmoothingQuality = "high"; x.drawImage(im, 0, 0, w, h);
        const b = document.createElement("canvas"), y = b.getContext("2d");
        b.width = w * 2; b.height = h * 2; y.imageSmoothingQuality = "high";
        // chồng nhiều bản lệch nhau quanh một vòng tròn: mờ êm, không cần filter nên máy nào cũng nhẹ
        for (let i = 0; i < 9; i++) { const g = (i / 8) * 6.283, r = i ? 3.4 : 0; y.globalAlpha = 1 / (i + 1); y.drawImage(a, Math.cos(g) * r, Math.sin(g) * r, b.width, b.height); }
        dat(b.toDataURL("image/jpeg", 0.85), toi);
      } catch (e) { dat(src, toi); }
    };
    im.src = src;
  };
  window.addEventListener("resize", () => goc && goc.dataset.che !== "san" && moCanh());

  /* ---------- Đổi màn ----------
     ten: tên màn, cũng là tên lớp css; che: nền của màn ("mo": ảnh tĩnh, "dam": ảnh tĩnh phủ tối thêm, "san": sân khấu chờ đang chạy). Việc dọn dẹp của màn cũ đăng kí bằng HS.don(f). */
  HS.don = (f) => (viec.push(f), f);
  HS.tenMan = () => (man ? man.dataset.ten : "");
  HS.manEl = () => man;
  HS.man = (ten, html, { che = "mo", dau = false, vao = true } = {}) => {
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
    // Mọi màn trừ phòng chờ đứng trên một ảnh tĩnh: chữ trong cảnh không lẫn với chữ của màn, máy yếu cũng nhẹ
    if (che !== "san") moCanh();
    if (canh && canh.ngung) canh.ngung(che !== "san");
    return man;
  };
  // Nhân vật sống trong một ô của màn đang mở, tự dọn khi đổi màn
  HS.song = (el, ma, tt = "thuong", o = {}) => {
    if (!el) return { doi() {}, dat() {}, huy() {} };
    const s = L360.TH.song(el, ma, Object.assign({ tt }, o));
    HS.don(() => s.huy());
    return s;
  };
  /* Thẻ giữa màn: Tò He nửa người đứng trên mép thẻ, một tiêu đề, một hai câu, một nút. Dùng cho báo tin, bắt đầu, xong một chặng, tạm dừng */
  HS.theGiua = ({ nhan = "", de, chu = "", them = "", nut = "", nv = true }) => `<div class="tg">${nv ? `<div class="tg-nv" aria-hidden="true"></div>` : ""}<div class="tg-t khung">${nhan ? `<p class="nho">${nhan}</p>` : ""}<h1>${de}</h1>${chu ? `<p class="tg-c">${chu}</p>` : ""}${them}${nut}</div></div>`;
  HS.ganThe = (r, av, tt = "vui") => HS.song(u.$(".tg-nv", r), av, tt, { khung: "ban" });
  // Thanh mảnh ở mép trên các màn không phải câu hỏi: rời phòng (hoặc biểu trưng) bên trái; mã phòng, cài đặt, toàn màn hình bên phải
  // Nhãn đội: trong Sân chơi dùng tên và hiệu của trò, đúng như màn chiếu; phiên cũ có chia đội dùng đội của lõi
  HS.nhanDoi = () => {
    const G = HS.G, i = G.C.tm, San = L360.San, d = G.khu() === "san" && San && San.DOI && San.DOI[i];
    return i == null || !G.cfg().team ? "" : d ? `<span class="d-doi" style="--d:${d.s}">${San.hieu(i)}<span>${d.ten}</span></span>` : L360.Arena.team(i);
  };
  HS.thanhGoc = ({ ra = true, menu = true } = {}) => `<header class="goc-t">${ra ? `<button type="button" class="d-n" id="thoat" aria-label="Rời phòng, nhập mã khác">${HS.ic("sai")}</button>` : `<img class="d-logo" src="assets/img/logo-arena.svg" alt="360° Arena">`}<div class="d-p">${L360.xem ? "" : `<p class="d-o d-ma" aria-label="Mã phòng">${HS.maPhong(HS.G.ma)}</p>`}${menu ? `<button type="button" class="d-n" id="menu" aria-label="Cài đặt" aria-haspopup="true">${HS.ic("menu")}</button>` : ""}${menu && HS.GS && HS.GS.toanMan() ? `<button type="button" class="d-n d-full" id="full" aria-label="Toàn màn hình">${HS.ic("phong")}</button>` : ""}</div></header>`;
  HS.ganGoc = (r) => { const m = u.$("#menu", r), f = u.$("#full", r); if (m) m.onclick = () => HS.menu(m); if (f) f.onclick = () => HS.GS.doiFs(); };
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
  /* Ánh sáng, pháo giấy: hệ dùng chung js/core/anhsang.js, vẽ trên lớp bay phủ cả màn. Toạ độ theo màn hình */
  let lopSang = null;
  HS.sang = () => (HS.yen() || !L360.Sang ? null : lopSang || (lopSang = L360.Sang.lop(lopBay, { z: 1 })));
  // Pháo giấy phụt lên từ (x, y); n: số mẩu, xoe: độ toả, goc: hướng (−90 là thẳng lên)
  HS.no = (x, y, n = 28, { manh = 1, xoe = 44, goc = -90 } = {}) => { const s = HS.sang(); s && s.phao(x, y, { so: Math.round(n * 1.5), luc: 0.72 * manh * Math.min(1, innerHeight / 760), xoe, goc }); };
  // Đốm sáng bay từ khung a tới khung b (kết quả getBoundingClientRect), tới nơi thì gọi xong
  HS.bay = (a, b, xong, mau = "#FFD27A") => { const s = HS.sang(); if (!s || !a || !b) return void (xong && xong()); let da = 0; const f = () => da++ || (xong && xong()); s.bay({ x: a.left + a.width / 2, y: a.top + a.height / 2 }, { x: b.left + b.width / 2, y: b.top + b.height / 2 }, { mau, so: 4, t: 520, xong: f }); setTimeout(f, 900); };
  // Dọn ánh sáng, giấy kim còn đang bay: mờ đi trong 150 ms
  HS.tanSang = () => { const s = lopSang; if (!s) return; lopSang = null; u.$$(".sg-lop", lopBay).forEach((c) => ((c.style.transition = "opacity .15s"), (c.style.opacity = 0))); setTimeout(() => s.huy(), 170); };
  HS.quet = (el, o) => HS.yen() || !L360.Sang || L360.Sang.quet(el, o);
  HS.lopBay = () => lopBay;

  /* ---------- Hộp nổi: điện thoại trồi từ dưới lên, máy lớn nằm giữa ---------- */
  HS.hop = (html, { cls = "", ten = "", dong = true, khiDong, tro = ".nut.chinh" } = {}) => {
    const truoc = document.activeElement, e = u.html(`<div class="hop-n"><div class="hop ${cls}" role="dialog" aria-modal="true" ${ten ? `aria-label="${u.esc(ten)}"` : ""}>${dong ? `<button type="button" class="tron hop-x" data-x aria-label="Đóng">${HS.ic("sai")}</button>` : ""}${html}</div></div>`);
    const phim = (k) => {
      if (k.key === "Escape" && dong && document.body.lastElementChild === e) (k.stopPropagation(), tat());
      if (k.key === "Tab") { const l = u.$$("button:not([disabled]),a[href],input,textarea", e); if (l.length && !e.contains(document.activeElement)) (k.preventDefault(), l[0].focus()); }
    };
    let xong = false;
    const tat = () => { if (xong) return; xong = true; document.removeEventListener("keydown", phim, true); e.classList.add("ra"); setTimeout(() => e.remove(), HS.yen() ? 0 : 160); u.$$(".hop-n").some((x) => x !== e) || goc.removeAttribute("aria-hidden"); truoc && truoc.focus && truoc.isConnected && truoc.focus({ preventScroll: true }); khiDong && khiDong(); };
    document.addEventListener("keydown", phim, true);
    e.addEventListener("click", (k) => { if ((k.target === e && dong) || k.target.closest("[data-x]")) tat(); });
    document.body.append(e);
    goc.setAttribute("aria-hidden", "true"); // máy đọc màn hình chỉ đọc hộp đang mở
    const f = u.$(tro, e) || u.$("button", e);
    f && f.focus({ preventScroll: true });
    HS.am("mo");
    return { el: e.firstElementChild, tat };
  };

  /* ---------- Dải báo ở mép trên: mất mạng, được gọi tên ---------- thay chỗ thanh trên trong lúc hiện, không đè lên câu hỏi; nhiều tin cùng lúc thì hiện tin mới nhất */
  const bao = {}, coBao = () => de.classList.toggle("co-bao", !!u.$(".bao-d:not(.ra)", HS.lopBao));
  HS.bao = (k, html, { ms = 0, cls = "" } = {}) => {
    clearTimeout((bao[k] || {}).h);
    if (!html) { const x = bao[k]; delete bao[k]; if (x) (x.e.classList.add("ra"), setTimeout(() => (x.e.remove(), coBao()), 170)); return; }
    let x = bao[k];
    if (!x) { x = bao[k] = { e: document.createElement("div") }; HS.lopBao.append(x.e); }
    x.e.className = "bao-d " + cls;
    if (x.s !== html) x.e.innerHTML = x.s = html;
    if (ms) x.h = setTimeout(() => HS.bao(k), ms);
    coBao();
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
