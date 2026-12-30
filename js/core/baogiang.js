/* Báo giảng CSDL: điền cột "Tiết theo PPCT" vào template báo giảng tuần của giáo viên.
   - Nguồn: Syllabus CSDL của trường (quản trị viên tải lên mỗi năm; có sẵn bản năm 2026–2027),
     kèm Syllabus HĐTN-HN (kiểu tiết GVCN/GVBM).
   - Quy tắc: báo lần lượt theo từng tuần; mỗi tiết của một lớp chỉ báo một lần (đối chiếu với SỔ các tuần khác);
     GDĐP, HĐTN-HN, Mĩ thuật, Âm nhạc, Thể chất, Tin học kiểm tra tại lớp: báo tiết kiểm tra như tiết thường;
     các môn còn lại kiểm tra tập trung: không báo tiết kiểm tra giữa kì, cuối kì.
   - Môn có tiết tự học, tăng cường (mã TH… : Toán, Ngữ văn, môn tự chọn lớp 12): hai dãy số chạy riêng. Mỗi tuần báo đủ số tiết chính khoá
     theo bảng phân chia số tiết của trường trước, các tiết còn lại trong tuần mới lần lượt là TH. Tuần mất tiết thì số thứ tự lùi sang tuần sau, không báo dồn:
     tuần sau vẫn đúng số tiết chính khoá ấy rồi tới TH. Chỉ khi theo nhịp đó không kịp xong chính khoá trong học kì thì mới báo thêm (BG.fill, L.mucC).
     Báo hết tiết chính khoá của học kì I (theo bảng số tiết) thì các tiết còn lại của học kì I là TH; tuần 19 mới sang tiết của học kì II.
   - Phân chia số tiết (BG.soTiet): số tiết chính khoá, TH mỗi tuần của từng khối – môn. Dùng để tách TH và để tính bù tuần chưa có trong sổ
     (Lịch sử, Địa lí THCS đổi số tiết theo từng chặng tuần nên không đếm theo thời khoá biểu của tuần khác được).
   - HĐTN-HN: mỗi tuần đúng 3 tiết của Syllabus. Tuần n gồm tiết thứ 3n−2, 3n−1, 3n: tiết ĐẦU là của giáo viên chủ nhiệm,
     hai tiết sau là của giáo viên bộ môn. Ai có HĐTN ở tiết 1 sáng thứ Hai thì mặc định là chủ nhiệm lớp đó.
     Vì vậy tiết HĐTN tính theo SỐ TUẦN, không đếm nối tiếp (đếm nối tiếp sẽ chậm cả dãy khi thiếu một tuần).
   - Sổ báo giảng: mỗi tuần một bản (reports/<uid>/<năm>/T<tuần>), gồm tuần làm trên web và tệp tuần cũ nạp vào.
     Làm lại một tuần thì bản cũ của chính tuần đó không tính. Thiếu tuần ở giữa thì báo và tính bù theo thời khoá biểu.
   - Kết quả: tệp Excel GIỮ NGUYÊN template (chỉ ghi vào các ô cần điền) để tải thẳng lên CSDL. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const S = () => L360.store;

  const norm = (s) =>
    String(s == null ? "" : s)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D")
      .toLowerCase()
      .replace(/\s+/g, " ")
      .trim();
  // Kiểm tra giữa kì, cuối kì: sáu môn này làm ngay tại lớp nên tiết kiểm tra báo như tiết thường.
  // Các môn còn lại kiểm tra tập trung, diễn ra ngoài thời khoá biểu của lớp nên không báo tiết kiểm tra.
  const KT_LOP = /^(gddp|giao duc (cua )?dia phuong|noi dung giao duc (cua )?dia phuong|hdtn|hoat dong trai nghiem|mi thuat|my thuat|am nhac|nghe thuat|giao duc the chat|gdtc|the duc|vovinam|tin hoc)/;
  const skipKT = (mon) => !KT_LOP.test(norm(mon));
  // Tiết kiểm tra giữa kì, cuối kì: mã KTGHK…, KTCHK…, hoặc Syllabus chỉ ghi ở tên tiết (Công nghệ, Tin học 6–9, Tiếng Anh)
  const isKT = (row) => {
    if (/^KT/i.test(row[0])) return true;
    const t = norm(row[1]);
    if (/^(kiem tra|danh gia) (giua|cuoi)/.test(t)) return !/chu de|bao cao|du an/.test(t);
    return /^(((1st|2nd)[ -])?(mid-|final )?term test|semester \d final test|final exam)\b/.test(t) && !/correction|feedback|revision|review/.test(t);
  };
  const isTH = (row) => /^TH\d/i.test(row[0]);
  const isHDTN = (mon) => /^(hdtn|hoat dong trai nghiem)/.test(norm(mon));
  // Tiết 1 buổi sáng thứ Hai (chào cờ – sinh hoạt dưới cờ) là tiết của giáo viên chủ nhiệm.
  const isMonFirst = (row) => thuOf(row.thu) === "2" && /^sang/.test(norm(row.buoi)) && Number(String(row.tkb || "").replace(/[^\d]/g, "")) === 1;
  const khoiOf = (lop) => {
    const m = String(lop || "").match(/^\s*(\d{1,2})/);
    return m ? Number(m[1]) : 0;
  };
  const fbKey = (s) => String(s).replace(/[.#$/[\]]/g, "_");
  // Tên lớp và mã tiết viết khác nhau giữa các tệp ("10a2 ", "15.0", "Tiết 15") phải về cùng một dạng
  const lopOf = (l) => String(l || "").replace(/\s+/g, "").toUpperCase();
  const maOf = (c) => String(c == null ? "" : c).trim().replace(/^ti[eế]t\s*/i, "").replace(/^(\d+)\.0+$/, "$1").replace(/^0+(\d)/, "$1").toUpperCase();
  const keyOf = (khoi, mon, lop) => `${khoi}|${mon}|${lopOf(lop)}`;
  const THAY = /^(day thay|lap gio)$/;
  const HK1 = 18; // số tuần học kì I
  const NGHI = ["nghi day", "nghi le"];
  // "2", "Thứ 2", "Thứ 2 30/11/2026" (tệp xuất từ CSDL) → "2"; "Chủ nhật" → "CN"
  const thuOf = (v) => {
    const n = norm(v);
    const m = n.match(/^(?:thu )?([2-7])(?!\d|\/)/);
    return m ? m[1] : /^(cn|chu nhat)/.test(n) ? "CN" : String(v || "").trim();
  };

  // Tên môn viết khác nhau giữa bảng số tiết, Syllabus và template ("Ngữ Văn", "GDKT&PL"…) → một dạng
  const tenMon = (m) => norm(m).replace(/\bly\b/g, "li").replace(/\s*[,&-]\s*/g, " ").replace(/\s+va\s+/g, " ");
  // Một dòng trong bảng kế hoạch của trường → các môn trong Syllabus: [môn, "c" | "th", chia cho]
  const TU_CHON = ["Vật lí", "Hóa học", "Sinh học", "Tin học", "Lịch sử", "Địa lí", "GDKT&PL", "Tiếng Anh"];
  function monCuaBang(ten, khoi) {
    const n = norm(ten), c = (...ds) => ds.map((m) => [m, "c"]);
    if (/^tu hoc|^tang cuong/.test(n)) return /tu chon|thi tn/.test(n) ? TU_CHON.map((m) => [m, "th", 2]) : /toan/.test(n) ? [["Toán", "th"]] : /ngu van|tieng viet/.test(n) ? [[khoi > 5 ? "Ngữ văn" : "Tiếng Việt", "th"]] : [];
    if (/^chuyen de/.test(n)) return ["Toán", "Vật lí", "Hóa học", "Ngữ văn", "Lịch sử", "Địa lí"].map((m) => ["Chuyên đề " + m, "c", 3]);
    if (/^lich su va dia li/.test(n) && khoi > 5) return /\(lich su\)/.test(n) ? c("Lịch sử") : /\(dia li\)/.test(n) ? c("Địa lí") : [];
    if (/oxford/.test(n)) return khoi > 9 ? c("Oxford Insight Elementary", "Oxford Insight Pre-Intermediate", "Oxford Insight Intermediate", "Oxford Insight Upper-Intermediate", "Oxford Insight Advanced") : khoi > 5 ? c("Oxford Solutions") : c("Oxford");
    if (/supplementary|bo tro/.test(n)) return c("Supplementary English");
    if (/^fge english/.test(n)) return c("Tiếng Anh (Năng khiếu Anh)");
    if (/^fge math/.test(n)) return c("Toán (Năng khiếu Anh)");
    if (/^fge scien/.test(n)) return c("Khoa học (Năng khiếu Anh)");
    if (/^smart/.test(n)) return /coding/.test(n) ? c("Coding") : /robot/.test(n) ? c("Robotics") : /ai/.test(n) ? c("Dự án AI") : /stem/.test(n) ? c("STEM") : [];
    if (/^giao duc cong dan/.test(n)) return c("GDCD");
    if (/^giao duc dia phuong/.test(n)) return c("GDĐP");
    if (/^giao duc the chat/.test(n)) return c("Giáo dục thể chất");
    if (/^giao duc quoc phong/.test(n)) return c("GDQP-AN");
    if (/am nhac/.test(n)) return c("Âm nhạc");
    if (/mi thuat|my thuat/.test(n)) return c("Mĩ thuật");
    if (/^(hd tnhn|hoat dong trai nghiem)/.test(n)) return c("HĐTN");
    if (/^hoa hoc ?\/ ?dia li/.test(n)) return c("Hóa học", "Địa lí");
    if (/^sinh hoc ?\/ ?giao duc kt/.test(n)) return c("Sinh học", "GDKT&PL");
    if (/^tieng anh/.test(n)) return c("Tiếng Anh");
    if (/^khoa hoc tu nhien/.test(n)) return khoi > 7 ? [] : c("Khoa học Tự nhiên");
    if (/^mon thi thu/.test(n)) return [];
    return c(ten.replace(/\s+/g, " "));
  }

  const BG = {
    norm,
    skipKT,
    isKT,
    isTH,
    isHDTN,
    isMonFirst,
    khoiOf,
    keyOf,
    thuOf,
    maOf,
    HK1,
    cache: {},
    yearOf(d) {
      d = d || new Date();
      const y = d.getFullYear();
      return d.getMonth() >= 7 ? `${y}-${y + 1}` : `${y - 1}-${y}`;
    },

    /* ---------- Syllabus ---------- */
    // Đọc tệp Syllabus (định dạng CSDL hoặc HĐTN-HN) → { kind, docs: {khoi: {mon: rows}} | styles: {khoi: {tiet: style}} }.
    async parseSyllabus(file) {
      await u.loadScript("js/vendor/xlsx.full.min.js");
      const wb = window.XLSX.read(await file.arrayBuffer(), { type: "array" });
      const sh = wb.Sheets["Sheet1"] || wb.Sheets[wb.SheetNames[0]];
      const rows = window.XLSX.utils.sheet_to_json(sh, { header: 1, raw: false, defval: "" });
      const head = (rows[0] || []).map(norm);
      const s = (v) => String(v == null ? "" : v).trim().replace(/\.0$/, "");
      if (head.includes("session") && head.includes("style")) {
        const ig = head.indexOf("grade"), is = head.indexOf("session"), it = head.indexOf("style"), isub = head.indexOf("subject code");
        const styles = {};
        rows.slice(1).forEach((r) => {
          const k = Number(s(r[ig])) || 0;
          // Tệp HĐTN-HN của một số khối chứa cả các môn khác: chỉ lấy dòng môn HĐTN-HN.
          if (!k || !s(r[is]) || !s(r[it]) || (isub >= 0 && !/hdtn/.test(norm(r[isub])))) return;
          (styles[k] = styles[k] || {})[s(r[is])] = s(r[it]).toUpperCase();
        });
        return { kind: "hdtn", styles, name: file.name };
      }
      const col = (re) => head.findIndex((h) => re.test(h));
      const iK = col(/^ten khoi|^khoi/), iM = col(/^ten mon/), iT = col(/^tiet theo ppct/), iN = col(/^ten bai/), iO = col(/^thu tu/), iH = col(/^hoc ky/);
      if (iM < 0 || iT < 0) throw new Error("Tệp không đúng mẫu Syllabus CSDL (cần các cột Tên khối, Tên môn học, Tiết theo PPCT, Tên bài dạy, Thứ tự, Học kỳ).");
      const docs = {};
      rows.slice(1).forEach((r) => {
        const k = khoiOf(String(r[iK]).replace(/[^\d]/g, "")) || Number(String(r[iK]).replace(/[^\d]/g, "")) || 0;
        const mon = s(r[iM]);
        const t = s(r[iT]);
        if (!k || !mon || !t) return;
        ((docs[k] = docs[k] || {})[mon] = docs[k][mon] || []).push([t, s(r[iN]), Number(s(r[iO])) || 0, Number(s(r[iH])) || s(r[iH])]);
      });
      Object.values(docs).forEach((m) => Object.values(m).forEach((list) => list.sort((a, b) => a[2] - b[2])));
      return { kind: "csdl", docs, name: file.name };
    },
    // Ghép kiểu tiết GVCN/GVBM của HĐTN vào Syllabus.
    mergeStyles(doc, styles) {
      Object.keys(doc.mon || {}).forEach((mon) => {
        if (!isHDTN(mon)) return;
        doc.mon[mon].forEach((r) => {
          if (styles[r[0]]) r[4] = styles[r[0]];
          else if (r.length > 4) r.length = 4;
        });
      });
      return doc;
    },
    // Syllabus một khối: bản quản trị viên đã tải lên (máy chủ) → bản có sẵn của năm học.
    async syllabus(nam, khoi) {
      const ck = `${nam}/${khoi}`;
      if (BG.cache[ck] !== undefined) return BG.cache[ck];
      let doc = null;
      try {
        await S().ready;
        doc = await S().get(`baogiang/syllabus/${nam}/K${khoi}`);
      } catch (e) {}
      if (!doc)
        try {
          const r = await fetch(`data/baogiang/${nam}/K${khoi}.json`, { cache: "no-cache" });
          if (r.ok) doc = await r.json();
        } catch (e) {}
      if (doc && doc.mon) Object.keys(doc.mon).forEach((m) => (doc.mon[m] = Object.values(doc.mon[m] || {}).map((r) => (Array.isArray(r) ? r : Object.values(r)))));
      return (BG.cache[ck] = doc || null);
    },
    async saveSyllabus(nam, khoi, doc) {
      await S().set(`baogiang/syllabus/${nam}/K${khoi}`, doc);
      BG.cache[`${nam}/${khoi}`] = doc;
    },
    async syllabusIndex(nam) {
      const out = {};
      try {
        const r = await fetch(`data/baogiang/${nam}/index.json`, { cache: "no-cache" });
        if (r.ok) (await r.json()).khoi.forEach((k) => (out[k.khoi] = { khoi: k.khoi, rows: k.rows, mon: k.mon, nguon: "Bản có sẵn năm học" }));
      } catch (e) {}
      try {
        await S().ready;
        const v = await S().get(`baogiang/syllabus/${nam}`);
        u.entries(v || {}).forEach(([k, d]) => {
          const kk = Number(String(k).replace(/\D/g, ""));
          if (!/^K\d+$/.test(k)) return;
          const mons = Object.keys(d.mon || {});
          out[kk] = { khoi: kk, rows: mons.reduce((a, m) => a + Object.keys(d.mon[m] || {}).length, 0), mon: mons, nguon: d.nguon || "Quản trị viên tải lên", up: d.up };
        });
      } catch (e) {}
      return Object.values(out).sort((a, b) => a.khoi - b.khoi);
    },
    // Kiểu tiết HĐTN (GVCN, GVBM, WELL…) của từng dòng. Dòng chưa có kiểu (ví dụ học kì chưa có trong tệp HĐTN-HN)
    // được suy theo nhịp tuần của các dòng đã có – mỗi tuần 3 tiết, cùng vị trí trong tuần thì cùng kiểu –
    // chỉ khi nhịp đó đúng với mọi dòng đã có kiểu.
    // Tệp không ghi kiểu tiết: quy ước mỗi chu kì 3 tiết (tính từ tiết 1, mọi khối) – tiết đầu là GVCN, 2 tiết sau là GVBM
    // (tiết 1, 4, 7… GVCN; 2, 3, 5, 6… GVBM). Tệp có ghi chú GVCN/GVBM/WELL thì theo ghi chú.
    stylesOf(rows) {
      const per = {};
      let same = true;
      (rows || []).forEach((r, i) => {
        if (!r[4]) return;
        const k = i % 3;
        if (per[k] && per[k] !== r[4]) same = false;
        per[k] = per[k] || r[4];
      });
      const conv = (i) => (i % 3 === 0 ? "GVCN" : "GVBM");
      return (rows || []).map((r, i) => (r[4] ? { s: r[4] } : same && per[i % 3] ? { s: per[i % 3], guess: true } : { s: conv(i), guess: true, conv: true }));
    },
    // Tìm danh sách tiết của một môn trong Syllabus (tên môn trong template có thể khác chữ hoa/thường).
    monList(doc, mon) {
      if (!doc || !doc.mon) return null;
      if (doc.mon[mon]) return { name: mon, rows: doc.mon[mon] };
      const n = norm(mon);
      const y = (t) => t.replace(/\bly\b/g, "li").replace(/\s*[,&-]\s*/g, " ");
      const k = Object.keys(doc.mon).find((m) => norm(m) === n) || (isHDTN(mon) && Object.keys(doc.mon).find(isHDTN)) || Object.keys(doc.mon).find((m) => y(norm(m)) === y(n)) || Object.keys(doc.mon).find((m) => norm(m).replace(/&/g, " va ") === n.replace(/&/g, " va "));
      return k ? { name: k, rows: doc.mon[k] } : null;
    },

    /* ---------- Phân chia số tiết (kế hoạch giáo dục của trường) ----------
       { v, nam, nguon, up, khoi: { 7: { "Địa lí": { c: [[1, 4, 1], [5, 9, 2]…], th: [] } } }, lop: { "6E": { "Toán": { th: [] } } } }
       Mỗi khoảng: [từ tuần, đến tuần, số tiết mỗi tuần]. c: chính khoá · th: tự học, tăng cường. "lop" ghi riêng cho các lớp có tên bắt đầu như vậy. */
    async soTietDoc(nam) {
      const ck = `st/${nam}`;
      if (BG.cache[ck] !== undefined) return BG.cache[ck];
      let doc = null;
      try {
        await S().ready;
        doc = await S().get(`baogiang/syllabus/${nam}/SOTIET`);
        if (doc && doc.json) doc = Object.assign(JSON.parse(doc.json), { up: doc.up, nguon: doc.nguon, by: doc.by });
      } catch (e) {
        doc = null;
      }
      if (!doc)
        try {
          const r = await fetch(`data/baogiang/${nam}/sotiet.json`, { cache: "no-cache" });
          if (r.ok) doc = await r.json();
        } catch (e) {}
      return (BG.cache[ck] = doc && doc.khoi ? doc : null);
    },
    // Lưu dạng một chuỗi JSON: máy chủ không nhận mảng rỗng và tên môn có dấu "/", "."
    async saveSoTiet(nam, doc) {
      const { up, by, nguon, ...x } = doc;
      await S().set(`baogiang/syllabus/${nam}/SOTIET`, { json: JSON.stringify(x), up: Date.now(), nguon: nguon || "", by: by || "" });
      delete BG.cache[`st/${nam}`];
      return BG.soTietDoc(nam);
    },
    // Số tiết của một lớp trong tuần w: { c, th } hoặc null khi bảng không có môn này
    soTiet(doc, khoi, mon, lop, w) {
      const tim = (o) => {
        if (!o) return null;
        const n = tenMon(mon), k = Object.keys(o).find((x) => x === mon) || Object.keys(o).find((x) => tenMon(x) === n);
        return k ? o[k] : null;
      };
      if (!doc || !doc.khoi) return null;
      const g = tim(doc.khoi[khoi]), rieng = Object.keys(doc.lop || {}).filter((x) => lopOf(lop).startsWith(lopOf(x))).sort((a, b) => b.length - a.length)[0], l = rieng ? tim(doc.lop[rieng]) : null;
      if (!g && !l) return null;
      const m = Object.assign({}, g, l), dem = (ds) => (ds || []).reduce((a, [x, y, n]) => a + (w >= x && w <= y ? n : 0), 0);
      return { c: dem(m.c), th: dem(m.th) };
    },
    // Tổng số tiết từ tuần a đến tuần b
    tongTiet(doc, khoi, mon, lop, a, b) {
      let c = 0, th = 0, co = false;
      for (let w = a; w <= b; w++) {
        const x = BG.soTiet(doc, khoi, mon, lop, w);
        if (x) (co = true), (c += x.c), (th += x.th);
      }
      return co ? { c, th } : null;
    },
    // "4" hoặc "1–4: 2, 5–9: 1" ↔ các khoảng tuần
    docKhoang(t) {
      const ds = [], x = String(t == null ? "" : t).trim();
      if (!x || x === "0") return ds;
      if (/^\d+$/.test(x)) return [[1, 35, Number(x)]];
      x.split(/[,;\n]+/).forEach((p) => {
        const m = p.trim().match(/^(?:tuần\s*)?(\d+)(?:\s*[-–—]\s*(\d+))?\s*[:=]\s*(\d+)$/i);
        if (!m) throw new Error(`Không hiểu "${p.trim()}". Viết như: 4 hoặc 1–18: 1, 19–35: 2`);
        if (Number(m[3])) ds.push([Number(m[1]), Number(m[2] || m[1]), Number(m[3])]);
      });
      return ds;
    },
    vietKhoang: (ds) => (!ds || !ds.length ? "0" : ds.length === 1 && ds[0][0] === 1 && ds[0][1] >= 35 ? String(ds[0][2]) : ds.map(([a, b, n]) => `${a === b ? a : a + "–" + b}: ${n}`).join(", ")),
    /* Đọc tệp Excel phân chia số tiết. Nhận hai kiểu:
       - tệp kế hoạch của trường (trang "KẾ HOẠCH GIÁO DỤC NĂM HỌC…" có cột Lớp – HK1, HK2; bảng "PHÂN BỔ SỐ TIẾT LỊCH SỬ – ĐỊA LÍ" theo chặng tuần;
         bảng "PHÂN PHỐI CHƯƠNG TRÌNH LỚP 8" của KHTN theo từng tuần);
       - bảng gọn tải từ chính trang này: Khối | Môn học | Loại tiết | Từ tuần | Đến tuần | Số tiết mỗi tuần. */
    async parseSoTiet(file) {
      await u.loadScript("js/vendor/xlsx.full.min.js");
      const X = window.XLSX, wb = X.read(await file.arrayBuffer(), { type: "array" });
      const doc = { v: 1, nguon: file.name, khoi: {}, lop: {} }, ghi = [];
      const dat = (kho, k, mon, loai, ds) => {
        // Phần riêng của lớp chỉ giữ những gì có ghi: thiếu thì lấy theo khối, ghi 0 là không học
        const o = ((kho[k] = kho[k] || {})[mon] = kho[k][mon] || (kho === doc.lop ? {} : { c: [], th: [] }));
        o[loai] = ds;
      };
      const gop = (ds) => ds.filter((x) => x[2] > 0).sort((a, b) => a[0] - b[0]).reduce((ra, x) => {
        const c = ra[ra.length - 1];
        if (c && c[2] === x[2] && c[1] + 1 === x[0]) c[1] = x[1];
        else ra.push(x.slice());
        return ra;
      }, []);
      const so = (v) => {
        const m = String(v == null ? "" : v).replace(",", ".").match(/^\s*(\d+(?:\.\d+)?)/);
        return m ? Number(m[1]) : 0;
      };
      const bang = wb.SheetNames.map((n) => {
        const sh = wb.Sheets[n], a = sh && sh["!ref"] ? X.utils.sheet_to_json(sh, { header: 1, raw: true, defval: "", blankrows: true }) : [];
        // Ô gộp: mọi ô trong vùng cùng giá trị với ô đầu
        const g0 = sh && sh["!ref"] ? X.utils.decode_range(sh["!ref"]).s : { r: 0, c: 0 };
        ((sh && sh["!merges"]) || []).forEach((m) => {
          if (m.e.r - m.s.r > 6 || !a[m.s.r - g0.r]) return;
          const v = a[m.s.r - g0.r][m.s.c - g0.c];
          for (let i = m.s.r; i <= m.e.r; i++) for (let j = m.s.c; j <= m.e.c; j++) if (a[i - g0.r] && (a[i - g0.r][j - g0.c] === "" || a[i - g0.r][j - g0.c] == null)) a[i - g0.r][j - g0.c] = v;
        });
        return { n, a };
      });
      const gon = bang.find(({ a }) => a.slice(0, 6).some((h) => h.some((x) => /^khoi/.test(norm(x))) && h.some((x) => /^tu tuan/.test(norm(x)))));
      if (gon) {
        const i = gon.a.findIndex((h) => h.some((x) => /^tu tuan/.test(norm(x)))), h = gon.a[i].map(norm), cot = (re) => h.findIndex((x) => re.test(x));
        const K = cot(/^khoi/), M = cot(/^mon/), L = cot(/^loai/), A = cot(/^tu tuan/), B = cot(/^den tuan/), N = cot(/^so tiet/), R = cot(/^lop/);
        const tam = {};
        gon.a.slice(i + 1).forEach((r) => {
          const k = khoiOf(String(r[K]).replace(/[^\d]/g, "")), mon = String(r[M] || "").trim(), a = so(r[A]), b = so(r[B]) || a;
          if (!k || !mon || !a) return;
          const kho = R >= 0 && String(r[R] || "").trim() ? "lop|" + lopOf(r[R]) : "khoi|" + k, th = L >= 0 && /^(th|tu hoc|tang cuong)/.test(norm(r[L]));
          (tam[`${kho}|${mon}|${th ? "th" : "c"}`] = tam[`${kho}|${mon}|${th ? "th" : "c"}`] || []).push([a, b, so(r[N])]);
        });
        Object.entries(tam).forEach(([k, ds]) => {
          const [kho, x, mon, loai] = k.split("|");
          dat(doc[kho], x, mon, loai, gop(ds));
        });
        if (!Object.keys(doc.khoi).length) throw new Error("Bảng số tiết chưa có dòng nào đủ Khối, Môn học, Từ tuần, Số tiết.");
        return doc;
      }
      // 1. Trang kế hoạch giáo dục từng cấp
      bang.forEach(({ n, a }) => {
        const i = a.findIndex((h) => h.some((x) => /^noi dung giao duc/.test(norm(x))));
        if (i < 0 || !a.slice(0, i + 1).some((h) => /ke hoach giao duc/.test(norm(h[0])))) return;
        const cN = a[i].findIndex((x) => /^noi dung giao duc/.test(norm(x))), lop = a[i + 1] || [], ki = a[i + 2] || [], cot = [];
        let g = "";
        for (let c = cN + 1; c < Math.max(lop.length, ki.length); c++) {
          if (/^lop\s*\d/.test(norm(lop[c]))) g = lop[c];
          const m = norm(g).match(/^lop\s*(\d+)(.*)$/), h = norm(ki[c]).match(/^hk\s*(1|2|ii?)$/);
          if (m && h) cot.push({ c, k: Number(m[1]), e: /nk|nang khieu/.test(m[2]), hk: /^(2|ii)$/.test(h[1]) ? 2 : 1 });
        }
        if (!cot.length) return;
        const tach = new Set(cot.filter((x) => x.e).map((x) => x.k));
        a.slice(i + 3).forEach((r) => {
          const ten = String(r[cN] || "").trim();
          if (!ten || /^tong so/.test(norm(ten)) || /^tong so/.test(norm(r[0]))) return;
          [...new Set(cot.map((x) => x.k))].forEach((k) =>
            monCuaBang(ten, k).forEach(([mon, loai, chia]) => {
              [false, true].forEach((e) => {
                const ds = cot.filter((x) => x.k === k && x.e === e).map((x) => [x.hk === 1 ? 1 : HK1 + 1, x.hk === 1 ? HK1 : 35, Math.round(so(r[x.c]) / (chia || 1))]);
                if (!ds.length) return;
                const v = gop(ds);
                if (!e) v.length && dat(doc.khoi, k, mon, loai, v);
                else if (tach.has(k)) {
                  // Lớp năng khiếu (tên lớp dạng 6E1): chỉ ghi phần khác với lớp toàn diện
                  const cu = ((doc.khoi[k] || {})[mon] || {})[loai] || [];
                  if (JSON.stringify(cu) !== JSON.stringify(v)) dat(doc.lop, k + "E", mon, loai, v);
                }
              });
            })
          );
        });
        ghi.push(n);
      });
      // 2. Lịch sử – Địa lí THCS theo chặng tuần
      bang.forEach(({ a }) => {
        if (!a.slice(0, 3).some((h) => /phan bo so tiet lich su/.test(norm(h.join(" "))))) return;
        const gom = {};
        a.forEach((h, i) => {
          if (norm(h[0]) !== "khoi" || !a[i + 1] || norm(a[i + 1][0]) !== "tuan") return;
          const kh = a[i + 1].map((x) => (norm(x).match(/tuan\s*(\d+)(?:\s*[-–—]\s*(\d+))?/) || []).slice(1).map((y) => (y ? Number(y) : 0)));
          for (let j = i + 2; j < a.length && khoiOf(a[j][0]) >= 1; j++)
            h.forEach((x, c) => {
              const mon = norm(x) === "su" ? "Lịch sử" : norm(x) === "dia" ? "Địa lí" : "";
              if (mon && kh[c] && kh[c][0]) ((gom[`${khoiOf(a[j][0])}|${mon}`] = gom[`${khoiOf(a[j][0])}|${mon}`] || []).push([kh[c][0], kh[c][1] || kh[c][0], so(a[j][c])]));
            });
        });
        Object.entries(gom).forEach(([x, ds]) => {
          const [k, mon] = x.split("|");
          dat(doc.khoi, k, mon, "c", gop(ds));
          Object.keys(doc.lop).forEach((l) => khoiOf(l) === Number(k) && delete doc.lop[l][mon]); // chặng tuần áp dụng cho cả khối
        });
        ghi.push("Lịch sử – Địa lí");
      });
      // 3. KHTN 8, 9 theo từng tuần (Lí, Hoá, Sinh)
      bang.forEach(({ a }) => {
        let k = 0;
        const gom = {};
        a.forEach((h, i) => {
          const m = norm(h.join(" ")).match(/phan phoi chuong trinh lop (\d+)/);
          if (m) k = Number(m[1]);
          if (!k || !/^mon\/? ?tuan/.test(norm(h[0]).replace(/\s*\/\s*/, "/ "))) return;
          for (let j = i + 1; j < a.length && j <= i + 4; j++) {
            const mon = { ly: "Vật lí", li: "Vật lí", hoa: "Hóa học", sinh: "Sinh học" }[norm(a[j][1])];
            if (mon) h.forEach((x, c) => c > 2 && so(x) >= 1 && so(x) <= 35 && /^\d+$/.test(String(x).trim()) && (gom[`${k}|${mon}`] = gom[`${k}|${mon}`] || []).push([so(x), so(x), so(a[j][c])]));
          }
        });
        Object.entries(gom).forEach(([x, ds]) => dat(doc.khoi, x.split("|")[0], x.split("|")[1], "c", gop(ds)));
        if (Object.keys(gom).length) ghi.push("KHTN");
      });
      if (!Object.keys(doc.khoi).length) throw new Error("Không thấy bảng phân chia số tiết trong tệp. Cần trang “Kế hoạch giáo dục năm học” (có Lớp, HK1, HK2) hoặc bảng gọn tải từ trang này.");
      doc.doc = ghi;
      return doc;
    },
    // Bảng gọn để sửa trên Excel rồi tải lại (dùng cho năm học sau)
    async xuatSoTiet(doc, nam) {
      await u.loadScript("js/vendor/xlsx.full.min.js");
      const X = window.XLSX, a = [["Khối", "Lớp (nếu riêng)", "Môn học", "Loại tiết", "Từ tuần", "Đến tuần", "Số tiết mỗi tuần"]];
      const them = (k, lop, o) => Object.entries(o).forEach(([mon, m]) => ["c", "th"].forEach((t) => (m[t] || []).length ? m[t].forEach(([x, y, n]) => a.push([Number(k), lop, mon, t === "c" ? "Chính khoá" : "TH", x, y, n])) : lop && m[t] && a.push([Number(k), lop, mon, t === "c" ? "Chính khoá" : "TH", 1, 35, 0])));
      Object.keys(doc.khoi).sort((x, y) => x - y).forEach((k) => {
        them(k, "", doc.khoi[k]);
        Object.keys(doc.lop || {}).filter((l) => khoiOf(l) === Number(k)).forEach((l) => them(k, l, doc.lop[l]));
      });
      const ws = X.utils.aoa_to_sheet(a), wb = X.utils.book_new();
      ws["!cols"] = [7, 15, 34, 13, 9, 10, 17].map((w) => ({ wch: w }));
      ws["!autofilter"] = { ref: ws["!ref"] };
      X.utils.book_append_sheet(wb, ws, "SoTiet");
      u.downloadBlob(`So_tiet_${nam}.xlsx`, new Blob([X.write(wb, { bookType: "xlsx", type: "array" })], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
    },
    // Đối chiếu bảng số tiết với Syllabus: tổng số tiết cả năm của từng môn. Trả về [{khoi, mon, loai, bang, syl, ki1}] những chỗ lệch; ki1: Syllabus mới có đủ học kì I
    soiSoTiet(doc, syls) {
      const ra = [];
      Object.entries(doc.khoi).forEach(([k, o]) => {
        const sy = syls[k];
        if (!sy) return;
        Object.keys(o).forEach((mon) => {
          const ml = BG.monList(sy, mon), t = BG.tongTiet(doc, k, mon, k + "A", 1, 35), t1 = BG.tongTiet(doc, k, mon, k + "A", 1, HK1);
          if (!ml || !t) return;
          const th = ml.rows.filter(isTH).length, c = ml.rows.length - th;
          if (t.c && Math.abs(t.c - c) > 1) ra.push({ khoi: Number(k), mon: ml.name, loai: "c", bang: t.c, syl: c, ki1: Math.abs(t1.c - c) <= 2 });
          if ((t.th || th) && Math.abs(t.th - th) > 4) ra.push({ khoi: Number(k), mon: ml.name, loai: "th", bang: t.th, syl: th, ki1: Math.abs(t1.th - th) <= 2 });
        });
      });
      return ra;
    },

    /* ---------- Template tuần ---------- */
    async readTemplate(file) {
      await u.loadScript("js/vendor/xlsx.full.min.js");
      const X = window.XLSX;
      const buf = await file.arrayBuffer();
      const wb = X.read(buf, { type: "array" });
      // Trang tính có cột "Tiết theo PPCT" (template có thể kèm các trang danh mục).
      const val = (sh, r, c) => {
        const cell = sh[X.utils.encode_cell({ r, c })];
        return cell == null ? "" : String(cell.w != null ? cell.w : cell.v != null ? cell.v : "").trim();
      };
      let name = null, sh = null, rng = null, hr = -1;
      for (const n of wb.SheetNames) {
        const s0 = wb.Sheets[n];
        if (!s0 || !s0["!ref"]) continue;
        const g = X.utils.decode_range(s0["!ref"]);
        for (let r = g.s.r; r <= Math.min(g.e.r, g.s.r + 30) && hr < 0; r++)
          for (let c = g.s.c; c <= g.e.c; c++)
            if (/^tiết theo ppct$/i.test(val(s0, r, c).replace(/\s+/g, " "))) {
              (name = n), (sh = s0), (rng = g), (hr = r);
              break;
            }
        if (hr >= 0) break;
      }
      if (hr < 0) throw new Error("Không thấy cột \"Tiết theo PPCT\" – hãy tải đúng template báo giảng tuần xuất từ CSDL.");
      const col = {};
      for (let c = rng.s.c; c <= rng.e.c; c++) {
        const h = norm(val(sh, hr, c));
        const k = /^stt$/.test(h) ? "stt" : /^thu$/.test(h) ? "thu" : /^buoi/.test(h) ? "buoi" : /^tiet hoc tkb|^tiet tkb/.test(h) ? "tkb" : /^kieu giang day/.test(h) ? "kieu" : /^mon hoc/.test(h) ? "mon" : /^lop hoc|^lop$/.test(h) ? "lop" : /^tiet theo ppct/.test(h) ? "ppct" : /^ghi chu/.test(h) ? "note" : null;
        if (k && col[k] == null) col[k] = c;
      }
      const letter = (c) => X.utils.encode_col(c);
      const top = [];
      for (let r = rng.s.r; r < hr; r++) {
        const line = [];
        for (let c = rng.s.c; c <= rng.e.c; c++) val(sh, r, c) && line.push(val(sh, r, c));
        top.push(line.join(" "));
      }
      const head = top.join("\n");
      const wk = head.match(/Tuần\s*(\d+)\s*\((\d{1,2})\/(\d{1,2})\/(\d{4})\s*-\s*(\d{1,2})\/(\d{1,2})\/(\d{4})\)/i);
      const gv = head.match(/giáo viên:\s*([^\n(]+?)\s*(?:\((\w+)\)\s*)?(?:-\s*Tuần|\n|$)/i);
      const maFile = String(file.name || "").match(/_(\d{8,12})(?:\D|$)/);
      const list = [];
      for (let r = hr + 1; r <= rng.e.r; r++) {
        const g = (k) => (col[k] != null ? val(sh, r, col[k]) : "");
        if (!g("thu") && !g("mon") && !g("stt")) continue;
        list.push({ r: r + 1, stt: g("stt"), thu: thuOf(g("thu")), buoi: g("buoi"), tkb: g("tkb"), kieu: g("kieu"), mon: g("mon"), lop: g("lop"), ppct: g("ppct"), note: g("note") });
      }
      const from = wk ? new Date(Number(wk[4]), Number(wk[3]) - 1, Number(wk[2])) : null;
      // Nơi đánh lại số tuần từ 1 ở học kì II: quy về số tuần của cả năm (1–35)
      const goc = wk ? Number(wk[1]) : 0;
      const tuan = goc && goc <= 15 && from && from.getMonth() <= 5 ? goc + HK1 : goc;
      return {
        name: file.name,
        buf,
        xls: !/^PK/.test(String.fromCharCode(...new Uint8Array(buf.slice(0, 2)))),
        sheet: name,
        cols: { ppct: letter(col.ppct), kieu: col.kieu != null ? letter(col.kieu) : null, note: col.note != null ? letter(col.note) : null },
        tuan,
        from,
        to: wk ? new Date(Number(wk[7]), Number(wk[6]) - 1, Number(wk[5])) : null,
        gv: gv ? gv[1].trim() : "",
        maGv: gv && gv[2] ? gv[2] : maFile ? maFile[1] : "",
        nam: BG.yearOf(from || new Date()),
        rows: list
      };
    },
    // Ngày (dd/mm) của một "Thứ" trong tuần (Thứ 2 = ngày đầu tuần).
    dayOf(tpl, thu) {
      if (!tpl.from || !/^\d$/.test(String(thu))) return null;
      const d = new Date(tpl.from);
      d.setDate(d.getDate() + Number(thu) - 2);
      return d;
    },
    // Tiết GVCN / GVBM của HĐTN trong một tuần → chỉ số dòng trong Syllabus
    hdtnWeek(rows, tuan) {
      const st = BG.stylesOf(rows), cn = [];
      st.forEach((x, i) => x.s === "GVCN" && cn.push(i));
      const a = cn[tuan - 1];
      if (!tuan || a == null) return null;
      const b = cn[tuan] == null ? Math.min(rows.length, a + 3) : cn[tuan];
      const bm = [];
      for (let i = a + 1; i < b; i++) bm.push(i);
      return { cn: a, lech: a !== 3 * (tuan - 1), bm: bm.filter((i) => st[i].s === "GVBM").concat(bm.filter((i) => st[i].s !== "GVBM")) };
    },

    /* ---------- Điền ---------- */
    /* opt: syl {khoi: doc} · ledger {tuần: {rows, src}} · prev {key: {code, th, tuan}} (tiến độ lưu kiểu cũ) · sotiet (bảng phân chia số tiết)
            last {key: mã tiết chính khoá | ""}, lastTH {key: mã TH | ""} do giáo viên chọn tay ("" = bắt đầu từ tiết đầu)
            theoKH {key: 1} (lấy điểm xuất phát theo bảng số tiết) · cq {key: số tiết chính khoá tuần này}
            roles {key: "auto"|"GVCN"|"GVBM"|"all"} · th {key: "khong"} (không báo TH) · kt {key: "co"|"khong"} (báo tiết kiểm tra)
            off {thứ: lí do} · fix {dòng: mã} · gap {tuần: "bo"} (tuần thiếu không báo tiết nào) · cal (lịch nghỉ)
            redo: bỏ các tiết điền sẵn trong tệp và tính lại
       Kết quả: rows (out, ten, loai: "c"|"th", flag, lv: "bad"|"warn"|"info"), last, lastTH, gaps (mọi tuần thiếu), chan (tuần thiếu sát tuần đang làm, phải xử lí),
       est {key: [mã tính bù]}, estTuan {key: {tuần: [mã]}}, sot {key: [mã bị bỏ sót]}, need [key chưa biết tiến độ], info {key: …} */
    fill(tpl, opt) {
      const cur = tpl.tuan || 0;
      const led = {};
      Object.entries(opt.ledger || {}).forEach(([w, x]) => Number(w) && Number(w) !== cur && x && (led[w] = u.vals(x.rows || {}).filter((o) => o && o.mon && o.lop)));
      const weeks = Object.keys(led).map(Number).sort((x, y) => x - y);
      const before = weeks.filter((w) => !cur || w < cur), after = weeks.filter((w) => cur && w > cur);
      // Tuần thiếu trong sổ, tính từ tuần đầu tiên đã biết đến trước tuần đang làm
      const olds = Object.values(opt.prev || {}).filter((x) => x && x.code && Number(x.tuan) && (!cur || x.tuan < cur));
      // Tuần thầy cô gõ tay (src "tay") chỉ tính là đủ khi mọi lớp của tuần đang làm đều đã có mã
      const khoaTpl = [...new Set(tpl.rows.filter((o) => o.mon && o.lop && !isHDTN(o.mon)).map((o) => BG.keyFor(opt.syl, o)).filter(Boolean))];
      const du = (w) => ((opt.ledger || {})[w] || {}).src !== "tay" || khoaTpl.every((k) => led[w].some((o) => o.ppct && BG.keyFor(opt.syl, o) === k));
      const known = new Set(before.filter(du).concat(olds.map((x) => Number(x.tuan))));
      const gaps = [];
      if (cur && known.size) for (let w = Math.min(...known) + 1; w < cur; w++) if (!known.has(w)) gaps.push(w);
      const chan = gaps.filter((w) => w > Math.max(...known)); // tuần thiếu ở giữa mà tuần sau nó đã có sổ thì không ảnh hưởng
      const lists = {}, est = {}, estTuan = {}, need = [];
      const codesOf = (v) => String(v || "").split(/[,;]/).map(maOf).filter(Boolean);
      const nghi = (o) => NGHI.includes(norm(o.kieu)), thay = (o) => THAY.test(norm(o.kieu));
      const cnt = (rows, key, w) => rows.filter((o) => !thay(o) && !nghi(o) && BG.keyFor(opt.syl, o) === key && !BG.isOff(tpl, o.thu, w, opt.cal)).length;

      const listOf = (row) => {
        const k = khoiOf(row.lop), ml = BG.monList(opt.syl[k], row.mon);
        if (!ml) return null;
        const key = keyOf(k, ml.name, row.lop);
        if (lists[key]) return lists[key];
        const L = (lists[key] = { key, khoi: k, lop: row.lop, name: ml.name, rows: ml.rows, hd: isHDTN(ml.name), used: {}, taken: new Set(), ptr: -1, pth: -1 });
        L.st = L.hd ? BG.stylesOf(ml.rows) : [];
        L.role = (opt.roles || {})[key] || (L.hd ? "auto" : "all");
        const kt = (opt.kt || {})[key];
        L.boKT = !L.hd && (kt === "khong" || (kt !== "co" && skipKT(L.name)));
        L.coTH = !L.hd && L.rows.some(isTH);
        // Số tiết mỗi tuần theo bảng của trường, và số tiết chính khoá cộng dồn đến hết từng tuần
        const bang = Array.from({ length: 36 }, (_, w) => (w ? BG.soTiet(opt.sotiet, k, L.name, row.lop, w) : null)), luy = [0];
        for (let w = 1; w < 36; w++) luy[w] = luy[w - 1] + (bang[w] ? bang[w].c : 0);
        L.kh = (w) => bang[w] || null;
        const nay = L.kh(cur || 1);
        // Tách TH khi Syllabus có mã TH và bảng số tiết cho lớp này học TH trong tuần (không có bảng thì chia đều tiết chính khoá cho 35 tuần)
        L.tach = L.coTH && (opt.th || {})[key] !== "khong" && (nay ? nay.th > 0 : true);
        L.chinh = L.rows.filter((x) => !isTH(x)).length;
        L.c = nay && nay.c ? nay.c : Math.max(1, Math.round(L.chinh / 35));
        L.haiKi = new Set(L.rows.map((x) => Number(x[3]) || 0)).size > 1;
        L.ok = (i) => !isTH(L.rows[i]) && !(L.boKT && isKT(L.rows[i]));
        L.idx = (c) => (maOf(c) ? L.rows.findIndex((x) => maOf(x[0]) === maOf(c)) : -1);
        // Dòng Syllabus đứng thứ n trong dãy chính khoá (tính cả tiết kiểm tra) hoặc dãy TH
        const day = { c: [], th: [] };
        L.rows.forEach((x, i) => day[isTH(x) ? "th" : "c"].push(i));
        L.toi = (p, n, loai) => {
          const d = day[loai], i = p < 0 ? -1 : d.indexOf(p);
          return d.length ? d[Math.min(d.length - 1, i + n)] : -1;
        };
        L.dem = (p, loai) => (p < 0 ? 0 : day[loai].indexOf(p) + 1);
        // Số tiết chính khoá phải báo tính đến dòng p (không kể tiết kiểm tra tập trung)
        L.demOk = (p) => day.c.filter((i) => i <= p && L.ok(i)).length;
        // Dòng chính khoá cuối cùng của học kì I theo bảng số tiết. Trong học kì I, lớp có tiết TH báo xong chính khoá học kì I
        // thì các tiết còn lại là TH, không lấn sang tiết của học kì II
        L.hk1 = luy[HK1] && day.c.length ? L.toi(-1, luy[HK1], "c") : -1;
        const nam = luy[35] && day.c.length ? L.toi(-1, luy[35], "c") : -1;
        // Còn bao nhiêu tiết chính khoá chưa báo của học kì I (tuần 1–18) hoặc của cả năm (từ tuần 19)
        L.conLai = (p, w, bo) => day.c.filter((i) => i > p && L.ok(i) && ((w > HK1 ? nam : L.hk1) < 0 || i <= (w > HK1 ? nam : L.hk1)) && !(bo && bo.has(i))).length;
        // Kiểm tra tập trung diễn ra ngoài thời khoá biểu: tuần nào có tiết kiểm tra thì lớp bớt đúng số tiết ấy
        const ktT = luy.map((_, w) => (w && L.boKT ? day.c.slice(luy[w - 1], luy[w]).filter((i) => isKT(L.rows[i])).length : 0));
        // Tuần w lớp có n tiết, học kì còn `con` tiết chính khoá chưa báo: báo bao nhiêu tiết chính khoá?
        // Đúng số tiết chính khoá của tuần trong bảng số tiết, các tiết còn lại là TH. Tuần mất tiết thì cả hai dãy số lùi sang tuần sau, tuần sau
        // vẫn báo đúng số ấy. Chỉ khi theo nhịp đó không kịp xong chính khoá trong học kì thì mới báo thêm chính khoá
        L.mucC = (w, con, n) => {
          let sau = 0;
          for (let x = w + 1; x <= (w > HK1 ? 35 : HK1); x++) if (bang[x]) sau += Math.min(bang[x].c, Math.max(0, L.nHay(x) - ktT[x]));
          return Math.min(n, con, Math.max((bang[w] && bang[w].c) || L.c, luy[35] ? con - sau : 0));
        };
        // Một tuần dạy đủ (trừ `mat` tiết rơi vào ngày nghỉ) thì báo lần lượt những dòng nào; v = {c, th}
        L.motTuan = (w, v, mat, ghi) => {
          const p = bang[w], co = Math.max(0, (L.tach ? L.nHay(w) : p.c) - mat - ktT[w]), n = L.tach ? L.mucC(w, L.conLai(v.c, w), co) : co;
          let x = 0;
          for (; x < n; x++) {
            const i = BG.nextOk(L, v.c);
            if (i < 0) break;
            ghi((v.c = i));
          }
          if (L.tach) for (; x < co; x++) {
            const i = L.toi(v.th, 1, "th");
            if (i === v.th) break;
            ghi((v.th = i));
          }
        };
        // Theo bảng số tiết, hết tuần w thì báo đến đâu; kt = số tiết kiểm tra tập trung đã qua
        L.viTri = (w) => {
          const x = Math.min(w, 35), v = { c: -1, th: -1 };
          if (!(w > 0) || !luy[x]) return null;
          if (L.tach) for (let y = 1; y <= x; y++) if (bang[y]) L.motTuan(y, v, 0, () => {});
          return { c: L.toi(-1, luy[x], "c"), th: v.th, kt: ktT.slice(0, x + 1).reduce((a, b) => a + b, 0) };
        };
        const tu = {}; // tuần → chỉ số đã báo trong sổ
        let seenW = 0;
        weeks.forEach((w) =>
          led[w].forEach((o) => {
            if (BG.keyFor(opt.syl, o) !== key) return;
            if (L.hd && isMonFirst(o)) L.home = true;
            const t = (tu[w] = tu[w] || { n: 0, c: [], th: [] });
            const cs = String(o.ppct || "").split(/[,;]/).map(maOf).filter(Boolean);
            if (cs.length && !thay(o) && !nghi(o)) t.n++; // tiết để trống (ngày nghỉ, tiết kiểm tra chung) không tính là đã dạy
            cs.forEach((c) => {
              const i = L.idx(c);
              if (i < 0) return;
              (L.used[i] = L.used[i] || []).push(w);
              t[isTH(L.rows[i]) ? "th" : "c"].push(i);
              if (cur && w > cur) return;
              isTH(L.rows[i]) ? (L.pth = Math.max(L.pth, i)) : (L.ptr = Math.max(L.ptr, i));
              seenW = Math.max(seenW, w);
            });
          })
        );
        L.tu = tu;
        // Tệp các tuần khác đang chờ làm cũng cho biết ai là chủ nhiệm
        if (L.hd && (opt.khac || []).some((t) => t.rows.some((o) => isMonFirst(o) && BG.keyFor(opt.syl, o) === key))) L.home = true;
        const old = (opt.prev || {})[key];
        if (old && old.code && !seenW && (!cur || Number(old.tuan) < cur)) {
          const i = L.idx(old.code);
          i >= 0 && isTH(L.rows[i]) ? (L.pth = i) : (L.ptr = i);
          if (old.th) L.pth = Math.max(L.pth, L.idx(old.th));
          seenW = Number(old.tuan) || 0;
        }
        L.seenW = seenW;
        // Mỗi tuần lớp thường có mấy tiết: số hay gặp nhất ở các tuần đã biết có cùng số tiết trong bảng (Toán 10 học kì I 4 tiết, học kì II 5 tiết);
        // chưa biết tuần nào như vậy thì theo bảng
        const tongT = (w) => (bang[w] ? bang[w].c + bang[w].th : 0), lan = {};
        Object.keys(tu).filter((w) => Number(w) !== cur).map((w) => [w, tu[w].n]).concat(cur ? [[cur, cnt(tpl.rows, key, cur)]] : []).forEach(([w, n]) => {
          const a = (lan[tongT(w)] = lan[tongT(w)] || {});
          if (n) a[n] = (a[n] || 0) + 1;
        });
        L.nHay = (w) => {
          const a = lan[tongT(w)] || {};
          return Number(Object.keys(a).sort((x, y) => a[y] - a[x] || y - x)[0]) || tongT(w);
        };
        const kh = L.viTri(cur - 1);
        if (kh) L.khoach = { c: day.c.filter((i) => i <= kh.c && L.ok(i)).pop(), th: kh.th, lech: 0 };
        // Nhanh (+) hay chậm (−) bao nhiêu tiết so với bảng số tiết. Tiết kiểm tra tập trung không báo nên lớp có tiết TH được nhanh hơn chừng ấy
        const tinhLech = (kh) => {
          if (!kh) return;
          const x = L.tach ? L.demOk(L.ptr) - L.demOk(kh.c) : L.dem(L.ptr, "c") - L.dem(kh.c, "c");
          L.khoach.lech = L.tach && x > 0 ? Math.max(0, x - kh.kt) : x;
        };
        const manT = (opt.lastTH || {})[key], man = (opt.last || {})[key];
        const themTay = () => {
          if (manT != null) (L.pth = manT === "" ? -1 : L.idx(manT)), (L.manualTH = true);
        };
        // Sổ không có tiết TH nào của lớp mà cũng không đủ từ tuần 1: chưa biết đã báo TH đến số mấy, trang phải hỏi rồi mới cho tải
        const hoiTH = (biet) => (L.moTH = !!L.tach && cur > 1 && manT == null && !biet && !(tu[1] && tu[1].n));
        if (man != null) {
          L.ptr = man === "" ? -1 : L.idx(man);
          L.manual = true;
          hoiTH(L.pth >= 0);
          themTay();
          return L;
        }
        if (L.hd) return L;
        if ((opt.theoKH || {})[key] && kh) {
          (L.ptr = kh.c), (L.pth = kh.th), (L.theoKH = true);
          themTay();
          return L;
        }
        if (!seenW) {
          // Tệp đã điền sẵn mà sổ chưa có tuần nào trước đó: tiết nhỏ nhất đã ghi trong tệp là điểm xuất phát
          const san = tpl.rows.filter((o) => o.ppct && o.lop && !thay(o) && !nghi(o) && BG.keyFor(opt.syl, o) === key).flatMap((o) => codesOf(o.ppct)).map(L.idx).filter((i) => i >= 0);
          const dau = (loai) => day[loai].findIndex((i) => san.includes(i));
          if (cur > 1 && dau("c") >= 0) {
            L.ptr = dau("c") ? day.c[dau("c") - 1] : -1;
            if (dau("th") > 0) L.pth = day.th[dau("th") - 1];
            L.tuTep = true;
            L.dauTep = L.ptr;
            hoiTH(dau("th") >= 0);
            themTay();
            tinhLech(kh);
            return L;
          }
          // Chưa biết lớp này báo đến đâu: tuần 1 thì bắt đầu từ tiết đầu; tuần sau thì gợi ý theo bảng số tiết, thầy cô bấm chọn mới điền
          if (cur > 1) {
            const n = cnt(tpl.rows, key, cur);
            if (kh) (L.hint = kh.c), (L.hintTH = kh.th);
            else if (n && L.chinh === 35 * n) L.hint = L.toi(-1, n * (cur - 1), "c");
            L.need = true;
            need.push(key);
          }
          themTay();
          return L;
        }
        const ghiBu = (i, w) => {
          (L.used[i] = L.used[i] || []).push(w);
          (est[key] = est[key] || []).push(L.rows[i][0]);
          ((estTuan[key] = estTuan[key] || {})[w] = estTuan[key][w] || []).push(L.rows[i][0]);
        };
        // Đi lần lượt từng tuần, từ tuần đầu tiên biết tiến độ của lớp. Tuần có trong sổ thì theo sổ; tuần thiếu thì tính bù theo bảng số tiết
        // (môn không có trong bảng thì coi như dạy đủ theo thời khoá biểu). Dãy nào (chính khoá, TH) đã có tuần sau ghi rồi thì theo tuần sau
        hoiTH(L.pth >= 0);
        const coMa = (w, loai) => !!tu[w] && tu[w][loai].length > 0, biet = before.filter((w) => coMa(w, "c") || coMa(w, "th"));
        const cuoi = { c: before.filter((w) => coMa(w, "c")).pop() || 0, th: before.filter((w) => coMa(w, "th")).pop() || 0 };
        const tuanDau = biet.length ? biet[0] : seenW, v = biet.length ? { c: -1, th: -1 } : { c: L.ptr, th: L.pth }, dinh = { c: -1, th: -1 };
        for (let w = tuanDau; w < cur; w++) {
          const p = L.kh(w);
          if (biet.includes(w)) {
            ["c", "th"].forEach((loai) => coMa(w, loai) && (v[loai] = dinh[loai] = Math.max(dinh[loai], ...tu[w][loai])));
          } else if (gaps.includes(w) && (opt.gap || {})[w] !== "bo") {
            const ghi = (i) => w > cuoi[isTH(L.rows[i]) ? "th" : "c"] && ghiBu(i, w);
            const near = before.filter((x) => x < w).pop();
            if (p && p.c) {
              // Tiết rơi vào ngày nghỉ của trường (theo thời khoá biểu gần nhất) thì không dạy
              const cua = (rows) => rows.filter((o) => !thay(o) && !nghi(o) && BG.keyFor(opt.syl, o) === key);
              const gan = near && cua(led[near]).length ? cua(led[near]) : cua(tpl.rows);
              L.motTuan(w, v, gan.filter((o) => BG.isOff(tpl, o.thu, w, opt.cal)).length, ghi);
            } else if (w > cuoi.c) {
              for (let x = (near && cnt(led[near], key, w)) || cnt(tpl.rows, key, w); x > 0; x--) {
                const i = BG.nextOk(L, v.c);
                if (i < 0) break;
                ghi((v.c = i));
              }
            }
          }
        }
        (L.ptr = v.c), (L.pth = v.th);
        themTay();
        tinhLech(kh);
        return L;
      };

      // Tính lại từ đầu thì vẫn giữ mã của tiết dạy thay, lấp giờ: hệ thống không tự tính được các tiết này
      const pre = (row) => (opt.fix || {})[row.r] || (opt.redo && !thay(row) ? "" : row.ppct);
      const live = (row) => row.mon && row.lop && !nghi(row) && !((opt.off || {})[row.thu] != null && !pre(row));
      const hdN = {}, hdMon = {};
      // Mã điền sẵn hoặc chọn tay: giữ chỗ trước để phần tự động không lấy trùng
      tpl.rows.forEach((row) => {
        if (!row.mon || !row.lop) return;
        const L = listOf(row);
        if (!L) return;
        if (L.hd) ((hdN[L.key] = (hdN[L.key] || 0) + 1), isMonFirst(row) && (hdMon[L.key] = true));
        if (!live(row)) return;
        const ix = codesOf(pre(row)).map(L.idx).filter((i) => i >= 0);
        ix.forEach((i) => L.taken.add(i));
        if (thay(row) && !ix.length) return;
        L.n = (L.n || 0) + 1;
        if (pre(row)) (L.coDinh = (L.coDinh || 0) + 1), (L.cdC = (L.cdC || 0) + (ix.some((i) => !isTH(L.rows[i])) ? 1 : 0));
      });
      // Mỗi lớp: tuần này mấy tiết chính khoá, còn lại là TH
      Object.values(lists).forEach((L) => {
        const cq = (opt.cq || {})[L.key], n = L.n || 0, biet = !L.need || L.hint != null;
        const con = L.tach ? (biet ? (L.cdC || 0) + L.conLai(L.need ? L.hint : L.ptr, cur || HK1 + 1, L.taken) : Infinity) : 0;
        L.soC = !L.tach ? n : Math.min(n, cq != null && cq !== "" ? Math.max(0, Number(cq) || 0) : biet ? L.mucC(cur, con, n) : L.c); // chưa biết đã báo đến đâu thì chỉ theo số tiết của tuần
        L.them = L.tach && (cq == null || cq === "") ? Math.max(0, L.soC - L.c) : 0; // báo thêm để kịp xong chính khoá trong học kì
        L.conC1 = L.tach && cq == null && con < Math.min(n, L.c) ? con : null; // học kì (hoặc cả năm) chỉ còn chừng này tiết chính khoá
        L.conC = L.tach ? Math.max(0, L.soC - (L.cdC || 0)) : Infinity;
      });
      const bao = (ws) => `tuần ${[...new Set(ws)].sort((x, y) => x - y).join(", ")}`;
      const tuanCu = (L, i) => (L.used[i] || []).filter((w) => !cur || w < cur);
      const cho = new Set((opt.khac || []).map((t) => Number(t.tuan))); // các tuần đang chờ làm tiếp sẽ được tính lại
      const tuanSau = (L, i) => (L.used[i] || []).filter((w) => cur && w > cur && !cho.has(w));
      const done = {};
      // Đi theo đúng thứ tự thời gian trong tuần, không theo thứ tự dòng của tệp
      const gio = (o) => [o.thu === "CN" ? 8 : Number(o.thu) || 9, /^chi/.test(norm(o.buoi)) ? 1 : /^toi/.test(norm(o.buoi)) ? 2 : 0, Number(String(o.tkb || "").replace(/[^\d]/g, "")) || 0];
      const thuTu = tpl.rows.map((o, i) => [i, gio(o)]).sort(([a, x], [b, y]) => x[0] - y[0] || x[1] - y[1] || x[2] - y[2] || a - b).map((x) => x[0]);
      const out = [];
      thuTu.forEach((vt) => (out[vt] = dien(tpl.rows[vt])));
      function dien(row) {
        const o = Object.assign({}, row, { out: opt.redo && !thay(row) ? "" : row.ppct, kieuOut: row.kieu, noteOut: row.note, flag: "", lv: "", ten: "" });
        const say = (lv, t) => {
          const rank = { "": 0, info: 1, warn: 2, bad: 3 };
          o.flag = o.flag ? o.flag + " · " + t : t;
          if (rank[lv] > rank[o.lv]) o.lv = lv;
        };
        if (!row.mon || !row.lop) return o;
        const k = khoiOf(row.lop), L = listOf(row);
        // Không có Syllabus thì không tính được; tệp đã ghi mã thì giữ nguyên mã đó
        if (!L) return (o.out = pre(row) || row.ppct || ""), say(o.out ? "warn" : "bad", opt.syl[k] ? `Syllabus khối ${k} không có môn "${row.mon}"` : `Chưa có Syllabus khối ${k}`), o;
        o.key = L.key;
        const off = (opt.off || {})[row.thu], fix = pre(row);
        if (off != null && !fix) return Object.assign(o, { kieuOut: "Nghỉ lễ", noteOut: off || "Nghỉ lễ", out: "", flag: "Ngày nghỉ", lv: "off" });
        if (nghi(row)) return say("info", row.kieu), o;
        const put = (i) => {
          o.out = L.rows[i][0];
          o.ten = L.rows[i][1];
          o.auto = true;
          if (L.coTH) o.loai = isTH(L.rows[i]) ? "th" : "c";
          if (L.hd && L.st[i].s) o.kieuTiet = L.st[i].s;
          L.taken.add(i);
          isTH(L.rows[i]) ? (L.pth = Math.max(L.pth, i)) : (L.ptr = Math.max(L.ptr, i));
          (done[L.key] = done[L.key] || []).push(i);
          if (tuanCu(L, i).length) say("bad", `Tiết ${o.out} đã báo ở ${bao(tuanCu(L, i))}`);
          if (tuanSau(L, i).length) say("warn", `Sổ ${bao(tuanSau(L, i))} cũng ghi tiết ${o.out}: làm lại ${bao(tuanSau(L, i))}`);
          return o;
        };
        if (fix) {
          // Một ô có thể ghi nhiều tiết, cách nhau dấu phẩy
          const codes = codesOf(fix), ix = codes.map(L.idx);
          o.out = codes.join(",");
          o.fixed = true;
          o.ten = ix.map((i) => (L.rows[i] || [])[1] || "").filter(Boolean).join("; ");
          if (L.coTH && ix.some((i) => i >= 0)) o.loai = ix.some((i) => i >= 0 && !isTH(L.rows[i])) ? "c" : "th";
          if (L.hd) o.kieuTiet = [...new Set(ix.map((i) => (L.st[i] || {}).s).filter(Boolean))].join(", ");
          if (ix.some((i) => i < 0)) say("bad", "Mã tiết không có trong Syllabus");
          ix.filter((i) => i >= 0).forEach((i) => {
            if (tuanCu(L, i).length) say("bad", `Tiết ${L.rows[i][0]} đã báo ở ${bao(tuanCu(L, i))}`);
            else if ((done[L.key] || []).includes(i)) say("bad", `Tiết ${L.rows[i][0]} bị ghi hai lần trong tuần này`);
            isTH(L.rows[i]) ? (L.pth = Math.max(L.pth, i)) : (L.ptr = Math.max(L.ptr, i));
            (done[L.key] = done[L.key] || []).push(i);
          });
          return o;
        }
        if (thay(row)) return say("info", `${row.kieu}: thầy cô tự điền tiết của lớp`), o;
        const free = (i) => i != null && !L.taken.has(i) && !tuanCu(L, i).length;
        /* HĐTN-HN: lấy theo tuần, không đếm nối tiếp */
        if (L.hd) {
          if (!cur) return say("bad", "Template không ghi số tuần: nhập số tuần ở mục 1"), o;
          const W = BG.hdtnWeek(L.rows, cur);
          if (!W) return say("bad", `Syllabus không có tiết HĐTN của tuần ${cur}`), o;
          // Dòng đã ghi chú GVCN/GVBM/WELL trong template thì theo ghi chú
          const nt = (String(row.note || "") + " " + String(row.kieu || "")).toUpperCase().match(/\b(GVCN|GVBM|WELL)\b/);
          const mon = isMonFirst(row), n = hdN[L.key];
          // Dạy đủ 3 tiết của tuần mà không có tiết 1 thứ Hai: lấy lần lượt cả 3 tiết
          const full = L.role === "all" || (!hdMon[L.key] && n >= W.bm.length + 1);
          // Chủ nhiệm mà tuần này tiết duy nhất của lớp không rơi vào tiết 1 thứ Hai (đổi thời khoá biểu)
          const moved = L.home && !hdMon[L.key] && n === 1;
          const kind = nt ? nt[1] : full ? "all" : L.role !== "auto" ? L.role : mon || moved ? "GVCN" : "GVBM";
          const cand = kind === "GVCN" ? [W.cn] : kind === "all" ? (mon ? [W.cn] : [W.cn, ...W.bm.slice().sort((x, y) => x - y)]) : W.bm.filter((i) => kind !== "WELL" || L.st[i].s === "WELL");
          const open = cand.filter((i) => !L.taken.has(i)), i = open.find(free) != null ? open.find(free) : open[0];
          if (i == null) return say("bad", `Tuần ${cur} đã hết tiết ${kind === "all" ? "HĐTN" : kind} của lớp: chọn tay mã tiết cho dòng này`), o;
          put(i);
          if (W.lech) say("warn", "Syllabus ghi kiểu tiết GVCN khác thứ tự 1, 4, 7…: thầy cô kiểm tra lại");
          if (mon && kind !== "GVCN" && kind !== "all") say("warn", `Tiết 1 sáng thứ Hai mặc định là tiết GVCN (${L.rows[W.cn][0]}) nhưng đang chọn ${kind}`);
          if (i !== open[0]) say("warn", `Tiết ${L.rows[open[0]][0]} của tuần này đã báo ở ${bao(tuanCu(L, open[0]))} nên lấy tiết kế tiếp`);
          if (moved && !nt && L.role === "auto") say("info", `Tuần này tiết chào cờ dời khỏi sáng thứ Hai: vẫn là tiết GVCN, tiết thứ ${W.cn + 1} của năm học${String(L.rows[W.cn][0]) === String(W.cn + 1) ? "" : ` (Syllabus ghi mã ${L.rows[W.cn][0]} vì tiết kiểm tra không đánh số)`}`);
          if (L.home && !hdMon[L.key] && n > 1 && !full && L.role === "auto") say("warn", "Thầy cô là chủ nhiệm lớp này nhưng tuần này không có tiết 1 thứ Hai: kiểm tra xem tiết nào là GVCN");
          const con = kind === "GVBM" ? W.bm.filter((x) => L.st[x].s === "GVBM") : [];
          if (con.length > 1 && n - (hdMon[L.key] ? 1 : 0) === 1) say("warn", `Tuần ${cur} có ${con.length} tiết GVBM (${con.map((x) => L.rows[x][0]).join(", ")}) mà lịch chỉ có 1 tiết: chọn đúng tiết thầy cô dạy`);
          return o;
        }

        if (L.need && opt.redo && row.ppct) return Object.assign(o, { out: row.ppct, ten: (L.rows[L.idx(row.ppct)] || [])[1] || "", fixed: true });
        const laTH = L.tach && L.conC <= 0;
        if (L.need) {
          if (laTH ? L.hintTH != null : L.hint != null) {
            const i = laTH ? BG.nextTH(L, L.hintTH, free) : BG.nextOk(L, L.hint, free);
            if (i >= 0) ((laTH ? (L.hintTH = i) : (L.hint = i)), (o.alt = L.rows[i][0]), (o.altTen = L.rows[i][1]), (o.goi = true));
          }
          if (!laTH) L.conC--;
          return say("bad", "Chưa biết lớp này đã báo đến tiết nào (xem mục 3)"), o;
        }
        let i = laTH ? BG.nextTH(L, L.pth, free) : BG.nextOk(L, L.ptr, free);
        if (i < 0 && !laTH && L.tach) i = BG.nextTH(L, L.pth, free); // hết tiết chính khoá thì sang TH
        if (i < 0 && laTH && cur && cur <= HK1) i = BG.nextOk(L, L.ptr, free); // học kì I hết cả TH thì mới báo tiếp chính khoá
        if (i < 0)
          return say("bad", laTH ? `Syllabus khối ${k} chỉ có TH đến ${L.rows[L.pth] ? L.rows[L.pth][0] : "0"}: quản trị viên bổ sung Syllabus, hoặc chọn tay mã tiết cho dòng này` : cur > HK1 && L.chinh < 60 && L.chinh % 18 === 0 ? `Syllabus ${L.name} khối ${k} mới có học kì I: quản trị viên tải Syllabus học kì II` : "Đã hết tiết trong Syllabus"), o;
        if (!laTH) L.conC--;
        put(i);
        if (cur && cur <= HK1 && L.hk1 >= 0 && i > L.hk1 && !isTH(L.rows[i])) say("info", "Đã báo hết tiết học kì I theo bảng số tiết: đây là tiết của học kì II");
        const hk = Number(L.rows[i][3]) || 0;
        if (L.haiKi && cur && hk && (cur <= HK1 ? 1 : 2) !== hk) say("warn", `Tiết ${o.out} thuộc học kì ${hk === 1 ? "I" : "II"} trong khi đang là tuần ${cur}: kiểm tra lại tiến độ`);
        return o;
      }

      const last = {}, lastTH = {}, sot = {}, lst = {};
      Object.values(lists).forEach((L) => {
        const cu = Object.keys(L.used).map(Number).filter((i) => tuanCu(L, i).length).sort((x, y) => x - y), cac = est[L.key] || [];
        const ma = (loai) => cu.filter((i) => isTH(L.rows[i]) === (loai === "th") && !cac.includes(L.rows[i][0])).map((i) => L.rows[i][0]);
        lst[L.key] = {
          manual: !!L.manual, manualTH: !!L.manualTH, theoKH: !!L.theoKH, need: !!L.need, home: !!L.home, tuan: L.seenW || 0, cu: ma("c"), cuTH: ma("th"),
          tuTep: L.tuTep ? (L.rows[L.dauTep] || [""])[0] : null, conC: L.conC1 == null ? null : L.conC1, moTH: !!L.moTH,
          tach: L.tach, coTH: L.coTH, boKT: L.boKT, n: L.n || 0, c: L.c, soC: L.soC, them: L.them || 0,
          khoach: L.khoach ? { c: (L.rows[L.khoach.c] || [])[0] || "", th: (L.rows[L.khoach.th] || [])[0] || "", lech: L.khoach.lech } : null
        };
        if (L.ptr >= 0) last[L.key] = L.rows[L.ptr][0];
        if (L.pth >= 0) lastTH[L.key] = L.rows[L.pth][0];
        // Tiết bị bỏ sót: nằm giữa các tiết đã báo mà chưa báo
        if (!L.hd && cu.length) {
          const moi = new Set(done[L.key] || []), m = [];
          const c0 = cu.find((i) => !isTH(L.rows[i])), t0 = cu.find((i) => isTH(L.rows[i]));
          if (c0 != null) for (let i = c0; i < L.ptr; i++) if (L.ok(i) && !cu.includes(i) && !moi.has(i)) m.push(L.rows[i][0]);
          if (t0 != null) for (let i = t0; i < L.pth; i++) if (isTH(L.rows[i]) && !cu.includes(i) && !moi.has(i)) m.push(L.rows[i][0]);
          if (m.length) sot[L.key] = m;
        }
      });
      // Lớp chỉ có tiết dạy thay, hoặc cả tuần nghỉ, thì không cần biết đã báo đến đâu
      const canBiet = new Set(tpl.rows.filter((o) => live(o) && !thay(o)).map((o) => BG.keyFor(opt.syl, o)));
      return { rows: out, last, lastTH, gaps, chan, est, estTuan, sot, need: need.filter((k) => canBiet.has(k)), info: lst, weeks: before, after };
    },
    nextOk(L, from, free) {
      for (let i = from + 1; i < L.rows.length; i++) if (L.ok(i) && (!free || free(i))) return i;
      return -1;
    },
    nextTH(L, from, free) {
      for (let i = from + 1; i < L.rows.length; i++) if (isTH(L.rows[i]) && (!free || free(i))) return i;
      return -1;
    },
    keyFor(syl, o) {
      const k = khoiOf(o.lop), ml = BG.monList(syl[k], o.mon);
      return ml ? keyOf(k, ml.name, o.lop) : "";
    },
    // Thứ "thu" của tuần w có rơi vào lịch nghỉ của trường không (tính ngày lùi từ tuần đang làm)
    isOff(tpl, thu, w, cal) {
      const d = BG.dayOf(tpl, thu);
      if (!d || !cal || !cal.length) return false;
      d.setDate(d.getDate() - 7 * ((tpl.tuan || 0) - w));
      const s = `${d.getFullYear()}-${u.pad(d.getMonth() + 1)}-${u.pad(d.getDate())}`;
      return cal.some((c) => c.from <= s && s <= (c.to || c.from));
    },
    // Soát cả sổ: tiết GVCN lấy sai tuần, tiết báo hai lần, mã lạ. Trả về [{w, lop, mon, code, dung, vi}]
    audit(syl, ledger, skip) {
      const out = [], seen = {};
      Object.keys(ledger || {}).map(Number).sort((a, b) => a - b).forEach((w) => {
        if (w === skip) return;
        u.vals((ledger[w] || {}).rows || {}).forEach((o) => {
          if (!o || !o.ppct || !o.mon || !o.lop || THAY.test(norm(o.kieu))) return;
          const ml = BG.monList(syl[khoiOf(o.lop)], o.mon);
          if (!ml) return;
          const key = BG.keyFor(syl, o), add = (code, dung, vi) => out.push({ w, lop: o.lop, mon: ml.name, code, dung, vi });
          String(o.ppct).split(/[,;]/).map(maOf).filter(Boolean).forEach((c) => {
            const i = ml.rows.findIndex((x) => maOf(x[0]) === c);
            if (i < 0) return add(c, "", "không có trong Syllabus");
            const W = isHDTN(ml.name) && isMonFirst(o) ? BG.hdtnWeek(ml.rows, w) : null;
            if (W && W.cn !== i) add(c, ml.rows[W.cn][0], `tiết GVCN của tuần ${w} là ${ml.rows[W.cn][0]}`);
            const k = key + "|" + i;
            if (seen[k]) add(c, "", seen[k] === w ? "ghi hai lần trong tuần" : `đã báo ở tuần ${seen[k]}`);
            else seen[k] = w;
          });
        });
      });
      return out;
    },
    /* Sửa mã đã báo của một lớp trong một tuần cũ: codes là danh sách mã, theo thứ tự các tiết trong tuần.
       Thừa mã so với số dòng thì dồn vào dòng cuối (một ô ghi được nhiều tiết). Trả về bản ghi mới của tuần. */
    suaSo(rec, w, k, codes, syl) {
      const n = Object.assign({ tuan: w, src: "tay", rows: [] }, rec), rows = u.vals(n.rows || {}).map((o) => Object.assign({}, o));
      let ds = rows.filter((o) => BG.keyFor(syl, o) === k.key && !THAY.test(norm(o.kieu)));
      if (!ds.length && codes.length) rows.push((ds = [{ thu: "", buoi: "", tkb: "", mon: k.mon, lop: k.lop, ppct: "", kieu: "" }])[0]);
      ds.forEach((o, i) => (o.ppct = i === ds.length - 1 ? codes.slice(i).join(",") : codes[i] || ""));
      return Object.assign(n, { rows: rows.filter((o) => o.thu || o.ppct), at: Date.now(), tay: 1 });
    },
    // Tuần đã báo theo cách cũ: môn có TH mà tuần ấy báo quá số tiết chính khoá của bảng số tiết, không có mã TH nào.
    // Tuần tính bằng quy tắc hiện nay có ghi mã bản (ban) nên bỏ qua. Trả về {khoá lớp–môn: [tuần]}
    tuanThieuTH(syl, bang, ledger, th) {
      const ra = {};
      u.entries(ledger).forEach(([w, rec]) => {
        if (!rec || rec.ban) return;
        const dem = {};
        u.vals(rec.rows || {}).forEach((o) => {
          const key = o && o.ppct && !THAY.test(norm(o.kieu)) ? BG.keyFor(syl, o) : "";
          if (key) String(o.ppct).split(/[,;]/).map(maOf).filter(Boolean).forEach((c) => ((dem[key] = dem[key] || { c: 0, th: 0 })[/^TH\d/i.test(c) ? "th" : "c"]++));
        });
        Object.entries(dem).forEach(([key, d]) => {
          const [k, mon, lop] = key.split("|"), q = (th || {})[key] !== "khong" && BG.soTiet(bang, k, mon, lop, Number(w));
          if (q && q.th > 0 && !d.th && d.c > q.c) (ra[key] = ra[key] || []).push(Number(w));
        });
      });
      Object.values(ra).forEach((ds) => ds.sort((a, b) => a - b));
      return ra;
    },
    // Tệp báo giảng tuần cũ → bản ghi cho sổ
    toLedger(t) {
      return { tuan: t.tuan, at: Date.now(), src: "tep", rows: t.rows.filter((o) => o.mon && o.lop).map((o) => ({ thu: o.thu, buoi: o.buoi, tkb: o.tkb, mon: o.mon, lop: o.lop, ppct: o.ppct || "", kieu: o.kieu || "" })) };
    },

    /* ---------- Xuất Excel: giữ nguyên template, chỉ ghi các ô thay đổi ---------- */
    // Ghi thẳng vào XML của template bằng trình phân tích XML (giữ nguyên mọi định dạng, kiểu ô, tiền tố
    // không gian tên của tệp do CSDL sinh ra); sau khi ghi đọc lại để kiểm tra từng ô. Nếu không ghi được
    // (ví dụ tệp .xls cũ) thì xuất bằng thư viện bảng tính.
    async exportXlsx(tpl, rows) {
      const changes = [];
      rows.forEach((o) => {
        if (o.out !== o.ppct) changes.push([`${tpl.cols.ppct}${o.r}`, o.out || "", true]);
        if (tpl.cols.kieu && o.kieuOut !== o.kieu) changes.push([`${tpl.cols.kieu}${o.r}`, o.kieuOut || "", false]);
        if (tpl.cols.note && o.noteOut !== o.note) changes.push([`${tpl.cols.note}${o.r}`, o.noteOut || "", false]);
      });
      let blob = null;
      if (!tpl.xls)
        try {
          blob = await BG.patchXml(tpl, changes);
        } catch (e) {
          console.warn("Ghi trực tiếp template không được:", e);
        }
      if (blob) {
        const bad = await BG.check(blob, tpl, changes);
        if (!bad.length) return BG.verify(blob, tpl, rows);
        console.warn("Ô chưa ghi đúng:", bad);
      }
      return BG.verify(await BG.writeWithLib(tpl, changes), tpl, rows);
    },
    // Mở lại tệp vừa tạo như một tệp mới, đối chiếu từng dòng: đúng thứ, tiết, môn, lớp và mã tiết
    async verify(blob, tpl, rows) {
      const t = await BG.readTemplate(new File([blob], tpl.name.replace(/\.xls$/i, ".xlsx")));
      const sig = (o, c) => [o.r, o.thu, norm(o.buoi), o.tkb, o.mon, o.lop, String(c || "").trim()].join("|");
      const a = rows.map((o) => sig(o, o.out)), b = t.rows.map((o) => sig(o, o.ppct));
      const k = a.findIndex((x, i) => x !== b[i]);
      if (a.length !== b.length || k >= 0) throw new Error(`tệp ghi ra không khớp với bảng kết quả (dòng ${k >= 0 ? rows[k].r : "?"})`);
      return blob;
    },
    async patchXml(tpl, changes) {
      await u.loadScript("js/vendor/jszip.min.js");
      const zip = await window.JSZip.loadAsync(tpl.buf);
      const P = new DOMParser();
      const read = async (p) => (zip.file(p) ? P.parseFromString((await zip.file(p).async("string")).replace(/^\uFEFF/, ""), "application/xml") : null);
      const wbx = await read("xl/workbook.xml");
      const rels = await read("xl/_rels/workbook.xml.rels");
      if (!wbx || !rels) throw new Error("Thiếu workbook.xml");
      const RNS = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
      const sheets = [...wbx.getElementsByTagNameNS("*", "sheet")];
      const se = sheets.find((x) => x.getAttribute("name") === tpl.sheet) || sheets[0];
      const rid = se.getAttributeNS(RNS, "id") || se.getAttribute("r:id");
      const rel = [...rels.getElementsByTagNameNS("*", "Relationship")].find((x) => x.getAttribute("Id") === rid);
      let target = rel ? rel.getAttribute("Target") : "worksheets/sheet1.xml";
      const path = target.startsWith("/") ? target.slice(1) : ("xl/" + target).replace(/\/\.\//g, "/");
      const doc = await read(path);
      if (!doc || doc.getElementsByTagName("parsererror").length) throw new Error("Không đọc được trang tính");
      const root = doc.documentElement;
      const NS = root.namespaceURI;
      const pre = root.prefix;
      const mk = (tag) => doc.createElementNS(NS, pre ? `${pre}:${tag}` : tag);
      const sd = root.getElementsByTagNameNS(NS, "sheetData")[0];
      const colNum = (ref) => ref.replace(/\d+/g, "").split("").reduce((a, c) => a * 26 + c.charCodeAt(0) - 64, 0);
      const rowsBy = {};
      [...sd.getElementsByTagNameNS(NS, "row")].forEach((r) => (rowsBy[r.getAttribute("r")] = r));
      // Kiểu ô đã điền sẵn trong cột PPCT (dòng dữ liệu) hoặc kiểu cùng dạng định dạng Văn bản.
      const ss = await read("xl/styles.xml");
      const xfs = ss ? [...((ss.getElementsByTagNameNS(NS, "cellXfs")[0] || { children: [] }).children)] : [];
      const sig = (x, nf) => [nf, "fontId", "fillId", "borderId", "xfId"].map((a, i) => (i === 0 ? nf : x.getAttribute(a) || "0")).join("|") + "|" + (x.getElementsByTagNameNS(NS, "alignment")[0] ? new XMLSerializer().serializeToString(x.getElementsByTagNameNS(NS, "alignment")[0]) : "");
      const textStyle = (s) => {
        const x = xfs[Number(s)];
        if (!x || x.getAttribute("numFmtId") === "49") return s;
        const want = sig(x, "49");
        const i = xfs.findIndex((y) => sig(y, y.getAttribute("numFmtId") || "0") === want);
        return i >= 0 ? String(i) : s;
      };
      const minR = Math.min(...tpl.rows.map((o) => o.r));
      let filledStyle = null;
      for (const [k, r] of Object.entries(rowsBy)) {
        if (Number(k) < minR) continue;
        const c = [...r.getElementsByTagNameNS(NS, "c")].find((c) => c.getAttribute("r") === `${tpl.cols.ppct}${k}`);
        if (c && c.textContent.trim() && c.getAttribute("s")) {
          filledStyle = c.getAttribute("s");
          break;
        }
      }
      for (const [ref, v, isPpct] of changes) {
        const rn = ref.replace(/\D/g, "");
        let row = rowsBy[rn];
        if (!row) {
          row = mk("row");
          row.setAttribute("r", rn);
          const after = Object.keys(rowsBy).map(Number).filter((x) => x > Number(rn)).sort((a, b) => a - b)[0];
          sd.insertBefore(row, after ? rowsBy[after] : null);
          rowsBy[rn] = row;
        }
        const cells = [...row.getElementsByTagNameNS(NS, "c")];
        let c = cells.find((x) => x.getAttribute("r") === ref);
        if (!c) {
          c = mk("c");
          c.setAttribute("r", ref);
          const nx = cells.find((x) => colNum(x.getAttribute("r") || "A") > colNum(ref));
          // Kiểu ô lấy theo ô liền trái cùng dòng (cùng khung viền, phông chữ).
          const st0 = cells.filter((x) => colNum(x.getAttribute("r") || "A") < colNum(ref) && x.getAttribute("s")).pop() || cells.find((x) => x.getAttribute("s"));
          if (st0) c.setAttribute("s", st0.getAttribute("s"));
          row.insertBefore(c, nx || null);
        }
        while (c.firstChild) c.removeChild(c.firstChild);
        c.removeAttribute("t");
        if (isPpct && v) c.setAttribute("s", filledStyle || textStyle(c.getAttribute("s") || "0"));
        if (v !== "") {
          c.setAttribute("t", "inlineStr");
          const is = mk("is");
          const t = mk("t");
          t.textContent = v;
          is.appendChild(t);
          c.appendChild(is);
        }
      }
      let xml = new XMLSerializer().serializeToString(doc);
      if (!/^<\?xml/.test(xml)) xml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' + xml;
      zip.file(path, xml);
      // Bỏ chuỗi tính toán cũ (nếu có) để Excel tự tính lại, tránh cảnh báo sửa tệp.
      if (zip.file("xl/calcChain.xml")) {
        zip.remove("xl/calcChain.xml");
        const ct = await zip.file("[Content_Types].xml").async("string");
        zip.file("[Content_Types].xml", ct.replace(/<Override[^>]*PartName="\/xl\/calcChain\.xml"[^>]*\/>/, ""));
        const wr = await zip.file("xl/_rels/workbook.xml.rels").async("string");
        zip.file("xl/_rels/workbook.xml.rels", wr.replace(/<Relationship[^>]*calcChain[^>]*\/>/, ""));
      }
      return zip.generateAsync({ type: "blob", mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", compression: "DEFLATE" });
    },
    // Đọc lại tệp vừa tạo, đối chiếu từng ô cần điền.
    async check(blob, tpl, changes) {
      const X = window.XLSX;
      const wb = X.read(await blob.arrayBuffer(), { type: "array" });
      const sh = wb.Sheets[tpl.sheet] || wb.Sheets[wb.SheetNames[0]];
      return changes.filter(([ref, v]) => String((sh[ref] && (sh[ref].w != null ? sh[ref].w : sh[ref].v)) || "").trim() !== String(v).trim());
    },
    // Phương án dự phòng: ghi bằng thư viện bảng tính (giữ dữ liệu, có thể mất một phần định dạng).
    async writeWithLib(tpl, changes) {
      const X = window.XLSX;
      const wb = X.read(tpl.buf, { type: "array", cellStyles: true });
      const sh = wb.Sheets[tpl.sheet] || wb.Sheets[wb.SheetNames[0]];
      changes.forEach(([ref, v]) => {
        if (v === "") return delete sh[ref];
        sh[ref] = Object.assign({}, sh[ref] || {}, { t: "s", v, w: v, z: "@" });
        const g = X.utils.decode_range(sh["!ref"]);
        const a = X.utils.decode_cell(ref);
        if (a.r > g.e.r || a.c > g.e.c) (g.e.r = Math.max(g.e.r, a.r)), (g.e.c = Math.max(g.e.c, a.c)), (sh["!ref"] = X.utils.encode_range(g));
      });
      // Bỏ thuộc tính "level" thư viện đọc từ .xls (không hợp lệ trong .xlsx, Excel sẽ đòi sửa tệp).
      wb.SheetNames.forEach((n) => (wb.Sheets[n]["!cols"] || []).forEach((c) => c && delete c.level));
      const out = X.write(wb, { bookType: "xlsx", type: "array", cellStyles: true });
      BG.lastFallback = true;
      return new Blob([out], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    },

    /* ---------- Lưu tiến độ ---------- */
    async loadProgress(uid, nam) {
      try {
        await S().ready;
        const v = (await S().get(`baogiang/progress/${uid}/${nam}`)) || {};
        const out = {};
        Object.entries(v).forEach(([k, x]) => k !== "_opts" && x && x.key && (out[x.key] = x));
        return out;
      } catch (e) {
        return {};
      }
    },
    // Lựa chọn riêng của giáo viên (vai trò HĐTN, báo tiết TH) – lưu theo tài khoản, có bản dự phòng trên máy.
    async loadOpts(uid, nam) {
      let o = null;
      try {
        await S().ready;
        o = await S().get(`baogiang/progress/${uid}/${nam}/_opts`);
      } catch (e) {}
      if (!o)
        try {
          o = JSON.parse(localStorage.getItem(`l360:bgopts:${uid}:${nam}`) || "null");
        } catch (e) {}
      const dec = (m) => {
        const out = {};
        Object.values(m || {}).forEach((x) => (x && typeof x === "object" && x.key ? (out[x.key] = x.v) : null));
        Object.entries(m || {}).forEach(([k, v]) => (typeof v !== "object" ? (out[k] = v) : null));
        return out;
      };
      const roles = dec(o && o.roles);
      // Lựa chọn của các bản trước (đếm nối tiếp) không còn đúng: từ bản 3 đưa hết về "Tự động" theo tuần.
      if (!(o && o.v >= 3)) Object.keys(roles).forEach((k) => (roles[k] = "auto"));
      return { roles, th: dec(o && o.th), kt: dec(o && o.kt) };
    },
    async saveOpts(uid, nam, roles, th, kt) {
      const enc = (m) => Object.fromEntries(Object.entries(m || {}).filter(([, v]) => v != null && v !== false).map(([k, v]) => [fbKey(k), { key: k, v }]));
      const dec = { roles: {}, th: {} };
      try {
        localStorage.setItem(`l360:bgopts:${uid}:${nam}`, JSON.stringify({ v: 3, roles, th, kt: kt || {} }));
      } catch (e) {}
      await S().set(`baogiang/progress/${uid}/${nam}/_opts`, { v: 3, roles: enc(roles), th: enc(th), kt: enc(kt), at: Date.now() });
      return dec;
    },
    /* Sổ báo giảng cả năm: {tuần: {rows, src, at, gv, ma}}. Một tài khoản có thể làm giúp đồng nghiệp, nên sổ tách theo giáo viên ghi trong template:
       chủ tài khoản ở ô T<tuần>, người khác ở ô T<tuần>_<mã giáo viên>. Ô cũ không ghi tên thì nhận theo môn – lớp: tuần nào có dưới 40% số cặp
       môn – lớp trùng với template đang làm là sổ của người khác. */
    cap: (rows) => new Set(rows.filter((o) => o && o.mon && o.lop && !THAY.test(norm(o.kieu))).map((o) => `${norm(o.mon)}|${lopOf(o.lop)}`)),
    cuaMinh(rec, tpl, them) {
      if (rec.ma && tpl.maGv) return String(rec.ma) === String(tpl.maGv);
      if (rec.gv && tpl.gv) return norm(rec.gv) === norm(tpl.gv);
      const a = BG.cap(rec.rows || []), b = new Set([...BG.cap(tpl.rows), ...(them || [])]);
      return !a.size || !b.size || [...a].filter((x) => b.has(x)).length >= 0.4 * a.size;
    },
    oSo: (w, chu, tpl) => (chu || !tpl.maGv ? `T${w}` : `T${w}_${String(tpl.maGv).replace(/\W/g, "")}`),
    // Trả về { so: sổ của giáo viên trong template, la: [tuần thuộc người khác] }
    async loadLedger(uid, nam, tpl) {
      const cu = {}, rieng = {}, la = [];
      try {
        await S().ready;
        u.entries((await S().get(`baogiang/reports/${uid}/${nam}`)) || {}).forEach(([k, x]) => {
          const m = String(k).match(/^T(\d+)(?:_(\w+))?$/);
          if (!m || !Number(m[1]) || !x) return;
          const rec = Object.assign({}, x, { tuan: Number(m[1]), rows: u.vals(x.rows || {}) });
          if (!m[2]) cu[m[1]] = rec;
          else if (m[2] === String(tpl.maGv || "").replace(/\W/g, "")) rieng[m[1]] = rec;
        });
      } catch (e) {}
      const so = {}, chac = new Set();
      Object.values(cu).forEach((r) => (r.ma || r.gv) && BG.cuaMinh(r, tpl) && BG.cap(r.rows).forEach((x) => chac.add(x)));
      Object.entries(cu).forEach(([w, r]) => (BG.cuaMinh(r, tpl, chac) ? (so[w] = r) : la.push(Number(w))));
      return { so: Object.assign(so, rieng), la: la.filter((w) => !rieng[w]) };
    },
    // Template có phải của chính chủ tài khoản không
    laChu(tpl, teacher, ma) {
      if (!tpl.gv) return true;
      const a = norm(teacher.name), b = norm(tpl.gv);
      return a === b || (ma ? String(ma) === String(tpl.maGv) : a.split(" ").length < 2);
    },
    async saveLedger(uid, nam, w, rec, chu, tpl) {
      await S().set(`baogiang/reports/${uid}/${nam}/${BG.oSo(w, chu, tpl)}`, Object.assign({ gv: tpl.gv || "", ma: tpl.maGv || "" }, rec));
    },
    async saveProgress(uid, nam, tuan, last, rows, chu, tpl, lastTH) {
      const upd = {};
      Object.entries(last).forEach(([k, code]) => (upd[fbKey(k)] = Object.assign({ key: k, code, tuan, at: Date.now() }, (lastTH || {})[k] ? { th: lastTH[k] } : null)));
      await S().update(`baogiang/progress/${uid}/${nam}`, upd);
      await S().set(`baogiang/reports/${uid}/${nam}/${BG.oSo(tuan || 0, chu, tpl)}`, {
        gv: tpl.gv || "",
        ma: tpl.maGv || "",
        tuan,
        at: Date.now(),
        ban: (L360.CapNhat && L360.CapNhat.ma) || "", // bản đang chạy, để biết tuần nào tính bằng bản cũ
        rows: rows.filter((o) => o.mon && o.lop).map((o) => ({ thu: o.thu, buoi: o.buoi, tkb: o.tkb, mon: o.mon, lop: o.lop, ppct: o.out || "", kieu: o.kieuOut || "" }))
      });
    },
    async loadCalendar(nam) {
      try {
        await S().ready;
        return u.vals((await S().get(`baogiang/lich/${nam}`)) || {}).filter(Boolean);
      } catch (e) {
        return [];
      }
    }
  };
  L360.BaoGiang = BG;
})();
