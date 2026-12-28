/* Các bộ hoạ tiết nhóm xã hội: Lịch sử, Địa lí, Ngữ văn, Tiếng Anh, GDCD, KT&PL, trải nghiệm, địa phương.
   Mỗi bộ: vien (dải viền: [rộng ô, vẽ ô, kiểu tua, màu nền]), giay (nền sáng: [kiểu giấy, bóng mờ]), dem (nền tối), canh (cảnh bìa 1600×900),
   roi (vật đặt riêng trên bìa: [tên, x, y, tỉ lệ]), vat (6–8 vật rời), td (vật báo tiến độ). */
(function () {
  const H = window.L360.HT;
  const { P1: p, L1: l, C1: c, E1: e, R1: r, N, f, sang: S, toi: T, mix, at, xoay, lua, rng, nui, nuiDa, may, mayBong, sao, song, quang, tia, dat, saoN, smooth, pts, TAU } = H;
  const W = 1600, HH = 900, w = "#FFFFFF";
  const dat2 = (P, y, m, k = 0) => p(`M-10 ${HH}V${y + 30}Q${420 + k} ${y} 820 ${y + 10}T1620 ${y - 8}V${HH}Z`, m);
  // Dòng đuốc uốn theo sườn núi
  const dongDuoc = (q, duong, n, s0, s1, sd = 7) => { const g = rng(sd); return N(n, (i) => { const t = i / (n - 1), [x, y] = duong(t), s = s0 + (s1 - s0) * t; return quang(q, x, y, 26 * s + 5); }) + N(n, (i) => { const t = i / (n - 1), [x, y] = duong(t), s = s0 + (s1 - s0) * t; return c(x, y, 3.6 * s + 1.1, g() > 0.4 ? "#FFE9A8" : "#FFC24D"); }); };
  const phanChieu = (x, y, k, m) => N(9, (i) => r(x - k * (1 - i * 0.07) + ((i * 37) % 23) - 11, y + i * 21, 2 * k * (1 - i * 0.07) - ((i * 53) % 40), 7, m, 3.5, `opacity="${f(0.5 - i * 0.045)}"`));
  Object.assign(H.bo, {
    "ai-cap": {
      vien: [64, (P) => p("M8 38L27 10L46 38Z", P.nhan) + p("M27 10L46 38H32Z", mix(P.nhan, P.phu, 0.6)) + c(56, 26, 5.5, "none", `stroke="${P.nhan}" stroke-width="2.600"`), "hat", "toi"],
      giay: ["do", (P) => at(1420, 900, 1.5, H.kim(150, 160, { sang: P.chinh, toi: P.toi, n: 9 })) + at(1130, 900, 1, H.kim(120, 120, { sang: P.chinh, toi: P.toi, n: 8 })) + p("M0 900V850Q500 810 1000 850T1600 840V900Z", P.toi)],
      canh(P, h) {
        const q = H.id("q"), ct = H.id("c"), tn = H.id("t");
        return { d: H.quangDef(q, "#FFD975", 0.95) + H.lin(ct, [[0, S(P.dat, 0.25)], [1, T(P.dat, 0.18)]]) + H.lin(tn, [[0, "#FFF3C4", 0.42], [1, "#FFF3C4", 0]], 1, 0, 0, 1), b: sao(1000, 300, 60, h) + quang(q, 1405, 210, 330) + c(1405, 210, 66, "#FFF3C4") + may(820, 170, 1, w, 0.18, 6) + may(180, 560, 0.8, w, 0.12, 9) + at(730, 650, 1, H.kim(120, 128, { sang: mix(P.dat, w, 0.15), toi: mix(P.dat, P.toi, 0.3), n: 8 })) + at(900, 656, 0.8, H.kim(110, 112, { sang: mix(P.dat, w, 0.15), toi: mix(P.dat, P.toi, 0.3), n: 7 })) + p(nui(W, 668, 46, h, { n: 7 }), mix(P.dat, w, 0.12)) + p("M-10 900V690Q400 664 820 686T1620 672V900Z", `url(#${ct})`) + p("M922 712L560 742L1330 722Z", "#7A4A2A", 'opacity=".3"') + at(1190, 716, 1.05, H.kim(268, 372, { sang: S(P.dat, 0.12), toi: mix(P.dat, "#8A4A20", 0.55), n: 17 })) + N(6, (i) => p(`M${1900 - i * 230} -20h74L${f(1974 - i * 230 - 1100)} 760h-74Z`, `url(#${tn})`, `opacity="${f(0.5 - i * 0.05)}"`)) + dat("coDau", P, 1486, 756, 1.25) + dat("coDau", P, 1562, 786, 0.95) + p("M-10 900V812Q360 780 760 808T1620 790V900Z", T(P.dat, 0.2), 'opacity=".8"') + p("M-10 900V858Q460 828 900 852T1620 842V900Z", P.toi) };
      },
      roi: [["nhanSu", 800, 800, 1.35], ["lacDa", 560, 806, 0.8]], vat: ["kim", "nhanSu", "coDau", "lacDa", "thuyenNile", "matHorus", "binhGom", "papyrus"], td: "denDau"
    },
    "khoi-nghia": {
      vien: [100, (P) => N(16, (i) => `<path d="M-1.500 -12.500L0 -17L1.500 -12.500Z" transform="translate(50 25) rotate(${i * 22.5})" fill="${P.nhan}"/>`) + c(50, 25, 9.5, P.nhan) + c(50, 25, 4.4, P.co) + [-1, 1].map((k) => `<g transform="translate(${50 + k * 30} 36) scale(${k * 0.24} .24)">${lua({ lua1: P.nhan, lua2: S(P.nhan, 0.4), lua3: P.co })}</g>`).join("") + p("M0 17l5 8l-5 8l-5 -8zM100 17l5 8l-5 8l-5 -8z", P.nhan), "lua", "co"],
      giay: ["do", (P) => p(nui(W, 800, 110, 41, { n: 12, day: 1000 }), P.toi) + p(nui(W, 850, 80, 57, { n: 9, day: 1000 }), P.toi)],
      canh(P, h) {
        const q = H.id("q"), m = H.id("m"), d = H.id("d"), X = 1160;
        return { d: H.quangDef(q, "#FFC45A", 0.75) + H.quangDef(m, "#FFB45A", 0.95) + H.lin(d, [[0, "#FFE7A6"], [0.55, "#FFB547"], [1, "#EF6A32"]]), b: sao(1000, 430, 120, h) + quang(m, X, 560, 520) + c(X, 500, 236, `url(#${d})`) + may(1300, 210, 0.95, "#F6B65A", 0.24, 5) + may(790, 380, 0.8, P.troi[2], 0.3, 9) + may(60, 470, 0.7, P.troi[1], 0.3, 12) + p(nui(W, 610, 120, h + 3, { n: 10 }), mix(P.toi, P.troi[2], 0.5)) + at(1100, 614, 0.6, H.thanh(P, { tuong: mix(P.toi, P.troi[2], 0.3), sang: "#FFC65C", mai: mix(P.toi, P.troi[2], 0.18) })) + p(nui(W, 662, 110, h + 9, { n: 11 }), mix(P.toi, P.troi[1], 0.5)) + p(nui(W, 726, 120, h + 14, { n: 8 }), mix(P.toi, P.troi[1], 0.22)) + dongDuoc(q, (t) => [90 + 930 * t + 60 * Math.sin(t * 9), 800 - 178 * Math.pow(t, 0.86) + 22 * Math.sin(t * 12)], 70, 1, 0.22) + p(nui(W, 812, 74, h + 20, { n: 6, k: 0.2 }), S(P.toi, 0.05)) + dat2(P, 836, T(P.toi, 0.35)) };
      },
      roi: [["doanQuan", 700, 872, 1], ["voi", 1230, 858, 1.45], ["coHoi", 1400, 690, 1.1]], vat: ["voi", "coHoi", "linh", "trong", "thanh", "thuyenChien", "giaoKhien", "cuon"], td: "duoc"
    },
    "trieu-dinh": {
      vien: [80, (P) => l("M4 34Q12 16 26 20Q38 26 30 34Q20 38 20 28M30 34H50", P.nhan, 3) + l("M44 20Q58 10 66 20Q72 32 60 34M50 34H78", P.nhan, 3) + c(74, 16, 3, P.nhan), "canhsen", "chinh"],
      giay: ["do", (P) => H.mai(1290, 850, 520, 80, P.chinh) + r(1100, 850, 380, 60, P.chinh) + H.mai(1290, 770, 330, 60, P.chinh) + p(nui(W, 860, 60, 11, { n: 8, day: 1000 }), P.toi, 'opacity=".7"')],
      canh(P, h) {
        const q = H.id("q");
        return { d: H.quangDef(q, "#FFD98A", 0.8), b: sao(1100, 380, 80, h) + quang(q, 1150, 420, 470) + c(1150, 380, 170, S(P.troi[3] || P.troi[2], 0.35), 'opacity=".9"') + may(1290, 250, 1, w, 0.25, 5) + may(740, 330, 0.8, w, 0.16, 8) + p(nui(W, 560, 170, h, { n: 8 }), mix(P.toi, P.troi[2], 0.62)) + p(nui(W, 640, 120, h + 5, { n: 9 }), mix(P.toi, P.troi[2], 0.36)) + dat("thap", P, 1500, 716, 1.5) + at(1140, 720, 2.35, H.VAT.cungDien[2](P)) + r(760, 716, 850, 26, "#C9B68E") + r(730, 740, 890, 28, "#B7A277") + N(9, (i) => r(760 + i * 96, 700, 12, 44, "#E2D3B0", 3)) + p("M1060 716H1220L1250 770H1030Z", "#E9DDC2") + l("M1056 730H1226M1048 744H1234M1040 757H1242", "#B7A277", 4) + p("M-10 900V768H1620V900Z", mix(P.toi, P.them, 0.3)) + N(16, (i) => l(`M${40 + ((i * 173) % 1500)} ${792 + (i % 5) * 20}h${50 + ((i * 37) % 70)}`, S(P.them, 0.4), 3, 'opacity=".4"')) + p(nui(760, 760, 60, h + 9, { n: 5, day: 900 }), P.toi) + dat2(P, 872, T(P.toi, 0.25)) };
      },
      roi: [["sen", 860, 862, 0.95], ["sen", 985, 880, 0.7], ["sen", 1420, 874, 0.85]], vat: ["cungDien", "chuaMotCot", "thap", "chuong", "an", "cuon", "sen", "trong"], td: "denLong"
    },
    "khang-chien": {
      vien: [90, (P) => p(saoN(5, 13, 5.2, -90, 45, 25), P.nhan) + l("M4 34L16 16M12 34L24 16M66 34L78 16M74 34L86 16", S(P.nhan, 0.2), 3.4), "rang", "co"],
      giay: ["do", (P) => p(nuiDa(W, 840, 130, 12, 9), P.toi) + p(nui(W, 870, 60, 5, { n: 7, day: 1000 }), P.toi)],
      canh(P, h) {
        const q = H.id("q");
        return { d: H.quangDef(q, "#FFC76A", 0.8), b: sao(1000, 330, 90, h) + quang(q, 1210, 520, 560) + c(1290, 500, 120, S(P.nhan, 0.45), 'opacity=".95"') + tia(1290, 500, 900, 14, S(P.nhan, 0.3), 0.1, 6) + may(760, 300, 0.9, w, 0.16, 5) + p(nuiDa(W, 640, 230, h, 6), mix(P.toi, P.troi[2], 0.55)) + p(nuiDa(W, 700, 190, h + 4, 7), mix(P.toi, P.troi[2], 0.34)) + p("M620 900Q860 640 1090 520Q1160 484 1240 494Q1420 520 1620 700V900Z", mix(P.toi, P.linh || P.phu, 0.3)) + p("M760 900Q1000 700 1240 640T1620 760V900Z", mix(P.toi, P.linh || P.phu, 0.14)) + N(7, (i) => at(880 + i * 52, 672 - i * 24, 0.4, H.nguoi(P, { c: P.toi, ao: P.linh || "#5E7147", non: P.linh || "#5E7147", muc: 1, da: P.da, buoc: i % 2 }))) + p(nui(W, 836, 90, h + 11, { n: 6 }), mix(P.toi, "#000000", 0.2)) + dat2(P, 868, T(P.toi, 0.45)) + dat("truc", { la1: mix(P.toi, "#3E6B4A", 0.5) }, 1530, 900, 1.6) };
      },
      roi: [["coVN", 1216, 512, 1.18], ["xeDap", 800, 850, 1.05]], vat: ["coVN", "muCoi", "xeDap", "loa", "baLo", "boCau", "cuon", "ongNhom"], td: "denBao"
    },
    "dong-son": {
      vien: [48, (P) => p("M0 36L12 14L24 36Z", P.nhan) + p("M24 36L36 14L48 36Z", "none", `stroke="${P.nhan}" stroke-width="2.600"`) + c(36, 29, 3, P.nhan) + l("M0 41H48M0 9H48", P.nhan, 1.6), "rang", "toi"],
      giay: ["do", (P) => trongTron(P, 1440, 800, 330, P.chinh)],
      canh(P, h) {
        const q = H.id("q");
        return { d: H.quangDef(q, S(P.nhan, 0.2), 0.8), b: sao(1200, 330, 60, h) + quang(q, 1170, 400, 560) + trongTron(P, 1170, 400, 290, P.nhan, 0.95) + p(nui(W, 640, 130, h, { n: 9 }), mix(P.toi, P.troi[2], 0.5)) + p(nui(W, 700, 90, h + 6, { n: 8 }), mix(P.toi, P.troi[2], 0.28)) + p("M-10 900V738H1620V900Z", mix(P.toi, P.nuoc || P.them, 0.45)) + song(W, 760, 5, 160, "none", { net: S(P.them, 0.35), nw: 3, nop: 0.4 }) + song(W, 800, 6, 200, "none", { net: S(P.them, 0.35), nw: 3, nop: 0.35, ph: 1 }) + dat("nhaSan", P, 1390, 760, 1.35) + dat("nhaSan", P, 1550, 772, 1) + p("M1180 900Q1300 742 1620 760V900Z", mix(P.toi, "#3E6B4A", 0.25)) + dat("nhaSan", P, 1400, 790, 1.25) + dat2(P, 876, T(P.toi, 0.3)) };
      },
      roi: [["chimLac", 860, 300, 0.95], ["chimLac", 700, 420, 0.6], ["thuyenLac", 930, 838, 1.35]], vat: ["trongDong", "chimLac", "thuyenLac", "nhaSan", "riu", "thapDong", "bongLua", "trau"], td: "luaTrai"
    },
    "the-gioi": {
      vien: [90, (P) => c(26, 25, 13, "none", `stroke="${P.nhan}" stroke-width="2.600"`) + l("M13 25H39M26 12V38M17 16Q26 22 35 16M17 34Q26 28 35 34", P.nhan, 2) + at(66, 36, 0.13, H.VAT["banhRang-tat"][2](P).replace(/#B7BECB/g, w).replace(/#98A2B0/g, P.nhan)), "tron", "toi"],
      giay: ["cham", (P) => c(1400, 960, 330, P.chinh) + N(5, (i) => e(1400, 960, 330 - i * 74, 330, "none", `stroke="#fff" stroke-width="4"`)) + l("M1070 960H1600M1090 850H1600M1150 740H1600", w, 4)],
      canh(P, h) {
        const q = H.id("q"), g = rng(h);
        return { d: H.quangDef(q, S(P.nhan, 0.25), 0.75), b: sao(W, 420, 110, h) + quang(q, 1180, 640, 620) + N(3, (i) => e(1180, 660, 420 + i * 90, 150 + i * 34, "none", `stroke="${P.nhan}" stroke-width="2.500" opacity="${0.5 - i * 0.12}" transform="rotate(-14 1180 660)"`)) + at(1180, 620, 1, N(11, (i) => { const a = -62 + i * 12.4, hh = 60 + g() * 130, ww = 40 + g() * 20; return `<g transform="rotate(${f(a)} 0 420)">${r(-ww / 2, -hh, ww, hh + 30, i % 3 ? mix(P.toi, P.chinh, 0.45) : mix(P.toi, P.phu, 0.5), 3)}${N(Math.floor(hh / 24), (k) => r(-ww / 2 + 7, -hh + 10 + k * 22, 8, 11, P.nhan, 1, 'opacity=".85"') + r(ww / 2 - 15, -hh + 10 + k * 22, 8, 11, P.nhan, 1, 'opacity=".6"'))}</g>`; })) + c(1180, 1040, 424, mix(P.them, P.toi, 0.25)) + p("M860 820Q960 700 1080 712Q1120 760 1040 800Q1010 860 900 880ZM1180 760Q1300 690 1400 780Q1420 860 1330 900H1210Q1150 830 1180 760Z", mix(P.la1 || "#4E9A6B", P.toi, 0.2)) + c(1180, 1040, 424, "none", `stroke="${S(P.them, 0.5)}" stroke-width="5" opacity=".6"`) };
      },
      roi: [["mayBay", 860, 330, 0.95], ["tauHoi", 1010, 650, 0.62]], vat: ["diaCau", "banhRang", "tauHoi", "nhaMay", "mayBay", "nhaCaoTang", "boCau", "kinhThienVan"], td: "bongDen"
    },
    "bien-dao": {
      vien: [80, (P) => l("M0 34Q10 14 24 18Q38 24 28 34Q20 36 20 28M28 34Q48 38 80 34", P.nhan, 3) + l("M50 16q8 -7 14 0q7 -7 14 0", w, 2.6), "song", "toi"],
      giay: ["tron", (P) => song(W, 800, 16, 320, P.chinh, { day: 900, op: 0.6 }) + song(W, 838, 14, 260, P.toi, { day: 900, ph: 1.4, op: 0.8 })],
      canh(P, h) {
        const q = H.id("q");
        return { d: H.quangDef(q, "#FFE09A", 0.85), b: sao(900, 280, 60, h) + quang(q, 1060, 560, 520) + c(1060, 545, 104, S(P.nhan, 0.45)) + may(1240, 200, 1, w, 0.3, 5) + may(660, 320, 0.8, w, 0.2, 9) + p("M-10 900V600H1620V900Z", mix(P.them, P.toi, 0.25)) + phanChieu(1060, 612, 96, S(P.nhan, 0.45)) + N(14, (i) => l(`M${(i * 211) % 1500} ${624 + ((i * 29) % 150)}h${50 + ((i * 41) % 90)}`, S(P.them, 0.55), 4, 'opacity=".45"')) + p("M1290 640Q1330 560 1420 556Q1520 560 1620 610V720H1260Z", mix(P.toi, "#3E6B4A", 0.45)) + p("M1260 660Q1400 620 1620 650V740H1230Z", mix(P.dat || "#D9B27A", P.toi, 0.15)) + dat("haiDang", P, 1440, 590, 1.35) + dat("coDau", P, 1552, 640, 0.75) + song(W, 720, 13, 300, mix(P.them, P.toi, 0.35), { day: 900 }) + song(W, 780, 15, 360, mix(P.them, P.toi, 0.55), { day: 900, ph: 1.7 }) + song(W, 846, 14, 420, P.toi, { day: 900, ph: 0.6 }) + dat("haiAu", P, 760, 230, 0.7) + dat("haiAu", P, 880, 290, 0.5) };
      },
      roi: [["tauCa", 1010, 772, 1.35], ["tauCa", 700, 800, 0.7]], vat: ["haiDang", "tauCa", "ca", "sanHo", "moNeo", "gianKhoan", "coVN", "haiAu"], td: "haiDang"
    },
    "ruong-dong": {
      vien: [64, (P) => l("M10 40Q22 22 46 12", P.nhan, 2.8) + N(4, (i) => `<ellipse cx="${20 + i * 7}" cy="${24 - i * 3.6}" rx="6.500" ry="3" transform="rotate(-62 ${20 + i * 7} ${24 - i * 3.6})" fill="${P.nhan}"/><ellipse cx="${25 + i * 7}" cy="${30 - i * 3.6}" rx="6.500" ry="3" transform="rotate(12 ${25 + i * 7} ${30 - i * 3.6})" fill="${P.nhan}"/>`), "la", "toi"],
      giay: ["tron", (P) => N(4, (i) => p(`M-10 900V${830 + i * 16}Q400 ${800 + i * 22} 800 ${826 + i * 14}T1610 ${790 + i * 24}V900Z`, i % 2 ? P.chinh : P.toi, `opacity="${0.35 + i * 0.12}"`))],
      canh(P, h) {
        const q = H.id("q");
        return { d: H.quangDef(q, "#FFF0B0", 0.8), b: quang(q, 1290, 260, 380) + c(1290, 260, 78, "#FFF6C8") + may(820, 170, 0.9, w, 0.35, 5) + may(1380, 170, 0.7, w, 0.35, 8) + p(nui(W, 500, 190, h, { n: 7 }), mix(P.toi, P.troi[2], 0.55)) + p(nui(W, 540, 120, h + 7, { n: 9 }), mix(P.toi, P.troi[2], 0.32)) + N(9, (i) => { const y = 480 + i * 50, m = i % 2 ? mix(P.dat, "#F6CB45", 0.2 + i * 0.05) : mix(P.dat, P.toi, 0.12 + i * 0.05), d = `${y + 68}Q${280 + i * 40} ${y + 92} ${660 + i * 24} ${y + 28}T${1280 - i * 16} ${y - 16}T1620 ${y - 44}`; return p(`M-10 900V${d}V900Z`, m) + l(`M-10 ${d}`, "#FFF3B8", 3, 'opacity=".6"'); }) + dat("nhaSan", P, 1470, 540, 0.62) };
      },
      roi: [["trau", 1040, 700, 0.95], ["nongDan", 1260, 730, 1], ["nongDan", 1370, 760, 1.15]], vat: ["trau", "nongDan", "nonLa", "cayChe", "mayGat", "nhaSan", "matTroi", "giotNuoc"], td: "bongLua"
    },
    "ban-do": {
      vien: [84, (P) => c(24, 25, 12, "none", `stroke="${P.nhan}" stroke-width="2.600"`) + p("M24 13L28 25H20ZM24 37L28 25H20Z", P.nhan) + l("M44 34Q52 14 62 24T82 18", w, 2.6, 'stroke-dasharray="2 6" opacity=".9"') + c(82, 18, 3.4, P.nhan), "vach", "toi"],
      giay: ["dong", (P) => ""],
      canh(P, h) {
        const q = H.id("q"), lop = (y, a, sd, m) => { const d = nui(W, y, a, sd, { n: 7 }); return p(d, m) + N(5, (i) => at(0, 26 + i * 24, 1, l(d.replace(/L\d+ 2000.*$/, ""), S(m, 0.35), 2.4, `opacity="${f(0.6 - i * 0.1)}"`))); };
        return { d: H.quangDef(q, "#FFE9B0", 0.7), b: sao(900, 260, 50, h) + quang(q, 1180, 330, 480) + c(1180, 330, 96, S(P.nhan, 0.5)) + may(720, 240, 0.9, w, 0.2, 5) + may(1330, 200, 0.9, w, 0.25, 9) + lop(560, 220, h, mix(P.toi, P.troi[2], 0.58)) + lop(660, 170, h + 5, mix(P.toi, P.troi[2], 0.36)) + lop(750, 130, h + 9, mix(P.toi, P.chinh, 0.45)) + l("M700 790Q820 700 930 740T1130 640T1330 590", w, 5, 'stroke-dasharray="3 17"') + dat2(P, 836, P.toi) };
      },
      roi: [["ghim", 1336, 592, 0.95], ["laBan", 1450, 880, 1.45], ["nuiCao", 960, 842, 0.8]], vat: ["laBan", "diaCau", "nuiCao", "kinhLup", "veTinh", "chongChong", "banDoGiay", "matTroi"], td: "ghim"
    },
    "thuy-mac": {
      vien: [76, (P) => l("M6 36H34A11 11 0 1 0 23 25A6 6 0 1 0 29 31M34 36H70", P.nhan, 3) + l("M46 24H70M54 16H66", w, 2.4, 'opacity=".75"'), "khong", "toi"],
      giay: ["do", (P) => p(nui(W, 800, 180, 31, { n: 7, day: 1000, k: 0.2 }), P.toi, 'opacity=".55"') + p(nui(W, 850, 90, 45, { n: 6, day: 1000, k: 0.2 }), P.toi)],
      canh(P, h) {
        const s = P.sang;
        const m1 = s ? mix(P.toi, w, 0.72) : mix(P.toi, P.troi[2], 0.55), m2 = s ? mix(P.toi, w, 0.56) : mix(P.toi, P.troi[2], 0.32);
        return { d: "", b: (s ? "" : sao(W, 420, 70, h)) + c(1265, 262, 108, s ? P.nhan : S(P.nhan, 0.55), 'opacity=".92"') + p(nui(W, 520, 300, h, { n: 7, k: 0.2 }), m1) + p(nui(W, 610, 240, h + 9, { n: 6, k: 0.2 }), m2) + may(860, 500, 1.6, w, s ? 0.75 : 0.18, 4) + may(1130, 600, 1.4, w, s ? 0.6 : 0.14, 9) + p("M-10 900V704Q800 676 1620 704V900Z", s ? mix(P.toi, w, 0.8) : mix(P.toi, P.them, 0.3)) + N(7, (i) => l(`M${760 + i * 120} ${742 + (i % 3) * 38}h${100 + i * 8}`, s ? mix(P.toi, w, 0.45) : S(P.them, 0.4), 4, 'opacity=".7"')) + N(3, (i) => l(`M${1496 + i * 40} 910C${1484 + i * 36} 660 ${1512 + i * 32} 420 ${1460 + i * 52} 130`, mix(P.toi, "#5E8C6A", 0.5), 14 - i * 2) + N(6, (j) => p(`M${1484 + i * 38} ${210 + j * 108 + i * 36}q-68 -8 -104 40q60 4 104 -40zM${1484 + i * 38} ${230 + j * 108 + i * 36}q-46 34 -52 84q46 -26 52 -84z`, mix(P.toi, "#5E8C6A", 0.6)))) };
      },
      roi: [["thuyenNan", 1090, 810, 1.25]], vat: ["thuyenNan", "trang", "truc", "hac", "quat", "butLong", "nghien", "anSon"], td: "hoaDang"
    },
    "san-dinh": {
      vien: [72, (P) => p("M4 38Q14 34 20 24Q24 14 36 14Q48 14 52 24Q58 34 68 38Z", P.nhan) + r(12, 38, 48, 4, P.nhan) + c(36, 27, 5, P.chinh), "tua", "chinh"],
      giay: ["do", (P) => H.mai(1330, 850, 420, 76, P.chinh) + r(1180, 850, 300, 60, P.chinh) + c(1120, 760, 70, P.toi) + c(1050, 800, 80, P.toi) + r(1080, 790, 30, 120, P.toi)],
      canh(P, h) {
        const q = H.id("q");
        return { d: H.quangDef(q, "#FFEBB0", 0.7), b: sao(W, 430, 110, h) + quang(q, 1060, 270, 380) + c(1060, 270, 112, "#FFF1C6") + may(1230, 240, 0.9, w, 0.2, 5) + p(nui(W, 620, 110, h, { n: 9 }), mix(P.toi, P.troi[2], 0.45)) + p(nui(W, 690, 70, h + 4, { n: 11 }), mix(P.toi, P.troi[2], 0.24)) + N(5, (i) => p(`M${860 + i * 34} 740l22 -70l22 70z`, mix(P.toi, P.dat, 0.5))) + p("M-10 900V732Q800 704 1620 732V900Z", mix(P.toi, P.dat, 0.32)) + e(800, 836, 330, 46, mix(P.toi, P.them, 0.5)) + N(6, (i) => l(`M${600 + i * 66} ${822 + (i % 3) * 14}h44`, S(P.them, 0.5), 3, 'opacity=".5"')) + dat2(P, 884, T(P.toi, 0.3)) };
      },
      roi: [["cayDa", 1430, 800, 1.75], ["congLang", 1120, 790, 1.35], ["dieu", 800, 330, 0.8], ["sen", 760, 862, 0.6]], vat: ["congLang", "cayDa", "dieu", "nonQuaiThao", "matNa", "trongCom", "danBau", "coTrang"], td: "denSao"
    },
    "trang-sach": {
      vien: [84, (P) => p("M8 18Q22 10 36 18V36Q22 28 8 36ZM36 18Q50 10 64 18V36Q50 28 36 36Z", "none", `stroke="${P.nhan}" stroke-width="2.800" stroke-linejoin="round"`) + c(74, 26, 3, w), "tron", "toi"],
      giay: ["dong2", (P) => ""],
      canh(P, h) {
        const q = H.id("q");
        return { d: H.quangDef(q, S(P.nhan, 0.3), 0.75), b: sao(W, 460, 100, h) + quang(q, 1160, 520, 560) + c(1290, 270, 84, S(P.nhan, 0.6)) + may(800, 260, 0.8, w, 0.18, 7) + p("M700 720Q860 560 960 610Q1040 520 1160 590Q1300 480 1400 600Q1500 560 1590 720Z", mix(P.toi, P.troi[2], 0.5)) + p("M690 740Q840 650 1000 690T1300 660T1600 740V780H690Z", mix(P.chinh, P.toi, 0.2)) + dat("nha", P, 1330, 706, 0.85) + dat("cay", P, 1470, 716, 0.75) + dat("cay", P, 1010, 712, 0.55) + dat("nha", P, 910, 722, 0.5) + p("M1150 716Q1000 640 660 700V850Q1000 790 1150 868Q1300 790 1610 850V700Q1300 640 1150 716Z", P.chinh) + p("M1150 700Q1010 626 672 684V826Q1010 770 1150 844Z", "#FFFDF6") + p("M1150 700Q1290 626 1610 684V826Q1290 770 1150 844Z", "#F1E9D8") + N(5, (i) => l(`M720 ${716 + i * 21}Q960 ${676 + i * 22} 1110 ${732 + i * 20}M1190 ${732 + i * 20}Q1340 ${676 + i * 22} 1590 ${716 + i * 21}`, "#CFC3AA", 4)) + dat2(P, 872, T(P.toi, 0.25)) };
      },
      roi: [["mayBayGiay", 840, 380, 0.95], ["butMay", 1560, 880, 1.3]], vat: ["sachMo", "butMay", "loMuc", "kinhMat", "mayBayGiay", "mayChu", "tachTra", "cuon"], td: "denBan"
    },
    "thanh-pho": {
      vien: [84, (P) => p("M10 11h32a6 6 0 0 1 6 6v11a6 6 0 0 1 -6 6h-17l-8 8v-8h-7a6 6 0 0 1 -6 -6v-11a6 6 0 0 1 6 -6z", P.nhan) + l("M14 19h24M14 27h16", P.toi, 2.8) + p(saoN(5, 10, 4.2, -90, 66, 25), w), "tron", "toi"],
      giay: ["cham", (P) => thanhPho(P, 11, 900, P.toi, 0.8)],
      canh(P, h) {
        const q = H.id("q");
        return { d: H.quangDef(q, "#FFE9B0", 0.75), b: sao(1000, 300, 60, h) + quang(q, 1210, 480, 470) + c(1210, 480, 140, "#FFE9B0") + may(760, 330, 0.9, w, 0.2, 6) + thanhPho(P, h, 770, mix(P.toi, P.troi[2], 0.42), 1, 620, 1.15, 0.5) + thanhPho(P, h + 5, 800, P.toi, 1, 700, 0.9, 0.95) + p("M-10 900V796H1620V900Z", T(P.toi, 0.2)) + N(11, (i) => r(30 + i * 150, 846, 80, 7, S(P.nhan, 0.2), 3, 'opacity=".8"')) };
      },
      roi: [["thapDongHo", 1420, 800, 1.7], ["xeBuyt", 1130, 842, 1.05], ["thoai", 960, 330, 0.95]], vat: ["thoai", "xeBuyt", "thapDongHo", "hopThu", "vali", "taiNghe", "mayAnh", "diaCau"], td: "thoai"
    },
    "cong-dong": {
      vien: [70, (P) => at(18, 38, 0.2, H.VAT.traiTim[2]({ phu: P.nhan })) + l("M34 34q8 -14 16 0q8 -14 16 0", w, 3) + c(42, 18, 4, w) + c(58, 18, 4, w), "tron", "chinh"],
      giay: ["tron", (P) => N(7, (i) => at(90 + i * 240, 905, 1.1 + (i % 2) * 0.25, r(-60, -80, 120, 80, P.chinh) + p("M-78 -76L0 -140L78 -76Z", P.toi)))],
      canh(P, h) {
        const q = H.id("q");
        return { d: H.quangDef(q, "#FFF0B0", 0.7), b: quang(q, 1370, 210, 360) + c(1370, 210, 78, "#FFF3C4") + at(1130, 640, 3.6, H.VAT.cauVong[2](P), 'opacity=".55"') + mayBong(820, 190, 0.9, w, 0.35) + mayBong(1440, 330, 0.8, w, 0.4) + p(nui(W, 640, 130, h, { n: 7 }), mix(P.chinh, P.troi[2], 0.45)) + p("M-10 900V716Q500 660 900 704T1620 690V900Z", mix(P.chinh, "#5FA84A", 0.55)) + dat("nha", P, 1480, 724, 1.35) + dat("nha", { ...P, phu: P.them, nhan: "#EADFC8" }, 870, 722, 0.95) + dat("cay", P, 1330, 730, 1.05) + dat("cay", P, 740, 728, 0.85) + dat("cay", P, 1575, 760, 1.1) + p("M900 900Q1000 780 1130 716H1180Q1120 800 1130 900Z", "#F3E3BE") + dat2(P, 862, mix(P.chinh, P.toi, 0.55)) };
      },
      roi: [["giaDinh", 1160, 850, 1.05], ["boCau", 960, 380, 0.8]], vat: ["traiTim", "banTay", "giaDinh", "nha", "boCau", "cauVong", "cay", "canCan"], td: "traiTim"
    },
    "cho-dong-tien": {
      vien: [72, (P) => N(2, (i) => p(`M${i * 36} 8H${i * 36 + 36}V30Q${i * 36 + 18} 48 ${i * 36} 30Z`, i ? w : P.nhan, i ? 'opacity=".92"' : "")), "khong", "toi"],
      giay: ["cham", (P) => N(9, (i) => r(1180 + i * 48, 860 - i * 26, 34, 60 + i * 26, i % 2 ? P.chinh : P.toi, 3))],
      canh(P, h) {
        const q = H.id("q");
        return { d: H.quangDef(q, "#FFD98A", 0.75), b: sao(W, 330, 80, h) + quang(q, 1200, 560, 520) + thanhPho(P, h, 700, mix(P.toi, P.troi[2], 0.36), 1, 640, 0.95, 0.35) + l("M640 640L820 560L960 600L1150 440L1290 490L1520 250", P.nhan, 12, 'opacity=".9"') + p("M1552 214L1492 236L1536 280Z", P.nhan) + p("M-10 900V776H1620V900Z", mix(P.toi, P.dat, 0.35)) + N(4, (i) => l(`M${640 + i * 260} 300Q${770 + i * 260} 380 ${900 + i * 260} 300`, P.go, 3) + N(4, (k) => c(675 + i * 260 + k * 64, 326 + (k === 0 || k === 3 ? 0 : 18), 11, k % 2 ? P.nhan : P.phu))) + dat2(P, 868, T(P.toi, 0.25)) };
      },
      roi: [["cuaHang", 1010, 800, 1.45], ["cuaHang", 1370, 804, 1.55], ["dongTien", 760, 850, 0.8], ["gioHang", 1190, 866, 0.8]], vat: ["dongTien", "heoDat", "cuaHang", "gioHang", "canCan", "buaToa", "cot", "theNH"], td: "dongTien"
    },
    "lua-trai": {
      vien: [84, (P) => p("M8 38L26 12L44 38Z", "none", `stroke="${P.nhan}" stroke-width="3" stroke-linejoin="round"`) + p("M26 12L32 38H20Z", P.nhan) + at(66, 37, 0.32, lua({ lua1: P.phu, lua2: P.nhan, lua3: w })), "tua", "toi"],
      giay: ["tron", (P) => p(nui(W, 830, 120, 8, { n: 8, day: 1000 }), P.chinh, 'opacity=".7"') + N(12, (i) => p(`M${40 + i * 140} 905l34 -${90 + (i % 3) * 24}l34 ${90 + (i % 3) * 24}z`, P.toi))],
      canh(P, h) {
        const q = H.id("q"), g = rng(h);
        return { d: H.quangDef(q, "#FFB45A", 0.85), b: sao(W, 520, 170, h, w, { k: 1.15 }) + c(1410, 190, 58, S(P.nhan, 0.65)) + c(1434, 176, 50, P.troi[0]) + p(nuiDa(W, 640, 250, h, 6), mix(P.toi, P.troi[2], 0.42)) + p(nui(W, 690, 110, h + 7, { n: 9 }), mix(P.toi, P.troi[2], 0.22)) + N(24, (i) => { const x = i * 70 + g() * 30, k = 90 + g() * 90; return p(`M${f(x)} 760l${f(k * 0.3)} -${f(k)}l${f(k * 0.3)} ${f(k)}z`, mix(P.toi, "#1F4A3A", 0.35)); }) + p("M-10 900V744Q700 710 1620 748V900Z", mix(P.toi, "#1F4A3A", 0.22)) + quang(q, 1150, 790, 400) + dat2(P, 876, T(P.toi, 0.3)) };
      },
      roi: [["leu", 1400, 828, 1.6], ["leu", 890, 806, 1.05], ["luaTrai", 1140, 856, 1], ["baLo", 1255, 862, 0.6]], vat: ["leu", "luaTrai", "baLo", "laBan", "giay", "banDoGiay", "guitar", "denBao"], td: "luaTrai"
    },
    "kinh-bac": {
      vien: [90, (P) => at(24, 41, 0.17, H.VAT.sen[2]({ phu: P.nhan, dao: P.nhan })) + l("M46 34Q56 18 66 28T86 24", w, 2.8) + c(56, 16, 3, w), "canhsen", "chinh"],
      giay: ["do", (P) => H.mai(1290, 846, 560, 92, P.chinh) + r(1090, 846, 400, 60, P.chinh) + song(W, 880, 8, 220, P.toi, { day: 900 })],
      canh(P, h) {
        const q = H.id("q");
        return { d: H.quangDef(q, "#FFE3A0", 0.75), b: sao(1100, 360, 70, h) + quang(q, 1190, 330, 430) + c(1190, 330, 124, S(P.nhan, 0.6)) + may(760, 260, 0.9, w, 0.2, 5) + may(1350, 230, 0.9, w, 0.25, 8) + p(nui(W, 580, 120, h, { n: 8 }), mix(P.toi, P.troi[2], 0.5)) + p(nui(W, 640, 70, h + 5, { n: 10 }), mix(P.toi, P.troi[2], 0.28)) + p("M880 690H1620V660Q1300 640 880 664Z", mix(P.toi, "#4E7A4A", 0.4)) + dat("cayDa", P, 1540, 686, 1.05) + at(1270, 684, 1.5, N(8, (i) => r(-118 + i * 32, -52, 12, 52, P.phu)) + r(-128, -8, 256, 10, "#C9B68E") + H.mai(0, -46, 300, 62, P.mai || T(P.chinh, 0.3), P.nhan)) + p("M-10 900V690H1620V900Z", mix(P.toi, P.them, 0.42)) + phanChieu(1190, 704, 92, S(P.nhan, 0.45)) + N(14, (i) => l(`M${(i * 197) % 1500} ${712 + ((i * 31) % 150)}h${54 + ((i * 43) % 80)}`, S(P.them, 0.5), 4, 'opacity=".4"')) };
      },
      roi: [["thuyenRong", 1060, 812, 1.35], ["sen", 1430, 880, 0.8], ["sen", 1530, 890, 0.6], ["sen", 760, 884, 0.6]], vat: ["thuyenRong", "nonQuaiThao", "gaDongHo", "lucBinh", "vaiThieu", "sen", "congLang", "danBau"], td: "denLong"
    }
  });
  // Mặt trống đồng nhìn thẳng (sao 12 cánh, các vành hoa văn).
  function trongTron(P, x, y, R, m, a = 1) {
    return `<g transform="translate(${x} ${y})" opacity="${a}">` + c(0, 0, R, "none", `stroke="${m}" stroke-width="${R * 0.02}"`) + [0.94, 0.8, 0.76, 0.58, 0.54, 0.38].map((k) => c(0, 0, R * k, "none", `stroke="${m}" stroke-width="${f(R * 0.012)}"`)).join("") + p(saoN(12, R * 0.33, R * 0.12), m) + c(0, 0, R * 0.1, m) + N(48, (i) => `<path transform="rotate(${i * 7.5})" d="M${f(R * 0.82)} 0L${f(R * 0.92)} ${f(-R * 0.045)}V${f(R * 0.045)}Z" fill="${m}"/>`) + N(24, (i) => { const g = (i * TAU) / 24; return c(R * 0.67 * Math.cos(g), R * 0.67 * Math.sin(g), R * 0.05, "none", `stroke="${m}" stroke-width="${f(R * 0.012)}"`) + c(R * 0.67 * Math.cos(g), R * 0.67 * Math.sin(g), R * 0.015, m); }) + N(36, (i) => `<path transform="rotate(${i * 10})" d="M${f(R * 0.41)} 0L${f(R * 0.51)} ${f(R * 0.03)}" stroke="${m}" stroke-width="${f(R * 0.012)}"/>`) + "</g>";
  }
  // Dãy nhà cao tầng: x từ x0 đến mép phải, k: hệ số chiều cao, a: độ sáng cửa sổ.
  function thanhPho(P, sd, y, m, op = 1, x0 = 0, k = 0.7, a = 0.5) {
    const g = rng(sd);
    let x = x0, b = "";
    while (x < 1600) {
      const ww = 66 + g() * 56, hh = (130 + g() * 230) * k;
      b += r(x, y - hh, ww, hh + 40, m, 5) + (g() > 0.6 ? r(x + ww / 2 - 3, y - hh - 34, 6, 36, m) : "");
      for (let i = 0; i < Math.floor(ww / 24); i++) for (let j = 0; j < hh / 34 - 1; j++) if (g() > 0.38) b += r(x + 12 + i * 22, y - hh + 16 + j * 32, 11, 16, P.nhan, 2, `opacity="${a}"`);
      x += ww + 6 + g() * 14;
    }
    return `<g opacity="${op}">${b}</g>`;
  }
  Object.assign(H, { trongTron, thanhPho });
})();
