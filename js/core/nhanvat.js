/* 360° Arena – nhân vật của học sinh: danh mục món đồ, mã nhân vật, ảnh và hình động.
   Mã nhân vật: "@" + mỗi khe một kí tự base36, ví dụ "@1021004100000". Nét vẽ nằm ở js/core/ve2d.js (đầu, tóc, mặt) và js/core/ve2dao.js (thân, trang phục, đồ mang theo).
   Mọi hình là SVG do dự án tự vẽ nên nét ở mọi cỡ, hiện ngay, không cần WebGL. */
(function () {
  const L360 = window.L360;
  const V = L360.VE2;
  const NV = {};
  NV.PRICE = { 0: 0, a: 50, b: 100, c: 200, d: 400, e: 800 };
  const free = (l) => l.map((n) => [n, "0"]);
  NV.SLOTS = [
    ["da", "Màu da", free(["Sáng", "Hồng", "Vàng", "Mật ong", "Bánh mật", "Nâu", "Nâu đậm", "Xanh lá", "Xanh trời", "Tím"])],
    ["loai", "Nhân vật", [["Học sinh", "0"], ["Mèo đen", "b"], ["Gấu trúc", "b"], ["Thỏ", "b"], ["Robot", "c"], ["Người ngoài hành tinh", "c"], ["Cáo", "c"], ["Chú Tễu", "b"], ["Hổ", "b"], ["Cú mèo", "c"], ["Rồng", "d"], ["Trâu", "b"], ["Voi", "b"], ["Khỉ", "b"]]],
    ["toc", "Kiểu tóc", [["Tóc ngắn", "0"], ["Mái bằng", "0"], ["Tóc bob", "0"], ["Đuôi ngựa", "0"], ["Hai bím", "0"], ["Cắt ngắn", "0"], ["Tóc xoăn", "a"], ["Tóc dài", "a"], ["Vuốt dựng", "a"], ["Búi tó", "a"], ["Mohican", "b"], ["Hai búi", "b"], ["Vuốt ngược", "a"], ["Tỉa lớp", "a"], ["Tết vương miện", "b"], ["Đuôi ngựa lệch", "a"], ["Xoăn lọn dài", "b"], ["Hai đuôi ngựa", "b"], ["Rẽ ngôi Hàn", "a"], ["Mái ngang, suôn dài", "b"]]],
    ["mautoc", "Màu tóc", [["Đen", "0"], ["Nâu", "0"], ["Hạt dẻ", "0"], ["Vàng", "a"], ["Đỏ", "a"], ["Hồng", "a"], ["Tím", "a"], ["Xanh biển", "a"], ["Xanh lá", "a"], ["Bạc", "b"]]],
    ["mat", "Mắt", [["Tròn", "0"], ["Cười", "a"], ["Long lanh", "a"], ["Ngầu", "a"], ["Ngôi sao", "b"], ["Trái tim", "b"], ["Nháy mắt", "a"], ["Buồn ngủ", "a"]]],
    ["mieng", "Miệng", [["Mỉm cười", "0"], ["Cười to", "a"], ["Lè lưỡi", "a"], ["Ngạc nhiên", "a"]]],
    ["ao", "Trang phục", [["Áo phông", "0"], ["Đồng phục", "0"], ["Áo hoodie", "a"], ["Áo thể thao", "a"], ["Áo dài", "b"], ["Võ phục", "b"], ["Vest", "b"], ["Đồ Giáng sinh", "c"], ["Áo tấc", "c"], ["Siêu anh hùng", "c"], ["Phi hành gia", "d"], ["Hoàng gia", "e"], ["Áo cờ đỏ sao vàng", "a"], ["Áo tứ thân", "b"], ["Áo bà ba", "b"], ["Áo thổ cẩm", "b"], ["Giáp tướng quân", "d"], ["Trang phục Văn Lang", "c"], ["Áo khoác bóng chày", "b"], ["Áo len cổ lọ", "a"], ["Blouse nhà khoa học", "b"], ["Áo bà ba khăn rằn", "b"], ["Áo khoác gió", "a"], ["Trang phục H'Mông", "c"], ["Trang phục Thái", "c"], ["Trang phục Dao đỏ", "c"], ["Trang phục Tày", "b"], ["Trang phục Chăm", "c"], ["Trang phục Khmer", "c"], ["Áo Nhật bình", "d"], ["Áo giao lĩnh", "c"], ["Đồ sân khấu", "d"], ["Techwear", "c"], ["Yếm bò", "b"], ["Đồng phục thuỷ thủ", "b"], ["Áo phao", "b"]]],
    ["mauao", "Màu áo", free(["Cam", "Xanh dương", "Xanh lá", "Đỏ", "Vàng", "Hồng", "Tím", "Trắng", "Đen", "Ngọc"])],
    ["mu", "Mũ", [["Không", "0"], ["Mũ lưỡi trai", "a"], ["Kẹp nơ", "a"], ["Mũ len", "a"], ["Nón lá", "a"], ["Khăn đóng", "b"], ["Mấn", "b"], ["Mũ Noel", "b"], ["Mũ tốt nghiệp", "b"], ["Sừng tuần lộc", "b"], ["Vương miện", "d"], ["Mũ phi hành gia", "d"], ["Nón quai thao", "b"], ["Mũ cối", "a"], ["Mũ lông chim Lạc", "c"], ["Mũ trụ tướng quân", "d"], ["Mũ đầu lân", "e"], ["Khăn mỏ quạ", "a"], ["Tai nghe", "b"], ["Mũ tai bèo", "a"], ["Băng đô thể thao", "a"], ["Vòng hoa", "b"], ["Mũ bảo hiểm", "a"], ["Khăn Piêu", "c"], ["Mũ bạc H'Mông", "c"], ["Khăn Dao đỏ", "c"], ["Mũ nồi", "a"], ["Mũ đội ngược", "a"], ["Băng đô tai mèo", "a"], ["Nơ sau đầu", "b"], ["Kính phi công", "b"], ["Vương miện nhỏ", "d"]]],
    ["kinh", "Kính", [["Không", "0"], ["Kính tròn", "a"], ["Kính râm", "a"], ["Kính ngôi sao", "b"], ["Kính bơi", "a"], ["Kính thực tế ảo", "c"], ["Kính gọng vàng", "a"]]],
    ["lung", "Sau lưng, tay cầm", [["Không", "0"], ["Ba lô", "a"], ["Lồng đèn ông sao", "b"], ["Quạt giấy", "a"], ["Áo choàng", "b"], ["Cánh thiên thần", "c"], ["Ba lô phản lực", "d"], ["Bút chì lớn", "a"], ["Trống đồng", "c"], ["Cánh rồng", "e"], ["Cờ Tổ quốc", "a"], ["Sáo trúc", "a"], ["Đàn bầu", "c"], ["Quang gánh", "b"], ["Gươm thần", "d"], ["Nỏ thần", "d"], ["Tò he", "a"], ["Đàn ghi-ta", "b"], ["Cánh bướm", "c"], ["Ván trượt", "a"]]],
    ["thu", "Bạn đồng hành", [["Không", "0"], ["Gà con", "b"], ["Mèo con", "b"], ["Nghé", "c"], ["Cú thông thái", "c"], ["Robot bay", "c"], ["Rồng con", "e"], ["Rùa vàng", "d"], ["Chim Lạc", "d"], ["Lân con", "e"], ["Cá chép", "b"], ["Cún con", "b"], ["Chim cánh cụt", "b"], ["Drone", "c"]]],
    ["hieu", "Hiệu ứng", [["Không", "0"], ["Lấp lánh", "b"], ["Bong bóng", "b"], ["Hoa đào", "c"], ["Tuyết rơi", "c"], ["Trái tim", "c"], ["Lửa", "d"], ["Cầu vồng", "d"], ["Hoa sen", "c"], ["Hoa mai", "c"], ["Đèn trời", "d"], ["Sấm sét", "d"], ["Vòng phép", "d"], ["Nốt nhạc", "b"], ["Hào quang", "e"]]]
  ];
  NV.ID = Object.fromEntries(NV.SLOTS.map((s, i) => [s[0], i]));
  // Mã món đồ trên máy chủ: bậc giá + khe + số, VD "c_ao7"
  NV.item = (s, i) => `${NV.SLOTS[s][2][i][1]}_${NV.SLOTS[s][0]}${i}`;
  NV.price = (s, i) => NV.PRICE[NV.SLOTS[s][2][i][1]];
  NV.parse = (code) => {
    const c = /^@[0-9a-z]+$/.test(code || "") ? [...code.slice(1)].map((x) => parseInt(x, 36)) : NV.fromOld(code);
    return NV.SLOTS.map((s, i) => (c[i] >= 0 && c[i] < s[2].length ? c[i] : 0));
  };
  NV.code = (c) => "@" + c.map((x) => x.toString(36)).join("");
  // Nhân vật phẳng của các phiên trước → bản 3D gần nhất
  NV.fromOld = (k) => {
    const o = { phihanh: { ao: 10, mu: 11 }, robot: { loai: 4 }, tinhlinh: { da: 9, hieu: 1 }, meo: { loai: 1 }, aliens: { loai: 5 }, hanhtinh: { da: 1, mautoc: 5 }, tenlua: { lung: 6 }, cu: { thu: 4 } }[k] || {};
    return NV.SLOTS.map((s) => o[s[0]] || 0);
  };
  // Nhân vật khởi đầu: đơn giản, chỉ khác màu da, kiểu tóc và màu áo
  NV.rand = () => { const r = (n) => Math.floor(Math.random() * n), c = NV.SLOTS.map(() => 0); c[0] = r(5); c[2] = r(5); c[3] = r(3); c[6] = r(2); c[7] = r(10); return NV.code(c); };
  NV.MAU = V.MAU;

  /* ---------- Mã → bộ vẽ ---------- */
  const DUNG = ["thang", "hong", "tui", "thang", "hai"], AODAI = [4, 8, 11, 13, 16, 23, 29, 30]; // áo dài, tay thụng: buông tay
  const nho = {};
  NV.tach = (code) => {
    const c = NV.parse(code), k = NV.code(c);
    if (nho[k]) return nho[k];
    const o = Object.fromEntries(NV.SLOTS.map((s, i) => [s[0], c[i]]));
    o.dang = AODAI.includes(o.ao) ? "thang" : DUNG[(o.da * 3 + o.mautoc + o.mauao) % DUNG.length];
    return (nho[k] = o);
  };
  // Khung nhìn: cả người, nửa trên, cận mặt
  const KHUNG = { "": V.KHUNG, dau: "28 -4 144 144", mon: "4 -50 192 204", gan: "10 -34 180 284" };
  const VUI = ["cao", "dam", "vay", "cao2"];
  const kho = {};
  let dem = 0;
  NV.svg = (code, act = "") => {
    const o = NV.tach(code), vui = act === "vui" || act === "lon", w = o.lung || o.thu || o.hieu;
    const kh = KHUNG[act === "gan" && w ? "" : act] || KHUNG[""], [, , a, b] = kh.split(" ").map(Number);
    return V.svg(o, { khung: kh, id: "n" + ++dem, ne: vui ? "vui" : act === "buon" ? "buon" : "", dang: vui ? VUI[(o.da + o.toc + o.ao + o.mauao) % VUI.length] : undefined, co: [a * 2, b * 2] });
  };
  // Ảnh dùng lại được cho danh sách, màn chiếu: mỗi nhân vật chỉ dựng một lần
  NV.anh = (code, act = "") => {
    const k = NV.code(NV.parse(code)) + "!" + act;
    return kho[k] || (kho[k] = URL.createObjectURL(new Blob([NV.svg(code, act)], { type: "image/svg+xml" })));
  };
  // act: "" cả người, "dau" cận mặt, "gan" thân người, "vui" và "lon" giơ tay mừng, "to" cả người cỡ lớn, "buon"
  NV.html = (code, size = 48, act = "") => {
    const nhoLai = !act && size <= 64;
    if (nhoLai) act = "dau";
    else if (act === "dau" && size > 64) act = "mon";
    return `<span class="ar-av nv ${size <= 64 ? "nvh" : ""}" style="width:${size}px;height:${size}px"><img src="${NV.anh(code, act === "to" ? "" : act)}" alt="" draggable="false"></span>`;
  };
  // Ảnh PNG để tải về
  NV.png = async (code, w = 1000) => {
    const im = new Image(), c = document.createElement("canvas");
    im.src = NV.anh(code, "");
    await im.decode();
    c.width = w; c.height = Math.round((w * im.naturalHeight) / im.naturalWidth);
    c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
    return new Promise((ok) => c.toBlob(ok, "image/png"));
  };
  /* ---------- Nhân vật cử động ---------- thở, chớp mắt, phản ứng khi trả lời đúng hoặc sai; chạm vào thì vẫy tay */
  NV.live = async (el, code, { zoom = 1 } = {}) => {
    const b = document.createElement("div");
    b.className = "nv-song";
    if (zoom !== 1) b.style.transform = `scale(${zoom})`;
    el.innerHTML = "";
    el.append(b);
    const s = V.song(b, NV.tach(code), { khung: "-26 -40 252 292" });
    b.onclick = () => s.act("vay");
    return { set: (c) => (s.set(NV.tach(c)), Promise.resolve()), act: (n) => s.act(n), stop: () => s.stop() };
  };
  L360.NV = NV;
})();
