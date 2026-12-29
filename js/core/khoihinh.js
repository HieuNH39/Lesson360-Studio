/* Hình dựng từ dữ liệu: hình học, đồ thị trục số thật, lược đồ, hạt vi mô, mạch điện, lưu đồ, phép lai, lát cắt, nhạc, sân tập.
   Mỗi hình dựng MỘT lần thành danh sách nét (đơn vị inch, chữ tính bằng point), rồi:
     L360.KhoiHinh.svg(b, {w, h, nac, che, css})  → <svg> cho màn chiếu, máy học sinh, Word;
     L360.KhoiHinh.ppt(D, s, b, v, o)             → nét vẽ, chữ gốc của PowerPoint, sửa được từng nét;
     L360.KhoiHinh.kiem(b)                        → câu báo lỗi khoa học (rỗng là đạt); .san(gói) nạp nền lược đồ; .nac(b) số nấc.
   Trong nét: nac = nấc hiện (0 là hiện ngay); mau = tên màu trong bảng màu của bài. */
(function () {
  const L360 = window.L360;
  const u = L360.u || {};
  const arr = (x) => (Array.isArray(x) ? x : x == null || x === "" ? [] : [x]);
  const so = (x, d) => { const n = typeof x === "number" ? x : Number(String(x == null ? "" : x).replace(",", ".")); return isFinite(n) ? n : d; };
  const txt = (x) => (x == null ? "" : typeof x === "object" ? x.text || x.ten || x.chu || x.label || "" : String(x));
  const vn = (n, l) => String(l == null ? Math.round(n * 1e6) / 1e6 : Number(n.toFixed(l))).replace(".", ",").replace(/^-/, "−");
  const esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const f2 = (x) => Math.round(x * 100) / 100;
  const PI = Math.PI;

  /* ---------- Màu ---------- */
  const MAU0 = { dark: "#17324D", main: "#B8372B", gold: "#E3A72F", cam: "#B4531B", them: "#1F6F78", line: "#D9CDB4", card: "#FFFDF8", soft: "#F6EBD6", vang: "#FFF0C9", ink: "#24202E", muted: "#6A5F6E", ok: "#2F7A4D", trang: "#FFFFFF", bien: "#CFE3EC", dat: "#F0E4CC", vnam: "#F7D196", vienvn: "#9A5A2A", nuoc: "#2C6E9E", do: "#C8322B", xanh: "#2C5E8E" };
  const CSS = { dark: "--nd-toi", main: "--nd-chinh", gold: "--nd-nhan", cam: "--nd-phu", them: "--nd-them", line: "--nd-vien", card: "--nd-the", soft: "--nd-mem", vang: "--nd-vang", ink: "--nd-chu", muted: "--nd-mo", ok: "--nd-dung" };
  const DAY = ["main", "them", "cam", "xanh"];
  const mauSo = (n, d) => (n == null ? d || "dark" : typeof n === "string" && MAU0[n] ? n : DAY[(((Number(n) || 1) - 1) % 4 + 4) % 4]);
  function boMau(o) {
    const T = o && o.T;
    if (T) { const m = Object.assign({}, MAU0); Object.entries({ dark: "DARK", main: "MAIN", gold: "GOLD", cam: "CAM", them: "THEM", line: "LINE", card: "CARD", soft: "SOFT", vang: "VANGN", ink: "INK", muted: "MUTED", ok: "OK" }).forEach(([k, v]) => T[v] && (m[k] = "#" + String(T[v]).replace("#", ""))); return (c) => m[c] || c; }
    if (o && o.css) return (c) => (CSS[c] ? `var(${CSS[c]},${MAU0[c]})` : MAU0[c] || c);
    return (c) => MAU0[c] || c;
  }

  /* ---------- Bút vẽ: gom nét ---------- */
  function But(w, h) {
    const o = [];
    const B = { w, h, o, n: 0 };
    const them = (x, nac) => { x.nac = nac || 0; B.n = Math.max(B.n, x.nac); o.push(x); return x; };
    B.net = (P, q = {}, nac) => them(Object.assign({ t: "net", P }, q), nac);
    B.doan = (a, b, q, nac) => B.net([a, b], q, nac);
    B.tron = (x, y, rx, ry, q = {}, nac) => them(Object.assign({ t: "tron", x, y, rx, ry: ry == null ? rx : ry }, q), nac);
    B.chu = (s, x, y, q = {}, nac) => them(Object.assign({ t: "chu", s: String(s), x, y, pt: 20 }, q), nac);
    B.hop = (x, y, w1, h1, q = {}, nac) => them(Object.assign({ t: "hop", x, y, w: w1, h: h1 }, q), nac);
    B.hinhthoi = (cx, cy, w1, h1, q = {}, nac) => { B.net([[cx, cy - h1 / 2], [cx + w1 / 2, cy], [cx, cy + h1 / 2], [cx - w1 / 2, cy]], Object.assign({ kin: 1 }, q), nac); };
    return B;
  }
  const rongChu = (s, pt, b, f) => { const M = L360.Math, D = L360.DoChu; if (M && M.has(s)) return M.split(s).reduce((a, x) => a + (x.tex != null ? M.xep(x.tex, pt, { b }).w : D.rong(x.s, pt, (f === "H" ? "cam" : "cal") + (b ? "b" : ""))), 0); return D.rong(s, pt, (f === "H" ? "cam" : "cal") + (b ? "b" : "")); };
  const ngat = (s, w, pt, b, f) => (L360.Math && L360.Math.has(s) ? [s] : L360.DoChu.dong(s, w, pt, (f === "H" ? "cam" : "cal") + (b ? "b" : "")).map((x) => x.t.trim()));
  // cung elip → đường cong bậc ba
  function cung(cx, cy, rx, ry, a0, a1) {
    const n = Math.max(1, Math.ceil(Math.abs(a1 - a0) / (PI / 2))), d = (a1 - a0) / n, k = (4 / 3) * Math.tan(d / 4), P = [[cx + rx * Math.cos(a0), cy - ry * Math.sin(a0)]];
    for (let i = 0; i < n; i++) {
      const p = a0 + i * d, q = p + d;
      P.push([cx + rx * (Math.cos(p) - k * Math.sin(p)), cy - ry * (Math.sin(p) + k * Math.cos(p)), cx + rx * (Math.cos(q) + k * Math.sin(q)), cy - ry * (Math.sin(q) - k * Math.cos(q)), cx + rx * Math.cos(q), cy - ry * Math.sin(q)]);
    }
    return P;
  }
  // đường trơn qua các điểm
  function tron(P, kin) {
    const n = P.length;
    if (n < 3) return P.slice();
    const g = (i) => (kin ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))]), out = [P[0].slice()], m = kin ? n : n - 1;
    for (let i = 0; i < m; i++) { const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); out.push([b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]]); }
    return out;
  }

  /* ==================== 1. Hình học ==================== */
  const tiSo = (t) => { if (typeof t === "number") return t; const m = String(t).replace(",", ".").match(/^\s*(-?[\d.]+)\s*(?:[/:]\s*([\d.]+))?\s*$/); return m ? Number(m[1]) / Number(m[2] || 1) : 0.5; };
  function giaiDiem(b) {
    const D = {}, khai = b.diem || {}, loi = [], kh = Object.keys(khai);
    const V = { cong: (a, c) => [a[0] + c[0], a[1] + c[1]], tru: (a, c) => [a[0] - c[0], a[1] - c[1]], nhan: (a, k) => [a[0] * k, a[1] * k], cham: (a, c) => a[0] * c[0] + a[1] * c[1] };
    const giao = (p, d, q, e) => { const m = d[0] * e[1] - d[1] * e[0]; if (Math.abs(m) < 1e-9) return null; const t = ((q[0] - p[0]) * e[1] - (q[1] - p[1]) * e[0]) / m; return V.cong(p, V.nhan(d, t)); };
    const P = (n) => (Array.isArray(n) ? n.map(Number) : D[n]);
    const cd = (ds) => ds.every((n) => P(n));
    const dai = (a, c) => Math.hypot(a[0] - c[0], a[1] - c[1]);
    const tinh = (k) => {
      if (Array.isArray(k)) return k.length >= 2 && k.every((x) => isFinite(so(x, NaN))) ? k.slice(0, 2).map((x) => so(x)) : false;
      if (!k || typeof k !== "object") return false;
      if (k.tren) return cd(k.tren) ? V.cong(P(k.tren[0]), V.nhan(V.tru(P(k.tren[1]), P(k.tren[0])), tiSo(k.ti))) : null;
      if (k.giua) return cd(k.giua) ? V.nhan(V.cong(P(k.giua[0]), P(k.giua[1])), 0.5) : null;
      if (k.qua && k.songsong && k.cat) return cd([k.qua, ...k.songsong, ...k.cat]) ? giao(P(k.qua), V.tru(P(k.songsong[1]), P(k.songsong[0])), P(k.cat[0]), V.tru(P(k.cat[1]), P(k.cat[0]))) || false : null;
      if (k.qua && k.vuonggoc && k.cat) { if (!cd([k.qua, ...k.vuonggoc, ...k.cat])) return null; const d = V.tru(P(k.vuonggoc[1]), P(k.vuonggoc[0])); return giao(P(k.qua), [-d[1], d[0]], P(k.cat[0]), V.tru(P(k.cat[1]), P(k.cat[0]))) || false; }
      if (k.chan) { if (!cd([k.chan, ...k.xuong])) return null; const a = P(k.xuong[0]), d = V.tru(P(k.xuong[1]), a); return V.cong(a, V.nhan(d, V.cham(V.tru(P(k.chan), a), d) / (V.cham(d, d) || 1))); }
      if (k.giao) return cd(k.giao.flat()) ? giao(P(k.giao[0][0]), V.tru(P(k.giao[0][1]), P(k.giao[0][0])), P(k.giao[1][0]), V.tru(P(k.giao[1][1]), P(k.giao[1][0]))) || false : null;
      if (k.trongtam) return cd(k.trongtam) ? V.nhan(k.trongtam.map(P).reduce(V.cong), 1 / k.trongtam.length) : null;
      if (k.ngoaitiep) { if (!cd(k.ngoaitiep)) return null; const [a, c, e] = k.ngoaitiep.map(P), d1 = V.tru(c, a), d2 = V.tru(e, a); return giao(V.nhan(V.cong(a, c), 0.5), [-d1[1], d1[0]], V.nhan(V.cong(a, e), 0.5), [-d2[1], d2[0]]) || false; }
      if (k.noitiep) { if (!cd(k.noitiep)) return null; const [a, c, e] = k.noitiep.map(P), x = dai(c, e), y = dai(a, e), z = dai(a, c), t = x + y + z || 1; return [(x * a[0] + y * c[0] + z * e[0]) / t, (x * a[1] + y * c[1] + z * e[1]) / t]; }
      if (k.tructam) { if (!cd(k.tructam)) return null; const [a, c, e] = k.tructam.map(P), d1 = V.tru(e, c), d2 = V.tru(e, a); return giao(a, [-d1[1], d1[0]], c, [-d2[1], d2[0]]) || false; }
      if (k.tron) { const t = P(k.tron); if (!t) return null; const c = arr(b.tron).find((x) => x.tam === k.tron), r = k.r != null ? so(k.r) : c ? (c.r != null ? so(c.r) : P(c.qua) ? dai(t, P(c.qua)) : null) : 1; return r == null ? null : [t[0] + r * Math.cos((so(k.goc, 0) * PI) / 180), t[1] + r * Math.sin((so(k.goc, 0) * PI) / 180)]; }
      if (k.doixung) { if (!P(k.doixung)) return null; if (Array.isArray(k.qua)) { if (!cd(k.qua)) return null; const a = P(k.qua[0]), d = V.tru(P(k.qua[1]), a), h = V.cong(a, V.nhan(d, V.cham(V.tru(P(k.doixung), a), d) / (V.cham(d, d) || 1))); return V.tru(V.nhan(h, 2), P(k.doixung)); } return P(k.qua) ? V.tru(V.nhan(P(k.qua), 2), P(k.doixung)) : null; }
      if (k.tinhtien) return cd([k.tinhtien, ...arr(k.theo)]) ? V.cong(P(k.tinhtien), V.tru(P(k.theo[1]), P(k.theo[0]))) : null;
      return false;
    };
    let con = kh.slice();
    for (let v = 0; v < kh.length + 1 && con.length; v++) con = con.filter((n) => { let r; try { r = tinh(khai[n]); } catch (e) { r = false; } if (r === false) { loi.push(`Điểm ${n} khai chưa đúng`); return false; } if (r) D[n] = r; return !r; });
    con.forEach((n) => loi.push(`Điểm ${n} phụ thuộc điểm chưa có`));
    return { D, loi, P, V, giao, dai };
  }
  function hinhve(b, w, h) {
    const B = But(w, h), G = giaiDiem(b), { D, P, V } = G, ten = Object.keys(D);
    if (!ten.length) return B;
    const doan = arr(b.doan).map((x) => (Array.isArray(x) ? { d: x } : x)).filter((x) => x && arr(x.d).length === 2 && x.d.every(P));
    // khung nhìn
    let K = arr(b.khung).length === 4 ? b.khung.map(Number) : null;
    const all = ten.map((n) => D[n]);
    arr(b.tron).forEach((c) => { const t = P(c.tam), r = c.r != null ? so(c.r) : P(c.qua) ? G.dai(t, P(c.qua)) : 0; if (t) all.push([t[0] - r, t[1] - r], [t[0] + r, t[1] + r]); });
    arr(b.vecto).forEach((v) => { const q = Array.isArray(v.den) ? v.den.map(Number) : P(v.den); if (q) all.push(q); });
    const xs = all.map((p) => p[0]), ys = all.map((p) => p[1]), bb = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
    const kX = (bb[2] - bb[0]) * 0.12 + 0.01, kY = (bb[3] - bb[1]) * 0.14 + 0.01;
    if (!K || !(K[2] > K[0]) || bb[0] < K[0] - 1e-6 || bb[2] > K[2] + 1e-6 || bb[1] < K[1] - 1e-6 || bb[3] > K[3] + 1e-6 || (bb[2] - bb[0]) / (K[2] - K[0]) < 0.55) K = [bb[0] - kX, bb[1] - kY, bb[2] + kX, bb[3] + kY];
    const le = 0.38, tl = Math.min((w - 2 * le) / (K[2] - K[0]), (h - 2 * le) / (K[3] - K[1])), ox = (w - tl * (K[2] - K[0])) / 2, oy = (h - tl * (K[3] - K[1])) / 2;
    const X = (p) => [ox + (p[0] - K[0]) * tl, h - oy - (p[1] - K[1]) * tl];
    // nấc theo điểm
    const nac = {};
    arr(b.hien).forEach((g, i) => arr(g).forEach((n) => (nac[n] = i)));
    const nc = (...ds) => Math.max(0, ...ds.flat().map((n) => (typeof n === "string" ? nac[n] || 0 : 0)));
    const tam = V.nhan(ten.map((n) => D[n]).reduce(V.cong), 1 / ten.length);
    const NET = { dut: "dash", cham: "sysDot" };
    arr(b.to).forEach((t) => arr(t.d).every(P) && B.net(t.d.map((n) => X(P(n))), { kin: 1, fill: mauSo(t.mau, "gold"), tr: 72, c: null }, nc(t.d)));
    arr(b.tron).forEach((c) => { const t = P(c.tam); if (!t) return; const r = (c.r != null ? so(c.r) : P(c.qua) ? G.dai(t, P(c.qua)) : 0) * tl, [x, y] = X(t); if (r) B.tron(x, y, r, r, { c: mauSo(c.mau, "dark"), lw: 2.5, dash: NET[c.net] }, nc(c.tam, c.qua)); });
    arr(b.cung).forEach((c) => { const t = P(c.tam), a = P(c.tu), e = P(c.den); if (!t || !a || !e) return; const [x, y] = X(t), r = G.dai(t, a) * tl; let a0 = Math.atan2(a[1] - t[1], a[0] - t[0]), a1 = Math.atan2(e[1] - t[1], e[0] - t[0]); if (a1 < a0) a1 += 2 * PI; B.net(cung(x, y, r, r, a0, a1), { c: mauSo(c.mau, "main"), lw: 3, dash: NET[c.net] }, nc(c.tam, c.tu, c.den)); });
    const keo = (a, d, k0) => { const p = X(a), q = X(V.cong(a, d)), v = [q[0] - p[0], q[1] - p[1]], l = Math.hypot(...v) || 1, e = [v[0] / l, v[1] / l]; let t = 99; [[0, 0.1, -1], [0, w - 0.1, 1], [1, 0.1, -1], [1, h - 0.1, 1]].forEach(([i, m, s]) => { if (e[i] * s > 1e-6) t = Math.min(t, (m - p[i]) / e[i]); }); return [p[0] + e[0] * t * (k0 || 1), p[1] + e[1] * t * (k0 || 1)]; };
    arr(b.duongthang).forEach((x) => { const d = Array.isArray(x) ? x : x.d; if (!arr(d).every(P)) return; const a = P(d[0]), e = P(d[1]), v = V.tru(e, a); B.doan(keo(a, V.nhan(v, -1)), keo(a, v), { c: mauSo(x.mau, "dark"), lw: 2.25, dash: NET[x.net] }, nc(d)); });
    arr(b.tia).forEach((x) => { const d = Array.isArray(x) ? x : x.d; if (!arr(d).every(P)) return; B.doan(X(P(d[0])), keo(P(d[0]), V.tru(P(d[1]), P(d[0]))), { c: mauSo(x.mau, "dark"), lw: 2.5, dash: NET[x.net] }, nc(d)); });
    doan.forEach((x) => B.doan(X(P(x.d[0])), X(P(x.d[1])), { c: mauSo(x.mau, "dark"), lw: x.mau ? 3.5 : 2.75, dash: NET[x.net] }, nc(x.d)));
    arr(b.kihieu).forEach((k) => {
      if (k.vuong && k.vuong.every(P)) { const [a, o, c] = k.vuong.map((n) => X(P(n))), e = (p) => { const l = Math.hypot(p[0] - o[0], p[1] - o[1]) || 1; return [((p[0] - o[0]) / l) * 0.2, ((p[1] - o[1]) / l) * 0.2]; }, u1 = e(a), u2 = e(c); B.net([[o[0] + u1[0], o[1] + u1[1]], [o[0] + u1[0] + u2[0], o[1] + u1[1] + u2[1]], [o[0] + u2[0], o[1] + u2[1]]], { c: "main", lw: 2 }, nc(k.vuong)); }
      if (k.goc && k.goc.every(P)) {
        const [a, o, c] = k.goc.map((n) => X(P(n))); let a0 = Math.atan2(o[1] - a[1], a[0] - o[0]), a1 = Math.atan2(o[1] - c[1], c[0] - o[0]), d = a1 - a0; while (d > PI) d -= 2 * PI; while (d < -PI) d += 2 * PI;
        const n = Math.max(1, Math.min(3, so(k.net, 1) || 1)); for (let i = 0; i < n; i++) B.net(cung(o[0], o[1], 0.42 + i * 0.07, 0.42 + i * 0.07, a0, a0 + d), { c: mauSo(k.mau, "main"), lw: 2.25 }, nc(k.goc));
        if (k.chu) B.chu(k.chu, o[0] + 0.78 * Math.cos(a0 + d / 2), o[1] - 0.74 * Math.sin(a0 + d / 2), { pt: 19, c: mauSo(k.mau, "main"), b: 1, al: "c", va: "m" }, nc(k.goc));
      }
      arr(k.bang).forEach((s, i, ds) => { if (!arr(s).every(P)) return; const p = X(P(s[0])), q = X(P(s[1])), m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, e = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], v = Math.max(1, Math.min(3, so(k.vach, 1) || 1)); for (let j = 0; j < v; j++) { const z = (j - (v - 1) / 2) * 0.08; B.doan([m[0] + e[0] * z - e[1] * 0.11, m[1] + e[1] * z + e[0] * 0.11], [m[0] + e[0] * z + e[1] * 0.11, m[1] + e[1] * z - e[0] * 0.11], { c: "main", lw: 2.25 }, nc(s)); } });
      arr(k.songsong).forEach((s) => { if (!arr(s).every(P)) return; const p = X(P(s[0])), q = X(P(s[1])), l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, e = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], m = [p[0] + (q[0] - p[0]) * 0.56, p[1] + (q[1] - p[1]) * 0.56]; B.net([[m[0] - e[0] * 0.12 - e[1] * 0.1, m[1] - e[1] * 0.12 + e[0] * 0.1], m, [m[0] - e[0] * 0.12 + e[1] * 0.1, m[1] - e[1] * 0.12 - e[0] * 0.1]], { c: "main", lw: 2.5 }, nc(s)); });
    });
    arr(b.vecto).forEach((v) => { const a = P(v.tu), c = Array.isArray(v.den) ? v.den.map(Number) : P(v.den); if (!a || !c) return; const p = X(a), q = X(c), l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, n = [(q[1] - p[1]) / l, -(q[0] - p[0]) / l]; B.doan(p, q, { c: mauSo(v.mau, "main"), lw: 4, cuoi: 1 }, nc(v.tu, v.den)); if (v.chu) B.chu(v.chu, q[0] + n[0] * 0.3 + ((q[0] - p[0]) / l) * 0.05, q[1] + n[1] * 0.3, { pt: 22, c: mauSo(v.mau, "main"), b: 1, i: 1, al: "c", va: "m", f: "H" }, nc(v.tu, v.den)); });
    // điểm và tên điểm: chữ đặt về phía ngoài hình
    const an = new Set(arr(b.an)), nhanDiem = {};
    arr(b.nhan).forEach((n) => n && n.diem && (nhanDiem[n.diem] = txt(n.chu)));
    const hopT = [], deT = (x, y, w1, h1) => hopT.some((q) => x < q[0] + q[2] && q[0] < x + w1 && y < q[1] + q[3] && q[1] < y + h1);
    const canhCua = (n) => doan.filter((x) => x.d.includes(n)).map((x) => P(x.d[0] === n ? x.d[1] : x.d[0]));
    ten.forEach((n) => {
      const p = D[n], q = X(p), k = canhCua(n); let v = [0, 0];
      k.forEach((c) => { const d = V.tru(c, p), l = Math.hypot(...d) || 1; v = V.tru(v, [d[0] / l, d[1] / l]); });
      if (Math.hypot(...v) < 0.25) { const d = V.tru(p, tam), l = Math.hypot(...d); v = l > 0.01 ? [d[0] / l, d[1] / l] : [0.7, -0.7]; if (k.length >= 2) { const e = V.tru(k[0], p), m = Math.hypot(...e) || 1, x = [-e[1] / m, e[0] / m]; v = V.cham(x, d) >= 0 ? x : V.nhan(x, -1); } }
      const l = Math.hypot(...v) || 1;
      B.tron(q[0], q[1], 0.065, 0.065, { fill: "dark", c: "trang", lw: 1 }, nc(n));
      const chu = nhanDiem[n] || n;
      hopT.push([q[0] - 0.08, q[1] - 0.08, 0.16, 0.16]);
      if (!an.has(n)) { const r0 = nhanDiem[n] ? rongChu(nhanDiem[n], 20, 1, "H") / 2 : 0.12, x9 = q[0] + (v[0] / l) * (0.2 + r0 * 0.7), y9 = q[1] - (v[1] / l) * 0.27; hopT.push([x9 - r0 - 0.04, y9 - 0.16, 2 * r0 + 0.1, 0.32]); const rw = nhanDiem[n] ? rongChu(chu, 20, 1, "H") / 2 : 0.12; B.chu(chu, q[0] + (v[0] / l) * (0.2 + rw * 0.7), q[1] - (v[1] / l) * 0.27, { pt: 23, b: 1, i: 1, c: "dark", al: "c", va: "m", f: "H" }, nc(n)); }
    });
    arr(b.nhan).forEach((n) => {
      if (!n) return;
      if (arr(n.d).length === 2 && n.d.every(P)) { const p = X(P(n.d[0])), q = X(P(n.d[1])), m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; let e = [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; const t = X(tam); if (e[0] * (m[0] - t[0]) + e[1] * (m[1] - t[1]) < 0) e = [-e[0], -e[1]]; const rw = rongChu(txt(n.chu), 20, 1), r = Math.abs(e[0]) * (rw / 2) + Math.abs(e[1]) * 0.12 + 0.14; let cx = m[0] + e[0] * r, cy = m[1] + e[1] * r; tim: for (const k of [1, -1]) for (const z of [0, 0.12, 0.26]) for (const u1 of [0.5, 0.4, 0.6, 0.3, 0.7]) { const X1 = p[0] + (q[0] - p[0]) * u1 + e[0] * k * (r + z), Y1 = p[1] + (q[1] - p[1]) * u1 + e[1] * k * (r + z); if (!deT(X1 - rw / 2, Y1 - 0.14, rw, 0.28)) { cx = X1; cy = Y1; break tim; } } hopT.push([cx - rw / 2, cy - 0.14, rw, 0.28]); B.chu(txt(n.chu), cx, cy, { pt: 20, b: 1, c: mauSo(n.mau, "main"), al: "c", va: "m", nen: 1 }, nc(n.d)); }
      else if (arr(n.o).length === 2) { const q = X(n.o.map(Number)); B.chu(txt(n.chu), q[0], q[1], { pt: 21, b: 1, c: mauSo(n.mau, "main"), al: "c", va: "m" }, 0); }
    });
    return B;
  }
  function kiemHinh(b) {
    const G = giaiDiem(b), out = G.loi.slice(), L = [];
    arr(b.nhan).forEach((n) => { if (!n || arr(n.d).length !== 2 || !n.d.every(G.P)) return; const m = txt(n.chu).replace(/\$/g, "").match(/^\s*(\d+(?:[.,]\d+)?)\s*(cm|dm|m|mm|km)?\s*$/); if (m) L.push([n.d.join(""), Number(m[1].replace(",", ".")) * { cm: 1, dm: 10, m: 100, mm: 0.1, km: 1e5 }[m[2] || "cm"], G.dai(G.P(n.d[0]), G.P(n.d[1]))]); });
    if (L.length > 1) { const k = L[0][2] / L[0][1]; L.slice(1).forEach(([t, d, v]) => { const s = Math.abs(v / d / k - 1); if (s > 0.08) out.push(`Hình vẽ: đoạn ${t} ghi độ dài chưa đúng tỉ lệ với đoạn ${L[0][0]} (lệch ${Math.round(s * 100)}%)`); }); }
    arr(b.doan).forEach((x) => { const d = Array.isArray(x) ? x : (x || {}).d; arr(d).forEach((n) => typeof n === "string" && !G.D[n] && out.push(`Đoạn ${arr(d).join("")}: chưa khai điểm ${n}`)); });
    return out;
  }

  /* ==================== 2. Đồ thị trục số thật ==================== */
  // Bộ tính biểu thức một biến (không dùng eval)
  function bieuThuc(s) {
    const t = String(s || "").replace(/\s+/g, "").replace(/,/g, ".").replace(/[−–]/g, "-").replace(/·|×/g, "*").replace(/÷/g, "/").replace(/²/g, "^2").replace(/³/g, "^3").replace(/^y=/, "").replace(/(\d)([a-z(])/gi, "$1*$2").replace(/\)([a-z(\d])/gi, ")*$1").replace(/x\(/g, "x*(");
    let i = 0;
    const F = { sqrt: Math.sqrt, abs: Math.abs, sin: Math.sin, cos: Math.cos, tan: Math.tan, ln: Math.log, log: Math.log10, exp: Math.exp };
    const tong = () => { let a = tich(); while (t[i] === "+" || t[i] === "-") { const o = t[i++], p = a, q = tich(); a = o === "+" ? (x) => p(x) + q(x) : (x) => p(x) - q(x); } return a; };
    const tich = () => { let a = am(); while (t[i] === "*" || t[i] === "/") { const o = t[i++], p = a, q = am(); a = o === "*" ? (x) => p(x) * q(x) : (x) => p(x) / q(x); } return a; };
    const am = () => { if (t[i] === "-") { i++; const p = am(); return (x) => -p(x); } if (t[i] === "+") i++; return mu(); };
    const mu = () => { const p = goc(); if (t[i] === "^") { i++; const q = am(); return (x) => { const e = q(x), v = p(x); return v < 0 && e !== Math.round(e) ? (Math.abs((1 / e) % 2) === 1 ? -Math.pow(-v, e) : NaN) : Math.pow(v, e); }; } return p; };
    const goc = () => {
      if (t[i] === "(") { i++; const p = tong(); if (t[i++] !== ")") throw 0; return p; }
      let m = t.slice(i).match(/^\d*\.?\d+(?:e-?\d+)?/); if (m) { i += m[0].length; const v = Number(m[0]); return () => v; }
      m = t.slice(i).match(/^[a-z]+/i); if (!m) throw 0; i += m[0].length;
      if (F[m[0]]) { if (t[i] !== "(") throw 0; i++; const p = tong(); if (t[i++] !== ")") throw 0; return (x) => F[m[0]](p(x)); }
      if (m[0] === "x") return (x) => x; if (m[0] === "pi") return () => PI; if (m[0] === "e") return () => Math.E; throw 0;
    };
    try { const p = tong(); return i === t.length ? p : null; } catch (e) { return null; }
  }
  const buocDep = (d, n) => { const r = d / Math.max(2, n), p = Math.pow(10, Math.floor(Math.log10(r || 1))); return [1, 2, 2.5, 5, 10].map((k) => k * p).find((k) => k >= r * 0.999) || p; };
  function khop(kieu, P) {
    const n = P.length; if (n < 2) return null;
    if (/goc/.test(kieu)) { const k = P.reduce((a, p) => a + p[0] * p[1], 0) / (P.reduce((a, p) => a + p[0] * p[0], 0) || 1); return { f: (x) => k * x, k, b: 0 }; }
    if (/cong/.test(kieu) && n >= 3) { const S = (a, c) => P.reduce((z, p) => z + Math.pow(p[0], a) * Math.pow(p[1], c), 0), M = [[S(4, 0), S(3, 0), S(2, 0), S(2, 1)], [S(3, 0), S(2, 0), S(1, 0), S(1, 1)], [S(2, 0), S(1, 0), n, S(0, 1)]]; for (let i = 0; i < 3; i++) { let m = i; for (let j = i; j < 3; j++) if (Math.abs(M[j][i]) > Math.abs(M[m][i])) m = j; [M[i], M[m]] = [M[m], M[i]]; for (let j = 0; j < 3; j++) if (j !== i) { const k = M[j][i] / (M[i][i] || 1e-12); for (let q = i; q < 4; q++) M[j][q] -= k * M[i][q]; } } const [a, c, d] = [0, 1, 2].map((i) => M[i][3] / (M[i][i] || 1e-12)); return { f: (x) => a * x * x + c * x + d }; }
    const mx = P.reduce((a, p) => a + p[0], 0) / n, my = P.reduce((a, p) => a + p[1], 0) / n, k = P.reduce((a, p) => a + (p[0] - mx) * (p[1] - my), 0) / (P.reduce((a, p) => a + (p[0] - mx) ** 2, 0) || 1); return { f: (x) => k * x + my - k * mx, k, b: my - k * mx };
  }
  function duLieuDt(b) {
    const day = arr(b.day).filter((d) => d && arr(d.diem).length).map((d) => Object.assign({}, d, { P: d.diem.filter((p) => arr(p).length >= 2).map((p) => [so(p[0], NaN), so(p[1], NaN)]).filter((p) => p.every(isFinite)) })).filter((d) => d.P.length);
    const ham = arr(b.ham).map((h) => Object.assign({}, h, { f: bieuThuc(h.bt) }));
    const X = b.x || {}, Y = b.y || {}, px = day.flatMap((d) => d.P.map((p) => p[0])).concat(arr(b.danhdau).map((d) => so(arr(d.diem)[0], NaN)).filter(isFinite)), py = day.flatMap((d) => d.P.map((p) => p[1])).concat(arr(b.danhdau).map((d) => so(arr(d.diem)[1], NaN)).filter(isFinite));
    ham.forEach((h) => { if (h.tu != null) px.push(so(h.tu)); if (h.den != null) px.push(so(h.den)); });
    let x0 = X.min != null ? so(X.min) : Math.min(0, ...px), x1 = X.max != null ? so(X.max) : px.length ? Math.max(...px, 0) : 5;
    if (!px.length && X.min == null) x0 = -5;
    if (!(x1 > x0)) x1 = x0 + 1;
    const bx = so(X.buoc, 0) > 0 && (x1 - x0) / X.buoc <= 16 ? so(X.buoc) : buocDep(x1 - x0, 7);
    if (X.max == null) x1 = Math.ceil(x1 / bx - 1e-9) * bx; if (X.min == null) x0 = Math.floor(x0 / bx + 1e-9) * bx;
    ham.filter((h) => h.f).forEach((h) => { for (let i = 0; i <= 60; i++) { const x = (h.tu != null ? so(h.tu) : x0) + (((h.den != null ? so(h.den) : x1) - (h.tu != null ? so(h.tu) : x0)) * i) / 60, y = h.f(x); if (isFinite(y) && Math.abs(y) < 1e4) py.push(y); } });
    const sx = py.slice().sort((a, c) => a - c);
    let y0 = Y.min != null ? so(Y.min) : Math.min(0, sx[0] == null ? 0 : sx[0]), y1 = Y.max != null ? so(Y.max) : Math.max(0, sx.length ? sx[sx.length - 1] : 5);
    if (!(y1 > y0)) y1 = y0 + 1;
    const by = so(Y.buoc, 0) > 0 && (y1 - y0) / Y.buoc <= 14 ? so(Y.buoc) : buocDep(y1 - y0, 6);
    if (Y.max == null) y1 = Math.ceil(y1 / by - 1e-9) * by; if (Y.min == null) y0 = Math.floor(y0 / by + 1e-9) * by;
    return { day, ham, x0, x1, y0, y1, bx, by, k: b.khop && day.length ? khop(String(b.khop), day[0].P) : null };
  }
  function dothi(b, w, h) {
    const B = But(w, h), d = duLieuDt(b), X = b.x || {}, Y = b.y || {}, le = (s) => { const m = String(s).split(".")[1]; return m ? m.length : 0; }, lx = le(Math.round(d.bx * 1e8) / 1e8), ly = le(Math.round(d.by * 1e8) / 1e8);
    const nhanY = Math.max(...[d.y0, d.y1].map((v) => rongChu(vn(v, ly), 17))), L = Math.max(0.5, nhanY + 0.3), chuThich = d.day.filter((x) => x.ten).length + d.ham.filter((x) => x.ten).length > 1 || (d.day.some((x) => x.ten) && d.k);
    const tenX = [txt(X.ten), X.donvi ? `(${X.donvi})` : ""].filter(Boolean).join(" "), tenY = [txt(Y.ten), Y.donvi ? `(${Y.donvi})` : ""].filter(Boolean).join(" ");
    const T = 0.5, R = 0.35, Bm = 0.42 + (chuThich ? 0.42 : 0) + 0.32, px = (x) => L + ((x - d.x0) / (d.x1 - d.x0)) * (w - L - R), py = (y) => T + ((d.y1 - y) / (d.y1 - d.y0)) * (h - T - Bm), ox = px(Math.max(d.x0, Math.min(d.x1, 0))), oy = py(Math.max(d.y0, Math.min(d.y1, 0)));
    for (let x = Math.ceil(d.x0 / d.bx - 1e-6) * d.bx; x <= d.x1 + d.bx * 1e-6; x += d.bx) { B.doan([px(x), T], [px(x), h - Bm], { c: "line", lw: 0.75 }); if (Math.abs(x) > d.bx * 1e-6 || d.x0 >= 0) B.chu(vn(x, lx), px(x), oy + 0.2, { pt: 17, c: "ink", al: "c", va: "m", nen: d.y0 < 0 ? 1 : 0 }); }
    for (let y = Math.ceil(d.y0 / d.by - 1e-6) * d.by; y <= d.y1 + d.by * 1e-6; y += d.by) { B.doan([L, py(y)], [w - R, py(y)], { c: "line", lw: 0.75 }); if (Math.abs(y) > d.by * 1e-6) B.chu(vn(y, ly), ox - 0.1, py(y), { pt: 17, c: "ink", al: "r", va: "m", nen: d.x0 < 0 ? 1 : 0 }); }
    if (d.x0 < 0 || d.y0 < 0) B.chu("O", ox - 0.16, oy + 0.19, { pt: 18, i: 1, f: "H", c: "ink", al: "c", va: "m" });
    B.doan([L, oy], [w - 0.08, oy], { c: "dark", lw: 2.25, cuoi: 1 }); B.doan([ox, h - Bm], [ox, 0.12], { c: "dark", lw: 2.25, cuoi: 1 });
    if (tenX) B.chu(tenX, w - 0.08, oy + (d.y0 < 0 ? -0.24 : 0.52), { pt: 20, b: 1, c: "dark", al: "r", va: "m" }); if (tenY) B.chu(tenY, ox + 0.18, 0.22, { pt: 20, b: 1, c: "dark", al: "l", va: "m" });
    let nac = 0;
    const cham0 = [], hopN = [], de = (x, y, rw, rh) => x < 0 || x + rw > w || y < 0 || y + rh > h - 0.1 || hopN.some((q) => x < q[0] + q[2] && q[0] < x + rw && y < q[1] + q[3] && q[1] < y + rh) || cham0.some((q) => q[0] > x - 0.04 && q[0] < x + rw + 0.04 && q[1] > y - 0.02 && q[1] < y + rh + 0.02);
    B.o.forEach((q) => q.t === "chu" && hopN.push([q.x - (q.al === "r" ? 0.4 : 0.2), q.y - 0.12, 0.42, 0.24]));
    const datNhan = (t, x, y, q, n, thu) => { const rw = rongChu(t, q.pt, 1, q.f) + 0.06, rh = 0.32; let [px0, py0] = thu[0]; for (const [a, c] of thu) if (!de(x + a * 1 + (a < 0 ? -rw : 0), y + c - rh / 2, rw, rh)) { px0 = a; py0 = c; break; } const X0 = x + px0 + (px0 < 0 ? -rw : 0); hopN.push([X0, y + py0 - rh / 2, rw, rh]); B.chu(t, X0 + 0.03, y + py0, Object.assign({ al: "l", va: "m", nen: 1, b: 1 }, q), n); };
    const HUONG = [[0.16, -0.26], [-0.16, -0.26], [0.18, 0.28], [-0.18, 0.28], [0.22, 0], [-0.22, 0], [0.2, -0.55], [-0.2, -0.55], [0.2, 0.58], [-0.2, 0.58], [0.3, -0.85], [-0.3, -0.85]];
    const cat = (y) => y >= d.y0 - (d.y1 - d.y0) * 0.02 && y <= d.y1 + (d.y1 - d.y0) * 0.02;
    d.ham.forEach((g, i) => {
      if (!g.f) return; const c = mauSo(g.mau, DAY[i % 4]), a = Math.max(d.x0, g.tu != null ? so(g.tu) : d.x0), e = Math.min(d.x1, g.den != null ? so(g.den) : d.x1), Q = [[]]; if (i) nac++;
      for (let j = 0; j <= 90; j++) { const x = a + ((e - a) * j) / 90, y = g.f(x); if (isFinite(y) && cat(y)) Q[Q.length - 1].push([px(x), py(y)]); else if (Q[Q.length - 1].length) Q.push([]); }
      Q.filter((q) => q.length > 1).forEach((q) => { const it = q.filter((_, j) => j % 3 === 0 || j === q.length - 1); B.net(tron(it), { c, lw: 4 }, nac); q.forEach((z) => cham0.push(z)); });
      if (g.ten && !chuThich) { const q = Q.filter((z) => z.length > 1).pop(); if (q) { const p = q[Math.floor(q.length * 0.9)]; datNhan(g.ten, p[0], p[1], { pt: 20, c }, nac, [[-0.2, 0], [-0.25, -0.3], [0.2, 0], [0.2, 0.3], [-0.5, 0.2]]); } }
    });
    d.day.forEach((g, i) => {
      const c = mauSo(g.mau, DAY[(i + d.ham.length) % 4]), Q = g.P.map((p) => [px(p[0]), py(p[1])]); if (i) nac++;
      if (g.kieu === "duong") B.net(Q, { c, lw: 3.5 }, nac); if (g.kieu === "cong") B.net(tron(Q), { c, lw: 3.5 }, nac);
      Q.forEach((q) => B.tron(q[0], q[1], 0.09, 0.09, { fill: c, c: "trang", lw: 1.5 }, nac));
    });
    if (d.k) { nac++; const Q = []; for (let j = 0; j <= 30; j++) { const x = d.x0 + ((d.x1 - d.x0) * j) / 30, y = d.k.f(x); if (cat(y)) Q.push([px(x), py(y)]); } if (Q.length > 1) B.net(d.k.k != null ? [Q[0], Q[Q.length - 1]] : tron(Q), { c: "cam", lw: 3, dash: "dash" }, nac); if (d.k.k != null) { const p = Q[Math.floor(Q.length * 0.55)]; B.chu(`độ dốc ≈ ${vn(Number(d.k.k.toPrecision(3)))}`, p[0] + 0.2, p[1] + 0.3, { pt: 20, b: 1, c: "cam", al: "l", va: "m", nen: 1 }, nac); } }
    arr(b.danhdau).forEach((m, i) => { const p = arr(m.diem).map((v) => so(v, NaN)); if (p.length < 2 || !p.every(isFinite)) return; nac++; const q = [px(p[0]), py(p[1])]; if (m.giong) (B.doan(q, [q[0], oy], { c: "main", lw: 1.75, dash: "dash" }, nac), B.doan(q, [ox, q[1]], { c: "main", lw: 1.75, dash: "dash" }, nac)); B.tron(q[0], q[1], 0.1, 0.1, { fill: "main", c: "trang", lw: 1.5 }, nac); if (m.chu) datNhan(txt(m.chu), q[0], q[1], { pt: 20, c: "main" }, nac, HUONG); });
    if (chuThich) { let x = L; d.ham.map((g, i) => [g.ten, mauSo(g.mau, DAY[i % 4]), 0]).concat(d.day.map((g, i) => [g.ten, mauSo(g.mau, DAY[(i + d.ham.length) % 4]), g.kieu !== "duong" && g.kieu !== "cong"]), d.k ? [["Đường khớp", "cam", 0]] : []).filter((z) => z[0]).forEach(([t, c, cham]) => { cham ? B.tron(x + 0.2, h - 0.2, 0.09, 0.09, { fill: c, c: "trang", lw: 1 }) : B.doan([x, h - 0.2], [x + 0.4, h - 0.2], { c, lw: 4 }); B.chu(t, x + 0.5, h - 0.2, { pt: 18, al: "l", va: "m", c: "ink" }); x += 0.85 + rongChu(t, 18); }); }
    return B;
  }

  /* ==================== 3. Lược đồ ==================== */
  // Từ điển địa danh: tên → kinh độ, vĩ độ (địa danh lịch sử, địa lí thường gặp trong SGK)
  const DD0 = "Hà Nội|Thăng Long|Đông Kinh|Đông Đô:105.85,21.03;Cổ Loa:105.87,21.11;Đông Quan:105.84,21.04;Hải Phòng:106.68,20.86;Quảng Ninh|Hạ Long:107.08,20.95;Móng Cái:107.97,21.53;Lạng Sơn:106.76,21.85;Cao Bằng:106.26,22.67;Hà Giang:104.98,22.83;Tuyên Quang:105.21,21.82;Thái Nguyên:105.84,21.59;Bắc Kạn:105.83,22.15;Lào Cai:103.97,22.48;Sa Pa:103.84,22.34;Yên Bái:104.87,21.71;Lai Châu:103.46,22.39;Điện Biên|Điện Biên Phủ:103.02,21.39;Sơn La:103.91,21.33;Hoà Bình|Hòa Bình:105.34,20.82;Phú Thọ|Việt Trì:105.4,21.32;Phong Châu|Đền Hùng:105.32,21.37;Vĩnh Phúc|Vĩnh Yên:105.6,21.31;Mê Linh:105.72,21.19;Bắc Ninh:106.07,21.19;Bắc Giang:106.2,21.27;Yên Thế:106.12,21.5;Xương Giang:106.21,21.29;Chi Lăng:106.55,21.62;Hải Dương:106.32,20.94;Chí Linh:106.38,21.13;Vạn Kiếp:106.32,21.15;Hưng Yên:106.05,20.65;Phố Hiến:106.05,20.64;Bãi Sậy:106.03,20.88;Thái Bình:106.34,20.45;Nam Định:106.17,20.42;Thiên Trường:106.17,20.45;Hà Nam|Phủ Lý:105.92,20.54;Ninh Bình:105.97,20.25;Hoa Lư:105.91,20.29;Tam Điệp:105.92,20.15;Gián Khẩu:105.93,20.33;Hà Hồi:105.87,20.86;Ngọc Hồi:105.85,20.92;Đống Đa:105.82,21.01;Khương Thượng:105.82,21.0;Đầm Mực:105.83,20.94;Thanh Hoá|Thanh Hóa:105.78,19.81;Lam Sơn:105.41,19.92;Tây Đô|Thành nhà Hồ:105.6,20.08;Ba Đình:105.88,19.98;Biện Sơn:105.8,19.32;Nghệ An|Vinh:105.69,18.68;Kim Liên:105.56,18.67;Diễn Châu:105.6,18.98;Hà Tĩnh:105.9,18.34;Hương Khê:105.7,18.18;Phan Đình Phùng|Vụ Quang:105.5,18.3;Quảng Bình|Đồng Hới:106.62,17.47;Sông Gianh:106.45,17.72;Luỹ Thầy:106.6,17.45;Phong Nha:106.28,17.58;Quảng Trị|Đông Hà:107.1,16.8;Vĩnh Linh:107.0,17.05;Bến Hải|Hiền Lương|Vĩ tuyến 17:107.05,17.0;Khe Sanh:106.73,16.62;Huế|Phú Xuân|Thuận Hoá|Thuận Hóa|TP. Huế:107.58,16.46;Đà Nẵng:108.21,16.05;Hội An:108.33,15.88;Mỹ Sơn:108.12,15.76;Quảng Nam|Tam Kỳ:108.48,15.57;Trà Kiệu:108.24,15.82;Chu Lai:108.68,15.42;Núi Thành:108.62,15.44;Quảng Ngãi:108.8,15.12;Ba Tơ:108.73,14.77;Vạn Tường:108.77,15.27;Lý Sơn:109.12,15.38;Kon Tum:108.0,14.35;Đắk Tô:107.83,14.65;Gia Lai|Pleiku:108.0,13.98;An Khê|Tây Sơn thượng đạo:108.66,13.96;Tây Sơn hạ đạo|Tây Sơn|Kiên Mỹ:108.9,13.92;Đồ Bàn|Hoàng Đế:109.1,13.93;Bình Định|Quy Nhơn:109.22,13.77;Phú Yên|Tuy Hoà|Tuy Hòa:109.31,13.09;Khánh Hoà|Khánh Hòa|Nha Trang:109.19,12.24;Cam Ranh:109.16,11.92;Ninh Thuận|Phan Rang:108.99,11.57;Bình Thuận|Phan Thiết:108.1,10.93;Đắk Lắk|Buôn Ma Thuột|Buôn Mê Thuột:108.05,12.67;Đắk Nông|Gia Nghĩa:107.69,12.0;Lâm Đồng|Đà Lạt:108.44,11.94;Bình Phước|Đồng Xoài:106.89,11.53;Lộc Ninh:106.59,11.85;Phước Long:106.98,11.83;Tây Ninh:106.1,11.31;Bình Dương|Thủ Dầu Một:106.65,10.98;Củ Chi:106.49,11.0;Ấp Bắc:106.2,10.43;Đồng Nai|Biên Hoà|Biên Hòa:106.82,10.95;Xuân Lộc:107.25,10.93;Bà Rịa – Vũng Tàu|Bà Rịa - Vũng Tàu|Vũng Tàu:107.08,10.35;Côn Đảo:106.6,8.69;Thành phố Hồ Chí Minh|TP. Hồ Chí Minh|TP Hồ Chí Minh|Sài Gòn|Gia Định|Sài Gòn – Gia Định|Bến Nghé:106.68,10.78;Bến Nhà Rồng:106.71,10.77;Cần Giờ:106.95,10.41;Long An|Tân An:106.41,10.53;Tiền Giang|Mỹ Tho:106.36,10.36;Rạch Gầm:106.17,10.33;Xoài Mút:106.29,10.34;Rạch Gầm – Xoài Mút|Rạch Gầm - Xoài Mút:106.22,10.34;Cù lao Thới Sơn|Thới Sơn:106.33,10.33;Trà Tân:106.05,10.32;Bến Tre:106.38,10.24;Đồng Khởi|Mỏ Cày:106.33,10.13;Trà Vinh:106.34,9.93;Vĩnh Long:105.97,10.25;Đồng Tháp|Cao Lãnh:105.63,10.46;Sa Đéc:105.76,10.29;Óc Eo:105.15,10.25;An Giang|Long Xuyên:105.44,10.38;Châu Đốc:105.12,10.7;Kiên Giang|Rạch Giá:105.08,10.01;Hà Tiên:104.49,10.38;Phú Quốc:103.96,10.25;Cần Thơ:105.78,10.04;Hậu Giang|Vị Thanh:105.47,9.78;Sóc Trăng:105.97,9.6;Bạc Liêu:105.72,9.29;Cà Mau:105.15,9.18;Mũi Cà Mau:104.72,8.6;Hoàng Sa|Quần đảo Hoàng Sa:112.0,16.5;Trường Sa|Quần đảo Trường Sa:113.5,9.7;Song Tử Tây:114.33,11.43;Sinh Tồn:114.33,9.89;Bạch Long Vĩ:107.73,20.13;Cát Bà:107.05,20.73;Cô Tô:107.77,20.98;Vân Đồn:107.42,21.07;Bạch Đằng|Sông Bạch Đằng:106.78,20.93;Như Nguyệt|Sông Như Nguyệt|Sông Cầu:106.0,21.22;Đông Bộ Đầu:105.86,21.05;Hàm Tử:106.0,20.83;Chương Dương:105.92,20.85;Tây Kết:106.02,20.75;Tốt Động – Chúc Động:105.68,20.87;Pác Bó:106.05,22.98;Tân Trào:105.47,21.78;Việt Bắc:105.6,22.1;Định Hoá:105.65,21.92;Đông Khê:106.42,22.43;Thất Khê:106.47,22.27;Phan-xi-păng|Fansipan:103.78,22.3;Ngọc Linh:107.97,15.07;Bạch Mã:107.86,16.2;Đèo Hải Vân|Hải Vân:108.13,16.19;Đèo Ngang:106.48,17.95;Sông Hồng:105.0,21.6;Sông Đà:104.6,21.1;Sông Mã:105.2,20.1;Sông Cả:105.2,18.9;Sông Tiền:105.9,10.35;Sông Hậu:105.55,10.2;Đồng bằng sông Hồng:106.1,20.7;Đồng bằng sông Cửu Long:105.6,10.0;Tây Nguyên:108.1,13.2;Biển Đông:112.0,14.0;Vịnh Bắc Bộ:107.8,19.8;Vịnh Thái Lan:102.5,9.5;Trung Quốc|Bắc Kinh:116.4,39.9;Nam Kinh:118.8,32.06;Thượng Hải:121.47,31.23;Quảng Châu:113.26,23.13;Hồng Kông:114.17,22.32;Ma Cao:113.55,22.2;Quảng Tây|Nam Ninh:108.37,22.82;Vân Nam|Côn Minh:102.83,24.88;Hải Nam:109.8,19.2;Tây An|Trường An:108.94,34.34;Lạc Dương:112.45,34.62;Đài Bắc:121.56,25.04;Nhật Bản|Tô-ky-ô|Tokyo:139.7,35.68;Ki-ô-tô|Kyoto:135.77,35.01;Hi-rô-si-ma|Hiroshima:132.46,34.39;Na-ga-xa-ki|Nagasaki:129.87,32.75;Trân Châu Cảng:-157.95,21.36;Hàn Quốc|Xơ-un|Seoul:126.98,37.57;Bình Nhưỡng:125.75,39.03;Lào|Viêng Chăn:102.6,17.97;Luông Pha-băng:102.14,19.89;Campuchia|Phnôm Pênh|Phnom Penh:104.92,11.56;Ăng-co|Angkor:103.87,13.41;Xiêm|Thái Lan|Băng Cốc|Bangkok:100.5,13.75;A-út-thay-a|Ayutthaya:100.57,14.35;Mi-an-ma|Myanmar|Y-an-gun:96.17,16.87;Pa-gan:94.86,21.17;Ma-lai-xi-a|Malaysia|Cu-a-la Lăm-pơ|Kuala Lumpur:101.69,3.14;Ma-lắc-ca|Malacca:102.25,2.19;Xin-ga-po|Singapore:103.82,1.35;In-đô-nê-xi-a|Indonesia|Gia-các-ta|Jakarta:106.85,-6.2;Bô-rô-bu-đua:110.2,-7.61;Băng-đung:107.6,-6.9;Phi-líp-pin|Philippines|Ma-ni-la|Manila:120.98,14.6;Bru-nây|Brunei:114.94,4.9;Đông Ti-mo:125.57,-8.56;Ấn Độ|Niu Đê-li|New Delhi:77.2,28.6;Can-cút-ta:88.36,22.57;Bom-bay|Mumbai:72.88,19.08;Xri Lan-ca:79.86,6.93;Mông Cổ|U-lan Ba-to:106.9,47.9;Nga|Mát-xcơ-va|Moscow:37.62,55.75;Xanh Pê-téc-bua|Pê-tơ-rô-grát:30.3,59.94;Xta-lin-grát|Vôn-ga-grát:44.5,48.7;Anh|Luân Đôn|London:-0.13,51.51;Pháp|Pa-ri|Paris:2.35,48.86;Noóc-măng-đi:-0.7,49.35;Đức|Béc-lin|Berlin:13.4,52.52;Muy-ních:11.58,48.14;I-ta-li-a|Ý|Rô-ma|Rome:12.5,41.9;Vơ-ni-dơ:12.33,45.44;Phlo-ren-xơ:11.26,43.77;Tây Ban Nha|Ma-đrít|Madrid:-3.7,40.42;Bồ Đào Nha|Li-xbon|Lisbon:-9.14,38.72;Hy Lạp|A-ten|Athens:23.73,37.98;Xpác-ta:22.43,37.08;Thổ Nhĩ Kỳ|I-xtan-bun|Công-xtan-ti-nốp:28.98,41.01;Ba Lan|Vác-sa-va:21.01,52.23;Áo|Viên|Vienna:16.37,48.21;Hà Lan|Am-xtéc-đam:4.9,52.37;Bỉ|Brúc-xen:4.35,50.85;Thuỵ Sĩ|Giơ-ne-vơ:6.15,46.2;Xa-ra-ê-vô:18.41,43.86;Oa-téc-lô:4.4,50.68;Ai Cập|Cai-rô|Cairo:31.24,30.04;A-lếch-xan-đri-a:29.92,31.2;Mem-phít:31.25,29.85;Kênh đào Xuy-ê:32.35,30.5;Mũi Hảo Vọng:18.47,-34.36;Nam Phi:28.19,-25.75;Ê-ti-ô-pi-a:38.75,9.03;I-rắc|Bát-đa:44.36,33.31;Ba-bi-lon:44.42,32.54;Mec-ca:39.83,21.42;Giê-ru-xa-lem:35.22,31.77;I-ran|Tê-hê-ran:51.39,35.69;Hoa Kỳ|Oa-sinh-tơn|Washington:-77.04,38.9;Niu Oóc|New York:-74.0,40.71;Bô-xtơn:-71.06,42.36;Ca-li-phoóc-ni-a:-119.4,36.8;Cu-ba|La Ha-ba-na:-82.38,23.13;Mê-hi-cô:-99.13,19.43;Bra-xin:-47.9,-15.8;Pê-ru|Li-ma:-77.04,-12.05;Ô-xtrây-li-a|Úc|Can-bê-ra:149.13,-35.28;Xít-ni|Sydney:151.21,-33.87";
  const chuan = (t) => String(t || "").normalize("NFC").toLowerCase().replace(/^(thành phố|tp\.?|tỉnh|thị xã|huyện|quận|thành|đồn|cảng|núi|đèo|cửa)\s+(?=\S)/, "").replace(/[–—]/g, "-").replace(/\s*-\s*/g, "-").replace(/\s+/g, " ").trim();
  const boDau = (t) => chuan(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/[- ]/g, "");
  let DD = null;
  function tuDien() { if (DD) return DD; DD = { a: {}, b: {} }; DD0.split(";").forEach((x) => { const [t, v] = x.split(":"), p = v.split(",").map(Number); t.split("|").forEach((n) => { DD.a[chuan(n)] = p; const k = boDau(n); DD.b[k] = DD.b[k] && String(DD.b[k]) !== String(p) ? null : p; }); }); return DD; }
  function viTri(d) {
    const x = typeof d === "object" && d ? d : { ten: d };
    if (arr(x.toado).length === 2) return { p: x.toado.map((v) => so(v)), tu: 1 };
    const T = tuDien(); for (const n of [x.ten, x.nay, String(x.ten || "").replace(/\s*\([^)]*\)/, "")]) { if (!n) continue; const k = chuan(n); if (T.a[k]) return { p: T.a[k] }; const q = T.b[boDau(n)]; if (q) return { p: q }; }
    return null;
  }
  const NEN = { "viet-nam": [101.3, 7.7, 117.3, 23.75], "bac-bo": [101.7, 19.4, 109.4, 23.7], "trung-bo": [102.6, 10.7, 111.2, 20.4], "nam-bo": [103.0, 8.2, 109.8, 12.7], "dong-nam-a": [91, -11.5, 141, 29], "dong-a": [94, 16, 148, 54], "chau-a": [38, -11, 150, 58], "chau-au": [-12, 34, 45, 66], "the-gioi": [-168, -56, 180, 76] };
  const BD = () => window.L360_BANDO;
  const giaiMa = (s, k) => { const n = s.split(" ").map(Number), o = []; let x = 0, y = 0; for (let i = 0; i < n.length; i += 2) { x += n[i]; y += n[i + 1]; o.push([x / k, y / k]); } return o; };
  // Các địa danh nằm sát nhau (một trận đánh, một khúc sông): phóng to quanh cụm điểm cho dễ đọc
  function cumNho(b) {
    if (!NEN[b.nen] || b.nen === "the-gioi" || b._phong === false) return null;
    const P = arr(b.diem).concat(arr(b.mui).flatMap((m) => [m.tu, ...arr(m.qua), m.den])).map((d) => (d == null || Array.isArray(d) ? null : viTri(d))).filter(Boolean).map((x) => x.p);
    if (!P.length) return null;
    const x = P.map((p) => p[0]), y = P.map((p) => p[1]), a = [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)], N = NEN[b.nen];
    // Có địa danh nằm ngoài nền đã chọn: nới khung cho đủ
    if (a[0] < N[0] || a[1] < N[1] || a[2] > N[2] || a[3] > N[3]) { const lx = (Math.max(a[2], N[2]) - Math.min(a[0], N[0])) * 0.06, ly = (Math.max(a[3], N[3]) - Math.min(a[1], N[1])) * 0.06; return [Math.min(a[0] - lx, N[0]), Math.min(a[1] - ly, N[1]), Math.max(a[2] + lx, N[2]), Math.max(a[3] + ly, N[3])]; }
    if (P.length < 2 || !["bac-bo", "trung-bo", "nam-bo"].includes(b.nen)) return null;
    if (a[3] - a[1] > (N[3] - N[1]) * 0.42 || a[2] - a[0] > (N[2] - N[0]) * 0.42) return null;
    const cy = (a[1] + a[3]) / 2, cx = (a[0] + a[2]) / 2, ry = Math.max((a[3] - a[1]) * 0.95, ((a[2] - a[0]) * 0.95) / 1.42, 0.58);
    return [cx - ry * 1.42, cy - ry, cx + ry * 1.42, cy + ry];
  }
  function khungNen(b, w, h) {
    let K = arr(b.khung).length === 4 ? b.khung.map(Number) : cumNho(b) || NEN[b.nen] || null;
    if (!K) { const P = arr(b.diem).map(viTri).filter(Boolean).map((x) => x.p); if (!P.length) K = NEN["viet-nam"]; else { const x = P.map((p) => p[0]), y = P.map((p) => p[1]), a = [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; K = a[0] > 101 && a[2] < 115 && a[1] > 8 && a[3] < 24 ? NEN["viet-nam"] : a[0] > 90 && a[2] < 142 && a[1] > -12 && a[3] < 30 ? NEN["dong-nam-a"] : a[0] > 60 ? NEN["chau-a"] : NEN["the-gioi"]; } }
    let [x0, y0, x1, y1] = K; const cos = Math.cos((((y0 + y1) / 2) * PI) / 180), r = w / h, r0 = ((x1 - x0) * cos) / (y1 - y0);
    if (r > r0) { const d = ((y1 - y0) * r) / cos - (x1 - x0); x0 -= d * (b.nen === "viet-nam" || !b.nen ? 0.25 : 0.5); x1 = x0 + ((y1 - y0) * r) / cos; } else { const d = ((x1 - x0) * cos) / r - (y1 - y0); y0 -= d / 2; y1 += d / 2; }
    return { x0, y0, x1, y1, X: (p) => [((p[0] - x0) / (x1 - x0)) * w, ((y1 - p[1]) / (y1 - y0)) * h], rong: x1 - x0 };
  }
  // Nền vẽ sẵn (biển, đất liền, sông, quần đảo) → chuỗi các thẻ SVG theo điểm ảnh
  const nhoNen = {};
  function nenSvg(b, w, h, m) {
    const B = BD(); if (!B) return `<rect width="${f2(w * 96)}" height="${f2(h * 96)}" fill="${m("bien")}"/>`;
    const k = [b.nen, cumNho(b), b.khung, w, h, m("dark"), m("vnam")].join("|"); if (nhoNen[k]) return nhoNen[k];
    const K = khungNen(b, w, h), px = (r) => { const q = r.map((p) => K.X(p).map((v) => f2(v * 96))); return "M" + q.map((p) => p.join(" ")).join("L") + "Z"; }, W = w * 96, H = h * 96;
    let s = `<rect width="${f2(W)}" height="${f2(H)}" fill="${m("bien")}"/>`; const gan = K.x0 >= 98.8 && K.x1 <= 120.3 && K.y0 >= 6.2 && K.y1 <= 25.2;
    for (let i = 1; i < 14; i++) s += `<path d="M0 ${f2((H * i) / 14)}q${f2(W / 8)} -6 ${f2(W / 4)} 0t${f2(W / 4)} 0t${f2(W / 4)} 0t${f2(W / 4)} 0" fill="none" stroke="#fff" stroke-width="1.500" opacity=".28"/>`;
    const dat = `fill="${m("dat")}" stroke="#D3C09A" stroke-width="1.200" stroke-linejoin="round"`, lw = K.rong < 25 ? 2.6 : K.rong < 60 ? 1.6 : 1;
    if (gan) Object.values(B.lan).forEach((R) => (s += `<path d="${R.map((r) => px(giaiMa(r, 100))).join("")}" ${dat}/>`)); else B.tg.forEach((c) => c[0] !== "VNM" && (s += `<path d="${c[6].map((r) => px(giaiMa(r, 20))).join("")}" ${dat}/>`));
    const V = B.vn.map((r) => px(giaiMa(r, 100))).join("");
    if (K.rong < 60) s += `<path d="${V}" fill="none" stroke="#fff" stroke-width="9" opacity=".55" stroke-linejoin="round"/>`;
    s += `<path d="${V}" fill="${m("vnam")}" stroke="${m("vienvn")}" stroke-width="${lw}" stroke-linejoin="round"/>`;
    if (K.rong < 25) Object.values(B.song).forEach((L) => L.forEach((l) => { const q = giaiMa(l, 100); if (q.length > 1) s += `<path d="${px(q).replace(/Z$/, "")}" fill="none" stroke="#6FA6C4" stroke-width="${K.rong < 3 ? 9 : K.rong < 12 ? 3 : 2}" stroke-linecap="round" stroke-linejoin="round" opacity=".8"/>`; }));
    const dd = K.rong < 25 ? 3.2 : K.rong < 60 ? 1.9 : 1.1; B.dao.forEach((p) => { const [x, y] = K.X(p); if (x > 0 && y > 0 && x < w && y < h) s += `<circle cx="${f2(x * 96)}" cy="${f2(y * 96)}" r="${dd}" fill="${m("vnam")}" stroke="${m("vienvn")}" stroke-width="${K.rong < 25 ? 1.4 : 0.8}"/>`; });
    return (nhoNen[k] = s);
  }
  // Hình bao ôm sát một nhóm điểm, nới ra r inch
  function baoQuanh(P, r) {
    const Q = P.flatMap((p) => Array.from({ length: 10 }, (_, i) => [p[0] + r * Math.cos((i * PI) / 5), p[1] + r * Math.sin((i * PI) / 5)])).sort((a, c) => a[0] - c[0] || a[1] - c[1]);
    const nua = (L) => { const o = []; L.forEach((p) => { while (o.length > 1 && (o[o.length - 1][0] - o[o.length - 2][0]) * (p[1] - o[o.length - 2][1]) - (o[o.length - 1][1] - o[o.length - 2][1]) * (p[0] - o[o.length - 2][0]) <= 1e-9) o.pop(); o.push(p); }); return o.slice(0, -1); };
    return nua(Q).concat(nua(Q.slice().reverse()));
  }
  const theoDoan = (P, t) => { const L = P.slice(1).map((p, i) => Math.hypot(p[0] - P[i][0], p[1] - P[i][1])); let c = L.reduce((a, x) => a + x, 0) * t; for (let i = 0; i < L.length; i++) { if (c <= L[i]) { const k = c / (L[i] || 1); return [P[i][0] + (P[i + 1][0] - P[i][0]) * k, P[i][1] + (P[i + 1][1] - P[i][1]) * k]; } c -= L[i]; } return P[P.length - 1]; };
  const laCuLao = (d) => !!d && (d.kieu === "culao" || (d.kieu !== "tran" && /^(cù lao|cồn|bãi giữa|đảo)\s/i.test(txt(d))));
  // Cắt đa giác gọn trong khung chữ nhật
  function catKhung(P, x0, y0, x1, y1) {
    const cat = (Q, trong, giao) => { const o = []; Q.forEach((p, i) => { const a = Q[(i + Q.length - 1) % Q.length], A = trong(a), C = trong(p); if (A !== C) o.push(giao(a, p)); if (C) o.push(p); }); return o; };
    const gx = (v) => (a, c) => [v, a[1] + ((c[1] - a[1]) * (v - a[0])) / (c[0] - a[0])], gy = (v) => (a, c) => [a[0] + ((c[0] - a[0]) * (v - a[1])) / (c[1] - a[1]), v];
    return cat(cat(cat(cat(P, (p) => p[0] >= x0, gx(x0)), (p) => p[0] <= x1, gx(x1)), (p) => p[1] >= y0, gy(y0)), (p) => p[1] <= y1, gy(y1));
  }
  // Dòng sông trên sơ đồ: song = [[x%,y%],…] hoặc [{d:[[x%,y%],…], rong:%, ten}]; có mũi tên đường thuỷ, hoặc tên lược đồ nhắc tới sông, mà quên khai sông thì tự vẽ
  function dongSong(b, w, h) {
    const o = (p) => [(so(p[0]) / 100) * w, (so(p[1]) / 100) * h], hop = (p) => arr(p).length === 2 && p.every((v) => isFinite(so(v, NaN)));
    let S = arr(b.song); if (S.length && S.every(hop)) S = [{ d: S }];
    S = S.map((x) => (Array.isArray(x) ? { d: x } : x)).filter((x) => x && arr(x.d).filter(hop).length > 1).map((x) => ({ P: x.d.filter(hop).map(o), rong: (Math.max(4, Math.min(48, so(x.rong || 18, 18))) / 100) * h, ten: txt(x.ten || x.chu) }));
    if (S.length || b.nen !== "so-do") return S;
    const co = new Map(arr(b.diem).filter((d) => d && hop(d.o)).map((d) => [chuan(txt(d)), d.o])), tua = `${txt(b.title)} ${txt(b.caption)}`, coSong = /(^|[^\p{L}])(khúc sông|dòng sông|sông|cửa biển|kênh|rạch)\s+\p{Lu}/iu.test(tua); let Q = arr(b.mui).filter((m) => m && m.duong === "thuy").flatMap((m) => [m.tu, ...arr(m.qua), m.den]).map((d) => (hop(d) ? d : co.get(chuan(txt(d) || d)))).filter(Boolean);
    if (Q.length < 2 && coSong) Q = [...co.values()]; if (Q.length < 2) return [];
    const tenS = (tua.match(/sông\s+(\p{Lu}\p{L}*(?:\s+\p{Lu}\p{L}*)?)/u) || [])[1];
    const x = Q.map((p) => so(p[0])), y = Q.map((p) => so(p[1])), ngang = Math.max(...x) - Math.min(...x) >= Math.max(...y) - Math.min(...y), V = ngang ? y : x, t = Math.min(...V) + 3, d = Math.min(96, Math.max(...V) + 12), r = Math.max(16, Math.min(46, d - t)), g = (t + d) / 2;
    return [{ P: (ngang ? [[-4, g + 3], [28, g - 1], [62, g + 1], [104, g - 3]] : [[g + 3, -4], [g - 1, 28], [g + 1, 62], [g - 3, 104]]).map(o), rong: (r / 100) * (ngang ? h : w), ten: tenS ? `Sông ${tenS}` : "" }];
  }
  const TINH_LE = { "viet-nam": 0.958, "trung-bo": 0.88 };
  const coCum = (b) => !!cumNho(b) || arr(b.khung).length === 4;
  // Một đường cong (điểm và đoạn bậc ba) → các điểm cách đều để dò chỗ đè
  function mauDuong(P) {
    const o = []; let a = P[0];
    P.slice(1).forEach((p) => { const c = p.length === 6 ? p : [a[0], a[1], p[0], p[1], p[0], p[1]], n = Math.max(3, Math.ceil(Math.hypot(c[4] - a[0], c[5] - a[1]) / 0.12)); for (let i = 1; i <= n; i++) { const t = i / n, m = 1 - t; o.push([m * m * m * a[0] + 3 * m * m * t * c[0] + 3 * m * t * t * c[2] + t * t * t * c[4], m * m * m * a[1] + 3 * m * m * t * c[1] + 3 * m * t * t * c[3] + t * t * t * c[5]]); } a = [c[4], c[5]]; });
    return o;
  }
  // Đa giác → các dải ngang (để chữ trên biển tránh vùng tô)
  function daiNgang(G) {
    const y = G.map((p) => p[1]), o = []; for (let v = Math.min(...y); v < Math.max(...y); v += 0.16) { const X = []; G.forEach((p, i) => { const q = G[(i + 1) % G.length]; if ((p[1] <= v + 0.08) !== (q[1] <= v + 0.08)) X.push(p[0] + ((v + 0.08 - p[1]) / (q[1] - p[1])) * (q[0] - p[0])); }); if (X.length > 1) o.push([Math.min(...X), v, Math.max(...X) - Math.min(...X), 0.16]); }
    return o;
  }
  function luocdo(b, w, h, o = {}) {
    const B = But(w, h), sodo = b.nen === "so-do", K = sodo ? null : khungNen(b, w, h), nho = {};
    const trongO = (d) => { const x = typeof d === "object" && d ? d : null; return x && arr(x.o).length === 2 ? [(so(x.o[0]) / 100) * w, (so(x.o[1]) / 100) * h] : null; };
    arr(b.diem).forEach((d) => { if (!d) return; const q = trongO(d) || (!sodo && viTri(d) ? K.X(viTri(d).p) : null); if (q) nho[chuan(txt(d))] = q; });
    const tim = (d) => (Array.isArray(d) && d.length === 2 && d.every((v) => isFinite(so(v, NaN))) ? (sodo ? [(so(d[0]) / 100) * w, (so(d[1]) / 100) * h] : K.X(d.map(Number))) : trongO(d) || nho[chuan(txt(d) || d)] || (!sodo && viTri(d) ? K.X(viTri(d).p) : null));
    B.nen = sodo ? null : { b, w, h };
    // Vật cản: chữ, điểm, mũi tên, đảo, vùng tô. Mỗi nhãn chọn chỗ ít đè nhất trong các chỗ thử.
    const can = [], G0 = { chu: 60, diem: 26, mui: 4, dao: 12, vung: 0 }, GB = { chu: 60, diem: 26, mui: 6, dao: 14, vung: 18 };
    const chan = (k, x, y, w1, h1) => can.push({ k, x, y, w: w1, h: h1 });
    const phi = (x, y, w1, h1, G) => can.reduce((a, r) => { const e = r.k === "chu" ? 0.05 : 0, dx = Math.min(x + w1, r.x + r.w) - Math.max(x, r.x) + e, dy = Math.min(y + h1, r.y + r.h) - Math.max(y, r.y) + e * 0.6; return dx > 0.01 && dy > 0.01 && G[r.k] ? a + G[r.k] * (0.35 + Math.min(1, (dx * dy) / Math.min(w1 * h1, r.w * r.h))) : a; }, 0) + 90 * (Math.max(0, 0.05 - x) + Math.max(0, x + w1 - w + 0.05) + Math.max(0, 0.05 - y) + Math.max(0, y + h1 - h + 0.05));
    const chon = (C, w1, h1, G = G0) => C.reduce((t, c) => { const v = phi(c[0], c[1], w1, h1, G) + (c[2] || 0); return !t || v < t.v - 1e-6 ? { v, c } : t; }, null).c;
    // Chỗ gần đều kín: dò cả khung, chọn chỗ trống gần nhất, có gạch dẫn về vật
    const chonXa = (C, w1, h1, q) => { const c = chon(C, w1, h1), v0 = phi(c[0], c[1], w1, h1, G0); if (v0 < 14 || !q) return c; const L = []; for (let X = 0.08; X + w1 < w - 0.06; X += 0.22) for (let Y = 0.08; Y + h1 < h - 0.06; Y += 0.16) L.push([X, Y, 6 + Math.hypot(X + w1 / 2 - q[0], Y + h1 / 2 - q[1]) * 3, 1]); if (!L.length) return c; const x = chon(L, w1, h1), v1 = phi(x[0], x[1], w1, h1, G0); return v1 < v0 - 6 ? [x[0], x[1], 0, null, q] : c; };
    const danVe = (v, w1, h1, c, n) => { if (!v[4]) return; const q = v[4], x = Math.max(v[0], Math.min(v[0] + w1, q[0])), y = Math.max(v[1], Math.min(v[1] + h1, q[1])); if (Math.hypot(x - q[0], y - q[1]) > 0.12) B.doan(q, [x, y], { c, lw: 1.25 }, n); };
    const tenSong = [], tenVung = [], VUNGC = ["gold", "them", "cam", "main"];
    if (sodo) {
      B.hop(0, 0, w, h, { fill: "dat", c: "line", lw: 1 });
      const S = dongSong(b, w, h).map((g) => { const M = [g.P[0]].concat(mauDuong(tron(g.P))), r = g.rong / 2, N = M.map((p, i) => { const a = M[i - 1] || p, e = M[i + 1] || p, l = Math.hypot(e[0] - a[0], e[1] - a[1]) || 1; return [(-(e[1] - a[1]) / l) * r, ((e[0] - a[0]) / l) * r]; }); return { g, L: M.map((p, i) => [p[0] + N[i][0], p[1] + N[i][1]]), R: M.map((p, i) => [p[0] - N[i][0], p[1] - N[i][1]]) }; });
      const trongK = (p) => p[0] >= 0.02 && p[0] <= w - 0.02 && p[1] >= 0.02 && p[1] <= h - 0.02;
      S.forEach(({ L, R }) => [L, R].forEach((V) => { let c = []; const xong = () => { if (c.length > 1) B.net(c, { c: "#7FB2CC", lw: 3 }); c = []; }; V.forEach((p) => (trongK(p) ? c.push(p) : xong())); xong(); }));
      S.forEach(({ g, L, R }) => { const P = catKhung(L.concat(R.slice().reverse()), 0.015, 0.015, w - 0.015, h - 0.015); if (P.length > 2) B.net(P, { kin: 1, fill: "#A9D0E2" }); if (g.ten) tenSong.push(g); });
      arr(b.diem).forEach((d) => { if (!laCuLao(d)) return; const q = trongO(d); if (q) B.tron(q[0], q[1], Math.max(0.3, (so(d.rong || 21, 21) / 200) * w), Math.max(0.11, (so(d.cao || 8, 8) / 200) * h), { fill: "#DCE3B4", c: "#8FA05A", lw: 1.5 }); });
    }
    arr(b.vung).forEach((v, i) => {
      const P = arr(v.tinh).concat(arr(v.o).length && arr(v.o[0]).length === 2 ? v.o.map((q) => ({ o: q })) : []).map((t) => tim(typeof t === "object" ? t : { ten: t })).filter(Boolean); if (!P.length) return;
      const c = v.mau ? mauSo(v.mau) : VUNGC[i % 4], bao = baoQuanh(P, 0.24); B.net(tron(bao, 1), { kin: 1, fill: c, tr: 62, c, lw: 1.5, dash: "dash" }); daiNgang(bao).forEach((r) => chan("vung", ...r));
      const x = bao.map((p) => p[0]), y = bao.map((p) => p[1]); if (v.ten) tenVung.push({ ten: txt(v), a: [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)] });
    });
    const KD = { thudo: "sao", tran: "no", cancu: "co", cang: "vuong", thanh: "vuong", culao: "khong" };
    const D = arr(b.diem).filter(Boolean).map((d) => ({ d, q: tim(d), k: sodo && laCuLao(d) ? "khong" : KD[d.kieu] || "cham" })).filter((x) => x.q);
    D.forEach(({ q, k }) => { const r = { no: 0.2, sao: 0.18, vuong: 0.1, cham: 0.1 }[k]; if (r) chan("diem", q[0] - r, q[1] - r, 2 * r, 2 * r); else if (k === "co") chan("diem", q[0] - 0.05, q[1] - 0.38, 0.38, 0.42); });
    const MUI = [];
    arr(b.mui).forEach((m, i) => {
      const P = [m.tu, ...arr(m.qua), m.den].map(tim).filter(Boolean); if (P.length < 2) return; const dich = /dich|giac|địch/i.test(m.phe || ""), c = m.mau ? mauSo(m.mau) : dich ? "xanh" : "main";
      if (P.length === 2) { const [a, e] = P, d = [e[0] - a[0], e[1] - a[1]], l = Math.hypot(...d) || 1, k = Math.min(0.35, l * 0.14) * (i % 2 ? -1 : 1); P.splice(1, 0, [(a[0] + e[0]) / 2 - (d[1] / l) * k, (a[1] + e[1]) / 2 + (d[0] / l) * k]); }
      const z = P.length - 1, d = [P[z][0] - P[z - 1][0], P[z][1] - P[z - 1][1]], l = Math.hypot(...d) || 1; P[z] = [P[z][0] - (d[0] / l) * 0.13, P[z][1] - (d[1] / l) * 0.13];
      const T = tron(P), M = mauDuong(T); M.forEach((p) => chan("mui", p[0] - 0.05, p[1] - 0.05, 0.1, 0.1)); MUI.push({ m, T, M, c, dich, n: i + 1 });
    });
    // Tên biển, quần đảo
    if (!sodo) {
      const p1 = K.rong < 25 ? 14 : 13, trong = (p) => { const q = K.X(p); return q[0] > 0.3 && q[1] > 0.2 && q[0] < w - 0.3 && q[1] < h - 0.2 ? q : null; };
      const DAO = BD() ? BD().dao.map((p) => ({ p, q: K.X(p) })) : [], cum = (hs) => DAO.filter(({ p }) => p[1] > 14.5 === hs).map((x) => x.q), hs = trong([112.0, 16.5]), ts = trong([113.6, 9.7]);
      if (hs || ts) DAO.forEach(({ q }) => chan("dao", q[0] - 0.05, q[1] - 0.05, 0.1, 0.1));
      [[hs, "Quần đảo Hoàng Sa", cum(true)], [ts, "Quần đảo Trường Sa", cum(false)]].forEach(([q, t, C]) => {
        if (!q || K.rong > 120) return; const rw = rongChu(t, p1, 1) + 0.06, X = C.length ? C.map((p) => p[0]) : [q[0]], Y = C.length ? C.map((p) => p[1]) : [q[1]], x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y), gx = (v) => Math.max(0.05, Math.min(w - rw - 0.05, v)), cx = (x0 + x1) / 2 - rw / 2;
        const [x, y] = chon([[gx(cx), y1 + 0.1], [gx(cx), y0 - 0.52, 0.4], [gx(cx + 0.3), y1 + 0.1, 1], [gx(cx - 0.3), y1 + 0.1, 1.2], [gx(cx + 0.3), y0 - 0.52, 1.4], [gx(x1 + 0.1), (y0 + y1) / 2 - 0.2, 2], [gx(cx + 0.6), y1 + 0.1, 2.4], [gx(cx + 0.6), y0 - 0.52, 2.6]], rw, 0.42, GB);
        B.chu(t, x + rw / 2, y + 0.11, { pt: p1, b: 1, c: "do", al: "c", va: "m", cap: 1 }); B.chu("(Việt Nam)", x + rw / 2, y + 0.31, { pt: p1, b: 1, c: "do", al: "c", va: "m", cap: 1 }); chan("chu", x, y, rw, 0.42);
      });
      if (K.rong > 120) { const q = K.X([113, 13]), x = Math.min(w - 2.9, q[0] + 0.1); B.chu("Hoàng Sa, Trường Sa (Việt Nam)", x, q[1] + 0.02, { pt: 13, b: 1, c: "do", al: "l", va: "m", cap: 1, nen: 1 }); chan("chu", x, q[1] - 0.12, 2.8, 0.26); }
      else if (K.rong < 60) { const pt = K.rong < 25 ? 18 : 14, rw = rongChu("BIỂN ĐÔNG", pt, 1) + 0.1, hh = (pt * 1.25) / 72, C = [[112.4, 13.4], [113, 12.7], [113.6, 13.6], [113.2, 14.6], [114.4, 13], [115, 14.4], [112.2, 11.6], [111.4, 12.6]].map(trong).filter(Boolean).map((q, i) => [q[0] - rw / 2, q[1] - hh / 2, i * 0.3]); if (C.length) { const [x, y] = chon(C, rw, hh, GB); B.chu("BIỂN ĐÔNG", x + rw / 2, y + hh / 2, { pt, i: 1, b: 1, c: "#3D6E8C", al: "c", va: "m", cap: 1 }); chan("chu", x, y, rw, hh); } }
      // Nền vùng: khung phụ có hai quần đảo
      if (K.rong < 14 && !(hs && ts)) { const kw = 2.0, kh = 1.75, [kx, ky] = chon([[w - kw - 0.1, h - kh - 0.1], [w - kw - 0.1, 0.1, 0.1], [0.1, h - kh - 0.1, 0.2], [0.1, 0.1, 0.3]], kw, kh); B.hop(kx, ky, kw, kh, { fill: "bien", c: "vienvn", lw: 1.25 }); DAO.forEach(({ p }) => B.tron(kx + 1.42 + ((p[0] - 111) / 5) * 0.46, ky + 0.14 + ((17.2 - p[1]) / 9.4) * (kh - 0.28), 0.035, 0.035, { fill: "vnam", c: "vienvn", lw: 0.75 })); [["Quần đảo", 0.24], ["Hoàng Sa", 0.42], ["(Việt Nam)", 0.6], ["Quần đảo", 1.1], ["Trường Sa", 1.28], ["(Việt Nam)", 1.46]].forEach(([t, y]) => B.chu(t, kx + 0.68, ky + y, { pt: 13, b: 1, c: "do", al: "c", va: "m", cap: 1 })); chan("chu", kx, ky, kw, kh); }
    }
    // Thứ tự vẽ: mũi tên, kí hiệu điểm, rồi mọi nhãn chữ nằm trên cùng
    MUI.forEach(({ m, T, c, dich, n }) => B.net(T, { c, lw: K && K.rong > 60 ? 3.5 : 5, cuoi: 1, dash: dich ? "sysDash" : m.duong === "thuy" ? "lgDash" : undefined, bong: 1 }, n));
    D.forEach(({ q, k }) => {
      const c = k === "no" ? "do" : "dark";
      if (k === "no") B.net(Array.from({ length: 16 }, (_, i) => { const a = (i * PI) / 8, r = i % 2 ? 0.09 : 0.19; return [q[0] + r * Math.cos(a), q[1] + r * Math.sin(a)]; }), { kin: 1, fill: "#F0602A", c: "trang", lw: 1.25 });
      else if (k === "sao") B.net(Array.from({ length: 10 }, (_, i) => { const a = -PI / 2 + (i * PI) / 5, r = i % 2 ? 0.07 : 0.17; return [q[0] + r * Math.cos(a), q[1] + r * Math.sin(a)]; }), { kin: 1, fill: "do", c: "trang", lw: 1 });
      else if (k === "co") (B.doan([q[0], q[1]], [q[0], q[1] - 0.36], { c: "dark", lw: 2 }), B.net([[q[0], q[1] - 0.36], [q[0] + 0.3, q[1] - 0.27], [q[0], q[1] - 0.17]], { kin: 1, fill: "do", c: "gold", lw: 1 }));
      else if (k === "vuong") B.hop(q[0] - 0.075, q[1] - 0.075, 0.15, 0.15, { fill: c, c: "trang", lw: 1.25 });
      else if (k !== "khong") B.tron(q[0], q[1], 0.08, 0.08, { fill: c, c: "trang", lw: 1.25 });
    });
    D.forEach(({ d, q, k }) => {
      const t = txt(d), pt = K && K.rong > 60 ? 15 : 16, rw = rongChu(t, pt, 1) + 0.08, r = k === "no" ? 0.23 : 0.17, C = k === "khong" ? [[-rw / 2, -0.14], [-rw / 2, 0.16, 1], [-rw / 2, -0.44, 1.2]] : [[r, -0.14], [-rw - r, -0.14, 0.4], [-rw / 2, r - 0.05, 0.6], [-rw / 2, k === "co" ? -0.68 : -0.24 - r, 0.8], [0.1, 0.1, 1], [-rw - 0.1, 0.1, 1.1], [0.1, -0.4, 1.2], [-rw - 0.1, -0.4, 1.2], [0.1, 0.32, 2.4], [-rw - 0.1, 0.32, 2.4], [0.1, -0.62, 2.6], [-rw - 0.1, -0.62, 2.6]];
      const G = C.map(([dx, dy, g]) => [q[0] + dx, q[1] + dy, g || 0]); for (const R of [0.6, 0.95, 1.35]) for (let g = 0; g < 12; g++) { const a = (g * PI) / 6 - PI / 2; G.push([q[0] + R * Math.cos(a) - (Math.cos(a) < -0.3 ? rw : Math.cos(a) > 0.3 ? 0 : rw / 2), q[1] + R * Math.sin(a) - 0.14, 7 + R * 3, a]); }
      const v = chonXa(G, rw, 0.28, q), x = Math.max(0.04, Math.min(w - rw - 0.02, v[0])), y = v[1]; danVe(v, rw, 0.28, "dark"); if (v[3] != null) B.doan([q[0], q[1]], [Math.max(x, Math.min(x + rw, q[0])), y + (Math.sin(v[3]) > 0 ? 0.02 : 0.26)], { c: "dark", lw: 1.25 });
      chan("chu", x, y, rw, 0.28); B.chu(t, x + 0.04, y + 0.14, { pt, b: 1, c: k === "no" ? "do" : "dark", al: "l", va: "m", nen: 1, cap: 1 });
    });
    MUI.forEach(({ m, M, c, n }) => {
      const nh = [txt(m.moc), txt(m.chu)].filter(Boolean).join(" · "); if (!nh) return; const rw = rongChu(nh, 16, 1) + 0.18, hh = 0.29, C = [];
      for (const t of [0.5, 0.38, 0.62, 0.26, 0.74, 0.14, 0.86]) { const i = Math.max(1, Math.min(M.length - 2, Math.round(t * (M.length - 1)))), p = M[i], a = M[i - 1] || p, e = M[i + 1] || p, l = Math.hypot(e[0] - a[0], e[1] - a[1]) || 1, N = [-(e[1] - a[1]) / l, (e[0] - a[0]) / l]; for (const d of [0.1, 0.28, 0.6]) for (const g of [1, -1]) { const k = d + (Math.abs(N[0]) * rw) / 2 + (Math.abs(N[1]) * hh) / 2; C.push([Math.max(0.06, Math.min(w - rw - 0.06, p[0] + g * N[0] * k - rw / 2)), Math.max(0.06, Math.min(h - hh - 0.06, p[1] + g * N[1] * k - hh / 2)), Math.abs(t - 0.5) * 3 + d * 6]); } }
      const v = chonXa(C, rw, hh, M[Math.round((M.length - 1) / 2)]), [x, y] = v; danVe(v, rw, hh, c, n); B.hop(x, y, rw, hh, { fill: "trang", c, lw: 1.25, r: 0.06, s: nh, pt: 16, b: 1, mc: c }, n); chan("chu", x, y, rw, hh);
    });
    tenVung.forEach(({ ten, a }) => {
      const L = rongChu(ten, 16, 1) > 1.9 ? ngat(ten, 1.7, 16, 1) : [ten], rw = Math.max(...L.map((t) => rongChu(t, 16, 1))) + 0.1, hh = L.length * 0.27, cx = (a[0] + a[2]) / 2 - rw / 2, cy = (a[1] + a[3]) / 2 - hh / 2, C = [[cx, cy]];
      for (const t of [0.3, 0.7, 0.15, 0.85]) C.push([cx, a[1] + (a[3] - a[1]) * t - hh / 2, 0.6]); for (const d of [0.16, 0.45, 0.8, 1.2]) for (const y of [cy, a[1], a[3] - hh]) C.push([a[0] - rw - d, y, 3 + d * 4, 1], [a[2] + d, y, 3 + d * 4, 1]); C.push([cx, a[1] - hh - 0.12, 4], [cx, a[3] + 0.12, 4]);
      const v = chon(C, rw, hh), [x, y] = v; if (v[3]) { const trai = x < a[0]; B.doan([trai ? x + rw : x, y + hh / 2], [trai ? a[0] + 0.14 : a[2] - 0.14, Math.max(a[1] + 0.2, Math.min(a[3] - 0.2, y + hh / 2))], { c: "dark", lw: 1.25 }); }
      chan("chu", x, y, rw, hh); L.forEach((t, i) => B.chu(t, x + rw / 2, y + 0.135 + i * 0.27, { pt: 16, b: 1, c: "dark", al: "c", va: "m", nen: 1, cap: 1 }));
    });
    tenSong.forEach((g) => { const rw = rongChu(g.ten, 16, 1) + 0.1, r = g.rong * 0.3, C = []; [0.5, 0.35, 0.65, 0.2, 0.8, 0.1, 0.9].forEach((t, i) => { const q = theoDoan(g.P, t); [0, r, -r].forEach((d, j) => C.push([q[0] - rw / 2, q[1] + d - 0.14, i * 0.3 + j * 0.2])); }); const [x, y] = chon(C, rw, 0.28); chan("chu", x, y, rw, 0.28); B.chu(g.ten, x + rw / 2, y + 0.14, { pt: 16, i: 1, b: 1, c: "#2C6E9E", al: "c", va: "m", cap: 1 }); });
    const ph = b.phe && typeof b.phe === "object" ? Object.entries(b.phe).filter(([, v]) => v) : [];
    if (ph.length) { const rw = Math.max(...ph.map(([, v]) => rongChu(txt(v), 15))) + 0.75, hh = ph.length * 0.3 + 0.12, [x, y] = chon([[w - rw - 0.1, 0.1], [0.1, 0.1, 0.1], [0.1, h - hh - 0.1, 0.2], [w - rw - 0.1, h - hh - 0.1, 0.3]], rw, hh); B.hop(x, y, rw, hh, { fill: "card", c: "line", lw: 1, r: 0.05 }); ph.forEach(([k, v], i) => { const c = /dich|giac/i.test(k) ? "xanh" : "main"; B.doan([x + 0.1, y + 0.21 + i * 0.3], [x + 0.52, y + 0.21 + i * 0.3], { c, lw: 4, cuoi: 1, dash: c === "xanh" ? "sysDash" : undefined }); B.chu(txt(v), x + 0.62, y + 0.21 + i * 0.3, { pt: 15, c: "ink", al: "l", va: "m", cap: 1 }); }); }
    return B;
  }
  function kiemLuocdo(b) {
    const out = [], co = new Set(arr(b.diem).map((d) => chuan(txt(d))));
    if (b.nen === "so-do") { arr(b.diem).forEach((d) => d && arr(d.o).length !== 2 && out.push(`Lược đồ: “${txt(d)}” chưa có vị trí trên sơ đồ`)); return out; }
    if (b.nen && !NEN[b.nen]) out.push(`Lược đồ: chưa có nền “${b.nen}”, đang dùng nền phù hợp nhất`);
    arr(b.diem).concat(arr(b.mui).flatMap((m) => [m.tu, ...arr(m.qua), m.den])).forEach((d) => { if (d == null || (Array.isArray(d) && d.length === 2) || (typeof d === "string" && co.has(chuan(d)))) return; const v = viTri(d); if (!v) out.push(`Lược đồ: chưa biết vị trí của “${txt(d) || d}”, thầy cô nhập toạ độ hoặc đổi tên`); else if (v.tu && !tuDien().a[chuan(txt(d))]) out.push(`Lược đồ: toạ độ của “${txt(d)}” do bài soạn ghi, thầy cô kiểm lại`); });
    return [...new Set(out)];
  }
  // Khối bản đồ cũ chỉ có ghim và tên: dựng thành lược đồ khi biết ít nhất hai địa danh
  function tuBanDo(b) {
    const P = arr(b.pins).map((p) => txt(p)).filter(Boolean), co = P.map((t) => ({ ten: t, v: viTri(t) })).filter((x) => x.v);
    if (co.length < 2) return null;
    const x = co.map((c) => c.v.p[0]), y = co.map((c) => c.v.p[1]), bb = [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)], vn1 = bb[0] > 101.5 && bb[2] < 110.5 && bb[1] > 8 && bb[3] < 23.6;
    const nen = !vn1 ? "" : bb[1] > 19.4 ? "bac-bo" : bb[3] < 12.7 ? "nam-bo" : bb[1] > 10.8 && bb[3] < 20.3 ? "trung-bo" : "viet-nam";
    return { kind: "luocdo", nen, title: b.title, caption: b.caption, diem: co.map((c) => ({ ten: c.ten, kieu: "diadanh" })), hoi: b.hoi, dap: b.dap };
  }

  /* ==================== 4. Hạt vi mô ==================== */
  const NT = { H: ["#F4F4F4", 0.62], O: ["#D8402F", 0.88], N: ["#3E64C8", 0.86], C: ["#444A54", 0.9], Cl: ["#3FA34D", 1.05], S: ["#E2B627", 1.05], Na: ["#8E5BC0", 1.15], K: ["#7B3FB0", 1.25], Ca: ["#5E9E8C", 1.25], Mg: ["#76A84A", 1.15], Fe: ["#C2682C", 1.15], Cu: ["#C77B45", 1.12], Zn: ["#7D8FA6", 1.12], Al: ["#9AA5B1", 1.15], P: ["#E08A2B", 1.0], Br: ["#8E3A2B", 1.1], I: ["#5B3A8E", 1.2], F: ["#8CCB5E", 0.8], Ag: ["#B9C0C9", 1.18], Ba: ["#4E8F5C", 1.3], Si: ["#B59A6A", 1.08], Mn: ["#9C5BA0", 1.14] };
  function congThucHat(t) { const o = {}, s = String(t || "").replace(/[₀-₉]/g, (c) => "₀₁₂₃₄₅₆₇₈₉".indexOf(c)).replace(/\\ce\{|\}|\$/g, "").replace(/\^?\d*[+−-]+$/, ""); const doc = (z, k) => { let m; const re = /\(([^()]+)\)(\d*)|([A-Z][a-z]?)(\d*)/g; while ((m = re.exec(z))) m[1] ? doc(m[1], k * Number(m[2] || 1)) : (o[m[3]] = (o[m[3]] || 0) + k * Number(m[4] || 1)); }; doc(s, 1); return o; }
  function phanTu(B, ct, cx, cy, r, nac) {
    const e = Object.entries(congThucHat(ct)); let L = e.flatMap(([k, n]) => Array(Math.min(n, 12)).fill(k)); if (!L.length) L = ["?"];
    const ve = (k, x, y, z) => { const c = NT[k] || ["#8794A5", 1]; B.tron(x, y, z * c[1], z * c[1], { fill: c[0], c: "#3A3F4A", lw: 1 }, nac); B.tron(x - z * c[1] * 0.3, y - z * c[1] * 0.32, z * c[1] * 0.22, z * c[1] * 0.18, { fill: "#FFFFFF", tr: 35, c: null }, nac); };
    if (L.length === 1) return ve(L[0], cx, cy, r);
    if (L.length === 2) { ve(L[0], cx - r * 0.62, cy, r); return ve(L[1], cx + r * 0.62, cy, r); }
    // nguyên tử ít nhất (khác H) ở giữa, còn lại xoè quanh
    const tamK = e.filter(([k]) => k !== "H").sort((a, c) => a[1] - c[1])[0] || e[0], i0 = L.indexOf(tamK[0]); L.splice(i0, 1); const n = L.length, xoe = n === 2 ? (tamK[0] === "C" ? [PI, 0] : [PI * 1.21, -PI * 0.21]) : L.map((_, i) => -PI / 2 + (i * 2 * PI) / n + (n === 3 ? PI : 0));
    L.forEach((k, i) => ve(k, cx + Math.cos(xoe[i]) * r * 1.12, cy - Math.sin(xoe[i]) * r * 1.02, r * 0.95)); ve(tamK[0], cx, cy, r);
  }
  function hatvimo(b, w, h) {
    const B = But(w, h), tt = arr(b.trangthai).filter((x) => x && x.hat), n = Math.max(1, tt.length), g = 0.7, cao = h - 0.55 - (b.pt ? 0.62 : 0), cw = (w - g * (n - 1)) / n, loai = [...new Set(tt.flatMap((t) => Object.keys(t.hat)))], hh = cao - 0.5;
    tt.forEach((t, i) => {
      const x = i * (cw + g), y = 0.5; B.chu(txt(t), x + cw / 2, 0.24, { pt: 22, b: 1, f: "H", c: "dark", al: "c", va: "m" }, i); B.hop(x, y, cw, hh, { fill: "trang", c: DAY[i % 4], lw: 2.5, r: 0.12 }, i);
      const L = loai.flatMap((k) => Array(Math.min(40, Math.max(0, Math.round(so(t.hat[k], 0))))).fill(k)), m = L.length; if (!m) return;
      const cot = Math.max(1, Math.ceil(Math.sqrt((m * cw) / hh))), hang = Math.ceil(m / cot), ox = cw / cot, oy = hh / hang, r = Math.min(ox, oy) * 0.2; let s = 17 + i * 31; const rnd = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff), s / 0x7fffffff);
      const xep = L.map((k, j) => [rnd(), k]).sort((a, c) => a[0] - c[0]).map((z) => z[1]);
      xep.forEach((k, j) => phanTu(B, k, x + ox * ((j % cot) + 0.5) + (rnd() - 0.5) * ox * 0.18, y + oy * (Math.floor(j / cot) + 0.5) + (rnd() - 0.5) * oy * 0.18, r, i));
      if (i < n - 1) B.doan([x + cw + 0.1, y + hh / 2], [x + cw + g - 0.1, y + hh / 2], { c: "gold", lw: 6, cuoi: 1 }, i + 1);
    });
    if (b.pt) B.chu(/\$/.test(b.pt) ? b.pt : `$\\ce{${b.pt}}$`, w / 2, h - 0.72, { pt: 26, b: 1, c: "dark", al: "c", va: "m", f: "H" });
    let x = 0; const R = loai.map((k) => [k, 0.5 + rongChu(`$\\ce{${k}}$`, 19) + 0.35]), T = R.reduce((a, z) => a + z[1], 0); x = (w - T) / 2; R.forEach(([k, rw]) => { phanTu(B, k, x + 0.22, h - 0.2, 0.085, 0); B.chu(`$\\ce{${k}}$`, x + 0.46, h - 0.2, { pt: 19, c: "ink", al: "l", va: "m" }); x += rw; });
    return B;
  }
  function kiemHat(b) { const D = arr(b.trangthai).map((t) => { const o = {}; Object.entries((t && t.hat) || {}).forEach(([k, n]) => Object.entries(congThucHat(k)).forEach(([a, m]) => (o[a] = (o[a] || 0) + m * so(n, 0)))); return [txt(t), o]; }), out = []; D.slice(1).forEach(([t, o]) => [...new Set(Object.keys(D[0][1]).concat(Object.keys(o)))].forEach((k) => (D[0][1][k] || 0) !== (o[k] || 0) && out.push(`Hạt vi mô: số nguyên tử ${k} không bảo toàn, “${D[0][0]}” có ${D[0][1][k] || 0}, “${t}” có ${o[k] || 0}`))); return out; }

  /* ==================== 5. Mạch điện ==================== */
  function mach(b, w, h) {
    const B = But(w, h), LK = b.linhkien || {}, L0 = arr(b.noi), dong = !Object.values(LK).some((x) => x && x.loai === "khoa" && x.dong === false), c = { c: "dark", lw: 2.75 };
    const Y0 = 0.75, Y1 = h - 0.75, X0 = 0.7, X1 = w - 0.7; const nhan = (t, x, y, q) => t && B.chu(t, x, y, Object.assign({ pt: 20, b: 1, c: "main", al: "c", va: "m" }, q));
    function lk(ten, x, y, d) {
      // vẽ linh kiện nằm ngang, tâm (x,y), dài d
      const k = LK[ten] || {}, loai = k.loai || (/^[RrĐđ]/.test(ten) ? (/^[Đđ]/.test(ten) ? "den" : "dientro") : /^K/.test(ten) ? "khoa" : /^A/.test(ten) ? "ampe" : /^V/.test(ten) ? "von" : /^C/.test(ten) ? "tudien" : /^L/.test(ten) ? "cuoncam" : "dientro"), a = x - d / 2, e = x + d / 2, r = 0.26; const day = (p, q) => B.doan([p, y], [q, y], c);
      if (loai === "dientro" || loai === "bientro" || loai === "caucchi" || loai === "cauchi") { day(a, x - 0.42); day(x + 0.42, e); B.hop(x - 0.42, y - 0.15, 0.84, 0.3, { fill: "trang", c: "dark", lw: 2.75 }); if (loai === "bientro") B.doan([x - 0.3, y + 0.32], [x + 0.32, y - 0.34], { c: "main", lw: 2.5, cuoi: 1 }); if (/cau/.test(loai)) B.doan([x - 0.42, y], [x + 0.42, y], { c: "dark", lw: 1.5 }); }
      else if (loai === "den" || loai === "ampe" || loai === "von" || loai === "dongco" || loai === "chuong") { day(a, x - r); day(x + r, e); B.tron(x, y, r, r, { fill: loai === "den" ? (dong ? "vang" : "trang") : "trang", c: "dark", lw: 2.75 }); if (loai === "den") (B.doan([x - 0.18, y - 0.18], [x + 0.18, y + 0.18], c), B.doan([x - 0.18, y + 0.18], [x + 0.18, y - 0.18], c)); else B.chu({ ampe: "A", von: "V", dongco: "M", chuong: "Ch" }[loai], x, y, { pt: 20, b: 1, c: "dark", al: "c", va: "m", f: "H" }); }
      else if (loai === "khoa") { day(a, x - 0.3); day(x + 0.3, e); B.tron(x - 0.3, y, 0.055, 0.055, { fill: "dark" }); B.tron(x + 0.3, y, 0.055, 0.055, { fill: "dark" }); B.doan([x - 0.3, y], k.dong === false ? [x + 0.22, y - 0.3] : [x + 0.3, y - 0.02], { c: "main", lw: 3.25 }); }
      else if (loai === "tudien") { day(a, x - 0.08); day(x + 0.08, e); [-0.08, 0.08].forEach((z) => B.doan([x + z, y - 0.26], [x + z, y + 0.26], { c: "dark", lw: 3.5 })); }
      else if (loai === "cuoncam") { day(a, x - 0.42); day(x + 0.42, e); for (let i = 0; i < 4; i++) B.net(cung(x - 0.315 + i * 0.21, y, 0.105, 0.14, PI, 0), c); }
      else if (loai === "diot") { day(a, x - 0.18); day(x + 0.18, e); B.net([[x - 0.18, y - 0.2], [x + 0.18, y], [x - 0.18, y + 0.2]], { kin: 1, fill: "dark", c: "dark", lw: 1.5 }); B.doan([x + 0.18, y - 0.2], [x + 0.18, y + 0.2], c); }
      else { day(a, x - 0.09); day(x + 0.09, e); B.doan([x - 0.09, y - 0.32], [x - 0.09, y + 0.32], { c: "dark", lw: 2.5 }); B.doan([x + 0.09, y - 0.16], [x + 0.09, y + 0.16], { c: "dark", lw: 5 }); }
      const t = [txt(k.ten) || ten, k.tri].filter(Boolean).join(" = "); nhan(t, x, y - 0.48);
    }
    const nut = [], tam = {};
    const rongNhom = (x) => (typeof x === "string" ? 1 : x && x.songsong ? Math.max(1, ...x.songsong.map((n) => arr(n).reduce((a, z) => a + rongNhom(z), 0))) + 0.35 : 1);
    const caoNhom = (x) => (typeof x === "string" ? 1 : x && x.songsong ? x.songsong.reduce((a, n) => a + Math.max(1, ...arr(n).map(caoNhom)), 0) : 1);
    // Hàng trên mang nhóm song song; linh kiện đứng trước, đứng sau nhóm nằm hai bên nguồn ở hàng dưới, đúng thứ tự vòng mạch.
    const coVon = (n) => arr(n).some((z) => typeof z === "string" && arr(b.von).some((v) => v.o === z)), caoNh = (n) => Math.max(1, ...arr(n).map(caoNhom)) * 1.02 + (coVon(n) ? 0.62 : 0), caoSS = (x) => (x && x.songsong ? x.songsong.reduce((t, n) => t + caoNh(n), 0) : 1);
    const iG = L0.map((x) => typeof x !== "string"), g0 = iG.indexOf(true), g1 = iG.lastIndexOf(true); let tr, truoc = [], du = [];
    if (g0 >= 0) { tr = L0.slice(g0, g1 + 1); truoc = L0.slice(0, g0); du = L0.slice(g1 + 1); if (truoc.length > 2) { tr = truoc.splice(2).concat(tr); } if (du.length > 1) { tr = tr.concat(du.splice(0, du.length - 1)); } }
    else { tr = L0.slice(); while (tr.length > 1 && tr.length > Math.max(2, Math.floor((X1 - X0) / 1.6))) du.unshift(tr.pop()); }
    const caoTren = Math.max(1, ...tr.map(caoSS)), yT = Math.max(Y0, caoTren / 2 + 0.42), yD = Y1;
    function hangLK(ds, xa, xb, y) { const R = ds.map(rongNhom), S = R.reduce((a, x) => a + x, 0) || 1; let x = xa; ds.forEach((z, i) => { const d = ((xb - xa) * R[i]) / S; if (typeof z === "string") { lk(z, x + d / 2, y, d); tam[z] = [x + d / 2, y, d]; } else if (z && z.songsong) { const N = z.songsong, H1 = N.map(caoNh), Ht = H1.reduce((a, q) => a + q, 0), xl = x + 0.18, xr = x + d - 0.18; let yy = y - Ht / 2; const ys = N.map((n, j) => { const c0 = yy + 0.55; yy += H1[j]; return c0; }); B.doan([x, y], [xl, y], c); B.doan([xr, y], [x + d, y], c); B.doan([xl, ys[0]], [xl, ys[ys.length - 1]], c); B.doan([xr, ys[0]], [xr, ys[ys.length - 1]], c); [xl, xr].forEach((q) => B.tron(q, y, 0.06, 0.06, { fill: "dark" })); N.forEach((n, j) => hangLK(arr(n), xl, xr, ys[j])); } x += d; }); }
    B.doan([X0, yT], [X0, yD], c); B.doan([X1, yT], [X1, yD], c); hangLK(tr, X0, X1, yT);
    const ng = b.nguon || { loai: "pin" }; const n0 = "\u0001", ngs = truoc.slice().reverse(), phs = du.slice().reverse(), tongO = ngs.length + phs.length + 1, oR = (X1 - X0) / tongO; LK[n0] = { ten: txt(ng.ten) || (ng.loai === "acquy" ? "Ắc quy" : ng.loai === "xoaychieu" ? "Nguồn ~" : "U"), tri: ng.tri };
    const xa = X0 + ngs.length * oR, xb = xa + oR, x = (xa + xb) / 2; if (ngs.length) hangLK(ngs, X0, xa, yD); if (phs.length) hangLK(phs, xb, X1, yD);
    if (ng.loai === "xoaychieu") { B.doan([xa, yD], [x - 0.28, yD], c); B.tron(x, yD, 0.28, 0.28, { fill: "trang", c: "dark", lw: 2.75 }); B.chu("~", x, yD, { pt: 26, b: 1, c: "dark", al: "c", va: "m" }); B.doan([x + 0.28, yD], [xb, yD], c); }
    else { B.doan([xa, yD], [x - 0.09, yD], c); B.doan([x + 0.09, yD], [xb, yD], c); B.doan([x - 0.09, yD - 0.34], [x - 0.09, yD + 0.34], { c: "dark", lw: 2.75 }); B.doan([x + 0.09, yD - 0.17], [x + 0.09, yD + 0.17], { c: "dark", lw: 5.5 }); B.chu("+", x - 0.32, yD - 0.26, { pt: 22, b: 1, c: "main", al: "c", va: "m" }); B.chu("−", x + 0.32, yD - 0.26, { pt: 22, b: 1, c: "xanh", al: "c", va: "m" }); }
    nhan([LK[n0].ten, ng.tri].filter(Boolean).join(" = "), x, yD + 0.52);
    delete LK[n0];
    arr(b.von).forEach((v) => { const t = tam[v.o]; if (!t) return; const [x, y, d] = t, y2 = y + 0.62, r = 0.22, xl = x - Math.min(d / 2 - 0.08, 0.62), xr = x + Math.min(d / 2 - 0.08, 0.62), m = { c: "them", lw: 2.25 }; B.net([[xl, y], [xl, y2], [x - r, y2]], m); B.net([[x + r, y2], [xr, y2], [xr, y]], m); B.tron(x, y2, r, r, { fill: "trang", c: "them", lw: 2.5 }); B.chu(txt(v) || "V", x, y2, { pt: 18, b: 1, c: "them", al: "c", va: "m", f: "H" }); });
    return B;
  }

  /* ==================== 6. Lưu đồ ==================== */
  function luudo(b, w, h) {
    const B = But(w, h), N = arr(b.nut).filter((x) => x && x.id != null), id = {}, E = arr(b.noi).filter((e) => arr(e).length >= 2); if (!N.length) return B; N.forEach((n, i) => (id[n.id] = i));
    // xếp lớp theo đường đi dài nhất từ nút đầu (bỏ cung quay lại)
    const lop = N.map(() => 0), ra = N.map(() => []); E.forEach((e) => id[e[0]] != null && id[e[1]] != null && ra[id[e[0]]].push(e));
    E.forEach((e) => (e.lui = id[e[1]] <= id[e[0]])); for (let k = 0; k < N.length; k++) E.forEach((e) => { const a = id[e[0]], c = id[e[1]]; if (a != null && c != null && !e.lui) lop[c] = Math.max(lop[c], lop[a] + 1); });
    const cotCua = N.map(() => 0), dung = {}; N.forEach((n, i) => { ra[i].filter((e) => !e.lui).forEach((e, j) => { const c = id[e[1]]; if (j > 0 && !cotCua[c]) cotCua[c] = cotCua[i] + 1; else if (cotCua[i] && !dung[c] && lop[c] === lop[i] + 1 && !E.some((z) => id[z[1]] === c && !cotCua[id[z[0]]])) cotCua[c] = cotCua[i]; dung[c] = 1; }); });
    const nL = Math.max(...lop) + 1, nC = Math.max(...cotCua) + 1, ngang = nC > 1 ? h / nL < 0.74 : nL > 5 || h / nL < 0.95; const A = ngang ? w : h, C = ngang ? h : w; let bA = A / nL, bC = Math.min(C / nC, ngang ? 2.2 : 4.4);
    const uon = ngang && bA < 1.9 && nC === 1; // quá nhiều bước: gấp thành hai hàng
    const nH = uon ? Math.ceil(nL / 2) : nL; if (uon) bA = A / nH;
    const vt = (i) => { let l = lop[i], c = cotCua[i]; if (uon) { const hg = Math.floor(l / nH); const x = hg % 2 ? nH - 1 - (l % nH) : l % nH; return [bA * (x + 0.5), (h / 2) * (hg + 0.5) + c * 0.9]; } return ngang ? [bA * (l + 0.5), (h - bC * nC) / 2 + bC * (c + 0.5)] : [(w - bC * nC) / 2 + bC * (c + 0.5), bA * (l + 0.5)]; };
    const bw = ngang ? Math.min(2.6, bA - 0.42) : Math.min(3.8, bC - 0.5), bh = ngang ? Math.min(1.35, (uon ? h / 2 : bC) - 0.4) : Math.min(0.95, bA - (E.some((e) => e[2]) ? 0.44 : 0.32)), P = N.map((_, i) => vt(i));
    const MAU = { batdau: "ok", ketthuc: "main", nhap: "xanh", xuat: "them", xuli: "dark", dieukien: "cam" };
    E.forEach((e) => {
      const a = id[e[0]], c = id[e[1]]; if (a == null || c == null) return; const [x0, y0] = P[a], [x1, y1] = P[c], n = Math.max(a, c), q = { c: "muted", lw: 3, cuoi: 1 }; let L, m;
      const dk = N[a].loai === "dieukien" ? 0.12 : 0;
      if (e.lui) { const z = ngang ? Math.min(h - 0.12, Math.max(y0, y1) + bh / 2 + 0.3) : Math.max(0.12, Math.min(x0, x1) - bw / 2 - 0.3); L = ngang ? [[x0, y0 + bh / 2 + dk], [x0, z], [x1, z], [x1, y1 + bh / 2]] : [[x0 - bw / 2 - dk, y0], [z, y0], [z, y1], [x1 - bw / 2, y1]]; m = ngang ? [(x0 + x1) / 2, z - 0.17] : [z + 0.1, (y0 + y1) / 2]; }
      else if (Math.abs(x0 - x1) < 0.05) { const s = Math.sign(y1 - y0) || 1; L = [[x0, y0 + s * (bh / 2 + dk)], [x1, y1 - s * (bh / 2)]]; m = [x0 + 0.42, (L[0][1] + L[1][1]) / 2 - 0.02]; }
      else if (Math.abs(y0 - y1) < 0.05) { const s = Math.sign(x1 - x0) || 1; L = [[x0 + s * (bw / 2 + dk), y0], [x1 - s * (bw / 2), y1]]; m = [(L[0][0] + L[1][0]) / 2, y0 - 0.2]; }
      else if (ngang) { const s = Math.sign(y1 - y0); L = cotCua[a] < cotCua[c] ? [[x0, y0 + s * (bh / 2 + dk)], [x0, y1], [x1 - (Math.sign(x1 - x0) * bw) / 2, y1]] : [[x0 + (Math.sign(x1 - x0) * bw) / 2, y0], [x1, y0], [x1, y1 - s * (bh / 2)]]; m = [L[1][0] + 0.32, (y0 + y1) / 2]; }
      else { const s = Math.sign(x1 - x0); L = cotCua[a] < cotCua[c] ? [[x0 + s * (bw / 2 + dk), y0], [x1, y0], [x1, y1 - bh / 2]] : [[x0, y0 + bh / 2], [x0, y1], [x1 - s * (bw / 2), y1]]; m = [(x0 + x1) / 2, L[1][1] - 0.18]; }
      B.net(L, q, n); if (e[2]) B.chu(txt(e[2]), m[0], m[1], { pt: 19, b: 1, c: /đúng|có|true|yes/i.test(e[2]) ? "ok" : "main", al: "c", va: "m", nen: 1 }, n);
    });
    const pt = Math.max(16, Math.min(22, ...N.map((n) => L360.DoChu.vua(txt(n.chu), bw - (n.loai === "dieukien" ? bw * 0.42 : 0.3), bh - 0.12, 22, 15, "calb"))));
    N.forEach((n, i) => { const [x, y] = P[i], c = MAU[n.loai] || "dark", q = { fill: c, c: "gold", lw: 1.75, s: txt(n.chu), pt, b: 1, mc: "trang" }; if (n.loai === "dieukien") { B.hinhthoi(x, y, bw + 0.24, bh + 0.24, { fill: c, c: "gold", lw: 1.75 }, i); B.hop(x - bw * 0.36, y - bh / 2, bw * 0.72, bh, { s: q.s, pt, b: 1, mc: "trang" }, i); } else if (n.loai === "nhap" || n.loai === "xuat") { B.net([[x - bw / 2 + 0.2, y - bh / 2], [x + bw / 2, y - bh / 2], [x + bw / 2 - 0.2, y + bh / 2], [x - bw / 2, y + bh / 2]], { kin: 1, fill: c, c: "gold", lw: 1.75 }, i); B.hop(x - bw / 2 + 0.15, y - bh / 2, bw - 0.3, bh, { s: q.s, pt, b: 1, mc: "trang" }, i); } else B.hop(x - bw / 2, y - bh / 2, bw, bh, Object.assign(q, { r: /batdau|ketthuc/.test(n.loai) ? bh / 2 : 0.06 }), i); });
    return B;
  }

  /* ==================== 7. Phép lai ==================== */
  function lai(b) {
    const G = arr(b.gen).slice(0, 2).map((g) => ({ T: String(g.kh || "A").trim().charAt(0).toUpperCase(), troi: txt(g.troi), lan: txt(g.lan) })); if (!G.length) return null;
    const tach = (k) => G.map((g) => { const m = String(k || "").match(new RegExp(`[${g.T}${g.T.toLowerCase()}]`, "g")) || []; return [m[0] || g.T, m[1] || m[0] || g.T].sort((x, y) => (x === y ? 0 : x === g.T ? -1 : 1)); });
    const [m, d] = [0, 1].map((i) => tach(arr(b.p)[i])), gt = (p) => { let o = [""]; p.forEach((c) => (o = o.flatMap((z) => [...new Set(c)].map((x) => z + x)))); return o; }, gm = gt(m), gd = gt(d);
    const o = gm.map((a) => gd.map((c) => G.map((g, i) => [a[i], c[i]].sort((x, y) => (x === y ? 0 : x === g.T ? -1 : 1)).join("")).join(""))), kg = {}, kh = {}; o.flat().forEach((k) => { kg[k] = (kg[k] || 0) + 1; const t = G.map((g, i) => (k.slice(i * 2, i * 2 + 2).includes(g.T) ? g.troi || g.T + "–" : g.lan || g.T.toLowerCase() + g.T.toLowerCase())).join(", "); kh[t] = (kh[t] || 0) + 1; });
    const uc = (x, y) => (y ? uc(y, x % y) : x), rg = (q) => { const v = Object.values(q), k = v.reduce(uc); return Object.entries(q).map(([t, n]) => [t, n / k]); };
    return { G, m: m.map((x) => x.join("")).join(""), d: d.map((x) => x.join("")).join(""), gm, gd, o, kg: rg(kg), kh: rg(kh) };
  }
  function sodolai(b, w, h) {
    const B = But(w, h), L = lai(b); if (!L) return B; const n = L.gm.length, k = L.gd.length, l = w * 0.36; const y1 = 0.5, y2 = Math.min(2.0, h * 0.36);
    [[l * 0.33, L.m, L.gm, "main"], [l * 0.82, L.d, L.gd, "xanh"]].forEach(([x, kg, g, c], j) => { B.hop(x - 0.72, y1 - 0.33, 1.44, 0.66, { fill: c, c: "gold", lw: 2, r: 0.12, s: kg, pt: 26, b: 1, i: 1, f: "H", mc: "trang" }); const m = Math.min(4, g.length), sp = Math.min(0.62, (l * 0.48) / m); g.slice(0, 4).forEach((t, i) => { const gx = x + (i - (m - 1) / 2) * sp; B.doan([x, y1 + 0.34], [gx, y2 - 0.27], { c, lw: 2 }, 1); B.tron(gx, y2, 0.27, 0.27, { fill: "trang", c, lw: 2.5 }, 1); B.chu(t, gx, y2, { pt: 19, b: 1, i: 1, f: "H", c, al: "c", va: "m" }, 1); }); });
    B.chu("P", 0.02, y1, { pt: 22, b: 1, c: "muted", al: "l", va: "m", f: "H" }); B.chu("×", l * 0.575, y1, { pt: 30, b: 1, c: "dark", al: "c", va: "m" }); B.chu("G", 0.02, y2, { pt: 22, b: 1, c: "muted", al: "l", va: "m", f: "H" }, 1);
    const ten = L.G.map((g) => `${g.T}: ${g.troi}; ${g.T.toLowerCase()}: ${g.lan}`).join("\n").split("\n"); ten.forEach((t, i) => B.chu(t, 0.05, y2 + 0.62 + i * 0.36, { pt: 19, c: "ink", al: "l", va: "m" }));
    const x0 = l + 0.35, W1 = w - x0, c0 = 0.75, cw = Math.min(k > 2 ? 1.7 : 2.4, (W1 - c0) / k), ch = Math.min(1.25, (h - 1.0) / (n + 0.8)), yb = 0.05; L.gd.forEach((g, j) => B.hop(x0 + c0 + j * cw + 0.03, yb, cw - 0.06, ch * 0.75, { fill: "xanh", r: 0.06, s: g, pt: 21, b: 1, i: 1, f: "H", mc: "trang" }, 1));
    L.gm.forEach((g, i) => { B.hop(x0, yb + ch * 0.8 + i * ch + 0.03, c0 - 0.06, ch - 0.06, { fill: "main", r: 0.06, s: g, pt: 21, b: 1, i: 1, f: "H", mc: "trang" }, 1); L.o[i].forEach((kg, j) => { const lan = L.G.every((q, z) => !kg.slice(z * 2, z * 2 + 2).includes(q.T)); B.hop(x0 + c0 + j * cw + 0.03, yb + ch * 0.8 + i * ch + 0.03, cw - 0.06, ch - 0.06, { fill: lan ? "soft" : "vang", c: "gold", lw: 1.25, r: 0.06, s: kg, pt: k > 2 ? 19 : 24, b: 1, i: 1, f: "H", mc: "ink" }, 2); }); });
    const y3 = yb + ch * 0.8 + n * ch + 0.3; B.chu("Kiểu gene: " + L.kg.map(([t, m]) => `${m} ${t}`).join(" : "), x0, y3, { pt: L.kg.length > 4 ? 16 : 20, b: 1, c: "dark", al: "l", va: "m", w: W1 }, 3); B.chu("Kiểu hình: " + L.kh.map(([t, m]) => `${m} ${t}`).join(" : "), x0, y3 + 0.4, { pt: 20, b: 1, c: "main", al: "l", va: "m", w: W1 }, 3);
    return B;
  }

  /* ==================== 8. Cơ chế, quá trình ==================== */
  function cochet(b, w, h) {
    const B = But(w, h), gd = arr(b.giaidoan).filter(Boolean), vao = arr(b.vao).map(txt), ra = arr(b.ra).map(txt), co = vao.length || ra.length, hV = co ? 0.8 : 0, y0 = hV ? hV + 0.25 : 0; const n = Math.max(1, gd.length), g = 0.34, cw = (w - g * (n - 1)) / n;
    if (co) { const t = txt(b.noi) || "Quá trình", rw = Math.min(w * 0.36, Math.max(2.4, rongChu(t, 22, 1, "H") + 0.6)), x = (w - rw) / 2; B.hop(x, 0, rw, hV, { fill: "dark", c: "gold", lw: 2, r: 0.14, s: t, pt: 22, b: 1, f: "H", mc: "trang" }); if (vao.length) (B.hop(0, 0.06, x - 0.7, hV - 0.12, { fill: "soft", c: "line", r: 0.1, s: vao.join(", "), pt: 20, mc: "ink" }), B.doan([x - 0.62, hV / 2], [x - 0.08, hV / 2], { c: "ok", lw: 5, cuoi: 1 })); if (ra.length) (B.hop(x + rw + 0.7, 0.06, x - 0.7, hV - 0.12, { fill: "vang", c: "gold", r: 0.1, s: ra.join(", "), pt: 20, mc: "ink" }, n), B.doan([x + rw + 0.08, hV / 2], [x + rw + 0.62, hV / 2], { c: "main", lw: 5, cuoi: 1 }, n)); }
    gd.forEach((x, i) => { const X = i * (cw + g), c = DAY[i % 4], H1 = h - y0, L = [x.dienbien && ["Diễn biến", x.dienbien], x.thaydoi && ["Thay đổi", x.thaydoi], x.giunguyen && ["Giữ nguyên", x.giunguyen]].filter(Boolean); B.hop(X, y0 + 0.5, cw, H1 - 0.5, { fill: "card", c, lw: 1.75, r: 0.08 }, i); B.hop(X, y0, cw, 0.62, { fill: c, r: 0.08, s: txt(x), pt: 22, b: 1, f: "H", mc: "trang" }, i); const hh = (H1 - 0.8) / Math.max(1, L.length); L.forEach(([t, v], j) => { B.chu(t, X + 0.16, y0 + 0.88 + j * hh, { pt: 18, b: 1, c, al: "l", va: "m" }, i); B.hop(X + 0.1, y0 + 1.02 + j * hh, cw - 0.2, hh - 0.3, { s: txt(v), pt: 20, mc: "ink", al: "l", va: "t" }, i); }); if (i < n - 1) B.doan([X + cw + 0.04, y0 + 0.31], [X + cw + g - 0.04, y0 + 0.31], { c: "gold", lw: 5, cuoi: 1 }, i + 1); });
    return B;
  }
  /* ==================== 9. Lát cắt địa hình ==================== */
  function latcat(b, w, h) {
    const P = arr(b.diem).map((p) => arr(p).map((v) => so(v, NaN))).filter((p) => p.length > 1 && p.every(isFinite)), B = dothi({ x: { ten: "Khoảng cách", donvi: txt(b.x) || "km" }, y: { ten: "Độ cao", donvi: txt(b.y) || "m" }, day: [{ kieu: "duong", diem: P }] }, w, h); if (P.length < 2) return B;
    const d = duLieuDt({ day: [{ diem: P }] }), L = B.o.find((q) => q.t === "net" && q.P.length === P.length && q.lw === 3.5); if (!L) return B; const day = B.o.find((q) => q.t === "net" && q.cuoi && q.P[0][1] === q.P[1][1]), yD = day.P[0][1], c = L.P.slice(); B.o.splice(0, B.o.length, ...B.o.filter((q) => q.t !== "tron" && q !== L)); B.o.splice(B.o.findIndex((q) => q === day), 0, { t: "net", P: [[c[0][0], yD], ...tron(c).map((q) => q), [c[c.length - 1][0], yD]], kin: 1, fill: "them", tr: 45, c: "them", lw: 3, nac: 0 });
    const f = (x) => { for (let i = 1; i < P.length; i++) if (x <= P[i][0]) { const t = (x - P[i - 1][0]) / (P[i][0] - P[i - 1][0] || 1); return P[i - 1][1] + t * (P[i][1] - P[i - 1][1]); } return P[P.length - 1][1]; }, x0 = c[0][0], x1 = c[c.length - 1][0], sx = (x) => x0 + ((x - P[0][0]) / (P[P.length - 1][0] - P[0][0] || 1)) * (x1 - x0), ys = c.map((q) => q[1]), yh = (v) => { const a = P.map((p) => p[1]), i = a.indexOf(Math.max(...a)), j = a.indexOf(Math.min(...a)); return ys[j] + ((v - a[j]) / (a[i] - a[j] || 1)) * (ys[i] - ys[j]); };
    arr(b.nhan).forEach((n, i) => { const x = sx(so(n.x, 0)), y = yh(f(so(n.x, 0))), t = txt(n.chu), rw = rongChu(t, 18, 1) + 0.2, X = Math.max(0.7, Math.min(w - rw - 0.05, x - rw / 2)), Y = Math.max(0.42, y - 0.72); B.doan([x, y], [x, Y + 0.32], { c: "main", lw: 2 }, i + 1); B.hop(X, Y, rw, 0.34, { fill: "trang", c: "main", lw: 1.5, r: 0.06, s: t, pt: 18, b: 1, mc: "main" }, i + 1); });
    return B;
  }

  /* ==================== 10. Tiết tấu, khuông nhạc ==================== */
  const TD = { t: 2, d: 1, m: 0.5, k: 0.25, l: 1, lm: 0.5, tr: 4 };
  const docNhip = (s) => { const c = /\.$/.test(s), g = String(s).replace(/\.$/, ""); const L = /^m+$/.test(g) ? [...g].map(() => "m") : /^k+$/.test(g) ? [...g].map(() => "k") : [g]; return L.map((x) => ({ k: x, d: (TD[x] || 1) * (c ? 1.5 : 1), cham: c })); };
  function notNhac(B, x, y, n, q = {}) {
    // y: tâm đầu nốt
    const c = q.c || "dark", nac = q.nac || 0, r = q.r || 0.13, cao = q.cao || 0.78, len = q.xuong ? 1 : -1; if (n.k === "l") return B.net([[x - 0.06, y - 0.62], [x + 0.08, y - 0.42], [x - 0.04, y - 0.3], [x + 0.09, y - 0.1], [x - 0.02, y - 0.08], [x + 0.02, y + 0.06]], { c, lw: 3.5 }, nac); if (n.k === "lm") { B.tron(x - 0.05, y - 0.42, 0.06, 0.06, { fill: c }, nac); return B.net([[x - 0.02, y - 0.38], [x + 0.1, y - 0.44], [x, y + 0.02]], { c, lw: 3 }, nac); }
    B.tron(x, y, r * 1.18, r * 0.88, { fill: n.k === "t" || n.k === "tr" ? "trang" : c, c, lw: 2.75 }, nac); if (n.k !== "tr") B.doan([x + (len < 0 ? r * 1.12 : -r * 1.12), y], [x + (len < 0 ? r * 1.12 : -r * 1.12), y + len * cao], { c, lw: 2.75 }, nac); if (n.cham) B.tron(x + r * 2, y - 0.03, 0.045, 0.045, { fill: c }, nac); return null;
  }
  const mocNhac = (B, x, y, k, q) => { const m = k === "k" ? 2 : 1, e = q.xuong ? -1 : 1, x0 = x + (q.xuong ? -1 : 1) * (q.r || 0.13) * 1.12, y0 = y - e * (q.cao || 0.78); for (let i = 0; i < m; i++) B.net([[x0, y0 + e * i * 0.17], [x0 + 0.04, y0 + e * (0.16 + i * 0.17), x0 + 0.24, y0 + e * (0.18 + i * 0.17), x0 + 0.16, y0 + e * (0.42 + i * 0.17)]], { c: q.c || "dark", lw: 3.25 }, q.nac || 0); };
  const noiMoc = (B, L, k, q) => { const m = k === "k" ? 2 : 1, e = q.xuong ? -1 : 1, r = (q.r || 0.13) * 1.12 * e; for (let i = 0; i < m; i++) B.net([[L[0][0] + r, L[0][2] + e * i * 0.15], [L[L.length - 1][0] + r, L[L.length - 1][2] + e * i * 0.15]], { c: q.c || "dark", lw: 7 }, q.nac || 0); };
  function dayO(b) { return arr(b.o).map((o) => arr(o).map((s) => String(s))); }
  function soNhip(B, nhip, x, y, pt) { const [a, c] = String(nhip || "2/4").split("/"); B.chu(a, x, y - 0.2, { pt, b: 1, f: "H", c: "main", al: "c", va: "m" }); B.chu(c || "4", x, y + 0.24, { pt, b: 1, f: "H", c: "main", al: "c", va: "m" }); }
  function tiettau(b, w, h) {
    const B = But(w, h), O = dayO(b), n = O.length || 1, hang = Math.max(1, Math.ceil(n / Math.max(1, Math.floor((w - 0.8) / 2.6)))), m = Math.ceil(n / hang), oh = Math.min(2.3, h / hang), ow = (w - 0.8) / m, dy = (h - oh * hang) / 2, loi = arr(b.loi).map(txt); let li = so(b.layDa, 0) ? 0 : 0, dem = 0;
    O.forEach((o, i) => {
      const hg = Math.floor(i / m), x0 = 0.8 + (i % m) * ow, y = dy + oh * hg + oh * 0.52, nac = i; if (i % m === 0) (B.doan([0.35, y], [w - 0.05, y], { c: "muted", lw: 2 }), soNhip(B, b.nhip, 0.2, y, 26));
      const N = o.flatMap((s, g) => docNhip(s).map((z) => Object.assign(z, { g }))), T = N.reduce((a, z) => a + z.d, 0) || 1; let t = 0; const px = N.map((z) => { const x = x0 + 0.32 + (t / T) * (ow - 0.5); t += z.d; return x; });
      N.forEach((z, j) => { notNhac(B, px[j], y, z, { nac, c: "dark" }); if (!/^l/.test(z.k) && loi[dem] != null) { B.chu(loi[dem], px[j], y + 0.48, { pt: 20, c: "ink", al: "c", va: "m" }, nac); dem++; } });
      const nh = {}; N.forEach((z, j) => /^[mk]$/.test(z.k) && (nh[z.g] = nh[z.g] || []).push([px[j], y, y - 0.78, z.k])); Object.values(nh).forEach((L) => (L.length > 1 ? noiMoc(B, L, L[0][3], { nac }) : mocNhac(B, L[0][0], L[0][1], L[0][3], { nac }))); B.doan([x0 + ow - 0.02, y - 0.42], [x0 + ow - 0.02, y + 0.42], { c: "dark", lw: i === n - 1 ? 6 : 2.5 }, nac);
    });
    return B;
  }
  const kiemNhip = (b) => { const [a, c] = String(b.nhip || "2/4").split("/").map(Number), can = (a * 4) / (c || 4), O = dayO(b), out = []; O.forEach((o, i) => { const T = o.reduce((z, s) => z + docNhip(String(s).split(":").pop()).reduce((q, n) => q + n.d, 0), 0); if (Math.abs(T - can) > 1e-6 && !((i === 0 || i === O.length - 1) && b.layDa != null && T < can)) out.push(`Ô nhịp ${i + 1}: có ${vn(T)} phách đen, nhịp ${b.nhip || "2/4"} cần ${vn(can)}`); }); return out; };
  const CAO = { C: 0, D: 1, E: 2, F: 3, G: 4, A: 5, B: 6 }, TENNOT = { C: "Đô", D: "Rê", E: "Mi", F: "Pha", G: "Son", A: "La", B: "Si" };
  function khuongnhac(b, w, h) {
    const B = But(w, h), O = dayO(b), n = O.length || 1, hang = Math.max(1, Math.ceil(n / Math.max(1, Math.floor((w - 1.4) / 2.5)))), m = Math.ceil(n / hang), oh = Math.min(2.4, h / hang), ow = (w - 1.45) / m, dy = (h - oh * hang) / 2, e = 0.17, fa = b.khoa === "fa", goc = fa ? 2 * 7 + 4 : 4 * 7 + 2; // dòng dưới cùng: Mi4 (khoá Son), Son2 (khoá Pha)
    for (let g = 0; g < hang; g++) { const y = dy + oh * g + oh * 0.42; for (let i = 0; i < 5; i++) B.doan([0.05, y - 2 * e + i * e], [w - 0.05, y - 2 * e + i * e], { c: "muted", lw: 1.5 }); B.chu(fa ? "𝄢" : "𝄞", 0.4, y, { pt: 10, c: "dark", al: "c", va: "m", an: 1 }); const c = { c: "dark", lw: 3.25 }; if (fa) (B.net([[0.28, y - e], [0.3, y - 2.4 * e, 0.62, y - 2.3 * e, 0.62, y - 0.6 * e], [0.62, y + 0.8 * e, 0.45, y + 1.4 * e, 0.24, y + 2 * e]], c), B.tron(0.29, y - e, 0.06, 0.06, { fill: "dark" }), B.tron(0.74, y - 1.5 * e, 0.035, 0.035, { fill: "dark" }), B.tron(0.74, y - 0.5 * e, 0.035, 0.035, { fill: "dark" })); else B.net([[0.42, y + 1.1 * e], [0.28, y + 1.3 * e, 0.24, y + 0.4 * e, 0.42, y + 0.25 * e], [0.66, y + 0.2 * e, 0.66, y + 1.9 * e, 0.42, y + 1.95 * e], [0.1, y + 2 * e, 0.12, y + 0.2 * e, 0.36, y - 0.7 * e], [0.56, y - 1.5 * e, 0.6, y - 2.8 * e, 0.48, y - 3.3 * e], [0.34, y - 2.9 * e, 0.36, y - 1.6 * e, 0.42, y - 0.4 * e], [0.47, y + 1.2 * e, 0.52, y + 2.6 * e, 0.48, y + 3.1 * e], [0.44, y + 3.5 * e, 0.3, y + 3.4 * e, 0.32, y + 3 * e]], c); if (!g) soNhip(B, b.nhip, 1.02, y - 0.02, 22); }
    O.forEach((o, i) => { const hg = Math.floor(i / m), x0 = 1.35 + (i % m) * ow, y = dy + oh * hg + oh * 0.42, nac = i, N = o.map((s) => { const [t, d] = String(s).split(":"), k = t.match(/^([A-G])([#b]?)(\d)$/i), z = docNhip(d || "d")[0]; return Object.assign(z, k ? { p: Number(k[3]) * 7 + CAO[k[1].toUpperCase()], ten: TENNOT[k[1].toUpperCase()], dau: k[2] } : { k: /^l/.test(t) ? t : z.k }); }), T = N.reduce((a, z) => a + z.d, 0) || 1; let t = 0; N.forEach((z) => { const x = x0 + 0.3 + (t / T) * (ow - 0.45); t += z.d; if (z.p == null) return void notNhac(B, x, y + 0.25, z, { nac }); const Y = y + 2 * e - ((z.p - goc) * e) / 2, xuong = z.p - goc >= 4; for (let q = 5; q * e + (y - 2 * e) <= Y + 0.02; q++) B.doan([x - 0.22, y - 2 * e + q * e], [x + 0.22, y - 2 * e + q * e], { c: "muted", lw: 1.5 }, nac); for (let q = -1; y - 2 * e + q * e >= Y - 0.02; q--) B.doan([x - 0.22, y - 2 * e + q * e], [x + 0.22, y - 2 * e + q * e], { c: "muted", lw: 1.5 }, nac); notNhac(B, x, Y, z, { nac, r: 0.105, cao: 0.6, xuong }); if (/^[mk]$/.test(z.k)) mocNhac(B, x, Y, z.k, { nac, r: 0.105, cao: 0.6, xuong }); if (z.dau) B.chu(z.dau === "#" ? "♯" : "♭", x - 0.25, Y, { pt: 20, b: 1, c: "main", al: "c", va: "m" }, nac); if (b.ten !== false) B.chu(z.ten, x, y + 5.6 * e, { pt: 18, b: 1, c: "main", al: "c", va: "m" }, nac); }); const xb = x0 + ow; B.doan([xb, y - 2 * e], [xb, y + 2 * e], { c: "dark", lw: i === n - 1 ? 5 : 2 }, nac); });
    B.o = B.o.filter((q) => !q.an); return B;
  }

  /* ==================== 11. Sân tập ==================== */
  function santap(b, w, h) {
    const B = But(w, h), k = b.mau || "trong", x0 = 0.15, y0 = 0.15, W1 = w - 0.3, H1 = h - 0.75, v = { c: "trang", lw: 3 }, X = (p) => x0 + (so(p, 0) / 100) * W1, Y = (p) => y0 + (so(p, 0) / 100) * H1, nen = { "cau-long": "#2F7D5B", "bong-ro": "#C98243", "bong-da": "#4C9A57", "bong-chuyen": "#D08A4A", "duong-chay": "#B6543C", "doi-hinh": "#CDBB93", trong: "#5E9E74" }[k] || "#5E9E74"; B.hop(x0, y0, W1, H1, { fill: nen, c: "dark", lw: 2.5, r: 0.04 }); const d = (a, c, e, g) => B.doan([X(a), Y(c)], [X(e), Y(g)], v), tr = (a, c, r) => B.tron(X(a), Y(c), r, r, v), kh = (a, c, e, g) => B.net([[X(a), Y(c)], [X(e), Y(c)], [X(e), Y(g)], [X(a), Y(g)]], Object.assign({ kin: 1 }, v));
    if (k === "cau-long") { kh(5, 8, 95, 92); d(5, 16, 95, 16); d(5, 84, 95, 84); d(50, 3, 50, 97); d(35, 16, 35, 84); d(65, 16, 65, 84); d(5, 50, 35, 50); d(65, 50, 95, 50); } else if (k === "bong-chuyen") { kh(6, 10, 94, 90); d(50, 4, 50, 96); d(35, 10, 35, 90); d(65, 10, 65, 90); } else if (k === "bong-ro") { kh(4, 6, 96, 94); d(50, 6, 50, 94); tr(50, 50, H1 * 0.14); kh(4, 34, 22, 66); kh(78, 34, 96, 66); tr(22, 50, H1 * 0.13); tr(78, 50, H1 * 0.13); } else if (k === "bong-da") { kh(4, 6, 96, 94); d(50, 6, 50, 94); tr(50, 50, H1 * 0.15); kh(4, 24, 18, 76); kh(82, 24, 96, 76); kh(4, 38, 9, 62); kh(91, 38, 96, 62); } else if (k === "duong-chay") [20, 40, 60, 80].forEach((z) => d(2, z, 98, z));
    const D = { chay: ["trang", undefined], chuyen: ["gold", "dash"], dan: ["#FFE08A", "sysDot"] }; arr(b.duong).forEach((q, i) => { const a = arr(q.tu), c = arr(q.den); if (a.length < 2 || c.length < 2) return; const [m, g] = D[q.loai] || D.chay; B.doan([X(a[0]), Y(a[1])], [X(c[0]), Y(c[1])], { c: m, lw: 5, dash: g, cuoi: 1, bong: 1 }, i + 1); });
    arr(b.vat).forEach((q) => { const x = X(q.x), y = Y(q.y), t = txt(q); if (q.loai === "coc") B.net([[x, y - 0.24], [x + 0.17, y + 0.14], [x - 0.17, y + 0.14]], { kin: 1, fill: "#F08A24", c: "trang", lw: 2 }); else if (q.loai === "bong") B.tron(x, y, 0.13, 0.13, { fill: "#FFD84D", c: "dark", lw: 1.5 }); else if (q.loai === "dich") (B.doan([x, y + 0.14], [x, y - 0.4], { c: "dark", lw: 3 }), B.net([[x, y - 0.4], [x + 0.36, y - 0.28], [x, y - 0.16]], { kin: 1, fill: "do", c: "trang", lw: 1 })); else { const g = q.loai === "gv"; B.tron(x, y, 0.24, 0.24, { fill: g ? "gold" : "xanh", c: "trang", lw: 2.5 }); B.chu(t || (g ? "GV" : ""), x, y, { pt: 18, b: 1, c: g ? "dark" : "trang", al: "c", va: "m" }); } });
    const co = [...new Set(arr(b.duong).map((q) => q.loai || "chay"))], TEN = { chay: "Chạy", chuyen: "Chuyền", dan: "Dẫn bóng" }; let x = 0.2; co.forEach((q) => { const [m, g] = D[q] || D.chay; B.hop(x, h - 0.44, 0.62, 0.3, { fill: nen, r: 0.04 }); B.doan([x + 0.06, h - 0.29], [x + 0.56, h - 0.29], { c: m, lw: 4, dash: g, cuoi: 1 }); B.chu(TEN[q] || q, x + 0.72, h - 0.29, { pt: 18, c: "ink", al: "l", va: "m" }); x += 1.05 + rongChu(TEN[q] || q, 18); });
    return B;
  }

  /* ---------- Bảng khối ---------- */
  const F = { hinhve, dothi, luocdo, hatvimo, mach, luudo, sodolai, cochet, latcat, tiettau, khuongnhac, santap };
  // tỉ lệ khung nên dùng (rộng/cao) và khối cần bề ngang lớn
  const TL = { hinhve: 1.25, dothi: 1.3, luocdo: 1.42, hatvimo: 1.9, mach: 1.75, luudo: 1.9, sodolai: 2.2, cochet: 2.35, latcat: 1.9, tiettau: 4.2, khuongnhac: 4.2, santap: 1.7 };
  const tiLe = (b) => (b.kind === "tiettau" || b.kind === "khuongnhac" ? 9 / (Math.ceil(Math.max(1, arr(b.o).length) / 3) * (b.kind === "tiettau" ? 1.6 : 1.75)) : b.kind === "luocdo" ? (coCum(b) ? 1.42 : TINH_LE[b.nen]) || (b.nen ? 1.42 : (() => { const K = khungNen(b, 1.42, 1); return K.x0 > 98 && K.x1 < 121 ? 0.958 : 1.42; })()) : TL[b.kind] || 1.5);
  function dung(b, w, h, o) { const f = F[b.kind]; if (!f) return But(w, h); try { return f(b, w, h, o || {}); } catch (e) { console.warn("Hình", b.kind, e); return But(w, h); } }

  /* ---------- Ra SVG ---------- */
  const DASH = { dash: [4, 3], sysDash: [3, 1.6], sysDot: [1, 1.6], lgDash: [7, 3] };
  function chuSvg(q, m) {
    const M = L360.Math, pt = q.pt, px = (v) => f2(v * 96), mau = m(q.c || q.mc || "ink"), L = q.w ? ngat(q.s, q.w, pt, q.b, q.f) : String(q.s).split("\n"), lh = (pt / 72) * 1.18; let y = q.y - (q.va === "m" ? ((L.length - 1) * lh) / 2 : q.va === "b" ? (L.length - 1) * lh : 0);
    const fz = f2((pt * 96) / 72), chan = q.va === "t" ? 0.78 : q.va === "b" ? -0.2 : 0.34, ho = q.f === "H" ? "Cambria,Caladea,'Times New Roman',serif" : "Calibri,Carlito,'Segoe UI',Arial,sans-serif"; let s = "";
    L.forEach((d) => {
      const by = y + (pt / 72) * chan; y += lh; const seg = M && M.has(d) ? M.split(d) : [{ s: d }], rw = seg.map((x) => (x.tex != null ? M.xep(x.tex, pt, { b: q.b }).w : L360.DoChu.rong(x.s, pt, (q.f === "H" ? "cam" : "cal") + (q.b ? "b" : "")))), T = rw.reduce((a, x) => a + x, 0); let x = q.al === "c" ? q.x - T / 2 : q.al === "r" ? q.x - T : q.x;
      const vien = q.nen ? ` stroke="${m("card")}" stroke-width="${f2(pt * 0.24)}" stroke-linejoin="round" paint-order="stroke"` : "";
      if (seg.length === 1 && seg[0].tex == null) s += `<text x="${px(q.x)}" y="${px(by)}" font-family="${ho}" font-size="${fz}"${q.b ? ' font-weight="700"' : ""}${q.i ? ' font-style="italic"' : ""} fill="${mau}" text-anchor="${{ c: "middle", r: "end" }[q.al] || "start"}"${vien}>${esc(d)}</text>`;
      else seg.forEach((z, i) => { if (z.tex == null) s += `<text x="${px(x)}" y="${px(by)}" font-family="${ho}" font-size="${fz}"${q.b ? ' font-weight="700"' : ""} fill="${mau}" xml:space="preserve"${vien}>${esc(z.s)}</text>`; else { const c = M.xep(z.tex, pt, { b: q.b }); c.o.forEach((g) => (g.t != null ? (s += `<text x="${px(x + g.x)}" y="${px(by + g.y)}" font-family="Cambria,Caladea,'Times New Roman',serif" font-size="${f2((g.pt * 96) / 72)}"${g.b ? ' font-weight="700"' : ""}${g.i ? ' font-style="italic"' : ""} fill="${mau}"${vien}>${esc(g.t)}</text>`) : (s += `<polyline points="${g.g.map((p) => `${px(x + p[0])},${px(by + p[1])}`).join(" ")}" fill="none" stroke="${mau}" stroke-width="${f2(g.lw * 1.33)}"/>` + (g.mt ? muiTen(g.g[g.g.length - 2].map((v, k) => v + (k ? by : x)), g.g[g.g.length - 1].map((v, k) => v + (k ? by : x)), g.lw * 1.1, mau) : "")))); } x += rw[i]; });
    });
    return s;
  }
  const muiTen = (a, c, lw, mau) => { const l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, e = [(c[0] - a[0]) / l, (c[1] - a[1]) / l], d = 0.045 * lw + 0.03, r = 0.026 * lw + 0.02, p = [c[0] - e[0] * d * 0.1, c[1] - e[1] * d * 0.1]; return `<path d="M${f2((p[0] + e[0] * d * 0.5) * 96)} ${f2((p[1] + e[1] * d * 0.5) * 96)}L${f2((p[0] - e[0] * d * 0.6 - e[1] * r) * 96)} ${f2((p[1] - e[1] * d * 0.6 + e[0] * r) * 96)}L${f2((p[0] - e[0] * d * 0.6 + e[1] * r) * 96)} ${f2((p[1] - e[1] * d * 0.6 - e[0] * r) * 96)}Z" fill="${mau}"/>`; };
  function svg(b, o = {}) {
    b = b.kind === "map" ? tuBanDo(b) || b : b; if (!F[b.kind]) return ""; const h = o.h || 5, w = o.w || h * tiLe(b), B = dung(b, w, h, o), m = boMau(o), px = (v) => f2(v * 96), nac = o.nac == null ? 99 : o.nac; let s = "";
    if (B.nen) s += nenSvg(b, w, h, m);
    B.o.forEach((q) => {
      if (q.nac >= nac) return; const g = o.dong ? ` class="kh-n" style="--n:${q.nac}"` : "";
      if (q.t === "chu") return void (s += g ? `<g${g}>${chuSvg(q, m)}</g>` : chuSvg(q, m)); const nen = q.fill ? `fill="${m(q.fill)}"${q.tr ? ` fill-opacity="${1 - q.tr / 100}"` : ""}` : 'fill="none"', net = q.c ? `stroke="${m(q.c)}" stroke-width="${f2((q.lw || 1.5) * 1.33)}"${q.dash ? ` stroke-dasharray="${DASH[q.dash].map((v) => f2(v * (q.lw || 1.5) * 1.33)).join(" ")}"` : ""} stroke-linejoin="round" stroke-linecap="round"` : ""; let x = "";
      if (q.t === "tron") x = `<ellipse cx="${px(q.x)}" cy="${px(q.y)}" rx="${px(q.rx)}" ry="${px(q.ry)}" ${nen} ${net}/>`;
      else if (q.t === "hop") { x = q.fill || q.c ? `<rect x="${px(q.x)}" y="${px(q.y)}" width="${px(q.w)}" height="${px(q.h)}" rx="${px(Math.min(q.r || 0, q.h / 2))}" ${nen} ${net}/>` : ""; if (q.s) { const pt = Math.min(q.pt || 20, L360.DoChu.vua(L360.Math ? L360.Math.plain(q.s) : q.s, q.w - 0.12, q.h - 0.04, q.pt || 20, 12, (q.f === "H" ? "cam" : "cal") + (q.b ? "b" : ""))); x += chuSvg({ s: q.s, x: q.al === "l" ? q.x + 0.06 : q.x + q.w / 2, y: q.va === "t" ? q.y + 0.04 : q.y + q.h / 2, pt, b: q.b, i: q.i, f: q.f, c: q.mc || "ink", al: q.al || "c", va: q.va || "m", w: q.w - 0.12 }, m); } }
      else { let d = `M${px(q.P[0][0])} ${px(q.P[0][1])}`; q.P.slice(1).forEach((p) => (d += p.length === 2 ? `L${px(p[0])} ${px(p[1])}` : `C${p.map(px).join(" ")}`)); x = `<path d="${d}${q.kin ? "Z" : ""}" ${nen} ${net}/>`; if (q.cuoi && q.c) { const z = q.P[q.P.length - 1], t = q.P[q.P.length - 2]; x += muiTen(z.length === 6 ? [z[2], z[3]] : t.slice(-2), z.slice(-2), q.lw || 2, m(q.c)); } }
      s += g ? `<g${g}>${x}</g>` : x;
    });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${px(w)} ${px(h)}" width="${px(w)}" height="${px(h)}" role="img" aria-label="${esc(txt(b.title || b.caption) || "Hình minh hoạ")}" class="kh-svg">${s}</svg>`;
  }

  /* ---------- Ra PowerPoint ---------- */
  const nenAnh = {};
  function ppt(D, s, b, v, o = {}) {
    b = b.kind === "map" ? tuBanDo(b) || b : b; const T = D.T, mh = boMau({ T }), m = (c) => (c ? mh(c).replace("#", "") : undefined); let w = v.w, h = v.h;
    if (b.kind === "luocdo") { const r = tiLe(b); if (w / h > r) w = h * r; else h = w / r; } else if (o.giuTiLe !== false && ["hinhve", "santap", "mach"].includes(b.kind)) { const r = tiLe(b); if (w / h > r * 1.45) w = h * r * 1.45; if (w / h < r * 0.6) h = w / (r * 0.6); }
    const x0 = v.x + (v.w - w) * (o.neoX == null ? 0.5 : o.neoX), y0 = v.y + (v.h - h) * (o.neoY == null ? 0 : o.neoY), B = dung(b, w, h, {});
    if (B.nen) { const a = nenAnh[khoaNen(b, T)]; D.rect(s, x0 - 0.06, y0 - 0.06, w + 0.12, h + 0.12, { fill: T.DARK, bong: true, ten: "Khung_luoc_do" }); D.rect(s, x0 - 0.03, y0 - 0.03, w + 0.06, h + 0.06, { fill: T.GOLD, ten: "Khung_luoc_do" }); a ? D.hinh(s, a, x0, y0, w, h, { alt: "Lược đồ có quần đảo Hoàng Sa, quần đảo Trường Sa (Việt Nam)", ten: "Nen_luoc_do" }) : D.rect(s, x0, y0, w, h, { fill: "CFE3EC", ten: "Nen_luoc_do" }); }
    const r = {}, vai = (n) => (!n || o.bam === false ? "" : r[n] || (r[n] = `A${D.bam(s)}_`)); const nacs = [...new Set(B.o.map((q) => q.nac))].sort((a, c) => a - c); nacs.forEach(vai);
    B.o.forEach((q) => {
      const ten = vai(q.nac) + "hinh", X = (p) => (p.length === 2 ? [x0 + p[0], y0 + p[1]] : [x0 + p[0], y0 + p[1], x0 + p[2], y0 + p[3], x0 + p[4], y0 + p[5]]);
      if (q.t === "tron") D.oval(s, x0 + q.x - q.rx, y0 + q.y - q.ry, 2 * q.rx, 2 * q.ry, { fill: m(q.fill), tr: q.tr, line: m(q.c), lw: q.lw, dash: q.dash, ten });
      else if (q.t === "net") { if (q.P.length === 2 && q.P[1].length === 2 && !q.kin) D.duong(s, ...X(q.P[0]), ...X(q.P[1]), { c: m(q.c), lw: q.lw, dash: q.dash, cuoi: q.cuoi ? "triangle" : undefined, ten }); else D.net(s, q.P.map(X), { line: q.c ? m(q.c) : null, lw: q.lw, dash: q.dash, fill: m(q.fill), tr: q.tr, kin: q.kin, cuoi: q.cuoi ? "triangle" : undefined, bong: q.bong, ten }); }
      else if (q.t === "hop") { if (q.s) D.chu(s, (q.i ? "" : "") + q.s, x0 + q.x, y0 + q.y, q.w, q.h, { max: q.pt || 20, min: Math.min(16, q.pt || 16), cap: (q.pt || 20) < 20, dau: 1, dam: !!q.b, nghieng: !!q.i, f: q.f, fill: m(q.fill), line: m(q.c), lw: q.lw, r: q.r || 0, c: m(q.mc || "ink"), al: q.al || "c", va: q.va || "m", le: [0.02, 0.06, 0.02, 0.06], ten }); else if (q.fill || q.c) D.shape(s, q.r ? D.S.roundRect : D.S.rect, x0 + q.x, y0 + q.y, q.w, q.h, { fill: m(q.fill), tr: q.tr, line: m(q.c), lw: q.lw, r: q.r || undefined, ten }); }
      else { const L = q.w ? ngat(q.s, q.w, q.pt, q.b, q.f) : [q.s], rw = q.w || Math.max(...L.map((t) => rongChu(t, q.pt, q.b, q.f))) + 0.12, hh = (L.length * q.pt * 1.25) / 72 + (/\\frac/.test(q.s) ? 0.3 : 0) + 0.04, xx = q.al === "c" ? q.x - rw / 2 : q.al === "r" ? q.x - rw + 0.06 : q.x - 0.06, yy = q.va === "m" ? q.y - hh / 2 : q.va === "b" ? q.y - hh : q.y; D.chu(s, q.s, x0 + xx, y0 + yy, rw + (q.w ? 0 : 0.04), hh, { pt: q.pt, cap: q.pt < 20 && !q.nac, dau: 1, dam: !!q.b, nghieng: !!q.i, f: q.f, c: m(q.c || "ink"), al: q.al || "l", va: "m", le: 0, ten }); }
    });
    return { x: x0, y: y0, w, h };
  }
  const khoaNen = (b, T) => [coCum(b) ? String(cumNho(b) || b.khung) : b.nen || khungNen(b, 1, 1 / tiLe(b)).x0.toFixed(1), (T && T.DARK) || ""].join("|");
  const chuaBando = (bl) => arr(bl).some((b) => b && (b.kind === "luocdo" || (b.kind === "map" && arr(b.pins).length)));
  const taiNen = () => (BD() ? Promise.resolve() : u.loadScript ? u.loadScript("js/data/bando.js").catch(() => {}) : Promise.resolve());
  const moiKhoi = (packs) => arr(packs).flatMap((p) => arr(p.steps).flatMap((s) => arr(s.pages).flatMap((pg) => arr(pg.blocks)).concat(arr(s.questions).map((q) => q && q.hinh), [s.hinh, s.mau, s.media]))).filter((b) => b && b.kind);
  // Trước khi xuất: nạp dữ liệu nền; có bảng màu T thì dựng sẵn ảnh nền cho PowerPoint
  async function san(x, T) {
    const bl = arr(x).some((p) => p && p.steps) ? moiKhoi(x) : arr(x); if (!chuaBando(bl)) return; await taiNen(); if (!T) return; const m = boMau({ T });
    for (const b0 of bl) { const b = b0.kind === "map" ? tuBanDo(b0) : b0; if (!b || b.kind !== "luocdo" || b.nen === "so-do") continue; const k = khoaNen(b, T); if (nenAnh[k]) continue; const r = tiLe(b), h = r < 1 ? 5.3 : 5.0, w = h * r, s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f2(w * 96)} ${f2(h * 96)}" width="${f2(w * 96)}" height="${f2(h * 96)}">${nenSvg(b, w, h, m)}</svg>`; nenAnh[k] = await L360.NhanDien.raster(s, Math.round(w * 220), Math.round(h * 220), true); }
  }
  const nacCua = (b) => { const x = b.kind === "map" ? tuBanDo(b) : b; if (!x || !F[x.kind]) return 1; const B = dung(x, 6, 4, {}); return Math.max(1, new Set(B.o.map((q) => q.nac)).size); };
  function kiem(b) {
    if (!b || typeof b !== "object") return []; try { return { hinhve: kiemHinh, luocdo: kiemLuocdo, hatvimo: kiemHat, tiettau: kiemNhip, khuongnhac: kiemNhip, dothi: (x) => arr(x.ham).filter((h) => h && !bieuThuc(h.bt)).map((h) => `Đồ thị: chưa hiểu biểu thức “${h.bt}”`).concat(arr(x.day).length || arr(x.ham).length ? [] : ["Đồ thị: chưa có số liệu hay hàm số"]), luudo: (x) => { const id = new Set(arr(x.nut).map((n) => n && n.id)); return arr(x.noi).filter((e) => !id.has(e[0]) || !id.has(e[1])).map((e) => `Lưu đồ: đường nối ${e[0]} → ${e[1]} trỏ tới nút chưa có`); }, sodolai: (x) => (lai(x) && arr(x.p).length === 2 ? [] : ["Sơ đồ lai: thiếu gene hoặc kiểu gene bố mẹ"]) }[b.kind] ? { hinhve: kiemHinh, luocdo: kiemLuocdo, hatvimo: kiemHat, tiettau: kiemNhip, khuongnhac: kiemNhip, dothi: (x) => arr(x.ham).filter((h) => h && !bieuThuc(h.bt)).map((h) => `Đồ thị: chưa hiểu biểu thức “${h.bt}”`).concat(arr(x.day).length || arr(x.ham).length ? [] : ["Đồ thị: chưa có số liệu hay hàm số"]), luudo: (x) => { const id = new Set(arr(x.nut).map((n) => n && n.id)); return arr(x.noi).filter((e) => !id.has(e[0]) || !id.has(e[1])).map((e) => `Lưu đồ: đường nối ${e[0]} → ${e[1]} trỏ tới nút chưa có`); }, sodolai: (x) => (lai(x) && arr(x.p).length === 2 ? [] : ["Sơ đồ lai: thiếu gene hoặc kiểu gene bố mẹ"]) }[b.kind](b) : []; } catch (e) { return ["Khối hình khai chưa đúng khuôn"]; }
  }
  L360.KhoiHinh = { svg, ppt, kiem, san, dung, co: (k) => !!F[k], loai: Object.keys(F), tiLe, nac: nacCua, viTri, tuBanDo, taiNen, bieuThuc, lai, khop, duLieuDt, congThucHat, giaiDiem, NEN: Object.keys(NEN).concat("so-do") };
})();
