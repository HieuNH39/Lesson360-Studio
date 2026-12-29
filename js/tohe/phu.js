/* Tò He – mũ, tai nghe, kính, đồ đeo lưng và cầm tay. Vẽ theo cấu tạo thật: đường may, khoen, bản lề, trục bánh; có bóng đổ lên người.
   MU[i]   = { t(c, ct): phần trước (khung đầu), sau(c, ct): phần sau đầu, chom: null giấu chỏm | [dx, dy, xoay, cỡ, độ lắc] đẩy chỏm lên, tren: 1 chỏm vẽ trên mũ, k, ks: khung }
   KINH[i] = { t(c, ct), k }
   LUNG[i] = { s: đeo sau lưng (khung thân), t: dây đeo trước ngực, cam: cầm tay phải (gốc ở bàn tay, trục y hướng xuống, tay cách mặt đất 89), k, kc } */
(function () {
  const B = window.L360.THB, { ghi, mix, toi, sang, chieu, kh, kt, kn, kp, loang, cat, P, E, C, R, L, G, M, D, n1, W, K, KEM, BONG, sao, tim, hoa, cong, ong, xoan, xoay, canh, V, phu, chi, nep, mep, bongDo, bo, khuy, cuc, dinh, khoa, conKhoa, tui } = B, { VANG, DONG, BAC, THEP, DEN, JEAN, DO, CHAM } = B.MAUDO;
  const nhan = (B.nhan = (a, b) => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]]);
  const MU = (B.MU = {}), KINH = (B.KINH = {}), LUNG = (B.LUNG = {});
  // Bóng của vành mũ rơi xuống trán, cắt gọn trong khuôn đầu
  const bongTran = (d, dy = 6, o = 0.26) => `<g clip-path="${cat(B.DAU)}">${G(P(d, BONG, `opacity="${o}"`), `translate(1 ${dy})`)}</g>`;
  B.bongTran = bongTran;

  /* ---------- Tai nghe ---------- gọng bọc đệm, thanh trượt kim loại, càng ôm củ loa, đệm mút */
  MU[18] = { k: [8, 18, 184, 116], t(c) {
    const cu = (s) => { // củ loa bên trái
      const v = sang(c, 0.1);
      return E(45, 107, 9, 25, BONG, 'opacity=".2"') + // bóng lên má
        L("M38.5 74L36.5 90", toi(BAC, 0.35), 5.4) + L("M38.2 74L36.2 90", BAC, 3.6) + L("M37.6 78H39M37.2 82H38.6M36.900 86H38.2", toi(BAC, 0.55), 0.9) + // thanh trượt có nấc
        R(35, 81, 14.5, 45, 7.2, kt("#2A2B36", { s: 0.3, d: 0.3 })) + L("M43.5 84C46 92 46 115 43.5 123", "#55576A", 1.4, 'opacity=".8"') + L("M47 90L49 91M47.500 98L49.400 98.500M47.500 108L49.400 108M47 116L49 115.500", "#15161F", 1.1) + // đệm mút bọc da
        P("M37 80C27 80 19 90 19 103.5S27 127 37 127C40 120 41 112 41 103.500S40 87 37 80Z", kh(c)) + P("M33 84C26 86 22.500 94 22.5 103.5S26 121 33 123C35 117 36 110 36 103.500S35 90 33 84Z", toi(c, 0.14)) + E(28.6, 103.5, 5, 13.6, kh(v)) + E(28, 103.5, 2.6, 8.4, toi(c, 0.24)) + L("M24.500 96C25 93 26.500 90.500 28.5 89", W, 1.6, 'opacity=".75"') +
        L("M35.500 92C28 92 23 96 22 103.500S28 115.500 35.5 115.5", toi(BAC, 0.4), 4.4) + L("M35.500 91.500C28 91.500 23 95.500 22 103S28 115 35.5 115", BAC, 2.8) + C(35.8, 91.6, 2.2, kh(THEP)) + C(35.8, 115, 2.2, kh(THEP)) + C(31, 121.5, 0.9, s ? "#7CF0B0" : toi(c, 0.5)); // càng, trục xoay
    };
    const v1 = "M38 80C36 46 62 32 100 32S164 46 162 80";
    return G(L(v1, BONG, 9, 'opacity=".18"'), "translate(0 5)") + D(cu(0)) + L("M58 50.500C68 42.500 82 39.500 100 39.5S132 42.500 142 50.500", "#23242E", 9.4) + L("M59 49.500C69 42 83 39.200 100 39.2S131 42 141 49.500", "#3A3C4A", 5.2) + [72, 86, 100, 114, 128].map((x) => L(`M${x} ${n1(37.5 + Math.abs(x - 100) * 0.13)}V${n1(44 + Math.abs(x - 100) * 0.16)}`, "#171820", 1.2)).join("") +
      L(v1, toi(c, 0.4), 9.6) + L(v1, c, 7.8) + G(L("M41 74C41 48 64 35 96 34", sang(c, 0.6), 2, 'opacity=".75"'), "translate(0 -1.200)") + chi("M43.500 68C47 48 68 37 100 36.500S153 48 156.5 68", toi(c, 0.45), 0.8) + D(R(34.6, 70, 8, 9, 2, kt(toi(c, 0.2))));
  } };
  /* ---------- Mũ bucket ---------- vành sáu vòng chỉ, chóp có đường ráp, lỗ thoáng kim loại, mác vải trơn */
  MU[19] = { chom: [-14, -27, 0, 0.8], k: [10, 6, 184, 104], t(c) {
    const vanh = "M47 59C72 68 128 68 153 59C164 67 177 80 183 92C185 98 179 101 172 98C142 73 58 73 28 98C21 101 15 98 17 92C23 80 36 67 47 59Z", chop = "M46 63C47 47 54 29 63 23C76 15.500 124 15.500 137 23C146 29 153 47 154 63C130 72 70 72 46 63Z", v = V.chong(c);
    const vong = (k) => { const a = [47 - 25 * k, 59 + 35 * k], y = 68 + (76.5 - 68) * k; return `M${n1(a[0])} ${n1(a[1])}C${n1(72 - 14 * k)} ${n1(y)} ${n1(128 + 14 * k)} ${n1(y)} ${n1(200 - a[0])} ${n1(a[1])}`; };
    return bongTran(vanh, 7, 0.3) + P(chop, kn(c, { s: 0.2 })) + phu(chop, v, 0.6) + `<g clip-path="${cat(chop)}">${P("M118 10C140 26 146 48 140 74H160V10Z", BONG, 'opacity=".16"')}${nep("M58 58C62 48 63 38 69 30", c, 2.4, 0.34)}${nep("M136 60C130 52 131 42 126 32", c, 2.4, 0.3)}${nep("M84 66Q98 60 116 65", c, 2, 0.3)}</g>` +
      L("M63 24C76 32 124 32 137 24", toi(c, 0.45), 1.3, 'opacity=".7"') + chi("M61.500 27C76 35 124 35 138.5 27", sang(c, 0.5), 0.9) + chi("M100 31V67", toi(c, 0.4), 0.9) + L("M101.600 31V67", toi(c, 0.4), 0.8, 'opacity=".5"') +
      [[63, 44], [74, 47], [126, 47], [137, 44]].map(([x, y]) => C(x, y, 3, toi(BAC, 0.3)) + C(x, y - 0.3, 2.4, BAC) + C(x, y, 1.3, "#1D1B27")).join("") +
      P(vanh, kn(c, { s: 0.22, d: 0.22 })) + phu(vanh, v, 0.6) + L("M47 60C72 69 128 69 153 60", BONG, 2.6, 'opacity=".26"') + [0.14, 0.3, 0.46, 0.62, 0.78].map((k) => chi(vong(k), toi(c, 0.42), 0.95)).join("") + L("M27 97.500C58 72 142 72 173 97.5", sang(c, 0.45), 1.6, 'opacity=".85"') + L("M27.500 98.600C58 73.600 142 73.600 172.5 98.6", toi(c, 0.5), 1, 'opacity=".5"') +
      R(147, 68, 7, 9, 1, BONG, 'opacity=".25" transform="rotate(24 150 72)"') + R(146.4, 67, 7, 9, 1, KEM, 'transform="rotate(24 150 72)"') + G(chi("M147.500 68.200H152.4M147.500 74.800H152.4", "#A99E8C", 0.6, "1 1"), "rotate(24 150 72)");
  } };
  /* ---------- Kính ---------- X: tâm hai mắt; càng kính chạy vòng qua đầu */
  const X1 = 76, X2 = 127, Y = 102;
  // hinh(x, i) trả đường viền một mắt kính; gong: màu gọng, day: độ dày, trong: màu mắt kính [trên, dưới, độ đậm]
  const kinhGoc = ({ hinh, gong, day = 3.4, trong = ["#DDEBFA", "#FFFFFF", 0.2], cau = "M93.500 97Q101.500 90.500 109.5 97", cang = 4.2, soi = 0.42, dem = 1, them = "" }) => {
    const d = [hinh(X1, 0), hinh(X2, 1)], gs = sang(gong, 0.4), kinh = ghi("mk" + trong.join(), (id) => `<linearGradient id="${id}" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="${trong[0]}"/><stop offset="1" stop-color="${trong[1]}"/></linearGradient>`);
    return `<g clip-path="${cat(B.DAU)}">${G(L(d.join(""), BONG, day + 1.6, 'opacity=".2"') + L(cau, BONG, day, 'opacity=".2"') + L("M145 97L166 90", BONG, cang + 1, 'opacity=".2"'), "translate(1.500 4.500)")}</g>` +
      // càng: bên trái chui dưới dải bột vắt, bên phải ôm mép đầu rồi khuất ra sau
      L("M59 96L53 94.200", toi(gong, 0.3), cang, 'stroke-linecap="butt"') + `<g clip-path="${cat(B.DAU)}">${P(`M144 ${n1(96 - cang / 2)}C152 ${n1(94 - cang / 2)} 159 ${n1(91.5 - cang / 2)} 166 ${n1(90 - cang / 2)}V${n1(90 + cang * 0.3)}C159 ${n1(91.5 + cang * 0.36)} 152 ${n1(94 + cang / 2)} 144 ${n1(96 + cang / 2)}Z`, toi(gong, 0.3)) + L(`M145 ${n1(96.6 - cang / 2)}C152 ${n1(94.6 - cang / 2)} 159 ${n1(92 - cang / 2)} 166 ${n1(90.6 - cang / 2)}`, gs, 1.1, 'opacity=".7"')}</g>` +
      d.map((q, i) => P(q, kinh, `fill-opacity="${trong[2]}"`) + `<g clip-path="${cat(q)}">${G(P("M-26 14L-6 -26H4L-16 14Z", W, `opacity="${soi}"`) + P("M-10 18L10 -26H13.500L-6.500 18Z", W, `opacity="${soi * 0.8}"`), `translate(${(i ? X2 : X1) + 4} ${Y})`)}</g>`).join("") +
      (dem ? [[92.5, 107, 20], [110.5, 107, -20]].map(([x, y, g]) => E(x, y, 1.9, 3.8, "#FFFFFF", `opacity=".6" transform="rotate(${g} ${x} ${y})" stroke="${toi(BAC, 0.3)}" stroke-width=".6"`)).join("") : "") +
      L(cau, toi(gong, 0.25), day + 0.8) + L(cau, gong, day - 0.6) + d.map((q) => L(q, toi(gong, 0.35), day + 1.2) + L(q, gong, day - 0.2)).join("") + d.map((q, i) => G(L(q, gs, 1, 'opacity=".75" stroke-dasharray="26 200"'), "translate(-.5 -.700)")).join("") + them;
  };
  B.kinhGoc = kinhGoc;
  const tron = (r, ry = r) => (x) => `M${x - r} ${Y}A${r} ${ry} 0 1 1 ${x + r} ${Y}A${r} ${ry} 0 1 1 ${x - r} ${Y}Z`;
  const moi = (c) => [[59.4, 95.6], [143.6, 95.6]].map(([x, y]) => dinh(x, y, 1.3, c)).join("");
  KINH[1] = { t: () => kinhGoc({ hinh: tron(17.6), gong: "#33283A", day: 3.6, them: moi(BAC) }) };
  KINH[2] = { t: () => kinhGoc({ hinh: (x, i) => { const s = i ? 1 : -1; return `M${x - 18 * s} ${Y - 11}C${x - 8 * s} ${Y - 14} ${x + 10 * s} ${Y - 15} ${x + 20 * s} ${Y - 13}C${x + 21 * s} ${Y + 2} ${x + 15 * s} ${Y + 13} ${x + 1 * s} ${Y + 13}S${x - 16 * s} ${Y + 4} ${x - 18 * s} ${Y - 11}Z`; }, gong: "#1D1B28", day: 4.4, trong: ["#15131F", "#5A4A6E", 0.94], cau: "M93 92Q101.500 88 110 92", cang: 5.4, soi: 0.2, dem: 0, them: [[57.6, 91], [60.8, 91.2], [145.4, 91], [142.2, 91.2]].map(([x, y]) => dinh(x, y, 1.1, BAC)).join("") }) };
  /* ---------- Ván trượt ---------- mặt gỗ nhiều lớp, mặt nhám, trục kim loại, bốn bánh cao su */
  LUNG[19] = { duoi: 1, kc: [-38, -72, 78, 166], cam(c, { b }) {
    const van = (dx, f, x = "") => R(-14 + dx, -60, 28, 142, 14, f, x), s2 = chieu(c) > 0.55 ? "#2B2E3D" : KEM, clip = cat("M-14 -46A14 14 0 0 1 14 -46V68A14 14 0 0 1 -14 68Z");
    const truc = (y, s) => G(R(-6.6, -9, 13.2, 18, 2, kt(THEP)) + [[-4.4, -6.6], [4.4, -6.6], [-4.4, 6.6], [4.4, 6.6]].map(([x, z]) => C(x, z, 1.3, "#3A3D49") + C(x - 0.3, z - 0.3, 0.5, BAC)).join("") + P("M-17 -2.200H17V2.2H-17Z", "#5E6675") + P("M-13 -3.600L-5 -6H5L13 -3.6V3.6L5 5H-5L-13 3.6Z", kn(BAC)) + C(0, 0, 4.6, kh(b)) + C(0, 0, 2.6, kh(THEP)) + L("M-1.500 0H1.5", "#2F323D", 0.9) + [-18, 18].map((x) => R(x - 5, -8, 10, 16, 3.8, kt("#F3E7CF")) + L(`M${x - 3} -7V7M${x + 3} -7V7`, "#CDBE9F", 0.9) + R(x - (x < 0 ? 6.6 : -4.6), -3, 2, 6, 1, THEP) + L(`M${x - 4.6} -1H${x + 4.6}`, W, 1.2, 'opacity=".5"')).join(""), `translate(0 ${y}) scale(1 ${s})`);
    return G(van(2.6, BONG, 'opacity=".22"') + van(3.4, "#22222B") + van(2.5, "#C79A62") + van(1.7, "#7A5230") + van(0.9, "#E2BE8A") + van(0, kt("#D9B27A")) +
      `<g clip-path="${clip}">${P("M-16 -66H16V-6L-16 14Z", c)}${P("M-16 14L16 -6V8L-16 28Z", s2)}${P("M-16 34L16 14V20L-16 40Z", c)}${C(2, -18, 9, s2)}${P("M-16 -14Q-8 -20 0 -14T16 -14V-4L-16 10Z", mix(c, "#24103F", 0.3))}${L("M-16 -14Q-8 -20 0 -14T16 -14", s2, 1.8)}${L("M-9 -58L-3 -55M-2 -60L4 -56M5 74L-3 77M8 69L2 72M-10 64L-6 67", KEM, 0.9, 'opacity=".6"')}${L("M-10.500 -56V78", W, 2, 'opacity=".2"')}</g>` + truc(-31, 1) + truc(55, -1), "rotate(5)");
  } };

  /* ---------- Trống con và dùi ---------- */
  B.gayTrong = () => L("M0 14V-50", "#7C5128", 5.6) + L("M-.4 13V-50", "#D9A868", 4) + L("M-1.200 8V-46", "#F3D7A6", 1.1, 'opacity=".8"') + C(0, -53, 5.4, kh("#C9372F")) + L("M0 14V8", "#8E2A2A", 5.6);
  // Que sáng cổ vũ: ống nhựa phát sáng, quầng sáng, dây đeo
  B.queSang = (c) => L("M0 4V-46", c, 20, 'opacity=".16"') + L("M0 2V-46", c, 13, 'opacity=".28"') + L("M0 0V-46", c, 7.6) + L("M0 -2V-45", "#FFFFFF", 3.6, 'opacity=".92"') + R(-4.4, -2, 8.8, 17, 3, kt("#2B2E3D")) + L("M0 15C-4 20 3 22 0 27", "#2B2E3D", 1.4);
  B.denPin = () => P("M-7 -18L-10.500 -36H10.500L7 -18Z", kt(THEP)) + R(-11.5, -41, 23, 6.4, 2, kt(BAC)) + E(0, -41, 10, 2.6, "#FFF6C9") + R(-7, -19, 14, 34, 3.4, kt("#2B2E3D")) + [-13, -9, -5, 6, 10].map((y) => L(`M-6.500 ${y}H6.500`, "#171A24", 1)).join("") + R(-2.6, -3, 5.2, 6.6, 2, "#E0402F") + L("M-4.500 -17V13", W, 1.2, 'opacity=".4"');
  /* Ghế đu treo dưới diều: dây đay bện (gốc ở ghế, chạy lên 320) và ghế ba thanh tre buộc lạt */
  B.dayDu = () => L("M0 3V-322", "#5B3A1E", 6.4) + L("M0 3V-322", "#C79A5E", 4.6) + L("M-1.100 2V-322", "#EBCB94", 1.3, 'opacity=".8"') + (B.gon ? "" : L(`M${Array.from({ length: 46 }, (_, i) => `-2.200 ${-i * 7 + 1}L2.2 ${-i * 7 - 3}`).join("M")}`, "#7C5128", 1.1, 'opacity=".75"'));
  B.gheDu = () => {
    const ong = (y, c, x0 = 8) => R(x0, y, 200 - x0 * 2, 8.4, 4.2, ghi("tre" + c, (id) => `<linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${sang(c, 0.35)}"/><stop offset=".4" stop-color="${c}"/><stop offset="1" stop-color="${toi(c, 0.4)}"/></linearGradient>`)) + [46, 92, 138, 170].map((x) => R(x + (y % 3) * 4, y - 0.5, 2.6, 9.4, 1.2, toi(c, 0.35)) + R(x + (y % 3) * 4 + 0.2, y - 0.3, 1, 9, 0.5, sang(c, 0.5), 'opacity=".7"')).join("");
    const lat = (x) => R(x - 5, 222.5, 10, 24.5, 3, "#8A5A2C") + (B.gon ? "" : [225.5, 229, 232.5, 236, 239.5, 243].map((y) => L(`M${x - 4.6} ${y}Q${x} ${y + 1.6} ${x + 4.6} ${y - 0.6}`, "#E2B878", 1.7)).join("")) + C(x, 226, 5.6, kh("#C79A5E")) + L(`M${x - 3} 247C${x - 5} 252 ${x - 3} 255 ${x - 5} 259M${x + 2} 247C${x + 3} 252 ${x + 1} 254 ${x + 3} 258`, "#C79A5E", 1.8);
    return ong(236.5, "#A9863F", 13) + ong(230.5, "#C9A24E", 10) + ong(224.5, "#D9B763") + lat(22) + lat(178);
  };
  B.trongCon = () => { const t = "M60 212C52 230 54 254 63 269C84 281 116 281 137 269C146 254 148 230 140 212Z", d = "#B5302E"; return E(100, 279, 44, 7, "#1A0A33", 'opacity=".22"') + P(t, kt(d, { s: 0.2, d: 0.3 })) + [72, 86, 100, 114, 128].map((x) => L(`M${x} 218C${n1(x + (x - 100) * 0.1)} 238 ${n1(x + (x - 100) * 0.06)} 258 ${x} 274`, toi(d, 0.4), 1.1, 'opacity=".5"')).join("") + L("M55 236C80 246 120 246 145 236", VANG, 3.4) + L("M55 239.500C80 249.500 120 249.500 145 239.5", toi(VANG, 0.4), 1) + L("M62 268C84 279.500 116 279.500 138 268", toi(d, 0.3), 5) + E(100, 212, 41, 13, toi("#D8B57C", 0.3)) + E(100, 210, 41, 13, kn("#F3E0B8")) + E(100, 209.5, 27, 8, "none", 'stroke="#C98A3C" stroke-width="1.400"') + G(sao(0, 0, 14, "#C9372F", 8, 0.5, -90, 0.1), "translate(100 209.500) scale(1 .32)") + Array.from({ length: 15 }, (_, i) => { const a = (i / 14) * Math.PI; return dinh(100 - Math.cos(a) * 41, 214 + Math.sin(a) * 12.4, 1.8, VANG); }).join(""); };

  /* ================= DẤU HIỆU QUANH ĐẦU ================= đọc được cảm xúc từ xa */
  const H = (B.DAUHIEU = {}), tv = (x, y, k = 1, r = 0) => { const a = (r * Math.PI) / 180, c = Math.cos(a) * k, s = Math.sin(a) * k; return [c, s, -s, c, x, y]; }, nua = (t, T, d = 0) => ((((t / T + d) % 1) + 1) % 1);
  const HV = {
    cham: () => C(0, 0, 7, kh("#FFFDF6", { d: 0.16 })), than: () => P("M-6.500 -20C-6.500 -28 6.500 -28 6.5 -20L3.6 3C3 7 -3 7 -3.6 3Z", kh("#FF5A4D")) + C(0, 14, 5, kh("#FF5A4D")),
    giot: () => P("M0 -10C6 -2 8 2 8 6A8 8 0 0 1 -8 6C-8 2 -6 -2 0 -10Z", kh("#6FC3F5", { s: 0.5 })) + E(-3, 5, 2, 3, W, 'opacity=".85"'), lap: () => P("M0 -13C1.500 -4 4 -1.500 13 0C4 1.500 1.500 4 0 13C-1.500 4 -4 1.500 -13 0C-4 -1.500 -1.500 -4 0 -13Z", "#FFD24A"),
    tia: () => L("M0 -7V7", "#FFD24A", 5), khoi: () => C(-6, 2, 8, "#FFFFFF", 'opacity=".9"') + C(5, 0, 10, "#FFFFFF", 'opacity=".9"') + C(0, -6, 7, "#FFFFFF", 'opacity=".9"'), am: () => L("M-8 -9C-1 -5 -1 5 -8 9M-1 -14C10 -7 10 7 -1 14", "#FFD24A", 3.8), u: () => L("M-12 -6Q-8 -12 -4 -6T4 -6T12 -6M-8 3Q-4 -3 0 3T8 3", "#8D93B8", 3.6)
  };
  H.ve = (d) => HV[d](); H.khung = (d) => ({ khoi: [-18, -16, 36, 30], than: [-10, -30, 20, 52], u: [-17, -15, 34, 24], am: [-14, -18, 26, 36] }[d] || [-16, -16, 32, 32]);
  H.nghi = { dat(t, them, m) { [[30, 40, 0.62], [15, 24, 0.86], [-4, 4, 1.15]].forEach(([x, y, k], i) => { const p = nua(t, 1.8), a = Math.min(1, Math.max(0, p * 4 - i * 0.7)) * (p > 0.92 ? (1 - p) / 0.08 : 1); if (a > 0.02) them("dh:cham", nhan(m, tv(x, y + Math.sin(t * 3 + i) * 1.5, k * (0.6 + a * 0.4))), a); }); } };
  H.ngac = { dat(t, them, m) { const k = 1 + Math.sin(t * 9) * 0.06; them("dh:than", nhan(m, tv(18, 26, 1.25 * k, -16))); } };
  H.buon = { dat(t, them, m) { const p = nua(t, 2.2); them("dh:giot", nhan(m, tv(142, 110 + p * 15, 0.46 + Math.min(1, p * 3) * 0.3)), p > 0.75 ? (1 - p) * 4 : 1); } }; // giọt lệ lăn trên má, không có nét nào rời khỏi đầu
  H.vui = { dat(t, them, m) { [[18, 44, 1, 0], [174, 40, 0.75, 0.5]].forEach(([x, y, k, d]) => { const p = nua(t, 1.1, d); them("dh:lap", nhan(m, tv(x, y, k * Math.sin(p * Math.PI) + 0.08, p * 40)), 1); }); } };
  H.reo = { dat(t, them, m) { const p = nua(t, 0.86), k = Math.sin(Math.min(1, p * 1.5) * Math.PI); [-74, -48, 48, 74].forEach((g) => { const a = ((g - 90) * Math.PI) / 180, r = 96 + k * 12; them("dh:tia", nhan(m, tv(100 + Math.cos(a) * r, 88 + Math.sin(a) * r, 0.5 + k * 0.6, g)), 0.35 + k * 0.65); }); [[8, 60, 0], [192, 58, 0.4]].forEach(([x, y, d]) => { const z = nua(t, 0.86, d); them("dh:lap", nhan(m, tv(x, y - z * 16, 0.85 * Math.sin(z * Math.PI) + 0.05, z * 90)), 1); }); } };
  H.chay = { dat(t, them) { [0, 1, 2].forEach((i) => { const p = nua(t, 0.6, i / 3); them("dh:khoi", tv(66 - p * 52, 275 - p * 9, 0.42 + p * 0.55), (1 - p) * 0.85); }); } };
  H.leo = { dat(t, them, m) { const p = nua(t, 1); them("dh:giot", nhan(m, tv(170 + p * 10, 58 - Math.sin(p * Math.PI) * 14 + p * 16, 0.72, 24)), p > 0.7 ? (1 - p) / 0.3 : 1); } };
  H.trong = { dat(t, them, m) { [0, 1].forEach((i) => { const p = nua(t, 0.56, i * 0.5 + 0.2); if (p < 0.55) them("dh:am", nhan(m, i ? tv(178, 128, 0.7 + p * 0.7, -20) : [-1, 0, 0, 1, 22, 128].map((v, j) => (j === 0 || j === 3 ? v * (0.7 + p * 0.7) : v))), 1 - p * 1.6); }); } };

  /* Bạn đồng hành, hiệu ứng: js/tohe/ban.js */
  B.THU = { dat() {}, ve: () => "", khung: () => [0, 0, 1, 1] };
  B.HIEU = { dat() {}, ve: () => "", khung: () => [0, 0, 1, 1] };
})();
