/* Kế hoạch bài dạy (KHBD) theo Phụ lục IV – Công văn 5512/BGDĐT-GDTrH,
   tích hợp Năng lực số (Thông tư 02/2025/TT-BGDĐT, hướng dẫn tại CV 3456/BGDĐT-GDPT)
   và Năng lực trí tuệ nhân tạo (Quyết định 2422/QĐ-BGDĐT).
   Định dạng dữ liệu: "l360-khbd/1". Một mô hình trang dùng chung cho xem trước (HTML) và tệp Word (.docx),
   bám mẫu giáo án của tổ: A4, lề T2/D2/P2/T2,5 cm, Times New Roman 13, chân trang mã biểu mẫu + số trang. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const arr = (x) => (Array.isArray(x) ? x : x == null || x === "" ? [] : [x]);
  const str = (x) => (x == null ? "" : String(x));

  /* ---------- Danh mục chuẩn ---------- */
  // Khung năng lực số: 6 miền, 24 năng lực thành phần.
  const NLS = [
    { id: "1", ten: "Khai thác dữ liệu và thông tin", items: [["1.1", "Duyệt, tìm kiếm và lọc dữ liệu, thông tin và nội dung số"], ["1.2", "Đánh giá dữ liệu, thông tin và nội dung số"], ["1.3", "Quản lí dữ liệu, thông tin và nội dung số"]] },
    {
      id: "2",
      ten: "Giao tiếp và hợp tác",
      items: [["2.1", "Tương tác thông qua công nghệ số"], ["2.2", "Chia sẻ thông qua công nghệ số"], ["2.3", "Sử dụng công nghệ số để thực hiện trách nhiệm công dân"], ["2.4", "Hợp tác thông qua công nghệ số"], ["2.5", "Quy tắc ứng xử trên mạng"], ["2.6", "Quản lí danh tính số"]]
    },
    { id: "3", ten: "Sáng tạo nội dung số", items: [["3.1", "Phát triển nội dung số"], ["3.2", "Tích hợp và tinh chỉnh nội dung số"], ["3.3", "Thực thi bản quyền và giấy phép"], ["3.4", "Lập trình"]] },
    { id: "4", ten: "An toàn", items: [["4.1", "Bảo vệ thiết bị"], ["4.2", "Bảo vệ dữ liệu cá nhân và quyền riêng tư"], ["4.3", "Bảo vệ sức khoẻ và an sinh số"], ["4.4", "Bảo vệ môi trường"]] },
    { id: "5", ten: "Giải quyết vấn đề", items: [["5.1", "Giải quyết các vấn đề kĩ thuật"], ["5.2", "Xác định nhu cầu và giải pháp công nghệ"], ["5.3", "Sử dụng sáng tạo công nghệ số"], ["5.4", "Xác định các vấn đề cần cải thiện về năng lực số"]] },
    { id: "6", ten: "Ứng dụng trí tuệ nhân tạo", items: [["6.1", "Hiểu biết về trí tuệ nhân tạo"], ["6.2", "Sử dụng trí tuệ nhân tạo"], ["6.3", "Đánh giá trí tuệ nhân tạo"]] }
  ];
  const NLS_LEVEL = (g) => {
    g = Number(g) || 10;
    return g <= 2 ? "CB1" : g <= 5 ? "CB2" : g <= 7 ? "TC1" : g <= 9 ? "TC2" : "NC1";
  };
  const LEVEL_NAME = { CB1: "Cơ bản 1", CB2: "Cơ bản 2", TC1: "Trung cấp 1", TC2: "Trung cấp 2", NC1: "Nâng cao 1" };
  // Bốn miền năng lực AI (QĐ 2422/QĐ-BGDĐT).
  const AI = [
    { ma: "NLa", ten: "Tư duy lấy con người làm trung tâm" },
    { ma: "NLb", ten: "Đạo đức AI" },
    { ma: "NLc", ten: "Các kĩ thuật và ứng dụng AI" },
    { ma: "NLd", ten: "Thiết kế hệ thống AI" }
  ];
  const nlsName = (ma) => {
    const c = String(ma).split(".").slice(0, 2).join(".");
    for (const d of NLS) for (const [a, b] of d.items) if (a === c) return b;
    return "";
  };
  const CHUNG = ["Tự chủ và tự học", "Giao tiếp và hợp tác", "Giải quyết vấn đề và sáng tạo"];
  const PHAM_CHAT = ["Yêu nước", "Nhân ái", "Chăm chỉ", "Trung thực", "Trách nhiệm"];
  const DAC_THU = {
    "lich-su": { ten: "Năng lực lịch sử", items: ["Tìm hiểu lịch sử", "Nhận thức và tư duy lịch sử", "Vận dụng kiến thức, kĩ năng đã học"] },
    "dia-li": { ten: "Năng lực địa lí", items: ["Nhận thức khoa học địa lí", "Tìm hiểu địa lí", "Vận dụng kiến thức, kĩ năng đã học"] },
    "ngu-van": { ten: "Năng lực đặc thù", items: ["Năng lực ngôn ngữ", "Năng lực văn học"] },
    gdcd: { ten: "Năng lực đặc thù", items: ["Năng lực điều chỉnh hành vi", "Năng lực phát triển bản thân", "Năng lực tìm hiểu và tham gia hoạt động kinh tế – xã hội"] },
    gdktpl: { ten: "Năng lực đặc thù", items: ["Năng lực điều chỉnh hành vi", "Năng lực phát triển bản thân", "Năng lực tìm hiểu và tham gia hoạt động kinh tế – xã hội"] },
    gddp: { ten: "Năng lực đặc thù", items: [] },
    toan: { ten: "Năng lực toán học", items: ["Tư duy và lập luận toán học", "Mô hình hoá toán học", "Giải quyết vấn đề toán học", "Giao tiếp toán học", "Sử dụng công cụ, phương tiện học toán"] },
    khtn: { ten: "Năng lực khoa học tự nhiên", items: ["Nhận thức khoa học tự nhiên", "Tìm hiểu tự nhiên", "Vận dụng kiến thức, kĩ năng đã học"] },
    "vat-li": { ten: "Năng lực vật lí", items: ["Nhận thức vật lí", "Tìm hiểu thế giới tự nhiên dưới góc độ vật lí", "Vận dụng kiến thức, kĩ năng đã học"] },
    "hoa-hoc": { ten: "Năng lực hoá học", items: ["Nhận thức hoá học", "Tìm hiểu thế giới tự nhiên dưới góc độ hoá học", "Vận dụng kiến thức, kĩ năng đã học"] },
    "sinh-hoc": { ten: "Năng lực sinh học", items: ["Nhận thức sinh học", "Tìm hiểu thế giới sống", "Vận dụng kiến thức, kĩ năng đã học"] },
    "tin-hoc": { ten: "Năng lực tin học", items: ["Sử dụng và quản lí các phương tiện công nghệ thông tin và truyền thông", "Ứng xử phù hợp trong môi trường số", "Giải quyết vấn đề với sự hỗ trợ của công nghệ thông tin và truyền thông", "Ứng dụng công nghệ thông tin và truyền thông trong học và tự học", "Hợp tác trong môi trường số"] },
    "cong-nghe": { ten: "Năng lực công nghệ", items: ["Nhận thức công nghệ", "Giao tiếp công nghệ", "Sử dụng công nghệ", "Đánh giá công nghệ", "Thiết kế kĩ thuật"] },
    "tieng-anh": { ten: "Năng lực ngôn ngữ (tiếng Anh)", items: ["Nghe", "Nói", "Đọc", "Viết"] },
    gdqp: { ten: "Năng lực đặc thù", items: ["Nhận thức các vấn đề về quốc phòng và an ninh", "Vận dụng kiến thức, kĩ năng đã học vào cuộc sống"] },
    gdtc: { ten: "Năng lực thể chất", items: ["Chăm sóc sức khoẻ", "Vận động cơ bản", "Hoạt động thể dục thể thao"] },
    "am-nhac": { ten: "Năng lực âm nhạc", items: ["Thể hiện âm nhạc", "Cảm thụ và hiểu biết âm nhạc", "Ứng dụng và sáng tạo âm nhạc"] },
    "mi-thuat": { ten: "Năng lực mĩ thuật", items: ["Quan sát và nhận thức thẩm mĩ", "Sáng tạo và ứng dụng thẩm mĩ", "Phân tích và đánh giá thẩm mĩ"] },
    hdtn: { ten: "Năng lực đặc thù", items: ["Thích ứng với cuộc sống", "Thiết kế và tổ chức hoạt động", "Định hướng nghề nghiệp"] }
  };
  const BUOC = ["Bước 1. Chuyển giao nhiệm vụ", "Bước 2. Thực hiện nhiệm vụ", "Bước 3. Báo cáo, thảo luận", "Bước 4. Kết luận, nhận định"];
  const HD_NAME = {
    "khoi-dong": "MỞ ĐẦU (KHỞI ĐỘNG)",
    "hinh-thanh": "HÌNH THÀNH KIẾN THỨC MỚI",
    "luyen-tap": "LUYỆN TẬP",
    "van-dung": "VẬN DỤNG"
  };
  const FOOTER_CODE = "04.07-BM//ĐT/HDCV/FE-FSC";
  const C = { nls: "C00000", ai: "00803C", head: "1F3864", headBg: "DCE6F1", tblHead: "D9E2F3", tblLine: "808080", sumHead: "FBE9D0", sumLine: "C8A15A", sumCol: "FDF6EA" };

  /* ---------- Chuẩn hoá ---------- */
  const Pack = () => L360.Pack;
  // Kí tự điều khiển (kể cả xuống dòng mềm của Word) làm hỏng tệp Word, PowerPoint: lọc ngay từ đầu vào.
  const locChu = (x) =>
    typeof x === "string"
      ? x.replace(/\r\n?|\u000b|\u000c|\u2028|\u2029/g, "\n").replace(/[\u0000-\u0008\u000e-\u001f\u007f-\u0084\u0086-\u009f\ufffe\uffff]/g, "").replace(/[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/g, "")
      : Array.isArray(x) ? x.map(locChu) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, locChu(v)])) : x;
  // Tổ chuyên môn theo môn (dùng khi hồ sơ giáo viên chưa ghi tổ).
  const TO_MON = { toan: "Khoa học tự nhiên", khtn: "Khoa học tự nhiên", "vat-li": "Khoa học tự nhiên", "hoa-hoc": "Khoa học tự nhiên", "sinh-hoc": "Khoa học tự nhiên", "tin-hoc": "Khoa học tự nhiên", "cong-nghe": "Khoa học tự nhiên", "tieng-anh": "Ngoại ngữ", gdqp: "Nghệ thuật – Thể chất – Quốc phòng", gdtc: "Nghệ thuật – Thể chất – Quốc phòng", "am-nhac": "Nghệ thuật – Thể chất – Quốc phòng", "mi-thuat": "Nghệ thuật – Thể chất – Quốc phòng" };
  const boTo = (t) => str(t).replace(/^\s*Tổ\s+(chuyên môn\s+)?/i, "");
  // → { to, toTruong } theo hồ sơ giáo viên, phần đã sửa trên máy, rồi tới môn dạy.
  function toChuyenMon(mon, gv) {
    const cfg = L360.cfg || {};
    let luu = {};
    try {
      luu = JSON.parse(localStorage.getItem("l360:to") || "{}") || {};
    } catch (e) {}
    const DEPT = { khxh: "Khoa học xã hội", khtn: "Khoa học tự nhiên", nn: "Ngoại ngữ", ntc: "Nghệ thuật – Thể chất – Quốc phòng" };
    const hs = gv || (L360.Auth && L360.Auth.teacher) || {};
    const goc = boTo(cfg.unit);
    const to = boTo(luu.to || hs.toChuyenMon || DEPT[hs.dept] || TO_MON[mon] || goc);
    return { to, toTruong: luu.toTruong != null ? str(luu.toTruong) : to === goc ? str(cfg.toTruong) : "" };
  }
  function normalize(raw) {
    const k = locChu(u.clone(raw) || {});
    // Dấu nhắc giáo viên còn lẫn trong nội dung (bài cũ, AI cũ): gom thành danh sách, xoá khỏi mọi thứ in và chiếu.
    if (/\[\s*GV\b/i.test(JSON.stringify(k))) {
      const boRieng = (x) => (Array.isArray(x) ? x.map(boRieng) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).filter(([f]) => f !== "canKiemTra").map(([f, v]) => [f, boRieng(v)])) : x);
      const ds = Pack().canKiemTra(boRieng(k));
      Object.assign(k, Pack().sachChu(k));
      k.canKiemTra = arr(k.canKiemTra).concat(ds.filter((x) => !/^GV điền mã/i.test(x.nd)).map((x) => (x.o ? `${x.o}: ${x.nd}` : x.nd)));
    }
    k.schema = "l360-khbd/2";
    const cfg = L360.cfg || {};
    k.truong = str(k.truong || String(cfg.school || "").replace(/^Trường\s*/i, ""));
    k.to = boTo(k.to || cfg.unit);
    k.giaoVien = str(k.giaoVien || (L360.Auth && L360.Auth.teacher && L360.Auth.teacher.name) || "");
    k.tenBai = str(k.tenBai);
    k.mon = str(k.mon);
    k.lop = str(k.lop);
    k.thoiGian = str(k.thoiGian);
    k.kichBan = k.kichBan && typeof k.kichBan === "object" && k.kichBan.id ? k.kichBan : null;
    k.canKiemTra = arr(k.canKiemTra).map((x) => (x && typeof x === "object" ? [x.o, x.nd].filter(Boolean).join(": ") : str(x))).filter(Boolean);
    const m = (k.mucTieu = Object.assign({}, k.mucTieu));
    m.kienThuc = arr(m.kienThuc).map(str);
    m.nangLucChung = arr(m.nangLucChung).map(pair);
    m.dacThu = Object.assign({ ten: "Năng lực đặc thù", items: [] }, m.dacThu || {});
    m.dacThu.items = arr(m.dacThu.items).map(pair);
    m.nls = Object.assign({ muc: "", items: [] }, m.nls || {});
    m.nls.items = arr(m.nls.items).map((x) => (typeof x === "string" ? { ma: "", ten: "", nd: x } : { ma: str(x.ma), ten: str(x.ten) || nlsName(x.ma), nd: str(x.nd) }));
    m.ai = arr(m.ai).map((x) => (typeof x === "string" ? { ma: "", ten: "", code: "", nd: x } : { ma: str(x.ma), ten: str(x.ten), code: str(x.code), nd: str(x.nd) }));
    m.phamChat = arr(m.phamChat).map(pair);
    const t = (k.thietBi = Object.assign({}, k.thietBi));
    t.giaoVien = arr(t.giaoVien).map(str);
    t.hocSinh = arr(t.hocSinh).map(str);
    t.hocLieuSo = arr(t.hocLieuSo).map((x) => (typeof x === "string" ? { ten: x, thoiLuong: "", suDung: "" } : { ten: str(x.ten), thoiLuong: str(x.thoiLuong), suDung: str(x.suDung) }));
    t.moRong = arr(t.moRong).map((x) => ({ ten: str(x.ten), url: str(x.url) })).filter((x) => /^https?:\/\/[^\s…]+\.[^\s…]+/.test(x.url));
    k.toTruong = str(k.toTruong != null ? k.toTruong : cfg.toTruong || "");
    k.tiet = arr(k.tiet).map((ti, i) => {
      const vn = ti.veNha && typeof ti.veNha === "object" && !Array.isArray(ti.veNha) ? ti.veNha : { tasks: ti.veNha };
      return Object.assign({ ten: str(ti.ten || `TIẾT ${i + 1}`), noiBai: str(ti.noiBai), hoatDong: arr(ti.hoatDong).map(hd), veNha: { tasks: arr(vn.tasks).map(str).filter(Boolean), prepare: str(vn.prepare) } }, ti.phutGoc ? { phutGoc: Number(ti.phutGoc) } : {});
    });
    ganMa(k);
    k.phuLuc = arr(k.phuLuc).map((p) => ({ ten: str(p.ten), moTa: str(p.moTa), items: arr(p.items).map(str), bang: table(p.bang), dapAn: table(p.dapAn) }));
    chuanNlai(k);
    // Rải đều đáp án đúng A/B/C/D cho mọi câu hỏi của giáo án (ổn định – Word, PowerPoint, dạy online khớp nhau).
    if (L360.balanceMcq) L360.balanceMcq(allQuestions(k), k.tenBai);
    return k;
  }
  // Mọi nhiệm vụ của một tiết theo đúng thứ tự dạy: [{ ma, ten, x, muc, h, chot }].
  function dsNhiemVu(ti) {
    const out = [];
    arr(ti && ti.hoatDong).forEach((h) => {
      if (h.muc.length) h.muc.forEach((m) => m.nhiemVu.forEach((x) => out.push({ ma: x.ma, ten: tenNv(x.ten), x, muc: m.ten, m, h })));
      else if (h.nhiemVu.length) h.nhiemVu.forEach((x) => out.push({ ma: x.ma, ten: tenNv(x.ten), x, h }));
      else out.push({ ma: h.ma, ten: tenNv(h.ten), x: h, h });
    });
    return out;
  }
  const tenNv = (t) => str(t).replace(/^HOẠT ĐỘNG\s*\d+\s*[.:–-]?\s*/i, "").replace(/^Nhiệm vụ\s*[\d.]+\s*[.:–-]\s*/i, "").trim();
  // Pha của một hoạt động theo tên (kể cả tên riêng của HĐTN-HN, GDTC).
  function phaCua(h) {
    const ma = str(h && h.ma).toUpperCase();
    if (/^KD/.test(ma)) return "khoi-dong";
    if (/^LT/.test(ma)) return "luyen-tap";
    if (/^VD/.test(ma)) return "van-dung";
    const sl = u.slug(tenNv(h && h.ten));
    if (/^(mo-dau|khoi-dong)|nhan-dien/.test(sl)) return "khoi-dong";
    if (/^hinh-thanh|kham-pha|ket-noi/.test(sl) || arr(h && h.muc).length) return "hinh-thanh";
    if (/luyen-tap|ren-luyen|thuc-hanh/.test(sl)) return "luyen-tap";
    if (/van-dung|tha-long|danh-gia/.test(sl)) return "van-dung";
    return /mo-dau|khoi-dong/.test(sl) ? "khoi-dong" : "hinh-thanh";
  }
  // Mã nhiệm vụ: khoá ghép giáo án – trang chiếu – hoạt động. Giữ mã AI ghi, trùng thì thêm số tiết.
  function ganMa(k) {
    const co = new Set();
    const nhan = (ma, i) => {
      let m = ma;
      if (co.has(m)) m = `T${i + 1}.${ma}`;
      for (let j = 2; co.has(m); j++) m = `${ma}-${j}`;
      co.add(m);
      return m;
    };
    let so = 0;
    k.tiet.forEach((t, i) =>
      t.hoatDong.forEach((h) => {
        const g = { "khoi-dong": "KD", "luyen-tap": "LT", "van-dung": "VD" }[phaCua(h)] || "HT";
        if (h.muc.length) {
          h.ma = "";
          h.muc.forEach((m) => {
            so++;
            m.ma = nhan((m.ten.match(/^(\d+(?:\.\d+)+)/) || [])[1] || (/^\d+(\.\d+)*$/.test(m.ma) ? m.ma : `2.${so}`), i);
            m.nhiemVu.forEach((x, j) => (x.ma = nhan(/^[\dA-Z][\w.-]{0,14}$/i.test(x.ma) ? x.ma : `${m.ma}.${j + 1}`, i)));
          });
        } else if (h.nhiemVu.length) h.nhiemVu.forEach((x, j) => (x.ma = nhan(/^[\dA-Z][\w.-]{0,14}$/i.test(x.ma) ? x.ma : `${g}.${j + 1}`, i)));
        else h.ma = nhan(/^[\dA-Z][\w.-]{0,14}$/i.test(h.ma) ? h.ma : g, i);
      })
    );
  }
  function allQuestions(k) {
    const out = [];
    const take = (x) => {
      if (!x) return;
      out.push(...arr(x.cauHoi));
      arr(x.tuongTac).forEach((s) => s && typeof s === "object" && (out.push(...arr(s.questions)), s.type === "poll2" && s.answer != null && out.push(s)));
    };
    k.tiet.forEach((ti) =>
      ti.hoatDong.forEach((h) => {
        take(h);
        h.nhiemVu.forEach(take);
        h.muc.forEach((m) => m.nhiemVu.forEach(take));
      })
    );
    return out;
  }
  function pair(x) {
    if (typeof x === "string") {
      const i = x.indexOf(":");
      return i > 0 && i < 60 ? { ten: x.slice(0, i).trim(), nd: x.slice(i + 1).trim() } : { ten: "", nd: x };
    }
    return { ten: str(x && x.ten), nd: str(x && x.nd) };
  }
  function table(b) {
    if (!b || typeof b !== "object") return null;
    const dong = arr(b.dong).map((r) => arr(r).map(str));
    if (!dong.length && !b.tieuDe) return null;
    return { tieuDe: str(b.tieuDe), cot: (Array.isArray(b.cot) ? b.cot : arr(b.cot)).map(str), dong };
  }
  /* Bước 4 gồm bốn phần: dự kiến, chốt kiến thức, lời giảng, chuyển ý. Nhận đối tượng hoặc mảng câu có nhãn; giáo án cũ không nhãn giữ nguyên. */
  const B4 = [["duKien", "Dự kiến"], ["chot", "GV chốt kiến thức"], ["loiGiang", "Lời giảng"], ["chuyenY", "Chuyển ý"]];
  const B4N = /^[\s*]*(dự kiến|nhận xét|gv chốt kiến thức|chốt kiến thức|gv chốt|lời giảng của gv|lời giảng|chuyển ý)[\s*]*[:：][\s*]*/i;
  const doan = (x) => (Array.isArray(x) ? x.map(doan).filter(Boolean).join("\n") : x && typeof x === "object" ? Object.values(x).map(doan).filter(Boolean).join("\n") : str(x).trim());
  const boNgoac = (t) => (/^[“"][^“”"]*[”"]$/.test(t.trim()) ? t.trim().slice(1, -1) : t);
  function buocBon(x) {
    if (x && typeof x === "object" && !Array.isArray(x)) {
      const o = { duKien: doan(x.duKien != null ? x.duKien : x.nhanXet), chot: doan(x.chot != null ? x.chot : x.chotKienThuc), loiGiang: boNgoac(doan(x.loiGiang != null ? x.loiGiang : x.giang)), chuyenY: boNgoac(doan(x.chuyenY)) };
      return Object.values(o).some(Boolean) ? o : null;
    }
    const ds = arr(x).map(str);
    if (!ds.some((t) => B4N.test(t))) return null;
    const o = { duKien: "", chot: "", loiGiang: "", chuyenY: "" };
    let dang = "chot";
    ds.forEach((t) => {
      const mm = t.match(B4N);
      if (mm) {
        const n = mm[1].toLowerCase();
        dang = /^(dự|nhận)/.test(n) ? "duKien" : /chốt/.test(n) ? "chot" : /giảng/.test(n) ? "loiGiang" : "chuyenY";
        t = t.slice(mm[0].length);
      }
      if (t.trim()) o[dang] += (o[dang] ? "\n" : "") + t.trim();
    });
    o.loiGiang = boNgoac(o.loiGiang);
    return o;
  }
  function buoc(b, co) {
    // Có AI ghi buoc là đối tượng {b1,b2,b3,b4}.
    if (b && typeof b === "object" && !Array.isArray(b)) b = Object.values(b);
    const a0 = arr(b).slice(0, 4);
    const b4 = co || (a0.length === 4 || (a0[a0.length - 1] && typeof a0[a0.length - 1] === "object" && !Array.isArray(a0[a0.length - 1])) ? buocBon(a0[a0.length - 1]) : null);
    const a = a0.map((x, i) => (b4 && i === a0.length - 1 ? B4.filter(([f]) => b4[f]).map(([f, n]) => `**${n}:** ${f === "loiGiang" ? `“${b4[f]}”` : b4[f]}`) : arr(x).map(doan).filter(Boolean)));
    while (a.length && a.length < 4) a.splice(b4 ? a.length - 1 : a.length, 0, []);
    return { buoc: a, b4 };
  }
  function expr(list) {
    return arr(list).map((x) => (typeof x === "string" ? { ma: "", nd: x } : { ma: str(x.ma || x.code), nd: str(x.nd) }));
  }
  function chot(c) {
    if (!c) return null;
    if (typeof c === "string" || Array.isArray(c)) c = { items: c };
    const o = { slide: str(c.slide), phut: str(c.phut), items: arr(c.items).map(str), bang: table(c.bang || (c.dong ? c : null)) };
    return o.items.length || o.bang ? o : null;
  }

  /* Khối trang chiếu: tên khối AI hay viết khác được đổi về tên đúng; khối lạ giữ lại nội dung dạng chữ và báo đỏ. */
  const KHOI_BIET = new Set("text list image gallery timeline mindmap compare flow cycle venn pyramid stats quote map keyterms question conclusion note video chude tenbai muc formula steps chart experiment passage dialogue vocab code cards hinhve dothi luocdo hatvimo bangsolieu loigiai tulieu docvan mach luudo hinhchuthich cochet sodolai chaytungbuoc dieuluat latcat nghe khungnoi dongtac santap tiettau khuongnhac lienket".split(" "));
  const KHOI_TEN = { table: "compare", bang: "compare", bangsosanh: "compare", sosanh: "compare", anh: "image", hinh: "image", picture: "image", photo: "image", hinhanh: "image", bullets: "list", danhsach: "list", paragraph: "text", doanvan: "text", vanban: "text", markdown: "text", sodotuduy: "mindmap", bieudo: "chart", graph: "dothi", plot: "dothi", geometry: "hinhve", quytrinh: "flow", process: "flow", dongthoigian: "timeline", thuatngu: "keyterms", cauhoi: "question", trichdan: "quote", bando: "luocdo", solution: "loigiai", vidu: "loigiai", example: "loigiai", source: "tulieu", thinghiem: "experiment", tuvung: "vocab", hoithoai: "dialogue", the: "cards", mach_dien: "mach", machdien: "mach", flowchart: "luudo", link: "lienket", links: "lienket", congthuc: "formula", ketluan: "conclusion" };
  function khoi(b) {
    if (typeof b === "string") return b.trim() ? { kind: "text", md: b } : null;
    if (!b || typeof b !== "object" || Array.isArray(b)) return null;
    const t = u.slug(b.kind || b.type || "").replace(/-/g, "");
    const kind = KHOI_BIET.has(t) ? t : KHOI_TEN[t];
    if (kind) return Object.assign({}, b, { kind }, kind === "compare" && !b.rows && b.dong ? { rows: b.dong, columns: b.columns || b.cot || [] } : {});
    // Không nhận ra: rút mọi câu chữ trong khối để trang không trắng.
    const chu = [];
    const di = (x, f) => (typeof x === "string" ? !/^(kind|type|la|src|commons|query|url)$/.test(f) && x.trim() && chu.push(x.trim()) : Array.isArray(x) ? x.forEach((y) => di(y, f)) : x && typeof x === "object" && Object.entries(x).forEach(([k2, v]) => di(v, k2)));
    di(b, "");
    return chu.length ? { kind: "text", md: chu.map((x) => "- " + x).join("\n"), la: str(b.kind || b.type || "không tên") } : null;
  }
  const loiGiangOf = (x) => (x == null ? "" : typeof x === "object" && !Array.isArray(x) ? x : doan(x));
  // "trinhChieu" (trang chiếu cho học sinh).
  function trangOf(x) {
    return arr(x && x.trinhChieu)
      .map((pg) => {
        if (!pg || typeof pg !== "object") return null;
        const bl = arr(pg.blocks || pg.khoi).map(khoi).filter(Boolean);
        const o = { tieuDe: str(pg.tieuDe != null ? pg.tieuDe : pg.title), blocks: bl };
        const lg = loiGiangOf(pg.loiGiang != null ? pg.loiGiang : pg.loi);
        if (lg && (typeof lg === "string" || Object.values(lg).some(Boolean))) o.loiGiang = lg;
        if (pg.viec && typeof pg.viec === "object") o.viec = pg.viec;
        if (pg.hien) o.hien = pg.hien;
        if (pg.layout) o.layout = pg.layout;
        const kt = arr(pg.canKiemTra).map(doan).filter(Boolean);
        if (kt.length) o.canKiemTra = kt;
        return o.blocks.length ? o : null;
      })
      .filter(Boolean);
  }
  // "tuongTac": hoạt động trên máy. Tên hay viết khác đổi về đúng; loại lạ ghi vào "la" để báo đỏ, không im lặng bỏ.
  const HD_TEN = { poll: "poll2", vote: "poll2", binhchon: "poll2", thamdo: "poll2", debate: "stance", tranhbien: "stance", quandiem: "stance", matching: "match", ghepnoi: "match", ordering: "order", sequence: "order", sapxep: "order", flashcard: "flash", flashcards: "flash", thelat: "flash", group: "groupwork", nhom: "groupwork", jigsaw: "groupwork", gallerywalk: "expo", exhibition: "expo", trienlam: "expo", daugia: "auction", exitticket: "text", phieuthoat: "text", wordcloud: "text", vietngan: "text", spinner: "wheel", vongquay: "wheel", ochu: "crossword", trochoi: "quiz", game: "quiz", tracnghiem: "quiz", rungchuongvang: "quiz", puzzle: "quiz", gift: "quiz", rcv: "quiz", chonthe: "cards", checklist: "bangkiem", matrix: "matran", plan: "kehoach", scenario: "tinhhuong" };
  const HD_CHO = new Set("cungdo timloi keohinh bangkiem matran kehoach tinhhuong gannhan canbang gonhip".split(" "));
  function hoatDongMay(a) {
    if (!a || typeof a !== "object" || Array.isArray(a)) return null;
    const t0 = str(a.type || a.kind);
    const t = t0 === "poll2" ? t0 : u.slug(t0).replace(/-/g, "");
    let type = L360.types[t] ? t : L360.types[t0] ? t0 : HD_TEN[t];
    let o = a;
    if (!type && ["mcq", "tf", "short", "fill", "sort"].includes(Pack().kieuCau(a)) && (a.q || a.question) && !HD_CHO.has(t)) {
      type = "quiz";
      o = { title: a.title, minutes: a.minutes, questions: [Object.assign({}, a, { type: undefined })] };
    }
    if (!type || type === "slide" || !L360.types[type]) return { la: { type: t0 || "không tên", title: str(a.title || a.question), cho: HD_CHO.has(t) } };
    const s = Object.assign({}, o, { type });
    delete s.kind;
    if (["puzzle", "gift", "rcv"].includes(t)) s.mode = t;
    if (t === "rungchuongvang") s.mode = "rcv";
    if (t === "jigsaw") s.ghep = true;
    ["question", "title", "instructions"].forEach((f) => s[f] != null && (s[f] = doan(s[f])));
    if (arr(s.questions).length) s.questions = tachCau(s.questions).cauHoi;
    if (type === "poll2") {
      s.options = arr(s.options).map((x) => (x && typeof x === "object" ? str(x.text || x.label) : str(x)));
      const da = Pack().dapAn(s);
      if (s.answer != null && s.answer !== "" && da == null) s.loiDap = `không hiểu đáp án “${doan(s.answer)}”`;
      s.answer = da;
    }
    if (type === "order") s.items = arr(s.items).map((x) => (x && typeof x === "object" ? str(x.text || x.label) : str(x))).map((x) => x.replace(/^\s*(?:\(?\d+[.)]|bước\s*\d+\s*[:.–-])\s*/i, ""));
    if (type === "match") s.pairs = arr(s.pairs).map((p) => (Array.isArray(p) ? { left: str(p[0]), right: str(p[1]) } : { left: str(p.left != null ? p.left : p.trai), right: str(p.right != null ? p.right : p.phai) })).filter((p) => p.left && p.right);
    if (type === "wheel") s.items = arr(s.items).map((x) => str(x && typeof x === "object" ? x.text || x.label : x));
    if (type === "video" && !s.source) s.source = s.edu ? { edu: s.edu } : { url: s.url || "" };
    return { s };
  }
  // Tách câu hỏi: câu ghép nối, sắp xếp chuyển thành hoạt động tương ứng; câu còn lại được chuẩn hoá đáp án.
  function tachCau(ds) {
    const cauHoi = [];
    const hdm = [];
    const la = [];
    arr(ds).forEach((q) => {
      if (!q || typeof q !== "object" || Array.isArray(q)) return;
      const kd = Pack().kieuCau(q);
      const t = u.slug(q.type || q.kind || "").replace(/-/g, "");
      const may = kd === "match" || kd === "order" ? Object.assign({}, q, { type: kd, question: q.question || q.q, title: q.title || (kd === "match" ? "Ghép nối" : "Sắp xếp"), minutes: q.minutes || 2 }) : !["mcq", "tf", "short", "fill", "sort"].includes(t) && L360.types[HD_TEN[t] || t] ? Object.assign({}, q, { type: HD_TEN[t] || t }) : null;
      if (may) {
        const r = hoatDongMay(may);
        r && r.s ? hdm.push(r.s) : r && r.la && la.push(r.la);
        return;
      }
      const c = Pack().chuanCau(q);
      if (c) cauHoi.push(c);
    });
    return { cauHoi, hdm, la };
  }
  function phanMay(x) {
    const c = tachCau(x && x.cauHoi);
    const tt = [];
    const la = c.la.concat(arr(x && x.la));
    arr(x && x.tuongTac).forEach((a) => {
      const r = hoatDongMay(a);
      if (r) r.s ? tt.push(r.s) : la.push(r.la);
    });
    return { cauHoi: c.cauHoi, tuongTac: tt.concat(c.hdm), la };
  }
  const so2 = (t) => {
    const mm = str(t).match(/\d+(?:[.,]\d+)?/);
    return mm ? String(Math.round(Number(mm[0].replace(",", ".")))) : "";
  };
  const them = (x) => {
    const o = {};
    const kk = arr(x.khoKhan).map((v) => (v && typeof v === "object" ? { loi: str(v.loi), hoi: str(v.hoi || v.go) } : { loi: str(v), hoi: "" })).filter((v) => v.loi || v.hoi);
    if (kk.length) o.khoKhan = kk;
    if (x.phanHoa && typeof x.phanHoa === "object") o.phanHoa = Object.fromEntries(["yeu", "kha", "gioi"].map((f) => [f, doan(x.phanHoa[f])]).filter((v) => v[1]));
    if (x.sua) o.sua = x.sua;
    return o;
  };
  function nv(x) {
    if (!x || typeof x !== "object") x = { ten: str(x) };
    const b = buoc(x.buoc, x.b4);
    const o = Object.assign({ ma: str(x.ma), ten: str(x.ten), phut: so2(x.phut), slide: str(x.slide), buoc: b.buoc, b4: b.b4, sanPham: x.sanPham, nls: expr(x.nls), ai: expr(x.ai), chot: chot(x.chot), trinhChieu: trangOf(x) }, phanMay(x), them(x));
    return o;
  }
  function hd(x) {
    if (!x || typeof x !== "object") x = { ten: str(x) };
    const b = x.buoc || x.b4 ? buoc(x.buoc, x.b4) : { buoc: null, b4: null };
    return Object.assign(
      {
        ma: str(x.ma),
        ten: str(x.ten),
        phut: so2(x.phut),
        mucTieu: x.mucTieu,
        noiDung: x.noiDung,
        sanPham: x.sanPham,
        slide: str(x.slide),
        buoc: b.buoc,
        b4: b.b4,
        nhiemVu: arr(x.nhiemVu).map(nv),
        muc: arr(x.muc).map((m) => ({ ma: str(m.ma), ten: str(m.ten), mucTieu: m.mucTieu, noiDung: m.noiDung, sanPham: m.sanPham, nhiemVu: arr(m.nhiemVu).map(nv), chot: chot(m.chot), trinhChieu: trangOf(m) })),
        nls: expr(x.nls),
        ai: expr(x.ai),
        chot: chot(x.chot),
        trinhChieu: trangOf(x)
      },
      phanMay(x),
      them(x)
    );
  }

  /* ---------- Năng lực AI theo QĐ 2422: mã lấy trong danh mục của lớp ---------- */
  const NLAI_GOIY = {
    6: [["6.A1.3", "Khi dùng AI ngoài giờ để tìm hiểu thêm, HS đối chiếu kết quả với SGK trước khi tin và dùng."], ["6.A3.2", "HS nêu được một cách dùng AI hỗ trợ học bài này đúng mực, không nhờ AI làm hộ."]],
    7: [["7.A1.MR1", "HS kiểm chứng thông tin do AI cung cấp bằng SGK và nguồn tin cậy trước khi đưa vào sản phẩm."], ["7.B3.1", "HS khai báo trung thực phần có AI hỗ trợ khi làm nhiệm vụ về nhà."]],
    8: [["8.A1.2", "HS nêu được rủi ro khi nhờ AI làm hộ; tự hoàn thành nhiệm vụ bằng hiểu biết của mình."], ["8.A3.3", "HS giải thích được phần nào do mình làm, phần nào có AI hỗ trợ và đã kiểm chứng ra sao."]],
    9: [["9.B2.1", "HS khai báo việc dùng AI trong nhiệm vụ về nhà và chịu trách nhiệm về nội dung đã nộp."], ["9.B2.3", "HS nhận ra dấu hiệu hình ảnh, thông tin giả do AI tạo khi tìm tư liệu cho bài."]],
    10: [["10.A1.2", "HS giải thích được vì sao phải tự kiểm tra kết quả do AI đưa ra khi học bài này."], ["10.C2.3", "HS nêu được một cách dùng AI hỗ trợ học tập phù hợp với nội dung bài."]],
    11: [["11.A1.2", "HS phân tích được lúc nào nên dùng AI để học tốt hơn mà vẫn giữ quyền kiểm soát của mình."], ["11.B2.1", "HS nhận biết rủi ro khi dùng nội dung do AI tạo mà không kiểm chứng, không ghi nguồn."]],
    12: [["12.A1.2", "HS phân biệt phần việc của mình và phần AI hỗ trợ trong từng bước hoàn thành nhiệm vụ."], ["12.B2.1", "HS xác định được mức độ rủi ro khi dùng AI trong bài làm, tránh vi phạm quy định của nhà trường."]]
  };
  const NL_CHU = { A: "NLa", B: "NLb", C: "NLc", D: "NLd" };
  const nlaiCua = (g) => (L360.LoiNhac ? L360.LoiNhac.nlai(g) : []);
  function chuanNlai(k) {
    const g = Number((str(k.lop).match(/\d+/) || [])[0]) || 0;
    const ds = nlaiCua(g);
    if (!ds.length) return;
    const co = Object.fromEntries(ds.map((x) => [x.ma, x]));
    const tim = (t) => (str(t).match(/\b\d{1,2}\.[A-D]\d\.(?:MR)?\d\b/g) || []).find((x) => co[x]);
    const da = new Set();
    const goiY = NLAI_GOIY[g] || [];
    const m = k.mucTieu;
    m.ai = m.ai
      .filter((x) => x.nd || x.code || x.ma)
      .map((x) => {
        let code = tim(x.code) || tim(x.ma) || tim(x.nd);
        let tuChon = false;
        if (!code) {
          const chu = Object.keys(NL_CHU).find((c) => NL_CHU[c] === (str(x.ma).match(/NL[abcd]/) || [])[0]);
          const uu = goiY.map((v) => v[0]).concat(ds.filter((v) => !v.mr).map((v) => v.ma));
          code = uu.find((v) => !da.has(v) && (!chu || v.split(".")[1][0] === chu)) || uu.find((v) => !da.has(v));
          tuChon = true;
        }
        if (!code || da.has(code)) return null;
        da.add(code);
        const ma = NL_CHU[code.split(".")[1][0]];
        return Object.assign({ ma, ten: (AI.find((v) => v.ma === ma) || {}).ten || "", code, nd: x.nd || (goiY.find((v) => v[0] === code) || [])[1] || co[code].nd }, x.tuChon || tuChon ? { tuChon: true } : {});
      })
      .filter(Boolean);
    if (!m.ai.length && goiY.length && k.tiet.length) {
      const [code, nd] = goiY[0];
      const ma = NL_CHU[code.split(".")[1][0]];
      m.ai.push({ ma, ten: (AI.find((v) => v.ma === ma) || {}).ten || "", code, nd, tuChon: true });
    }
    // Biểu hiện ở từng nhiệm vụ: mã phải nằm trong các mã đã khai ở mục tiêu.
    const khai = m.ai.map((x) => x.code);
    const sua = (l) => l.forEach((e) => (e.ma = tim(e.ma) && khai.includes(tim(e.ma)) ? tim(e.ma) : khai.find((c) => NL_CHU[c.split(".")[1][0]] === (str(e.ma).match(/NL[abcd]/) || [])[0]) || khai[0] || ""));
    k.tiet.forEach((t) => t.hoatDong.forEach((h) => (sua(h.ai), h.nhiemVu.forEach((x) => sua(x.ai)), h.muc.forEach((mc) => mc.nhiemVu.forEach((x) => sua(x.ai))))));
  }

  /* ---------- Mô hình trang (dùng chung HTML/Word) ---------- */
  // Chuỗi có thể chứa **đậm** và *nghiêng*; xuống dòng bằng \n.
  // Giáo án theo mẫu của Bộ: không ghi số slide, số phút trong nội dung.
  // Nội dung giữ nguyên mọi con số; chỉ bỏ ghi chú số slide. Số phút chỉ bỏ ở tiêu đề (noMeta).
  const noSlide = (t) => String(t == null ? "" : t).replace(/\s*[[(]\s*(?:slide|slides|trang chiếu)\s*\d+(?:\s*[-–,]\s*\d+)*\s*[\])]/gi, "");
  const noMeta = (t) =>
    noSlide(t)
      .replace(/\s*[[(]\s*\d+(?:\s*[-–]\s*\d+)?\s*phút\s*[\])]/gi, "")
      .replace(/\s*[–-]\s*\d+(?:\s*[-–]\s*\d+)?\s*phút\s*$/i, "");
  function runs(s, base) {
    base = base || {};
    // Công thức $…$ → một đoạn riêng (Word: công thức gốc của Office; xem trước: MathML).
    if (L360.Math && L360.Math.has(String(s == null ? "" : s))) {
      const segs = L360.Math.split(s);
      if (segs.some((x) => x.tex != null)) return segs.flatMap((x) => (x.tex != null ? [Object.assign({}, base, { text: L360.Math.text(x.tex) || " ", tex: x.tex })] : x.s ? runs(x.s, base) : []));
    }
    const out = [];
    noSlide(s)
      .split(/(\*\*[^*]+\*\*|(?<![\p{L}\p{N}*])\*[^*\s](?:[^*]*[^*\s])?\*(?![\p{L}\p{N}*]))/u)
      .forEach((part) => {
        if (!part) return;
        if (/^\*\*[^*]+\*\*$/.test(part)) out.push(Object.assign({}, base, { text: part.slice(2, -2), b: true }));
        else if (/^\*[^*]+\*$/.test(part)) out.push(Object.assign({}, base, { text: part.slice(1, -1), i: true }));
        else out.push(Object.assign({}, base, { text: part }));
      });
    return out;
  }
  const R = (text, o) => Object.assign({ text: noMeta(str(text)) }, o || {});
  const RR = (text, o) => Object.assign({ text: str(text) }, o || {});

  /* ---------- Nội dung khối, câu hỏi, hoạt động đưa vào Word ----------
     Mỗi thứ tách hai phần: "de" (học sinh nhìn thấy: đề, tư liệu, bảng trống, hình) và "dap" (đáp án, lời giải).
     Phần tử: { t:"p"|"li"|"table"|"img" } như mô hình trang. */
  const xoa = (t) => str(t).replace(/\s*\n\s*/g, " ").trim();
  const chuKhoi = (x) => (x == null ? "" : typeof x === "object" ? str(x.text || x.label || x.nd || x.ten || x.title) : str(x));
  // Đoạn có xuống dòng (thơ, lời dụ) thì căn trái, không giãn chữ cho đầy dòng.
  const canLe = (rs, a) => ((a || "both") === "both" && arr(rs).some((r) => /\n/.test(str(r && r.text))) ? "left" : a || "both");
  const pW = (rs, o) => Object.assign({ t: "p", runs: rs, align: "both", after: 40, indent: 284 }, o || {});
  const liW = (rs, o) => Object.assign({ t: "li", runs: rs, cap: 1 }, o || {});
  const bang = (head, rows, o) => Object.assign({ t: "table", style: "blue", nho: true, head: head && head.some((x) => str(x)) ? head.map(chuKhoi) : null, rows: rows.map((r) => arr(r).map(chuKhoi)) }, o || {});
  const nhan = (n, t, o) => pW([RR(n + (t ? ": " : ""), { b: true })].concat(t ? runs(t) : []), o);
  const doc = (n) => (typeof n === "number" ? (Math.abs(n) >= 1000 && Number.isInteger(n) ? n.toLocaleString("vi-VN") : String(n).replace(".", ",")) : str(n));
  const mdW = (t) => str(t).split("\n").filter((x) => x.trim()).map((l) => { const m = l.match(/^\s*[-•*]\s+(.*)$/); return m ? liW(runs(m[1])) : pW(runs(l)); });
  const hoiDap = (b) => {
    const ds = Array.isArray(b.hoi) ? b.hoi.map((h) => (h && typeof h === "object" ? h : { q: h })) : b.hoi || b.dap ? [{ q: b.hoi, dap: Array.isArray(b.dap) ? b.dap.join("; ") : b.dap }] : [];
    const nhieu = ds.length > 1;
    return {
      de: ds.filter((h) => h.q).map((h, i) => nhan(nhieu ? `Câu hỏi ${i + 1}` : "Câu hỏi", h.q)),
      dap: ds.filter((h) => h.dap).map((h) => nhan(nhieu ? `Trả lời câu ${ds.indexOf(h) + 1}` : "Trả lời", h.dap))
    };
  };
  // Hình do ứng dụng vẽ (hinhve, dothi, luocdo…): cùng một bản SVG với màn chiếu.
  const coHinh = (b) => !!(L360.KhoiHinh && L360.KhoiHinh.svg && (!L360.KhoiHinh.co || L360.KhoiHinh.co(b.kind)));
  function hinhW(b, o) {
    if (coHinh(b)) {
      try {
        const svg = L360.KhoiHinh.svg(b, Object.assign({ w: 960, h: 540 }, o || {}));
        if (svg && /<svg/.test(svg)) return [{ t: "img", svg, chu: str(b.title || b.caption) }];
      } catch (e) {}
    }
    const c = L360.blocks ? L360.blocks.plain(b) : "";
    return b.title || b.caption || c ? [pW([RR("Hình", { b: true }), RR(b.title || b.caption ? `: ${b.title || b.caption}` : "", { i: true })])].concat(c && c !== b.title && c !== b.caption && !/^\s*[{[]/.test(c) ? mdW(c) : []) : [];
  }
  // Tính biểu thức số học: + − * / ^ ( ) sqrt, [tên cột]. Không dùng eval.
  function tinhBt(t, cot) {
    const tk = str(t).replace(/−/g, "-").match(/\[[^\]]+\]|\d+(?:[.,]\d+)?|sqrt|[-+*/^()]/g) || [];
    let i = 0;
    const nt = () => {
      const x = tk[i++];
      if (x === "-") return -nt();
      if (x === "+") return nt();
      if (x === "(" || x === "sqrt") {
        if (x === "sqrt") i++;
        const v = tong();
        i++;
        return x === "sqrt" ? Math.sqrt(v) : v;
      }
      return x == null ? NaN : x[0] === "[" ? cot(x.slice(1, -1)) : Number(x.replace(",", "."));
    };
    const mu = () => { const a = nt(); return tk[i] === "^" ? (i++, Math.pow(a, mu())) : a; };
    const tich = () => { let a = mu(); while (tk[i] === "*" || tk[i] === "/") a = tk[i++] === "*" ? a * mu() : a / mu(); return a; };
    function tong() { let a = tich(); while (tk[i] === "+" || tk[i] === "-") a = tk[i++] === "+" ? a + tich() : a - tich(); return a; }
    return tong();
  }
  // Cột tính của bảng số liệu ("tinh": biểu thức theo tên cột trong [ ]).
  function tinhBang(b) {
    const cot = arr(b.cot).map((c) => (c && typeof c === "object" ? c : { ten: str(c) }));
    const ten = cot.map((c) => str(c.ten).trim());
    const so = (v) => (typeof v === "number" ? v : /^\s*[-−+]?\d[\d\s.,]*$/.test(str(v)) ? Number(str(v).replace(/\s/g, "").replace("−", "-").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", ".")) : NaN);
    const dong = arr(b.dong).map((r) => {
      const h = arr(r).slice();
      cot.forEach((c, j) => {
        if (!c.tinh || (h[j] != null && h[j] !== "")) return;
        const v = tinhBt(c.tinh, (n) => { const i = ten.indexOf(n.trim()); return i >= 0 ? so(h[i]) : NaN; });
        if (isFinite(v)) h[j] = Number(v.toFixed(c.le != null ? c.le : 4));
      });
      while (h.length < cot.length) h.push("");
      return h;
    });
    if (b.trungbinh && dong.length > 1) dong.push(cot.map((c, j) => { const v = dong.map((r) => so(r[j])); return j === 0 ? "Trung bình" : v.every((x) => isFinite(x)) ? Number((v.reduce((x, y) => x + y, 0) / v.length).toFixed(c.le != null ? c.le : 3)) : ""; }));
    return { cot, dong };
  }
  const tenCot = (c) => str(c.ten) + (c.donvi ? ` (${c.donvi})` : "");
  const KW = {
    text: (b) => ({ de: mdW(b.md || b.text) }),
    list: (b) => ({ de: arr(b.items).map((x) => liW(runs(chuKhoi(x)))) }),
    image: (b) => ({ de: b.caption || b.alt ? [pW([RR("Hình ảnh: ", { b: true }), RR(b.caption || b.alt, { i: true })])] : [] }),
    gallery: (b) => ({ de: [pW([RR("Hình ảnh: ", { b: true }), RR(arr(b.images).map((x) => x.caption || x.alt).filter(Boolean).join("; "), { i: true })])] }),
    map: (b) => ({ de: b.caption ? [pW([RR("Bản đồ: ", { b: true }), RR(b.caption, { i: true })])] : [] }),
    video: (b) => ({ de: [nhan("Video", b.caption || (L360.Edu && b.edu && (L360.Edu.tap(b.edu) || {}).ten) || b.edu || b.url || "")] }),
    timeline: (b) => ({ de: [bang(["Thời gian", "Sự kiện"], arr(b.items).map((x) => [x.time || x.year || "", str(x.label || x.title) + (x.desc ? ` – ${x.desc}` : "")]), { widths: [2300, 7054] })] }),
    mindmap: (b) => ({ de: [nhan("Sơ đồ", b.center || b.title || "")].concat(arr(b.branches).map((x) => liW([RR(chuKhoi(x), { b: true })].concat(arr(x.items).length ? runs(": " + arr(x.items).map(chuKhoi).join("; ")) : [])))) }),
    compare: (b) => {
      const t = bang(arr(Array.isArray(b.columns) ? b.columns : []), arr(b.rows));
      if (!b.che) return { de: [t] };
      const che = (i, j) => (b.che === true ? j > 0 : arr(b.che).some((c) => c[0] === i && c[1] === j));
      return { de: [Object.assign({}, t, { rows: t.rows.map((r, i) => r.map((c, j) => (che(i, j) ? "……" : c))) })], dap: [t] };
    },
    flow: (b) => ({ de: arr(b.steps).map((x, i) => liW([RR(`${i + 1}. ${chuKhoi(x)}`, { b: true })].concat(x && x.desc ? runs(`: ${x.desc}`) : []))) }),
    cycle: (b) => ({ de: [nhan(b.center || "Vòng tuần hoàn", arr(b.items).map(chuKhoi).join(" → ") + " → …")] }),
    venn: (b) => ({ de: [bang([b.left || "A", b.bothLabel || "Giống nhau", b.right || "B"], [[arr(b.leftItems).map(chuKhoi).join("\n"), arr(b.both).map(chuKhoi).join("\n"), arr(b.rightItems).map(chuKhoi).join("\n")]])] }),
    pyramid: (b) => ({ de: arr(b.items).map((x, i) => liW([RR(`${i + 1}. ${chuKhoi(x)}`, { b: true })].concat(x && x.desc ? runs(`: ${x.desc}`) : []))) }),
    stats: (b) => ({ de: arr(b.items).map((x) => liW([RR(x.value, { b: true })].concat(runs(` – ${x.label || ""}`)))) }),
    quote: (b) => ({ de: [pW(runs(`“${boNgoac(str(b.text))}”`, { i: true }).concat(b.source ? [RR(` (${b.source})`)] : []))] }),
    keyterms: (b) => ({ de: arr(b.items).map((x) => liW([RR(chuKhoi({ text: x.term }), { b: true })].concat(x.def ? runs(`: ${x.def}`) : []))) }),
    question: (b) => ({ de: str(b.text).split("\n").filter((x) => x.trim()).map((x, i) => (i ? pW(runs(x.replace(/^\s*[-•]\s*/, ""))) : nhan("Câu hỏi", x.replace(/^\s*[-•]\s*/, "")))), dap: b.dap ? [nhan("Trả lời", b.dap)] : [] }),
    conclusion: (b) => ({ dap: mdW(b.text) }),
    note: (b) => ({ dap: mdW(b.text) }),
    cards: (b) => ({ de: arr(b.items).map((x) => liW([RR(x.title || chuKhoi(x), { b: true })].concat(x.title && x.text ? runs(`: ${x.text}`) : []))) }),
    formula: (b) => ({ de: arr(b.tex || b.text).map((t) => pW(runs(`$${str(t).replace(/^\$+|\$+$/g, "")}$`), { align: "center", indent: 0 })).concat(arr(b.items).length ? [pW([RR("Trong đó: ", { i: true })].concat(arr(b.items).flatMap((x, i) => runs(`${i ? "; " : ""}${x.k || x.term || ""}: ${x.v || x.def || ""}`))))] : [], b.note ? [pW(runs(b.note, { i: true }))] : []) }),
    steps: (b) => {
      const ds = arr(b.items).map((x, i) => liW(runs(`Bước ${i + 1}: ${chuKhoi(x)}`))).concat(b.kq ? [nhan("Kết quả", b.kq)] : []);
      return b.de ? { de: [nhan(b.title || "Đề bài", b.de)], dap: [nhan("Lời giải" + (b.title ? ` ${b.title.charAt(0).toLowerCase() + b.title.slice(1)}` : ""), "")].concat(ds) } : { de: ds };
    },
    loigiai: (b) => {
      const ten = str(b.title || "Ví dụ");
      const dap = [];
      arr(b.cach).forEach((c, i) => {
        dap.push(nhan(`Lời giải ${ten.charAt(0).toLowerCase() + ten.slice(1)}${arr(b.cach).length > 1 || c.ten ? ` – ${c.ten || "Cách " + (i + 1)}` : ""}`, ""));
        const co = arr(c.buoc).some((x) => x && x.vi);
        dap.push(co ? bang(["Lời giải", "Căn cứ"], arr(c.buoc).map((x) => [x.lam || chuKhoi(x), x.vi || ""]).concat(c.kq ? [[`**Đáp số:** ${c.kq}`, ""]] : []), { widths: [5854, 3500] }) : { t: "li", runs: runs(arr(c.buoc).map((x) => x.lam || chuKhoi(x)).join("; ") + (c.kq ? `. Đáp số: ${c.kq}` : "")), cap: 1 });
      });
      const s = b.saiLam;
      const de = [nhan(ten, b.de)].concat(b.hinh && typeof b.hinh === "object" ? khoiWord(b.hinh).de : []);
      if (s && arr(s.loiGiai).length) {
        de.push(nhan("Lời giải của một bạn (tìm chỗ sai)", ""));
        arr(s.loiGiai).forEach((x, i) => de.push(liW(runs(`(${i + 1}) ${chuKhoi(x)}`))));
        dap.push(nhan("Chỗ sai", `dòng (${(Number(s.dongSai) || 0) + 1}). ${str(s.vi)}`), nhan("Sửa lại", s.sua));
      } else if (s && (s.vi || s.sua || typeof s === "string")) dap.push(nhan("Lỗi hay gặp", typeof s === "string" ? s : [s.vi, s.sua].filter(Boolean).join(" ")));
      return { de, dap };
    },
    chart: (b) => {
      const c = L360.blocks.CHART ? L360.blocks.CHART(b) : null;
      return { de: c && c.labels.length ? [nhan("Biểu đồ", `${c.title}${c.unit ? ` (${c.unit})` : ""}`)].concat([bang([""].concat(c.labels), c.series.map((s) => [s.name || "Giá trị"].concat(s.values.map(doc))))], c.source ? [pW([RR(`Nguồn: ${c.source}`, { i: true })])] : []) : [] };
    },
    bangsolieu: (b) => {
      const { cot, dong } = tinhBang(b);
      const che = typeof b.che === "string" && /^cot:\d+$/.test(b.che) ? [[-1, Number(b.che.slice(4))]] : arr(b.che).filter(Array.isArray);
      const day = bang(cot.map(tenCot), dong.map((r) => r.map(doc)));
      const de = [nhan(b.title || "Bảng số liệu", "")];
      de.push(che.length ? Object.assign({}, day, { rows: day.rows.map((r, i) => r.map((c, j) => (che.some((x) => x[1] === j && (x[0] < 0 || x[0] === i)) ? "……" : c))) }) : day);
      if (b.nguon || b.nam) de.push(pW([RR(`Nguồn: ${[b.nguon, b.nam].filter(Boolean).join(", ")}`, { i: true })]));
      arr(b.yeuCau).forEach((x, i) => de.push(nhan(`Yêu cầu ${i + 1}`, x)));
      return { de, dap: (che.length ? [nhan("Bảng đã điền", ""), day] : []).concat(b.bieudo ? hinhW(Object.assign({}, b, { hienBieuDo: true })).filter((x) => x.t === "img") : [], arr(b.dap).map((x, i) => nhan(arr(b.dap).length > 1 ? `Trả lời ${i + 1}` : "Trả lời", x))) };
    },
    experiment: (b) => ({ de: [nhan(b.title || "Thí nghiệm", "")].concat(arr(b.tools).length ? [nhan("Dụng cụ, vật liệu", arr(b.tools).map(chuKhoi).join("; "))] : [], arr(b.steps).length ? [nhan("Tiến hành", "")].concat(arr(b.steps).map((x, i) => liW(runs(`Bước ${i + 1}: ${chuKhoi(x)}`)))) : [], b.observe ? [nhan("Quan sát, trả lời", b.observe)] : [], b.safety ? [nhan("An toàn", b.safety)] : []) }),
    passage: (b) => ({ de: (b.title ? [nhan(b.title, "")] : []).concat(mdW(b.text), b.source ? [pW([RR(`(${b.source})`, { i: true })], { align: "right" })] : []) }),
    dialogue: (b) => ({ de: arr(b.lines).map((l) => liW([RR(`${chuKhoi(l.who)}: `, { b: true })].concat(runs(l.text)))) }),
    vocab: (b) => ({ de: [bang(["Từ", "Phiên âm", "Nghĩa", "Ví dụ"], arr(b.items).map((x) => [`${x.word || x.term || ""}${x.pos ? ` (${x.pos})` : ""}`, x.ipa || "", x.mean || x.def || "", x.ex || ""]))] }),
    code: (b) => ({ de: [nhan(b.title || `Đoạn mã ${b.lang || ""}`.trim(), "")].concat(str(b.text).split("\n").map((l) => pW([RR(l.replace(/ /g, "\u00A0") || " ", { mono: true })], { align: "left", after: 0 }))), dap: b.out ? [nhan("Kết quả chạy", str(b.out).replace(/\n/g, "; "))] : [] }),
    chaytungbuoc: (b) => ({ de: KW.code(b).de, dap: [nhan("Giá trị biến sau mỗi dòng", ""), bang(["Dòng"].concat(arr(b.bien)), arr(b.vet).map((v) => [v.dong].concat(arr(v.gt))))].concat(b.out ? [nhan("Kết quả", str(b.out).replace(/\n/g, "; "))] : [], arr(b.thu).length ? [nhan("Dữ liệu thử", ""), bang(["Vào", "Ra", "Ghi chú"], arr(b.thu).map((v) => [v.vao, v.ra, v.y || ""]))] : []) }),
    tulieu: (b) => { const h = hoiDap(b); return { de: [pW(runs(`“${boNgoac(str(b.text))}”`, { i: true }).concat(b.nguon || b.source ? [RR(` (${b.nguon || b.source})`)] : []))].concat(arr(b.giaiNghia).length ? [nhan("Giải nghĩa", arr(b.giaiNghia).map((x) => (Array.isArray(x) ? `${x[0]}: ${x[1]}` : chuKhoi(x))).join("; "))] : [], h.de), dap: h.dap }; },
    docvan: (b) => { const h = hoiDap(b); const cot = arr(b.cot).filter((c) => c && typeof c === "object"); const n = Math.max(0, ...cot.map((c) => arr(c.dong).length)); return { de: [pW([RR(b.title || "Ngữ liệu", { b: true }), RR(b.tacgia ? ` – ${b.tacgia}` : "")])].concat(cot.length ? [bang(cot.map((c) => c.ten), Array.from({ length: n }, (_, i) => cot.map((c) => str(arr(c.dong)[i]))))] : arr(b.dong).map((l) => pW(runs(l, { i: true }), { after: 0 })), b.nguon ? [pW([RR(`(${b.nguon})`, { i: true })], { align: "right" })] : [], h.de), dap: arr(b.danhDau).map((x) => liW([RR(`“${x.chu}”`, { b: true })].concat(runs(`: ${x.giai || ""}`)))).concat(h.dap) }; },
    dieuluat: (b) => ({ de: [pW(runs(`“${boNgoac(str(b.trich))}”`, { i: true }).concat([RR(` (${[b.dieu, b.vanBan, b.so, b.nam].filter(Boolean).join(", ")})`)]))] }),
    nghe: (b) => { const h = hoiDap(b); return { de: [nhan("Bài nghe", b.title || "")].concat(h.de), dap: h.dap.concat(arr(b.loi).length ? [nhan("Lời thoại", "")].concat(arr(b.loi).map((l) => liW([RR(`${chuKhoi(l.who)}: `, { b: true })].concat(runs(l.text))))) : []) }; },
    khungnoi: (b) => ({ de: [nhan("Mẫu câu", arr(b.mau).join(" / "))].concat(arr(b.tu).length ? [nhan("Từ gợi ý", arr(b.tu).join(", "))] : []) }),
    cochet: (b) => ({ de: [nhan(b.title || "Các giai đoạn", [b.noi && `nơi diễn ra: ${b.noi}`, arr(b.vao).length && `chất vào: ${arr(b.vao).join(", ")}`, arr(b.ra).length && `chất ra: ${arr(b.ra).join(", ")}`].filter(Boolean).join("; ")), bang(["Giai đoạn", "Diễn biến", "Thay đổi", "Giữ nguyên"], arr(b.giaidoan).map((g) => [g.ten, g.dienbien, g.thaydoi, g.giunguyen]))] }),
    dongtac: (b) => ({ de: [nhan(b.ten || b.title || "Kĩ thuật động tác", "")].concat(arr(b.buoc).length ? [bang(["Nhịp", "Thực hiện"], arr(b.buoc).map((x) => [x.nhip, [x.tt, x.luuy].filter(Boolean).join(". ")]), { widths: [1200, 8154] })] : [], b.luong ? [nhan("Định lượng", [b.luong.lan && `${b.luong.lan} lần`, b.luong.to && `${b.luong.to} tổ`, b.luong.nghi && `nghỉ ${b.luong.nghi} giây giữa các tổ`, b.luong.culi].filter(Boolean).join(", "))] : [], arr(b.sai).length ? [bang(["Lỗi hay mắc", "Cách sửa"], arr(b.sai).map((x) => [x.loi, x.sua]))] : []) }),
    lienket: (b) => ({ de: arr(b.items).map((x) => liW(runs(`${x.ten || ""}${x.url ? ` – ${x.url}` : ""}`))) }),
    chude: () => ({}), tenbai: () => ({}), muc: () => ({})
  };
  function khoiWord(b) {
    if (!b || typeof b !== "object") return { de: [], dap: [] };
    const f = KW[b.kind];
    if (f) {
      try {
        const r = f(b);
        return { de: r.de || [], dap: r.dap || [] };
      } catch (e) {}
    }
    // Khối hình: bản cho học sinh và, khi có phần che, bản đầy đủ.
    const h = hoiDap(b);
    const che = ["sodolai", "hinhchuthich"].includes(b.kind);
    return { de: hinhW(che && Pack().nacKhoi ? Object.assign({}, b, { che: true }) : b).concat(b.nguon ? [pW([RR(`Nguồn: ${b.nguon}`, { i: true })])] : [], h.de), dap: (che ? hinhW(b) : []).concat(h.dap) };
  }
  const CC = "ABCDEFGH";
  function cauWord(q, i, o = {}) {
    const n = o.mot ? "Câu hỏi" : `Câu ${i + 1}`;
    const de = [];
    const dap = [];
    const giai = q.explain ? ` ${o.mot ? "" : "Lời giải: "}${q.explain}` : "";
    if (q.hinh && typeof q.hinh === "object") de.push(...khoiWord(q.hinh).de);
    const k = q.kind || "mcq";
    if (k === "tf") {
      de.push(nhan(`${n} (Đúng/Sai)`, q.q));
      arr(q.statements).forEach((x, j) => de.push(liW(runs(`${"abcdefgh"[j]}) ${x.text}`), { tron: true })));
      dap.push(nhan(n, `${arr(q.statements).map((x, j) => `${"abcdefgh"[j]}) ${x.answer == null ? "?" : x.answer ? "Đúng" : "Sai"}`).join("; ")}.${giai}`));
    } else if (k === "short") {
      de.push(nhan(`${n} (trả lời ngắn)`, q.q));
      dap.push(nhan(n, `${q.answer}${q.donvi && !str(q.answer).includes(q.donvi) ? " " + q.donvi : ""}.${giai}`));
    } else if (k === "fill") {
      const f = L360.fillParse ? L360.fillParse(q.text) : { parts: [q.text], blanks: [] };
      de.push(nhan(`${n} (điền khuyết)`, q.q));
      de.push(pW(runs(f.parts.map((t, j) => t + (j < f.blanks.length ? `(${j + 1}) ………` : "")).join(""))));
      if (arr(q.bank).length) de.push(pW([RR(`Từ cho sẵn: ${u.shuffle(f.blanks.map((x) => x.answer).concat(q.bank), q.text).join(", ")}`, { i: true })]));
      dap.push(nhan(n, `${f.blanks.map((x, j) => `(${j + 1}) ${x.answer}`).join("; ")}.${giai}`));
    } else if (k === "sort") {
      de.push(nhan(`${n} (phân loại)`, `${q.q} Các nhóm: ${arr(q.groups).join("; ")}.`));
      de.push(pW(runs(`Các ý: ${u.shuffle(arr(q.items).map((x) => x.text), str(q.q)).join("; ")}.`)));
      dap.push(nhan(n, arr(q.groups).map((g, j) => `${g}: ${arr(q.items).filter((x) => x.group === j).map((x) => x.text).join(", ")}`).join(" | ") + `.${giai}`));
    } else {
      de.push(nhan(n, q.q));
      const op = arr(q.options);
      const dai = Math.max(0, ...op.map((x) => str(x).length));
      if (dai <= 18 && op.length <= 4) de.push(pW(op.flatMap((x, j) => runs(`${j ? "      " : ""}**${CC[j]}.** ${x}`))));
      else op.forEach((x, j) => de.push(liW(runs(`**${CC[j]}.** ${x}`), { tron: true })));
      if (q.answer != null && op[q.answer] != null) dap.push(nhan(n, `${CC[q.answer]}. ${op[q.answer]}.${giai}`.replace(/\.\.(?=\s|$)/g, ".")));
      else dap.push(nhan(n, q.opinion ? `Câu hỏi ý kiến, không có đáp án đúng – sai.${giai}` : `Chưa rõ đáp án, thầy cô chọn lại.${giai}`));
    }
    return { de, dap };
  }
  const gopWord = (ds) => ({ de: ds.flatMap((x) => x.de), dap: ds.flatMap((x) => x.dap) });
  function hdWord(s) {
    const T = L360.types[s.type] || {};
    const de = [];
    const dap = [];
    const sc = Pack().loi(s.script != null && s.script !== "" ? s.script : s.loi);
    const lay = (n) => (sc.find((x) => x[0] === n) || [])[1] || "";
    const ten = s.type === "quiz" && s.mode && s.mode !== "classic" && L360.quizModeName ? L360.quizModeName(s) : T.label || s.type;
    de.push(pW([RR(`${ten}${s.title && u.slug(s.title) !== u.slug(ten) ? ` “${s.title}”` : ""}`, { b: true })].concat(s.instructions ? runs(`: ${s.instructions}`) : [])));
    if (lay("Lời giảng")) de.push(pW([RR("Cách tổ chức: ", { i: true, b: true })].concat(runs(xoa(lay("Lời giảng"))))));
    if (s.media && typeof s.media === "object") de.push(...khoiWord(Object.assign({ kind: "image" }, s.media)).de);
    const hoi = (n = "Câu hỏi") => s.question && de.push(nhan(n, s.question));
    const dam = (n, t) => t && dap.push(nhan(n, t));
    switch (s.type) {
      case "quiz":
      case "video": {
        if (s.keyClue) de.push(nhan("Câu hỏi từ khoá", s.keyClue));
        const r = gopWord(arr(s.questions).filter((q) => !q.kw).map((q, i) => cauWord(q, i)));
        de.push(...r.de);
        dap.push(...r.dap);
        dam("Từ khoá", s.keyword);
        break;
      }
      case "poll2": {
        const r = cauWord({ kind: "mcq", q: s.question, options: s.options, answer: s.answer, opinion: s.answer == null, explain: s.explain }, 0, { mot: true });
        de.push(...r.de);
        dap.push(...r.dap.map((x) => (s.answer == null ? nhan("Thăm dò", s.explain || "không có đáp án đúng – sai; GV mời HS nói lí do lựa chọn.") : x)));
        break;
      }
      case "text":
        if (s.source) de.push(nhan("Tư liệu", s.source));
        hoi("Yêu cầu");
        dam("Gợi ý trả lời", s.sample);
        break;
      case "cards":
        hoi();
        de.push(nhan("Các thẻ", arr(s.cards).map(chuKhoi).join("; ")));
        dam("Kết luận", s.conclusion);
        break;
      case "stance":
        hoi("Nhận định");
        de.push(nhan("Các lựa chọn", arr(s.options).map(chuKhoi).join(" / ")));
        dam("Kết luận", s.conclusion);
        break;
      case "match":
        hoi("Yêu cầu");
        de.push(bang(["Cột trái", "Cột phải (đã xáo)"], (() => { const r = u.shuffle(arr(s.pairs).map((p) => p.right), str(s.question) + "m"); return arr(s.pairs).map((p, i) => [`${i + 1}. ${p.left}`, `${"abcdefghij"[i]}. ${r[i]}`]); })()));
        dam("Đáp án", arr(s.pairs).map((p) => `${p.left} – ${p.right}`).join("; ") + (s.explain ? `. ${s.explain}` : ""));
        break;
      case "order":
        hoi("Yêu cầu");
        de.push(nhan("Các mục", u.shuffle(arr(s.items).map(chuKhoi), str(s.question) + "o").join("; ")));
        dam("Thứ tự đúng", arr(s.items).map((x, i) => `${i + 1}) ${chuKhoi(x)}`).join("; ") + (s.explain ? `. ${s.explain}` : ""));
        break;
      case "groupwork": {
        if (s.task) de.push(nhan("Nhiệm vụ của nhóm", s.task));
        if (arr(s.roles).length) de.push(nhan("Phân vai", arr(s.roles).map(chuKhoi).join(", ")));
        arr(s.resources).forEach((r) => r && de.push(nhan(`${r.title || "Tư liệu"}${arr(r.for).length ? ` (nhóm ${arr(r.for).join(", ")})` : ""}`, r.body || r.text)));
        const f = arr(s.fields).map((x, i) => (typeof x === "string" ? { key: CC[i], label: x } : x));
        const gy = arr(s.goiY);
        de.push(bang(["Mục", "Nội dung hồ sơ", "Kết quả của nhóm"], f.map((x) => [x.key, x.label, ""]), { widths: [800, 4277, 4277] }));
        f.forEach((x, i) => dam(`Mục ${x.key || CC[i]}`, x.goiY || (gy[i] && (gy[i].goiY || gy[i]))));
        break;
      }
      case "expo":
        de.push(nhan("Tiêu chí nhận xét", arr(s.criteria).map(chuKhoi).join("; ") || "đúng, đủ; có dẫn chứng; trình bày rõ"));
        break;
      case "auction":
        hoi("Yêu cầu");
        de.push(bang(["Lô", "Giới thiệu"], arr(s.items).map((x) => [x.title || chuKhoi(x), x.text || ""]), { widths: [3000, 6354] }));
        if (arr(s.items).some((x) => x && x.nd)) dam("Nội dung nhóm nghiên cứu", arr(s.items).map((x) => `${x.title}: ${x.nd || ""}`).join("; "));
        break;
      case "crossword":
        de.push(nhan("Gợi ý từ khoá", s.keyClue));
        arr(s.rows).forEach((r, i) => de.push(liW(runs(`Hàng ${i + 1}: ${r.clue}`))));
        dam("Đáp án", arr(s.rows).map((r, i) => `${i + 1}) ${r.answer}`).join("; ") + `; từ khoá: ${s.keyword || ""}`);
        break;
      case "flash":
        hoi("Yêu cầu");
        de.push(bang(["Mặt trước", "Mặt sau"], arr(s.pairs).map((p) => [p.left, p.right])));
        break;
      case "wheel":
        hoi("Yêu cầu");
        de.push(nhan("Các ô", arr(s.items).map(chuKhoi).join("; ")));
        break;
      case "kwl":
        hoi("Chủ đề");
        break;
      case "explore":
        de.push(nhan("Nhiệm vụ khám phá", s.mission));
        dam("Kết luận", s.explain);
        break;
      case "web":
        if (s.url) de.push(nhan("Địa chỉ", s.url));
        break;
      default: {
        // Hoạt động mới: in câu hỏi, các danh sách chữ và phần kết luận.
        hoi();
        if (s.ke) de.push(nhan("Tình huống", s.ke));
        const DS = { dong: "Các bước", tieuChi: "Tiêu chí", viec: "Các việc", trucX: "Trục ngang", trucY: "Trục dọc" };
        Object.keys(DS).forEach((f) => arr(s[f]).length && de.push(nhan(DS[f], arr(s[f]).map((x, i) => (f === "dong" ? `(${i + 1}) ` : "") + chuKhoi(x)).join("; "))));
        arr(s.o).forEach((x) => de.push(nhan(x.nhan || "Mục", (x.mau || "") + " ………")));
        if (s.hinh) { const r = khoiWord(s.hinh); de.push(...r.de); dap.push(...r.dap); }
        if (s.mau && s.mau.kind) de.push(...khoiWord(s.mau).de);
        arr(s.chon).forEach((c, i) => (de.push(liW(runs(`Cách ${i + 1}: ${c.viec}`))), dam(`Hệ quả cách ${i + 1}`, [c.heQua, c.nhanXet].filter(Boolean).join(" "))));
        if (s.sai != null && s.sua) dam("Bước sai", `(${Number(s.sai) + 1}). Sửa: ${s.sua}`);
        if (arr(s.heso).length) dam("Hệ số", arr(s.heso).map((v) => arr(v).join(", ")).join(" | "));
        dam("Kết luận", s.conclusion || s.explain);
      }
    }
    dam("Câu hỏi khi công bố", lay("Câu hỏi gợi mở"));
    dam("Câu chốt", lay("Chốt kiến thức"));
    return { de, dap };
  }
  // Toàn bộ phần trình chiếu của một nhiệm vụ, đúng thứ tự dạy.
  function phanDay(x) {
    const truoc = arr(x.tuongTac).filter((s) => s.dat === "truoc");
    const sau = arr(x.tuongTac).filter((s) => s.dat !== "truoc");
    const de = [];
    const dap = [];
    const vao = (r) => (de.push(...r.de), dap.push(...r.dap));
    truoc.forEach((s) => vao(hdWord(s)));
    arr(x.trinhChieu).forEach((pg) => {
      const r = gopWord(arr(pg.blocks).map(khoiWord));
      if (pg.tieuDe && (r.de.length || r.dap.length)) de.push(pW([RR(pg.tieuDe, { b: true, i: true })], { before: 40, align: "left", keep: true }));
      vao(r);
    });
    const n = arr(x.cauHoi).length;
    arr(x.cauHoi).forEach((q, i) => vao(cauWord(q, i, { mot: n === 1 })));
    sau.forEach((s) => vao(hdWord(s)));
    return { de, dap };
  }

  // o.gon: chỉ giáo án (không in nội dung trình chiếu, đề, đáp án).
  function build(raw, o = {}) {
    const k = normalize(raw);
    const M = [];
    const P = (rs, op) => M.push(Object.assign({ t: "p", runs: rs, align: "both", after: 60 }, op || {}));
    const H1 = (t) => P([R(t, { b: true })], { align: "left", before: 160, after: 80, keep: true });
    const H2 = (t) => P([R(t, { b: true })], { align: "left", before: 80, after: 60, keep: true });
    // Mỗi dòng (\n) trong một ý thành một gạch đầu dòng riêng (tránh dãn chữ khi căn đều).
    const LI = (rs, op) => {
      let cur = [];
      const flush = () => {
        if (cur.length && cur.some((r) => r.text.trim())) M.push(Object.assign({ t: "li", runs: cur }, op || {}));
        cur = [];
      };
      rs.forEach((r) =>
        String(r.text)
          .split("\n")
          .forEach((part, i) => {
            if (i) flush();
            const t = i || !cur.length ? part.replace(/^\s*[-•]\s+/, "") : part;
            if (t) cur.push(Object.assign({}, r, { text: t }));
          })
      );
      flush();
    };
    const hc = (l) => (/[?!:…]$/.test(l) ? l : l + ":"); // nhãn là câu hỏi thì không thêm dấu hai chấm
    const LBL = (label, text) => (text ? [R(hc(label) + " ", { b: true })].concat(runs(text)) : [R(label, { b: true })]);
    const field = (label, v) => {
      if (v == null || v === "" || (Array.isArray(v) && !v.length)) return;
      if (Array.isArray(v) || /\n/.test(doan(v))) {
        P([R(hc(label), { b: true })], { after: 40, keep: true });
        (Array.isArray(v) ? v.map(doan) : doan(v).split("\n")).filter(Boolean).forEach((x) => LI(runs(x)));
      } else P([R(hc(label) + " ", { b: true })].concat(runs(doan(v))));
    };
    const exprs = (list, kind) =>
      list.forEach((e) => {
        const col = kind === "nls" ? C.nls : C.ai;
        const lab = kind === "nls" ? "Biểu hiện năng lực số" : "Biểu hiện năng lực AI";
        P([R(`${lab}${e.ma ? ` (${e.ma})` : ""}: `, { b: true, color: col })].concat(runs(e.nd, { color: col })), { indent: 284 });
      });
    const chotBlock = (c) => {
      if (!c) return;
      P([R("Chốt kiến thức – ghi bài:", { b: true })], { before: 80, keep: true });
      c.items.forEach((x) => LI(runs(x)));
      if (c.bang) {
        const cols = c.bang.dong.reduce((m, r) => Math.max(m, r.length), c.bang.cot.length || 0) || 2;
        M.push({ t: "table", style: "gold", title: c.bang.tieuDe, head: c.bang.cot.length ? c.bang.cot : null, rows: c.bang.dong, widths: cols === 2 ? [2300, 7054] : rongCot(cols, c.bang.cot, c.bang.dong) });
      }
    };
    const day = (ds) => ds.forEach((e) => M.push(e.t === "table" && !e.widths ? Object.assign({}, e, { widths: rongCot(Math.max(1, (e.head || []).length, ...e.rows.map((r) => r.length)), e.head, e.rows) }) : e));
    // Bốn bước của một nhiệm vụ: đề và tư liệu trình chiếu nằm sau Bước 1; đáp án, lời giải nằm trong Bước 4.
    const steps = (x) => {
      const b = x.buoc;
      const d = o.gon ? { de: [], dap: [] } : phanDay(x);
      const H = (i) => P([R(BUOC[i], { b: true })], { align: "left", before: 80, after: 40, keep: true });
      const line = (i) => arr(b && b[i]).forEach((t) => LI(runs(t)));
      if (arr(b && b[0]).length || d.de.length) {
        H(0);
        line(0);
        if (d.de.length) {
          P([R(phaCua(x) === "luyen-tap" ? "Đề bài, nội dung trình chiếu:" : "Nội dung trình chiếu:", { b: true, color: C.head })], { align: "left", before: 60, after: 40, keep: true, indent: 284 });
          day(d.de);
        }
      }
      if (arr(b && b[1]).length || x.khoKhan || x.phanHoa) {
        H(1);
        line(1);
        arr(x.khoKhan).forEach((v) => LI([RR("HS hay mắc: ", { b: true })].concat(runs(v.loi), v.hoi ? runs(` GV hỏi gỡ: ${v.hoi}`) : [])));
        if (x.phanHoa) [["yeu", "HS cần hỗ trợ"], ["kha", "HS khá"], ["gioi", "HS giỏi"]].forEach(([f, n]) => x.phanHoa[f] && LI([RR(n + ": ", { b: true })].concat(runs(x.phanHoa[f]))));
      }
      if (arr(b && b[2]).length) {
        H(2);
        line(2);
      }
      if (arr(b && b[3]).length || d.dap.length) {
        H(3);
        const b4 = x.b4;
        if (b4) {
          if (b4.duKien) P([RR("Dự kiến: ", { b: true })].concat(runs(xoa(b4.duKien))));
          if (b4.chot) {
            const ds = b4.chot.split("\n").filter((t) => t.trim());
            if (ds.length === 1) P([RR("GV chốt kiến thức: ", { b: true })].concat(runs(ds[0])));
            else {
              P([RR("GV chốt kiến thức:", { b: true })], { after: 40, keep: true });
              ds.forEach((t) => (/^\s*[-•]\s+/.test(t) ? LI(runs(t)) : P(runs(t))));
            }
          }
          if (b4.loiGiang) P([RR("Lời giảng của GV: ", { b: true })].concat(runs(`“${xoa(b4.loiGiang)}”`, { i: true })));
        } else line(3);
        if (!(b4 && b4.loiGiang) && !o.gon) {
          const lg = arr(x.trinhChieu).map((pg) => (Pack().loi(pg.loiGiang).find((v) => v[0] === "Lời giảng") || [])[1]).filter(Boolean);
          if (lg.length) P([RR("Lời giảng của GV: ", { b: true })].concat(runs(`“${boNgoac(xoa(lg.join(" ")))}”`, { i: true })));
        }
        if (d.dap.length) {
          P([R("Đáp án, lời giải:", { b: true, color: C.head })], { align: "left", before: 60, after: 40, keep: true, indent: 284 });
          day(d.dap);
        }
        if (b4 && b4.chuyenY) P([RR("Chuyển ý: ", { b: true })].concat(runs(xoa(b4.chuyenY))));
      }
    };
    const nvBlock = (x) => {
      P([R(x.ten, { b: true })], { align: "left", before: 100, keep: true });
      if (x.sanPham) field("Sản phẩm dự kiến", x.sanPham);
      steps(x);
      exprs(x.nls, "nls");
      exprs(x.ai, "ai");
      chotBlock(x.chot);
    };

    M.push({ t: "hdr", truong: k.truong, to: k.to, gv: k.giaoVien });
    P([R("")], { after: 0 });
    P([R("TÊN BÀI DẠY: " + k.tenBai.replace(/^\s*TÊN BÀI DẠY\s*:\s*/i, ""), { b: true, size: 28 })], { align: "center", after: 80 });
    P([R("Môn học/Hoạt động giáo dục: "), R(k.mon, { b: true }), R("; lớp: "), R(k.lop, { b: true })], { align: "center", after: 40 });
    if (k.thoiGian) P([R("Thời gian thực hiện: "), R(k.thoiGian, { b: true })], { align: "center", after: 120 });

    const m = k.mucTieu;
    H1("I. MỤC TIÊU");
    H2("1. Về kiến thức");
    m.kienThuc.forEach((x) => LI(runs(x)));
    H2("2. Về năng lực");
    H2("a) Năng lực chung");
    m.nangLucChung.forEach((x) => LI(LBL(x.ten, x.nd)));
    H2("b) " + (m.dacThu.ten || "Năng lực đặc thù"));
    m.dacThu.items.forEach((x) => LI(LBL(x.ten, x.nd)));
    H2(`c) Năng lực số (Thông tư 02/2025/TT-BGDĐT${m.nls.muc ? " – mức " + m.nls.muc : ""})`);
    m.nls.items.forEach((x) => LI([R(x.ma || "[mã]", { b: true, color: C.nls }), R(x.ten ? ` – ${x.ten}: ` : ": ")].concat(runs(x.nd))));
    if (m.ai.length) {
      H2("d) Năng lực trí tuệ nhân tạo (Quyết định 2422/QĐ-BGDĐT)");
      m.ai.forEach((x) => LI([R(`${x.ma}${x.ten ? " – " + x.ten : ""}${x.code ? ` (${x.code})` : ""}`, { b: true, color: C.ai }), R(": ")].concat(runs(x.nd))));
    }
    H2("3. Về phẩm chất");
    m.phamChat.forEach((x) => LI(LBL(x.ten, x.nd)));

    const t = k.thietBi;
    H1("II. THIẾT BỊ DẠY HỌC VÀ HỌC LIỆU");
    H2("1. Giáo viên");
    t.giaoVien.forEach((x) => LI(runs(x)));
    if (t.hocLieuSo.length) {
      P([R("Học liệu số sử dụng trong bài:", { b: true })], { before: 60, keep: true });
      M.push({ t: "table", style: "blue", head: ["Học liệu", "Thời lượng", "Sử dụng"], rows: t.hocLieuSo.map((x) => [x.ten, x.thoiLuong, x.suDung]), widths: [5000, 1600, 2754] });
    }
    if (t.moRong.length) {
      P([R("Mở rộng không gian học tập (liên kết gắn trong bài giảng):", { b: true })], { before: 60, keep: true });
      M.push({ t: "table", style: "blue", head: ["Trang web", "Địa chỉ"], rows: t.moRong.map((x) => [x.ten, x.url]), widths: [4200, 5154] });
    }
    H2("2. Học sinh");
    t.hocSinh.forEach((x) => LI(runs(x)));

    H1("III. TIẾN TRÌNH DẠY HỌC");
    k.tiet.forEach((ti) => {
      M.push({ t: "p", runs: [R(ti.ten.toLocaleUpperCase("vi"), { b: true, color: C.head })], align: "center", before: 240, after: 120, keep: true, border: C.head });
      if (ti.noiBai) P([RR("Nối bài: ", { b: true })].concat(runs(ti.noiBai)));
      ti.hoatDong.forEach((h) => {
        M.push({ t: "p", runs: [R(h.ten, { b: true, color: C.head })], align: "left", before: 200, after: 80, keep: true, shade: C.headBg });
        field("a) Mục tiêu", h.mucTieu);
        // Mục nào có đủ mục tiêu, nội dung, sản phẩm riêng thì in ở từng mục như giáo án mẫu.
        const rieng = h.muc.length && h.muc.some((mc) => mc.mucTieu || mc.noiDung || mc.sanPham);
        field("b) Nội dung", h.noiDung);
        field("c) Sản phẩm", h.sanPham);
        if (!h.muc.length || !rieng) P([R("d) Tổ chức thực hiện:", { b: true })], { keep: true });
        if (!h.muc.length && !h.nhiemVu.length) steps(h);
        h.nhiemVu.forEach(nvBlock);
        h.muc.forEach((mc) => {
          P([R(mc.ten, { b: true, color: C.head })], { align: "left", before: 140, after: 60, keep: true });
          if (rieng) {
            field("a) Mục tiêu", mc.mucTieu);
            field("b) Nội dung", mc.noiDung);
            field("c) Sản phẩm", mc.sanPham);
            P([R("d) Tổ chức thực hiện:", { b: true })], { keep: true });
          }
          mc.nhiemVu.forEach(nvBlock);
          chotBlock(mc.chot);
        });
        exprs(h.nls, "nls");
        exprs(h.ai, "ai");
        chotBlock(h.chot);
      });
      const vn = ti.veNha || {};
      if (vn.tasks.length || vn.prepare) {
        M.push({ t: "p", runs: [R("HƯỚNG DẪN HỌC SINH TỰ HỌC Ở NHÀ", { b: true, color: C.head })], align: "left", before: 200, after: 80, keep: true, shade: C.headBg });
        if (vn.tasks.length) {
          P([R("Nhiệm vụ về nhà:", { b: true })], { keep: true, after: 40 });
          vn.tasks.forEach((x) => LI(runs(x)));
        }
        if (vn.prepare) P([R("Chuẩn bị cho tiết sau: ", { b: true })].concat(runs(vn.prepare)), { before: 40 });
      }
    });

    if (k.phuLuc.length) {
      H1("IV. PHỤ LỤC");
      k.phuLuc.forEach((p) => {
        P([R(p.ten, { b: true })], { before: 120, keep: true });
        if (p.moTa) P(runs(p.moTa, { i: true }));
        p.items.forEach((x) => LI(runs(x)));
        [p.bang, p.dapAn].forEach((b, j) => {
          if (!b) return;
          if (j === 1) P([R("Đáp án / gợi ý:", { b: true, i: true })], { before: 60, keep: true });
          const cols = b.dong.reduce((mx, r) => Math.max(mx, r.length), b.cot.length || 0) || 1;
          if (b.tieuDe) P([R(b.tieuDe, { b: true })], { align: "center", keep: true });
          M.push({ t: "table", style: "blue", head: b.cot.length ? b.cot : null, rows: b.dong, widths: rongCot(cols, b.cot, b.dong) });
        });
      });
    }
    // Phần kí xác nhận không đứng một mình ở trang cuối: giữ hai đoạn trước đó đi cùng.
    M.slice(-3).forEach((e) => (e.t === "p" || e.t === "li") && (e.keep = true));
    M.push({ t: "sign", to: k.toTruong, gv: k.giaoVien, noi: (L360.cfg && L360.cfg.diaDanh) || "" });
    return { k, model: M };
  }
  const W = 9354;
  const even = (n) => {
    const w = Math.floor(W / n);
    return Array.from({ length: n }, (_, i) => (i === n - 1 ? W - w * (n - 1) : w));
  };
  // Bề rộng cột theo lượng chữ: cột số thứ tự hẹp, cột nội dung rộng; cột để trống cho học sinh viết được giữ rộng.
  function rongCot(n, head, rows) {
    if (n < 2) return [W];
    const nd = Array.from({ length: n }, (_, j) => {
      const o = arr(rows).map((r) => str(r[j]).replace(/\$[^$]*\$/g, "xxxxxxxx"));
      const dai = o.map((t) => t.length);
      const tb = dai.length ? dai.reduce((a, b) => a + b, 0) / dai.length : 0;
      const rong = dai.length > 0 && dai.every((x) => !x || x < 4) && !/^(stt|câu|lần|mục|dòng|lô|nhịp)$/i.test(str(head && head[j]).trim()) && dai.every((x) => !x);
      const tu = Math.max(...[str(head && head[j])].concat(o).flatMap((t) => t.split(/\s+/)).map((w) => w.length), 1);
      return { can: rong ? 70 : Math.min(160, Math.max(tb, Math.max(0, ...dai) * 0.6, str(head && head[j]).length * 0.8)), min: Math.min(3200, tu * 125 + 260) };
    });
    const he = nd.map((x) => Math.sqrt(Math.max(4, x.can)));
    const tong = he.reduce((a, b) => a + b, 0);
    let w = he.map((h, i) => Math.max(nd[i].min, Math.round((W * h) / tong)));
    const du = w.reduce((a, b) => a + b, 0) - W;
    if (du > 0) {
      const co = w.map((x, i) => Math.max(0, x - nd[i].min));
      const s = co.reduce((a, b) => a + b, 0);
      if (s < du) return even(n);
      w = w.map((x, i) => Math.round(x - (du * co[i]) / s));
    }
    w[n - 1] += W - w.reduce((a, b) => a + b, 0);
    return w;
  }

  /* ---------- Xem trước HTML ---------- */
  const esc = u.esc;
  const runHtml = (r) => {
    let s = r.tex != null && L360.Math ? L360.Math.mathml(r.tex) : esc(r.text).replace(/\n/g, "<br>");
    const st = [];
    if (r.color) st.push(`color:#${r.color}`);
    if (r.size) st.push(`font-size:${r.size / 2}pt`);
    if (r.mono) st.push("font-family:Consolas,'Courier New',monospace;font-size:11pt");
    if (st.length) s = `<span style="${st.join(";")}">${s}</span>`;
    if (r.i) s = `<i>${s}</i>`;
    if (r.b) s = `<b>${s}</b>`;
    return s;
  };
  function cellHtml(c, tag) {
    return `<${tag}>${runs(c).map(runHtml).join("")}</${tag}>`;
  }
  function html(raw, o) {
    const { model } = build(raw, o);
    let out = "";
    let ul = false;
    const close = () => {
      if (ul) out += "</ul>";
      ul = false;
    };
    model.forEach((e) => {
      if (e.t !== "li") close();
      if (e.t === "hdr")
        out += `<table class="kh-hdr"><tr><td><b>Trường: ${esc(e.truong)}</b><br><b>Tổ: ${esc(e.to)}</b></td><td>Họ và tên giáo viên:<br><b>${esc(e.gv)}</b></td></tr></table>`;
      else if (e.t === "p") {
        const st = [`text-align:${canLe(e.runs, e.align) === "both" ? "justify" : canLe(e.runs, e.align)}`];
        if (e.before) st.push(`margin-top:${e.before / 20}pt`);
        if (e.after != null) st.push(`margin-bottom:${e.after / 20}pt`);
        if (e.indent) st.push(`padding-left:${e.indent / 20}pt`);
        if (e.shade) st.push(`background:#${e.shade};padding:3pt 5pt`);
        if (e.border) st.push(`border-top:1px solid #${e.border};border-bottom:1px solid #${e.border};padding:3pt 0`);
        out += `<p style="${st.join(";")}">${e.runs.map(runHtml).join("") || "&nbsp;"}</p>`;
      } else if (e.t === "sign") {
        out += `<table class="kh-sign"><tr><td><b>XÁC NHẬN CỦA TỔ CHUYÊN MÔN</b><br><i>Ngày …… tháng …… năm 20……</i><br>Tổ trưởng<div class="kh-sp"></div><b>${esc(e.to || "")}</b></td><td><b>NGƯỜI SOẠN</b><br><i>${esc(e.noi ? e.noi + ", " : "")}ngày …… tháng …… năm 20……</i><br>(Ký và ghi rõ họ tên)<div class="kh-sp"></div><b>${esc(e.gv || "")}</b></td></tr></table>`;
      } else if (e.t === "li") {
        if (!ul) out += `<ul class="kh-ul">`;
        ul = true;
        out += `<li${e.cap ? ` class="kh-l2${e.tron ? " tron" : ""}"` : ""}>${e.runs.map(runHtml).join("")}</li>`;
      } else if (e.t === "table") {
        const n = e.widths.length;
        out += `<table class="kh-tbl ${e.style}${e.nho ? " nho" : ""}"><colgroup>${e.widths.map((w) => `<col style="width:${((w * 100) / W).toFixed(1)}%">`).join("")}</colgroup>${e.title ? `<tr><th colspan="${n}" class="ttl">${esc(e.title)}</th></tr>` : ""}${
          e.head ? `<tr>${e.head.map((h) => cellHtml(h, "th")).join("")}</tr>` : ""
        }${e.rows.map((r) => `<tr>${Array.from({ length: n }, (_, i) => cellHtml(r[i] || "", e.style === "gold" && i === 0 && n > 1 ? "th" : "td")).join("")}</tr>`).join("")}</table>`;
      } else if (e.t === "img") out += `<figure class="kh-hinh">${e.svg}${e.chu ? `<figcaption>${esc(e.chu)}</figcaption>` : ""}</figure>`;
    });
    close();
    return `<div class="kh-page">${out}<div class="kh-foot"><span>${FOOTER_CODE}</span><span>Trang …/…</span></div></div>`;
  }

  /* ---------- Xuất Word (.docx) ---------- */
  // Hình vẽ (SVG) → ảnh nét cao để chèn Word.
  function svgAnh(svg, rong = 1500) {
    return new Promise((ok, loi) => {
      const vb = (svg.match(/viewBox\s*=\s*["']\s*([-\d.]+)[\s,]+([-\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/) || []).slice(1).map(Number);
      const w0 = vb[2] || Number((svg.match(/<svg[^>]*\bwidth=["']([\d.]+)/) || [])[1]) || 960;
      const h0 = vb[3] || Number((svg.match(/<svg[^>]*\bheight=["']([\d.]+)/) || [])[1]) || 540;
      let x = /xmlns=/.test(svg.slice(0, 400)) ? svg : svg.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
      x = x.replace(/<svg([^>]*)>/, (m, a) => `<svg${a.replace(/\s(?:width|height)=["'][^"']*["']/g, "")} width="${rong}" height="${Math.round((rong * h0) / w0)}">`);
      const im = new Image();
      im.onload = () => {
        const c = document.createElement("canvas");
        c.width = rong;
        c.height = Math.round((rong * h0) / w0);
        const g = c.getContext("2d");
        g.fillStyle = "#fff";
        g.fillRect(0, 0, c.width, c.height);
        g.drawImage(im, 0, 0, c.width, c.height);
        c.toBlob((b) => (b ? b.arrayBuffer().then((data) => ok({ data, tl: h0 / w0 })) : loi(new Error("Không vẽ được hình"))), "image/png");
      };
      im.onerror = () => loi(new Error("Không đọc được hình"));
      im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(x);
    });
  }
  async function docxBlob(raw, o) {
    await u.loadScript("js/vendor/docx.umd.js");
    const D = window.docx;
    const { k, model } = build(raw, o);
    for (const e of model) if (e.t === "img") e.anh = await svgAnh(e.svg).catch(() => null);
    const maths = [];
    const run = (r, base) =>
      new D.TextRun({
        text: r.text,
        bold: !!(r.b || (base && base.b)),
        italics: !!r.i,
        color: r.color || undefined,
        font: r.mono ? "Consolas" : undefined,
        size: r.size || (r.mono ? 22 : 0) || (base && base.size) || undefined
      });
    const runsOf = (rs, base) => {
      const out = [];
      rs.forEach((r) =>
        (r.tex != null && L360.Math ? `\uE010${maths.push(r.tex) - 1}\uE011` : String(r.text))
          .split("\n")
          .forEach((line, i) => {
            if (i) out.push(new D.TextRun({ text: "", break: 1 }));
            out.push(run(Object.assign({}, r, { text: line }), base));
          })
      );
      return out;
    };
    const AL = { center: D.AlignmentType.CENTER, left: D.AlignmentType.LEFT, both: D.AlignmentType.JUSTIFIED, right: D.AlignmentType.RIGHT };
    const line = (color, size = 4) => ({ style: D.BorderStyle.SINGLE, size, color });
    const none = { style: D.BorderStyle.NONE, size: 0, color: "FFFFFF" };
    const para = (rs, o = {}) =>
      new D.Paragraph({
        children: runsOf(rs, o.base),
        alignment: AL[canLe(rs, o.align)],
        spacing: { before: o.before || 0, after: o.after != null ? o.after : 60, line: 276, lineRule: D.LineRuleType ? D.LineRuleType.AUTO : "auto" },
        keepNext: !!o.keep,
        indent: o.indent ? { left: o.indent } : undefined,
        shading: o.shade ? { type: D.ShadingType.CLEAR, color: "auto", fill: o.shade } : undefined,
        border: o.border ? { top: Object.assign(line(o.border, 6), { space: 4 }), bottom: Object.assign(line(o.border, 6), { space: 4 }) } : undefined,
        numbering: o.li ? { reference: "dash", level: o.tron ? 2 : o.cap ? 1 : 0 } : undefined
      });
    const cell = (text, w, o = {}) =>
      new D.TableCell({
        width: { size: w, type: D.WidthType.DXA },
        columnSpan: o.span,
        shading: o.fill ? { type: D.ShadingType.CLEAR, color: "auto", fill: o.fill } : undefined,
        margins: { top: 50, bottom: 50, left: 90, right: 90 },
        verticalAlign: D.VerticalAlign.CENTER,
        children: String(text || "")
          .split("\n")
          .map((ln) => para(runs(ln), { align: o.align || "left", after: 20, keep: o.keep, base: o.b || o.size ? { b: !!o.b, size: o.size } : null }))
      });
    const children = [];
    model.forEach((e) => {
      if (e.t === "hdr") {
        children.push(
          new D.Table({
            width: { size: W, type: D.WidthType.DXA },
            columnWidths: [5554, 3800],
            borders: { top: none, bottom: none, left: none, right: none, insideHorizontal: none, insideVertical: none },
            rows: [
              new D.TableRow({
                children: [
                  new D.TableCell({
                    width: { size: 5554, type: D.WidthType.DXA },
                    borders: { top: none, bottom: none, left: none, right: none },
                    children: [para([R("Trường: " + e.truong, { b: true })], { align: "center", after: 20 }), para([R("Tổ: " + e.to, { b: true })], { align: "center", after: 0 })]
                  }),
                  new D.TableCell({
                    width: { size: 3800, type: D.WidthType.DXA },
                    borders: { top: none, bottom: none, left: none, right: none },
                    children: [para([R("Họ và tên giáo viên:")], { align: "center", after: 20 }), para([R(e.gv, { b: true })], { align: "center", after: 0 })]
                  })
                ]
              })
            ]
          })
        );
      } else if (e.t === "p") children.push(para(e.runs, e));
      else if (e.t === "sign") {
        const col = (lines) =>
          new D.TableCell({
            width: { size: W / 2, type: D.WidthType.DXA },
            borders: { top: none, bottom: none, left: none, right: none },
            children: lines.map(([t, o]) => para([R(t, o || {})], { align: "center", after: 20 }))
          });
        children.push(para([R("")], { after: 120 }));
        children.push(
          new D.Table({
            width: { size: W, type: D.WidthType.DXA },
            columnWidths: [W / 2, W / 2],
            borders: { top: none, bottom: none, left: none, right: none, insideHorizontal: none, insideVertical: none },
            rows: [
              new D.TableRow({
                cantSplit: true,
                children: [
                  col([["XÁC NHẬN CỦA TỔ CHUYÊN MÔN", { b: true }], ["Ngày …… tháng …… năm 20……", { i: true }], ["Tổ trưởng"], [""], [""], [""], [e.to || "", { b: true }]]),
                  col([["NGƯỜI SOẠN", { b: true }], [`${e.noi ? e.noi + ", " : ""}ngày …… tháng …… năm 20……`, { i: true }], ["(Ký và ghi rõ họ tên)"], [""], [""], [""], [e.gv || "", { b: true }]])
                ]
              })
            ]
          })
        );
      } else if (e.t === "li") children.push(para(e.runs, { li: true, cap: e.cap, tron: e.tron, keep: e.keep, after: e.cap ? 30 : 60 }));
      else if (e.t === "img") {
        if (!e.anh) return;
        const w = Math.min(430, Math.round(330 / Math.max(0.45, e.anh.tl)));
        children.push(new D.Paragraph({ alignment: D.AlignmentType.CENTER, keepNext: !!e.chu, spacing: { before: 60, after: e.chu ? 20 : 80 }, children: [new D.ImageRun({ type: "png", data: e.anh.data, transformation: { width: w, height: Math.round(w * e.anh.tl) }, altText: { title: e.chu || "Hình", description: e.chu || "Hình trong giáo án", name: e.chu || "Hinh" } })] }));
        if (e.chu) children.push(para([R(e.chu, { i: true })], { align: "center", after: 80 }));
      }
      else if (e.t === "table") {
        const gold = e.style === "gold";
        const bc = gold ? C.sumLine : C.tblLine;
        const n = e.widths.length;
        const rows = [];
        const co = e.nho ? 24 : undefined;
        // Bảng ngắn nằm trọn một trang, không bị cắt ngang.
        const ngan = e.rows.length <= 8 && e.rows.reduce((a, r) => a + arr(r).join(" ").length, 0) < 1100;
        if (e.title)
          rows.push(new D.TableRow({ tableHeader: true, children: [cell(e.title, W, { span: n, fill: gold ? C.sumHead : C.tblHead, b: true, align: "center", keep: true })] }));
        if (e.head) rows.push(new D.TableRow({ tableHeader: true, children: e.head.map((h, i) => cell(h, e.widths[i], { fill: gold ? C.sumHead : C.tblHead, b: true, align: "center", size: co, keep: true })) }));
        e.rows.forEach((r, ri) =>
          rows.push(
            new D.TableRow({
              cantSplit: true,
              children: e.widths.map((w, i) => cell(r[i] || "", w, Object.assign({ keep: ngan && ri < e.rows.length - 1 }, gold && i === 0 && n > 1 ? { fill: C.sumCol, b: true } : { size: co })))
            })
          )
        );
        children.push(
          new D.Table({
            width: { size: W, type: D.WidthType.DXA },
            columnWidths: e.widths,
            borders: { top: line(bc), bottom: line(bc), left: line(bc), right: line(bc), insideHorizontal: line(bc), insideVertical: line(bc) },
            rows
          })
        );
        children.push(para([R("")], { after: 40 }));
      }
    });
    const doc = new D.Document({
      creator: k.giaoVien || "Lesson 360° Studio",
      title: "KHBD – " + k.tenBai,
      description: "Kế hoạch bài dạy tạo bằng Lesson 360° Studio",
      styles: { default: { document: { run: { font: "Times New Roman", size: 26 } } } },
      numbering: {
        config: [
          {
            reference: "dash",
            levels: [
              { level: 0, format: D.LevelFormat.BULLET, text: "–", alignment: D.AlignmentType.LEFT, style: { paragraph: { indent: { left: 360, hanging: 240 } } } },
              { level: 1, format: D.LevelFormat.BULLET, text: "+", alignment: D.AlignmentType.LEFT, style: { paragraph: { indent: { left: 644, hanging: 240 } } } },
              { level: 2, format: D.LevelFormat.BULLET, text: "", suffix: D.LevelSuffix ? D.LevelSuffix.NOTHING : "nothing", alignment: D.AlignmentType.LEFT, style: { paragraph: { indent: { left: 568, hanging: 0 } } } }
            ]
          }
        ]
      },
      sections: [
        {
          properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, right: 1134, bottom: 1134, left: 1418, header: 708, footer: 567 } } },
          footers: {
            default: new D.Footer({
              children: [
                new D.Paragraph({
                  border: { top: Object.assign(line("808080", 6), { space: 4 }) },
                  tabStops: [{ type: D.TabStopType.RIGHT, position: W }],
                  children: [
                    new D.TextRun({ text: FOOTER_CODE, size: 20 }),
                    new D.TextRun({ children: ["\tTrang ", D.PageNumber.CURRENT, "/", D.PageNumber.TOTAL_PAGES], size: 20 })
                  ]
                })
              ]
            })
          },
          children
        }
      ]
    });
    return tidyDocx(await D.Packer.toBlob(doc), maths);
  }
  // Làm sạch gói .docx: bỏ mục thư mục trong zip, nối bảng phông (fontTable) vào quan hệ tài liệu
  // để Word, Google Docs và Edoc mở không cảnh báo.
  async function tidyDocx(blob, maths) {
    try {
      await u.loadScript("js/vendor/jszip.min.js");
      const zip = await window.JSZip.loadAsync(blob);
      Object.keys(zip.files).forEach((n) => zip.files[n].dir && delete zip.files[n]);
      const rp = "word/_rels/document.xml.rels";
      if (zip.file("word/fontTable.xml") && zip.file(rp)) {
        let rels = await zip.file(rp).async("string");
        if (!/fontTable\.xml/.test(rels)) {
          rels = rels.replace("</Relationships>", '<Relationship Id="rIdL360Font" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/fontTable" Target="fontTable.xml"/></Relationships>');
          zip.file(rp, rels);
        }
      }
      if (maths && maths.length) {
        const dp = "word/document.xml";
        let x = await zip.file(dp).async("string");
        x = x.replace(/<w:r>(?:(?!<\/w:r>)[\s\S])*?\uE010(\d+)\uE011(?:(?!<\/w:r>)[\s\S])*?<\/w:r>/g, (m, i) => `<m:oMath>${L360.Math.omml(maths[Number(i)])}</m:oMath>`);
        if (!/xmlns:m=/.test(x)) x = x.replace(/<w:document /, '<w:document xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math" ');
        zip.file(dp, x);
      }
      return await zip.generateAsync({ type: "blob", mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", compression: "DEFLATE" });
    } catch (e) {
      return blob;
    }
  }
  /* ---------- Tên tệp Edoc theo quy định của trường ----------
     Cấp học_Khối_Tổ-Môn_KHBD_Tuần-Tiết_Tên bài theo SGK_Tên giáo viên_v#  (không dấu, không khoảng trắng)
     Ví dụ: THPT_K12_XaHoi-TuchonLichsu_KHBD_T1-Tiet1-15_LichsutinnguongvatongiaoVietNam_NguyenHuuHieu_v1 */
  const MON_MA = { "lich-su": "LISU", "dia-li": "DILI", "ngu-van": "NVAN", gdcd: "GDCD", gdktpl: "KTPL", gddp: "GDDP" };
  const MON_CD = { "lich-su": "TuchonLichsu", "dia-li": "TuchonDiali", "ngu-van": "TuchonNguvan", gdktpl: "TuchonKTPL" };
  const plainVi = (t) =>
    String(t || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D");
  const squash = (t) => plainVi(t).replace(/[^A-Za-z0-9]+/g, "");
  const nums = (t) => String(t || "").split(/[^\d]+/).filter(Boolean).map(Number);
  function edocName(o) {
    const lop = Number(o.lop) || 0;
    const cap = lop && lop <= 9 ? "THCS" : "THPT";
    // Mã tổ theo môn (môn ngoài khối xã hội không mang mã tổ Khoa học xã hội).
    const TO = { toan: "TuNhien", khtn: "TuNhien", "vat-li": "TuNhien", "hoa-hoc": "TuNhien", "sinh-hoc": "TuNhien", "tin-hoc": "TuNhien", "cong-nghe": "TuNhien", "tieng-anh": "NgoaiNgu" };
    const to = squash(o.to || TO[o.mon] || (L360.cfg && L360.cfg.toMa) || "XaHoi");
    const mon = o.cd ? MON_CD[o.mon] || "Tuchon" + squash(o.monTen || "") : MON_MA[o.mon] || squash(o.monTen || o.mon || "").toUpperCase().slice(0, 6);
    const tu = nums(o.tuan);
    const ti = nums(o.tiet);
    const tiet = ti.length ? `Tiet${Math.min(...ti)}${ti.length > 1 && Math.max(...ti) !== Math.min(...ti) ? "-" + Math.max(...ti) : ""}` : "Tiet";
    let tb = String(o.tenBai || "").replace(/^(Bài|Chuyên đề|Chủ đề|CĐ)\s*[\d.]+\s*[.:–-]*\s*/i, "");
    const bai = squash(tb);
    return [cap, `K${lop || ""}`, `${to}-${mon}`, "KHBD", `${tu.length ? "T" + tu[0] : "T"}-${tiet}`, bai, squash(o.gv), `v${Number(o.v) || 1}`].join("_");
  }
  // Bản PDF: mở bản xem in của giáo án (đúng mẫu, có bảng ký xác nhận) để "Lưu thành PDF".
  function pdf(raw, name, o) {
    const k = normalize(raw);
    const base = location.href.replace(/[^/]*$/, "");
    const w = window.open("", "_blank");
    if (!w) throw new Error("Trình duyệt chặn cửa sổ mới – cho phép cửa sổ bật lên rồi thử lại.");
    w.document.write(`<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>${u.esc(name || "KHBD")}</title><link rel="stylesheet" href="${base}assets/css/l360.css">
      <style>@page{size:A4;margin:2cm 2cm 2cm 2.5cm}body{background:#fff;margin:0}.kh-page{box-shadow:none;margin:0 auto;max-width:none;padding:0}.no-print{position:fixed;top:12px;right:12px}@media print{.no-print{display:none}}</style></head>
      <body><div class="no-print"><button class="btn primary" onclick="print()">In / Lưu PDF</button></div>${html(k, o)}<script>setTimeout(()=>print(),600)<\/script></body></html>`);
    w.document.close();
  }
  async function download(raw, name, o) {
    const blob = await docxBlob(raw, o);
    const k = normalize(raw);
    const fn = name ? (/\.docx$/i.test(name) ? name : name + ".docx") : `KHBD - ${((t) => (t.length <= 80 ? t : t.slice(0, 80).replace(/\s+\S*$/, "").replace(/[\s.,;:–-]+$/, "")))((k.tenBai || "bai-day").replace(/[\\/:*?"<>|]+/g, " "))}.docx`;
    u.downloadBlob(fn, blob);
  }

  /* ---------- Khung giáo án tự động từ các tiết học (không cần AI) ---------- */
  // Mô tả ngắn một bước để đưa vào giáo án / PPT.
  function describe(s) {
    const B = L360.blocks;
    const T = L360.types[s.type] || {};
    const out = { task: s.instructions || "", lines: [], questions: [], notes: [], label: T.label || s.type };
    if (s.ghiBai) out.notes.push(s.ghiBai);
    switch (s.type) {
      case "slide":
        (s.pages || []).forEach((pg) => {
          if (pg.title) out.lines.push(`**${pg.title}**`);
          (pg.blocks || []).forEach((b) => {
            if (b.kind === "note") out.notes.push(b.text || "");
            else if (b.kind === "image" || b.kind === "gallery") return;
            else if (b.kind === "conclusion") out.lines.push(`Kết luận: ${b.text || ""}`);
            else {
              const t = B ? B.plain(b) : "";
              if (t) out.lines.push(t.replace(/\n- /g, "; ").replace(/^- /, "").replace(/\n/g, "; "));
            }
          });
        });
        break;
      case "quiz":
      case "video":
        if (s.type === "quiz" && s.mode && s.mode !== "classic") {
          out.label = L360.quizModeName ? L360.quizModeName(s) : out.label;
          if (s.mode === "puzzle") out.lines.push(`Trò chơi Mảnh ghép bí ẩn: ${(s.questions || []).filter((q) => !q.kw).length} mảnh ghép che bức tranh, mỗi câu trả lời đúng mở một mảnh; cuối cùng đoán bức tranh${s.keyword ? ` (đáp án: ${s.keyword})` : ""}.`);
          if (s.mode === "gift") out.lines.push(`Trò chơi Hộp quà bí mật: ${(s.questions || []).length} hộp quà, lớp chọn hộp, mỗi hộp là một câu hỏi.`);
          if (s.mode === "rcv") out.lines.push("Trò chơi Rung chuông vàng: HS trả lời từng câu trong thời gian quy định, trả lời sai thì dừng cuộc chơi; HS trụ vững đến câu cuối là người thắng.");
        }
        (s.questions || []).forEach((q) => !q.kw && out.questions.push(q));
        break;
      case "flash":
        out.lines.push(`Thẻ ghi nhớ lật (${(s.pairs || []).length} thẻ): ` + (s.pairs || []).map((p) => `${p.left} – ${p.right}`).join("; "));
        break;
      case "wheel":
        out.lines.push(`Vòng quay may mắn: ${(s.items || []).join("; ")}`);
        break;
      case "stance":
        out.lines.push(`Bày tỏ quan điểm về nhận định: "${s.question || ""}" – các góc: ${(s.options || []).join(" / ")}; HS nêu lí do, tranh luận.`);
        if (s.conclusion) out.lines.push(`Kết luận: ${s.conclusion}`);
        break;
      case "kwl":
        out.lines.push(s.stage === "l" ? `Bảng KWL (cuối giờ): HS ghi điều đã học được (L) về "${s.question || ""}", đối chiếu với K, W đầu giờ.` : `Bảng KWL (đầu giờ): HS ghi điều đã biết (K) và muốn biết (W) về "${s.question || ""}".`);
        break;
      case "poll2":
        out.questions.push({ kind: "mcq", q: s.question, options: s.options || [], answer: s.answer, explain: s.explain });
        if (s.card && !s.ghiBai) out.notes.push(s.card);
        break;
      case "crossword":
        out.lines.push(`Ô chữ ${(s.rows || []).length} hàng ngang, từ khoá ${String(s.keyword || "").length} chữ cái: ${s.keyClue || ""}`);
        (s.rows || []).forEach((r, i) => out.lines.push(`Hàng ${i + 1}: ${r.clue} → ${r.answer}`));
        out.lines.push(`Từ khoá: ${s.keyword}`);
        break;
      case "cards":
        out.lines.push(`${s.question} – thẻ: ${(s.cards || []).join("; ")}`);
        if (s.conclusion) out.lines.push(`Kết luận: ${s.conclusion}`);
        break;
      case "match":
        out.lines.push(s.question || "");
        (s.pairs || []).forEach((p) => out.lines.push(`${p.left} – ${p.right}`));
        break;
      case "order":
        out.lines.push(s.question || "");
        out.lines.push("Thứ tự đúng: " + (s.items || []).map((x, i) => `${i + 1}) ${typeof x === "string" ? x : x.text}`).join("; "));
        break;
      case "text":
        out.lines.push(s.question || "");
        break;
      case "groupwork":
        out.lines.push(s.task || "");
        out.lines.push("Hồ sơ nhóm: " + (s.fields || []).map((f) => `${f.key}. ${f.label}`).join("; "));
        break;
      case "expo":
        out.lines.push("Các nhóm trưng bày hồ sơ, nhận xét chéo theo tiêu chí.");
        break;
      case "auction":
        out.lines.push(`${s.question || ""} – các mục: ${(s.items || []).map((x) => x.title).join("; ")}`);
        break;
      case "explore":
        out.lines.push(s.mission || "");
        break;
    }
    return out;
  }
  const letter = (i) => "ABCDEFGH"[i] || String(i + 1);
  function qLine(q, i) {
    if (q.kind === "tf") return `Câu ${i + 1} (Đúng/Sai): ${q.q} ` + (q.statements || []).map((x, j) => { const v = Pack().dungSai(x); return `${"abcdefgh"[j]}) ${String(x.text || "").replace(/^\s*[a-h]\s*[).]\s*/i, "")} [${v == null ? "?" : v ? "Đ" : "S"}]`; }).join("; ");
    if (q.kind === "short") return `Câu ${i + 1} (trả lời ngắn): ${q.q} → ${q.answer}`;
    if (q.kind === "fill") {
      const f = L360.fillParse ? L360.fillParse(q.text) : { parts: [q.text], blanks: [] };
      return `Câu ${i + 1} (điền khuyết): ${q.q} „${f.parts.map((t, j) => t + (j < f.blanks.length ? `(${j + 1})……` : "")).join("")}" → ${f.blanks.map((b, j) => `(${j + 1}) ${b.answer}`).join("; ")}`;
    }
    if (q.kind === "sort") return `Câu ${i + 1} (kéo thả phân loại): ${q.q} ` + (q.groups || []).map((g, gi) => `${g}: ${(q.items || []).filter((x) => Number(x.group) === gi).map((x) => x.text).join(", ")}`).join(" | ");
    const da = Pack().dapAn(q);
    return `Câu ${i + 1}: ${q.q} ` + (q.options || []).map((o, j) => `${letter(j)}. ${o}`).join("; ") + (da == null ? (q.opinion || q.answer == null ? "" : " → chưa rõ đáp án") : ` → ${letter(da)}`);
  }
  // Ghép nhiều tiết (gói) của cùng một bài thành một giáo án.
  /* Năng lực số (TT 02/2025/TT-BGDĐT), năng lực AI (QĐ 2422/QĐ-BGDĐT) và thiết bị – suy ra từ hoạt động thật của tiết học.
     Mỗi bước có thể ghi sẵn "nls"/"ai" (trợ lý AI soạn); nếu không, gán theo loại hoạt động. */
  const NLS_BY_TYPE = {
    quiz: ["2.1", "HS dùng laptop/iPad vào phòng học số bằng mã phòng, trả lời câu hỏi trực tuyến và đối chiếu phản hồi tức thì."],
    poll2: ["2.1", "HS bình chọn trực tuyến, quan sát kết quả cả lớp trên màn chiếu để điều chỉnh nhận thức."],
    video: ["1.2", "HS xem video tư liệu, trả lời câu hỏi gắn với từng mốc thời gian, đánh giá độ tin cậy của thông tin trong video."],
    cards: ["2.1", "HS chọn thẻ thông tin trên thiết bị và gửi lựa chọn kèm lí do."],
    text: ["2.2", "HS gửi câu trả lời/ý kiến lên bảng chung của lớp; chia sẻ có trách nhiệm, đúng quy tắc ứng xử trên mạng."],
    crossword: ["2.1", "HS giải ô chữ trực tuyến, gửi đáp án và nhận phản hồi."],
    match: ["2.1", "HS ghép nối thông tin trên thiết bị và nhận phản hồi đúng/sai."],
    order: ["2.1", "HS sắp xếp sự kiện/quy trình trên thiết bị và nhận phản hồi."],
    fill: ["2.1", "HS kéo thả/điền từ khoá vào chỗ trống trên thiết bị và nhận phản hồi."],
    sort: ["2.1", "HS kéo thả phân loại thông tin vào các nhóm trên thiết bị."],
    groupwork: ["2.4", "Nhóm phân công vai trò, cùng hoàn thành và nộp sản phẩm số trên Lesson 360° Studio."],
    expo: ["2.4", "HS xem sản phẩm số của nhóm bạn trên thiết bị, nhận xét và bình chọn theo tiêu chí."],
    auction: ["2.4", "Nhóm thảo luận, thống nhất lựa chọn và gửi kèm lập luận trên thiết bị."],
    explore: ["1.1", "HS tìm kiếm, chọn lọc thông tin, hình ảnh di sản/tư liệu số theo nhiệm vụ và ghi nguồn."],
    web: ["2.1", "HS tham gia trò chơi học tập trên nền tảng web mở theo đường dẫn/mã QR của GV."],
    flash: ["2.1", "HS lật thẻ ghi nhớ trên thiết bị, tự đánh giá mức độ ghi nhớ và gửi kết quả."],
    wheel: ["2.1", "HS quan sát vòng quay trực tuyến trên màn chiếu, thực hiện nhiệm vụ của ô được chọn."],
    stance: ["2.2", "HS chọn quan điểm và gửi lí do lên bảng chung của lớp; tranh luận có văn hoá, tôn trọng ý kiến khác."],
    kwl: ["2.2", "HS ghi điều đã biết, muốn biết, đã học được lên bảng KWL trực tuyến của lớp."]
  };
  function derive(packs, lv) {
    const byStep = {};
    const nls = {};
    const ai = {};
    const hocLieu = [];
    const moRong = [];
    const hsThem = [];
    let phieu = 0;
    let device = false;
    const addN = (ma, nd, sid) => {
      const k = ma.split(".").slice(0, 2).join(".");
      const code = /[A-Z]{2}\d/.test(ma) ? ma : `${k}.${lv}`;
      if (!nls[k]) nls[k] = { ma: code, ten: nlsName(k), nd };
      if (sid) (byStep[sid] = byStep[sid] || { nls: [], ai: [] }).nls.push(`${code}: ${nd}`);
    };
    const addA = (ma, nd, sid) => {
      const k = String(ma).slice(0, 3);
      if (!ai[k]) ai[k] = { ma: k, ten: (AI.find((x) => x.ma === k) || {}).ten || "", code: ma, nd };
      if (sid) (byStep[sid] = byStep[sid] || { nls: [], ai: [] }).ai.push(`${ma}: ${nd}`);
    };
    packs.forEach((p) =>
      p.steps.forEach((s) => {
        const T = L360.types[s.type] || {};
        if (!T.noSubmit || s.type === "web") device = true;
        const given = arr(s.nls);
        if (given.length) given.forEach((x) => addN(String(x.ma || x).trim(), x.nd || "", s.id));
        else if (NLS_BY_TYPE[s.type]) addN(NLS_BY_TYPE[s.type][0], NLS_BY_TYPE[s.type][1], s.id);
        arr(s.ai).forEach((x) => addA(String(x.ma || x).trim(), x.nd || "", s.id));
        if (s.type === "groupwork" || s.type === "text") phieu++;
        (s.pages || []).forEach((pg) =>
          (pg.blocks || []).forEach((b) => {
            if ((b.kind === "image" || b.kind === "map") && b.caption) hocLieu.push(`Hình ảnh: ${String(b.caption).slice(0, 80)}.`);
            if (b.kind === "gallery") arr(b.images).forEach((im) => im.caption && hocLieu.push(`Hình ảnh: ${String(im.caption).slice(0, 80)}.`));
            if (b.kind === "video") hocLieu.push(`Video: ${String(b.caption || b.url || b.edu || "").slice(0, 100)}.`);
          })
        );
        if (s.type === "video" && s.source) hocLieu.push(`Video: ${String(s.title || "").slice(0, 80)}${s.source.url ? " – " + s.source.url : s.source.edu ? " (EduHistory Studio)" : ""}.`);
        if (s.type === "web" && s.url) moRong.push(`Trò chơi ${String(s.template || s.tool || "")}: ${s.url}`);
        if (s.type === "web") hsThem.push("Tài khoản/đường dẫn trò chơi học tập trên web (GV cung cấp mã QR).");
      })
    );
    // Quy tắc sử dụng thiết bị trong chế độ tự học: an toàn số và đạo đức AI.
    if (device) {
      addN("2.5", "Tuân thủ quy tắc sử dụng thiết bị trong giờ học: làm bài trong chế độ toàn màn hình, không sao chép, không chuyển sang công cụ khác.");
      addN("4.3", "Sử dụng thiết bị đúng thời lượng, đúng mục đích học tập; giữ khoảng cách và tư thế phù hợp khi học trên laptop/iPad.");
    }
    if (!Object.keys(ai).length) {
      addA("NLb", "Tự hoàn thành nhiệm vụ bằng hiểu biết của bản thân, không dùng công cụ AI làm hộ; khi dùng AI ngoài giờ học phải kiểm chứng với SGK và ghi rõ nguồn.");
      addA("NLa", "Nhận thức AI là công cụ hỗ trợ con người; người học tự suy nghĩ, tự chịu trách nhiệm với sản phẩm học tập của mình.");
    }
    const uniq = (a) => a.filter((x, i) => a.indexOf(x) === i);
    return { byStep, nls: Object.values(nls), ai: Object.values(ai), hocLieu: uniq(hocLieu).slice(0, 12), moRong: uniq(moRong), hsThem: uniq(hsThem), phieu };
  }

  function fromPacks(packs, o = {}) {
    packs = arr(packs)
      .map((p) => L360.Pack.normalize(p))
      .sort((a, b) => a.tiet.so - b.tiet.so);
    const p0 = packs[0] || {};
    const b = p0.bai || {};
    const grade = Number(p0.grade) || 10;
    const lv = NLS_LEVEL(grade);
    const plan = L360.Pptx ? L360.Pptx.plan(packs) : null;
    const sl = (id) => (plan && plan.range[id] ? (plan.range[id][0] === plan.range[id][1] ? `Slide ${plan.range[id][0]}` : `Slide ${plan.range[id][0]}–${plan.range[id][1]}`) : "");
    const tong = Math.max(packs.length, (p0.tiet && p0.tiet.tong) || 1);
    const dac = DAC_THU[p0.subjectId] || { ten: "Năng lực đặc thù", items: [] };
    // Phụ lục 1 chỉ cung cấp tên bài, số tiết, thứ tự tiết (và tuần). Năng lực số, năng lực AI, thiết bị lấy từ chính giáo án.
    const pps = packs.map((p) => p.ppct).filter(Boolean);
    const pp0 = pps[0] || null;
    const comp = derive(packs, lv);
    let hdNo = 0;
    const tiet = packs.map((p, ti) => {
      const groups = [];
      p.steps.forEach((s) => {
        let g = groups[groups.length - 1];
        if (!g || g.phase !== s.phase) groups.push((g = { phase: s.phase, steps: [] }));
        g.steps.push(s);
      });
      const hw = L360.Pack.homework(p);
      return {
        ten: `TIẾT ${p.tiet.so} (TIẾT ${p.ppct && p.ppct.so ? p.ppct.so : "[…]"} THEO PPCT)`,
        veNha: { tasks: hw.tasks, prepare: hw.prepare },
        hoatDong: groups.map((g) => {
          hdNo++;
          const mins = g.steps.reduce((m, s) => m + (s.minutes || 0), 0);
          const ids = g.steps.map((s) => s.id);
          const first = plan && plan.range[ids[0]];
          const last = plan && plan.range[ids[ids.length - 1]];
          const nvs = g.steps.map((s, i) => {
            const d = describe(s);
            const dev = !L360.types[s.type] || !L360.types[s.type].noSubmit;
            const qs = d.questions.map(qLine);
            return {
              ten: `Nhiệm vụ ${i + 1}. ${s.title}`,
              phut: String(s.minutes || ""),
              slide: sl(s.id),
              buoc: [
                [s.script ? `GV dẫn dắt: ${s.script}` : "GV giới thiệu nhiệm vụ."].concat(d.task ? [`Nhiệm vụ của HS: ${d.task}`] : []).concat(dev ? ["GV mở hoạt động trên Lesson 360° Studio, HS vào phòng học bằng mã phòng/QR trên laptop hoặc iPad."] : []),
                dev ? [`HS làm việc ${s.type === "groupwork" ? "theo nhóm" : "cá nhân"} trên thiết bị (${d.label.toLowerCase()}); GV quan sát tiến độ trên bảng điều khiển, hỗ trợ HS gặp khó khăn.`] : ["HS quan sát nội dung trên màn chiếu, theo dõi trên thiết bị và ghi chép."],
                (dev ? ["Màn chiếu hiển thị kết quả của cả lớp; GV mời HS giải thích lựa chọn, các bạn nhận xét, bổ sung."] : ["GV đặt câu hỏi gợi mở; HS trả lời, nhận xét, bổ sung."]).concat(qs),
                ["GV nhận xét, chốt kiến thức."].concat(d.lines.slice(0, 8)).concat(d.notes.length ? [`HS ghi vào vở: ${d.notes.join(" ")}`] : [])
              ],
              nls: (comp.byStep[s.id] || {}).nls || [],
              ai: (comp.byStep[s.id] || {}).ai || []
            };
          });
          return {
            ten: `HOẠT ĐỘNG ${hdNo}. ${HD_NAME[g.phase]}`,
            phut: String(mins || ""),
            mucTieu: g.phase === "hinh-thanh" ? (p.objectives.length ? p.objectives : ["[…]"]) : "[…]",
            noiDung: g.steps.map((s) => s.title).join("; "),
            sanPham: "[…]",
            slide: first ? `Slide ${first[0]}–${(last || first)[1]}` : "",
            nhiemVu: nvs
          };
        })
      };
    });
    const phieuHT = worksheets(packs);
    return normalize({
      tenBai: `${b.so ? (/^(CĐ|Chủ đề)/i.test(b.so) ? b.so : "BÀI " + b.so) + ". " : ""}${String(b.ten || p0.title || "").toUpperCase()}`,
      mon: (L360.Curr && L360.Curr.subjectName(p0.subjectId, grade)) || p0.subject || "",
      lop: String(grade),
      thoiGian: pp0
        ? `${pp0.tong} tiết (Tiết ${pp0.cacTiet.join(", ")} theo PPCT – Tuần ${(pp0.tuanBai || []).join(", ") || "[…]"})`
        : `${tong} tiết (Tiết […] theo PPCT – Tuần […])`,
      mucTieu: {
        kienThuc: packs.flatMap((p) => p.objectives).filter((v, i, a) => v && a.indexOf(v) === i),
        nangLucChung: CHUNG.map((t) => ({ ten: t, nd: "[…]" })),
        dacThu: { ten: dac.ten, items: dac.items.map((t) => ({ ten: t, nd: "[…]" })) },
        nls: { muc: LEVEL_NAME[lv], items: comp.nls },
        ai: comp.ai,
        phamChat: ["Chăm chỉ", "Trách nhiệm"].map((t) => ({ ten: t, nd: "[…]" }))
      },
      thietBi: {
        giaoVien: ["Máy tính, máy chiếu/TV; phòng học Lesson 360° Studio.", "Bài giảng PowerPoint (bản xuất từ Lesson 360° Studio, dùng được khi không có mạng)."]
          .concat(L360.Curr && b.key && L360.Curr.lesson(b.key) ? [L360.Curr.lesson(b.key).bookTitle + (L360.Curr.lesson(b.key).trang ? `, trang ${L360.Curr.lesson(b.key).trang}.` : ".")] : ["SGK, tư liệu tham khảo."])
          .concat(phieuHT.length ? [`Phiếu học tập (${phieuHT.length} phiếu: trước giờ, trong giờ, sau giờ học – xem Phụ lục).`] : []),
        hocLieuSo: comp.hocLieu,
        moRong: comp.moRong,
        hocSinh: ["SGK, vở ghi; laptop hoặc iPad có kết nối Internet (không dùng điện thoại)."].concat(comp.hsThem)
      },
      tiet,
      phuLuc: phieuHT
    });
  }
  // Phiếu học tập cho Phụ lục giáo án: trước giờ (chuẩn bị bài), trong giờ (nhiệm vụ nhóm, câu hỏi viết), sau giờ (về nhà).
  function worksheets(packs) {
    const out = [];
    let no = 0;
    const ten = (when, t) => `Phiếu học tập số ${++no} (${when}) – ${t}`;
    const p0 = packs[0];
    if (p0 && p0.objectives.length) {
      const l = L360.Curr && p0.bai.key ? L360.Curr.lesson(p0.bai.key) : null;
      out.push({
        ten: ten("trước giờ học", "Chuẩn bị bài"),
        moTa: `Học sinh đọc trước SGK${l && l.trang ? " trang " + l.trang : ""}, trả lời vào phiếu và mang đến lớp.`,
        bang: { cot: ["Nhiệm vụ tìm hiểu", "Ghi chép của em"], dong: p0.objectives.slice(0, 5).map((o) => [`Tìm hiểu: ${String(o).replace(/^(Nêu|Trình bày|Giải thích|Phân tích|Đánh giá|Nhận xét|Xác định|Mô tả|Kể|Liệt kê) được\s*/i, (m, v) => v.toLowerCase() + " ")}`, ""]) },
        dapAn: null
      });
    }
    packs.forEach((p) =>
      p.steps.forEach((s) => {
        if (s.type === "groupwork") {
          out.push({ ten: ten("trong giờ – nhóm", s.title), moTa: [s.task, s.instructions].filter(Boolean).join(" "), bang: { cot: ["Nội dung", "Kết quả của nhóm"], dong: (s.fields || []).map((f) => [`${f.key}. ${f.label}`, ""]) }, dapAn: null });
        } else if (s.type === "text" && (s.question || s.instructions)) {
          out.push({ ten: ten("trong giờ – cá nhân", s.title), moTa: s.instructions || "", bang: { cot: ["Câu hỏi", "Trả lời của em"], dong: [[s.question || s.instructions, ""]] }, dapAn: s.sample ? { cot: ["Gợi ý trả lời"], dong: [[s.sample]] } : null });
        }
      })
    );
    const pl = packs[packs.length - 1];
    if (pl) {
      const hw = L360.Pack.homework(pl);
      const qs = pl.steps.filter((s) => s.type === "quiz").flatMap((s) => s.questions || []).filter((q) => q.kind === "mcq" || q.kind === "short").slice(0, 3);
      const rows = hw.tasks.map((t) => [t, ""]).concat(qs.map((q, i) => [`Câu ${i + 1}. ${q.q}${q.kind === "mcq" ? " " + (q.options || []).map((o, j) => `${letter(j)}. ${o}`).join("; ") : ""}`, ""]));
      if (rows.length)
        out.push({
          ten: ten("sau giờ học", "Củng cố, vận dụng ở nhà"),
          moTa: hw.prepare ? "Chuẩn bị cho tiết sau: " + hw.prepare : "",
          bang: { cot: ["Nhiệm vụ", "Bài làm của em"], dong: rows },
          dapAn: qs.length ? { cot: ["Câu", "Đáp án"], dong: qs.map((q, i) => [`Câu ${i + 1}`, q.kind === "mcq" ? `${letter(Number(q.answer) || 0)}. ${(q.options || [])[Number(q.answer) || 0] || ""}` : String(q.answer)]) } : null
        });
    }
    return out;
  }

  /* ---------- Lời nhắc cho trợ lý AI: nội dung ở js/core/loinhac.js ----------
     o.cheDo: "nhanh" (mặc định) | "ki1"; o.packs: đã có tiến trình trong ứng dụng, nhờ AI viết giáo án đầy đủ. */
  function prompt(o = {}) {
    const packs = arr(o.packs).map((p) => L360.Pack.normalize(p)).sort((a, b) => a.tiet.so - b.tiet.so);
    const p0 = packs[0] || {};
    const acts = packs
      .map(
        (p) =>
          `TIẾT ${p.tiet.so}/${Math.max(packs.length, p.tiet.tong)}:\n` +
          p.steps
            .map((s) => {
              const d = describe(s);
              return `  - ${s.nv ? `[${s.nv}] ` : ""}[${L360.phase(s.phase).name}] ${s.title} (${d.label}, ${s.minutes || "?"} phút)${d.task ? ` – nhiệm vụ: ${d.task}` : ""}${d.lines.length ? `\n      Nội dung: ${d.lines.slice(0, 6).join(" | ").slice(0, 600)}` : ""}${d.questions.length ? `\n      Câu hỏi: ${d.questions.map(qLine).join(" | ").slice(0, 900)}` : ""}${d.notes.length ? `\n      Ghi vở: ${d.notes.join(" ").slice(0, 300)}` : ""}`;
            })
            .join("\n")
      )
      .join("\n");
    return L360.LoiNhac.tao(
      Object.assign({}, o, {
        cheDo: o.cheDo || (packs.length && !o.slides ? "ki1" : "nhanh"),
        bai: o.bai || p0.bai || {},
        grade: o.grade || p0.grade,
        subjectId: o.subjectId || p0.subjectId || "",
        subject: o.subject || p0.subject,
        tong: o.tong || Math.max(packs.length, (p0.tiet || {}).tong || 1),
        hoatDong: [o.hoatDong, acts].filter(Boolean).join("\n")
      })
    );
  }

  /* ---------- Soạn kĩ: ghép lượt 2 (bài giảng) vào giáo án theo mã nhiệm vụ ---------- */
  // Câu trả lời thuộc loại nào: "khbd" (giáo án), "baigiang" (lượt 2), "pack" (gói tiết học), "".
  function loai(v) {
    if (!v || typeof v !== "object") return "";
    if (/baigiang/.test(str(v.schema)) || (v.nhiemVu && typeof v.nhiemVu === "object" && !Array.isArray(v.tiet))) return "baigiang";
    return L360.DocAI.loai(v);
  }
  const coChieu = (x) => arr(x && x.trinhChieu).length + arr(x && x.tuongTac).length > 0;
  // Tiết nào đã có bài giảng (trang chiếu, hoạt động).
  const tietCoChieu = (k) => arr(k && k.tiet).map((t) => dsNhiemVu(t).some((n) => coChieu(n.x)));
  // → { k, tiet (từ 0), nhan: số nhiệm vụ ghép được, thieu: [mã], thua: [mã], sua: [câu] }
  function ghep(k0, bg) {
    const k = normalize(k0);
    bg = locChu(bg);
    const nd = Array.isArray(bg.nhiemVu) ? Object.fromEntries(bg.nhiemVu.map((x) => [x && x.ma, x])) : bg.nhiemVu || {};
    const maGon = (m) => str(m).toUpperCase().replace(/^\[|\]$/g, "").replace(/\s+/g, "").replace(/[.:]+$/, "");
    const co = Object.fromEntries(Object.entries(nd).filter(([m, v]) => m && v && typeof v === "object").map(([m, v]) => [maGon(m), v]));
    const ds = k.tiet.map((t) => dsNhiemVu(t));
    // Tiết: theo số AI ghi, sai thì lấy tiết khớp nhiều mã nhất.
    const khop = ds.map((l) => l.filter((n) => co[maGon(n.ma)]).length);
    let ti = Number(bg.tiet) - 1;
    if (!(ti >= 0 && ti < ds.length) || !khop[ti]) ti = khop.indexOf(Math.max(...khop, 0));
    const out = { k, tiet: ti, nhan: 0, thieu: [], thua: [], sua: [] };
    if (!Object.keys(co).length || !khop[ti]) return Object.assign(out, { loi: "Không khớp mã nhiệm vụ nào của giáo án. Kiểm tra lại câu trả lời có đúng bài đang soạn." });
    const dung = new Set();
    ds[ti].forEach((n) => {
      const v = co[maGon(n.ma)];
      if (!v) return out.thieu.push(n.ma);
      dung.add(maGon(n.ma));
      const m = phanMay(v);
      const tc = trangOf(v);
      if (tc.length) n.x.trinhChieu = tc;
      if (m.tuongTac.length || m.la.length) Object.assign(n.x, { tuongTac: m.tuongTac, la: m.la });
      if (m.cauHoi.length) n.x.cauHoi = m.cauHoi;
      out.nhan++;
    });
    Object.keys(co).forEach((m) => !dung.has(m) && out.thua.push(m));
    // Bản sửa giáo án sau khi tự soát.
    const sua = bg.sua && typeof bg.sua === "object" ? (Array.isArray(bg.sua) ? Object.fromEntries(bg.sua.map((x) => [x && (x.ma || x.nhiemVu), x])) : bg.sua) : {};
    Object.entries(sua).forEach(([m, v]) => {
      const n = ds.flat().find((x) => maGon(x.ma) === maGon(m));
      if (!n || !v || typeof v !== "object") return;
      const b4 = buocBon(v.buoc4 || v.buocBon || (v.chot || v.loiGiang || v.duKien ? v : null));
      if (b4) {
        n.x.b4 = Object.assign({ duKien: "", chot: "", loiGiang: "", chuyenY: "" }, n.x.b4 || {}, Object.fromEntries(Object.entries(b4).filter((e) => e[1])));
        n.x.buoc = buoc(n.x.buoc, n.x.b4).buoc;
      }
      if (v.sanPham && !/^chỉ ghi khi/.test(doan(v.sanPham))) {
        if (n.m && Array.isArray(n.m.sanPham)) n.m.sanPham = n.m.sanPham.concat(`Nhiệm vụ ${n.ten} (đã soát lại): ${doan(v.sanPham)}`);
        else n.x.sanPham = v.sanPham;
      }
      out.sua.push(`${n.ma}${v.lyDo ? `: ${doan(v.lyDo)}` : ""}`);
    });
    k.canKiemTra = [...new Set(k.canKiemTra.concat(arr(bg.canKiemTra).map(doan).filter(Boolean)))];
    out.k = normalize(k);
    return out;
  }

  /* ---------- Thời gian: tổng mỗi tiết đúng số phút ---------- */
  const PHUT = { "khoi-dong": 5, "luyen-tap": 8, "van-dung": 3, "hinh-thanh": 7 };
  // Chia "tong" cho các phần theo tỉ lệ, mỗi phần ít nhất "min" (số nguyên, cộng lại đúng tổng).
  function chia(ds, tong, min = 1) {
    const s = ds.reduce((a, b) => a + b, 0) || 1;
    const t = ds.map((x) => Math.max(min, (x * tong) / s));
    const r = t.map((x) => Math.max(min, Math.floor(x)));
    let du = tong - r.reduce((a, b) => a + b, 0);
    const th = t.map((x, i) => [x - Math.floor(x), i]).sort((a, b) => b[0] - a[0]).map((x) => x[1]);
    for (let i = 0; du > 0 && th.length; i = (i + 1) % th.length, du--) r[th[i]]++;
    for (let g = 0; du < 0 && g < 500; g++) {
      const i = r.reduce((m, x, j) => (x > r[m] ? j : m), 0);
      if (r[i] <= min) break;
      r[i]--;
      du++;
    }
    return r;
  }
  function canGio(k, tong = 45) {
    k.tiet.forEach((ti) => {
      const dv = [];
      ti.hoatDong.forEach((h) => {
        const ph = phaCua(h);
        const moi = (x, md) => dv.push([x, Number(x.phut) || md]);
        if (h.muc.length) h.muc.forEach((m) => (m.nhiemVu.forEach((x) => moi(x, PHUT["hinh-thanh"])), m.chot && moi(m.chot, 2)));
        else if (h.nhiemVu.length) {
          const co = h.nhiemVu.some((x) => Number(x.phut));
          h.nhiemVu.forEach((x) => moi(x, !co && Number(h.phut) ? Math.max(1, Math.round(Number(h.phut) / h.nhiemVu.length)) : PHUT[ph]));
        } else moi(h, PHUT[ph]);
      });
      if (!dv.length) return;
      const s = dv.reduce((a, x) => a + x[1], 0);
      if (ti.phutGoc == null) ti.phutGoc = s;
      const r = s === tong ? dv.map((x) => x[1]) : chia(dv.map((x) => x[1]), tong);
      dv.forEach(([x], i) => (x.phut = String(r[i])));
      ti.hoatDong.forEach((h) => {
        if (h.muc.length) h.phut = String(h.muc.reduce((a, m) => a + m.nhiemVu.reduce((b, x) => b + Number(x.phut), 0) + (m.chot ? Number(m.chot.phut) || 0 : 0), 0));
        else if (h.nhiemVu.length) h.phut = String(h.nhiemVu.reduce((a, x) => a + Number(x.phut), 0));
      });
    });
    return k;
  }
  const phutCau = (q) => ({ tf: 1.5, fill: 1.5, sort: 1.5, short: 1.25 }[q.kind] || 0.75);
  const phutHd = (s) => Number(s.minutes) || { groupwork: 10, expo: 10, auction: 4, crossword: 5, text: 4, video: 4, quiz: Math.max(2, Math.round(arr(s.questions).reduce((a, q) => a + phutCau(q), 0))) }[s.type] || 3;

  /* ---------- Dựng tiết học (gói) từ giáo án: PowerPoint, dạy trực tiếp ----------
     Mỗi nhiệm vụ một cụm bước theo đúng thứ tự dạy: hoạt động "trước" → trang chiếu → câu hỏi → hoạt động; phần chốt ở cuối mục.
     o: { subjectId, subject, grade, bai: {key, so, ten}, chude, gaId, ppct: [số tiết PPCT], tuan: [...], tenTiet: [tên từng tiết], duration } */
  function toPacks(raw, o = {}) {
    const k = canGio(normalize(raw), Number(o.duration) || 45);
    const md = (t) => String(t || "").trim();
    const mon = o.subjectId || "";
    const qt = L360.Mon ? L360.Mon.quyTac(mon) : { diem: true, pha: [] };
    // Tên hoạt động chuẩn viết hoa toàn bộ (MỞ ĐẦU, LUYỆN TẬP…) → viết thường đầu câu; tên có danh từ riêng giữ nguyên.
    const STD = new Set("mở đầu khởi động hình thành kiến thức mới luyện tập vận dụng củng cố rộng tổng kết và hoạt nhận diện khám phá nối rèn luyện thực hành đánh giá thả lỏng kĩ năng".split(" "));
    const sentence = (t) => {
      if (!/\p{L}/u.test(t) || t !== t.toLocaleUpperCase("vi")) return t;
      const low = t.toLocaleLowerCase("vi");
      if (!low.split(/[^\p{L}]+/u).filter(Boolean).every((w) => STD.has(w))) return t;
      return low.replace(/\p{L}/u, (c) => c.toLocaleUpperCase("vi"));
    };
    const TEN_PHA = { "khoi-dong": "Khởi động", "luyen-tap": "Luyện tập", "van-dung": "Vận dụng" };
    const clean = (t) => sentence(tenNv(md(t)));
    // "2.1" trong giáo án là mục 1 của phần hình thành kiến thức → học sinh ghi "1".
    const mucSo = (t, j) => ((md(t).match(/^(\d+(?:\.\d+)*)/) || [])[1] || String(j + 1)).replace(/^2\.(\d+)$/, "$1");
    const mucTen = (t) => md(t).replace(/^\d+(?:\.\d+)*\.?\s*/, "").replace(/^[a-zđ]\)\s*/i, "");
    const tenBai = md((o.bai && o.bai.ten) || k.tenBai).replace(/^(BÀI|CHỦ ĐỀ|CHUYÊN ĐỀ)\s*[\dIVX.]+\s*[.:–-]*\s*/i, "");
    const gaId = o.gaId || `ga-${u.slug(tenBai).slice(0, 40)}-${u.uid(4).toLowerCase()}`;
    const tong = k.tiet.length || 1;
    const ghiVo = (c, title) => {
      const lines = c.items.length ? c.items : c.bang ? c.bang.dong.filter((r) => r.some(Boolean)).map((r) => (r.length > 1 && r[0] && r[1] ? `${r[0]}: ${r[1]}` : r.filter(Boolean).join(" "))) : [];
      return lines.length ? { title: "Ghi vào vở", blocks: [{ kind: "note", title: (c.bang && c.bang.tieuDe) || title || "Ghi vào vở", text: lines.map((x) => "- " + x).join("\n") }] } : null;
    };
    const pagesOf = (x) =>
      arr(x.trinhChieu).map((pg) => {
        const p = { title: md(pg.tieuDe), blocks: pg.blocks };
        if (x.ma) p.nv = x.ma;
        if (pg.loiGiang) p.loi = u.clone(pg.loiGiang);
        ["viec", "hien", "layout", "canKiemTra"].forEach((f) => pg[f] && (p[f] = pg[f]));
        return p;
      });
    // Nhiệm vụ chưa có trang chiếu, câu hỏi hay hoạt động: chiếu chính lời giao việc để không bị trống.
    const giaoViec = (x, title) => giaoViec0(x, title).map((p) => Object.assign(p, { tuDung: vetTrang(p) }));
    const giaoViec0 = (x, title) => {
      const g = arr(x.buoc && x.buoc[0]).map((t) => md(t).replace(/^GV\s+/, "")).filter(Boolean);
      const hoi = g.flatMap((t) => t.match(/[“"][^”"]{8,}\?[”"]/g) || []).map((t) => t.slice(1, -1));
      return g.length ? [{ title, nv: x.ma, blocks: hoi.length ? [{ kind: "question", text: hoi.slice(0, 3).map((t) => "- " + t).join("\n") }] : [{ kind: "text", md: g.slice(0, 3).map((t) => "- " + t.charAt(0).toLocaleUpperCase("vi") + t.slice(1)).join("\n") }] }] : [];
    };
    const packs = k.tiet.map((ti, i) => {
      const steps = [];
      let n = 0;
      const sid = () => `t${i + 1}s${++n}`;
      const loiObj = (x) => (x == null || x === "" ? {} : typeof x === "object" ? Object.assign({}, x) : { giang: x });
      // Một nhiệm vụ → các bước, tổng đúng số phút của nhiệm vụ. dau: trang tên mục đứng đầu cụm.
      const cum = (x, phase, ten, muc, dau) => {
        const from = steps.length;
        const phut = Math.max(1, Number(x.phut) || PHUT[phase]);
        const trang = pagesOf(x);
        const truoc = arr(x.tuongTac).filter((a) => a.dat === "truoc");
        const sau = arr(x.tuongTac).filter((a) => a.dat !== "truoc");
        const cau = arr(x.cauHoi);
        const pg = trang.length || truoc.length || sau.length || cau.length ? trang : giaoViec(x, ten);
        const chotX = x.chot && ghiVo(x.chot, ten);
        const them = (s, w) => steps.push(Object.assign({ id: sid(), phase, nv: x.ma }, muc ? { muc } : {}, s, { _w: w }));
        const hoatDong = (a) => {
          const T = L360.types[a.type] || {};
          const s = u.clone(a);
          const l = loiObj(a.script);
          delete s.dat;
          if (Pack().loi(l).length) {
            s.loi = l;
            s.script = Pack().loi(l).map(([nh, t]) => (nh === "Lời giảng" ? t : `${nh}: ${t}`)).join("\n");
          }
          if (s.type === "groupwork" && arr(s.fields).some((f) => f && f.goiY)) {
            s.goiY = arr(s.fields).map((f) => ({ key: f.key, label: f.label, goiY: f.goiY || "" }));
            s.fields = arr(s.fields).map((f) => (typeof f === "object" ? Object.fromEntries(Object.entries(f).filter((e) => e[0] !== "goiY")) : f));
          }
          if (!qt.diem) s.khongDiem = true;
          them(Object.assign(s, { title: md(a.title) || `${T.label || "Hoạt động"}${ten ? " – " + ten : ""}`, vai: "hoatdong" }), phutHd(a));
        };
        if (truoc.length && dau) {
          them({ type: "slide", title: dau.ten, vai: "mo", pages: [dau.trang] }, 0.5);
          dau = null;
        }
        truoc.forEach(hoatDong);
        const pages = (dau ? [dau.trang] : []).concat(pg);
        if (pages.length) them({ type: "slide", title: ten, vai: "nhiemvu", pages }, Math.max(1, pg.length * 1.6));
        if (cau.length) them(Object.assign({ type: "quiz", title: pages.length ? (phase === "luyen-tap" ? ten : `Câu hỏi – ${ten}`) : ten, questions: cau, vai: "hoatdong" }, qt.diem ? {} : { khongDiem: true }), cau.reduce((a, q) => a + phutCau(q), 0));
        sau.forEach(hoatDong);
        if (chotX) them({ type: "slide", title: `Ghi vở – ${ten}`, vai: "chot", pages: [chotX] }, 1);
        const cua = steps.slice(from);
        // Hoạt động giữ số phút đã ghi, trang chiếu nhận phần còn lại; thiếu giờ thì co theo tỉ lệ.
        const hdm = cua.filter((s) => s.vai === "hoatdong");
        const tr = cua.filter((s) => s.vai !== "hoatdong");
        const can = hdm.reduce((a, s) => a + s._w, 0);
        let r;
        if (tr.length && can + tr.length <= phut) {
          const a = hdm.map((s) => Math.max(1, Math.round(s._w)));
          const con = phut - a.reduce((x1, y1) => x1 + y1, 0);
          r = con >= tr.length ? [a, chia(tr.map((s) => s._w), con)] : null;
        }
        if (r) (hdm.forEach((s, j) => (s.minutes = r[0][j])), tr.forEach((s, j) => (s.minutes = r[1][j])));
        else if (cua.length <= phut) chia(cua.map((s) => s._w), phut).forEach((v, j) => (cua[j].minutes = v));
        else {
          // Nhiệm vụ ngắn hơn số bước: bước phụ 0 phút (đi liền bước sau), tổng vẫn đúng.
          const xep = cua.map((s, j) => [s._w, j]).sort((a, b) => b[0] - a[0]).slice(0, phut).map((v) => v[1]);
          cua.forEach((s, j) => (s.minutes = xep.includes(j) ? 1 : 0));
        }
        // Lời giảng của giáo án đi vào ghi chú, máy giáo viên: mở nhiệm vụ có dự kiến, kết nhiệm vụ có chốt và chuyển ý.
        const b4 = x.b4;
        const cuoi = cua[cua.length - 1];
        if (b4 && cuoi) {
          const noi = cuoi.type === "slide" ? cuoi.pages[cuoi.pages.length - 1] : cuoi;
          const l = loiObj(noi.loi);
          if (!l.giang && b4.loiGiang) l.giang = b4.loiGiang;
          else if (b4.loiGiang && !cua.some((s) => arr(s.pages).some((p) => Pack().loi(p.loi).length))) l.giang = [l.giang, b4.loiGiang].filter(Boolean).join("\n");
          l.chot = [l.chot, b4.chot].filter(Boolean).filter((t, j, a) => a.indexOf(t) === j).join("\n");
          if (b4.chuyenY) l.chuyenY = b4.chuyenY;
          noi.loi = l;
          const dauT = cua.find((s) => s.type === "slide" && s.vai !== "mo") || cua[0];
          const n1 = dauT.type === "slide" ? dauT.pages.find((p) => !arr(p.blocks).some((b) => b.kind === "muc")) || dauT.pages[0] : dauT;
          if (b4.duKien) n1.loi = Object.assign({}, loiObj(n1.loi), { duKien: b4.duKien });
          [n1, noi].forEach((v) => v !== cuoi && v !== dauT ? null : (v.script = Pack().loi(v.loi).map(([nh, t]) => (nh === "Lời giảng" ? t : `${nh}: ${t}`)).join("\n")));
        }
        cua.forEach((s) => delete s._w);
      };
      ti.hoatDong.forEach((h, hi) => {
        const s0 = steps.length;
        const phase = phaCua(h);
        if (h.muc.length)
          h.muc.forEach((m, j) => {
            const ten = mucTen(m.ten);
            let dau = { ten, trang: { title: "", blocks: [{ kind: "muc", so: mucSo(m.ten, j), ten }] } };
            m.nhiemVu.forEach((x, xi) => {
              if (!xi && arr(m.trinhChieu).length) x = Object.assign({}, x, { trinhChieu: m.trinhChieu.concat(arr(x.trinhChieu)) });
              cum(x, phase, clean(x.ten) || ten, ten, dau);
              dau = null;
            });
            const cp = m.chot && ghiVo(m.chot, ten);
            if (cp) steps.push({ id: sid(), type: "slide", phase, nv: m.ma, muc: ten, vai: "chot", title: `Ghi vở – ${ten}`, minutes: Math.max(1, Number(m.chot.phut) || 2), pages: (dau ? [dau.trang] : []).concat([cp]) });
          });
        else if (h.nhiemVu.length) h.nhiemVu.forEach((x) => cum(x, phase, clean(x.ten) || clean(h.ten)));
        else cum(h, phase, { [phase]: clean(h.ten) }[phase] || TEN_PHA[phase] || clean(h.ten));
        // Mọi bước dựng từ cùng một hoạt động của giáo án thuộc một "hoạt động" (quy tắc 1 khởi động – 1 luyện tập – 1 vận dụng).
        steps.slice(s0).forEach((x) => (x.hd = x.hd || `t${i + 1}h${hi + 1}`));
      });
      // Bảng KWL cuối giờ, bày tỏ ý kiến lần hai đối chiếu với lần đầu của cùng tiết.
      const kw0 = steps.find((x) => x.type === "kwl" && x.stage !== "l");
      steps.forEach((x) => x.type === "kwl" && x.stage === "l" && !x.from && kw0 && (x.from = kw0.id));
      steps.forEach((x, j) => {
        if (x.type !== "stance" || !x.hoiLai || x.from) return;
        const d = steps.slice(0, j).find((y) => y.type === "stance");
        if (d) x.from = d.id;
      });
      // Triển lãm lấy hồ sơ của nhiệm vụ nhóm đứng trước.
      steps.forEach((x, j) => {
        if (x.type !== "expo" || x.source) return;
        const d = steps.slice(0, j).reverse().find((y) => y.type === "groupwork");
        if (d) x.source = d.id;
      });
      const nhac = Pack().canKiemTra({ steps }).concat(k.canKiemTra.filter((t) => tong < 2 || !/tiết\s*\d/i.test(t) || new RegExp(`tiết\\s*${i + 1}(?!\\d)`, "i").test(t) || !/^tiết/i.test(t)).map((t) => ({ o: "", nd: t })));
      const ppct = arr(o.ppct)[i];
      const p = L360.Pack.normalize({
        schema: "l360-pack/2",
        id: `${gaId}-t${i + 1}`,
        title: tenBai || k.tenBai,
        tenTiet: md(arr(o.tenTiet)[i]),
        subject: o.subject || k.mon,
        subjectId: mon,
        grade: String(o.grade || k.lop || ""),
        bai: Object.assign({ key: "", so: "" }, o.bai || {}, { ten: tenBai }),
        tiet: { so: i + 1, tong },
        duration: Number(o.duration) || 45,
        objectives: k.mucTieu.kienThuc.slice(0, 5),
        homework: { tasks: ti.veNha.tasks, prepare: ti.veNha.prepare },
        noiBai: ti.noiBai || "",
        kichBan: k.kichBan || undefined,
        moRong: k.thietBi.moRong,
        canKiemTra: nhac.filter((x, j) => nhac.findIndex((y) => u.fold(y.nd) === u.fold(x.nd)) === j),
        steps,
        meta: { gaId, source: "giaoan", ppct: ppct != null ? String(ppct) : "", tuan: arr(o.tuan).join(", ") }
      });
      return p;
    });
    if (packs[0]) L360.Pack.addHeadings(packs[0], { chude: o.chude || "" });
    // Tiết 2 trở đi: một trang câu hỏi nối với tiết trước.
    packs.forEach((p, i) => {
      const d = i && p.noiBai && p.steps.find((s) => s.type === "slide" && s.phase === "hinh-thanh");
      if (d) d.pages.unshift({ title: "Nối bài", noiBai: true, blocks: [{ kind: "question", text: p.noiBai }], loi: { giang: `Gọi 1–2 em trả lời nhanh, dẫn vào phần tiếp theo của bài.` } });
    });
    packs.forEach((p) => (p.khbd = k));
    return { packs, k, gaId };
  }
  /* Phần đã sửa ở trình soạn trang quay lại giáo án theo mã nhiệm vụ: Word luôn khớp với bài giảng đang có. */
  // Dấu của một trang: mọi chữ nhìn thấy, để biết trang tự dựng đã được sửa hay chưa.
  const vetTrang = (pg) => {
    const out = [str(pg.title)];
    const di = (v, f) => (typeof v === "string" ? !["kind", "id"].includes(f) && v.trim() && out.push(v.trim()) : v && typeof v === "object" && Object.entries(v).forEach(([a, b]) => di(b, a)));
    di(arr(pg.blocks), "");
    return u.hash ? String(u.hash(out.join("|"))) : out.join("|").slice(0, 300);
  };
  function dongBo(k0, packs) {
    const k = normalize(k0);
    const nv = Object.fromEntries(k.tiet.flatMap((t) => dsNhiemVu(t)).map((n) => [n.ma, n.x]));
    const muc = Object.fromEntries(k.tiet.flatMap((t) => t.hoatDong.flatMap((h) => h.muc)).map((m) => [m.ma, m]));
    const gom = {};
    arr(packs).forEach((p) => arr(p.steps).forEach((s) => s.nv && (gom[s.nv] = gom[s.nv] || []).push(s)));
    let doi = 0;
    // Trang nối bài đầu tiết 2, 3… thuộc về tiết, không thuộc nhiệm vụ.
    const laNoi = (pg) => pg.noiBai || (pg.title === "Nối bài" && arr(pg.blocks).length === 1 && pg.blocks[0].kind === "question");
    arr(packs).forEach((p) => {
      const st = arr(p.steps).find((s) => arr(s.pages).some(laNoi));
      const pg = st && arr(st.pages).find(laNoi);
      const t = st && k.tiet.find((x) => dsNhiemVu(x).some((n) => n.ma === st.nv));
      const chu = pg && arr(pg.blocks).map((b) => str(b.text)).filter(Boolean).join("\n");
      if (t && chu && t.noiBai && chu !== t.noiBai) (t.noiBai = chu), doi++;
    });
    Object.entries(gom).forEach(([ma, ds]) => {
      const DE = ["chude", "tenbai", "muc"];
      const vo = ds.flatMap((s) => (s.vai === "chot" ? arr(s.pages) : [])).flatMap((pg) => arr(pg.blocks)).filter((b) => b.kind === "note");
      const dich = muc[ma] || nv[ma];
      if (vo.length && dich && dich.chot) {
        const dong = vo.flatMap((b) => str(b.text).split("\n")).map((t) => t.replace(/^\s*[-•]\s*/, "").trim()).filter(Boolean);
        const cu = dich.chot.items.length ? dich.chot.items : arr(dich.chot.bang && dich.chot.bang.dong).filter((r) => r.some(Boolean)).map((r) => (r.length > 1 && r[0] && r[1] ? `${r[0]}: ${r[1]}` : r.filter(Boolean).join(" ")));
        if (dong.join("|") !== cu.map((t) => str(t).trim()).join("|")) {
          const b2 = dong.map((t) => { const i = t.indexOf(": "); return i > 0 && i < 45 ? [t.slice(0, i), t.slice(i + 2)] : ["", t]; });
          dich.chot = { slide: "", phut: dich.chot.phut, items: b2.some((r) => r[0]) ? [] : dong, bang: b2.some((r) => r[0]) ? { tieuDe: str(vo[0].title), cot: [], dong: b2 } : null };
          doi++;
        }
      }
      const x = nv[ma];
      if (!x) return;
      const may = ds.filter((s) => s.type !== "slide");
      const trang = ds.filter((s) => s.type === "slide" && s.vai !== "chot").flatMap((s) => arr(s.pages)).filter((pg) => !arr(pg.blocks).every((b) => DE.includes(b.kind)) && !laNoi(pg) && !(pg.tuDung && pg.tuDung === vetTrang(pg)));
      const iTrang = ds.findIndex((s) => s.type === "slide" && s.vai !== "mo");
      const moi = {
        trinhChieu: trang.map((pg) => ({ tieuDe: pg.title, loiGiang: pg.loi, blocks: pg.blocks, viec: pg.viec, canKiemTra: pg.canKiemTra })),
        cauHoi: may.filter((s) => s.type === "quiz" && !s.mode && !s.loi).flatMap((s) => arr(s.questions)),
        tuongTac: may.filter((s) => !(s.type === "quiz" && !s.mode && !s.loi)).map((s) => Object.assign({}, s, { dat: ds.indexOf(s) < iTrang ? "truoc" : "sau", script: s.loi || s.script }))
      };
      const vet = (v) => JSON.stringify([trangOf(v), phanMay(v)], (f, y) => (["id", "nv", "muc", "vai", "hd", "phase", "minutes", "dat", "from", "source", "script", "loi", "loiGiang", "khongDiem"].includes(f) ? undefined : y));
      if (vet(moi) !== vet(x)) doi++;
      Object.assign(x, moi);
    });
    return { k: normalize(k), doi };
  }

  /* ---------- Soát ----------
     Trả về [{ ok: true|false|null, t, sua }]: false = phải sửa; null = nhắc nhẹ; sua = câu gửi lại cho AI. */
  function report(k, packs, o = {}) {
    const out = [];
    const add = (ok, t, sua) => out.push({ ok, t, sua: sua || (ok === false ? t : "") });
    const mon = o.subjectId || (packs[0] && packs[0].subjectId) || "";
    const qt = L360.Mon ? L360.Mon.quyTac(mon) : { cau: [6, 10], may: true };
    const ds = k.tiet.flatMap((t) => dsNhiemVu(t));
    const ten = (l, f = (x) => `${x.ma} ${x.ten}`.slice(0, 48)) => l.slice(0, 3).map(f).join("; ") + (l.length > 3 ? "…" : "");
    const daChieu = !o.choChieu && packs.some((p) => p.steps.length) && ds.some((n) => coChieu(n.x));
    // Khối, hoạt động lạ
    const khoiLa = ds.flatMap((n) => arr(n.x.trinhChieu).flatMap((pg) => pg.blocks.filter((b) => b.la).map((b) => `“${b.la}” ở ${n.ma}`)));
    const hdLa = ds.flatMap((n) => arr(n.x.la).filter((a) => !a.cho).map((a) => `“${a.type}” ở ${n.ma}`));
    const hdCho = ds.flatMap((n) => arr(n.x.la).filter((a) => a.cho).map((a) => `“${a.title || a.type}” ở ${n.ma}`));
    if (khoiLa.length) add(false, `${khoiLa.length} khối trang chiếu ứng dụng không biết: ${ten(khoiLa, String)}`, `Khối không có trong danh sách: ${khoiLa.join("; ")}. Thay bằng khối đúng tên trong lời nhắc.`);
    if (hdLa.length) add(false, `${hdLa.length} hoạt động ứng dụng không biết, đã bỏ qua: ${ten(hdLa, String)}`, `Hoạt động có "type" không hợp lệ: ${hdLa.join("; ")}. Thay bằng type có trong danh sách.`);
    if (hdCho.length) add(null, `${hdCho.length} hoạt động chưa dùng được ở bản này: ${ten(hdCho, String)}`);
    const veCho = [...new Set(ds.flatMap((n) => arr(n.x.trinhChieu).flatMap((pg) => pg.blocks.map((b) => b.kind))))].filter((x) => L360.LoiNhac && !L360.LoiNhac.coKhoi(x));
    if (veCho.length) add(null, `Khối chưa vẽ được ở bản này: ${veCho.join(", ")}`);
    // Giáo án
    const thieu = ds.filter((n) => !n.x.buoc || n.x.buoc.filter((b) => arr(b).length).length < 4);
    add(!thieu.length, thieu.length ? `${thieu.length}/${ds.length} nhiệm vụ chưa đủ 4 bước: ${ten(thieu)}` : `${ds.length} nhiệm vụ đủ 4 bước tổ chức thực hiện`);
    const b4 = ds.filter((n) => n.x.b4);
    if (b4.length) {
      const mong = ds.filter((n) => !n.x.b4 || !n.x.b4.chot || !n.x.b4.loiGiang);
      const ngan = b4.filter((n) => u.words(n.x.b4.chot) < 45 && phaCua(n.h) === "hinh-thanh");
      if (mong.length) add(null, `${mong.length} nhiệm vụ thiếu phần chốt hoặc lời giảng ở Bước 4: ${ten(mong)}`, `Bước 4 còn thiếu "chot" hoặc "loiGiang": ${mong.map((n) => n.ma).join(", ")}.`);
      else if (ngan.length) add(null, `${ngan.length} nhiệm vụ chốt kiến thức còn mỏng: ${ten(ngan)}`, `Phần "chot" ở Bước 4 quá ngắn, viết lại 80–150 chữ có giải thích vì sao: ${ngan.map((n) => n.ma).join(", ")}.`);
      else add(true, "Bước 4 đủ dự kiến, chốt kiến thức, lời giảng, chuyển ý");
    }
    const muc = k.tiet.flatMap((t) => t.hoatDong).flatMap((h) => h.muc).filter((m) => m.nhiemVu.length);
    if (muc.length) {
      const kc = muc.filter((m) => !m.chot);
      add(kc.length ? null : true, kc.length ? `${kc.length} mục chưa có phần chốt – ghi bài: ${kc.map((m) => m.ma).join(", ")}` : `${muc.length} mục đều có phần chốt – ghi bài`, kc.length ? `Mục ${kc.map((m) => m.ma).join(", ")} thiếu "chot" (bảng ghi vở).` : "");
    }
    const lech = k.tiet.filter((t) => t.phutGoc && t.phutGoc !== (Number(o.duration) || 45));
    if (lech.length) add(null, `Thời gian: ${lech.map((t) => `${t.ten.replace(/\s*\(.*$/, "").toLowerCase()} được chia ${t.phutGoc} phút`).join(", ")}; ứng dụng đã co về đúng ${Number(o.duration) || 45} phút`);
    if (daChieu) {
      // Trang chiếu
      const DE = ["chude", "tenbai", "muc", "note"];
      const pages = packs.flatMap((p) => p.steps.flatMap((s) => arr(s.pages).filter((pg) => !arr(pg.blocks).every((b) => DE.includes(b.kind)))));
      const CHU = ["text", "list", "question", "conclusion", "note", "quote"];
      const hinh = pages.filter((pg) => arr(pg.blocks).some((b) => !CHU.includes(b.kind) && !b.la));
      if (pages.length) add(hinh.length >= pages.length * 0.6 ? true : null, `${hinh.length}/${pages.length} trang nội dung có hình, sơ đồ, bảng hoặc khối riêng của môn`, hinh.length >= pages.length * 0.6 ? "" : "Quá nhiều trang chỉ có chữ: đổi sang hình, bảng, sơ đồ hoặc khối riêng của môn.");
      const khongLoi = pages.filter((pg) => !Pack().loi(pg.loi).length);
      if (khongLoi.length) add(null, `${khongLoi.length} trang chưa có lời giảng cho giáo viên`, `Các trang sau thiếu "loiGiang": ${khongLoi.slice(0, 6).map((pg) => `“${pg.title}”`).join(", ")}.`);
      const boTrong = ds.filter((n) => !coChieu(n.x) && !arr(n.x.cauHoi).length);
      if (boTrong.length && qt.may !== false) add(null, `${boTrong.length} nhiệm vụ chưa có trang chiếu: ${ten(boTrong)}`, `Nhiệm vụ ${boTrong.map((n) => n.ma).join(", ")} chưa có "trinhChieu" hoặc "tuongTac".`);
      const tro = packs.flatMap((p) => p.steps.filter((s) => !["slide", "quiz"].includes(s.type) || (s.type === "quiz" && s.mode)));
      if (qt.may !== false) add(tro.length ? true : null, tro.length ? `${tro.length} hoạt động cả lớp làm trên máy` : "Chưa có hoạt động cả lớp làm trên máy", tro.length ? "" : `Thêm ${qt.tro[0]}–${qt.tro[1]} hoạt động trong "tuongTac".`);
      // Khám phá trước, chốt sau
      const lo = ds.filter((n) => n.x.trinhChieu.length > 1 && arr(n.x.trinhChieu[0].blocks).some((b) => ["formula", "conclusion", "note"].includes(b.kind)) && phaCua(n.h) === "hinh-thanh");
      if (lo.length) add(null, `${lo.length} nhiệm vụ mở đầu bằng công thức, kết luận trước khi học sinh tìm hiểu: ${ten(lo)}`, `Nhiệm vụ ${lo.map((n) => n.ma).join(", ")} nêu công thức, kết luận ngay trang đầu: chuyển xuống trang cuối, đặt việc khám phá lên trước.`);
      // Tự soát khoa học của khối hình
      const kiem = L360.KhoiHinh && L360.KhoiHinh.kiem;
      if (kiem) {
        const kh = [];
        const xet = (b, n) => {
          try {
            arr(kiem(b)).forEach((t) => kh.push(`${n.ma}: ${t}`));
          } catch (e) {}
          if (b && b.hinh && b.hinh.kind) xet(b.hinh, n);
        };
        ds.forEach((n) => arr(n.x.trinhChieu).forEach((pg) => pg.blocks.forEach((b) => xet(b, n))));
        if (kh.length) add(false, `Hình, số liệu chưa khớp: ${kh.slice(0, 2).join("; ")}${kh.length > 2 ? `… (${kh.length} chỗ)` : ""}`, `Sửa các khối hình sau: ${kh.join("; ")}.`);
      }
    }
    // Câu hỏi
    const cau = ds.flatMap((n) => arr(n.x.cauHoi).map((q) => [n, q]).concat(arr(n.x.tuongTac).flatMap((a) => arr(a.questions).map((q) => [n, q]).concat(a.loiDap ? [[n, { q: a.question || a.title, loi: a.loiDap }]] : []))));
    const hong = cau.filter(([, q]) => q.loi);
    if (cau.length) add(!hong.length, hong.length ? `${hong.length} câu hỏi hỏng: ${hong.slice(0, 2).map(([n, q]) => `${n.ma} “${str(q.q).slice(0, 40)}…” ${q.loi}`).join("; ")}` : `${cau.length} câu hỏi có đáp án rõ ràng`, hong.length ? `Câu hỏi hỏng: ${hong.map(([n, q]) => `[${n.ma}] “${str(q.q).slice(0, 80)}”: ${q.loi}`).join("; ")}. "answer" của mcq là số thứ tự từ 0; của tf là true/false.` : "");
    const lt = ds.filter((n) => phaCua(n.h) === "luyen-tap").reduce((a, n) => a + arr(n.x.cauHoi).length + arr(n.x.tuongTac).reduce((b, x) => b + arr(x.questions).length, 0), 0);
    const coLt = ds.some((n) => phaCua(n.h) === "luyen-tap");
    if (coLt && qt.cau[1] && lt < qt.cau[0] && !o.choChieu && (daChieu || lt)) add(null, `Luyện tập mới có ${lt} câu (nên ${qt.cau[0]}–${qt.cau[1]})`, `Luyện tập cần ${qt.cau[0]}–${qt.cau[1]} câu, hiện có ${lt}.`);
    if (!qt.cau[1] && cau.length) add(null, "Môn này không chấm đúng – sai: các câu hỏi chỉ để thăm dò, không tính điểm");
    if (k.kichBan && L360.KichBan && L360.KichBan.get(k.kichBan.id) && daChieu) {
      const t = L360.KichBan.get(k.kichBan.id).kiem(ds.flatMap((n) => arr(n.x.tuongTac).map((a) => a.type)));
      add(!t, t || `Đúng chuỗi bước của kịch bản “${L360.KichBan.get(k.kichBan.id).ten}”`);
    }
    if (k.canKiemTra.length) out.push({ ok: null, t: `${k.canKiemTra.length} chỗ thầy cô nên soát trước khi dạy (xem danh sách)`, sua: "", nhac: true });
    return out;
  }
  function validate(raw, o = {}) {
    const errors = [];
    const warnings = [];
    if (!raw || typeof raw !== "object") return { errors: ["Không đọc được nội dung giáo án."], warnings };
    const k = normalize(raw);
    const caBai = o.caBai !== false;
    if (!k.tenBai) errors.push("Thiếu tên bài dạy (tenBai).");
    if (!k.tiet.length) errors.push("Chưa có tiến trình dạy học (tiet).");
    if (o.tong && k.tiet.length && k.tiet.length !== Number(o.tong)) errors.push(`Cần ${o.tong} tiết nhưng câu trả lời có ${k.tiet.length} tiết.`);
    const all = k.tiet.flatMap((t) => t.hoatDong);
    const cnt = (ph) => all.filter((h) => phaCua(h) === ph).length;
    const TEN = { "khoi-dong": "Khởi động", "luyen-tap": "Luyện tập", "van-dung": "Vận dụng" };
    Object.keys(TEN).forEach((ph) => {
      const n = cnt(ph);
      if (n > 1) errors.push(`Có ${n} hoạt động ${TEN[ph]}: mỗi bài chỉ 1.`);
      else if (!n && caBai && k.tiet.length) warnings.push(`Chưa có hoạt động ${TEN[ph]}.`);
    });
    const nhom = k.tiet.flatMap((t) => dsNhiemVu(t)).filter((n) => arr(n.x.tuongTac).some((a) => a.type === "groupwork"));
    if (nhom.length > 1) warnings.push(`Có ${nhom.length} việc nhóm lớn (${nhom.map((n) => n.ma).join(", ")}): nên giữ tối đa 1 việc nhóm cho cả bài.`);
    if (!k.mucTieu.kienThuc.length) warnings.push("Chưa có mục tiêu kiến thức.");
    if (!k.mucTieu.nls.items.length) warnings.push("Chưa khai báo năng lực số.");
    const shown = JSON.stringify(k.tiet);
    k.mucTieu.nls.items.map((x) => x.ma).filter(Boolean).forEach((ma) => {
      if (!/\[/.test(ma) && !shown.includes(ma)) warnings.push(`Năng lực số ${ma} chưa có biểu hiện ở hoạt động nào.`);
    });
    return { errors, warnings, khbd: k };
  }
  const fixPrompt = (list, o = {}) =>
    o.luot2
      ? `Phần bài giảng (lượt 2) vừa rồi còn các chỗ phải sửa:\n${list.map((x) => "- " + x).join("\n")}\nSửa đúng các chỗ này và trả về một khối \`\`\`json … \`\`\` "l360-baigiang/1" chỉ gồm những nhiệm vụ có thay đổi (mỗi nhiệm vụ viết đủ "trinhChieu", "cauHoi", "tuongTac"), không giải thích.`
      : `Giáo án JSON vừa rồi còn các lỗi sau:\n${list.map((x) => "- " + x).join("\n")}\nHãy sửa đúng các lỗi này, giữ nguyên phần còn lại, trả về lại TOÀN BỘ khối \`\`\`json … \`\`\` "l360-khbd/2" hợp lệ, không giải thích.`;

  L360.Khbd = { report, fixPrompt, NLS, AI, NLS_LEVEL, LEVEL_NAME, DAC_THU, CHUNG, PHAM_CHAT, BUOC, normalize, build, html, docxBlob, download, pdf, edocName, worksheets, toPacks, fromPacks, describe, qLine, prompt, validate, loai, ghep, dongBo, dsNhiemVu, tietCoChieu, phaCua, toChuyenMon, canGio, chia, khoiWord, NLAI_GOIY, parse: (t) => L360.DocAI.read(t).value };
  L360.describeStep = describe;
})();
