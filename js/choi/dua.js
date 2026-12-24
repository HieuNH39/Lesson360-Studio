/* Đường đua – chạy ba làn nhìn từ phía sau: né, nhảy, trượt, nhặt xu để bứt tốc. Cả phòng cùng một đường (sinh từ mã phòng), cờ tên là chỗ các bạn đang tới. */
(function () {
  const CH = L360.CHOI, u = L360.u, { kep, tron, duoi } = CH;
  // Mỗi chủ đề: cỏ/đất hai bên (hai sọc), mặt đường (hai sọc), vạch làn, gờ đường, vật hai bên [hình, tham số, cao thấp]
  const TH = {
    kinhbac: { dat: ["#7DA86F", "#739D66"], duong: ["#E2B58E", "#DAAA82"], vach: "#FFF4E2", mep: "#B4483C", vat: ["v_den", "v_tre", "v_cay"], suong: "#FFCF9A" },
    tet: { dat: ["#8E3A5E", "#843355"], duong: ["#EE9A72", "#E68F67"], vach: "#FFF0C2", mep: "#C32F45", vat: ["v_cayhoa", "v_den", "v_cayhoa"], suong: "#FF9E72" },
    vutru: { dat: ["#3B2590", "#352085"], duong: ["#7C68E6", "#7460DE"], vach: "#CFF7FF", mep: "#35C3EE", vat: ["v_tinhthe", "v_neon", "v_tinhthe"], suong: "#A06AE0" },
    noel: { dat: ["#EDF4FF", "#DFEAFC"], duong: ["#A9C1F2", "#9DB7EC"], vach: "#FFFFFF", mep: "#D9404E", vat: ["v_thongtuyet", "v_daotuyet", "v_thongtuyet"], suong: "#C9DCF8" },
    fpt: { dat: ["#6CCB6E", "#62C065"], duong: ["#F6A36C", "#F09961"], vach: "#FFFFFF", mep: "#2F7DE1", vat: ["v_cay", "v_co3", "v_cay"], suong: "#D9F1FF" },
    trungthu: { dat: ["#3B7280", "#356977"], duong: ["#C5A3C4", "#BC99BC"], vach: "#FFEFC2", mep: "#FF9F3E", vat: ["v_den", "v_tre", "v_cay"], suong: "#A678C8" },
    bien: { dat: ["#F2DCA8", "#EACF95"], duong: ["#7FD0EC", "#73C5E3"], vach: "#FFFFFF", mep: "#FF7F6A", vat: ["v_sanho", "v_rong", "v_sanho2"], suong: "#59B4E6" },
    rung: { dat: ["#5DB866", "#54AD5E"], duong: ["#D9AC76", "#D0A26B"], vach: "#FFF6D0", mep: "#8A5330", vat: ["v_cay", "v_nam", "v_thong"], suong: "#E9F8C6" },
    aicap: { dat: ["#F0CD92", "#E8C284"], duong: ["#DB9A66", "#D28F5B"], vach: "#FFF3D6", mep: "#2F8FB8", vat: ["v_co", "v_cotdien", "v_co"], suong: "#FFE0A8" },
    neon: { dat: ["#24125E", "#2B1770"], duong: ["#43309C", "#3B2A8E"], vach: "#7FF5FF", mep: "#FF4FB8", vat: ["v_neon", "v_tinhthe", "v_neon"], suong: "#C05AD0" }
  };
  const LAN = 2.3, CK = 9.2; // bề rộng làn; đoạn đường mỗi hàng vật cản
  // Hàng thứ i: mỗi làn một thứ. 0 trống, 1 rào thấp (nhảy), 2 xà ngang (trượt), 3 chồng sách (né), 4 ô tăng tốc
  const duong = (seed) => {
    const R = CH.xx("dua" + seed), H = [];
    let truoc = 1;
    return (i) => {
      while (H.length <= i) {
        const n = H.length, kho = kep(n / 90, 0, 1), h = { o: [0, 0, 0], xu: null };
        if (n >= 3 && (n % 7 !== 6 || kho > 0.7)) {
          const thoat = kep(truoc + Math.floor(R() * 3) - 1, 0, 2); // làn luôn qua được
          for (let l = 0; l < 3; l++) if (l !== thoat && R() < 0.5 + kho * 0.38) h.o[l] = R() < 0.46 ? 3 : R() < 0.55 ? 1 : 2;
          if (R() < 0.2 + kho * 0.34) h.o[thoat] = R() < 0.55 ? 1 : 2;
          else if (R() < 0.13) h.o[thoat] = 4;
          h.xu = R() < 0.72 ? { l: R() < 0.62 ? thoat : Math.floor(R() * 3), n: 4 } : null;
          if (h.xu && h.o[h.xu.l] === 3) h.xu = null;
          truoc = thoat;
        } else if (n > 0) h.xu = { l: Math.floor(R() * 3), n: 5 };
        H.push(h);
      }
      return H[i];
    };
  };
  CH.TRO.dua = {
    dv: " m", diem: 0.7, hd: ["Vuốt trái phải đổi làn, vuốt lên nhảy, vuốt xuống trượt", "← → đổi làn · ↑ nhảy · ↓ trượt"],
    san: { hat: 320 },
    async dung(W, K, o) {
      const th = TH[o.th] ? o.th : "kinhbac", D = TH[th], hang = duong(o.seed);
      const [nv, TR, XU, RAO, XA, ...R1] = await Promise.all([CH.nhan(o.av, 1.8, { lung: 1 }), CH.anh(`assets/arena/${th}-xa.webp`), CH.hinh("xu"), CH.hinh("rao", [D.mep], 1.3), CH.hinh("xa", [D.mep], 1.3), CH.hinh("sach", [0], 1.3), CH.hinh("sach", [1], 1.3), CH.hinh("sach", [2], 1.3), ...D.vat.map((k) => CH.hinh(k))]);
      const SACH = R1.slice(0, 3), VAT = R1.slice(3);
      /* --- Phối cảnh: mắt nhìn ở sau lưng 6,2 đơn vị; mặt đất cong nhẹ xuống phía xa, đường uốn lượn --- */
      const M = { f: 1, hy: 0, cy: 3.2, cx: 0, uon: 0, doc: 0 }, SAU = 6.2, CONG = 0.00062, XA0 = 150;
      let F0 = 1;
      W.onco = () => { const a = W.w / W.h; F0 = Math.min(W.h * 0.95, W.w * 0.94); M.cy = a < 0.8 ? 4.5 : 3.25; M.hy = W.h * (a < 0.8 ? 0.4 : 0.35); };
      W.onco();
      M.f = F0;
      const px = (x, d) => W.w / 2 + ((x - M.cx) * M.f) / d + M.uon * (d - SAU) * (d - SAU) * M.f / d, dat = (d) => M.hy + ((M.cy + CONG * d * d) * M.f) / d;
      W.chieu = (x, y, z) => { const d = SAU - z; return d < 0.6 ? [0, 0, 0] : [px(x, d), dat(d) - (y * M.f) / d, M.f / d]; };
      /* --- Trạng thái --- */
      const luu = o.luu || {}, m0 = luu.m || 0, P = { z: 0, x: 0, lan: 1, y: 0, vy: 0, truot: 0, v: 0, m: 1 + (o.dung || 0), an: 0, day: 0, turbo: 0, tang: 0, pha: 0, xu: 0, chuoi: 0 }, mang = P.m, T0 = 40;
      let dang = 0, con = T0, het = 0, i1 = 0;
      const hien = new Map();
      const them = (i) => { const h = hang(i), z = { i, v: [], xu: [] }; h.o.forEach((k, l) => k && z.v.push({ k, l, z: i * CK, q: (i * 7 + l) % 3 })); if (h.xu) for (let j = 0; j < h.xu.n; j++) { const cao = h.o[h.xu.l] === 1 ? 0.7 + Math.sin(((j + 0.5) / h.xu.n) * Math.PI) * 1.25 : 0.75; z.xu.push({ l: h.xu.l, y: cao, z: i * CK + (j - (h.xu.n - 1) / 2) * 1.35 }); } hien.set(i, z); };
      // Cảnh vật hai bên: hàng gần sát đường và hàng xa hơn
      const R2 = CH.xx(9), BEN = Array.from({ length: 44 }, (_, i) => { const h = VAT[(i >> 1) % VAT.length], xa = i % 4 > 1; return { h, z: i * 3.4, b: i % 2 ? 1 : -1, x: LAN * 1.5 + 1.6 + (h.w / 100) * 0.5 + (xa ? 4.5 + R2() * 5 : R2() * 0.9), k: 0.9 + R2() * 0.24 }; }), VONG = 44 * 3.4;
      const vach = (o.ban || []).filter((x) => x.s > m0 + 5 && x.u !== o.uid).sort((a, b) => a.s - b.s).map((x) => ({ x })), vuot = [];
      const L = W.lop;
      L.innerHTML = `<div class="ch-tren"><div class="ch-o to"><span>Quãng đường</span><b><i id="cC">${Math.floor(m0)}</i> m</b></div><div class="ch-gio"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19"/><circle id="cG" cx="22" cy="22" r="19"/></svg><b id="cS"></b></div><div class="ch-o phai" id="cH"></div></div><div class="ch-mang" id="cM"></div><div class="ch-day"><div class="ch-thanh"><i id="cX"></i><img src="assets/arena/do-xu.svg" alt=""></div><span>Đủ 15 xu: bứt tốc, xuyên vật cản</span></div><div class="ch-vut"></div>`;
      const E = (k) => u.$("#" + k, L), eM = E("cM"), eC = E("cC"), eG = E("cG"), eS = E("cS"), eH = E("cH"), eX = E("cX"), eV = u.$(".ch-vut", L);
      const veM = () => (eM.innerHTML = Array.from({ length: Math.max(mang, P.m) }, (_, i) => `<i class="${i < P.m ? "" : "het"}"></i>`).join(""));
      veM();
      const met = () => m0 + P.z;
      const veH = () => { const tr = vach.filter((v) => !v.q)[0], h = 1 + vach.filter((v) => !v.q).length; eH.innerHTML = (o.ban || []).length ? `<span>Hạng</span><b>${h}</b>${tr ? `<em>${u.esc(tr.x.n)} hơn em ${Math.max(1, Math.round(tr.x.s - met()))} m</em>` : "<em>Em đang dẫn đầu</em>"}` : `<span>Tốc độ</span><b>${Math.round(P.v * 2)}<small> km/h</small></b>`; };
      veH();
      const Z = {
        batdau() {
          CH.lon(W, `<span class="ch-tay">${"ontouchstart" in window && innerWidth < 900 ? CH.TRO.dua.hd[0] : CH.TRO.dua.hd[1]}</span>`, "huong", 1700);
          [3, 2, 1].forEach((n, i) => setTimeout(() => !het && (CH.lon(W, n, "", 620), CH.am("dem")), 500 + i * 620));
          setTimeout(() => { if (het) return; dang = 1; P.v = 9; CH.lon(W, "Chạy!", "vang", 800); CH.am("vao"); }, 2360);
        },
        het(vi) {
          if (het) return;
          het = 1; dang = 2;
          const d = Math.floor(P.z), t = Math.floor(met());
          setTimeout(() => Z.xong({ s: d, tong: t, luu: { m: met() }, vuot, loi: vi === "het" ? "Hết giờ trận đấu" : vi === "gio" ? "Hết lượt chạy" : "Em đã hết mạng", dong: [["Tổng quãng đường", t.toLocaleString("vi-VN") + " m"], ["Xu nhặt được", P.xu]] }), vi === "nga" ? 1000 : 500);
        }
      };
      const nga = () => { P.m--; veM(); P.an = 1.5; P.v *= 0.35; W.rung = 0.5; CH.am("no"); CH.rung(80); nv.nen(-9); eM.classList.remove("rung"); void eM.offsetWidth; eM.classList.add("rung"); W.H.ban({ x: P.x, y: 1, z: -0.4 }, 26, { mau: ["#FFD84A", "#FFFFFF", D.mep], toc: 7, co: 0.5, loai: "sao", song: 0.6, vz: 4 }); P.chuoi = 0; if (P.m <= 0) Z.het("nga"); };
      const nhay = () => { if (P.y < 0.02 && !P.vy) { P.vy = 11.6; P.truot = 0; nv.nen(5); CH.am("nhay"); } };
      W._dua = { P, hang, CK, get h() { return hien; } };
      W.buoc = (dt, t, dt0) => {
        for (const a of K.lay()) {
          if (dang !== 1) continue;
          if (a.k === "trai" && P.lan > 0) (P.lan--, CH.am("tich"));
          if (a.k === "phai" && P.lan < 2) (P.lan++, CH.am("tich"));
          if (a.k === "len" || a.k === "go") nhay();
          if (a.k === "xuongduoi") { P.truot = 0.72; if (P.y > 0.1) P.vy = -17; CH.am("dat"); }
        }
        K.dx = 0;
        const goc = kep(12.5 + P.z / 42, 12.5, 21), vm = dang !== 1 ? 0 : goc * (P.turbo > 0 ? 1.75 : P.tang > 0 ? 1.42 : 1);
        P.v = duoi(P.v, vm, dang === 2 ? 3.4 : P.v < vm ? 1.7 : 3, dt);
        P.turbo = Math.max(0, P.turbo - dt); P.tang = Math.max(0, P.tang - dt); P.an = Math.max(0, P.an - dt); P.truot = Math.max(0, P.truot - dt);
        P.z += P.v * dt;
        P.x = duoi(P.x, (P.lan - 1) * LAN, 13, dt);
        const vx = (P.vx = ((P.lan - 1) * LAN - P.x) * 13);
        if (P.vy || P.y > 0) { P.vy -= 33 * dt; P.y += P.vy * dt; if (P.y <= 0) { P.y = 0; P.vy = 0; nv.nen(-4.4); CH.am("dat"); W.H.ban({ x: P.x, y: 0.05, z: 0.3 }, 7, { mau: "#FFFFFF", goc: 1.57, xoe: 3, toc: 2.4, co: 0.4, loai: "khoi", song: 0.4, no: 1.2, mo: 0.6 }); } }
        /* Sinh, bỏ hàng */
        for (const z of hien.values()) if (z.i * CK < P.z - 8) hien.delete(z.i);
        while (i1 * CK < P.z + XA0) them(i1++);
        const than = P.truot > 0 ? 0.75 : 1.6;
        if (dang === 1) for (const z of hien.values()) {
          if (z.i * CK > P.z + 12) continue;
          for (const v of z.v) {
            const d = v.z - P.z;
            if (v.bay) v.bay += dt * 3;
            else if (!v.da && Math.abs(d) < (v.k === 3 ? 0.95 : 0.55) && Math.abs(P.x - (v.l - 1) * LAN) < 1.25) {
              if (v.k === 4) { v.da = 1; P.tang = 1.5; CH.am("vut"); CH.nay(W, "Tăng tốc!", P.x, 2.4, "xanh"); W.H.ban({ x: P.x, y: 0.6, z: 0.5 }, 16, { mau: ["#8FF5FF", "#FFFFFF"], toc: 5, co: 0.4, loai: "sang", song: 0.5 }); }
              else if (v.k === 1 ? P.y < 0.62 : v.k === 2 ? P.y + than > 1.2 && P.truot <= 0 : P.y < 2.1) {
                if (P.turbo > 0) { v.da = 1; v.bay = 1; v.vx = (Math.random() - 0.5) * 14; CH.am("trung"); W.rung = 0.18; W.H.ban({ x: P.x, y: 1.1, z: -0.6 }, 14, { mau: ["#FFD84A", "#FFFFFF"], toc: 7, co: 0.45, loai: "sao", song: 0.5 }); }
                else if (P.an <= 0) (v.da = 1), nga();
              }
            }
          }
          for (const x of z.xu) {
            if (x.an) continue;
            const d = x.z - P.z, X = (x.l - 1) * LAN;
            if (Math.abs(d) < (P.turbo > 0 ? 1.4 : 0.75) && (P.turbo > 0 || Math.abs(P.x - X) < 0.95) && Math.abs(P.y + 0.8 - x.y) < 1.15) { x.an = 1; P.xu++; P.chuoi = t - (P.tx || 0) < 0.8 ? P.chuoi + 1 : 0; P.tx = t; CH.am("xu", P.chuoi); W.H.ban({ x: X, y: x.y, z: 0.2 }, 6, { mau: ["#FFE27A", "#FFB52E"], toc: 3.5, co: 0.3, loai: "sao", song: 0.4 }); if (P.turbo <= 0 && ++P.day >= 15) { P.day = 0; P.turbo = 3.2; CH.lon(W, "Bứt tốc!", "vang", 900); CH.am("thuong"); } }
          }
        }
        /* Vượt bạn */
        if (dang === 1) for (const v of vach) if (!v.q && met() > v.x.s) { v.q = 1; vuot.push(v.x.n); CH.nay(W, `Vượt ${u.esc(v.x.n)}!`, P.x, 2.9, "xanh to"); CH.am("chuan", 2); W.H.ban({ x: P.x, y: 2, z: -0.5 }, 22, { mau: ["#FF5A5F", "#FFD84A", "#4C97FF", "#33DDB9"], toc: 6, co: 0.36, loai: "la", nang: -7, song: 1 }); }
        /* Dáng chạy */
        P.pha += dt * (5.2 + P.v * 0.62);
        nv.r = duoi(nv.r, kep(vx * 0.018, -0.24, 0.24), 12, dt);
        if (dang === 0) nv.dung(t); else if (dang === 2 && P.v < 1.2) P.m > 0 ? nv.vuiMung(t) : nv.buon(t); else if (P.truot > 0 && P.y < 0.3) nv.truot(t); else if (P.y > 0.05) nv.bay(P.vy, t); else nv.chay(P.pha, kep(P.v / 11, 0.2, 1.15));
        nv.gio(-vx * 0.05, P.y > 0.05 ? P.vy * 0.05 : 0);
        nv.an = !(P.an <= 0 || Math.sin(t * 34) > -0.3);
        nv.buoc(t, dt);
        if (dang === 1 && P.y < 0.02 && Math.random() < 0.4) W.H.ban({ x: P.x + (Math.random() - 0.5) * 0.5, y: 0.08, z: 0.4 }, 1, { mau: "#FFFFFF", toc: 0.8, co: 0.42, loai: "khoi", song: 0.45, no: 1.4, mo: 0.45, vz0: 5 });
        if (P.turbo > 0) W.H.ban({ x: P.x, y: P.y + 0.9, z: 0.4 }, 3, { mau: ["#FFD84A", "#FF7A2E", "#FF5AB0"], toc: 1.6, co: 0.7, loai: "sang", song: 0.4, vz0: 9, rong: 0.9, day: 1.2, duoi: 1 });
        eV.style.opacity = P.turbo > 0 ? 1 : P.tang > 0 ? 0.65 : kep((P.v - 17) / 12, 0, 0.35);
        /* Mắt nhìn: lùi ra khi bứt tốc, đường uốn theo quãng chạy */
        M.f = duoi(M.f, F0 * (P.turbo > 0 ? 0.84 : P.tang > 0 ? 0.9 : 1), 5, dt);
        M.cx = P.x * 0.64;
        M.uon = 0.0011 * Math.sin(P.z / 64) + 0.0006 * Math.sin(P.z / 23 + 1);
        CH.so(eC, Math.floor(met()));
        eX.style.width = (P.turbo > 0 ? P.turbo / 3.2 : P.day / 15) * 100 + "%";
        if (dang === 1) {
          con -= dt0;
          if (o.het) con = Math.min(con, o.het());
          eG.style.strokeDashoffset = 119.4 * (1 - kep(con / T0, 0, 1));
          CH.so(eS, Math.max(0, Math.ceil(con)));
          eS.parentNode.classList.toggle("gap", con < 6);
          if (con <= 0) Z.het(o.het && o.het() <= 0.5 ? "het" : "gio");
        } else if (dang === 0) CH.so(eS, T0);
        if ((Z.k = (Z.k || 0) + 1) % 12 === 1) veH();
      };
      /* --- Vẽ một hình khung: trời → vật sau đỉnh dốc → mặt đường → vật trước, xa trước gần sau --- */
      const ds = [];
      const dai = (x, d0, d1, a, b, mau) => { x.fillStyle = mau; x.beginPath(); x.moveTo(px(a, d0), dat(d0)); x.lineTo(px(b, d0), dat(d0)); x.lineTo(px(b, d1), dat(d1) + 0.7); x.lineTo(px(a, d1), dat(d1) + 0.7); x.closePath(); x.fill(); };
      const nenDuong = (x) => {
        const B = LAN * 1.5 + 0.35, BU = 2, dc = Math.sqrt(M.cy / CONG);
        let i = Math.floor((P.z + dc - SAU) / BU);
        x.fillStyle = D.dat[0]; x.fillRect(0, dat(dc), W.w, W.h - dat(dc));
        for (; ; i--) {
          const d1 = Math.min(dc, (i + 1) * BU - P.z + SAU), d0 = Math.max(1.5, i * BU - P.z + SAU);
          if (d1 <= 1.6) break;
          const c = ((i >> 1) % 2 + 2) % 2, y0 = dat(d1), y1 = dat(d0) + 1;
          if (c) { x.fillStyle = D.dat[1]; x.fillRect(0, y0, W.w, y1 - y0); }
          dai(x, d1, d0, -B, B, D.duong[c]);
          const v = i % 2 ? D.mep : "#FFFFFF"; dai(x, d1, d0, -B - 0.32, -B + 0.02, v); dai(x, d1, d0, B - 0.02, B + 0.32, v);
          if (d0 < 62 && ((i % 3) + 3) % 3 !== 0) [-0.5, 0.5].forEach((l) => dai(x, d1, d0, l * LAN - 0.06, l * LAN + 0.06, D.vach));
        }
        // Dải sương mỏng sát chân trời để đường xa hoà vào trời
        const y = dat(dc), g = x.createLinearGradient(0, y, 0, y + W.h * 0.13);
        g.addColorStop(0, D.suong + "D9"); g.addColorStop(1, D.suong + "00"); x.fillStyle = g; x.fillRect(0, y - 1, W.w, W.h * 0.13);
      };
      const nenTang = (x, d) => { // ô tăng tốc nằm trên mặt đường
        const a = (d.v.l - 1) * LAN, z0 = d.d - 1.8, z1 = d.d + 1.8;
        if (z0 < 1.7) return;
        dai(x, z1, z0, a - 0.95, a + 0.95, "#18BFE2");
        for (let i = 0; i < 3; i++) { const g = z0 + 0.25 + i * 1.1 + ((W.t * 3) % 1.1) * 0.5, q = (X, dd) => [px(X, dd), dat(dd)], p = [q(a - 0.7, g), q(a, g + 0.62), q(a + 0.7, g), q(a + 0.7, g + 0.36), q(a, g + 1.0), q(a - 0.7, g + 0.36)]; x.fillStyle = "#EFFFFF"; x.beginPath(); p.forEach(([X, Y], j) => x[j ? "lineTo" : "moveTo"](X, Y)); x.fill(); }
      };
      W.ve = (x, t) => {
        const dc = Math.sqrt(M.cy / CONG), hy = dat(dc);
        CH.troi(x, TR, W, hy + 2, -M.uon * 420 - P.x * 0.03);
        ds.length = 0;
        for (const q of BEN) { let d = (q.z - P.z) % VONG; if (d < -SAU + 1) d += VONG; ds.push({ d: d + SAU, k: 0, q }); }
        for (const z of hien.values()) {
          for (const v of z.v) ds.push({ d: v.z - P.z + SAU, k: 1, v });
          for (const c of z.xu) if (!c.an) ds.push({ d: c.z - P.z + SAU, k: 2, c });
        }
        for (const v of vach) { const d = v.x.s - met() + SAU; if (d < 100 && d > 1.6) ds.push({ d, k: 3, v }); }
        ds.push({ d: SAU, k: 4 });
        ds.sort((a, b) => b.d - a.d);
        let da = 0;
        for (const s of ds) {
          if (!da && s.d <= dc) { da = 1; nenDuong(x); for (const e of ds) if (e.k === 1 && e.v.k === 4 && !(e.d > dc)) nenTang(x, e); }
          const d = s.d;
          if (d < 1.5 || d > XA0) continue;
          const k = M.f / d, Y = dat(d);
          // Hiện dần từ xa, mờ dần khi sát mắt
          const mo = Math.min(kep((XA0 - d) / 24, 0, 1), s.k === 4 ? 1 : s.k === 1 ? kep((d - SAU + 3) / 2, 0, 1) : kep((d - 1.5) / 1.6, 0, 1));
          if (s.k === 0) { const X = px(s.q.b * s.q.x, d), w = s.q.h.w * k * 0.01; if (X + w < 0 || X - w > W.w) continue; CH.ve(x, s.q.h, X, Y, (k * s.q.k) / 100, { mo, sx: s.q.b < 0 ? -1 : 1 }); }
          else if (s.k === 1) {
            const v = s.v;
            if (v.k === 4) continue;
            const h = v.k === 1 ? RAO : v.k === 2 ? XA : SACH[v.q], b = v.bay ? v.bay - 1 : 0;
            CH.ve(x, h, px((v.l - 1) * LAN + (v.vx || 0) * b * 0.4, d), Y - b * 7 * k, k / 100, { mo: b ? mo * kep(1.4 - b, 0, 1) : mo, r: b * 3 });
          } else if (s.k === 2) { const X = px((s.c.l - 1) * LAN, d), sx = Math.cos(t * 4 + s.c.z); if (d < 40) CH.bong(x, X, Y, 0.3 * k, 0.09 * k, 0.2 * mo); CH.ve(x, XU, X, Y - s.c.y * k, (k * 0.82) / 100, { sx: Math.abs(sx) < 0.12 ? 0.12 : Math.abs(sx), mo }); }
          else if (s.k === 3) { const X = px(-LAN * 1.5 - 1.1, d), H = 3.2 * k; x.fillStyle = "#FFFFFF"; x.beginPath(); x.roundRect(X - 0.05 * k, Y - H, 0.1 * k, H, 0.05 * k); x.fill(); CH.the(x, s.v.x.n, X, Y - H, Math.max(9, Math.min(26, 0.52 * k)), { nen: s.v.q ? "#1FA971" : "#7A33EA" }); }
          else { const X = px(P.x, SAU); CH.bong(x, X, Y, (0.62 - P.y * 0.07) * k, (0.17 - P.y * 0.02) * k, 0.32 - P.y * 0.05); W.H.ve(x, 1); nv.ve(x, X, Y - P.y * k, k); }
        }
      };
      return Z;
    }
  };
})();
