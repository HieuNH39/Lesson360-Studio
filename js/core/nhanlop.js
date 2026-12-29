/* Nhận diện của bài trong giờ học trực tiếp (L360.NhanLop): màu, dải viền, nền, vật báo tiến độ cho màn chiếu, máy học sinh, máy giáo viên.
   Màu và nét vẽ lấy từ L360.NhanDien nên PowerPoint, màn chiếu và máy học sinh của một bài luôn cùng một bộ.
   Vật báo tiến độ: mỗi em gửi bài thì một vật sáng lên (đuốc, đèn lồng, mầm cây…); bài về Ai Cập thì mỗi em đặt một viên đá lên kim tự tháp. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const rgb = (c) => {
    let h = String(c || "#000").replace("#", "");
    if (h.length === 3) h = h.split("").map((x) => x + x).join("");
    return [0, 2, 4].map((i) => parseInt(h.substr(i, 2), 16) || 0);
  };
  const hex = (a) => "#" + a.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
  const tron = (a, b, t) => hex(rgb(a).map((v, i) => v + (rgb(b)[i] - v) * t));
  const sang = (c) => {
    const [r, g, b] = rgb(c).map((v) => ((v /= 255) <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const tuongPhan = (a, b) => {
    const [x, y] = [sang(a), sang(b)].sort((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
  };
  // Tối dần tới khi chữ trắng đọc rõ (4,5 : 1)
  const dam = (c, nen = "#ffffff", can = 4.6) => {
    for (let i = 0; i < 20 && tuongPhan(c, nen) < can; i++) c = tron(c, sang(nen) > 0.5 ? "#000000" : "#ffffff", 0.08);
    return c;
  };

  /* Lời của từng vật: [nút gửi, lời mời, đã gửi, số đếm, cuối câu kết quả] */
  const CHU = {
    "viên đá": ["Đặt viên đá", "Gửi câu trả lời để đặt viên đá của em lên kim tự tháp", "Viên đá của em đã vào chỗ", "Đá đã xếp", "bạn xếp đúng viên đá ở câu này"],
    "ngọn đèn": ["Thắp đèn", "Gửi câu trả lời để thắp ngọn đèn của em", "Đèn của em đã sáng", "Đèn đã sáng", "bạn thắp sáng đèn ở câu này"],
    "ngọn đuốc": ["Thắp đuốc", "Gửi câu trả lời để thắp ngọn đuốc của em", "Đuốc của em đã sáng", "Đuốc đã sáng", "bạn đã thắp sáng đuốc ở câu này"],
    "chiếc đèn lồng": ["Thắp đèn lồng", "Gửi câu trả lời để thắp đèn lồng của em", "Đèn lồng của em đã sáng", "Đèn lồng đã sáng", "bạn thắp sáng đèn lồng ở câu này"],
    "chiếc đèn bão": ["Thắp đèn bão", "Gửi câu trả lời để thắp đèn bão của em", "Đèn bão của em đã sáng", "Đèn bão đã sáng", "bạn thắp sáng đèn bão ở câu này"],
    "bếp lửa": ["Nhóm bếp lửa", "Gửi câu trả lời để nhóm bếp lửa của em", "Bếp lửa của em đã đỏ", "Bếp đã đỏ lửa", "bạn nhóm được bếp lửa ở câu này"],
    "bóng đèn": ["Bật đèn", "Gửi câu trả lời để bật bóng đèn của em", "Bóng đèn của em đã sáng", "Đèn đã sáng", "bạn bật sáng đèn ở câu này"],
    "ngọn hải đăng": ["Thắp hải đăng", "Gửi câu trả lời để thắp ngọn hải đăng của em", "Hải đăng của em đã sáng", "Hải đăng đã sáng", "bạn thắp sáng hải đăng ở câu này"],
    "bông lúa chín": ["Ươm bông lúa", "Gửi câu trả lời để bông lúa của em chín vàng", "Bông lúa của em đã chín vàng", "Lúa đã chín", "bạn có bông lúa chín vàng ở câu này"],
    "chiếc ghim bản đồ": ["Cắm ghim", "Gửi câu trả lời để cắm ghim của em lên bản đồ", "Ghim của em đã cắm lên bản đồ", "Ghim đã cắm", "bạn cắm đúng ghim ở câu này"],
    "đèn hoa đăng": ["Thả hoa đăng", "Gửi câu trả lời để thả đèn hoa đăng của em", "Hoa đăng của em đã thả", "Hoa đăng đã thả", "bạn thả được hoa đăng ở câu này"],
    "đèn ông sao": ["Thắp đèn sao", "Gửi câu trả lời để thắp chiếc đèn sao của em", "Đèn sao của em đã sáng", "Đèn sao đã sáng", "bạn thắp sáng đèn sao ở câu này"],
    "ngọn đèn bàn": ["Bật đèn bàn", "Gửi câu trả lời để bật ngọn đèn bàn của em", "Đèn bàn của em đã sáng", "Đèn đã sáng", "bạn bật sáng đèn ở câu này"],
    "bong bóng thoại": ["Gửi lời", "Gửi câu trả lời để lời của em tới cả lớp", "Lời của em đã tới lớp", "Bạn đã lên tiếng", "bạn trả lời đúng câu này"],
    "trái tim": ["Gửi trái tim", "Gửi câu trả lời để trái tim của em ấm lên", "Trái tim của em đã ấm", "Trái tim đã ấm", "bạn trả lời đúng câu này"],
    "đồng tiền": ["Góp đồng tiền", "Gửi câu trả lời để góp đồng tiền của em vào hũ", "Đồng tiền của em đã vào hũ", "Đồng tiền đã góp", "bạn góp được đồng tiền ở câu này"],
    "ngọn lửa trại": ["Nhóm lửa trại", "Gửi câu trả lời để nhóm ngọn lửa của em", "Lửa trại của em đã cháy", "Lửa đã cháy", "bạn nhóm được lửa trại ở câu này"],
    "ngôi sao": ["Thắp sao", "Gửi câu trả lời để thắp ngôi sao của em", "Ngôi sao của em đã sáng", "Sao đã sáng", "bạn thắp sáng sao ở câu này"],
    "ngọn đèn cồn": ["Thắp đèn cồn", "Gửi câu trả lời để thắp ngọn đèn cồn của em", "Đèn cồn của em đã cháy", "Đèn cồn đã cháy", "bạn thắp được đèn cồn ở câu này"],
    "tế bào phát sáng": ["Thắp sáng tế bào", "Gửi câu trả lời để tế bào của em phát sáng", "Tế bào của em đã phát sáng", "Tế bào đã sáng", "bạn thắp sáng tế bào ở câu này"],
    "mầm cây": ["Gieo mầm", "Gửi câu trả lời để mầm cây của em nảy lên", "Mầm cây của em đã nảy", "Mầm đã nảy", "bạn có mầm cây nảy lên ở câu này"],
    "con chip": ["Bật con chip", "Gửi câu trả lời để con chip của em chạy", "Con chip của em đã chạy", "Chip đã chạy", "bạn bật được con chip ở câu này"],
    "bánh răng": ["Lắp bánh răng", "Gửi câu trả lời để lắp bánh răng của em vào máy", "Bánh răng của em đã vào máy", "Bánh răng đã lắp", "bạn lắp đúng bánh răng ở câu này"],
    "nốt nhạc": ["Ngân nốt nhạc", "Gửi câu trả lời để nốt nhạc của em ngân lên", "Nốt nhạc của em đã ngân", "Nốt đã ngân", "bạn ngân đúng nốt ở câu này"],
    "giọt màu": ["Nhỏ giọt màu", "Gửi câu trả lời để nhỏ giọt màu của em lên bảng", "Giọt màu của em đã lên bảng", "Giọt màu đã nhỏ", "bạn nhỏ đúng màu ở câu này"],
    "huy chương": ["Thắp huy chương", "Gửi câu trả lời để tấm huy chương của em sáng lên", "Huy chương của em đã sáng", "Huy chương đã sáng", "bạn giành huy chương ở câu này"]
  };
  // Vật đứng cuối hàng tiến độ trên màn chiếu
  const DICH = { "ai-cap": "kim", "khoi-nghia": "thanh", "trieu-dinh": "cungDien", "khang-chien": "coVN", "dong-son": "nhaSan", "the-gioi": "nhaMay", "bien-dao": "tauCa", "ruong-dong": "nhaSan", "ban-do": "nuiCao", "thuy-mac": "thuyenNan", "san-dinh": "congLang", "trang-sach": "sachMo", "thanh-pho": "thapDongHo", "cong-dong": "nha", "cho-dong-tien": "cuaHang", "lua-trai": "leu", "kinh-bac": "congLang", "thuoc-tam-giac": "comPa", "do-thi": "doThi", "song-anh-sang": "langKinh", "vu-tru": "tenLua", "dien-tu": "cotDien", "phong-tn": "binhTamGiac", "te-bao": "hienVi", "cay-la": "cay", "mach-so": "robot", xuong: "canhTay", "khuong-nhac": "khoaSol", "net-co": "giaVe", "san-van-dong": "cup", "thao-truong": "coVN" };
    // Một viên đá, khung 60 × 33
  const da = (s) => `<path d="M3 33V1H57V33Z" fill="${s ? "#D9A35A" : "#8E8379"}"/><path d="M3 1H57V7H3Z" fill="${s ? "#F0C684" : "#A79C91"}"/><path d="M3 33V28H57V33Z" fill="${s ? "#B07C3A" : "#6F665E"}"/>${s ? `<path d="M14 15h10M30 21h14" stroke="#B07C3A" stroke-width="2.400" stroke-linecap="round"/>` : ""}`;

  const kho = {};
  const ND = () => L360.NhanDien;
  // Bộ nhận diện của bài. Trong phòng học, máy giáo viên ghi sẵn bộ đã chọn vào meta.nd nên mọi máy giống nhau.
  function cua(meta) {
    const m = meta || {};
    const g = m.nd || (m.design && m.design.nd) || null;
    const k = [m.title, m.subjectId, m.grade, g ? [g.bo, g.mau, g.hat].join("-") : "", (m.design && m.design.boHoaTiet) || ""].join("|");
    if (kho[k]) return kho[k];
    let nd = null;
    try {
      nd = ND().chon(g ? { title: m.title, subjectId: m.subjectId, design: { nd: g } } : m);
    } catch (e) {
      console.warn("Nhận diện", e);
    }
    const T = (nd && nd.T) || { DARK: "#1A2152", MAIN: "#B3202A", GOLD: "#F2B544", PAPER: "#FDF4E3", CARD: "#FFFBF2", LINE: "#EAD3A8", MUTED: "#5C5663", GOLDD: "#F2B544" };
    const toi = T.DARK, chinh = T.MAIN, nhan = T.GOLD, giay = T.PAPER;
    const mau = {
      toi, chinh, nhan, giay,
      nhanToi: T.GOLDD || nhan,
      toi2: tron(toi, "#ffffff", 0.13),
      vien2: tron(toi, "#ffffff", 0.42),
      the: T.CARD || tron(giay, "#ffffff", 0.72),
      vien: T.LINE || tron(nhan, giay, 0.55),
      ray: tron(nhan, giay, 0.68),
      chon: tron(nhan, "#ffffff", 0.72),
      giai: tron(nhan, giay, 0.7),
      chu: tron(toi, "#000000", 0.25),
      mo: dam(T.MUTED || tron(toi, "#8A8A8A", 0.42), giay, 4.7),
      chinhChu: dam(chinh, giay, 4.7)
    };
    const xep = nd && nd.bo === "ai-cap";
    const c = CHU[xep ? "viên đá" : nd && nd.tienDo] || CHU["ngôi sao"];
    return (kho[k] = { id: (nd && nd.bo) || "chung", nd, mau, vat: { xep: xep ? "thap" : "", nut: c[0], cho: c[1], xong: c[2], dem: c[3], kq: c[4] } });
  }
  // Nét vẽ nạp sau (khoảng 40 KB nén): chưa có thì trang vẫn đủ chữ và màu, có rồi thì thêm dải viền, nền và vật tiến độ
  const DAT = { dai: ["vien", 1600, 71], nentoi: ["toi", 1600, 900], nensang: ["sang", 1600, 900], vat1: ["tiendo"], vat0: ["tiendo-tat"] };
  function hinh(o, s) {
    const N = ND();
    if (!o.nd || !N.daTai(o.nd)) return false;
    if (!o.url) {
      o.url = {};
      const c = N.cao(o.nd, "tiendo") || { w: 60, h: 120 };
      o.tiLe = c.w / c.h;
      Object.entries(DAT).forEach(([k, [p, w, h]]) => (o.url[k] = `url("${N.url(o.nd, p, w || Math.round(c.w), h || Math.round(c.h))}")`));
    }
    Object.entries(o.url).forEach(([k, v]) => s.setProperty("--n-" + k, v));
    s.setProperty("--n-tl", o.tiLe.toFixed(3));
    return true;
  }
  // Gắn biến màu của bài lên trang (màn chiếu, máy học sinh)
  function gan(meta, root) {
    const o = cua(meta);
    const el = root || document.documentElement;
    if (el._nd === o && el._ndv === !!o.url) return o; // đã gắn đúng bộ này
    const s = el.style;
    Object.keys(o.mau).forEach((k) => s.setProperty("--n-" + k, o.mau[k]));
    s.setProperty("--n-toi-a", `rgba(${rgb(o.mau.toi).join(",")},.12)`);
    // Khối hình dựng từ dữ liệu (lược đồ, đồ thị, mạch điện…) lấy màu từ các biến --nd-*
    if (o.nd && ND() && ND().gan) ND().gan(el, o.nd);
    const du = hinh(o, s);
    el._nd = o;
    el._ndv = !!o.url;
    if (!du && o.nd)
      ND().tai(o.nd).then(() => {
        if (el._nd !== o) return;
        el._ndv = hinh(o, s);
        document.dispatchEvent(new CustomEvent("l360:nhandien"));
      }).catch((e) => console.warn("Chưa nạp được nét vẽ", e));
    return o;
  }
  const veVat = (o, s, cls = "") => (o.vat.xep ? `<svg class="vat da ${s ? "sang" : ""} ${cls}" viewBox="0 0 60 34" aria-hidden="true">${da(s)}</svg>` : `<i class="vat ${s ? "sang" : ""} ${cls}" aria-hidden="true"></i>`);
  /* Tiến độ của lớp: n trong tổng số vật đã sáng. kieu: hang (một hàng) | luoi (nhiều hàng, khung hẹp) */
  function tienDo(o, n, tong, { kieu = "hang", dich = false } = {}) {
    tong = Math.max(1, Math.min(60, tong || 1));
    n = Math.max(0, Math.min(tong, n));
    if (o.vat.xep === "thap") return thap(n, tong, kieu);
    const v = Array.from({ length: tong }, (_, i) => veVat(o, i < n)).join("");
    const cot = kieu === "luoi" ? Math.min(14, Math.max(7, Math.ceil(tong / 2))) : tong;
    return `<div class="tdv tdv-${kieu}" style="--cot:${cot}">${v}</div>${dich ? veDich(o) : ""}`;
  }
  const veDich = (o) => {
    const N = ND();
    const s = o.nd && N.daTai(o.nd) ? N.ve(o.nd, "vat:" + (DICH[o.id] || "")) : "";
    return s ? `<span class="vat-dich" aria-hidden="true">${s}</span>` : "";
  };
  // Xếp kim tự tháp: hàng dưới nhiều đá nhất, em gửi trước đặt đá dưới trước
  function thap(n, tong, kieu) {
    let h = 1;
    while ((h * (h + 1)) / 2 < tong) h++;
    const hang = [];
    let con = tong;
    for (let i = h; i > 0 && con > 0; i--) {
      const k = Math.min(i, con);
      hang.push(k);
      con -= k;
    }
    let dem = 0;
    const W = 60, H = 33, w = h * W;
    const b = hang.map((k, r) => Array.from({ length: k }, (_, j) => `<g class="${dem++ < n ? "sang" : "chua"}" transform="translate(${(w - k * W) / 2 + j * W} ${(hang.length - 1 - r) * H})">${da(dem <= n)}</g>`).join("")).join("");
    return `<div class="tdv tdv-thap tdv-${kieu}"><svg viewBox="0 0 ${w} ${hang.length * H}" aria-hidden="true" preserveAspectRatio="xMidYMax meet">${b}</svg></div>`;
  }
  // Vòng giờ: tự chạy theo ui.tick (data-vong), p = phần còn lại
  const vong = (kieu = "", nhan = "") => `<span class="vong ${kieu}" data-vong${nhan ? ` data-vk="${nhan}"` : ""}><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="50"/><circle class="p" cx="60" cy="60" r="50" pathLength="100" stroke-dasharray="100 100" transform="rotate(-90 60 60)"/></svg><b>–:–</b></span>`;

  /* Đồng hồ vòng: [data-vong] theo giờ còn lại của câu đang mở; [data-vong][data-vk="trang"] theo thời lượng dự kiến của trang (data-tu, data-tong). */
  const dongHo = () => {
    const l = document.querySelectorAll("[data-vong]");
    if (!l.length) return;
    const st = L360.ui && L360.ui.timerState;
    const rem = L360.Room && st ? L360.Room.remaining(st) : null;
    l.forEach((el) => {
      let r = rem, t = (st && st.dur) || 0;
      if (el.dataset.vk === "trang") (t = Number(el.dataset.tong) || 0), (r = t && Number(el.dataset.tu) ? t - (L360.store.now() - Number(el.dataset.tu)) / 1000 : null);
      const b = el.querySelector("b"), c = el.querySelector("circle.p");
      const chu = r == null ? "–:–" : r < 0 && el.dataset.vk ? "+" + u.fmtSec(-r) : u.fmtSec(Math.max(0, Math.ceil(r)));
      if (b.textContent !== chu) (b.textContent = chu), b.classList.toggle("dai", chu.length > 4);
      const d = `${r == null || !t ? 100 : Math.max(0, Math.min(100, (r / t) * 100)).toFixed(1)} 100`;
      if (c.getAttribute("stroke-dasharray") !== d) c.setAttribute("stroke-dasharray", d);
      const g = r != null && r <= 10 && (r > 0 || !!el.dataset.vk);
      if (el.classList.contains("gap") !== g) el.classList.toggle("gap", g);
    });
  };
  setInterval(dongHo, 200);
  if (L360.ui && L360.ui.tick) {
    const t0 = L360.ui.tick;
    L360.ui.tick = () => (t0(), dongHo());
  }

  L360.NhanLop = { cua, gan, tienDo, veVat, veDich, vong, tron, dam, tuongPhan, CHU };
})();
