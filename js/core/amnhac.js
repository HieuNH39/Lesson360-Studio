/* 360° Arena – âm nhạc và tiếng động (L360.AN).
   Danh mục nằm ở assets/nhac/nhac.json (tools/nhac/xu_ly.py và tieng_dong.py ghi): mỗi bài có điểm đầu, hai điểm nối vòng, nhịp, giọng, các đoạn.
   Nhạc nền phát bằng Web Audio nên nối vòng không hở, chuyển bài hoà dần, chỉ tải khi cần.
   Tiếng động: mỗi chủ đề một nhạc cụ thật, nốt lấy từ ngũ cung đúng giọng bài đang phát, ngắn và êm để cả lớp cùng kêu vẫn dễ chịu.

     AN.phat(id, {vao:900, to:.55, tu:0})   phát nhạc chủ đề (gọi lại cùng id: chỉ chỉnh độ to)
             {moc, gio}                     moc: mốc chung (mili giây, giờ máy chủ), gio: hàm trả giờ máy chủ → mọi máy trong phòng phát cùng một chỗ của bài, nghe như một dàn loa
     AN.dung({ra:700})                      tắt dần
     AN.diu(true|false)                     lúc học sinh làm bài hoặc thầy cô giảng: bài có bản lắng (cùng nhịp, không trống, không kèn) thì hoà sang bản ấy,
                                            bài chưa có thì hạ nhỏ và làm mờ tiếng
     AN.hieu(ten, {cd, bac, to, dai})       bam chon dung sai cong chuoi len xuong trai dich dem batdau het vao ra nhan quay trong mo
                                            bac: chuoi = số câu đúng liên tiếp; dem = số giây còn lại; trong = 0 trống cái, 1 trống con, 2 cắc. dai: giây, cho quay
     AN.khuc(ten, {to})                     khúc ngắn, nhạc nền tự nhường → {dai, moc, dung()}
                                            nhachieu 3,8 giây (mở màn 360° Arena) · vinhdanh 9,5 giây (vỡ oà ở giây 4) · demnguoc: 3, 2, 1 ở giây 0, 1, 2, "Bắt đầu" ở giây 3 · xungtran 8 giây (bùng nổ ở giây 5)
     AN.chuanBi(id, {nhac:true})            chọn chủ đề cho tiếng động và tải trước (thêm nhac:true để tải cả bài)
     AN.tat(true|false, "nhac"|"hieu")      nhớ theo máy; bỏ trống tham số hai là cả hai
     AN.dangTat("nhac"|"hieu") · AN.amLuong(0..1) · AN.dangPhat()
     AN.vuaMo()                             cú chạm vừa rồi là cú mở loa: nút tiếng dựa vào đây để không hiểu nhầm thành "tắt"
     AN.nhip()                              {bpm, phach 0..1, so, o, doan, giong} của bài đang phát, để cảnh nhún theo nhịp; không có nhạc thì null
   Âm thanh tự mở khoá ở lần chạm hoặc bấm phím đầu tiên. */
(function () {
  const L360 = (window.L360 = window.L360 || {});
  const GOC = "assets/nhac/";
  const HS = /arenachoi/.test(location.pathname); // máy học sinh: giải mã nhẹ hơn, ẩn trang thì tạm ngưng
  const CHU_DE = ["sandau", "phoden", "gatroi", "domdom", "vinhdem", "sanhe", "chuyentau", "hoanglien", "caythan", "dentroi", "vucsau", "trongtran", "vuan", "thuongcang", "sanh"];
  // chủ đề, trò cũ → chủ đề gần nhất
  const CU = { vutru: "gatroi", neon: "gatroi", tet: "phoden", trungthu: "phoden", noel: "sanh", fpt: "sandau", kinhbac: "thuongcang", bien: "vinhdem", rung: "domdom", aicap: "chuyentau", lattranh: "sanh", dua: "sanhe", dinh: "hoanglien" };
  const ma = (id) => {
    if (CHU_DE.includes(id)) return id;
    try {
      const c = L360.Canh && id && L360.Canh.get(id);
      if (c && CHU_DE.includes(c.nhac)) return c.nhac;
      if (c && CHU_DE.includes(c.id)) return c.id;
    } catch (e) {}
    return CU[id] || "sandau";
  };

  /* ---------- Lựa chọn, nhớ theo máy ---------- */
  const KEY = "l360:an";
  const nho = (() => {
    try { return Object.assign({ n: 0, h: 0, v: 1, ep: 0 }, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) { return { n: 0, h: 0, v: 1, ep: 0 }; } // n, h: tắt nhạc, tắt tiếng động; ep: em đã tự tay bật nhạc
  })();
  const ghi = () => { try { localStorage.setItem(KEY, JSON.stringify(nho)); } catch (e) {} };

  /* ---------- Danh mục ---------- */
  let DM = null, dmP = null;
  const danhMuc = () => dmP || (dmP = fetch(GOC + "nhac.json", { cache: "no-cache" }).then((r) => { if (!r.ok) throw new Error("nhac.json " + r.status); return r.json(); }).then((d) => (DM = d)).catch((e) => { dmP = null; throw e; }));
  const bai = (id) => { // bài của chủ đề; chưa có bài riêng thì mượn bài khác
    if (!DM || !DM.bai) return null;
    const k = DM.bai[id] ? id : (DM.muon || {})[id];
    return DM.bai[k] ? Object.assign({ k }, DM.bai[k]) : null;
  };

  /* ---------- Mạch âm thanh ----------
     bài → busK (nhường khúc ngắn) → busN (tắt/mở) → loc + busD (hạ khi giảng) ┐
     tiếng động → busH (tắt/mở) ────────────────────────────────────────────────┴→ tong → chan (chặn đỉnh) → loa */
  let ac = null, tong, chan, busK, busN, loc, busD, busH;
  // iPhone: mặc định nghe theo nút gạt im lặng bên sườn máy; em đã tự tay bật nhạc thì phát cả khi máy đang gạt im lặng
  const loaIphone = () => { try { if (navigator.audioSession) navigator.audioSession.type = HS && !nho.ep ? "ambient" : "playback"; } catch (e) {} };
  function mach() {
    if (ac) return ac;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { ac = new AC({ latencyHint: "interactive" }); } catch (e) { ac = new AC(); }
    loaIphone();
    const g = (v, ra) => { const x = ac.createGain(); x.gain.value = v; x.connect(ra); return x; };
    chan = ac.createDynamicsCompressor();
    chan.threshold.value = -3; chan.knee.value = 0; chan.ratio.value = 20; chan.attack.value = 0.002; chan.release.value = 0.12;
    chan.connect(ac.destination);
    tong = g(nho.v * 0.85, chan);
    busD = g(1, tong);
    loc = ac.createBiquadFilter();
    loc.type = "lowpass"; loc.frequency.value = 20000; loc.Q.value = 0.4;
    loc.connect(busD);
    busN = g(nho.n ? 0 : 1, loc);
    busK = g(1, busN);
    busH = g(nho.h ? 0 : 1, tong);
    ac.onstatechange = () => { if (ac.state !== "running" || !can) return; dang ? setTimeout(khop, 400) : batNhac(); };
    return ac;
  }
  const toi = (p, v, giay) => { const t = ac.currentTime; p.cancelScheduledValues(t); p.setTargetAtTime(v, t, Math.max(0.004, giay / 3)); };
  const danhThuc = () => { try { const p = ac.resume(); if (p && p.catch) p.catch(() => {}); return p; } catch (e) {} };
  let daMo = false, lucMo = -1e9;
  function moKhoa() {
    const cu = ac && ac.state === "running";
    if (!mach()) return;
    if (!cu && performance.now() - lucMo > 700) lucMo = performance.now();
    if (ac.state !== "running") danhThuc();
    if (!daMo) { // một mẫu câm để iOS chịu mở loa
      daMo = true;
      const s = ac.createBufferSource();
      s.buffer = ac.createBuffer(1, 1, 22050); s.connect(ac.destination); s.start(0);
      danhMuc().then(() => taiHieu("chung")).catch(() => {});
    }
  }
  ["pointerdown", "touchend", "click", "keydown"].forEach((e) => addEventListener(e, moKhoa, { capture: true, passive: true }));
  document.addEventListener("visibilitychange", () => { // màn chiếu và máy thầy cô vẫn phát khi chuyển cửa sổ
    if (!ac) return;
    if (document.hidden) { if (HS) { try { ac.suspend().catch(() => {}); } catch (e) {} } }
    else if (daMo) danhThuc();
  });

  const giaiMa = (c, b) => new Promise((ok, no) => { const p = c.decodeAudioData(b, ok, no); if (p && p.catch) p.catch(no); });
  const layTep = (t, lan = 0) => fetch(GOC + t.f + "?v=" + t.v).then((r) => { if (!r.ok) throw new Error("Không tải được " + t.f); return r.arrayBuffer(); }).catch((e) => { if (lan > 1) throw e; return new Promise((r) => setTimeout(r, 1500 + lan * 2500)).then(() => layTep(t, lan + 1)); }); // mạng chập chờn: thử lại hai lần

  /* ---------- Nhạc nền ---------- */
  let can = null;  // bài đang muốn phát {id, vao, to, tu}
  let dang = null; // bài đang kêu {id, B, src, g, gF, gL, srcL, t0}: gF bản đủ, gL bản lắng
  let diuOn = false;
  let lan = 0;
  const kho = new Map(); // giữ tối đa hai bài đã giải mã
  function gonNhe(b) { // máy học sinh: gộp một kênh cho nhẹ bộ nhớ
    if (!HS || b.numberOfChannels < 2) return b;
    const m = ac.createBuffer(1, b.length, b.sampleRate), o = m.getChannelData(0), l = b.getChannelData(0), r = b.getChannelData(1);
    for (let i = 0; i < o.length; i++) o[i] = (l[i] + r[i]) * 0.5;
    return m;
  }
  function taiBai(B, lang) {
    const K = B.k + (lang ? "#lang" : "");
    if (kho.has(K)) { const p = kho.get(K); kho.delete(K); kho.set(K, p); return p; }
    const p = layTep(lang ? B.lang : (HS && B.nhe) || B).then((b) => { // máy học sinh tải bản nhẹ một kênh
      const OC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
      if (HS && OC) { try { const c = new OC(1, 1, 32000); return giaiMa(c, b.slice(0)).catch(() => giaiMa(ac, b)); } catch (e) {} }
      return giaiMa(ac, b);
    }).then(gonNhe);
    p.catch(() => kho.delete(K));
    kho.set(K, p);
    for (const k of [...kho.keys()]) { if (kho.size <= 2) break; const g = k.split("#")[0]; if (g !== B.k && !(dang && dang.B.k === g)) kho.delete(k); }
    return p;
  }
  function thoi(x, ra) {
    if (!x) return;
    toi(x.g.gain, 0, ra);
    setTimeout(() => { [x.src, x.srcL].forEach((y) => { try { y && y.stop(); } catch (e) {} }); try { x.g.disconnect(); x.src.disconnect(); } catch (e) {} }, ra * 1500 + 300);
  }
  function batNhac() {
    if (!can || nho.n || !mach() || ac.state !== "running") return;
    const c = can, n = ++lan;
    danhMuc().then(() => {
      if (n !== lan) return;
      const B = bai(c.id);
      if (!B) return;
      if (dang && dang.B.k === B.k) { dang.id = c.id; return toi(dang.g.gain, c.to, 0.4); }
      return taiBai(B).then((b) => {
        if (n !== lan || can !== c || nho.n) return;
        const cu = dang, g = ac.createGain(), gF = ac.createGain(), s = ac.createBufferSource(), d = c.gio ? viTriChung(B, c) : B.dau + Math.max(0, Math.min(B.b - B.dau - 1, c.tu || 0));
        g.gain.value = 0;
        g.connect(busK);
        s.buffer = b;
        s.loop = true;
        s.loopStart = B.a;
        s.loopEnd = Math.min(b.duration, B.b);
        s.connect(gF);
        gF.connect(g);
        s.start(0, d);
        dang = { id: c.id, B, src: s, g, gF, t0: ac.currentTime - (d - B.dau) };
        if (B.lang && !HS) { const x = dang; diuOn ? napLang() : setTimeout(() => dang === x && napLang(), 3000); }
        apDiu(0.05);
        toi(g.gain, c.to, c.vao / 1000);
        thoi(cu, Math.max(0.35, c.vao / 1000));
      });
    }).catch((e) => console.warn("Âm nhạc:", e.message || e));
  }
  function napLang() { // bản lắng chạy song song, đúng cùng vị trí với bản đủ
    const x = dang;
    if (!x || x.srcL || x.cho || !x.B.lang || HS) return;
    x.cho = 1;
    taiBai(x.B, true).then((b) => {
      if (dang !== x) return;
      const s = ac.createBufferSource(), g = ac.createGain(), t = ac.currentTime + 0.08;
      s.buffer = b; s.loop = true; s.loopStart = x.B.a; s.loopEnd = Math.min(b.duration, x.B.b);
      g.gain.value = 0; s.connect(g); g.connect(x.g); s.start(t, viTri(t));
      x.srcL = s; x.gL = g;
      apDiu(0.9);
    }).catch(() => { x.cho = 0; });
  }
  function apDiu(giay) {
    if (!ac) return;
    const L = dang && dang.gL, q = giay || 0.9;
    if (dang) toi(dang.gF.gain, diuOn && L ? 0 : 1, q);
    if (L) toi(L.gain, diuOn ? 1 : 0, q);
    toi(busD.gain, diuOn ? (L ? 0.62 : 0.3) : 1, diuOn ? q * 0.6 : q * 1.3);
    toi(loc.frequency, diuOn && !L ? 1300 : 20000, q);
  }
  function viTri(luc_) { // giây trong tệp
    if (!dang) return 0;
    const B = dang.B, t = B.dau + (luc_ || ac.currentTime) - dang.t0;
    return t < B.b ? t : B.a + ((t - B.a) % (B.b - B.a));
  }
  // Chỗ của bài theo mốc chung: đi hết bài thì vòng lại đúng như khi phát nối vòng
  function viTriChung(B, c) { const t = B.dau + Math.max(0, (c.gio() - c.moc) / 1000); return t < B.b ? t : B.a + ((t - B.a) % (B.b - B.a)); }
  // Máy vừa thức dậy, đồng hồ vừa chỉnh: lệch quá 0,2 giây so với các máy khác thì bắt nhịp lại, hoà dần nên không nghe thấy chỗ nối
  function khop() {
    if (!dang || !can || !can.gio || !ac || ac.state !== "running" || document.hidden) return;
    const B = dang.B, L = B.b - B.a, d = Math.abs(viTri() - viTriChung(B, can));
    if (Math.min(d, Math.abs(L - d)) < 0.2) return;
    const cu = dang;
    dang = null;
    batNhac();
    thoi(cu, 0.6);
  }
  setInterval(khop, 9000);
  const muc = (ds, t) => { let r = null; for (const x of ds || []) { if (x[0] <= t + 0.02) r = x; else break; } return r; };

  /* ---------- Tiếng động ---------- */
  const NGU = { 0: [0, 2, 4, 7, 9], 1: [0, 3, 5, 7, 10] }; // ngũ cung trưởng, thứ
  const mauH = {}; // mã → {n: [[cao, bắt đầu, dài]…] hoặc {tên: [bắt đầu, dài]}, b}
  function taiHieu(k) {
    if (mauH[k]) return;
    const t = DM && DM.hieu && DM.hieu[k];
    if (!t || !mach()) return;
    mauH[k] = { cho: 1 };
    layTep(t).then((b) => giaiMa(ac, b)).then((b) => {
      // đầu tệp có một nhịp mốc ở 50 ms: đo lệch để cắt đúng trên mọi trình duyệt
      const d = b.getChannelData(0), n = Math.min(d.length, Math.floor(b.sampleRate * 0.17));
      let lech = 0;
      for (let i = 0; i < n; i++) if (Math.abs(d[i]) > 0.3) { lech = i / b.sampleRate - 0.05; break; }
      const m = k === "chung" ? {} : [];
      t.m.forEach(([x, s, l]) => (k === "chung" ? (m[x] = [s + lech, l]) : m.push([x, s + lech, l])));
      mauH[k] = { m, b };
    }).catch(() => delete mauH[k]);
  }
  let soTieng = 0;
  const lechL = () => (Math.random() - 0.5) * 0.36;
  function phatMau(b, tu, dai, t, v, tl, o) {
    if (soTieng > 40) return;
    const s = ac.createBufferSource(), g = ac.createGain(), t0 = ac.currentTime + t;
    let ra = g;
    s.buffer = b;
    s.playbackRate.value = tl;
    if (o && o.uon) s.playbackRate.setTargetAtTime(tl * Math.pow(2, o.uon / 12), t0 + 0.05, 0.06);
    g.gain.value = v;
    if (o && o.ngat) g.gain.setTargetAtTime(0, t0 + o.ngat, 0.035);
    if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = (o && o.pan) || lechL(); g.connect(p); ra = p; }
    s.connect(g);
    ra.connect(busH);
    soTieng++;
    s.onended = () => { soTieng--; try { ra.disconnect(); } catch (e) {} };
    s.start(t0, Math.max(0, tu), dai);
  }
  // Dự phòng khi mẫu chưa tải xong: tổng hợp nhẹ
  function tongHop(n, t, v, o) {
    const t0 = ac.currentTime + t, f = 440 * Math.pow(2, (n - 69) / 12);
    [[1, 0.5, 0.45], [2, 0.14, 0.25], [3.01, 0.07, 0.12]].forEach(([k, a, d]) => {
      if (f * k > 8000) return;
      const x = ac.createOscillator(), g = ac.createGain(), q = o && o.ngat ? Math.min(d, o.ngat) : d;
      x.frequency.value = f * k;
      g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(a * v * 0.45, t0 + 0.004); g.gain.setTargetAtTime(0, t0 + 0.004, q / 3);
      x.connect(g); g.connect(busH); x.start(t0); x.stop(t0 + q * 2.2);
    });
  }
  function boTieng(id, giong) {
    const M = mauH[id], C = mauH.chung;
    return {
      not(bac, t, v, o) { // bậc trên thang ngũ cung, 0 là chủ âm quãng giữa
        const P = NGU[giong.m], n = giong.goc + P[((bac % 5) + 5) % 5] + 12 * Math.floor(bac / 5);
        if (!M || !M.b) return tongHop(n, t, v, o);
        const x = M.m.reduce((a, c) => (Math.abs(c[0] - n) < Math.abs(a[0] - n) ? c : a));
        phatMau(M.b, x[1], x[2], t, v, Math.pow(2, (n - x[0]) / 12), o);
      },
      chung(ten, t, v, tl, o) {
        if (C && C.b && C.m[ten]) phatMau(C.b, C.m[ten][0], C.m[ten][1], t, v, tl || 1, o);
        else if (["bup", "bup2", "go", "tich", "tich2", "lach", "cac", "con", "cai"].includes(ten)) tongHop({ cai: 38, con: 50, cac: 84, tich: 86, tich2: 91, lach: 80, go: 70, bup: 69, bup2: 76 }[ten], t, v * 0.8, { ngat: 0.04 });
      }
    };
  }
  /* Câu nhạc riêng của từng chủ đề. Mỗi phần tử: [bậc hoặc tên tiếng chung, giây, lực, {ngat, uon}] */
  const DUNG = {
    sandau: [["cac", 0, 0.25], [3, 0, 0.55], [5, 0.07, 0.65], [7, 0.14, 0.72], [8, 0.2, 0.95]],               // nhạc hiệu rút gọn
    phoden: [[2, 0, 0.45], [3, 0.034, 0.5], [4, 0.068, 0.55], [5, 0.102, 0.95], [7, 0.25, 0.5]],              // vuốt đàn tranh
    gatroi: [[5, 0, 0.8], [10, 0.09, 0.85], [10, 0.27, 0.3], [10, 0.45, 0.12]],                                // nhảy quãng tám, vọng lại
    domdom: [[5, 0, 0.75], [7, 0.075, 0.75], [8, 0.15, 0.95]],
    vinhdem: [["nuoc", 0, 0.35], [5, 0.02, 0.85], [8, 0.11, 0.95]],
    sanhe: [["bung", 0, 0.5], [5, 0, 0.5, { ngat: 0.07 }], [7, 0, 0.45, { ngat: 0.07 }], [5, 0.13, 0.55], [7, 0.13, 0.5], [9, 0.13, 0.55]], // hai nhát kèn
    chuyentau: [[2, 0, 0.45], [4, 0.02, 0.5], [5, 0.04, 0.55], [7, 0.06, 0.75], [10, 0.17, 0.6]],              // quạt ghi-ta
    hoanglien: [[5, 0, 0.45, { ngat: 0.05 }], [7, 0.05, 0.8], [8, 0.17, 0.95]],
    caythan: [[5, 0, 0.6, { ngat: 0.08 }], [6, 0.06, 0.65, { ngat: 0.08 }], [7, 0.12, 0.7, { ngat: 0.08 }], [9, 0.18, 0.95]], // nhón chân đi lên
    dentroi: [[3, 0, 0.45], [5, 0.045, 0.5], [7, 0.09, 0.6], [8, 0.135, 0.7], [10, 0.18, 0.85]],
    vucsau: [[5, 0, 0.75], [9, 0.12, 0.85]],
    trongtran: [["cac", 0, 0.4], [5, 0, 0.7, { ngat: 0.09 }], [5, 0.08, 0.7, { ngat: 0.09 }], [8, 0.16, 0.95], ["con", 0.16, 0.4]],
    vuan: [["bung", 0, 0.55], [4, 0, 0.6], [7, 0.1, 0.65], [9, 0.16, 0.85]],
    thuongcang: [[7, 0, 0.5, { ngat: 0.06 }], [7, 0.05, 0.55, { ngat: 0.06 }], [8, 0.1, 0.6, { ngat: 0.06 }], [9, 0.15, 0.95]],
    sanh: [[5, 0, 0.75], [7, 0.065, 0.8], [9, 0.13, 0.95]]
  };
  const SAI = { // hai nốt đi xuống, êm, không trách
    phoden: [[4, 0, 0.45, { uon: -1 }], [2, 0.17, 0.42]],
    gatroi: [[4, 0, 0.45, { ngat: 0.12 }], [2, 0.13, 0.42]],
    vinhdem: [[4, 0, 0.5], [2, 0.15, 0.45], ["nuoc", 0.15, 0.15]],
    sanhe: [[3, 0, 0.4, { uon: -0.6 }], [1, 0.19, 0.38, { uon: -1.2 }]],
    hoanglien: [[4, 0, 0.45], [2, 0.18, 0.42, { uon: -0.7 }]],
    trongtran: [["cac", 0, 0.25], [3, 0.03, 0.42], [2, 0.16, 0.42]],
    vuan: [[4, 0, 0.45], [3, 0.12, 0.35], [2, 0.24, 0.42]],
    thuongcang: [[4, 0, 0.42, { uon: -1 }], [2, 0.16, 0.42]],
    khac: [[4, 0, 0.45], [2, 0.14, 0.42]]
  };
  const nn = (n) => Math.floor(Math.random() * n);
  let buocCong = 0, lucCong = -9, buocVao = 0;
  const choi = (k, ds, v, dich, cham) => ds.forEach(([x, t, l, o]) => (typeof x === "string" ? k.chung(x, t * (cham || 1), l * v, 0, o) : k.not(x + (dich || 0), t * (cham || 1), l * v, o)));
  const HIEU = {
    bam: (k) => k.chung("go", 0, 0.7),
    chon: (k) => (k.chung("bup", 0, 0.5), k.not(7, 0.02, 0.32, { ngat: 0.12 })),
    dung: (k, o) => choi(k, DUNG[k.id] || DUNG.sanh, 0.95, [0, 0, 1, 2][nn(4)]),
    sai: (k) => choi(k, SAI[k.id] || SAI.khac, 0.9),
    cong(k) { // điểm chạy lên: gọi liên tiếp thì nốt leo dần
      const t = ac.currentTime;
      buocCong = t - lucCong < 0.45 ? Math.min(9, buocCong + 1) : 0;
      lucCong = t;
      k.not(5 + buocCong, 0, 0.26, { ngat: 0.07 });
    },
    chuoi(k, o) {
      const c = Math.max(2, Math.min(8, o.bac || 2)), d = Math.min(c, 5);
      for (let i = 0; i <= d; i++) k.not(4 + i + Math.max(0, c - 5), i * 0.058, 0.42 + i * 0.09, i < d ? { ngat: 0.14 } : null);
      k.not(9 + Math.max(0, c - 5), d * 0.058, 0.5);
      if (c >= 4) k.chung("lanh", d * 0.058, 0.35);
      if (c >= 6) k.chung("choe", 0.05, 0.45);
    },
    len: (k) => (k.chung("vut", 0, 0.32), choi(k, [[4, 0.04, 0.45, { ngat: 0.14 }], [5, 0.11, 0.5, { ngat: 0.14 }], [7, 0.18, 0.75]], 1)),
    xuong: (k) => (k.chung("vut2", 0, 0.28), choi(k, [[6, 0.03, 0.4, { ngat: 0.16 }], [5, 0.13, 0.38, { ngat: 0.16 }], [3, 0.24, 0.42]], 1)),
    trai: (k) => (choi(k, [[5, 0, 0.6], [7, 0.1, 0.65], [8, 0.2, 0.7], [10, 0.32, 0.95], [7, 0.32, 0.5], [5, 0.32, 0.5]], 1), k.chung("choe", 0.3, 0.6), k.chung("con", 0.32, 0.3)),
    dich(k) {
      choi(k, [[2, 0, 0.5], [4, 0.07, 0.55], [5, 0.14, 0.6], [7, 0.21, 0.65], [9, 0.28, 0.7], [10, 0.35, 0.8]], 1);
      choi(k, [[5, 0.55, 0.6], [7, 0.55, 0.6], [9, 0.55, 0.65], [12, 0.55, 0.85], [10, 0.86, 0.4], [12, 0.98, 0.5]], 1);
      k.chung("cai", 0.55, 0.55); k.chung("choe", 0.52, 0.9); k.chung("vo", 0.86, 0.3); k.chung("vo", 0.98, 0.35); k.chung("lanh", 0.6, 0.4);
    },
    dem: (k, o) => (o.bac != null && o.bac <= 3 ? (k.chung("tich2", 0, 0.9), k.not(10, 0, 0.3, { ngat: 0.1 })) : k.chung("tich", 0, 0.7)),
    batdau: (k) => (choi(k, [[5, 0, 0.6, { ngat: 0.1 }], [5, 0.13, 0.6, { ngat: 0.1 }], [7, 0.26, 0.65, { ngat: 0.1 }], [10, 0.4, 0.95], [7, 0.4, 0.6], [5, 0.4, 0.6]], 1), k.chung("cai", 0.4, 0.5), k.chung("choe", 0.38, 0.6)),
    het: (k) => (k.chung("chieng", 0, 0.75), choi(k, [[7, 0.1, 0.4], [5, 0.34, 0.42], [2, 0.6, 0.5]], 1)),
    vao(k) { // mỗi bạn vào phòng là một nốt trong câu nhạc
      const c = [5, 7, 8, 7, 9, 8, 10, 9, 7, 8, 5, 7][buocVao++ % 12];
      k.chung("bup", 0, 0.42); k.not(c, 0.03, 0.55);
    },
    ra: (k) => (k.chung("bup", 0, 0.3, 0.75), k.not(4, 0.03, 0.3, { ngat: 0.14 })),
    nhan: (k) => (k.chung("vut", 0, 0.4), k.chung("lanh", 0.2, 0.7), choi(k, [[7, 0.16, 0.5], [9, 0.22, 0.55], [10, 0.28, 0.6], [12, 0.34, 0.8]], 1)),
    quay(k, o) { // vòng quay chậm dần
      const T = Math.max(0.8, o.dai || 1.7), n = Math.round(9 * T);
      for (let i = 0; i < n; i++) k.chung("lach", T * Math.pow(i / n, 1.75), 0.4 + 0.45 * (i / n), 1 + 0.12 * (1 - i / n));
      k.chung("tich2", T, 0.8); k.not(10, T, 0.6);
    },
    trong: (k, o) => (o.bac === 2 ? k.chung("cac", 0, 0.9) : o.bac === 1 ? k.chung("con", 0, 0.9, 1 + (Math.random() - 0.5) * 0.04) : k.chung("cai", 0, 1, 1 + (Math.random() - 0.5) * 0.03)),
    mo: (k) => (k.chung("vut", 0, 0.5), choi(k, [[5, 0.14, 0.5], [9, 0.2, 0.6]], 1))
  };
  const CACH = { cong: 0.028, trong: 0.02, bam: 0.03, lach: 0 }; // khoảng cách ngắn nhất giữa hai lần cùng tên (giây)
  let cdH = "sanh";
  const luc = {};
  function hieu(ten, o) {
    o = o || {};
    if (nho.h || !HIEU[ten] || !mach()) return;
    if (ac.state !== "running") return void (daMo && danhThuc());
    const t = ac.currentTime;
    if (luc[ten] && t - luc[ten] < (CACH[ten] || 0.05)) return;
    luc[ten] = t;
    const id = ma(o.cd || (dang && dang.id) || (can && can.id) || cdH);
    if (DM) { taiHieu("chung"); taiHieu(id); } else danhMuc().then(() => { taiHieu("chung"); taiHieu(id); }).catch(() => {});
    const B = dang && dang.id === id ? dang.B : bai(id), G = B ? muc(B.gd, dang && dang.B === B ? viTri() : B.dau) || [0, B.g, B.m] : [0, 0, 0];
    let goc = 60 + G[1];
    if (goc > 66) goc -= 12; // chủ âm từ Sol 3 tới Fa thăng 4
    const k = boTieng(id, { goc, m: G[2] ? 1 : 0 });
    k.id = id;
    const cu = busH;
    if (o.to != null && o.to !== 1) { busH = ac.createGain(); busH.gain.value = o.to; busH.connect(cu); }
    try { HIEU[ten](k, o); } finally { if (busH !== cu) { const x = busH; busH = cu; setTimeout(() => x.disconnect(), 5000); } }
  }

  /* ---------- Khúc ngắn ---------- */
  const khoK = {};
  const taiKhuc = (ten) => khoK[ten] || (khoK[ten] = danhMuc().then((d) => { const t = (d.khuc || {})[ten]; if (!t) throw new Error("Chưa có khúc " + ten); return layTep(t).then((b) => giaiMa(ac, b)).then((b) => ({ t, b })); }).catch((e) => { delete khoK[ten]; throw e; }));
  function khuc(ten, o) {
    const T = DM && DM.khuc && DM.khuc[ten], kq = { dai: T ? T.dai : { nhachieu: 3.8, vinhdanh: 9.5, demnguoc: 4.6, xungtran: 8 }[ten] || 5, moc: ten === "demnguoc" ? [0, 1, 2, 3] : [0], dung() {} };
    if (!mach() || nho.n) return kq;
    let bo = false, x = null;
    const hen = [];
    toi(busK.gain, 0.12, 0.35);
    const nha = () => toi(busK.gain, 1, 1.2);
    kq.dung = () => { if (bo) return; bo = true; hen.forEach(clearTimeout); if (x) thoi(x, 0.4); nha(); };
    const t0 = ac.currentTime;
    taiKhuc(ten).then(({ t, b }) => {
      if (bo) return;
      const s = ac.createBufferSource(), g = ac.createGain(), tre = ac.currentTime - t0;
      if (ten === "demnguoc" && tre > 0.25) throw new Error("tải chậm"); // đếm ngược phải khớp hình
      s.buffer = b; g.gain.value = (o && o.to) || 0.8; s.connect(g); g.connect(busN); s.start(0, t.dau || 0);
      x = { src: s, g };
      hen.push(setTimeout(kq.dung, (t.dai - 0.6) * 1000));
    }).catch(() => {
      if (bo) return;
      const da = (ac.currentTime - t0) * 1000;
      if (ten === "demnguoc") [0, 1, 2].forEach((i) => i * 1000 >= da - 60 && hen.push(setTimeout(() => hieu("dem", { bac: 3 - i }), Math.max(0, i * 1000 - da)))), hen.push(setTimeout(() => hieu("batdau"), Math.max(0, 2600 - da)));
      else hieu("dich");
      hen.push(setTimeout(kq.dung, Math.max(500, kq.dai * 1000 - da)));
    });
    return kq;
  }

  /* ---------- Mặt ngoài ---------- */
  const AN = {
    phat(id, o) {
      o = Object.assign({ vao: 900, to: 0.55, tu: 0 }, o);
      if (!id) return AN.dung(o);
      can = { id: ma(id), vao: o.vao, to: o.to, tu: o.tu, moc: o.moc || 0, gio: o.gio || null };
      cdH = can.id;
      if (!mach()) return;
      AN.chuanBi(can.id, { nhac: !nho.n });
      if (ac.state !== "running") danhThuc(); // được phép thì onstatechange sẽ gọi batNhac, không thì chờ lần chạm đầu
      batNhac();
    },
    dung(o) {
      can = null; lan++;
      const x = dang;
      dang = null;
      if (x) thoi(x, ((o && o.ra) || 700) / 1000);
    },
    to(v) { if (can) can.to = v; if (dang) toi(dang.g.gain, v, 0.3); },
    diu(on) {
      diuOn = !!on;
      if (!mach()) return;
      if (on) napLang();
      apDiu(on ? 0.9 : 1.1);
    },
    hieu,
    khuc,
    chuanBi(id, o) {
      const k = ma(id);
      cdH = k;
      if (!mach()) return Promise.resolve();
      return danhMuc().then(() => {
        taiHieu("chung"); taiHieu(k);
        const B = o && o.nhac && bai(k);
        return B ? taiBai(B).then(() => {}) : undefined;
      }).catch(() => {});
    },
    taiKhuc: (ten) => { if (mach()) taiKhuc(ten).catch(() => {}); },
    tat(on, loai) {
      on = on === undefined ? true : !!on;
      if (loai !== "hieu") { nho.n = on ? 1 : 0; nho.ep = on ? 0 : 1; loaIphone(); }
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
    amLuong(v) {
      if (v === undefined) return nho.v;
      nho.v = Math.max(0, Math.min(1, +v || 0));
      ghi();
      if (ac) toi(tong.gain, nho.v * 0.85, 0.15);
      return nho.v;
    },
    vuaMo: () => performance.now() - lucMo < 700,
    dangPhat: () => (dang ? dang.id : can ? can.id : ""),
    nhip() {
      if (!dang || !ac || ac.state !== "running") return null;
      const B = dang.B, t = viTri(), n = B.n || 4;
      let p; // số phách kể từ ô nhịp đầu
      if (B.o && B.o.length > 2) { // bài thu ngoài: nhịp thật từng ô
        const O = B.o;
        let i = 0, j = O.length - 1;
        while (i < j - 1) { const q = (i + j) >> 1; if (O[q] <= t) i = q; else j = q; }
        p = (i + (t - O[i]) / (O[i + 1] - O[i])) * n;
      } else p = ((t - (B.p0 == null ? B.dau : B.p0)) * B.bpm) / 60;
      const d = muc(B.d, t), g = muc(B.gd, t);
      return { bpm: B.bpm, phach: ((p % 1) + 1) % 1, so: Math.floor(p), o: Math.floor(p / n), doan: d ? d[1] : "", giong: g ? g[1] : B.g, t: t - B.dau, L: B.b - B.dau };
    },
    ds: () => Object.keys(HIEU),
    ma,
    danhMuc,
    get ctx() { return ac; },
    get ra() { return tong; }
  };
  L360.AN = AN;
})();
