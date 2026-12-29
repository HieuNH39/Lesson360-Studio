/* Chương trình – Bộ SGK thống nhất: cấp học → môn → lớp → sách → bài (kèm trang SGK để mở đúng trang),
   video EduHistory Studio cho môn Lịch sử. Dữ liệu mục lục ở js/data/sgk.js, video ở js/data/eduhistory.js. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const TH = "https://taphuan.nxbgd.vn/tap-huan/doc-sach/";

  const levels = [
    { id: "thcs", name: "THCS", grades: [6, 7, 8, 9] },
    { id: "thpt", name: "THPT", grades: [10, 11, 12] }
  ];
  // Toàn bộ môn học, hoạt động giáo dục lớp 6–12 (mở rộng 23/12/2026; trước đó chỉ có tổ Khoa học xã hội).
  const subjects = [
    { id: "ngu-van", name: "Ngữ văn", icon: "book", color: "#E9844A", levels: ["thcs", "thpt"] },
    { id: "lich-su", name: "Lịch sử", thcsName: "Lịch sử và Địa lí – phân môn Lịch sử", icon: "flag", color: "#9C6B30", levels: ["thcs", "thpt"] },
    { id: "dia-li", name: "Địa lí", thcsName: "Lịch sử và Địa lí – phân môn Địa lí", icon: "globe", color: "#0C9A9A", levels: ["thcs", "thpt"] },
    { id: "gdcd", name: "Giáo dục công dân", icon: "users", color: "#2F7D4F", levels: ["thcs"] },
    { id: "gdktpl", name: "Giáo dục Kinh tế và Pháp luật", icon: "layers", color: "#1B6CA8", levels: ["thpt"] },
    { id: "toan", name: "Toán", icon: "chart", color: "#3D6FD8", levels: ["thcs", "thpt"] },
    { id: "khtn", name: "Khoa học tự nhiên", icon: "globe", color: "#2E9E6B", levels: ["thcs"] },
    { id: "vat-li", name: "Vật lí", icon: "spark", color: "#C2410C", levels: ["thpt"] },
    { id: "hoa-hoc", name: "Hoá học", icon: "layers", color: "#B4237A", levels: ["thpt"] },
    { id: "sinh-hoc", name: "Sinh học", icon: "eye", color: "#4D8B1F", levels: ["thpt"] },
    { id: "tin-hoc", name: "Tin học", icon: "grid", color: "#0F7EA8", levels: ["thcs", "thpt"] },
    { id: "cong-nghe", name: "Công nghệ", icon: "gear", color: "#6B7280", levels: ["thcs", "thpt"] },
    { id: "tieng-anh", name: "Tiếng Anh", icon: "mic", color: "#7A55C9", levels: ["thcs", "thpt"] },
    { id: "gdqp", name: "Giáo dục quốc phòng và an ninh", icon: "flag", color: "#556B2F", levels: ["thpt"] },
    { id: "gdtc", name: "Giáo dục thể chất", icon: "trophy", color: "#0E9F6E", levels: ["thcs", "thpt"] },
    { id: "am-nhac", name: "Âm nhạc", icon: "play", color: "#D9467A", levels: ["thcs", "thpt"] },
    { id: "mi-thuat", name: "Mĩ thuật", icon: "image", color: "#E0A21B", levels: ["thcs", "thpt"] },
    { id: "hdtn", name: "Hoạt động trải nghiệm, hướng nghiệp", icon: "users", color: "#8B5CF6", levels: ["thcs", "thpt"] },
    { id: "gddp", name: "Giáo dục địa phương", icon: "pin", color: "#B3372B", levels: ["thcs", "thpt"], note: "Gộp tài liệu GDĐP tỉnh Bắc Giang và tỉnh Bắc Ninh (chưa có tài liệu thống nhất sau sáp nhập)." }
  ];
  const future = { thcs: [], thpt: [] };
  // Mọi sách của các môn trên trong Bộ SGK thống nhất (đường dẫn đọc sách của NXB Giáo dục Việt Nam).
  const R = [
    ["nv-6-1", 6, "ngu-van", "Ngữ văn 6, tập một", "sgk-ngu-van-6-tap-mot.4699839775"],
    ["nv-6-2", 6, "ngu-van", "Ngữ văn 6, tập hai", "sgk-ngu-van-6-tap-hai.4699846798"],
    ["nv-7-1", 7, "ngu-van", "Ngữ văn 7, tập một", "sgk-ngu-van-7-tap-mot.4699959987"],
    ["nv-7-2", 7, "ngu-van", "Ngữ văn 7, tập hai", "sgk-ngu-van-7-tap-hai.4700000210"],
    ["nv-8-1", 8, "ngu-van", "Ngữ văn 8, tập một", "sgk-ngu-van-8-tap-mot.4700073646"],
    ["nv-8-2", 8, "ngu-van", "Ngữ văn 8, tập hai", "sgk-ngu-van-8-tap-hai.4700085484"],
    ["nv-9-1", 9, "ngu-van", "Ngữ văn 9, tập một", "sgk-ngu-van-9-tap-mot.4700220434"],
    ["nv-9-2", 9, "ngu-van", "Ngữ văn 9, tập hai", "sgk-ngu-van-9-tap-hai.4714685580"],
    ["nv-10-1", 10, "ngu-van", "Ngữ văn 10, tập một", "sgk-ngu-van-10-tap-mot.21113"],
    ["nv-10-2", 10, "ngu-van", "Ngữ văn 10, tập hai", "sgk-ngu-van-10-tap-hai.4700663155"],
    ["cdnv-10", 10, "ngu-van", "Chuyên đề học tập Ngữ văn 10", "sgk-chuyen-de-hoc-tap-ngu-van-10.4700668351"],
    ["nv-11-1", 11, "ngu-van", "Ngữ văn 11, tập một", "sgk-ngu-van-11-tap-mot.4701014733"],
    ["nv-11-2", 11, "ngu-van", "Ngữ văn 11, tập hai", "sgk-ngu-van-11-tap-hai.4701023518"],
    ["cdnv-11", 11, "ngu-van", "Chuyên đề học tập Ngữ văn 11", "sgk-chuyen-de-hoc-tap-ngu-van-11.4701039764"],
    ["nv-12-1", 12, "ngu-van", "Ngữ văn 12, tập một", "sgk-ngu-van-12-tap-mot.4701645717"],
    ["nv-12-2", 12, "ngu-van", "Ngữ văn 12, tập hai", "sgk-ngu-van-12-tap-hai.4701652341"],
    ["cdnv-12", 12, "ngu-van", "Chuyên đề học tập Ngữ văn 12", "sgk-chuyen-de-hoc-tap-ngu-van-12.4701659743"],
    ["lsdl-6", 6, "lsdl", "Lịch sử và Địa lí 6", "sgk-lich-su-va-dia-li-6.4830326427"],
    ["lsdl-7", 7, "lsdl", "Lịch sử và Địa lí 7", "sgk-lich-su-va-dia-li-7.4830359644"],
    ["lsdl-8", 8, "lsdl", "Lịch sử và Địa lí 8", "sgk-lich-su-dia-li-8.4830375637"],
    ["lsdl-9", 9, "lsdl", "Lịch sử và Địa lí 9", "sgk-lich-su-va-dia-li-9.4844021301"],
    ["gdcd-6", 6, "gdcd", "Giáo dục công dân 6", "sgk-giao-duc-cong-dan-6.4726791109"],
    ["gdcd-7", 7, "gdcd", "Giáo dục công dân 7", "sgk-giao-duc-cong-dan-7.4726822635"],
    ["gdcd-8", 8, "gdcd", "Giáo dục công dân 8", "sgk-giao-duc-cong-dan-8.4726856411"],
    ["gdcd-9", 9, "gdcd", "Giáo dục công dân 9", "sgk-giao-duc-cong-dan-9.4714947143"],
    ["ls-10", 10, "lich-su", "Lịch sử 10", "sgk-lich-su-10.4755748913"],
    ["cdls-10", 10, "lich-su", "Chuyên đề học tập Lịch sử 10", "sgk-chuyen-de-hoc-tap-lich-su-10.4755634780"],
    ["ls-11", 11, "lich-su", "Lịch sử 11", "sgk-lich-su-11.4720315375"],
    ["cdls-11", 11, "lich-su", "Chuyên đề học tập Lịch sử 11", "sgk-chuyen-de-hoc-tap-lich-su-11.4720332514"],
    ["ls-12", 12, "lich-su", "Lịch sử 12", "sgk-lich-su-12.4714903732"],
    ["cdls-12", 12, "lich-su", "Chuyên đề học tập Lịch sử 12", "sgk-chuyen-de-hoc-tap-lich-su-12.4701661756"],
    ["dl-10", 10, "dia-li", "Địa lí 10", "sgk-dia-li-10.4700970617"],
    ["cddl-10", 10, "dia-li", "Chuyên đề học tập Địa lí 10", "sgk-chuyen-de-hoc-tap-dia-li-10.4700990179"],
    ["dl-11", 11, "dia-li", "Địa lí 11", "sgk-dia-li-11.4720361879"],
    ["cddl-11", 11, "dia-li", "Chuyên đề học tập Địa lí 11", "sgk-chuyen-de-hoc-tap-dia-li-11.4720281603"],
    ["dl-12", 12, "dia-li", "Địa lí 12", "sgk-dia-li-12.4847747175"],
    ["cddl-12", 12, "dia-li", "Chuyên đề học tập Địa lí 12", "sgk-chuyen-de-hoc-tap-dia-li-12.4755858537"],
    ["ktpl-10", 10, "gdktpl", "Giáo dục Kinh tế và Pháp luật 10", "sgk-giao-duc-kinh-te-va-phap-luat-10.4756644900"],
    ["cdktpl-10", 10, "gdktpl", "Chuyên đề học tập GDKT và PL 10", "sgk-chuyen-de-hoc-tap-giao-duc-kinh-te-va-phap-luat-10.4715360345"],
    ["ktpl-11", 11, "gdktpl", "Giáo dục Kinh tế và Pháp luật 11", "sgk-giao-duc-kinh-te-va-phap-luat-11.4720430286"],
    ["cdktpl-11", 11, "gdktpl", "Chuyên đề học tập GDKT và PL 11", "sgk-chuyen-de-hoc-tap-giao-duc-kinh-te-va-phap-luat-11.4720833913"],
    ["ktpl-12", 12, "gdktpl", "Giáo dục Kinh tế và Pháp luật 12", "sgk-giao-duc-kinh-te-va-phap-luat-12.4714912573"],
    ["cdktpl-12", 12, "gdktpl", "Chuyên đề học tập GDKT và PL 12", "sgk-chuyen-de-hoc-tap-giao-duc-kinh-te-va-phap-luat-12.4714920788"]
  ];
  const sgk = Object.fromEntries((window.L360_SGK || []).map((b) => [b.id, b]));
  const books = {};
  R.forEach(([id, grade, subject, title, slug]) => {
    const s = sgk[id] || {};
    books[id] = { id, grade, subject, title, reader: TH + slug, off: s.off != null ? s.off : null, items: s.items || [], cd: id.startsWith("cd") };
  });

  // Sách các môn mở rộng: có đường dẫn, chưa có mục lục bài (danh sách bài lấy từ Phụ lục 1 của tổ khi đã tải lên).
  const stt = {};
  (window.L360_SGK_KHAC || []).forEach(([grade, subject, title, slug]) => {
    const cd = /^Chuyên đề/.test(title), g = `${cd ? "cd-" : ""}${subject}-${grade}`;
    const id = `${g}-${(stt[g] = (stt[g] || 0) + 1)}`;
    if (!books[id]) books[id] = { id, grade, subject, title, reader: TH.replace(/doc-sach\/$/, /^page-/.test(slug) ? "" : "chi-tiet-sach/") + slug, off: null, items: [], cd };
  });

  (window.L360_SGK || []).filter((b) => b.subject === "gddp").forEach((b) => (books[b.id] = Object.assign({ cd: false, reader: "", local: true }, b, { reader: "" })));

  /* Mục lục các môn chưa có Phụ lục 1 trên ứng dụng: js/data/mucluc.js, chỉ nạp ở trang soạn bài và thư viện.
     Sách có "kiem" là mục lục chưa được tổ đối chiếu với sách in; bài có "kiem" là tên cần xem lại kĩ. */
  function napMucLuc() {
    Object.entries(window.L360_MUCLUC || {}).forEach(([id, t]) => {
      const b = books[id];
      if (!b || (b.items || []).length) return;
      const phan = (window.L360_PHAN || {})[b.subject];
      if (phan) b.phan = phan[b.grade <= 9 ? "thcs" : "thpt"];
      b.kiem = true;
      b.items = String(t).split("\n").map((d) => d.trim()).filter(Boolean).map((d) => {
        if (d[0] === "#") return ["C", d.slice(1).trim(), null];
        const kiem = d[0] === "?";
        const m = (kiem ? d.slice(1) : d).match(/^(@|Unit )?(\d+[a-z]?)\s+(.+)$/);
        return m ? ["B", (m[1] === "@" ? "Chủ đề " : m[1] || "") + m[2], m[3], null, null, kiem] : null;
      }).filter(Boolean);
    });
  }
  napMucLuc();

  /* ---------- EduHistory Studio (video Lịch sử 6–9) ---------- */
  const onPages = /(^|\.)hieunh39\.github\.io$/.test(location.hostname);
  const EDU = onPages ? "/EduHistory-Studio/" : "https://hieunh39.github.io/EduHistory-Studio/";
  let edu = window.L360_EDU || { bai: [], tap: [] };
  const eduTap = () => Object.fromEntries((edu.tap || []).map((t) => [t[0], { ma: t[0], bai: t[1], ten: t[2], sec: t[3], doc: !!t[4], hoi: t[5], co: !!t[6] }]));
  let tapMap = eduTap();
  const Edu = {
    base: EDU,
    home: EDU,
    video: (ma) => `${EDU}videos/${ma}.mp4`,
    page: (ma) => `${EDU}tap/${ma}.html`,
    poster: (ma) => `${EDU}du-lieu/anh-bia/${ma}.jpg`,
    tap: (ma) => tapMap[ma] || null,
    forBai: (baiId) => (edu.tap || []).filter((t) => t[1] === baiId && t[6]).map((t) => tapMap[t[0]]),
    // Đọc bản mới nhất (thêm video mới không cần cập nhật Lesson 360).
    async refresh() {
      try {
        const r = await fetch(EDU + "du-lieu/thu-vien.json", { cache: "no-cache" });
        if (!r.ok) return;
        const T = await r.json();
        edu = {
          bai: T.bai.map((b) => [b.id, b.lop, b.nhan, b.ten, b.chuong, b.trang_in]),
          tap: T.tap.map((t) => [t.ma, t.bai, t.ten_tap, Math.round((t.video && t.video.thoi_luong) || 0), t.huong === "doc" ? 1 : 0, t.so_cau_hoi || 0, t.trang_thai === "co-video" ? 1 : 0])
        };
        tapMap = eduTap();
        buildLsdl();
      } catch (e) {}
    }
  };
  L360.Edu = Edu;

  // Phần Lịch sử trong SGK Lịch sử và Địa lí 6–9: lấy mục lục từ EduHistory (đã đối chiếu số trang in).
  const lsParts = {};
  function buildLsdl() {
    [6, 7, 8, 9].forEach((g) => {
      const items = [];
      let ch = null;
      (edu.bai || [])
        .filter((b) => b[1] === g)
        .forEach((b) => {
          if (b[4] && b[4] !== ch) {
            ch = b[4];
            items.push(["C", ch, null]);
          }
          const so = String(b[2]).replace(/^Bài\s*/i, "");
          items.push(["B", /^Chủ đề/i.test(b[2]) ? b[2] : so, b[3], b[5], b[0]]);
        });
      lsParts[g] = items;
    });
  }
  buildLsdl();

  /* ---------- Bài học ---------- */
  const lessonKey = (bookId, so) => `${bookId}:${so}`;
  // Danh sách sách cho một môn – lớp (phân môn của sách LS&ĐL được tách riêng).
  function booksFor(subject, grade) {
    grade = Number(grade);
    if (grade <= 9 && (subject === "lich-su" || subject === "dia-li")) {
      const b = books["lsdl-" + grade];
      if (!b) return [];
      if (subject === "lich-su") return [Object.assign({}, b, { id: b.id, part: "ls", title: b.title + " – phần Lịch sử", items: lsParts[grade] || [] })];
      const dl = (sgk["lsdl-dl-" + grade] || {}).items || [];
      return [Object.assign({}, b, { part: "dl", title: b.title + " – phần Địa lí", items: dl, off: (sgk["lsdl-dl-" + grade] || {}).off != null ? sgk["lsdl-dl-" + grade].off : b.off })];
    }
    if (subject === "gddp")
      return (window.L360_SGK || [])
        .filter((b) => b.subject === "gddp" && b.grade === grade)
        .map((b) => Object.assign({ cd: false, reader: "", local: true }, b, { reader: "" }));
    return u
      .vals(books)
      .filter((b) => b.subject === subject && b.grade === grade)
      .sort((a, b) => (a.cd ? 1 : 0) - (b.cd ? 1 : 0) || a.id.localeCompare(b.id));
  }
  function lessonsOfBook(b) {
    const out = [];
    let chuong = "";
    (b.items || []).forEach((it) => {
      if (it[0] === "C") chuong = it[1];
      else {
        const so = String(it[1]);
        const keySo = b.part ? `${b.part}-${so}` : so;
        const isCd = /^CĐ/.test(so) || /^Chủ đề/.test(so);
        out.push({
          key: lessonKey(b.id, keySo),
          bookId: b.id,
          part: b.part || "",
          so,
          ten: it[2],
          trang: it[3],
          edu: it[4] || null,
          chuong,
          kiem: !!it[5],
          phan: b.phan || null,
          label: /^Unit \d/.test(so) ? `${so}. ${it[2]}` : so === "Chủ đề" ? `Chủ đề. ${it[2]}` : isCd ? `${so.replace(/^CĐ\s*/, "Chuyên đề ")}. ${it[2]}` : /^\d/.test(so) ? `Bài ${so}. ${it[2]}` : it[2]
        });
      }
    });
    return out;
  }
  /* Phụ lục 1 đôi khi dồn mô tả cả bài vào một ô ("Mục I… Tiết 2: Mục II… Tiết 3, 4: Mục III…").
     Trả mô tả về đúng từng tiết; tiết không có mô tả riêng thì để trống. */
  const TACH_TIET = /(?:^|[\s.;,(])Tiết\s*(\d{1,2}(?:\s*(?:,|–|-|và)\s*\d{1,2})*)\s*[:.]\s*/i;
  function chiaTiet(ts) {
    ts = ts || [];
    if (ts.length < 2 || !ts.some((t) => TACH_TIET.test(String(t.noiDung || "")))) return ts;
    const rieng = {}, chia = {};
    ts.forEach((t, i) => {
      const p = String(t.noiDung || "").trim().split(new RegExp(TACH_TIET.source, "gi"));
      if (p[0].trim()) rieng[i] = p[0].trim();
      for (let j = 1; j < p.length; j += 2) {
        const so = (p[j].match(/\d+/g) || []).map(Number);
        const ds = /[–-]/.test(p[j]) && so.length === 2 ? Array.from({ length: Math.max(1, so[1] - so[0] + 1) }, (_, x) => so[0] + x) : so;
        ds.forEach((n) => {
          // Số tiết nhỏ hơn vị trí của ô: phần này đánh số lại từ đầu (hai bài nằm chung một bảng).
          const o = n - 1 >= i ? n - 1 : i + n - 1;
          const nd = String(p[j + 1] || "").trim();
          if (nd && o < ts.length && chia[o] == null) chia[o] = nd;
        });
      }
    });
    return ts.map((t, i) => Object.assign({}, t, { noiDung: rieng[i] || chia[i] || "" }));
  }

  const Curr = {
    levels,
    chiaTiet,
    napMucLuc,
    subjects,
    future,
    books,
    subject: (id) => subjects.find((s) => s.id === id) || null,
    subjectName(id, grade) {
      const s = Curr.subject(id);
      if (!s) return id || "";
      return Number(grade) <= 9 && s.thcsName ? s.thcsName : s.name;
    },
    levelOf: (grade) => (Number(grade) <= 9 ? "thcs" : "thpt"),
    gradesFor(subjectId) {
      const s = Curr.subject(subjectId);
      if (!s) return [];
      return levels.filter((l) => s.levels.includes(l.id)).flatMap((l) => l.grades);
    },
    booksFor,
    // Tên ngắn trên nút chọn sách: bỏ phần "Môn lớp" đã hiện ở trên.
    bookShort: (b) => (b.local ? "Tỉnh " + ((b.title.match(/tỉnh (.+?) –/) || [])[1] || b.title) : /^Chuyên đề/.test(b.title) ? b.title.replace(/^(Chuyên đề) học tập .*?( – .+)?$/, "$1$2") : b.title.replace(/^.*?(tập một|tập hai)(.*)$/i, (m, x) => x[0].toUpperCase() + x.slice(1)).replace(/^.+? \d+ – /, "")),
    lessons(subject, grade) {
      return booksFor(subject, grade).map((b) => ({ book: b, lessons: lessonsOfBook(b) }));
    },
    lesson(key) {
      if (!key) return null;
      const [bookId, so] = String(key).split(":");
      const base = books[bookId];
      if (!base) return null;
      const part = so && /^(ls|dl)-/.test(so) ? so.slice(0, 2) : "";
      const subj = base.subject === "lsdl" ? (part === "dl" ? "dia-li" : "lich-su") : base.subject;
      const list = booksFor(subj, base.grade).flatMap(lessonsOfBook);
      const l = list.find((x) => x.key === key);
      return l ? Object.assign({ subject: subj, grade: base.grade, bookTitle: base.title }, l) : null;
    },
    // Độ lệch trang do tổ chuyên môn chỉnh lại (lưu trên máy chủ, ưu tiên hơn số đo sẵn).
    OFF: {},
    async loadOffsets() {
      try {
        const S = L360.store;
        if (!S) return;
        await S.ready;
        const v = await S.get("sgkOff");
        if (v && typeof v === "object") Object.assign(Curr.OFF, v);
      } catch (e) {}
    },
    async setOffset(bookId, off) {
      Curr.OFF[bookId] = off;
      await L360.store.set(`sgkOff/${bookId}`, off);
    },
    offOf(bookId, part) {
      const k = bookId + (part ? "-" + part : "");
      if (Curr.OFF[k] != null) return Curr.OFF[k];
      const b = books[bookId];
      if (!b) return null;
      if (part) {
        const pb = booksFor(b.subject === "lsdl" ? (part === "dl" ? "dia-li" : "lich-su") : b.subject, b.grade).find((x) => x.id === bookId && (x.part || "") === part);
        if (pb && pb.off != null) return pb.off;
      }
      return b.off;
    },
    // Đường dẫn mở đúng trang SGK (nếu đã đo độ lệch trang của sách).
    sgkUrl(bookId, trang) {
      const b = books[bookId];
      if (!b) return "";
      const part = typeof trang === "object" ? trang : null;
      const p = part ? part.trang : trang;
      const ov = Curr.OFF[bookId + (part && part.part ? "-" + part.part : "")];
      const off = ov != null ? ov : part && part.off != null ? part.off : b.off;
      if (p != null && off != null) return `${b.reader}#page=${Math.max(0, p + off)}`;
      return b.reader;
    },
    lessonUrl(l) {
      if (!l) return "";
      const b = booksFor(l.subject || (books[l.bookId] || {}).subject, (books[l.bookId] || {}).grade).find((x) => x.id === l.bookId && (x.part || "") === (l.part || ""));
      const off = b ? b.off : (books[l.bookId] || {}).off;
      return Curr.sgkUrl(l.bookId, { trang: l.trang, off, part: l.part || "" });
    },
    // Tổ trưởng/quản trị chỉnh độ lệch khi link mở sai trang: nhập số trang in đang hiện.
    async fixPage(l) {
      const cur = Curr.offOf(l.bookId, l.part);
      const shown = prompt(`Link đang mở SGK "${(books[l.bookId] || {}).title || ""}". Trang SGK cần mở là trang ${l.trang}.\nTrên trang đọc sách, số trang in (ở chân trang) đang hiện là bao nhiêu?`, String(l.trang));
      if (shown == null || !/^\d+$/.test(shown.trim())) return false;
      const d = Number(l.trang) - Number(shown.trim());
      if (!d) return false;
      const k = l.bookId + (l.part ? "-" + l.part : "");
      await Curr.setOffset(k, (cur || 0) + d);
      return true;
    },
    eduVideos: (l) => (l && l.edu ? Edu.forBai(l.edu) : [])
  };
  L360.Curr = Curr;
  Curr.loadOffsets();

  /* ---------- Nguồn video (EduHistory, YouTube, tệp mp4) ---------- */
  L360.videoSource = (b) => {
    const src = (b && (b.edu || b.src || b.url || b.youtube)) || "";
    const t = Number(b && b.start) || 0;
    const t2 = Number(b && b.end) || 0;
    const edm = String(src).match(/^L\d-[A-Z0-9]+-\d{2}$/i) || (b && b.edu);
    if (edm) {
      const ma = b.edu || src;
      const tp = Edu.tap(ma) || {};
      return {
        kind: "mp4",
        url: Edu.video(ma),
        page: Edu.page(ma),
        poster: Edu.poster(ma),
        vertical: tp.doc !== false,
        title: tp.ten || ma,
        embed: `<video src="${u.esc(Edu.video(ma))}" poster="${u.esc(Edu.poster(ma))}" playsinline controls preload="metadata"></video>`
      };
    }
    const yt = String(src).match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([A-Za-z0-9_-]{11})/);
    if (yt)
      return {
        kind: "youtube",
        id: yt[1],
        url: `https://www.youtube.com/watch?v=${yt[1]}`,
        page: `https://www.youtube.com/watch?v=${yt[1]}${t ? "&t=" + t : ""}`,
        poster: `https://i.ytimg.com/vi/${yt[1]}/hqdefault.jpg`,
        embed: `<iframe src="https://www.youtube-nocookie.com/embed/${yt[1]}?rel=0&enablejsapi=1${t ? "&start=" + t : ""}${t2 > t ? "&end=" + t2 : ""}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`
      };
    if (/\.(mp4|webm)(\?|$)/i.test(src)) return { kind: "mp4", url: src, page: src, embed: `<video src="${u.esc(src)}" playsinline controls preload="metadata"></video>` };
    return { kind: "link", url: src, page: src };
  };
})();
