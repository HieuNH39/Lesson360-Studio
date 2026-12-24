/* Kéo co – chạm đúng lúc con trỏ vào vùng xanh để kéo; càng trúng giữa càng khoẻ. Kéo cờ qua vạch là thắng hiệp, hiệp sau đối thủ khoẻ hơn. */
(function () {
  const CH = L360.CHOI, u = L360.u, { kep, tron, duoi } = CH, V = L360.VE2;
  const DAT = { kinhbac: ["#7DA86F", "#E2B58E"], tet: ["#8E3A5E", "#EE9A72"], vutru: ["#35207E", "#7C68E6"], noel: ["#DCE8FC", "#A9C1F2"], fpt: ["#6CCB6E", "#F6C08E"], trungthu: ["#38707E", "#9C7AA8"], bien: ["#E9CF96", "#F9E8BE"], rung: ["#54AD5E", "#D9AC76"], aicap: ["#E8C284", "#F6DDAE"], neon: ["#24125E", "#43309C"] };
  CH.TRO.keoco = {
    dv: " lực kéo", diem: 1.7, hd: ["Chạm khi con trỏ vào vùng xanh để kéo", "Bấm chuột hoặc phím cách khi con trỏ vào vùng xanh"],
    san: { hat: 260 },
    async dung(W, K, o) {
      const th = DAT[o.th] ? o.th : "kinhbac", NV = L360.NV, bx = (o.ban || []).filter((x) => x.u !== o.uid && x.a), R0 = CH.xx("keo" + o.seed), lay = (i) => (bx.length ? bx[Math.floor(R0() * bx.length)].a : NV.rand());
      const [TR, ...N] = await Promise.all([CH.anh(`assets/arena/${th}-xa.webp`), CH.nhan(o.av, 1.9), CH.nhan(lay(0), 1.75), CH.nhan(lay(1), 1.75), CH.nhan(lay(2), 1.75), CH.nhan(lay(3), 1.75), CH.nhan(lay(4), 1.75)]);
      const goc = (o.luu || {}).t || 0, HU = CH.hud(W, o, { nhan: "Lực kéo", T0: 36, mang: 1 + (o.dung || 0), goc });
      let KK = 80, dang = 0, het = 0;
      W.onco = () => { KK = Math.min(W.h / 7.4, W.w / 9.4); };
      W.onco();
      const YD = () => W.h * (W.w < W.h ? 0.56 : 0.66);
      W.chieu = (x, y) => [W.w / 2 + x * KK, YD() - y * KK, KK];
      // vt: vị trí cờ (âm: về phía em); vz: vận tốc; hiep: số hiệp đã thắng
      const P = { s: 0, vt: 0, vz: 0, hiep: 0, giat: 0, dgiat: 0, chuoi: 0, tot: 0, nghi: 0, tt: 0 }, C = { x: 0, d: 1, v: 0.95, g: 0.5, r: 0.15, sang: 0, mau: 0 };
      const doiV = () => { C.g = 0.2 + Math.random() * 0.6; C.r = kep(0.17 - P.hiep * 0.012 - P.chuoi * 0.004, 0.09, 0.17); };
      doiV();
      const Z = {
        batdau() { CH.mao(W, CH.TRO.keoco.hd, () => (dang = 1)); },
        het(vi) { if (het) return; het = 1; dang = 2; const t = goc + P.s; setTimeout(() => Z.xong({ s: P.s, tong: t, luu: { t }, vuot: HU.vuot, loi: CH.loi[vi], dong: [["Hiệp thắng", P.hiep], ["Lần kéo hoàn hảo", P.tot]] }), 1000); }
      };
      const keo = () => {
        const d = Math.abs(C.x - C.g), [X] = [0];
        if (d < C.r * 0.36) { P.chuoi++; P.tot++; const s = 12 + Math.min(8, P.chuoi * 2); P.s += s; P.vz -= 2.5 + Math.min(1, P.chuoi * 0.16); P.giat = 1; C.mau = 1; CH.am("chuan", P.chuoi); CH.rung(25); CH.nay(W, P.chuoi > 1 ? `Chuẩn x${P.chuoi} +${s}` : `Chuẩn! +${s}`, -2.4, 3.1, "vang to"); W.rung = 0.12; W.H.ban({ x: -1.6, y: 0.1 }, 12, { mau: ["#FFFFFF", "#E9DCC0"], goc: 1.57, xoe: 2.6, toc: 3, co: 0.4, loai: "khoi", song: 0.5, no: 1, mo: 0.6 }); }
        else if (d < C.r) { P.chuoi = 0; P.s += 6; P.vz -= 1.5; P.giat = 0.7; C.mau = 2; CH.am("nhay"); CH.nay(W, "Tốt! +6", -2.4, 3.1, "xanh"); }
        else { P.chuoi = 0; P.vz += 0.9; P.dgiat = 0.7; C.mau = 3; CH.am("trung"); CH.nay(W, "Lệch nhịp", -2.4, 3.1, "do"); }
        C.sang = 1;
        doiV();
        const v = HU.hang(goc + P.s);
        if (v) CH.nay(W, `Vượt ${u.esc(v)}!`, 0, 3.9, "xanh to");
      };
      W._keo = { C, P, get dang() { return dang; } };
      W.buoc = (dt, t, dt0) => {
        const a = K.lay().some((e) => e.k === "xuong" || (e.phim && e.k === "len"));
        K.dx = 0;
        C.x += C.d * (C.v + P.hiep * 0.09) * dt; if (C.x > 1) (C.x = 1), (C.d = -1); if (C.x < 0) (C.x = 0), (C.d = 1);
        C.sang = duoi(C.sang, 0, 5, dt); P.giat = duoi(P.giat, 0, 4, dt); P.dgiat = duoi(P.dgiat, 0, 4, dt); P.nghi = Math.max(0, P.nghi - dt);
        if (dang === 1 && !P.nghi) {
          if (a) keo();
          // Đội bên kia kéo đều, thỉnh thoảng giật mạnh
          P.vz += (0.62 + P.hiep * 0.13 + (Math.sin(t * 1.7) > 0.86 ? 0.5 : 0)) * dt;
          P.vz *= Math.exp(-1.5 * dt); P.vt += P.vz * dt;
          if (P.vt < -1.5) { P.hiep++; P.s += 40; P.nghi = 1.6; P.kq = 1; CH.lon(W, `<small>Thắng hiệp ${P.hiep}</small>+40`, "vang", 1400); CH.am("thuong"); W.rung = 0.4; W.H.ban({ x: -1.6, y: 2.4 }, 50, { mau: ["#FF5A5F", "#FFD84A", "#4C97FF", "#33DDB9", "#FFFFFF"], toc: 8, co: 0.32, loai: "la", nang: -7, song: 1.3 }); HU.hang(goc + P.s); }
          else if (P.vt > 1.5) { P.nghi = 1.6; P.kq = -1; P.chuoi = 0; CH.am("nga"); W.rung = 0.5; CH.rung(80); CH.lon(W, "Thua hiệp này", "", 1300); if (HU.mat() <= 0) Z.het("nga"); }
          if (P.nghi) P.dat = 1;
        } else if (P.dat && P.nghi < 0.5) { P.vt = duoi(P.vt, 0, 9, dt); P.vz = 0; if (!P.nghi) (P.dat = 0), (P.vt = 0), (P.kq = 0), doiV(); }
        HU.so(goc + P.s);
        N.forEach((n, i) => { const em = i < 3; n.gio((em ? 1 : -1) * 0.3, 0); if (dang === 2 || P.nghi > 0.5) { const thang = dang === 2 ? HU.m > 0 : P.kq > 0; em === thang ? n.vuiMung(t + i * 0.13) : n.buon(t + i * 0.2); } else ngoi(n, em ? P.giat : P.dgiat, t + i * 0.4); n.buoc(t, dt); });
        if (dang === 1) { const h = HU.gio(dt0); h && Z.het(h); }
      };
      // Dáng kéo: hai tay đưa ra trước nắm dây, chân choãi, người ngả ra sau
      const D = Math.PI / 180, ngoi = (n, g, t) => { n.dung(t); [0, 1].forEach((k) => { const s = k ? -1 : 1; n.J["tay" + k].r = s * (58 + g * 10) * D; n.J["cang" + k].r = s * (16 - g * 30) * D; }); n.J.chan0.r = (14 + g * 12) * D; n.J.chan1.r = -(14 + g * 12) * D; n.J.nguoi.dy = g * 8; };
      W.ve = (x, t) => {
        const Y = YD(), ND = DAT[th];
        CH.troi(x, TR, W, Y - KK * 0.72, -P.vt * 0.06);
        x.fillStyle = ND[0]; x.fillRect(0, Y - KK * 0.74, W.w, W.h);
        x.fillStyle = V.toi(ND[1], 0.22); x.beginPath(); x.ellipse(W.w / 2, Y + KK * 0.32, KK * 5.4, KK * 0.86, 0, 0, 6.2832); x.fill();
        x.fillStyle = ND[1]; x.beginPath(); x.ellipse(W.w / 2, Y + KK * 0.22, KK * 5.4, KK * 0.84, 0, 0, 6.2832); x.fill();
        // Vạch giữa và hai vạch thắng
        [[0, "#FFFFFF"], [-1.5, "#2BB673"], [1.5, "#E5304F"]].forEach(([a, c], i) => { const X = W.w / 2 + a * KK; x.strokeStyle = c; x.lineWidth = KK * (i ? 0.07 : 0.1); x.lineCap = "round"; x.beginPath(); x.moveTo(X - KK * 0.1, Y - KK * 0.42); x.lineTo(X + KK * 0.12, Y + KK * 0.82); x.stroke(); });
        const y = Y - KK * 0.72, cho = [[-1.75, 0], [-2.75, 1], [-3.7, 2], [1.75, 3], [2.75, 4], [3.7, 5]];
        const day = (r, c, d) => { x.strokeStyle = c; x.lineWidth = r; x.lineCap = "round"; if (d) x.setLineDash(d); x.beginPath(); x.moveTo(W.w / 2 + (P.vt - 4.5) * KK, y + KK * 0.05); x.lineTo(W.w / 2 + (P.vt + 4.5) * KK, y + KK * 0.05); x.stroke(); x.setLineDash([]); };
        [2, 5, 1, 4, 0, 3].forEach((i) => { const [a, k] = cho[i], em = k < 3, g = em ? P.giat : P.dgiat, X = W.w / 2 + (a + P.vt) * KK; CH.bong(x, X, Y + KK * 0.02, KK * 0.44, KK * 0.1, 0.28); N[k].ve(x, X - (em ? 1 : -1) * g * KK * 0.12, Y, KK, { r: P.nghi > 0.5 || dang === 2 ? 0 : (em ? -1 : 1) * (0.17 + g * 0.16) }); });
        day(KK * 0.17, "#8A5A2E"); day(KK * 0.12, "#D9A25A"); day(KK * 0.12, "#B97F3E", [2, KK * 0.2]);
        const X = W.w / 2 + P.vt * KK, f = (l, c) => { x.fillStyle = c; x.beginPath(); l.forEach(([a, b], i) => x[i ? "lineTo" : "moveTo"](X + a * KK, y + b * KK)); x.fill(); };
        f([[-0.2, 0], [0.2, 0], [0.2, 0.66], [0, 0.52], [-0.2, 0.66]], "#E5304F"); f([[0, 0], [0.2, 0], [0.2, 0.66], [0, 0.52]], "#B51F3E");
        /* Thanh nhịp */
        const bw = Math.min(W.w * 0.86, 620), bh = Math.max(34, Math.min(54, W.h * 0.066)), bX = (W.w - bw) / 2, bY = W.h - bh - Math.max(34, W.h * 0.075), g = C.g * bw, r = C.r * bw;
        x.fillStyle = "rgba(22,9,62,.88)"; x.beginPath(); x.roundRect(bX - 9, bY - 9, bw + 18, bh + 18, bh * 0.6); x.fill();
        x.save(); x.beginPath(); x.roundRect(bX, bY, bw, bh, bh * 0.45); x.clip();
        x.fillStyle = "#5B4699"; x.fillRect(bX, bY, bw, bh);
        x.fillStyle = "#2BB673"; x.fillRect(bX + g - r, bY, r * 2, bh); x.fillStyle = "#FFD84A"; x.fillRect(bX + g - r * 0.36, bY, r * 0.72, bh);
        if (C.sang > 0.03) { x.fillStyle = ["", "255,240,170", "170,255,200", "255,90,110"][C.mau] ? `rgba(${["", "255,240,170", "170,255,200", "255,90,110"][C.mau]},${C.sang * 0.7})` : "transparent"; x.fillRect(bX, bY, bw, bh); }
        x.restore();
        const cx = bX + C.x * bw; x.fillStyle = "#FFFFFF"; x.beginPath(); x.roundRect(cx - 5, bY - 13, 10, bh + 26, 5); x.fill(); x.fillStyle = "#1F0F55"; x.beginPath(); x.roundRect(cx - 1.5, bY - 7, 3, bh + 14, 2); x.fill();
      };
      return Z;
    }
  };
})();
