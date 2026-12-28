/* Nhận diện của bài trong giờ học trực tiếp (L360.NhanLop): màu, dải viền, cảnh nền, vật báo tiến độ.
   Lấy từ bộ nhận diện của bài (L360.NhanDien, dùng chung với PowerPoint) khi có; thiếu thì tự chọn theo môn và tên bài.
   Vật báo tiến độ: mỗi em gửi bài thì một vật sáng lên (đuốc, viên đá xếp thành kim tự tháp, bóng đèn, mầm cây…). */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const f = (n) => Math.round(n * 100) / 100;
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
  const uri = (s) => `url("data:image/svg+xml,${encodeURIComponent(s).replace(/'/g, "%27").replace(/\(/g, "%28").replace(/\)/g, "%29")}")`;
  const svg = (w, h, b, d = "") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${d ? `<defs>${d}</defs>` : ""}${b}</svg>`;

  /* ---------- Hoạ tiết dải viền: một ô 100 × 36, lặp ngang ---------- */
  const lua = (s, a, b, c) => `<g transform="scale(${s})"><path d="M0 4C-26 4-34-16-26-36C-21-49-9-54-10-78C4-70 9-58 10-48C15-52 17-58 16-66C30-50 36-32 30-14C25 0 14 4 0 4Z" fill="${a}"/><path d="M0 3C-17 3-21-11-15-25C-11-34-3-38-3-53C8-44 19-28 18-13C16-1 9 3 0 3Z" fill="${b}"/><path d="M1 2C-8 2-11-7-7-16C-4-22 0-25 1-33C8-25 12-17 10-8C9-1 6 2 1 2Z" fill="${c}"/></g>`;
  const tia = (x, y, r, c) => Array.from({ length: 12 }, (_, i) => `<path d="M${x} ${y - r}l2.4-6h-4.800z" transform="rotate(${i * 30} ${x} ${y})" fill="${c}"/>`).join("") + `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="3"/><circle cx="${x}" cy="${y}" r="${r * 0.42}" fill="${c}"/>`;
  const DAI = {
    lua: (m) => `${tia(25, 18, 8, m.nhan)}<path d="M50 9l4 9l-4 9l-4-9z" fill="${m.nhan}"/><g transform="translate(75 28)">${lua(0.26, m.nhan, "#FFD98A", "#fff")}</g>`,
    kim: (m) => `<path d="M8 31L28 6L48 31Z" fill="${m.nhan}"/><path d="M28 6L48 31H34Z" fill="${tron(m.nhan, m.chinh, 0.45)}"/><path d="M58 24q10-10 20 0q-10 8-20 0z" fill="none" stroke="${m.nhan}" stroke-width="2.600"/><circle cx="68" cy="23" r="3.200" fill="${m.nhan}"/><path d="M60 29l-3 5M72 29q4 6 10 3" stroke="${m.nhan}" stroke-width="2.200" fill="none"/><circle cx="91" cy="18" r="4" fill="${m.nhan}"/>`,
    song: (m) => `<path d="M0 14q12.500-10 25 0t25 0t25 0t25 0" stroke="${m.nhan}" stroke-width="3" fill="none"/><path d="M0 26q12.500-10 25 0t25 0t25 0t25 0" stroke="#fff" stroke-width="2.200" opacity=".75" fill="none"/>`,
    thuoc: (m) => `<path d="M6 30L30 6V30Z" fill="none" stroke="${m.nhan}" stroke-width="3"/><path d="M25 30v-5h5" fill="none" stroke="${m.nhan}" stroke-width="2"/>${[42, 50, 58, 66, 74, 82, 90, 98].map((x, i) => `<path d="M${x} 8v${i % 4 === 0 ? 16 : 9}" stroke="#fff" stroke-width="2.200" opacity=".8"/>`).join("")}`,
    sin: (m) => `<path d="M0 18C12-6 14-6 25 18S39 42 50 18S64-6 75 18S89 42 100 18" stroke="${m.nhan}" stroke-width="3" fill="none"/><path d="M0 18H100" stroke="#fff" stroke-width="1.300" opacity=".5"/>`,
    lucgiac: (m) => [18, 68].map((x) => `<path d="M${x} 6l11 6.500v12l-11 6.500l-11-6.500v-12z" fill="none" stroke="${m.nhan}" stroke-width="2.600"/><circle cx="${x}" cy="18.500" r="3.600" fill="${m.nhan}"/><path d="M${x + 11} 18.500h12" stroke="#fff" stroke-width="2" opacity=".75"/><circle cx="${x + 29}" cy="18.500" r="5" fill="none" stroke="#fff" stroke-width="2" opacity=".8"/>`).join(""),
    xoan: (m) => `<path d="M0 8C25 8 25 28 50 28S75 8 100 8" stroke="${m.nhan}" stroke-width="3" fill="none"/><path d="M0 28C25 28 25 8 50 8S75 28 100 28" stroke="#fff" stroke-width="3" fill="none" opacity=".85"/>${[8, 42, 58, 92].map((x) => `<path d="M${x} 11v14" stroke="#fff" stroke-width="1.600" opacity=".6"/>`).join("")}`,
    la: (m) => [0, 50].map((x) => `<path d="M${x + 6} 30Q${x + 8} 8 ${x + 34} 6Q${x + 34} 28 ${x + 6} 30Z" fill="${m.nhan}"/><path d="M${x + 6} 30L${x + 26} 13" stroke="${m.chinh}" stroke-width="1.800"/><circle cx="${x + 43}" cy="18" r="3" fill="#fff" opacity=".85"/>`).join(""),
    may: (m) => `<path d="M6 28H30A9 9 0 1 0 21 19A5 5 0 1 0 26 24M30 28H56" stroke="${m.nhan}" stroke-width="2.800" fill="none" stroke-linecap="round"/><path d="M62 14H94M70 22H88" stroke="#fff" stroke-width="2.200" opacity=".7" stroke-linecap="round"/>`,
    bong: (m) => `<path d="M8 7h30a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H24l-7 7v-7H8a5 5 0 0 1-5-5v-8a5 5 0 0 1 5-5z" fill="${m.nhan}"/><path d="M11 13h24M11 19h14" stroke="${m.toi}" stroke-width="2.400"/><path d="M72 6l3.600 7.400l8 1l-5.900 5.500l1.500 8l-7.200-3.900l-7.200 3.900l1.500-8l-5.900-5.500l8-1z" fill="#fff" opacity=".9"/>`,
    bit: (m) => `<path d="M0 10H28L38 20H62L72 10H100M0 28H18L26 22" stroke="${m.nhan}" stroke-width="2.600" fill="none"/><rect x="44" y="14" width="12" height="12" fill="${m.nhan}"/><circle cx="82" cy="27" r="4.500" fill="none" stroke="#fff" stroke-width="2.200"/>`,
    not: (m) => `<path d="M20 27V8l18-4v18" stroke="${m.nhan}" stroke-width="3" fill="none"/><ellipse cx="15" cy="27" rx="6" ry="4.500" fill="${m.nhan}"/><ellipse cx="33" cy="23" rx="6" ry="4.500" fill="${m.nhan}"/><path d="M66 29V9" stroke="#fff" stroke-width="2.800"/><ellipse cx="61" cy="29" rx="5.500" ry="4" fill="#fff"/><path d="M66 9q10 3 8 12" stroke="#fff" stroke-width="2.600" fill="none"/>`
  };
  const dai = (kieu, m) => {
    const o = DAI[kieu] || DAI.bong;
    const rang = Array.from({ length: 5 }, (_, i) => `<path d="M${i * 20} 48Q${i * 20 + 9} 53 ${i * 20 + 16} 68Q${i * 20 + 19} 56 ${i * 20 + 20} 48Z" fill="${i % 2 ? m.nhan : tron(m.nhan, m.chinh, 0.4)}"/>`).join("");
    return svg(100, 71, `<path d="M0 0H100V5H0Z" fill="${m.toi}"/><path d="M0 5H100V45H0Z" fill="${m.chinh}"/><path d="M0 7.500H100M0 42.500H100" stroke="${m.nhan}" stroke-width="1.600"/><path d="M0 45H100V49H0Z" fill="${m.nhan}"/><g transform="translate(0 7)">${o(m)}</g>${rang}`);
  };

  /* ---------- Vật báo tiến độ: khung 60 × 120, gốc ở giữa đáy ---------- */
  const quang = (y, r, c) => `<circle cx="30" cy="${y}" r="${r}" fill="${c}" opacity=".22"/><circle cx="30" cy="${y}" r="${f(r * 0.68)}" fill="${c}" opacity=".26"/>`;
  const TAT = "#7079AE", TAT2 = "#59618F", TAT3 = "#434B7C";
  const VAT = {
    duoc: {
      ve: (s) => (s ? quang(32, 30, "#FF9A3A") : "") + `<path d="M26.500 116L27 58H33L33.500 116Z" fill="${s ? "#A8703F" : TAT2}"/><path d="M21 44H39L36 62H24Z" fill="${s ? "#4A2A1C" : TAT3}"/><path d="M20 42H40V47H20Z" fill="${s ? "#F2B544" : TAT}"/>${s ? `<g transform="translate(30 45)">${lua(0.62, "#F0602A", "#FFB03A", "#FFF0B0")}</g>` : ""}`,
      nut: "Thắp đuốc", cho: "Gửi câu trả lời để thắp ngọn đuốc của em", xong: "Đuốc của em đã sáng", dem: "Đuốc đã sáng", kq: "bạn đã thắp sáng đuốc ở câu này"
    },
    da: {
      xep: "thap",
      ve: (s, m) => `<path d="M3 116V84H57V116Z" fill="${s ? "#D9A35A" : TAT3}"/><path d="M3 84H57V90H3Z" fill="${s ? "#F0C684" : TAT2}"/><path d="M3 116V111H57V116Z" fill="${s ? "#B07C3A" : "#353C68"}"/>${s ? `<path d="M14 98h10M30 104h14" stroke="#B07C3A" stroke-width="2.400" stroke-linecap="round"/>` : ""}`,
      nut: "Đặt viên đá", cho: "Gửi câu trả lời để đặt viên đá của em lên kim tự tháp", xong: "Viên đá của em đã vào chỗ", dem: "Đá đã xếp", kq: "bạn xếp đúng viên đá ở câu này"
    },
    den: {
      ve: (s) => (s ? quang(48, 31, "#FFD24A") : "") + `<path d="M30 18a27 27 0 0 0-15 49.500c4 3 5 6 5 10.500h20c0-4.500 1-7.500 5-10.500A27 27 0 0 0 30 18z" fill="${s ? "#FFD95C" : TAT3}" stroke="${s ? "#E8A91C" : TAT2}" stroke-width="3"/><path d="M23 50l5 8l4-8l5 8" fill="none" stroke="${s ? "#C77A12" : TAT2}" stroke-width="2.600"/><path d="M20 82h20M21 89h18M24 96h12" stroke="${s ? "#8C93A8" : TAT}" stroke-width="5" stroke-linecap="round"/>`,
      nut: "Bật đèn", cho: "Gửi câu trả lời để bật bóng đèn của em", xong: "Bóng đèn của em đã sáng", dem: "Đèn đã sáng", kq: "bạn bật sáng đèn ở câu này"
    },
    mam: {
      ve: (s) => `<ellipse cx="30" cy="112" rx="24" ry="7" fill="${s ? "#8A5A35" : TAT3}"/>${s ? `<path d="M30 110C30 88 29 76 30 60" stroke="#3E8F4A" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M30 72C8 72 5 52 6 42C24 42 32 54 30 72Z" fill="#5DB85A"/><path d="M30 62C52 60 55 40 53 28C36 30 27 44 30 62Z" fill="#86D06A"/>` : `<path d="M30 108c-7-8-5-15 0-19c5 4 7 11 0 19z" fill="${TAT}"/>`}`,
      nut: "Gieo mầm", cho: "Gửi câu trả lời để mầm cây của em nảy lên", xong: "Mầm cây của em đã nảy", dem: "Mầm đã nảy", kq: "bạn có mầm cây nảy lên ở câu này"
    },
    sao: {
      ve: (s) => (s ? quang(48, 30, "#FFC84A") : "") + `<path d="M30 18l8.500 18.500l20 2.500l-14.800 13.800l3.900 19.900L30 63l-17.600 9.700l3.900-19.900L1.500 39l20-2.500z" fill="${s ? "#FFC94A" : TAT3}" stroke="${s ? "#E39A12" : TAT2}" stroke-width="3" stroke-linejoin="round"/><path d="M30 74V114" stroke="${s ? "#B98A3E" : TAT2}" stroke-width="4" stroke-linecap="round"/>`,
      nut: "Thắp đèn sao", cho: "Gửi câu trả lời để thắp chiếc đèn sao của em", xong: "Đèn sao của em đã sáng", dem: "Đèn sao đã sáng", kq: "bạn thắp sáng đèn sao ở câu này"
    },
    binh: {
      ve: (s, m) => (s ? quang(76, 30, "#4FD6B4") : "") + `<path d="M22 26V56L7 98Q3 112 16 112H44Q57 112 53 98L38 56V26Z" fill="${s ? "#E9FBF6" : TAT3}" stroke="${s ? "#2C7F86" : TAT2}" stroke-width="3.400" stroke-linejoin="round"/>${s ? `<path d="M15 80L9.500 98Q6 109 17 109H43Q54 109 50.500 98L45 80Q30 88 15 80Z" fill="#31C9A2"/><circle cx="24" cy="94" r="3.600" fill="#fff" opacity=".8"/><circle cx="35" cy="100" r="2.600" fill="#fff" opacity=".8"/><circle cx="32" cy="68" r="2.800" fill="#31C9A2"/>` : ""}<path d="M18 25H42" stroke="${s ? "#2C7F86" : TAT}" stroke-width="6" stroke-linecap="round"/>`,
      nut: "Rót vào bình", cho: "Gửi câu trả lời để bình thí nghiệm của em đổi màu", xong: "Bình của em đã đổi màu", dem: "Bình đã đổi màu", kq: "bạn có bình đổi màu ở câu này"
    },
    not: {
      ve: (s) => (s ? quang(60, 30, "#FFC84A") : "") + `<path d="M22 100V34L50 26V88" fill="none" stroke="${s ? "#FFC94A" : TAT2}" stroke-width="5.500" stroke-linejoin="round"/><path d="M22 46L50 38" stroke="${s ? "#FFC94A" : TAT2}" stroke-width="7"/><ellipse cx="14" cy="101" rx="10.500" ry="8" transform="rotate(-18 14 101)" fill="${s ? "#FFC94A" : TAT3}"/><ellipse cx="42" cy="89" rx="10.500" ry="8" transform="rotate(-18 42 89)" fill="${s ? "#FFC94A" : TAT3}"/>`,
      nut: "Ngân nốt nhạc", cho: "Gửi câu trả lời để nốt nhạc của em ngân lên", xong: "Nốt nhạc của em đã ngân", dem: "Nốt đã ngân", kq: "bạn ngân đúng nốt ở câu này"
    },
    thuyen: {
      ve: (s) => `<path d="M31 30V88" stroke="${s ? "#8A5A35" : TAT2}" stroke-width="4"/><path d="M34 32Q58 58 52 84H34Z" fill="${s ? "#FFFDF6" : TAT3}" stroke="${s ? "#D9742B" : TAT2}" stroke-width="2.600"/><path d="M28 44Q10 62 11 84H28Z" fill="${s ? "#F2B544" : TAT3}" stroke="${s ? "#D9742B" : TAT2}" stroke-width="2.600"/><path d="M4 90H56Q51 108 40 108H20Q9 108 4 90Z" fill="${s ? "#B3472A" : TAT2}"/><path d="M2 114q7-5 14 0t14 0t14 0t14 0" stroke="${s ? "#4FA3D1" : TAT3}" stroke-width="3.400" fill="none"/>`,
      nut: "Căng buồm", cho: "Gửi câu trả lời để con thuyền của em căng buồm", xong: "Thuyền của em đã căng buồm", dem: "Thuyền ra khơi", kq: "bạn căng buồm thành công ở câu này"
    }
  };

  /* ---------- Đích ở cuối hàng vật ---------- */
  const DICH = {
    thanh: (m) => `<path d="M8 160L18 78H222L232 160Z" fill="${tron(m.chinh, m.toi, 0.55)}"/>${Array.from({ length: 11 }, (_, i) => `<rect x="${18 + i * 19}" y="66" width="11" height="13" fill="${tron(m.chinh, m.toi, 0.55)}"/>`).join("")}<path d="M88 160V128a32 32 0 0 1 64 0V160Z" fill="${m.nhan}"/><path d="M97 160V129a23 23 0 0 1 46 0V160Z" fill="${tron(m.nhan, "#ffffff", 0.45)}"/><path d="M50 66V38H190V66Z" fill="${tron(m.chinh, m.toi, 0.35)}"/>${[62, 88, 114, 140, 166].map((x) => `<rect x="${x}" y="43" width="14" height="19" fill="${m.nhan}"/>`).join("")}<path d="M34 40Q56 34 66 18H174Q184 34 206 40Z" fill="${tron(m.toi, m.chinh, 0.22)}"/><path d="M96 18V8H144V18Z" fill="${tron(m.toi, m.chinh, 0.22)}"/><path d="M116 8L120-4L124 8Z" fill="${m.nhan}"/>`,
    thap: (m) => `<path d="M10 160L112 14L214 160Z" fill="${tron(m.nhan, "#B07C3A", 0.35)}"/><path d="M112 14L214 160H138Z" fill="${tron(m.nhan, "#6E451C", 0.62)}"/>${[46, 78, 110, 138].map((y) => `<path d="M${f(112 - (y - 14) * 0.7)} ${y}H${f(112 + (y - 14) * 0.7)}" stroke="#7A5222" stroke-width="1.600" opacity=".5"/>`).join("")}<circle cx="196" cy="34" r="17" fill="#FFE6A6"/>`,
    nui: (m) => `<path d="M4 160L78 46L112 92L142 58L236 160Z" fill="${tron(m.chinh, m.toi, 0.5)}"/><path d="M78 46L58 78L74 74L84 86L98 73Z" fill="#fff" opacity=".85"/><path d="M142 58V12" stroke="${m.nhan}" stroke-width="5"/><path d="M144 12H186L176 24L186 36H144Z" fill="${m.nhan}"/>`
  };

  /* ---------- Bộ chọn tự động theo môn, tên bài (khi bài chưa có nhận diện riêng) ---------- */
  const BO = [
    { id: "ai-cap", mon: ["lich-su"], tu: ["ai cap", "kim tu thap", "song nin", "pha ra ong", "egypt"], mau: ["#2B1B12", "#A4451B", "#F2B544", "#FBF3E2"], dai: "kim", vat: "da", dich: "thap" },
    { id: "khoi-nghia", mon: ["lich-su"], tu: ["tay son", "khoi nghia", "lam son", "khang chien", "quang trung", "ngoc hoi", "chien thang", "phong trao"], mau: ["#1A2152", "#B3202A", "#F2B544", "#FDF4E3"], dai: "lua", vat: "duoc", dich: "thanh" },
    { id: "su", mon: ["lich-su", "lsdl-ls", "gddp"], tu: ["lich su", "van minh", "trieu", "nha nuoc", "di san"], mau: ["#2A1E3A", "#9A3324", "#EDB54A", "#FBF4E6"], dai: "lua", vat: "duoc", dich: "thanh" },
    { id: "dia", mon: ["dia-li", "lsdl-dl"], tu: ["bien", "song", "khi hau", "nong nghiep", "dan cu", "vung"], mau: ["#0F3440", "#0E7C7B", "#FFC64D", "#F1FAF8"], dai: "song", vat: "thuyen", dich: "nui" },
    { id: "toan", mon: ["toan"], tu: ["tam giac", "ham so", "phuong trinh", "hinh"], mau: ["#132A55", "#C2410C", "#FFC24A", "#F5F8FD"], dai: "thuoc", vat: "den", dich: "nui" },
    { id: "li", mon: ["vat-li"], tu: ["song", "dien", "chuyen dong", "luc", "nhiet"], mau: ["#0E1F4D", "#2456C7", "#FFD03F", "#F3F7FF"], dai: "sin", vat: "den", dich: "nui" },
    { id: "hoa", mon: ["hoa-hoc", "khtn"], tu: ["phan ung", "can bang", "dung dich", "chat"], mau: ["#123A3F", "#0F7F78", "#FFC64D", "#F1FBF9"], dai: "lucgiac", vat: "binh", dich: "nui" },
    { id: "sinh", mon: ["sinh-hoc"], tu: ["te bao", "adn", "gene", "di truyen", "thuc vat"], mau: ["#12382B", "#2C7A4B", "#FFCF5A", "#F4FAF2"], dai: "xoan", vat: "mam", dich: "nui" },
    { id: "van", mon: ["ngu-van"], tu: ["tho", "truyen", "thu hung", "tac pham"], mau: ["#22333B", "#B4432F", "#EBB65A", "#FAF6EC"], dai: "may", vat: "sao", dich: "nui" },
    { id: "anh", mon: ["tieng-anh"], tu: ["unit", "listening", "speaking"], mau: ["#3A1F4D", "#C2416B", "#FFC94A", "#FFF7F5"], dai: "bong", vat: "sao", dich: "nui" },
    { id: "tin", mon: ["tin-hoc", "cong-nghe"], tu: ["thuat toan", "lap trinh", "mang", "thiet ke"], mau: ["#0C2B2A", "#0F7A56", "#C6E84E", "#F2FAF6"], dai: "bit", vat: "den", dich: "nui" },
    { id: "nhac", mon: ["am-nhac", "mi-thuat"], tu: ["nhip", "bai hat", "doc nhac", "mau sac"], mau: ["#33204D", "#C0412F", "#FFC44D", "#FFF8EF"], dai: "not", vat: "not", dich: "nui" },
    { id: "trai-nghiem", mon: ["hdtn", "gdtc", "gdqp"], tu: ["trai nghiem", "huong nghiep", "ban than", "thoi gian", "ke hoach"], mau: ["#17402F", "#C2570C", "#FFC94A", "#FBF8EC"], dai: "la", vat: "mam", dich: "nui" },
    { id: "chung", mon: ["gdcd", "gdktpl", "ktpl"], tu: [], mau: ["#173152", "#B4432F", "#FFC24A", "#F8F6EF"], dai: "bong", vat: "sao", dich: "nui" }
  ];
  const chonBo = (m) => {
    const t = " " + u.fold([m.title, (m.bai && m.bai.ten) || "", m.lessonRef || ""].join(" ")) + " ";
    const mon = m.subjectId || "";
    return BO.map((b) => ({ b, d: (b.mon.includes(mon) ? 3 : 0) + b.tu.filter((k) => t.includes(" " + k + " ")).length * (b.mon.includes(mon) || !mon ? 4 : 1) })).sort((x, y) => y.d - x.d)[0].b;
  };

  // Bộ nhận diện của bài: ưu tiên L360.NhanDien (cùng bộ với PowerPoint)
  const kho = {};
  function cua(meta) {
    const m = meta || {};
    const k = [m.title, m.subjectId, m.grade, JSON.stringify(m.hoatiet || ""), JSON.stringify(m.design || "")].join("|");
    if (kho[k]) return kho[k];
    const b = chonBo(m);
    let nd = null;
    try {
      const N = L360.NhanDien;
      const g = N && (N.cua || N.chon || N.lay);
      nd = typeof g === "function" ? g.call(N, m) : null;
    } catch (e) {
      console.warn("Nhận diện", e);
    }
    const M = (nd && (nd.mau || nd.M)) || {};
    const toi = dam(M.toi || b.mau[0], "#ffffff", 9);
    const chinh = dam(M.chinh || b.mau[1], "#ffffff", 4.6);
    const nhan = M.nhan || b.mau[2];
    const giay = M.giay || M.nen || b.mau[3];
    const mau = {
      toi, chinh, nhan, giay,
      toi2: tron(toi, "#ffffff", 0.13),
      vien2: tron(toi, "#ffffff", 0.42),
      the: tron(giay, "#ffffff", 0.72),
      vien: tron(nhan, giay, 0.55),
      ray: tron(nhan, giay, 0.68),
      chon: tron(nhan, "#ffffff", 0.72),
      giai: tron(nhan, giay, 0.7),
      chu: tron(toi, "#000000", 0.25),
      mo: dam(tron(toi, "#8A8A8A", 0.42), giay, 4.7),
      chinhChu: dam(chinh, giay, 4.7)
    };
    const vat = VAT[(nd && nd.vat && VAT[nd.vat] && nd.vat) || b.vat] || VAT.sao;
    const o = { id: (nd && nd.id) || b.id, nd, mau, vat, vatId: Object.keys(VAT).find((x) => VAT[x] === vat), dich: DICH[b.dich] || DICH.nui };
    // Dải viền: ảnh dải của bộ nhận diện (nếu có) hoặc tự vẽ
    const dv = nd && (nd.daiSvg || nd.dai);
    o.dai = typeof dv === "string" && /^<svg/.test(dv) ? { url: uri(dv), w: nd.daiW || 0 } : { url: uri(dai(b.dai, mau)), w: 100 };
    o.sao = uri(svg(800, 450, Array.from({ length: 46 }, (_, i) => `<circle cx="${(i * 173 + 37) % 800}" cy="${(i * 97 + 23) % 300}" r="${f(0.8 + ((i * 7) % 10) / 8)}" fill="#fff" opacity="${f(0.25 + ((i * 3) % 6) / 10)}"/>`).join("") + `<path d="M0 330Q120 250 250 320T520 300T800 270V450H0Z" fill="${tron(toi, "#000000", 0.12)}"/><path d="M0 380Q150 330 330 372T620 352T800 366V450H0Z" fill="${tron(toi, "#000000", 0.3)}"/>`));
    o.doi = uri(svg(800, 160, `<path d="M0 90Q110 30 230 84T470 74T660 46T800 88V160H0Z" fill="${toi}" opacity=".07"/><path d="M0 120Q160 70 330 112T640 96T800 116V160H0Z" fill="${toi}" opacity=".08"/>`));
    kho[k] = o;
    return o;
  }
  // Gắn biến màu của bài lên trang (màn chiếu, máy học sinh)
  function gan(meta, root) {
    const o = cua(meta);
    const s = (root || document.documentElement).style;
    Object.keys(o.mau).forEach((k) => s.setProperty("--n-" + k, o.mau[k]));
    s.setProperty("--n-dai", o.dai.url);
    s.setProperty("--n-saoo", o.sao);
    s.setProperty("--n-doi", o.doi);
    s.setProperty("--n-toi-a", `rgba(${rgb(o.mau.toi).join(",")},.12)`);
    return o;
  }
  const veVat = (o, s, cls = "") => `<svg class="vat ${s ? "sang" : ""} ${cls}" viewBox="0 0 60 120" aria-hidden="true">${o.vat.ve(!!s, o.mau)}</svg>`;
  /* Tiến độ của lớp: n trong tổng số vật đã sáng. kieu: hang (một hàng) | luoi (nhiều hàng, khung hẹp) */
  function tienDo(o, n, tong, { kieu = "hang", dich = false } = {}) {
    tong = Math.max(1, Math.min(60, tong || 1));
    n = Math.max(0, Math.min(tong, n));
    if (o.vat.xep === "thap") return thap(o, n, tong, kieu);
    const v = Array.from({ length: tong }, (_, i) => veVat(o, i < n)).join("");
    const cot = kieu === "luoi" ? Math.min(14, Math.max(7, Math.ceil(tong / 2))) : tong;
    return `<div class="tdv tdv-${kieu}" style="--cot:${cot}">${v}</div>${dich ? veDich(o) : ""}`;
  }
  const veDich = (o) => `<svg class="vat-dich" viewBox="0 -8 240 170" aria-hidden="true">${o.dich(o.mau)}</svg>`;
  // Xếp kim tự tháp: hàng dưới nhiều đá nhất, em gửi trước đặt đá dưới trước
  function thap(o, n, tong, kieu) {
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
    const b = hang.map((k, r) => Array.from({ length: k }, (_, j) => `<g class="${dem++ < n ? "sang" : ""}" transform="translate(${(w - k * W) / 2 + j * W} ${(hang.length - 1 - r) * H - 84})">${o.vat.ve(dem <= n, o.mau)}</g>`).join("")).join("");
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
      if (b.textContent !== chu) b.textContent = chu;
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

  L360.NhanLop = { cua, gan, tienDo, veVat, veDich, vong, tron, dam, tuongPhan, VAT, DAI };
})();
