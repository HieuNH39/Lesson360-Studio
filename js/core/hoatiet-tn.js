/* Các bộ hoạ tiết nhóm tự nhiên, công nghệ, nghệ thuật, thể chất, quốc phòng. Quy ước như hoatiet-xh.js. */
(function () {
  const H = window.L360.HT;
  const { P1: p, L1: l, C1: c, E1: e, R1: r, N, f, sang: S, toi: T, mix, at, xoay, lua, rng, nui, nuiDa, may, mayBong, sao, song, quang, tia, dat, saoN, dagiac: dg, smooth, pts, TAU } = H;
  const W = 1600, HH = 900, w = "#FFFFFF";
  const dat2 = (P, y, m) => p(`M-10 ${HH}V${y + 30}Q420 ${y} 820 ${y + 10}T1620 ${y - 8}V${HH}Z`, m);
  const luoi = (b, m, a, d = 1.2) => l(N(Math.ceil(W / b), (i) => `M${i * b} 0V${HH}`) + N(Math.ceil(HH / b), (i) => `M0 ${i * b}H${W}`), m, d, `opacity="${a}"`);
  const ban = (P, y, m) => p(`M-10 ${y}H1620V900H-10Z`, m) + r(-10, y, 1630, 10, S(m, 0.25));
  Object.assign(H.bo, {
    "thuoc-tam-giac": {
      vien: [128, (P) => p("M32 10L55 38H9Z", "none", `stroke="${w}" stroke-width="2.400" stroke-linejoin="round"`) + p("M32 10L43.500 24H20.500Z", P.nhan) + l("M14 24H50", P.phu, 2.8) + N(4, (i) => l(`M${80 + i * 11} 38L${92 + i * 11} 12`, i === 1 ? P.nhan : S(P.chinh, 0.55), 2.6)), "vach", "toi"],
      giay: ["oli", (P) => N(5, (i) => p(`M${1600 - i * 62} 900L1600 ${900 - i * 38}V${884 - i * 38}L${1574 - i * 62} 900Z`, P.nhan))],
      canh(P, h) {
        const q = H.id("q"), A = [1120, 150], B = [800, 700], C = [1460, 700], k = 0.52, m = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], D = m(A, B, k), E = m(A, C, k), L = (a, b) => `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`;
        return { d: H.quangDef(q, P.nhan, 0.45), b: luoi(40, w, 0.06) + luoi(200, w, 0.1, 2) + quang(q, 1130, 470, 520) + N(5, (i) => p(`M${1700 - i * 230} -20h90L${f(1790 - i * 230 - 760)} 920h-90Z`, P.nhan, `opacity="${f(0.07 - i * 0.008)}"`)) + c(1126, 494, 206, "none", `stroke="${S(P.chinh, 0.6)}" stroke-width="4" stroke-dasharray="14 12"`) + p(pts([A, D, E]), P.nhan, 'opacity=".3"') + p(pts([D, B, C, E]), S(P.chinh, 0.4), 'opacity=".22"') + l(L(A, B) + L(B, C) + L(C, A), w, 8) + l(L(m(D, E, -0.14), m(D, E, 1.14)), P.phu, 9) + l(L(A, [A[0], 700]), S(P.chinh, 0.6), 4, 'stroke-dasharray="12 12"') + p(`M${A[0]} 676h24v24`, "none", `stroke="${P.nhan}" stroke-width="5"`) + [A, B, C, D, E].map((z) => c(z[0], z[1], 12, P.nhan) + c(z[0], z[1], 5, P.toi)).join("") + ban(P, 760, T(P.toi, 0.15)) + N(100, (i) => l(`M${i * 16} 764v${i % 10 ? (i % 5 ? 12 : 20) : 30}`, P.nhan, i % 5 ? 2 : 3.5, 'opacity=".85"')) };
      },
      roi: [["comPa", 1330, 838, 1.5], ["lapPhuong", 890, 850, 0.95], ["hinhNon", 1060, 852, 0.95], ["hinhCau", 1500, 854, 0.9]], vat: ["eKe", "comPa", "thuocDo", "butChi", "thuocKe", "lapPhuong", "hinhNon", "hinhCau"], td: "bongDen"
    },
    "do-thi": {
      vien: [96, (P) => l("M0 30Q24 -8 48 30T96 30", P.nhan, 3) + l("M0 30H96", w, 1.4, 'opacity=".5"') + [24, 72].map((x, i) => c(x, i ? 45 : 11, 0, w)).join("") + c(24, 11, 3.4, w) + c(48, 30, 3.4, P.phu) + l("M70 14h12M76 8v12", w, 2.4), "bac", "toi"],
      giay: ["oli", (P) => N(8, (i) => r(1190 + i * 54, 860 - [40, 76, 58, 110, 92, 150, 128, 190][i], 36, 200, i % 2 ? P.chinh : P.toi, 4))],
      canh(P, h) {
        const q = H.id("q"), X = (x) => 1160 + x * 92, Y = (y) => 610 - y * 92;
        const dg2 = (fn, a, b) => { let s = ""; for (let i = 0; i <= 80; i++) { const x = a + ((b - a) * i) / 80; s += `${i ? "L" : "M"}${f(X(x))} ${f(Y(fn(x)))}`; } return s; };
        return { d: H.quangDef(q, S(P.chinh, 0.4), 0.55), b: quang(q, 1160, 440, 560) + l(N(24, (i) => `M${700 + i * 46 - 0} 60V780`) + N(17, (i) => `M660 ${58 + i * 46}H1620`), w, 1.4, 'opacity=".1"') + p(dg2((x) => 0.62 * x * x, -2.72, 2.72) + "Z", P.nhan, 'opacity=".1"') + l("M660 610H1590M1160 800V70", w, 5) + p("M1604 610L1576 598V622ZM1160 54L1148 82H1172Z", w) + l(dg2((x) => 0.62 * x * x, -2.8, 2.8), P.nhan, 11) + l(dg2((x) => 1.25 * Math.sin(x * 1.45) + 1.4, -5.2, 4.7), P.phu, 7, 'opacity=".95"') + l(dg2((x) => -0.55 * x + 2.6, -4.6, 4.6), S(P.them, 0.35), 5, 'stroke-dasharray="16 14"') + [[-2, 2.48], [0, 0], [2, 2.48]].map(([x, y]) => c(X(x), Y(y), 14, w) + c(X(x), Y(y), 7, P.toi)).join("") + l(`M${X(2)} ${Y(2.48)}V${Y(0)}M${X(2)} ${Y(2.48)}H${X(0)}`, w, 3, 'stroke-dasharray="9 9" opacity=".7"') + ban(P, 800, T(P.toi, 0.2)) };
      },
      roi: [["cot", 850, 846, 1.05], ["mayTinh", 1500, 860, 1], ["xucXac", 1330, 866, 0.85]], vat: ["doThi", "mayTinh", "xucXac", "cot", "tron", "banTinh", "sigma", "butChi"], td: "sao"
    },
    "song-anh-sang": {
      vien: [96, (P) => l("M0 25C16 -9 32 -9 48 25S80 59 96 25", P.nhan, 3.4) + l("M0 25H96", w, 1.4, 'opacity=".5"') + c(24, 3.5 + 2, 3.6, w) + c(72, 44.5, 3.6, w), "khong", "toi"],
      giay: ["cham", (P) => song(W, 810, 34, 260, "none", { net: P.chinh, nw: 7 }) + song(W, 850, 34, 260, "none", { net: P.toi, nw: 7, ph: 1 }) + song(W, 890, 34, 260, "none", { net: P.chinh, nw: 7, ph: 2 })],
      canh(P, h) {
        const q = H.id("q");
        return { d: H.quangDef(q, P.nhan, 0.5), b: sao(W, 500, 60, h) + N(12, (i) => c(960, 440, 46 + i * 64, "none", `stroke="${P.nhan}" stroke-width="5" opacity="${f(0.66 - i * 0.05)}"`) + c(1400, 440, 46 + i * 64, "none", `stroke="#fff" stroke-width="5" opacity="${f(0.5 - i * 0.038)}"`)) + quang(q, 960, 440, 130) + c(960, 440, 27, P.nhan) + c(960, 440, 12, w) + c(1400, 440, 27, w) + song(W, 752, 46, 330, mix(P.toi, P.chinh, 0.35), { day: 900, net: S(P.chinh, 0.4), nw: 6 }) + song(W, 812, 40, 330, T(P.toi, 0.15), { day: 900, ph: 1.6, net: P.nhan, nw: 8 }) };
      },
      roi: [["langKinh", 1190, 700, 1.5]], vat: ["langKinh", "amThoa", "loXo", "conLac", "laser", "guitar", "bongDen", "loa"], td: "bongDen"
    },
    "vu-tru": {
      vien: [96, (P) => c(24, 25, 9, P.nhan) + `<ellipse cx="24" cy="25" rx="19" ry="6" fill="none" stroke="#fff" stroke-width="2.400" transform="rotate(-20 24 25)"/>` + p(saoN(4, 9, 3, -90, 60, 18), w) + p(saoN(4, 7, 2.4, -90, 82, 32), P.nhan) + c(70, 38, 2, w), "khong", "toi"],
      giay: ["cham", (P) => c(1420, 960, 300, P.chinh) + `<ellipse cx="1420" cy="800" rx="470" ry="90" fill="none" stroke="${P.toi}" stroke-width="16" transform="rotate(-12 1420 800)"/>`],
      canh(P, h) {
        const q = H.id("q"), g = H.id("g");
        return { d: H.quangDef(q, P.phu, 0.55) + H.lin(g, [[0, S(P.phu, 0.35)], [1, T(P.phu, 0.35)]], 0, 0, 1, 1), b: sao(W, 860, 260, h, w, { k: 1.2 }) + quang(q, 1230, 330, 420) + N(3, (i) => e(1230, 330, 330 + i * 120, 110 + i * 44, "none", `stroke="#fff" stroke-width="2.500" opacity="${f(0.35 - i * 0.08)}" transform="rotate(-16 1230 330)"`)) + c(1230, 330, 172, `url(#${g})`) + p("M1064 286Q1230 330 1392 268Q1404 300 1402 330Q1240 396 1060 350Q1058 316 1064 286Z", S(P.phu, 0.45), 'opacity=".55"') + p("M1092 432Q1230 470 1366 434Q1340 470 1310 482Q1200 500 1120 468Z", T(P.phu, 0.2), 'opacity=".6"') + `<path d="M1072 388C940 450 900 500 940 512C1010 530 1300 430 1450 330C1560 256 1580 210 1530 204C1490 200 1436 218 1390 238" fill="none" stroke="${P.nhan}" stroke-width="20" stroke-linecap="round" opacity=".92"/>` + c(760, 250, 40, P.them) + c(748, 238, 12, S(P.them, 0.5)) + c(1540, 560, 28, P.nhan) + p("M-10 900V800Q300 742 720 772T1620 726V900Z", mix(P.toi, "#C9D2DC", 0.42)) + [[820, 812, 70], [1100, 800, 52], [1420, 812, 84], [560, 846, 46]].map(([x, y, k]) => e(x, y, k, k * 0.2, mix(P.toi, "#C9D2DC", 0.25)) + e(x, y + 4, k * 0.82, k * 0.14, mix(P.toi, "#C9D2DC", 0.33))).join("") + dat2(P, 872, mix(P.toi, "#C9D2DC", 0.18)) };
      },
      roi: [["tenLua", 940, 640, 1.35, 24], ["phiHanh", 1330, 836, 1.15]], vat: ["tenLua", "hanhTinh", "veTinh", "phiHanh", "kinhThienVan", "tao", "saoChoi", "conLac"], td: "sao"
    },
    "dien-tu": {
      vien: [90, (P) => l("M0 25H16L22 12L32 38L42 12L52 38L58 25H72", P.nhan, 3) + c(80, 25, 7, "none", `stroke="${w}" stroke-width="2.600"`) + l("M88 25H90M76 25h8", w, 2.4), "khong", "toi"],
      giay: ["cham", (P) => N(4, (i) => at(960 + i * 200, 905, 0.9, H.VAT.cotDien[2]({ toi: P.toi, nhan: P.toi })) + "") + l("M900 720Q1000 770 1100 720T1300 720T1500 720T1700 720", P.toi, 4)],
      canh(P, h) {
        const q = H.id("q");
        return { d: H.quangDef(q, P.nhan, 0.55), b: sao(W, 380, 100, h) + quang(q, 1240, 420, 520) + p(nui(W, 620, 120, h, { n: 8 }), mix(P.toi, P.troi[2], 0.45)) + H.thanhPho(P, h, 760, mix(P.toi, P.troi[2], 0.25), 1, 620, 0.62, 0.85) + [[760, 0.95], [1010, 1.15], [1560, 1.4]].map(([x, s], i) => dat("cotDien", { toi: S(P.toi, 0.25), nhan: P.nhan }, x, 782, s * 1.35)).join("") + l("M676 546Q840 640 906 502M870 546Q1010 640 1116 502M900 502Q1200 640 1424 442M1120 502Q1400 640 1696 442", S(P.toi, 0.4), 3) + p("M-10 900V776Q700 742 1620 780V900Z", mix(P.toi, P.chinh, 0.3)) + dat2(P, 856, T(P.toi, 0.2)) };
      },
      roi: [["bongDen", 1240, 720, 1.95], ["tuaBin", 940, 850, 1.1], ["tuaBin", 1470, 856, 1.3]], vat: ["bongDen", "pin", "namCham", "cuonDay", "congTac", "tuaBin", "set", "cotDien"], td: "bongDen"
    },
    "phong-tn": {
      vien: [70, (P) => l(dg(6, 14, -90, 20, 25), P.nhan, 2.8) + c(20, 25, 4.4, P.nhan) + l("M34 25H46", w, 2.2, 'opacity=".75"') + c(54, 25, 7, "none", `stroke="${w}" stroke-width="2.400"`) + l("M62 25H70M0 25H6", w, 2.2, 'opacity=".75"'), "hat", "toi"],
      giay: ["cham", (P) => N(9, (i) => l(dg(6, 62, -90, 1120 + (i % 5) * 108 + (Math.floor(i / 5) % 2) * 54, 800 + Math.floor(i / 5) * 94), P.chinh, 7))],
      canh(P, h) {
        const q = H.id("q"), g = rng(h);
        return { d: H.quangDef(q, P.them, 0.6), b: N(18, (i) => l(dg(6, 88, -90, 690 + (i % 6) * 153 + (Math.floor(i / 6) % 2) * 76, 150 + Math.floor(i / 6) * 132), w, 4, 'opacity=".09"')) + quang(q, 1230, 560, 470) + [[830, 210], [960, 300], [1500, 190], [1420, 300]].map(([x, y], i) => l(`M${x} ${y}L${x + 60} ${y + 34}`, w, 6, 'opacity=".4"') + c(x, y, 22, i % 2 ? P.phu : P.nhan, 'opacity=".85"') + c(x + 66, y + 38, 14, w, 'opacity=".75"')).join("") + p("M1150 190H1310V360L1452 706Q1470 762 1410 762H1050Q990 762 1008 706L1150 360Z", w, 'opacity=".13"') + p("M1092 502L1008 706Q990 762 1050 762H1410Q1470 762 1452 706L1368 502Q1290 536 1230 502T1092 502Z", P.them) + p("M1092 502Q1160 474 1230 502T1368 502Q1290 536 1230 502T1092 502Z", S(P.them, 0.45)) + l("M1150 190V360L1008 706Q990 762 1050 762H1410Q1470 762 1452 706L1310 360V190", w, 11) + l("M1130 186H1330", w, 24) + N(18, () => c(1080 + g() * 300, 560 + g() * 170, 6 + g() * 17, w, `opacity="${f(0.2 + g() * 0.4)}"`)) + N(9, () => c(1180 + g() * 100, 210 + g() * 260, 6 + g() * 12, P.them, 'opacity=".85"')) + l("M1090 610L1050 706", w, 10, 'opacity=".45"') + ban(P, 800, T(P.toi, 0.2)) };
      },
      roi: [["ongNghiem", 860, 846, 1.35], ["denCon", 1540, 852, 1.15]], vat: ["binhTamGiac", "ongNghiem", "coc", "nuoc", "benzen", "kinhBaoHo", "binhCau", "denCon"], td: "denCon"
    },
    "te-bao": {
      vien: [96, (P) => l("M0 13C24 13 24 37 48 37S72 13 96 13", P.phu, 3.8) + l("M0 37C24 37 24 13 48 13S72 37 96 37", w, 3.8, 'opacity=".9"') + l("M9 16V34M39 34V16M57 16V34M87 34V16", w, 2, 'opacity=".6"'), "khong", "toi"],
      giay: ["cham", (P) => c(1450, 850, 190, "none", `stroke="${P.chinh}" stroke-width="16"`) + c(1410, 860, 64, P.toi) + N(6, (i) => c(1450 + 130 * Math.cos(i * 1.05), 850 + 130 * Math.sin(i * 1.05), 22, P.chinh))],
      canh(P, h) {
        const q = H.id("q"), g = rng(h), X = 1190, Y = 470;
        const mang = Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * TAU, k = 330 + g() * 42; return [X + k * 1.12 * Math.cos(a), Y + k * Math.sin(a) * 0.96]; });
        return { d: H.quangDef(q, S(P.them, 0.2), 0.5), b: N(40, () => c(g() * W, g() * HH, 3 + g() * 9, w, `opacity="${f(0.06 + g() * 0.14)}"`)) + quang(q, X, Y, 520) + p(smooth(mang, true), S(P.them, 0.3), 'opacity=".32"') + l(smooth(mang, true), w, 13, 'opacity=".9"') + p(smooth(mang.map(([x, y]) => [X + (x - X) * 0.93, Y + (y - Y) * 0.93]), true), "none", `stroke="${S(P.them, 0.5)}" stroke-width="4" opacity=".7"`) + c(X - 80, Y + 6, 140, P.phu) + c(X - 80, Y + 6, 140, "none", 'stroke="#fff" stroke-width="9" opacity=".65"') + c(X - 108, Y - 14, 48, mix(P.phu, P.toi, 0.45)) + N(7, (i) => l(`M${X - 80 + 164 * Math.cos(-0.9 + i * 0.22)} ${f(Y + 6 + 164 * Math.sin(-0.9 + i * 0.22))}`, w, 1)) + N(4, (i) => `<path d="M${X + 92 + i * 26} ${Y - 92 + i * 8}Q${X + 136 + i * 28} ${Y} ${X + 96 + i * 26} ${Y + 96 - i * 8}" fill="none" stroke="${P.nhan}" stroke-width="13" stroke-linecap="round" opacity="${f(0.95 - i * 0.1)}"/>`) + [[-210, -190, 24], [30, -230, -14], [236, -170, 40], [260, 130, -30], [90, 236, 16], [-170, 214, -26], [-270, 40, 80]].map(([x, y, a], i) => `<g transform="translate(${X + x} ${Y + y}) rotate(${a})">${r(-50, -24, 100, 48, i % 3 === 2 ? "#6DBB5E" : P.nhan, 24)}${l("M-30 -8l12 17l12 -17l12 17l12 -17l10 14", T(i % 3 === 2 ? "#6DBB5E" : P.nhan, 0.4), 5)}</g>`).join("") + N(16, () => { const a = g() * TAU, k = 190 + g() * 110; return c(X + k * Math.cos(a), Y + k * 0.9 * Math.sin(a), 7, w, 'opacity=".7"'); }) + dat2(P, 852, T(P.toi, 0.2)) };
      },
      roi: [["adn", 780, 852, 1.75, 14], ["viKhuan", 1470, 862, 0.75]], vat: ["teBao", "adn", "tiThe", "lucLap", "hienVi", "viKhuan", "virus", "nst"], td: "teBao"
    },
    "cay-la": {
      vien: [76, (P) => l("M0 32Q20 20 38 28T76 26", S(P.nhan, 0.1), 2.8) + [[14, 24, -40], [34, 30, 150], [54, 24, -30], [70, 30, 160]].map(([x, y, q], i) => `<path d="M0 0Q8 -11 22 0Q8 11 0 0Z" transform="translate(${x} ${y}) rotate(${q})" fill="${i % 2 ? P.nhan : S(P.chinh, 0.5)}"/>`).join(""), "la", "toi"],
      giay: ["tron", (P) => N(9, (i) => at(1040 + i * 74, 905, 0.75 + (i % 3) * 0.22, p("M-7 0L-4 -90H4L7 0Z", P.toi) + c(-26, -110, 34, P.chinh) + c(26, -110, 34, P.chinh) + c(0, -146, 38, P.chinh)))],
      canh(P, h) {
        const q = H.id("q"), t = H.id("t"), g = rng(h), X = (m, k) => mix(P.toi, m, k);
        return { d: H.quangDef(q, "#FFF3B0", 0.7) + H.lin(t, [[0, "#FFF6C8", 0.34], [1, "#FFF6C8", 0]], 1, 0, 0, 1), b: quang(q, 1420, 130, 420) + p(nui(W, 560, 170, h, { n: 7 }), X(P.troi[2], 0.55)) + N(16, (i) => { const x = 620 + i * 66 + g() * 20, k = 0.9 + g() * 0.5; return at(x, 700, k, p("M-8 0L-5 -100H5L8 0Z", X(P.troi[1], 0.3)) + c(-34, -120, 44, X(P.chinh, 0.55)) + c(34, -122, 44, X(P.chinh, 0.5)) + c(0, -166, 48, X(P.chinh, 0.62))); }) + N(5, (i) => p(`M${1660 - i * 170} -20h70L${f(1730 - i * 170 - 620)} 780h-90Z`, `url(#${t})`)) + p("M-10 900V716Q600 676 1000 712T1620 700V900Z", X(P.chinh, 0.62)) + p("M720 900Q900 760 1180 776Q1400 790 1470 900Z", mix(P.them, P.toi, 0.2)) + N(8, (i) => l(`M${900 + (i * 83) % 420} ${800 + (i % 4) * 22}h${50 + (i % 3) * 20}`, S(P.them, 0.5), 4, 'opacity=".5"')) + dat2(P, 862, T(P.toi, 0.2)) + N(26, (i) => { const x = 620 + i * 40 + g() * 20, k = 30 + g() * 46; return l(`M${f(x)} 880Q${f(x - 6)} ${f(880 - k * 0.6)} ${f(x + (g() - 0.5) * 30)} ${f(880 - k)}`, X(P.chinh, 0.75), 5); }) };
      },
      roi: [["cay", 1430, 806, 2.1], ["nam", 1240, 866, 0.6], ["buom", 1080, 470, 0.75, -14], ["buom", 880, 610, 0.5, 18], ["hoaDo", 830, 872, 0.75]], vat: ["la", "cay", "hoaDo", "buom", "nam", "ong", "giotNuoc", "mam"], td: "mam"
    },
    "mach-so": {
      vien: [96, (P) => l("M0 15H28L40 26H62L74 15H96M0 38H18L27 31", P.nhan, 2.8) + r(34, 20, 13, 13, P.nhan) + c(76, 36, 5, "none", `stroke="${w}" stroke-width="2.600"`) + l("M58 37H70", w, 2.6), "bac", "toi"],
      giay: ["cham", (P) => N(9, (i) => l(`M${1600} ${620 + i * 34}H${1440 - (i % 4) * 46}l-34 ${i % 2 ? 26 : -26}H${1290 - (i % 3) * 60}`, i % 2 ? P.chinh : P.toi, 6) + c(1280 - (i % 3) * 60, 620 + i * 34 + (i % 2 ? 26 : -26), 10, i % 2 ? P.chinh : P.toi))],
      canh(P, h) {
        const q = H.id("q"), g = rng(h), X = 1190, Y = 430;
        return { d: H.quangDef(q, P.nhan, 0.5), b: luoi(50, w, 0.035) + quang(q, X, Y, 480) + N(36, (i) => { const a = (i / 36) * TAU, x = X + 178 * Math.cos(a), y = Y + 178 * Math.sin(a), L = 110 + g() * 230, dx = Math.cos(a) > 0 ? 1 : -1, x2 = x + dx * L * 0.42, y2 = y + Math.sin(a) * L, x3 = x2 + dx * (50 + g() * 150); return l(`M${f(x)} ${f(y)}L${f(x2)} ${f(y2)}H${f(x3)}`, g() > 0.5 ? P.nhan : S(P.chinh, 0.35), 5, 'opacity=".72"') + c(x3, y2, 10, P.nhan) + (g() > 0.6 ? c(x3, y2, 20, "none", `stroke="${P.nhan}" stroke-width="3" opacity=".5"`) : ""); }) + r(X - 170, Y - 170, 340, 340, P.toi, 40, `stroke="${P.nhan}" stroke-width="11"`) + r(X - 128, Y - 128, 256, 256, mix(P.toi, P.chinh, 0.45), 24) + l(`M${X - 46} ${Y - 58}l-58 58l58 58M${X + 46} ${Y - 58}l58 58l-58 58M${X + 24} ${Y - 86}l-48 172`, w, 23) + ban(P, 812, T(P.toi, 0.25)) + N(22, (i) => `<text x="${(i * 73) % 1580}" y="${856 + (i % 2) * 26}" font-family="monospace" font-size="24" fill="${P.nhan}" opacity=".4">${(i * 7) % 3 ? 1 : 0}${(i * 5) % 2}${i % 2}</text>`) };
      },
      roi: [["robot", 1470, 862, 1.15], ["laptop", 880, 846, 1.05]], vat: ["chip", "laptop", "robot", "cuaSoMa", "wifi", "khoa", "damMay", "chuot"], td: "chip"
    },
    xuong: {
      vien: [90, (P) => at(24, 40, 0.18, H.VAT["banhRang-tat"][2]().replace(/#B7BECB/g, P.nhan).replace(/#98A2B0/g, T(P.nhan, 0.35)).replace(/#E7EBF0/g, P.toi)) + r(48, 14, 34, 22, "none", 2, `stroke="${w}" stroke-width="2.400"`) + l("M48 25H82M65 14V36", w, 2.2), "vach", "toi"],
      giay: ["oli", (P) => at(1420, 950, 1.9, H.VAT["banhRang-tat"][2]().replace(/#B7BECB/g, P.chinh).replace(/#98A2B0/g, P.toi).replace(/#E7EBF0/g, w)) + at(1160, 940, 1.1, H.VAT["banhRang-tat"][2]().replace(/#B7BECB/g, P.toi).replace(/#98A2B0/g, P.chinh).replace(/#E7EBF0/g, w))],
      canh(P, h) {
        const q = H.id("q");
        return { d: H.quangDef(q, S(P.chinh, 0.4), 0.55), b: luoi(40, w, 0.05) + luoi(200, w, 0.09, 2) + quang(q, 1190, 430, 540) + `<g fill="none" stroke="#fff" stroke-width="4" opacity=".55"><path d="M860 700V360L1010 250L1160 360V700ZM860 360H1160M940 700V560H1040V700M900 420h70v70h-70zM1050 420h70v70h-70z"/><path d="M830 740H1190M830 726V754M1190 726V754" stroke-dasharray="none"/><path d="M1220 360V700M1206 360H1234M1206 700H1234"/></g>` + l("M1300 800V130M1360 800V130M1300 190L1360 250M1360 190L1300 250M1300 310L1360 370M1360 310L1300 370M1300 430L1360 490M1360 430L1300 490M1300 550L1360 610M1360 550L1300 610M1300 670L1360 730M1360 670L1300 730", P.nhan, 9) + l("M940 150H1590M940 110H1560M980 150L1020 110L1060 150L1100 110L1140 150L1180 110L1220 150L1260 110M1400 150L1440 110L1480 150L1520 110", P.nhan, 9) + p("M1290 150V60L1370 60V150Z", P.phu) + l("M1010 150V214", w, 5) + r(990, 212, 40, 20, P.phu, 4) + r(1500, 150, 80, 64, T(P.nhan, 0.35), 4) + ban(P, 800, T(P.toi, 0.2)) };
      },
      roi: [["banhRang", 1500, 760, 1.5], ["canhTay", 1140, 850, 1.35], ["muBaoHo", 900, 858, 0.95]], vat: ["banhRang", "coLe", "muBaoHo", "canhTay", "banVe", "khoan", "ocVit", "thuocCap"], td: "banhRang"
    },
    "khuong-nhac": {
      vien: [110, (P) => l(N(5, (i) => `M0 ${11 + i * 7}H110`), w, 1.3, 'opacity=".55"') + at(28, 43, 0.17, H.VAT.notDon[2]({ phu: P.nhan })) + at(74, 42, 0.17, H.VAT.notDoi[2]({ chinh: w })), "khong", "toi"],
      giay: ["tron", (P) => N(5, (i) => song(W, 800 + i * 22, 30, 1100, "none", { net: P.toi, nw: 4, ph: 0.6 })) + dat("notDoi", { chinh: P.chinh }, 1380, 868, 0.8) + dat("notDon", { phu: P.chinh }, 1180, 850, 0.7) + dat("notDon", { phu: P.toi }, 1510, 860, 0.7)],
      canh(P, h) {
        const q = H.id("q"), t = H.id("t"), Y = (x, i) => 470 + 96 * Math.sin((x - 620) / 230) - (x - 620) * 0.09 + (i - 2) * (30 + 14 * Math.sin((x - 620) / 300)), not = [[780, 3, 0], [930, 1, 1], [1085, 2.5, 0], [1240, 0.5, 1], [1390, 3, 0], [1510, 1, 0]];
        const dg3 = (i) => { let s = ""; for (let x = 560; x <= 1620; x += 20) s += `${x > 560 ? "L" : "M"}${x} ${f(Y(x, i))}`; return s; };
        return { d: H.quangDef(q, P.phu, 0.55) + H.lin(t, [[0, S(P.nhan, 0.4), 0.4], [1, S(P.nhan, 0.4), 0]]), b: sao(W, 500, 90, h) + quang(q, 1150, 480, 560) + [[820, -190], [1130, 0], [1440, 190]].map(([x, d]) => p(`M${x - 24} -10H${x + 24}L${x + 190 - d} 830H${x - 190 - d}Z`, `url(#${t})`)).join("") + N(5, (i) => l(dg3(i), w, 4, 'opacity=".85"')) + not.map(([x, i, k]) => { const y = Y(x, i); return k ? at(x, y + 24, 0.92, H.VAT.notDoi[2]({ chinh: P.nhan })) : at(x, y + 26, 0.92, H.VAT.notDon[2]({ phu: x % 4 ? P.nhan : P.phu })); }).join("") + p("M-10 900V806Q800 762 1620 806V900Z", mix(P.toi, P.phu, 0.35)) + l("M-10 836Q800 792 1620 836", P.nhan, 6, 'opacity=".8"') + dat2(P, 868, T(P.toi, 0.3)) };
      },
      roi: [["khoaSol", 690, 660, 1.35], ["micro", 1150, 864, 1.05], ["danBau", 910, 868, 0.95], ["guitar", 1450, 872, 1.05]], vat: ["notDon", "notDoi", "khoaSol", "danBau", "saoTruc", "trong", "micro", "guitar"], td: "notDon"
    },
    "net-co": {
      vien: [100, (P) => [P.nhan, P.phu, P.them, w].map((m, i) => p(`M${4 + i * 25} 36Q${8 + i * 25} 12 ${16 + i * 25} 14Q${27 + i * 25} 14 ${22 + i * 25} 36Q${13 + i * 25} 42 ${4 + i * 25} 36Z`, m, i === 3 ? 'opacity=".85"' : "")).join(""), "giot", "toi"],
      giay: ["vai", (P) => p("M1060 900Q1160 780 1300 820T1620 760V900Z", P.chinh) + p("M1240 900Q1360 830 1480 850T1620 830V900Z", P.toi)],
      canh(P, h) {
        const co = (d, m, k, a = 1) => l(d, m, k, `opacity="${a}"`) + l(d, S(m, 0.3), k * 0.16, `opacity="${a * 0.7}" stroke-dasharray="${k * 3} ${k * 1.4}" transform="translate(0 ${-k * 0.26})"`) + l(d, T(m, 0.18), k * 0.12, `opacity="${a * 0.6}" stroke-dasharray="${k * 4} ${k * 2}" transform="translate(0 ${k * 0.28})"`);
        return { d: "", b: co("M700 170Q1000 70 1660 150", mix(P.troi[1], w, 0.12), 110, 0.8) + co("M640 300Q1100 210 1660 290", P.phu, 96, 0.9) + co("M700 400Q1060 330 1660 392", P.nhan, 84) + c(1250, 330, 96, S(P.nhan, 0.5)) + co("M600 540Q820 410 1010 500T1320 470T1660 520", P.them, 130) + co("M560 660Q860 560 1130 630T1660 600", mix(P.them, P.chinh, 0.6), 130) + co("M520 780Q900 690 1230 750T1660 720", P.chinh, 140) + co("M-60 880Q500 800 1000 850T1660 850", P.toi, 140) + N(16, (i) => c(620 + ((i * 197) % 960), 90 + ((i * 131) % 560), 5 + (i % 4) * 4, [P.nhan, w, P.phu, P.them][i % 4], 'opacity=".85"')) };
      },
      roi: [["giaVe", 1320, 850, 1.75], ["bangMau", 1000, 862, 1.05], ["coVe", 1500, 858, 1.1]], vat: ["bangMau", "coVe", "giaVe", "tuypMau", "khungTranh", "tuong", "butChi", "loMuc"], td: "giotMau"
    },
    "san-van-dong": {
      vien: [80, (P) => p("M0 10H20L10 40H-10ZM40 10H60L50 40H30ZM80 10H100L90 40H70Z", P.nhan) + p("M20 10H40L30 40H10ZM60 10H80L70 40H50Z", w, 'opacity=".9"'), "khong", "chinh"],
      giay: ["tron", (P) => N(6, (i) => e(1500, 1010, 640 - i * 62, 250 - i * 30, "none", `stroke="${i % 2 ? P.toi : P.chinh}" stroke-width="16"`))],
      canh(P, h) {
        const q = H.id("q"), t = H.id("t"), g = rng(h);
        return { d: H.quangDef(q, "#FFF6D0", 0.7) + H.lin(t, [[0, "#FFF6D0", 0.4], [1, "#FFF6D0", 0]]), b: sao(W, 260, 50, h) + p("M560 560Q900 420 1620 440V640H560Z", mix(P.toi, P.troi[2], 0.35)) + N(150, () => { const x = 600 + g() * 1000, y = 480 + g() * 100; return c(x, y, 6, [P.nhan, P.phu, w, P.them][Math.floor(g() * 4)], 'opacity=".75"'); }) + r(560, 590, 1060, 22, P.phu) + N(9, (i) => r(580 + i * 118, 594, 84, 14, w, 3, 'opacity=".5"')) + [[720, 150], [1470, 120]].map(([x, y]) => r(x - 7, y, 14, 470, "#8D99A8") + p(`M${x - 60} ${y - 60}H${x + 60}V${y + 8}H${x - 60}Z`, T(P.toi, 0.1)) + N(8, (i) => c(x - 42 + (i % 4) * 28, y - 42 + Math.floor(i / 4) * 30, 11, "#FFF6D0")) + quang(q, x, y - 26, 200) + p(`M${x - 60} ${y}H${x + 60}L${x + 260} 640H${x - 260}Z`, `url(#${t})`, 'opacity=".5"')).join("") + p("M-10 900V612H1620V900Z", "#3E8B4A") + N(6, (i) => p(`M${560 + i * 190} 612h95L${f(600 + i * 250 - 260)} 900h-150Z`, "#4A9A55", 'opacity=".7"')) + p("M-10 900V806Q640 640 1620 660V760Q800 740 420 900Z", P.phu) + N(4, (i) => l(`M${60 + i * 92} 906Q${700 + i * 40} ${664 + i * 20} 1620 ${676 + i * 22}`, w, 5, 'opacity=".9"')) };
      },
      roi: [["bongDa", 940, 862, 1], ["cup", 1240, 836, 1.35], ["vot", 1460, 852, 1.05]], vat: ["bongDa", "bongRo", "vot", "giay", "dongHoBam", "cup", "ta", "huyChuong"], td: "huyChuong"
    },
    "thao-truong": {
      vien: [84, (P) => p(saoN(5, 13, 5.2, -90, 42, 25), P.nhan) + p("M0 38L14 24L28 38ZM56 38L70 24L84 38Z", S(P.chinh, 0.25)) + p("M0 26L14 12L28 26ZM56 26L70 12L84 26Z", S(P.chinh, 0.45), 'opacity=".7"'), "rang", "toi"],
      giay: ["dong", (P) => ""],
      canh(P, h) {
        const q = H.id("q");
        return { d: H.quangDef(q, "#FFE6A8", 0.75), b: sao(900, 220, 30, h) + quang(q, 1330, 330, 440) + c(1330, 340, 84, S(P.nhan, 0.55)) + may(780, 230, 0.9, w, 0.25, 5) + may(1080, 160, 0.7, w, 0.2, 8) + p(nui(W, 540, 190, h, { n: 7 }), mix(P.toi, P.troi[2], 0.52)) + p(nui(W, 610, 130, h + 5, { n: 9 }), mix(P.toi, P.troi[2], 0.3)) + p("M-10 900V672Q700 620 1620 664V900Z", mix(P.chinh, P.dat, 0.3)) + p("M-10 900V740Q700 700 1620 730V900Z", mix(P.chinh, P.toi, 0.15)) + N(6, (i) => at(690 + i * 64, 764, 0.62, H.nguoi(P, { c: S(P.linh || P.chinh, 0.12), ao: S(P.linh || P.chinh, 0.34), non: S(P.linh || P.chinh, 0.2), muc: 1, da: P.da, buoc: 1 }))) + dat2(P, 852, T(P.toi, 0.15)) };
      },
      roi: [["coVN", 1170, 700, 1.7], ["leu", 1440, 800, 1.35], ["baLo", 1290, 852, 0.85], ["bia", 880, 850, 0.8]], vat: ["muCoi", "ongNhom", "bia", "baLo", "laBan", "leu", "coVN", "banDoGiay"], td: "sao"
    }
  });
})();
