/* 360° Arena – Sân chơi: VỤ ÁN 0 GIỜ. Mỗi tổ một bàn điều tra ban đêm.
   Mỗi câu đúng của bất kì ai trong tổ góp một nấc mở tủ hồ sơ; tủ mở thì manh mối giao cho MỘT bạn giữ, bạn ấy phải kể lại cho tổ.
   Câu sai không khoá đường: câu ấy quay lại sau. Hết giờ điều tra, cả tổ họp và chỉ ra đáp án; màn chiếu phá án từng manh mối.
   state/san: b (mo, dieutra, hop, pha, ket), t, d, h (0 điều tra, 1 bỏ phiếu), v: mã vụ, need: số câu đúng để mở một tủ của từng tổ, kl: kết luận từng tổ.
   san/kq/to/<tổ> = "số câu đúng|mã người giữ manh mối 1,2,…" */
(function () {
  const L360 = window.L360, u = L360.u, San = L360.San, A = L360.Arena, { kep, muot } = San, $ = (s, e) => u.$(s, e), K = 8, NHO = 4.8;
  const vu = (ctx, id) => San.vuMoi(ctx.ma, id || (ctx.san && ctx.san.v) || ctx.cfg.vu || "");
  const so = (v) => String(v == null ? "" : v).split(",").map((x) => (x === "" ? -1 : Number(x)));
  // Thứ tự phá án: mỗi bước loại ít nhất một đối tượng và giữ hồi hộp tới bước cuối
  const buocPha = (W) => { const con = new Set([0, 1, 2, 3, 4, 5, 6, 7, 8]), dung = [], cho = W.mm.map((_, i) => i); while (con.size > 1 && cho.length) { const x = cho.map((i) => [i, W.mm[i].loai.filter((k) => con.has(k)).length]).filter((y) => y[1]).sort((a, b) => a[1] - b[1] || a[0] - b[0]); const c = dung.length ? x[0] : x[x.length - 1]; dung.push({ i: c[0], loai: W.mm[c[0]].loai.filter((k) => con.has(k)) }); W.mm[c[0]].loai.forEach((k) => con.delete(k)); cho.splice(cho.indexOf(c[0]), 1); } return dung; };
  // Những câu em đã đúng (tính mọi lần làm): [{i, t}]
  const oCau = (o, n) => (o < A.L2 ? o : (o - A.L2) % Math.max(1, n));
  const dungCua = (ctx, uid) => { const an = u.get(ctx.D, `ans/${uid}/1`) || {}, r = {}, n = ctx.meta.n; u.entries(an).forEach(([o, a]) => { const i = oCau(Number(o), n); if (San.cham(ctx, i, a.v) === 1 && (!r[i] || a.t < r[i])) r[i] = a.t; }); return r; };
  const toMo = (v) => { const [r, l] = String(v || "0|").split("|"); return { r: Number(r) || 0, giu: (l || "").split(",").filter(Boolean) }; };

  /* ================= NGƯỜI DẪN ================= */
  const dan = (ctx, G) => {
    let luc = 0, xong = 0;
    const phut = () => Number(ctx.cfg.total) || 8;
    const need = () => { const n = San.cauChoi(ctx).length; return ctx.doi.map((d) => Math.max(1, Math.round((0.62 * Math.max(1, d.nguoi.length) * Math.min(n, phut() * 2)) / K))).join(); };
    const buoc = (b, o = {}, them = {}) => { const s = Object.assign({}, ctx.san || {}, { b, t: Math.round(ctx.gio()) }, o); Object.keys(s).forEach((k) => s[k] == null && delete s[k]); return G.ghi(Object.assign({ "state/san": s }, them)); };
    const kiem = () => { // cập nhật số câu đúng và người giữ manh mối của từng tổ
      if (Date.now() - luc < 900) return;
      const o = {}, nd = so(ctx.san.need), cu = u.get(ctx.D, "san/kq/to") || {};
      ctx.doi.forEach((d) => {
        const c = toMo(cu[d.i]), r = d.nguoi.reduce((a, x) => a + Object.keys(dungCua(ctx, x.uid)).length, 0), mo = Math.min(K, Math.floor(r / (nd[d.i] || 1))), giu = c.giu.slice();
        while (giu.length < mo && d.nguoi.length) { const l = d.nguoi.filter((x) => x.on), ds = l.length ? l : d.nguoi, dem = (x) => giu.filter((y) => y === x.uid.slice(0, 10)).length; giu.push(ds.slice().sort((a, b) => dem(a) - dem(b) || (u.hash(ctx.ma + a.uid) % 997) - (u.hash(ctx.ma + b.uid) % 997))[0].uid.slice(0, 10)); }
        const v = `${r}|${giu.join()}`; if (v !== cu[d.i]) o[`san/kq/to/${d.i}`] = v;
      });
      if (Object.keys(o).length) { luc = Date.now(); L360.store.update(A.p(ctx.ma), o).catch((e) => console.warn(e)); }
    };
    const ketLuan = () => ctx.doi.map((d) => { const P = u.get(ctx.D, `san/ph/1/${d.i}`) || {}, c = Array(9).fill(0); d.nguoi.forEach((x) => { const v = P[x.uid]; if (v != null && c[v] != null) c[v] += 1 + Object.keys(dungCua(ctx, x.uid)).length * 0.01; }); const m = Math.max(...c); return m ? c.indexOf(m) : -1; }).join();
    const con = (gio) => { const s = ctx.san; return s.b === "mo" ? 16 - (gio - s.t) / 1000 : s.d != null && s.b !== "pha" ? s.d - (gio - s.t) / 1000 : 0; };
    const hop = () => buoc("hop", { h: 1, d: 75 }), pha = () => { const kl = ketLuan(); return buoc("pha", { kl, d: null }); };
    const ket = () => { const to = u.get(ctx.D, "san/kq/to") || {}; return buoc("ket", { tt: ctx.doi.map((d) => toMo(to[d.i]).giu.length).join(), dg: ctx.doi.map((d) => toMo(to[d.i]).r).join() }, { "meta/status": "end" }); };
    const dai = () => buocPha(vu(ctx)).length * NHO + 9;
    return {
      mo: () => buoc("mo", { h: 0, v: vu(ctx).V.id }),
      nhip(gio) {
        const s = ctx.san, c = con(gio);
        if (s.b === "mo" && c <= 0) return buoc("dieutra", { d: phut() * 60, need: need() });
        if (s.b === "dieutra") {
          kiem(); const to = u.get(ctx.D, "san/kq/to") || {}, du = ctx.doi.filter((d) => d.nguoi.length).every((d) => toMo(to[d.i]).giu.length >= K);
          xong = du ? xong || gio : 0; if (c <= 0 || (xong && gio - xong > 9000)) return hop();
        }
        if (s.b === "hop") { const l = ctx.nguoi.filter((x) => x.on), P = u.get(ctx.D, "san/ph/1") || {}, du = l.length && l.every((x) => (P[x.tm] || {})[x.uid] != null); xong = du ? xong || gio : 0; if (c <= -0.6 || (xong && gio - xong > 5000)) { xong = 0; return pha(); } }
        if (s.b === "pha" && (gio - s.t) / 1000 > dai()) return ket();
      },
      viec(gio) {
        const s = ctx.san, c = Math.max(0, Math.ceil(con(gio)));
        return s.b === "mo" ? { k: "dieutra", ten: "Bắt đầu điều tra", con: c } : s.b === "dieutra" ? { k: "hop", ten: "Họp tổ", con: c } : s.b === "hop" ? { k: "pha", ten: "Phá án", con: c } : { k: "tiep", ten: (gio - s.t) / 1000 < dai() - 9 ? "Manh mối tiếp" : "Xem kết quả" };
      },
      lam(k, gio) {
        const s = ctx.san;
        if (k === "dieutra" && s.b === "mo") return buoc("dieutra", { d: phut() * 60, need: need() });
        if (k === "hop" && s.b === "dieutra") return hop();
        if (k === "pha" && s.b === "hop") return pha();
        if (k === "tiep" && s.b === "pha") { const e = (gio - s.t) / 1000, n = buocPha(vu(ctx)).length; return e > n * NHO + 1 ? ket() : G.ghi({ "state/san/t": Math.round(gio - (Math.floor(e / NHO) + 1) * NHO * 1000) }); }
      },
      doiGio: (ms) => ctx.san && ctx.san.t && G.ghi({ "state/san/t": Math.round(ctx.san.t + ms) })
    };
  };

  /* ================= HÌNH CHỤP TRONG HỒ SƠ ================= khung 150 × 170, vẽ bằng mã theo đúng bốn đặc điểm */
  const HINH = {};
  const nenAnh = (x, a, b) => { const c = San.V.C; x.fillStyle = c.lg(x, 0, 0, 0, 170, [[0, a], [1, b]]); x.fillRect(0, 0, 150, 170); };
  const dong = ["#1F2E22", "#6F8A5A", "#CFE0A0"], go = ["#2B160D", "#8A5430", "#E0AE74"], gom = ["#4A1F12", "#B4623A", "#F0B384"];
  HINH.baotang = (x, i) => {
    const v = San.V, c = v.C, lg = c.lg; nenAnh(x, "#20424A", "#0A1A21"); c.quang(x, 75, 60, 110, "#FFD98A", 0.55); x.fillStyle = "#12272E"; x.fillRect(0, 140, 150, 30); x.fillStyle = "rgba(255,217,138,.25)"; x.fillRect(0, 140, 150, 2); v.bong(x, 75, 146, 46, 0.5); x.save(); x.translate(75, 144);
    const gr = (m, w) => lg(x, -w, 0, w, 0, [[0, m[0]], [0.6, m[1]], [1, m[2]]]), duong = (f) => { x.beginPath(); f(); x.stroke(); };
    if (i === 0) { x.scale(0.8, 0.8); x.fillStyle = gr(dong, 46); [[-40, -4, 20, 9], [36, -4, 22, 9]].forEach(([a, b, w, h]) => { x.beginPath(); x.ellipse(a, b, w, h, 0, 0, 7); x.fill(); }); x.beginPath(); x.moveTo(-46, -4); x.bezierCurveTo(-52, -46, -14, -60, 6, -58); x.bezierCurveTo(20, -76, 52, -68, 50, -44); x.bezierCurveTo(56, -20, 40, 0, 30, 0); x.lineTo(-40, 0); x.fill(); x.beginPath(); x.arc(20, -66, 11, 0, 7); x.arc(42, -62, 10, 0, 7); x.fill(); x.fillStyle = "#1A2416"; x.beginPath(); x.arc(23, -66, 4.5, 0, 7); x.arc(45, -62, 4.5, 0, 7); x.fill(); x.strokeStyle = "#1A2416"; x.lineWidth = 2.5; duong(() => { x.moveTo(14, -40); x.quadraticCurveTo(34, -30, 50, -42); }); x.fillStyle = "rgba(207,224,160,.7)"; [[-30, -30], [-18, -42], [-12, -24], [-28, -14], [2, -44]].forEach(([a, b]) => { x.beginPath(); x.arc(a, b, 3.2, 0, 7); x.fill(); }); }
    if (i === 1) { x.scale(1.02, 1.02); const s = 1; x.fillStyle = lg(x, -34, 0, 34, 0, [[0, "#6A7E8C"], [0.6, "#DCE7EA"], [1, "#FFFFFF"]]); x.beginPath(); x.moveTo(-14, -100); x.lineTo(14, -100); x.bezierCurveTo(10, -84, 12, -78, 22, -70); x.bezierCurveTo(44, -50, 36, -18, 18, 0); x.lineTo(-18, 0); x.bezierCurveTo(-36, -18, -44, -50, -22, -70); x.bezierCurveTo(-12, -78, -10, -84, -14, -100); x.fill(); x.strokeStyle = "#2C5C8F"; x.lineWidth = 2.6; duong(() => { x.moveTo(-23, -68); x.quadraticCurveTo(0, -60, 23, -68); x.moveTo(-25, -13); x.quadraticCurveTo(0, -5, 25, -13); for (let k = 0; k < 3; k++) { x.moveTo(-22 + k * 17, -34); x.bezierCurveTo(-26 + k * 17, -54, -8 + k * 17, -54, -10 + k * 17, -40); } }); }
    if (i === 2) { x.fillStyle = gr(go, 24); x.fillRect(-17, -118, 34, 112); x.fillRect(-27, -10, 54, 10); x.fillRect(-25, -128, 50, 12); x.strokeStyle = "rgba(40,18,8,.75)"; x.lineWidth = 5; duong(() => { for (let y = -114; y <= -12; y += 2) { const X = Math.sin(y * 0.11) * 15; y === -114 ? x.moveTo(X, y) : x.lineTo(X, y); } }); x.strokeStyle = "rgba(255,214,150,.6)"; x.lineWidth = 1.6; duong(() => { for (let y = -114; y <= -12; y += 2) { const X = Math.sin(y * 0.11) * 15 + 2; y === -114 ? x.moveTo(X, y) : x.lineTo(X, y); } }); }
    if (i === 3) { x.scale(1.02, 1.02); x.fillStyle = lg(x, -60, 0, 60, 0, [[0, "#1D3A34"], [0.55, "#4E7F6C"], [1, "#A9C9A0"]]); x.beginPath(); x.moveTo(-52, -84); x.bezierCurveTo(-64, -66, -58, -52, -40, -46); x.bezierCurveTo(-38, -26, -44, -12, -56, 0); x.lineTo(56, 0); x.bezierCurveTo(44, -12, 38, -26, 40, -46); x.bezierCurveTo(58, -52, 64, -66, 52, -84); x.fill(); x.strokeStyle = "rgba(10,30,26,.5)"; x.lineWidth = 2; [-60, -52, -38, -20, -10].forEach((y) => { const w = y < -50 ? 56 : y < -30 ? 40 : 46; duong(() => { x.moveTo(-w, y); x.quadraticCurveTo(0, y + 9, w, y); }); }); x.fillStyle = "#86AE92"; x.beginPath(); x.ellipse(0, -84, 55, 16, 0, 0, 7); x.fill(); c.saoDong(x, 0, -84, 52, "#234A40", 0.85, 0.29); }
    if (i === 4) { x.fillStyle = gr(["#2A140E", "#7A4330", "#C98B62"], 48); x.beginPath(); x.moveTo(-26, -116); x.lineTo(26, -116); x.bezierCurveTo(24, -106, 30, -102, 44, -88); x.bezierCurveTo(60, -56, 44, -16, 28, 0); x.lineTo(-28, 0); x.bezierCurveTo(-44, -16, -60, -56, -44, -88); x.bezierCurveTo(-30, -102, -24, -106, -26, -116); x.fill(); x.fillStyle = "rgba(20,8,6,.7)"; x.beginPath(); x.ellipse(0, -116, 26, 6, 0, 0, 7); x.fill(); x.fillStyle = "rgba(70,30,18,.75)"; x.beginPath(); x.moveTo(-46, -84); for (let k = 0; k < 8; k++) x.quadraticCurveTo(-40 + k * 12, -62 + (k % 3) * 12, -34 + k * 12, -84); x.fill(); x.strokeStyle = "rgba(255,220,180,.3)"; x.lineWidth = 2; duong(() => { x.moveTo(-50, -48); x.quadraticCurveTo(0, -38, 50, -48); }); }
    if (i === 5) { x.rotate(-0.06); x.fillStyle = gr(go, 40); x.fillRect(-42, -58, 84, 50); x.fillStyle = "rgba(30,12,6,.75)"; for (let k = 0; k < 9; k++) for (let j = 0; j < 5; j++) if ((k * 7 + j * 3) % 5) x.fillRect(-36 + k * 8.4, -53 + j * 8.6, 5, 5.4); x.fillStyle = "#6E3F22"; x.fillRect(-52, -40, 10, 14); x.fillRect(42, -40, 10, 14); }
    if (i === 6) { x.fillStyle = lg(x, -30, 0, 30, 0, [[0, "#3B2C20"], [0.6, "#A07C48"], [1, "#F2D79A"]]); x.strokeStyle = "#5A3626"; x.lineWidth = 7; x.lineCap = "round"; duong(() => { x.moveTo(-50, 0); x.lineTo(-44, -120); x.moveTo(50, 0); x.lineTo(44, -120); x.moveTo(-56, -122); x.lineTo(56, -122); }); x.beginPath(); x.moveTo(-6, -114); x.quadraticCurveTo(0, -124, 6, -114); x.quadraticCurveTo(27, -108, 29, -72); x.quadraticCurveTo(30, -34, 37, -20); x.lineTo(-37, -20); x.quadraticCurveTo(-30, -34, -29, -72); x.quadraticCurveTo(-27, -108, -6, -114); x.fill(); x.strokeStyle = "rgba(50,30,16,.65)"; x.lineWidth = 2; [-88, -52, -34].forEach((y) => duong(() => { x.moveTo(-29, y); x.quadraticCurveTo(0, y + 6, 29, y); })); duong(() => { x.moveTo(0, -110); x.lineTo(0, -34); }); }
    if (i === 7) { x.scale(0.74, 0.74); x.fillStyle = gr(gom, 40); x.beginPath(); x.moveTo(-34, 0); x.bezierCurveTo(-44, -30, -22, -54, -8, -60); x.lineTo(26, -56); x.bezierCurveTo(30, -34, 24, -16, 32, 0); x.fill(); x.beginPath(); x.arc(14, -74, 25, 0, 7); x.fill(); for (let k = 0; k < 9; k++) { const g = 2.2 + k * 0.42; x.beginPath(); x.arc(14 + Math.cos(g) * 25, -74 + Math.sin(g) * 25, 8, 0, 7); x.fill(); } x.beginPath(); x.moveTo(-30, -14); x.bezierCurveTo(-64, -20, -58, -60, -38, -58); x.bezierCurveTo(-50, -44, -42, -32, -26, -34); x.fill(); x.fillStyle = "#2B0F08"; x.beginPath(); x.arc(22, -80, 4, 0, 7); x.arc(6, -80, 4, 0, 7); x.fill(); x.strokeStyle = "#2B0F08"; x.lineWidth = 3; duong(() => { x.moveTo(2, -64); x.quadraticCurveTo(16, -54, 30, -65); }); }
    if (i === 8) { x.rotate(0.12); x.fillStyle = gr(go, 6); x.fillRect(-4.5, -126, 9, 80); x.fillStyle = gr(["#3A1D10", "#B8793F", "#F0C684"], 34); x.beginPath(); x.arc(0, -34, 33, 0, 7); x.fill(); x.strokeStyle = "#4A2413"; x.lineWidth = 3; x.stroke(); x.fillStyle = "#4A2413"; x.fillRect(-13, -24, 26, 5); [-120, -112].forEach((y) => { x.fillRect(-13, y, 9, 4); x.fillRect(4, y, 9, 4); }); x.strokeStyle = "rgba(255,240,210,.9)"; x.lineWidth = 1; duong(() => { x.moveTo(-2, -118); x.lineTo(-3, -22); x.moveTo(2, -118); x.lineTo(3, -22); }); }
    x.restore();
  };
  HINH.daodem = (x, i, a) => {
    const v = San.V, c = v.C; x.fillStyle = c.lg(x, 0, 0, 0, 110, [[0, "#0B1730"], [1, "#2E5C72"]]); x.fillRect(0, 0, 150, 112); const rd = c.rd(i + 3); x.fillStyle = "#EAF3E8"; for (let k = 0; k < 16; k++) { x.globalAlpha = 0.3 + rd() * 0.6; x.fillRect(rd() * 150, rd() * 60, 1.4, 1.4); } x.globalAlpha = 1; x.fillStyle = "#F4EDCB"; x.beginPath(); x.arc(118, 26, 10, 0, 7); x.fill();
    x.fillStyle = c.lg(x, 0, 108, 0, 170, [[0, "#1E5063"], [1, "#08202C"]]); x.fillRect(0, 108, 150, 62);
    const n = a[3] + 1, nui = n === 1 ? [[75, 62, 46]] : n === 2 ? [[56, 52, 36], [98, 44, 34]] : [[42, 40, 28], [76, 58, 34], [110, 44, 28]];
    nui.forEach(([X, h, w], k) => { x.fillStyle = c.lg(x, X - w, 0, X + w, 0, [[0, "#13352F"], [0.6, "#2E6A50"], [1, "#6FA77A"]]); x.beginPath(); x.moveTo(X - w, 114); x.quadraticCurveTo(X - w * 0.35, 114 - h * 1.15, X, 114 - h); x.quadraticCurveTo(X + w * 0.4, 114 - h * 0.9, X + w, 114); x.fill(); });
    if (a[1] === 0) { x.fillStyle = "#E9CD8C"; x.beginPath(); x.ellipse(75, 116, 64, 8, 0, 0, 7); x.fill(); x.strokeStyle = "rgba(255,255,255,.7)"; x.lineWidth = 1.6; x.beginPath(); x.ellipse(75, 120, 68, 8, 0, 0.2, 2.9); x.stroke(); }
    if (a[1] === 1) for (let k = 0; k < 11; k++) { const X = 14 + k * 11.4, h = 13 + rd() * 13; x.fillStyle = k % 2 ? "#5E6B72" : "#7E8C92"; x.beginPath(); x.moveTo(X, 122); x.lineTo(X + 2, 122 - h); x.lineTo(X + 9, 120 - h * 0.9); x.lineTo(X + 12, 122); x.fill(); }
    if (a[1] === 2) for (let k = 0; k < 10; k++) { const X = 16 + k * 13; x.strokeStyle = "#3B2A1C"; x.lineWidth = 1.8; x.beginPath(); [-6, -2, 3, 7].forEach((d) => { x.moveTo(X, 108); x.quadraticCurveTo(X + d, 112, X + d * 1.3, 123); }); x.stroke(); x.fillStyle = k % 2 ? "#2F6B3C" : "#3F8049"; x.beginPath(); x.ellipse(X, 102, 9.5, 8, 0, 0, 7); x.fill(); }
    const TX = n === 2 ? 77 : 28; x.lineCap = "round";
    if (a[2] === 0) { x.strokeStyle = "#7A5634"; x.lineWidth = 4; x.beginPath(); x.moveTo(TX, 112); x.quadraticCurveTo(TX + 3, 84, TX + 12, 60); x.stroke(); x.strokeStyle = "#5FA35A"; x.lineWidth = 4.4; for (let k = 0; k < 7; k++) { const g = -3.0 + k * 0.5; x.beginPath(); x.moveTo(TX + 12, 60); x.quadraticCurveTo(TX + 12 + Math.cos(g) * 18, 60 + Math.sin(g) * 16, TX + 12 + Math.cos(g) * 28, 66 + Math.sin(g) * 10); x.stroke(); } x.fillStyle = "#8A5A2C"; [[8, 64], [15, 65]].forEach(([d, y]) => { x.beginPath(); x.arc(TX + d, y, 3.6, 0, 7); x.fill(); }); }
    if (a[2] === 1) { x.strokeStyle = "#5A3B24"; x.lineWidth = 6; x.beginPath(); x.moveTo(TX + 4, 113); x.lineTo(TX + 5, 78); x.stroke(); [[0, 84, 25], [3, 70, 20], [5, 58, 13]].forEach(([d, y, w], k) => { x.fillStyle = ["#B4402A", "#CF5B33", "#E2824A"][k]; x.beginPath(); x.ellipse(TX + 5 + d * 0.4, y, w, 8, 0, 0, 7); x.fill(); }); }
    x.strokeStyle = "rgba(190,230,235,.35)"; x.lineWidth = 1.4; for (let k = 0; k < 6; k++) { const X = rd() * 120, y = 132 + k * 6; x.beginPath(); x.moveTo(X, y); x.lineTo(X + 24, y); x.stroke(); }
  };
  HINH.chincua = (x, i, a) => {
    const v = San.V, c = v.C, m = ["#B23A2A", "#2F6FA0", "#D9A034"][a[0]], B = a[3]; nenAnh(x, "#4A4350", "#211C28"); x.strokeStyle = "rgba(0,0,0,.22)"; x.lineWidth = 1.4; for (let y = 12; y < 150; y += 17) { x.beginPath(); x.moveTo(0, y); x.lineTo(150, y); for (let k = 0; k < 5; k++) { const X = k * 34 + ((y / 17) % 2 > 1 ? 17 : 0); x.moveTo(X, y); x.lineTo(X, y + 17); } x.stroke(); }
    x.fillStyle = "#17131C"; x.fillRect(0, 152, 150, 18); const y1 = 152 - B * 11; for (let k = 0; k < B; k++) { x.fillStyle = k ? "#8C8494" : "#6E6678"; const w = 104 + (B - k - 1) * 18; x.fillRect(75 - w / 2, 152 - (k + 1) * 11, w, 11); x.fillStyle = "rgba(255,255,255,.28)"; x.fillRect(75 - w / 2, 152 - (k + 1) * 11, w, 2); }
    const y0 = 14 - (B ? 0 : 0), h = y1 - y0; x.fillStyle = "#2A2028"; x.fillRect(36, y0 - 5, 78, h + 5); x.fillStyle = c.lg(x, 42, 0, 108, 0, [[0, v.pha(m, "#120A10", 0.4)], [0.6, m], [1, v.pha(m, "#FFFFFF", 0.25)]]); x.fillRect(42, y0, 66, h); x.strokeStyle = "rgba(0,0,0,.35)"; x.lineWidth = 2; x.strokeRect(49, y0 + h * 0.56, 52, h * 0.36);
    if (a[2] < 2) { x.fillStyle = c.lg(x, 55, 20, 95, 60, [[0, "#FFF3C4"], [1, "#F2B45C"]]); x.strokeStyle = "#2A2028"; x.lineWidth = 4; x.beginPath(); a[2] === 0 ? x.arc(75, y0 + h * 0.29, 17, 0, 7) : x.rect(58, y0 + h * 0.29 - 17, 34, 34); x.fill(); x.stroke(); x.lineWidth = 2; x.beginPath(); x.moveTo(75, y0 + h * 0.29 - 16); x.lineTo(75, y0 + h * 0.29 + 16); x.stroke(); } else { x.strokeRect(49, y0 + 8, 52, h * 0.4); }
    const yh = y0 + h * 0.52; if (a[1] === 0) { x.fillStyle = c.rg(x, 97, yh - 2, 9, [[0, "#FFF2C0"], [0.5, "#D9A24A"], [1, "#6A4418"]]); x.beginPath(); x.arc(99, yh, 7, 0, 7); x.fill(); } if (a[1] === 1) { x.strokeStyle = "#E3B45C"; x.lineWidth = 4; x.beginPath(); x.arc(75, yh + 9, 11, 0, 7); x.stroke(); x.fillStyle = "#B8823A"; x.beginPath(); x.arc(75, yh - 2, 5.5, 0, 7); x.fill(); } if (a[1] === 2) { x.fillStyle = c.lg(x, 0, yh - 5, 0, yh + 6, [[0, "#F4F0E0"], [1, "#8A8478"]]); x.beginPath(); x.roundRect(47, yh - 4, 56, 9, 4); x.fill(); }
  };
  HINH.tinhieu = (x, i, a) => {
    const v = San.V, c = v.C, den = ["#FF5A48", "#46B8FF", "#FFD24A"][a[0]]; nenAnh(x, "#2A3350", "#10142A"); c.quang(x, 75, 64, 90, den, 0.35); const g = (w) => c.lg(x, 75 - w, 0, 75 + w, 0, [[0, "#5A6780"], [0.6, "#B9C6D6"], [1, "#F3F7FA"]]);
    const y = a[2] === 2 ? -8 : 0; x.save(); x.translate(0, y); x.strokeStyle = "#8D9BB0"; x.lineWidth = 3.4; x.lineCap = "round"; (a[1] === 1 ? [[75, 40, 75, 16]] : a[1] === 2 ? [[60, 42, 46, 18], [90, 42, 104, 18]] : []).forEach(([p, q, r, s]) => { x.beginPath(); x.moveTo(p, q); x.lineTo(r, s); x.stroke(); x.fillStyle = "#E8604C"; x.beginPath(); x.arc(r, s, 5.4, 0, 7); x.fill(); });
    x.fillStyle = g(34); x.beginPath(); x.roundRect(43, 36, 64, 42, 13); x.fill(); x.fillStyle = "#131A2C"; x.beginPath(); x.roundRect(50, 43, 50, 26, 9); x.fill(); x.fillStyle = den; [63, 87].forEach((X) => { x.beginPath(); x.ellipse(X, 56, 6, 7.5, 0, 0, 7); x.fill(); }); c.quang(x, 63, 56, 18, den, 0.7); c.quang(x, 87, 56, 18, den, 0.7);
    x.fillStyle = "#6E7B92"; x.fillRect(68, 78, 14, 6); x.fillStyle = g(32); x.beginPath(); x.roundRect(46, 83, 58, 46, 11); x.fill(); x.strokeStyle = "#8D9BB0"; x.lineWidth = 7; x.beginPath(); x.moveTo(45, 92); x.quadraticCurveTo(30, 102, 33, 118); x.moveTo(105, 92); x.quadraticCurveTo(120, 102, 117, 118); x.stroke();
    x.fillStyle = "#22408F"; x.beginPath(); if (a[3] === 0) { x.moveTo(75, 92); x.lineTo(90, 118); x.lineTo(60, 118); } if (a[3] === 1) x.arc(75, 106, 14, 0, 7); if (a[3] === 2) x.rect(62, 93, 26, 26); x.closePath(); x.fill(); x.strokeStyle = "#FFFFFF"; x.lineWidth = 2; x.stroke(); x.restore();
    if (a[2] === 0) [54, 96].forEach((X) => { x.fillStyle = "#1A2033"; x.beginPath(); x.arc(X, 142, 14, 0, 7); x.fill(); x.fillStyle = "#8D9BB0"; x.beginPath(); x.arc(X, 142, 5, 0, 7); x.fill(); }); if (a[2] === 1) [60, 90].forEach((X) => { x.fillStyle = "#8D9BB0"; x.fillRect(X - 5, 129, 10, 20); x.fillStyle = "#4A5570"; x.beginPath(); x.roundRect(X - 12, 146, 26, 10, 4); x.fill(); }); if (a[2] === 2) { [58, 92].forEach((X) => { x.fillStyle = c.lg(x, 0, 122, 0, 158, [[0, "#FFF0B0"], [0.4, "#FF9A3C"], [1, "rgba(255,90,40,0)"]]); x.beginPath(); x.moveTo(X - 8, 121); x.lineTo(X + 8, 121); x.lineTo(X, 158); x.fill(); }); v.bong(x, 75, 164, 34, 0.5); }
  };
  HINH.danhhoi = (x, i, a) => {
    const v = San.V, c = v.C, m = ["#C8341F", "#F1E7D2", "#2F8A72"][a[0]], net = a[0] === 1 ? "#7A2418" : "#FFE9C2"; nenAnh(x, "#5A2A3A", "#1E0D18"); c.quang(x, 75, 70, 110, "#FFB45A", 0.45);
    if (a[1] === 0) [-1, 1].forEach((s) => { x.fillStyle = c.lg(x, 0, 6, 0, 52, [[0, "#F8E7B8"], [1, "#8A6431"]]); x.beginPath(); x.moveTo(75 + s * 20, 52); x.quadraticCurveTo(75 + s * 54, 42, 75 + s * 50, 6); x.quadraticCurveTo(75 + s * 38, 30, 75 + s * 38, 58); x.fill(); });
    if (a[1] === 1) for (let k = 0; k < 9; k++) { const g = -2.6 + k * 0.26; x.save(); x.translate(75, 62); x.rotate(g + 1.57); x.fillStyle = ["#E9B44C", "#D9402A", "#2E8FA8"][k % 3]; x.beginPath(); x.ellipse(0, -44, 5.5, 20, 0, 0, 7); x.fill(); x.strokeStyle = "rgba(40,10,10,.5)"; x.lineWidth = 1; x.beginPath(); x.moveTo(0, -26); x.lineTo(0, -62); x.stroke(); x.restore(); }
    x.fillStyle = c.lg(x, 30, 0, 120, 0, [[0, v.pha(m, "#1A0610", 0.42)], [0.55, m], [1, v.pha(m, "#FFFFFF", 0.3)]]); x.beginPath(); x.moveTo(75, 40); x.bezierCurveTo(112, 38, 120, 68, 116, 96); x.bezierCurveTo(112, 128, 92, 148, 75, 148); x.bezierCurveTo(58, 148, 38, 128, 34, 96); x.bezierCurveTo(30, 68, 38, 38, 75, 40); x.fill();
    x.strokeStyle = net; x.fillStyle = net; x.lineWidth = 3; x.lineCap = "round"; if (a[3] === 0) { x.beginPath(); x.arc(75, 58, 6, 0, 7); x.fill(); for (let k = 0; k < 10; k++) { const g = k * 0.628; x.beginPath(); x.moveTo(75 + Math.cos(g) * 9, 58 + Math.sin(g) * 9); x.lineTo(75 + Math.cos(g) * 14, 58 + Math.sin(g) * 14); x.stroke(); } } if (a[3] === 1) { x.beginPath(); for (let k = 0; k < 40; k++) { const g = k * 0.32, r = 1 + k * 0.33; x[k ? "lineTo" : "moveTo"](75 + Math.cos(g) * r, 58 + Math.sin(g) * r); } x.stroke(); } if (a[3] === 2) { x.beginPath(); x.moveTo(75, 44); x.quadraticCurveTo(90, 58, 75, 73); x.quadraticCurveTo(60, 58, 75, 44); x.fill(); x.strokeStyle = m; x.lineWidth = 1.6; x.beginPath(); x.moveTo(75, 47); x.lineTo(75, 71); x.stroke(); }
    [-1, 1].forEach((s) => { x.fillStyle = "#1A0A0E"; x.beginPath(); x.ellipse(75 + s * 20, 88, 11, 7, s * 0.18, 0, 7); x.fill(); x.strokeStyle = net; x.lineWidth = 3; x.beginPath(); x.moveTo(75 + s * 8, 78); x.quadraticCurveTo(75 + s * 22, 70, 75 + s * 34, 80); x.stroke(); }); x.strokeStyle = "rgba(30,8,10,.5)"; x.lineWidth = 2.4; x.beginPath(); x.moveTo(75, 88); x.quadraticCurveTo(82, 106, 74, 108); x.stroke();
    x.fillStyle = "#1A0A0E"; if (a[2] === 0) { x.beginPath(); x.moveTo(54, 116); x.quadraticCurveTo(75, 122, 96, 116); x.quadraticCurveTo(92, 138, 75, 138); x.quadraticCurveTo(58, 138, 54, 116); x.fill(); x.fillStyle = "#FFF8EA"; x.fillRect(62, 119, 26, 5); } if (a[2] === 1) { x.strokeStyle = "#1A0A0E"; x.lineWidth = 4; x.beginPath(); x.moveTo(59, 124); x.lineTo(91, 124); x.stroke(); } if (a[2] === 2) { x.beginPath(); x.ellipse(75, 121, 17, 9, 0, 0, 7); x.fill(); x.fillStyle = "#E8604C"; x.beginPath(); x.roundRect(66, 120, 18, 30, 9); x.fill(); x.strokeStyle = "rgba(90,10,10,.5)"; x.lineWidth = 1.6; x.beginPath(); x.moveTo(75, 122); x.lineTo(75, 142); x.stroke(); }
  };
  HINH.taudem = async (x, i, a) => {
    const c = San.V.C; nenAnh(x, "#33475E", "#141C2A"); x.fillStyle = "#0B1220"; x.beginPath(); x.roundRect(16, 14, 118, 84, 10); x.fill(); x.fillStyle = c.lg(x, 0, 14, 0, 98, [[0, "#142A48"], [1, "#4D7A8A"]]); x.beginPath(); x.roundRect(21, 19, 108, 74, 7); x.fill(); x.fillStyle = "#F4EDCB"; x.beginPath(); x.arc(108, 36, 7, 0, 7); x.fill(); x.fillStyle = "#0D2030"; x.beginPath(); x.moveTo(21, 93); x.quadraticCurveTo(50, 62, 78, 82); x.quadraticCurveTo(104, 60, 129, 80); x.lineTo(129, 93); x.fill(); x.fillStyle = "#6A2E24"; x.fillRect(0, 128, 150, 42);
    const T = L360.TH, ma = T.ma({ da: [1, 8, 3, 9, 2, 10, 4, 7, 11][i], toc: [0, 3, 20, 5, 2, 21, 4, 22, 1][i], mautoc: [1, 0, 3, 1, 4, 0, 6, 2, 1][i], mat: [8, 0, 9, 1, 8, 3, 0, 9, 1][i], ao: [0, 1, 2, 18, 19, 0, 2, 22, 1][i], mauao: [3, 1, 4, 9, 0, 6, 2, 5, 8][i], mu: [4, 3, 0][a[1]], lung: [1, 17, 19][a[2]] });
    const k = await T.canvas(ma, { khung: "than", tt: "thuong", co: 300 }); const w = 158; x.drawImage(k, 75 - w / 2, 170 - (w * k.height) / k.width * 0.985, w, (w * k.height) / k.width);
  };
  const khoAnh = {};
  const anh = (V, i) => { const k = V.id + i; if (!khoAnh[k]) { const c = San.V.mk(300, 340), x = c.getContext("2d"); x.scale(2, 2); const r = HINH[V.id](x, i, V.o[i]); khoAnh[k] = Promise.resolve(r).then(() => c.toDataURL("image/jpeg", 0.86), () => c.toDataURL("image/jpeg", 0.86)); } return khoAnh[k]; };
  const the = (V, i, them = "") => `<figure class="va-the" data-i="${i}" style="--r:${[-1.4, 0.8, -0.6, 1.2, -1, 1.5, 0.7, -1.3, 0.9][i]}deg"><i class="ghim"></i><div class="anh"><img alt=""></div><figcaption><b>${V.ds[i]}</b><ul>${V.o[i].map((g, d) => `<li data-d="${d}">${V.dd[d][g]}</li>`).join("")}</ul></figcaption>${them}<span class="gach" aria-hidden="true"><svg viewBox="0 0 100 60" preserveAspectRatio="none"><path d="M6 6 94 54M94 6 6 54"/></svg></span></figure>`;
  const gan = (el, V) => u.$$("[data-i]", el).forEach((e) => { const m = $("img", e); m && anh(V, Number(e.dataset.i)).then((x) => (m.src = x)); });

  /* ================= MÀN CHIẾU ================= */
  const chieu = (el, ctx) => {
    const v = San.V, c = v.C, T = San.T, it = San.it(); let s = null, W = null, S = null, buoc = "", tinCu = {}, tinL = [], ca = "";
    el.innerHTML = `<div class="sn-hat"></div><section class="va-bang"></section><svg class="va-chi" aria-hidden="true"></svg><aside class="va-ben"><div class="va-gio"><b>00:00</b><span></span></div><div class="va-to"></div></aside><div class="va-giua"></div>`;
    $(".sn-hat", el).style.backgroundImage = `url(${c.hat(220, 34).toDataURL()})`;
    const E = { bang: $(".va-bang", el), chi: $(".va-chi", el), gio: $(".va-gio", el), to: $(".va-to", el), giua: $(".va-giua", el) };
    const sang = () => (!s ? 0 : s.b === "dieutra" ? kep((ctx.gio() - s.t) / 1000 / s.d, 0, 1) * 0.72 : s.b === "hop" ? 0.72 + 0.12 * kep((ctx.gio() - s.t) / 1000 / s.d, 0, 1) : s.b === "pha" ? 0.88 : s.b === "ket" ? 1 : 0);
    // Tường bần, khung gỗ, mặt bàn; phần động: đèn bàn, trời sáng dần ngoài cửa sổ, bụi trong luồng đèn
    const veNen = (x, st) => {
      const X = st.VW, Y = st.VH; x.fillStyle = "#33241B"; x.fillRect(0, 0, X, Y); const rd = c.rd(8); for (let i = 0; i < 5200; i++) { x.globalAlpha = 0.08 + rd() * 0.2; x.fillStyle = rd() < 0.5 ? "#8A6238" : "#150D09"; x.beginPath(); x.ellipse(rd() * X, rd() * Y, 1 + rd() * 5, 1 + rd() * 3, rd() * 3, 0, 7); x.fill(); } x.globalAlpha = 1;
      x.fillStyle = c.lg(x, 0, Y - 62, 0, Y, [[0, "#6E4326"], [0.2, "#3D2214"], [1, "#1A0D08"]]); x.fillRect(0, Y - 62, X, 62); x.fillStyle = "rgba(255,206,140,.35)"; x.fillRect(0, Y - 62, X, 2.5); for (let i = 0; i < 40; i++) { x.strokeStyle = "rgba(20,8,4,.35)"; x.lineWidth = 1; const y = Y - 56 + rd() * 54, a = rd() * X; x.beginPath(); x.moveTo(a, y); x.bezierCurveTo(a + 90, y + 4, a + 180, y - 4, a + 300, y + 2); x.stroke(); }
    };
    const cuaSo = (x, t) => { // cửa sổ góc trên phải: đêm chuyển sang rạng đông
      const X = S.VW - 414, Y = 26, w = 388, h = 208, p = sang(), a = ["#0A1428", "#1B2C4E", "#3B4E74"], b = ["#6A4A72", "#E08A62", "#FFD79A"]; x.save(); x.beginPath(); x.roundRect(X, Y, w, h, 6); x.clip(); x.fillStyle = c.lg(x, 0, Y, 0, Y + h, [0, 1, 2].map((i) => [i / 2, v.pha(a[i], b[i], muot(p))])); x.fillRect(X, Y, w, h); const rd = c.rd(4); x.fillStyle = "#FFFFFF"; for (let i = 0; i < 40; i++) { x.globalAlpha = (0.3 + rd() * 0.7) * (1 - p) * (0.75 + 0.25 * Math.sin(t * 2 + i)); x.fillRect(X + rd() * w, Y + rd() * h * 0.6, 2, 2); } x.globalAlpha = 1;
      const my = Y + 48 + p * 120; x.globalAlpha = 1 - p * 0.75; c.quang(x, X + 78, my, 90, "#F3EFD6", 0.5); x.fillStyle = "#F4EFD8"; x.beginPath(); x.arc(X + 78, my, 23, 0, 7); x.fill(); x.globalAlpha = 1; if (p > 0.45) { const q = (p - 0.45) / 0.55, sy = Y + h + 26 - q * 70; c.quang(x, X + 300, sy, 150, "#FFE0A0", q); x.fillStyle = "#FFEFC4"; x.beginPath(); x.arc(X + 300, sy, 26, 0, 7); x.fill(); }
      x.fillStyle = v.pha("#081020", "#5A3A4E", p); x.beginPath(); x.moveTo(X, Y + h); x.lineTo(X, Y + h - 40); [[40, 62], [70, 62], [70, 88], [112, 88], [112, 54], [160, 54], [160, 72], [176, 84], [192, 72], [192, 50], [250, 50], [250, 78], [296, 78], [296, 44], [340, 44], [340, 60], [388, 60]].forEach(([dx, dy]) => x.lineTo(X + dx, Y + h - dy)); x.lineTo(X + w, Y + h); x.fill(); x.fillStyle = "#FFD98A"; [[82, 74], [98, 74], [82, 60], [206, 38], [226, 38], [262, 64], [308, 32]].forEach(([dx, dy], i) => { x.globalAlpha = (0.9 - p * 0.8) * (i % 3 ? 1 : 0.6 + 0.4 * Math.sin(t * 0.7 + i)); x.fillRect(X + dx, Y + h - dy, 8, 9); }); x.globalAlpha = 1; x.restore();
      x.strokeStyle = "#5B3820"; x.lineWidth = 12; x.beginPath(); x.roundRect(X, Y, w, h, 6); x.stroke(); x.strokeStyle = "rgba(255,206,140,.4)"; x.lineWidth = 2; x.stroke(); x.fillStyle = "#5B3820"; x.fillRect(X + w / 2 - 4, Y, 8, h); x.fillRect(X, Y + h * 0.5 - 4, w, 8);
    };
    const bui = Array.from({ length: 46 }, (_, i) => ({ x: Math.random(), y: Math.random(), r: 0.8 + Math.random() * 1.8, v: 0.006 + Math.random() * 0.014, p: i }));
    const denBan = (x, t) => { // đèn bàn cần gập, đứng trên mép bàn phía phải
      const X = S.VW - 300, Y = S.VH - 38, nh = it ? 1 : 0.965 + 0.035 * Math.sin(t * 9) * Math.sin(t * 2.3); x.save(); x.globalCompositeOperation = "lighter"; x.fillStyle = c.rg(x, X - 190, Y - 250, 860, [[0, `rgba(255,206,122,${0.4 * nh})`], [0.35, `rgba(255,176,90,${0.17 * nh})`], [1, "rgba(255,150,70,0)"]]); x.fillRect(0, 0, S.VW, S.VH); x.restore();
      x.lineCap = "round"; x.lineJoin = "round"; const cn = (P, w) => { x.strokeStyle = "#0E2A2C"; x.lineWidth = w + 4; x.beginPath(); P.forEach(([a, b], i) => x[i ? "lineTo" : "moveTo"](a, b)); x.stroke(); x.strokeStyle = "#2F7F7A"; x.lineWidth = w; x.stroke(); x.strokeStyle = "rgba(190,245,230,.55)"; x.lineWidth = 2; x.beginPath(); P.forEach(([a, b], i) => x[i ? "lineTo" : "moveTo"](a - 2.5, b)); x.stroke(); };
      v.bong(x, X + 26, Y + 6, 76, 0.5); x.fillStyle = c.lg(x, X - 30, 0, X + 84, 0, [[0, "#123F40"], [0.6, "#2F7F7A"], [1, "#8FD6C6"]]); x.beginPath(); x.ellipse(X + 26, Y, 56, 14, 0, 0, 7); x.fill(); cn([[X + 26, Y - 6], [X + 62, Y - 118], [X - 34, Y - 206]], 9); [[62, -118], [-34, -206]].forEach(([a, b]) => { x.fillStyle = "#E9B44C"; x.beginPath(); x.arc(X + a, Y + b, 8, 0, 7); x.fill(); });
      x.save(); x.translate(X - 40, Y - 204); x.rotate(0.5); x.fillStyle = c.lg(x, -60, 0, 60, 0, [[0, "#0E3536"], [0.6, "#2F7F7A"], [1, "#9FE0D0"]]); x.beginPath(); x.moveTo(-18, -20); x.quadraticCurveTo(0, -34, 18, -20); x.lineTo(54, 36); x.lineTo(-54, 36); x.closePath(); x.fill(); x.fillStyle = "#FFF3CF"; x.beginPath(); x.ellipse(0, 37, 53, 11, 0, 0, 7); x.fill(); c.quang(x, 0, 44, 130, "#FFE3A0", 0.85 * nh); x.restore();
    };
    const ve = (x, dt, t, st) => { S = st; cuaSo(x, t); denBan(x, t); x.fillStyle = "#FFE9B8"; bui.forEach((b) => { b.y -= b.v * dt; b.x += Math.sin(t * 0.5 + b.p) * 0.0004; if (b.y < 0) b.y = 1; x.globalAlpha = 0.1 + 0.25 * Math.abs(Math.sin(t * 0.8 + b.p)); x.beginPath(); x.arc(b.x * st.VW * 0.75, b.y * st.VH, b.r, 0, 7); x.fill(); }); x.globalAlpha = 1; };
    const gioTro = () => { const p = sang(), m = Math.round(p * 5.5 * 60); return `${u.pad(Math.floor(m / 60))}:${u.pad(m % 60)}`; };
    const veTo = () => {
      const to = u.get(ctx.D, "san/kq/to") || {}, nd = so(s.need), ph = u.get(ctx.D, "san/ph/1") || {}, kl = so(s.kl);
      const h = ctx.doi.map((d) => { const x = toMo(to[d.i]), n = x.giu.length, r = nd[d.i] > 0 ? x.r % nd[d.i] : 0, p = n >= K ? 1 : r / (nd[d.i] || 1), k = Object.keys(ph[d.i] || {}).length; return `<div style="--c:${d.m};--s:${d.s}">${San.hieu(d.i)}<p><b>Tổ ${d.ten}</b><span>${s.b === "hop" ? `${k} / ${d.nguoi.length} bạn đã kết luận` : s.b === "pha" || s.b === "ket" ? `${n} manh mối` : n >= K ? "Đã đủ manh mối" : `Đang mở tủ ${n + 1}`}</span></p><ol>${Array.from({ length: K }, (_, i) => `<li class="${i < n ? "co" : ""}" ${i === n ? `style="--p:${p.toFixed(2)}"` : ""}></li>`).join("")}</ol></div>`; }).join("");
      if (E.to._h !== h) E.to.innerHTML = E.to._h = h;
    };
    const tinTuc = () => { // tổ nào vừa mở được tủ
      const to = u.get(ctx.D, "san/kq/to") || {}; ctx.doi.forEach((d) => { const n = toMo(to[d.i]).giu.length; if (tinCu[d.i] != null && n > tinCu[d.i]) { tinL.push(`Tổ ${d.ten} mở được tủ số ${n}`); T.on2 && T.on2(); T.go(null, 1, 0.7); T.day(T.NG[3 + (n % 5)], 0.16, null, 0.7); } tinCu[d.i] = n; });
      const m = tinL.shift(); if (m) { E.gio.classList.remove("moi"); void E.gio.offsetWidth; E.gio.classList.add("moi"); $("span", E.gio).textContent = m; E.gio._t = Date.now(); } else if (!E.gio._t || Date.now() - E.gio._t > 5000) { const t = s.b === "dieutra" ? "Trời sáng lúc 05:30" : s.b === "hop" ? "Các tổ đang họp" : s.b === "pha" ? "Phá án" : ""; if ($("span", E.gio).textContent !== t) $("span", E.gio).textContent = t; }
    };
    const chi = (tu, ds) => { const r = el.getBoundingClientRect(), p = (e, dy = 0.12) => { const q = e.getBoundingClientRect(); return [q.left - r.left + q.width / 2, q.top - r.top + q.height * dy]; }, a = p(tu, 0.06); E.chi.setAttribute("viewBox", `0 0 ${r.width} ${r.height}`); E.chi.innerHTML = ds.map((e, i) => { const b = p(e, 0.03), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 + 34; return `<path style="animation-delay:${i * 0.12}s" pathLength="1" d="M${a[0]},${a[1]} Q${mx},${my} ${b[0]},${b[1]}"/>`; }).join(""); };
    const pha = (e) => {
      const B = buocPha(W), n = Math.min(B.length, Math.floor(e / NHO)), k = `${s.t}|${n}`; if (buoc === k) return; const dau = !/\|/.test(buoc) || buoc.split("|")[0] !== String(s.t); buoc = k;
      const loai = new Set(B.slice(0, n).flatMap((b) => b.loai)); u.$$(".va-the", E.bang).forEach((x) => x.classList.toggle("bo", loai.has(Number(x.dataset.i)))); if (dau) E.chi.innerHTML = "";
      if (n < B.length) {
        const m = W.mm[B[n].i]; E.giua.className = "va-giua to"; E.giua.innerHTML = `<div class="va-note"><i class="ghim"></i><small>Manh mối ${n + 1}</small><p>${m.tx}</p><b>Loại: ${W.V.dd[m.d][m.g].toLowerCase()}</b></div>`; T.vut(0.2);
        const the_ = B[n].loai.map((i) => $(`.va-the[data-i="${i}"]`, E.bang)), gd = s.t; setTimeout(() => { if (!s || s.t !== gd || buoc !== k) return; chi($(".va-note", E.giua), the_); }, 1500); setTimeout(() => { if (!s || s.t !== gd || buoc !== k) return; the_.forEach((x, j) => setTimeout(() => { x.classList.add("bo"); T.va(0.35); }, j * 170)); }, 2500);
      } else {
        E.chi.innerHTML = ""; const x = $(`.va-the[data-i="${W.dap}"]`, E.bang); x.classList.add("dung"); T.thang(); T.do();
        const kl = so(s.kl), dg = ctx.doi.filter((d) => kl[d.i] === W.dap); E.giua.className = "va-giua lo"; E.giua.innerHTML = `<div class="va-ho"><h1>${W.V.ds[W.dap]}</h1><p>${W.V.ket}</p><b>${dg.length ? `${dg.map((d) => `Tổ ${d.ten}`).join(", ")} chỉ đúng` : "Chưa tổ nào chỉ đúng"}</b></div>`;
      }
    };
    const ket = () => {
      if (buoc === "ket") return; buoc = "ket"; const R = tinh(ctx), dau = R.doi[0], ok = dau && dau.dung; E.chi.innerHTML = ""; u.$$(".va-the", E.bang).forEach((x) => { const i = Number(x.dataset.i); x.classList.toggle("bo", i !== W.dap); x.classList.toggle("dung", i === W.dap); });
      E.giua.className = "va-giua kq"; E.giua.innerHTML = `<section class="va-kq"><h1>${ok ? `${dau.ten} phá án` : "Vụ án còn bỏ ngỏ"}</h1><p>${W.V.hoi.replace("?", "")}: <b>${W.V.ds[W.dap]}</b></p><ol>${R.doi.map((d) => `<li style="--c:${d.mau}"><b>${d.ten}</b><span>${d.kl < 0 ? "chưa kết luận" : d.dung ? "chỉ đúng" : `chỉ nhầm ${W.V.ds[d.kl]}`}</span><em>${d.mm} manh mối</em></li>`).join("")}</ol>${R.giai.length ? `<dl>${R.giai.slice(0, 3).map((g) => `<div><dt>${g.ten}</dt><dd>${u.esc(g.nguoi)}, ${g.chu}</dd></div>`).join("")}</dl>` : ""}${R.kho.length ? `<h2>Cả lớp cần xem lại</h2>${R.kho.map((x) => `<p class="k"><b>Câu ${x.i + 1}. ${u.esc(cat(A.plain((ctx.cau(x.i) || {}).q || ""), 88))}</b><span>${x.pt}% đúng ngay lần đầu</span></p>`).join("")}` : ""}</section>`; const kh = E.giua.firstElementChild, cao = E.giua.clientHeight; if (kh.offsetHeight > cao) kh.style.zoom = (cao / kh.offsetHeight).toFixed(3); T.thang();
    };
    const nhip = () => {
      s = ctx.san; if (!S) return; el.classList.toggle("nen", !s); if (!s) return void ((E.gio.hidden = true), (E.to.innerHTML = E.to._h = ""));
      E.gio.hidden = false; const e = (ctx.gio() - s.t) / 1000; if (ca !== s.v) { ca = s.v; W = vu(ctx); E.bang.innerHTML = W.V.ds.map((_, i) => the(W.V, i)).join(""); gan(E.bang, W.V); }
      const g = gioTro(), b = $("b", E.gio); if (b.textContent !== g) b.textContent = g; el.className = el.className.replace(/ ?b-\w+/g, "") + ` b-${s.b}`; veTo(); tinTuc();
      if (s.b === "mo") { if (buoc !== "mo") { buoc = "mo"; E.giua.className = "va-giua mo"; E.giua.innerHTML = `<div class="va-ho"><small>${W.V.noi}, 0 giờ</small><h1>${W.V.ten}</h1><p>${W.V.ke}</p><b>${W.V.hoi}</b></div>`; [0, 1].forEach((i) => T.chieng(0.3, T.gio() + i * 1.6)); } }
      else if (s.b === "dieutra") { if (buoc !== "dt") { buoc = "dt"; E.giua.className = "va-giua"; E.giua.innerHTML = ""; } const con = s.d - e; if (con < 11 && con > 0) { const k = Math.ceil(con); if (E.gio._c !== k) { E.gio._c = k; T.go(null, 0, 0.5); } } }
      else if (s.b === "hop") { const con = Math.max(0, Math.ceil(s.d - e)); if (buoc !== "hop") { buoc = "hop"; T.chieng(0.4); E.giua.className = "va-giua hop"; E.giua.innerHTML = `<div class="va-hop"><h1>Họp tổ</h1><p>Mỗi bạn đọc manh mối của mình, gạch bỏ dần rồi cùng kết luận.</p><em></em></div>`; } const m = $("em", E.giua); if (m && m.textContent !== String(con)) m.textContent = con; }
      else if (s.b === "pha") pha(e); else if (s.b === "ket") ket();
    };
    S = v.canh(el, { cao: 900, veNen, ve }); const doU = () => { const r = el.getBoundingClientRect(); el.style.setProperty("--u", Math.min(r.width / 1600, r.height / 900).toFixed(4)); }; doU(); const ro = new ResizeObserver(doU); ro.observe(el);
    L360.AN && L360.AN.phat && L360.AN.phat("vuan", { to: 0.45 }); const h = setInterval(nhip, 200);
    return { capNhat: nhip, huy() { clearInterval(h); ro.disconnect(); S.huy(); el.innerHTML = ""; el.className = el.className.replace(/ ?b-\w+/g, "").replace(/ ?nen/, ""); }, S };
  };
  const cat = (s, n) => (s.length <= n ? s : s.slice(0, s.lastIndexOf(" ", n)) + "…");

  /* ================= MÁY HỌC SINH ================= */
  const may = (el, ctx) => {
    const v = San.V, c = v.C, T = San.T, uid = ctx.uid; T.bat = !!ctx.cfg.mh; el.innerHTML = `<div class="va-ban"></div><header></header><main class="va-m"></main>`;
    const hud = $("header", el), main = $(".va-m", el), AN = {}, bo = new Set(); let s = null, W = null, TO = {}, buoc = "", X = null, san = false, cho = 0, PH = {}, tat = [], chon = null, moSo = 0, tab = "cau", daMo = new Set();
    try { JSON.parse(localStorage.getItem(`l360:va:${ctx.ma}`) || "[]").forEach((x) => bo.add(x)); } catch (e) {}
    const luuBo = () => { try { localStorage.setItem(`l360:va:${ctx.ma}`, JSON.stringify([...bo])); } catch (e) {} };
    const tm = () => ctx.me.tm, to = () => toMo(TO[tm()]), cuaEm = () => { const l = San.vuTo(ctx.ma, tm()); return to().giu.map((x, k) => (x === uid.slice(0, 10) ? { k, m: W.mm[l[k]] } : null)).filter(Boolean); };
    (async () => { const [a] = await Promise.all([ctx.lay(`ans/${uid}/${ctx.tr}`).catch(() => null)]); Object.assign(AN, a || {}); san = true; nhip(); })();
    tat.push(ctx.nghe("san/kq/to", (x) => { TO = x || {}; coMoi(); nhip(); }, () => (ctx.san && ctx.san.b === "dieutra" ? 5000 : 12000)));
    const n = () => ctx.meta.n, dungI = (i) => u.entries(AN).some(([o, a]) => oCau(Number(o), n()) === i && a.r === 1);
    // Chấm lại những câu đã làm khi mở lại trang
    const chamCu = async () => { for (const [o, a] of u.entries(AN)) if (a.r == null) { const i = oCau(Number(o), n()), q = await ctx.layCau(i), k = await ctx.layKhoa(i); a.r = q && k ? (A.ks(q.type) ? 1 : A.ratio(q.type, k.k, a.v, ctx.cfg.tf)) : null; } };
    // Hàng câu: câu sai chen lại sau ba câu khác, tới khi đúng thì thôi
    const hang = () => { const g = u.shuffle(Array.from({ length: n() }, (_, i) => i), uid + ctx.ma), l = g.slice(); u.entries(AN).sort((a, b) => a[1].t - b[1].t).forEach(([o, a]) => { const i = oCau(Number(o), n()), j = l.indexOf(i); if (j < 0) return; l.splice(j, 1); if (a.r !== 1) l.splice(Math.min(3, l.length), 0, i); }); return l; };
    const oMoi = (i) => { if (!AN[i]) return i; for (let k = 0; k < 40; k++) { const o = A.L2 + i + n() * k; if (o > 999) return null; if (!AN[o]) return o; } return null; };
    const dat = (l, h) => { if (X) { X.huy(); X = null; } main.className = `va-m ${l}`; main.innerHTML = h; };
    const veHud = () => { const x = to(), nd = s ? so(s.need)[tm()] || 1 : 1, con = s && s.d ? Math.max(0, s.d - (ctx.gio() - s.t) / 1000) : 0; San.hud(hud, ctx, { doi: tm(), tien: "Tổ", giua: s && (s.b === "dieutra" || s.b === "hop") ? `${Math.floor(con / 60)}:${u.pad(Math.floor(con % 60))}` : "", phai: s && s.b === "dieutra" ? (x.giu.length >= K ? "Đã đủ manh mối" : `Tủ ${x.giu.length + 1}: ${x.r % nd} / ${nd}`) : "" }); };
    const ghiChu = (l) => (l.length ? l.map(({ k, m }) => `<div class="va-note"><i class="ghim"></i><small>Manh mối ${k + 1}, chỉ mình em có</small><p>${m.tx}</p></div>`).join("") : `<p class="va-trong">Chưa có manh mối nào về tay em. Trả lời đúng để cả tổ mở tủ.</p>`);
    const soTay = () => `<section class="va-so"><h2>Sổ tay của em</h2><div class="va-ds">${ghiChu(cuaEm())}</div>${to().giu.length ? `<p class="va-ai">${to().giu.map((x, k) => { const p = ctx.nguoi.find((y) => y.uid === x); return x === uid.slice(0, 10) ? "" : `<span>${k + 1}. ${u.esc(p ? San.tenNgan(p.ten) : "Bạn cùng tổ")}</span>`; }).join("")}</p>` : ""}</section>`;
    const veSo = () => { const e = $(".va-so", main); if (e) e.outerHTML = soTay(); const t = $("[data-tab=so] em", main); if (t) t.textContent = cuaEm().length || ""; };
    const coMoi = () => { if (!W || tm() == null || !s || s.b !== "dieutra") return; cuaEm().forEach(({ k, m }) => { if (daMo.has(k)) return; daMo.add(k); if (!moSo) return; const p = u.html(`<div class="va-phong" role="dialog" aria-label="Manh mối mới"><div class="va-note"><i class="ghim"></i><small>Tủ số ${k + 1} đã mở</small><p>${m.tx}</p><b>Chỉ mình em có mảnh này. Kể cho cả tổ nghe.</b><button type="button" class="sn-nut">Cất vào sổ tay</button></div></div>`); el.appendChild(p); $("button", p).onclick = () => p.remove(); T.thang(); navigator.vibrate && navigator.vibrate([60, 60, 120]); }); veSo(); };
    let dangCau = null;
    const cau = async () => {
      const l = hang(), i = l[0], o = i == null ? null : oMoi(i), e = $(".va-cau", main); if (!e) return; if (X) { X.huy(); X = null; }
      if (i == null || o == null) { dangCau = null; e.innerHTML = `<div class="va-het"><h2>Em đã mở hết khoá của mình</h2><p>Đọc lại sổ tay, bàn với tổ và gạch bỏ dần nhé.</p></div>`; return; }
      dangCau = o; const q = await ctx.layCau(i); if (!q || dangCau !== o || !e.isConnected) return; const lai = o >= A.L2;
      X = San.Cau.hien(e, q, { vua: e.parentElement, nhan: lai ? "Câu này quay lại với em" : `Khoá ${Object.keys(AN).filter((x) => AN[x].r === 1).length + 1}`, nut: [{ k: 1, ten: A.ks(q.type) ? "Gửi ý kiến" : "Mở khoá", mo: "" }], gui: async (val) => {
        X.khoa("Đang mở khoá…"); try { await ctx.gui(`ans/${uid}/${ctx.tr}/${o}`, { v: val, t: ctx.TS }); } catch (er) { const a = await ctx.lay(`ans/${uid}/${ctx.tr}/${o}`).catch(() => null); if (!a) { u.toast("Chưa gửi được, em thử lại nhé.", "bad", 3000); return cau(); } }
        AN[o] = { v: val, t: ctx.gio() }; const k = await ctx.layKhoa(i), r = k ? (A.ks(q.type) ? 1 : A.ratio(q.type, k.k, val, ctx.cfg.tf)) : null; AN[o].r = r; if (!X || dangCau !== o) return; const ok = r === 1, ex = ok && k && ctx.cfg.exp !== false && A.plain(k.e) ? A.clean(k.e) : "";
        ok ? T.dungCau() : T.saiCau(); X.cham(ok ? k : null, `<div class="sn-giai ${ok ? "ok" : "ko"}"><div><h3>${ok ? "Cạch! Mở được một nấc" : "Khoá chưa mở"}</h3><p>${ok ? ex || "Tủ của tổ tiến thêm một nấc." : "Câu này sẽ quay lại sau vài câu, em nghĩ thêm nhé."}</p></div><button type="button" class="sn-nut" data-tiep>Tiếp</button></div>`);
        const b = $("[data-tiep]", e); if (b) { b.onclick = cau; b.focus({ preventScroll: true }); } cho = setTimeout(() => ok && dangCau === o && cau(), ex ? 5200 : 2000);
      } });
    };
    const dieutra = () => { dat("dieutra", `<nav class="va-tab"><button type="button" data-tab="cau">Mở tủ</button><button type="button" data-tab="so">Sổ tay <em>${cuaEm().length || ""}</em></button></nav>${soTay()}<section class="va-khung"><div class="va-cau"></div></section>`); const g = () => { main.dataset.tab = tab; u.$$("[data-tab]", main).forEach((b) => b.setAttribute("aria-pressed", b.dataset.tab === tab)); }; u.$$("[data-tab]", main).forEach((b) => (b.onclick = () => { tab = b.dataset.tab; g(); })); g(); chamCu().then(() => { moSo = 1; cau(); }); };
    const veHop = () => { u.$$(".va-the", main).forEach((e) => { const i = Number(e.dataset.i), ds = u.entries(PH).filter(([, x]) => Number(x) === i).map(([id]) => id); e.classList.toggle("bo", bo.has(i)); e.classList.toggle("chon", chon === i); const p = $(".ph", e); p.innerHTML = ds.slice(0, 4).map((id) => { const x = id === uid ? ctx.me : ctx.nguoi.find((y) => y.uid === id.slice(0, 10)); return `<s>${x && x.av ? L360.TH.svg(x.av, { khung: "dau", mau2: (San.DOI[tm()] || {}).m }) : ""}</s>`; }).join("") + (ds.length > 4 ? `<span>+${ds.length - 4}</span>` : ""); }); };
    const hop = () => {
      dat("hop", `<section class="va-so"><h2>Đọc cho cả tổ nghe</h2><div class="va-ds">${ghiChu(cuaEm())}</div></section><section class="va-luoi"><p class="va-hd">Chạm thẻ để gạch bỏ. Bấm <b>Kết luận</b> ở thẻ em tin là đúng.</p><div>${W.V.ds.map((_, i) => the(W.V, i, `<span class="ph"></span><button type="button" class="kl">Kết luận</button>`)).join("")}</div></section>`); gan(main, W.V);
      u.$$(".va-the", main).forEach((e) => { const i = Number(e.dataset.i); e.onclick = (ev) => { if (ev.target.closest(".kl")) { chon = i; bo.delete(i); luuBo(); PH = Object.assign({}, PH, { [uid]: i }); T.cham(); ctx.gui(`san/ph/1/${tm()}/${uid}`, i).catch((er) => console.warn(er)); } else { bo.has(i) ? bo.delete(i) : bo.add(i); luuBo(); T.cham(); } veHop(); }; });
      if (tm() != null) tat.push(ctx.nghe(`san/ph/1/${tm()}`, (x) => { PH = x || {}; if (chon == null && PH[uid] != null) chon = Number(PH[uid]); veHop(); }, 2000)); veHop();
    };
    const ketThuc = async () => { const kl = so(s.kl)[tm()], ok = kl === W.dap, l = Object.values(AN).filter((a) => a.r === 1).length; dat("ket", `<section class="va-kq"><h1>${ok ? "Tổ em phá án!" : kl < 0 ? "Tổ em chưa kết luận" : "Tổ em chỉ nhầm mất rồi"}</h1><p>${W.V.hoi.replace("?", "")}: <b>${W.V.ds[W.dap]}</b>. ${W.V.ket}</p><div class="so"><div><b>${l}</b><span>khoá em mở</span></div><div><b>${so(s.tt)[tm()] || to().giu.length}</b><span>manh mối của tổ</span></div><div><b>${chon === W.dap ? "Đúng" : chon == null ? "–" : "Sai"}</b><span>kết luận của em</span></div></div><button type="button" class="sn-nut" data-lai>Xem lại bài làm</button></section>`); $("[data-lai]", main).onclick = () => ctx.xong(); if (ok) T.thang(); };
    const phaB = (e) => { const B = buocPha(W), k = Math.min(B.length, Math.floor(e / NHO)), m = B[k] ? W.mm[B[k].i] : null, id = `pha${k}`; if (buoc === id) return; buoc = id; dat("pha", m ? `<div class="va-note"><i class="ghim"></i><small>Manh mối ${k + 1}</small><p>${m.tx}</p></div><p class="va-nhin">Nhìn lên màn chiếu</p>` : `<figure class="va-lon">${the(W.V, W.dap)}</figure><p class="va-nhin">${so(s.kl)[tm()] === W.dap ? "Tổ em chỉ đúng!" : "Đây rồi!"}</p>`); gan(main, W.V); };
    const nhip = () => {
      s = ctx.san; el.classList.toggle("nghi", ctx.meta.status === "pause"); veHud(); if (!san) return; if (!s) { if (buoc !== "cho") { buoc = "cho"; dat("cho", `<div class="va-ho"><h1>Vụ án 0 giờ</h1><p>${tm() == null ? "Đang chia tổ" : `Em ở Tổ ${San.DOI[tm()].ten}. Tìm các bạn cùng tổ và ngồi gần nhau nhé.`}</p></div>`); } return; }
      if (!W || W.V.id !== s.v) { W = vu(ctx); cuaEm().forEach((x) => daMo.add(x.k)); }
      if (s.b === "mo") { if (buoc !== "mo") { buoc = "mo"; dat("mo", `<div class="va-ho"><small>${W.V.noi}, 0 giờ</small><h1>${W.V.ten}</h1><p>${W.V.ke}</p><b>${W.V.hoi}</b></div>`); if (ctx.layHetCau) ctx.layHetCau(); } }
      else if (s.b === "dieutra") { if (buoc !== "dt") { buoc = "dt"; dieutra(); } }
      else if (s.b === "hop") { if (buoc !== "hop") { buoc = "hop"; clearTimeout(cho); hop(); } }
      else if (s.b === "pha") phaB((ctx.gio() - s.t) / 1000); else if (s.b === "ket" && buoc !== "ket") { buoc = "ket"; ketThuc(); }
    };
    const doU = () => { const r = el.getBoundingClientRect(), doc = r.height > r.width * 1.05; el.style.setProperty("--u", doc ? kep(r.width / 520, 0.72, 1.25).toFixed(4) : kep(Math.min(r.width / 1240, r.height / 830), 0.62, 1.35).toFixed(4)); el.classList.toggle("doc", doc); }; doU(); const ro = new ResizeObserver(doU); ro.observe(el); const h = setInterval(nhip, 300);
    return { capNhat: nhip, huy() { clearInterval(h); clearTimeout(cho); ro.disconnect(); tat.forEach((f) => f()); X && X.huy(); el.innerHTML = ""; el.classList.remove("doc", "nghi"); } };
  };

  /* ================= TỔNG KẾT ================= */
  const tinh = (ctx) => {
    const D = ctx.D || {}, s = ctx.san || {}, W = vu(ctx), kl = so(s.kl), to = u.get(D, "san/kq/to") || {}, n = ctx.meta.n || 0, hs = {}, cau = [], ph = u.get(D, "san/ph/1") || {};
    for (let i = 0; i < n; i++) { const c = { i, dung: 0, lam: 0, chacSai: 0 }; ctx.nguoi.forEach((x) => { const a = u.get(D, `ans/${x.uid}/1/${i}`); if (!a) return; const r = San.cham(ctx, i, a.v); if (r == null) return; c.lam++; if (r === 1) c.dung++; }); c.pt = c.lam ? Math.round((c.dung / c.lam) * 100) : null; cau.push(c); }
    ctx.nguoi.forEach((x) => { const an = u.get(D, `ans/${x.uid}/1`) || {}, d = Object.keys(dungCua(ctx, x.uid)).length, dau = Object.keys(an).filter((o) => Number(o) < A.L2 && San.cham(ctx, Number(o), an[o].v) === 1).length; hs[x.uid] = { dung: dau, lam: Object.keys(an).filter((o) => Number(o) < A.L2).length, mo: d, go: d - dau, chi: (ph[x.tm] || {})[x.uid], chacSai: 0 }; });
    const giai = [], da = new Set(), them = (ten, f, chu, min) => { const m = ctx.nguoi.filter((x) => !da.has(x.uid)).map((x) => [f(hs[x.uid]), x]).filter((y) => y[0] >= min).sort((a, b) => b[0] - a[0])[0]; if (m) (da.add(m[1].uid), giai.push({ ten, uid: m[1].uid, nguoi: m[1].ten, chu: chu(m[0]) })); };
    them("Mở nhiều khoá nhất", (o) => o.mo, (v) => `${v} khoá`, 2); them("Kiên trì nhất", (o) => o.go, (v) => `sửa đúng ${v} câu`, 1); them("Thám tử nhạy bén", (o) => (Number(o.chi) === W.dap ? 1 + o.mo / 100 : 0), () => "chỉ đúng ngay", 1);
    const doi = ctx.doi.map((d) => { const x = toMo(to[d.i]); return { i: d.i, ten: `Tổ ${d.ten}`, mau: d.m, kl: kl[d.i] == null ? -1 : kl[d.i], dung: kl[d.i] === W.dap, mm: x.giu.length, diem: (kl[d.i] === W.dap ? 100 : 0) + x.giu.length * 5, r: x.r }; }).sort((a, b) => b.diem - a.diem || b.r - a.r);
    return { doi, cau, hs, giai, kho: cau.filter((c) => c.lam && c.pt < 75).sort((a, b) => a.pt - b.pt).slice(0, 2) };
  };
  San.vuan = { ten: "Vụ án 0 giờ", mo: San.get("vuan").mo, luat: San.get("vuan").luat, can: { doi: [2, 6], nhip: "hs" }, dan, chieu, may, tinh, _: { K, so, toMo, dungCua, buocPha, vu, oCau, HINH, anh } };
})();
