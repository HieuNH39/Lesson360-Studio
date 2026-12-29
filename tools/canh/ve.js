/* Bộ cọ vẽ cảnh Arena (chạy trong Chrome không cửa sổ qua tools/canh/xuat.py). Mọi hình đều vẽ bằng mã, không dùng ảnh có sẵn.
   Toạ độ luôn theo khung thiết kế (ngang 1600×900, dọc 900×1600); K.s là số điểm ảnh trên một đơn vị. */
(function () {
  const V = (window.V = {}), TAU = (V.TAU = Math.PI * 2);
  V.mk = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  V.rd = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const kep = (V.kep = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v));
  V.lerp = (a, b, t) => a + (b - a) * t;
  V.muot = (a, b, v) => { v = kep((v - a) / (b - a)); return v * v * (3 - 2 * v); };
  /* ---------- Màu ---------- */
  const nho = {};
  const rgb = (V.rgb = (h) => nho[h] || (nho[h] = h[0] === "#" ? [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) : h.match(/[\d.]+/g).slice(0, 3).map(Number)));
  V.mo = (c, a) => { const [r, g, b] = rgb(c); return `rgba(${r},${g},${b},${a})`; };
  V.tr = (a, b, t) => { const p = rgb(a), q = rgb(b); return "#" + [0, 1, 2].map((i) => Math.round(kep(p[i] + (q[i] - p[i]) * t, 0, 255)).toString(16).padStart(2, "0")).join(""); };
  V.lin = (h) => rgb(h).map((v) => (v / 255) ** 2.2);
  // dải màu: [[0,"#.."],[1,"#.."]] → hàm t → [r,g,b] tuyến tính
  V.dai = (st) => { const L = st.map(([p, c]) => [p, V.lin(c)]); return (t, o = [0, 0, 0]) => { let i = 0; while (i < L.length - 2 && t > L[i + 1][0]) i++; const [p, a] = L[i], [q, b] = L[i + 1], u = kep((t - p) / (q - p || 1)); o[0] = a[0] + (b[0] - a[0]) * u; o[1] = a[1] + (b[1] - a[1]) * u; o[2] = a[2] + (b[2] - a[2]) * u; return o; }; };
  V.lg = (x, x0, y0, x1, y1, st) => { const g = x.createLinearGradient(x0, y0, x1, y1); st.forEach(([p, c]) => g.addColorStop(p, c)); return g; };
  V.rg = (x, X, Y, r, st, r0 = 0) => { const g = x.createRadialGradient(X, Y, r0, X, Y, r); st.forEach(([p, c]) => g.addColorStop(p, c)); return g; };
  V.quang = (x, X, Y, r, c, a = 1, sy = 1, che = "lighter") => { x.save(); x.globalCompositeOperation = che; x.translate(X, Y); x.scale(1, sy); x.fillStyle = V.rg(x, 0, 0, r, [[0, V.mo(c, 0.85 * a)], [0.18, V.mo(c, 0.46 * a)], [0.45, V.mo(c, 0.16 * a)], [0.75, V.mo(c, 0.04 * a)], [1, V.mo(c, 0)]]); x.fillRect(-r, -r, r * 2, r * 2); x.restore(); };
  /* ---------- Nhiễu ---------- */
  const PM = new Uint8Array(512), G2 = new Float32Array(512);
  { const r = V.rd(20261228), p = Array.from({ length: 256 }, (_, i) => i); for (let i = 255; i > 0; i--) { const j = (r() * (i + 1)) | 0; [p[i], p[j]] = [p[j], p[i]]; } for (let i = 0; i < 512; i++) { PM[i] = p[i & 255]; } for (let i = 0; i < 256; i++) { const g = (i / 256) * TAU; G2[i * 2] = Math.cos(g); G2[i * 2 + 1] = Math.sin(g); } }
  const n2 = (V.n2 = (x, y) => { // nhiễu gradient 2 chiều, khoảng -1..1
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, X = xi & 255, Y = yi & 255, u = xf * xf * xf * (xf * (xf * 6 - 15) + 10), v = yf * yf * yf * (yf * (yf * 6 - 15) + 10);
    const a = PM[PM[X] + Y] << 1, b = PM[PM[X + 1] + Y] << 1, c = PM[PM[X] + Y + 1] << 1, d = PM[PM[X + 1] + Y + 1] << 1;
    const p = G2[a] * xf + G2[a + 1] * yf, q = G2[b] * (xf - 1) + G2[b + 1] * yf, r = G2[c] * xf + G2[c + 1] * (yf - 1), s = G2[d] * (xf - 1) + G2[d + 1] * (yf - 1);
    const m = p + u * (q - p), n = r + u * (s - r); return (m + v * (n - m)) * 1.5;
  });
  V.fbm = (x, y, o = 5, l = 2.03, g = 0.5) => { let a = 0.5, s = 0, k = 0; for (let i = 0; i < o; i++) { s += a * n2(x + i * 17.3, y - i * 9.1); k += a; a *= g; x *= l; y *= l; } return s / k; };
  V.gon = (x, y, o = 5, l = 2.03, g = 0.5) => { let a = 0.5, s = 0, k = 0, w = 1; for (let i = 0; i < o; i++) { let n = 1 - Math.abs(n2(x + i * 31.7, y + i * 13.9)); n *= n * w; w = kep(n * 1.6); s += a * n; k += a; a *= g; x *= l; y *= l; } return s / k; };
  // Voronoi: trả [khoảng cách gần nhất, gần nhì, mã ô]
  V.o = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y); let a = 9, b = 9, id = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const h = PM[PM[(xi + i) & 255] + ((yi + j) & 255)], px = xi + i + PM[h] / 255, py = yi + j + PM[h + 1] / 255, d = Math.hypot(px - x, py - y); if (d < a) { b = a; a = d; id = h; } else if (d < b) b = d; } return [a, b, id]; };
  /* ---------- Vẽ từng điểm ----------
     f(x, y, o): ghi màu tuyến tính o[0..2] và độ đục o[3]; bk: vẽ thưa rồi phóng (nền mềm) */
  V.pho = (K, X, Y, w, h, f, bk = 1) => {
    const s = K.s / bk, W = Math.max(1, Math.round(w * s)), H = Math.max(1, Math.round(h * s)), c = V.mk(W, H), x = c.getContext("2d"), im = x.createImageData(W, H), d = im.data, o = [0, 0, 0, 1], g = 1 / 2.2;
    for (let j = 0, p = 0; j < H; j++) for (let i = 0; i < W; i++, p += 4) { o[3] = 1; f(X + (i + 0.5) / s, Y + (j + 0.5) / s, o); if (o[3] <= 0) continue; d[p] = 255 * Math.pow(kep(o[0]), g); d[p + 1] = 255 * Math.pow(kep(o[1]), g); d[p + 2] = 255 * Math.pow(kep(o[2]), g); d[p + 3] = 255 * kep(o[3]); }
    x.putImageData(im, 0, 0); return c;
  };
  // lớp vẽ đã đặt sẵn hệ toạ độ thiết kế
  V.lop = (K, X = 0, Y = 0, w = K.W, h = K.H) => { const c = V.mk(w * K.s, h * K.s), x = c.getContext("2d"); x.setTransform(K.s, 0, 0, K.s, -X * K.s, -Y * K.s); x.lineJoin = x.lineCap = "round"; c.x = x; c.o = [X, Y, w, h]; return c; };
  V.dan = (x, c, X = c.o ? c.o[0] : 0, Y = c.o ? c.o[1] : 0, w = c.o ? c.o[2] : 0, h = c.o ? c.o[3] : 0) => x.drawImage(c, X, Y, w, h);
  V.nhoe = (c, r) => { const d = V.mk(c.width, c.height), x = d.getContext("2d"); x.filter = `blur(${r}px)`; x.drawImage(c, 0, 0); d.o = c.o; return d; };
  /* Viền sáng: sáng mép hướng (dx,dy) của khối trong lớp c */
  V.vien = (c, dx, dy, mau, a = 1, mo = 0.6, day = 1) => {
    const d = V.mk(c.width, c.height), x = d.getContext("2d"); x.drawImage(c, 0, 0); x.globalCompositeOperation = "source-in"; x.fillStyle = mau; x.fillRect(0, 0, d.width, d.height); x.globalCompositeOperation = "destination-out"; if (mo) x.filter = `blur(${mo}px)`; for (let i = 0; i < day; i++) x.drawImage(c, -dx, -dy); x.filter = "none";
    const y = c.getContext("2d"); y.save(); y.setTransform(1, 0, 0, 1, 0, 0); y.globalCompositeOperation = "source-atop"; y.globalAlpha = a; y.drawImage(d, 0, 0); y.restore();
  };
  // tô chồng chỉ lên phần đã vẽ của lớp
  V.phu = (c, mau, a = 1, che = "source-atop") => { const y = c.getContext("2d"); y.save(); y.setTransform(1, 0, 0, 1, 0, 0); y.globalCompositeOperation = che; y.globalAlpha = a; if (typeof mau === "function") mau(y, c.width, c.height); else { y.fillStyle = mau; y.fillRect(0, 0, c.width, c.height); } y.restore(); };
  // nhân màu (bóng đổ, ngược sáng) mà giữ nguyên phần trong suốt của lớp
  V.nhan = (c, ve, a = 1) => { const d = V.mk(c.width, c.height), y = d.getContext("2d"); y.drawImage(c, 0, 0); y.globalCompositeOperation = "multiply"; if (typeof ve === "function") ve(y, d.width, d.height); else { y.fillStyle = ve; y.fillRect(0, 0, d.width, d.height); } y.globalCompositeOperation = "destination-in"; y.drawImage(c, 0, 0); const x = c.getContext("2d"); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = a; x.globalCompositeOperation = "source-atop"; x.drawImage(d, 0, 0); x.restore(); };
  /* ---------- Nét ---------- */
  V.cong = (P, kin) => { const p = new Path2D(), n = P.length, g = (i) => (kin ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))]); p.moveTo(P[0][0], P[0][1]); for (let i = 0; i < (kin ? n : n - 1); i++) { const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); p.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); } if (kin) p.closePath(); return p; };
  // đường gãy tự nhiên (núi đá): chia đôi, lệch vuông góc
  V.gay = (P, amp, seed = 1, lan = 6, g = 0.55) => { const r = V.rd(seed); let L = P.map((p) => p.slice(0, 2)); for (let k = 0; k < lan; k++) { const M = [L[0]]; for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, e = (r() - 0.5) * amp * Math.min(1, d / 60); M.push([(a[0] + b[0]) / 2 - ((b[1] - a[1]) / d) * e, (a[1] + b[1]) / 2 + ((b[0] - a[0]) / d) * e], b); } L = M; amp *= g; } return L; };
  V.tuyen = (L, kin) => { const p = new Path2D(); L.forEach((q, i) => p[i ? "lineTo" : "moveTo"](q[0], q[1])); if (kin) p.closePath(); return p; };
  // nội suy y theo x trên đường gãy
  V.cao = (L) => { const A = L.slice().sort((a, b) => a[0] - b[0]); return (x) => { let a = 0, b = A.length - 1; if (x <= A[0][0]) return A[0][1]; if (x >= A[b][0]) return A[b][1]; while (b - a > 1) { const m = (a + b) >> 1; A[m][0] <= x ? (a = m) : (b = m); } return A[a][1] + ((A[b][1] - A[a][1]) * (x - A[a][0])) / (A[b][0] - A[a][0] || 1); }; };
  // ống thuôn: thân cây, cành, rễ, dây
  V.ong = (x, P, r0, r1, mau, n = 26) => { const f = V.noi(P), L = [], R = []; for (let i = 0; i <= n; i++) { const t = i / n, a = f(t), b = f(Math.min(1, t + 0.01)), c = f(Math.max(0, t - 0.01)), d = Math.hypot(b[0] - c[0], b[1] - c[1]) || 1, r = typeof r0 === "function" ? r0(t) : r0 + (r1 - r0) * t, nx = -(b[1] - c[1]) / d, ny = (b[0] - c[0]) / d; L.push([a[0] + nx * r, a[1] + ny * r]); R.unshift([a[0] - nx * r, a[1] - ny * r]); } const p = V.tuyen(L.concat(R), true); if (mau) { x.fillStyle = mau; x.fill(p); } return p; };
  // điểm trên đường cong qua các nút, t 0..1 theo số đoạn
  V.noi = (P) => (t) => { const n = P.length - 1, q = kep(t) * n, i = Math.min(n - 1, Math.floor(q)), u = q - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n, i + 2)], cr = (k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u * u * u); return [cr(0), cr(1)]; };
  /* ---------- Lọc "bột màu" (Kuwahara tổng quát 8 múi): gom nét, bỏ nhiễu vụn, giữ mép ---------- */
  V.but = (c, r = 3, q = 6) => {
    const W = c.width, H = c.height, x = c.getContext("2d"), im = x.getImageData(0, 0, W, H), D = im.data, out = x.createImageData(W, H), O = out.data, N = 8, S = Array.from({ length: N }, () => []);
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const d = Math.hypot(i, j); if (d > r + 0.3) continue; const g = Math.exp((-d * d) / (r * r * 0.7)); if (d < 0.5) { S.forEach((s) => s.push([0, g / N])); continue; } const a = (Math.atan2(j, i) + TAU) % TAU, k = (a / TAU) * N; for (let m = 0; m < N; m++) { let e = Math.abs(k - m); e = Math.min(e, N - e); if (e < 1) S[m].push([(j * W + i) * 4, g * (1 - e), i, j]); } }
    const F = S.map((s) => { const n = s.length, o = new Int32Array(n), w = new Float32Array(n); let t = 0; s.forEach((a) => (t += a[1])); s.forEach((a, i) => { o[i] = a[0]; w[i] = a[1] / t; }); return [o, w, n]; });
    for (let y = 0; y < H; y++) for (let X = 0; X < W; X++) {
      const p = (y * W + X) * 4; if (y < r || X < r || y >= H - r || X >= W - r || !D[p + 3]) { O[p] = D[p]; O[p + 1] = D[p + 1]; O[p + 2] = D[p + 2]; O[p + 3] = D[p + 3]; continue; }
      let R = 0, G = 0, B = 0, A = 0, T = 0;
      for (let m = 0; m < N; m++) { const [o, w, n] = F[m]; let a = 0, b = 0, d = 0, e = 0, v = 0, z = 0; for (let i = 0; i < n; i++) { const k = p + o[i], g = w[i], u = D[k], l = D[k + 1], h = D[k + 2], f = D[k + 3], y1 = u * 0.3 + l * 0.59 + h * 0.11; a += g * u; b += g * l; d += g * h; e += g * f; v += g * y1; z += g * y1 * y1; } const s2 = Math.max(0, z - v * v), k = 1 / (1 + Math.pow(s2 * 0.06, q * 0.5)); R += a * k; G += b * k; B += d * k; A += e * k; T += k; }
      O[p] = R / T; O[p + 1] = G / T; O[p + 2] = B / T; O[p + 3] = D[p + 3] > 250 ? 255 : A / T;
    }
    x.putImageData(out, 0, 0); return c;
  };
  /* ---------- Mây khối có sáng ---------- cụm bọt chồng nhau, sáng từ hướng (sx,sy) */
  V.may = (x, X, Y, w, h, o = {}) => {
    const r = V.rd(o.seed || 1), n = o.n || 42, C = o.mau || ["#FFF3DC", "#F2B98A", "#8A6A86"], P = [];
    for (let i = 0; i < n; i++) { const t = r() * 2 - 1, e = Math.pow(1 - t * t, 0.7), q = r(); P.push([X + (t * w) / 2, Y - q * e * h * 0.78, (0.12 + 0.2 * r()) * h * (0.5 + e * 0.9) * (1 - q * 0.35)]); }
    P.sort((a, b) => a[1] - a[2] * 0.2 - (b[1] - b[2] * 0.2)); const sx = o.sx == null ? -0.35 : o.sx, sy = o.sy == null ? -0.5 : o.sy;
    P.forEach(([a, b, q]) => { const t = kep((Y - b) / h), g = V.rg(x, a + sx * q * 0.5, b + sy * q * 0.5, q * 1.35, [[0, V.mo(V.tr(C[1], C[0], 0.35 + t * 0.65), 0.95)], [0.5, V.mo(V.tr(C[1], C[0], t * 0.7), 0.85)], [0.82, V.mo(V.tr(C[2], C[1], 0.3 + t * 0.6), 0.55)], [1, V.mo(C[2], 0)]]); x.fillStyle = g; x.beginPath(); x.arc(a, b, q * 1.35, 0, TAU); x.fill(); });
  };
  // đám mây trong suốt, có mặt sáng và bụng tối (màu trung tính, lúc chạy nhuộm theo trời)
  V.dam = (K, w, h, o = {}) => {
    const sd = o.seed || 1, nn = o.nen == null ? 0.52 : o.nen, sx = o.sx == null ? 7 : o.sx, sy = o.sy == null ? -8 : o.sy, C = V.dai(o.mau || [[0, "#8FA3B4"], [0.5, "#D5DDE2"], [1, "#FFFFFF"]]), f = o.f || 0.011;
    const dy = (a, b) => { const u = (a / w) * 2 - 1, v = b / h, day = 1 - Math.pow(Math.abs(u), 2.4), tren = v < nn ? 1 - Math.pow((nn - v) / nn, 1.5) : 1 - Math.pow((v - nn) / (1 - nn), 1.25), q = V.fbm(a * f + sd * 13.7, b * f * 2.1 - sd * 5.1, 5) + 0.35 * V.fbm(a * f * 3.4, b * f * 4 + sd, 3); return day * tren * 1.15 + q * 0.95 - 0.62; };
    const c = V.pho(K, 0, 0, w, h, (a, b, q) => { const d = dy(a, b); if (d < -0.02) { q[3] = 0; return; } const l = V.kep(0.58 + (d - dy(a + sx, b + sy)) * 1.5 - (b / h - 0.42) * 0.55); C(l, q); q[3] = V.muot(-0.02, o.mem || 0.42, d) * (o.a || 1); }, o.bk || 1); c.o = [0, 0, w, h]; return c;
  };
  /* mây tích bông: nhiều cụm bọt nhoè vào nhau, mép cuộn theo nhiễu, sáng dịu theo hướng nắng, bụng mây mát màu.
     o: seed, n, mau (tối→sáng), s [hướng sáng x, y], day (phần đáy tan dần), a, to (độ to của bọt) */
  V.tich = (K, X, Y, w, h, o = {}) => {
    const r = V.rd(o.seed || 1), n = o.n || 24, S = [], dai = V.dai(o.mau || [[0, "#6E7F9A"], [0.45, "#C9B8B8"], [0.8, "#FFE2C0"], [1, "#FFFBEF"]]), [lx, ly] = o.s || [0.6, -0.3], sd = (o.seed || 1) * 7.3, q = [0, 0, 0], kT = o.to || 1;
    const dinh = (t) => { let v = 0; for (let i = 0; i < 4; i++) v += Math.exp(-(((t - D[i][0]) / D[i][1]) ** 2)) * D[i][2]; return Math.min(1, v); }, D = Array.from({ length: 4 }, () => [r() * 1.5 - 0.75, 0.22 + r() * 0.3, 0.5 + r() * 0.5]);
    for (let i = 0; i < n * 2; i++) { const t = r() * 2 - 1, e = Math.pow(1 - t * t, 0.6) * (0.35 + 0.65 * dinh(t)), c = Math.pow(r(), 0.7), R = h * kT * (0.13 + 0.13 * r()) * (0.6 + 0.6 * e); S.push([X + w / 2 + t * (w / 2 - R * 1.3), Y + h * 0.84 - c * e * (h * 0.84 - R * 1.5), R]); }
    for (let i = 0; i < n * 3; i++) { const p = S[(r() * n * 2) | 0], g = -Math.PI * r(), R = p[2] * (0.34 + 0.3 * r()); S.push([p[0] + Math.cos(g) * p[2] * 0.85, p[1] + Math.sin(g) * p[2] * 0.8, R]); }
    const c = V.pho(K, X, Y, w, h, (a, b, p) => {
      const u = a + V.fbm(a * 0.02 + sd, b * 0.024, 3) * h * 0.1 + V.fbm(a * 0.06 - sd, b * 0.07, 2) * h * 0.03, v = b + V.fbm(a * 0.02 - sd, b * 0.024 + 9, 3) * h * 0.1 + V.fbm(a * 0.06 + sd, b * 0.07 + 4, 2) * h * 0.03; let F = 0, gx = 0, gy = 0, sau = 0;
      for (const [cx, cy, R] of S) { const dx = u - cx, dy = v - cy, d = (dx * dx + dy * dy) / (R * R); if (d > 3.4) continue; const m = Math.exp(-d * 1.7); F += m; gx += (dx / R) * m; gy += (dy / R) * m; sau += m * m; }
      if (F < 0.12) { p[3] = 0; return; } const l0 = Math.hypot(gx, gy) + 0.0001, d2 = l0 / F, nx = gx / F, ny = gy / F, t = (b - Y) / h, l = V.kep(0.47 + (nx * lx + ny * ly) * 0.62 - (t - 0.36) * 0.46 + V.kep(1 - d2) * 0.06 - V.muot(0.5, 0.14, F) * -0.1); void sau;
      dai(l, q); p[0] = q[0]; p[1] = q[1]; p[2] = q[2]; p[3] = V.muot(0.14, 0.46, F) * V.muot(1, 1 - (o.day == null ? 0.24 : o.day), t) * (o.a || 1);
    }, o.bk || 1); c.o = [X, Y, w, h]; return c;
  };
  // chép một phần lớp ra tấm riêng
  V.cat = (c, K, X, Y, w, h) => { const d = V.mk(w * K.s, h * K.s); d.getContext("2d").drawImage(c, -X * K.s, -Y * K.s); d.o = [X, Y, w, h]; return d; };
  /* ---------- Cây ---------- */
  // cây thông/lãnh sam: tán răng cưa, một bên sáng
  V.thong = (x, X, Y, h, toi, sang, seed = 1, nga = 0) => { const r = V.rd(seed), n = 5 + ((r() * 3) | 0), w = h * (0.17 + r() * 0.06); x.save(); x.translate(X, Y); x.transform(1, 0, nga, 1, 0, 0); x.fillStyle = V.tr(toi, "#000000", 0.35); x.fillRect(-h * 0.018, -h * 0.14, h * 0.036, h * 0.16); for (let k = 0; k < 2; k++) { x.fillStyle = k ? sang : toi; x.beginPath(); x.moveTo(0, -h); for (let i = 0; i < n; i++) { const t = (i + 1) / n, q = w * Math.pow(t, 0.85) * (0.86 + r() * 0.28), y = -h + h * 0.92 * t; k ? x.lineTo(q * 0.95, y - h * 0.012) : x.lineTo(q, y + h * 0.02 * r()); x.lineTo(q * (k ? 0.36 : 0.45), y - h * 0.05); } if (k) { x.lineTo(w * 0.12, -h * 0.08); x.closePath(); } else { for (let i = n - 1; i >= 0; i--) { const t = (i + 1) / n, q = w * Math.pow(t, 0.85) * (0.86 + r() * 0.28), y = -h + h * 0.92 * t; x.lineTo(-q * 0.45, y - h * 0.05 + h * 0.04); x.lineTo(-q, y + h * 0.02 * r()); x.lineTo(-q * 0.42, y - h * 0.07); } x.closePath(); } x.fill(); } x.restore(); };
  /* thân, cành, rễ cong có khối và vớ vỏ: P là các nút, ban(t) là bán kính. o: dai (dải màu tối→sáng), reuDai, reu (0..1), s: [hướng sáng x, y], tho (độ nhăn vỏ) */
  V.than = (K, x, P, ban, o = {}) => {
    const n = o.n || 70, f = V.noi(P), S = [], bk = typeof ban === "function" ? ban : (t) => ban[0] + (ban[1] - ban[0]) * t; let d = 0;
    for (let i = 0; i <= n; i++) { const t = i / n, q = f(t); if (i) d += Math.hypot(q[0] - S[i - 1][0], q[1] - S[i - 1][1]); S.push([q[0], q[1], bk(t), d, t]); }
    for (let i = 0; i <= n; i++) { const a = S[Math.max(0, i - 1)], b = S[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; S[i][5] = (b[0] - a[0]) / l; S[i][6] = (b[1] - a[1]) / l; }
    const X0 = Math.min(...S.map((q) => q[0] - q[2])) - 2, X1 = Math.max(...S.map((q) => q[0] + q[2])) + 2, Y0 = Math.max(-20, Math.min(...S.map((q) => q[1] - q[2])) - 2), Y1 = Math.min(K.H + 20, Math.max(...S.map((q) => q[1] + q[2])) + 2);
    const dai = V.dai(o.dai || [[0, "#0C1A14"], [0.4, "#3A3326"], [0.75, "#7A6444"], [1, "#D9B57A"]]), rd = V.dai(o.reuDai || [[0, "#0A2318"], [0.5, "#2F6A38"], [1, "#B9CF6A"]]), [lx, ly] = o.s || [0.6, -0.5], sd = o.seed || 1, tho = o.tho || 1, reu = o.reu == null ? 0.4 : o.reu, a = [0, 0, 0], b = [0, 0, 0], gm = o.gon || 1;
    const c = V.pho(K, X0, Y0, X1 - X0, Y1 - Y0, (X, Y, q) => {
      let m = 1e9, k = 0; for (let i = 0; i <= n; i++) { const e = Math.hypot(S[i][0] - X, S[i][1] - Y) - S[i][2]; if (e < m) { m = e; k = i; } } if (m > 0.5) { q[3] = 0; return; }
      const s = S[k], ex = X - s[0], ey = Y - s[1], tr = s[2] * (1 + 0.045 * V.fbm(s[3] * 0.03 + sd, ex * 0.01, 3)), u = V.kep((ex * -s[6] + ey * s[5]) / tr, -1, 1), z = Math.sqrt(1 - u * u), g = Math.asin(u), L = s[3] + ex * s[5] + ey * s[6];
      const W2 = V.fbm(g * 1.3 + sd * 3, L * 0.006, 3), D = (gg, LL) => V.gon(gg * 3.2 * gm + W2 * 0.8 + sd * 7, LL * 0.0046 + sd, 4), d0 = D(g, L), dx = D(g + 0.025, L) - d0, dy = D(g, L + 3) - d0, nu = u - dx * 3 * tho, nx = -s[6] * nu + s[5] * -dy * 4, ny = s[5] * nu + s[6] * -dy * 4;
      const l = V.kep((nx * lx + ny * ly) * 0.62 + z * 0.24 + (d0 - 0.42) * 0.42 * tho + 0.1), rim = Math.pow(V.kep(-s[6] * u * lx + s[5] * u * ly + dx * 0.8), 7) * (o.vien == null ? 0.6 : o.vien); dai(V.kep(l + rim), a); rd(V.kep(l * 1.1 + rim * 0.8), b);
      const r = V.kep(V.muot(0.02, 0.34, V.fbm(X * 0.013 + sd * 5, Y * 0.011, 4) + (-ny) * 0.34 + (o.reuDay || 0) * (s[4] - 0.5)) * reu * 1.6); for (let i = 0; i < 3; i++) q[i] = a[i] * (1 - r) + b[i] * r; q[3] = V.kep(0.5 - m);
    }); x.drawImage(c, X0, Y0, X1 - X0, Y1 - Y0);
  };
  // tán lá: hàng trăm nét lá nhọn, sáng theo hướng và theo cụm; viền tán rời từng lá
  V.tan = (x, X, Y, rx, ry, o = {}) => {
    const r = V.rd(o.seed || 1), n = o.n || 260, C = o.mau || ["#12301F", "#2C5B33", "#7FA045", "#E6E08A"], L = o.la || 9, sx = o.sx == null ? -0.5 : o.sx, sy = o.sy == null ? -0.8 : o.sy, dai = V.dai(C.map((c, i) => [i / (C.length - 1), c])), sd = o.seed || 1;
    const ve = (px, py, g, q, m) => { const a = X + px * rx, b = Y + py * ry, c = Math.cos(g), d = Math.sin(g), w = q * (o.det || 0.36); x.fillStyle = m; x.beginPath(); x.moveTo(a - c * q, b - d * q); x.quadraticCurveTo(a - d * w * 1.5, b + c * w * 1.5, a + c * q, b + d * q); x.quadraticCurveTo(a + d * w * 1.5, b - c * w * 1.5, a - c * q, b - d * q); x.fill(); };
    if (o.nen !== 0) { x.fillStyle = C[0]; for (let i = 0; i < 9; i++) { const g = r() * TAU, d = Math.sqrt(r()) * 0.5; x.beginPath(); x.ellipse(X + Math.cos(g) * d * rx, Y + Math.sin(g) * d * ry, rx * 0.36, ry * 0.36, 0, 0, TAU); x.fill(); } const m = Math.round(n * 0.55); for (let i = 0; i < m; i++) { const g = r() * TAU, d = 0.45 + r() * 0.62; ve(Math.cos(g) * d, Math.sin(g) * d, r() * TAU, L * (0.8 + r() * 0.6), C[0]); } }
    for (let i = 0; i < n; i++) {
      const u = i / n, g = r() * TAU, d = Math.sqrt(r()) * (1.04 - u * 0.12), px = Math.cos(g) * d, py = Math.sin(g) * d, cum = n2(px * 2.6 + sd, py * 2.6 - sd * 0.7);
      const l = kep(0.2 + 0.34 * (px * sx + py * sy) + cum * 0.5 + u * 0.22 + (r() - 0.5) * 0.2), c = dai(l);
      ve(px, py, (o.goc == null ? g + 1.2 : o.goc) + (r() - 0.5) * 1.6, L * (0.6 + r() * 0.65), `rgb(${c.map((v) => Math.round(255 * Math.pow(v, 1 / 2.2))).join()})`);
    }
  };
})();
/* ---------- Khối tròn xoay ---------- chiếu trực giao, có che khuất: V.xoay(K, X, Y, w, h, {C, A, prof, n, m})
   C: gốc [x, y] trên giấy · A: trục [phải, xuống, về phía người xem] (đơn vị) · prof(t) → [cao dọc trục, bán kính], t 0..1
   Trả { W, H, t, g, B } : với mỗi điểm ảnh, t là vị trí trên biên dạng (-1: trống), g là góc quanh trục (0 = phía người xem). V.phap: pháp tuyến ở (t, g). */
V.truc = (A) => { const l = Math.hypot(...A), a = A.map((v) => v / l), k = a[2], b2 = [-a[0] * k, -a[1] * k, 1 - k * k], m = Math.hypot(...b2) || 1, B2 = b2.map((v) => v / m), B1 = [B2[1] * a[2] - B2[2] * a[1], B2[2] * a[0] - B2[0] * a[2], B2[0] * a[1] - B2[1] * a[0]]; if (B1[0] < 0) for (let i = 0; i < 3; i++) B1[i] = -B1[i]; return { A: a, B1, B2 }; };
V.xoay = (K, X, Y, w, h, { C, A, prof, n = 2200, m = 900, nua = 1 }) => {
  const s = K.s, W = Math.round(w * s), H = Math.round(h * s), B = V.truc(A), T = new Float32Array(W * H).fill(-1), Gc = new Float32Array(W * H), Z = new Float32Array(W * H).fill(-1e9);
  const sn = new Float32Array(n), cs = new Float32Array(n), go = new Float32Array(n); for (let i = 0; i < n; i++) { const g = ((i + 0.5) / n - 0.5) * V.TAU * nua; go[i] = g; sn[i] = Math.sin(g); cs[i] = Math.cos(g); }
  for (let j = 0; j <= m; j++) { const t = j / m, [d, r] = prof(t), px = C[0] + B.A[0] * d, py = C[1] + B.A[1] * d, pz = B.A[2] * d; for (let i = 0; i < n; i++) { const x = ((px + r * (B.B1[0] * sn[i] + B.B2[0] * cs[i]) - X) * s) | 0, y = ((py + r * (B.B1[1] * sn[i] + B.B2[1] * cs[i]) - Y) * s) | 0; if (x < 0 || y < 0 || x >= W || y >= H) continue; const z = pz + r * (B.B1[2] * sn[i] + B.B2[2] * cs[i]), k = y * W + x; if (z > Z[k]) { Z[k] = z; T[k] = t; Gc[k] = go[i]; } } }
  return { W, H, t: T, g: Gc, B, s, prof };
};
V.phap = (q, t, g) => { const e = 0.004, a = q.prof(Math.max(0, t - e)), b = q.prof(Math.min(1, t + e)), dd = b[0] - a[0], dr = b[1] - a[1], l = Math.hypot(dd, dr) || 1, nr = Math.abs(dd) / l, na = (-dr / l) * (dd < 0 ? -1 : 1), s = Math.sin(g), c = Math.cos(g), { A, B1, B2 } = q.B; return [0, 1, 2].map((i) => nr * (B1[i] * s + B2[i] * c) + na * A[i]); };
