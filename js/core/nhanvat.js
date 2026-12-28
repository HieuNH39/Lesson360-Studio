/* 360° Arena – lớp chuyển L360.NV: mã cũ (tủ đồ, sân khấu, bảng xếp hạng…) gọi như trước nhưng chạy bằng nhân vật Tò He (js/core/tohe.js).
   Mã nhân vật: "@" + mỗi khe một kí tự base36 (đúng luật Firebase arena/look: tối đa 18 kí tự). Mười ba khe đầu giữ thứ tự, số thứ tự và bậc giá cũ nên ví xu,
   món đã mua, mã cũ vẫn dùng được; khe mới (quần, giày, vòng tay) nằm cuối, mã cũ ngắn hơn thì hiểu là 0. Viết mới thì gọi thẳng L360.TH. */
(function () {
  const L360 = window.L360, TH = L360.TH, NV = {};
  NV.PRICE = TH.GIA;
  NV.SLOTS = TH.SLOTS;
  NV.ID = TH.ID;
  NV.MAU = TH.MAU;
  NV.item = (s, i) => TH.mon(s, i);
  NV.price = (s, i) => TH.gia(s, i);
  NV.parse = (code) => { const o = TH.doc(code); return TH.SLOTS.map((s) => o[s[0]] || 0); };
  NV.code = (c) => "@" + TH.ma(Object.fromEntries(TH.SLOTS.map((s, i) => [s[0], c[i] || 0]))).slice(1);
  NV.fromOld = (k) => NV.parse(k);
  NV.rand = () => "@" + TH.rand().slice(1);
  // Bộ vẽ cũ (trò chơi chen giữa câu) chỉ có hình của danh mục trước: quy về món còn tồn tại
  const GIOI = { da: 10, loai: 14, toc: 20, mautoc: 10, mat: 8, mieng: 4, ao: 36, mauao: 10, mu: 32, kinh: 7, lung: 20, thu: 14, hieu: 15 };
  NV.tach = (code) => { const o = TH.doc(code), c = {}; Object.keys(GIOI).forEach((k) => (c[k] = o[k] % GIOI[k])); c.dang = "thang"; return c; };

  /* act: "" cả người, "dau" cận mặt, "mon" đầu cỡ lớn, "gan" sát người, "vui" và "lon" mừng, "to" cả người cỡ lớn, "buon" */
  const KIEU = { "": ["than", "thuong"], to: ["than", "thuong"], dau: ["dau", "thuong"], mon: ["dau", "thuong"], gan: ["sat", "thuong"], vui: ["than", "reo"], lon: ["than", "vui"], buon: ["than", "buon"] };
  const kieu = (act) => KIEU[act] || KIEU[""];
  NV.svg = (code, act = "") => { const [khung, tt] = kieu(act), v = TH.KHUNG[khung]; return TH.svg(code, { khung, tt, co: v[2] * 2 }); };
  NV.anh = (code, act = "", co = 300) => { let [khung, tt] = kieu(act); const o = TH.doc(code); if (khung === "sat" && (o.thu || o.hieu || [5, 9, 10, 13, 18].includes(o.lung))) khung = "than"; // cánh, cờ, bạn đồng hành cần khung rộng
    return TH.anh(code, { khung, tt, co }); };
  NV.html = (code, size = 48, act = "") => {
    if (!act && size <= 64) act = "dau";
    return `<span class="ar-av nv ${size <= 64 ? "nvh" : ""}" style="width:${size}px;height:${size}px"><img src="${NV.anh(code, act, size)}" alt="" draggable="false"></span>`;
  };
  NV.png = (code, w = 1000) => TH.png(code, w, { tt: "thuong" });
  // Nhân vật cử động: nhay (đúng), buon (sai), vay (chạm vào), xoay (vừa mặc thử)
  NV.live = async (el, code, { zoom = 1 } = {}) => {
    const b = document.createElement("div");
    b.className = "nv-song";
    if (zoom !== 1) b.style.transform = `scale(${zoom})`;
    el.innerHTML = "";
    el.append(b);
    const s = TH.song(b, code, { khung: "than" }), LAM = { nhay: ["reo", 1800], buon: ["buon", 2400], vay: ["vay", 1700], xoay: ["vui", 1300] };
    const act = (n) => { const x = LAM[n]; x && s.doi(x[0], { giu: x[1] }); };
    b.onclick = () => act("vay");
    return { set: (c) => (s.dat(c), Promise.resolve()), act, stop: () => s.huy() };
  };
  L360.NV = NV;
})();
