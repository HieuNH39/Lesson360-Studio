/* 360° Arena – bối cảnh (chủ đề). Mỗi chủ đề là một thế giới riêng: ảnh lớp vẽ sẵn (assets/canh, sinh bằng tools/canh) + phần động
   vẽ bằng canvas (js/canh/<mã>.js, chỉ tải khi cần) + bảng màu cho giao diện. Khung vẽ chuẩn: ngang 1600×900, dọc 900×1600.
   Hợp đồng: Canh.ds, get, anh, dung, duong. Phần thêm: Canh.cho (chỗ đứng ở phòng chờ), dung().khung/.vt/.lop. */
(function () {
  const L360 = (window.L360 = window.L360 || {});
  const Canh = (L360.Canh = L360.Canh || {});
  const BAN = "1";
  const goc = (() => { const s = document.currentScript; return s && s.src ? s.src.replace(/js\/core\/canh\.js.*$/, "") : ""; })();

  /* ---------- Bảng màu ----------
     nen, nen2: nền trang khi ảnh chưa kịp tải · phien: phiến câu hỏi · chu: chữ (đọc được trên phien, cả bốn ô, dung và sai) · chu2: chữ phụ trên phien
     nhan, nhan2: màu nhấn · chuNhan: chữ đặt trên nhan · o: bốn phiến đáp án · dung, sai: phiến khi đúng, sai · dungS, saiS: xanh, đỏ sáng rõ cho thanh điểm, con số trên phien · vien: nét viền mảnh */
  const DS = [
    { id: "phoden", khu: "nhip", ten: "Phố đèn lồng", mo: "Phố cổ sau cơn mưa đêm, đèn lồng soi xuống mặt đường còn ướt", toi: true,
      mau: { nen: "#0C1A22", nen2: "#17343A", phien: "#12242B", chu: "#FFF3DC", chu2: "#C9D3C6", nhan: "#F2A93B", nhan2: "#E4603F", chuNhan: "#2A1405", vien: "#3E5A5C", o: ["#73303F", "#83501F", "#5F5A25", "#285C55"], dung: "#1F7046", sai: "#A33A33", dungS: "#5FD08C", saiS: "#FF8A78" } },
    { id: "gatroi", khu: "nhip", ten: "Ga trời", mo: "Nhà ga vòm kính giữa vũ trụ, tàu sao chạy qua hành tinh có vành", toi: true,
      mau: { nen: "#0B1524", nen2: "#17324A", phien: "#101F33", chu: "#F3F6F4", chu2: "#B7C7D3", nhan: "#FF9A6B", nhan2: "#6FD6D0", chuNhan: "#2B1108", vien: "#35506B", o: ["#1D5A68", "#2B4C7C", "#565069", "#7C4736"], dung: "#1C7056", sai: "#A23C40", dungS: "#5CD6A8", saiS: "#FF8E86" } },
    { id: "domdom", khu: "nhip", ten: "Rừng đom đóm", mo: "Khoảng trống giữa rừng già, đom đóm chớp theo nhau trên mặt suối", toi: true,
      mau: { nen: "#08170F", nen2: "#153524", phien: "#0F2419", chu: "#F6F7DF", chu2: "#BFD0B0", nhan: "#D6E65A", nhan2: "#5CC79A", chuNhan: "#1C2406", vien: "#365840", o: ["#4F5B20", "#27623A", "#175D57", "#654A2B"], dung: "#2A7431", sai: "#9E4031", dungS: "#8BDB72", saiS: "#FF9279" } },
    { id: "vinhdem", khu: "nhip", ten: "Vịnh đêm", mo: "Đáy vịnh phát sáng, sứa và đàn cá thắp đèn quanh con tàu cổ", toi: true,
      mau: { nen: "#04141F", nen2: "#0A3A4A", phien: "#08202D", chu: "#EAFBF8", chu2: "#A9CDD0", nhan: "#4FE3D0", nhan2: "#FF9C7E", chuNhan: "#03241F", vien: "#24566A", o: ["#0D5A6E", "#1A4B7E", "#1B6055", "#74424F"], dung: "#11725A", sai: "#A33E4A", dungS: "#55E0AE", saiS: "#FF9091" } },
    { id: "sanhe", khu: "nhip", ten: "Sân bóng hè phố", mo: "Sân bóng rổ trong khu tập thể, nắng cuối ngày đổ dài trên nền sân", toi: false,
      mau: { nen: "#F3B27A", nen2: "#C9604A", phien: "#FFF5E6", chu: "#2C1A20", chu2: "#6B4A48", nhan: "#C2421B", nhan2: "#1F7F86", chuNhan: "#FFF8EE", vien: "#E3BE98", o: ["#FBC9A0", "#F5DC9C", "#E9C6C6", "#BFDDD4"], dung: "#A5DDAF", sai: "#F79C89", dungS: "#1B7A44", saiS: "#B8321F" } },
    { id: "chuyentau", khu: "nhip", ten: "Chuyến tàu xuyên Việt", mo: "Ngồi bên cửa sổ tàu, cảnh đất nước trôi từ Bắc vào Nam", toi: false,
      mau: { nen: "#CFE6E6", nen2: "#5E9C8F", phien: "#FBF8EC", chu: "#17313A", chu2: "#4C666A", nhan: "#0E6A5B", nhan2: "#D98718", chuNhan: "#F7FFF9", vien: "#C9D6C4", o: ["#CDE6C8", "#BEDDEA", "#F3E1AC", "#EBCBB2"], dung: "#9EDCAB", sai: "#F3A999", dungS: "#17794A", saiS: "#B63A24" } },
    { id: "hoanglien", khu: "tinh", ten: "Đỉnh Hoàng Liên", mo: "Từ ruộng bậc thang qua rừng già, vượt biển mây lên đỉnh núi", toi: true,
      mau: { nen: "#13283A", nen2: "#C98A63", phien: "#14293A", chu: "#F7F2E2", chu2: "#BCCBCD", nhan: "#FFC15A", nhan2: "#E9694F", chuNhan: "#2B1804", vien: "#3C5A6B", o: ["#2C5F47", "#2C5675", "#7A5522", "#7B3F3C"], dung: "#24724A", sai: "#A33F33", dungS: "#6AD592", saiS: "#FF9179" } },
    { id: "caythan", khu: "tinh", ten: "Cây thần", mo: "Leo thân cây khổng lồ, qua nhà nấm và cầu dây lên tán mây", toi: true,
      mau: { nen: "#132219", nen2: "#7C8F3C", phien: "#1D2A1C", chu: "#FFF6DA", chu2: "#CBD2AE", nhan: "#FFCB52", nhan2: "#F0824A", chuNhan: "#2C1C03", vien: "#4B5F39", o: ["#6A5120", "#3C612A", "#1D6054", "#83482A"], dung: "#2E7433", sai: "#A4412F", dungS: "#94DB6B", saiS: "#FF9777" } },
    { id: "dentroi", khu: "tinh", ten: "Đèn trời", mo: "Khinh khí cầu mang đèn bay qua từng tầng trời", toi: true,
      mau: { nen: "#142143", nen2: "#E08A5A", phien: "#18264A", chu: "#FFF4DF", chu2: "#C2CADB", nhan: "#FFB44F", nhan2: "#F2705A", chuNhan: "#2E1604", vien: "#43578A", o: ["#2C4E86", "#1C6374", "#854A33", "#6E5726"], dung: "#207053", sai: "#A73F41", dungS: "#66D7A4", saiS: "#FF938A" } },
    { id: "vucsau", khu: "tinh", ten: "Vực sâu", mo: "Tàu lặn nổi dần từ đáy đại dương lên mặt biển đầy nắng", toi: true,
      mau: { nen: "#031019", nen2: "#0F7E8E", phien: "#06232F", chu: "#ECFBF6", chu2: "#A8CCCE", nhan: "#FFD25A", nhan2: "#38C9C2", chuNhan: "#2A1D02", vien: "#1F5868", o: ["#0C5868", "#124D7A", "#3F5E2E", "#744728"], dung: "#0F7257", sai: "#A33F3A", dungS: "#55DDA9", saiS: "#FF9384" } }
  ].map((x) => ({ ...x, nhac: x.id }));
  // Chủ đề cũ (phiên, báo cáo trước 12/2026) → thế giới mới gần nhất
  const CU = { vutru: "gatroi", tet: "phoden", noel: "domdom", fpt: "sanhe", kinhbac: "phoden", trungthu: "phoden", bien: "vinhdem", rung: "domdom", aicap: "chuyentau", neon: "gatroi", nui: "hoanglien", leo: "hoanglien", dinh: "hoanglien" };
  const M = new Map(DS.map((x) => [x.id, x]));
  Canh.CU = CU;
  Canh.ds = (khu) => DS.filter((x) => !khu || x.khu === khu);
  Canh.get = (id) => M.get(id) || M.get(CU[id]) || DS[0];
  Canh.anh = (id, loai) => `${goc}assets/canh/${Canh.get(id).id}-${{ the: "the", doc: "doc" }[loai] || "nen"}.webp?v=c${BAN}`;

  /* ---------- Đường lên (khu tinh) ----------
     Bốn chặng 0–25–50–75–100 %, mỗi chặng là chuỗi điểm [x, y, cỡ] nối cong; nhân vật đặt gót tại điểm. */
  const DUONG = {
    hoanglien: { ngang: [[[180, 820, 1], [520, 800, 1], [760, 730, .95], [560, 660, .92], [330, 620, .9]], [[330, 620, .9], [560, 575, .86], [860, 560, .84], [1080, 500, .8]], [[1080, 500, .8], [900, 440, .76], [680, 400, .72], [840, 330, .68]], [[840, 330, .68], [980, 290, .64], [900, 220, .6], [820, 150, .6]]] },
    caythan: { ngang: [[[260, 830, 1], [620, 800, 1], [900, 720, .95], [1120, 640, .9]], [[1120, 640, .9], [860, 590, .88], [560, 520, .85], [420, 470, .82]], [[420, 470, .82], [700, 420, .8], [960, 370, .76], [1130, 320, .74]], [[1130, 320, .74], [940, 260, .7], [780, 200, .66], [800, 130, .64]]] },
    dentroi: { ngang: [[[240, 800, 1], [560, 760, 1], [900, 690, .95], [1160, 620, .9]], [[1160, 620, .9], [860, 560, .88], [540, 520, .85], [380, 450, .82]], [[380, 450, .82], [640, 390, .8], [940, 350, .76], [1150, 290, .72]], [[1150, 290, .72], [960, 230, .7], [780, 200, .66], [800, 130, .64]]] },
    vucsau: { ngang: [[[240, 810, 1], [560, 780, 1], [900, 720, .95], [1180, 640, .9]], [[1180, 640, .9], [880, 580, .88], [560, 530, .86], [360, 470, .84]], [[360, 470, .84], [640, 410, .82], [940, 360, .8], [1180, 300, .78]], [[1180, 300, .78], [960, 240, .76], [800, 190, .74], [800, 130, .72]]] }
  };
  Canh.DUONG = DUONG;
  const NHO = {};
  const cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  function dungDuong(ch) {
    return ch.map((P) => {
      const L = [], n = P.length;
      for (let i = 0; i < n - 1; i++) {
        const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n - 1, i + 2)];
        for (let j = i ? 1 : 0; j <= 24; j++) { const t = j / 24; L.push([cr(a[0], b[0], c[0], d[0], t), cr(a[1], b[1], c[1], d[1], t), b[2] + (c[2] - b[2]) * t]); }
      }
      let s = 0;
      L.forEach((q, i) => { if (i) s += Math.hypot(q[0] - L[i - 1][0], q[1] - L[i - 1][1]); q[3] = s; });
      return { L, dai: s };
    });
  }
  Canh.duong = (id, doc) => {
    const c = Canh.get(id), key = c.id + (doc ? "-doc" : "");
    if (NHO[key]) return NHO[key];
    let g = DUONG[c.id];
    if (!g) g = DUONG.hoanglien;
    let ch = doc ? g.doc : g.ngang;
    if (!ch) ch = g.ngang.map((s) => s.map(([x, y, k]) => [450 + (x - 760) * 0.62, y * 1.62 + 90, k * 1.05])); // tạm khi chưa vẽ bản dọc
    const S = dungDuong(ch);
    const vt = (p) => {
      p = Math.max(0, Math.min(1, +p || 0));
      const i = Math.min(3, Math.floor(p * 4)), g2 = S[i], d = (p * 4 - i) * g2.dai, L = g2.L;
      let a = 0, b = L.length - 1;
      while (b - a > 1) { const m = (a + b) >> 1; L[m][3] <= d ? (a = m) : (b = m); }
      const A = L[a], B = L[b], t = (d - A[3]) / Math.max(1e-6, B[3] - A[3]);
      return { x: A[0] + (B[0] - A[0]) * t, y: A[1] + (B[1] - A[1]) * t, k: A[2] + (B[2] - A[2]) * t, huong: B[0] >= A[0] ? 1 : -1, goc: Math.atan2(B[1] - A[1], B[0] - A[0]) };
    };
    return (NHO[key] = { vt, trai: [0, 0.25, 0.5, 0.75, 1], w: doc ? 900 : 1600, h: doc ? 1600 : 900 });
  };

  /* ---------- Dựng cảnh ---------- */
  const calm = () => !!(window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches);
  Canh.dung = (el, id, o = {}) => {
    const c = Canh.get(id), m = c.mau, d = document.createElement("div");
    d.className = "canh canh-" + c.id;
    d.style.cssText = `position:absolute;inset:0;overflow:hidden;background:linear-gradient(${m.nen},${m.nen2})`;
    if (getComputedStyle(el).position === "static") el.style.position = "relative";
    el.prepend(d);
    let K = { s: 1, x: 0, y: 0, w: 0, h: 0, doc: false };
    const co = () => {
      const w = el.clientWidth || innerWidth, h = el.clientHeight || innerHeight, doc = h > w * 1.05, W = doc ? 900 : 1600, H = doc ? 1600 : 900, s = Math.max(w / W, h / H);
      K = { s, x: (w - W * s) / 2, y: (h - H * s) / 2, w, h, doc };
      d.style.backgroundImage = `url("${Canh.anh(c.id, doc ? "doc" : "nen")}")`;
      d.style.backgroundSize = "cover";
      d.style.backgroundPosition = "center";
      o.khiCo && o.khiCo(K);
    };
    co();
    const ro = window.ResizeObserver ? new ResizeObserver(co) : null;
    ro ? ro.observe(el) : addEventListener("resize", co);
    return {
      id: c.id, el: d,
      khung: () => ({ ...K }),
      // Điểm trên đường (0..1) → toạ độ điểm ảnh trong el, kèm cỡ đã nhân theo khung
      vt: (p) => { const q = Canh.duong(c.id, K.doc).vt(p); return { ...q, x: K.x + q.x * K.s, y: K.y + q.y * K.s, k: q.k * K.s }; },
      nhan: () => {}, ngung: () => {},
      huy: () => { ro ? ro.disconnect() : removeEventListener("resize", co); d.remove(); }
    };
  };
  Canh.yen = calm;
})();
