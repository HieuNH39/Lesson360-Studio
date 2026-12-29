/* Tò He – nét vẽ cơ bản: khối bột một lớp sáng tối, sợi vặn thừng hai màu, đầu, dải bột vắt trán, chỏm, mắt, miệng, vân bột, bàn tay.
   Giống loài: mỗi Tò He được nặn từ một khối bột và một SỢI BỘT màu thứ hai. Sợi ấy hất đuôi ở má trái, vắt ngang trán rồi quấn lên thành chỏm;
   tay chân là hai màu bột vặn vào nhau. Toạ độ chung: người đứng giữa x = 100, mặt đất y = 272, đầu từ y = 41 tới 138, chân chỏm ở (124, 50).
   Ánh sáng từ trên bên trái. Toàn bộ hình do dự án tự vẽ. */
(function () {
  const L360 = window.L360, B = {};
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, k) => { const x = hex(a), y = hex(b); return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, "0")).join(""); };
  const toi = (c, k = 0.24) => mix(c, "#24103F", k), sang = (c, k = 0.3) => mix(c, "#FFF6E6", k);
  B.rgba = (c, a) => `rgba(${hex(c).join(",")},${a})`;
  const kcMau = (a, b) => Math.hypot(...hex(a).map((v, i) => v - hex(b)[i]));
  const chieu = (c) => { const [r, g, b] = hex(c).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  /* Mảng chuyển màu dùng chung trong một hình; B.mo() mở sổ mới, B.dong() trả <defs> */
  let so = new Map(), tien = "t";
  B.phien = 0;
  B.gon = 0; // 1: nét rút gọn cho hình nhỏ
  B.mo = (p) => { so = new Map(); tien = p; B.phien++; };
  B.dong = () => { let s = ""; so.forEach((v) => (s += v[1])); return s ? `<defs>${s}</defs>` : ""; };
  const ghi = (k, f) => { if (!so.has(k)) { const id = tien + so.size; so.set(k, [id, f(id)]); } return `url(#${so.get(k)[0]})`; };
  // kh: khối tròn; kt: ống dọc; kn: mảng vải (sáng trên, tối dưới). Giữa để phẳng màu, chỉ một lớp tối ở rìa.
  const kh = (c, { x = 0.36, y = 0.26, r = 0.86, s = 0.2, d = 0.22 } = {}) => ghi(["r", c, x, y, r, s, d].join(), (id) => `<radialGradient id="${id}" cx="${x}" cy="${y}" r="${r}"><stop offset="0" stop-color="${sang(c, s)}"/><stop offset=".34" stop-color="${c}"/><stop offset=".66" stop-color="${c}"/><stop offset=".92" stop-color="${toi(c, d)}"/></radialGradient>`);
  const kt = (c, { s = 0.16, d = 0.2 } = {}) => ghi(["t", c, s, d].join(), (id) => `<linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="${sang(c, s * 0.6)}"/><stop offset=".3" stop-color="${sang(c, s)}"/><stop offset=".56" stop-color="${c}"/><stop offset="1" stop-color="${toi(c, d)}"/></linearGradient>`);
  const kn = (c, { s = 0.1, d = 0.16 } = {}) => ghi(["n", c, s, d].join(), (id) => `<linearGradient id="${id}" x1=".1" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="${sang(c, s)}"/><stop offset=".4" stop-color="${c}"/><stop offset="1" stop-color="${toi(c, d)}"/></linearGradient>`);
  const kp = (o = 0.2) => ghi("kp" + o, (id) => `<linearGradient id="${id}" x1="0" x2="1"><stop offset=".56" stop-color="#1C0B33" stop-opacity="0"/><stop offset="1" stop-color="#1C0B33" stop-opacity="${o}"/></linearGradient>`);
  const loang = (c, o = 0.5) => ghi("lg" + c + o, (id) => `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`);
  // Mặt nạ mờ dần theo chiều dọc: nối hai đốt tay áo, ống quần cho liền vải. y0 đục, y1 trong suốt
  const man = (y0, y1) => ghi("mo" + y0 + "_" + y1, (id) => `<mask id="${id}" maskUnits="userSpaceOnUse" x="-40" y="-40" width="80" height="110"><linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${y0}" y2="${y1}"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><rect x="-40" y="-40" width="80" height="110" fill="url(#${id}g)"/></mask>`);
  const cat = (d) => ghi("c" + d, (id) => `<clipPath id="${id}"><path d="${d}"/></clipPath>`);
  const n1 = (v) => String(Math.round(v * 10) / 10);
  const P = (d, f, x = "") => `<path d="${d}" fill="${f}" ${x}/>`;
  const E = (cx, cy, rx, ry, f, x = "") => `<ellipse cx="${n1(cx)}" cy="${n1(cy)}" rx="${n1(rx)}" ry="${n1(ry)}" fill="${f}" ${x}/>`;
  const C = (cx, cy, r, f, x = "") => `<circle cx="${n1(cx)}" cy="${n1(cy)}" r="${n1(r)}" fill="${f}" ${x}/>`;
  const R = (x, y, w, h, r, f, z = "") => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" rx="${n1(r)}" fill="${f}" ${z}/>`;
  const L = (d, c, w = 3, x = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"${x.includes("linecap") ? "" : ' stroke-linecap="round"'} stroke-linejoin="round" ${x}/>`;
  const G = (s, t) => `<g transform="${t}">${s}</g>`;
  const M = (s, x = 200) => G(s, `matrix(-1 0 0 1 ${x} 0)`), D = (s) => s + M(s);
  const BONG = "#1C0B33", W = "#FFFDF8", K = "#1E1530", KEM = "#F8F0E1";
  // Sao, tim, hoa bằng bột (góc mềm)
  const sao = (x, y, r, f, n = 5, k = 0.52, g0 = -90, w = 0.28) => { const d = `M${Array.from({ length: n * 2 }, (_, i) => { const q = i % 2 ? r * k : r, a = ((g0 + (180 / n) * i) * Math.PI) / 180; return `${n1(x + q * Math.cos(a))} ${n1(y + q * Math.sin(a))}`; }).join("L")}Z`; return P(d, f, `stroke="${f}" stroke-width="${n1(r * w)}" stroke-linejoin="round"`); };
  const tim = (x, y, r, f) => P(`M${n1(x)} ${n1(y + r * 0.95)}C${n1(x - r * 1.6)} ${n1(y - r * 0.05)} ${n1(x - r * 0.95)} ${n1(y - r * 1.05)} ${n1(x)} ${n1(y - r * 0.35)}C${n1(x + r * 0.95)} ${n1(y - r * 1.05)} ${n1(x + r * 1.6)} ${n1(y - r * 0.05)} ${n1(x)} ${n1(y + r * 0.95)}Z`, f);
  const hoa = (x, y, r, f, nh = "#F3B63A", n = 5) => Array.from({ length: n }, (_, i) => { const a = ((i * 360) / n - 90) * (Math.PI / 180); return C(x + Math.cos(a) * r * 0.58, y + Math.sin(a) * r * 0.58, r * 0.5, f); }).join("") + C(x, y, r * 0.32, nh);
  /* Đường cong mượt qua các điểm [x, y, bán kính] */
  const cong = (p, m = 40) => {
    const o = [], g = (i) => p[Math.max(0, Math.min(p.length - 1, i))];
    for (let k = 0; k <= m; k++) { const t = (k / m) * (p.length - 1), i = Math.min(p.length - 2, Math.floor(t)), u = t - i, a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2), f = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u * u * u); o.push([f(0), f(1), Math.max(0.6, f(2))]); }
    return o.map((q, i) => { const a = o[Math.max(0, i - 1)], b = o[Math.min(m, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return { x: q[0], y: q[1], r: q[2], nx: -dy / l, ny: dx / l }; });
  };
  // Ống bột dày mỏng tuỳ chỗ
  const ong = (p, f, x = "") => { const q = cong(p, 6 * (p.length - 1)), l = q.map((c) => `${n1(c.x + c.nx * c.r)} ${n1(c.y + c.ny * c.r)}`), r = q.map((c) => `${n1(c.x - c.nx * c.r)} ${n1(c.y - c.ny * c.r)}`).reverse(), e = q[q.length - 1], b = q[0]; return P(`M${l.join("L")}A${n1(e.r)} ${n1(e.r)} 0 0 0 ${r.join("L")}A${n1(b.r)} ${n1(b.r)} 0 0 0 ${l[0]}Z`, f, x); };
  /* Sợi bột hai màu vặn thừng: ống bột trơn, từng múi hai màu quấn chéo hình chữ S, mép phồng nhẹ theo múi. p: các điểm [x, y, bán kính] */
  const xoan = (p, n, a, b, { phong = 0.2, dau = 1, cuoi = 1 } = {}) => {
    const m = 72, q = cong(p, m), kq = (t) => q[Math.max(0, Math.min(m, Math.round(t * m)))], at = (t, s, k = 1) => { const z = kq(t); return `${n1(z.x + z.nx * z.r * s * k)} ${n1(z.y + z.ny * z.r * s * k)}`; }, d = 0.62 / n, mauM = (i) => (((i % 2) + 2) % 2 ? a : b);
    let s = "";
    if (dau) s += C(q[0].x, q[0].y, q[0].r * 1.02, mauM(-1));
    if (cuoi) s += C(q[m].x, q[m].y, q[m].r * 1.02, toi(mauM(n - 1), 0.08));
    for (let i = -1; i <= n; i++) {
      const c = mauM(i), t0 = i / n, t1 = (i + 1) / n, g = (t0 + t1) / 2;
      if (t1 + d <= 0 || t0 - d >= 1) continue;
      const S0 = `C${at(t1 - d * 0.35, 0.42)} ${at(t1 + d * 0.35, -0.42)} ${at(t1 + d, -1)}`, S1 = `C${at(t0 + d * 0.35, -0.42)} ${at(t0 - d * 0.35, 0.42)} ${at(t0 - d, 1)}`;
      s += P(`M${at(t0 - d, 1)}Q${at(g - d, 1, 1 + phong)} ${at(t1 - d, 1)}${S0}Q${at(g + d, -1, 1 + phong)} ${at(t0 + d, -1)}${S1}Z`, c, `stroke="${c}" stroke-width=".7"`);
      if (!B.gon && t1 - d < 1 && t1 + d > 0) s += L(`M${at(t1 - d, 1)}${S0}`, toi(c, 0.5), 1.1, 'opacity=".5"');
      if (!B.gon && g > 0.02 && g < 1) s += L(`M${at(t0 + 0.2 / n - d, 0.84)}C${at(t0 + 0.3 / n - d * 0.35, 0.4)} ${at(t0 + 0.34 / n, 0.1)} ${at(t0 + 0.4 / n + d * 0.2, -0.3)}`, sang(c, 0.5), n1(Math.max(1, kq(g).r * 0.2)), 'opacity=".55"');
    }
    const r = q.reduce((x, z) => x + z.r, 0) / q.length;
    return s + L(`M${Array.from({ length: 15 }, (_, i) => at(0.02 + (i / 14) * 0.96, -0.68)).join("L")}`, BONG, n1(r * 0.6), 'opacity=".13" stroke-linecap="butt"');
  };
  // Cánh, lá: từ gốc tới ngọn, w là nửa bề rộng
  const canh = (x0, y0, x1, y1, w, c, { gan, day = 0.55 } = {}) => {
    const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, q = (t, s) => `${n1(x0 + dx * t + nx * w * s)} ${n1(y0 + dy * t + ny * w * s)}`;
    return P(`M${n1(x0)} ${n1(y0)}C${q(0.05, 1.25)} ${q(day, 1.35)} ${n1(x1)} ${n1(y1)}C${q(day, -1.35)} ${q(0.05, -1.25)} ${n1(x0)} ${n1(y0)}Z`, kh(c)) + (gan ? L(`M${q(0.1, 0)}L${q(0.8, 0)}`, gan, 2, 'opacity=".55"') : "");
  };
  const xoay = (x, y, r, c, w = 4, v = 2.2) => { let d = ""; for (let i = 0; i <= 26; i++) { const t = i / 26, a = t * v * Math.PI * 2 - 1.2, q = r * (1 - t * 0.94); d += (i ? "L" : "M") + n1(x + Math.cos(a) * q) + " " + n1(y + Math.sin(a) * q); } return L(d, c, w); };
  // Dấu ngón tay ấn vào bột: vài cung mảnh, rất nhẹ
  const dau = (x, y, k, c, g = -24) => B.gon ? "" : G(L("M-6 4C-7 -5 -3 -9 0 -9S7 -5 6 4M-2.500 4C-3.500 -2 -2 -5 0 -5S3.500 -2 2.500 4M-9.500 0C-9 -9 -4 -13 0 -13S9 -9 9.500 0", c, 1.300, 'opacity=".2"'), `translate(${x} ${y}) rotate(${g}) scale(${k})`);

  /* ================= ĐẦU ================= */
  B.DAU = "M100 41C137 41 158 55 162 87C166 120 149 138 101 138C52 138 35 120 39 87C43 55 63 41 100 41Z";
  const VAT = "M143 55C128 74 97 75 73 85C55 93 47 105 41 117C36 125 25 128 17 121C26 120 28 111 29 101C31 78 41 60 59 49C73 40 90 37 104 37C109 32 134 32 141 40C145 45 146 50 143 55Z";
  B.dauNguoi = (a, van) => P(B.DAU, kh(a, { r: 0.92 })) + (van ? "" : dau(149, 117, 1, toi(a, 0.6), -30));
  // Dải bột vắt ngang trán: bóng đổ, thân dải, hai rãnh miết tay
  B.vat = (a, b) => `<g clip-path="${cat(B.DAU)}">${G(P(VAT, toi(a, 0.55), 'opacity=".24"'), "translate(1.500 4.500)")}</g>` + P(VAT, kh(b, { r: 0.95, s: 0.26 })) + L("M128 50C108 62 80 64 60 75C47 83 41 93 37 104", toi(b, 0.4), 1.800, 'opacity=".46"') + L("M112 43C88 45 66 54 52 68", sang(b, 0.6), 3.200, 'opacity=".5"');
  B.bongCo = P("M75 138C84 150 116 150 125 138C124 157 76 157 75 138Z", BONG, 'opacity=".17"');

  /* ================= CHỎM ================= gốc (0, 0) là chân chỏm; a: màu bột, b: màu quấn */
  const goc = (a, b, w = 15) => xoan([[0, 3, w], [0, -5, w - 1.5], [1, -14, w - 4]], 3, a, b);
  // Gốc chỏm nằm khuất sau đỉnh đầu, dải bột vắt trùm lên chân chỏm. B.CHOM_TRUOC: chỏm rủ trước mặt
  B.CHOM_TRUOC = { 12: 1 };
  // Chỏm chân rộng chỉ lắc ít để không hở gốc
  B.CHOM_LAC = { 23: 0.22, 13: 0.2, 11: 0, 18: 0.45, 3: 0.6, 4: 0.7, 5: 0.6, 0: 0.75, 16: 0.7, 17: 0.8, 19: 0.6 };
  B.CHOM = [
    // 0 Búp sen
    (a, b) => G(canh(-2, 6, -32, -36, 12, toi(b, 0.16)) + canh(2, 6, 34, -36, 12, toi(b, 0.16)) + canh(0, 6, 2, -74, 21, a, { gan: toi(a, 0.4) }) + canh(-6, 7, -16, -56, 16, b, { gan: toi(b, 0.35) }) + canh(6, 7, 21, -55, 16, b, { gan: toi(b, 0.35) }) + canh(0, 9, 3, -33, 15, sang(b, 0.18)), "rotate(7)"),
    // 1 Đuôi xoắn đôi
    (a, b) => xoan([[6, 4, 12], [-10, -16, 12], [-24, -38, 10], [-46, -46, 8], [-56, -30, 5]], 7, b, a) + xoan([[-5, 4, 13], [8, -20, 13], [18, -48, 11], [38, -64, 9], [56, -52, 5]], 7, a, b),
    // 2 Lá trầu
    (a, b) => xoan([[0, 3, 13], [-1, -6, 11], [2, -20, 7]], 3, a, b) + P("M2 -20C-12 -31 -37 -21 -34 -47C-31 -66 -6 -71 9 -93C16 -72 43 -64 41 -42C39 -19 14 -30 2 -20Z", kh(b)) + L("M2 -22C2 -44 5 -62 8 -82M2 -36C-8 -38 -18 -42 -24 -50M4 -38C14 -40 24 -42 31 -50M4 -54C-2 -56 -8 -60 -12 -65M6 -56C12 -57 18 -60 22 -65", a, 2.6),
    // 3 Đám mây
    (a, b) => goc(a, b, 14) + C(-22, -20, 16, kh(b)) + C(28, -20, 17, kh(b)) + C(-8, -42, 19, kh(b)) + C(18, -44, 16, kh(b)) + C(3, -20, 19, kh(b)) + xoay(3, -26, 12, a, 4, 1.4),
    // 4 Ngọn lửa
    (a, b) => P("M-19 9C-36 -10 -31 -30 -19 -43C-17 -33 -12 -30 -8 -34C-15 -56 0 -72 17 -86C13 -67 33 -57 32 -36C37 -40 39 -45 38 -52C50 -32 38 -4 20 9Z", kh(b)) + P("M-9 9C-19 -6 -11 -20 -2 -30C0 -23 4 -22 7 -27C21 -16 22 -2 13 9Z", kh(a)),
    // 5 Con sóng
    (a, b) => P("M-24 9C-39 -22 -22 -62 14 -67C42 -70 59 -50 52 -31C46 -15 26 -15 23 -29C21 -39 30 -45 37 -41C33 -51 13 -48 9 -31C6 -15 13 0 25 9Z", kh(b)) + L("M-12 5C-24 -22 -10 -52 14 -57", a, 5.500) + C(57, -56, 5, kh(b)) + C(47, -73, 3.600, kh(a)),
    // 6 Đọt dương xỉ: ngọn non cuộn tròn, lá con dọc sống
    (a, b) => { const p = [[-4, 4, 11], [-13, -18, 10], [-8, -46, 9.5], [14, -64, 9], [38, -54, 8.4], [38, -32, 7.6], [20, -26, 6.6], [14, -40, 5.6], [24, -46, 4]], q = cong(p, 60); return [6, 11, 16, 21, 26, 31, 36, 41].map((i) => { const z = q[i], s = 1; return canh(z.x + z.nx * z.r * 0.4 * s, z.y + z.ny * z.r * 0.4 * s, z.x + z.nx * (z.r + 12), z.y + z.ny * (z.r + 12), 4.6, a); }).join("") + ong(p, kh(b)) + L(`M${q.slice(2, 56).map((z) => `${n1(z.x + z.nx * z.r * 0.35)} ${n1(z.y + z.ny * z.r * 0.35)}`).join("L")}`, sang(b, 0.55), 2.2, 'opacity=".6"'); },
    // 7 Ba lá
    (a, b) => xoan([[0, 3, 13], [-1, -8, 10], [2, -24, 7]], 3, a, b) + [[-62, -20, -36], [4, 6, -58], [72, 30, -32]].map(([g, x, y]) => G(P("M0 14C-22 4 -24 -16 -10 -18C-4 -19 0 -14 0 -10C0 -14 4 -19 10 -18C24 -16 22 4 0 14Z", kh(b)) + L("M0 10V-6", a, 2.400), `translate(${x} ${y}) rotate(${g}) scale(1.12)`)).join("") + C(3, -34, 5, kh(a)),
    // 8 Lông chim Lạc
    (a, b) => goc(a, b, 13) + [[-34, -58, b], [6, -84, a], [42, -66, b]].map(([x, y, c]) => canh(0, 0, x, y, 12, c, { gan: c === a ? b : a, day: 0.7 }) + C(x * 0.8, y * 0.8, 5, kh(c === a ? b : a)) + C(x * 0.8, y * 0.8, 2, toi(c, 0.3))).join(""),
    // 9 Nơ bột
    (a, b) => goc(a, b, 11) + G(P("M0 0C-10 -20 -40 -28 -42 -6S-14 16 0 0Z", kh(b)) + P("M0 0C10 -20 40 -28 42 -6S14 16 0 0Z", kh(b)) + L("M-10 -4C-20 -10 -28 -12 -34 -8M10 -4C20 -10 28 -12 34 -8", toi(b, 0.35), 2.400) + E(0, -2, 9, 11, kh(a)), "translate(4 -26) rotate(12)"),
    // 10 Bông lúa
    (a, b) => xoan([[0, 3, 13], [-2, -12, 10], [4, -34, 7], [20, -52, 5], [40, -56, 4]], 6, a, b) + [[14, -58, -60], [24, -46, 20], [28, -66, -40], [38, -50, 34], [43, -68, -14], [50, -50, 58], [57, -62, 26], [62, -46, 74]].map(([x, y, g], i) => E(x, y, 9.500, 5.400, kh(i % 3 ? b : sang(b, 0.3)), `transform="rotate(${g} ${x} ${y})"`)).join(""),
    // 11 Hai búi xoắn
    (a, b) => [[-64, -7], [21, -7]].map(([x, y]) => C(x, y - 6, 21, kh(b)) + xoay(x, y - 6, 15, a, 5, 1.9)).join("") + xoan([[-44, -5, 6], [-22, -13, 6], [2, -6, 6]], 5, a, b),
    // 12 Đuôi sam
    (a, b) => xoan([[-14, 0, 13], [6, -16, 15], [30, -10, 14], [44, 14, 13], [46, 38, 11], [42, 58, 8]], 8, a, b) + R(35, 58, 15, 8, 4, kh(sang(b, 0.4))) + canh(42, 66, 38, 90, 7, b),
    // 13 Mào gà
    (a, b) => P("M-34 9C-45 -12 -36 -32 -23 -31C-26 -50 -9 -62 2 -53C6 -69 27 -69 30 -53C44 -55 50 -38 41 -27C51 -16 46 2 33 9Z", kh(b)) + L("M-20 2C-24 -8 -22 -16 -18 -20M-3 2C-6 -18 -2 -32 3 -40M15 2C15 -16 18 -30 23 -40M29 2C32 -6 34 -12 36 -16", a, 4.200),
    // 14 Nút thắt
    (a, b) => ong([[0, 6, 9], [-24, -12, 8], [-36, -38, 8], [-18, -56, 8], [0, -38, 8], [6, -12, 8]], kh(b)) + ong([[2, 6, 9], [26, -10, 8], [42, -34, 8], [28, -56, 8], [6, -42, 8], [-4, -14, 8]], kh(a)) + E(1, -10, 14, 11, kh(b)) + L("M-6 -15C-2 -8 4 -6 9 -7", toi(b, 0.4), 2.2),
    // 15 Xoáy ốc
    (a, b) => xoan([[-4, 3, 14], [-3, -4, 12], [0, -12, 9]], 3, a, b) + C(8, -40, 30, kh(b)) + xoay(8, -40, 21, a, 6.500, 2.1),
    // 16 Quả bầu
    (a, b) => C(0, -15, 25, kh(b)) + C(6, -47, 16, kh(b)) + xoan([[-15, -30, 5], [2, -28, 5], [19, -33, 5]], 5, a, sang(a, 0.3)) + L("M9 -61C10 -70 16 -75 23 -76", toi(a, 0.2), 5) + canh(12, -66, -12, -80, 8, a, { gan: toi(a, 0.4) }),
    // 17 Chuỗi ngọc
    (a, b) => C(0, -9, 20, kh(b)) + C(6, -37, 15, kh(a)) + C(15, -59, 11, kh(b)) + C(26, -75, 7, kh(a)),
    // 18 Măng tre
    (a, b) => P("M-26 9C-25 -30 -8 -66 10 -86C22 -62 33 -28 30 9Z", kh(b)) + P("M-26 9C-26 -14 -17 -32 -4 -44C6 -30 12 -10 11 9Z", kh(sang(b, 0.16))) + P("M30 9C31 -18 25 -40 13 -58C3 -40 -4 -14 -2 9Z", kh(a)) + P("M-26 9C-24 -4 -16 -14 -6 -20C2 -12 7 -2 7 9Z", kh(b)) + L("M13 -48C12 -30 11 -12 11 2", toi(a, 0.35), 2, 'opacity=".6"'),
    // 19 Làn khói
    (a, b) => ong([[-6, 9, 13], [-14, -14, 12], [2, -34, 11], [-10, -56, 9], [6, -76, 6], [18, -68, 3]], kh(b)) + ong([[9, 9, 12], [18, -10, 11], [12, -28, 9], [26, -46, 7], [40, -44, 5], [38, -34, 3]], kh(a)),
    // 20 Trăng khuyết
    (a, b) => goc(a, b, 13) + P("M20 -90A36 36 0 1 0 43 -35A28 28 0 1 1 20 -90Z", kh(b)) + `<g clip-path="${cat("M20 -90A36 36 0 1 0 43 -35A28 28 0 1 1 20 -90Z")}">${L("M-24 -46C-10 -48 0 -46 8 -40M-20 -34C-6 -38 6 -34 14 -28", a, 5)}</g>`,
    // 21 Mầm cây
    (a, b) => xoan([[0, 3, 13], [-1, -10, 11], [3, -30, 7]], 4, a, b) + canh(3, -30, -38, -58, 17, b, { gan: a }) + canh(3, -30, 48, -70, 19, b, { gan: a }),
    // 22 Ngôi sao
    (a, b) => xoan([[0, 3, 13], [0, -8, 11], [5, -22, 8]], 3, a, b) + sao(9, -53, 30, kh(b)) + sao(9, -53, 12, kh(a)),
    // 23 Chóp nón
    (a, b) => G(P("M-41 3L-3 -62C-1 -66 5 -66 7 -62L45 3C26 14 -22 14 -41 3Z", kh(b)) + L("M-30 -10Q2 0 34 -10M-20 -28Q2 -20 24 -28M-10 -45Q2 -40 14 -45", a, 3.200) + C(2, -65, 5, kh(a)), "rotate(9)")
  ];

  /* ================= VÂN BỘT ================= miết lên đầu, cắt gọn trong khuôn đầu */
  const khoang = (a, b) => (chieu(b) < 0.2 || kcMau(a, b) < 90 ? (chieu(a) > 0.45 ? toi(a, 0.42) : sang(a, 0.6)) : b);
  const vt = (a, k) => (chieu(a) < 0.06 ? sang(a, k * 0.75) : toi(a, k)); // màu vân: đậm hơn bột sáng, nhạt hơn bột tối
  const VAN = [
    null,
    (a) => { const t = vt(a, 0.34); return L("M146 62C138 66 132 74 130 82M158 78C149 80 142 85 139 92M163 96C154 96 148 98 144 103M44 122C52 121 58 123 63 128", t, 6); },
    (a, b) => E(129.500, 98.500, 21.500, 21.500, kh(khoang(a, b))),
    () => [[50, 118], [152, 114]].map(([x, y]) => [0, 72, 144, 216, 288].map((g) => E(x, y - 6, 3.4, 5.4, "#FF8FA9", `transform="rotate(${g} ${x} ${y})" opacity=".8"`)).join("") + C(x, y, 2.6, "#FFE1A8")).join(""),
    (a) => { const t = vt(a, 0.4), s = sang(a, 0.55); return L("M150 58C144 82 146 110 152 130M52 128C84 134 118 134 150 128", t, 2.200) + [[153, 70], [156, 96], [153, 120], [58, 131], [100, 134.500], [140, 131]].map(([x, y]) => C(x, y, 3.400, t) + C(x - 0.800, y - 0.900, 1.700, s)).join(""); },
    () => [[150, 66, 5], [157, 82, 3.400], [146, 78, 2.600], [52, 118, 4.400], [60, 127, 3], [150, 118, 4.400], [142, 127, 2.800], [158, 104, 2.600]].map(([x, y, r]) => C(x, y, r + 3, "#B9FFE0", 'opacity=".34"') + C(x, y, r, "#C9FFE6")).join(""),
    () => P("M36 113C49 107 60 113 70 118C82 122 92 114 103 112.500C114 114 122 122 134 118C145 113 154 106 166 111V142H36Z", kh("#FBEFDD", { d: 0.14 })),
    () => E(55, 117, 9.500, 7.500, "#E8433A", 'opacity=".72"') + E(150, 115, 9.500, 7.500, "#E8433A", 'opacity=".72"') + C(112, 81, 3.400, "#E8433A"),
    () => ["M150 56C140 62 136 68 136 77C142 72 150 70 158 70C156 64 154 60 150 56Z", "M163 80C152 81 145 86 142 94C149 91 157 92 165 95Z", "M165 104C156 103 150 106 146 111C152 111 158 114 162 119Z", "M38 108C47 109 52 113 55 119C49 118 43 119 39 122Z", "M44 126C52 125 57 128 60 133C54 133 50 134 46 135Z"].map((d) => P(d, "#2A1826", 'opacity=".86"')).join(""),
    (a) => { const t = vt(a, 0.26); return [[58, 128], [72, 132], [86, 134], [100, 135], [114, 134], [128, 132], [142, 128], [65, 122], [150, 119], [156, 108], [150, 104]].map(([x, y]) => L(`M${x - 5} ${y - 3}Q${x} ${y + 4} ${x + 5} ${y - 3}`, t, 2.600)).join(""); },
    (a) => { const t = vt(a, 0.3), s = sang(a, 0.34); return [[152, 62], [144, 70], [158, 72], [150, 80], [162, 84], [155, 92], [163, 98], [157, 108], [48, 112], [56, 120], [44, 122], [52, 130]].map(([x, y]) => P(`M${x - 7} ${y - 4}Q${x} ${y - 8} ${x + 7} ${y - 4}Q${x + 5} ${y + 5} ${x} ${y + 7}Q${x - 5} ${y + 5} ${x - 7} ${y - 4}Z`, s, `stroke="${t}" stroke-width="1.600"`)).join(""); },
    (a) => { const t = vt(a, 0.3); return L("M136 56C150 72 156 96 152 126M145 56C160 76 164 100 158 126M126 60C142 76 148 100 142 132M47 112C60 118 84 130 120 134M52 124C64 130 78 134 92 136", t, 2.200) + E(152, 88, 4, 7, "none", `stroke="${t}" stroke-width="2.200"`); },
    (a) => { const t = chieu(a) > 0.2 ? toi(a, 0.5) : sang(a, 0.5); return L("M160 66L148 74L152 86L142 94M152 86L165 92M148 74L138 66M160 112L150 116L146 128M150 116L142 110M42 108L52 116L48 126L58 132M52 116L62 118M100 138L104 130L114 133M104 130L98 125", t, 1.500, 'opacity=".8"'); },
    (a) => { const t = vt(a, 0.42); return [[58, 113], [66, 118], [52, 121], [61, 125], [71, 125], [136, 113], [144, 117], [151, 111], [139, 123], [149, 125]].map(([x, y], i) => C(x, y, i % 3 ? 2 : 2.600, t, 'opacity=".72"')).join(""); }
  ];
  B.van = (k, a, b) => (VAN[k] ? `<g clip-path="${cat(B.DAU)}">${VAN[k](a, b)}</g>` : "");

  /* ================= MẮT, MIỆNG ================= X: tim hai mắt, Y: hàng mắt */
  const X1 = 76, X2 = 127, Y = 102;
  // Bột tối màu thì mắt, miệng nặn bằng bột sáng
  B.muc = (a) => (chieu(a) < 0.135 ? KEM : K);
  // Mắt nằm trên khoang bột khác màu thì vẽ riêng từng bên cho đủ tương phản
  const nuaMat = (s, phai) => `<g clip-path="${ghi("nm" + (phai ? 1 : 0), (id) => `<clipPath id="${id}"><rect x="${phai ? 101.5 : 40}" y="60" width="${phai ? 80 : 61.5}" height="80"/></clipPath>`)}">${s}</g>`;
  B.mat = (k, tt, a, nen = {}) => { if (nen.loai !== 2) return mat0(k, tt, a, nen.loai === 6); return nuaMat(mat0(k, tt, a), 0) + nuaMat(mat0(k, tt, khoang(a, nen.b)), 1); };
  const mat0 = (k, tt, a, kem) => {
    const mauMi = (i, duoi) => (kem && duoi ? "none" : a);
    const m = B.muc(a), sg = m === KEM, hl = sg ? null : W, vien = sg ? KEM : toi(a, 0.58), hai = (f) => f(X1, 0) + f(X2, 1);
    // bột tối: tròng bột kem, thêm con ngươi mực cho mắt khỏi rỗng
    const nguoi = (x, y, r, dx = 1.200) => E(n1(x + dx), n1(y + r * 0.12), n1(r * 0.62), n1(r * 0.78), K) + E(n1(x + dx + r * 0.2), n1(y - r * 0.2), n1(r * 0.2), n1(r * 0.24), W);
    const long = (x, rx, ry, y = Y) => E(x, y, rx, ry, m) + (hl ? E(x + rx * 0.34, y - ry * 0.4, rx * 0.32, ry * 0.3, hl) : nguoi(x, y, rx));
    // mí mắt nặn bằng chính màu bột; h: mí che tới đâu, n: độ xếch
    const mi = (x, i, h, n = 0, w = 12) => { const s = i ? 1 : -1, y0 = h - n * s, y1 = h + n * s; return P(`M${x - w} ${n1(y0)}C${x - w + 1} ${Y - 19} ${x + w - 1} ${Y - 19} ${x + w} ${n1(y1)}Q${x} ${n1(h - 4)} ${x - w} ${n1(y0)}Z`, mauMi(i)) + L(`M${x - w + 2} ${n1(y0 - 0.500)}Q${x} ${n1(h - 4)} ${x + w - 2} ${n1(y1 - 0.500)}`, vien, 2.800); };
    const cung = (x, w = 11, h = 10) => L(`M${x - w} ${Y + 4}Q${x} ${Y - h} ${x + w} ${Y + 4}`, m, 5.200);
    if (tt === "nham") return hai((x) => L(`M${x - 9} ${Y + 2}Q${x} ${Y + 6} ${x + 9} ${Y + 2}`, m, 4.200));
    if (tt === "cuoi" && k !== 4 && k !== 5) return hai((x) => cung(x));
    if (tt === "buon") return hai((x, i) => long(x, 7.800, 11, Y + 1) + mi(x, i, Y - 3, 4.500));
    if (tt === "tron") return hai((x) => E(x, Y - 2, 15, 17, "#FFFDF6") + E(x, Y - 2, 6.500, 7.500, K) + E(x + 2.500, Y - 5, 2.200, 2.500, W));
    if (tt === "liec") return hai((x) => E(x, Y, 11.500, 13, "#FFFDF6") + E(x + 3, Y - 5, 7, 7.500, K) + E(x + 5.500, Y - 8, 2.200, 2.400, W)) + mi(X2, 1, Y - 6, 0, 13);
    if (tt === "quyet") return hai((x, i) => long(x, 8.200, 11.500) + mi(x, i, Y - 5, -2.600));
    return [
      () => hai((x, i) => long(x, 8.500, 12.500) + mi(x, i, Y - 4, 0.8)),
      () => hai((x) => cung(x)),
      () => hai((x, i) => E(x, Y, 10.500, 14, m) + (hl ? E(x + 3.500, Y - 5.500, 4, 4.600, W) + C(x - 4, Y + 5, 2.200, W) + E(x + 1, Y + 9, 5, 2.600, "#8E6BE0", 'opacity=".7"') : nguoi(x, Y, 10.500)) + L(i ? `M${x + 9} ${Y - 9}L${x + 16} ${Y - 14}M${x + 11} ${Y - 3}L${x + 18} ${Y - 6}` : `M${x - 9} ${Y - 9}L${x - 16} ${Y - 14}M${x - 11} ${Y - 3}L${x - 18} ${Y - 6}`, m, 3.200)),
      () => hai((x, i) => { const s = i ? 1 : -1; return P(`M${x - 11} ${Y - 5 + (i ? 3 : -3)}L${x + 11} ${Y - 5 + (i ? -3 : 3)}C${x + 11} ${Y + 7} ${x + 6} ${Y + 12} ${x} ${Y + 12}S${x - 11} ${Y + 7} ${x - 11} ${Y - 5 + (i ? 3 : -3)}Z`, m) + (hl ? E(x + 3, Y + 1, 2.500, 2.900, W) : nguoi(x, Y + 3, 7.500)) + L(`M${x - 13 * s} ${Y - 1.500}L${x + 13 * s} ${Y - 8.500}`, m, 4); }),
      () => hai((x) => sao(x, Y, 13, "#FFC93C") + sao(x, Y, 5, "#FFF1C4")),
      () => hai((x) => tim(x, Y, 12.500, "#EF3E56") + E(x - 5, Y - 5, 2.800, 2.200, "#FFC4CC")),
      () => long(X1, 8.500, 12.500) + mi(X1, 0, Y - 4, -1) + L(`M${X2 - 11} ${Y + 1}Q${X2} ${Y - 7} ${X2 + 11} ${Y - 2}M${X2 - 10} ${Y + 2}L${X2 - 13} ${Y + 5}`, m, 4.600),
      () => hai((x) => P(`M${x - 10} ${Y + 1}H${x + 10}C${x + 9} ${Y + 8} ${x + 5} ${Y + 10} ${x} ${Y + 10}S${x - 9} ${Y + 8} ${x - 10} ${Y + 1}Z`, m) + L(`M${x - 13} ${Y + 1}H${x + 13}`, m, 3.800)),
      () => hai((x) => long(x, 10.500, 11.500)),
      () => hai((x) => long(x, 6, 7.500)),
      () => E(X1, Y, 15, 15.500, "#FFFDF6") + E(X1 + 2, Y + 1, 7, 8, K) + E(X1 + 4.500, Y - 2, 2.300, 2.600, W) + E(X2, Y + 1, 11, 11.500, "#FFFDF6") + E(X2 + 1, Y + 2, 5.200, 6, K) + mi(X2, 1, Y - 3, 0, 13),
      () => hai((x) => C(x, Y, 13, "#FFFDF6") + xoay(x, Y, 10, K, 3, 2.3)),
      // 12 Mắt tươi: mở to, mí dưới nhướng cười; 13 Mắt sáng: tròn cao, hai đốm sáng
      () => hai((x, i) => E(x, Y - 1, 8.800, 12.800, m) + (hl ? E(x + 3, Y - 6, 3, 3.800, hl) + C(x - 3, Y + 3.500, 1.500, hl) : nguoi(x, Y - 1.500, 9)) + P(`M${x - 11} ${Y + 14}C${x - 10} ${Y + 5} ${x + 10} ${Y + 5} ${x + 11} ${Y + 14}Z`, mauMi(i, 1)) + L(`M${x - 8} ${Y + 8.600}Q${x} ${Y + 5.400} ${x + 8} ${Y + 8.600}`, vien, 1.800, 'opacity=".55"')),
      () => hai((x, i) => E(x, Y - 1, 8, 11.500, m) + (hl ? E(x + 2.800, Y - 5.500, 2.900, 3.500, hl) + C(x - 2.600, Y + 4, 1.500, hl) : nguoi(x, Y - 1.500, 8.500)) + L(i ? `M${x - 9} ${Y - 18}Q${x + 1} ${Y - 23} ${x + 10} ${Y - 18.500}` : `M${x - 10} ${Y - 18.500}Q${x - 1} ${Y - 23} ${x + 9} ${Y - 18}`, vien, 3.200))
    ][k >= 0 && k < 14 ? k : 0]();
  };
  B.mieng = (k, tt, a, loai) => {
    const m = loai === 6 ? K : B.muc(a), sg = m === KEM, x = 103, y = 121, trong = sg ? "#4A1630" : "#4A0F2C", luoi = "#F2716B";
    const moTo = (w, h) => { const d = `M${x - w} ${y - 4}C${n1(x - w * 0.4)} ${y - 1} ${n1(x + w * 0.4)} ${y - 1} ${x + w} ${y - 4}C${x + w} ${n1(y + h * 0.7)} ${n1(x + w * 0.55)} ${y + h} ${x} ${y + h}S${x - w} ${n1(y + h * 0.7)} ${x - w} ${y - 4}Z`; return P(d, trong, sg ? `stroke="${KEM}" stroke-width="2"` : "") + `<g clip-path="${cat(d)}">${P(`M${x - w} ${y - 6}H${x + w}V${y - 0.500}Q${x} ${y + 3.500} ${x - w} ${y - 0.500}Z`, W) + E(x, y + h + 1, w * 0.62, h * 0.5, luoi)}</g>`; };
    if (tt === "cuoi") return moTo(14, 13);
    if (tt === "reo") return moTo(18, 15);
    if (tt === "meu") return L(`M${x - 11} ${y + 6}Q${x} ${y - 6} ${x + 11} ${y + 6}`, m, 4.200);
    if (tt === "o") return E(x, y + 3, 7.500, 9.500, trong, sg ? `stroke="${KEM}" stroke-width="2"` : "") + E(x, y + 9, 4.600, 3, luoi);
    if (tt === "gong") return R(x - 12, y - 4, 24, 10, 5, W, `stroke="${m === KEM ? "#2A1B3A" : m}" stroke-width="2.600"`) + L(`M${x - 5} ${y - 3}V${y + 5}M${x + 1} ${y - 3}V${y + 5}M${x + 7} ${y - 3}V${y + 5}`, "#C9BFC4", 1.600);
    if (tt === "luoi") return P(`M${x + 1} ${y + 1}H${x + 10}V${y + 6}C${x + 10} ${y + 12} ${x + 1} ${y + 12} ${x + 1} ${y + 6}Z`, luoi) + L(`M${x - 10} ${y - 1}Q${x + 1} ${y + 4} ${x + 12} ${y - 2}`, m, 3.900);
    if (tt === "mim") return L(`M${x - 4} ${y + 1}Q${x + 3} ${y - 2} ${x + 11} ${y}`, m, 3.900);
    return [
      () => L(`M${x - 9} ${y}Q${x + 1} ${y + 7} ${x + 11} ${y - 3}`, m, 3.900),
      () => moTo(14, 12),
      () => P(`M${x - 1} ${y + 1}H${x + 9}V${y + 8}C${x + 9} ${y + 15} ${x - 1} ${y + 15} ${x - 1} ${y + 8}Z`, luoi) + L(`M${x + 4} ${y + 3}V${y + 8}`, toi(luoi, 0.3), 1.600) + L(`M${x - 11} ${y - 2}Q${x} ${y + 5} ${x + 12} ${y - 3}`, m, 3.900),
      () => E(x, y + 2, 5.500, 7, trong, sg ? `stroke="${KEM}" stroke-width="2"` : ""),
      () => L(`M${x - 8} ${y}H${x + 9}`, m, 3.900),
      () => L(`M${x - 11} ${y - 2}Q${x} ${y + 7} ${x + 12} ${y - 3}`, m, 3.900) + P(`M${x + 2} ${y + 1.500}L${x + 9} ${n1(y - 0.500)}L${x + 6.500} ${y + 7}Z`, W, `stroke="${sg ? "#2A1B3A" : m}" stroke-width="1.200" stroke-linejoin="round"`),
      () => E(x + 5, y, 4, 4.600, trong, `stroke="${m}" stroke-width="2.600"`) + L(`M${x + 15} ${y - 5}Q${x + 19} ${y - 7} ${x + 23} ${y - 6}M${x + 15} ${y + 2}Q${x + 20} ${y + 2} ${x + 23} ${y + 5}`, m, 2.200, 'opacity=".7"'),
      () => L(`M${x + 4} ${y + 1}L${x + 27} ${y + 11}`, "#FFFDF6", 3.600) + C(x + 30, y + 12, 7, kh("#F0506E")) + L(`M${x - 9} ${y - 1}Q${x} ${y + 5} ${x + 9} ${y - 1}`, m, 3.900),
      () => L(`M${x - 11} ${y - 2}Q${x - 6} ${y + 6} ${x} ${y}Q${x + 6} ${y + 6} ${x + 11} ${y - 2}`, m, 3.700),
      () => C(x + 2, y + 7, 13, "#FF9DB8", 'fill-opacity=".92"') + E(x - 3, y + 1, 4, 3, W, 'opacity=".8"') + E(x + 1, y - 4, 3.600, 2, toi("#FF9DB8", 0.3))
    ][k >= 0 && k < 10 ? k : 0]();
  };
  /* ================= HÌNH BIỂU TƯỢNG ================= đầu ở 30–60 điểm ảnh: mắt miệng to và dày hơn, có viền tối ôm ngoài */
  // Đổi mọi hình trong chuỗi SVG thành một màu rồi nở ra r mỗi phía; lót dưới hình gốc thành đường viền liền, nổi trên mọi nền
  B.vienNgoai = (s, r, c) => s.replace(/<(path|ellipse|circle|rect)\b([^>]*?)\/>/g, (m, t, x) => {
    const f = /\bfill="([^"]*)"/.exec(x), k = / stroke="(?!none)/.test(x), w = /stroke-width="([\d.]+)"/.exec(x), mo = / opacity="([\d.]+)"/.exec(x), rong = f && f[1] === "none";
    if ((rong && !k) || (mo && Number(mo[1]) < 0.5)) return "";
    return `<${t}${x.replace(/ ?\b(fill|stroke|stroke-width|stroke-linejoin|stroke-linecap|stroke-dasharray|opacity|fill-opacity)="[^"]*"/g, "")} fill="${rong ? "none" : c}" stroke="${c}" stroke-width="${n1((k ? Number(w ? w[1] : 1) : 0) + 2 * r)}" stroke-linejoin="round" stroke-linecap="round"/>`;
  }).replace(/ (opacity|mask)="[^"]*"/g, "");
  const phongTo = (s, x, y, k, dy = 0) => G(s, `translate(${n1(x * (1 - k))} ${n1(y * (1 - k) + dy)}) scale(${k})`);
  const MAT_NHO = [12, 1, 8, 3, 4, 5, 6, 12, 8, 8, 8, 11, 12, 8]; // kiểu mắt nhiều nét thì về mắt tròn cho rõ
  B.matNho = (k, tt, a, nen, ct = 1.24) => { const s = (i) => B.mat(MAT_NHO[k] == null ? 12 : MAT_NHO[k], tt, a, nen); return phongTo(nuaMat(s(0), 0), X1, Y, ct) + phongTo(nuaMat(s(1), 1), X2, Y, ct); };
  B.miengNho = (k, tt, a, loai) => phongTo(B.mieng([0, 1, 2, 3, 4, 0, 0, 7, 8, 9][k] || 0, tt, a, loai), 103, 120, 1.34, 1.5);

  /* ================= BÀN TAY ================= gốc (0, 0) ở cổ tay, bàn tay hướng xuống; s = 1 tay trái, -1 tay phải (ngón cái phía trong) */
  B.TAY = {
    nam: (c, s) => E(6.500 * s, 5.500, 4.800, 6.400, kh(toi(c, 0.08)), `transform="rotate(${-24 * s} ${6.500 * s} 5.500)"`) + E(0, 8.500, 11, 12, kh(c)),
    xoe: (c, s) => E(10.500 * s, 7, 4.600, 8.500, kh(c), `transform="rotate(${-48 * s} ${10.500 * s} 7)"`) + E(0, 9.500, 11, 13, kh(c)),
    chuV: (c, s) => L("M-3 10L-10 29", toi(c, 0.32), 10.400) + L("M4 10L10 29", toi(c, 0.32), 10.400) + L("M-3 10L-10 28.500", c, 8.800) + L("M4 10L10 28.500", c, 8.800) + E(0, 8, 11, 11, kh(c)) + L(`M${-6 * s} 6Q0 12 ${7 * s} 8`, toi(c, 0.35), 2.200),
    cai: (c, s) => L(`M${5 * s} 8L${15 * s} -4`, toi(c, 0.32), 10.400) + L(`M${5 * s} 8L${14.500 * s} -4`, c, 8.800) + E(0, 8, 11, 11, kh(c))
  };
  Object.assign(B, { ghi, mix, toi, sang, chieu, kh, kt, kn, kp, loang, man, cat, P, E, C, R, L, G, M, D, n1, W, K, KEM, BONG, sao, tim, hoa, cong, ong, xoan, canh, xoay, dau });
  L360.THB = B;
})();
