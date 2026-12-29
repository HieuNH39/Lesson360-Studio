/* 360° Arena – nhân vật TÒ HE. Giống loài nặn từ bột màu: đầu bầu dẹt, dải bột vắt trán quấn lên thành chỏm, tay chân là hai màu bột vặn thừng, giày bự.
   Cần nạp trước: js/tohe/bot.js, js/tohe/do.js, js/tohe/phu.js. Lớp cũ L360.NV (js/core/nhanvat.js) chạy bằng hình ở đây.

   DÙNG NHANH
   TH.rand("mã học sinh")            → "~…" (13 kí tự; cùng hạt giống ra cùng bạn). TH.rand(s, {du:1}) mặc đủ đồ, chỉ để trưng bày.
                                       TH.rand(null, {tranh:[mã các bạn trong phòng]}) khác màu và chỏm với những bạn ấy.
   TH.doc(ma)                        → {da, loai, toc, …, ma}; nhận "~…", mã cũ "@…", mã phẳng cũ, đối tượng.  TH.ma(o) → chuỗi mã.
   TH.svg(ma, {khung, tt, pha, mau2, co, nhin, trong})  → chuỗi SVG. khung: than (4:5, chừa chỗ nhảy) | sat (sát người, cho ô hàng) | dau (vuông, chỉ có đầu; cỡ ≤ 76 hoặc không ghi co thì là hình biểu tượng viền hai lớp, nho:0 lấy hình đầy đủ) | ban (vuông, nửa người, đặt sát đáy màn).
                                       tt: thuong vui reo buon nghi chay leo trong ngac (thêm: danh gio chi soi ngoi bam du roi covu vay tut). pha 0..1: thời điểm trong một nhịp.
                                       dui:false bỏ dùi trống; bong:false bỏ bóng đất. TH.tay(ma, {tt, pha}) → {T, P}: chỗ hai bàn tay để tự vẽ đồ cầm.
   TH.html(ma, cỡ px, {khung, tt})   → thẻ <img> dùng ảnh đã nhớ (danh sách, bảng xếp hạng).
   await TH.canvas(ma, {khung, tt, pha, co})  → canvas rộng co px, có bộ nhớ đệm. Trong trò chơi: ctx.drawImage(c, x - c.width / 2, y - c.height * TH.CHAN).
   d = await TH.dai(ma, {tt:"chay", co:200, n:12}) → dải khung hình; d.ve(ctx, giây, x, y, cao, {lat}) vẽ với (x, y) là điểm giữa hai chân.
   n = TH.song(el, ma, {tt, khung, lat})  → nhân vật sống trong thẻ el. n.doi("reo", {giu:1500}) đổi rồi tự về; n.lam("vay"|"nhay"|"xoay"); n.dat(maMoi) (hoặc n.ma); n.huy().
   s = TH.dan(canvas, {rong:1600, cao:900})  → sân khấu nhiều bạn trên một canvas (phòng chờ, leo núi, đua): 40 bạn vẫn nhẹ.
       s.dat(id, {ma, x, y, co, tt, lat, lop}); s.di(id, {x, y}, ms, "chay"); s.doi(id, "reo", {giu:1200}); s.bo(id); s.tim(x, y); s.huy().
   Ánh sáng: thêm sang: {vien:"#FFD9A0", huong:[-1,-1], troi:"#2A3A7A"} vào canvas, dai, song, dan: viền sáng mảnh phía đèn, ám nhẹ màu cảnh. toi:true: thân gần đen, chỉ còn viền sáng.
       await TH.phan(ma, {co, tt, sang, dai, mo, gon}) → ảnh phản chiếu, mép trên là mặt đất. b = await TH.bong(ma, {co, huong, tt}); b.ve(ctx, x, y, cao) → bóng đổ mềm theo hướng đèn (khi đó gọi canvas với bong:false).
   Bục, mặt trống: TH.song(el, ma, {tt, sang:{vien, huong, vien2, huong2}, dat:{rx, ry}}) → bóng và phản chiếu cắt gọn trong mặt bục rx × ry quanh điểm giữa hai chân.
   Hộp ôm sát phần nhìn thấy: TH.hop(ma, {khung, tt, co}) → {x, y, w, h}; n.hop(), s.hop(id), s.vat() theo toạ độ màn hình. Bạn mới vào sân khấu: s.xuong(id).
   Quy ước: chay hướng sang PHẢI (lat:true để sang trái). trong: hai tay cầm dùi, thêm {trong:1} thì có trống con trước bụng.
   Món đồ: TH.SLOTS [khe, tên, [[tên món, bậc]…]]; TH.mon(khe, i) → mã máy chủ "c_ao7"; TH.gia(khe, i) → số xu. Không đổi bậc và số thứ tự món đã có. */
(function () {
  const L360 = window.L360, B = L360.THB, TH = {};
  const { E, G, n1 } = B;

  /* ================= DANH MỤC ================= bậc giá: 0 có sẵn, a 50, b 100, c 200, d 400, e 800 xu (luật Firebase phần arena/w) */
  TH.GIA = { 0: 0, a: 50, b: 100, c: 200, d: 400, e: 800 };
  const co = (l) => l.map((n) => [n, "0"]), BO = (s) => s.split("|").map((x) => { const i = x.lastIndexOf(" "); return [x.slice(0, i), x.slice(i + 1)]; });
  TH.SLOTS = [
    ["da", "Màu bột", co(["Trắng nếp", "Hồng sen", "Vàng nghệ", "Cam gấc", "Đỏ son", "Nâu gụ", "Đen mực", "Xanh cốm", "Xanh trời", "Tím sim", "Xanh ngọc", "Xanh chàm"])],
    ["loai", "Vân bột", BO("Trơn 0|Vằn mướp b|Khoang mắt b|Má hoa b|Đinh tán c|Dạ quang c|Nửa mặt kem c|Má hồng chú Tễu b|Vằn hổ b|Lông vũ c|Vảy rồng d|Vân gỗ b|Men rạn b|Tàn nhang b")],
    ["toc", "Chỏm bột", BO("Búp sen 0|Đuôi xoắn đôi 0|Lá trầu 0|Đám mây 0|Ngọn lửa 0|Con sóng 0|Đọt dương xỉ a|Ba lá a|Lông chim Lạc a|Nơ bột a|Bông lúa b|Hai búi xoắn b|Đuôi sam a|Mào gà a|Nút thắt b|Xoáy ốc a|Quả bầu b|Chuỗi ngọc b|Măng tre a|Làn khói b|Trăng khuyết 0|Mầm cây 0|Ngôi sao 0|Chóp nón 0")],
    ["mautoc", "Màu quấn", BO("Trắng nếp 0|Đen mực 0|Cam gấc 0|Vàng nghệ a|Đỏ son a|Hồng sen a|Tím sim a|Xanh chàm a|Xanh cốm a|Nhũ bạc b|Xanh ngọc 0|Xanh trời 0|Vàng mơ 0|Hồng đào 0|Tím hoa cà 0")],
    ["mat", "Mắt", BO("Lim dim 0|Cười tít a|Long lanh a|Ngầu a|Ngôi sao b|Trái tim b|Nháy mắt a|Buồn ngủ a|Tròn xoe 0|Hạt đỗ 0|Mắt lệch a|Xoáy bột b|Tươi 0|Nhướng mày 0")],
    ["mieng", "Miệng", BO("Cười nửa miệng 0|Cười to a|Lè lưỡi a|Ngạc nhiên a|Tỉnh bơ 0|Răng khểnh a|Huýt sáo a|Ngậm kẹo a|Cười chúm 0|Thổi bong bóng b")],
    ["ao", "Trang phục", BO("Áo phông 0|Đồng phục 0|Áo hoodie a|Áo bóng đá a|Áo dài cách tân b|Võ phục b|Vest dáng rộng b|Đồ Giáng sinh c|Áo tấc c|Siêu anh hùng c|Phi hành gia d|Hoàng gia e|Áo cờ đỏ sao vàng a|Áo tứ thân b|Áo bà ba b|Áo thổ cẩm b|Giáp tướng quân d|Trang phục Văn Lang c|Áo khoác bóng chày b|Áo len cổ lọ a|Blouse nhà khoa học b|Bà ba khăn rằn b|Áo khoác gió a|Trang phục H'Mông c|Trang phục Thái c|Trang phục Dao đỏ c|Trang phục Tày b|Trang phục Chăm c|Trang phục Khmer c|Áo Nhật bình d|Áo giao lĩnh c|Đồ sân khấu d|Techwear c|Yếm bò b|Đồng phục thuỷ thủ b|Áo phao b|Sơ mi ca rô a|Váy yếm a|Áo khoác jean b|Áo nỉ kẻ sọc a")],
    ["mauao", "Màu áo", co(["Cam đất", "Xanh dương", "Xanh rêu", "Đỏ đô", "Vàng mù tạt", "Hồng phấn", "Tím khói", "Trắng", "Đen", "Xanh cổ vịt", "Be", "Xám"])],
    ["mu", "Mũ, tai nghe", BO("Không 0|Mũ lưỡi trai a|Kẹp nơ a|Mũ len a|Nón lá a|Khăn đóng b|Mấn b|Mũ Noel b|Mũ tốt nghiệp b|Sừng tuần lộc b|Vương miện d|Mũ phi hành gia d|Nón quai thao b|Mũ cối a|Mũ lông chim Lạc c|Mũ trụ tướng quân d|Mũ đầu lân e|Khăn mỏ quạ a|Tai nghe b|Mũ bucket a|Băng đô thể thao a|Vòng hoa b|Mũ bảo hiểm a|Khăn Piêu c|Mũ bạc H'Mông c|Khăn Dao đỏ c|Mũ nồi a|Mũ đội ngược a|Băng đô tai mèo a|Nơ sau đầu b|Kính phi công b|Vương miện nhỏ d")],
    ["kinh", "Kính, mặt nạ", BO("Không 0|Kính tròn a|Kính râm a|Kính ngôi sao b|Kính bơi a|Kính thực tế ảo c|Kính gọng vàng a|Kính điểm ảnh b|Kính trái tim b|Khẩu trang a|Mặt nạ giấy bồi c")],
    ["lung", "Đeo lưng, cầm tay", BO("Không 0|Ba lô a|Lồng đèn ông sao b|Quạt giấy a|Áo choàng b|Cánh thiên thần c|Ba lô phản lực d|Bút chì lớn a|Trống đồng c|Cánh rồng e|Cờ Tổ quốc a|Sáo trúc a|Đàn bầu c|Quang gánh b|Gươm thần d|Nỏ thần d|Que tò he a|Đàn ghi-ta b|Cánh bướm c|Ván trượt a|Cờ nhỏ a|Trống con b|Túi đeo chéo a")],
    ["thu", "Bạn đồng hành", BO("Không 0|Gà con b|Mèo con b|Nghé c|Cú thông thái c|Robot bay c|Rồng con e|Rùa vàng d|Chim Lạc d|Lân con e|Cá chép b|Cún con b|Chim cánh cụt b|Drone c")],
    ["hieu", "Hiệu ứng", BO("Không 0|Lấp lánh b|Bong bóng b|Hoa đào c|Tuyết rơi c|Trái tim c|Lửa d|Cầu vồng d|Hoa sen c|Hoa mai c|Đèn trời d|Sấm sét d|Vòng phép d|Nốt nhạc b|Hào quang e")],
    ["quan", "Quần, chân váy", BO("Theo bộ 0|Short jean 0|Jogger nỉ 0|Jean ống rộng 0|Quần kaki 0|Chân váy xếp li 0|Short thể thao 0|Quần túi hộp a|Quần sọc thể thao a|Váy ca rô a")],
    ["giay", "Giày, dép", BO("Theo bộ 0|Giày trắng 0|Giày phối màu 0|Giày cổ cao a|Bốt buộc dây a|Dép quai hậu a|Giày đế dạ quang c|Hài thêu b|Chân bột 0")],
    ["tay", "Vòng tay, đồng hồ", BO("Không 0|Vòng chỉ tết 0|Đồng hồ a|Vòng hạt a|Băng cổ tay a|Đồng hồ thông minh b")]
  ];
  const KHE = TH.SLOTS.map((s) => s[0]);
  TH.ID = Object.fromEntries(KHE.map((k, i) => [k, i]));
  const khe = (s) => (typeof s === "number" ? s : TH.ID[s]);
  TH.mon = (s, i) => `${TH.SLOTS[khe(s)][2][i][1]}_${KHE[khe(s)]}${i}`;
  TH.gia = (s, i) => TH.GIA[TH.SLOTS[khe(s)][2][i][1]];
  const M = { nep: "#F5EBDA", muc: "#2B293B", gac: "#F2742C", nghe: "#F5B32A", son: "#E0402F", sen: "#F07A9C", sim: "#8663CE", cham: "#3352A6", com: "#97C23F", bac: "#B9C3D3", ngoc: "#1FA595", troi: "#74B6EA", mo: "#FBD97A", dao: "#FFB9A6", ca: "#C3A9EE", gu: "#8E5238" };
  TH.MAU = {
    da: ["nep", "sen", "nghe", "gac", "son", "gu", "muc", "com", "troi", "sim", "ngoc", "cham"].map((k) => M[k]),
    mautoc: ["nep", "muc", "gac", "nghe", "son", "sen", "sim", "cham", "com", "bac", "ngoc", "troi", "mo", "dao", "ca"].map((k) => M[k]),
    mauao: ["#D9683A", "#2F5DB8", "#5E7A4A", "#9E2B3A", "#D9A02E", "#E9A3B8", "#8B7AB5", "#F1EDE4", "#2C2D39", "#1D7A80", "#D6C2A2", "#9199A6"]
  };

  /* ================= MÃ NHÂN VẬT ================= */
  const bam = (s) => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
  const xx = (seed) => { let a = seed == null ? (Math.random() * 4294967296) >>> 0 : bam(seed); return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  TH.bam = bam; TH.xx = xx;
  // Mỗi khe một kí tự base36; món số 36 trở lên ghi phần dư ở khe, phần nguyên gộp vào kí tự cuối (áo ×1, mũ ×3, đồ mang ×9)
  const HAI = [["ao", 1], ["mu", 3], ["lung", 9]];
  TH.ma = (o) => { const c = HAI.reduce((s, [k, n]) => s + Math.floor((o[k] || 0) / 36) * n, 0); return "~" + KHE.map((k) => ((o[k] || 0) % 36).toString(36)).join("") + (c ? c.toString(36) : ""); };
  const CU = { phihanh: { ao: 10, mu: 11 }, robot: { loai: 4 }, tinhlinh: { da: 9, hieu: 1 }, meo: { loai: 1 }, aliens: { loai: 5 }, hanhtinh: { da: 1, mautoc: 5 }, tenlua: { lung: 6 }, cu: { thu: 4 } };
  const nhoDoc = new Map();
  TH.doc = (ma) => {
    if (ma && typeof ma === "object") return ma.ma ? ma : TH.doc(TH.ma(ma));
    const k = String(ma || "");
    if (nhoDoc.has(k)) return nhoDoc.get(k);
    const c = /^[@~][0-9a-z]+$/.test(k) ? [...k.slice(1)].map((x) => parseInt(x, 36)) : null, cu = c ? null : CU[k] || {}, o = {};
    const du = (c && c[KHE.length]) || 0, them = Object.fromEntries(HAI.map(([k, n]) => [k, Math.floor(du / n) % 3]));
    KHE.forEach((s, i) => { const v = c ? c[i] + (them[s] || 0) * 36 : cu[s] || 0; o[s] = v >= 0 && v < TH.SLOTS[i][2].length ? v : 0; });
    o.ma = TH.ma(o);
    o.so = bam(o.ma.slice(0, 5)); // số riêng của bạn: dáng đứng, hoạ tiết áo phông, nhịp thở
    if (nhoDoc.size > 900) nhoDoc.clear();
    nhoDoc.set(k, o);
    return o;
  };
  // Cặp màu đẹp chọn sẵn: màu bột → màu quấn, màu áo. Tránh đỏ đi với lục, tránh hai màu cùng tối.
  const CAP = [
    [[1, 2, 10, 14, 4, 7, 6, 5], [0, 1, 2, 3, 4, 6, 8, 9, 11]], [[0, 1, 12, 10, 7, 6], [1, 7, 8, 9, 10, 11, 6, 4]], [[0, 1, 10, 7, 4, 6], [1, 3, 7, 8, 9, 2, 11, 6]], [[0, 12, 11, 14, 10, 1, 7], [1, 7, 8, 9, 10, 11, 6]],
    [[0, 12, 13, 11, 14, 3], [7, 8, 10, 11, 4, 1, 5]], [[0, 12, 2, 13, 11, 14, 3], [7, 10, 4, 0, 5, 9, 11]], [[0, 2, 11, 12, 13, 14, 10, 3, 5, 8], [7, 0, 4, 5, 10, 11, 6, 1]], [[0, 12, 1, 14, 7, 6], [7, 8, 1, 6, 10, 11, 4]],
    [[0, 2, 12, 13, 1, 7, 5], [7, 8, 0, 4, 3, 10, 5, 11]], [[0, 12, 13, 10, 11, 3, 8], [7, 8, 4, 10, 11, 5, 9]], [[0, 12, 2, 13, 14, 1, 3], [7, 8, 0, 4, 10, 5, 11]], [[0, 2, 12, 13, 11, 14, 3, 5], [7, 4, 0, 10, 5, 11, 3]]
  ];
  const sanCo = (s) => TH.SLOTS[khe(s)][2].map((x, i) => (x[1] === "0" ? i : -1)).filter((i) => i >= 0);
  // tranh: các mã đã có trong phòng; bạn mới sẽ khác màu và chỏm với những bạn ấy
  TH.rand = (seed, { du, tranh } = {}) => {
    if (tranh && tranh.length) { const l = tranh.map(TH.doc); let hay = null, d0 = 1e9; for (let n = 0; n < 14; n++) { const m = TH.rand(seed == null ? null : seed + "#" + n, { du }), o = TH.doc(m), d = l.reduce((a, x) => a + (x.da === o.da ? 1 : 0) * (x.mautoc === o.mautoc ? 3 : 1) * (x.toc === o.toc ? 6 : 1), 0); if (d < d0) { d0 = d; hay = m; } if (!d) break; } return hay; }
    const r = xx(seed), ch = (l) => l[Math.floor(r() * l.length)], o = {}, tat = (s) => TH.SLOTS[khe(s)][2].map((_, i) => i), co1 = (s, p) => (du && r() < p ? ch(tat(s).slice(1)) : 0), mq = sanCo("mautoc");
    o.da = ch(tat("da"));
    const [q, ao] = CAP[o.da];
    o.mautoc = ch(du ? q : q.filter((i) => mq.includes(i)));
    o.toc = ch(du ? tat("toc") : sanCo("toc"));
    o.mat = du ? ch(tat("mat")) : ch([0, 12, 13, 8, 0, 12, 13, 9]); o.mieng = du ? ch(tat("mieng")) : ch([0, 8, 0, 8, 4]);
    o.ao = du ? ch(tat("ao")) : r() < 0.2 ? 1 : 0; o.mauao = ch(ao);
    o.loai = co1("loai", 0.3); o.mu = co1("mu", 0.55); o.kinh = co1("kinh", 0.28); o.lung = co1("lung", 0.4); o.thu = co1("thu", 0.22); o.hieu = co1("hieu", 0.12);
    // Quần áo ban đầu: không tự phát chân váy, để bạn nào thích thì tự chọn trong tủ
    o.quan = du ? ch(tat("quan")) : ch([1, 2, 3, 4, 6]); o.giay = du ? ch(tat("giay")) : ch([0, 1, 2, 2]); o.tay = du ? co1("tay", 0.4) : ch([0, 0, 1]);
    return TH.ma(o);
  };

  /* ================= BỘ XƯƠNG ================= */
  const DAT = 283, CN = 266, VAI = [[67, 155], [133, 155]], HONG = [[87, 207], [113, 207]], T1 = 31, T2 = 31, C1 = 30, C2 = 30; // CN: cổ chân khi đứng
  const GOC = { x: 0, y: 0, r: 0, sx: 1, sy: 1, tx: 0, ty: 0, tr: 0, hx: 0, hy: 0, hr: 0, nx: 0, ny: 0, cr: 0, cs: 1, ax0: 49, ay0: 211, ac0: 1, ag0: 0, ax1: 151, ay1: 211, ac1: 1, ag1: 0, bx0: 80, by0: CN, bg0: 0, bx1: 120, by1: CN, bg1: 0, bc: 1, vg: 0 };
  const TEN = Object.keys(GOC), PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, kep = (v, a, b) => Math.max(a, Math.min(b, v)), em = (k) => k * k * (3 - 2 * k);
  // Dáng đứng yên: 0 buông tay, 1 đút túi phải, 2 đút hai túi, 3 chống hông
  const DUNG = [
    {}, { ax1: 118, ay1: 197, tx: 1.5, hr: -2.5, bx1: 125, bg1: -4 }, { ax0: 82, ay0: 197, ax1: 118, ay1: 197, hr: 2 },
    { ax0: 66, ay0: 192, ac0: 1, hr: 3, tx: -2, bx0: 76, bg0: 4 }
  ];
  /* Mỗi trạng thái: nhịp T (giây), khoảnh khắc đẹp để chụp (dep), và hàm trả [số đo, chi tiết].
     chi tiết: mat, mieng, tay [dáng tay trái, phải], truoc [tay vẽ trước đầu?], giay (1: cùng chiều phải), dui (cầm dùi trống), dh (dấu hiệu quanh đầu) */
  const TT = {
    thuong: { T: 3.2, dep: 0, f(t, o) {
      const s = sin((t * 2 * PI) / 3.2), d = o.cam ? { ax1: o.datTay[0], ay1: o.datTay[1] } : DUNG[o.dang];
      return [Object.assign({ sy: 1 + s * 0.007, ty: -s * 0.7, hy: -s * 1.3, cr: sin(t * 1.9) * 3 }, d, { hr: (d.hr || 0) + sin(t * 1.13) * 1.4 }), { tay: [o.dang === 2 && !o.cam ? "an" : "nam", !o.cam && (o.dang === 1 || o.dang === 2) ? "an" : "nam"], truoc: [0, 0] }];
    } },
    vui: { T: 1.1, dep: 0.25, f(t, o) {
      const p = (t / 1.1) * 2 * PI, s = sin(p), n = abs(sin(p));
      return [{ y: -9 * n, r: s * 3.4, sy: 1 + (n - 0.5) * 0.04, hr: s * 5, hy: -n * 2, cr: -s * 11, cs: 1 + n * 0.06, ax0: 64, ay0: 193, ax1: 172 + s * 5, ay1: 111 - n * 5, ac1: 0.7, bx0: 77, bx1: 124, bg1: -8, by1: CN - Math.max(0, s) * 9, vg: s * 8 }, { mat: "cuoi", mieng: "cuoi", tay: ["nam", o.cam ? "nam" : "chuV"], truoc: [0, 1], dh: "vui" }];
    } },
    reo: { T: 0.86, dep: 0.3, f(t) {
      const u = (((t / 0.86) % 1) + 1) % 1, bay = u < 0.66 ? sin((u / 0.66) * PI) : 0, ep = u >= 0.66 ? sin(((u - 0.66) / 0.34) * PI) : 0, w = sin(t * 22) * 4 * bay;
      return [{ y: -28 * bay, sy: 1 + bay * 0.05 - ep * 0.13, sx: 1 - bay * 0.03 + ep * 0.09, hy: -bay * 3 + ep * 5, hr: sin(t * 7.3) * 4, cr: sin(t * 9) * 7, cs: 1 + bay * 0.1 - ep * 0.14, ax0: 27 + w, ay0: 98 + ep * 26, ac0: 0.55, ax1: 173 - w, ay1: 98 + ep * 26, ac1: 0.55, bx0: 78 - bay * 9, by0: CN - bay * 15, bg0: bay * 26, bx1: 122 + bay * 9, by1: CN - bay * 9, bg1: -bay * 26, bc: 1 }, { mat: "cuoi", mieng: "reo", tay: ["xoe", "xoe"], truoc: [1, 1], dh: "reo" }];
    } },
    buon: { T: 3.4, dep: 0.2, f(t) {
      const s = sin((t * 2 * PI) / 3.4);
      return [{ sy: 0.965 + s * 0.006, ty: 5, tr: 0, hx: -5, hy: 11 - s, hr: -11 + s * 1.2, nx: -3, ny: 5, cr: 52 + s * 3, cs: 0.78, ax0: 58, ay0: 219, ac0: 0.3, ax1: 142, ay1: 219, ac1: 0.3, bx0: 84, bg0: -14, bx1: 116, bg1: 14, vg: 24 }, { mat: "buon", mieng: "meu", tay: ["nam", "nam"], truoc: [0, 0], dh: "buon" }];
    } },
    nghi: { T: 3, dep: 0.45, f(t) {
      const s = sin((t * 2 * PI) / 3), g = sin(t * 5.2) * 1.5;
      return [{ sy: 1 + s * 0.005, tx: 1, hr: 8 + s * 1.5, hx: 2, hy: -1, nx: 4, ny: -4, cr: -14 + s * 4, ax0: 126, ay0: 188, ac0: 1, ax1: 128, ay1: 147 + g, ac1: 1, ag1: 0, bx0: 78, bx1: 126, bg1: -10, vg: 0 }, { mat: "liec", mieng: "mim", tay: ["nam", "cai"], truoc: [0, 1], dh: "nghi" }];
    } },
    chay: { T: 0.5, dep: 0.08, f(t) {
      const p = t / 0.5, o1 = { giay: 1, mat: "quyet", mieng: "cuoi", tay: ["nam", "nam"], truoc: [0, 1], dh: "chay" }, q = { y: -7 * abs(sin(p * 2 * PI)), r: 8, tx: 2, hx: 7, hy: -1.5 * abs(cos(p * 2 * PI)), hr: -5 + sin(p * 4 * PI) * 1.5, nx: 8, ny: 0, cr: -30 + sin(p * 4 * PI + 1) * 9, cs: 1.04, vg: 10 };
      [0, 1].forEach((i) => { const f = 2 * PI * (p + i * 0.5), x = cos(f), l = Math.max(0, -sin(f)); q["bx" + i] = 101 + 35 * x; q["by" + i] = CN - l * 34 - (x < -0.4 ? (-x - 0.4) * 16 : 0); q["bg" + i] = x < 0 ? 58 * -x : -18 * x; const g = 2 * PI * (p + 0.5 + i * 0.5); q["ax" + i] = (i ? 128 : 74) + 31 * cos(g); q["ay" + i] = 187 - 19 * abs(cos(g)); q["ac" + i] = i ? -1 : 1; });
      q.bc = -1;
      return [q, o1];
    } },
    leo: { T: 1, dep: 0.14, f(t) {
      const p = t * 2 * PI, s = sin(p), q = { y: -5 * abs(cos(p)), r: s * 4, hr: -s * 5, hy: -3, nx: s * 2, ny: -9, cr: s * 9, cs: 1.02 };
      [0, 1].forEach((i) => { const k = (i ? -s : s) * 0.5 + 0.5, d = i ? 1 : -1; q["ax" + i] = 100 + d * (60 - k * 6); q["ay" + i] = 156 - k * 66; q["ac" + i] = 0.9; const c = 1 - k; q["bx" + i] = 100 + d * (30 + c * 4); q["by" + i] = CN - c * 30; q["bg" + i] = -d * (8 + c * 16); });
      return [q, { mat: "", mieng: "luoi", tay: ["xoe", "xoe"], truoc: [1, 1], dh: "leo" }];
    } },
    trong: { T: 0.56, dep: 0.1, f(t) {
      const p = (t / 0.56) * 2 * PI, q = { y: 0, sy: 1 - 0.02 * abs(cos(p)), hy: 3 * abs(cos(p)), hr: sin(p) * 5, cr: -sin(p) * 13, r: sin(p) * 1.5, bx0: 74, bx1: 126, bg0: 6, bg1: -6 }, d = [];
      [0, 1].forEach((i) => { const k = em(kep((i ? -sin(p) : sin(p)) * 0.8 + 0.5, 0, 1)), s = i ? 1 : -1; q["ax" + i] = 100 + s * (36 + k * 28); q["ay" + i] = 194 - k * 62; q["ac" + i] = 1; q["ag" + i] = 0; d[i] = -s * (6 + (1 - k) * 118); });
      return [q, { mat: "cuoi", mieng: "cuoi", tay: ["nam", "nam"], truoc: [1, 1], dui: d, dh: "trong" }];
    } },
    // Đánh trống lớn đặt bên phải: hai dùi vươn sang phải; pha .25 tay phải giáng, .75 tay trái giáng, 0 và .5 hai tay cùng giơ
    danh: { T: 0.56, dep: 0.25, f(t) {
      const p = (t / 0.56) * 2 * PI, s = sin(p), q = { r: 3 + abs(s) * 2, tx: 3, hx: 6, hy: 2 * abs(s), hr: 4 + s * 3, nx: 9, ny: 1, cr: -16 - abs(s) * 8, bx0: 70, bg0: 4, bx1: 128, bg1: -14 }, d = [];
      [0, 1].forEach((i) => { const k = em(kep((i ? s : -s) * 1.15, 0, 1)); q["ax" + i] = i ? 164 + k * 7 : 150 + k * 7; q["ay" + i] = (i ? 116 : 134) + k * (i ? 56 : 50); q["ac" + i] = i ? 0.8 : -0.6; d[i] = 34 + k * 66; });
      return [q, { mat: "quyet", mieng: "cuoi", tay: ["nam", "nam"], truoc: [1, 1], dui: d }];
    } },
    // Giơ thẳng một tay (cầm cờ đứng), chỉ sang phải, soi đèn pin sang phải, ngồi
    gio: { T: 1.4, dep: 0.25, f(t) { const s = sin((t / 1.4) * 2 * PI); return [{ hr: -3 + s * 2, y: -1.5 * abs(s), cr: s * 6, tr: s * 1.2, ax0: 65, ay0: 192, ax1: 166 + s * 2, ay1: 98, ac1: 0.5, bx0: 75, bx1: 125, bg1: -6, vg: s * 5 }, { mat: "", mieng: "cuoi", tay: ["nam", "nam"], truoc: [0, 1] }]; } },
    chi: { T: 1.6, dep: 0.25, f(t) { const s = sin((t / 1.6) * 2 * PI); return [{ hr: 3 + s, hx: 3, nx: 8, r: 2, cr: -8 + s * 4, ax0: 65, ay0: 192, ax1: 184 + s * 2, ay1: 158 + s, ac1: 0.5, bx0: 74, bx1: 127, bg1: -10, vg: 80 }, { mat: "", mieng: "", tay: ["nam", "nam"], truoc: [0, 1] }]; } },
    soi: { T: 2.4, dep: 0.25, f(t) { const s = sin((t / 2.4) * 2 * PI); return [{ hr: 4 + s * 2, hx: 4, hy: 2, nx: 9, ny: 1, r: 4, tx: 2, cr: -10 + s * 4, ax0: 58, ay0: 204, ax1: 176, ay1: 165 + s * 3, ac1: 0.6, bx0: 73, bx1: 129, bg1: -12 }, { mat: "", mieng: "mim", tay: ["nam", "nam"], truoc: [0, 1], den: 90 + s * 5 }]; } },
    ngoi: { T: 3.2, dep: 0.1, f(t) { const s = sin((t / 3.2) * 2 * PI); return [{ y: 34, ty: -s * 0.6, hy: -s, hr: s * 2, cr: s * 4, ax0: 58, ay0: 214, ax1: 142, ay1: 214, ac0: 0.8, ac1: 0.8, bx0: 66, by0: CN - 26, bg0: -8, bx1: 134, by1: CN - 26, bg1: 8, bc: 1.6 }, { mat: "", mieng: "", tay: ["nam", "nam"], truoc: [0, 0] }]; } },
    // Đu: ngồi ghế tre treo dưới diều sáo, hai tay nắm hai dây, cả người đu quanh điểm treo ở mép trên khung (TH.DAY.du)
    du: { T: 3.8, dep: 0.16, f(t) {
      const p = (t / 3.8) * 2 * PI, s = sin(p), s2 = sin(p - 0.8), r = s * 2.3, g = (r * PI) / 180;
      return [{ x: -371 * sin(g), y: 371 * (cos(g) - 1), r, hr: -s2 * 4 - 1, hy: -1, cr: s2 * 13 - 5, ax0: 26, ay0: 121, ac0: 0.7, ax1: 174, ay1: 121, ac1: 0.7, bx0: 77 + s2 * 6, by0: 257 - s2 * 2, bg0: -12 - s2 * 10, bx1: 123 + s2 * 6, by1: 257 + s2 * 2, bg1: 12 - s2 * 10, bc: 1 }, { mat: "cuoi", mieng: "cuoi", tay: ["nam", "nam"], truoc: [1, 1], du: 1, dui1: 0.62 }];
    } },
    // Bám dây leo: ôm một sợi dây dọc bên phải mặt, hai tay nắm dây, hai chân kẹp dây, nhún từng nhịp kéo người lên. Dây đứng yên ở TH.DAY.bam nên nối liền với dây của trò chơi
    bam: { T: 1.3, dep: 0.1, f(t) {
      const s = sin((t / 1.3) * 2 * PI), k = s * 0.5 + 0.5;
      return [{ y: -5 * k, tx: 9, hx: -4, hr: 6 + s * 2, hy: -1, nx: 4, ny: -2, cr: 9 - s * 8, ax0: 155, ay0: 163 - k * 5, ac0: -0.6, ax1: 159, ay1: 103 + k * 9, ac1: 0.9, bx0: 150, by0: 254 - k * 9, bg0: 16, bx1: 170, by1: 242 - k * 9, bg1: 2, bc: 0.9, vg: 0 }, { mat: "", mieng: "cuoi", tay: ["nam", "nam"], truoc: [1, 1], bay: 1, leoDay: 1 }];
    } },
    // Rơi từ trên xuống (bạn mới vào phòng): tay giơ, chỏm dựng ngược
    roi: { T: 0.4, dep: 0.2, f(t) { const s = sin((t / 0.4) * 2 * PI); return [{ sy: 1.05, sx: 0.97, hy: -3, hr: s * 2, cr: s * 5, cs: 1.24, ax0: 31 + s * 3, ay0: 101, ac0: 0.6, ax1: 169 + s * 3, ay1: 101, ac1: 0.6, bx0: 80, by0: CN - 12, bg0: 16, bx1: 120, by1: CN - 6, bg1: -16, vg: s * 6 }, { mat: "tron", mieng: "cuoi", tay: ["xoe", "xoe"], truoc: [1, 1], bay: 1 }]; } },
    // Cổ vũ: hai tay giơ que sáng đưa qua đưa lại
    covu: { T: 1.5, dep: 0.12, f(t) { const p = (t / 1.5) * 2 * PI, s = sin(p), n = abs(cos(p)); return [{ y: -7 * n, r: s * 4, sy: 1 + (n - 0.5) * 0.03, hr: s * 5, cr: -s * 12, ax0: 36 + s * 9, ay0: 96 - n * 4, ac0: 0.6, ax1: 164 + s * 9, ay1: 96 - n * 4, ac1: 0.6, bx0: 75, bg0: 4, bx1: 125, bg1: -4 }, { mat: "cuoi", mieng: "reo", tay: ["nam", "nam"], truoc: [1, 1], que: [s * 24 - 6, s * 24 + 6] }]; } },
    ngac: { T: 1.6, dep: 0.1, f(t) {
      const u = t % 1.6, k = Math.max(0, 1 - u / 0.42), n = u < 0.42 ? sin((u / 0.42) * PI) : 0, r = sin(t * 46) * k;
      return [{ y: -16 * n, sy: 1.045 + n * 0.03, sx: 0.98, hy: -5, hr: r * 2, cr: r * 6, cs: 1.16, ax0: 24, ay0: 137 + r * 2, ac0: 0.6, ax1: 176, ay1: 137 - r * 2, ac1: 0.6, bx0: 72, bg0: 8, bx1: 128, bg1: -8, vg: -14 }, { mat: "tron", mieng: "o", tay: ["xoe", "xoe"], truoc: [0, 0], dh: "ngac" }];
    } },
    vay: { T: 0.7, dep: 0.2, f(t, o) {
      const s = sin((t / 0.7) * 2 * PI);
      return [{ y: -2 * abs(s), hr: 4 + s * 2, cr: s * 5, ax0: 49, ay0: 211, ax1: 166 + s * 10, ay1: 106, ac1: 0.8, bx1: 124, vg: s * 10 }, { mat: "cuoi", mieng: "cuoi", tay: ["nam", o.cam ? "nam" : "xoe"], truoc: [0, 1] }];
    } },
    tut: { T: 0.6, dep: 0.2, f(t) {
      const s = sin((t / 0.6) * 2 * PI);
      return [{ r: s * 6, hy: -4, hr: -s * 5, ny: 5, cs: 1.14, cr: s * 8, ax0: 30 + s * 5, ay0: 104, ac0: 0.6, ax1: 170 + s * 5, ay1: 104, ac1: 0.6, bx0: 74 - s * 5, by0: CN - 9 + s * 5, bg0: 16, bx1: 126 - s * 5, by1: CN - 9 - s * 5, bg1: -16 }, { mat: "tron", mieng: "o", tay: ["xoe", "xoe"], truoc: [1, 1], dh: "leo" }];
    } }
  };
  TH.TT = ["thuong", "vui", "reo", "buon", "nghi", "chay", "leo", "trong", "ngac", ...Object.keys(TT).filter((k) => !["thuong", "vui", "reo", "buon", "nghi", "chay", "leo", "trong", "ngac"].includes(k))];
  const nhan = (a, b) => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];
  const dich = (x, y) => [1, 0, 0, 1, x, y], quay = (d) => { const r = (d * PI) / 180, c = cos(r), s = sin(r); return [c, s, -s, c, 0, 0]; }, gian = (x, y) => [x, 0, 0, y, 0, 0], noi = (...l) => l.reduce(nhan);
  const quanh = (x, y, r, sx = 1, sy = 1) => noi(dich(x, y), quay(r), gian(sx, sy), dich(-x, -y));
  // Khớp hai đốt: từ gốc S tới đích W; c dương thì khuỷu ra ngoài (i = 0 trái, 1 phải). Bột dẻo nên với quá tầm thì đốt giãn ra.
  const khop = (S, W, l1, l2, c, i, t1 = l1) => { // t1: độ dài đốt đầu lúc vẽ (đùi co ngắn khi ngồi hướng về phía người xem)
    const dx = W[0] - S[0], dy = W[1] - S[1], d = Math.max(8, Math.hypot(dx, dy)), k = d > l1 + l2 ? d / (l1 + l2) : 1, a1 = l1 * k, a2 = l2 * k, g = Math.atan2(dy, dx), a = Math.acos(kep((a1 * a1 + d * d - a2 * a2) / (2 * a1 * d), -1, 1)) * c * (i ? -1 : 1);
    const ex = S[0] + a1 * cos(g + a), ey = S[1] + a1 * sin(g + a), l = Math.hypot(W[0] - ex, W[1] - ey), g2 = Math.atan2(W[1] - ey, W[0] - ex);
    return { m1: noi(dich(S[0], S[1]), quay(((g + a) * 180) / PI - 90), gian(1, a1 / t1)), m2: noi(dich(ex, ey), quay((g2 * 180) / PI - 90), gian(1, l / l2)), g: (g2 * 180) / PI - 90 };
  };
  const DAYX = 167; // dây leo của dáng bam
  /* Số đo + chi tiết → danh sách mảnh theo đúng thứ tự đè lớp: [mã mảnh, ma trận, độ đậm] */
  const xep = (o, q, f, { chop = 1, nhinX = 0, nhinY = 0, t = 0, gop = 0 } = {}) => {
    const l = [], them = (id, m, a) => l.push([id, m, a == null ? 1 : a]), N = o.nv, I = [1, 0, 0, 1, 0, 0];
    const goc = noi(dich(100 + q.x, DAT + q.y), quay(q.r), gian(q.sx, q.sy), dich(-100, -DAT)), than = nhan(goc, noi(dich(100 + q.tx, 206 + q.ty), quay(q.tr), dich(-100, -206))), dau = nhan(than, noi(dich(100 + q.hx, 140 + q.hy), quay(q.hr), dich(-100, -140)));
    const cao = kep(-q.y / 40, 0, 1);
    if (N.hieu) B.HIEU.dat(o.hieu, 0, t, them);
    if (f.du) { them("day", noi(goc, dich(22, 230), quay(2.15))); them("day", noi(goc, dich(178, 230), quay(-2.15))); them("ghe", goc); }
    else if (!f.bay) them("bong", quanh(100, DAT, 0, 1 - cao * 0.34, 1 - cao * 0.34), 1 - cao * 0.45);
    const tay = [0, 1].map((i) => { const W = [q["ax" + i], q["ay" + i]], k = khop(VAI[i], W, T1, T2, q["ac" + i], i); return { m1: nhan(than, k.m1), m2: nhan(than, k.m2), mt: nhan(than, noi(dich(W[0], W[1]), quay(k.g + q["ag" + i] * (i ? -1 : 1)))), md: nhan(than, dich(W[0], W[1])) }; });
    if (N.lung) them("lung", than);
    if (N.sau) them("sau", than);
    if (N.ms) them("ms", dau);
    // Chân: chạy thì giày cùng quay sang phải
    [0, 1].forEach((i) => { const H = [HONG[i][0] + q.tx, HONG[i][1] + q.ty], F = [q["bx" + i], q["by" + i]], k = khop(H, F, C1 * (f.dui1 || 1), C2, f.giay ? q.bc * (i ? -1 : 1) : q.bc * 0.8, i, C1), g = f.giay ? 1 : i; const mg = nhan(goc, noi(dich(F[0], F[1]), quay(q["bg" + i]))); if (N.dai) { them("giay" + g, mg); them("go", nhan(goc, k.m2)); } them("cang" + i, nhan(goc, k.m2)); if (!N.dai) them("giay" + g, mg); them("dui" + i, nhan(goc, k.m1)); });
    if (gop && !N.vay) them("hong+than", than);
    else { them("hong", than); if (N.vay) them("vay", nhan(than, quanh(100, 204, -q.r * 0.6 + (f.giay ? -6 : 0)))); them("than", than); }
    if (N.ta) them("ta", nhan(than, quanh(100, 204, -q.r * 0.7 - q.tr * 0.5 + (f.giay ? -8 : 0))));
    const veTay = (i) => {
      const a = tay[i], d = f.tay[i], duoi = N.camDuoi && i && !f.dui && !f.que && !f.du && !f.leoDay && f.den == null, cam = () => { if (f.dui) them("gay", nhan(a.md, quay(f.dui[i]))); else if (f.que) them("que", nhan(a.md, quay(f.que[i]))); else if (i && f.den != null) them("den", nhan(a.md, quay(f.den))); else if (i && N.cam && !f.du && !f.leoDay) them("cam", nhan(a.md, quay(N.co0 ? kep(q.vg, -5, 5) : q.vg + (o.datTay[2] || 0)))); };
      if (duoi) cam();
      if (N.tran) { them("td" + i, a.m2); them("tt" + i, a.m1); duoi || cam(); if (d !== "an") them("tay" + i + ":" + d, a.mt); return; }
      them("ku", a.m2); them("tt" + i, a.m1); duoi || cam();
      if (d !== "an") them("tay" + i + ":" + d, a.mt);
      them("td" + i, a.m2);
    };
    [0, 1].forEach((i) => f.truoc[i] || veTay(i));
    if (N.co) them("co", than);
    const c4 = N.chom, chom = c4 && nhan(dau, noi(dich(124 + c4[0], 50 + c4[1]), quay(q.cr * o.lac * (c4[4] == null ? 1 : c4[4]) + (c4[2] || 0)), gian(c4[3] || 1, (c4[3] || 1) * q.cs)));
    if (chom && !N.chomTren) them("chom", chom);
    if (gop) them("dau+vat", dau);
    else { them("dau", dau); them("vat", nhan(dau, dich(q.nx * 0.22, q.ny * 0.22))); }
    const mat = nhan(dau, dich(q.nx + nhinX, q.ny + nhinY));
    if (gop && !N.kinMat) them("mat:" + (chop < 0.6 ? "nham" : f.mat || "") + "+mieng:" + (f.mieng || ""), mat);
    else if (!N.kinMat) { them("mat:" + (chop < 0.25 ? "nham" : f.mat || ""), chop >= 0.25 && chop < 1 ? nhan(mat, quanh(100, 103, 0, 1, chop)) : mat); them("mieng:" + (f.mieng || ""), mat); }
    if (N.kinh) them("kinh", nhan(dau, dich(q.nx * 0.8, q.ny * 0.8)));
    if (N.mu) them("mu", dau);
    if (chom && N.chomTren) them("chom", chom);
    if (f.leoDay) { // dây nằm trước người, sau hai bàn tay và bàn chân trái
      const g = l.findIndex((x) => x[0] === "giay0"), gi = g < 0 ? null : l.splice(g, 1)[0];
      them("day", dich(DAYX, 295)); them("day", dich(DAYX, -24)); gi && l.push(gi);
    }
    [0, 1].forEach((i) => f.truoc[i] && veTay(i));
    if (f.dh && B.DAUHIEU[f.dh]) B.DAUHIEU[f.dh].dat(t, them, f.dh === "chay" ? I : dau);
    if (N.thu) B.THU.dat(o.thu, t, them, f);
    if (N.hieu) B.HIEU.dat(o.hieu, 1, t, them);
    return l;
  };

  /* ================= TỪNG MẢNH ================= hàm vẽ và khung [x, y, rộng, cao] trong toạ độ riêng của mảnh */
  const nguoi = (ma, mau2, mauA, mauB) => {
    const c = TH.doc(ma), o = { ma: c.ma, thu: c.thu, hieu: c.hieu, c }, a = mauA || TH.MAU.da[c.da], b = mauB || mau2 || TH.MAU.mautoc[c.mautoc], ao = TH.MAU.mauao[c.mauao];
    const ph = B.TRANG[c.ao] || B.TRANG[0], kq = ph.bo ? 0 : c.quan || (ph.rieng ? 0 : [1, 2, 3, 4, 6][c.so % 5]), ct = { a, b, so: c.so, mu: c.mu, lung: c.lung, ao: c.ao }, mu = c.mu ? B.MU[c.mu] : null, lg = c.lung ? B.LUNG[c.lung] : null, doan = ph.co || {};
    let tpm = null, so = -1;
    const tp = () => { if (so !== B.phien) { so = B.phien; tpm = ph.ve(ao, ct); if (kq) tpm.quan = B.QUAN[kq](ao, c.so >>> 3); if (c.giay && !ph.kin) tpm.giay = B.GIAYC[c.giay](ao, b); } return tpm; }; // vẽ lại khi sang sổ màu mới
    o.a = a; o.b = b; o.ao = ao; o.lac = B.CHOM_LAC[c.toc] == null ? 1 : B.CHOM_LAC[c.toc]; o.cam = !!(lg && lg.cam); o.datTay = (lg && lg.dat) || (lg && lg.duoi ? [160, 203, 0] : [157, 194, 0]); o.dang = (ph.tui ? [1, 1, 2, 3, 0] : [0, 3, 0, 3, 0])[c.so % 5];
    o.nv = { hieu: c.hieu, thu: c.thu, lung: !!(lg && lg.s), cam: !!(lg && lg.cam), co0: c.lung === 10 || c.lung === 20, camDuoi: !!(lg && lg.duoi), sau: doan.sau, ta: doan.ta, co: doan.co, ms: !!(mu && mu.sau), mu: !!(mu && mu.t), kinh: c.kinh && B.KINH[c.kinh] ? c.kinh : 0, kinMat: 0, chom: mu && mu.chom !== undefined ? mu.chom : [0, 0], chomTren: !!((mu && mu.tren) || B.CHOM_TRUOC[c.toc]), dai: kq ? [2, 3, 4, 7, 8].includes(kq) : ph.dai, vay: kq === 5 || kq === 9 || (!kq && c.ao === 34), tran: ph.tran };
    o.ve = (id) => {
      if (id.includes("+")) return id.split("+").map(o.ve).join("");
      const [ten, d] = id.split(":"), i = Number(/\d$/.test(ten) ? ten.slice(-1) : 0), s = i ? -1 : 1;
      switch (ten.replace(/\d$/, "")) {
        case "bong": return E(100, DAT, 52, 7, "#1A0A33", 'opacity=".24"');
        case "dau": return B.dauNguoi(a, c.loai) + B.van(c.loai, a, b);
        case "vat": return B.vat(a, b);
        case "chom": return (B.CHOM[c.toc] || B.CHOM[0])(a, b);
        case "mat": return B.mat(c.mat, d, a, { loai: c.loai, b });
        case "mieng": return B.mieng(c.mieng, d, a, c.loai);
        case "mu": return mu.t(ao, ct);
        case "ms": return mu.sau(ao, ct);
        case "kinh": return B.KINH[c.kinh].t(ao, ct);
        case "lung": return lg.s(ao, ct);
        case "cam": return lg.cam(ao, ct);
        case "than": return tp().than + (lg && lg.t ? lg.t(ao, ct) : "") + B.bongCo;
        case "co": return tp().co || "";
        case "sau": return tp().sau || "";
        case "ta": return tp().ta || "";
        case "hong": return B.hong(tp().quan, a, b);
        case "ku": return B.khuyu(tp().tay);
        case "go": return B.goi(tp().quan);
        case "vay": return tp().quan.vay();
        case "tt": return B.tayTren(tp().tay, i, a, b);
        case "td": return B.tayDuoi(tp().tay, i, a, b) + (c.tay && ph.tran && (c.tay !== 2 || !i) && (c.tay !== 5 || !i) ? B.VONG[c.tay](i, ao, ct) : "");
        case "tay": return (B.TAY[d] || B.TAY.nam)(tp().tay.gang || a, s);
        case "gay": return B.gayTrong();
        case "den": return B.denPin();
        case "day": return B.dayDu();
        case "ghe": return B.gheDu();
        case "que": return B.queSang(B.chieu(b) < 0.25 || B.chieu(b) > 0.8 ? "#5BE8FF" : b);
        case "dui": return B.dui(tp().quan, i, a, b);
        case "cang": return B.cang(tp().quan, i, a, b);
        case "giay": return i ? G(B.giay(tp().giay, a, b), "scale(-1 1)") : B.giay(tp().giay, a, b);
        case "thu": return B.THU.ve(c.thu, d, ct);
        case "hs": case "ht": return B.HIEU.ve(c.hieu, id, ct);
        case "dh": return B.DAUHIEU.ve(d, a, b);
        default: return "";
      }
    };
    // Khung của mảnh: đủ rộng để không bị cắt khi ghép vào tấm hình chung
    o.khung = (id) => {
      if (id.includes("+")) { const l = id.split("+").map(o.khung), x = Math.min(...l.map((b) => b[0])), y = Math.min(...l.map((b) => b[1])); return [x, y, Math.max(...l.map((b) => b[0] + b[2])) - x, Math.max(...l.map((b) => b[1] + b[3])) - y]; }
      const [ten, d] = id.split(":"), k = ten.replace(/\d$/, "");
      if (k === "mu" && mu.k) return mu.k;
      if (k === "ms" && mu.ks) return mu.ks;
      if (k === "kinh" && B.KINH[c.kinh].k) return B.KINH[c.kinh].k;
      if (k === "lung" && lg.k) return lg.k;
      if (k === "cam" && lg.kc) return lg.kc;
      if (k === "sau" && doan.ks) return doan.ks;
      if (k === "ta" && doan.kt) return doan.kt;
      if (k === "thu") return B.THU.khung(c.thu, d);
      if (k === "hs" || k === "ht") return B.HIEU.khung(c.hieu, id);
      if (k === "dh") return B.DAUHIEU.khung(d);
      return { bong: [44, 273, 112, 20], dau: [32, 37, 138, 106], vat: [12, 30, 136, 104], chom: c.toc === 11 ? [-90, -38, 136, 56] : c.toc === 12 ? [-34, -40, 100, 136] : [-64, -98, 138, 124], mat: [52, 78, 104, 48], mieng: [80, 108, 64, 40], mu: [-4, -52, 208, 176], ms: [-4, -52, 208, 226], kinh: [28, 72, 144, 74], lung: [-46, 10, 292, 262], cam: [-64, -140, 128, 232], than: [40, 130, 120, 92], co: [44, 122, 112, 68], sau: [24, 128, 152, 148], ta: [24, 190, 152, 86], hong: [62, 190, 76, 40], vay: [54, 192, 92, 54], ku: [-14, -14, 28, 28], go: [-16, -16, 32, 32], tt: [-26, -22, 52, 68], td: [-32, -18, 64, 68], tay: [-24, -12, 48, 56], gay: [-10, -66, 20, 86], den: [-14, -46, 28, 70], que: [-14, -60, 28, 92], day: [-6, -328, 12, 338], ghe: [4, 214, 192, 50], dui: [-26, -22, 52, 72], cang: [-26, -20, 52, 66], giay: [-44, -35, 88, 57] }[k] || [0, 0, 1, 1];
    };
    return o;
  };

  /* ================= ẢNH TĨNH ================= */
  const KH = { than: [-52, -88, 304, 380], sat: [-14, -62, 228, 355], dau: [2, -48, 192, 192], ban: [-34, -66, 268, 268] };
  TH.CHAN = (DAT + 88) / 380; // vị trí mặt đất trong khung "than", tính theo chiều cao ảnh
  TH.KHUNG = KH;
  // Chỗ dây ra khỏi mép trên khung "than" (tỉ lệ theo bề rộng khung). du: hai dây ghế đu, nối thẳng lên diều; bam: một dây leo thẳng đứng, chạy suốt từ mép trên tới mép dưới
  TH.DAY = { du: [(34 - KH.than[0]) / KH.than[2], (166 - KH.than[0]) / KH.than[2]], bam: (DAYX - KH.than[0]) / KH.than[2] };
  const NHO = 76; // khung "dau" từ cỡ này trở xuống (hoặc không cho biết cỡ) dùng hình biểu tượng; nho:0 để lấy hình đầy đủ
  const mt = (m) => `matrix(${m.map((v) => String(Math.round(v * 1000) / 1000)).join(" ")})`;
  let dem = 0;
  // Khung "ban" (nửa người, sát đáy màn hình): nhảy nhẹ hơn cho chỏm không chạm mép trên; mũ cao, cánh, cờ to thì thu cả người một chút, cỡ giữ nguyên ở mọi trạng thái
  const VUA_MU = { 9: 0.96, 15: 0.93, 16: 0.9 }, VUA_LUNG = { 2: 0.96, 3: 0.95, 5: 0.97, 9: 0.96, 10: 0.88, 11: 0.92, 13: 0.93, 14: 0.95, 15: 0.94 };
  const trongBan = (id, m, o) => !/^(hs|ht|thu)/.test(id) || (![6, 7, 8, 12, 14].includes(o.hieu) || id.startsWith("thu")) && (m[4] > -14 && m[4] < 214 && m[5] > -46); // hạt hiệu ứng sát mép khung, hiệu ứng to dưới đất (lửa, cầu vồng, sen, vòng phép, hào quang) thì bỏ cho khỏi bị cắt
  const vuaBan = (o) => Math.min(VUA_MU[o.c.mu] || 1, VUA_LUNG[o.c.lung] || 1);
  const dangCua = (o, tt, t) => { const k = TT[tt] || TT.thuong, [q, f] = k.f(t, o); if (o.khongDui && f.dui) { f.dui = 0; f.dh = 0; f.trang = 1; } if (o.nhe) { if (q.y) q.y *= 0.35; if (tt === "buon" || tt === "nghi") f.dh = 0; } return [Object.assign({}, GOC, q), f]; };
  TH.svg = (ma, { khung = "than", tt = "thuong", pha, mau2, co: rong, nhin, trong, lat, bong = true, gon, dui, nho, vien, nguocSo } = {}) => { // nguocSo: trò tự lật cả hình thì con số trên áo được lật sẵn
    const truocG = B.gon, truocS = B.nguocSo; B.nguocSo = nguocSo || lat ? 1 : 0; B.gon = gon == null ? (rong && rong / (Array.isArray(khung) ? khung : KH[khung] || KH.than)[2] < 0.6 ? 1 : 0) : gon;
    const o = nguoi(ma, mau2), k = TT[tt] || TT.thuong, t = (pha == null ? k.dep : pha) * k.T; o.nhe = khung === "ban";
    const [q, f] = dangCua(o, tt, t), kk = Array.isArray(khung) ? khung : KH[khung] || KH.than, vua = o.nhe ? vuaBan(o) : 1;
    if (dui === false) { o.khongDui = 1; if (f.dui) { f.dui = 0; f.dh = 0; } }
    B.mo("h" + (++dem).toString(36) + "_");
    if (khung === "dau" && (nho == null ? (rong || 40) <= NHO : nho)) { // cỡ nhỏ: hình biểu tượng
      B.gon = 1;
      const [h, v] = dauNho(nguoi(ma, null, sangDen(o.a), sangDen(o.b)), tt, { vien: vien === false ? "" : vien });
      B.gon = truocG; B.nguocSo = truocS;
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${v.join(" ")}"${rong ? ` width="${Math.round(rong)}" height="${Math.round(rong)}"` : ""} aria-hidden="true">${B.dong()}${lat ? G(h, `matrix(-1 0 0 1 ${n1(2 * v[0] + Number(v[2]))} 0)`) : h}</svg>`;
    }
    const s = xep(o, q, f, { nhinX: nhin ? nhin[0] : 0, nhinY: nhin ? nhin[1] : 0, t: o.hieu === 11 ? 0.3 : t + (o.c.so % 97) / 9 }).filter(([id, m]) => (bong || id !== "bong") && (khung !== "dau" || !/^(lung|cam|thu|hs|ht|bong)/.test(id)) && (!o.nhe || trongBan(id, m, o))).map(([id, m, a]) => `<g transform="${mt(m)}"${a < 1 ? ` opacity="${Math.round(a * 100) / 100}"` : ""}>${o.ve(id)}</g>`).join("") + (trong ? B.trongCon() : "");
    B.gon = truocG; B.nguocSo = truocS;
    const s2 = vua < 1 ? G(s, `translate(${n1(100 * (1 - vua))} ${n1((kk[1] + kk[3]) * (1 - vua))}) scale(${vua})`) : s;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${kk.join(" ")}"${rong ? ` width="${Math.round(rong)}" height="${Math.round((rong * kk[3]) / kk[2])}"` : ""} aria-hidden="true">${B.dong()}${lat ? G(s2, "matrix(-1 0 0 1 200 0)") : s2}</svg>`;
  };
  /* ================= ĐẦU CỠ NHỎ ================= khung "dau" ở 30–72 điểm ảnh (bảng xếp hạng, đường lên núi): chỉ có đầu, mắt miệng to và dày, viền tối mảnh ôm ngoài
     Chỏm: phải, trên; mũ: trái, trên, phải, dưới, trong toạ độ đầu (đo từ hình thật); nhờ đó chỏm, mũ cao vẫn nằm trọn trong khung */
  const so4 = (s) => s.split(" ").map((x) => x.split(",").map(Number));
  const DO_CHOM = so4("163,-23 185,-23 165,-43 169,-11 167,-36 186,-27 173,-23 177,-29 166,-34 171,-1 192,-24 166,16 183,17 171,-15 174,-14 163,-20 163,-31 163,-32 163,-36 169,-32 167,-41 172,-20 166,-37 168,-19");
  const DO_MU = so4("0 17,11,175,138 17,33,174,138 17,6,166,138 10,-20,190,138 17,24,164,138 17,-10,172,138 17,-20,188,138 2,-28,198,138 17,-47,175,138 17,-15,172,138 8,-5,192,169 6,21,194,164 8,-11,192,138 14,-30,186,138 17,-60,167,138 9,-70,191,138 17,16,171,190 17,27,181,138 16,17,184,138 17,33,165,138 17,31,172,138 17,-12,169,155 17,8,180,153 17,8,166,138 17,-20,175,138 17,-20,184,138 17,11,163,138 17,-8,166,138 10,-25,190,138 17,33,168,138 17,4,165,138");
  const VIEN = "#1A1130", sangDen = (c) => (B.chieu(c) < 0.05 ? B.mix(c, "#9A93C9", 0.26) : c); // bột đen nâng sáng một chút để không chìm vào phiến tối
  const dauNho = (o, tt, { vien = VIEN, day: d1 = 4.6, ngoai = "#FFF8EA", d2 = 2.7 } = {}) => { // vien: nét tối ôm sát (nổi trên núi sáng màu); ngoai: nét sáng ngoài cùng (tách khỏi nền tối)
    const day = vien ? d1 + d2 : 0;
    const c = o.c, N = o.nv, k = TT[tt] || TT.thuong, [q, f] = dangCua(o, tt, k.dep * k.T), m = c.mu ? DO_MU[c.mu] : null, d = DO_CHOM[c.toc] || DO_CHOM[0], c4 = N.chom;
    // thu chỏm vừa khung; chỏm mọc trên mũ thì chừa thêm chỗ
    const yM = m ? m[1] : 60, tren = Math.min(m && c4 && c4[1] < -8 ? -36 : -14, yM), s = c4 ? Math.min(0.82, (50 + c4[1] - tren) / (50 - d[1]), 47 / (d[0] - 124)) * (c4[3] || 1) : 0, dinh = Math.min(yM, c4 ? 50 + c4[1] - (50 - d[1]) * s : 41);
    const bo = (x, tf) => (x ? (tf ? G(x, tf) : x) : ""), chom = c4 ? bo(o.ve("chom"), `translate(${124 + c4[0]} ${50 + c4[1]}) rotate(${n1(kep(q.cr, -14, 60) * 0.8 * o.lac + (c4[2] || 0))}) scale(${Math.round(s * 100) / 100})`) : "";
    const ms = N.ms ? o.ve("ms") : "", mu = N.mu ? o.ve("mu") : "", than = B.dauNguoi(o.a, 1), vat = B.vat(o.a, o.b), kinh = N.kinh ? o.ve("kinh") : "", van = [1, 2, 3, 6, 7, 8].includes(c.loai) ? B.van(c.loai, o.a, o.b) : "";
    const hinh = [ms, N.chomTren ? "" : chom, than, vat, mu, N.chomTren ? chom : "", kinh], mat = G(B.matNho(c.mat, f.mat, o.a, { loai: c.loai, b: o.b }) + B.miengNho(c.mieng, f.mieng, o.a, c.loai), `translate(${n1((q.nx || 0) * 0.4)} ${n1((q.ny || 0) * 0.4)})`);
    let lop = (vien ? `<g opacity=".92">${hinh.map((h) => B.vienNgoai(h, day, ngoai)).join("")}</g>${hinh.map((h) => B.vienNgoai(h, d1, vien)).join("")}` : "") + hinh[0] + hinh[1] + than + van + vat + mat + kinh + mu + hinh[5];
    // khung vuông ôm vừa: mũ to thì nới, đầu nằm giữa theo chiều ngang; khăn dài thì cắt cong ở dưới cằm
    const day1 = m && m[3] > 172 ? 156 : Math.max(140, m ? m[3] : 0), l = Math.min(m ? m[0] : 17, 17) - day - 1, r = Math.max(m ? m[2] : 163, c4 ? 124 + c4[0] + (d[0] - 124) * s : 163) + day + 1, t0 = dinh - day - 1, b0 = day1 + day + 0.5, canhV = Math.max(r - l, b0 - t0, 164);
    if (m && m[3] > 172) lop = `<g clip-path="${B.cat("M-20 -90H220V122C196 150 150 161.500 100 161.5S4 150 -20 122Z")}">${lop}</g>` + (vien ? B.L("M38 149C58 158 78 161.500 100 161.5S142 158 162 149", ngoai, day * 1.6) + B.L("M38 149C58 158 78 161.500 100 161.5S142 158 162 149", vien, d1) : "");
    return [G(lop, `rotate(${n1(q.hr * 0.55)} 100 120)`), [n1((l + r) / 2 - canhV / 2), n1(b0 - canhV), n1(canhV), n1(canhV)], [l + 1, t0 + 1, r - 1, b0 - 0.5]];
  };

  /* ================= ẢNH, CANVAS ================= có bộ nhớ đệm, tự bỏ bớt ảnh cũ khi đầy */
  const GON = 0.6; // nhỏ hơn 0,6 điểm ảnh cho một đơn vị vẽ thì dùng nét rút gọn (bỏ vân vải, đường chỉ, nếp nhỏ)
  const Kho = (tran) => { const m = new Map(); let nang = 0; return { co: (k) => m.has(k), lay(k) { const v = m.get(k); if (v) { m.delete(k); m.set(k, v); } return v && v[0]; }, cat(k, v, n = 0) { if (m.has(k)) nang -= m.get(k)[1]; m.delete(k); m.set(k, [v, n]); nang += n; for (const [q, x] of m) { if (nang <= tran || m.size < 3) break; m.delete(q); nang -= x[1]; } return v; }, bo(k) { if (m.has(k)) { nang -= m.get(k)[1]; m.delete(k); } } }; };
  const DT = typeof navigator !== "undefined" && /iPhone|iPad|Android|Mobile/.test(navigator.userAgent || "");
  const khoAnh = Kho(DT ? 10e6 : 40e6), khoRoi = Kho(DT ? 24e6 : 90e6), khoUrl = new Map();
  const moc = () => { const c = document.createElement("canvas"); return [c, c.getContext("2d")]; };
  const giaiMa = (s) => { const im = new Image(), url = URL.createObjectURL(new Blob([s], { type: "image/svg+xml" })); im.decoding = "async"; return new Promise((ok, hong) => { im.onload = () => ok(im); im.onerror = hong; im.src = url; }).then((x) => (x.decode ? x.decode().catch(() => 0) : 0)).then(() => { setTimeout(() => URL.revokeObjectURL(url), 4000); return im; }); };
  /* Ánh sáng nướng sẵn. sang: { vien: màu viền sáng, huong: [dx, dy] hướng về phía đèn, vien2, huong2: đèn thứ hai (hai bên hai màu), manh: độ mạnh viền 0..1.
     troi: màu môi trường ám lên người (nhân màu), dam: độ ám, day: bề dày viền theo chiều cao ảnh }. toi: thân gần đen, chỉ còn viền sáng (lúc hồi hộp trước khi công bố).
     n: số nấc chuyển của viền, ít thì nhanh. Các canvas nháp dùng lại, không tạo mới ở mỗi khung hình */
  const NH = [], nhap = (i, w, h) => { const q = NH[i] || (NH[i] = moc()), [c, x] = q; if (c.width < w || c.height < h) { c.width = Math.max(c.width, w); c.height = Math.max(c.height, h); } else { x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = "source-over"; x.clearRect(0, 0, w, h); } return q; };
  const phuSang = (c, sg, { toi: den, n = 5 } = {}) => {
    // Viền tính ở nửa cỡ khi hình to: mép ngoài vẫn sắc vì lúc dán chỉ dán trong phần có hình
    const W = c.width, H = c.height, z = H > 240 ? 0.5 : 1, w = Math.ceil(W * z), h = Math.ceil(H * z), x = c.getContext("2d"), s = sg || {}, k = Math.max(1.2, H * (s.day || (den ? 0.017 : 0.013))) * z, ve = (y, a, dx = 0, dy = 0) => y.drawImage(a, 0, 0, w, h, dx, dy, w, h);
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1;
    const ds = [[s.huong || [-0.7, -0.7], s.vien || (den ? "#FFE6B8" : ""), s.manh == null ? (den ? 1 : 0.85) : s.manh]];
    if (s.vien2) ds.push([s.huong2 || [0.8, -0.6], s.vien2, s.manh2 == null ? ds[0][2] : s.manh2]);
    else if (den) ds.push([[-ds[0][0][0], ds[0][0][1] * 0.6], ds[0][1], 0.35]);
    const [goc, g0] = nhap(0, w, h); g0.drawImage(c, 0, 0, W, H, 0, 0, w, h);
    // viền của từng đèn: phần hình không bị chính hình ấy (dời về phía ngược đèn) che
    const vien = ds.filter((d) => d[1]).map(([[dx, dy], mau, a], j) => {
      const l = Math.hypot(dx, dy) || 1, [r, y] = nhap(2 + j, w, h);
      for (let i = 1; i <= n; i++) { const [q, b] = nhap(1, w, h); ve(b, goc); b.globalCompositeOperation = "destination-out"; ve(b, goc, (-dx / l) * k * (i / n), (-dy / l) * k * (i / n)); y.globalAlpha = 1 / n; y.globalCompositeOperation = "lighter"; ve(y, q); }
      y.globalAlpha = 1; y.globalCompositeOperation = "source-in"; y.fillStyle = mau; y.fillRect(0, 0, w, h);
      return [r, a];
    });
    x.save();
    if (den) { x.globalCompositeOperation = "source-atop"; x.globalAlpha = 0.94; x.fillStyle = s.troi && s.troi.length === 7 ? B.mix(s.troi, "#07050F", 0.86) : "#0B0816"; x.fillRect(0, 0, W, H); }
    else if (s.troi) { x.globalCompositeOperation = "source-atop"; x.globalAlpha = (s.dam || 0.16) * 0.9; x.fillStyle = B.mix(s.troi, "#05030C", 0.35); x.fillRect(0, 0, W, H); }
    const dan = (r) => x.drawImage(r, 0, 0, w, h, 0, 0, W, H);
    vien.forEach(([r, a]) => { x.globalCompositeOperation = "source-atop"; x.globalAlpha = den ? a : a * 0.72; dan(r); if (!den) x.globalCompositeOperation = "screen"; x.globalAlpha = den ? a : a * 0.45; dan(r); });
    x.restore();
    return c;
  };
  TH.phuSang = phuSang;
  const chepCanvas = (c) => { const [q, y] = moc(); q.width = c.width; q.height = c.height; y.drawImage(c, 0, 0); return q; };
  TH.canvas = (ma, op = {}) => {
    const cx = Math.max(8, Math.round(op.co || 200)), sg = op.sang || op.toi ? JSON.stringify([op.sang, op.toi ? 1 : 0]) : "", k = [TH.doc(ma).ma, op.khung, op.tt, op.pha, op.mau2, op.trong, op.lat, op.nhin, op.bong, op.dui, op.nho, op.vien, op.nguocSo ? 1 : 0, cx, sg].join("|");
    if (khoAnh.co(k)) return khoAnh.lay(k);
    if (op.khung === "dau" && op.nho == null) op = Object.assign({}, op, { nho: cx <= 1.6 * NHO });
    const kk = Array.isArray(op.khung) ? op.khung : KH[op.khung] || KH.than, S = cx / kk[2], cy = Math.round(cx * kk[3] / kk[2]);
    if (sg) return khoAnh.cat(k, TH.canvas(ma, Object.assign({}, op, { sang: null, toi: false, bong: false })).then((c0) => {
      const c = phuSang(chepCanvas(c0), op.sang, { toi: op.toi });
      if (op.bong === false) return c;
      const [q, y] = moc(); q.width = c.width; q.height = c.height; // bóng dưới chân nằm sau lớp ánh sáng
      y.save(); y.translate((100 - kk[0]) * S, (DAT - kk[1]) * S); y.scale(52 * S, 7 * S); y.globalAlpha = op.toi ? 0.5 : 0.24; y.fillStyle = "#12071F"; y.beginPath(); y.arc(0, 0, 1, 0, PI * 2); y.fill(); y.restore(); y.drawImage(c, 0, 0);
      return q;
    }), cx * cy);
    return khoAnh.cat(k, giaiMa(TH.svg(ma, Object.assign({}, op, { co: cx }))).then((im) => { const [c, x] = moc(); c.width = cx; c.height = cy; x.drawImage(im, 0, 0, cx, cy); return c; }), cx * cy);
  };
  /* Ảnh phản chiếu trên mặt đường ướt, sàn bóng: lật ngược, mờ dần. Mép trên của ảnh là đúng mặt đất: ctx.drawImage(p, x - p.width / 2, y).
     dai: lấy bao nhiêu phần chiều cao, mo: độ đậm ở chân, gon: biên độ gợn nước (điểm ảnh) */
  TH.phan = (ma, op = {}) => {
    const { dai = 0.62, mo: dam = 0.42, gon: song = 0 } = op, o2 = Object.assign({}, op, { bong: false, khung: "than" }), k = "phan|" + JSON.stringify([TH.doc(ma).ma, op]);
    delete o2.dai; delete o2.mo; delete o2.gon;
    if (khoAnh.co(k)) return khoAnh.lay(k);
    return khoAnh.cat(k, TH.canvas(ma, o2).then((c) => {
      const w = c.width, y0 = Math.round(c.height * TH.CHAN), h = Math.round(y0 * dai), [q, x] = moc(); q.width = w; q.height = h;
      const nho = moc(), z = 0.5; nho[0].width = Math.max(1, Math.round(w * z)); nho[0].height = Math.max(1, Math.round(h * z)); nho[1].drawImage(c, 0, y0 - h, w, h, 0, 0, nho[0].width, nho[0].height); // thu nhỏ rồi phóng lại cho nhoè nhẹ
      if (song) for (let i = 0; i < h; i += 2) { const dx = Math.sin(i * 0.19) * song * (0.3 + i / h); x.drawImage(nho[0], 0, Math.max(0, (h - i - 2) * z), nho[0].width, 2 * z, dx, i, w, 2.2); }
      else { x.save(); x.translate(0, h); x.scale(1, -1); x.drawImage(nho[0], 0, 0, w, h); x.restore(); }
      const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, `rgba(0,0,0,${dam})`); g.addColorStop(0.35, `rgba(0,0,0,${dam * 0.5})`); g.addColorStop(1, "rgba(0,0,0,0)");
      x.globalCompositeOperation = "destination-in"; x.fillStyle = g; x.fillRect(0, 0, w, h);
      return q;
    }), 1);
  };
  /* Bóng đổ mềm theo hướng đèn: rõ ở gót chân, nhoè và nhạt dần về phía đầu. huong: hướng về phía đèn (bóng ngả ngược lại); phia: "sau" | "truoc" (bóng ngả về phía người xem).
     Trả { anh, ve(ctx, x, y, cao) } với (x, y) là điểm giữa hai chân, cao là chiều cao khung như ảnh "than" */
  TH.bong = (ma, op = {}) => {
    const { co: cx = 200, huong = [-0.7, -0.7], dai = 0.36, mo: dam = 0.32, mau = "#12071F", phia = "sau", tt, pha, dui } = op, k = "bong|" + JSON.stringify([TH.doc(ma).ma, cx, huong, dai, dam, mau, phia, tt, pha, dui]);
    if (khoAnh.co(k)) return khoAnh.lay(k);
    return khoAnh.cat(k, TH.canvas(ma, { co: Math.max(40, Math.round(cx * 0.5)), tt, pha, dui, bong: false }).then((c) => {
      const S = 0.5, w = c.width, h = c.height, chanY = h * TH.CHAN, chanX = w * ((100 - KH.than[0]) / KH.than[2]), nghieng = kep(-huong[0] * 1.15, -1.4, 1.4), dep = (phia === "truoc" ? -1 : 1) * dai, W = Math.ceil(w * 2 + chanY * abs(nghieng) * 2 * dai), H = Math.ceil(chanY * dai + h * 0.16), ox = W / 2, oy = phia === "truoc" ? h * 0.08 : H - h * 0.08, [den, z] = moc(), [q, x] = moc();
      den.width = w; den.height = h; z.drawImage(c, 0, 0); z.globalCompositeOperation = "source-in"; z.fillStyle = mau; z.fillRect(0, 0, w, h);
      q.width = W; q.height = H;
      [0.4, 1, 1.8, 2.8].forEach((r, j) => { for (let i = 0; i < 6; i++) { const g = (i / 6) * 2 * PI + j; x.globalAlpha = 0.075; x.setTransform(1, 0, -nghieng * dai * 1.6, dep, ox + cos(g) * r - chanX + nghieng * dai * 1.6 * chanY, oy + sin(g) * r * 0.6 - dep * chanY); x.drawImage(den, 0, 0); } });
      x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = "destination-in";
      const g = x.createLinearGradient(0, oy, 0, oy - chanY * dep * 0.95); g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(0.5, "rgba(0,0,0,.55)"); g.addColorStop(1, "rgba(0,0,0,.08)"); x.fillStyle = g; x.fillRect(0, 0, W, H);
      x.globalCompositeOperation = "source-over"; const t = x.createRadialGradient(0, 0, 0, 0, 0, 1); t.addColorStop(0, mau); t.addColorStop(1, B.rgba(mau, 0)); // tiếp đất
      x.save(); x.translate(ox, oy); x.scale(w * 0.21, h * 0.026); x.globalAlpha = 0.9; x.fillStyle = t; x.beginPath(); x.arc(0, 0, 1, 0, 2 * PI); x.fill(); x.restore();
      return { anh: q, ve(ctx, X, Y, cao = h / S) { const f = cao / h; ctx.save(); ctx.globalAlpha *= dam / 0.42; ctx.drawImage(q, X - ox * f, Y - oy * f, W * f, H * f); ctx.restore(); } };
    }), 1);
  };
  // Đường dẫn ảnh dùng lại được cho danh sách; cỡ nhỏ dùng nét rút gọn
  TH.anh = (ma, { khung = "than", tt = "thuong", co: cx = 200, lat, mau2 } = {}) => {
    const nho = khung === "dau" && cx <= NHO ? 1 : 0, g = cx / (KH[khung] || KH.than)[2] < GON * 0.9 ? 1 : 0, k = [TH.doc(ma).ma, khung, tt, g, nho, lat ? 1 : 0, mau2 || ""].join("|");
    if (!khoUrl.has(k)) { if (khoUrl.size > 500) { const [q, v] = khoUrl.entries().next().value; URL.revokeObjectURL(v); khoUrl.delete(q); } khoUrl.set(k, URL.createObjectURL(new Blob([TH.svg(ma, { khung, tt, lat, mau2, co: g ? 160 : 480, gon: g, nho })], { type: "image/svg+xml" }))); }
    return khoUrl.get(k);
  };
  TH.html = (ma, cx = 48, { khung = cx <= 72 ? "dau" : "than", tt, lop = "", lat, mau2 } = {}) => { const v = KH[khung] || KH.than; return `<img class="th-anh ${lop}" src="${TH.anh(ma, { khung, tt, co: cx, lat, mau2 })}" width="${cx}" height="${Math.round((cx * v[3]) / v[2])}" alt="" draggable="false">`; };
  TH.png = (ma, w = 1000, op) => TH.canvas(ma, Object.assign({ khung: "than", tt: "vui" }, op, { co: w })).then((c) => new Promise((ok) => c.toBlob(ok, "image/png")));

  /* ================= HỘP ÔM SÁT ================= TH.hop(ma, { khung, tt, co, lat }) → { x, y, w, h } của phần nhìn thấy, theo điểm ảnh trong ảnh rộng co px mà TH.svg / TH.html cùng tham số vẽ ra.
     Trả ngay, không đợi tải ảnh. Không tính bóng đất và nét mờ. dauHieu:false bỏ dấu hiệu quanh đầu (tia, giọt nước); hieu:false bỏ hiệu ứng, bạn đồng hành.
     Mỗi mảnh đo một lần (bao lồi trong toạ độ riêng), mọi bạn mặc cùng món dùng chung, nên lần sau chỉ còn phép nhân ma trận. */
  let doEl = null;
  const khoBao = new Map(), BO_DO = /^(bong|mat|mieng|hong|go|ku|co|tt|dui)\d?(:|$)/;
  // mảnh phụ thuộc món nào thì ghi món ấy vào khoá
  const KHOA_BAO = { chom: ["toc"], mu: ["mu"], ms: ["mu"], kinh: ["kinh"], lung: ["lung"], cam: ["lung"], than: ["ao", "lung"], sau: ["ao"], ta: ["ao"], vay: ["quan", "ao"], cang: ["quan", "ao"], td: ["ao", "tay"], giay: ["giay", "ao"], thu: ["thu"], hs: ["hieu"], ht: ["hieu"] };
  const baoLoi = (l) => { l.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const mot = (d) => { const r = []; for (const p of d) { while (r.length > 1 && (r[r.length - 1][0] - r[r.length - 2][0]) * (p[1] - r[r.length - 2][1]) - (r[r.length - 1][1] - r[r.length - 2][1]) * (p[0] - r[r.length - 2][0]) <= 0) r.pop(); r.push(p); } r.pop(); return r; }; return mot(l).concat(mot(l.slice().reverse())); };
  const khoaBao = (o, id) => id + "|" + (KHOA_BAO[id.split(":")[0].replace(/\d$/, "")] || []).map((s) => o.c[s]).join();
  // Đo một lượt mọi mảnh chưa có trong kho
  const doBao = (o, ids) => {
    const moi = ids.filter((id) => !khoBao.has(khoaBao(o, id)));
    if (!moi.length) return;
    if (typeof document === "undefined") return moi.forEach((id) => { const b = o.khung(id); khoBao.set(khoaBao(o, id), [[b[0], b[1]], [b[0] + b[2], b[1]], [b[0], b[1] + b[3]], [b[0] + b[2], b[1] + b[3]]]); });
    if (!doEl) { doEl = document.createElement("div"); doEl.setAttribute("aria-hidden", "true"); doEl.style.cssText = "position:fixed;left:0;top:0;width:1px;height:1px;overflow:hidden;visibility:hidden;pointer-events:none;contain:strict"; }
    if (!doEl.isConnected) document.body.append(doEl);
    const g0 = B.gon; B.gon = 1; B.mo("bb"); const s = moi.map((id) => `<g>${o.ve(id)}</g>`).join(""); B.gon = g0;
    doEl.innerHTML = `<svg width="10" height="10">${B.dong()}<g>${s}</g></svg>`;
    [...doEl.firstChild.lastChild.children].forEach((goc, i) => {
      const l = [], dd = []; let h = [1e9, 1e9, -1e9, -1e9];
      goc.querySelectorAll("path,ellipse,circle,rect").forEach((e) => {
        const f = e.getAttribute("fill"), n = e.getAttribute("stroke"), net = n && n !== "none" ? Number(e.getAttribute("stroke-width") || 1) : 0; let mo = net ? 1 : Number(e.getAttribute("fill-opacity") || 1);
        if ((f === "none" && !net) || e.closest("defs,clipPath,mask,pattern")) return;
        for (let x = e; x !== goc; x = x.parentNode) { if (x.hasAttribute("clip-path")) return; mo *= Number(x.getAttribute("opacity") || 1); } // hoạ tiết cắt trong khuôn thì đã nằm trong khuôn
        const m = mo < 0.35 ? null : e.getCTM(); if (!m) return;
        const q = e.getBBox(), d = (net / 2) * Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)), z = [[q.x, q.y], [q.x + q.width, q.y], [q.x, q.y + q.height], [q.x + q.width, q.y + q.height]].map(([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]), X = z.map((p) => p[0]), Y = z.map((p) => p[1]);
        l.push({ e, m, d, b: [Math.min(...X) - d, Math.min(...Y) - d, Math.max(...X) + d, Math.max(...Y) + d] });
      });
      l.sort((a, c) => (c.b[2] - c.b[0]) * (c.b[3] - c.b[1]) - (a.b[2] - a.b[0]) * (a.b[3] - a.b[1])).forEach(({ e, m, d, b: q }) => {
        if (q[0] >= h[0] && q[1] >= h[1] && q[2] <= h[2] && q[3] <= h[3]) return;
        let n = 0; try { n = e.getTotalLength(); } catch (x) {}
        const them = (x, y) => (d ? [[-d, 0], [d, 0], [0, -d], [0, d]] : [[0, 0]]).forEach(([u, v]) => { const X = x + u, Y = y + v; h = [Math.min(h[0], X), Math.min(h[1], Y), Math.max(h[2], X), Math.max(h[3], Y)]; dd.push([X, Y]); });
        if (n > 0) for (let k = 0; k < 32; k++) { const p = e.getPointAtLength((n * k) / 32); them(m.a * p.x + m.c * p.y + m.e, m.b * p.x + m.d * p.y + m.f); } else { them(q[0] + d, q[1] + d); them(q[2] - d, q[3] - d); }
      });
      khoBao.set(khoaBao(o, moi[i]), dd.length > 2 ? baoLoi(dd) : dd);
    });
    doEl.innerHTML = "";
  };
  const hopDS = (o, ds, { dauHieu = true, hieu = true } = {}) => {
    const l = []; let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    ds.forEach(([id, m, mo]) => { if (mo < 0.35 || (!dauHieu && id.startsWith("dh")) || (!hieu && /^(hs|ht|thu)/.test(id))) return; id.split("+").forEach((i) => BO_DO.test(i) || l.push([i, m])); });
    doBao(o, l.map((x) => x[0]));
    l.forEach(([id, m]) => { for (const [x, y] of khoBao.get(khoaBao(o, id))) { const X = m[0] * x + m[2] * y + m[4], Y = m[1] * x + m[3] * y + m[5]; if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y; } });
    return [a, b, c, d];
  };
  TH.hop = (ma, op = {}) => {
    const { khung = "than", tt = "thuong", co: rong = 100, pha, lat, nhin } = op, nho = khung === "dau" && (op.nho == null ? rong <= NHO : op.nho), k = TT[tt] || TT.thuong, o = nguoi(ma, op.mau2);
    let v = Array.isArray(khung) ? khung : KH[khung] || KH.than, h;
    if (nho) { B.mo("bn"); const r = dauNho(o, tt); v = r[1].map(Number); h = r[2]; } // hình biểu tượng: khung đã ôm sát sẵn
    else { o.nhe = khung === "ban"; const t = (pha == null ? k.dep : pha) * k.T, [q, f] = dangCua(o, tt, t); h = hopDS(o, xep(o, q, f, { nhinX: nhin ? nhin[0] : 0, nhinY: nhin ? nhin[1] : 0, t }).filter(([id]) => khung !== "dau" || !/^(lung|cam|thu|hs|ht)/.test(id)), op); if (o.nhe) { const s = vuaBan(o), y0 = v[1] + v[3]; h = [100 + (h[0] - 100) * s, y0 + (h[1] - y0) * s, 100 + (h[2] - 100) * s, y0 + (h[3] - y0) * s]; } }
    if (lat) h = nho ? [2 * v[0] + v[2] - h[2], h[1], 2 * v[0] + v[2] - h[0], h[3]] : [200 - h[2], h[1], 200 - h[0], h[3]];
    h = [Math.max(h[0], v[0]), Math.max(h[1], v[1]), Math.min(h[2], v[0] + v[2]), Math.min(h[3], v[1] + v[3])];
    const z = rong / v[2];
    return { x: (h[0] - v[0]) * z, y: (h[1] - v[1]) * z, w: (h[2] - h[0]) * z, h: (h[3] - h[1]) * z };
  };

  /* ================= CON RỐI ================= mỗi bạn một tấm hình ghép chứa sẵn mọi mảnh; mỗi khung hình chỉ dán mảnh theo ma trận nên rất nhẹ */
  const manhCua = (o, tts, gop) => { const s = new Set(gop ? [] : ["mat:nham"]); tts.forEach((tt) => { for (let i = 0; i < 10; i++) { const t = ((i >> 1) / 5) * TT[tt].T * (o.hieu || o.thu ? 3 : 1), [q, f] = dangCua(o, tt, t); xep(o, q, f, { t, gop, chop: i & 1 ? 0 : 1 }).forEach((x) => s.add(x[0])); } }); return [...s]; };
  // s: số điểm ảnh cho một đơn vị vẽ
  TH.roi = (ma, s = 1, { mau2, gop = 0, tts = Object.keys(TT) } = {}) => {
    const m = TH.doc(ma).ma, S = Math.min(4, Math.max(0.12, Math.round(s * 20) / 20)), k = [m, S, mau2 || "", tts.length, gop].join("|");
    if (khoRoi.co(k)) return khoRoi.lay(k);
    const o = nguoi(m, mau2), g = S < GON ? 1 : 0, l = manhCua(o, tts, gop).map((id) => [id, o.khung(id)]).filter((x) => x[1][2] > 1).sort((a, b) => b[1][3] - a[1][3]), dem2 = 2 / S, W = Math.max(...l.map((x) => x[1][2]), Math.sqrt(l.reduce((a, x) => a + (x[1][2] + dem2) * (x[1][3] + dem2), 0)) * 1.06) + dem2, cho = {};
    let X = dem2 / 2, Y = dem2 / 2, H = 0;
    l.forEach(([id, b]) => { if (X + b[2] + dem2 / 2 > W) { X = dem2 / 2; Y += H + dem2; H = 0; } cho[id] = [Math.round(X * S) / S, Math.round(Y * S) / S, b]; X += b[2] + dem2; H = Math.max(H, b[3]); });
    const pw = Math.ceil(W * S), ph = Math.ceil((Y + H + dem2) * S), truoc = B.gon;
    B.gon = g; B.mo("r");
    const than = l.map(([id, b]) => `<svg x="${cho[id][0]}" y="${cho[id][1]}" width="${b[2]}" height="${b[3]}" viewBox="${b.join(" ")}">${o.ve(id)}</svg>`).join(""), svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${pw}" height="${ph}" viewBox="0 0 ${pw / S} ${ph / S}">${B.dong()}${than}</svg>`;
    B.gon = truoc;
    return khoRoi.cat(k, giaiMa(svg).then((im) => {
      const [c, x] = moc(); c.width = pw; c.height = ph; x.drawImage(im, 0, 0, pw, ph);
      const r = { anh: c, S, o, gop, cho: {} };
      // Cắt sát phần có hình của từng mảnh để lúc dán chỉ tốn đúng số điểm ảnh cần
      let D = null; if (pw * ph < 2.6e6) try { D = new Uint32Array(x.getImageData(0, 0, pw, ph).data.buffer); } catch (e) {}
      Object.entries(cho).forEach(([id, [x0, y0, b]]) => {
        let X0 = Math.round(x0 * S), Y0 = Math.round(y0 * S), X1 = Math.min(pw, Math.ceil(X0 + b[2] * S)), Y1 = Math.min(ph, Math.ceil(Y0 + b[3] * S)); const gx = X0, gy = Y0;
        if (D) {
          const trong = (y) => { for (let i = y * pw + X0, e = y * pw + X1; i < e; i++) if (D[i] >>> 24 > 3) return false; return true; }, cot = (xx) => { for (let y = Y0; y < Y1; y++) if (D[y * pw + xx] >>> 24 > 3) return false; return true; };
          while (Y0 < Y1 && trong(Y0)) Y0++; while (Y1 > Y0 && trong(Y1 - 1)) Y1--; if (Y1 > Y0) { while (X0 < X1 && cot(X0)) X0++; while (X1 > X0 && cot(X1 - 1)) X1--; }
          if (Y1 <= Y0 || X1 <= X0) return;
        }
        r.cho[id] = [X0, Y0, X1 - X0, Y1 - Y0, b[0] + (X0 - gx) / S, b[1] + (Y0 - gy) / S, (X1 - X0) / S, (Y1 - Y0) / S];
      });
      return r;
    }), pw * ph);
  };
  // Dán một dáng lên ctx; g: ma trận từ đơn vị vẽ sang điểm ảnh
  const dan1 = (x, r, ds, g, mo = 1) => { const c = r.cho, a = r.anh; let cu = -1; for (let i = 0; i < ds.length; i++) { const d = ds[i], v = c[d[0]]; if (!v) continue; const m = d[1], k = d[2] * mo; if (k <= 0.01) continue; if (k !== cu) x.globalAlpha = cu = k; x.setTransform(g[0] * m[0] + g[2] * m[1], g[1] * m[0] + g[3] * m[1], g[0] * m[2] + g[2] * m[3], g[1] * m[2] + g[3] * m[3], g[0] * m[4] + g[2] * m[5] + g[4], g[1] * m[4] + g[3] * m[5] + g[5]); x.drawImage(a, v[0], v[1], v[2], v[3], v[4], v[5], v[6], v[7]); } x.globalAlpha = 1; };
  // Dải khung hình cho chạy, leo, trống: n khung liền nhau trong một ảnh
  TH.dai = async (ma, { tt = "chay", co: cx = 200, n = 12, mau2, dui, sang, toi: den } = {}) => {
    const kk = KH.than, S = cx / kk[2], r = await TH.roi(ma, S, { mau2 }), k = TT[tt] || TT.thuong, h = Math.round((cx * kk[3]) / kk[2]), [anh, x] = moc();
    anh.width = cx * n; anh.height = h;
    for (let i = 0; i < n; i++) { const t = (i / n) * k.T, [q, f] = dangCua(r.o, tt, t); if (dui === false) f.dui = f.dh = 0; x.save(); x.beginPath(); x.rect(i * cx, 0, cx, h); x.clip(); dan1(x, r, xep(r.o, q, f, { t }), [S, 0, 0, S, i * cx - kk[0] * S, -kk[1] * S]); x.restore(); x.setTransform(1, 0, 0, 1, 0, 0); }
    if (sang || den) phuSang(anh, sang, { toi: den, n: 3 });
    return { anh, n, w: cx, h, giay: k.T, ve(c, t, X, Y, cao = h, { lat, mo: m = 1 } = {}) { const i = Math.floor(((((t / k.T) % 1) + 1) % 1) * n), w = (cao * cx) / h; c.save(); c.globalAlpha *= m; c.translate(X, Y); if (lat) c.scale(-1, 1); c.drawImage(anh, i * cx, 0, cx, h, (-w * (100 - kk[0])) / kk[2], -cao * TH.CHAN, w, cao); c.restore(); } };
  };

  /* ================= DIỄN VIÊN ================= chuyển trạng thái mượt, nhún khi đổi, chớp mắt, liếc nhìn, thở */
  const tinhLang = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DienVien = (ma, tt, mau2, nhe) => {
    let o = nguoi(ma, mau2), lech = (o.c.so % 97) / 9.7, hien = null, cu = null, tron = 9, nay = TT[tt] ? tt : "thuong", t = lech, ep = 0, veEp = 0, chopT = 1 + Math.random() * 3, chopK = 1, nhinT = 1.5 + Math.random() * 3, nX = 0, nY = 0, dX = 0, dY = 0, giu = 0;
    o.nhe = nhe;
    const d = {
      get tt() { return nay; }, get o() { return o; }, hien: () => hien || GOC,
      dat(m, m2) { o = nguoi(m, m2 === undefined ? mau2 : m2); o.nhe = nhe; hien = null; },
      nen(k) { veEp -= k; },
      doi(x, g = 0) { if (!TT[x]) x = "thuong"; giu = g / 1000; if (x === nay && x !== "ngac") return; cu = hien && Object.assign({}, hien); tron = 0; nay = x; t = x === "thuong" ? lech : 0; veEp += x === "buon" ? -1.4 : x === "thuong" ? 1 : 2.2; },
      buoc(dt) {
        dt = Math.min(0.25, dt); t += dt; tron += dt;
        if (giu > 0 && (giu -= dt) <= 0) d.doi("thuong");
        for (let i = Math.ceil(dt / 0.034), h = dt / i; i--; ) { veEp += (-ep * 240 - veEp * 15) * h; ep = kep(ep + veEp * h, -0.16, 0.16); }
        if ((chopT -= dt) < 0) { chopK = 0; chopT = 2.2 + Math.random() * 3.6; }
        if (chopK < 1) chopK = Math.min(1, chopK + dt / 0.17);
        if (nay === "thuong") { if ((nhinT -= dt) < 0) { nhinT = 1.2 + Math.random() * 3.4; const v = Math.random(); dX = v < 0.45 ? 0 : (Math.random() - (nhe ? 0.15 : 0.5)) * 11; dY = v < 0.45 ? 0 : (Math.random() - (nhe ? 0.95 : 0.6)) * 5; } } else dX = dY = 0;
        const k = 1 - Math.exp(-dt * 13); nX += (dX - nX) * k; nY += (dY - nY) * k;
      },
      // danh sách mảnh ở thời điểm hiện tại
      khung(tinh, gop) {
        const k = TT[nay], [q, f] = dangCua(o, nay, tinh ? k.dep * k.T : t);
        if (cu && tron < 0.26 && !tinh) { const e = em(tron / 0.26); for (const n of TEN) q[n] = cu[n] + (q[n] - cu[n]) * e; }
        hien = q;
        if (!tinh) { q.sy *= 1 + ep; q.sx *= 1 - ep * 0.6; }
        return xep(o, q, f, { t: t + lech, chop: tinh ? 1 : Math.abs(chopK * 2 - 1), nhinX: nX, nhinY: nY, gop }).filter((z) => !nhe || trongBan(z[0], z[1], o));
      }
    };
    return d;
  };
  // Một nhịp chung cho mọi nhân vật trên trang
  const ds = new Set(); let raf = 0, luc = 0;
  const nhip = (t) => { raf = ds.size ? requestAnimationFrame(nhip) : 0; const dt = Math.min(0.1, (t - (luc || t)) / 1000); luc = t; ds.forEach((f) => f(dt)); };
  const vao = (f) => { ds.add(f); if (!raf) { luc = 0; raf = requestAnimationFrame(nhip); } }, ra = (f) => ds.delete(f);

  // Nhân vật sống trong một thẻ; hiện ngay bằng SVG, có tấm hình ghép thì chuyển sang canvas
  /* dat: { rx, ry, dy, phan, bong, mau } – mặt bục hình bầu dục (điểm ảnh CSS) quanh chân: bóng đổ ngược phía đèn, bóng tiếp đất từng bàn chân, ảnh phản chiếu mờ; tất cả cắt gọn trong mặt bục.
     Tâm bầu dục nằm đúng điểm giữa hai chân, dy dời xuống. Có dat thì bỏ bóng bầu dục mặc định. */
  TH.song = (el, ma, { tt = "thuong", khung = "than", lat, mau2, sang, toi: den, nhan: moTa, dat } = {}) => {
    const v = DienVien(ma, tt, mau2, khung === "ban"), kk = Array.isArray(khung) ? khung : KH[khung] || KH.than, hop = document.createElement("div"), [c, x] = moc(), yen = tinhLang();
    let m = ma, r = null, luot = 0, W = 0, H = 0, S = 1, thay = true, song = true;
    hop.className = "th-song"; hop.style.cssText = "position:relative;width:100%;height:100%;pointer-events:none"; hop.setAttribute("aria-hidden", moTa ? "false" : "true"); if (moTa) { hop.setAttribute("role", "img"); hop.setAttribute("aria-label", moTa); }
    c.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
    const [nen, nx] = dat ? moc() : [];
    if (dat) { hop.style.zIndex = 0; nen.style.cssText = `position:absolute;left:50%;width:${2 * dat.rx}px;height:${2 * dat.ry}px;margin-left:${-dat.rx}px;border-radius:50%;z-index:-1`; }
    const veNen = (ds) => {
      const w = nen.width, h = nen.height, z = w / (2 * dat.rx), cx = w / 2, cy = h / 2 - (dat.dy || 0) * z, q = v.hien(), tr = W / 2, dd = H - (kk[1] + kk[3] - DAT) * S, cao = kep(-q.y / 40, 0, 1), l = lat ? -1 : 1; // (tr, dd): điểm giữa hai chân trên canvas
      nx.setTransform(1, 0, 0, 1, 0, 0); nx.clearRect(0, 0, w, h); nx.globalAlpha = 1;
      const lay = Math.min(dd, h * 1.2 + 40 * S); // phản chiếu: lật ngược phần chân
      nx.save(); nx.globalAlpha = dat.phan == null ? 0.2 : dat.phan; nx.translate(cx, cy + 2 * S); nx.scale(1, -1); nx.drawImage(c, 0, dd - lay, W, lay, -tr, -lay, W, lay); nx.restore();
      nx.globalCompositeOperation = "destination-in"; const g = nx.createLinearGradient(0, cy, 0, h); g.addColorStop(0, "#000"); g.addColorStop(1, "rgba(0,0,0,0)"); nx.fillStyle = g; nx.fillRect(0, 0, w, h); nx.globalCompositeOperation = "source-over";
      // bóng thân đổ ngược phía từng đèn: hình người thu nhỏ một phần tư rồi phóng lại cho mềm
      const [m, y] = nhap(4, Math.ceil(W / 4), Math.ceil(H / 4)), mw = Math.ceil(W / 4), mh = Math.ceil(H / 4), mau = dat.mau || "#04020A", dam = dat.bong == null ? 0.5 : dat.bong;
      y.drawImage(c, 0, 0, W, H, 0, 0, mw, mh); y.globalCompositeOperation = "source-in"; y.fillStyle = mau; y.fillRect(0, 0, mw, mh);
      const den2 = sang ? [sang.huong || [-0.7, -0.7]].concat(sang.vien2 ? [sang.huong2 || [0.8, -0.6]] : []) : [[-0.5, -0.9]], dep = (0.5 * dat.ry) / dat.rx;
      den2.forEach(([dx, dy]) => { const ng = kep((-dx / Math.max(0.35, abs(dy))) * 0.5, -0.9, 0.9); nx.save(); nx.globalAlpha = (dam * 0.62) / Math.sqrt(den2.length); nx.transform(4, 0, -ng * 4, dep * 4, cx - tr + ng * dd, cy - dep * dd); nx.drawImage(m, 0, 0, mw, mh, 0, 0, mw, mh); nx.restore(); });
      // bóng tiếp đất
      const vet = (X, rx, ry, a) => { if (a <= 0.01) return; nx.save(); nx.globalAlpha = a; nx.translate(cx + l * X * S, cy); nx.scale(rx * S, ry * S); const r = nx.createRadialGradient(0, 0, 0, 0, 0, 1); r.addColorStop(0, mau); r.addColorStop(0.45, B.rgba(mau, 0.62)); r.addColorStop(1, B.rgba(mau, 0)); nx.fillStyle = r; nx.beginPath(); nx.arc(0, 0, 1, 0, 2 * PI); nx.fill(); nx.restore(); };
      const ti = kep(dat.ry / dat.rx, 0.1, 0.4); vet(q.x, 74 - cao * 16, 74 * ti, dam * (0.9 - cao * 0.45));
      [0, 1].forEach((i) => { const len = kep((CN - q["by" + i] - q.y) / 30, 0, 1); vet(q.x + q["bx" + i] - 100 + (i ? 6 : -6), 27, 27 * ti * 1.1, dam * 1.5 * (1 - len) * (1 - len)); });
    };
    const tam = () => { hop.innerHTML = TH.svg(m, { tt: v.tt, khung, lat, mau2 }).replace("<svg ", '<svg preserveAspectRatio="xMidYMax meet" style="position:absolute;inset:0;width:100%;height:100%;display:block;overflow:visible" '); };
    const ve = () => { if (!r || !W) return; const S1 = khung === "ban" ? S * vuaBan(v.o) : S, g = [lat ? -S1 : S1, 0, 0, S1, W / 2 - (lat ? -1 : 1) * (kk[0] + kk[2] / 2) * S1, H - (kk[1] + kk[3]) * S1]; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); const l = v.khung(yen).filter((z) => !dat || z[0] !== "bong"), i = sang && !den ? l.findIndex((z) => z[0] === "day") : -1; dan1(x, r, i < 0 ? l : l.filter((z) => z[0] !== "day"), g); if (dat) veNen(); if (sang || den) phuSang(c, sang, { toi: den, n: 2 });
      if (i >= 0) { x.globalCompositeOperation = v.tt === "du" ? "destination-over" : "source-over"; dan1(x, r, v.tt === "du" ? l.filter((z) => z[0] === "day") : l.slice(i), g); x.globalCompositeOperation = "source-over"; } }; // dây mảnh giữ nguyên màu, không ăn viền sáng
    let don = 0, tb = 16, le = 0;
    const nang = () => sang || den || dat, buoc = (dt) => { if (!song || !thay || !c.isConnected) return; tb += (Math.min(100, dt * 1000) - tb) * 0.05; don += dt; if (tb > 23 && nang() && (le ^= 1)) return; v.buoc(don); don = 0; ve(); }; // máy chậm: hình có ánh sáng vẽ cách nhịp
    const nap = () => { const k = ++luot; if (!W) return; TH.roi(m, S, { mau2 }).then((z) => { if (k !== luot || !song) return; r = z; ve(); if (!c.isConnected) { hop.innerHTML = ""; if (dat) hop.append(nen); hop.append(c); } if (!yen) vao(buoc); }).catch(() => {}); };
    const do1 = () => { const b = hop.getBoundingClientRect(), dpr = Math.min(DT ? 2.5 : 2, window.devicePixelRatio || 1), w = Math.round(hop.clientWidth * dpr) || Math.round(b.width * dpr), h = Math.round(hop.clientHeight * dpr) || Math.round(b.height * dpr); if (!w || !h || (w === W && h === H)) return; W = c.width = w; H = c.height = h; const s = Math.min(w / kk[2], h / kk[3]); if (dat) { nen.width = Math.round(2 * dat.rx * dpr); nen.height = Math.round(2 * dat.ry * dpr); nen.style.top = `${(h - (kk[1] + kk[3] - DAT) * s) / dpr - dat.ry + (dat.dy || 0)}px`; } if (!r || Math.abs(s - S) / S > 0.02) { S = s; nap(); } else ve(); };
    el.innerHTML = ""; el.append(hop); tam(); do1();
    const ro = typeof ResizeObserver === "function" ? new ResizeObserver(do1) : null, io = typeof IntersectionObserver === "function" ? new IntersectionObserver((e) => (thay = e[e.length - 1].isIntersecting)) : null;
    ro && ro.observe(hop); io && io.observe(hop);
    return {
      doi(t, { giu } = {}) { v.doi(t, giu); if (!r || !c.isConnected) tam(); else if (yen) { ve(); if (giu) setTimeout(() => { v.doi("thuong"); ve(); }, giu); } },
      dat(k) { m = k; v.dat(k); if (!r) tam(); nap(); }, ma(k) { this.dat(k); },
      // cử chỉ ngắn rồi về "thuong": vay | nhay | xoay | buon
      sang(s, d) { sang = s; den = d; ve(); }, lam(n) { const z = { vay: ["vay", 1700], nhay: ["reo", 1720], xoay: ["vui", 1100], buon: ["buon", 2200] }[n]; if (z) this.doi(z[0], { giu: z[1] }); }, get tt() { return v.tt; },
      // hộp ôm sát ở trạng thái đang đứng, theo điểm ảnh CSS trên màn hình
      hop(op) { const b = hop.getBoundingClientRect(), s = Math.min(b.width / kk[2], b.height / kk[3]), h = TH.hop(m, Object.assign({ khung, tt: v.tt, lat, co: kk[2] * s }, op)); return { x: b.left + b.width / 2 - (kk[2] * s) / 2 + h.x, y: b.bottom - kk[3] * s + h.y, w: h.w, h: h.h }; },
      huy() { song = false; ra(buoc); ro && ro.disconnect(); io && io.disconnect(); hop.remove(); }
    };
  };

  /* Sân khấu nhiều bạn trên một canvas: phòng chờ, leo núi, đua. Toạ độ theo khung ảo rong × cao; (x, y) là điểm giữa hai chân; co là chiều cao khung hình (như ảnh "than").
     Đông bạn thì mỗi khung hình chỉ dựng lại một số bạn trong ngân sách thời gian, các bạn khác dán ảnh vừa dựng: máy yếu vẫn trượt mượt. */
  TH.dan = (cv, { rong = 1600, cao = 900, truoc, sau, nhanVat, khit = "vua", nganSach = 6, sang = null } = {}) => {
    const x = cv.getContext("2d"), A = new Map(), yen = tinhLang(), KT = KH.than; let W = 0, H = 0, k = 1, ox = 0, oy = 0, sx = [], ban = true, doiCo = 0, luot = 0, tb = 17;
    const do1 = () => { const d = Math.min(2, window.devicePixelRatio || 1), w = Math.round(cv.clientWidth * d), h = Math.round(cv.clientHeight * d); if (!w || !h || (w === W && h === H)) return; W = cv.width = w; H = cv.height = h; k = khit === "phu" ? Math.max(w / rong, h / cao) : Math.min(w / rong, h / cao); ox = (w - rong * k) / 2; oy = (h - cao * k) / 2; clearTimeout(doiCo); doiCo = setTimeout(() => A.forEach(nap), 60); };
    const nap = (a) => { const s = (a.co / KT[3]) * k, l = ++a.luot, gop = s < 0.95 ? 1 : 0; TH.roi(a.ma, s, { mau2: a.mau2, gop }).then((r) => { if (l === a.luot && A.has(a.id)) { a.r = r; a.moi = true; } }).catch(() => {}); };
    // vẽ một bạn vào canvas riêng; không có cánh, cờ, bạn đồng hành thì dùng khung hẹp cho nhẹ
    const HEP = [-22, -88, 244, 380];
    const dung1 = (a) => { const N = a.r.o.nv, F = (a.f = N.lung || N.cam || N.thu || N.hieu ? KT : HEP), s = (a.co / KT[3]) * k, w = Math.ceil(F[2] * s), h = Math.ceil(F[3] * s); if (!a.c) [a.c, a.cx] = moc(); if (a.c.width !== w || a.c.height !== h) { a.c.width = w; a.c.height = h; } else { a.cx.setTransform(1, 0, 0, 1, 0, 0); a.cx.clearRect(0, 0, w, h); } dan1(a.cx, a.r, a.v.khung(yen, a.r.gop), [s, 0, 0, s, -F[0] * s, -F[1] * s]); if (sang || a.toi) phuSang(a.c, a.sang || sang, { toi: a.toi, n: 2 }); a.s = s; a.moi = false; };
    const buoc = (dt) => {
      if (!cv.isConnected) return;
      if (ban) { sx = [...A.values()].sort((a, b) => a.lop - b.lop || (a.roi ? a.dat0 : a.y) - (b.roi ? b.dat0 : b.y)); ban = false; }
      if (dt > 0 && dt < 0.2) { tb += (dt * 1000 - tb) * 0.06; nganSach = kep(nganSach * (tb > 21 ? 0.97 : tb < 18 ? 1.02 : 1), 1.5, 9); }
      const n = sx.length, dong = n > 10 || !!sang || sx.some((a) => a.toi), het = performance.now() + nganSach;
      sx.forEach((a) => { a.cho += dt; if (a.den && (a.r || !a.roi)) { a.dt += dt * 1000; const p = Math.min(1, a.dt / a.ms), e = a.roi ? p * p : a.deu ? p : p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; a.x = a.x0 + (a.den.x - a.x0) * e; a.y = a.y0 + (a.den.y - a.y0) * e - (a.vong || 0) * Math.sin(p * PI); ban = true; if (p >= 1) { a.den = null; if (a.roi) { a.roi = 0; a.bui = 0.001; a.v.doi(a.ve, a.giuVe); a.v.nen(3.4); } else a.v.doi(a.ve); a.xong && a.xong(); } } });
      if (dong) for (let i = 0; i < n; i++) { const a = sx[luot++ % n]; if (a.r) { a.v.buoc(a.cho); a.cho = 0; dung1(a); } if (i > 2 && performance.now() > het) break; }
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H);
      if (truoc) { x.setTransform(k, 0, 0, k, ox, oy); truoc(x, dt); }
      for (const a of sx) {
        if (!a.r) continue;
        const s = (a.co / KT[3]) * k, l = a.lat ? -1 : 1, px = ox + a.x * k, py = oy + a.y * k;
        if (a.roi) { const p = Math.min(1, a.dt / a.ms); x.setTransform(1, 0, 0, 1, px, oy + a.dat0 * k); x.globalAlpha = 0.28 * p; x.fillStyle = "#12071F"; x.beginPath(); x.ellipse(0, 0, 52 * s * (0.4 + 0.6 * p), 7 * s * (0.4 + 0.6 * p), 0, 0, 2 * PI); x.fill(); x.globalAlpha = 1; }
        if (dong) { if (!a.s) continue; const z = s / a.s; if (a.mo !== 1) x.globalAlpha = a.mo; if (l === 1 && z === 1) { x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(a.c, Math.round(px - (100 - a.f[0]) * s), Math.round(py - (DAT - a.f[1]) * s)); } else { x.setTransform(l * z, 0, 0, z, px, py); x.drawImage(a.c, -(100 - a.f[0]) * a.s, -(DAT - a.f[1]) * a.s); } x.globalAlpha = 1; }
        else { a.v.buoc(a.cho); a.cho = 0; dan1(x, a.r, a.v.khung(yen, a.r.gop), [l * s, 0, 0, s, px - l * 100 * s, py - DAT * s], a.mo); }
        if (a.bui) { a.bui += dt; const p = a.bui / 0.46; if (p >= 1) a.bui = 0; else { x.setTransform(1, 0, 0, 1, px, py); x.fillStyle = "#FFF6E6"; [-1, 1].forEach((d) => [0, 1, 2].forEach((j) => { x.globalAlpha = 0.5 * (1 - p) * (1 - p); x.beginPath(); x.arc(d * (34 + (1 - (1 - p) * (1 - p)) * (26 + j * 13)) * s, -(4 + j * 7 * p) * s, (8 - j * 1.6) * (0.55 + 0.6 * p) * s, 0, 2 * PI); x.fill(); })); x.globalAlpha = 1; } }
        if (nhanVat) { x.setTransform(k, 0, 0, k, ox, oy); nhanVat(x, a); }
      }
      if (sau) { x.setTransform(k, 0, 0, k, ox, oy); sau(x, dt); }
    };
    const ro = typeof ResizeObserver === "function" ? new ResizeObserver(do1) : null; ro && ro.observe(cv); do1(); vao(buoc);
    return {
      dat(id, o) { let a = A.get(id); if (!a) { a = { id, ma: TH.rand(id), x: 0, y: 0, co: 160, tt: "thuong", lat: 0, lop: 0, mo: 1, luot: 0, cho: 0, s: 0 }; Object.assign(a, o); a.v = DienVien(a.ma, a.tt, a.mau2); A.set(id, a); nap(a); } else { const c = a.co, m = a.ma, m2 = a.mau2; Object.assign(a, o); if (a.ma !== m || a.mau2 !== m2) a.v.dat(a.ma, a.mau2); if (a.ma !== m || Math.abs(a.co - c) / c > 0.04 || a.mau2 !== m2) nap(a); if (o.tt) a.v.doi(o.tt); } ban = true; return a; },
      doi(id, tt, { giu } = {}) { const a = A.get(id); a && a.v.doi(tt, giu); },
      // đi tới một chỗ: quay mặt theo hướng đi, tới nơi thì về trạng thái "ve"; vong: độ cao cú nhảy; deu: tốc độ đều
      di(id, den, ms = 800, tt = "chay", { vong, deu, ve = "thuong" } = {}) { const a = A.get(id); if (!a) return Promise.resolve(); return new Promise((ok) => { const dx = den.x == null ? 0 : den.x - a.x; Object.assign(a, { x0: a.x, y0: a.y, den: { x: den.x == null ? a.x : den.x, y: den.y == null ? a.y : den.y }, dt: 0, ms: yen ? 1 : ms, vong, deu, ve, xong: ok }); if (tt === "chay" && Math.abs(dx) > 2) a.lat = dx < 0; a.v.doi(tt); }); },
      // bạn mới vào: rơi từ độ cao cao xuống đúng chỗ đang đứng, nhún, bụi toả, vẫy chào rồi về đứng yên. Chờ tải hình xong mới rơi.
      xuong(id, { cao: tu = 460, ms = 560, ve = "vui", giu = 1100 } = {}) { const a = A.get(id); if (!a) return Promise.resolve(); if (yen) { a.v.doi(ve, giu); return Promise.resolve(); } return new Promise((ok) => { Object.assign(a, { dat0: a.y, x0: a.x, y0: a.y - tu, den: { x: a.x, y: a.y }, dt: 0, ms, roi: 1, vong: 0, deu: 0, ve, giuVe: giu, xong: ok }); a.y = a.y0; a.v.doi("roi"); ban = true; }); },
      // hộp ôm sát của một bạn ở dáng hiện tại, theo điểm ảnh CSS trên màn hình; vat() trả cả danh sách cho khong_de.py: window.__vat = () => s.vat()
      hop(id, op) { const a = A.get(id); if (!a || !W) return null; const b = cv.getBoundingClientRect(), z = b.width / W, s = (a.co / KT[3]) * k, h = hopDS(a.v.o, a.v.khung(true), op), l = a.lat ? [200 - h[2], 200 - h[0]] : [h[0], h[2]]; return { x: b.left + (ox + a.x * k + (l[0] - 100) * s) * z, y: b.top + (oy + a.y * k + (h[1] - DAT) * s) * z, w: (l[1] - l[0]) * s * z, h: (h[3] - h[1]) * s * z }; },
      vat(op = { dauHieu: false }) { return [...A.keys()].map((id) => Object.assign({ ten: String(id), loai: "nguoi" }, this.hop(id, op))); },
      lay: (id) => A.get(id), ds: () => [...A.keys()], bo(id) { A.delete(id); ban = true; }, get ti() { return { k, ox, oy, W, H }; }, sang(s) { sang = s; },
      tim(px, py) { const d = W / (cv.clientWidth || 1), X = (px * d - ox) / k, Y = (py * d - oy) / k; for (let i = sx.length - 1; i >= 0; i--) { const a = sx[i], r = a.co * 0.24; if (Math.abs(X - a.x) < r && Y < a.y + 4 && Y > a.y - a.co * 0.86) return a.id; } return null; },
      huy() { ra(buoc); ro && ro.disconnect(); A.clear(); }
    };
  };
  // Chỗ hai bàn tay trong khung "than" (tỉ lệ 0..1) và hướng cẳng tay (độ, 0 là thẳng xuống, dương là vung sang phải): để trò chơi tự vẽ đồ cầm
  TH.tay = (ma, { tt = "thuong", pha } = {}) => {
    const o = nguoi(ma), k = TT[tt] || TT.thuong, [q, f] = dangCua(o, tt, (pha == null ? k.dep : pha) * k.T), l = xep(o, q, f), [x0, y0, w, h] = KH.than, r = {};
    [0, 1].forEach((i) => { const d = l.find((x) => x[0] === "td" + i); if (!d) return; const m = d[1]; r[i ? "P" : "T"] = [(m[0] * 0 + m[2] * 38 + m[4] - x0) / w, (m[1] * 0 + m[3] * 38 + m[5] - y0) / h, (-Math.atan2(m[1], m[0]) * 180) / PI]; });
    return r;
  };
  // Tên gọi như L360.NV để tủ đồ dùng thẳng
  Object.assign(TH, { PRICE: TH.GIA, item: TH.mon, price: TH.gia, parse: (ma) => { const o = TH.doc(ma); return KHE.map((k) => o[k]); }, code: (c) => TH.ma(Object.fromEntries(KHE.map((k, i) => [k, c[i] || 0]))) });
  TH._ = { DienVien, dan1, nguoi, xep, dangCua, TT, GOC, TEN, KH, DAT, kep, em, nhan, dich, quay, gian, noi, n1 };
  L360.TH = TH;
})();
