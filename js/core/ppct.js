/* Phân phối chương trình (PPCT) theo năm học – đọc Phụ lục I (kế hoạch dạy học của tổ) từ Word/Excel/bảng dán,
   chuẩn hoá thành: môn → lớp → bài → tiết (số tiết PPCT, tuần, nội dung tiết, thiết bị, mã năng lực số),
   khớp với bài trong SGK, lưu theo năm học (mỗi năm một bộ), làm "xương sống" cho Studio, giáo án và màn mở tiết. */
(function () {
  const L360 = window.L360;
  const u = L360.u;

  /* ---------- Tiện ích chữ ---------- */
  const norm = (s) =>
    String(s || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/đ/g, "d")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  const first = (s) => String(s || "").split("\n").map((x) => x.trim()).filter(Boolean)[0] || "";
  const flat = (s) => String(s || "").replace(/\s*\n\s*/g, " ").replace(/\s+/g, " ").trim();
  const slug = (s) => norm(s).replace(/\s+/g, "-").slice(0, 48) || "x";
  const STOP = new Set("va cua cac mot so trong voi the nhung ve tu den cho la co duoc tai thoi ky ki bai chu de".split(" "));
  const words = (s) => norm(s).split(" ").filter((w) => w && !STOP.has(w));
  function sim(a, b) {
    const A = words(a), B = words(b);
    if (!A.length || !B.length) return 0;
    const SB = new Set(B);
    const hit = A.filter((w) => SB.has(w)).length;
    return (2 * hit) / (A.length + B.length);
  }

  function yearNow(d) {
    d = d || new Date();
    const y = d.getFullYear();
    return d.getMonth() + 1 >= 8 ? `${y}-${y + 1}` : `${y - 1}-${y}`;
  }
  const yearLabel = (nam) => String(nam || "").replace("-", "–");

  /* ---------- Môn, lớp, năm học từ tiêu đề / tên tệp ---------- */
  const SUBJ = [
    [/phan mon lich su/, "lich-su"],
    [/phan mon dia li/, "dia-li"],
    [/dia phuong/, "gddp"],
    [/kinh te va phap luat|gd ?ktpl/, "gdktpl"],
    [/cong dan|gdcd/, "gdcd"],
    [/ngu van/, "ngu-van"],
    [/lich su/, "lich-su"],
    [/dia li/, "dia-li"],
    [/khoa hoc tu nhien|khtn/, "khtn"],
    [/trai nghiem/, "hdtn"],
    [/quoc phong/, "gdqp"],
    [/the chat/, "gdtc"],
    [/vat li|vat ly/, "vat-li"],
    [/\bhoa hoc/, "hoa-hoc"],
    [/\bsinh hoc/, "sinh-hoc"],
    [/tin hoc/, "tin-hoc"],
    [/cong nghe/, "cong-nghe"],
    [/tieng anh/, "tieng-anh"],
    [/am nhac/, "am-nhac"],
    [/mi thuat|my thuat/, "mi-thuat"],
    [/\btoan\b/, "toan"]
  ];
  const FILE_SUBJ = [
    [/LISU|LICHSU|LICH_SU/i, "lich-su"],
    [/DILI|DIALI|DIA_LI/i, "dia-li"],
    [/NVAN|NGUVAN/i, "ngu-van"],
    [/GDKTPL|KTPL/i, "gdktpl"],
    [/GDCD/i, "gdcd"],
    [/NDGD|GD_?P|GDDP/i, "gddp"],
    [/KHTN/i, "khtn"],
    [/HDTN/i, "hdtn"],
    [/GDQP|QPAN/i, "gdqp"],
    [/GDTC/i, "gdtc"],
    [/VAT_?L[IY]/i, "vat-li"],
    [/HOA_?HOC/i, "hoa-hoc"],
    [/SINH_?HOC/i, "sinh-hoc"],
    [/TIN_?HOC/i, "tin-hoc"],
    [/CONG_?NGHE/i, "cong-nghe"],
    [/TIENG_?ANH/i, "tieng-anh"],
    [/AM_?NHAC/i, "am-nhac"],
    [/M[IY]_?THUAT/i, "mi-thuat"],
    [/(^|[^A-Za-z])TOAN([^A-Za-z]|$)/i, "toan"]
  ];
  function detectMeta(paras, fileName) {
    const text = (paras || []).slice(0, 30).join("\n");
    const title = (paras || []).find((p) => /KẾ HOẠCH DẠY HỌC|KẾ HOẠCH GIÁO DỤC|PHÂN PHỐI CHƯƠNG TRÌNH/i.test(p)) || "";
    const t = norm(title.split("\n")[0]);
    let mon = "";
    for (const [re, id] of SUBJ) if (re.test(t)) { mon = id; break; }
    if (!mon) for (const [re, id] of FILE_SUBJ) if (re.test(fileName || "")) { mon = id; break; }
    let lop = Number((title.match(/LỚP\s*(\d{1,2})/i) || [])[1] || 0);
    if (!lop) lop = Number((String(fileName || "").replace(/20\d\d/g, "").match(/(\d{1,2})(?!.*\d)/) || [])[1] || 0);
    const ny = text.match(/Năm học\s*(\d{4})\s*[-–]\s*(\d{4})/i);
    const nam = ny ? `${ny[1]}-${ny[2]}` : yearNow();
    const hk1 = Number((text.match(/hết học kì I dạy hết tiết\s*(\d+)/i) || [])[1] || 0);
    const tuan = Number((text.match(/(\d+)\s*tuần/i) || [])[1] || 35);
    const fl = Number((String(fileName || "").replace(/20\d\d/g, "").match(/(\d{1,2})(?!.*\d)/) || [])[1] || 0);
    return { mon, lop: lop >= 1 && lop <= 12 ? lop : 0, lopAlt: fl && fl !== lop && fl >= 6 && fl <= 12 ? fl : 0, nam, hk1Den: hk1 || 0, soTuan: tuan, tieuDe: flat(title.split("\n")[0]) };
  }

  /* ---------- Cột của bảng ---------- */
  const COLS = [
    ["ten", /^tên tiết|^tên bài|tên tiết dạy|^tên tiết\/ ?bài/],
    ["tiet", /tiết dạy theo|^tiết thứ|^mã tiết|^tiết ppct|^tiết theo ppct/],
    ["chuDe", /^(bài học|chủ đề|tên chuyên đề|bài kiểm tra|tên bài học|chuyên đề)/],
    ["soTiet", /^số tiết/],
    ["tuan", /thời điểm|^tuần/],
    ["noiDung", /nội dung|yêu cầu cần đạt/],
    ["thietBi", /thiết bị/],
    ["ai", /năng lực ai|trí tuệ nhân tạo/],
    ["nls", /năng lực số/],
    ["ghiChu", /ghi chú/],
    ["thoiGian", /^thời gian/],
    ["hinhThuc", /hình thức/]
  ];
  function colMap(row) {
    const m = {};
    row.forEach((c, i) => {
      const h = flat(c).toLowerCase();
      if (!h) return;
      for (const [f, re] of COLS) {
        if (re.test(h)) {
          if (m[f] == null) m[f] = i;
          break;
        }
      }
    });
    return m;
  }
  const isHeader = (m) => m.chuDe != null && (m.tiet != null || m.soTiet != null || m.tuan != null || m.thoiGian != null);

  function nums(s) {
    s = String(s || "");
    if (!/\d/.test(s)) return [];
    if (/[,;]/.test(s)) s = s.replace(/(\d) (?=\d)/g, "$1"); // "2 7" do PDF ngắt dòng → 27
    const r = s.match(/^\D*?(\d+)\s*[-–]\s*(\d+)\D*$/);
    if (r) {
      const a = +r[1], b = +r[2];
      if (b > a && b - a < 60) return Array.from({ length: b - a + 1 }, (_, i) => a + i);
    }
    // Hai số tiết liền nhau bị viết dính khi chép từ PDF (VD “3839” = 38, 39): tách ra (số tiết không bao giờ tới 1000).
    return (s.match(/\d+/g) || []).map(Number).flatMap((n) => {
      if (n < 1000) return [n];
      const st = String(n);
      for (let k = 1; k < st.length; k++) {
        const a = Number(st.slice(0, k)), b = Number(st.slice(k));
        if (b === a + 1 && st.slice(k)[0] !== "0") return [a, b];
      }
      return [n];
    });
  }
  function nlsCodes(s) {
    const out = [];
    String(s || "").replace(/(\d)\s*\.\s*(\d)\s*\.?\s*(CB|TC|NC)\s*(\d)\s*([a-d]?)/gi, (_, a, b, l, n, x) => {
      const c = `${a}.${b}.${l.toUpperCase()}${n}${x.toLowerCase()}`;
      if (!out.includes(c)) out.push(c);
    });
    return out;
  }
  function aiCodes(s) {
    const out = [];
    String(s || "").replace(/\bNL\s*([a-d])\b/gi, (_, x) => {
      const c = "NL" + x.toLowerCase();
      if (!out.includes(c)) out.push(c);
    });
    return out;
  }
  const KT_RE = /kiểm tra|đánh giá (giữa|cuối)|KTGHK|KTCHK|KTCK|trả bài|\bKT\s*(giữa|cuối|GHK|CHK)/i;
  const ON_RE = /^ôn tập/i;
  const GENERIC = /^(thực hành|ôn tập|luyện tập|dự án|trải nghiệm|tham quan|ngoại khoá|ngoại khóa)\s*[.:]?\s*$/i;
  const SUFFIX = [
    /\(\s*(tiếp|tiếp theo|t\s*\d+|tiết\s*\d+[^)]*)\s*\)\s*$/i,
    /\s*[-–:,]\s*tiết\s*\d+.*$/i,
    /\s+tiết\s*\d+\s*$/i,
    /\s*\(\s*tiếp\s*\)/i
  ];
  function baseName(s) {
    let t = flat(s).replace(/\s*\((?:T|Tiết)\s*\d+\)\s*(\([^)]*\)?)?/i, "");
    for (let k = 0; k < 3; k++) SUFFIX.forEach((re) => (t = t.replace(re, "").trim()));
    return t.replace(/[.:;,]+$/, "").trim();
  }
  const looksLikeBai = (s) => /^(bài|bai)\s*\d+|^bài mở đầu|^chuyên đề\s*\d|^chủ đề\s*\d/i.test(flat(s));

  // Chia "Nội dung chủ yếu" theo các mốc "Tiết 1. … Tiết 2. …".
  function splitByTiet(text, ppctNums) {
    const n = ppctNums.length;
    const res = Array(n).fill("");
    const lines = String(text || "").split("\n");
    const parts = [];
    let pre = [];
    let cur = null;
    lines.forEach((l) => {
      const m = l.match(/^\s*[-•*]?\s*tiết\s*(\d+(?:\s*[,–-]\s*\d+)*)\s*[.:)]?\s*(.*)$/i);
      if (m) {
        cur = { idx: nums(m[1]), lines: m[2] ? [m[2]] : [] };
        parts.push(cur);
      } else if (cur) cur.lines.push(l);
      else pre.push(l);
    });
    if (!parts.length) return { list: Array(n).fill(flat(text)), shared: n > 1 };
    parts.forEach((p) => {
      const body = flat(p.lines.join("\n"));
      p.idx.forEach((k) => {
        let pos = k - 1;
        if (pos >= n || pos < 0) pos = ppctNums.indexOf(k);
        if (pos >= 0 && pos < n) res[pos] = res[pos] ? res[pos] + " " + body : body;
      });
    });
    const head = flat(pre.join("\n"));
    if (head) for (let i = 0; i < n; i++) res[i] = res[i] ? res[i] : head;
    return { list: res, shared: false };
  }

  /* ---------- Đọc bảng → mô hình PPCT ---------- */
  function cellOf(row, m, f) {
    return m[f] != null ? String(row[m[f]] || "").trim() : "";
  }
  function parse(src) {
    const paras = src.paras || [];
    const meta = Object.assign(detectMeta(paras, src.file), src.meta || {});
    const warn = [];
    const core = [];
    const cd = [];
    const kt = [];
    let section2 = false;
    (src.tables || []).forEach((tb) => {
      const ctx = (tb.ctx || []).join(" ");
      if (/lồng ghép/i.test(ctx)) section2 = true;
      if (section2) return;
      const rows = tb.rows || [];
      let hi = -1, m = null;
      for (let i = 0; i < Math.min(rows.length, 12); i++) {
        const mm = colMap(rows[i]);
        if (isHeader(mm)) { hi = i; m = mm; break; }
      }
      if (hi < 0) return;
      const head = rows[hi].map((c) => flat(c).toLowerCase());
      const hNoi = m.noiDung != null ? head[m.noiDung] : "";
      const hTiet = m.tiet != null ? head[m.tiet] : "";
      const hChu = head[m.chuDe] || "";
      let kind = "core";
      if (m.ten == null && (/ôn tập/.test(hNoi) || /^tiết thứ|^mã tiết/.test(hTiet) || /kiểm tra/.test(hChu) || m.thoiGian != null)) kind = "kt";
      else if (/chuyên đề/.test(hChu) || /chuyên đề học tập\s*-\s*áp dụng|^1\.2\./i.test(ctx)) kind = "cd";
      const sig = rows[hi].map(flat).join("|");
      rows.slice(hi + 1).forEach((r) => {
        const cells = r.map((c) => String(c || "").trim());
        if (cells.map(flat).join("|") === sig) return;
        const ne = cells.filter(Boolean);
        if (!ne.length) return;
        if (ne.length > 2 && ne.every((c) => c === ne[0])) return; // dòng "HỌC KÌ I" trải ngang
        const rec = {};
        COLS.forEach(([f]) => (rec[f] = cellOf(cells, m, f)));
        if (kind === "kt") kt.push(rec);
        else (kind === "cd" ? cd : core).push(rec);
      });
    });
    const docs = [];
    const coreDoc = build(core, meta, false, warn);
    if (coreDoc) docs.push(coreDoc);
    const cdDoc = build(cd, meta, true, warn);
    if (cdDoc) docs.push(cdDoc);
    const ktList = kt
      .map((r) => {
        const ten = first(r.chuDe) || first(r.ten);
        const tuan = nums(r.tuan)[0] || 0;
        if (!ten || (!tuan && !r.noiDung && !r.soTiet) || /^ôn tập\s*\.{2,}|^\.{2,}/i.test(ten)) return null;
        return { ten: flat(ten), ma: /[A-Z]{3,}/.test(r.tiet) ? flat(r.tiet) : "", tuan, soTiet: nums(r.soTiet)[0] || 1, noiDung: flat(r.noiDung).slice(0, 400), hinhThuc: flat(r.hinhThuc), thoiGian: flat(r.thoiGian) };
      })
      .filter(Boolean);
    if (coreDoc) {
      const seen = new Set(coreDoc.kt.map((k) => norm(k.ten) + k.tuan));
      ktList.forEach((k) => {
        const id = norm(k.ten) + k.tuan;
        const same = coreDoc.kt.find((x) => norm(x.ten) === norm(k.ten) && (!x.tuan || x.tuan === k.tuan));
        if (same) Object.assign(same, { ma: same.ma || k.ma, tuan: same.tuan || k.tuan, noiDung: same.noiDung || k.noiDung, hinhThuc: k.hinhThuc, soTiet: k.soTiet });
        else if (!seen.has(id)) coreDoc.kt.push(k), seen.add(id);
      });
      coreDoc.kt.sort((a, b) => (a.tuan || 99) - (b.tuan || 99));
    }
    if (!docs.length) warn.push("Không tìm thấy bảng phân phối chương trình (cần cột “Bài học/chủ đề” và “Tiết dạy theo PPCT”).");
    if (!meta.mon) warn.push("Chưa nhận ra môn học – hãy chọn môn.");
    if (!meta.lop) warn.push("Chưa nhận ra lớp – hãy chọn lớp.");
    return { meta, docs, warn };
  }

  function build(rows, meta, isCd, warn) {
    if (!rows.length) return null;
    const bai = [];
    const kt = [];
    let chuDe = "";
    let last = 0;
    let guessed = 0;
    const doanSo = [];
    const isNV = meta.mon === "ngu-van";
    rows.forEach((r) => {
      const cd = flat(r.chuDe);
      const cdIsKt = KT_RE.test(cd) || ON_RE.test(cd);
      if (cd && !cdIsKt) chuDe = cd.replace(/\s*\(\s*\d+\s*tiết\s*\)\s*$/i, "");
      const tenFull = flat(r.ten);
      const tenAll = tenFull || cd;
      const raw = String(r.tiet || "");
      let so = nums(raw);
      if (/[A-Z]{3,}/.test(raw) && !/^\s*\d/.test(raw)) so = [];
      if (/tuần/i.test(raw)) so = [];
      const ktLike = KT_RE.test(tenAll) || ON_RE.test(tenAll) || (!tenFull && cdIsKt);
      if ((ktLike && !so.length) || KT_RE.test(tenAll.slice(0, 40)) || /^(KT|OT|TB)/.test(raw.trim())) {
        const ten = tenAll.replace(/\s*\/\s*/g, " ");
        if (!kt.some((k) => k.ten === ten && k.tuan === (nums(r.tuan)[0] || 0)))
          kt.push({ ten, ma: /[A-Z]{3,}/.test(raw) ? flat(raw) : "", tuan: nums(r.tuan)[0] || 0, soTiet: 1, noiDung: flat(r.noiDung).slice(0, 300), on: ON_RE.test(tenAll) && !KT_RE.test(tenAll) });
        return;
      }
      if (!tenAll) return;
      // Dòng bị ngắt sang trang (PDF): không số tiết, không tuần → nối vào dòng trước.
      const pb0 = bai[bai.length - 1];
      if (pb0 && !so.length && !nums(r.tuan).length && !r.soTiet) {
        const lt = pb0.tiet[pb0.tiet.length - 1];
        if (tenFull && /^[a-zà-ỹđ(]/.test(tenFull) && !/[.!?]$/.test(pb0.ten)) pb0.ten = `${pb0.ten} ${tenFull}`;
        const extra = flat(r.noiDung);
        if (extra && lt) lt.noiDung = (lt.noiDung + " " + extra).trim();
        return;
      }
      // Dòng nối tiếp của cùng một tiết (cùng số tiết, tên trống hoặc trùng): ghép nội dung.
      const pb = bai[bai.length - 1];
      // Dòng có tên bài mới ở cột Bài học/chủ đề (VD “Bài 3. …”) dù trùng số tiết vẫn là bài khác (để báo trùng tiết, không gộp mất bài).
      const newBai = !tenFull && cd && !cdIsKt && /^bài\s*\d+/i.test(cd) && pb && norm(chuDe) !== norm(pb.ten);
      if (pb && !newBai && so.length && so.every((n) => pb.tiet.some((t) => t.so === n)) && (!tenFull || baseName(tenFull) === pb.ten || norm(tenFull) === norm(pb.tiet[0].ten || ""))) {
        const extra = flat(r.noiDung);
        so.forEach((n) => {
          const t = pb.tiet.find((x) => x.so === n);
          if (extra && t && !t.noiDung.includes(extra)) t.noiDung = (t.noiDung + " " + extra).trim();
        });
        return;
      }
      if (!so.length) {
        if (!r.noiDung && !r.thietBi && !tenFull) return; // dòng mẫu trống
        so = [last + 1];
        guessed++;
        doanSo.push(last + 1);
      }
      last = Math.max(last, so[so.length - 1]);
      // Gom theo tên bài (nếu là "Bài N…") hoặc theo cột Bài học/chủ đề (Ngữ văn, chủ đề GDĐP…).
      let groupBy;
      const shortCd = chuDe.replace(/^(chủ đề|phần|chương)\s*[\dIVX]*\s*[.:\-–]?\s*/i, "");
      if (isCd) groupBy = chuDe || tenFull;
      else if (isNV && chuDe) groupBy = chuDe;
      else if (GENERIC.test(tenFull)) groupBy = `${tenFull.replace(/[.:]\s*$/, "")}: ${shortCd || chuDe}`;
      else if (looksLikeBai(tenFull) && !/^chủ đề\s*\d/i.test(tenFull)) groupBy = baseName(tenFull);
      else if (/^bài\s*\d+/i.test(chuDe)) groupBy = chuDe;
      else groupBy = baseName(tenFull) || chuDe;
      const key = norm(groupBy);
      const tuanN = nums(r.tuan);
      const split = splitByTiet(r.noiDung, so);
      const nls = nlsCodes(r.nls);
      const ai = aiCodes(r.ai || r.nls);
      const items = so.map((n, i) => ({
        so: n,
        tuan: tuanN.length === so.length ? tuanN[i] : tuanN[Math.min(i, tuanN.length - 1)] || 0,
        ten: groupBy === baseName(tenFull) ? "" : tenFull,
        noiDung: split.list[i] || "",
        thietBi: flat(r.thietBi).slice(0, 400),
        nls,
        ai,
        ghiChu: flat(r.ghiChu).slice(0, 300)
      }));
      const prev = bai[bai.length - 1];
      const match = prev && prev._k === key ? prev : bai.find((b) => b._k === key && b === bai[bai.length - 1]);
      if (match) match.tiet.push(...items);
      else
        bai.push({
          _k: key,
          id: "",
          ten: groupBy,
          chuong: isCd ? "" : chuDe && chuDe !== groupBy ? chuDe : "",
          key: null,
          on: ON_RE.test(groupBy),
          tiet: items
        });
    });
    // Bài bị ngắt bởi tiết kiểm tra rồi dạy tiếp (vd Bài 4: tiết 7, 8 – KT giữa kì – tiết 9): gộp lại.
    const merged = [];
    bai.forEach((b) => {
      const p = merged[merged.length - 1];
      if (p && p._k === b._k) p.tiet.push(...b.tiet);
      else merged.push(b);
    });
    const ids = {};
    merged.forEach((b) => {
      let id = slug(b.ten);
      if (ids[id]) id += "-" + ++ids[id];
      else ids[id] = 1;
      b.id = id;
      b.tiet.sort((a, c) => a.so - c.so);
      delete b._k;
    });
    if (guessed) warn.push(`${guessed} dòng không ghi số tiết – đã đánh số nối tiếp, cần kiểm tra.`);
    const all = merged.flatMap((b) => b.tiet.map((t) => t.so));
    const dup = all.filter((x, i) => all.indexOf(x) !== i);
    if (dup.length) warn.push(`Số tiết bị trùng: ${[...new Set(dup)].slice(0, 8).join(", ")}.`);
    const mon = meta.mon || "";
    const lop = meta.lop || 0;
    return {
      v: 1,
      id: docId(mon, lop, isCd),
      nam: meta.nam,
      mon,
      lop,
      cd: isCd,
      tieuDe: meta.tieuDe || "",
      hk1Den: isCd ? 0 : meta.hk1Den || 0,
      soTuan: meta.soTuan || 35,
      tongTiet: all.length ? Math.max(...all) : 0,
      lopAlt: meta.lopAlt || 0,
      bai: merged,
      kt: isCd ? [] : kt,
      doanSo
    };
  }

  /* ---------- Kiểm tra một bảng: lỗi ở đâu để người nạp sửa ----------
     lv: err (cần sửa) · warn (cần xem lại) · info (lưu ý). bai/so: vị trí để nhảy tới dòng. */
  function rangeText(list) {
    const a = [...new Set(list)].sort((x, y) => x - y);
    const out = [];
    for (let i = 0; i < a.length; i++) {
      let j = i;
      while (j + 1 < a.length && a[j + 1] === a[j] + 1) j++;
      out.push(j > i ? `${a[i]}–${a[j]}` : String(a[i]));
      i = j;
    }
    return out.length > 8 ? out.slice(0, 8).join(", ") + "…" : out.join(", ");
  }
  function check(doc) {
    const out = [];
    if (!doc) return out;
    const bai = arr(doc.bai);
    const kt = arr(doc.kt);
    const nm = (b) => `“${String(b.ten || "").slice(0, 70)}”`;
    if (!doc.mon) out.push({ lv: "err", msg: "Chưa nhận ra môn học – chọn môn cho bảng này." });
    if (!doc.lop) out.push({ lv: "err", msg: "Chưa nhận ra lớp – chọn lớp cho bảng này." });
    if (!bai.length) {
      out.push({ lv: "err", msg: "Không đọc được bài nào – kiểm tra bảng có cột “Bài học/chủ đề” và “Tiết dạy theo PPCT”." });
      return out;
    }
    // Số tiết bất thường (VD “3839” do “38 39” bị viết liền khi chép từ PDF): báo riêng, không tính vào các kiểm tra khác.
    const nT = bai.reduce((a, b) => a + arr(b.tiet).length, 0) + kt.length;
    const limit = Math.max(200, nT * 3);
    const odd = [];
    bai.forEach((b) => arr(b.tiet).forEach((t) => Number(t.so) > limit && odd.push({ b, so: Number(t.so) })));
    odd.slice(0, 5).forEach((x) => {
      const st = String(x.so);
      let hint = "";
      for (let k = 1; k < st.length; k++) {
        const a = Number(st.slice(0, k)), c = Number(st.slice(k));
        if (c === a + 1 && a <= limit) hint = ` – có thể là hai tiết ${a}, ${c} bị viết liền`;
      }
      out.push({ lv: "err", bai: x.b.id, so: x.so, msg: `Số tiết “${x.so}” ở ${nm(x.b)} bất thường${hint}; sửa trong tệp gốc (tách số tiết bằng dấu phẩy).` });
    });
    const tiets = (b) => arr(b.tiet).map((t) => Number(t.so) || 0).filter((n) => n && n <= limit);
    // Số tiết trùng
    const at = {};
    bai.forEach((b) => tiets(b).forEach((so) => (at[so] = at[so] || []).push(b)));
    const dups = Object.keys(at).filter((k) => at[k].length > 1).map(Number).sort((a, b) => a - b);
    dups.slice(0, 6).forEach((so) => {
      const bs = [...new Set(at[so])];
      out.push({ lv: "err", so, bai: bs[0].id, msg: bs.length > 1 ? `Tiết ${so} có ở ${bs.length} bài: ${bs.map(nm).join(" và ")} – sửa lại số tiết trong tệp gốc.` : `Tiết ${so} bị ghi hai lần trong ${nm(bs[0])}.` });
    });
    if (dups.length > 6) out.push({ lv: "err", msg: `Còn ${dups.length - 6} số tiết trùng khác: tiết ${rangeText(dups.slice(6))}.` });
    // Tiết máy tự đánh số (tệp không ghi số tiết)
    const ds = arr(doc.doanSo);
    if (ds.length) out.push({ lv: "warn", so: ds[0], msg: `Tiết ${rangeText(ds)} không ghi số tiết trong tệp – máy đã đánh số nối tiếp, kiểm tra lại.` });
    // Thứ tự tiết giữa các bài
    let maxSo = 0;
    let prev = null;
    let rev = 0;
    bai.forEach((b) => {
      const ts = tiets(b);
      if (!ts.length) return;
      const mn = Math.min(...ts);
      if (prev && mn < maxSo && !dups.includes(mn) && rev++ < 4) out.push({ lv: "warn", bai: b.id, so: mn, msg: `${nm(b)} bắt đầu ở tiết ${mn} nhưng đứng sau ${nm(prev)} (đã tới tiết ${maxSo}) – kiểm tra thứ tự bài hoặc số tiết.` });
      maxSo = Math.max(maxSo, ...ts);
      prev = b;
    });
    // Số tiết bị bỏ trống
    const have = new Set(bai.flatMap(tiets));
    const max = Math.max(Number(doc.tongTiet) <= limit ? Number(doc.tongTiet) || 0 : 0, ...have);
    const miss = [];
    for (let i = 1; i <= max; i++) if (!have.has(i)) miss.push(i);
    const ktN = kt.reduce((a, k) => a + (Number(k.soTiet) || 1), 0);
    if (miss.length)
      out.push({
        lv: miss.length > ktN ? "warn" : "info",
        so: miss[0],
        msg: `Không có bài nào ở tiết ${rangeText(miss)}${ktN ? ` (bảng có ${ktN} tiết ôn tập – kiểm tra; nếu đó là các tiết này thì bỏ qua)` : ""}.`
      });
    // Tuần
    const all = bai.flatMap((b) => arr(b.tiet).map((t) => ({ b, t })));
    const hasTuan = all.filter((x) => Number(x.t.tuan) > 0);
    if (hasTuan.length) {
      const noT = all.filter((x) => !(Number(x.t.tuan) > 0)).map((x) => x.t.so);
      if (noT.length) out.push({ lv: "warn", so: noT[0], msg: `${noT.length} tiết chưa ghi tuần: tiết ${rangeText(noT)}. Lịch báo giảng không xếp được các tiết này.` });
      let lastT = 0;
      let lastX = null;
      let back = 0;
      all
        .slice()
        .sort((a, b) => a.t.so - b.t.so)
        .forEach((x) => {
          const tu = Number(x.t.tuan) || 0;
          if (!tu) return;
          if (x.t.so > limit) return;
          if (tu < lastT && back++ < 3) out.push({ lv: "warn", bai: x.b.id, so: x.t.so, msg: `Tiết ${x.t.so} (${nm(x.b)}) ghi tuần ${tu}, sớm hơn tiết ${lastX.t.so} ở tuần ${lastT} – kiểm tra cột tuần.` });
          if (tu > lastT) (lastT = tu), (lastX = x);
        });
      const big = hasTuan.filter((x) => Number(x.t.tuan) > (Number(doc.soTuan) || 35) + 2);
      if (big.length) out.push({ lv: "warn", bai: big[0].b.id, so: big[0].t.so, msg: `Tiết ${rangeText(big.map((x) => x.t.so))} ghi tuần lớn hơn số tuần của năm học (${doc.soTuan || 35}).` });
    }
    if (doc.hk1Den && doc.hk1Den > max) out.push({ lv: "warn", msg: `Tệp ghi “hết học kì I dạy hết tiết ${doc.hk1Den}” nhưng bảng chỉ có ${max} tiết.` });
    // Một dòng gộp nhiều bài (VD “Bài 15. … Bài 16. …”)
    bai
      .filter((b) => (String(b.ten || "").match(/(^|\s)Bài\s*\d+\s*[.:]/gi) || []).length > 1)
      .slice(0, 4)
      .forEach((b) => out.push({ lv: "warn", bai: b.id, msg: `${nm(b)} gộp tên nhiều bài trong một dòng – tách mỗi bài một dòng trong tệp gốc để xếp tiết đúng bài.` }));
    // Khớp SGK
    const unk = bai.filter((b) => !b.key && !isExtra(b));
    if (unk.length && !doc.cd)
      out.push({ lv: "warn", bai: unk[0].id, msg: `${unk.length} bài chưa khớp được với bài trong SGK: ${unk.slice(0, 4).map(nm).join(", ")}${unk.length > 4 ? "…" : ""}. Kiểm tra tên bài, hoặc chọn bài SGK tương ứng ở dòng bài.` });
    // Bài nhiều tiết bất thường (có thể gộp nhầm nhiều bài)
    bai
      .filter((b) => !doc.cd && arr(b.tiet).length >= 14)
      .slice(0, 3)
      .forEach((b) => out.push({ lv: "info", bai: b.id, msg: `${nm(b)} có ${arr(b.tiet).length} tiết – nếu là nhiều bài bị gộp chung, tách tên bài trong tệp gốc.` }));
    if (doc.canhBao) out.push({ lv: "info", msg: doc.canhBao });
    return out;
  }
  const docId = (mon, lop, cd) => `${cd ? "cd-" : ""}${mon || "mon"}-${lop || 0}`;

  /* ---------- Khớp với bài trong SGK ---------- */
  // Tiết thực hành, ôn tập, dự án… của tổ: không cần gắn với một bài SGK.
  const isExtra = (b) => !!b.on || /^(thực hành|ôn tập|luyện tập|dự án|trải nghiệm|tham quan|ngoại kho)[^:]*:/i.test(b.ten || "");
  function sgkLessons(doc) {
    const C = L360.Curr;
    if (!C || !doc.mon || !doc.lop) return [];
    return C.lessons(doc.mon, doc.lop)
      .filter((x) => !!x.book.cd === !!doc.cd)
      .flatMap((x) => x.lessons.map((l) => Object.assign({ bookTitle: x.book.title }, l)));
  }
  function match(doc) {
    if (doc.lopAlt) {
      const alt = Object.assign({}, doc, { lop: doc.lopAlt, lopAlt: 0, bai: JSON.parse(JSON.stringify(doc.bai)) });
      const a = matchOne(alt), b = matchOne(doc);
      if (a.khop.co > b.khop.co) {
        Object.assign(doc, alt, { id: docId(doc.mon, doc.lopAlt, doc.cd), canhBao: `Tiêu đề tệp ghi lớp ${b.lop} nhưng nội dung khớp SGK lớp ${alt.lop} – đã chọn lớp ${alt.lop}.` });
      }
      delete doc.lopAlt;
      return doc;
    }
    return matchOne(doc);
  }
  function matchOne(doc) {
    const L = sgkLessons(doc);
    let hit = 0;
    (doc.bai || []).forEach((b) => {
      if (isExtra(b)) return (b.key = b.keyFixed ? b.key : null);
      if (b.keyFixed) return b.key && hit++;
      const nb = (b.ten.match(/^(?:bài|chuyên đề)\s*(\d+(?:\.\d+)?)/i) || [])[1];
      const nm = b.ten.replace(/^(?:bài|chuyên đề|chủ đề)\s*[\d.]+\s*[.:\-–]?\s*/i, "");
      let best = null, bs = 0;
      L.forEach((l) => {
        let s = Math.max(sim(nm, l.ten), sim(b.ten, l.label) * 0.95);
        const so = String(l.so).replace(/^(ls|dl)-/, "").replace(/^CĐ\s*/, "");
        if (nb && so === nb && s >= 0.25) s += 0.35;
        const bt = norm(l.bookTitle);
        if (/bac ninh/.test(norm(b.ten)) && /bac ninh/.test(bt)) s += 0.08;
        if (/bac giang/.test(norm(b.ten)) && /bac giang/.test(bt)) s += 0.08;
        if (s > bs) (bs = s), (best = l);
      });
      b.key = best && bs >= 0.5 ? best.key : null;
      if (b.key) hit++;
    });
    doc.khop = { co: hit, tong: (doc.bai || []).filter((b) => !isExtra(b)).length };
    return doc;
  }

  /* ---------- Đọc tệp: Word (.docx), Excel (.xlsx/.xls), bảng dán ---------- */
  const W = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
  function wText(node) {
    let s = "";
    const walk = (n) => {
      for (const c of n.childNodes) {
        if (c.nodeType !== 1) continue;
        const ln = c.localName;
        if (ln === "t") s += c.textContent;
        else if (ln === "tab") s += " ";
        else if (ln === "br" || ln === "cr") s += "\n";
        else if (ln === "p") {
          walk(c);
          s += "\n";
        } else if (ln !== "tbl" && ln !== "rPr" && ln !== "pPr") walk(c);
      }
    };
    if (node.localName === "p") {
      walk(node);
    } else walk(node);
    return s.replace(/[ \t ]+/g, " ").replace(/ *\n */g, "\n").replace(/\n+/g, "\n").trim();
  }
  async function readDocx(file) {
    await u.loadScript("js/vendor/jszip.min.js");
    const zip = await window.JSZip.loadAsync(file);
    const f = zip.file("word/document.xml");
    if (!f) throw new Error("Tệp Word không hợp lệ.");
    const dom = new DOMParser().parseFromString((await f.async("string")).replace(/^\uFEFF/, ""), "application/xml");
    const body = dom.getElementsByTagNameNS(W, "body")[0];
    const paras = [];
    const tables = [];
    let ctx = [];
    const visit = (parent) => {
      for (const el of parent.childNodes) {
        if (el.nodeType !== 1) continue;
        if (el.localName === "sdt") {
          const c = el.getElementsByTagNameNS(W, "sdtContent")[0];
          if (c) visit(c);
        } else if (el.localName === "p") {
          const t = wText(el).replace(/\n/g, " ").trim();
          if (t) paras.push(t), ctx.push(t);
        } else if (el.localName === "tbl") {
          tables.push({ ctx: ctx.slice(-4), rows: readTbl(el) });
          ctx = [];
        }
      }
    };
    visit(body);
    return { file: file.name, paras, tables };
  }
  function readTbl(tbl) {
    const rows = [];
    const above = [];
    const trs = [...tbl.childNodes].filter((n) => n.nodeType === 1 && n.localName === "tr");
    trs.forEach((tr) => {
      const row = [];
      let col = 0;
      const tcs = [];
      [...tr.childNodes].forEach((n) => {
        if (n.nodeType !== 1) return;
        if (n.localName === "tc") tcs.push(n);
        else if (n.localName === "sdt") tcs.push(...n.getElementsByTagNameNS(W, "tc"));
      });
      tcs.forEach((tc) => {
        const pr = tc.getElementsByTagNameNS(W, "tcPr")[0];
        const gs = pr && pr.getElementsByTagNameNS(W, "gridSpan")[0];
        const span = gs ? Number(gs.getAttributeNS(W, "val") || gs.getAttribute("w:val") || 1) : 1;
        const vm = pr && pr.getElementsByTagNameNS(W, "vMerge")[0];
        const vmv = vm ? vm.getAttributeNS(W, "val") || vm.getAttribute("w:val") || "" : null;
        let text;
        if (vm && vmv !== "restart") text = above[col] || "";
        else {
          const ps = [...tc.childNodes].filter((n) => n.nodeType === 1 && (n.localName === "p" || n.localName === "sdt"));
          text = ps.map((p) => wText(p)).filter(Boolean).join("\n");
        }
        for (let k = 0; k < span; k++) {
          row.push(text);
          above[col + k] = text;
        }
        col += span;
      });
      rows.push(row);
    });
    return rows;
  }
  async function readXlsx(file) {
    await u.loadScript("js/vendor/xlsx.full.min.js");
    const wb = window.XLSX.read(await file.arrayBuffer(), { type: "array" });
    const paras = [];
    const tables = [];
    wb.SheetNames.forEach((name) => {
      const ws = wb.Sheets[name];
      (ws["!merges"] || []).forEach((mg) => {
        const v = ws[window.XLSX.utils.encode_cell(mg.s)];
        for (let r = mg.s.r; r <= mg.e.r; r++)
          for (let c = mg.s.c; c <= mg.e.c; c++) {
            const a = window.XLSX.utils.encode_cell({ r, c });
            if (!ws[a] && v) ws[a] = { t: "s", v: v.v, w: v.w };
          }
      });
      const rows = window.XLSX.utils.sheet_to_json(ws, { header: 1, raw: false, defval: "" }).map((r) => r.map((c) => String(c || "").trim()));
      let hi = rows.findIndex((r) => isHeader(colMap(r)));
      if (hi < 0) return;
      rows.slice(0, hi).forEach((r) => {
        const t = r.filter(Boolean).join(" ").trim();
        if (t) paras.push(t);
      });
      tables.push({ ctx: [name], rows: rows.slice(hi) });
    });
    return { file: file.name, paras, tables };
  }
  function readPaste(html, text) {
    const paras = [];
    const tables = [];
    if (html && /<table/i.test(html)) {
      const dom = new DOMParser().parseFromString(html, "text/html");
      [...dom.body.childNodes].forEach((n) => {
        if (n.nodeType === 1 && n.tagName !== "TABLE" && !n.querySelector("table")) {
          const t = n.textContent.replace(/\s+/g, " ").trim();
          if (t) paras.push(t);
        }
      });
      dom.querySelectorAll("table").forEach((tb) => {
        const grid = [];
        [...tb.rows].forEach((tr, ri) => {
          grid[ri] = grid[ri] || [];
          let c = 0;
          [...tr.cells].forEach((td) => {
            while (grid[ri][c] != null) c++;
            const t = td.innerText != null && td.innerText !== "" ? td.innerText : td.textContent;
            const val = String(t || "").replace(/[ \t ]+/g, " ").replace(/ *\n */g, "\n").trim();
            const cs = td.colSpan || 1, rs = td.rowSpan || 1;
            for (let a = 0; a < rs; a++) {
              grid[ri + a] = grid[ri + a] || [];
              for (let b = 0; b < cs; b++) grid[ri + a][c + b] = val;
            }
            c += cs;
          });
        });
        tables.push({ ctx: paras.slice(-3), rows: grid.map((r) => [...r].map((x) => x || "")) });
      });
    } else if (text) {
      const rows = text.split(/\r?\n/).map((l) => l.split("\t"));
      tables.push({ ctx: [], rows });
    }
    return { file: "Bảng dán", paras, tables };
  }
  /* ---------- PDF: dựng lại bảng từ đường kẻ ô và vị trí chữ (pdf.js, chạy trên máy) ---------- */
  async function readPdf(file) {
    await L360.u.loadScript("js/vendor/pdfjs/pdf.min.js");
    const lib = window.pdfjsLib;
    if (!lib) throw new Error("Không tải được bộ đọc PDF – kiểm tra kết nối mạng rồi thử lại.");
    const base = new URL("js/vendor/pdfjs/", document.baseURI).href;
    lib.GlobalWorkerOptions.workerSrc = base + "pdf.worker.min.js";
    let pdf;
    try {
      pdf = await lib.getDocument({ data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false }).promise;
    } catch (e) {
      throw new Error(/password/i.test(e && e.name + e.message) ? "PDF có mật khẩu – mở khoá rồi tải lên lại." : "Không mở được tệp PDF (tệp lỗi hoặc không phải PDF).");
    }
    const OPS = lib.OPS;
    const paras = [];
    const tables = [];
    let cur = null;
    let textChars = 0;
    let gridPages = 0;
    const flow = [];
    const mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
    const ap = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
    for (let pi = 1; pi <= pdf.numPages; pi++) {
      const page = await pdf.getPage(pi);
      const vp = page.getViewport({ scale: 1 });
      const H = vp.viewBox[3];
      // 1) Chữ: mỗi mẩu có toạ độ (gốc trên – trái)
      const tc = await page.getTextContent();
      const items = tc.items
        .filter((it) => it.str && it.str.trim())
        .map((it) => {
          const x = it.transform[4], y = H - it.transform[5], h = Math.abs(it.transform[3]) || it.height || 8;
          return { s: it.str.normalize("NFC"), x, x2: x + (it.width || it.str.length * h * 0.5), y, top: y - h * 0.8, h };
        });
      textChars += items.reduce((a, it) => a + it.s.length, 0);
      // 2) Đường kẻ: đoạn thẳng và hình chữ nhật mảnh (viền ô) theo ma trận biến đổi hiện hành
      const ol = await page.getOperatorList();
      const st = [];
      let ctm = [1, 0, 0, 1, 0, 0];
      const V = [], Hz = [];
      // Đường kẻ ô: nét vẽ (stroke) thẳng đứng/ngang, hoặc hình được tô nhưng rất mảnh (Word vẽ viền ô bằng hình chữ nhật mảnh).
      // Bỏ đường cắt (clip) và mặt tô của ô/đoạn chữ được tô màu (hình to) – không phải đường kẻ.
      let pV = [], pH = [], boxes = [], box = null;
      const W = vp.viewBox[2];
      const seg = (x1, y1, x2, y2) => {
        const [a, b] = ap(ctm, x1, y1), [c, d] = ap(ctm, x2, y2);
        const A = [a, H - b], B = [c, H - d];
        if (Math.abs(A[0] - B[0]) < 1.5 && Math.abs(A[1] - B[1]) > 3) pV.push({ x: (A[0] + B[0]) / 2, y0: Math.min(A[1], B[1]), y1: Math.max(A[1], B[1]) });
        else if (Math.abs(A[1] - B[1]) < 1.5 && Math.abs(A[0] - B[0]) > 3) pH.push({ y: (A[1] + B[1]) / 2, x0: Math.min(A[0], B[0]), x1: Math.max(A[0], B[0]) });
      };
      const pt = (x, y) => {
        const [a, b] = ap(ctm, x, y);
        if (!box) boxes.push((box = { x0: a, x1: a, y0: H - b, y1: H - b }));
        else (box.x0 = Math.min(box.x0, a)), (box.x1 = Math.max(box.x1, a)), (box.y0 = Math.min(box.y0, H - b)), (box.y1 = Math.max(box.y1, H - b));
      };
      const STROKE = [OPS.stroke, OPS.closeStroke, OPS.fillStroke, OPS.eoFillStroke, OPS.closeFillStroke, OPS.closeEOFillStroke];
      const FILL = [OPS.fill, OPS.eoFill];
      let clipping = false;
      const clear = () => ((pV = []), (pH = []), (boxes = []), (box = null), (clipping = false));
      for (let i = 0; i < ol.fnArray.length; i++) {
        const fn = ol.fnArray[i], args = ol.argsArray[i];
        if (STROKE.includes(fn)) {
          V.push(...pV), Hz.push(...pH);
          clear();
        } else if (FILL.includes(fn)) {
          boxes.forEach((q) => {
            const w = q.x1 - q.x0, h = q.y1 - q.y0;
            if (w < 2.5 && h > 3) V.push({ x: (q.x0 + q.x1) / 2, y0: q.y0, y1: q.y1 });
            else if (h < 2.5 && w > 3) Hz.push({ y: (q.y0 + q.y1) / 2, x0: q.x0, x1: q.x1 });
          });
          clear();
        } else if (fn === OPS.clip || fn === OPS.eoClip) clipping = true;
        else if (fn === OPS.endPath) {
          // Word cắt chữ trong từng ô theo đúng hình chữ nhật của ô: dùng làm ranh giới ô khi bảng không kẻ viền.
          if (clipping)
            boxes.forEach((q) => {
              const w = q.x1 - q.x0, h = q.y1 - q.y0;
              if (w < 3 || h < 3 || w > W * 0.6) return;
              V.push({ x: q.x0, y0: q.y0, y1: q.y1 }, { x: q.x1, y0: q.y0, y1: q.y1 });
              Hz.push({ y: q.y0, x0: q.x0, x1: q.x1 }, { y: q.y1, x0: q.x0, x1: q.x1 });
            });
          clear();
        }
        else if (fn === OPS.paintFormXObjectBegin) {
          st.push(ctm.slice());
          if (args && args[0]) ctm = mul(ctm, args[0]);
        } else if (fn === OPS.paintFormXObjectEnd) ctm = st.pop() || [1, 0, 0, 1, 0, 0];
        else if (fn === OPS.save) st.push(ctm.slice());
        else if (fn === OPS.restore) ctm = st.pop() || [1, 0, 0, 1, 0, 0];
        else if (fn === OPS.transform) ctm = mul(ctm, args);
        else if (fn === OPS.constructPath) {
          const ops = args[0], co = args[1];
          let k = 0, px = 0, py = 0, sx = 0, sy = 0;
          for (const op of ops) {
            if (op === OPS.moveTo) {
              (px = co[k++]), (py = co[k++]), (sx = px), (sy = py);
              box = null;
              pt(px, py);
            } else if (op === OPS.lineTo) {
              const x = co[k++], y = co[k++];
              seg(px, py, x, y);
              pt(x, y);
              (px = x), (py = y);
            } else if (op === OPS.rectangle) {
              const x = co[k++], y = co[k++], w = co[k++], h = co[k++];
              box = null;
              pt(x, y), pt(x + w, y + h);
              box = null;
              const [a, b] = ap(ctm, x, y), [c, d] = ap(ctm, x + w, y + h);
              if (!(Math.abs(c - a) > W * 0.9 && Math.abs(d - b) > H * 0.9)) (seg(x, y, x + w, y), seg(x, y + h, x + w, y + h), seg(x, y, x, y + h), seg(x + w, y, x + w, y + h));
            } else if (op === OPS.curveTo) {
              k += 4;
              (px = co[k++]), (py = co[k++]);
              pt(px, py);
            } else if (op === OPS.curveTo2 || op === OPS.curveTo3) {
              k += 2;
              (px = co[k++]), (py = co[k++]);
              pt(px, py);
            } else if (op === OPS.closePath) seg(px, py, sx, sy);
          }
        }
      }
      // 3) Các dòng chữ của trang (để đọc tiêu đề, năm học, “hết học kì I dạy hết tiết …”)
      const lineOf = (list) => {
        const L = [];
        list
          .slice()
          .sort((a, b) => a.y - b.y || a.x - b.x)
          .forEach((it) => {
            const l = L.find((z) => Math.abs(z.y - it.y) < Math.max(2.5, it.h * 0.4));
            if (l) l.items.push(it);
            else L.push({ y: it.y, items: [it] });
          });
        return L.sort((a, b) => a.y - b.y).map((l) => {
          const its = l.items.sort((a, b) => a.x - b.x);
          let t = "";
          its.forEach((it, i) => {
            const gap = i ? it.x - its[i - 1].x2 : 0;
            t += (i && gap > it.h * 0.18 && !/\s$/.test(t) && !/^\s/.test(it.s) ? " " : "") + it.s;
          });
          return { y: l.y, t: t.replace(/\s+/g, " ").trim() };
        });
      };
      const pageLines = lineOf(items);
      pageLines.forEach((l) => l.t && paras.push(l.t));
      // 4) Lưới ô: gộp đường kẻ trùng nhau
      const uniq = (vals, tol) => {
        const out = [];
        vals.sort((a, b) => a - b).forEach((v) => (out.length && v - out[out.length - 1] < tol ? 0 : out.push(v)));
        return out;
      };
      if (V.length < 2 || Hz.length < 2) {
        pageLines.forEach((l) => l.t && flow.push(l.t));
        continue;
      }
      gridPages++;
      const ys = uniq(Hz.map((h) => h.y), 2);
      // Độ phủ của đường kẻ ngang tại y trên đoạn [x0, x1] (các đoạn ngắn nối nhau vẫn tính).
      const cover = (y, x0, x1) => {
        const segs = Hz.filter((h) => Math.abs(h.y - y) < 2 && h.x1 > x0 && h.x0 < x1)
          .map((h) => [Math.max(x0, h.x0), Math.min(x1, h.x1)])
          .sort((a, b) => a[0] - b[0]);
        let tot = 0, end = x0;
        segs.forEach(([a, b]) => {
          if (b > end) (tot += b - Math.max(a, end)), (end = b);
        });
        return x1 > x0 ? tot / (x1 - x0) : 0;
      };
      // Mỗi dải giữa hai đường ngang: các đường dọc cắt qua dải đó là ranh giới ô (ô gộp ngang có ít ranh giới hơn).
      const bands = [];
      for (let i = 0; i + 1 < ys.length; i++) {
        const a = ys[i], b = ys[i + 1];
        if (b - a < 3) continue;
        const xs = uniq(V.filter((v) => v.y0 <= a + 2 && v.y1 >= b - 2).map((v) => v.x), 2);
        bands.push({ a, b, xs });
      }
      // Tách bảng: các dải liền nhau có đường dọc; dải không có đường dọc là khoảng trống giữa hai bảng.
      const groups = [];
      let g = null;
      bands.forEach((bd) => {
        if (bd.xs.length < 2) return (g = null);
        if (!g || bd.a - g.end > 4) groups.push((g = { bands: [], end: bd.b }));
        g.bands.push(bd);
        g.end = bd.b;
      });
      const textIn = (cells) => {
        const its = items.filter((it) => {
          const cy = it.y - it.h * 0.3;
          const cx = Math.min(it.x + 2, (it.x + it.x2) / 2);
          return cells.some((c) => cy > c.a && cy < c.b && cx > c.x0 && cx < c.x1);
        });
        // Nối các dòng trong ô; từ bị ngắt sau gạch nối (Cam-/pu-chia, 1945–/1954) thì nối liền.
        return lineOf(its).reduce((t, l) => (!t ? l.t : /\S[-–]$/.test(t) && /^[\p{L}\d]/u.test(l.t) ? t + l.t : t + " " + l.t), "").trim();
      };
      // Dòng tiêu đề: ít nhất hai ô mở đầu bằng tên cột quen thuộc (không nhầm với nội dung có chữ “bài học”).
      const headRow = (cellsText) =>
        cellsText.filter((c) => c.length < 160 && /^\s*(bài học\s*\/|bài học\s*$|bài học\s*\/?\s*chủ đề|tên chuyên đề|số\s*tiết|thời điểm|tiết dạy theo|tiết thứ|tên tiết dạy|tên bài dạy|nội dung chủ yếu|nội dung ôn tập|thiết bị dạy học|ghi chú)/i.test(c)).length >= 2;
      // Dòng chữ ngoài bảng (theo thứ tự trong tài liệu) – để lấy tiêu đề mục ngay trước mỗi bảng.
      const inTbl = (y) => groups.some((g2) => y > g2.bands[0].a - 1 && y < g2.end + 1 && uniq(g2.bands.flatMap((b) => b.xs), 2).length >= 3);
      const outside = pageLines.filter((l) => l.t && !inTbl(l.y));
      groups.forEach((gr) => {
        const cols = uniq(gr.bands.flatMap((b) => b.xs), 2);
        if (cols.length < 3) return;
        const W0 = cols[0], W1 = cols[cols.length - 1];
        const ci = (x) => {
          let k = 0;
          cols.forEach((c, i) => Math.abs(c - x) < Math.abs(cols[k] - x) && (k = i));
          return k;
        };
        // Ô trong từng dải; ô không có đường kẻ phía trên là phần nối tiếp của ô phía trên (ô gộp dọc).
        const cells = [];
        const owner = []; // owner[bandIndex][col] = ô
        gr.bands.forEach((bd, bi) => {
          owner[bi] = [];
          for (let j = 0; j + 1 < bd.xs.length; j++) {
            const x0 = bd.xs[j], x1 = bd.xs[j + 1];
            const c0 = ci(x0), c1 = Math.max(c0 + 1, ci(x1));
            let cell = null;
            if (bi > 0 && cover(bd.a, x0 + 1, x1 - 1) < 0.6) {
              const up = owner[bi - 1][c0];
              if (up && Math.abs(up.x0 - x0) < 4 && Math.abs(up.x1 - x1) < 4) cell = up;
            }
            if (!cell) cells.push((cell = { c0, c1, x0, x1, parts: [], first: bi, last: bi }));
            cell.parts.push({ a: bd.a, b: bd.b, x0, x1 });
            cell.last = bi;
            for (let k = c0; k < c1; k++) owner[bi][k] = cell;
          }
        });
        cells.forEach((c) => {
          c.text = textIn(c.parts);
          // Ô ở đầu trang không có đường kẻ phía trên: nối tiếp ô ở cuối trang trước (Word không kẻ viền khi ô chạy qua trang).
          const p0 = c.parts[0];
          c.open = c.first === 0 && cover(p0.a, p0.x0 + 1, p0.x1 - 1) < 0.6;
        });
        // Cột số tiết (cột khoá): lấy từ dòng tiêu đề, hoặc từ bảng đang đọc nếu đây là phần chạy sang trang sau.
        const RX_KEY = /tiết dạy theo|tiết thứ|^tiết( theo ppct)?$/i;
        const kc = cells.find((c) => c.first <= 1 && RX_KEY.test(c.text.trim()));
        const keyX = kc ? [kc.x0, kc.x1] : cur && cur.keyX && !headRow(cells.filter((c) => c.first === 0).map((c) => c.text)) ? cur.keyX : null;
        // Hàng thật: có đường kẻ cắt ngang cột số tiết (đường kẻ chỉ chia một ô nhỏ – VD ô năng lực số – không tách hàng).
        // Không xác định được cột số tiết: đường kẻ phải phủ phần lớn bề ngang bảng.
        const rowsIdx = [];
        gr.bands.forEach((bd, bi) => {
          const brk = !bi || (keyX ? cover(bd.a, keyX[0] + 1, keyX[1] - 1) >= 0.6 : cover(bd.a, W0, W1) >= 0.5);
          if (brk) rowsIdx.push([bi]);
          else rowsIdx[rowsIdx.length - 1].push(bi);
        });
        const ids = [];
        const rows = rowsIdx.map((bis, ri) => {
          const row = new Array(cols.length - 1).fill("");
          ids[ri] = [];
          for (let k = 0; k < row.length; k++) {
            const seen = [];
            bis.forEach((bi) => {
              const c = owner[bi][k];
              if (c && !seen.includes(c)) seen.push(c);
            });
            row[k] = seen.map((c) => c.text).filter(Boolean).join(" ");
            ids[ri][k] = seen.length === 1 ? seen[0] : null;
          }
          return row;
        });
        const isHead = headRow(rows[0]);
        if (isHead && !(cur && cur.cols.length === cols.length && cur.rows[0].join("|") === rows[0].join("|"))) {
          const top = gr.bands[0].a;
          const ctx = flow.concat(outside.filter((l) => l.y < top).map((l) => l.t)).slice(-4);
          cur = { ctx, rows, cols, page: pi, ids, from: 0, keyX };
          tables.push(cur);
        } else if (cur) {
          // Bảng chạy sang trang sau (có hoặc không lặp lại dòng tiêu đề): ghép cột theo vị trí.
          const off = isHead ? 1 : 0;
          const w = cur.rows[0].length;
          // Mỗi cột của trang này ứng với cột trùng phần lớn nhất của bảng gốc.
          const map = cols.slice(0, -1).map((x, i) => {
            const x1 = cols[i + 1];
            let k = -1, best = 0;
            for (let j = 0; j + 1 < cur.cols.length; j++) {
              const ov = Math.min(x1, cur.cols[j + 1]) - Math.max(x, cur.cols[j]);
              if (ov > best) (best = ov), (k = j);
            }
            return best > (x1 - x) * 0.5 ? k : -1;
          });
          const aligned = map.every((k) => k >= 0 && k < w);
          const key = cur.rows[0].findIndex((h) => /tiết dạy theo|tiết thứ|^tiết$/i.test(h.trim()));
          const outs = rows.slice(off).map((r, ri) => {
            const out = new Array(w).fill(""), oid = new Array(w).fill(null);
            if (aligned)
              r.forEach((v, i) => {
                if (v && out[map[i]] !== v && !(oid[map[i]] && oid[map[i]] === ids[ri + off][i])) out[map[i]] = out[map[i]] ? out[map[i]] + " " + v : v;
                oid[map[i]] = oid[map[i]] || ids[ri + off][i];
              });
            else (r.length < w ? new Array(w - r.length).fill("").concat(r) : r).slice(0, w).forEach((v, i) => (out[i] = v));
            return { out, oid };
          });
          const pStart = cur.rows.length;
          const f = outs[0];
          const last = cur.rows.length - 1;
          if (f && pi !== cur.page && last > 0) {
            const prev = cur.rows[last];
            const prevIds = cur.ids[last - cur.from] || [];
            // Không có viền trên (Word bỏ viền khi ô chạy qua trang) – không dùng được khi trang lặp lại dòng tiêu đề.
            const open = (k) => !isHead && f.oid[k] && f.oid[k].open;
            // Cột kiểu ô gộp dọc: tên chủ đề/bài, số tiết.
            const MERGE = cur.rows[0].map((h) => /bài học|chủ đề|chuyên đề|số tiết|tên tiết|tên bài/i.test(h) && !/tiết dạy theo|tiết thứ/i.test(h));
            // Cả hàng nối tiếp (ô số tiết không có viền trên, hoặc để trống) → gộp vào hàng cuối trang trước.
            const wholeRow = key >= 0 ? open(key) || (!f.out[key] && !!prev[key]) : false;
            let used = false;
            const spread = (k, full) => {
              cur.rows.forEach((r, ri) => ri >= cur.from && ri < last && prevIds[k] && (cur.ids[ri - cur.from] || [])[k] === prevIds[k] && (r[k] = full));
              prev[k] = full;
              outs.slice(1).forEach((o) => f.oid[k] && o.oid[k] === f.oid[k] && (o.out[k] = full));
              if (!wholeRow) f.out[k] = full;
            };
            f.out.forEach((v, k) => {
              if (k === key && !wholeRow) return;
              if (v && v === prev[k]) return;
              if (!v) {
                // Ô gộp chạy qua trang mà chữ nằm hết ở trang trước: dùng lại tên ở trang trước (như Word lặp ô gộp).
                if (MERGE[k] && prev[k] && (open(k) || isHead || (f.oid[k] && outs.slice(1).some((o) => o.oid[k] === f.oid[k])))) spread(k, prev[k]);
                return;
              }
              const cont = wholeRow || open(k) || (MERGE[k] && prev[k] && /^\p{Ll}/u.test(v));
              if (!cont) return;
              spread(k, (prev[k] + " " + v).trim());
              used = true;
            });
            if (wholeRow && (used || !f.out.some(Boolean))) outs.shift();
          }
          outs.forEach((o) => cur.rows.push(o.out));
          cur.ids = outs.map((o) => o.oid);
          cur.from = pStart;
          cur.page = pi;
        } else tables.push({ ctx: [], rows, cols, page: pi });
      });
      outside.forEach((l) => flow.push(l.t));
      if (flow.length > 40) flow.splice(0, flow.length - 40);
      page.cleanup && page.cleanup();
    }
    pdf.destroy && pdf.destroy();
    if (textChars < 50) throw new Error("PDF này là bản scan (ảnh) nên không có chữ để đọc. Dùng tệp Word/PDF xuất trực tiếp từ Word, hoặc nhập bảng bằng Excel.");
    if (!gridPages) throw new Error("Không thấy bảng kẻ ô trong PDF. Nếu bảng không có đường kẻ, mở PDF bằng Word (tự chuyển thành .docx) rồi tải lên.");
    tables.forEach((t) => ["cols", "page", "ids", "from"].forEach((k) => delete t[k]));
    return { file: file.name, paras: paras.slice(0, 60), tables };
  }

  async function readFile(file) {
    const n = (file.name || "").toLowerCase();
    if (n.endsWith(".docx")) return readDocx(file);
    if (/\.(xlsx|xlsm|xls|csv)$/.test(n)) return readXlsx(file);
    if (n.endsWith(".pdf")) return readPdf(file);
    if (n.endsWith(".doc")) throw new Error("Tệp .doc đời cũ: mở bằng Word, chọn Lưu thành .docx rồi tải lên.");
    throw new Error("Chỉ nhận tệp Word (.docx) hoặc Excel (.xlsx, .xls).");
  }

  /* ---------- Lưu trữ theo năm học ---------- */
  // Firebase: l360/ppct/{nam}/index/{id} (tóm tắt), l360/ppct/{nam}/docs/{id} (đầy đủ).
  // Bộ nạp sẵn (tệp tĩnh): data/ppct/{nam}/index.json + {id}.json – dùng khi trên máy chủ chưa có.
  const cache = {};
  const S = () => L360.store;
  const online = () => !!(L360.store && !L360.isLocal);
  async function staticIndex(nam) {
    const k = "si:" + nam;
    if (cache[k] !== undefined) return cache[k];
    try {
      const r = await fetch(`data/ppct/${nam}/index.json`, { cache: "no-cache" });
      cache[k] = r.ok ? await r.json() : null;
    } catch (e) {
      cache[k] = null;
    }
    return cache[k];
  }
  async function staticYears() {
    if (cache.sy !== undefined) return cache.sy;
    try {
      const r = await fetch("data/ppct/years.json", { cache: "no-cache" });
      cache.sy = r.ok ? await r.json() : [];
    } catch (e) {
      cache.sy = [];
    }
    return cache.sy;
  }
  const arr = (x) => (Array.isArray(x) ? x : x && typeof x === "object" ? Object.keys(x).sort((a, b) => a - b).map((k) => x[k]) : []);
  // Bảng đã lưu từ trước có số tiết dính (VD 3839 = tiết 38, 39): tách khi đọc, tính lại tổng số tiết.
  const unglue = (t) => {
    const n = Number(t.so) || 0;
    if (n < 1000) return [t];
    const st = String(n);
    for (let k = 1; k < st.length; k++) {
      const a = Number(st.slice(0, k)), b = Number(st.slice(k));
      if (b === a + 1 && st.slice(k)[0] !== "0") return [Object.assign({}, t, { so: a }), Object.assign({}, t, { so: b })];
    }
    return [t];
  };
  function fixDoc(d) {
    if (!d) return null;
    d.bai = arr(d.bai).map((b) => {
      const tiet = arr(b.tiet)
        .map((t) => Object.assign(t, { nls: arr(t.nls), ai: arr(t.ai) }))
        .flatMap(unglue)
        .sort((x, y) => x.so - y.so);
      // Mô tả cả bài dồn vào ô của tiết đầu ("… Tiết 2: … Tiết 3: …") thì trả về đúng từng tiết
      return Object.assign(b, { tiet: L360.Curr && L360.Curr.chiaTiet ? L360.Curr.chiaTiet(tiet) : tiet });
    });
    d.kt = arr(d.kt);
    if (Number(d.tongTiet) >= 1000) d.tongTiet = Math.max(0, ...d.bai.flatMap((b) => b.tiet.map((t) => t.so)).filter((n) => n < 1000));
    return d;
  }
  // Bảng trên máy chủ chỉ là bản chép của bộ nạp sẵn (chưa ai nạp tệp mới) và bộ nạp sẵn đã được sửa sau đó → dùng bộ nạp sẵn.
  const staleCopy = (srv, st) => !!(srv && st && st.rev && (!srv.nguon || srv.nguon.kieu === "nap-san") && ((srv.nguon && srv.nguon.luc) || 0) < st.rev);
  const summary = (d) => ({
    id: d.id,
    mon: d.mon,
    lop: d.lop,
    cd: !!d.cd,
    tongTiet: d.tongTiet || 0,
    soBai: (d.bai || []).length,
    khop: d.khop || null,
    tieuDe: d.tieuDe || "",
    nguon: d.nguon || null,
    canKiem: check(d).filter((x) => x.lv !== "info").length
  });

  const Ppct = {
    norm,
    sim,
    yearNow,
    yearLabel,
    parse,
    match,
    check,
    rangeText,
    isExtra,
    readFile,
    readPaste,
    docId,
    summary,
    async years() {
      const set = new Set([...(await staticYears()), yearNow()]);
      try {
        const y = S() && (await S().get("ppct/_years"));
        if (y) Object.keys(y).forEach((k) => set.add(k));
      } catch (e) {}
      return [...set].sort().reverse();
    },
    async list(nam) {
      nam = nam || yearNow();
      const out = {};
      const si = await staticIndex(nam);
      (si || []).forEach((x) => (out[x.id] = Object.assign({ nguon: { kieu: "nap-san" } }, x)));
      try {
        const fb = S() && (await S().get(`ppct/${nam}/index`));
        if (fb)
          Object.keys(fb).forEach((id) => {
            const f = fb[id];
            if (f && f.xoa) return delete out[id];
            if (staleCopy(f, out[id])) return; // bản trên máy chủ chép từ bộ nạp sẵn cũ – dùng bộ nạp sẵn đã sửa
            out[id] = f;
          });
      } catch (e) {}
      return Object.values(out).sort((a, b) => a.lop - b.lop || String(a.mon).localeCompare(b.mon) || (a.cd ? 1 : 0) - (b.cd ? 1 : 0));
    },
    async get(id, nam) {
      nam = nam || (await Ppct.activeYear());
      const k = `d:${nam}:${id}`;
      if (cache[k] !== undefined) return cache[k];
      let d = null;
      try {
        d = S() && (await S().get(`ppct/${nam}/docs/${id}`));
      } catch (e) {}
      if (d) {
        const si = await staticIndex(nam);
        if (staleCopy(d, si && si.find((x) => x.id === id))) d = null;
      }
      if (!d) {
        const si = await staticIndex(nam);
        if (si && si.some((x) => x.id === id)) {
          try {
            const r = await fetch(`data/ppct/${nam}/${id}.json`, { cache: "no-cache" });
            d = r.ok ? await r.json() : null;
          } catch (e) {}
        }
      }
      return (cache[k] = fixDoc(d));
    },
    // Năm học đang dùng: năm hiện hành nếu đã có PPCT, nếu chưa thì năm gần nhất có dữ liệu.
    async activeYear() {
      if (cache.ay) return cache.ay;
      const ys = await Ppct.years();
      for (const y of [yearNow()].concat(ys)) {
        if ((await Ppct.list(y)).length) return (cache.ay = y);
      }
      return (cache.ay = yearNow());
    },
    async forSubject(mon, lop, opt) {
      opt = opt || {};
      return Ppct.get(docId(mon, lop, !!opt.cd), opt.nam || (await Ppct.activeYear()));
    },
    // Thông tin PPCT gắn vào tiết học (lưu trong gói bài học).
    infoFor(doc, b, thu) {
      const ti = Math.max(0, Math.min(b.tiet.length - 1, (thu || 1) - 1));
      const t = b.tiet[ti];
      // Tiết học kế tiếp (để giao nhiệm vụ chuẩn bị bài): tiết sau của cùng bài, hoặc bài kế tiếp trong Phụ lục 1.
      let sau = null;
      if (ti < b.tiet.length - 1) sau = { cungBai: true, ten: b.ten, noiDung: b.tiet[ti + 1].noiDung || "" };
      else {
        const nb = (doc.bai || [])[(doc.bai || []).indexOf(b) + 1];
        if (nb) sau = { cungBai: false, ten: nb.ten, noiDung: ((nb.tiet || [])[0] || {}).noiDung || "" };
      }
      return {
        sau,
        nam: doc.nam,
        doc: doc.id,
        bai: b.id,
        tong: b.tiet.length,
        cacTiet: b.tiet.map((x) => x.so),
        so: t.so,
        tuan: t.tuan || 0,
        tuanBai: [...new Set(b.tiet.map((x) => x.tuan).filter(Boolean))],
        noiDung: t.noiDung || "",
        khac: b.tiet.map((x, i) => (i === (thu || 1) - 1 ? null : { thu: i + 1, so: x.so, noiDung: x.noiDung })).filter(Boolean)
      };
    },
    // Tìm bài trong PPCT theo khoá bài SGK hoặc khoá PPCT ("ppct:{docId}:{baiId}").
    async forLesson(key, opt) {
      opt = opt || {};
      if (!key) return null;
      let doc = null, bai = null;
      const m = String(key).match(/^ppct:([^:]+):(.+)$/);
      if (m) {
        doc = await Ppct.get(m[1], opt.nam);
        bai = doc && doc.bai.find((b) => b.id === m[2]);
      } else {
        const l = L360.Curr && L360.Curr.lesson(key);
        const mon = opt.mon || (l && l.subject);
        const lop = opt.lop || (l && l.grade);
        if (!mon || !lop) return null;
        const cdBook = l && L360.Curr.books[l.bookId] && L360.Curr.books[l.bookId].cd;
        doc = await Ppct.forSubject(mon, lop, { cd: !!cdBook, nam: opt.nam });
        bai = doc && doc.bai.find((b) => b.key === key);
      }
      return doc && bai ? { doc, bai } : null;
    },
    baiKey: (doc, b) => b.key || `ppct:${doc.id}:${b.id}`,
    async save(doc, by) {
      const d = JSON.parse(JSON.stringify(doc));
      d.nguon = Object.assign({}, d.nguon || {}, { luc: Date.now(), boi: by || "" });
      const nam = d.nam;
      await S().set(`ppct/${nam}/docs/${d.id}`, d);
      await S().set(`ppct/${nam}/index/${d.id}`, summary(d));
      await S().set(`ppct/_years/${nam}`, true);
      cache[`d:${nam}:${d.id}`] = fixDoc(d);
      return d;
    },
    async remove(id, nam) {
      await S().set(`ppct/${nam}/docs/${id}`, null);
      await S().set(`ppct/${nam}/index/${id}`, { id, xoa: true });
      delete cache[`d:${nam}:${id}`];
    },
    // Tạo năm học mới bằng cách chép mọi bảng của năm trước (rồi nạp tệp mới hoặc sửa các dòng thay đổi).
    async copyYear(from, to, by, onProgress) {
      const list = await Ppct.list(from);
      let n = 0;
      for (const x of list) {
        const d = await Ppct.get(x.id, from);
        if (!d) continue;
        const c = JSON.parse(JSON.stringify(d));
        c.nam = to;
        c.nguon = { kieu: "chep-nam", tu: from };
        await Ppct.save(c, by);
        n++;
        onProgress && onProgress(n, list.length);
      }
      return n;
    },
    // Nhãn số tiết PPCT của một bài, vd "3 tiết · tiết 7–9" hoặc "tiết 7, 8, 12".
    tietText(b) {
      const s = (b.tiet || []).map((t) => t.so);
      if (!s.length) return "";
      const run = s.every((x, i) => !i || x === s[i - 1] + 1);
      return `${s.length} tiết · tiết ${run && s.length > 1 ? `${s[0]}–${s[s.length - 1]}` : s.join(", ")}`;
    },
    // Tuần của một bài (để xếp tiết kiểm tra xen giữa).
    tuanOf: (b) => ((b.tiet || []).find((t) => t.tuan) || {}).tuan || 0,
    // Gợi ý chia nội dung bài cho các tiết: KĐ ở tiết đầu, LT + VD ở tiết cuối.
    plan(b) {
      const n = (b.tiet || []).length;
      return (b.tiet || []).map((t, i) => ({
        so: t.so,
        thu: i + 1,
        tong: n,
        tuan: t.tuan,
        ten: t.ten,
        noiDung: t.noiDung,
        thietBi: t.thietBi,
        nls: t.nls,
        ai: t.ai,
        phases: n === 1 ? ["khoi-dong", "hinh-thanh", "luyen-tap", "van-dung"] : i === 0 ? ["khoi-dong", "hinh-thanh"] : i === n - 1 ? ["hinh-thanh", "luyen-tap", "van-dung"] : ["hinh-thanh"]
      }));
    }
  };
  L360.Ppct = Ppct;
})();
