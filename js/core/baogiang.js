/* Báo giảng CSDL: điền cột "Tiết theo PPCT" vào template báo giảng tuần của giáo viên.
   - Nguồn: Syllabus CSDL của trường (quản trị viên tải lên mỗi năm; có sẵn bản năm 2026–2027),
     kèm Syllabus HĐTN-HN (kiểu tiết GVCN/GVBM).
   - Quy tắc: báo lần lượt theo từng tuần; mỗi tiết của một lớp chỉ báo một lần (đối chiếu với SỔ các tuần khác);
     Ngữ văn, Lịch sử, Địa lí, LS&ĐL, GDCD, GDKT&PL (kiểm tra chung) không báo tiết kiểm tra;
     GDĐP, HĐTN (kiểm tra/đánh giá tại lớp) báo tiết kiểm tra như tiết thường.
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
  const KT_SKIP = ["ngu van", "lich su", "dia li", "dia ly", "lich su va dia li", "lich su va dia ly", "lich su - dia li", "gdcd", "giao duc cong dan", "gdkt&pl", "gdktpl", "gdkt & pl", "giao duc kinh te va phap luat"];
  const skipKT = (mon) => KT_SKIP.includes(norm(mon).replace(/^chuyen de (hoc tap )?/, ""));
  const isKT = (row) => /^KT/i.test(row[0]) || /^(kiem tra|danh gia) (giua|cuoi)/.test(norm(row[1]));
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
    /* opt: syl {khoi: doc} · ledger {tuần: {rows, src}} · prev {key: {code, tuan}} (tiến độ lưu kiểu cũ)
            last {key: mã tiết | ""} do giáo viên chọn tay ("" = bắt đầu từ tiết đầu) · roles {key: "auto"|"GVCN"|"GVBM"|"all"}
            th {key} · off {thứ: lí do} · fix {dòng: mã} · gap {tuần: "bo"} (tuần thiếu không báo tiết nào) · cal (lịch nghỉ)
            redo: bỏ các tiết điền sẵn trong tệp và tính lại
       Kết quả: rows (out, ten, flag, lv: "bad"|"warn"|"info"), last, gaps, est {key: [mã tính bù]}, sot {key: [mã bị bỏ sót]}, need [key chưa biết tiến độ] */
    fill(tpl, opt) {
      const cur = tpl.tuan || 0;
      const led = {};
      Object.entries(opt.ledger || {}).forEach(([w, x]) => Number(w) && Number(w) !== cur && x && (led[w] = u.vals(x.rows || {}).filter((o) => o && o.mon && o.lop)));
      const weeks = Object.keys(led).map(Number).sort((x, y) => x - y);
      const before = weeks.filter((w) => !cur || w < cur), after = weeks.filter((w) => cur && w > cur);
      // Tuần thiếu trong sổ, tính từ tuần đầu tiên đã biết đến trước tuần đang làm
      const olds = Object.values(opt.prev || {}).filter((x) => x && x.code && Number(x.tuan) && (!cur || x.tuan < cur));
      const known = new Set(before.concat(olds.map((x) => Number(x.tuan))));
      const gaps = [];
      if (cur && known.size) for (let w = Math.min(...known) + 1; w < cur; w++) if (!known.has(w)) gaps.push(w);
      const lists = {}, est = {}, need = [];
      const cnt = (rows, key, w) => rows.filter((o) => !THAY.test(norm(o.kieu)) && BG.keyFor(opt.syl, o) === key && !BG.isOff(tpl, o.thu, w, opt.cal)).length;

      const listOf = (row) => {
        const k = khoiOf(row.lop), ml = BG.monList(opt.syl[k], row.mon);
        if (!ml) return null;
        const key = keyOf(k, ml.name, row.lop);
        if (lists[key]) return lists[key];
        const L = (lists[key] = { key, name: ml.name, rows: ml.rows, hd: isHDTN(ml.name), used: {}, taken: new Set(), ptr: -1, th: !!(opt.th || {})[key] });
        L.st = L.hd ? BG.stylesOf(ml.rows) : [];
        L.role = (opt.roles || {})[key] || (L.hd ? "auto" : "all");
        L.ok = (i) => !(skipKT(L.name) && isKT(L.rows[i])) && (L.th || !isTH(L.rows[i]));
        L.idx = (c) => (maOf(c) ? L.rows.findIndex((x) => maOf(x[0]) === maOf(c)) : -1);
        let seenW = 0;
        weeks.forEach((w) =>
          led[w].forEach((o) => {
            if (BG.keyFor(opt.syl, o) !== key) return;
            if (L.hd && isMonFirst(o)) L.home = true;
            String(o.ppct || "").split(/[,;]/).map(maOf).filter(Boolean).forEach((c) => {
              const i = L.idx(c);
              if (i < 0) return;
              (L.used[i] = L.used[i] || []).push(w);
              if (!cur || w < cur) ((L.ptr = Math.max(L.ptr, i)), (seenW = Math.max(seenW, w)));
            });
          })
        );
        // Tệp các tuần khác đang chờ làm cũng cho biết ai là chủ nhiệm
        if (L.hd && (opt.khac || []).some((t) => t.rows.some((o) => isMonFirst(o) && BG.keyFor(opt.syl, o) === key))) L.home = true;
        const old = (opt.prev || {})[key];
        if (old && old.code && !seenW && (!cur || Number(old.tuan) < cur)) ((L.ptr = L.idx(old.code)), (seenW = Number(old.tuan) || 0));
        const man = (opt.last || {})[key];
        if (man != null) {
          L.ptr = man === "" ? -1 : L.idx(man);
          L.manual = true;
          return L;
        }
        if (L.hd) return L;
        if (!seenW) {
          // Chưa biết lớp này báo đến đâu: tuần 1 thì bắt đầu từ tiết đầu; tuần sau thì không đoán bừa
          if (cur > 1) {
            const n = cnt(tpl.rows, key, cur), all = L.rows.filter((x) => !isTH(x)).length;
            // Môn chia đều 35 tuần thì có thể gợi ý, nhưng thầy cô phải bấm chọn mới điền
            if (n && all === 35 * n) L.hint = L.rows.indexOf(L.rows.filter((x) => !isTH(x))[n * (cur - 1) - 1]);
            L.need = true;
            need.push(key);
          }
          return L;
        }
        L.seenW = seenW;
        // Tính bù các tuần thiếu sau lần báo cuối: coi như đã dạy đủ theo thời khoá biểu
        gaps.filter((w) => w > seenW && (opt.gap || {})[w] !== "bo").forEach((w) => {
          const near = before.filter((x) => x < w).pop();
          let n = near ? cnt(led[near], key, w) : 0;
          if (!n) n = cnt(tpl.rows, key, w);
          while (n-- > 0) {
            const i = BG.nextOk(L, L.ptr);
            if (i < 0) break;
            L.ptr = i;
            (L.used[i] = L.used[i] || []).push(w);
            (est[key] = est[key] || []).push(L.rows[i][0]);
          }
        });
        return L;
      };

      const pre = (row) => (opt.fix || {})[row.r] || (opt.redo ? "" : row.ppct);
      const codesOf = (v) => String(v || "").split(/[,;]/).map(maOf).filter(Boolean);
      const live = (row) => row.mon && row.lop && !NGHI.includes(norm(row.kieu)) && !((opt.off || {})[row.thu] != null && !pre(row));
      const hdN = {}, hdMon = {};
      // Mã điền sẵn hoặc chọn tay: giữ chỗ trước để phần tự động không lấy trùng
      tpl.rows.forEach((row) => {
        if (!row.mon || !row.lop) return;
        const L = listOf(row);
        if (!L) return;
        if (L.hd) ((hdN[L.key] = (hdN[L.key] || 0) + 1), isMonFirst(row) && (hdMon[L.key] = true));
        if (live(row)) codesOf(pre(row)).forEach((c) => L.idx(c) >= 0 && L.taken.add(L.idx(c)));
      });
      const bao = (ws) => `tuần ${[...new Set(ws)].sort((x, y) => x - y).join(", ")}`;
      const tuanCu = (L, i) => (L.used[i] || []).filter((w) => !cur || w < cur);
      const tuanSau = (L, i) => (L.used[i] || []).filter((w) => cur && w > cur);
      const done = {};
      const out = tpl.rows.map((row) => {
        const o = Object.assign({}, row, { out: opt.redo ? "" : row.ppct, kieuOut: row.kieu, noteOut: row.note, flag: "", lv: "", ten: "" });
        const say = (lv, t) => {
          const rank = { "": 0, info: 1, warn: 2, bad: 3 };
          o.flag = o.flag ? o.flag + " · " + t : t;
          if (rank[lv] > rank[o.lv]) o.lv = lv;
        };
        if (!row.mon || !row.lop) return o;
        const k = khoiOf(row.lop), L = listOf(row);
        if (!L) return say("bad", opt.syl[k] ? `Syllabus khối ${k} không có môn "${row.mon}"` : `Chưa có Syllabus khối ${k}`), o;
        o.key = L.key;
        const off = (opt.off || {})[row.thu], fix = pre(row);
        if (off != null && !fix) return Object.assign(o, { kieuOut: "Nghỉ lễ", noteOut: off || "Nghỉ lễ", out: "", flag: "Ngày nghỉ", lv: "off" });
        if (NGHI.includes(norm(row.kieu))) return say("info", row.kieu), o;
        const put = (i) => {
          o.out = L.rows[i][0];
          o.ten = L.rows[i][1];
          o.auto = true;
          if (L.hd && L.st[i].s) o.kieuTiet = L.st[i].s;
          L.taken.add(i);
          L.ptr = Math.max(L.ptr, i);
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
          if (L.hd) o.kieuTiet = [...new Set(ix.map((i) => (L.st[i] || {}).s).filter(Boolean))].join(", ");
          if (ix.some((i) => i < 0)) say("bad", "Mã tiết không có trong Syllabus");
          ix.filter((i) => i >= 0).forEach((i) => {
            if (tuanCu(L, i).length) say("bad", `Tiết ${L.rows[i][0]} đã báo ở ${bao(tuanCu(L, i))}`);
            else if ((done[L.key] || []).includes(i)) say("bad", `Tiết ${L.rows[i][0]} bị ghi hai lần trong tuần này`);
            L.ptr = Math.max(L.ptr, i);
            (done[L.key] = done[L.key] || []).push(i);
          });
          return o;
        }
        if (THAY.test(norm(row.kieu))) return say("info", `${row.kieu}: thầy cô tự điền tiết của lớp`), o;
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
        if (L.need) {
          if (L.hint != null && (L.hint = BG.nextOk(L, L.hint, free)) >= 0) ((o.alt = L.rows[L.hint][0]), (o.altTen = L.rows[L.hint][1]), (o.goi = true));
          return say("bad", "Chưa biết lớp này đã báo đến tiết nào: nạp tệp tuần trước hoặc chọn ở mục 3"), o;
        }
        const i = BG.nextOk(L, L.ptr, free);
        if (i < 0) return say("bad", "Đã hết tiết trong Syllabus"), o;
        put(i);
        const hk = Number(L.rows[i][3]) || 0;
        if (cur && hk && (cur <= HK1 ? 1 : 2) !== hk) say("warn", `Tiết ${o.out} thuộc học kì ${hk === 1 ? "I" : "II"} trong khi đang là tuần ${cur}: kiểm tra lại tiến độ`);
        return o;
      });

      const last = {}, sot = {}, lst = {};
      Object.values(lists).forEach((L) => {
        const cu = Object.keys(L.used).map(Number).filter((i) => tuanCu(L, i).length).sort((x, y) => x - y);
        lst[L.key] = { manual: !!L.manual, need: !!L.need, home: !!L.home, tuan: L.seenW || 0, cu: cu.filter((i) => !(est[L.key] || []).includes(L.rows[i][0])).map((i) => L.rows[i][0]) };
        if (L.ptr >= 0) last[L.key] = L.rows[L.ptr][0];
        // Tiết bị bỏ sót: nằm giữa các tiết đã báo mà chưa báo
        if (!L.hd && cu.length) {
          const moi = new Set(done[L.key] || []), m = [];
          for (let i = cu[0]; i < L.ptr; i++) if (L.ok(i) && !cu.includes(i) && !moi.has(i)) m.push(L.rows[i][0]);
          if (m.length) sot[L.key] = m;
        }
      });
      return { rows: out, last, gaps, est, sot, need, info: lst, weeks: before, after };
    },
    nextOk(L, from, free) {
      for (let i = from + 1; i < L.rows.length; i++) if (L.ok(i) && (!free || free(i))) return i;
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
      return { roles, th: dec(o && o.th) };
    },
    async saveOpts(uid, nam, roles, th) {
      const enc = (m) => Object.fromEntries(Object.entries(m || {}).filter(([, v]) => v != null && v !== false).map(([k, v]) => [fbKey(k), { key: k, v }]));
      const dec = { roles: {}, th: {} };
      try {
        localStorage.setItem(`l360:bgopts:${uid}:${nam}`, JSON.stringify({ v: 3, roles, th }));
      } catch (e) {}
      await S().set(`baogiang/progress/${uid}/${nam}/_opts`, { v: 3, roles: enc(roles), th: enc(th), at: Date.now() });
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
    async saveProgress(uid, nam, tuan, last, rows, chu, tpl) {
      const upd = {};
      Object.entries(last).forEach(([k, code]) => (upd[fbKey(k)] = { key: k, code, tuan, at: Date.now() }));
      await S().update(`baogiang/progress/${uid}/${nam}`, upd);
      await S().set(`baogiang/reports/${uid}/${nam}/${BG.oSo(tuan || 0, chu, tpl)}`, {
        gv: tpl.gv || "",
        ma: tpl.maGv || "",
        tuan,
        at: Date.now(),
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
