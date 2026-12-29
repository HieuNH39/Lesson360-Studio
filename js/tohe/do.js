/* Tò He – trang phục: vải vóc (nỉ, len, denim, lụa, dù, da, lưới), tay áo, quần, giày. Đường may, bo gân, khoá, khuy theo cấu tạo đồ thật; không chữ, không nhãn hiệu.
   Mỗi bộ: { co: {sau, ta, co}, ve(c, ct) → {than, sau, ta, co, tay, quan, giay} }. c: màu áo học sinh chọn; ct.a, ct.b: hai màu bột.
   Khung thân: vai y = 139, gấu y = 215, giữa x = 100. Tay, chân vẽ trong toạ độ khớp: gốc (0, 0) ở vai, khuỷu, hông, gối; hướng xuống. */
(function () {
  const B = window.L360.THB, { mix, toi, sang, chieu, kh, kt, kn, kp, loang, man, cat, P, E, C, R, L, G, M, D, n1, W, K, KEM, BONG, sao, hoa, cong, xoan, xoay, ghi } = B;
  const VANG = "#E8B23A", DONG = "#C98A3C", BAC = "#C9D0DC", THEP = "#8A93A5", DEN = "#23242F", JEAN = "#3E62A0", DO = "#C9303B", CHAM = "#23294D";
  /* ---------- Vải ---------- hoa văn lặp phủ lên mảng màu */
  const mau = (k, w, h, s, x = "") => B.gon ? "none" : ghi("p" + k, (id) => `<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse" ${x}>${s}</pattern>`);
  const V = {
    ni: (c) => mau("ni" + c, 17, 19, [[2, 3], [8, 1], [13, 7], [5, 9], [10, 13], [15.5, 16], [3, 16], [7, 5.5]].map(([x, y], i) => L(`M${x} ${y}v${i % 3 ? 1.700 : 2.400}`, i % 2 ? sang(c, 0.3) : toi(c, 0.2), 0.5)).join("")),
    len: (c) => mau("len" + c, 4.4, 4, L("M0 .4L2.2 2.6L4.4 .4", toi(c, 0.34), 0.9) + L("M0 -.5L2.2 1.700L4.4 -.5", sang(c, 0.3), 0.7)),
    denim: (c) => mau("den" + c, 1.7, 1.7, L("M-1 .850H3", sang(c, 0.36), 0.42), 'patternTransform="rotate(-54)"'),
    chong: (c) => mau("cho" + c, 1.5, 1.5, L("M-1 .750H3", toi(c, 0.3), 0.36), 'patternTransform="rotate(-54)"'),
    luoi: (c) => mau("luoi" + c, 4, 4, C(1, 1, 0.75, toi(c, 0.42)) + C(3, 3, 0.75, toi(c, 0.42))),
    caro: (c, d) => mau("caro" + c + d, 13, 13, R(0, 0, 4.6, 13, 0, d, 'opacity=".5"') + R(0, 0, 13, 4.6, 0, d, 'opacity=".5"') + L("M9 0V13M0 9H13", sang(c, 0.7), 0.7, 'opacity=".8"')),
    soc: (d, k = 9, w = 3) => mau("soc" + d + k + w, 10, k, R(0, 0, 10, w, 0, d)),
    daq: (c) => mau("daq" + c, 9, 9, L("M1 3C3 2.500 4 3.500 6 3M5 7.500C6 7 8 8 9 7.500", toi(c, 0.3), 0.4))
  };
  const phu = (d, f, o = 0.5) => f === "none" ? "" : P(d, f, `opacity="${o}"`);
  // Đường chỉ, nếp gấp (rãnh tối kèm gờ sáng), viền dày của mép vải
  const chi = (d, c, w = 1.05, k = "2.6 1.9") => B.gon ? "" : L(d, c, w, `stroke-dasharray="${k}"`);
  const nep = (d, c, w = 2.4, o = 0.42) => B.gon ? (o >= 0.4 ? L(d, toi(c, 0.42), w, `opacity="${o}"`) : "") : L(d, toi(c, 0.42), w, `opacity="${o}"`) + G(L(d, sang(c, 0.5), w * 0.42, `opacity="${n1(o * 10) / 10}"`), "translate(-1.2 -1.4)");
  const mep = (d, c, w = 1.6) => L(d, sang(c, 0.38), w, 'opacity=".75"');
  const bongDo = (d, dx = 0, dy = 2.6, o = 0.22) => G(P(d, BONG, `opacity="${o}"`), `translate(${dx} ${dy})`);
  // Bo gân dệt kim theo đường cong: thân bo, vạch gân, có thể thêm sọc
  const bo = (p, r, c, { n = 0, soc = [], bongT = 1 } = {}) => {
    const q = cong(p.map(([x, y]) => [x, y, r]), 44), d = `M${q.map((z) => `${n1(z.x)} ${n1(z.y)}`).join("L")}`, dai = q.slice(1).reduce((s, z, i) => s + Math.hypot(z.x - q[i].x, z.y - q[i].y), 0), k = n || Math.round(dai / 3);
    const xt = (s0, s1, w, m, o) => { if (B.gon) return ""; let t = ""; for (let i = 0; i <= k; i++) { const z = q[Math.round((i / k) * 44)]; t += `M${n1(z.x + z.nx * r * s0)} ${n1(z.y + z.ny * r * s0)}L${n1(z.x + z.nx * r * s1)} ${n1(z.y + z.ny * r * s1)}`; } return L(t, m, w, `opacity="${o}"`); };
    const lech = (s) => `M${q.map((z) => `${n1(z.x + z.nx * r * s)} ${n1(z.y + z.ny * r * s)}`).join("L")}`;
    return (bongT ? G(L(d, BONG, r * 2, 'opacity=".2" stroke-linecap="butt"'), "translate(0 2)") : "") + L(d, toi(c, 0.12), r * 2, 'stroke-linecap="butt"') + L(d, c, r * 1.5, 'stroke-linecap="butt"') + soc.map(([s, m, w]) => L(lech(s), m, w, 'stroke-linecap="butt"')).join("") + xt(-0.92, 0.92, 0.95, toi(c, 0.5), 0.5) + L(lech(-0.82), sang(c, 0.4), 1, 'opacity=".5"');
  };
  // Khuy bấm, khuy nhựa, đinh tán, khoen, khoá kéo
  const khuy = (x, y, r, c) => B.gon ? C(x, y, r, c) : C(x + 0.5, y + 1, r + 0.4, BONG, 'opacity=".3"') + C(x, y, r, kh(c)) + C(x, y, r * 0.52, toi(c, 0.16)) + C(x - r * 0.3, y - r * 0.32, r * 0.24, W, 'opacity=".9"');
  const cuc = (x, y, r, c) => B.gon ? C(x, y, r, c) : C(x + 0.4, y + 0.9, r + 0.3, BONG, 'opacity=".3"') + C(x, y, r, kh(c)) + C(x - r * 0.28, y, r * 0.17, toi(c, 0.6)) + C(x + r * 0.28, y, r * 0.17, toi(c, 0.6));
  const dinh = (x, y, r = 1.5, c = DONG) => B.gon ? "" : C(x, y, r, kh(c, { s: 0.5 })) + C(x, y, r * 0.35, toi(c, 0.4));
  const khoa = (x, y0, y1, c, m = BAC) => R(x - 3.2, y0, 6.4, y1 - y0, 1, toi(c, 0.25)) + L(`M${x} ${y0}V${y1}`, m, 2.5) + L(`M${x} ${y0}V${y1}`, toi(m, 0.5), 2.5, 'stroke-dasharray=".9 1.300" stroke-linecap="butt"');
  const conKhoa = (x, y, m = BAC) => R(x - 2.6, y - 2, 5.2, 6, 1.6, kh(m)) + R(x - 1.2, y + 3.4, 2.4, 6.6, 1.2, kh(m)) + C(x, y + 8.4, 0.7, toi(m, 0.5));
  // Túi đắp: miệng túi dày, đường chỉ, bóng dưới miệng
  const tui = (x, y, w, h, c, { chiM = sang(c, 0.5), nap = 0 } = {}) => R(x + 0.8, y + 1.6, w, h, 2.6, BONG, 'opacity=".2"') + R(x, y, w, h, 2.6, kn(sang(c, 0.05))) + chi(`M${x + 1.7} ${y + 4.6}V${y + h - 2.6}Q${x + 1.7} ${y + h - 1.7} ${x + 2.8} ${y + h - 1.7}H${x + w - 2.8}Q${x + w - 1.7} ${y + h - 1.7} ${x + w - 1.7} ${y + h - 2.6}V${y + 4.6}`, chiM, 0.9) + L(`M${x + 1} ${y + 3.6}H${x + w - 1}`, toi(c, 0.4), 1, 'opacity=".6"') + (nap ? R(x - 1, y - 2, w + 2, h * 0.36, 2, kn(c)) + L(`M${x} ${n1(y - 2 + h * 0.36)}H${x + w}`, toi(c, 0.45), 1.2, 'opacity=".6"') + khuy(x + w / 2, y + h * 0.2, 1.7, BAC) : "");
  Object.assign(B, { V, phu, chi, nep, mep, bongDo, bo, khuy, cuc, dinh, khoa, conKhoa, tui, vaiMau: mau, MAUDO: { VANG, DONG, BAC, THEP, DEN, JEAN, DO, CHAM } });

  /* ---------- Tay ---------- tay: { d: 0 tay trần | 1 cộc | 2 dài | 3 xắn, c, bo (màu bo gân), sx, t1(i), t2(i): hoạ tiết thêm, v: vải phủ, rong: tay thụng, r: bán kính }
     Tay áo dài: hai đốt mờ dần ở khuỷu, dưới có đĩa khuỷu cùng vải nên liền một ống; nếp gấp nằm mặt trong khuỷu. */
  const RT = 7.8, dayT = (a, b) => xoan([[0, 0, RT], [0, 15.5, RT], [0, 31, RT]], 3, a, b, { cuoi: 0 });
  B.khuyu = (t) => (t.d === 2 ? C(0, 0, (t.r || 12.6) - 1.1, kt(t.c)) : "");
  B.tayTren = (t, i, a, b) => {
    const c = t.c, s = i ? -1 : 1, d = t.d;
    if (!d) return dayT(a, b) + (t.t1 ? t.t1(i) : "");
    if (d === 1) { // tay cộc: ống tay có miệng, gấu hai đường chỉ, bóng rơi xuống cánh tay
      const o = "M-13.5 -1C-14 -13 14 -13 13.5 -1L15.5 18Q0 25 -15.5 18Z";
      return dayT(a, b) + E(0, 22.5, 9.5, 3.6, BONG, 'opacity=".3"') + E(0, 18.6, 14.6, 3.6, toi(c, 0.5)) + P(o, kt(c)) + (t.v ? phu(o, t.v, 0.55) : "") + (t.t1 ? `<g clip-path="${cat(o)}">${t.t1(i)}</g>` : "") + nep(`M${9 * s} -2Q${5 * s} 6 ${10 * s} 12`, c, 1.8, 0.3) + (t.gau ? L("M-15 16.5Q0 23.5 15 16.5", t.gau, 4.4, 'stroke-linecap="butt"') : chi("M-14.8 15.2Q0 22 14.8 15.2", toi(c, 0.5), 0.8) + chi("M-14.6 13.4Q0 20.200 14.6 13.4", toi(c, 0.5), 0.8)) + L("M-15.300 18.200Q0 25 15.300 18.200", sang(c, 0.35), 1.1, 'opacity=".7" stroke-linecap="butt"');
    }
    if (d === 3) return dayT(a, b) + than1(t, i, s, 12.6);
    return than1(t, i, s, t.r || 12.6);
  };
  const than1 = (t, i, s, r) => {
    const c = t.c, o = `M${-r - 0.6} -1C${-r - 1} -13 ${r + 1} -13 ${r + 0.6} -1L${r - 1.1} 38H${-r + 1.1}Z`;
    return `<g mask="${man(23, 37)}">${P(o, kt(c)) + (t.v ? phu(o, t.v, t.vo || 0.5) : "") + (t.t1 ? `<g clip-path="${cat(o)}">${t.t1(i)}</g>` : "")}</g>` + (t.phang ? "" : nep(`M${9 * s} 1Q${4 * s} 7 ${7 * s} 14`, c, 1.8, 0.28));
  };
  B.tayDuoi = (t, i, a, b) => {
    const c = t.c2 || t.c, s = i ? -1 : 1, d = t.d;
    if (d === 0 || d === 1) return dayT(b, a) + (t.t2 ? t.t2(i) : "");
    if (d === 3) // xắn tay tới dưới khuỷu, gấu lật
      return dayT(b, a) + E(0, 15.5, 9, 3.4, BONG, 'opacity=".3"') + P("M-11.6 0C-11.600 -10 11.600 -10 11.6 0L12 10H-12Z", kt(c)) + R(-13, 6.5, 26, 8.2, 3.4, kt(t.lat || sang(c, 0.16))) + chi("M-11.500 12.600H11.5", toi(c, 0.5), 0.8) + L("M-12 7.200H12", toi(c, 0.45), 1, 'opacity=".5"') + (t.t2 ? t.t2(i) : "");
    const r = (t.r || 12.6) - 1.1, trong = t.phang ? "" : nep(`M${(r - 1.5) * s} -1.500Q${(r - 6) * s} 2 ${1 * s} 1`, c, 1.9, 0.42) + nep(`M${(r - 1.8) * s} 4Q${(r - 6) * s} 6.500 ${2.5 * s} 5`, c, 1.5, 0.32);
    if (t.rong) { // tay thụng: miệng rộng thấy lớp lót và cổ tay
      const o = `M${-r} -10H${r}V0L20 27Q0 34 -20 27Z`;
      return E(0, 27.4, 19.4, 5, toi(t.lot || c, 0.45)) + E(0, 26.4, 15, 3.4, t.lot || toi(c, 0.3)) + `<g mask="${man(4, -9)}">${P(o, kt(c)) + (t.v ? phu(o, t.v, 0.5) : "")}</g>` + nep(`M${-5 * s} 2Q${-9 * s} 14 ${-12 * s} 25`, c, 2, 0.4) + nep(`M${4 * s} 2Q${5 * s} 14 ${8 * s} 26`, c, 2, 0.34) + (t.gau ? L("M-19.300 24.800Q0 32 19.3 24.8", t.gau, 4.6, 'stroke-linecap="butt"') : "") + L("M-20 27Q0 34 20 27", sang(c, 0.4), 1.2, 'opacity=".7" stroke-linecap="butt"') + (t.t2 ? t.t2(i) : "");
    }
    const o = t.bo || t.phong ? `M${-r} -10H${r}L${r - 0.4} 17C${r - 0.4} 22 ${r - 3} 24 7.5 24H-7.500C${-r + 3} 24 ${-r + 0.4} 22 ${-r + 0.4} 17Z` : `M${-r} -10H${r}L${n1(r - 1.6)} 27Q0 30.500 ${n1(-r + 1.6)} 27Z`;
    return `<g mask="${man(4, -9)}">${P(o, kt(c)) + (t.v ? phu(o, t.v, t.vo || 0.5) : "") + (t.t2 ? `<g clip-path="${cat(o)}">${t.t2(i)}</g>` : "")}</g>` + trong + (t.phang ? "" : nep(`M${-6 * s} 16Q0 20 ${6 * s} 17`, c, 1.8, 0.3)) + (t.bo ? bo([[-7.6, 26], [0, 27], [7.6, 26]], 4.2, t.bo, { n: 6, soc: t.boSoc || [] }) : t.gau ? L(`M${n1(-r + 1.6)} 24.500Q0 28 ${n1(r - 1.6)} 24.500`, t.gau, 5, 'stroke-linecap="butt"') + L(`M${n1(-r + 1.6)} 21.600Q0 25 ${n1(r - 1.6)} 21.600`, toi(t.gau, 0.4), 0.9, 'opacity=".6"') : chi(`M${n1(-r + 2)} 23.600Q0 27 ${n1(r - 2)} 23.600`, toi(c, 0.5), 0.8) + L(`M${n1(-r + 1.6)} 27Q0 30.500 ${n1(r - 1.6)} 27`, sang(c, 0.35), 1.1, 'opacity=".7" stroke-linecap="butt"'));
  };

  /* ---------- Vòng tay, đồng hồ ---------- vẽ trên đốt tay dưới (chỉ thấy khi tay trần) */
  const RV = 8.6;
  B.VONG = [
    null,
    (i) => (i ? [["#F5B32A", 22]] : [["#E0402F", 20], ["#1FA595", 24]]).map(([m, y]) => L(`M${-RV} ${y - 1}Q0 ${y + 3} ${RV} ${y - 1}`, toi(m, 0.35), 3.6, 'stroke-linecap="butt"') + L(`M${-RV} ${y - 1.4}Q0 ${y + 2.6} ${RV} ${y - 1.4}`, m, 2.4, 'stroke-linecap="butt"') + chi(`M${-RV} ${y - 1.4}Q0 ${y + 2.6} ${RV} ${y - 1.4}`, sang(m, 0.7), 1.2, "1.4 1.6")).join("") + (i ? "" : L("M6 24L9 30M6.500 24L6 31", "#1FA595", 1.3)), // chỉ tết có tua
    () => L(`M${-RV} 20Q0 24 ${RV} 20`, "#4A3224", 6.4, 'stroke-linecap="butt"') + L(`M${-RV} 19.500Q0 23.500 ${RV} 19.5`, "#7A5234", 4.6, 'stroke-linecap="butt"') + chi(`M${-RV} 18Q0 22 ${RV} 18M${-RV} 21.500Q0 25.500 ${RV} 21.5`, "#D9B48A", 0.6) + C(0, 22, 6.8, kh(BAC)) + C(0, 22, 5.2, "#FBF7EC") + L("M0 22V18.600M0 22L2.600 23.4", "#2B2B38", 1) + [0, 90, 180, 270].map((g) => L("M0 -4.600V-3.8", "#2B2B38", 0.8, `transform="translate(0 22) rotate(${g})"`)).join("") + R(6.4, 21, 1.8, 2, 0.6, BAC), // đồng hồ kim, dây da
    (i, c, { b }) => [-7.4, -4.4, -1.3, 1.8, 4.8, 7.6].map((x, j) => C(x, 21 + (1 - (x * x) / 60) * 2.6, 2.3, kh(j % 3 === 1 ? VANG : i ? b : "#8E5238"))).join(""), // vòng hạt
    (i, c) => P(`M${-RV - 0.4} 14Q0 18.500 ${RV + 0.4} 14V24Q0 28.500 ${-RV - 0.4} 24Z`, kt(c)) + phu(`M${-RV - 0.4} 14Q0 18.500 ${RV + 0.4} 14V24Q0 28.500 ${-RV - 0.4} 24Z`, V.len(c), 0.5) + L(`M${-RV - 0.2} 17.500Q0 22 ${RV + 0.2} 17.5`, KEM, 2, 'stroke-linecap="butt"'), // băng cổ tay dệt
    (i, c) => L(`M${-RV} 20Q0 24 ${RV} 20`, toi(c, 0.35), 7.2, 'stroke-linecap="butt"') + L(`M${-RV} 19.400Q0 23.400 ${RV} 19.4`, c, 5.6, 'stroke-linecap="butt"') + R(-6.4, 15.6, 12.8, 13.4, 3.6, "#1D1E29") + R(-5, 17, 10, 10.6, 2.4, "#0F1320") + L("M-3 24L-1 21L1 23L3.500 19", "#7CF0B0", 1.2) + L("M-3.500 18.500H0", "#7FC7F2", 1) // đồng hồ thông minh
  ];
  /* ---------- Quần ---------- quan: { d: 0 chân trần | 1 đùi | 2 dài rộng | 3 dài gọn, c, v, soc: sọc bên, gau, bo: màu bo gấu, tat: màu tất, vienTat, t(i), t2(i) } */
  const RC = 9, dayC = (a, b) => xoan([[0, 0, RC], [0, 15, RC], [0, 30, RC]], 3, a, b, { cuoi: 0 });
  B.hong = (q) => { if (!q.d) return P("M72 200H128L126 216C112 220 88 220 74 216Z", q.c ? kn(q.c) : "none"); const o = "M68 196H132L134 213C122 221 108 219 100 218C92 219 78 221 66 213Z"; return P(o, kn(q.c)) + (q.v ? phu(o, q.v, 0.5) : "") + L("M100 208V218", toi(q.c, 0.5), 1.3, 'opacity=".6"'); };
  B.goi = (q) => (q.d >= 2 ? C(0, 0, (q.d === 3 ? 11 : 15) - 0.5, kt(q.c)) : "");
  B.dui = (q, i, a, b) => {
    const s = i ? -1 : 1, c = q.c;
    if (!q.d) return dayC(a, b);
    if (q.d === 1) {
      const o = "M-15.5 -5C-15.500 -13 15 -13 15 -5L18.5 18Q0 25 -18.5 18Z";
      return dayC(a, b) + E(0, 22.8, 10.5, 3.6, BONG, 'opacity=".3"') + E(0, 18.6, 17.4, 4, toi(c, 0.52)) + P(o, kt(c)) + (q.v ? phu(o, q.v, 0.55) : "") + (q.soc ? `<g clip-path="${cat(o)}">${q.soc.map(([x, w, m]) => L(`M${(x - 3) * -s} -12L${x * -s} 24`, m, w)).join("")}</g>` : "") + nep(`M${6 * s} -4Q${2 * s} 6 ${6 * s} 15`, c, 2, 0.34) + nep(`M${-7 * s} 0Q${-9 * s} 8 ${-8 * s} 16`, c, 1.6, 0.24) + (q.gau ? L("M-18 15.200Q0 22 18 15.200", q.gau, 5.4, 'stroke-linecap="butt"') : chi("M-17.600 15Q0 22 17.6 15", q.chi || toi(c, 0.5), 0.9)) + L("M-18.200 18.200Q0 24.900 18.200 18.200", sang(c, 0.35), 1.1, 'opacity=".7" stroke-linecap="butt"') + (q.t ? q.t(i) : "");
    }
    const r = q.d === 3 ? 11 : 15, o = `M${-r - 0.5} -5C${-r - 0.5} -13 ${r + 0.5} -13 ${r + 0.5} -5L${r} 40H${-r}Z`;
    return `<g mask="${man(24, 39)}">${P(o, kt(c)) + (q.v ? phu(o, q.v, 0.55) : "") + (q.soc ? `<g clip-path="${cat(o)}">${q.soc.map(([x, w, m]) => L(`M${(x - 3) * -s} -12V44`, m, w)).join("")}</g>` : "")}</g>` + nep(`M${6 * s} -2Q${2 * s} 8 ${5 * s} 18`, c, 2, 0.32) + (q.t ? q.t(i) : "");
  };
  B.cang = (q, i, a, b) => {
    const s = i ? -1 : 1, c = q.c;
    if (!(q.d >= 2)) return dayC(b, a) + (q.tat ? P("M-10.4 13Q0 16.500 10.4 13L10 32H-10Z", kt(q.tat)) + phu("M-10.4 13Q0 16.500 10.4 13L10 32H-10Z", V.len(q.tat), 0.4) + (q.vienTat || []).map((m, j) => L(`M-10.200 ${n1(16 + j * 3)}Q0 ${n1(19.4 + j * 3)} 10.2 ${n1(16 + j * 3)}`, m, 1.7, 'stroke-linecap="butt"')).join("") + L("M-10.400 13Q0 16.500 10.4 13", sang(q.tat, 0.4), 1.2, 'stroke-linecap="butt"') : "") + (q.t2 ? q.t2(i) : "");
    const r = q.d === 3 ? 10.6 : 14.6, e = q.bo ? 9.5 : q.d === 3 ? 9.8 : q.loe || 16.2, y = q.bo ? 23 : 28, o = q.bo ? `M${-r} -11H${r}V14C${r} 20 ${e + 2} 23 ${e} 24H${-e}C${-e - 2} 23 ${-r} 20 ${-r} 14Z` : `M${-r} -11H${r}V0L${e} ${y - 2}Q0 ${y + 5} ${-e} ${y - 2}Z`;
    return (q.bo ? "" : E(0, y - 0.8, e - 1, 4, toi(c, 0.55))) + `<g mask="${man(5, -10)}">${P(o, kt(c)) + (q.v ? phu(o, q.v, 0.55) : "") + (q.soc ? `<g clip-path="${cat(o)}">${q.soc.map(([x, w, m]) => L(`M${(x - 3) * -s} -12L${x * -s} 32`, m, w)).join("")}</g>` : "")}</g>` + nep(`M${(r - 2) * -s} -1Q${-4 * s} 3 ${4 * s} 1`, c, 1.7, 0.32) + nep(`M${-r + 4} ${y - 9}Q0 ${y - 3} ${r - 5} ${y - 8}`, c, 2, 0.38) + (q.bo ? bo([[-e + 0.5, 26.5], [0, 27.5], [e - 0.5, 26.5]], 3.8, q.bo === 1 ? toi(c, 0.06) : q.bo, { n: 7 }) : (q.gau ? L(`M${-e + 0.4} ${y - 4}Q0 ${y + 3} ${e - 0.4} ${y - 4}`, q.gau, 6, 'stroke-linecap="butt"') + chi(`M${-e + 1} ${y - 7}Q0 ${y} ${e - 1} ${y - 7}`, q.chi || toi(q.gau, 0.5), 0.9) : chi(`M${-e + 1} ${y - 4.6}Q0 ${y + 2} ${e - 1} ${y - 4.6}`, q.chi || toi(c, 0.5), 0.9)) + L(`M${-e + 0.3} ${y - 1.8}Q0 ${y + 5} ${e - 0.3} ${y - 1.8}`, sang(c, 0.35), 1.1, 'opacity=".7" stroke-linecap="butt"')) + (q.t2 ? q.t2(i) : "");
  };
  /* Quần, váy tự chọn (khe "quan"); số 0 "Theo bộ" lấy một kiểu theo số riêng của bạn. vay: vẽ thành mảnh phủ trước đùi */
  const DAM = ["#2B2E3D", "#4A5568", "#7A6B55", "#39506E"], KAKI = ["#C2A676", "#A89268", "#8E8A6A"];
  const vayLi = (c, v, soc) => { const o = "M69 196H131L141 236C128 243 72 243 59 236Z"; return P(o, BONG, 'opacity=".22" transform="translate(0 3)"') + P(o, kn(c, { d: 0.22 })) + (v ? phu(o, v, 0.7) : "") + `<g clip-path="${cat(o)}">${Array.from({ length: 9 }, (_, i) => { const k = i / 8, x0 = 70 + 60 * k, x1 = 58 + 84 * k; return P(`M${n1(x0)} 196L${n1(x1)} 244H${n1(x1 + 4.4)}L${n1(x0 + 1.6)} 196Z`, toi(c, 0.5), 'opacity=".34"') + L(`M${n1(x0 - 0.6)} 197L${n1(x1 - 0.8)} 243`, sang(c, 0.45), 0.9, 'opacity=".5"'); }).join("") + (soc ? L("M58 231.500C74 239 126 239 142 231.5", soc, 2.6) : "")}</g>` + L("M59.500 235.800C73 242.400 127 242.400 140.5 235.8", sang(c, 0.4), 1.2, 'opacity=".7"'); };
  B.vayLi = vayLi;
  B.QUAN = [
    null,
    (c, so) => ({ d: 1, c: ["#4F74AE", "#34517F", "#7C99C4"][so % 3], v: V.denim("#4F74AE"), gau: "#A9BEDC", chi: "#E2A24A" }), // short jean lật gấu
    (c, so) => { const q = ["#33384A", "#8B909C", "#5C6672"][so % 3]; return { d: 2, c: q, v: V.ni(q), bo: 1, t: (i) => L(`M${i ? 11 : -11} -3L${i ? 13 : -13} 10`, toi(q, 0.5), 1.6, 'opacity=".7"') }; }, // jogger nỉ bo gấu
    (c, so) => { const q = [JEAN, "#5E7DB0", "#2F3A52"][so % 3]; return { d: 2, c: q, v: V.denim(q), loe: 18, chi: "#E2A24A", t: (i) => E(0, 15, 9, 16, loang(sang(q, 0.7), 0.36)) + chi(`M${i ? 13 : -13} -5V28`, "#E2A24A", 0.8) }; }, // jean ống rộng
    (c, so) => { const q = KAKI[so % 3]; return { d: 2, c: q, v: V.chong(q), t: (i) => L(`M${i ? 4 : -4} -8L${i ? 8 : -8} 4`, toi(q, 0.5), 1.3, 'opacity=".6"') + L("M0 6V36", sang(q, 0.4), 1, 'opacity=".5"') }; }, // kaki có li
    (c, so) => { const q = DAM[so % 4]; return { d: 0, c: q, tat: KEM, vienTat: [q, q], vay: () => vayLi(q, V.ni(q), KEM) }; }, // chân váy xếp li
    (c, so) => { const q = DAM[so % 2]; return { d: 1, c: q, v: V.ni(q), soc: [[11, 2.4, KEM], [7.6, 1.6, KEM]], tat: KEM, vienTat: [c, c] }; }, // short thể thao
    (c, so) => { const q = ["#6E7154", "#4C4F43", "#B39A72"][so % 3]; return { d: 2, c: q, v: V.chong(q), t: (i) => tui(i ? 2 : -14, 10, 12, 15, q, { nap: 1 }), bo: 1 }; }, // túi hộp
    (c) => ({ d: 2, c: "#262837", v: V.ni("#262837"), soc: [[12, 3, KEM], [8, 1.8, c]], bo: 1 }), // quần sọc thể thao
    (c) => { const q = "#7E2F3E"; return { d: 0, c: q, tat: "#2B2E3D", vay: () => vayLi(q, V.caro(q, "#1F2A44")) }; } // váy ca rô
  ];
  /* ---------- Giày ---------- giay: { k: 0 thể thao đế dày | 1 bốt | 2 dép quai | 3 hài vải | 4 chân bột | 5 cổ cao, c, d: màu phối, de: đế giữa, day: màu dây } ; mũi quay trái, đế ở y = 17 */
  B.giay = (g, a, b) => {
    const c = g.c || "#F2EEE6", d = g.d || b, de = g.de || "#FFFCF5", dayM = g.day || "#FFFDF8", dc = toi(de, 0.16);
    const dd = g.dd || "#C39A6B", deGiua = (x0 = -31, x1 = 17) => P(`M${x0 + 0.5} 12.500H${x1 + 0.4}L${x1 - 1.5} 15.600C${x1 - 2} 16.600 ${x1 - 3} 17 ${x1 - 5} 17H${x0 + 7}C${x0 + 3} 17 ${x0 + 0.5} 15 ${x0 + 0.5} 12.500Z`, kn(dd)) + Array.from({ length: 10 }, (_, i) => L(`M${n1(x0 + 6 + i * 4.2)} 14.800V17`, toi(dd, 0.5), 1.1, 'opacity=".7"')).join("") + P(`M${x0} 9.500C${x0 - 1} 3.500 ${x0 + 3} .5 ${x0 + 9} 1.500L${x1 - 4} 1.500C${x1} 1.500 ${x1 + 2} 4.500 ${x1 + 1} 9L${x1 + 0.4} 13.500H${x0 + 2.5}C${x0 + 0.6} 13.500 ${x0} 11.500 ${x0} 9.500Z`, kn(de, { d: 0.22 })) + L(`M${x0 + 5} 8.600C${x0 + 15} 10 ${x1 - 16} 5.500 ${x1 - 2} 7`, dc, 1.3) + L(`M${x0 + 3} 4.500C${x0 + 6} 3 ${x0 + 12} 3.600 ${x0 + 16} 3.600`, W, 1.2, 'opacity=".8"') + L(`M${x0 + 2.5} 13.300H${x1 + 0.2}`, toi(de, 0.4), 0.9, 'opacity=".6"');
    if (g.k === 4) return P("M-30 16C-35 2 -20 -10 -5 -12L12 -12C18 -4 19 8 17 17H-26Z", kh(a)) + L("M-24 6C-24 10 -23 13 -21 15M-16 3C-16 8 -15 12 -13 15", toi(a, 0.4), 2, 'opacity=".5"');
    if (g.k === 2) return P("M-30 13C-34 3 -20 -7 -6 -9L12 -10C17 -4 18 6 17 13Z", kh(a)) + P("M-34 11H19V14C19 17 17 18 14 18H-28C-33 18 -36 14 -34 11Z", kn(c)) + L("M-33 14.500H18", toi(c, 0.45), 1) + L("M-22 12C-18 0 -8 -4 2 -2M-4 12C0 2 6 -3 13 -5", toi(d, 0.2), 6.6) + L("M-22 11C-18 -1 -8 -5 2 -3M-4 11C0 1 6 -4 13 -6", d, 5) + chi("M-21 9C-17 -2 -8 -6 1 -4", sang(d, 0.5), 0.8);
    if (g.k === 3) return P("M-31 14C-36 3 -22 -5 -9 -6C-2 -8 6 -12 13 -10C18 -4 19 6 18 14Z", kh(c)) + P("M-9 -6C-2 -8 6 -12 13 -10C15 -7 15 -5 14 -3C6 -4 -2 -2 -9 -6Z", toi(c, 0.45)) + L("M-9 -6C-2 -2 6 -4 14 -3", d, 2.2) + P("M-33 13H19V15C19 17 17 18 15 18H-28C-32 18 -34 15 -33 13Z", kn(de)) + (g.hoa ? hoa(-20, 4, 6, g.hoa, VANG) + L("M-12 5C-8 1 -4 3 -1 0", d, 1.6) : L("M-26 5C-18 -1 -10 3 -4 4", d, 1.8));
    if (g.k === 1) return P("M-9 -26H15L17 6H-14Z", kt(c)) + deGiua(-33, 20) + P("M-31 5C-32 -7 -20 -13 -10 -13L15 -14C18 -6 19 0 18 5Z", kh(c)) + P("M-31 5C-32 -6 -23 -11 -16 -11C-12 -7 -10 0 -10 5Z", kh(toi(c, 0.12))) + chi("M-14 -11C-10 -6 -8 0 -8 5", g.chi || sang(c, 0.4), 0.9) + R(-11, -29, 28, 7, 3.4, kt(d)) + [-19, -13, -7].map((y) => L(`M-9 ${y}L2 ${y + 3}`, dayM, 2.2) + C(-9, y, 1.3, BAC)).join("") + L("M15 -20V-4", toi(c, 0.4), 1.2, 'opacity=".5"');
    const cao = g.k === 5 ? 12 : 0;
    return (cao ? P("M-6 -27H13C15 -20 16 -12 16 -6H-10Z", kt(c)) + L("M-6 -27H13", sang(c, 0.4), 2) : "") +
      R(-10, -20 - cao, 14, 14 + cao, 4.5, kh(sang(c, 0.08))) + R(-6.5, -19 - cao, 7, 4.2, 1.6, d) + L(`M-9 ${-19 - cao}Q-3 ${-21 - cao} 3 ${-19 - cao}`, sang(c, 0.5), 1, 'opacity=".7"') + // lưỡi gà, tai kéo
      deGiua() +
      P("M-31 4C-33 -7 -21 -12 -12 -13L-3 -15H13C18 -10 19 -2 18 4Z", kh(c)) + phu("M-31 4C-33 -7 -21 -12 -12 -13L-3 -15H13C18 -10 19 -2 18 4Z", V.luoi(c), 0.22) +
      L("M-3 -13.500Q6 -11 13.5 -14.500", toi(c, 0.34), 4.6) + L("M-3 -14Q6 -11.600 13.3 -15", sang(c, 0.12), 3) + // cổ giày độn mút
      P("M-32 4C-34 -4 -27 -9 -21 -10C-17 -7 -14 -1 -14 4Z", kh(g.mui || toi(c, 0.07))) + chi("M-20 -8.500C-16.500 -5 -15 0 -15 3.500", toi(c, 0.5), 0.8) + C(-25, -3, 0.8, toi(c, 0.6)) + C(-22, -5, 0.8, toi(c, 0.6)) + C(-22, -1, 0.8, toi(c, 0.6)) + // mũi giày có lỗ thoáng
      P("M18 4C19 -3 18 -9 13 -14L7 -12C9 -7 9 -1 8 4Z", kh(d)) + chi("M8.500 -11C10.500 -6 10.500 -1 9.5 3.500", sang(d, 0.5), 0.8) + // ốp gót
      P("M-12 4L-4 -7L6 -5L2 4Z", kn(d)) + chi("M-10.500 3.200L-3.500 -5.800L5 -4", sang(d, 0.5), 0.8) + // ốp hông
      [[-15, -10.5, -5, -6.5], [-11, -12.5, -1, -8.5], [-7, -14.5, 3, -10.5]].map(([x0, y0, x1, y1]) => L(`M${x0} ${y0 + 0.9}L${x1} ${y1 + 0.9}`, BONG, 2.6, 'opacity=".25"') + L(`M${x0} ${y0}L${x1} ${y1}`, dayM, 2.4)).join("") + L("M-15 -10.500L-6 -14.500M-5 -6.500L3 -10.500", toi(dayM, 0.12), 1.6, 'opacity=".55"');
  };

  // Giày tự chọn (khe "giay"); 0 theo bộ
  B.GIAYC = [
    null,
    (c, b) => ({ k: 0, c: "#F6F2EA", d: "#D9D3C8", mui: "#EDE8DE" }), (c, b) => ({ k: 0, c: "#F2ECE0", d: c }), (c, b) => ({ k: 5, c: "#2B2D3A", d: b, dd: "#EDE6D8", mui: "#F3EEE3" }),
    (c) => ({ k: 1, c: "#8A5A35", d: "#5C3B24", dd: "#4A3A30", de: "#C9A06B", chi: "#E9C58B" }), (c) => ({ k: 2, c: "#3A3743", d: c }),
    (c, b) => ({ k: 0, c: "#3A3F55", d: "#C7F04A", de: "#D9FF8A", dd: "#A9E34B", mui: "#2B2E3D" }), (c) => ({ k: 3, c: "#A8283C", d: VANG, de: "#F3E7CF", hoa: "#F7D9A0" }), () => ({ k: 4 })
  ];

  /* ================= TRANG PHỤC ================= */
  const RONG = "M69 139C84 132 116 132 131 139C141 143 146 155 147 170L148.500 203C148.500 208 146 211 141 212C114 215 86 215 59 212C54 211 51.500 208 51.5 203L53 170C54 155 59 143 69 139Z";
  const PHONG = "M69 139C84 132 116 132 131 139C141 143 146 155 147 170L149 194C149.500 201 146 205 140 205H60C54 205 50.500 201 51 194L53 170C54 155 59 143 69 139Z";
  const VUA = "M71 139C85 132 115 132 129 139C138 143 142 153 141.500 166L138 205C137.500 209 135 211 131 211.500C110 214 90 214 69 211.500C65 211 62.500 209 62 205L58.500 166C58 153 62 143 71 139Z";
  B.DANG = { RONG, PHONG, VUA };
  // Thân áo có vải, nếp nách, nếp bụng, đường may vai
  const than = (d, c, { v, vo = 0.5, tren = "", nepB = 1 } = {}) => P(d, kn(c)) + (v ? phu(d, v, vo) : "") + `<g clip-path="${cat(d)}">${nepB ? nep("M58 174Q66 178 72 186", c, 2.2, 0.36) + nep("M143 172Q134 177 129 185", c, 2.2, 0.36) + nep("M62 194Q74 200 86 199", c, 2, 0.3) + nep("M139 192Q128 199 116 199", c, 2, 0.3) : ""}${tren}</g>` + P(d, B.kp(0.2));
  B.than = than;
  const GS = (c, d, x) => Object.assign({ k: 0, c, d }, x);
  const T = (B.TRANG = {});
  const soAo = (n, x, y, k, c, v) => { // số áo dạng khối, vẽ bằng nét
    const S = { 0: "M-5 -8Q-5 -11 0 -11T5 -8V8Q5 11 0 11T-5 8Z", 1: "M-4 -7L1 -11V11M-4 11H6", 2: "M-5 -7Q-5 -11 0 -11T5 -7Q5 -3 0 2L-5 11H6", 3: "M-5 -9Q-3 -11 0 -11Q5 -11 5 -6T0 -1Q6 -1 6 5T0 11Q-4 11 -6 8", 5: "M5 -11H-4L-5 -1Q-2 -3 1 -3Q6 -3 6 4T0 11Q-4 11 -6 8", 7: "M-6 -11H5L-1 11", 8: "M0 -1Q-5 -2 -5 -6T0 -11T5 -6T0 -1Q-6 0 -6 5T0 11T6 5T0 -1Z", 9: "M5 -4Q4 1 0 1T-5 -5T0 -11T5 -5V2Q5 11 -3 11" };
    const so = [...String(n)].map((z, i, t) => G(L(S[z], v, 6.6) + L(S[z], c, 4), `translate(${n1(x + (i - (t.length - 1) / 2) * 16 * k)} ${y}) scale(${k})`)).join("");
    return B.nguocSo ? G(so, `matrix(-1 0 0 1 ${n1(2 * x)} 0)`) : so; // người bị lật sang trái: lật sẵn con số để nhìn vẫn xuôi
  };
  B.soAo = soAo;
  const coTron = (c, c2) => P("M80 137C86 149 114 149 120 137L117 134H83Z", toi(c, 0.55)) + bo([[79.5, 138], [88, 146.5], [100, 149], [112, 146.5], [120.5, 138]], 2.9, c2 || c, { n: 22 });
  // 0. Áo phông rộng vai: sáu kiểu thêu, kẻ, phối theo số riêng của bạn; quần đùi, tất cao, giày bự
  T[0] = { tran: 1, ve(c, { b, so }) {
    const k = so % 6, s = chieu(c) > 0.55 ? toi(c, 0.62) : KEM, v = V.ni(c), c2 = k === 2 ? (chieu(c) > 0.55 ? "#3A3F55" : KEM) : c;
    const hinh = [
      tui(108, 158, 22, 24, c) , // túi ngực
      [156, 170, 184, 198].map((y) => R(48, y, 104, 5.6, 0, s, 'opacity=".9"')).join(""), // kẻ ngang
      P("M50 130H150V166L100 178L50 166Z", c2) + chi("M50 168.500L100 180.500L150 168.500", toi(c, 0.5), 0.9), // phối vai
      soAo([7, 23, 10, 8, 95][(so >>> 7) % 5], 100, 178, 1.25, s, toi(c, 0.35)), // số in ngực
      C(100, 179, 17, s) + `<g clip-path="${cat("M83 179H117V197H83Z")}">${[182, 187, 192].map((y) => R(80, y, 40, 2.2, 0, c)).join("")}</g>` + L("M72 187Q86 180 100 187T128 187", c, 2.4) + L("M76 194Q88 188 100 194T124 194", s, 2), // mặt trời trên sóng
      P("M50 130H100V220H50Z", chieu(c) > 0.55 ? "#C9B79A" : sang(c, 0.62)) + chi("M101.500 148V214", toi(c, 0.5), 0.9) // hai nửa
    ][k];
    return { than: than(RONG, c, { v, tren: hinh + chi("M56 207.500Q100 213 144 207.500", toi(c, 0.5), 0.9) + chi("M56 205.500Q100 211 144 205.500", toi(c, 0.5), 0.9) }) + L("M59 212C86 215 114 215 141 212", sang(c, 0.35), 1.3, 'opacity=".7"') + coTron(k === 2 ? c2 : c),
      tay: { d: 1, c: k === 2 ? c2 : k === 5 ? c : c, v, t1: k === 1 ? () => [3, 13].map((y) => R(-18, y, 36, 4.6, 0, s, 'opacity=".9"')).join("") : null }, giay: GS("#F4F0E8", so & 32 ? c : b) };
  } };
  // 2. Hoodie nỉ: mũ trùm hai lớp, dây rút có đầu kim loại, túi chuột túi, bo gân
  T[2] = { tui: 1, co: { co: 1, sau: 1, ks: [54, 116, 92, 44] }, ve(c, { b }) {
    const v = V.ni(c), lot = toi(c, 0.34), bc = toi(c, 0.05);
    const tuiK = "M75 205L79 184C80 179.500 83 177 87 177H113C117 177 120 179.500 121 184L125 205Z";
    return {
      sau: P("M62 146C52 124 78 118 100 118S148 124 138 146Z", kh(toi(c, 0.16))),
      than: than(PHONG, c, { v, nepB: 1, tren: bongDo(tuiK, 0.5, 2.4, 0.2) + P(tuiK, kn(sang(c, 0.03))) + phu(tuiK, v, 0.5) + L("M80 180C81 188 79 197 75.500 204M120 180C119 188 121 197 124.5 204", toi(c, 0.5), 2.2, 'opacity=".7"') + chi("M83 179.500C84.500 188 82.500 197 79.5 204M117 179.500C115.500 188 117.500 197 120.5 204", toi(c, 0.55), 0.9) + chi("M85 179.500H115", toi(c, 0.55), 0.9) + nep("M88 192Q100 196 112 191", c, 1.8, 0.28) + [66, 78, 90, 104, 118, 132].map((x, i) => L(`M${x} 204.500Q${x + (i % 2 ? 2 : -2)} 200 ${x + 1} 196`, toi(c, 0.4), 1.5, 'opacity=".34"')).join("") + chi("M56 152C62 168 60 186 58 200", toi(c, 0.45), 0.8) }) + bo([[56.5, 209], [100, 211], [143.5, 209]], 5.4, bc, { n: 34 }),
      co: P("M64 141C62 152 76 166 100 167S138 152 136 141C130 156 70 156 64 141Z", BONG, 'opacity=".2" transform="translate(0 2.500)"') + P("M77 133H123C122 148 110 158 100 159C90 158 78 148 77 133Z", lot) + P("M78 136C80 148 90 154 99 156L95 165C78 162 63 152 64 139C66 134 74 132 78 136Z", kh(c)) + P("M122 136C120 148 110 154 101 156L98 165.500C122 164 137 152 136 139C134 134 126 132 122 136Z", kh(c)) + phu("M64 139C66 134 74 132 78 136C84 154 116 154 122 136C126 132 134 134 136 139C137 156 118 166 98 165.500C80 164 63 154 64 139Z", v, 0.45) + chi("M76 139C80 150 89 156 97 158.500M124 139C120 150 111 156 103 158.500", toi(c, 0.55), 0.9) + L("M99 156L95 165", toi(c, 0.5), 1.4, 'opacity=".7"') + nep("M69 146Q74 156 86 160", c, 1.8, 0.3) + nep("M131 146Q126 156 114 160", c, 1.8, 0.3) +
        [[88, 156, 87, 181], [112, 156, 114, 178]].map(([x, y, x1, y1]) => C(x, y, 2.5, BAC) + C(x, y, 1.3, "#3A3440") + L(`M${x + 0.8} ${y + 1.4}Q${x + 1.4} ${y + 12} ${x1 + 0.8} ${y1}`, BONG, 2.8, 'opacity=".25"') + L(`M${x} ${y}Q${x + 1} ${y + 12} ${x1} ${y1}`, KEM, 2.6) + chi(`M${x} ${y}Q${x + 1} ${y + 12} ${x1} ${y1}`, "#CDBFA6", 0.8, "1 1.6") + R(x1 - 1.6, y1 - 1, 3.2, 6.4, 1.2, kh(BAC))).join(""),
      tay: { d: 2, c, v, bo: bc }, giay: GS("#F4F0E8", b)
    };
  } };
  // 18. Áo khoác bóng chày: thân dạ, tay da, khuy bấm, bo sọc, miếng thêu xù hình sao
  T[18] = { tui: 1, co: { co: 1 }, ve(c, { b }) {
    const da = "#EFE4CF", v = V.ni(c), bs = [[-0.34, KEM, 1.9], [0.34, KEM, 1.9]], bc = toi(c, 0.16);
    return {
      than: than(PHONG, c, { v, vo: 0.8, tren: P("M86 132L96 168H104L114 132Z", "#F6F1E6") + L("M88 140Q100 150 112 140", "#CFC6B6", 2) + P("M50 130H86L97.500 166V206H50Z", kn(c)) + phu("M50 130H86L97.500 166V206H50Z", v, 0.8) + P("M150 130H114L97.500 166V206H150Z", kn(c)) + phu("M150 130H114L97.500 166V206H150Z", v, 0.8) + L("M99 166V205", BONG, 2.6, 'opacity=".32"') + chi("M104.500 160V204", toi(c, 0.5), 0.9) + L("M86 132L97.500 166L114 132", toi(c, 0.45), 1.4, 'opacity=".6"') + nep("M60 172Q68 178 76 188", c, 2, 0.32) + nep("M141 172Q133 178 126 187", c, 2, 0.32) }) +
        [171, 183, 195].map((y) => khuy(101.5, y, 2.6, "#E9E3D6")).join("") +
        D(L("M64 183L74 199", BONG, 6.4, 'opacity=".25"') + L("M64 182L74 198", toi(da, 0.3), 5.2) + L("M64 181.500L74 197.500", da, 3.8) + chi("M62.500 183L72 198.500", toi(da, 0.4), 0.7)) +
        sao(116.5, 169, 7.8, toi(c, 0.45), 5, 0.52, -90, 0.6) + sao(116.5, 168.4, 7.4, KEM, 5, 0.52, -90, 0.5) + L("M110 166L112 169M121 165L123 168M113 175L116 173M119 175L121 172", toi(KEM, 0.22), 0.7) + sao(116.5, 168.4, 3.8, VANG, 5, 0.52) +
        bo([[56.5, 209], [100, 211], [143.5, 209]], 5.4, bc, { n: 34, soc: bs }) + L("M100.500 204.500V215", toi(bc, 0.6), 1.4),
      co: bo([[72, 137], [82, 146], [92, 152]], 4.2, bc, { n: 9, soc: [[0, KEM, 1.9]] }) + bo([[128, 137], [118, 146], [106, 152.5]], 4.2, bc, { n: 9, soc: [[0, KEM, 1.9]] }),
      tay: { d: 2, c: da, bo: bc, boSoc: bs, t1: (i) => L(`M${i ? -11 : 11} -6C${i ? -6 : 6} 4 ${i ? -9 : 9} 16 ${i ? -8 : 8} 30`, toi(da, 0.3), 1.2, 'opacity=".5"') + L("M-7 -4Q-9 10 -7.500 26", W, 2.4, 'opacity=".6"'), t2: () => L("M-6.500 0Q-8 8 -7 15", W, 2.2, 'opacity=".6"') }, giay: GS("#F7F3EA", c)
    };
  } };
  // 33. Yếm bò: denim giặt mài, chỉ vàng, khoá yếm, túi ngực, đinh tán đồng, gấu lật; áo kẻ bên trong
  T[33] = { dai: 1, tran: 1, bo: 1, ve(c, { b }) {
    const j = JEAN, v = V.denim(j), g = "#E2A24A", y = "M76 166C78 163 80 162 83 162H117C120 162 122 163 124 166L128 190H137L139 205C138 209 136 211 132 211.500C110 214 90 214 68 211.500C64 211 62 209 61 205L63 190H72Z";
    return {
      than: than(RONG, KEM, { v: V.ni(KEM), tren: [146, 157, 168, 179].map((q) => R(48, q, 104, 4.6, 0, c)).join("") }) + coTron(KEM, c) +
        D(L("M83.500 164L79 137", BONG, 8.6, 'opacity=".22"') + L("M83 163L78.500 137", toi(j, 0.18), 8) + L("M83 163L78.500 137", j, 6.6) + chi("M80.500 162L76.200 138M85.600 161L81.200 138", g, 0.8)) +
        bongDo(y, 0, 2, 0.2) + P(y, kn(j, { s: 0.22 })) + phu(y, v, 0.7) + E(100, 202, 34, 11, loang(sang(j, 0.7), 0.4)) +
        chi("M79.500 167C80.500 165.500 82 165 84 165H116C118 165 119.500 165.500 120.5 167M78.500 169L75 191M121.500 169L125 191M66 193H134M66 195.600H134", g, 0.95) +
        R(87, 171, 26, 18, 2.4, BONG, 'opacity=".2" transform="translate(.8 1.800)"') + R(87, 171, 26, 18, 2.4, kn(sang(j, 0.06))) + phu("M87 171H113V189H87Z", v, 0.7) + chi("M89 176V186.600H111V176M89 175H111M106 175.500V186", g, 0.9) + L("M88 173.600H112", toi(j, 0.4), 1, 'opacity=".6"') + dinh(88.6, 172.6, 1.3) + dinh(111.4, 172.6, 1.3) + L("M109 168V178", "#D9483B", 1.8) + L("M109 166.500V168", KEM, 1.8) +
        D(R(77.6, 158.6, 10.6, 9.6, 2, "none", `stroke="${toi(BAC, 0.3)}" stroke-width="2.600"`) + R(77.6, 158, 10.6, 9.6, 2, "none", `stroke="${BAC}" stroke-width="1.800"`) + khuy(83, 166.6, 3, BAC)) + D(khuy(66.5, 199.5, 2.2, DONG)) +
        D(L("M66 203C72 206 78 204 82 196", toi(j, 0.45), 1.6) + chi("M67 206C74 208 81 206 84.500 197", g, 0.9) + dinh(82.6, 196.4, 1.3)),
      tay: { d: 1, c: KEM, v: V.ni(KEM), gau: c, t1: () => [0, 9].map((q) => R(-18, q, 36, 4, 0, c)).join("") }, quan: { d: 2, c: j, v, gau: sang(j, 0.5), chi: g, t: (i) => E(0, 15, 10, 15, loang(sang(j, 0.7), 0.42)) + chi(`M${i ? 13 : -13} -4V28`, g, 0.8) }, giay: GS("#F4F0E8", c)
    };
  } };
  // 4. Áo dài cách tân: lụa bóng rủ liền từ ngực xuống tà, cổ đứng, vạt chéo cài khuy vải, tà xẻ hai bên, hoa sen thêu; quần lụa ống rộng
  const lua = (c, x0 = 54, x1 = 146) => ghi("lua" + c + x0, (id) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x0}" x2="${x1}" y1="0" y2="0">${[[0, sang(c, 0.06)], [0.13, sang(c, 0.3)], [0.24, c], [0.4, toi(c, 0.1)], [0.54, sang(c, 0.24)], [0.66, c], [0.84, toi(c, 0.17)], [1, toi(c, 0.24)]].map(([o, m]) => `<stop offset="${o}" stop-color="${m}"/>`).join("")}</linearGradient>`);
  B.lua = lua;
  const sen = (x, y, k, th, la) => G(L("M0 1C-1 12 4 22 1 38", la, 1.8) + P("M1 18C9 12 18 14 21 20C14 25 6 24 1 18Z", la) + P("M1 27C-6 22 -14 23 -17 28C-11 33 -4 32 1 27Z", la) + [-50, -25, 0, 25, 50].map((g) => P("M0 0C-6 -6 -5 -16 0 -21C5 -16 6 -6 0 0Z", g ? th : sang(th, 0.4), `transform="rotate(${g})" stroke="${toi(th, 0.24)}" stroke-width=".7"`)).join(""), `translate(${x} ${y}) scale(${k})`);
  B.senTheu = sen;
  const THON = "M71 139C85 132 115 132 129 139C137 143 140 152 139 163C138 175 136 184 136.5 194L138 208H62L63.500 194C64 184 62 175 61 163C60 152 63 143 71 139Z";
  B.DANG.THON = THON;
  T[4] = { dai: 1, bo: 1, co: { ta: 1, sau: 1, co: 1, ks: [36, 192, 128, 76], kt: [36, 190, 128, 76] }, ve(c) {
    const th = chieu(c) > 0.5 ? "#C2556E" : "#FBE3D0", la = chieu(c) > 0.5 ? "#5E8C61" : "#CFE3B4";
    const ta = "M66 198C78 202 122 202 134 198C134.500 211 136 224 138.500 237C126 243 112 238.500 100 240S74 243 61.500 237C64 224 65.500 211 66 198Z";
    return {
      sau: P("M63 198H137C143 212 149 224 153 233C134 240 66 240 47 233C51 224 57 212 63 198Z", kn(toi(c, 0.34))) + L("M48 232.500C67 239.500 133 239.500 152 232.5", sang(c, 0.2), 1.2, 'opacity=".6"'),
      than: P(THON, lua(c)) + `<g clip-path="${cat(THON)}">${nep("M65 180Q73 184 79 194", c, 2, 0.3)}${nep("M136 178Q128 183 122 193", c, 2, 0.3)}${L("M84 158Q80 182 82 208M113 162Q117 186 114 208", W, 2.6, 'opacity=".14"')}</g>` + L("M98 151C88 155 78 160 65 169", BONG, 2.8, 'opacity=".24"') + L("M98 150C88 154 78 159 65 168", toi(c, 0.42), 1.5) + L("M98 148.800C88 152.800 78 157.800 65 166.800", sang(c, 0.55), 1, 'opacity=".8"') +
        [[91, 152.6], [80, 157.6], [70, 164.4]].map(([x, y]) => L(`M${x - 4.4} ${y - 2.6}L${x + 4.4} ${y + 2.8}`, toi(c, 0.5), 2) + khuy(x, y, 2.1, VANG)).join("") + G(P("M0 0C-4 -4 -3 -9 0 -12C3 -9 4 -4 0 0Z", th) + P("M0 0C2 -5 7 -7 11 -6C10 -2 5 1 0 0Z", sang(th, 0.3)), "translate(118 176) rotate(-20)"),
      ta: G(P(ta, BONG, 'opacity=".2"'), "translate(0 2.600)") + P(ta, lua(c)) + `<g clip-path="${cat(ta)}">${L("M81 204Q77 222 73 242M100 206V242M119 204Q124 222 127 242", toi(c, 0.42), 2, 'opacity=".26"') + L("M89 204Q86 222 84 242M110 204Q113 222 114 242", W, 2.4, 'opacity=".16"') + sen(113, 220, 0.72, th, la) + G(P("M0 0C-4 -4 -3 -9 0 -12C3 -9 4 -4 0 0Z", th), "translate(82 229) rotate(-14)")}</g>` + L("M62 236.800C75 242.500 88 238.200 100 239.800S125 242.500 138 236.8", sang(c, 0.5), 1.4, 'opacity=".8"') + chi("M63 233.800C76 239.500 88 235.200 100 236.800S124 239.500 137 233.8", toi(c, 0.4), 0.7) + L("M66 199C65.500 211 64 224 62 236M134 199C134.500 211 136 224 138 236", sang(c, 0.45), 1.2, 'opacity=".6"'),
      co: P("M83 138C86 150 114 150 117 138L119 131H81Z", toi(c, 0.5)) + P("M82 136C85 150 97 152 99 152L100 143C92 143 87 140 86 134Z", kn(sang(c, 0.1))) + P("M118 136C115 150 103 152 99 152L100 143C108 143 113 140 114 134Z", kn(c)) + L("M86 135C87.500 141 93 143.500 100 143.500S112.500 141 114 135", sang(c, 0.5), 1.3) + khuy(99.5, 148, 1.9, VANG),
      tay: { d: 2, c, r: 10.8, t1: () => L("M-5 -6Q-6.500 12 -5 30", W, 2.6, 'opacity=".22"'), t2: () => L("M-4.500 -4Q-6 10 -4.500 24", W, 2.4, 'opacity=".22"') }, quan: { d: 2, c: "#F6F1E7", loe: 17.5, t: () => L("M-6 -4Q-8 14 -7 34M4 0Q3 18 5 36", "#FFFFFF", 2.2, 'opacity=".6"') }, giay: GS("#F4F0E8", c)
    };
  } };
})();
