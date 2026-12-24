/* Chiếm đất – chạy ra ngoài vẽ một vòng rồi về đất mình là chiếm hết phần bên trong. Đừng để ai cắt ngang đường em đang vẽ. */
(function () {
  const CH = L360.CHOI, u = L360.u, { kep, tron, duoi } = CH, V = L360.VE2;
  const N = 26, M = 18, HG = { trai: [-1, 0], phai: [1, 0], len: [0, -1], xuongduoi: [0, 1] };
  const MAU = ["#F43F5E", "#F59E0B", "#22C55E", "#3B82F6", "#8B5CF6", "#EC4899"], TEN = ["Đỏ", "Vàng", "Xanh lá", "Xanh dương", "Tím", "Hồng"]; // cùng màu sáu đội của A.TEAMS
  const NEN = { kinhbac: ["#CFE3B4", "#C3DAA6", "#5E8A56"], tet: ["#F6CDB8", "#EFC0A9", "#8E3A5E"], vutru: ["#B9AEF2", "#ADA1EC", "#241660"], noel: ["#EEF5FF", "#E0EBFB", "#6C8ED0"], fpt: ["#D6F0C6", "#CAE9B8", "#3F9A55"], trungthu: ["#BFD6D8", "#B2CBCE", "#2F5F70"], bien: ["#FBEFCB", "#F4E4B6", "#2E95C9"], rung: ["#CDEBB4", "#C0E2A5", "#2F7F66"], aicap: ["#FBE6BE", "#F4DAAA", "#B67B42"], neon: ["#8E7BE0", "#8270D8", "#1C0F4E"] };
  CH.TRO.dat = {
    dv: " ô", diem: 2.1, hd: ["Vuốt để đổi hướng, vẽ một vòng khép kín để chiếm đất", "Phím mũi tên để đổi hướng, vẽ một vòng khép kín để chiếm đất"],
    san: { hat: 260 },
    async dung(W, K, o) {
      const th = NEN[o.th] ? o.th : "kinhbac", DN = NEN[th], NV = L360.NV, bx = (o.ban || []).filter((x) => x.u !== o.uid && x.a).slice(0, 3), Rr = CH.xx("dat" + o.seed);
      const doi = Number.isFinite(Number(o.doi)) && o.doi != null ? Number(o.doi) % 6 : 3, mau = [MAU[doi], ...MAU.filter((_, i) => i !== doi).slice(0, 3)];
      const NN = await Promise.all([o.av, ...[0, 1, 2].map((i) => (bx[i] ? bx[i].a : NV.rand()))].map((a) => CH.nhan(a, 1)));
      const ten = ["Em", ...[0, 1, 2].map((i) => (bx[i] ? bx[i].n : "Robot " + TEN[MAU.indexOf(mau[i + 1])]))];
      const goc = (o.luu || {}).t || 0, HU = CH.hud(W, o, { nhan: "Đất của em", dv: " ô", T0: 45, mang: 1 + (o.dung || 0), goc });
      K.lap = 1; // vuốt liên tục không cần nhấc tay
      const C = new Int8Array(N * M).fill(-1), VT = new Int8Array(N * M).fill(-1), LO = new Float32Array(N * M); // chủ ô, vệt đang vẽ, độ loé khi vừa chiếm
      const at = (x, y) => y * N + x, trong = (x, y) => x >= 0 && y >= 0 && x < N && y < M;
      let KK = 30, OX = 0, OY = 0, dang = 0, het = 0, dinh = 0;
      W.onco = () => { const doc = W.w < W.h; KK = doc ? Math.min(W.w / 13.5, W.h / 21) : Math.min((W.w - 40) / N, (W.h * 0.8) / M); };
      W.onco();
      const G = [[5, 4], [20, 13], [20, 4], [5, 13]].map(([x, y], i) => ({ i, x, y, hx: x, hy: y, h: [i % 2 ? -1 : 1, 0], q: [i % 2 ? -1 : 1, 0], t: 0, v: i ? 5.6 : 6.6, vet: [], cho: 0, an: 0, dich: null, pha: i }));
      // Em xuất phát ở góc ngẫu nhiên theo mã phòng để cả lớp cùng một thế trận
      const datDau = (g) => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (trong(g.x + a, g.y + b)) C[at(g.x + a, g.y + b)] = g.i; };
      G.forEach(datDau);
      const dem = (i) => { let n = 0; for (const c of C) if (c === i) n++; return n; };
      const xoaVet = (g) => { for (const k of g.vet) if (VT[k] === g.i) VT[k] = -1; g.vet = []; };
      const chet = (g, ai) => {
        xoaVet(g);
        const [X, Y] = [g.x, g.y];
        W.H.ban({ x: X, y: -Y }, 22, { mau: [mau[g.i], "#FFFFFF"], toc: 6, co: 0.4, loai: "sao", song: 0.6 });
        if (!g.i) { CH.am("no"); CH.rung(80); W.rung = 0.45; CH.nay(W, ai > 0 ? `${u.esc(ten[ai])} cắt đường em!` : "Ối, chạm vệt của mình!", X, -Y + 1.4, "do"); if (HU.mat() <= 0) return Z.het("nga"); }
        else if (ai === 0) { P.cat++; CH.am("chuan", 4); CH.nay(W, `Cắt đường ${u.esc(ten[g.i])}! +15`, X, -Y + 1.4, "vang to"); P.th += 15; }
        // Về lại đất của mình; mất sạch đất thì được cấp lại một mảnh nhỏ
        const l = []; for (let k = 0; k < C.length; k++) if (C[k] === g.i) l.push(k);
        const k = l.length ? l[Math.floor(l.length / 2)] : at(2 + Math.floor(Math.random() * (N - 4)), 2 + Math.floor(Math.random() * (M - 4)));
        g.x = g.hx = k % N; g.y = g.hy = Math.floor(k / N); if (!l.length) datDau(g);
        g.cho = g.i ? 1.4 : 0.9; g.an = 1.4; g.dich = null; g.t = 0;
      };
      const P = { s: 0, cat: 0, th: 0, lon: 0 };
      // Khép vòng: vệt thành đất, rồi loang từ mép bản đồ, ô nào không loang tới là nằm trong vòng
      const khep = (g) => {
        const cu = dem(g.i);
        for (const k of g.vet) { VT[k] = -1; C[k] = g.i; LO[k] = 1; }
        g.vet = [];
        const S = new Uint8Array(N * M), q = [];
        const day = (x, y) => { if (trong(x, y) && !S[at(x, y)] && C[at(x, y)] !== g.i) (S[at(x, y)] = 1), q.push(x, y); };
        for (let x = 0; x < N; x++) day(x, 0), day(x, M - 1);
        for (let y = 0; y < M; y++) day(0, y), day(N - 1, y);
        while (q.length) { const y = q.pop(), x = q.pop(); day(x + 1, y); day(x - 1, y); day(x, y + 1); day(x, y - 1); }
        for (let k = 0; k < C.length; k++) if (!S[k] && C[k] !== g.i) (C[k] = g.i), (LO[k] = 1);
        const n = dem(g.i) - cu;
        if (!g.i && n > 0) { P.lon = Math.max(P.lon, n); CH.am(n > 14 ? "thuong" : "chuan", Math.min(8, Math.floor(n / 3))); CH.rung(20); CH.nay(W, `+${n} ô`, g.x, -g.y + 1.4, n > 14 ? "vang to" : "xanh to"); W.H.ban({ x: g.x, y: -g.y }, Math.min(40, 8 + n), { mau: [mau[0], "#FFFFFF", "#FFD84A"], toc: 6, co: 0.32, loai: "sao", song: 0.7 }); }
        diem();
      };
      const diem = () => { dinh = Math.max(dinh, dem(0) - 9); P.s = Math.max(P.s, dinh + P.th); const v = HU.hang(goc + P.s, " ô"); if (v) CH.nay(W, `Vượt ${u.esc(v)}!`, G[0].x, -G[0].y + 2.4, "xanh to"); };
      const Z = {
        batdau() { CH.mao(W, CH.TRO.dat.hd, () => (dang = 1)); },
        het(vi) { if (het) return; het = 1; dang = 2; const t = goc + P.s; setTimeout(() => Z.xong({ s: P.s, tong: t, luu: { t }, vuot: HU.vuot, loi: CH.loi[vi], dong: [["Vòng lớn nhất", P.lon + " ô"], ["Cắt đường đối thủ", P.cat]] }), 900); }
      };
      // Đối thủ máy: đi thành hình chữ nhật nhỏ rồi quay về, thấy vệt gần thì lao tới cắt
      const nghi = (g) => {
        const di = (x, y) => { const a = x - g.x, b = y - g.y, ds = []; if (a) ds.push([Math.sign(a), 0]); if (b) ds.push([0, Math.sign(b)]); if (Math.abs(b) > Math.abs(a)) ds.reverse(); ds.push([g.h[1], g.h[0]], [-g.h[1], -g.h[0]], g.h); return ds.find(([p, q]) => trong(g.x + p, g.y + q) && VT[at(g.x + p, g.y + q)] !== g.i && !(p === -g.h[0] && q === -g.h[1])) || g.h; };
        if (!g.dich || (g.x === g.dich[0][0] && g.y === g.dich[0][1])) {
          if (g.dich && g.dich.length > 1) g.dich.shift();
          else {
            const a = 2 + Math.floor(Math.random() * 3), b = 2 + Math.floor(Math.random() * 3), sx = Math.random() < 0.5 ? -1 : 1, sy = Math.random() < 0.5 ? -1 : 1, p = (x, y) => [kep(x, 0, N - 1), kep(y, 0, M - 1)];
            const ve = []; for (let k = 0; k < C.length; k++) if (C[k] === g.i) ve.push([k % N, Math.floor(k / N)]);
            const nha = ve.length ? ve[Math.floor(Math.random() * ve.length)] : [g.x, g.y];
            g.dich = [p(g.x + a * sx, g.y), p(g.x + a * sx, g.y + b * sy), p(nha[0], g.y + b * sy), nha];
          }
        }
        // Vệt của em ở ngay cạnh: thỉnh thoảng cắt
        if (Math.random() < 0.1 + HU.con * 0) for (const [p, q] of Object.values(HG)) if (trong(g.x + p, g.y + q) && VT[at(g.x + p, g.y + q)] === 0 && !(p === -g.h[0] && q === -g.h[1])) return [p, q];
        if (g.vet.length > 13) { const ve = []; for (let k = 0; k < C.length; k++) if (C[k] === g.i) ve.push([Math.abs((k % N) - g.x) + Math.abs(Math.floor(k / N) - g.y), k]); if (ve.length) { ve.sort((a, b) => a[0] - b[0]); g.dich = [[ve[0][1] % N, Math.floor(ve[0][1] / N)]]; } }
        return di(...g.dich[0]);
      };
      const buocO = (g) => {
        if (g.i) g.q = nghi(g);
        // Không cho quay ngược đầu
        if (!(g.q[0] === -g.h[0] && g.q[1] === -g.h[1]) || !g.vet.length) g.h = g.q;
        let x = g.x + g.h[0], y = g.y + g.h[1];
        if (!trong(x, y)) { const l = [[g.h[1], g.h[0]], [-g.h[1], -g.h[0]]].filter(([p, q]) => trong(g.x + p, g.y + q)); g.h = g.q = l.find(([p, q]) => VT[at(g.x + p, g.y + q)] !== g.i) || l[0]; x = g.x + g.h[0]; y = g.y + g.h[1]; }
        const k = at(x, y), v = VT[k];
        g.hx = g.x; g.hy = g.y; g.x = x; g.y = y;
        if (v >= 0) { if (v === g.i) return chet(g, g.i ? g.i : -1); if (!G[v].an) chet(G[v], g.i); }
        if (C[k] === g.i) { if (g.vet.length) khep(g); }
        else { VT[k] = g.i; g.vet.push(k); }
      };
      W._dat = { G, C, VT, HG, N, M, get dang() { return dang; } };
      W.chieu = (x, y) => [OX + (x + 0.5) * KK, OY + (-y + 0.5) * KK, KK];
      W.buoc = (dt, t, dt0) => {
        for (const e of K.lay()) if (HG[e.k] && dang === 1) { const g = G[0], h = HG[e.k]; if (!(h[0] === -g.h[0] && h[1] === -g.h[1] && g.vet.length)) g.q = h; }
        K.dx = 0;
        if (dang === 1) for (const g of G) { g.an = Math.max(0, g.an - dt); if ((g.cho -= dt) > 0) continue; g.t += dt * g.v; while (g.t >= 1 && dang === 1) { g.t -= 1; const c = g.cho; buocO(g); if (g.cho > c) { g.t = 0; break; } } }
        for (let k = 0; k < LO.length; k++) if (LO[k] > 0) LO[k] = Math.max(0, LO[k] - dt * 1.8);
        // Bản đồ rộng hơn màn hình (máy cầm dọc) thì mắt nhìn đi theo em
        const g = G[0], ex = tron(g.hx, g.x, g.cho > 0 ? 1 : g.t), ey = tron(g.hy, g.y, g.cho > 0 ? 1 : g.t), bw = N * KK, bh = M * KK, cao = W.h * 0.13, kX = bw <= W.w ? (W.w - bw) / 2 : kep(W.w / 2 - (ex + 0.5) * KK, W.w - bw - KK * 0.6, KK * 0.6), kY = bh <= W.h - cao - 20 ? cao + (W.h - cao - bh) / 2 - 6 : kep(W.h * 0.55 - (ey + 0.5) * KK, W.h - bh - KK * 1.4, cao + KK);
        if (!OX && !OY) (OX = kX), (OY = kY); OX = duoi(OX, kX, 7, dt); OY = duoi(OY, kY, 7, dt);
        G.forEach((q, i) => { const n = NN[i]; q.pha += dt * 11; dang === 2 ? (i || HU.m <= 0 ? n.dung(t) : n.vuiMung(t)) : dang === 1 && q.cho <= 0 ? n.chay(q.pha, 0.9) : n.dung(t); n.gio(-q.h[0], 0); n.buoc(t, dt); });
        HU.so(goc + P.s);
        if (dang === 1) { const h = HU.gio(dt0); h && Z.het(h); }
      };
      const S = mau.map((c) => ({ c, t: V.toi(c, 0.34), s: V.sang(c, 0.16), v: V.sang(c, 0.42) }));
      W.ve = (x, t) => {
        x.fillStyle = DN[2]; x.fillRect(0, 0, W.w, W.h);
        x.fillStyle = "rgba(255,255,255,.05)"; for (let i = 0; i < 6; i++) { x.beginPath(); x.ellipse(((i * 0.23 + t * 0.008) % 1.3) * W.w - W.w * 0.1, W.h * (0.15 + ((i * 0.37) % 0.8)), W.w * 0.12, W.h * 0.03, 0, 0, 6.283); x.fill(); }
        const k = KK, day = k * 0.34, hh = k * 0.2, e = 0.6;
        // Khối đất nổi
        x.fillStyle = V.toi(DN[2], 0.4); x.beginPath(); x.roundRect(OX - 8, OY - 8 + day, N * k + 16, M * k + 16, 16); x.fill(); x.fillStyle = V.toi(DN[1], 0.3); x.beginPath(); x.roundRect(OX - 8, OY - 8, N * k + 16, M * k + 16 + day * 0.45, 16); x.fill(); x.fillStyle = "#FFFFFF"; x.beginPath(); x.roundRect(OX - 5, OY - 5, N * k + 10, M * k + 10, 12); x.fill();
        const x0 = Math.max(0, Math.floor(-OX / k) - 1), x1 = Math.min(N, Math.ceil((W.w - OX) / k) + 1), y0 = Math.max(0, Math.floor(-OY / k) - 1), y1 = Math.min(M, Math.ceil((W.h - OY) / k) + 1);
        for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) { x.fillStyle = DN[(i + j) & 1]; x.fillRect(OX + i * k, OY + j * k, k + e, k + e); }
        // Đất đã chiếm nhô lên một bậc: vẽ thành trước, mặt sau
        for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) { const c = C[at(i, j)]; if (c < 0) continue; if (j + 1 >= M || C[at(i, j + 1)] !== c) { x.fillStyle = S[c].t; x.fillRect(OX + i * k, OY + (j + 1) * k - hh, k + e, hh * 1.3); } }
        for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) { const q = at(i, j), c = C[q]; if (c < 0) continue; const l = LO[q]; x.fillStyle = (i + j) & 1 ? S[c].c : S[c].s; x.fillRect(OX + i * k, OY + j * k - hh, k + e, k + e); if (l > 0.02) { x.fillStyle = `rgba(255,255,255,${l * 0.75})`; x.fillRect(OX + i * k, OY + j * k - hh, k + e, k + e); } }
        // Vệt đang vẽ
        for (const g of G) if (g.vet.length) { x.fillStyle = S[g.i].v; x.globalAlpha = 0.82 + Math.sin(t * 8) * 0.1; for (const q of g.vet) { const i = q % N, j = Math.floor(q / N); x.beginPath(); x.roundRect(OX + i * k + k * 0.08, OY + j * k + k * 0.08, k * 0.84, k * 0.84, k * 0.24); x.fill(); } x.globalAlpha = 1; }
        const hh2 = G.slice().sort((a, b) => a.y - b.y);
        for (const g of hh2) {
          const q = g.cho > 0 ? 1 : g.t, X = OX + (tron(g.hx, g.x, q) + 0.5) * k, tren = C[at(g.x, g.y)] === g.i ? hh : 0, Y = OY + (tron(g.hy, g.y, q) + 0.78) * k - tren;
          if (g.an > 0 && Math.sin(t * 30) < -0.2) continue;
          CH.bong(x, X, Y, k * 0.42, k * 0.15, 0.3); if (!g.i) { x.strokeStyle = "#FFFFFF"; x.lineWidth = Math.max(2, k * 0.09); x.beginPath(); x.ellipse(X, Y, k * 0.56, k * 0.22, 0, 0, 6.283); x.stroke(); }
          x.save(); x.translate(X, Y); if (g.h[0] < 0) x.scale(-1, 1); NN[g.i].ve(x, 0, 0, k * (g.i ? 1.9 : 2.2)); x.restore();
          CH.the(x, ten[g.i], X, Y - k * (g.i ? 2.15 : 2.45), Math.max(10, k * 0.38), { nen: S[g.i].t });
        }
      };
      diem();
      return Z;
    }
  };
})();
