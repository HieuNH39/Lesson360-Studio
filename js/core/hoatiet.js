/* Thư viện hoạ tiết: nét vẽ SVG sinh bằng mã, nhận bảng màu của bài. Dùng cho PowerPoint, màn chiếu, máy học sinh (không cần mạng, không dùng ảnh ngoài).
   L360.HT gồm: hàm vẽ cơ bản (nui, may, sao, quang…), vật rời dùng chung (HT.vat) và kho các bộ (HT.bo – khai trong hoatiet-xh.js, hoatiet-tn.js).
   Quy ước vật rời: gốc toạ độ ở giữa đáy, trục y hướng xuống; khai [rộng, cao, hàm vẽ(P)]. */
(function () {
  const L360 = (window.L360 = window.L360 || {});
  if (L360.HT) return;
  const TAU = Math.PI * 2;
  const f = (n) => Math.round(n * 10) / 10;
  const hx = (c) => String(c).replace("#", "");
  const rgb = (c) => [0, 2, 4].map((i) => parseInt(hx(c).substr(i, 2), 16));
  const mix = (a, b, t) => "#" + rgb(a).map((v, i) => Math.max(0, Math.min(255, Math.round(v + (rgb(b)[i] - v) * t))).toString(16).padStart(2, "0")).join("");
  const sang = (c, t) => mix(c, "#ffffff", t);
  const toi = (c, t) => mix(c, "#000000", t);
  const rng = (s) => { s = (Math.abs(Math.floor(s)) % 2147483000) + 1; return () => (s = (s * 16807 + 11) % 2147483647) / 2147483647; };
  let _id = 0;
  const id = (p) => (p || "g") + "x" + ++_id;
  const N = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
  /* ---------- Dựng hình ---------- */
  const lin = (i, st, x1 = 0, y1 = 0, x2 = 0, y2 = 1) => `<linearGradient id="${i}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${st.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a == null ? "" : ` stop-opacity="${a}"`}/>`).join("")}</linearGradient>`;
  const rad = (i, st, cx = 0.5, cy = 0.5, r = 0.5) => `<radialGradient id="${i}" cx="${cx}" cy="${cy}" r="${r}">${st.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a == null ? "" : ` stop-opacity="${a}"`}/>`).join("")}</radialGradient>`;
  const troi = (i, c) => lin(i, c.map((x, k) => [f((k / (c.length - 1)) * 100) / 100, x]));
  const quangDef = (i, c, a = 0.75) => rad(i, [[0, c, a], [0.35, c, a * 0.4], [1, c, 0]]);
  const quang = (i, x, y, r, a = 1) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="url(#${i})" opacity="${a}"/>`;
  const pts = (a, close = true) => "M" + a.map(([x, y]) => `${f(x)} ${f(y)}`).join("L") + (close ? "Z" : "");
  const smooth = (a, close = false, k = 0.17) => {
    const n = a.length, g = (i) => (close ? a[(i + n) % n] : a[Math.max(0, Math.min(n - 1, i))]);
    let d = `M${f(a[0][0])} ${f(a[0][1])}`;
    for (let i = 0; i < (close ? n : n - 1); i++) {
      const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
      d += `C${f(p1[0] + (p2[0] - p0[0]) * k)} ${f(p1[1] + (p2[1] - p0[1]) * k)} ${f(p2[0] - (p3[0] - p1[0]) * k)} ${f(p2[1] - (p3[1] - p1[1]) * k)} ${f(p2[0])} ${f(p2[1])}`;
    }
    return d + (close ? "Z" : "");
  };
  const svg = (w, h, body, defs = "", o = {}) => `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${o.w || w}" height="${o.h || h}" viewBox="${o.vb || `0 0 ${w} ${h}`}"${o.par ? ` preserveAspectRatio="${o.par}"` : ""}><defs>${defs}</defs>${body}</svg>`;
  const at = (x, y, s, body, o = "") => `<g transform="translate(${f(x)} ${f(y)}) scale(${Array.isArray(s) ? s.join(" ") : s})" ${o}>${body}</g>`;
  const xoay = (q, body) => `<g transform="rotate(${f(q)})">${body}</g>`;
  const P1 = (d, fill, o = "") => `<path d="${d}" fill="${fill}" ${o}/>`;
  const L1 = (d, st, w = 3, o = "") => `<path d="${d}" fill="none" stroke="${st}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`;
  const C1 = (x, y, r, fill, o = "") => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}" ${o}/>`;
  const E1 = (x, y, a, b, fill, o = "") => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(a)}" ry="${f(b)}" fill="${fill}" ${o}/>`;
  const R1 = (x, y, w, h, fill, r = 0, o = "") => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${r}" fill="${fill}" ${o}/>`;
  const dagiac = (n, r, q = -90, cx = 0, cy = 0) => pts(Array.from({ length: n }, (_, i) => { const a = ((q + (i * 360) / n) * Math.PI) / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; }));
  const saoN = (n, r, r2, q = -90, cx = 0, cy = 0) => pts(Array.from({ length: n * 2 }, (_, i) => { const a = ((q + (i * 180) / n) * Math.PI) / 180, k = i % 2 ? r2 : r; return [cx + k * Math.cos(a), cy + k * Math.sin(a)]; }));
  /* ---------- Cảnh ---------- */
  function nui(w, y, amp, seed, o = {}) {
    const r = rng(seed), n = o.n || 9, P = [[-40, y + amp * 0.5]];
    for (let i = 0; i <= n; i++) {
      const x = (i / n) * (w + 80) - 40 + (r() - 0.5) * (w / n) * 0.45;
      P.push([x, y - (i % 2 ? r() * 0.55 + 0.45 : r() * 0.35) * amp * (o.env ? o.env(x / w) : 1)]);
    }
    P.push([w + 60, y + amp * 0.3]);
    return smooth(P, false, o.k || 0.16) + `L${w + 60} ${o.day || 2000}L-60 ${o.day || 2000}Z`;
  }
  // Núi đá nhọn (nét thẳng) cho cảnh hùng vĩ.
  function nuiDa(w, y, amp, seed, n = 7) {
    const r = rng(seed), P = [[-20, y + amp]];
    for (let i = 0; i <= n * 2; i++) { const x = (i / (n * 2)) * (w + 40) - 20; P.push([x + (r() - 0.5) * 24, y - (i % 2 ? 0.55 + r() * 0.45 : 0.05 + r() * 0.25) * amp]); }
    P.push([w + 20, y + amp]);
    return pts(P);
  }
  function may(x, y, s, c, a, seed = 3) {
    const r = rng(seed);
    return `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}" opacity="${a}">${[[0, 0, 230], [46, 20, 300], [-60, 40, 210], [120, 40, 160], [30, 60, 150]].map(([dx, dy, w]) => `<rect x="${f(dx + r() * 20)}" y="${dy}" width="${f(w * (0.8 + r() * 0.4))}" height="13" rx="6.5"/>`).join("")}</g>`;
  }
  const mayBong = (x, y, s, c, a = 1) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}" opacity="${a}"><circle cx="0" cy="0" r="34"/><circle cx="42" cy="-16" r="44"/><circle cx="92" cy="-4" r="36"/><circle cx="126" cy="8" r="24"/><rect x="-30" y="-2" width="180" height="36" rx="18"/></g>`;
  function sao(w, h, n, seed, c = "#fff", o = {}) {
    const r = rng(seed);
    return `<g fill="${c}">${N(n, () => { const y = r() * h; return `<circle cx="${f(r() * w)}" cy="${f(y)}" r="${f((0.7 + r() * r() * 2.1) * (o.k || 1))}" opacity="${f((0.25 + r() * 0.6) * (1 - (y / h) * 0.7) * 10) / 10}"/>`; })}</g>`;
  }
  const lua = (P, sc = 1, q = 0) => `<g transform="skewX(${q}) scale(${sc})"><path d="M0 4C-26 4 -34 -16 -26 -36C-21 -49 -9 -54 -10 -78C4 -70 9 -58 10 -48C15 -52 17 -58 16 -66C30 -50 36 -32 30 -14C25 0 14 4 0 4Z" fill="${P.lua1}"/><path d="M0 3C-17 3 -21 -11 -15 -25C-11 -34 -3 -38 -3 -53C8 -44 19 -28 18 -13C16 -1 9 3 0 3Z" fill="${P.lua2}"/><path d="M1 2C-8 2 -11 -7 -7 -16C-4 -22 0 -25 1 -33C8 -25 12 -17 10 -8C9 -1 6 2 1 2Z" fill="${P.lua3}"/></g>`;
  // Sóng nước: dải sóng hình sin.
  function song(w, y, amp, dai, c, o = {}) {
    let p = "";
    for (let x = -10; x <= w + 10; x += Math.max(6, dai / 12)) p += `${x > -10 ? "L" : "M"}${f(x)} ${f(y + amp * Math.sin((x / dai) * TAU + (o.ph || 0)))}`;
    return (o.day ? `<path d="${p}L${w + 10} ${o.day}L-10 ${o.day}Z" fill="${c}" ${o.op ? `opacity="${o.op}"` : ""}/>` : "") + (o.net ? L1(p, o.net, o.nw || 3, o.nop ? `opacity="${o.nop}"` : "") : "");
  }
  // Tia sáng từ một điểm.
  const tia = (x, y, r, n, c, a = 0.12, q0 = 0) => `<g fill="${c}" opacity="${a}">${N(n, (i) => { const q = ((q0 + (i * 360) / n) * Math.PI) / 180, d = (Math.PI / n) * 0.5; return `<path d="M${f(x)} ${f(y)}L${f(x + r * Math.cos(q - d))} ${f(y + r * Math.sin(q - d))}L${f(x + r * Math.cos(q + d))} ${f(y + r * Math.sin(q + d))}Z"/>`; })}</g>`;
  // Cờ bay có nếp gấp. o.sao: cờ đỏ sao vàng (tỉ lệ 2/3); mặc định: cờ hội có tua và đĩa tròn.
  function co(P, w, h, o = {}) {
    const A = (o.amp == null ? 0.1 : o.amp) * h, k = o.k || 1.35, ph = o.ph == null ? 0.4 : o.ph, n = 60;
    const p = (a, v) => { const g = Math.pow(Math.max(0, a), 0.8), y0 = v * h * (1 - 0.06 * a); return [a * w * 0.98 + A * 0.12 * Math.sin(TAU * k * a + ph), y0 + A * g * Math.sin(TAU * k * a + ph) + a * h * (o.ru == null ? 0.05 : o.ru)]; };
    const vien = (t) => { const R = []; for (let i = 0; i <= n; i++) R.push(p(i / n, t)); for (let i = n; i >= 0; i--) R.push(p(i / n, 1 - t)); return R; };
    const cl = id("co"), gs = id("bg"), nen = o.nen || P.co, vang = o.vang || P.vang;
    let b = "", d = `<clipPath id="${cl}"><path d="${pts(vien(0))}"/></clipPath>`;
    if (o.tua !== false && !o.sao) {
      const tb = h * 0.11, m = o.tuaN || 12;
      let T = "";
      const luoi = (a, c, nx, ny) => { const mx = (a[0] + c[0]) / 2, my = (a[1] + c[1]) / 2, dx = c[0] - a[0], dy = c[1] - a[1]; T += `M${f(a[0])} ${f(a[1])}Q${f(a[0] + nx * tb * 0.7)} ${f(a[1] + ny * tb * 0.7)} ${f(mx + nx * tb + dx * 0.5)} ${f(my + ny * tb + dy * 0.5)}Q${f(c[0] + nx * tb * 0.35)} ${f(c[1] + ny * tb * 0.35)} ${f(c[0])} ${f(c[1])}Z`; };
      for (let i = 0; i < m; i++) { luoi(p(i / m, 0.01), p((i + 1) / m, 0.01), 0.15, -1); luoi(p(i / m, 0.99), p((i + 1) / m, 0.99), 0.15, 1); }
      const q = Math.round((m * h) / w);
      for (let i = 0; i < q; i++) luoi(p(0.995, i / q), p(0.995, (i + 1) / q), 1, 0.05);
      b += P1(T, vang);
    }
    b += P1(pts(vien(0)), nen) + `<g clip-path="url(#${cl})">`;
    if (o.sao) { const S = [], uc = 0.5, r = 0.3; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.382 : r; S.push(p(uc + ((q * h) / w) * Math.cos(a), 0.5 + q * Math.sin(a))); } b += P1(pts(S), "#FFDE00"); }
    else {
      const e = 0.075, eu = (e * h) / w, R = [];
      for (let i = 0; i <= n; i++) R.push(p(eu * 0.4 + ((1 - eu * 1.4) * i) / n, e));
      for (let i = 0; i <= 10; i++) R.push(p(1 - eu, e + ((1 - 2 * e) * i) / 10));
      for (let i = n; i >= 0; i--) R.push(p(eu * 0.4 + ((1 - eu * 1.4) * i) / n, 1 - e));
      b += `<path d="${pts(R, false)}" fill="none" stroke="${vang}" stroke-width="${f(h * 0.022)}" stroke-linejoin="round"/>`;
      const C = []; for (let i = 0; i < 48; i++) { const a = (i / 48) * TAU; C.push(p(0.48 + ((0.27 * h) / w) * Math.cos(a), 0.5 + 0.27 * Math.sin(a))); }
      b += P1(pts(C), vang);
    }
    const S = [];
    for (let i = 0; i <= 32; i++) { const a = i / 32, q = Math.cos(TAU * k * a + ph) * Math.min(1, a * 3 + 0.25); S.push([Math.round(a * 1000) / 1000, q > 0 ? toi(nen, 0.6) : "#FFE2B0", Math.round(Math.abs(q) * (q > 0 ? 42 : 20)) / 100]); }
    d += `<linearGradient id="${gs}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${f(w * 0.98)}" y2="0">${S.map(([a, c, q]) => `<stop offset="${a}" stop-color="${c}" stop-opacity="${q}"/>`).join("")}</linearGradient>`;
    return `<defs>${d}</defs>${b}<rect x="-20" y="${f(-h)}" width="${f(w + 60)}" height="${f(h * 3)}" fill="url(#${gs})"/></g>`;
  }
  const canCo = (P, h, day = 9) => P1(`M${-day / 2} 0L${-day / 2 + 1} ${-h}L${day / 2 - 1} ${-h}L${day / 2} 0Z`, P.go) + P1(`M0 ${-h - day * 3.4}C${day * 1.1} ${-h - day * 1.6} ${day * 0.9} ${-h - 2} 0 ${-h + 2}C${-day * 0.9} ${-h - 2} ${-day * 1.1} ${-h - day * 1.6} 0 ${-h - day * 3.4}Z`, P.vang);
  /* ---------- Người, nhà cửa ---------- */
  // Người đội nón (gốc ở chân, cao khoảng 150): o.buoc, o.giao, màu áo, nón…
  function nguoi(P, o = {}) {
    const c = o.c || P.den, ao = o.ao || c, non = o.non || c;
    const chan = o.buoc ? "M47 100L54 130L50 160L64 162L64 167L44 167L43 134L38 104ZM52 100L66 126L80 148L74 156L68 154L54 134L44 106Z" : "M50 100L64 130L62 160L74 162L74 167L55 167L53 134L42 106ZM42 100L34 130L18 152L23 160L29 157L45 136L54 106Z";
    let b = P1(chan, c) + P1("M38 58Q51 50 63 58L70 108Q52 115 32 108Z", ao);
    if (o.dai) b += P1("M34 90Q52 97 68 90L69 97Q52 104 33 97Z", o.dai);
    b += C1(51, 46, 10, o.da || c);
    b += o.muc ? P1("M36 42Q36 27 51 27Q66 27 66 42Q51 47 36 42Z", non) + P1("M30 43Q51 50 72 43L70 39Q51 45 32 39Z", toi(non, 0.15)) : o.dau === 0 ? P1("M41 45Q40 33 51 33Q63 33 61 47Q57 39 51 39Q45 39 41 45Z", non) : P1("M24 41Q37 30 51 16Q66 30 79 41Q51 50 24 41Z", non);
    if (o.giao) b += L1("M82 166L86 -8", o.go || c, 4) + P1("M86 -34L92 -10L86 -4L80 -10Z", o.thep || c);
    return `<g transform="translate(-50 -167)">${b}${P1("M56 62Q72 74 86 78L84 87Q66 84 50 76Z", ao)}${o.them || ""}</g>`;
  }
  // Mái cong kiểu đình, chùa, cung điện Việt.
  const mai = (cx, y, w, h, c, s) => P1(`M${f(cx - w / 2)} ${y}Q${f(cx - w * 0.44)} ${f(y - h * 0.18)} ${f(cx - w * 0.36)} ${f(y - h * 0.5)}Q${f(cx - w * 0.3)} ${y - h} ${f(cx - w * 0.2)} ${y - h}L${f(cx + w * 0.2)} ${y - h}Q${f(cx + w * 0.3)} ${y - h} ${f(cx + w * 0.36)} ${f(y - h * 0.5)}Q${f(cx + w * 0.44)} ${f(y - h * 0.18)} ${f(cx + w / 2)} ${y}Q${f(cx + w * 0.56)} ${f(y - h * 0.02)} ${f(cx + w * 0.6)} ${f(y - h * 0.26)}Q${f(cx + w * 0.585)} ${f(y + h * 0.18)} ${f(cx + w * 0.47)} ${f(y + h * 0.2)}L${f(cx - w * 0.47)} ${f(y + h * 0.2)}Q${f(cx - w * 0.585)} ${f(y + h * 0.18)} ${f(cx - w * 0.6)} ${f(y - h * 0.26)}Q${f(cx - w * 0.56)} ${f(y - h * 0.02)} ${f(cx - w / 2)} ${y}Z`, c) + (s ? P1(`M${f(cx - w * 0.47)} ${f(y + h * 0.2)}H${f(cx + w * 0.47)}V${f(y + h * 0.29)}H${f(cx - w * 0.47)}Z`, s, 'opacity=".75"') : "");
  function thanh(P, o = {}) {
    const t = o.tuong || P.den, t2 = o.tuong2 || sang(t, 0.08), m = o.mai || toi(t, 0.2), s = o.sang || P.vang;
    return P1("M-210 0L-196 -120L196 -120L210 0Z", t) + N(12, (i) => R1(-196 + i * 33.6, -138, 20, 20, t)) + P1("M-60 0V-46A60 60 0 0 1 60 -46V0Z", o.cua || s) + P1("M-46 0V-44A46 46 0 0 1 46 -44V0Z", o.cua2 || sang(s, 0.4)) + R1(-120, -200, 240, 70, t2) + N(5, (i) => R1(-104 + i * 45, -186, 28, 44, s, 2, 'opacity=".85"')) + mai(0, -200, 330, 50, m, s) + R1(-78, -292, 156, 50, t2) + N(3, (i) => R1(-60 + i * 46, -282, 28, 30, s, 2, 'opacity=".85"')) + mai(0, -292, 230, 52, m, s) + P1("M-8 -344L0 -372L8 -344Z", s);
  }
  function don(P, w, o = {}) {
    const c = o.c || P.den, c2 = o.c2 || sang(c, 0.12), n = Math.round(w / 17);
    return P1(`M${w * 0.62} 0L${w * 0.65} -118H${w * 0.83}L${w * 0.86} 0H${w * 0.82}L${w * 0.8} -60L${w * 0.68} -60L${w * 0.66} 0Z`, c2) + R1(w * 0.62, -128, w * 0.24, 12, c2) + P1(`M${w * 0.58} -152Q${w * 0.68} -158 ${w * 0.74} -192Q${w * 0.8} -158 ${w * 0.9} -152Z`, c) + L1(`M${w * 0.64} -152V-128M${w * 0.84} -152V-128`, c2, 5) + N(n, (i) => { const x = (i * w) / n, h = 58 + (i % 3) * 6; return P1(`M${f(x)} 0V${-h}L${f(x + w / n / 2 - 0.6)} ${-h - 15}L${f(x + w / n - 1.4)} ${-h}V0Z`, i % 2 ? c : sang(c, 0.05)); }) + L1(`M0 -38H${w}M0 -20H${w}`, o.day || P.vang, 3.5, 'opacity=".55"');
  }
  function voi(P, o = {}) {
    const c = o.c || P.den, c2 = o.c2 || toi(c, 0.28), tai = o.tai || sang(c, 0.14);
    return P1("M150 200C152 236 146 262 134 300Q133 308 140 308L176 308Q182 306 181 298C182 264 194 238 204 214Z", c2) + P1("M262 200C276 236 300 262 312 290Q314 300 320 300L346 292Q352 288 349 281C336 252 322 226 318 196Z", c2) + P1("M66 138C54 156 48 178 50 204C50 214 44 220 40 226L50 226C58 218 58 206 60 194C62 178 68 166 76 154Z", c) +
      P1("M64 150C62 104 104 74 162 70C206 66 246 70 274 86C286 66 312 52 338 58C366 65 380 88 383 116C387 148 398 172 400 204C401 232 406 246 420 247C428 247 432 240 430 232L441 230C446 248 436 264 418 265C394 266 381 244 378 216C376 196 368 184 358 176C352 188 340 192 330 188C322 202 318 214 317 230C316 256 318 278 321 300Q322 308 314 308L278 308Q271 308 272 299C273 274 268 250 258 232C226 242 188 240 158 228C150 246 140 262 137 299Q136 308 128 308L92 308Q85 308 86 299C88 270 84 250 76 224C68 200 64 176 64 150Z", c) +
      P1("M300 88C270 90 254 122 262 154C268 178 288 188 302 176C318 162 326 134 322 110C319 96 312 88 300 88Z", tai) + L1("M300 98C280 102 268 126 273 152C278 168 290 174 299 166", c2, 3, 'opacity=".5"') + C1(352, 112, 4.4, o.mat || "#fff") + P1("M352 170C368 192 398 200 424 184C404 212 364 214 342 184Z", o.nga || "#F7EBD0") +
      (o.tran ? "" : P1("M138 74Q195 60 246 74L256 168Q196 186 128 168Z", P.co) + P1("M134 146Q196 164 253 146L256 168Q196 186 128 168Z", P.vang) + L1("M145 84Q195 72 239 84L243 134Q195 148 140 134Z", P.vang, 4) + C1(192, 110, 15, P.vang) + N(9, (i) => { const x = 134 + i * 13.2, y = 170 + 9 * Math.sin(((i + 0.5) / 9) * Math.PI); return P1(`M${f(x)} ${f(y)}l5 15l5 -15z`, P.co); }) + P1("M146 66L238 66L246 40L138 40Z", P.go) + P1("M134 34H250V44H134Z", P.vang) + L1("M150 40V66M170 40V66M192 40V66M214 40V66M234 40V66", toi(P.go, 0.35), 4));
  }
  const thuyenChien = (P, o = {}) => { const c = o.c || P.den; return N(4, (i) => at(-46 + i * 32, 8, 0.52, nguoi(P, { c, giao: i % 2 === 0 }))) + P1("M-95 -14Q0 8 95 -14Q84 20 58 22H-58Q-84 20 -95 -14Z", c) + L1("M-90 -11Q0 11 90 -11", P.vang, 3, 'opacity=".7"'); };
  function hoa(P, r, o = {}) {
    const c = o.c || P.dao || P.phu, c2 = o.c2 || sang(c, 0.45), n = o.n || 5;
    return N(n, (i) => `<path transform="rotate(${f((i * 360) / n + (o.q || 0))})" d="M0 0C${f(-r * 0.62)} ${f(-r * 0.32)} ${f(-r * 0.55)} ${f(-r * 0.98)} ${f(-r * 0.12)} ${f(-r)}Q0 ${f(-r * 0.86)} ${f(r * 0.12)} ${f(-r)}C${f(r * 0.55)} ${f(-r * 0.98)} ${f(r * 0.62)} ${f(-r * 0.32)} 0 0Z" fill="${i % 2 ? c : sang(c, 0.12)}"/>`) + C1(0, 0, r * 0.26, c2) + N(7, (i) => { const a = (i / 7) * TAU; return C1(r * 0.42 * Math.cos(a), r * 0.42 * Math.sin(a), r * 0.065, P.vang); });
  }
  const nu = (P, r, q = 0) => xoay(q, P1(`M0 ${f(r)}C${f(-r)} ${f(r * 0.4)} ${f(-r * 0.7)} ${f(-r * 0.8)} 0 ${f(-r)}C${f(r * 0.7)} ${f(-r * 0.8)} ${f(r)} ${f(r * 0.4)} 0 ${f(r)}Z`, P.dao || P.phu) + P1(`M${f(-r * 0.5)} ${f(r * 0.7)}Q0 ${f(r * 0.1)} ${f(r * 0.5)} ${f(r * 0.7)}Q0 ${f(r * 1.35)} ${f(-r * 0.5)} ${f(r * 0.7)}Z`, P.go));
  // Cành cây có hoa, vươn từ mép (gốc: danh sách [x, y, góc, dài, dày, bậc]).
  function canh(P, C, o = {}) {
    const r = rng(o.seed || 5), go = o.go || P.go;
    let B = "", H = "";
    const ve = (x, y, a, L, w, d) => {
      const n = 7, Q = [[x, y]];
      let px = x, py = y, g = a;
      for (let i = 1; i <= n; i++) {
        g += (r() - 0.5) * 0.36; px += (Math.cos(g) * L) / n; py += (Math.sin(g) * L) / n; Q.push([px, py]);
        if (d > 0 && i > 1 && r() < 0.62) ve(px, py, g + (r() < 0.5 ? -1 : 1) * (0.55 + r() * 0.5), L * (0.42 + r() * 0.25), w * 0.55, d - 1);
        if (i > 2 && r() < (d === 0 ? 0.62 : 0.3)) { const s = (o.hoa || 20) * (0.7 + r() * 0.55); H += at(px + (r() - 0.5) * 14, py + (r() - 0.5) * 14, 1, o.la ? xoay(r() * 360, P1(`M0 0C${s} ${-s * 0.7} ${s * 1.6} ${-s * 0.4} ${s * 2} 0C${s * 1.5} ${s * 0.5} ${s} ${s * 0.6} 0 0Z`, r() > 0.5 ? P.la1 || P.chinh : P.la2 || P.nhan)) : r() < 0.24 ? nu(P, s * 0.42, r() * 360) : hoa(P, s, { q: r() * 72 })); }
      }
      for (let i = 0; i < n; i++) B += L1(`M${f(Q[i][0])} ${f(Q[i][1])}L${f(Q[i + 1][0])} ${f(Q[i + 1][1])}`, go, f(Math.max(1.6, w * (1 - (0.8 * i) / n))));
    };
    C.forEach((c) => ve(...c));
    return B + H;
  }
  const HT = (L360.HT = { TAU, f, mix, sang, toi, rgb, rng, id, N, lin, rad, troi, quangDef, quang, pts, smooth, svg, at, xoay, P1, L1, C1, E1, R1, dagiac, saoN, nui, nuiDa, may, mayBong, sao, lua, song, tia, co, canCo, nguoi, mai, thanh, don, voi, thuyenChien, hoa, nu, canh, VAT: {}, bo: {} });
  /* Vật rời: HT.vat("den", P) → { w, h, b } ; vẽ vào cảnh: HT.dat("den", P, x, y, tỉ lệ). */
  HT.them = (o) => Object.assign(HT.VAT, o);
  HT.vat = (ten, P) => { const v = HT.VAT[ten]; return v ? { w: v[0], h: v[1], b: v[2](P) } : null; };
  HT.dat = (ten, P, x, y, s = 1, o = "") => { const v = HT.VAT[ten]; return v ? at(x, y, s, v[2](P), o) : ""; };
})();
