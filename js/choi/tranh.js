/* Mảnh ghép – đổi chỗ các mảnh để ghép lại bức tranh. Ghép xong một bức thì sang bức nhiều mảnh hơn. Dùng cảnh có sẵn, không lộ bức tranh bí ẩn trên màn chiếu. */
(function () {
  const CH = L360.CHOI, u = L360.u, { kep, tron, duoi, muot } = CH;
  const CANH = ["kinhbac", "bien", "tet", "rung", "aicap", "trungthu", "fpt", "noel", "neon", "vutru"], COT = [[3, 2], [3, 3], [4, 3], [4, 4], [5, 4], [5, 5]];
  CH.TRO.tranh = {
    dv: " mảnh", diem: 26, hd: ["Kéo mảnh này sang chỗ mảnh kia để đổi chỗ", "Kéo thả hoặc bấm hai mảnh để đổi chỗ"],
    san: { hat: 260 },
    async dung(W, K, o) {
      const Rr = CH.xx("tranh" + o.seed), thu = CANH.slice().sort(() => Rr() - 0.5), nv = await CH.nhan(o.av, 1.5), goc = (o.luu || {}).t || 0;
      const HU = CH.hud(W, o, { nhan: "Đã ghép", dv: " mảnh", T0: 50, mang: 1 + (o.dung || 0), tim: "sang", goc });
      K.vuot = false;
      let dang = 0, het = 0, IM = null, IT = null, bc = 0;
      const P = { s: 0, buc: 0, chuoi: 0, vui: 0 }, B = { c: 3, r: 2, m: [], x: 0, y: 0, w: 1, h: 1, xong: 0 }; // m[ô] = { k: mảnh đúng của ô nào, x, y (đang trượt), khoa }
      const nen = CH.anh(`assets/arena/${CANH.includes(o.th) ? o.th : "kinhbac"}.webp`).then((i) => (IT = i));
      const xep = async () => {
        const [c, r] = COT[Math.min(P.buc, COT.length - 1)], im = await CH.anh(`assets/arena/${thu[P.buc % thu.length]}.webp`), n = c * r, l = Array.from({ length: n }, (_, i) => i);
        for (let i = n - 1; i > 0; i--) { const j = Math.floor(Rr() * i); [l[i], l[j]] = [l[j], l[i]]; } // không mảnh nào ở đúng chỗ
        CH.anh(`assets/arena/${thu[(P.buc + 1) % thu.length]}.webp`).catch(() => {});
        IM = im; Object.assign(B, { c, r, xong: 0, m: l.map((k) => ({ k, dx: 0, dy: 0, khoa: 0, loe: 0 })) }); co(); bc = 1;
      };
      const co = (W.onco = () => { const doc = W.w < W.h, tw = doc ? W.w * 0.93 : W.w * 0.62, th = W.h * (doc ? 0.5 : 0.66), tl = 16 / 10; B.w = Math.min(tw, th * tl); B.h = B.w / tl; B.x = doc ? (W.w - B.w) / 2 : W.w * 0.58 - B.w / 2; B.y = doc ? W.h * 0.2 : W.h * 0.2; });
      co();
      await Promise.all([nen, xep()]);
      W.chieu = (x, y) => [x, W.h - y, 100]; // hạt dùng toạ độ màn hình, y hướng lên
      const oTai = (X, Y) => { const i = Math.floor(((X - B.x) / B.w) * B.c), j = Math.floor(((Y - B.y) / B.h) * B.r); return i < 0 || j < 0 || i >= B.c || j >= B.r ? -1 : j * B.c + i; };
      const oXY = (i) => [B.x + ((i % B.c) * B.w) / B.c, B.y + (Math.floor(i / B.c) * B.h) / B.r];
      let chon = -1, keo = null;
      const ban = (X, Y, n, q) => W.H.ban({ x: X, y: W.h - Y }, n, Object.assign({ toc: 260, co: 0.2, loai: "sao", song: 0.6, nang: -420, can: 1.6 }, q));
      const khoa = (i, goiy) => {
        const m = B.m[i]; if (m.khoa || m.k !== i) return 0;
        m.khoa = 1; m.loe = 1; P.s++; P.chuoi++;
        const [X, Y] = oXY(i); ban(X + B.w / B.c / 2, Y + B.h / B.r / 2, 12, { mau: ["#FFD84A", "#FFFFFF"], rong: B.w / B.c });
        const v = HU.hang(goc + P.s); if (v) CH.nay(W, `Vượt ${u.esc(v)}!`, W.w / 2, W.h * 0.86, "xanh to");
        return 1;
      };
      const doi = (a, b, goiy) => {
        if (a === b || a < 0 || b < 0 || B.m[a].khoa || B.m[b].khoa) return;
        const [xa, ya] = oXY(a), [xb, yb] = oXY(b), A = B.m[a], C = B.m[b];
        [B.m[a], B.m[b]] = [C, A];
        C.dx += xb - xa; C.dy += yb - ya; A.dx += xa - xb; A.dy += ya - yb;
        const n = khoa(a) + khoa(b);
        if (n) CH.am("chuan", Math.min(8, P.chuoi)), CH.rung(15); else (P.chuoi = 0), CH.am("nhay");
        if (B.m.every((m) => m.khoa)) {
          B.xong = 1; P.buc++; P.vui = 1.6; P.s += 2; HU.them(6);
          CH.am("thuong"); CH.lon(W, `<small>Ghép xong bức ${P.buc}</small>+2 mảnh, +6 giây`, "vang", 1400);
          ban(W.w / 2, W.h * 0.4, 70, { mau: ["#FF5A5F", "#FFD84A", "#4C97FF", "#33DDB9", "#FFFFFF"], toc: 560, co: 0.26, loai: "la", song: 1.4, rong: B.w * 0.8 });
          setTimeout(() => dang === 1 && xep(), 1300);
        }
      };
      // Mỗi câu đúng cho một gợi ý: bấm bóng đèn thì một mảnh tự về đúng chỗ
      const nutG = u.html(`<button type="button" class="ch-goi">Gợi ý</button>`);
      W.lop.append(nutG);
      nutG.onclick = () => { if (dang !== 1 || B.xong || HU.m <= 0) return; const i = B.m.findIndex((m) => !m.khoa); if (i < 0) return; HU.m--; HU.tim(); chon = -1; keo = null; doi(B.m.findIndex((m) => m.k === i), i, 1); nutG.disabled = HU.m <= 0; };
      const Z = {
        batdau() { CH.mao(W, CH.TRO.tranh.hd, () => (dang = 1), 0); },
        het(vi) { if (het) return; het = 1; dang = 2; const t = goc + P.s; setTimeout(() => Z.xong({ s: P.s, tong: t, luu: { t }, vuot: HU.vuot, loi: CH.loi[vi], dong: [["Bức đã xong", P.buc], ["Tổng số mảnh", t]] }), 700); }
      };
      W._tranh = { B, oXY, doi, get dang() { return dang; } };
      W.buoc = (dt, t, dt0) => {
        for (const e of K.lay()) {
          if (dang !== 1 || B.xong) continue;
          if (e.k === "xuong") { const i = oTai(e.x, e.y); if (i >= 0 && !B.m[i].khoa) { const [X, Y] = oXY(i); keo = { i, x0: e.x, y0: e.y, dx: 0, dy: 0 }; CH.am("tich"); } }
          if (e.k === "tha" && keo) {
            const i = keo.i, j = oTai(e.x, e.y), di = Math.hypot(e.x - keo.x0, e.y - keo.y0);
            B.m[i].dx = keo.dx; B.m[i].dy = keo.dy; keo = null;
            if (di < 14) { if (chon >= 0 && chon !== i) { const c = chon; chon = -1; doi(c, i); } else chon = chon === i ? -1 : i; }
            else (chon = -1), j >= 0 && doi(i, j);
          }
        }
        K.dx = 0;
        if (keo && K.cham) (keo.dx = K.x - keo.x0), (keo.dy = K.y - keo.y0);
        for (const m of B.m) { m.dx = duoi(m.dx, 0, 14, dt); m.dy = duoi(m.dy, 0, 14, dt); m.loe = duoi(m.loe, 0, 3.4, dt); }
        bc = duoi(bc, 0, 5, dt); P.vui = Math.max(0, P.vui - dt);
        P.vui || dang === 2 ? nv.vuiMung(t) : nv.dung(t); nv.buoc(t, dt);
        HU.so(goc + P.s);
        if (dang === 1) { const h = HU.gio(B.xong ? 0 : dt0); h && Z.het(h); }
      };
      const veM = (x, i, X, Y, k = 1) => { const m = B.m[i], w = B.w / B.c, h = B.h / B.r, tl = IM.width / IM.height, sh = Math.min(IM.height, IM.width / (B.w / B.h)), sw = sh * (B.w / B.h), sx = (IM.width - sw) / 2, sy = (IM.height - sh) / 2, a = m.k % B.c, b = Math.floor(m.k / B.c), g = m.khoa ? 0 : 3, r = m.khoa ? 0 : Math.min(w, h) * 0.09; x.save(); x.translate(X + w / 2, Y + h / 2); if (k !== 1) x.scale(k, k); x.beginPath(); x.roundRect(-w / 2 + g, -h / 2 + g, w - g * 2, h - g * 2, r); x.save(); x.clip(); x.drawImage(IM, sx + (a * sw) / B.c, sy + (b * sh) / B.r, sw / B.c, sh / B.r, -w / 2, -h / 2, w + 0.6, h + 0.6); if (m.loe > 0.02) { x.fillStyle = `rgba(255,255,255,${m.loe * 0.8})`; x.fillRect(-w / 2, -h / 2, w, h); } x.restore(); if (!m.khoa) { x.lineWidth = i === chon ? 5 : 2.5; x.strokeStyle = i === chon ? "#FFD84A" : "rgba(255,255,255,.85)"; x.stroke(); } x.restore(); };
      W.ve = (x, t) => {
        const g = x.createLinearGradient(0, 0, 0, W.h); g.addColorStop(0, "#3B1F92"); g.addColorStop(1, "#7A4FE8"); x.fillStyle = g; x.fillRect(0, 0, W.w, W.h);
        x.fillStyle = "rgba(255,255,255,.05)"; for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283 + t * 0.03, b = a + 0.35, cx = B.x + B.w / 2, cy = B.y + B.h / 2, R = W.w + W.h; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); x.lineTo(cx + Math.cos(b) * R, cy + Math.sin(b) * R); x.fill(); }
        const p = Math.max(9, B.w * 0.018), s = 1 - bc * 0.12;
        x.save(); x.translate(B.x + B.w / 2, B.y + B.h / 2); x.scale(s, s); x.globalAlpha = 1 - bc * 0.8; x.translate(-B.x - B.w / 2, -B.y - B.h / 2);
        x.fillStyle = "rgba(20,8,60,.36)"; x.beginPath(); x.roundRect(B.x - p, B.y - p + p * 1.1, B.w + p * 2, B.h + p * 2, p * 1.6); x.fill();
        x.fillStyle = "#FFF4DC"; x.beginPath(); x.roundRect(B.x - p, B.y - p, B.w + p * 2, B.h + p * 2, p * 1.6); x.fill(); x.fillStyle = "#4A2BA8"; x.fillRect(B.x, B.y, B.w, B.h);
        for (let i = 0; i < B.m.length; i++) if (B.m[i].khoa) { const [X, Y] = oXY(i); veM(x, i, X, Y); }
        for (let i = 0; i < B.m.length; i++) if (!B.m[i].khoa && !(keo && keo.i === i)) { const [X, Y] = oXY(i); veM(x, i, X + B.m[i].dx, Y + B.m[i].dy, i === chon ? 0.93 : 1); }
        if (keo) { const [X, Y] = oXY(keo.i), j = oTai(K.x, K.y); if (j >= 0 && j !== keo.i && !B.m[j].khoa) { const [a, b] = oXY(j); x.strokeStyle = "#FFD84A"; x.lineWidth = 6; x.beginPath(); x.roundRect(a + 4, b + 4, B.w / B.c - 8, B.h / B.r - 8, 10); x.stroke(); } x.save(); x.shadowColor = "rgba(20,8,60,.5)"; x.shadowBlur = 24; x.shadowOffsetY = 14; veM(x, keo.i, X + keo.dx, Y + keo.dy, 1.06); x.restore(); }
        x.restore();
        const doc = W.w < W.h, h = doc ? W.h * 0.2 : W.h * 0.42, X = doc ? W.w * 0.24 : Math.max(W.w * 0.13, h * 0.3), Y = W.h * (doc ? 0.945 : 0.9);
        CH.bong(x, X, Y, h * 0.26, h * 0.055, 0.32); nv.ve(x, X, Y, h / 1.5);
      };
      return Z;
    }
  };
})();
