/* Xây thành – thả từng tầng thành cho khớp với tầng dưới: lệch bao nhiêu mất bấy nhiêu, khớp liên tiếp thì tầng rộng trở lại. */
(function () {
  const CH = L360.CHOI, u = L360.u, { kep, tron, duoi } = CH, V = L360.VE2;
  const MAU = ["#E5304F", "#F2A32E", "#2BB673", "#3B82F6", "#8B5CF6", "#14A08E"], DAT = { kinhbac: "#7DA86F", tet: "#8E3A5E", vutru: "#35207E", noel: "#DCE8FC", fpt: "#6CCB6E", trungthu: "#38707E", bien: "#E9CF96", rung: "#54AD5E", aicap: "#E8C284", neon: "#24125E" };
  const H0 = 0.92, DAY = 4.2; // cao một tầng, bề rộng tầng đầu
  CH.TRO.xay = {
    dv: " tầng", diem: 34, hd: ["Chạm để thả tầng thành cho khớp", "Bấm chuột hoặc phím cách để thả tầng thành cho khớp"],
    san: { hat: 260 },
    async dung(W, K, o) {
      const th = DAT[o.th] ? o.th : "kinhbac";
      const [nv, TR, M0, M1, CO] = await Promise.all([CH.nhan(o.av, 1.5, { ne: "vui" }), CH.anh(`assets/arena/${th}-xa.webp`), CH.hinh("may", [0]), CH.hinh("may", [1]), CH.hinh("co")]);
      const goc = (o.luu || {}).t || 0, HU = CH.hud(W, o, { nhan: "Thành cao", dv: " tầng", T0: 40, mang: 1 + (o.dung || 0), goc });
      // Màu ở mép trên của tranh nền, để phần trời phía trên nối liền khi thành lên cao
      const TROI = (() => { try { const c = document.createElement("canvas"), y = c.getContext("2d"); c.width = c.height = 1; y.drawImage(TR, 0, 0, TR.width, 3, 0, 0, 1, 1); return [].slice.call(y.getImageData(0, 0, 1, 1).data, 0, 3).join(","); } catch (e) { return "95,168,240"; } })();
      let KK = 80, cy = 2.4, dang = 0, het = 0, tt = 0;
      W.onco = () => { KK = Math.min(W.h / (W.w > W.h ? 10.7 : 9.4), W.w / 6.6); };
      W.onco();
      W.chieu = (x, y) => [W.w / 2 + x * KK, W.h * 0.84 - (y - cy + 2.4) * KK, KK];
      const T = [{ x: 0, w: DAY, m: 0 }], rac = [], P = { chuoi: 0, tot: 0 };
      let D = null; // tầng đang treo
      const moi = () => { const n = T.length, tr = T[n - 1]; D = { w: tr.w, m: n % MAU.length, pha: n % 2 ? -1.57 : 1.57, v: 1.5 + Math.min(1.9, n * 0.075), y: n * H0 + 2.7, roi: 0, vy: 0, x: 0 }; };
      moi();
      const dinh = () => T.length * H0;
      const Z = {
        batdau() { CH.mao(W, CH.TRO.xay.hd, () => (dang = 1), 0); },
        het(vi) { if (het) return; het = 1; dang = 2; const s = T.length - 1; setTimeout(() => Z.xong({ s, tong: goc + s, luu: { t: goc + s }, vuot: HU.vuot, loi: CH.loi[vi], dong: [["Tầng khớp hoàn hảo", P.tot], ["Tổng số tầng", goc + s]] }), 900); }
      };
      const dap = () => {
        const tr = T[T.length - 1], n = T.length, lech = D.x - tr.x, ov = tr.w - Math.abs(lech), y = n * H0;
        if (ov <= 0.12) { // trượt hẳn
          rac.push({ x: D.x, y, w: D.w, m: D.m, vx: Math.sign(lech) * 1.6, vy: 0, r: 0, vr: Math.sign(lech) * 2.4 });
          P.chuoi = 0; W.rung = 0.5; CH.am("nga"); CH.rung(80); CH.nay(W, "Trượt mất rồi!", D.x, y + 1.6, "do");
          if (HU.mat() <= 0) return (D = null), Z.het("nga");
          return moi();
        }
        nv.nen(-7);
        if (Math.abs(lech) < 0.13) {
          P.chuoi++; P.tot++; D.x = tr.x;
          let w = tr.w, rg = 0; if (P.chuoi % 3 === 0 && w < DAY) (w = Math.min(DAY, w + 0.5)), (rg = 1);
          T.push({ x: tr.x, w, m: D.m }); tt = 1;
          CH.am("chuan", P.chuoi); CH.rung(20);
          CH.nay(W, (P.chuoi > 1 ? `Khớp ${P.chuoi} lần!` : "Khớp!") + (rg ? "<small>Tầng rộng thêm</small>" : ""), tr.x + (tr.x > 0 ? -1 : 1) * (tr.w / 2 + 1.1), y + 0.5, "xanh to");
          W.H.ban({ x: tr.x, y: y + 0.05 }, 20, { mau: ["#FFD84A", "#FFFFFF", MAU[D.m]], rong: w, goc: 1.57, xoe: 2.6, toc: 4.6, co: 0.3, loai: "sao", song: 0.6 });
        } else {
          P.chuoi = 0;
          const x = (Math.max(D.x - D.w / 2, tr.x - tr.w / 2) + Math.min(D.x + D.w / 2, tr.x + tr.w / 2)) / 2, d = Math.sign(lech), w2 = D.w - ov;
          T.push({ x, w: ov, m: D.m });
          rac.push({ x: x + d * (ov / 2 + w2 / 2), y, w: w2, m: D.m, vx: d * 1.4, vy: 0.6, r: 0, vr: d * 3 });
          CH.am("trung"); W.rung = Math.max(W.rung, 0.14);
          W.H.ban({ x: x + (d * ov) / 2, y: y + 0.2 }, 10, { mau: ["#FFFFFF", "#E9DCC0"], goc: 1.57, xoe: 2.6, toc: 3, co: 0.36, loai: "khoi", song: 0.5, no: 1, mo: 0.7 });
        }
        const v = HU.hang(goc + T.length - 1, " tầng");
        if (v) CH.nay(W, `Vượt ${u.esc(v)}!`, 0, y + 3, "xanh to");
        if ((T.length - 1) % 10 === 0) { CH.lon(W, `${T.length - 1} tầng!`, "vang", 1200); CH.am("thuong"); }
        moi();
      };
      W._xay = { get D() { return D; }, T, get dang() { return dang; } };
      W.buoc = (dt, t, dt0) => {
        const a = K.lay().some((e) => e.k === "xuong" || (e.phim && (e.k === "len" || e.k === "xuongduoi")));
        K.dx = 0;
        if (D) {
          if (!D.roi) { D.pha += dt * D.v; D.x = T[T.length - 1].x * 0.4 + Math.sin(D.pha) * Math.min(2.7, W.w / KK / 2 - D.w * 0.35); if (a && dang === 1) (D.roi = 1), CH.am("tich"); }
          else { D.vy -= 34 * dt; D.y += D.vy * dt; if (D.y <= T.length * H0) (D.y = T.length * H0), dap(); }
        }
        for (const r of rac) { r.vy -= 20 * dt; r.x += r.vx * dt; r.y += r.vy * dt; r.r += r.vr * dt; }
        while (rac.length && rac[0].y < cy - 9) rac.shift();
        cy = duoi(cy, Math.max(2.4, dinh() + 0.2), 4, dt);
        tt = duoi(tt, 0, 5, dt);
        dang === 2 ? (HU.m > 0 ? nv.vuiMung(t) : nv.buon(t)) : nv.dung(t);
        nv.buoc(t, dt);
        HU.so(goc + T.length - 1);
        if (dang === 1) { const h = HU.gio(dt0); h && Z.het(h); }
      };
      /* --- Vẽ một tầng --- */
      const tang = (x, X, Y, w, m, sg = 0) => {
        const k = KK, W2 = w * k, h = H0 * k, c = MAU[m], a = X - W2 / 2, b = Y - h, r = k * 0.05;
        x.fillStyle = "#FBE9CB"; x.beginPath(); x.roundRect(a + k * 0.07, b + h * 0.16, W2 - k * 0.14, h * 0.84, r); x.fill();
        x.fillStyle = "rgba(120,70,30,.2)"; x.fillRect(a + W2 * 0.78, b + h * 0.24, W2 * 0.22 - k * 0.07, h * 0.76);
        const n = Math.max(1, Math.round(w / 0.86)), kc = (W2 - k * 0.14) / n, cw = Math.min(k * 0.3, kc * 0.5);
        for (let i = 0; i < n; i++) { const cx = a + k * 0.07 + kc * (i + 0.5); x.fillStyle = V.toi(c, 0.4); x.beginPath(); x.roundRect(cx - cw / 2, b + h * 0.36, cw, h * 0.46, [cw / 2, cw / 2, 2, 2]); x.fill(); x.fillStyle = "#FFE3A0"; x.beginPath(); x.roundRect(cx - cw * 0.32, b + h * 0.44, cw * 0.64, h * 0.32, [cw * 0.32, cw * 0.32, 1, 1]); x.fill(); x.fillStyle = V.toi(c, 0.4); x.fillRect(cx - k * 0.012, b + h * 0.44, k * 0.024, h * 0.32); }
        x.fillStyle = V.toi(c, 0.26); x.beginPath(); x.roundRect(a, b + h * 0.05, W2, h * 0.24, r * 1.6); x.fill();
        x.fillStyle = c; x.beginPath(); x.roundRect(a, b - h * 0.02, W2, h * 0.22, r * 1.6); x.fill();
        if (sg > 0.02) { x.fillStyle = `rgba(255,255,255,${sg * 0.75})`; x.beginPath(); x.roundRect(a, b - h * 0.02, W2, h * 1.02, r); x.fill(); }
      };
      W.ve = (x, t) => {
        const dat = W.chieu(0, 0)[1], xa = kep((cy - 2.4) / 60, 0, 1);
        // Trời đổi dần sang đêm khi thành lên cao; tranh nền trôi xuống chậm hơn thành
        const g = x.createLinearGradient(0, 0, 0, W.h); g.addColorStop(0, V.mix("#5FA8F0", "#16124A", xa)); g.addColorStop(1, V.mix("#CDE9FF", "#5B3FA6", xa)); x.fillStyle = g; x.fillRect(0, 0, W.w, W.h);
        const Y0 = W.h * 0.84 - KK * 0.1 + (cy - 2.4) * KK * 0.3, kt = Math.max((W.w * 1.05) / TR.width, (W.h * 0.86) / TR.height);
        if (Y0 < W.h) { x.fillStyle = V.toi(DAT[th], 0.1); x.fillRect(0, Y0 - 1, W.w, W.h); }
        const yT = Y0 - TR.height * kt, mT = kep(1.4 - (cy - 2.4) / 16, 0, 1);
        if (yT < W.h && mT > 0) {
          x.globalAlpha = mT;
          if (yT > 0) { const g2 = x.createLinearGradient(0, yT, 0, yT - W.h); g2.addColorStop(0, `rgb(${TROI})`); g2.addColorStop(1, `rgba(${TROI},0)`); x.fillStyle = g2; x.fillRect(0, 0, W.w, yT + 1); }
          x.drawImage(TR, (W.w - TR.width * kt) / 2, yT, TR.width * kt, TR.height * kt); x.globalAlpha = 1;
        }
        for (let i = 0; i < 7; i++) { const H = W.h * 1.5, y = ((((i * 0.37 * H + (cy - 2.4) * KK * (0.35 + (i % 3) * 0.12)) % H) + H) % H) - W.h * 0.25, X = ((((i * 0.29 + t * 0.006 * (i % 2 ? 1 : -1)) % 1.4) + 1.4) % 1.4) - 0.2; if (cy > 5 || y < W.h * 0.4) CH.ve(x, i % 2 ? M1 : M0, X * W.w, y, (KK / 100) * (0.5 + (i % 3) * 0.22), { mo: 0.55 }); }
        if (dat < W.h + 10) { x.fillStyle = DAT[th]; x.fillRect(0, dat - KK * 0.12, W.w, W.h); x.fillStyle = V.toi(DAT[th], 0.16); x.beginPath(); x.ellipse(W.w / 2, dat + KK * 0.18, KK * 3.6, KK * 0.42, 0, 0, 6.2832); x.fill(); }
        const lo = Math.max(0, Math.floor((cy - 6) / H0));
        for (let i = lo; i < T.length; i++) { const b = T[i], [X, Y] = W.chieu(b.x, i * H0); tang(x, X, Y, b.w, b.m, i === T.length - 1 ? tt : 0); if (i && i % 10 === 0) { CH.ve(x, CO, X + (b.w / 2 + 0.12) * KK, Y, KK / 150); } }
        for (const r of rac) { const [X, Y] = W.chieu(r.x, r.y); x.save(); x.translate(X, Y - (H0 * KK) / 2); x.rotate(r.r); tang(x, 0, (H0 * KK) / 2, r.w, r.m); x.restore(); }
        if (D) {
          const [X, Y] = W.chieu(D.x, D.y), tr = T[T.length - 1], [a, b] = W.chieu(tr.x, dinh());
          // Vạch dóng xuống tầng dưới giúp canh; dây cẩu
          if (!D.roi) { x.strokeStyle = "rgba(255,255,255,.5)"; x.lineWidth = 2.5; x.setLineDash([7, 9]); x.beginPath(); [-1, 1].forEach((s) => { x.moveTo(X + (s * D.w * KK) / 2, Y); x.lineTo(X + (s * D.w * KK) / 2, b); }); x.stroke(); x.setLineDash([]); x.strokeStyle = "#3A2B6E"; x.lineWidth = KK * 0.055; x.beginPath(); x.moveTo(X - D.w * KK * 0.36, Y - H0 * KK); x.lineTo(X, Y - H0 * KK - KK * 1.75); x.lineTo(X + D.w * KK * 0.36, Y - H0 * KK); x.moveTo(X, Y - H0 * KK - KK * 1.75); x.lineTo(X, -20); x.stroke(); x.fillStyle = "#FFC93C"; x.beginPath(); x.arc(X, Y - H0 * KK - KK * 1.75, KK * 0.13, 0, 6.2832); x.fill(); }
          tang(x, X, Y, D.w, D.m);
          nv.ve(x, X, Y - H0 * KK, KK);
        } else { const tr = T[T.length - 1], [X, Y] = W.chieu(tr.x, dinh()); nv.ve(x, X, Y, KK); }
      };
      return Z;
    }
  };
})();
