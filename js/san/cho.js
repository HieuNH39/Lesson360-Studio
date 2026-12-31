/* 360° Arena – trò chơi nhỏ trong lúc chờ (L360.TroCho): Ô ăn quan · Lật hình · Chim Lạc vượt tre · Nhảy sạp · Hứng xu · Rồng săn ngọc.
   Mở ở phòng chờ và khi em làm xong trước các bạn; chỉ tải khi em mở lần đầu. Danh sách và tranh nhỏ của từng trò nằm ở js/hs/vao.js (HS.TRO).
   Không cộng điểm, không cộng xu, không gửi gì lên máy chủ: kỉ lục chỉ nhớ trên máy em. Trận bắt đầu, phiên kết thúc thì tự đóng; thầy cô tạm dừng thì trò cũng dừng.
     L360.TroCho.mo(id)   mở thẳng một trò; bỏ trống là bảng chọn trò
     L360.TroCho.dong()   đóng · L360.TroCho.nghi(true|false)  tạm dừng, chơi tiếp */
(function () {
  const L360 = window.L360, u = L360.u, HS = L360.HS, TH = L360.TH, TC = (L360.TroCho = {});
  const kep = (v, a, b) => Math.max(a, Math.min(b, v)), TAU = 6.28318, am = (t, o) => HS.am(t, o), cho = (ms) => new Promise((r) => setTimeout(r, ms));
  const DS = () => HS.TRO, tro = (id) => DS().find((x) => x.id === id);
  // Kỉ lục: cao hơn là hơn; trò Lật hình thì ít lượt hơn là hơn
  const kiLuc = (id, v) => { const k = `l360:tc-${id}`, cu = Number(HS.nho(k)) || 0, hon = v && (!cu || (tro(id).thap ? v < cu : v > cu)); if (hon) HS.nho(k, String(v)); return { v: hon ? v : cu, moi: !!hon && cu > 0 }; };
  let goc = null, dang = null, nghiOn = false, idCu = "";

  /* ================= KHUNG ================= */
  TC.dang = () => !!goc;
  TC.mo = (id = "") => {
    if (goc) return id ? choi(id) : bang();
    goc = u.html(`<div class="tc" role="dialog" aria-modal="true" aria-label="Trò chơi trong lúc chờ"><header class="tc-h"><button type="button" class="d-n" data-lui aria-label="Chọn trò khác">${HS.ic("lui")}</button><b class="tc-t"></b><p class="tc-s"></p><button type="button" class="d-n" data-dong aria-label="Đóng">${HS.ic("sai")}</button></header><main class="tc-m"></main><div class="tc-ng" hidden><p>Cả lớp nghe thầy cô nhé</p></div></div>`);
    u.$("[data-dong]", goc).onclick = TC.dong;
    u.$("[data-lui]", goc).onclick = bang;
    document.addEventListener("keydown", phim, true);
    document.body.append(goc);
    HS.goc.setAttribute("aria-hidden", "true");
    id ? choi(id) : bang();
  };
  TC.dong = () => {
    if (!goc) return;
    thoi();
    document.removeEventListener("keydown", phim, true);
    HS.goc.removeAttribute("aria-hidden");
    const g = goc;
    goc = null; nghiOn = false;
    g.classList.add("ra");
    setTimeout(() => g.remove(), HS.yen() ? 0 : 200);
  };
  TC.nghi = (on) => { if (!goc || nghiOn === on) return; nghiOn = on; u.$(".tc-ng", goc).hidden = !on; };
  const thoi = () => { if (dang) dang(); dang = null; };
  const phim = (e) => { if (e.key !== "Escape") return; e.stopPropagation(); e.preventDefault(); idCu ? bang() : TC.dong(); };
  const chu = (t) => { const e = goc && u.$(".tc-s", goc); if (e && e._h !== t) e.innerHTML = e._h = t; };
  const TIM = '<svg viewBox="0 0 24 22" aria-hidden="true"><path d="M12 21C4 14.500 1 10.700 1 6.700 1 3.400 3.500 1 6.600 1c2.200 0 4.200 1.200 5.400 3.200C13.200 2.200 15.200 1 17.400 1 20.500 1 23 3.400 23 6.700c0 4-3 7.800-11 14.300z"/></svg>';
  const mang = (n) => `<span class="tc-tim" aria-label="Còn ${n} lượt">${[0, 1, 2].map((i) => `<i class="${i < n ? "" : "het"}">${TIM}</i>`).join("")}</span>`;
  const the = (x) => { const k = kiLuc(x.id).v; return `<button type="button" class="tc-o" data-tro="${x.id}">${x.anh}<b>${x.ten}</b><small>${k ? x.ki(k) : x.mo}</small></button>`; };
  const bang = () => {
    thoi(); idCu = "";
    goc.dataset.tro = "";
    u.$("[data-lui]", goc).style.visibility = "hidden";
    u.$(".tc-t", goc).textContent = "Chơi trong lúc chờ";
    chu("");
    const m = u.$(".tc-m", goc);
    m.innerHTML = `<div class="tc-ds">${DS().map(the).join("")}</div>`;
    u.$$("[data-tro]", m).forEach((b) => (b.onclick = () => (am("bam"), choi(b.dataset.tro))));
    u.$("[data-tro]", m).focus({ preventScroll: true });
  };
  const choi = (id) => {
    const x = tro(id);
    if (!x) return bang();
    thoi(); idCu = id;
    goc.dataset.tro = id;
    u.$("[data-lui]", goc).style.visibility = "";
    u.$(".tc-t", goc).textContent = x.ten;
    chu("");
    const m = u.$(".tc-m", goc);
    m.innerHTML = "";
    dang = TRO[id](m, id) || null;
  };
  // Hết một ván: điểm, kỉ lục, chơi lại hoặc đổi trò
  const het = (m, id, so, { de, phu } = {}) => {
    const x = tro(id), k = kiLuc(id, so);
    if (!goc || idCu !== id) return;
    am(k.moi ? "dich" : "mo");
    const e = u.html(`<div class="tc-k"><section class="khung"><h2>${de || x.diem(so)}</h2><p>${phu || (k.moi ? "Kỉ lục mới của em!" : k.v ? x.ki(k.v) : "Thử lại lần nữa nhé.")}</p>${HS.nut("", "Chơi lại", "chinh", "lap", "data-lai")}${HS.nut("", "Trò khác", "phu", "", "data-kh")}</section></div>`);
    m.append(e);
    u.$("[data-lai]", e).onclick = () => choi(id);
    u.$("[data-kh]", e).onclick = bang;
    setTimeout(() => e.isConnected && u.$("[data-lai]", e).focus({ preventScroll: true }), 350); // phím cách đang gõ dở không bấm nhầm
    if (k.moi) HS.no(innerWidth / 2, innerHeight * 0.42, 60);
  };

  /* ================= SÂN VẼ ================= rộng theo màn hình; toạ độ trò: cao từ 620, rộng từ 360 */
  const san = (m, { ve, cham = () => {}, phim: go = () => {} }) => {
    const c = document.createElement("canvas"), x = c.getContext("2d"), S = { W: 0, H: 0, song: true };
    let k = 1, cu = 0, raf = 0;
    const co = () => {
      const r = m.getBoundingClientRect(), tl = r.width / Math.max(1, r.height), d = Math.min(2, devicePixelRatio || 1);
      S.W = kep(620 * tl, 360, 1400);
      S.H = kep(S.W / tl, 620, 860);
      const s = Math.min(r.width / S.W, r.height / S.H);
      c.style.width = `${S.W * s}px`; c.style.height = `${S.H * s}px`;
      c.width = Math.round(S.W * s * d); c.height = Math.round(S.H * s * d);
      k = c.width / S.W;
    };
    const o = (e) => { const r = c.getBoundingClientRect(); return [((e.clientX - r.left) * S.W) / r.width, ((e.clientY - r.top) * S.H) / r.height]; };
    const xuong = (e) => { e.preventDefault(); if (!nghiOn) cham("xuong", ...o(e)); }, di = (e) => cham("di", ...o(e)), len = (e) => cham("len", ...o(e));
    const bam = (e) => { if (e.target.closest && e.target.closest("button") && !/^Arrow/.test(e.key)) return; if (!/^( |Enter|Arrow(Up|Down|Left|Right))$/.test(e.key)) return; e.preventDefault(); if (!nghiOn) go(e.key === "Enter" ? " " : e.key, e.type === "keydown", e.repeat); };
    m.append(c);
    co();
    c.addEventListener("pointerdown", xuong); c.addEventListener("pointermove", di); addEventListener("pointerup", len);
    addEventListener("keydown", bam); addEventListener("keyup", bam); addEventListener("resize", co);
    const vong = (t) => {
      if (!S.song) return;
      const dt = Math.min(0.034, (t - cu) / 1000 || 0.016);
      cu = t;
      if (!nghiOn && !document.hidden) { x.setTransform(k, 0, 0, k, 0, 0); ve(x, dt, t / 1000); }
      raf = requestAnimationFrame(vong);
    };
    raf = requestAnimationFrame((t) => ((cu = t), vong(t)));
    S.dung = () => { S.song = false; cancelAnimationFrame(raf); removeEventListener("pointerup", len); removeEventListener("keydown", bam); removeEventListener("keyup", bam); removeEventListener("resize", co); };
    return S;
  };
  const doc = (x, y0, y1, l) => { const g = x.createLinearGradient(0, y0, 0, y1); l.forEach(([k, c]) => g.addColorStop(k, c)); return g; };
  const quang = (x, X, Y, r, mau, a = 1) => { const g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, HS.rgba(mau, a)); g.addColorStop(0.45, HS.rgba(mau, a * 0.35)); g.addColorStop(1, HS.rgba(mau, 0)); x.fillStyle = g; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill(); };
  const elip = (x, X, Y, a, b, g = 0) => { x.beginPath(); x.ellipse(X, Y, a, b, g, 0, TAU); x.fill(); };
  const chuot = matchMedia("(pointer:fine)").matches; // lời nhắc theo máy: chuột, bàn phím hay ngón tay
  const nhac = (x, t, X, Y, co = 21, mau = "#fff") => { const max = Math.min(X * 2, 1400) - 56; do x.font = `700 ${co}px Nunito, sans-serif`; while (x.measureText(t).width > max && --co > 12); x.textAlign = "center"; x.textBaseline = "alphabetic"; const w = x.measureText(t).width + 32; x.fillStyle = "rgba(9,8,16,.66)"; x.beginPath(); x.roundRect(X - w / 2, Y - co * 1.25, w, co * 1.95, 12); x.fill(); x.fillStyle = mau; x.fillText(t, X, Y + co * 0.05); };
  // chữ bay lên khi được điểm
  const bay = () => { let l = []; return { them: (X, Y, t, c = "#FFE08A", co = 30) => l.push({ X, Y, t, c, co, s: 0 }), ve(x, dt) { l = l.filter((p) => (p.s += dt) < 0.8); l.forEach((p) => { const k = p.s / 0.8; x.globalAlpha = 1 - k * k; x.font = `800 ${p.co}px Nunito, sans-serif`; x.textAlign = "center"; x.lineJoin = "round"; x.lineWidth = 6; x.strokeStyle = "rgba(9,8,16,.6)"; x.strokeText(p.t, p.X, p.Y - k * 44); x.fillStyle = p.c; x.fillText(p.t, p.X, p.Y - k * 44); }); x.globalAlpha = 1; } }; };
  const av = () => (HS.G.P && HS.G.P.av) || (L360.TD && L360.TD.look) || "";
  const hinh = (op) => { const o = { c: null }; TH.canvas(av(), op).then((c) => (o.c = c)).catch(() => {}); return o; };
  const dai = (op) => { const o = { d: null }; TH.dai(av(), op).then((d) => (o.d = d)).catch(() => {}); return o; };

  const TRO = {};

  /* ================= CHIM LẠC VƯỢT TRE ================= chạm để vỗ cánh, bay qua khe giữa hai khóm tre */
  TRO.chim = (m, id) => {
    let y = 280, v = 0, so = 0, t = 0, chay = false, roi = 0, P = [], cx = 0;
    const dau = hinh({ khung: "dau", co: 132, tt: "vui" }), B = bay(), RT = 62;
    chu("0");
    const vo = () => { if (roi) return; chay = true; v = -345; am("bam"); };
    const nui = (x, W, H, mau, y0, h, s, f) => { x.fillStyle = mau; x.beginPath(); x.moveTo(0, H); for (let q = 0; q <= W + 12; q += 12) x.lineTo(q, y0 - Math.abs(Math.sin((q + cx * s) * f)) * h - Math.sin((q + cx * s) * f * 2.7) * h * 0.16); x.lineTo(W + 12, H); x.fill(); };
    const tre = (x, X, a, b, tren) => {
      const g = x.createLinearGradient(X, 0, X + RT, 0);
      g.addColorStop(0, "#2F7A3B"); g.addColorStop(0.32, "#A6DE76"); g.addColorStop(0.55, "#6FBF55"); g.addColorStop(1, "#1F5A33");
      x.fillStyle = g; x.fillRect(X, a, RT, b - a);
      for (let q = tren ? b - 34 : a + 34; tren ? q > a : q < b; q += tren ? -66 : 66) { x.fillStyle = "rgba(16,58,32,.55)"; x.fillRect(X - 2, q, RT + 4, 5); x.fillStyle = "rgba(226,255,190,.55)"; x.fillRect(X - 2, q + 5, RT + 4, 3); }
      const e = tren ? b : a, s = tren ? -1 : 1;
      x.fillStyle = "#CDEB9B"; x.fillRect(X - 5, e - (tren ? 14 : 0), RT + 10, 14); x.fillStyle = "rgba(16,58,32,.4)"; x.fillRect(X - 5, e - (tren ? 2 : -12), RT + 10, 2);
      x.fillStyle = "#4FA84A"; [[-8, 30, -0.5], [RT + 8, 44, 0.45], [-6, 78, -0.35]].forEach(([dx, dy, r]) => elip(x, X + dx + (dx < 0 ? -16 : 16), e + s * dy, 22, 6, dx < 0 ? -r * s : r * s));
    };
    const chim = (x, X, Y, g) => {
      const w = Math.sin(t * (chay ? 17 : 7)) * (chay ? 24 : 14);
      x.save(); x.translate(X, Y); x.rotate(g);
      x.fillStyle = "#8A5218"; x.beginPath(); x.moveTo(-2, -2); x.quadraticCurveTo(-20, -w - 26, -44, -w - 22); x.quadraticCurveTo(-26, -w * 0.4 - 4, 14, 2); x.fill(); // cánh xa
      x.fillStyle = "#C98C2E"; [[-0.24, 50], [0, 58], [0.24, 50]].forEach(([r, l]) => { x.save(); x.translate(-20, 2); x.rotate(r); x.beginPath(); x.moveTo(0, -5); x.lineTo(-l, -8); x.lineTo(-l + 7, 0); x.lineTo(-l, 8); x.lineTo(0, 5); x.fill(); x.restore(); }); // đuôi
      const l = x.createLinearGradient(0, -18, 0, 18); l.addColorStop(0, "#FFE29A"); l.addColorStop(0.5, "#E0A23C"); l.addColorStop(1, "#A9691E");
      x.fillStyle = l; elip(x, 0, 2, 32, 15); x.beginPath(); x.moveTo(16, -6); x.quadraticCurveTo(34, -22, 40, -20); x.quadraticCurveTo(50, -16, 40, -6); x.quadraticCurveTo(30, 4, 18, 10); x.fill();
      x.fillStyle = "#FFF0C4"; x.beginPath(); x.moveTo(46, -18); x.lineTo(82, -10); x.lineTo(45, -8); x.fill(); // mỏ
      x.strokeStyle = "#1C8C82"; x.lineWidth = 4.500; x.lineCap = "round"; x.beginPath(); x.moveTo(38, -21); x.quadraticCurveTo(22, -40, 2, -34); x.stroke(); // mào
      x.fillStyle = "#23180C"; elip(x, 41, -14, 2.8, 2.8);
      if (dau.c) x.drawImage(dau.c, -25, -52, 46, (46 * dau.c.height) / dau.c.width);
      x.fillStyle = "#F4C458"; x.beginPath(); x.moveTo(-6, 2); x.quadraticCurveTo(-22, w * 1.1 - 6, -46, w * 1.2 + 2); x.quadraticCurveTo(-20, w * 0.5 + 12, 12, 8); x.fill(); // cánh gần
      x.restore();
    };
    const S = san(m, {
      ve(x, dt, T) {
        const { W, H } = S; t = T;
        x.fillStyle = doc(x, 0, H, [[0, "#27408F"], [0.45, "#C96F7C"], [0.72, "#FFB787"], [1, "#FFE0A6"]]); x.fillRect(0, 0, W, H);
        quang(x, W * 0.72, H * 0.34, 150, "#FFF1C2", 0.8); x.fillStyle = "#FFF6D8"; elip(x, W * 0.72, H * 0.34, 44, 44);
        nui(x, W, H, "#8C6AA6", H * 0.8, 120, 0.35, 0.0072); nui(x, W, H, "#58618F", H * 0.9, 100, 0.7, 0.0101); nui(x, W, H, "#2E4A5C", H * 0.985, 62, 1, 0.0152);
        const X = Math.min(130, W * 0.28), tocDo = 158 + Math.min(95, so * 3.2);
        if (roi) { roi += dt; v += 1500 * dt; y += v * dt; }
        else if (chay) {
          cx += tocDo * dt; v += 1020 * dt; y += v * dt;
          const kc = 250 + Math.min(40, so);
          if (!P.length || P[P.length - 1].x < W - kc) P.push({ x: W + 30, g: 96 + Math.random() * (H - 330), h: Math.max(148, 190 - so * 1.6) });
          P.forEach((p) => (p.x -= tocDo * dt)); P = P.filter((p) => p.x > -110);
        } else { cx += 40 * dt; y = H * 0.44 + Math.sin(T * 3) * 9; }
        P.forEach((p) => (tre(x, p.x, -10, p.g, true), tre(x, p.x, p.g + p.h, H + 10, false)));
        chim(x, X, y, roi ? Math.min(1.4, 0.4 + roi * 2.4) : kep(v / 760, -0.42, 0.85));
        B.ve(x, dt);
        if (!chay) nhac(x, chuot ? "Bấm chuột hoặc phím cách để vỗ cánh" : "Chạm để vỗ cánh", W / 2, H * 0.66);
        if (roi) { if (roi > 0.7 && !S.xong) { S.xong = 1; S.song = false; het(m, id, so); } return; }
        for (const p of P) {
          if (!p.ok && p.x + RT < X - 20) { p.ok = 1; chu(String(++so)); B.them(X + 20, y - 46, "+1"); am("cong"); }
          if (p.x < X + 36 && p.x + RT > X - 28 && (y - 13 < p.g || y + 15 > p.g + p.h)) { roi = 0.01; v = -200; am("sai"); }
        }
        if (y > H - 16 || y < -30) { roi = roi || 0.01; am("sai"); }
      },
      cham: (k) => k === "xuong" && vo(),
      phim: (k, xuong, lap) => xuong && !lap && /^( |ArrowUp)$/.test(k) && vo()
    });
    return S.dung;
  };

  /* ================= HỨNG XU ================= đội thúng chạy dưới sân đình: đồng tiền cổ 1 điểm, bao lì xì 5 điểm, tránh hòn đá */
  TRO.xu = (m, id) => {
    let X = 200, dich = 200, so = 0, tim = 3, t0 = 0, ke = 0.4, L = [], rung = 0, trai = false, phim_ = 0, dung = 0;
    const chay = dai({ tt: "chay", co: 190, n: 12 }), yen = hinh({ tt: "vui", co: 190 }), dau = hinh({ tt: "ngac", co: 190 }), B = bay();
    const soVe = () => chu(`${so}${mang(tim)}`);
    soVe();
    const xu = (x, r, g) => { x.save(); x.scale(Math.max(0.16, Math.abs(Math.cos(g))), 1); const l = x.createLinearGradient(-r, -r, r, r); l.addColorStop(0, "#FFE9A6"); l.addColorStop(0.5, "#E9A92F"); l.addColorStop(1, "#A96A14"); x.fillStyle = l; elip(x, 0, 0, r, r); x.strokeStyle = "#8A560E"; x.lineWidth = r * 0.12; x.beginPath(); x.arc(0, 0, r * 0.8, 0, TAU); x.stroke(); x.fillStyle = "#2B1B3C"; x.fillRect(-r * 0.27, -r * 0.27, r * 0.54, r * 0.54); x.strokeRect(-r * 0.27, -r * 0.27, r * 0.54, r * 0.54); x.restore(); };
    const lixi = (x) => { x.fillStyle = "#D8352B"; x.beginPath(); x.roundRect(-17, -23, 34, 46, 4); x.fill(); x.fillStyle = "#B4231D"; x.beginPath(); x.moveTo(-17, -20); x.lineTo(0, -5); x.lineTo(17, -20); x.lineTo(17, -23); x.lineTo(-17, -23); x.fill(); x.fillStyle = "#FFD15C"; elip(x, 0, 4, 9, 9); x.fillStyle = "#B4231D"; x.fillRect(-3, 1, 6, 6); };
    const da = (x) => { x.fillStyle = "#5C6478"; x.beginPath(); x.moveTo(-22, 8); x.lineTo(-15, -13); x.lineTo(4, -19); x.lineTo(21, -5); x.lineTo(18, 14); x.lineTo(-8, 18); x.fill(); x.fillStyle = "#8C95AB"; x.beginPath(); x.moveTo(-15, -13); x.lineTo(4, -19); x.lineTo(9, -6); x.lineTo(-8, -1); x.fill(); };
    const long = (x, X, Y, r) => { quang(x, X, Y, r * 4, "#FF9A4A", 0.4); x.strokeStyle = "#3A2430"; x.lineWidth = 2; x.beginPath(); x.moveTo(X, 0); x.lineTo(X, Y - r); x.stroke(); x.fillStyle = "#F0622E"; elip(x, X, Y, r, r * 1.12); x.fillStyle = "#FFB65A"; elip(x, X, Y, r * 0.48, r * 1.12); x.fillStyle = "#6B2410"; x.fillRect(X - r * 0.5, Y - r * 1.24, r, 5); x.fillRect(X - r * 0.5, Y + r * 1.08, r, 5); };
    const S = san(m, {
      ve(x, dt, T) {
        const { W, H } = S, dat = H - 58, CAO = 158;
        if (!t0) { t0 = T; X = dich = W / 2; }
        const t = T - t0;
        x.save(); if (rung > 0) { rung -= dt; x.translate(Math.sin(T * 90) * rung * 16, 0); }
        x.fillStyle = doc(x, 0, H, [[0, "#101A4A"], [0.6, "#3C2C78"], [1, "#7A3B6E"]]); x.fillRect(-20, 0, W + 40, H);
        quang(x, W * 0.8, 116, 190, "#FFE9B8", 0.5); x.fillStyle = "#FFF3D2"; elip(x, W * 0.8, 116, 40, 40);
        x.fillStyle = "#231A4E"; x.beginPath(); x.moveTo(-10, dat); x.lineTo(-10, dat - 128); x.quadraticCurveTo(W * 0.1, dat - 142, W * 0.16, dat - 186); x.lineTo(W * 0.84, dat - 186); x.quadraticCurveTo(W * 0.9, dat - 142, W + 10, dat - 128); x.lineTo(W + 10, dat); x.fill(); // mái đình
        x.fillStyle = "#3B2A66"; for (let i = 0; i < 6; i++) x.fillRect(W * (0.09 + i * 0.158) - 7, dat - 122, 14, 122);
        [0.14, 0.38, 0.62, 0.86].forEach((k, i) => long(x, W * k, 46 + (i % 2) * 26, 19));
        x.fillStyle = doc(x, dat, H, [[0, "#A35A4C"], [1, "#5E2E3E"]]); x.fillRect(-20, dat, W + 40, H - dat); x.strokeStyle = "rgba(0,0,0,.2)"; x.lineWidth = 2; for (let i = -1; i < W / 64 + 1; i++) { x.beginPath(); x.moveTo(i * 64 + 20, dat); x.lineTo(i * 64, H); x.stroke(); } x.beginPath(); x.moveTo(-20, dat + 27); x.lineTo(W + 40, dat + 27); x.stroke();
        if (phim_) dich = kep(X + phim_ * 70, 46, W - 46);
        const cu = X, di = kep(dich - X, -560 * dt, 560 * dt); X = kep(X + di, 46, W - 46); const nhanh = Math.abs(X - cu) > 0.6; if (nhanh) trai = X < cu;
        dung = Math.max(0, dung - dt);
        if (tim > 0 && (ke -= dt) < 0) { ke = Math.max(0.3, 0.86 - t * 0.0085); const r = Math.random(); const vung = Math.min(W - 68, 680); L.push({ x: W / 2 + (Math.random() - 0.5) * vung, y: -34, v: 165 + Math.random() * 80 + Math.min(230, t * 3.6), k: r < 0.24 ? "da" : r < 0.33 ? "li" : "xu", g: Math.random() * 6, q: 2 + Math.random() * 3 }); }
        // bóng, người, thúng
        x.fillStyle = "rgba(20,8,24,.35)"; elip(x, X, dat + 9, 40, 9);
        const mieng = dat - CAO * 0.86;
        if (dung > 0 && dau.c) x.drawImage(dau.c, X - (CAO * 0.8) / 2, dat - CAO * TH.CHAN + 6, CAO * 0.8, CAO);
        else if (nhanh && chay.d) chay.d.ve(x, T, X, dat + 6, CAO, { lat: trai });
        else if (yen.c) x.drawImage(yen.c, X - (CAO * 0.8) / 2, dat - CAO * TH.CHAN + 6, CAO * 0.8, CAO);
        L.filter((p) => p.sau).forEach((p) => ve1(x, p));
        x.fillStyle = doc(x, mieng, mieng + 40, [[0, "#E2B36A"], [1, "#8E5A24"]]); x.beginPath(); x.moveTo(X - 52, mieng); x.quadraticCurveTo(X - 40, mieng + 42, X, mieng + 42); x.quadraticCurveTo(X + 40, mieng + 42, X + 52, mieng); x.fill(); x.strokeStyle = "rgba(94,54,16,.55)"; x.lineWidth = 2; for (let i = -3; i <= 3; i++) { x.beginPath(); x.moveTo(X + i * 14, mieng + 3); x.lineTo(X + i * 10.5, mieng + 40); x.stroke(); } x.fillStyle = "#5E3610"; elip(x, X, mieng, 52, 10); x.fillStyle = "#C98F45"; x.beginPath(); x.ellipse(X, mieng, 52, 10, 0, 0, Math.PI); x.ellipse(X, mieng - 2, 47, 7, 0, Math.PI, 0, true); x.fill();
        L = L.filter((p) => {
          p.y += p.v * dt; p.g += p.q * dt;
          if (p.sau) return p.y < mieng + 30;
          if (tim > 0 && p.y > mieng - 6 && p.y < mieng + 26 && Math.abs(p.x - X) < 54) {
            if (p.k === "da") { tim--; rung = 0.35; dung = 0.5; am("sai"); B.them(X, mieng - 26, "Ối!", "#FFB1A6"); navigator.vibrate && navigator.vibrate(60); soVe(); return false; }
            const d = p.k === "li" ? 5 : 1; so += d; B.them(X, mieng - 24, `+${d}`, d > 1 ? "#FF9C8C" : "#FFE08A", d > 1 ? 40 : 28); am(d > 1 ? "nhan" : "cong"); soVe(); p.sau = 1; p.x = X + (p.x - X) * 0.5; return true;
          }
          return p.y < dat + 6;
        });
        L.forEach((p) => p.sau || ve1(x, p));
        B.ve(x, dt);
        x.restore();
        if (t < 2.6 && !so) nhac(x, chuot ? "Rê chuột hoặc dùng phím ← →" : "Kéo ngón tay để chạy", W / 2, H * 0.42);
        if (tim <= 0 && !S.xong) { S.xong = 1; setTimeout(() => { S.song = false; het(m, id, so); }, 650); }
      },
      cham: (k, a) => { if (k !== "len") dich = a; },
      phim: (k, xuong) => { const h = k === "ArrowLeft" ? -1 : k === "ArrowRight" ? 1 : 0; if (h) phim_ = xuong ? h : phim_ === h ? 0 : phim_; }
    });
    const ve1 = (x, p) => { x.save(); x.translate(p.x, p.y); if (p.k === "xu") xu(x, 19, p.g); else { x.rotate(Math.sin(p.g) * 0.4); p.k === "li" ? lixi(x) : da(x); } x.restore(); };
    return S.dung;
  };

  /* ================= RỒNG SĂN NGỌC ================= vuốt hoặc phím mũi tên để đổi hướng; đi hết mép này thì hiện ra ở mép kia */
  TRO.rong = (m, id) => {
    const Z = 38;
    let N = 0, M = 0, s = null, cu = null, d = [1, 0], q = [], f = null, tt = 0, so = 0, p0 = null, chet = 0, t = 0;
    const B = bay();
    chu("0");
    const datNgoc = () => { do f = [Math.floor(Math.random() * N), Math.floor(Math.random() * M)]; while (s.some((c) => c[0] === f[0] && c[1] === f[1])); };
    const re = (a) => { const l = q.length ? q[q.length - 1] : d; if (a[0] !== -l[0] || a[1] !== -l[1]) if ((a[0] !== l[0] || a[1] !== l[1]) && q.length < 2) q.push(a); };
    const S = san(m, {
      ve(x, dt, T) {
        const { W, H } = S; t = T;
        const n = Math.floor((W - 12) / Z), mm = Math.floor((H - 12) / Z), nhip = Math.max(0.09, 0.2 - so * 0.0036);
        if (!s) { N = n; M = mm; const y = Math.floor(M / 2), a = Math.floor(N / 2) - 1; s = [[a, y], [a - 1, y], [a - 2, y], [a - 3, y]]; cu = s.map((c) => c.slice()); datNgoc(); }
        const x0 = (W - N * Z) / 2, y0 = (H - M * Z) / 2;
        if (!chet && (tt += dt) > nhip) {
          tt -= nhip;
          if (q.length) d = q.shift();
          const h = [(s[0][0] + d[0] + N) % N, (s[0][1] + d[1] + M) % M];
          if (s.slice(0, -1).some((c) => c[0] === h[0] && c[1] === h[1])) { chet = 0.01; am("sai"); }
          else {
            cu = s.map((c) => c.slice()); s.unshift(h);
            if (h[0] === f[0] && h[1] === f[1]) { cu.push(cu[cu.length - 1].slice()); chu(String(++so)); B.them(x0 + h[0] * Z + Z / 2, y0 + h[1] * Z, "+1"); am("cong"); datNgoc(); } else s.pop();
          }
        }
        x.fillStyle = doc(x, 0, H, [[0, "#0E3B45"], [1, "#0A2433"]]); x.fillRect(0, 0, W, H);
        for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) if ((i + j) % 2) { x.fillStyle = "rgba(140,230,220,.055)"; x.fillRect(x0 + i * Z, y0 + j * Z, Z, Z); }
        x.strokeStyle = "rgba(140,230,220,.16)"; x.lineWidth = 3; x.lineCap = "round"; [[0.16, 0.2], [0.78, 0.3], [0.3, 0.78], [0.86, 0.82]].forEach(([a, b]) => { const X = W * a, Y = H * b; x.beginPath(); x.arc(X, Y, 15, 2.6, 7); x.arc(X + 26, Y + 5, 11, 3.5, 7.4); x.stroke(); });
        // ngọc
        const NX = x0 + f[0] * Z + Z / 2, NY = y0 + f[1] * Z + Z / 2 + Math.sin(T * 4) * 2; quang(x, NX, NY, 44, "#8FE8FF", 0.75); const g = x.createRadialGradient(NX - 4, NY - 5, 1, NX, NY, 14); g.addColorStop(0, "#FFFFFF"); g.addColorStop(0.5, "#A9ECFF"); g.addColorStop(1, "#2C8FD6"); x.fillStyle = g; elip(x, NX, NY, 12.5, 12.5);
        // rồng: từng đốt trượt từ ô cũ sang ô mới
        const k = chet ? 1 : kep(tt / nhip, 0, 1), o = s.map((c, i) => { const p = cu[i] || c; let a = c[0] - p[0], b = c[1] - p[1]; if (Math.abs(a) > 1) a = -Math.sign(a); if (Math.abs(b) > 1) b = -Math.sign(b); return [x0 + (p[0] + a * k) * Z + Z / 2, y0 + (p[1] + b * k) * Z + Z / 2]; });
        if (chet) { chet += dt; x.globalAlpha = 0.55 + 0.45 * Math.abs(Math.sin(chet * 12)); }
        x.save(); x.beginPath(); x.rect(x0, y0, N * Z, M * Z); x.clip();
        const gan = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < Z * 1.6, to = (i) => Math.min(17, 5 + (o.length - i) * 3.2); // thân thon dần về đuôi; chỗ đi xuyên mép thì đứt ra
        x.lineCap = x.lineJoin = "round";
        [["#B86A12", 5], ["#FFC64A", 0]].forEach(([mau, them]) => { x.strokeStyle = mau; for (let i = o.length - 1; i > 0; i--) { x.lineWidth = to(i) * 2 + them; x.beginPath(); x.moveTo(...o[i]); if (gan(o[i], o[i - 1])) x.lineTo(...o[i - 1]); else x.lineTo(o[i][0] + 0.1, o[i][1]); x.stroke(); } });
        for (let i = 1; i < o.length; i++) { const [a, b] = o[i], [c, e] = gan(o[i], o[i - 1]) ? o[i - 1] : [a + d[0], b + d[1]], w = Math.atan2(e - b, c - a), r = to(i); x.save(); x.translate(a, b); x.rotate(w); x.fillStyle = "#F0932A"; elip(x, 0, 0, r * 0.62, r * 0.62); x.fillStyle = "#D8452A"; x.beginPath(); x.moveTo(-r * 0.55, 0); x.lineTo(r * 0.1, -r * 0.42); x.lineTo(r * 0.75, 0); x.lineTo(r * 0.1, r * 0.42); x.fill(); x.restore(); }
        const [a, b] = o[0]; x.translate(a, b); x.rotate(Math.atan2(d[1], d[0])); if (d[0] < 0) x.scale(1, -1);
        x.fillStyle = "#E2552B"; [-1, 1].forEach((z) => { x.beginPath(); x.moveTo(-6, z * 9); x.quadraticCurveTo(-22, z * 17, -28, z * 9); x.quadraticCurveTo(-18, z * 8, -10, z * 3); x.fill(); });
        x.fillStyle = "#FFD15C"; elip(x, 0, 0, 20, 17.5); elip(x, 14, 0, 11, 11.5);
        x.strokeStyle = "#FFF1C2"; x.lineWidth = 2.6; [-1, 1].forEach((z) => { x.beginPath(); x.moveTo(20, z * 7); x.quadraticCurveTo(32, z * 13 + Math.sin(T * 9) * 3, 24, z * 21); x.stroke(); });
        x.fillStyle = "#fff"; [-1, 1].forEach((z) => elip(x, 4, z * 8, 5.6, 5.6)); x.fillStyle = "#23180C"; [-1, 1].forEach((z) => elip(x, 6, z * 8, 2.8, 2.8)); x.fillStyle = "#A9691E"; [-1, 1].forEach((z) => elip(x, 21, z * 4, 1.7, 1.7));
        x.restore(); x.globalAlpha = 1;
        B.ve(x, dt);
        if (!so && s.length < 5 && !chet) nhac(x, chuot ? "Dùng phím mũi tên để đổi hướng" : "Vuốt để đổi hướng", W / 2, H - 36, 19);
        if (chet > 0.9 && !S.xong) { S.xong = 1; S.song = false; het(m, id, so); }
      },
      cham(k, a, b) { if (k === "xuong") p0 = [a, b]; if (k === "len") p0 = null; if (k === "di" && p0) { const X = a - p0[0], Y = b - p0[1]; if (Math.hypot(X, Y) > 24) { re(Math.abs(X) > Math.abs(Y) ? [Math.sign(X), 0] : [0, Math.sign(Y)]); p0 = [a, b]; } } },
      phim: (k, xuong) => { const h = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[k]; if (xuong && h) re(h); }
    });
    return S.dung;
  };

  /* ================= NHẢY SẠP ================= hai nhịp gõ mở, nhịp thứ ba hai cây sạp chập lại: nhảy đúng lúc ấy */
  TRO.sap = (m, id) => {
    let so = 0, tim = 3, h = 0, v = 0, phach = 0, luc = -0.4, T1 = 0.62, sang = 0, vap = 0, lien = 0, bat = false;
    const dung = hinh({ tt: "vui", co: 230 }), nhay = hinh({ tt: "reo", co: 230 }), nga = hinh({ tt: "ngac", co: 230 }), B = bay(), soVe = () => chu(`${so}${mang(tim)}`);
    const b1 = TH.rand("sap1"), b2 = TH.rand("sap2"), ngoi = [null, null]; [b1, b2].forEach((a, i) => TH.canvas(a, { tt: "ngoi", co: 170 }).then((c) => (ngoi[i] = c)).catch(() => {}));
    soVe();
    const bung = () => { if (h > 2 || vap > 0 || tim <= 0) return; bat = true; v = 640; am("bam"); };
    const S = san(m, {
      ve(x, dt, T) {
        const { W, H } = S, giua = H * 0.68, X = W / 2, CAO = 190;
        // nhịp: 0, 1 gõ mở; 2 chập
        if (tim > 0) luc += dt;
        if (luc >= T1) {
          luc -= T1; phach = (phach + 1) % 3;
          if (phach === 2) { am("trong", { bac: 0 }); sang = 1; } else am("trong", { bac: 2 });
          if (phach === 0) T1 = Math.max(0.3, T1 - 0.011);
        }
        const chap = phach === 2 ? kep(luc / 0.07, 0, 1) * (luc > T1 * 0.6 ? kep((T1 - luc) / (T1 * 0.4), 0, 1) : 1) : phach === 1 ? kep((luc - (T1 - 0.09)) / 0.09, 0, 1) * 0.65 : 0;
        const kho = 54 - chap * 45, nay = phach !== 2 && luc < 0.1 ? Math.sin((luc / 0.1) * 3.14) * 7 : 0;
        if (h > 0 || v > 0) { v -= 2350 * dt; h += v * dt; if (h <= 0) { h = 0; v = 0; } }
        vap = Math.max(0, vap - dt); sang = Math.max(0, sang - dt * 2.6);
        // chập đúng lúc còn đứng dưới đất là vấp
        if (phach === 2 && luc > 0.05 && !S.da) { S.da = 1; if (bat || so || tim < 3) { if (h > 24) { const dep = Math.abs(v) < 190; lien++; const d = dep ? 2 : 1; so += d; B.them(X, giua - 210, dep ? "Đẹp! +2" : "+1", dep ? "#8AF0A3" : "#FFE08A", dep ? 36 : 30); am(lien % 5 === 0 ? "nhan" : "cong"); } else { tim--; vap = 0.7; lien = 0; am("sai"); B.them(X, giua - 210, "Vấp rồi!", "#FFB1A6"); navigator.vibrate && navigator.vibrate(60); } soVe(); } }
        if (phach !== 2) S.da = 0;
        x.fillStyle = doc(x, 0, H, [[0, "#1B1F52"], [0.5, "#6A3468"], [1, "#C9663F"]]); x.fillRect(0, 0, W, H);
        quang(x, X, giua + 10, Math.min(W * 0.62, 420), "#FFB35A", 0.42 + sang * 0.3);
        x.fillStyle = "#2A2256"; x.beginPath(); x.moveTo(0, giua - 60); for (let q = 0; q <= W + 20; q += 20) x.lineTo(q, giua - 88 - Math.abs(Math.sin(q * 0.011 + 0.6)) * 92); x.lineTo(W + 20, giua - 60); x.fill();
        [0.14, 0.86].forEach((k) => { const a = W * k, b = giua - 74; x.fillStyle = "#171336"; x.fillRect(a - 44, b - 8, 88, 40); x.beginPath(); x.moveTo(a - 70, b - 2); x.quadraticCurveTo(a - 36, b - 22, a - 26, b - 62); x.lineTo(a + 26, b - 62); x.quadraticCurveTo(a + 36, b - 22, a + 70, b - 2); x.fill(); x.fillStyle = "#FFC46B"; x.fillRect(a - 9, b + 6, 18, 18); });
        x.fillStyle = doc(x, giua - 60, H, [[0, "#8A4634"], [1, "#4C2230"]]); x.fillRect(0, giua - 60, W, H - giua + 60); quang(x, X, giua + 6, Math.min(W * 0.5, 330), "#FFC97A", 0.28);
        const rong = Math.min(W * 0.5 - 6, 330), sao = (Y) => { x.fillStyle = "rgba(20,8,16,.35)"; x.fillRect(X - rong, Y + 9, rong * 2, 6); x.fillStyle = doc(x, Y - 8, Y + 9, [[0, "#F6E2A0"], [0.4, "#D8AE4E"], [1, "#7F5A1C"]]); x.beginPath(); x.roundRect(X - rong, Y - 8, rong * 2, 16, 8); x.fill(); x.fillStyle = "rgba(90,56,14,.55)"; for (let i = -3; i <= 3; i++) x.fillRect(X + (i * rong) / 3.6, Y - 8, 3, 16); };
        const ng = (i) => { const c = ngoi[i], a = X + (i ? 1 : -1) * Math.min(rong + 6, W / 2 - 34), cao = 128; if (!c) return; x.save(); x.translate(a, giua + 26); if (i) x.scale(-1, 1); x.drawImage(c, (-cao * 0.8) / 2, -cao * TH.CHAN, cao * 0.8, cao); x.restore(); };
        sao(giua - kho - nay);
        if (W > 520) (ng(0), ng(1));
        x.fillStyle = "rgba(20,8,16,.4)"; elip(x, X, giua + 4, 44 - Math.min(18, h * 0.1), 11);
        const hh = vap > 0 ? nga.c : h > 8 ? nhay.c : dung.c; if (hh) { const nh = h === 0 && !vap ? 1 + Math.sin(T * 6) * 0.012 : 1; x.save(); x.translate(X, giua + 6 - h); if (vap > 0) x.rotate(Math.sin(vap * 18) * 0.13); x.scale(1, nh); x.drawImage(hh, (-CAO * 0.8) / 2, -CAO * TH.CHAN, CAO * 0.8, CAO); x.restore(); }
        sao(giua + kho + nay);
        // ba đốm báo nhịp: tới đốm to là nhảy
        [0, 1, 2].forEach((i) => { const on = i === phach, a = X + (i - 1) * 54, r = i === 2 ? 17 : 11; x.fillStyle = on ? (i === 2 ? "#FFD15C" : "#FFFFFF") : "rgba(255,255,255,.26)"; elip(x, a, H * 0.13, r + (on ? 4 * (1 - kep(luc / T1, 0, 1)) : 0), r + (on ? 4 * (1 - kep(luc / T1, 0, 1)) : 0)); });
        B.ve(x, dt);
        if (!so && tim === 3) nhac(x, `${chuot ? "Bấm phím cách" : "Chạm"} để nhảy khi đốm to sáng lên`, X, H * 0.235, 19);
        if (tim <= 0 && !S.xong) { S.xong = 1; setTimeout(() => { S.song = false; het(m, id, so); }, 750); }
      },
      cham: (k) => k === "xuong" && bung(),
      phim: (k, xuong, lap) => xuong && !lap && /^( |ArrowUp)$/.test(k) && bung()
    });
    return S.dung;
  };

  /* ================= LẬT HÌNH ================= tìm các cặp Tò He giống nhau; xong một bàn thì bàn sau nhiều hình hơn */
  TRO.lat = (m, id) => {
    let song = true, luot = 0, ban = 0;
    const moi = () => {
      const rong = m.clientWidth > m.clientHeight, cap = ban ? 10 : 8, hat = Math.random() * 1e9, l = Array.from({ length: cap }, (_, i) => TH.rand(`lat${Math.floor(hat)}${i}`, { du: 1 })), C = u.shuffle(l.concat(l), hat), cot = rong ? (cap === 8 ? 8 : 10) : 4, c2 = m.clientWidth / m.clientHeight > 1.9 ? cot : rong ? (cap === 8 ? 6 : 7) : 4;
      m.innerHTML = `<div class="tc-l" style="--c:${rong ? (m.clientWidth / m.clientHeight > 2.4 ? cot : cap === 8 ? 4 : 5) : c2}">${C.map((x, i) => `<button type="button" data-i="${i}" data-im="1" aria-label="Thẻ ${i + 1}"><span><i>${HS.ic("sao")}</i><u>${TH.html(x, 132, { khung: "dau" })}</u></span></button>`).join("")}</div>`;
      const g = m.firstElementChild, soC = Number(g.style.getPropertyValue("--c")), hang = Math.ceil(C.length / soC), co = () => { const z = Math.floor(Math.min((m.clientWidth - 24 - (soC - 1) * 10) / soC, (m.clientHeight - 24 - (hang - 1) * 10) / hang, 168)); g.style.setProperty("--z", `${z}px`); };
      co(); S.co = co;
      let a = null, khoa = false, ok = 0;
      u.$$("button", g).forEach((b) => (b.onclick = () => {
        if (khoa || nghiOn || b.classList.contains("mo")) return;
        b.classList.add("mo"); am("bam");
        if (!a) return void (a = b);
        luot++; chu(`${luot} lượt`);
        const x = a; a = null;
        if (C[x.dataset.i] === C[b.dataset.i]) { setTimeout(() => { [x, b].forEach((e) => e.classList.add("dung")); am("dung"); if (++ok === cap) setTimeout(() => song && (ban ? het(m, id, luot, { de: `Xong hai bàn, ${luot} lượt` }) : ((ban = 1), moi())), 700); }, 260); }
        else { khoa = true; setTimeout(() => { [x, b].forEach((e) => e.classList.remove("mo")); khoa = false; }, 820); }
      }));
    };
    const S = {}, co = () => S.co && S.co();
    addEventListener("resize", co);
    chu("0 lượt");
    moi();
    return () => { song = false; removeEventListener("resize", co); };
  };

  /* ================= Ô ĂN QUAN ================= em đi hàng dưới, máy đi hàng trên. Quan tính 10 dân
     Ô đánh số theo vòng: 0–4 hàng của em (trái → phải), 5 quan phải, 6–10 hàng của máy (phải → trái), 11 quan trái */
  const O = {
    moi: () => ({ d: [5, 5, 5, 5, 5, 0, 5, 5, 5, 5, 5, 0], q: [0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1], an: [0, 0] }),
    chep: (s) => ({ d: s.d.slice(), q: s.q.slice(), an: s.an.slice() }),
    la: (i) => i === 5 || i === 11, tr: (i) => (i + 12) % 12, con: (s, i) => s.d[i] + s.q[i] > 0,
    het: (s) => ![5, 11].some((i) => O.con(s, i)),
    // Đi một nước, trả về từng bước để diễn: b bốc, r rải, a ăn
    di(s, ai, i, h) {
      const L = []; let tay = s.d[i], p = i;
      s.d[i] = 0; L.push(["b", i, tay]);
      for (let lap = 0; lap < 400; lap++) {
        while (tay) { p = O.tr(p + h); s.d[p]++; tay--; L.push(["r", p, tay]); }
        const n = O.tr(p + h);
        if (O.la(n) && O.con(s, n)) break; // tới ô quan còn quân thì dừng
        if (s.d[n]) { tay = s.d[n]; s.d[n] = 0; p = n; L.push(["b", n, tay]); continue; }
        let trong = n;
        for (;;) { const x = O.tr(trong + h); if (O.con(s, trong) || !O.con(s, x)) break; const n2 = s.d[x] + s.q[x] * 10; L.push(["a", x, n2]); s.an[ai] += n2; s.d[x] = s.q[x] = 0; trong = O.tr(x + h); }
        break;
      }
      return L;
    },
    hang: (ai) => (ai ? [6, 7, 8, 9, 10] : [0, 1, 2, 3, 4]),
    // Hết quân ở hàng mình: lấy năm dân đã ăn rải ra
    rai(s, ai) { if (O.hang(ai).some((i) => s.d[i])) return false; O.hang(ai).forEach((i) => (s.d[i] = 1)); s.an[ai] -= 5; return true; },
    thu(s) { [0, 1].forEach((ai) => O.hang(ai).forEach((i) => ((s.an[ai] += s.d[i]), (s.d[i] = 0)))); },
    nuoc: (s, ai) => O.hang(ai).filter((i) => s.d[i]).flatMap((i) => [[i, 1], [i, -1]]),
    // Máy nghĩ trước hai nước: phần mình ăn trừ phần em ăn lại nhiều nhất. sau: 0…1, bao nhiêu phần nước đi được nghĩ kĩ; còn lại đi bừa
    chon(s, sau = 1) {
      const diem = (z, ai) => z.an[ai] - z.an[1 - ai], ds = O.nuoc(s, 1);
      let tot = null, cao = -1e9;
      if (Math.random() > sau) return ds[Math.floor(Math.random() * ds.length)];
      ds.forEach(([i, h]) => {
        const a = O.chep(s); O.di(a, 1, i, h);
        let v = diem(a, 1);
        if (O.het(a)) { O.thu(a); v = diem(a, 1) * 1.5; }
        else { O.rai(a, 0); v = Math.min(...O.nuoc(a, 0).map(([j, k]) => { const b = O.chep(a); O.di(b, 0, j, k); if (O.het(b)) O.thu(b); return diem(b, 1); }), v); }
        v += Math.random() * 0.5;
        if (v > cao) ((cao = v), (tot = [i, h]));
      });
      return tot;
    }
  };
  TC._o = O;
  TRO.oanquan = (m, id) => {
    let s = O.moi(), song = true, ban = true, chon = -1, luot = 0;
    const SAU = kep(0.2 + 0.1 * (Number(HS.nho("l360:tc-oanquan")) || 0), 0.2, 0.9); // ván đầu máy đi dễ, em thắng càng nhiều máy càng chơi hay
    // Màn dọc: ô cao hơn cho dễ chạm. RC: chiều cao một hàng
    const R = 100, RC = m.clientHeight > m.clientWidth * 1.1 ? 184 : 100, G = 44 + RC, HB = RC * 2 + 88, TR = RC + 4, cx = (i) => (i < 5 ? 160 + i * R : i === 5 ? 661 : i < 11 ? 160 + (10 - i) * R : 59), cy = (i) => (i < 5 ? G + RC / 2 : O.la(i) ? G : G - RC / 2);
    m.innerHTML = `<div class="oq"><p class="oq-n may"><span>${HS.dau(TH.rand("oanquan-may", { du: 1 }), 46, "nghi")}</span><b>Máy</b><em>0</em></p><svg viewBox="-6 0 732 ${HB}" role="group" aria-label="Bàn Ô ăn quan"><defs><linearGradient id="oqN" x2="0" y2="1"><stop offset="0" stop-color="#C98A52"/><stop offset="1" stop-color="#8E5530"/></linearGradient><radialGradient id="oqD" cx=".35" cy=".3"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".5" stop-color="#CBD6E6"/><stop offset="1" stop-color="#7D8CA6"/></radialGradient><radialGradient id="oqQ" cx=".35" cy=".3"><stop offset="0" stop-color="#FFE9A6"/><stop offset=".5" stop-color="#EFA32C"/><stop offset="1" stop-color="#A65C12"/></radialGradient></defs>
      <path d="M110 40H610A104 ${TR} 0 0 1 610 ${G + TR}H110A104 ${TR} 0 0 1 110 40Z" fill="url(#oqN)"/><path d="M110 44H610A100 ${RC} 0 0 1 610 ${G + RC}H110A100 ${RC} 0 0 1 110 44Z" fill="none" stroke="#FFF1D8" stroke-width="4"/><path d="${[110, 210, 310, 410, 510, 610].map((x) => `M${x} 44V${G + RC}`).join("")}M110 ${G}H610" stroke="#FFF1D8" stroke-width="4"/>
      ${Array.from({ length: 12 }, (_, i) => `<g class="oq-o" data-i="${i}" ${i < 5 ? `role="button" tabindex="0" aria-label="Ô ${i + 1} của em"` : ""}><rect x="${O.la(i) ? (i === 5 ? 612 : 10) : cx(i) - 48}" y="${O.la(i) ? 56 : cy(i) - RC / 2 + 2}" width="${O.la(i) ? 98 : 96}" height="${O.la(i) ? RC * 2 - 24 : RC - 4}" rx="${O.la(i) ? 46 : 6}"/><g class="oq-s"></g><text x="${O.la(i) ? cx(i) : cx(i) + 33}" y="${O.la(i) ? G + RC * 0.6 : cy(i) - RC / 2 + 24}"></text></g>`).join("")}
      <g class="oq-h" hidden></g></svg><p class="oq-n em"><span>${HS.dau(av(), 46, "vui")}</span><b>Em</b><em>0</em></p><p class="oq-l" role="status"></p></div>`;
    const sv = u.$(".oq>svg", m), g = u.$$(".oq-o", m), mui = u.$(".oq-h", m), loi = u.$(".oq-l", m), em = u.$$(".oq-n", m);
    // Vị trí từng viên trong ô: xoắn ốc hạt hướng dương, đầy tới đâu thì khít lại tới đó
    const vien = (n, X, Y, r0, r) => Array.from({ length: n }, (_, k) => { const a = k * 2.39996, q = r0 * Math.sqrt((k + 0.5) / Math.max(n, 6)); return `<circle cx="${(X + Math.cos(a) * q).toFixed(1)}" cy="${(Y + Math.sin(a) * q).toFixed(1)}" r="${r}" fill="url(#oqD)"/>`; }).join("");
    const ve = (z = s) => {
      g.forEach((e, i) => {
        const la = O.la(i), n = z.d[i], q = z.q[i], k = `${n}|${q}`;
        if (e._k !== k) { e._k = k; u.$(".oq-s", e).innerHTML = (q ? `<ellipse cx="${cx(i)}" cy="${cy(i) - 24}" rx="21" ry="27" fill="url(#oqQ)"/>` : "") + vien(Math.min(n, 40), cx(i), cy(i) + (la ? (q ? 26 : 4) : 6), la ? 26 : RC > 120 ? 35 : 31, n > 14 ? 6.5 : RC > 120 ? 11 : 9); u.$("text", e).textContent = n + q * 10 || ""; }
        e.classList.toggle("chon", chon === i); e.classList.toggle("duoc", !ban && i < 5 && n > 0);
      });
      [1, 0].forEach((ai, j) => { const b = u.$("em", em[j]); if (b.textContent !== String(z.an[ai])) { b.textContent = z.an[ai]; HS.dong(b, [{ transform: "scale(1.5)" }, { transform: "scale(1)" }], 320); } em[j].classList.toggle("luot", song && luot === ai); });
      const hien = chon >= 0; mui.toggleAttribute("hidden", !hien);
      if (hien) mui.innerHTML = [[-1, -1], [1, 1]].map(([h, z2]) => { const X = cx(chon) + z2 * 34; return `<g class="oq-m" data-h="${h}" role="button" tabindex="0" aria-label="Rải sang ${h > 0 ? "phải" : "trái"}"><circle cx="${X}" cy="${HB - 26}" r="25"/><path d="M${X - z2 * 9} ${HB - 26}h${z2 * 17}m${-z2 * 8} -8l${z2 * 8} 8l${-z2 * 8} 8"/></g>`; }).join("");
    };
    const cham = (e) => {
      const h = e.target.closest(".oq-m"), o = e.target.closest(".oq-o");
      if (ban || nghiOn) return;
      if (h) return di(0, chon, Number(h.dataset.h));
      const i = o ? Number(o.dataset.i) : -1;
      if (i >= 0 && i < 5 && s.d[i]) { chon = chon === i ? -1 : i; am("bam"); loi.textContent = chon < 0 ? "Chọn một ô của em" : "Rải sang trái hay sang phải?"; ve(); }
    };
    sv.addEventListener("click", cham);
    sv.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") (e.preventDefault(), cham(e)); else if (!ban && chon >= 0 && /^Arrow(Left|Right)$/.test(e.key)) (e.preventDefault(), di(0, chon, e.key === "ArrowLeft" ? -1 : 1)); });
    const nghiMot = async (ms) => { await cho(ms); while (song && nghiOn) await cho(200); };
    const di = async (ai, i, h) => {
      ban = true; chon = -1; luot = ai;
      const z = O.chep(s), L = O.di(s, ai, i, h), nhanh = L.length > 26 ? 120 : 175;
      loi.textContent = ai ? "Máy đang đi" : ""; ve(z);
      for (const [k, o, n] of L) {
        if (!song) return;
        if (k === "b") { z.d[o] = 0; am("bam"); } else if (k === "r") { z.d[o]++; am("bam"); } else { z.an[ai] += n; z.d[o] = z.q[o] = 0; am(n >= 10 ? "nhan" : "cong"); loi.textContent = `${ai ? "Máy" : "Em"} ăn ${n >= 10 ? (n > 10 ? `quan và ${n - 10} dân` : "quan") : `${n} dân`}`; }
        ve(z); g[o].classList.add("chop"); setTimeout(() => g[o].classList.remove("chop"), nhanh + 60);
        await nghiMot(k === "a" ? 620 : nhanh);
      }
      if (!song) return;
      if (O.het(s)) return xong();
      luot = 1 - ai;
      if (O.rai(s, luot)) { loi.textContent = `Hàng của ${luot ? "máy" : "em"} hết quân, rải lại 5 dân`; ve(); await nghiMot(1100); }
      if (!song) return;
      if (luot) { ve(); loi.textContent = "Máy đang nghĩ"; await nghiMot(650); if (song) { const c = O.chon(s, SAU); c && di(1, c[0], c[1]); } }
      else { ban = false; loi.textContent = "Tới lượt em, chọn một ô"; ve(); }
    };
    const xong = async () => {
      loi.textContent = "Hết quan, tàn dân, thu quân, bán ruộng"; am("het"); await nghiMot(900); if (!song) return;
      O.thu(s); luot = -1; ve(); await nghiMot(700); if (!song) return;
      const [a, b] = s.an, t = Number(HS.nho("l360:tc-oanquan")) || 0;
      het(m, id, a > b ? t + 1 : 0, { de: a > b ? `Em thắng ${a} – ${b}` : a === b ? `Hoà ${a} – ${b}` : `Máy thắng ${b} – ${a}`, phu: a > b ? (t ? `Em đã thắng máy ${t + 1} lần` : "Ván thắng đầu tiên của em") : "Thử lại một ván nữa nhé." });
    };
    ban = false; loi.textContent = "Chọn một ô của em rồi chọn hướng rải"; ve();
    return () => { song = false; };
  };
})();
