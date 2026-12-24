/* Đánh trùm – di chuyển né đòn, nhân vật tự ném sao vào trùm. Trùm là hình phẳng cử động theo khớp (js/core/ve2dtrum.js), sân đấu vẽ theo phối cảnh. */
(function () {
  const CH = L360.CHOI, u = L360.u, { kep, tron, muot, duoi } = CH;
  // Mỗi chủ đề: màu đất quanh sân, mặt sân, viền sân
  const SAN = {
    kinhbac: ["#7DA86F", "#E2B58E", "#FFF1D6"], tet: ["#8E3A5E", "#EE9A72", "#FFE2A8"], vutru: ["#35207E", "#7C68E6", "#8FEAFF"], noel: ["#DCE8FC", "#A9C1F2", "#FFFFFF"], fpt: ["#6CCB6E", "#FBE0BC", "#F37021"],
    trungthu: ["#38707E", "#9C7AA8", "#FFE3A0"], bien: ["#E9CF96", "#F9E8BE", "#5FC7E8"], rung: ["#54AD5E", "#D9AC76", "#FFF6D0"], aicap: ["#E8C284", "#F6DDAE", "#2F8FB8"], neon: ["#24125E", "#43309C", "#FF4FB8"]
  };
  CH.TRO.trum = {
    dv: " sát thương", diem: 0.42, hd: ["Kéo ngón tay để di chuyển, né vòng đỏ", "Di chuột hoặc ← → để né vòng đỏ, sao tự bay"],
    san: { hat: 380 },
    async dung(W, K, o) {
      const th = SAN[o.th] ? o.th : "kinhbac", D = SAN[th], ten = (L360.Arena.TRUM || {})[th] || "Trùm";
      const [nv, B, TR0, SAO, QUA] = await Promise.all([CH.nhan(o.av, 2.0, { lung: 1 }), CH.trum(th, 6.2), CH.anh(`assets/arena/${th}-xa.webp`), CH.hinh("sao"), CH.hinh("qua")]), DAN = await CH.hinh("trai", [B.q.dn], 1.4);
      /* --- Phối cảnh --- */
      const M = { f: 1, hy: 0, cy: 4.2, cx: 0, sau: 8.8 }, ZB = 9.5;
      let BIEN = 5.4;
      W.onco = () => {
        const doc = W.w / W.h < 0.8, kp = doc ? W.w / 6.4 : Math.min(W.h * 0.145, W.w / 12.4); // điểm ảnh cho một đơn vị ở chỗ em đứng
        BIEN = doc ? 3.3 : 5.4; M.sau = doc ? 15 : 8.8; M.cy = doc ? 5.4 : 4.3; M.f = kp * M.sau; M.hy = W.h * (doc ? 0.8 : 0.875) - M.cy * kp;
      };
      W.onco();
      W.chieu = (x, y, z) => { const d = M.sau - z; return d < 0.6 ? [0, 0, 0] : [W.w / 2 + ((x - M.cx) * M.f) / d, M.hy + ((M.cy - y) * M.f) / d, M.f / d]; };
      const P = { x: 0, tx: 0, m: 1 + (o.dung || 0), an: 0, st: 0, ba: 0, nem: 0, pha: 0, vung: 0 }, mang = P.m, T0 = 36;
      const TR = { vong: 0, hp: 0, max: 1, x: 0, bx: 0, dau: 0, dn: 2.2, pha: 0, chet: 0, ha: 0, vao: 1 };
      const dat = () => { TR.max = TR.hp = 260 * (1 + 0.4 * TR.vong); };
      dat();
      let dang = 0, con = T0, het = 0;
      const Sa = [], Da = [], Qu = [], lay = (l) => { const q = l.find((x) => !x.o) || (l.push({}), l[l.length - 1]); q.o = 1; return q; };
      const L = W.lop;
      L.innerHTML = `<div class="ch-tren"><div class="ch-o to"><span>Sát thương</span><b id="cC">0</b></div><div class="ch-gio"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19"/><circle id="cG" cx="22" cy="22" r="19"/></svg><b id="cS"></b></div><div class="ch-o phai" id="cH"></div></div><div class="ch-mang" id="cM"></div><div class="ch-mau"><b id="cT"></b><div><i id="cX"></i></div></div>`;
      const E = (k) => u.$("#" + k, L), eM = E("cM"), eC = E("cC"), eG = E("cG"), eS = E("cS"), eH = E("cH"), eX = E("cX"), eT = E("cT");
      const veM = () => (eM.innerHTML = Array.from({ length: Math.max(mang, P.m) }, (_, i) => `<i class="${i < P.m ? "" : "het"}"></i>`).join(""));
      veM();
      const st0 = (o.luu || {}).st || 0, ban = (o.ban || []).filter((x) => x.u !== o.uid), tenT = () => (eT.textContent = ten + (TR.vong ? ` · vòng ${TR.vong + 1}` : ""));
      tenT();
      const veH = () => { const l = ban.filter((x) => x.s > st0 + P.st).sort((a, b) => a.s - b.s); eH.innerHTML = ban.length ? `<span>Hạng</span><b>${l.length + 1}</b><em>${l.length ? `${u.esc(l[0].n)} hơn em ${Math.round(l[0].s - st0 - P.st)}` : "Em đánh mạnh nhất"}</em>` : `<span>Đã hạ</span><b>${TR.vong}</b>`; };
      veH();
      const Z = {
        batdau() { CH.lon(W, `<small>Trùm xuất hiện</small>${ten}`, "vang", 1500); CH.am("trong"); setTimeout(() => CH.lon(W, `<span class="ch-tay">${"ontouchstart" in window && innerWidth < 900 ? CH.TRO.trum.hd[0] : CH.TRO.trum.hd[1]}</span>`, "huong", 1500), 1350); setTimeout(() => { if (!het) (dang = 1), CH.am("vao"); }, 2300); },
        het(vi) { if (het) return; het = 1; dang = 2; const t = st0 + P.st; setTimeout(() => Z.xong({ s: P.st, tong: t, luu: { st: t }, vuot: ban.filter((x) => x.s > st0 && x.s < t).map((x) => x.n), loi: vi === "nga" ? "Em đã hết mạng" : vi === "het" ? "Hết giờ trận đấu" : "Hết lượt đánh", dong: [["Trùm đã hạ", TR.vong], ["Tổng sát thương", t.toLocaleString("vi-VN")]] }), vi === "nga" ? 1100 : 800); }
      };
      const dinh = () => { P.m--; veM(); P.an = 1.4; W.rung = 0.6; CH.am("no"); CH.rung(90); nv.nen(-9); eM.classList.remove("rung"); void eM.offsetWidth; eM.classList.add("rung"); W.H.ban({ x: P.x, y: 1.1, z: 0.5 }, 26, { mau: [B.q.dn, "#FFFFFF"], toc: 7, co: 0.6, loai: "sao", song: 0.6 }); if (P.m <= 0) Z.het("nga"); };
      // Trùm tung đòn: ném thẳng vào chỗ em, rải ba quả, mưa đạn
      const don = () => {
        const kho = TR.vong, k = Math.random(), g = BIEN / 5.4;
        const nem = (x, tre, cao) => Object.assign(lay(Da), { x0: TR.bx + (Math.random() < 0.5 ? -2.4 : 2.4), x: kep(x, -BIEN, BIEN), t: -tre, d: Math.max(0.85, 1.35 - kho * 0.09), cao });
        if (k < 0.42) nem(P.x, 0, 5); else if (k < 0.75) [-2.6, 0, 2.6].forEach((e, i) => nem(P.x + e * tron(1, g, 0.4), i * 0.12, 5)); else for (let i = 0; i < 4 + Math.min(3, kho) - (g < 1 ? 1 : 0); i++) nem((Math.random() * 2 - 1) * BIEN, i * 0.24, 8);
        TR.ha = 0.7; CH.am("trong");
      };
      W._trum = { P, Da, TR, get BIEN() { return BIEN; } };
      W.buoc = (dt, t, dt0) => {
        const lai = K.phai - K.trai; K.lay();
        if (dang === 1) { if (lai) P.tx = P.x + lai * 1.6; else if (K.cx != null && !K.cham) P.tx = ((K.cx / W.w) * 2 - 1) * (BIEN + 1.4); else if (K.dx) P.tx += (K.dx / W.w) * BIEN * 3.1; }
        K.dx = 0; P.tx = kep(P.tx, -BIEN, BIEN);
        const x0 = P.x; P.x += kep((P.tx - P.x) * 9 * dt, -11 * dt, 11 * dt); const vx = (P.x - x0) / Math.max(dt, 0.001);
        P.an = Math.max(0, P.an - dt); P.ba = Math.max(0, P.ba - dt);
        /* Trùm */
        const g = BIEN / 5.4;
        if (!TR.chet) {
          TR.pha += dt * (0.62 + TR.vong * 0.12);
          TR.x = (Math.sin(TR.pha) * 3.6 + Math.sin(TR.pha * 2.3)) * tron(1, g, 0.8);
          if (dang === 1 && (TR.dn -= dt) <= 0) { don(); TR.dn = Math.max(1.05, 2.3 - TR.vong * 0.22) + Math.random() * 0.5; }
        } else if ((TR.chet += dt) > 1.5) { TR.chet = 0; TR.vong++; dat(); tenT(); TR.vao = 1; CH.lon(W, `<small>Vòng ${TR.vong + 1}</small>${ten} mạnh hơn!`, "", 1300); CH.am("trong"); }
        TR.vao = duoi(TR.vao, 0, 3, dt);
        TR.bx = dang === 0 ? 0 : duoi(TR.bx, TR.x, 6, dt);
        TR.co = (0.94 + TR.vong * 0.05) * (1 - TR.vao * 0.9);
        TR.dau = Math.max(0, TR.dau - dt); TR.ha = Math.max(0, TR.ha - dt);
        B.mat(TR.dau > 0 ? 1 : TR.ha > 0 ? 2 : 0);
        // Hai tay giơ lên khi tung đòn, phụ kiện sau lưng đung đưa theo nhịp thở
        const n = TR.ha > 0 ? muot(kep(TR.ha / 0.7, 0, 1)) : 0;
        B.J.tay0.r = n * 1.5 + Math.sin(t * 2.6) * 0.12; B.J.tay1.r = -(n * 1.5 + Math.sin(t * 2.6 + 1.4) * 0.12);
        B.J.lung.r = Math.sin(t * 1.7) * 0.035; B.J.truoc.r = Math.sin(t * 2.2 + 0.5) * 0.02;
        /* Em ném sao */
        if (dang === 1 && !TR.chet && (P.nem -= dt) <= 0) {
          P.nem = P.ba > 0 ? 0.2 : 0.29; P.vung = 0.26; CH.am("tich");
          (P.ba > 0 ? [-0.7, 0, 0.7] : [0]).forEach((e) => Object.assign(lay(Sa), { x: P.x + 0.3, y: 2.0, z: -0.4, vx: e * 3.2, t: 0 }));
        }
        P.vung = Math.max(0, P.vung - dt);
        for (const q of Sa) if (q.o) {
          q.t += dt; q.z -= 24 * dt; q.x += q.vx * dt; q.y = 2.0 + Math.sin(kep(q.t / 0.38, 0, 1) * Math.PI) * 0.8 + q.t * 2.4;
          if (q.z < -7.9) {
            q.o = 0;
            if (!TR.chet && Math.abs(q.x - TR.bx) < 2.6 * TR.co) {
              const manh = Math.abs(q.x - TR.bx) < 0.75, s = manh ? 16 : 10; P.st += s; TR.hp -= s; TR.dau = 0.14; CH.am("trung"); CH.nay(W, s, q.x + (Math.random() - 0.5) * 2.4, q.y + 0.6 + Math.random() * 0.8, manh ? "vang to" : "", -7.4); W.H.ban({ x: q.x, y: q.y, z: -7.2 }, manh ? 12 : 6, { mau: ["#FFD84A", "#FFFFFF"], toc: 6, co: 0.6, loai: "sao", song: 0.4 }); if (manh) W.rung = Math.max(W.rung, 0.1);
              if (TR.hp <= 0) {
                TR.chet = 0.01; W.rung = 1; CH.am("no"); CH.am("thuong"); CH.lon(W, "Hạ trùm!", "vang", 1200);
                W.H.ban({ x: TR.bx, y: 3.2, z: -9 }, 90, { mau: [B.q.mau, "#FFD84A", "#FFFFFF"], toc: 13, co: 1.3, loai: "sao", song: 1.1, vz: 8 }); W.H.ban({ x: TR.bx, y: 3, z: -8.5 }, 16, { mau: "#FFFFFF", toc: 7, co: 2, loai: "khoi", song: 0.8, no: 1, mo: 0.6 });
                P.st += 60; for (const z of Da) z.o = 0;
                Qu.push({ x0: TR.bx, x: kep(TR.bx * 0.6 + (Math.random() - 0.5) * 4, -BIEN * 0.8, BIEN * 0.8), t: 0 });
              }
            }
          }
        }
        /* Đạn của trùm: vòng đỏ báo chỗ rơi */
        for (const q of Da) if (q.o) {
          q.t += dt; q.k = q.t / q.d;
          if (q.k >= 1) { q.o = 0; CH.am("dat"); W.rung = Math.max(W.rung, 0.12); W.H.ban({ x: q.x, y: 0.3, z: 0.2 }, 14, { mau: [B.q.dn, "#FFFFFF"], goc: 1.57, xoe: 2.8, toc: 5, co: 0.6, loai: "sang", song: 0.45 }); if (dang === 1 && P.an <= 0 && Math.abs(P.x - q.x) < 1.05) dinh(); }
        }
        /* Quà rơi: ném ba sao một lúc */
        for (const q of Qu) if (!q.het) { q.t += dt; if (q.t > 1 && Math.abs(P.x - q.x) < 1.2) { q.het = 1; P.ba = 6; P.nem = 0; CH.am("thuong"); CH.lon(W, "Ném ba sao!", "xanh", 900); W.H.ban({ x: q.x, y: 1, z: 0.3 }, 20, { mau: ["#FFD84A", "#FF82B4", "#FFFFFF"], toc: 6, co: 0.5, loai: "sao", song: 0.6 }); } if (q.t > 7) q.het = 1; }
        /* Em */
        nv.r = duoi(nv.r, kep(vx * 0.02, -0.16, 0.16), 12, dt);
        P.pha += dt * (4 + Math.abs(vx) * 1.5);
        if (dang === 2) P.m > 0 ? nv.vuiMung(t) : nv.buon(t); else if (Math.abs(vx) > 1.2) nv.chay(P.pha, kep(Math.abs(vx) / 9, 0.35, 1)); else nv.dung(t);
        if (P.vung > 0 && dang === 1) nv.nem(1 - P.vung / 0.26);
        nv.gio(-vx * 0.09, 0); nv.an = !(P.an <= 0 || Math.sin(t * 34) > -0.3); nv.buoc(t, dt);
        M.cx = P.x * 0.36;
        CH.so(eC, P.st); eX.style.width = kep(TR.hp / TR.max, 0, 1) * 100 + "%";
        if (dang === 1) { con -= dt0; if (o.het) con = Math.min(con, o.het()); eG.style.strokeDashoffset = 119.4 * (1 - kep(con / T0, 0, 1)); eS.parentNode.classList.toggle("gap", con < 6); if (con <= 0) Z.het(o.het && o.het() <= 0.5 ? "het" : "gio"); }
        CH.so(eS, Math.max(0, Math.ceil(con)));
        if ((Z.k = (Z.k || 0) + 1) % 15 === 1) veH();
      };
      /* --- Vẽ --- */
      const tron3 = (x, r, z, dy = 0) => { x.beginPath(); for (let i = 0; i <= 56; i++) { const a = (i / 56) * 6.2832, [X, Y] = W.chieu(Math.cos(a) * r, dy, z + Math.sin(a) * r); x[i ? "lineTo" : "moveTo"](X, Y); } x.closePath(); };
      const V = L360.VE2;
      const S = { vien: V.toi(D[1], 0.28), nhat: V.sang(D[1], 0.22), dat2: V.toi(D[0], 0.07) };
      W.ve = (x, t) => {
        const hy = W.chieu(0, 0, -60)[1];
        CH.troi(x, TR0, W, hy + 2, -P.x * 0.05);
        x.fillStyle = D[0]; x.fillRect(0, hy, W.w, W.h - hy + 40);
        for (let i = 0; i < 6; i += 2) { const a = W.chieu(0, 0, -44 + i * 9)[1], b = W.chieu(0, 0, Math.min(M.sau - 2, -35 + i * 9))[1]; x.fillStyle = S.dat2; x.fillRect(0, a, W.w, b - a); }
        // Sân đấu: bệ tròn có thành, ba vòng
        const R = Math.min(M.sau - 0.5 + 4.2, 12.2);
        tron3(x, R, -4.4, -0.55); x.fillStyle = S.vien; x.fill();
        tron3(x, R, -4.4); x.fillStyle = D[2]; x.fill();
        tron3(x, R * 0.955, -4.4); x.fillStyle = D[1]; x.fill();
        tron3(x, R * 0.66, -4.4); x.fillStyle = S.nhat; x.fill();
        tron3(x, R * 0.6, -4.4); x.fillStyle = D[1]; x.fill();
        tron3(x, R * 0.24, -4.4); x.fillStyle = S.nhat; x.fill();
        /* Trùm */
        const [bx, by, bk] = W.chieu(TR.bx, 0, -ZB), nhun = Math.abs(Math.sin(t * 2.2));
        if (!TR.chet && TR.co > 0.02) {
          CH.bong(x, bx, by, 2.7 * TR.co * bk * (1 - nhun * 0.06), 0.62 * TR.co * bk, 0.34);
          const tho = Math.sin(t * 3.1), d = TR.dau / 0.14;
          B.ve(x, bx, by - nhun * 0.16 * bk, bk * TR.co, { sx: 1 - tho * 0.014 + d * 0.05, sy: 1 + tho * 0.02 - d * 0.06, r: Math.sin(t * 2.2) * 0.03 + kep((P.x - TR.bx) * 0.012, -0.08, 0.08), loe: d * 0.42 });
        }
        /* Vòng đỏ báo chỗ rơi: nằm trên sân, dưới chân em */
        const [, y0, k0] = W.chieu(0, 0, 0), det = M.cy / M.sau;
        for (const q of Da) if (q.o && q.k > -0.6) {
          const X = W.chieu(q.x, 0, 0)[0], k = kep(q.k, 0, 1), r = 1.05 * k0;
          x.fillStyle = `rgba(255,47,79,${0.16 + 0.3 * k})`; x.beginPath(); x.ellipse(X, y0, r, r * det, 0, 0, 6.2832); x.fill();
          x.fillStyle = `rgba(255,47,79,${0.35 + 0.45 * k})`; x.beginPath(); x.ellipse(X, y0, r * k, r * det * k, 0, 0, 6.2832); x.fill();
          x.strokeStyle = "#FF2F4F"; x.lineWidth = Math.max(2.5, k0 * 0.075); x.beginPath(); x.ellipse(X, y0, r, r * det, 0, 0, 6.2832); x.stroke();
        }
        for (const q of Qu) if (!q.het) { const k = kep(q.t, 0, 1), z = tron(-9, 0, k), yy = q.t < 1 ? 4 + Math.sin(q.t * Math.PI) * 2.6 - q.t * 4 : Math.abs(Math.sin(t * 3)) * 0.22, [X, Y, kk] = W.chieu(tron(q.x0, q.x, k), Math.max(0, yy), z), [, Yb] = W.chieu(0, 0, z); CH.bong(x, X, Yb, 0.5 * kk, 0.17 * kk, 0.3); CH.ve(x, QUA, X, Y, (kk * 1.25) / 100, { r: q.t < 1 ? q.t * 6.28 : Math.sin(t * 5) * 0.05, mo: q.t > 6 ? 0.5 + 0.5 * Math.sin(t * 20) : 1 }); }
        for (const q of Sa) if (q.o && q.z <= -3) { const [X, Y, k] = W.chieu(q.x, q.y, q.z); CH.ve(x, SAO, X, Y, (k * 0.95) / 100, { r: t * 12 }); }
        /* Em */
        const [X, Y, k] = W.chieu(P.x, 0, 0);
        CH.bong(x, X, Y, 0.72 * k, 0.72 * k * det * 0.62, 0.32);
        nv.ve(x, X, Y, k);
        for (const q of Sa) if (q.o && q.z > -3) { const [a, b, c] = W.chieu(q.x, q.y, q.z); CH.ve(x, SAO, a, b, (c * 0.8) / 100, { r: t * 12 }); }
        for (const q of Da) if (q.o && q.k > 0) { const [a, b, c] = W.chieu(tron(q.x0, q.x, q.k), tron(4.2, 0.6, q.k) + Math.sin(q.k * Math.PI) * q.cao * 0.75, tron(-8.4, 0, q.k)); CH.ve(x, DAN, a, b, (c * 1.25) / 100, { r: q.t * 5 }); }
      };
      return Z;
    }
  };
})();
