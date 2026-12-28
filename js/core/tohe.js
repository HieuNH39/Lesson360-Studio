/* 360° Arena – nhân vật TÒ HE. Giống loài nặn từ bột màu: đầu bầu dẹt, dải bột vắt trán quấn lên thành chỏm, tay chân là hai màu bột vặn thừng, giày bự.
   Cần nạp trước: js/tohe/bot.js, js/tohe/do.js, js/tohe/phu.js. Lớp cũ L360.NV (js/core/nhanvat.js) chạy bằng hình ở đây.

   DÙNG NHANH
   TH.rand("mã học sinh")            → "~…" (13 kí tự; cùng hạt giống ra cùng bạn). TH.rand(s, {du:1}) mặc đủ đồ, chỉ để trưng bày.
                                       TH.rand(null, {tranh:[mã các bạn trong phòng]}) khác màu và chỏm với những bạn ấy.
   TH.doc(ma)                        → {da, loai, toc, …, ma}; nhận "~…", mã cũ "@…", mã phẳng cũ, đối tượng.  TH.ma(o) → chuỗi mã.
   TH.svg(ma, {khung, tt, pha, mau2, co, nhin, trong})  → chuỗi SVG. khung: than (4:5, chừa chỗ nhảy) | sat (sát người, cho ô hàng) | dau (vuông, cận mặt) | ban (vuông, nửa người).
                                       tt: thuong vui reo buon nghi chay leo trong ngac (thêm: danh gio chi soi ngoi covu vay tut). pha 0..1: thời điểm trong một nhịp.
                                       dui:false bỏ dùi trống; bong:false bỏ bóng đất. TH.tay(ma, {tt, pha}) → {T, P}: chỗ hai bàn tay để tự vẽ đồ cầm.
   TH.html(ma, cỡ px, {khung, tt})   → thẻ <img> dùng ảnh đã nhớ (danh sách, bảng xếp hạng).
   await TH.canvas(ma, {khung, tt, pha, co})  → canvas rộng co px, có bộ nhớ đệm. Trong trò chơi: ctx.drawImage(c, x - c.width / 2, y - c.height * TH.CHAN).
   d = await TH.dai(ma, {tt:"chay", co:200, n:12}) → dải khung hình; d.ve(ctx, giây, x, y, cao, {lat}) vẽ với (x, y) là điểm giữa hai chân.
   n = TH.song(el, ma, {tt, khung, lat})  → nhân vật sống trong thẻ el. n.doi("reo", {giu:1500}) đổi rồi tự về; n.lam("vay"|"nhay"|"xoay"); n.dat(maMoi) (hoặc n.ma); n.huy().
   s = TH.dan(canvas, {rong:1600, cao:900})  → sân khấu nhiều bạn trên một canvas (phòng chờ, leo núi, đua): 40 bạn vẫn nhẹ.
       s.dat(id, {ma, x, y, co, tt, lat, lop}); s.di(id, {x, y}, ms, "chay"); s.doi(id, "reo", {giu:1200}); s.bo(id); s.tim(x, y); s.huy().
   Ánh sáng: thêm sang: {vien:"#FFD9A0", huong:[-1,-1], troi:"#2A3A7A"} vào canvas, dai, song, dan: viền sáng mảnh phía đèn, ám nhẹ màu cảnh. toi:true: thân gần đen, chỉ còn viền sáng.
       await TH.phan(ma, {co, tt, sang, dai, mo, gon}) → ảnh phản chiếu, mép trên là mặt đất. b = await TH.bong(ma, {co, huong, tt}); b.ve(ctx, x, y, cao) → bóng đổ mềm theo hướng đèn (khi đó gọi canvas với bong:false).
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
  const khop = (S, W, l1, l2, c, i) => {
    const dx = W[0] - S[0], dy = W[1] - S[1], d = Math.max(8, Math.hypot(dx, dy)), k = d > l1 + l2 ? d / (l1 + l2) : 1, a1 = l1 * k, a2 = l2 * k, g = Math.atan2(dy, dx), a = Math.acos(kep((a1 * a1 + d * d - a2 * a2) / (2 * a1 * d), -1, 1)) * c * (i ? -1 : 1);
    const ex = S[0] + a1 * cos(g + a), ey = S[1] + a1 * sin(g + a), l = Math.hypot(W[0] - ex, W[1] - ey), g2 = Math.atan2(W[1] - ey, W[0] - ex);
    return { m1: noi(dich(S[0], S[1]), quay(((g + a) * 180) / PI - 90), gian(1, a1 / l1)), m2: noi(dich(ex, ey), quay((g2 * 180) / PI - 90), gian(1, l / l2)), g: (g2 * 180) / PI - 90 };
  };
  /* Số đo + chi tiết → danh sách mảnh theo đúng thứ tự đè lớp: [mã mảnh, ma trận, độ đậm] */
  const xep = (o, q, f, { chop = 1, nhinX = 0, nhinY = 0, t = 0, gop = 0 } = {}) => {
    const l = [], them = (id, m, a) => l.push([id, m, a == null ? 1 : a]), N = o.nv, I = [1, 0, 0, 1, 0, 0];
    const goc = noi(dich(100 + q.x, DAT + q.y), quay(q.r), gian(q.sx, q.sy), dich(-100, -DAT)), than = nhan(goc, noi(dich(100 + q.tx, 206 + q.ty), quay(q.tr), dich(-100, -206))), dau = nhan(than, noi(dich(100 + q.hx, 140 + q.hy), quay(q.hr), dich(-100, -140)));
    const cao = kep(-q.y / 40, 0, 1);
    if (N.hieu) B.HIEU.dat(o.hieu, 0, t, them);
    them("bong", quanh(100, DAT, 0, 1 - cao * 0.34, 1 - cao * 0.34), 1 - cao * 0.45);
    const tay = [0, 1].map((i) => { const W = [q["ax" + i], q["ay" + i]], k = khop(VAI[i], W, T1, T2, q["ac" + i], i); return { m1: nhan(than, k.m1), m2: nhan(than, k.m2), mt: nhan(than, noi(dich(W[0], W[1]), quay(k.g + q["ag" + i] * (i ? -1 : 1)))), md: nhan(than, dich(W[0], W[1])) }; });
    if (N.lung) them("lung", than);
    if (N.sau) them("sau", than);
    if (N.ms) them("ms", dau);
    // Chân: chạy thì giày cùng quay sang phải
    [0, 1].forEach((i) => { const H = [HONG[i][0] + q.tx, HONG[i][1] + q.ty], F = [q["bx" + i], q["by" + i]], k = khop(H, F, C1, C2, f.giay ? q.bc * (i ? -1 : 1) : q.bc * 0.8, i), g = f.giay ? 1 : i; const mg = nhan(goc, noi(dich(F[0], F[1]), quay(q["bg" + i]))); if (N.dai) { them("giay" + g, mg); them("go", nhan(goc, k.m2)); } them("cang" + i, nhan(goc, k.m2)); if (!N.dai) them("giay" + g, mg); them("dui" + i, nhan(goc, k.m1)); });
    if (gop && !N.vay) them("hong+than", than);
    else { them("hong", than); if (N.vay) them("vay", nhan(than, quanh(100, 204, -q.r * 0.6 + (f.giay ? -6 : 0)))); them("than", than); }
    if (N.ta) them("ta", nhan(than, quanh(100, 204, -q.r * 0.7 - q.tr * 0.5 + (f.giay ? -8 : 0))));
    const veTay = (i) => {
      const a = tay[i], d = f.tay[i], duoi = N.camDuoi && i && !f.dui && !f.que && f.den == null, cam = () => { if (f.dui) them("gay", nhan(a.md, quay(f.dui[i]))); else if (f.que) them("que", nhan(a.md, quay(f.que[i]))); else if (i && f.den != null) them("den", nhan(a.md, quay(f.den))); else if (i && N.cam) them("cam", nhan(a.md, quay(q.vg + (o.datTay[2] || 0)))); };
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
    [0, 1].forEach((i) => f.truoc[i] && veTay(i));
    if (f.dh && B.DAUHIEU[f.dh]) B.DAUHIEU[f.dh].dat(t, them, f.dh === "chay" ? I : dau);
    if (N.thu) B.THU.dat(o.thu, t, them, f);
    if (N.hieu) B.HIEU.dat(o.hieu, 1, t, them);
    return l;
  };

  /* ================= TỪNG MẢNH ================= hàm vẽ và khung [x, y, rộng, cao] trong toạ độ riêng của mảnh */
  const nguoi = (ma, mau2) => {
    const c = TH.doc(ma), o = { ma: c.ma, thu: c.thu, hieu: c.hieu, c }, a = TH.MAU.da[c.da], b = mau2 || TH.MAU.mautoc[c.mautoc], ao = TH.MAU.mauao[c.mauao];
    const ph = B.TRANG[c.ao] || B.TRANG[0], kq = ph.bo ? 0 : c.quan || (ph.rieng ? 0 : [1, 2, 3, 4, 6][c.so % 5]), ct = { a, b, so: c.so, mu: c.mu, lung: c.lung, ao: c.ao }, mu = c.mu ? B.MU[c.mu] : null, lg = c.lung ? B.LUNG[c.lung] : null, doan = ph.co || {};
    let tpm = null, so = -1;
    const tp = () => { if (so !== B.phien) { so = B.phien; tpm = ph.ve(ao, ct); if (kq) tpm.quan = B.QUAN[kq](ao, c.so >>> 3); if (c.giay && !ph.kin) tpm.giay = B.GIAYC[c.giay](ao, b); } return tpm; }; // vẽ lại khi sang sổ màu mới
    o.a = a; o.b = b; o.ao = ao; o.lac = B.CHOM_LAC[c.toc] == null ? 1 : B.CHOM_LAC[c.toc]; o.cam = !!(lg && lg.cam); o.datTay = (lg && lg.dat) || (lg && lg.duoi ? [160, 203, 0] : [157, 194, 0]); o.dang = (ph.tui ? [1, 1, 2, 3, 0] : [0, 3, 0, 3, 0])[c.so % 5];
    o.nv = { hieu: c.hieu, thu: c.thu, lung: !!(lg && lg.s), cam: !!(lg && lg.cam), camDuoi: !!(lg && lg.duoi), sau: doan.sau, ta: doan.ta, co: doan.co, ms: !!(mu && mu.sau), mu: !!(mu && mu.t), kinh: c.kinh && B.KINH[c.kinh] ? c.kinh : 0, kinMat: 0, chom: mu && mu.chom !== undefined ? mu.chom : [0, 0], chomTren: !!((mu && mu.tren) || B.CHOM_TRUOC[c.toc]), dai: kq ? [2, 3, 4, 7, 8].includes(kq) : ph.dai, vay: kq === 5 || kq === 9 || (!kq && c.ao === 34), tran: ph.tran };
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
      return { bong: [44, 273, 112, 20], dau: [32, 37, 138, 106], vat: [12, 30, 136, 104], chom: c.toc === 11 ? [-90, -38, 136, 56] : c.toc === 12 ? [-34, -40, 100, 136] : [-64, -98, 138, 124], mat: [52, 78, 104, 48], mieng: [80, 108, 64, 40], mu: [-4, -52, 208, 176], ms: [-4, -52, 208, 226], kinh: [28, 72, 144, 74], lung: [-46, 10, 292, 262], cam: [-64, -140, 128, 232], than: [40, 130, 120, 92], co: [44, 122, 112, 68], sau: [24, 128, 152, 148], ta: [24, 190, 152, 86], hong: [62, 190, 76, 40], vay: [54, 192, 92, 54], ku: [-14, -14, 28, 28], go: [-16, -16, 32, 32], tt: [-26, -22, 52, 68], td: [-32, -18, 64, 68], tay: [-24, -12, 48, 56], gay: [-10, -66, 20, 86], den: [-14, -46, 28, 70], que: [-14, -60, 28, 92], dui: [-26, -22, 52, 72], cang: [-26, -20, 52, 66], giay: [-44, -35, 88, 57] }[k] || [0, 0, 1, 1];
    };
    return o;
  };

  /* ================= ẢNH TĨNH ================= */
  const KH = { than: [-52, -88, 304, 380], sat: [-14, -62, 228, 355], dau: [2, -48, 192, 192], ban: [-26, -48, 252, 252] };
  TH.CHAN = (DAT + 88) / 380; // vị trí mặt đất trong khung "than", tính theo chiều cao ảnh
  TH.KHUNG = KH;
  const mt = (m) => `matrix(${m.map((v) => String(Math.round(v * 1000) / 1000)).join(" ")})`;
  let dem = 0;
  const dangCua = (o, tt, t) => { const k = TT[tt] || TT.thuong, [q, f] = k.f(t, o); if (o.khongDui && f.dui) { f.dui = 0; f.dh = 0; f.trang = 1; } return [Object.assign({}, GOC, q), f]; };
  TH.svg = (ma, { khung = "than", tt = "thuong", pha, mau2, co: rong, nhin, trong, lat, bong = true, gon, dui } = {}) => {
    const truocG = B.gon; B.gon = gon == null ? (rong && rong / (Array.isArray(khung) ? khung : KH[khung] || KH.than)[2] < 0.6 ? 1 : 0) : gon;
    const o = nguoi(ma, mau2), k = TT[tt] || TT.thuong, t = (pha == null ? k.dep : pha) * k.T, [q, f] = dangCua(o, tt, t), kk = Array.isArray(khung) ? khung : KH[khung] || KH.than;
    if (dui === false) { o.khongDui = 1; if (f.dui) { f.dui = 0; f.dh = 0; } }
    B.mo("h" + (++dem).toString(36) + "_");
    const s = xep(o, q, f, { nhinX: nhin ? nhin[0] : 0, nhinY: nhin ? nhin[1] : 0, t: o.hieu === 11 ? 0.3 : t + (o.c.so % 97) / 9 }).filter(([id]) => (bong || id !== "bong") && (khung !== "dau" || !/^(lung|cam|thu|hs|ht|bong)/.test(id))).map(([id, m, a]) => `<g transform="${mt(m)}"${a < 1 ? ` opacity="${Math.round(a * 100) / 100}"` : ""}>${o.ve(id)}</g>`).join("") + (trong ? B.trongCon() : "");
    B.gon = truocG;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${kk.join(" ")}"${rong ? ` width="${Math.round(rong)}" height="${Math.round((rong * kk[3]) / kk[2])}"` : ""} aria-hidden="true">${B.dong()}${lat ? G(s, "matrix(-1 0 0 1 200 0)") : s}</svg>`;
  };
  /* ================= ẢNH, CANVAS ================= có bộ nhớ đệm, tự bỏ bớt ảnh cũ khi đầy */
  const GON = 0.6; // nhỏ hơn 0,6 điểm ảnh cho một đơn vị vẽ thì dùng nét rút gọn (bỏ vân vải, đường chỉ, nếp nhỏ)
  const Kho = (tran) => { const m = new Map(); let nang = 0; return { co: (k) => m.has(k), lay(k) { const v = m.get(k); if (v) { m.delete(k); m.set(k, v); } return v && v[0]; }, cat(k, v, n = 0) { if (m.has(k)) nang -= m.get(k)[1]; m.delete(k); m.set(k, [v, n]); nang += n; for (const [q, x] of m) { if (nang <= tran || m.size < 3) break; m.delete(q); nang -= x[1]; } return v; }, bo(k) { if (m.has(k)) { nang -= m.get(k)[1]; m.delete(k); } } }; };
  const DT = typeof navigator !== "undefined" && /iPhone|iPad|Android|Mobile/.test(navigator.userAgent || "");
  const khoAnh = Kho(DT ? 10e6 : 40e6), khoRoi = Kho(DT ? 24e6 : 90e6), khoUrl = new Map();
  const moc = () => { const c = document.createElement("canvas"); return [c, c.getContext("2d")]; };
  const giaiMa = (s) => { const im = new Image(), url = URL.createObjectURL(new Blob([s], { type: "image/svg+xml" })); im.decoding = "async"; return new Promise((ok, hong) => { im.onload = () => ok(im); im.onerror = hong; im.src = url; }).then((x) => (x.decode ? x.decode().catch(() => 0) : 0)).then(() => { setTimeout(() => URL.revokeObjectURL(url), 4000); return im; }); };
  /* Ánh sáng nướng sẵn. sang: { vien: màu viền sáng, huong: [dx, dy] hướng về phía đèn chính, troi: màu môi trường ám lên người (nhân màu), dam: độ ám, day: bề dày viền }
     toi: thân gần đen, chỉ còn viền sáng (lúc hồi hộp trước khi công bố). n: số nấc chuyển của viền, ít thì nhanh */
  const phuSang = (c, sg, { toi: den, n = 5 } = {}) => {
    const w = c.width, h = c.height, x = c.getContext("2d"), s = sg || {}, [dx, dy] = s.huong || [-0.7, -0.7], l = Math.hypot(dx, dy) || 1, k = Math.max(1.2, h * (s.day || (den ? 0.017 : 0.013))), hinh = (m) => { const [q, y] = moc(); q.width = w; q.height = h; y.drawImage(c, 0, 0); y.globalCompositeOperation = "source-in"; y.fillStyle = m; y.fillRect(0, 0, w, h); return q; };
    x.setTransform(1, 0, 0, 1, 0, 0);
    if (s.troi || den) { x.save(); x.globalCompositeOperation = den ? "source-atop" : "multiply"; x.globalAlpha = den ? 0.94 : s.dam || 0.16; if (den) { x.fillStyle = s.troi && s.troi.length === 7 ? B.mix(s.troi, "#07050F", 0.86) : "#0B0816"; x.fillRect(0, 0, w, h); } else x.drawImage(hinh(s.troi), 0, 0); x.restore(); }
    if (!s.vien && !den) return c;
    const v = hinh(s.vien || "#FFE6B8"), vien = (ux, uy, a) => { const [r, y] = moc(); r.width = w; r.height = h; for (let i = 1; i <= n; i++) { const [q, z] = moc(); q.width = w; q.height = h; z.drawImage(v, 0, 0); z.globalCompositeOperation = "destination-out"; z.drawImage(v, (-ux * k * i) / n, (-uy * k * i) / n); y.globalAlpha = 1 / n; y.globalCompositeOperation = "lighter"; y.drawImage(q, 0, 0); } x.save(); x.globalCompositeOperation = den ? "source-atop" : "screen"; x.globalAlpha = a; x.drawImage(r, 0, 0); x.drawImage(r, 0, 0); x.restore(); };
    vien(dx / l, dy / l, den ? 1 : 0.8);
    if (den) vien(-dx / l, (dy / l) * 0.6, 0.3);
    return c;
  };
  TH.phuSang = phuSang;
  const chepCanvas = (c) => { const [q, y] = moc(); q.width = c.width; q.height = c.height; y.drawImage(c, 0, 0); return q; };
  TH.canvas = (ma, op = {}) => {
    const cx = Math.max(8, Math.round(op.co || 200)), sg = op.sang || op.toi ? JSON.stringify([op.sang, op.toi ? 1 : 0]) : "", k = [TH.doc(ma).ma, op.khung, op.tt, op.pha, op.mau2, op.trong, op.lat, op.nhin, op.bong, op.dui, cx, sg].join("|");
    if (khoAnh.co(k)) return khoAnh.lay(k);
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
    const g = cx / (KH[khung] || KH.than)[2] < GON * 0.9 ? 1 : 0, k = [TH.doc(ma).ma, khung, tt, g, lat ? 1 : 0, mau2 || ""].join("|");
    if (!khoUrl.has(k)) { if (khoUrl.size > 500) { const [q, v] = khoUrl.entries().next().value; URL.revokeObjectURL(v); khoUrl.delete(q); } khoUrl.set(k, URL.createObjectURL(new Blob([TH.svg(ma, { khung, tt, lat, mau2, co: g ? 160 : 480, gon: g })], { type: "image/svg+xml" }))); }
    return khoUrl.get(k);
  };
  TH.html = (ma, cx = 48, { khung = cx <= 72 ? "dau" : "than", tt, lop = "", lat, mau2 } = {}) => { const v = KH[khung] || KH.than; return `<img class="th-anh ${lop}" src="${TH.anh(ma, { khung, tt, co: cx, lat, mau2 })}" width="${cx}" height="${Math.round((cx * v[3]) / v[2])}" alt="" draggable="false">`; };
  TH.png = (ma, w = 1000, op) => TH.canvas(ma, Object.assign({ khung: "than", tt: "vui" }, op, { co: w })).then((c) => new Promise((ok) => c.toBlob(ok, "image/png")));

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
  const DienVien = (ma, tt, mau2) => {
    let o = nguoi(ma, mau2), lech = (o.c.so % 97) / 9.7, hien = null, cu = null, tron = 9, nay = TT[tt] ? tt : "thuong", t = lech, ep = 0, veEp = 0, chopT = 1 + Math.random() * 3, chopK = 1, nhinT = 1.5 + Math.random() * 3, nX = 0, nY = 0, dX = 0, dY = 0, giu = 0;
    const d = {
      get tt() { return nay; }, get o() { return o; },
      dat(m, m2) { o = nguoi(m, m2 === undefined ? mau2 : m2); hien = null; },
      doi(x, g = 0) { if (!TT[x]) x = "thuong"; giu = g / 1000; if (x === nay && x !== "ngac") return; cu = hien && Object.assign({}, hien); tron = 0; nay = x; t = x === "thuong" ? lech : 0; veEp += x === "buon" ? -1.4 : x === "thuong" ? 1 : 2.2; },
      buoc(dt) {
        dt = Math.min(0.25, dt); t += dt; tron += dt;
        if (giu > 0 && (giu -= dt) <= 0) d.doi("thuong");
        for (let i = Math.ceil(dt / 0.034), h = dt / i; i--; ) { veEp += (-ep * 240 - veEp * 15) * h; ep = kep(ep + veEp * h, -0.16, 0.16); }
        if ((chopT -= dt) < 0) { chopK = 0; chopT = 2.2 + Math.random() * 3.6; }
        if (chopK < 1) chopK = Math.min(1, chopK + dt / 0.17);
        if (nay === "thuong") { if ((nhinT -= dt) < 0) { nhinT = 1.2 + Math.random() * 3.4; const v = Math.random(); dX = v < 0.45 ? 0 : (Math.random() - 0.5) * 11; dY = v < 0.45 ? 0 : (Math.random() - 0.6) * 5; } } else dX = dY = 0;
        const k = 1 - Math.exp(-dt * 13); nX += (dX - nX) * k; nY += (dY - nY) * k;
      },
      // danh sách mảnh ở thời điểm hiện tại
      khung(tinh, gop) {
        const k = TT[nay], [q, f] = dangCua(o, nay, tinh ? k.dep * k.T : t);
        if (cu && tron < 0.26 && !tinh) { const e = em(tron / 0.26); for (const n of TEN) q[n] = cu[n] + (q[n] - cu[n]) * e; }
        hien = q;
        if (!tinh) { q.sy *= 1 + ep; q.sx *= 1 - ep * 0.6; }
        return xep(o, q, f, { t: t + lech, chop: tinh ? 1 : Math.abs(chopK * 2 - 1), nhinX: nX, nhinY: nY, gop });
      }
    };
    return d;
  };
  // Một nhịp chung cho mọi nhân vật trên trang
  const ds = new Set(); let raf = 0, luc = 0;
  const nhip = (t) => { raf = ds.size ? requestAnimationFrame(nhip) : 0; const dt = Math.min(0.1, (t - (luc || t)) / 1000); luc = t; ds.forEach((f) => f(dt)); };
  const vao = (f) => { ds.add(f); if (!raf) { luc = 0; raf = requestAnimationFrame(nhip); } }, ra = (f) => ds.delete(f);

  // Nhân vật sống trong một thẻ; hiện ngay bằng SVG, có tấm hình ghép thì chuyển sang canvas
  TH.song = (el, ma, { tt = "thuong", khung = "than", lat, mau2, sang, toi: den, nhan: moTa } = {}) => {
    const v = DienVien(ma, tt, mau2), kk = Array.isArray(khung) ? khung : KH[khung] || KH.than, hop = document.createElement("div"), [c, x] = moc(), yen = tinhLang();
    let m = ma, r = null, luot = 0, W = 0, H = 0, S = 1, thay = true, song = true;
    hop.className = "th-song"; hop.style.cssText = "position:relative;width:100%;height:100%;pointer-events:none"; hop.setAttribute("aria-hidden", moTa ? "false" : "true"); if (moTa) { hop.setAttribute("role", "img"); hop.setAttribute("aria-label", moTa); }
    c.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
    const tam = () => { hop.innerHTML = TH.svg(m, { tt: v.tt, khung, lat, mau2 }).replace("<svg ", '<svg preserveAspectRatio="xMidYMax meet" style="position:absolute;inset:0;width:100%;height:100%;display:block;overflow:visible" '); };
    const ve = () => { if (!r || !W) return; const g = [lat ? -S : S, 0, 0, S, W / 2 - (lat ? -1 : 1) * (kk[0] + kk[2] / 2) * S, H - (kk[1] + kk[3]) * S]; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); dan1(x, r, v.khung(yen), g); if (sang || den) phuSang(c, sang, { toi: den, n: 2 }); };
    const buoc = (dt) => { if (!song || !thay || !c.isConnected) return; v.buoc(dt); ve(); };
    const nap = () => { const k = ++luot; if (!W) return; TH.roi(m, S, { mau2 }).then((z) => { if (k !== luot || !song) return; r = z; ve(); if (!c.isConnected) { hop.innerHTML = ""; hop.append(c); } if (!yen) vao(buoc); }).catch(() => {}); };
    const do1 = () => { const b = hop.getBoundingClientRect(), dpr = Math.min(DT ? 2.5 : 2, window.devicePixelRatio || 1), w = Math.round(hop.clientWidth * dpr) || Math.round(b.width * dpr), h = Math.round(hop.clientHeight * dpr) || Math.round(b.height * dpr); if (!w || !h || (w === W && h === H)) return; W = c.width = w; H = c.height = h; const s = Math.min(w / kk[2], h / kk[3]); if (!r || Math.abs(s - S) / S > 0.02) { S = s; nap(); } else ve(); };
    el.innerHTML = ""; el.append(hop); tam(); do1();
    const ro = typeof ResizeObserver === "function" ? new ResizeObserver(do1) : null, io = typeof IntersectionObserver === "function" ? new IntersectionObserver((e) => (thay = e[e.length - 1].isIntersecting)) : null;
    ro && ro.observe(hop); io && io.observe(hop);
    return {
      doi(t, { giu } = {}) { v.doi(t, giu); if (!r || !c.isConnected) tam(); else if (yen) { ve(); if (giu) setTimeout(() => { v.doi("thuong"); ve(); }, giu); } },
      dat(k) { m = k; v.dat(k); if (!r) tam(); nap(); }, ma(k) { this.dat(k); },
      // cử chỉ ngắn rồi về "thuong": vay | nhay | xoay | buon
      sang(s, d) { sang = s; den = d; ve(); }, lam(n) { const z = { vay: ["vay", 1700], nhay: ["reo", 1720], xoay: ["vui", 1100], buon: ["buon", 2200] }[n]; if (z) this.doi(z[0], { giu: z[1] }); }, get tt() { return v.tt; }, huy() { song = false; ra(buoc); ro && ro.disconnect(); io && io.disconnect(); hop.remove(); }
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
      if (ban) { sx = [...A.values()].sort((a, b) => a.lop - b.lop || a.y - b.y); ban = false; }
      if (dt > 0 && dt < 0.2) { tb += (dt * 1000 - tb) * 0.06; nganSach = kep(nganSach * (tb > 21 ? 0.97 : tb < 18 ? 1.02 : 1), 1.5, 9); }
      const n = sx.length, dong = n > 10 || !!sang || sx.some((a) => a.toi), het = performance.now() + nganSach;
      sx.forEach((a) => { a.cho += dt; if (a.den) { a.dt += dt * 1000; const p = Math.min(1, a.dt / a.ms), e = a.deu ? p : p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; a.x = a.x0 + (a.den.x - a.x0) * e; a.y = a.y0 + (a.den.y - a.y0) * e - (a.vong || 0) * Math.sin(p * PI); ban = true; if (p >= 1) { a.den = null; a.v.doi(a.ve); a.xong && a.xong(); } } });
      if (dong) for (let i = 0; i < n; i++) { const a = sx[luot++ % n]; if (a.r) { a.v.buoc(a.cho); a.cho = 0; dung1(a); } if (i > 2 && performance.now() > het) break; }
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H);
      if (truoc) { x.setTransform(k, 0, 0, k, ox, oy); truoc(x, dt); }
      for (const a of sx) {
        if (!a.r) continue;
        const s = (a.co / KT[3]) * k, l = a.lat ? -1 : 1, px = ox + a.x * k, py = oy + a.y * k;
        if (dong) { if (!a.s) continue; const z = s / a.s; if (a.mo !== 1) x.globalAlpha = a.mo; if (l === 1 && z === 1) { x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(a.c, Math.round(px - (100 - a.f[0]) * s), Math.round(py - (DAT - a.f[1]) * s)); } else { x.setTransform(l * z, 0, 0, z, px, py); x.drawImage(a.c, -(100 - a.f[0]) * a.s, -(DAT - a.f[1]) * a.s); } x.globalAlpha = 1; }
        else { a.v.buoc(a.cho); a.cho = 0; dan1(x, a.r, a.v.khung(yen, a.r.gop), [l * s, 0, 0, s, px - l * 100 * s, py - DAT * s], a.mo); }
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
