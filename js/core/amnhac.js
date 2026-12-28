/* 360° Arena – âm nhạc và tiếng động (L360.AN).
   Nhạc nền: mỗi chủ đề một bài không lời tự soạn (tools/nhac), phát bằng Web Audio, nối vòng không hở, chuyển bài hoà dần.
   Tiếng động: âm sắc và giọng đi theo chủ đề đang phát, ngắn và êm để nhiều máy cùng kêu vẫn dễ chịu.
   Dùng:
     AN.phat(id, {vao:900, to:.55, tu:0})   phát nhạc chủ đề (gọi lại cùng id: chỉ chỉnh độ to)
     AN.dung({ra:700})                      tắt dần
     AN.diu(true|false)                     hạ nhỏ khi giảng
     AN.hieu(ten, {cd, bac, to, tre})       bam chon dung sai cong chuoi len xuong trai dich dem batdau het vao ra nhan quay trong mo
     AN.khuc("vinhdanh"|"demnguoc", {to})   khúc ngắn, nhạc nền tự nhường → {dai, dung()}
     AN.tat(true|false, "nhac"|"hieu")      nhớ lựa chọn; bỏ trống tham số hai là cả hai
     AN.dangTat("nhac"|"hieu")
     AN.nhip()                              {bpm, phach, o, doan} của bài đang phát (để cảnh nhún theo nhịp) hoặc null
   Âm thanh tự mở khoá ở lần chạm hay bấm phím đầu tiên. */
(function () {
  const L360 = (window.L360 = window.L360 || {});

  /* ---------- Danh mục bài ----------
     f: tên tệp trong assets/nhac · L: độ dài một vòng (giây) · bpm · g: giọng (nửa cung tính từ Đô) · m: 1 là thứ · am: âm sắc tiếng động */
  const BAI = {
    /*BAI>*/
    phoden: { f: "trungthu", L: 64.0, bpm: 120, g: 5, m: 0, am: "day" },
    gatroi: { f: "vutru", L: 67.36842, bpm: 114, g: 9, m: 1, am: "dien" },
    domdom: { f: "rung", L: 66.2069, bpm: 116, g: 2, m: 0, am: "go" },
    vinhdem: { f: "bien", L: 71.11111, bpm: 108, g: 7, m: 0, am: "go" },
    sanhe: { f: "fpt", L: 60.95238, bpm: 126, g: 0, m: 0, am: "dien" },
    chuyentau: { f: "tet", L: 60.0, bpm: 128, g: 2, m: 0, am: "day" },
    hoanglien: { f: "kinhbac", L: 78.36735, bpm: 98, g: 7, m: 0, am: "sao" },
    caythan: { f: "rung", L: 66.2069, bpm: 116, g: 2, m: 0, am: "day" },
    dentroi: { f: "trungthu", L: 64.0, bpm: 120, g: 5, m: 0, am: "chuong" },
    vucsau: { f: "bien", L: 71.11111, bpm: 108, g: 7, m: 0, am: "chuong" },
    trongtran: { f: "tet", L: 60.0, bpm: 128, g: 2, m: 0, am: "day" },
    vuan: { f: "neon", L: 62.95082, bpm: 122, g: 9, m: 1, am: "dien" },
    thuongcang: { f: "kinhbac", L: 78.36735, bpm: 98, g: 7, m: 0, am: "day" },
    sanh: { f: "fpt", L: 60.95238, bpm: 126, g: 0, m: 0, am: "chuong" }
    /*<BAI*/
  };
  const DEM = 0.2; // tệp có phần đệm ở hai đầu; vòng lặp nằm từ DEM tới DEM + L nên máy nào giải mã lệch vài mili giây vẫn khít
  // chủ đề, trò cũ → bài gần nhất
  const CU = { vutru: "gatroi", neon: "gatroi", tet: "phoden", trungthu: "phoden", noel: "sanh", fpt: "sanh", kinhbac: "thuongcang", bien: "vinhdem", rung: "domdom", aicap: "chuyentau", lattranh: "sanh", dinh: "hoanglien", thi: "" };
  const ma = (id) => {
    if (BAI[id]) return id;
    try {
      const c = L360.Canh && id && L360.Canh.get(id);
      if (c && BAI[c.nhac]) return c.nhac;
      if (c && BAI[c.id]) return c.id;
    } catch (e) {}
    return CU[id] || "sanh";
  };

  /* ---------- Lựa chọn tắt/mở (nhớ theo máy) ---------- */
  const KEY = "l360:an";
  const nho = (() => {
    try { return Object.assign({ n: 0, h: 0 }, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) { return { n: 0, h: 0 }; }
  })();
  const ghi = () => { try { localStorage.setItem(KEY, JSON.stringify(nho)); } catch (e) {} };

  /* ---------- Mạch âm thanh ---------- */
  let ac = null, busN, busD, busK, busH, nen;
  function mach() {
    if (ac) return ac;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { ac = new AC({ latencyHint: "interactive" }); } catch (e) { ac = new AC(); }
    const g = (v, ra) => { const x = ac.createGain(); x.gain.value = v; x.connect(ra); return x; };
    nen = ac.createDynamicsCompressor(); // chặn đỉnh khi nhạc và nhiều tiếng động trùng nhau
    nen.threshold.value = -6; nen.knee.value = 6; nen.ratio.value = 8; nen.attack.value = 0.003; nen.release.value = 0.16;
    nen.connect(ac.destination);
    busD = g(1, nen);                 // nhường khi giảng
    busK = g(1, busD);                // nhường khi có khúc ngắn
    busN = g(nho.n ? 0 : 1, busK);    // tắt/mở nhạc
    busH = g(nho.h ? 0 : 1, nen);     // tắt/mở tiếng động
    return ac;
  }
  const toi = (p, v, giay) => { const t = ac.currentTime; p.cancelScheduledValues(t); p.setTargetAtTime(v, t, Math.max(0.005, giay / 3)); };
  let daMo = false;
  function moKhoa() {
    if (!mach()) return;
    if (ac.state !== "running") ac.resume().then(() => can && !dang && batNhac()).catch(() => {});
    if (!daMo) {
      daMo = true; // một mẫu câm để iOS chịu mở loa
      const s = ac.createBufferSource(); s.buffer = ac.createBuffer(1, 1, 22050); s.connect(ac.destination); s.start(0);
    }
  }
  ["pointerdown", "touchend", "keydown", "click"].forEach((e) => addEventListener(e, moKhoa, { capture: true, passive: true }));

  /* ---------- Nhạc nền ---------- */
  let can = null;   // bài đang muốn phát {id, vao, to, tu}
  let dang = null;  // bài đang kêu {id, src, g, t0, tu}
  let lan = 0;
  const kho = new Map(); // giữ tối đa hai bài đã giải mã
  const duong = (id) => `assets/nhac/${BAI[id].f}.mp3` + (BAI[id].v ? `?v=${BAI[id].v}` : "?v=1");
  const giaiMa = (b) => new Promise((ok, no) => { const p = ac.decodeAudioData(b, ok, no); if (p && p.catch) p.catch(no); });
  function tai(id) {
    const f = BAI[id].f;
    if (kho.has(f)) { const p = kho.get(f); kho.delete(f); kho.set(f, p); return p; }
    const p = fetch(duong(id)).then((r) => { if (!r.ok) throw new Error("Không tải được nhạc " + f); return r.arrayBuffer(); }).then(giaiMa);
    p.catch(() => kho.delete(f));
    kho.set(f, p);
    for (const k of kho.keys()) { if (kho.size <= 2) break; if (!dang || BAI[dang.id].f !== k) kho.delete(k); }
    return p;
  }
  function thoi(x, ra) {
    if (!x) return;
    toi(x.g.gain, 0, ra);
    setTimeout(() => { try { x.src.stop(); } catch (e) {} try { x.g.disconnect(); } catch (e) {} }, ra * 1000 + 400);
  }
  function batNhac() {
    if (!can || nho.n || !mach() || ac.state !== "running") return;
    const c = can, n = ++lan;
    if (dang && dang.id === c.id) return toi(dang.g.gain, c.to, 0.4);
    tai(c.id).then((b) => {
      if (n !== lan || can !== c || nho.n) return;
      const cu = dang, B = BAI[c.id], g = ac.createGain(), s = ac.createBufferSource(), tu = Math.max(0, Math.min(B.L - 1, c.tu || 0));
      g.gain.value = 0;
      g.connect(busN);
      s.buffer = b;
      s.loop = true;
      s.loopStart = DEM;
      s.loopEnd = Math.min(b.duration, DEM + B.L);
      s.connect(g);
      s.start(0, DEM + tu);
      dang = { id: c.id, src: s, g, t0: ac.currentTime, tu };
      toi(g.gain, c.to, c.vao / 1000);
      thoi(cu, Math.max(0.35, c.vao / 1000));
    }).catch((e) => console.warn(e));
  }

  /* ---------- Tiếng động ---------- */
  // Âm sắc: [các hoạ âm: bội số, độ lớn, tắt dần(giây)], độ mềm lúc vào
  const AM = {
    go: { h: [[1, 1, 0.42], [3.93, 0.28, 0.09], [9.2, 0.07, 0.03]], a: 0.003 },
    day: { h: [[1, 0.8, 0.5], [2, 0.42, 0.3], [3, 0.24, 0.2], [4, 0.12, 0.13], [5, 0.07, 0.08]], a: 0.002 },
    chuong: { h: [[1, 0.8, 0.8], [2, 0.3, 0.55], [2.76, 0.16, 0.3], [5.4, 0.07, 0.14]], a: 0.004 },
    sao: { h: [[1, 1, 0.34], [2, 0.16, 0.26], [3, 0.05, 0.2]], a: 0.022 },
    dien: { h: [[1, 0.8, 0.36], [2, 0.32, 0.2], [3, 0.2, 0.13], [1.005, 0.5, 0.36]], a: 0.004 }
  };
  const HZ = (n) => 440 * Math.pow(2, (n - 69) / 12);
  function not(am, n, t, v, dai) {
    const A = AM[am] || AM.go, f = HZ(n), t0 = ac.currentTime + t;
    A.h.forEach(([k, a, d]) => {
      if (f * k > 9000) return;
      const o = ac.createOscillator(), g = ac.createGain(), q = d * (dai || 1);
      o.frequency.value = f * k;
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(a * v, t0 + A.a);
      g.gain.setTargetAtTime(0, t0 + A.a, q / 3.2);
      o.connect(g); g.connect(busH);
      o.start(t0); o.stop(t0 + q * 2 + 0.05);
    });
  }
  let mauOn = null;
  function on(t, dai, v, tan, kieu, truot) {
    if (!mauOn) { mauOn = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = mauOn.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t0 = ac.currentTime + t;
    s.buffer = mauOn; f.type = kieu || "bandpass"; f.frequency.setValueAtTime(tan, t0); f.Q.value = 0.9;
    if (truot) f.frequency.exponentialRampToValueAtTime(tan * truot, t0 + dai);
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v, t0 + 0.006); g.gain.setTargetAtTime(0, t0 + 0.006, dai / 3);
    s.connect(f); f.connect(g); g.connect(busH);
    s.start(t0, Math.random() * 0.5, dai * 2 + 0.1);
  }
  function trong(n, t, v) { // tiếng trống da: âm trầm tụt nhanh
    const o = ac.createOscillator(), g = ac.createGain(), t0 = ac.currentTime + t, f = HZ(n);
    o.frequency.setValueAtTime(f * 2.1, t0); o.frequency.exponentialRampToValueAtTime(f, t0 + 0.05);
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v, t0 + 0.004); g.gain.setTargetAtTime(0, t0 + 0.004, 0.09);
    o.connect(g); g.connect(busH); o.start(t0); o.stop(t0 + 0.6);
    on(t, 0.03, v * 0.25, 1800);
  }
  const NGU = { 0: [0, 2, 4, 7, 9], 1: [0, 3, 5, 7, 10] }; // ngũ cung trưởng, thứ
  const HIEU = {
    bam: (k) => (not(k.am, k.b(5), 0, 0.1, 0.3), on(0, 0.012, 0.05, 2600)),
    chon: (k) => (not(k.am, k.b(5), 0, 0.17, 0.5), not(k.am, k.b(7), 0.05, 0.13, 0.5)),
    dung: (k) => { const x = [[5, 7, 9], [5, 8, 10], [7, 8, 10]][k.ng(3)]; x.forEach((b, i) => not(k.am, k.b(b), i * 0.075, 0.24 - i * 0.02, 1)); },
    sai: (k) => (not(k.am, k.b(3), 0, 0.2, 0.7), not(k.am, k.b(2), 0.13, 0.18, 1)),
    cong: (k) => [0, 1, 2, 3].forEach((i) => not(k.am, k.b(7 + i) + 0, i * 0.045, 0.11, 0.45)),
    chuoi: (k) => { const c = Math.min(6, Math.max(2, k.bac || 2)); for (let i = 0; i <= c; i++) not(k.am, k.b(4 + i), i * 0.06, 0.13 + i * 0.012, i === c ? 1.4 : 0.6); },
    len: (k) => [4, 5, 7].forEach((b, i) => not(k.am, k.b(b), i * 0.07, 0.16, 0.6)),
    xuong: (k) => [6, 5, 3].forEach((b, i) => not(k.am, k.b(b), i * 0.09, 0.14, 0.6)),
    trai: (k) => [5, 7, 8, 10].forEach((b, i) => not(k.am, k.b(b), i * 0.11, 0.2, 1.2)),
    dich: (k) => { [0, 2, 3, 5, 7, 8, 10].forEach((b, i) => not(k.am, k.b(b + 2), i * 0.085, 0.18, 1.2)); [5, 7, 8, 10].forEach((b) => not(k.am, k.b(b), 0.68, 0.14, 2.2)); },
    dem: (k) => not("go", k.b(5), 0, 0.2, 0.5),
    batdau: (k) => [5, 5, 5, 10].forEach((b, i) => not(k.am, k.b(b), i * 0.13, i === 3 ? 0.26 : 0.18, i === 3 ? 1.8 : 0.5)),
    het: (k) => (not("chuong", k.b(5), 0, 0.26, 1.6), not("chuong", k.b(2), 0.2, 0.24, 2.2)),
    vao: (k) => (not(k.am, k.b(5 + k.ng(3)), 0, 0.12, 0.6), not(k.am, k.b(8 + k.ng(3)), 0.07, 0.12, 0.8)),
    ra: (k) => (not(k.am, k.b(7), 0, 0.1, 0.5), not(k.am, k.b(4), 0.09, 0.1, 0.7)),
    nhan: (k) => (on(0, 0.16, 0.08, 900, "bandpass", 4), [7, 9, 10, 12].forEach((b, i) => not("chuong", k.b(b), 0.08 + i * 0.055, 0.12, 0.8))),
    quay: () => { for (let i = 0, t = 0; i < 16; i++, t += 0.045 + i * i * 0.0011) on(t, 0.014, 0.16, 2100); },
    trong: () => (trong(38, 0, 0.5), trong(33, 0.16, 0.6)),
    mo: (k) => (on(0, 0.22, 0.07, 500, "bandpass", 6), not(k.am, k.b(5), 0.1, 0.14, 0.8), not(k.am, k.b(9), 0.16, 0.12, 1))
  };
  let cdH = "sanh"; // chủ đề của tiếng động khi không có bài nào phát
  const luc = {};
  function hieu(ten, o) {
    o = o || {};
    if (nho.h || !HIEU[ten] || !mach()) return;
    if (ac.state !== "running") return void ac.resume().catch(() => {});
    const t = ac.currentTime;
    if (luc[ten] && t - luc[ten] < 0.045) return; // nhiều bạn cùng lúc: gộp lại cho đỡ ồn
    luc[ten] = t;
    const id = ma(o.cd || (dang && dang.id) || (can && can.id) || cdH), B = BAI[id], P = NGU[B.m];
    let goc = 60 + B.g; if (goc > 67) goc -= 12;
    const k = { am: B.am, bac: o.bac, ng: (n) => Math.floor(Math.random() * n), b: (i) => goc + P[((i % 5) + 5) % 5] + 12 * Math.floor(i / 5) };
    HIEU[ten](k);
  }

  /* ---------- Khúc ngắn ---------- */
  function khuc(ten, o) {
    if (!mach() || nho.n) return { dai: 0, dung() {} };
    const k = ten === "demnguoc" ? ["dem", "dem", "dem", "batdau"] : ["dich", "trai", "dich"], c = ten === "demnguoc" ? 1 : 1.4;
    toi(busK.gain, 0.25, 0.3);
    const h = k.map((x, i) => setTimeout(() => hieu(x, o), i * c * 1000));
    const xong = setTimeout(() => toi(busK.gain, 1, 1), k.length * c * 1000);
    return { dai: k.length * c, dung() { h.forEach(clearTimeout); clearTimeout(xong); toi(busK.gain, 1, 0.6); } };
  }

  /* ---------- Mặt ngoài ---------- */
  const AN = {
    phat(id, o) {
      o = Object.assign({ vao: 900, to: 0.55, tu: 0 }, o);
      if (!id) return AN.dung(o);
      can = { id: ma(id), vao: o.vao, to: o.to, tu: o.tu };
      cdH = can.id;
      if (!mach()) return;
      if (ac.state !== "running") { ac.resume().then(batNhac).catch(() => {}); if (!nho.n) tai(can.id).catch(() => {}); }
      batNhac();
    },
    dung(o) {
      can = null; lan++;
      const x = dang; dang = null;
      if (x) thoi(x, ((o && o.ra) || 700) / 1000);
    },
    diu(on) { AN._diu = !!on; if (mach()) toi(busD.gain, on ? 0.28 : 1, on ? 0.5 : 1.1); },
    to(v) { if (can) can.to = v; if (dang) toi(dang.g.gain, v, 0.3); },
    hieu,
    khuc,
    tat(on, loai) {
      on = on === undefined ? true : !!on;
      if (loai !== "hieu") nho.n = on ? 1 : 0;
      if (loai !== "nhac") nho.h = on ? 1 : 0;
      ghi();
      if (ac) {
        toi(busN.gain, nho.n ? 0 : 1, 0.35);
        toi(busH.gain, nho.h ? 0 : 1, 0.1);
        if (nho.n && dang) { const x = dang; dang = null; lan++; thoi(x, 0.35); }
      }
      if (!nho.n && can && !dang) { moKhoa(); batNhac(); }
      return AN.dangTat(loai);
    },
    dangTat: (loai) => (loai === "nhac" ? !!nho.n : loai === "hieu" ? !!nho.h : !!(nho.n && nho.h)),
    dangPhat: () => (dang ? dang.id : can ? can.id : ""),
    taiTruoc: (id) => { if (mach() && !nho.n) tai(ma(id)).catch(() => {}); },
    nhip() {
      if (!dang || !ac) return null;
      const B = BAI[dang.id], t = (ac.currentTime - dang.t0 + dang.tu) % B.L, p = (t * B.bpm) / 60;
      return { bpm: B.bpm, phach: p % 1, so: Math.floor(p), o: Math.floor(p / (B.n || 4)), t, L: B.L, doan: B.d ? (B.d.filter((x) => x[0] <= t).pop() || [0, ""])[1] : "" };
    },
    ma, BAI,
    get ctx() { return ac; }
  };
  // Máy học sinh: ẩn trang thì tạm ngưng; màn chiếu và máy thầy cô vẫn phát khi chuyển cửa sổ
  document.addEventListener("visibilitychange", () => {
    if (!ac) return;
    const ns = document.documentElement.classList.contains("arena-play") || /arenachoi/.test(location.pathname);
    if (document.hidden && ns) ac.suspend().catch(() => {});
    else if (!document.hidden && (can || dang)) ac.resume().catch(() => {});
  });
  L360.AN = AN;
})();
