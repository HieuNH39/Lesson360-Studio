/* 360° Arena – Sân chơi: VỤ ÁN 0 GIỜ. Mỗi tổ một tủ hồ sơ tám ngăn. Máy học sinh ở js/san/vuan.may.js.
   Mỗi câu đúng của bất kì ai trong tổ góp một nấc mở ngăn; ngăn mở thì manh mối giao cho MỘT bạn giữ, bạn ấy phải kể lại cho tổ.
   Câu sai không khoá đường: câu ấy quay lại sau. Hết giờ điều tra, cả tổ họp và chỉ ra đáp án; màn chiếu phá án từng manh mối.
   state/san: b (mo, dieutra, hop, pha, ket), t, d, h (0 điều tra, 1 bỏ phiếu), v: mã vụ, need: số câu đúng để mở một ngăn của từng tổ, kl: kết luận từng tổ.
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
  /* ================= MÀN CHIẾU =================
     Mỗi bước một cảnh, không thứ gì đè lên nhau:
       mo      khung hồ sơ vụ án, một hàng chín thẻ       dieutra  mỗi tổ một tủ hồ sơ tám ngăn, mở được ngăn nào ngăn ấy sáng đèn
       hop     nhắc việc, số bạn đã chọn của từng tổ      pha      từng manh mối một, thẻ bị loại tối dần tới khi còn đúng một thẻ
       ket     ba thám tử giỏi nhất trên ba trống đồng */
  const NEN = { baotang: "phoden", taudem: "gatroi", daodem: "vinhdem", chincua: "phoden", tinhieu: "gatroi", danhhoi: "sandau" };
  const the = (V, i) => `<figure class="va-the" data-i="${i}" style="--i:${i}"><div class="anh"><img alt=""></div><figcaption><b>${V.ds[i]}</b><em></em></figcaption></figure>`;
  const nho1 = (x) => x[0].toLowerCase() + x.slice(1);
  const gan = (el, V) => u.$$("[data-i]", el).forEach((e) => { const m = $("img", e); m && anh(V, Number(e.dataset.i)).then((x) => (m.src = x)); });

  /* Tủ hồ sơ 288 × 372, tám ngăn. Dựng sẵn thành hình: thân tủ, và từng ngăn đã kéo ra */
  const TU = { w: 288, h: 372, o: (k) => ({ x: 20 + (k % 2) * 128, y: 24 + Math.floor(k / 2) * 84, w: 120, h: 76 }) };
  const dungTu = (d, K_) => {
    const v = San.V, c = v.C, toi = v.pha(d.m, "#0B0810", 0.66), vua = v.pha(d.m, "#0B0810", 0.34), sang = v.pha(d.m, "#FFFFFF", 0.34);
    const mk = (w, h, f) => { const k = v.mk(Math.ceil(w * K_), Math.ceil(h * K_)), x = k.getContext("2d"); x.scale(K_, K_); f(x); return k; }, o = (x, X, Y, w, h, r) => { x.beginPath(); x.roundRect(X, Y, w, h, r); x.fill(); };
    const mat = (x, X, Y, w, h, so_, mo) => {
      x.save(); x.shadowColor = "rgba(4,2,8,.6)"; x.shadowBlur = (mo ? 16 : 3) * K_; x.shadowOffsetY = (mo ? 10 : 1.5) * K_; x.fillStyle = toi; o(x, X, Y, w, h, 5); x.restore();
      x.fillStyle = c.lg(x, 0, Y, 0, Y + h, [[0, sang], [0.07, d.m], [0.62, vua], [1, toi]]); o(x, X + 1.5, Y + 1.5, w - 3, h - 3, 4); x.fillStyle = "rgba(255,255,255,.3)"; x.fillRect(X + 6, Y + 2.5, w - 12, 1.4);
      const m = X + w / 2; x.fillStyle = c.lg(x, 0, Y + 10, 0, Y + 38, [[0, "#EEF1F5"], [1, "#7A828E"]]); o(x, m - 24, Y + 10, 48, 28, 4); x.fillStyle = mo ? "#FFF3CF" : "#E9DFCB"; o(x, m - 21, Y + 13, 42, 22, 2); x.fillStyle = "#2A1B12"; x.font = "800 18px Nunito"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(so_, m, Y + 25);
      x.fillStyle = "rgba(4,2,8,.5)"; o(x, m - 27, Y + 52, 54, 10, 5); x.fillStyle = c.lg(x, 0, Y + 47, 0, Y + 57, [[0, "#FFFFFF"], [0.45, "#C9D0D9"], [1, "#59616D"]]); o(x, m - 27, Y + 47, 54, 9, 4.5);
    };
    const than = mk(TU.w + 40, TU.h + 24, (x) => {
      x.translate(4, 14); x.fillStyle = c.lg(x, TU.w, 0, TU.w + 26, 0, [[0, toi], [1, v.pha(d.m, "#0B0810", 0.84)]]); x.beginPath(); x.moveTo(TU.w - 2, 0); x.lineTo(TU.w + 26, -10); x.lineTo(TU.w + 26, TU.h - 12); x.lineTo(TU.w - 2, TU.h); x.fill();
      x.fillStyle = c.lg(x, 0, -12, 0, 2, [[0, v.pha(d.m, "#0B0810", 0.2)], [1, sang]]); x.beginPath(); x.moveTo(0, 1); x.lineTo(30, -10); x.lineTo(TU.w + 26, -10); x.lineTo(TU.w, 1); x.fill();
      x.fillStyle = c.lg(x, 0, 0, TU.w, 0, [[0, vua], [0.5, v.pha(d.m, "#0B0810", 0.2)], [1, toi]]); o(x, 0, 0, TU.w, TU.h, 6); x.fillStyle = "rgba(4,2,8,.45)"; o(x, 10, 14, TU.w - 20, TU.h - 28, 5); x.fillStyle = "rgba(255,255,255,.26)"; x.fillRect(6, 1.5, TU.w - 12, 1.6);
      for (let k = 0; k < K; k++) { const q = TU.o(k); mat(x, q.x, q.y, q.w, q.h, k + 1); }
    });
    // Ngăn đã kéo ra: lòng ngăn, bìa hồ sơ, mặt ngăn to hơn và thấp hơn một chút
    const mo = Array.from({ length: K }, (_, k) => mk(156, 136, (x) => { x.fillStyle = "#160D12"; x.beginPath(); x.moveTo(24, 8); x.lineTo(132, 8); x.lineTo(142, 36); x.lineTo(14, 36); x.fill(); [["#B87B3B", 9, 28], ["#DDA95E", 15, 84], ["#FBE0A6", 21, 48]].forEach(([m, y, t], j) => { x.fillStyle = m; o(x, 26 - j * 3, y, 104 + j * 6, 24, 2); o(x, t, y - 5, 32, 9, 3); }); mat(x, 12, 30, 132, 84, k + 1, true); }));
    return { than, mo, K: K_ };
  };

  const chieu = (el, ctx) => {
    const v = San.V, T = San.T, Z = v.S, it = San.it(), hat = v.hat(240), { Canh, Sang } = L360;
    el.innerHTML = `<div class="tt-che"></div><header class="va-dau"><b></b></header><div class="va-to"></div><aside class="va-vu"></aside><main class="va-chinh"></main><section class="va-hang"></section><div class="tt-vd" hidden></div>`;
    const E = { dau: $(".va-dau", el), hoi: $(".va-dau>b", el), to: $(".va-to", el), vu: $(".va-vu", el), chinh: $(".va-chinh", el), hang: $(".va-hang", el), vd: $(".tt-vd", el) }, sanE = document.createElement("div");
    let S = null, SD = null, SG = null, s = null, W = null, nen = null, nen2 = null, nenId = "", ca = "", canh = "", khung = "", loai_ = "", SP = {}, VAT = [], HG = [], mocAm = {}, VD = null, NG = [];
    const viet = (e, h) => { if (e._h !== h) { e._h = h; e.innerHTML = h; } }, mot = (k, f) => { if (!mocAm[k]) { mocAm[k] = 1; f(); } }, px = (n) => (n * S.w) / S.VW;
    sanE.className = "sn-nen2"; el.insertBefore(sanE, el.firstChild);
    // Tranh nền theo vụ; cảnh có tủ hồ sơ thì dùng sàn trống của cùng tranh
    const datNen = (id) => {
      if (nenId === id || !Canh) return; nenId = id; [nen, nen2].forEach((n) => n && n.huy && n.huy()); sanE.innerHTML = "";
      nen = Canh.dung(el, id, { vai: "chieu" }); el.insertBefore(sanE, el.firstElementChild.nextSibling); nen2 = Canh.dung(sanE, id, { vai: "san" }); const m = (Canh.get(id).mau || {}).phieu; if (m) { el.style.setProperty("--p1", m[0]); el.style.setProperty("--p2", m[1]); } if (nen.ngung) nen.ngung(canh === "dieutra");
    };

    /* --- Cảnh điều tra: tủ hồ sơ và cả tổ --- */
    const YT = 540, nCot = () => ctx.nDoi + 1, cotVu = () => (ctx.nDoi % 2 ? ctx.nDoi : ctx.nDoi / 2), rCot = () => S.VW / nCot(), cot = (i) => rCot() * ((i < cotVu() ? i : i + 1) + 0.5), kT = () => Math.min(1.12, rCot() / 340);
    // Cả tổ đứng trước tủ: thử một, hai, ba hàng, lấy cách cho người to nhất
    const xepTo = () => {
      HG = ctx.doi.map((d, i) => {
        const l = d.nguoi.filter((x) => x.on).slice(0, 24), rong = rCot() * 0.92, [cao, hang, c1, o] = [1, 2, 3].map((h) => { const c = Math.ceil(l.length / h) || 1, o = Math.min(128, rong / c); return [Math.min(o * 1.32, 276 / h - 10), h, c, o]; }).sort((p, q) => q[0] - p[0])[0];
        return l.map((x, j) => { const h = Math.floor(j / c1), dong = Math.min(c1, l.length - h * c1); return { ma: v.gon(x.av), ten: x.ten, x: cot(i) + ((j % c1) - (dong - 1) / 2) * o, y: (hang === 1 ? 776 : 828 - (hang - 1 - h) * (cao + 9)), cao, pha: (j * 0.37 + i * 0.21) % 1, kieu: o > 104 ? ["soi", "thuong", "chi", "thuong"][u.hash(x.uid) % 4] : "thuong" }; });
      });
    };
    const veDieuTra = (x, dt, t) => {
      const k = kT(), nd = so(s.need), to = u.get(ctx.D, "san/kq/to") || {};
      ctx.doi.forEach((d, i) => {
        const o = NG[i] || (NG[i] = { n: -1, luc: [], vui: 0 }), y = toMo(to[d.i]), n = Math.min(K, y.giu.length), id = `${d.i}|${(S.K * k).toFixed(2)}`, tu = SP[id] || (SP[id] = dungTu(d, Math.min(2, S.K * k))), X0 = cot(i) - ((TU.w + 22) / 2) * k, Y0 = YT - TU.h * k, w = (c, m) => (c.width / tu.K) * k * m;
        if (o.n < 0) o.n = n; else while (o.n < n) { o.luc[o.n] = t; moNgan(i, o.n); o.n++; o.vui = 2.6; }
        o.vui = Math.max(0, o.vui - dt); Z.bong(x, cot(i), YT - 10, 150 * k, 34, 0, 0.85); Z.den(x, cot(i), YT - TU.h * k * 0.5, 330 * k, d.s, 0.14 + Math.min(1, o.vui) * 0.22);
        x.drawImage(tu.than, X0 - 4 * k, Y0 - 14 * k, w(tu.than, 1), (tu.than.height / tu.K) * k);
        for (let j = 0; j < n; j++) { const q = TU.o(j), e = o.luc[j] == null || it ? 1 : kep((t - o.luc[j]) / 0.5, 0, 1), z = 1 + (e < 1 ? Math.sin(e * 3.14) * 0.1 : 0), c = tu.mo[j], W1 = (c.width / tu.K) * k * z, H1 = (c.height / tu.K) * k * z, cx = X0 + (q.x + q.w / 2) * k, cy = Y0 + (q.y + 46) * k; x.globalAlpha = e < 0.2 ? e * 5 : 1; x.drawImage(c, cx - W1 / 2, cy - H1 * 0.56, W1, H1); x.globalAlpha = 1; Z.den(x, cx, cy - 34 * k, 74 * k, "#FFC96A", (0.3 + (e < 1 ? (1 - e) * 0.7 : 0.05 * Math.sin(t * 1.7 + j))) , 0.7); }
        if (n < K) { const q = TU.o(n), p = nd[d.i] > 0 ? (y.r % nd[d.i]) / nd[d.i] : 0; o.p = o.p == null ? p : o.p + (p - o.p) * Math.min(1, dt * 5); const X = X0 + q.x * k, Y = Y0 + q.y * k, w1 = q.w * k, h1 = q.h * k; x.strokeStyle = d.s; x.globalAlpha = 0.55 + 0.35 * Math.sin(t * 3); x.lineWidth = 3 * k; x.beginPath(); x.roundRect(X - 1, Y - 1, w1 + 2, h1 + 2, 6 * k); x.stroke(); x.globalAlpha = 1; x.fillStyle = "rgba(4,2,8,.7)"; x.beginPath(); x.roundRect(X + 8 * k, Y + h1 - 13 * k, w1 - 16 * k, 8 * k, 4 * k); x.fill(); if (o.p > 0.02) { x.fillStyle = "#FFE3A0"; x.beginPath(); x.roundRect(X + 8 * k, Y + h1 - 13 * k, (w1 - 16 * k) * o.p, 8 * k, 4 * k); x.fill(); } }
        VAT.push({ loai: "tủ", ten: d.ten, x: X0, y: Y0 - 12 * k, w: (TU.w + 26) * k, h: (TU.h + 12) * k });
        (HG[i] || []).forEach((q) => { const kieu = o.vui > 0 ? "reo" : q.kieu, hinh = v.nv(q.ma, { tt: kieu, co: 120, mau: d.m, sang: SANG_ }) || v.nv(q.ma, { tt: "thuong", co: 120, mau: d.m, sang: SANG_ }), nay = o.vui > 0 && !it ? Math.abs(Math.sin(t * 6 + q.pha * 3)) * 9 : 0; Z.bong(x, q.x, q.y - 1, q.cao * 0.2, 10, 0, 0.55); v.datNv(x, hinh, q.x, q.y - nay, q.cao, { mau: d.m }); VAT.push({ loai: "người", ten: q.ten, hinh, X: q.x, Y: q.y, cao: q.cao }); });
      });
    };
    const SANG_ = { mau: "#FFD79A", x: 0.1, y: -1, toi: "#0B1030", toiMo: 0.32 };
    // Một ngăn vừa mở: đèn của tổ ấy bừng lên, hồ sơ bay ra
    const moNgan = (i, j) => {
      const d = ctx.doi[i], k = kT(), q = TU.o(j), X = cot(i) - ((TU.w + 22) / 2) * k + (q.x + q.w / 2) * k, Y = YT - TU.h * k + (q.y + 20) * k; T.go(null, 1, 0.7); T.day(T.NG[3 + (j % 5)], 0.16, null, 0.7); if (it) return;
      hat.ban(X, Y, 16, { c: ["#FFF3D0", "#F2C27E"], v: 420, g: -1.57, xoe: 1.3, cao: 20, n: 620, r: 5, s: 1, l: "giay" }); if (!SD) return;
      SD.den("d" + i, { manh: 0.95 }); setTimeout(() => SD && canh === "dieutra" && SD.den("d" + i, { manh: 0.32 }), 900); SG.vong(px(X), px(Y), { mau: "#FFE3A0", co: px(360), t: 700 }).no(px(X), px(Y), { mau: d.s, co: px(300), t: 620 });
    };
    const ve = (x, dt, t, st) => { S = st; VAT = []; Z.nhe = st.net < 0.99; if (canh === "dieutra" && s) veDieuTra(x, dt, t); hat.ve(x, dt); };

    /* --- Hàng nhãn: từng tổ và đồng hồ, thẳng hàng, cách đều, thẳng cột với tủ --- */
    const veTo = (gio) => {
      const to = u.get(ctx.D, "san/kq/to") || {}, ph = u.get(ctx.D, "san/ph/1") || {}, N = ctx.doi.map((d) => toMo(to[d.i]).giu.length), max = Math.max(...N, 0);
      if (E.to._n !== ctx.nDoi) { E.to._n = E.to.dataset.n = ctx.nDoi; const l = ctx.doi.map((d) => `<p data-i="${d.i}" style="--c:${d.m};--s:${d.s}"><i>${San.hieu(d.i)}</i><b>${d.ten}</b><span></span></p>`); l.splice(cotVu(), 0, `<p class="sn-gio"><b></b></p>`); E.to.innerHTML = l.join(""); E.vu.style.left = `${((cotVu() + 0.5) / nCot()) * 100}%`; E.vu.style.setProperty("--w", `${100 / nCot()}%`); }
      ctx.doi.forEach((d, i) => { const e = $(`[data-i="${d.i}"]`, E.to), l = d.nguoi.filter((x) => x.on || (ph[d.i] || {})[x.uid] != null).length, c = d.nguoi.filter((x) => (ph[d.i] || {})[x.uid] != null).length; if (!e) return; viet($("span", e), canh === "hop" ? `<svg viewBox="0 0 24 24" role="img" aria-label="đã chọn"><path d="M4 13l5 5L20 6"/></svg>${c}<small>/${l}</small>` : `${N[i]}<small>/${K}</small>`); e.classList.toggle("dan", canh === "dieutra" && N[i] === max && max > 0 && N.filter((x) => x === max).length < ctx.nDoi); });
      const g = $(".sn-gio", E.to), c = Math.ceil(gio); viet(g.firstChild, `${Math.floor(c / 60)}:${u.pad(c % 60)}`); g.classList.toggle("gap", c <= 10);
    };

    /* --- Từng cảnh --- */
    const datCanh = (k) => {
      if (canh === k) return; canh = k; el.dataset.canh = k; khung = loai_ = ""; L360.AN && L360.AN.diu && L360.AN.diu(k === "hop"); /* các tổ bàn bạc thì nhạc lắng xuống */ E.dau.hidden = k !== "pha"; E.to.hidden = !/dieutra|hop/.test(k); E.vu.hidden = k !== "dieutra"; E.hang.hidden = !/mo|hop|pha/.test(k); E.hang.classList.remove("cuoi"); E.chinh.hidden = !/mo|hop|pha/.test(k); E.vd.hidden = k !== "ket"; if (k !== "pha") u.$$(".va-the", E.hang).forEach((x) => { x.className = "va-the"; viet($("em", x), ""); });
      if (nen && nen.ngung) nen.ngung(k === "dieutra"); sanE.classList.toggle("hien", k === "dieutra" || k === "ket"); if (k === "dieutra") xepTo();
      if (SD) { for (let i = 0; i < 6; i++) SD.den("d" + i, k === "dieutra" && i < ctx.nDoi ? { x: px(cot(i)), y: -20, tx: px(cot(i)), ty: px(YT), rong: px(380 * kT()), mau: San.DOI[i].s, manh: 0.32 } : null); SD.tia("dap", null); }
    };
    const hoSo = (h) => { viet(E.chinh, `<section class="sn-khung va-kh">${h}</section>`); vua(); };
    const vua = () => { const e = E.chinh.firstElementChild; if (!e) return; let z = 1; e.style.setProperty("--z", 1); while (e.offsetHeight > E.chinh.clientHeight + 1 && z > 0.6) e.style.setProperty("--z", (z -= 0.04).toFixed(2)); };
    const thes = (ds) => ds.map((i) => $(`.va-the[data-i="${i}"]`, E.hang));
    const pha = (e) => {
      const B = buocPha(W), n = Math.min(B.length, Math.floor(e / NHO)), k = `${s.t}|${n}`;
      if (khung !== k) {
        khung = k; loai_ = ""; E.hang.classList.toggle("cuoi", n >= B.length); const bo = new Set(B.slice(0, n).flatMap((b) => b.loai)), m = n < B.length ? W.mm[B[n].i] : null;
        u.$$(".va-the", E.hang).forEach((x) => { const i = Number(x.dataset.i); x.className = `va-the ${bo.has(i) ? "bo" : ""} ${!m && i === W.dap ? "dung" : ""}`; viet($("em", x), m && !bo.has(i) ? W.V.dd[m.d][W.V.o[i][m.d]] : ""); });
        if (m) { hoSo(`<i class="sn-vien">Manh mối ${n + 1}</i><h2>${m.tx}</h2><p class="loai">Loại: <b>${nho1(W.V.dd[m.d][m.g])}</b></p>`); T.vut(0.2); }
        else {
          const kl = so(s.kl), q = ctx.doi.filter((d) => d.nguoi.length); hoSo(`<i class="sn-vien">Đáp án</i><h1>${W.V.ds[W.dap]}</h1><p>${W.V.ket}</p><div class="va-chip">${q.map((d) => `<span class="${kl[d.i] === W.dap ? "ok" : ""}" style="--c:${d.m}"><i>${San.hieu(d.i)}</i>${d.ten} <b>${kl[d.i] === W.dap ? "chỉ đúng" : kl[d.i] < 0 || kl[d.i] == null ? "chưa chọn" : "chỉ nhầm"}</b></span>`).join("")}</div>`); T.thang(); T.do();
          const x = thes([W.dap])[0], g = el.getBoundingClientRect(), r = x.getBoundingClientRect(), X = r.left - g.left + r.width / 2, Y = r.top - g.top + r.height / 2; if (SD) { if (!it) { SD.tia("dap", { x: X, y: Y, co: r.width * 4.4, mau: "#FFD98A", manh: 0.62 }); SG.vong(X, Y, { mau: "#FFE3A0", co: r.width * 3, t: 900 }); [[0.05, -66], [0.95, -114]].forEach(([p, goc]) => SG.phao(S.w * p, S.h, { goc, luc: 1.2 * px(1), so: 60, mau: ["#FFE08A", "#FFFFFF", "#FF8A5C", "#7CC4FF"] })); } }
        }
      }
      if (n < B.length && e - n * NHO > 2 && loai_ !== k) { loai_ = k; E.chinh.firstElementChild.classList.add("da-loai"); thes(B[n].loai).forEach((x, j) => setTimeout(() => { if (khung !== k) return; x.classList.add("bo", "moi"); T.va(0.32); if (SG && !it) { const g = el.getBoundingClientRect(), r = x.getBoundingClientRect(); SG.no(r.left - g.left + r.width / 2, r.top - g.top + r.height * 0.45, { mau: "#FF6A4A", co: r.width * 1.7, t: 480 }); } }, j * 170)); }
    };
    const ket = () => {
      const k = `${s.t}`; if (khung === k) return; khung = k; const R = tinh(ctx), dung = R.doi.filter((d) => d.dung), ds = ctx.nguoi.slice().sort((a, b) => R.hs[b.uid].sao - R.hs[a.uid].sao).slice(0, 3); VD && VD.huy();
      VD = v.vinhDanh(el, E.vd, { h1: dung.length > 1 ? `${dung.length} tổ phá được án` : dung.length ? `${dung[0].ten} phá án` : "Vụ án còn bỏ ngỏ", ts: R.doi.filter((d) => (ctx.doi[d.i] || { nguoi: [] }).nguoi.length).map((d) => ({ i: d.i, ten: San.DOI[d.i].ten, chu: `${d.mm} manh mối`, mo: !d.dung })), ds: ds.map((p) => ({ av: p.av, ten: p.ten, chu: `${R.hs[p.uid].mo} câu đúng${Number(R.hs[p.uid].chi) === W.dap ? ", chỉ đúng" : ""}` })), mau: dung.length ? [San.DOI[dung[0].i].m, San.DOI[dung[0].i].s] : ["#D99A1E", "#FFE08A"], SD, SG, S, con: () => khung === k && el.isConnected });
    };
    const nhip = () => {
      s = ctx.san; if (!S) return; if (!s) { datNen("phoden"); datCanh("cho"); return; }
      const e = (ctx.gio() - s.t) / 1000; el.classList.toggle("nghi", ctx.meta.status === "pause");
      if (ca !== s.v) { ca = s.v; W = vu(ctx); NG = []; datNen(NEN[W.V.id] || "phoden"); E.hang.innerHTML = W.V.ds.map((_, i) => the(W.V, i)).join(""); gan(E.hang, W.V); viet(E.hoi, W.V.hoi); viet(E.vu, `<h2>${W.V.hoi}</h2><div>${W.V.ds.map((x, i) => `<span data-i="${i}"><img alt="${x}"></span>`).join("")}</div>`); gan(E.vu, W.V); }
      datCanh(s.b); const con = s.d ? Math.max(0, s.d - Math.max(0, e)) : -1; if (!E.to.hidden) veTo(con); if (con > 0 && con <= 5) mot(`${s.t}|${Math.ceil(con)}`, () => T.go(null, 0, 0.5));
      if (s.b === "mo") { if (khung !== "mo") { khung = "mo"; hoSo(`<i class="sn-vien">${W.V.noi}</i><h1>${W.V.ten}</h1><p>${W.V.ke}</p><h2>${W.V.hoi}</h2>`); T.chieng(0.35); } }
      else if (s.b === "hop") { if (khung !== "hop") { khung = "hop"; hoSo(`<h1>Họp tổ</h1><p>Đọc manh mối của mình cho cả tổ nghe, gạch bỏ dần<br>rồi chọn một thẻ trên máy của em.</p><h2>${W.V.hoi}</h2>`); T.chieng(0.4); } }
      else if (s.b === "pha") pha(e); else if (s.b === "ket") return ket();
    };
    S = v.canh(el, { cao: 900, ve, trong: true, doi: () => (SP = {}) }); el.insertBefore(S.hop, E.dau); el.insertBefore($(".tt-che", el), S.hop);
    if (Sang) { const g = document.createElement("div"); g.className = "sn-sau"; el.insertBefore(g, S.hop); SD = Sang.lop(g); SG = Sang.lop(el, { z: 4 }); }
    const doU = () => { const r = el.getBoundingClientRect(); if (r.width < 10) return; el.style.setProperty("--u", Math.min(r.width / 1600, r.height / 825).toFixed(4)); if (canh === "dieutra") { const c = canh; canh = ""; datCanh(c); } vua(); }; doU(); const ro = new ResizeObserver(doU); ro.observe(el);
    let nguoiCu = ""; const h = setInterval(() => { nhip(); const k = ctx.nguoi.map((x) => x.uid + x.tm + (x.on ? 1 : 0) + x.av).join(); if (canh === "dieutra" && k !== nguoiCu) { nguoiCu = k; xepTo(); } }, 160);
    window.__vat = () => VAT.map((o) => { const k = S.w / S.VW, r = el.getBoundingClientRect(); if ("hinh" in o) { if (!o.hinh) return null; const b = v.hop(o.hinh), w = (o.cao * o.hinh.width) / o.hinh.height, x0 = o.lat ? 1 - b[2] : b[0]; return { loai: o.loai, ten: o.ten, x: r.left + (o.X - w / 2 + x0 * w) * k, y: r.top + (o.Y - o.cao * v.CHAN() + b[1] * o.cao) * k, w: (b[2] - b[0]) * w * k, h: (b[3] - b[1]) * o.cao * k }; } return { loai: o.loai, ten: o.ten, x: r.left + o.x * k, y: r.top + o.y * k, w: o.w * k, h: o.h * k }; }).filter(Boolean);
    L360.AN && L360.AN.phat && L360.AN.phat("vuan", { to: 0.45, moc: ctx.meta.at, gio: ctx.gio });
    return { capNhat: nhip, huy() { clearInterval(h); ro.disconnect(); VD && VD.huy(); SG && SG.huy(); SD && SD.huy(); S.huy(); [nen, nen2].forEach((n) => n && n.huy && n.huy()); window.__vat = null; L360.AN && L360.AN.diu && L360.AN.diu(false); el.innerHTML = ""; el.classList.remove("nghi"); delete el.dataset.canh; }, S };
  };

  /* ================= TỔNG KẾT ================= */
  const tinh = (ctx) => {
    const D = ctx.D || {}, s = ctx.san || {}, W = vu(ctx), kl = so(s.kl), to = u.get(D, "san/kq/to") || {}, n = ctx.meta.n || 0, hs = {}, cau = [], ph = u.get(D, "san/ph/1") || {};
    for (let i = 0; i < n; i++) { const c = { i, dung: 0, lam: 0, chacSai: 0 }; ctx.nguoi.forEach((x) => { const a = u.get(D, `ans/${x.uid}/1/${i}`); if (!a) return; const r = San.cham(ctx, i, a.v); if (r == null) return; c.lam++; if (r === 1) c.dung++; }); c.pt = c.lam ? Math.round((c.dung / c.lam) * 100) : null; cau.push(c); }
    ctx.nguoi.forEach((x) => { const an = u.get(D, `ans/${x.uid}/1`) || {}, d = Object.keys(dungCua(ctx, x.uid)).length, dau = Object.keys(an).filter((o) => Number(o) < A.L2 && San.cham(ctx, Number(o), an[o].v) === 1).length; hs[x.uid] = { dung: dau, lam: Object.keys(an).filter((o) => Number(o) < A.L2).length, mo: d, go: d - dau, chi: (ph[x.tm] || {})[x.uid], chacSai: 0 }; const h = hs[x.uid]; h.sao = d * 10 + (h.chi != null && Number(h.chi) === W.dap ? 25 : 0) + h.go; });
    const giai = [], da = new Set(), them = (ten, f, chu, min) => { const m = ctx.nguoi.filter((x) => !da.has(x.uid)).map((x) => [f(hs[x.uid]), x]).filter((y) => y[0] >= min).sort((a, b) => b[0] - a[0])[0]; if (m) (da.add(m[1].uid), giai.push({ ten, uid: m[1].uid, nguoi: m[1].ten, chu: chu(m[0]) })); };
    them("Góp nhiều câu đúng nhất", (o) => o.mo, (v) => `${v} câu`, 2); them("Kiên trì nhất", (o) => o.go, (v) => `sửa đúng ${v} câu`, 1); them("Thám tử nhạy bén", (o) => (Number(o.chi) === W.dap ? 1 + o.mo / 100 : 0), () => "chỉ đúng ngay", 1);
    const doi = ctx.doi.map((d) => { const x = toMo(to[d.i]); return { i: d.i, ten: `Tổ ${d.ten}`, mau: d.m, kl: kl[d.i] == null ? -1 : kl[d.i], dung: kl[d.i] === W.dap, mm: x.giu.length, diem: (kl[d.i] === W.dap ? 100 : 0) + x.giu.length * 5, r: x.r }; }).sort((a, b) => b.diem - a.diem || b.r - a.r);
    return { doi, cau, hs, giai, kho: cau.filter((c) => c.lam && c.pt < 75).sort((a, b) => a.pt - b.pt).slice(0, 2) };
  };
  San.vuan = { ten: "Vụ án 0 giờ", mo: San.get("vuan").mo, luat: San.get("vuan").luat, can: { doi: [2, 6], nhip: "hs" }, dan, chieu, may: (el, ctx) => San.vuanMay(el, ctx), tinh, _: { K, NHO, nho1, so, toMo, dungCua, buocPha, vu, oCau, HINH, anh } };
})();
