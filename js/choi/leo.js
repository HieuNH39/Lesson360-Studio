/* Leo đỉnh – nhảy từng bệ đá lên cao. Cả phòng cùng một ngọn núi (bản đồ sinh từ mã phòng), vạch sáng là độ cao của các bạn. */
(function () {
  const CH = L360.CHOI, u = L360.u, { kep, tron, muot, duoi } = CH;
  // Năm vùng trời theo độ cao: tên, mốc mét, màu trời trên/dưới, mặt trời, núi xa/gần, sáng trời/đất/nắng, bệ
  const V = [
    { ten: "Ruộng bậc thang", y: 0, mayc: "#FFFFFF", tren: "#3E8FE0", duoi: "#FFE3B0", troi: "#FFD98A", xa: "#8FB7D9", gan: "#4E8F63", s1: "#CFE4FF", s2: "#9C8A62", s3: "#FFE2A8", be: ["leo-ruong-a", "leo-ruong-b", "leo-ruong-c"], hat: "#F6E27A" },
    { ten: "Rừng Hoàng Liên", y: 60, mayc: "#F2FFFB", tren: "#1F6FB8", duoi: "#BFE8DC", troi: "#FFF2C4", xa: "#7FB6B8", gan: "#1F6B5C", s1: "#C4F0EA", s2: "#5F7A62", s3: "#FFF0C2", be: ["leo-da-a", "leo-da-b", "leo-da-c"], hat: "#C9F2A8" },
    { ten: "Biển mây", y: 135, mayc: "#FFE3E0", tren: "#4A5FD0", duoi: "#FFC3B0", troi: "#FFE0B8", xa: "#B79BD6", gan: "#6D6FC0", s1: "#E9DCFF", s2: "#C58FA8", s3: "#FFD0A6", be: ["leo-may-a", "leo-may-b", "leo-may-b"], hat: "#FFFFFF" },
    { ten: "Đỉnh tuyết", y: 220, mayc: "#FFFFFF", tren: "#16357E", duoi: "#A9D8FF", troi: "#EAF6FF", xa: "#8DB4E6", gan: "#3F66B4", s1: "#DDF0FF", s2: "#7A95CC", s3: "#EAF4FF", be: ["leo-bang-a", "leo-bang-b", "leo-bang-b"], hat: "#FFFFFF" },
    { ten: "Trời sao", y: 320, mayc: "#A98BE8", tren: "#0B0A2E", duoi: "#5A2C8E", troi: "#FFE9A8", xa: "#4A2F8C", gan: "#241A5E", s1: "#C9B8FF", s2: "#5E3FA0", s3: "#FFD9F2", be: ["leo-sao-a", "leo-sao-b", "leo-sao-b"], hat: "#FFE27A" }
  ];
  const G = -21, VN = 11.6, MOC = 25;
  // Bệ thứ i của ngọn núi: mọi máy tính ra như nhau
  const nui = (seed) => {
    const R = CH.xx("leo" + seed), B = [{ y: 0, x: 0, k: "dat", w: 9 }];
    let y = 0, x = 0;
    return (i) => {
      while (B.length <= i) {
        const n = B.length, kho = kep(y / 260, 0, 1), v = V.reduce((a, q, j) => (y >= q.y ? j : a), 0);
        y += tron(1.55, 2.35, kho) + R() * tron(0.5, 0.95, kho);
        x = kep(x + (R() - 0.5) * 2 * tron(0.55, 0.8, kho), -1, 1);
        if (Math.abs(x) > 0.94) x *= -0.4;
        const lo = R() * 3 < 1 ? 0 : R() * (1 + kho) < 0.75 ? 1 : 2, b = { y, x, v, lo, k: "be", w: [2.5, 1.85, 1.4][lo] };
        if (v === 2 || v === 4) b.w = [2.2, 1.6, 1.6][lo];
        const q = R();
        if (n > 5 && q < 0.075 + kho * 0.03) b.trong = 1;
        else if (n > 10 && q < 0.2 + kho * 0.16) b.dong = 0.35 + R() * 0.5; // bệ trôi ngang
        else if (v >= 2 && q < 0.36 + kho * 0.06) (b.k = "mong"), (b.w = 1.6);
        if (R() < 0.52) b.xu = 1 + Math.floor(R() * 3);
        b.pha = R() * 6.28;
        if (n > 26 && v >= 1 && R() < 0.055 + kho * 0.05) b.giong = R() < 0.5 ? -1 : 1;
        if (n > 9 && n % 23 === 0) b.den = 1;
        B.push(b);
      }
      return B[i];
    };
  };
  const PH = [1, 2, 3, 4, 5].map((i) => `assets/choi/leo${i}.webp`), MAY = [1, 2, 3].map((i) => `assets/choi/may${i}.webp`);

  CH.TRO.dinh = {
    dv: " m", diem: 5, hd: ["Kéo ngón tay sang trái, phải để điều khiển", "Di chuột hoặc bấm ← → để điều khiển"],
    khoi: [...new Set(V.flatMap((v) => v.be)), "leo-mong", "leo-giong", "leo-trong", "leo-den", "leo-co", "xu", "ngoc-hong"],
    san: { fov: 32, hat: 460 },
    async dung(W, K, o) {
      const T = CH.T, { s, c, S } = W, M = CH.chat(S, { bong: 0.12, net: "#3B2A33" }), MX = CH.chat(S, { bong: 0.9, choi: 0.15 }), MD = CH.chat(S, { choi: 0.55 }), nv = await CH.nhan(o.av, 1.62), be = nui(o.seed), PN = await CH.phong(W, PH, { phong: 1.5 }), AM = await Promise.all(MAY.map((x) => CH.anh(x)));
      s.add(nv.g);
      // Sương xa hoà vào màu chân trời
      S.uXa.value.set(40, 90);
      const luu = o.luu || {}, y0 = Math.floor((luu.cao || 0) / MOC) * MOC;
      let i0 = 0;
      while (be(i0 + 1).y < y0) i0++;
      const b0 = be(i0), mang = 1 + (o.dung || 0), P = { x: 0, y: b0.y + 0.02, vx: 0, vy: 0, tx: 0, m: mang, cao: luu.cao || 0, xu: luu.xu || 0, day: 0, den: 0, an: 0, chuoi: 0, nga: 0 };
      const cao0 = P.cao, T0 = 40;
      let FW = 5, cy = P.y + 2.4, zc = 17, vh = 9, dang = 0, con = T0, het = 0, hv = -1, W1 = 0;
      const bong = CH.tam("bong", { mau: "#1A2340", mo: 0.3, w: 1.1, h: 0.4 });
      bong.rotation.x = -Math.PI / 2;
      s.add(bong);
      W.onco = () => {
        const a = W.w / W.h;
        FW = kep(a * 9.2 * 0.92, 4.7, 8.2);
        zc = a < 0.62 ? (FW / a / 0.94) / (2 * Math.tan((c.fov * Math.PI) / 360)) : 9.2 / (2 * Math.tan((c.fov * Math.PI) / 360));
        vh = 2 * zc * Math.tan((c.fov * Math.PI) / 360);
      };
      W.onco();
      /* --- Bệ đang hiện: chỉ giữ những bệ quanh máy quay --- */
      const hien = new Map(), lay = {}, kho = {};
      const rut = (k, f) => (kho[k] && kho[k].pop()) || f(), cat = (k, m) => ((m.visible = false), (kho[k] = kho[k] || []).push(m));
      const them = (i) => {
        const b = be(i), h = { b, i, m: [], y: b.y, x: 0, lun: 0, vl: 0, tan: 0, xu: [] };
        const kh = b.k === "dat" ? "leo-ruong-a" : b.k === "mong" ? "leo-mong" : V[b.v].be[b.lo], mm = rut(kh, () => { const q = CH.vat(kh, M); s.add(q); return q; });
        mm.visible = true; mm.scale.setScalar(b.k === "dat" ? 2.6 : 1); mm.rotation.y = b.k === "dat" ? 0 : (b.pha - 3.14) * 0.06;
        h.g = mm; h.kh = kh;
        if (b.trong) { h.tr = rut("leo-trong", () => { const q = CH.vat("leo-trong", MX); s.add(q); return q; }); h.tr.visible = true; }
        if (b.giong) { h.gi = rut("leo-giong", () => { const q = CH.vat("leo-giong", M); s.add(q); return q; }); h.gi.visible = true; }
        if (b.den && !lay["d" + i]) { h.de = rut("leo-den", () => { const q = CH.vat("leo-den", MD); q.scale.setScalar(1.1); s.add(q); return q; }); h.de.visible = true; }
        if (b.xu && !b.trong) for (let k = 0; k < b.xu; k++) if (!lay[i + "x" + k]) { const q = rut("xu", () => { const z = CH.vat("xu", MX); s.add(z); return z; }); q.visible = true; h.xu.push({ q, k, dx: (k - (b.xu - 1) / 2) * 0.62 }); }
        hien.set(i, h);
        return h;
      };
      const bo = (h) => { cat(h.kh, h.g); h.tr && cat("leo-trong", h.tr); h.gi && cat("leo-giong", h.gi); h.de && cat("leo-den", h.de); h.xu.forEach((x) => cat("xu", x.q)); hien.delete(h.i); };
      const px = (b, t) => b.k === "dat" ? 0 : b.x * (FW / 2 - b.w / 2) * (1) + (b.dong ? Math.sin(t * (0.7 + b.dong) + b.pha) * Math.min(1.1, FW / 2 - b.w / 2) * 0.8 : 0);
      /* --- Cờ mốc và vạch độ cao của các bạn --- */
      const co = {}, vach = (o.ban || []).filter((x) => x.s > P.cao + 1 && x.u !== o.uid).sort((a, b) => a.s - b.s).map((x) => ({ x })), vuot = [];
      const dongco = (y) => { if (co[y]) return; const q = CH.vat("leo-co", M); s.add(q); const n = CH.chu(y + " m", { mau: "#5A2E12", cao: 0.28 }); q.add(n); n.position.set(0, 0.5, 0.16); co[y] = { q, d: y <= P.cao }; };
      const taoVach = (v) => { const g = new T.Group(), l = CH.tam("sang", { mau: "#FFE08A", mo: 0.6, w: FW * 1.5, h: 0.12, cong: 1 }), n = CH.chu(`${u.esc(v.x.n)} · ${Math.round(v.x.s)} m`, { nen: "rgba(18,24,58,.78)", mau: "#FFE9A8", cao: 0.4 }); n.position.set(-FW / 2 + n.scale.x / 2 + 0.05, 0.3, 0.2); g.add(l, n); g.position.set(0, v.x.s, -0.7); s.add(g); v.g = g; };
      /* --- Mây bay các lớp --- */
      const R = CH.xx(3), may = Array.from({ length: 15 }, (_, i) => { const tr = i >= 12, a = AM[i % 3], q = CH.tam(a, { mo: tr ? 0.5 : 0.92 }), z = tr ? 4.2 : -4 - (i % 12) * 1.4, w = tr ? 5.5 : 2.6 + R() * 3.4; q.scale.set(w, (w * a.image.height) / a.image.width, 1); q.position.set((R() - 0.5) * 22, (R() - 0.5) * 22, z); q.renderOrder = tr ? 15 : -50 + i; q.dv = (0.1 + R() * 0.24) * (R() < 0.5 ? -1 : 1); q.mo0 = tr ? 0.42 : 0.6 + R() * 0.35; s.add(q); return q; });
      /* --- Bảng thông tin --- */
      const L = W.lop;
      L.innerHTML = `<div class="ch-tren"><div class="ch-o to"><span>Độ cao</span><b><i id="cC">0</i> m</b></div><div class="ch-gio"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19"/><circle id="cG" cx="22" cy="22" r="19"/></svg><b id="cS"></b></div><div class="ch-o phai" id="cH"></div></div><div class="ch-mang" id="cM"></div><div class="ch-day"><div class="ch-thanh"><i id="cX"></i><img src="assets/arena/do-xu.webp" alt=""></div><span>Đủ 10 xu: thả đèn trời</span></div>`;
      const E = (k) => u.$("#" + k, L), eM = E("cM"), eC = E("cC"), eG = E("cG"), eS = E("cS"), eH = E("cH"), eX = E("cX");
      const veM = () => (eM.innerHTML = Array.from({ length: Math.max(mang, P.m) }, (_, i) => `<i class="${i < P.m ? "" : "het"}"></i>`).join(""));
      veM();
      const veH = () => {
        const tr = vach.filter((v) => !v.q)[0], hang = 1 + vach.filter((v) => !v.q).length;
        eH.innerHTML = (o.ban || []).length > 1 ? `<span>Hạng</span><b>${hang}</b>${tr ? `<em>${u.esc(tr.x.n)} hơn em ${Math.max(1, Math.round(tr.x.s - P.cao))} m</em>` : "<em>Em đang cao nhất</em>"}` : `<span>Mốc tiếp theo</span><b>${(Math.floor(P.cao / MOC) + 1) * MOC} m</b>`;
      };
      /* --- Màu trời theo độ cao --- */
      const A = {}, mau = (k, a, b, t, e) => (A[k] = A[k] || {}, e.copy(A[k][a] || (A[k][a] = new T.Color(V[a][k]))).lerp(A[k][b] || (A[k][b] = new T.Color(V[b][k])), t));
      const vung = (y) => {
        let i = V.reduce((a, q, j) => (y >= q.y ? j : a), 0), j = Math.min(V.length - 1, i + 1), t = i === j ? 0 : muot(kep((y - (V[j].y - 22)) / 22, 0, 1));
        mau("s1", i, j, t, S.uTren.value); mau("s2", i, j, t, S.uDuoi.value); mau("s3", i, j, t, S.uNang.value);
        mau("duoi", i, j, t, S.uSuong.value);
        // Tranh nền trôi dần lên trên trong từng vùng rồi mờ sang vùng sau
        const y1 = i === V.length - 1 ? V[i].y + 160 : V[i + 1].y;
        PN.den(i + kep((y - V[i].y) / (y1 - V[i].y), 0, 0.999), 0.5 + P.x * 0.02, (n, k) => kep(k, 0, 1));
        const dem = i >= 4 ? 1 : i === 3 ? t : 0;
        may.forEach((q) => { q.material.opacity = q.mo0 * tron(1, 0.4, dem); mau("mayc", i, j, t, q.material.color); });
        if (i !== hv) { if (hv >= 0 && dang) CH.lon(W, `<small>Đã tới</small>${V[i].ten}`, "vang", 1500), CH.am("thuong"); hv = i; }
      };
      /* --- Diễn biến --- */
      const Z = {
        batdau() { dang = 0; CH.lon(W, `<span class="ch-tay">${K.cx == null && "ontouchstart" in window ? G1[0] : G1[1]}</span>`, "hd", 1900); setTimeout(() => { dang = 1; P.vy = VN; CH.am("vao"); }, 900); },
        het(vi) {
          if (het) return;
          het = 1; dang = 2;
          const cao = Math.floor(P.cao), them2 = Math.max(0, cao - Math.floor(cao0));
          setTimeout(() => Z.xong({ s: them2, tong: cao, luu: { cao: P.cao, xu: P.xu }, vuot, loi: vi === "gio" ? "Hết giờ leo" : vi === "het" ? "Hết giờ trận đấu" : "Em đã dừng ở đây", dong: [["Cao nhất", cao + " m"], ["Lần sau leo tiếp từ", Math.floor(cao / MOC) * MOC + " m"]] }), vi === "nga" ? 500 : 250);
        }
      };
      const G1 = CH.TRO.dinh.hd;
      W._leo = { P, be, get h() { return hien; } };
      W.buoc = (dt, t, dt0) => {
        /* Điều khiển */
        const lai = K.phai - K.trai;
        if (dang === 1) {
          if (lai) (P.tx = P.x + lai * 1.5);
          else if (K.cx != null && !("ontouchstart" in window && K.cham)) P.tx = ((K.cx - W.w / 2) / W.h) * vh;
          else if (K.dx) P.tx += (K.dx / W.h) * vh * 1.75;
        }
        K.dx = 0; K.lay();
        const bien = FW / 2 - 0.3;
        P.tx = kep(P.tx, -bien, bien);
        const vx = kep((P.tx - P.x) * 11, -13, 13);
        P.vx = duoi(P.vx, vx, 16, dt);
        P.x = kep(P.x + P.vx * dt, -bien, bien);
        /* Lên xuống */
        const py = P.y;
        if (dang === 1 || dang === 2) {
          if (P.den > 0) { P.den -= dt; P.vy = duoi(P.vy, 12.5, 6, dt); if (P.den <= 0) P.vy = 9; W.H.ban({ x: P.x, y: P.y, z: -0.1 }, 1, { mau: ["#FFD36B", "#FF9A3C"], goc: -1.57, xoe: 1, toc: 2.5, co: 0.5, song: 0.6, loai: "sang" }); }
          else P.vy += G * dt;
          P.y += P.vy * dt;
        }
        /* Tạo, bỏ bệ */
        const lo = cy - vh * 0.75, hi = cy + vh * 0.8;
        for (const h of [...hien.values()]) if (h.b.y < lo - 2 || h.b.y > hi + 3 || (h.tan > 0.6)) bo(h);
        let i = W1;
        while (be(i).y < lo - 1.5) i++;
        W1 = Math.max(0, i - 2);
        for (let k = W1; be(k).y < hi + 1; k++) if (!hien.has(k) && !lay["t" + k]) them(k);
        /* Bệ và va chạm */
        for (const h of hien.values()) {
          const b = h.b, x = px(b, t);
          h.vl += (-h.lun * 190 - h.vl * 13) * dt; h.lun += h.vl * dt;
          h.g.position.set(x, b.y + h.lun, b.k === "dat" ? 0 : 0); h.g.rotation.z = h.lun * 0.25 * (h.lech || 0) + Math.sin(t * 0.9 + b.pha) * 0.012;
          if (h.tan) { h.tan += dt * 2.4; h.g.scale.setScalar(Math.max(0.01, 1 - h.tan * 1.5)); }
          if (h.tr) { h.tr.position.set(x, b.y + h.lun, 0.05); h.tr.scale.set(1.15 + (h.bat || 0) * 0.16, 1.15 - (h.bat || 0) * 0.42, 1.15 + (h.bat || 0) * 0.16); h.bat = duoi(h.bat || 0, 0, 7, dt); }
          if (h.gi) { const gx = x + b.giong * (b.w / 2 + 0.7) * (0.9), gy = b.y + 1.5 + Math.sin(t * 1.6 + b.pha) * 0.3; h.gi.position.set(kep(gx, -bien, bien), gy, 0); h.gi.scale.setScalar(0.62); if (Math.sin(t * 5 + b.pha) > 0.93) W.H.ban({ x: h.gi.position.x, y: gy - 0.35, z: 0.2 }, 1, { mau: "#FFE45C", goc: -1.57, xoe: 0.8, toc: 4, co: 0.32, song: 0.25, loai: "sao" }); if (dang === 1 && P.den <= 0 && P.an <= 0 && Math.abs(P.x - h.gi.position.x) < 0.78 && Math.abs(P.y + 0.75 - gy) < 0.72) { P.vy = Math.min(P.vy, -4); P.an = 0.8; W.rung = 0.5; CH.am("no"); CH.rung(60); CH.nay(W, "Mây giông!", P.x, P.y + 1.8, "do"); W.H.ban({ x: P.x, y: P.y + 0.8 }, 16, { mau: ["#FFE45C", "#FFFFFF"], toc: 7, co: 0.4, loai: "sao", song: 0.4 }); } }
          if (h.de) { const dx = x, dy = b.y + 1.0 + Math.sin(t * 1.8 + b.pha) * 0.14; h.de.position.set(dx, dy, 0.1); h.de.rotation.y = t * 0.6; if (dang === 1 && P.den <= 0 && Math.abs(P.x - dx) < 0.8 && Math.abs(P.y + 0.7 - dy) < 1.1) { lay["d" + h.i] = 1; cat("leo-den", h.de); h.de = null; nang(1.35); } }
          h.xu.forEach((q) => { const X = x + q.dx, Y = b.y + 0.72 + Math.sin(t * 3 + q.k * 0.9) * 0.07; q.q.position.set(X, Y, 0.1); q.q.rotation.y = t * 3.2 + q.k * 0.5; if (dang === 1 && Math.abs(P.x - X) < 0.56 && P.y < Y + 0.35 && P.y + 1.6 > Y - 0.3) { q.an = 1; lay[h.i + "x" + q.k] = 1; cat("xu", q.q); P.chuoi = P.gx && t - P.gx < 1.1 ? P.chuoi + 1 : 0; P.gx = t; P.day++; P.xu++; CH.am("xu", P.chuoi); W.H.ban({ x: X, y: Y, z: 0.3 }, 7, { mau: ["#FFE27A", "#FFB52E"], toc: 3.6, co: 0.24, loai: "sao", song: 0.45 }); if (P.day >= 10) (P.day = 0), nang(1.7); } });
          h.xu = h.xu.filter((q) => !q.an);
          // Đáp lên bệ khi đang rơi qua mặt bệ
          if (dang === 1 && P.vy < 0 && P.den <= 0 && !h.tan && P.an <= 0 && py >= b.y - 0.02 && P.y <= b.y + (h.tr ? 0.62 : 0.03) && Math.abs(P.x - x) < b.w / 2 + 0.2) {
            const tr = h.tr && Math.abs(P.x - x) < 0.95;
            P.y = b.y + (tr ? 0.6 : 0.02);
            h.vl -= tr ? 1.5 : 2.6; h.lech = P.x > x ? -1 : 1;
            nv.nen(tr ? -7 : -4.6);
            if (tr) { P.vy = 19.5; h.bat = 1; CH.am("trong"); CH.rung(25); W.H.ban({ x: P.x, y: P.y }, 22, { mau: ["#FFD36B", "#FFF3C4", "#FF9A3C"], goc: 1.57, xoe: 2, toc: 7, co: 0.36, loai: "sao", song: 0.6 }); vongSang(P.x, P.y, "#FFD36B"); }
            else { P.vy = VN; CH.am("nhay"); W.H.ban({ x: P.x, y: P.y + 0.05, z: 0.2 }, 6, { mau: V[b.v || 0].hat, goc: 1.57, xoe: 2.8, toc: 2, co: 0.34, loai: "khoi", song: 0.42, no: 1.2, mo: 0.7 }); }
            if (b.k === "mong") { h.tan = 0.01; lay["t" + h.i] = 1; W.H.ban({ x, y: b.y, z: 0.1 }, 12, { mau: ["#FFE3EF", "#FFFFFF"], toc: 2.4, co: 0.7, loai: "khoi", song: 0.6, no: 1, rong: 1.2 }); }
          }
        }
        P.an = Math.max(0, P.an - dt);
        /* Độ cao, cờ mốc, vượt bạn */
        if (dang === 1 && P.y > P.cao) {
          P.cao = P.y;
          const m = Math.floor(P.cao / MOC) * MOC;
          if (m > 0 && co[m] && !co[m].d) { co[m].d = 1; CH.lon(W, `<small>Cắm cờ</small>${m} m`, "", 1200); CH.am("chuan", 3); W.H.ban({ x: co[m].q.position.x, y: m + 1.2 }, 26, { mau: ["#FF5A5F", "#FFD21F", "#FFFFFF", "#38D39F"], toc: 6, co: 0.3, loai: "la", nang: -6, song: 1.1 }); }
          for (const v of vach) if (!v.q && P.cao > v.x.s) { v.q = 1; vuot.push(v.x.n); CH.nay(W, `Vượt ${u.esc(v.x.n)}!`, P.x, P.y + 2, "xanh"); CH.am("chuan", 1); if (v.g) v.g.children[0].material.color.set("#5EF0A8"); }
        }
        for (let m = Math.max(MOC, Math.floor(lo / MOC) * MOC); m <= hi; m += MOC) { dongco(m); const q = co[m].q; let k = 0; while (be(k).y < m) k++; q.position.set(kep(px(Object.assign({}, be(k), { dong: 0 }), 0) > 0 ? -FW / 2 + 0.75 : FW / 2 - 1.15, -9, 9), m - 0.1, -0.9); q.visible = true; q.rotation.y = Math.sin(t * 1.3 + m) * 0.05; }
        for (const m in co) if (m < lo - 3 || m > hi + 3) co[m].q.visible = false;
        for (const v of vach) if (v.x.s > lo && v.x.s < hi && !v.g) taoVach(v);
        /* Rơi khỏi màn hình: đèn trời cứu nếu còn mạng */
        if (dang === 1 && P.y < cy - vh / 2 - 1.4) {
          P.m--; veM(); CH.am("nga"); W.rung = 0.35; CH.rung(80);
          eM.classList.remove("rung"); void eM.offsetWidth; eM.classList.add("rung");
          if (P.m <= 0) Z.het("nga");
          else {
            let k = W1; while (be(k + 1).y < cy - 0.6) k++;
            for (; be(k).k === "mong" || lay["t" + k]; k--);
            P.y = cy - vh / 2 - 0.6; P.vy = 14; P.tx = P.x = px(be(k), t); P.den = kep((be(k).y + 2.2 - P.y) / 11.5, 0.4, 1.2);
            CH.nay(W, "Đèn trời cứu em!", P.x, cy - 0.5, "vang"); CH.am("vut");
          }
        }
        /* Dáng nhân vật */
        const dy = P.den > 0;
        nv.g.position.set(P.x, P.y, 0.42); nv.gio(P.vx * 0.16, P.vy * 0.1);
        nv.g.rotation.y = duoi(nv.g.rotation.y, kep(P.vx * 0.09, -0.95, 0.95), 10, dt);
        nv.g.rotation.z = duoi(nv.g.rotation.z, kep(-P.vx * 0.022, -0.3, 0.3), 10, dt);
        dang === 0 ? nv.dung(t) : nv.bay(dy ? 9 : P.vy, t, kep(P.vx / 8, -1, 1));
        if (dang === 2 && P.y < cy - vh) P.vy = 0, (P.y = cy - vh);
        nv.buoc(t, dt);
        den.visible = dy; if (dy) { den.position.set(P.x, P.y + 1.95, -0.05); den.rotation.y = t; }
        // Bóng đổ xuống bệ gần nhất bên dưới
        let bh = null; for (const h of hien.values()) if (h.b.y <= P.y + 0.1 && Math.abs(P.x - h.g.position.x) < h.b.w / 2 + 0.1 && (!bh || h.b.y > bh.b.y)) bh = h;
        bong.visible = !!bh; if (bh) { const q = kep(1 - (P.y - bh.b.y) / 4, 0, 1); bong.position.set(P.x, bh.b.y + bh.lun + 0.05, 0.35); bong.material.opacity = 0.34 * q; bong.scale.set(0.7 + 0.5 * q, 0.5 + 0.35 * q, 1); }
        /* Máy quay */
        const dich = P.y + (P.vy > 0 ? 1.9 : 0.9);
        if (dang !== 2) cy = Math.max(cy, duoi(cy, dich, dy || P.vy > 14 ? 5.5 : 3.6, dt));
        c.position.set(P.x * 0.1, cy + 0.35, zc); c.lookAt(P.x * 0.06, cy, 0);
        c.rotation.z += kep(P.vx * 0.0016, -0.02, 0.02);
        vung(cy);
        may.forEach((q) => { q.position.x += q.dv * dt; if (q.position.x > 15) q.position.x = -15; if (q.position.x < -15) q.position.x = 15; const k = q.position.z > 0 ? 1 : 1 / (1 - q.position.z * 0.05), H2 = vh * (1.3 - q.position.z * 0.055); let d = q.position.y - cy; if (d < -H2) q.position.y += H2 * 2; if (d > H2) q.position.y -= H2 * 2; q.position.y += (P.vy > 0 ? 0 : 0) * k; });
        if (Math.random() < 0.12) W.H.ban({ x: (Math.random() - 0.5) * FW * 1.6, y: cy + (Math.random() - 0.4) * vh, z: 1.5 }, 1, { mau: V[Math.max(0, hv)].hat, toc: 0.5, co: 0.14, song: 3, loai: hv === 3 ? "sang" : "sang", nang: hv === 3 ? -0.5 : 0, can: 0.4, mo: 0.8 });
        /* Chữ số */
        CH.so(eC, Math.floor(P.cao));
        eX.style.width = (P.day / 10) * 100 + "%";
        if (dang === 1) {
          con -= dt0;
          if (o.het) con = Math.min(con, o.het());
          eG.style.strokeDashoffset = 119.4 * (1 - kep(con / T0, 0, 1));
          CH.so(eS, Math.max(0, Math.ceil(con)));
          eS.parentNode.classList.toggle("gap", con < 6);
          if (con <= 0) Z.het(o.het && o.het() <= 0.5 ? "het" : "gio");
        }
        if ((Z.k = (Z.k || 0) + 1) % 12 === 1) veH();
      };
      const den = CH.vat("leo-den", MD, 1.25);
      den.visible = false; s.add(den);
      const vong = CH.tam("vong", { cong: 1, mo: 0 });
      s.add(vong);
      const vongSang = (x, y, mau) => { vong.position.set(x, y, 0.1); vong.rotation.x = -1.1; vong.material.color.set(mau); const t0 = performance.now(), f = (t) => { const k = (t - t0) / 420; if (k > 1 || W.dung) return (vong.material.opacity = 0); vong.material.opacity = 0.9 * (1 - k); vong.scale.setScalar(0.6 + k * 3.4); requestAnimationFrame(f); }; requestAnimationFrame(f); };
      const nang = (d) => { P.den = d; P.vy = Math.max(P.vy, 7); CH.lon(W, "Đèn trời!", "vang", 900); CH.am("vut"); CH.rung(30); W.H.ban({ x: P.x, y: P.y + 0.6 }, 20, { mau: ["#FFD36B", "#FF9A3C", "#FFFFFF"], toc: 5, co: 0.4, loai: "sao", song: 0.6 }); };
      veH();
      return Z;
    }
  };
})();
