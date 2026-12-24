/* Leo đỉnh – nhảy từng bệ đá lên cao. Cả phòng cùng một ngọn núi (bản đồ sinh từ mã phòng), vạch sáng là độ cao của các bạn. */
(function () {
  const CH = L360.CHOI, u = L360.u, { kep, tron, muot, duoi } = CH;
  // Năm vùng trời theo độ cao: tên, mốc mét, màu bụi và hạt bay, lớp sáng phủ tranh nền
  const V = [
    { ten: "Ruộng bậc thang", y: 0, hat: "#F6E27A", mo: "rgba(222,240,255,.42)" },
    { ten: "Rừng Hoàng Liên", y: 60, hat: "#C9F2A8", mo: "rgba(206,242,232,.36)" },
    { ten: "Biển mây", y: 135, hat: "#FFFFFF", mo: "rgba(255,238,246,.3)" },
    { ten: "Đỉnh tuyết", y: 220, hat: "#FFFFFF", mo: "rgba(206,226,255,.3)" },
    { ten: "Trời sao", y: 320, hat: "#FFE27A", mo: "rgba(24,12,70,.24)" }
  ];
  const G = -21, VN = 11.6, MOC = 25, RONG = [2.5, 1.85, 1.4, 2.2, 1.6];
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
  CH.TRO.dinh = {
    dv: " m", diem: 5, hd: ["Kéo ngón tay sang trái, phải để điều khiển", "Di chuột hoặc bấm ← → để điều khiển"],
    san: { hat: 340 },
    async dung(W, K, o) {
      const be = nui(o.seed), HB = {};
      const [nv, XU, TRONG, GIONG, DEN, CO, M0, M1, ...PH] = await Promise.all([CH.nhan(o.av, 1.62), CH.hinh("xu"), CH.hinh("trong"), CH.hinh("giong"), CH.hinh("den"), CH.hinh("co"), CH.hinh("may", [0]), CH.hinh("may", [1]), ...[1, 2, 3, 4, 5].map((i) => CH.anh(`assets/choi/leo${i}.webp`)), ...V.flatMap((_, v) => RONG.map((w) => CH.hinh("be" + v, [Math.round(w * 100)]).then((h) => (HB[v + "|" + w] = h)))), CH.hinh("be0", [900]).then((h) => (HB.dat = h)), CH.hinh("mong", [160]).then((h) => (HB.mong = h))]);
      const luu = o.luu || {}, y0 = Math.floor((luu.cao || 0) / MOC) * MOC;
      let i0 = 0;
      while (be(i0 + 1).y < y0) i0++;
      const b0 = be(i0), mang = 1 + (o.dung || 0), P = { x: 0, y: b0.y + 0.02, vx: 0, vy: 0, tx: 0, m: mang, cao: luu.cao || 0, xu: luu.xu || 0, day: 0, den: 0, an: 0, chuoi: 0 };
      const cao0 = P.cao, T0 = 40;
      let FW = 5, cy = P.y + 2.4, vh = 9, cx = 0, dang = 0, con = T0, het = 0, hv = -1, W1 = 0, KK = 1;
      W.onco = () => { const a = W.w / W.h; FW = kep(a * 9.2 * 0.92, 4.7, 8.2); vh = a < 0.62 ? FW / a / 0.94 : 9.2; KK = W.h / vh; };
      W.onco();
      W.chieu = (x, y) => [W.w / 2 + (x - cx) * KK, W.h / 2 - (y - cy) * KK, KK];
      /* --- Bệ đang hiện: chỉ giữ những bệ quanh mắt nhìn --- */
      const hien = new Map(), lay = {};
      const them = (i) => { const b = be(i), h = { b, i, x: 0, lun: 0, vl: 0, tan: 0, bat: 0, xu: [], h: b.k === "dat" ? HB.dat : b.k === "mong" ? HB.mong : HB[b.v + "|" + b.w], tr: !!b.trong, gi: b.giong ? { x: 0, y: 0 } : null, de: b.den && !lay["d" + i] ? { x: 0, y: 0 } : null }; if (b.xu && !b.trong) for (let k = 0; k < b.xu; k++) if (!lay[i + "x" + k]) h.xu.push({ k, dx: (k - (b.xu - 1) / 2) * 0.62 }); hien.set(i, h); return h; };
      const px = (b, t) => b.k === "dat" ? 0 : b.x * (FW / 2 - b.w / 2) + (b.dong ? Math.sin(t * (0.7 + b.dong) + b.pha) * Math.min(1.1, FW / 2 - b.w / 2) * 0.8 : 0);
      /* --- Cờ mốc và vạch độ cao của các bạn --- */
      const co = {}, vach = (o.ban || []).filter((x) => x.s > P.cao + 1 && x.u !== o.uid).sort((a, b) => a.s - b.s).map((x) => ({ x })), vuot = [];
      const dongco = (y) => { if (co[y]) return; let k = 0; while (be(k).y < y) k++; const b = be(k), X = b.x * (FW / 2 - b.w / 2); co[y] = { x: X > 0 ? -FW / 2 + 0.75 : FW / 2 - 1.15, d: y <= P.cao }; };
      /* --- Mây trôi các lớp --- */
      const R = CH.xx(3), may = Array.from({ length: 8 }, (_, i) => ({ h: i % 2 ? M1 : M0, x: R(), y: R(), k: 0.45 + R() * 0.6, s: 0.25 + (i / 8) * 0.45, v: (0.006 + R() * 0.012) * (R() < 0.5 ? -1 : 1), mo: 0.5 + R() * 0.3 }));
      /* --- Bảng thông tin --- */
      const L = W.lop;
      L.innerHTML = `<div class="ch-tren"><div class="ch-o to"><span>Độ cao</span><b><i id="cC">0</i> m</b></div><div class="ch-gio"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19"/><circle id="cG" cx="22" cy="22" r="19"/></svg><b id="cS"></b></div><div class="ch-o phai" id="cH"></div></div><div class="ch-mang" id="cM"></div><div class="ch-day"><div class="ch-thanh"><i id="cX"></i><img src="assets/arena/do-xu.svg" alt=""></div><span>Đủ 10 xu: thả đèn trời</span></div>`;
      const E = (k) => u.$("#" + k, L), eM = E("cM"), eC = E("cC"), eG = E("cG"), eS = E("cS"), eH = E("cH"), eX = E("cX");
      const veM = () => (eM.innerHTML = Array.from({ length: Math.max(mang, P.m) }, (_, i) => `<i class="${i < P.m ? "" : "het"}"></i>`).join(""));
      veM();
      const veH = () => {
        const tr = vach.filter((v) => !v.q)[0], hang = 1 + vach.filter((v) => !v.q).length;
        eH.innerHTML = (o.ban || []).length > 1 ? `<span>Hạng</span><b>${hang}</b>${tr ? `<em>${u.esc(tr.x.n)} hơn em ${Math.max(1, Math.round(tr.x.s - P.cao))} m</em>` : "<em>Em đang cao nhất</em>"}` : `<span>Mốc tiếp theo</span><b>${(Math.floor(P.cao / MOC) + 1) * MOC} m</b>`;
      };
      const vungCua = (y) => V.reduce((a, q, j) => (y >= q.y ? j : a), 0);
      /* --- Diễn biến --- */
      const Z = {
        batdau() { dang = 0; CH.lon(W, `<span class="ch-tay">${K.cx == null && "ontouchstart" in window ? CH.TRO.dinh.hd[0] : CH.TRO.dinh.hd[1]}</span>`, "huong", 1900); setTimeout(() => { if (het) return; dang = 1; P.vy = VN; CH.am("vao"); }, 900); },
        het(vi) {
          if (het) return;
          het = 1; dang = 2;
          const cao = Math.floor(P.cao), them2 = Math.max(0, cao - Math.floor(cao0));
          setTimeout(() => Z.xong({ s: them2, tong: cao, luu: { cao: P.cao, xu: P.xu }, vuot, loi: vi === "gio" ? "Hết giờ leo" : vi === "het" ? "Hết giờ trận đấu" : "Em đã dừng ở đây", dong: [["Cao nhất", cao + " m"], ["Lần sau leo tiếp từ", Math.floor(cao / MOC) * MOC + " m"]] }), vi === "nga" ? 500 : 250);
        }
      };
      const VS = []; // vòng sáng khi bật trống
      const nang = (d) => { P.den = d; P.vy = Math.max(P.vy, 7); CH.lon(W, "Đèn trời!", "vang", 900); CH.am("vut"); CH.rung(30); W.H.ban({ x: P.x, y: P.y + 0.6 }, 20, { mau: ["#FFD36B", "#FF9A3C", "#FFFFFF"], toc: 5, co: 0.4, loai: "sao", song: 0.6 }); };
      W._leo = { P, be, W, KK: () => KK, get h() { return hien; } };
      W.buoc = (dt, t, dt0) => {
        /* Điều khiển */
        const lai = K.phai - K.trai;
        if (dang === 1) {
          if (lai) P.tx = P.x + lai * 1.5;
          else if (K.cx != null && !("ontouchstart" in window && K.cham)) P.tx = ((K.cx - W.w / 2) / W.h) * vh;
          else if (K.dx) P.tx += (K.dx / W.h) * vh * 1.75;
        }
        K.dx = 0; K.lay();
        const bien = FW / 2 - 0.3;
        P.tx = kep(P.tx, -bien, bien);
        P.vx = duoi(P.vx, kep((P.tx - P.x) * 11, -13, 13), 16, dt);
        P.x = kep(P.x + P.vx * dt, -bien, bien);
        /* Lên xuống */
        const py = P.y;
        if (dang) {
          if (P.den > 0) { P.den -= dt; P.vy = duoi(P.vy, 12.5, 6, dt); if (P.den <= 0) P.vy = 9; W.H.ban({ x: P.x, y: P.y }, 1, { mau: ["#FFD36B", "#FF9A3C"], goc: -1.57, xoe: 1, toc: 2.5, co: 0.5, song: 0.6, loai: "sang" }); }
          else P.vy += G * dt;
          P.y += P.vy * dt;
        }
        /* Tạo, bỏ bệ */
        const lo = cy - vh * 0.75, hi = cy + vh * 0.8;
        for (const h of hien.values()) if (h.b.y < lo - 2 || h.b.y > hi + 3 || h.tan > 0.6) hien.delete(h.i);
        let i = W1;
        while (be(i).y < lo - 1.5) i++;
        W1 = Math.max(0, i - 2);
        for (let k = W1; be(k).y < hi + 1; k++) if (!hien.has(k) && !lay["t" + k]) them(k);
        /* Bệ và va chạm */
        for (const h of hien.values()) {
          const b = h.b, x = (h.x = px(b, t));
          h.vl += (-h.lun * 190 - h.vl * 13) * dt; h.lun += h.vl * dt; h.bat = duoi(h.bat, 0, 7, dt);
          if (h.tan) h.tan += dt * 2.4;
          if (h.gi) { const g = h.gi; g.x = kep(x + b.giong * (b.w / 2 + 0.7) * 0.9, -bien, bien); g.y = b.y + 1.5 + Math.sin(t * 1.6 + b.pha) * 0.3; if (Math.sin(t * 5 + b.pha) > 0.93) W.H.ban({ x: g.x, y: g.y - 0.35 }, 1, { mau: "#FFE45C", goc: -1.57, xoe: 0.8, toc: 4, co: 0.32, song: 0.25, loai: "sao" }); if (dang === 1 && P.den <= 0 && P.an <= 0 && Math.abs(P.x - g.x) < 0.78 && Math.abs(P.y + 0.75 - g.y) < 0.72) { P.vy = Math.min(P.vy, -4); P.an = 0.8; W.rung = 0.5; CH.am("no"); CH.rung(60); CH.nay(W, "Mây giông!", P.x, P.y + 1.8, "do"); W.H.ban({ x: P.x, y: P.y + 0.8 }, 16, { mau: ["#FFE45C", "#FFFFFF"], toc: 7, co: 0.4, loai: "sao", song: 0.4 }); } }
          if (h.de) { h.de.x = x; h.de.y = b.y + 1.0 + Math.sin(t * 1.8 + b.pha) * 0.14; if (dang === 1 && P.den <= 0 && Math.abs(P.x - x) < 0.8 && Math.abs(P.y + 0.7 - h.de.y) < 1.1) { lay["d" + h.i] = 1; h.de = null; nang(1.35); } }
          for (const q of h.xu) { q.x = x + q.dx; q.y = b.y + 0.72 + Math.sin(t * 3 + q.k * 0.9) * 0.07; if (dang === 1 && Math.abs(P.x - q.x) < 0.56 && P.y < q.y + 0.35 && P.y + 1.6 > q.y - 0.3) { q.an = 1; lay[h.i + "x" + q.k] = 1; P.chuoi = P.gx && t - P.gx < 1.1 ? P.chuoi + 1 : 0; P.gx = t; P.day++; P.xu++; CH.am("xu", P.chuoi); W.H.ban({ x: q.x, y: q.y }, 7, { mau: ["#FFE27A", "#FFB52E"], toc: 3.6, co: 0.24, loai: "sao", song: 0.45 }); if (P.day >= 10) (P.day = 0), nang(1.7); } }
          if (h.xu.some((q) => q.an)) h.xu = h.xu.filter((q) => !q.an);
          // Đáp lên bệ khi đang rơi qua mặt bệ
          if (dang === 1 && P.vy < 0 && P.den <= 0 && !h.tan && P.an <= 0 && py >= b.y - 0.02 && P.y <= b.y + (h.tr ? 0.62 : 0.03) && Math.abs(P.x - x) < b.w / 2 + 0.2) {
            const tr = h.tr && Math.abs(P.x - x) < 0.95;
            P.y = b.y + (tr ? 0.6 : 0.02);
            h.vl -= tr ? 1.5 : 2.6; h.lech = P.x > x ? -1 : 1;
            nv.nen(tr ? -7 : -4.6);
            if (tr) { P.vy = 19.5; h.bat = 1; CH.am("trong"); CH.rung(25); W.H.ban({ x: P.x, y: P.y }, 22, { mau: ["#FFD36B", "#FFF3C4", "#FF9A3C"], goc: 1.57, xoe: 2, toc: 7, co: 0.36, loai: "sao", song: 0.6 }); VS.push({ x: P.x, y: P.y, t: 0 }); }
            else { P.vy = VN; CH.am("nhay"); W.H.ban({ x: P.x, y: P.y + 0.05 }, 6, { mau: V[b.v || 0].hat, goc: 1.57, xoe: 2.8, toc: 2, co: 0.34, loai: "khoi", song: 0.42, no: 1.2, mo: 0.7 }); }
            if (b.k === "mong") { h.tan = 0.01; lay["t" + h.i] = 1; W.H.ban({ x, y: b.y }, 12, { mau: ["#FFE3EF", "#FFFFFF"], toc: 2.4, co: 0.7, loai: "khoi", song: 0.6, no: 1, rong: 1.2 }); }
          }
        }
        P.an = Math.max(0, P.an - dt);
        for (const q of VS) q.t += dt / 0.42;
        while (VS.length && VS[0].t > 1) VS.shift();
        /* Độ cao, cờ mốc, vượt bạn */
        for (let m = Math.max(MOC, Math.floor(lo / MOC) * MOC); m <= hi; m += MOC) dongco(m);
        if (dang === 1 && P.y > P.cao) {
          P.cao = P.y;
          const m = Math.floor(P.cao / MOC) * MOC;
          if (m > 0 && co[m] && !co[m].d) { co[m].d = 1; CH.lon(W, `<small>Cắm cờ</small>${m} m`, "", 1200); CH.am("chuan", 3); W.H.ban({ x: co[m].x, y: m + 1.2 }, 26, { mau: ["#FF5A5F", "#FFD21F", "#FFFFFF", "#38D39F"], toc: 6, co: 0.3, loai: "la", nang: -6, song: 1.1 }); }
          for (const v of vach) if (!v.q && P.cao > v.x.s) { v.q = 1; vuot.push(v.x.n); CH.nay(W, `Vượt ${u.esc(v.x.n)}!`, P.x, P.y + 2, "xanh"); CH.am("chuan", 1); }
        }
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
        nv.gio(-P.vx * 0.16, P.vy * 0.1);
        nv.r = duoi(nv.r, kep(P.vx * 0.026, -0.34, 0.34), 10, dt);
        dang === 0 ? nv.dung(t) : nv.bay(P.den > 0 ? 9 : P.vy, t, kep(P.vx / 8, -1, 1));
        if (dang === 2 && P.y < cy - vh) (P.vy = 0), (P.y = cy - vh);
        nv.buoc(t, dt);
        /* Mắt nhìn */
        const dich = P.y + (P.vy > 0 ? 1.9 : 0.9);
        if (dang !== 2) cy = Math.max(cy, duoi(cy, dich, P.den > 0 || P.vy > 14 ? 5.5 : 3.6, dt));
        cx = P.x * 0.07;
        const v = vungCua(cy);
        if (v !== hv) { if (hv >= 0 && dang) CH.lon(W, `<small>Đã tới</small>${V[v].ten}`, "vang", 1500), CH.am("thuong"); hv = v; }
        for (const q of may) { q.x += q.v * dt; if (q.x > 1.3) q.x = -0.3; if (q.x < -0.3) q.x = 1.3; }
        if (Math.random() < 0.12) W.H.ban({ x: (Math.random() - 0.5) * FW * 1.6, y: cy + (Math.random() - 0.4) * vh }, 1, { mau: V[Math.max(0, hv)].hat, toc: 0.5, co: 0.14, song: 3, loai: "sang", nang: hv === 3 ? -0.5 : 0, can: 0.4, mo: 0.8 });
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
      /* --- Vẽ --- */
      // Tranh của một vùng: trôi từ mép dưới lên mép trên theo quãng leo trong vùng
      const tranh = (x, i, mo) => { const im = PH[i], k = Math.max((W.w * 1.05) / im.width, (W.h * 1.3) / im.height), w = im.width * k, h = im.height * k, y1 = i === V.length - 1 ? V[i].y + 200 : V[i + 1].y, q = kep((cy - vh * 0.3 - V[i].y + (i ? 22 : 0)) / (y1 - V[i].y + (i ? 22 : 0)), 0, 1); x.globalAlpha = mo; x.drawImage(im, (W.w - w) / 2 - kep(cx * 0.3, -1, 1) * (w - W.w) * 0.5, -(h - W.h) * (1 - q), w, h); x.globalAlpha = 1; };
      const veMay = (x) => { const mo = hv >= 4 ? 0.3 : 1; for (const q of may) { const H = W.h * 1.5, y = ((((q.y * H + cy * KK * q.s * 0.35) % H) + H) % H) - W.h * 0.25; CH.ve(x, q.h, q.x * W.w, y, (KK / 100) * q.k, { mo: q.mo * mo }); } };
      W.ve = (x, t) => {
        const i = vungCua(cy), j = Math.min(V.length - 1, i + 1), tt = i === j ? 0 : muot(kep((cy - (V[j].y - 22)) / 22, 0, 1));
        tranh(x, i, 1); if (tt > 0) tranh(x, j, tt);
        // Lớp sáng mỏng đẩy tranh nền ra xa để bệ đá và nhân vật nổi lên
        x.fillStyle = V[tt > 0.5 ? j : i].mo; x.fillRect(0, 0, W.w, W.h);
        veMay(x);
        const k = KK / 100, tren = cy + vh * 0.62, duoiY = cy - vh * 0.62;
        for (const m in co) if (m > duoiY - 2 && m < tren) { const [X, Y] = W.chieu(co[m].x, m - 0.1); CH.ve(x, CO, X, Y, k, { r: Math.sin(t * 1.3 + +m) * 0.03 }); x.fillStyle = "#FFFFFF"; x.font = `800 ${Math.round(KK * 0.25)}px Montserrat, sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(m + " m", X + KK * 0.52, Y - KK * 1.32); }
        for (const v of vach) if (v.x.s > duoiY && v.x.s < tren) { const Y = W.chieu(0, v.x.s)[1]; x.save(); x.strokeStyle = v.q ? "rgba(94,240,168,.85)" : "rgba(255,224,138,.9)"; x.lineWidth = Math.max(2, KK * 0.045); x.lineCap = "round"; x.setLineDash([KK * 0.16, KK * 0.2]); x.beginPath(); x.moveTo(0, Y); x.lineTo(W.w, Y); x.stroke(); x.restore(); CH.the(x, `${v.x.n} · ${Math.round(v.x.s)} m`, Math.max(12, W.w / 2 - (FW / 2) * KK), Y - KK * 0.3, Math.max(12, KK * 0.23), { nen: v.q ? "#1FA971" : "rgba(34,18,92,.86)", mau: "#FFF3C4", giua: 0 }); }
        for (const h of hien.values()) {
          const b = h.b, [X, Y] = W.chieu(h.x, b.y + h.lun);
          if (Y < -160 || Y > W.h + 200) continue;
          CH.ve(x, h.h, X, Y, k, { r: -h.lun * 0.25 * (h.lech || 0) + Math.sin(t * 0.9 + b.pha) * 0.012 * (b.k === "dat" ? 0 : 1), mo: h.tan ? kep(1 - h.tan * 1.6, 0, 1) : 1, sx: h.tan ? 1 + h.tan * 0.4 : 1, sy: h.tan ? Math.max(0.1, 1 - h.tan) : 1 });
          if (h.tr) CH.ve(x, TRONG, X, Y + KK * 0.03, k * 1.08, { sx: 1 + h.bat * 0.16, sy: 1 - h.bat * 0.42 });
          for (const q of h.xu) if (q.y) { const [a, c] = W.chieu(q.x, q.y), s = Math.abs(Math.cos(t * 3.2 + q.k * 0.5)); CH.ve(x, XU, a, c, k * 0.5, { sx: Math.max(0.12, s) }); }
          if (h.de && h.de.y) { const [a, c] = W.chieu(h.de.x, h.de.y); CH.ve(x, DEN, a, c, k * 0.9, { r: Math.sin(t * 1.4) * 0.06 }); }
          if (h.gi && h.gi.y) { const [a, c] = W.chieu(h.gi.x, h.gi.y); CH.ve(x, GIONG, a, c, k * 0.8); }
        }
        for (const q of VS) { const [X, Y] = W.chieu(q.x, q.y); x.strokeStyle = `rgba(255,211,107,${0.9 * (1 - q.t)})`; x.lineWidth = KK * 0.12 * (1 - q.t); x.beginPath(); x.ellipse(X, Y, KK * (0.4 + q.t * 1.7), KK * (0.12 + q.t * 0.5), 0, 0, 6.2832); x.stroke(); }
        // Bóng đổ xuống bệ gần nhất bên dưới
        let bh = null; for (const h of hien.values()) if (h.b.y <= P.y + 0.1 && Math.abs(P.x - h.x) < h.b.w / 2 + 0.1 && (!bh || h.b.y > bh.b.y)) bh = h;
        if (bh && !bh.tan) { const q = kep(1 - (P.y - bh.b.y) / 4, 0, 1), [X, Y] = W.chieu(P.x, bh.b.y + bh.lun); CH.bong(x, X, Y, KK * (0.26 + 0.2 * q), KK * (0.05 + 0.04 * q), 0.3 * q); }
        const [X, Y] = W.chieu(P.x, P.y);
        if (P.den > 0) CH.ve(x, DEN, X, Y - KK * 2.0, k * 1.15, { r: kep(P.vx * 0.02, -0.2, 0.2) });
        if (P.an <= 0 || Math.sin(t * 34) > -0.3) nv.ve(x, X, Y, KK);
      };
      veH();
      return Z;
    }
  };
})();
