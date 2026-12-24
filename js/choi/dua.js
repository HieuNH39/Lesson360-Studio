/* Đường đua – chạy ba làn: né, nhảy, trượt, nhặt xu để tăng tốc. Cả phòng cùng một đường (sinh từ mã phòng), cờ hiệu là chỗ các bạn đang tới. */
(function () {
  const CH = L360.CHOI, u = L360.u, { kep, tron, muot, duoi } = CH;
  // Mỗi chủ đề: màu cỏ/đất hai bên, mặt đường, viền làn, vật hai bên đường, đường chân trời của tranh nền
  const TH = {
    kinhbac: { dat: "#8FA052", dat2: "#7C8F49", duong: "#D8A884", vach: "#FFF0DC", mep: "#B9795F", vat: ["den", "tre", "cay"], hz: 0.2 },
    tet: { dat: "#8E4A78", dat2: "#7F4070", duong: "#E08A6A", vach: "#FFE9B0", mep: "#A83A4A", vat: ["den", "cayhoa", "den"], hz: 0.27 },
    vutru: { dat: "#3E2C8A", dat2: "#35257A", duong: "#7E6BE0", vach: "#C9F6FF", mep: "#4FD8FF", vat: ["tinhthe", "tinhthe", "neon"], hz: 0.14 },
    noel: { dat: "#EAF1FF", dat2: "#D7E3FC", duong: "#A9BDF0", vach: "#FFFFFF", mep: "#E0404E", vat: ["thongtuyet", "daotuyet", "thongtuyet"], hz: 0.25 },
    fpt: { dat: "#86CF6A", dat2: "#76C25E", duong: "#F08A4C", vach: "#FFFFFF", mep: "#2F7DE1", vat: ["cay", "co3", "cay"], hz: 0.2 },
    trungthu: { dat: "#46607A", dat2: "#3C5570", duong: "#C79A92", vach: "#FFE9B8", mep: "#FFB347", vat: ["den", "cay", "tre"], hz: 0.17 },
    bien: { dat: "#EBD199", dat2: "#E0C488", duong: "#7FC8E8", vach: "#FFFFFF", mep: "#FF8A6A", vat: ["sanho", "rong", "sanho2"], hz: 0.17 },
    rung: { dat: "#6FB85A", dat2: "#60AA50", duong: "#C79A66", vach: "#FFF6D0", mep: "#7A5234", vat: ["cay", "nam", "cay"], hz: 0.17 },
    aicap: { dat: "#F0CB92", dat2: "#E6BD80", duong: "#D98F5A", vach: "#FFF3D6", mep: "#2F8FB8", vat: ["co", "cotdien", "co"], hz: 0.23 },
    neon: { dat: "#241858", dat2: "#1E1450", duong: "#3A2A90", vach: "#6FF5FF", mep: "#FF5AB0", vat: ["neon", "neon", "tinhthe"], hz: 0.2 }
  };
  const LAN = 2.3, CK = 9.2; // bề rộng làn; đoạn đường mỗi hàng vật cản
  // Hàng thứ i: mỗi làn một thứ. 0 trống, 1 rào thấp (nhảy), 2 xà ngang (trượt), 3 khối cao (né), 4 ô tăng tốc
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
    khoi: ["xu"], san: { fov: 52, hat: 420, xa: 160 },
    async dung(W, K, o) {
      const T = CH.T, NV = L360.NV, cu = NV.cu, { M3, sph, cyl, box, tor, cap } = cu, { s, c, S } = W, th = TH[o.th] ? o.th : "kinhbac", D = TH[th];
      const nv = await CH.nhan(o.av, 1.75), PN = await CH.phong(W, [`assets/arena/${th}.webp`], { phong: 1 }), AV = await Promise.all(D.vat.map((k) => CH.anh(`assets/choi/v-${k}.webp`))), hang = duong(o.seed);
      nv.g.rotation.y = Math.PI;
      s.add(nv.g);
      const MX = CH.chat(S, { bong: 0.9, choi: 0.25 });
      /* --- Mặt đường và hai bên --- */
      const veDuong = () => cu.anhVai(512, 512, (x) => {
        x.fillStyle = D.duong; x.fillRect(0, 0, 512, 512);
        for (let i = 0; i < 4; i++) { x.fillStyle = i % 2 ? "rgba(255,255,255,.055)" : "rgba(20,8,50,.05)"; x.fillRect(0, i * 128, 512, 128); }
        x.fillStyle = "rgba(20,8,50,.07)"; for (let i = 0; i < 150; i++) x.fillRect((i * 97) % 512, (i * 211) % 512, 5, 5);
        x.fillStyle = D.vach; [0.345, 0.655].forEach((k) => { for (let j = 0; j < 4; j++) { x.beginPath(); x.roundRect(k * 512 - 5, j * 128 + 20, 10, 78, 5); x.fill(); } });
        [0, 1].forEach((k) => { x.fillStyle = D.mep; x.fillRect(k ? 486 : 0, 0, 26, 512); x.fillStyle = D.vach; for (let j = 0; j < 8; j += 2) x.fillRect(k ? 486 : 0, j * 64, 26, 64); });
      });
      const tDuong = veDuong(), tDat = cu.anhVai(256, 256, (x) => { x.fillStyle = D.dat; x.fillRect(0, 0, 256, 256); x.fillStyle = D.dat2; x.fillRect(0, 0, 256, 128); x.fillStyle = "rgba(255,255,255,.1)"; for (let i = 0; i < 40; i++) { x.beginPath(); x.ellipse((i * 83) % 256, (i * 149) % 256, 9, 3, 0, 0, 7); x.fill(); } });
      [tDuong, tDat].forEach((t) => (t.wrapT = T.RepeatWrapping));
      const DAI = 150, mat = (t, w, x, y, ru) => { t.repeat.set(ru, DAI / 12); const m = new T.Mesh(new T.PlaneGeometry(w, DAI), new T.MeshBasicMaterial({ map: t, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, -DAI / 2 + 12); s.add(m); return m; };
      mat(tDat, 160, 0, -0.03, 22).renderOrder = -20; const mD = mat(tDuong, LAN * 3 + 0.7, 0, 0, 1); mD.renderOrder = -19;
      // Đất mờ dần vào màu chân trời
      const mo = CH.tam(cu.anhVai(4, 128, (x) => { const g = x.createLinearGradient(0, 0, 0, 128); const m = new T.Color(D.dat); const r = `${Math.round(m.r * 255)},${Math.round(m.g * 255)},${Math.round(m.b * 255)}`; g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(0.42, "rgba(255,246,230,.55)"); g.addColorStop(0.6, "rgba(255,246,230,.35)"); g.addColorStop(1, "rgba(255,246,230,0)"); x.fillStyle = g; x.fillRect(0, 0, 4, 128); }), { mo: 0.8, w: 320, h: 13 });
      mo.position.set(0, 0.6, -DAI + 14); s.add(mo);
      S.uXa.value.set(60, 140);
      S.uSuong.value.set(D.dat).lerp(new T.Color("#FFFFFF"), 0.4);
      /* --- Vật cản: vài khối đơn giản, màu tươi, viền nét --- */
      const go = new T.Color(D.mep).getHexString(), mau2 = "#" + go, khuon = {
        1: () => { const g = new T.Group(); g.add(M3(box(1.9, 0.34, 0.2, 0.06), "#FFFFFF", [0, 0.72, 0]), ...[-0.72, -0.24, 0.24, 0.72].map((x) => M3(box(0.24, 0.36, 0.22, 0.03), mau2, [x, 0.72, 0], 1, [0, 0, 0])), ...[-0.8, 0.8].flatMap((x) => [M3(cyl(0.07, 0.07, 0.72), "#4A3A7A", [x, 0.36, 0]), M3(box(0.2, 0.09, 0.7, 0.03), "#4A3A7A", [x, 0.05, 0])])); return g; },
        2: () => { const g = new T.Group(); g.add(...[-0.98, 0.98].map((x) => M3(cyl(0.11, 0.13, 2.7), "#4A3A7A", [x, 1.35, 0])), M3(box(2.3, 0.95, 0.24, 0.1), mau2, [0, 2.05, 0]), M3(box(2.05, 0.7, 0.26, 0.06), "#FFFFFF", [0, 2.05, 0.01])); for (let i = 0; i < 3; i++) g.add(M3(cu.cone(0.2, 0.3, 3), "#FF5A5F", [(i - 1) * 0.58, 2.05, 0.15], [1, 1, 0.3], [Math.PI, 0, 0])); return g; },
        3: () => { const g = new T.Group(), k = Math.floor(Math.random() * 3), m = [["#4C97FF", "#FFD84A"], ["#B47BFF", "#FFFFFF"], ["#33DDB9", "#FFE27A"]][k]; g.add(M3(box(1.85, 1.3, 1.3, 0.14), m[0], [0, 0.66, 0]), M3(box(1.93, 0.2, 1.38, 0.05), m[1], [0, 0.66, 0]), M3(box(0.24, 1.36, 1.38, 0.05), m[1], [0, 0.66, 0]), M3(box(1.4, 1.0, 1.05, 0.12), m[1], [0.08, 1.82, 0], 1, [0, 0.3, 0]), M3(box(1.46, 0.18, 1.12, 0.05), m[0], [0.08, 1.82, 0], 1, [0, 0.3, 0])); return g; },
        4: () => { const g = new T.Group(), t = cu.anhVai(128, 256, (x) => { x.fillStyle = "#22D3EE"; x.beginPath(); x.roundRect(2, 2, 124, 252, 18); x.fill(); x.fillStyle = "#FFFFFF"; for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(64, 20 + i * 78); x.lineTo(110, 66 + i * 78); x.lineTo(110, 92 + i * 78); x.lineTo(64, 48 + i * 78); x.lineTo(18, 92 + i * 78); x.lineTo(18, 66 + i * 78); x.fill(); } }), m = new T.Mesh(new T.PlaneGeometry(1.8, 3.6), new T.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.y = 0.03; g.add(m); return g; }
      };
      const kho = {}, lay = (k, f) => { const g = (kho[k] && kho[k].pop()) || f(); g.visible = true; g.k = k; if (!g.parent) s.add(g); return g; }, cat = (g) => { g.visible = false; (kho[g.k] = kho[g.k] || []).push(g); };
      const hien = new Map();
      const them = (i) => { const h = hang(i), z = { i, v: [], xu: [] }; h.o.forEach((k, l) => k && z.v.push({ k, l, g: lay("v" + k, () => NV.vien(khuon[k]())), z: i * CK })); if (h.xu) for (let j = 0; j < h.xu.n; j++) { const cao = h.o[h.xu.l] === 1 ? 0.7 + Math.sin(((j + 0.5) / h.xu.n) * Math.PI) * 1.25 : 0.75; z.xu.push({ l: h.xu.l, y: cao, z: i * CK + (j - (h.xu.n - 1) / 2) * 1.35, g: lay("xu", () => { const q = CH.vat("xu", MX); q.scale.setScalar(1.25); return q; }) }); } hien.set(i, z); };
      const bo = (z) => { z.v.forEach((v) => cat(v.g)); z.xu.forEach((v) => cat(v.g)); hien.delete(z.i); };
      /* --- Vật hai bên đường --- */
      const ben = Array.from({ length: 26 }, (_, i) => { const a = AV[(i >> 1) % AV.length], h = D.vat[(i >> 1) % AV.length].match(/nam|daotuyet|sanho|tinhthe/) ? 3.4 : 6.2, q = CH.tam(a, {}); q.material.depthWrite = false; q.scale.set((h * a.image.width) / a.image.height, h, 1); q.z0 = i * 5.6; q.ben = i % 2 ? 1 : -1; q.lech = LAN * 1.5 + 2.4 + ((i * 7) % 5) * 0.5 + q.scale.x / 2; q.position.y = h / 2 - 0.05; s.add(q); return q; });
      /* --- Trạng thái --- */
      const luu = o.luu || {}, m0 = luu.m || 0, P = { z: 0, x: 0, lan: 1, y: 0, vy: 0, truot: 0, v: 0, m: 1 + (o.dung || 0), an: 0, day: 0, turbo: 0, tang: 0, pha: 0, xu: 0, chuoi: 0 }, mang = P.m, T0 = 40;
      let dang = 0, con = T0, het = 0, i1 = 0;
      const vach = (o.ban || []).filter((x) => x.s > m0 + 5 && x.u !== o.uid).sort((a, b) => a.s - b.s).map((x) => ({ x })), vuot = [];
      const bong = CH.tam("bong", { mau: "#1A1040", mo: 0.42, w: 1.5, h: 1.1 }); bong.rotation.x = -Math.PI / 2; s.add(bong);
      const L = W.lop;
      L.innerHTML = `<div class="ch-tren"><div class="ch-o to"><span>Quãng đường</span><b><i id="cC">${Math.floor(m0)}</i> m</b></div><div class="ch-gio"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19"/><circle id="cG" cx="22" cy="22" r="19"/></svg><b id="cS"></b></div><div class="ch-o phai" id="cH"></div></div><div class="ch-mang" id="cM"></div><div class="ch-day"><div class="ch-thanh"><i id="cX"></i><img src="assets/arena/do-xu.webp" alt=""></div><span>Đủ 15 xu: bứt tốc, xuyên vật cản</span></div><div class="ch-vut"></div>`;
      const E = (k) => u.$("#" + k, L), eM = E("cM"), eC = E("cC"), eG = E("cG"), eS = E("cS"), eH = E("cH"), eX = E("cX"), eV = u.$(".ch-vut", L);
      const veM = () => (eM.innerHTML = Array.from({ length: Math.max(mang, P.m) }, (_, i) => `<i class="${i < P.m ? "" : "het"}"></i>`).join(""));
      veM();
      const met = () => m0 + P.z;
      const veH = () => { const tr = vach.filter((v) => !v.q)[0], h = 1 + vach.filter((v) => !v.q).length; eH.innerHTML = (o.ban || []).length ? `<span>Hạng</span><b>${h}</b>${tr ? `<em>${u.esc(tr.x.n)} hơn em ${Math.max(1, Math.round(tr.x.s - met()))} m</em>` : "<em>Em đang dẫn đầu</em>"}` : `<span>Tốc độ</span><b>${Math.round(P.v * 2)}<small> km/h</small></b>`; };
      veH();
      W.onco = () => { const a = W.w / W.h; c.fov = a < 0.8 ? 66 : 50; };
      W.onco();
      const Z = {
        batdau() {
          CH.lon(W, `<span class="ch-tay">${"ontouchstart" in window && innerWidth < 900 ? CH.TRO.dua.hd[0] : CH.TRO.dua.hd[1]}</span>`, "hd", 1700);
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
      const nga = () => { P.m--; veM(); P.an = 1.5; P.v *= 0.35; W.rung = 0.5; CH.am("no"); CH.rung(80); nv.nen(-9); eM.classList.remove("rung"); void eM.offsetWidth; eM.classList.add("rung"); W.H.ban({ x: P.x, y: 1, z: -0.4 }, 26, { mau: ["#FFD84A", "#FFFFFF", mau2], toc: 7, co: 0.5, loai: "sao", song: 0.6, vz: 4 }); P.chuoi = 0; if (P.m <= 0) Z.het("nga"); };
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
        const goc = kep(12.5 + P.z / 42, 12.5, 21), vm = dang !== 1 ? (dang === 2 ? 0 : 0) : goc * (P.turbo > 0 ? 1.75 : P.tang > 0 ? 1.42 : 1);
        P.v = duoi(P.v, vm, dang === 2 ? 3.4 : P.v < vm ? 1.7 : 3, dt);
        P.turbo = Math.max(0, P.turbo - dt); P.tang = Math.max(0, P.tang - dt); P.an = Math.max(0, P.an - dt); P.truot = Math.max(0, P.truot - dt);
        P.z += P.v * dt;
        P.x = duoi(P.x, (P.lan - 1) * LAN, 13, dt);
        const vx = ((P.lan - 1) * LAN - P.x) * 13;
        if (P.vy || P.y > 0) { P.vy -= 33 * dt; P.y += P.vy * dt; if (P.y <= 0) { P.y = 0; P.vy = 0; nv.nen(-4.4); CH.am("dat"); W.H.ban({ x: P.x, y: 0.05, z: 0.3 }, 7, { mau: "#FFFFFF", goc: 1.57, xoe: 3, toc: 2.4, co: 0.4, loai: "khoi", song: 0.4, no: 1.2, mo: 0.6 }); } }
        /* Sinh, bỏ hàng */
        for (const z of [...hien.values()]) if (z.i * CK < P.z - 8) bo(z);
        while (i1 * CK < P.z + 88) them(i1++);
        const than = P.truot > 0 ? 0.75 : 1.6;
        for (const z of hien.values()) {
          for (const v of z.v) {
            const d = v.z - P.z;
            v.g.position.set((v.l - 1) * LAN, 0, -d);
            if (dang === 1 && !v.da && Math.abs(d) < (v.k === 3 ? 0.95 : 0.55) && Math.abs(P.x - (v.l - 1) * LAN) < 1.25) {
              if (v.k === 4) { v.da = 1; P.tang = 1.5; CH.am("vut"); CH.nay(W, "Tăng tốc!", P.x, 2.4, "xanh"); W.H.ban({ x: P.x, y: 0.6, z: 0.5 }, 16, { mau: ["#8FF5FF", "#FFFFFF"], toc: 5, co: 0.4, loai: "sang", song: 0.5 }); }
              else if (v.k === 1 ? P.y < 0.62 : v.k === 2 ? P.y + than > 1.2 && P.truot <= 0 : P.y < 2.1) {
                if (P.turbo > 0) { v.da = 1; v.bay = 1; v.vx = (Math.random() - 0.5) * 14; CH.am("trung"); W.rung = 0.18; W.H.ban({ x: P.x, y: 1.1, z: -0.6 }, 14, { mau: ["#FFD84A", "#FFFFFF"], toc: 7, co: 0.45, loai: "sao", song: 0.5 }); }
                else if (P.an <= 0) (v.da = 1), nga();
              }
            }
            if (v.bay) { v.bay += dt * 3; v.g.position.x += v.vx * (v.bay - 1); v.g.position.y = (v.bay - 1) * 7; v.g.rotation.set(v.bay * 2, 0, v.bay * 3); } else v.g.rotation.set(0, 0, 0);
          }
          for (const x of z.xu) {
            if (x.an) continue;
            const d = x.z - P.z, X = (x.l - 1) * LAN;
            x.g.position.set(X, x.y, -d); x.g.rotation.y = t * 4 + x.z;
            if (dang === 1 && Math.abs(d) < (P.turbo > 0 ? 1.4 : 0.75) && (P.turbo > 0 || Math.abs(P.x - X) < 0.95) && Math.abs(P.y + 0.8 - x.y) < 1.15) { x.an = 1; x.g.visible = false; P.xu++; P.chuoi = t - (P.tx || 0) < 0.8 ? P.chuoi + 1 : 0; P.tx = t; CH.am("xu", P.chuoi); W.H.ban({ x: X, y: x.y, z: 0.2 }, 6, { mau: ["#FFE27A", "#FFB52E"], toc: 3.5, co: 0.3, loai: "sao", song: 0.4 }); if (P.turbo <= 0 && ++P.day >= 15) { P.day = 0; P.turbo = 3.2; CH.lon(W, "Bứt tốc!", "vang", 900); CH.am("thuong"); } }
          }
        }
        /* Vật hai bên, mặt đường trôi */
        for (const q of ben) { let d = (q.z0 - P.z) % 145.6; if (d < -8) d += 145.6; q.position.x = q.ben * q.lech; q.position.z = -d; q.renderOrder = Math.round(-d); }
        tDuong.offset.y = tDat.offset.y = (P.z / 12) % 1;
        /* Vượt bạn */
        if (dang === 1) for (const v of vach) if (!v.q && met() > v.x.s) { v.q = 1; vuot.push(v.x.n); CH.nay(W, `Vượt ${u.esc(v.x.n)}!`, P.x, 2.9, "xanh to"); CH.am("chuan", 2); W.H.ban({ x: P.x, y: 2, z: -0.5 }, 22, { mau: ["#FF5A5F", "#FFD84A", "#4C97FF", "#33DDB9"], toc: 6, co: 0.36, loai: "la", nang: -7, song: 1 }); }
        for (const v of vach) { const d = v.x.s - met(); if (d < 90 && d > -4) { if (!v.g) { v.g = new T.Group(); v.g.add(M3(cyl(0.05, 0.05, 3.4), "#FFFFFF", [0, 1.7, 0])); const n = CH.chu(v.x.n, { nen: "#7A33EA", mau: "#FFFFFF", cao: 0.95 }); n.position.set(0, 3.5, 0); v.g.add(n); s.add(v.g); } v.g.visible = true; v.g.position.set(-LAN * 1.5 - 1.1, 0, -d); } else if (v.g) v.g.visible = false; }
        /* Dáng chạy */
        P.pha += dt * (5.2 + P.v * 0.62);
        nv.g.position.set(P.x, P.y, 0);
        nv.g.rotation.y = Math.PI + kep(-vx * 0.05, -0.55, 0.55); nv.g.rotation.z = duoi(nv.g.rotation.z, kep(vx * 0.02, -0.25, 0.25), 12, dt);
        if (dang === 0) nv.dung(t); else if (dang === 2 && P.v < 1.2) P.m > 0 ? nv.vuiMung(t) : nv.buon(t); else if (P.truot > 0 && P.y < 0.3) nv.truot(t); else if (P.y > 0.05) nv.bay(P.vy, t); else nv.chay(P.pha, kep(P.v / 11, 0.2, 1.15));
        nv.gio(-vx * 0.05, P.y > 0.05 ? P.vy * 0.05 : 0);
        nv.g.visible = P.an <= 0 || Math.sin(t * 34) > -0.3;
        nv.buoc(t, dt);
        if (dang === 1 && P.y < 0.02 && Math.random() < 0.4) W.H.ban({ x: P.x + (Math.random() - 0.5) * 0.5, y: 0.08, z: 0.4 }, 1, { mau: "#FFFFFF", toc: 0.8, co: 0.42, loai: "khoi", song: 0.45, no: 1.4, mo: 0.45, vz0: 5 });
        if (P.turbo > 0) W.H.ban({ x: P.x, y: P.y + 0.9, z: 0.4 }, 3, { mau: ["#FFD84A", "#FF7A2E", "#FF5AB0"], toc: 1.6, co: 0.7, loai: "sang", song: 0.4, vz0: 9, rong: 0.7, day: 1.1 });
        bong.position.set(P.x, 0.04, 0.05); bong.scale.set(1.5 - P.y * 0.2, 1.1 - P.y * 0.15, 1); bong.material.opacity = 0.42 - P.y * 0.08;
        eV.style.opacity = P.turbo > 0 ? 1 : P.tang > 0 ? 0.65 : kep((P.v - 17) / 12, 0, 0.35);
        /* Máy quay sau lưng */
        const f0 = W.w / W.h < 0.8 ? 66 : 50, f1 = f0 + (P.turbo > 0 ? 13 : P.tang > 0 ? 8 : 0);
        if (Math.abs(c.fov - f1) > 0.05) { c.fov = duoi(c.fov, f1, 5, dt); c.updateProjectionMatrix(); }
        const cy = 3.7 + P.y * 0.25, ny = 2.05 + P.y * 0.2;
        c.position.set(P.x * 0.62, cy, 6.2); c.lookAt(P.x * 0.72, ny, -6);
        c.rotation.z += kep(-vx * 0.0022, -0.03, 0.03);
        // Đưa đường chân trời của tranh khớp với mặt đất
        PN.chan(D.hz, 0.5 + (cy - ny) / 12.2 / (2 * Math.tan((c.fov * Math.PI) / 360)), 0.5 + P.x * 0.006);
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
      return Z;
    }
  };
})();
