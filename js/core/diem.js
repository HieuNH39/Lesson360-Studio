/* Check điểm: đọc bảng điểm Excel (file điểm gốc, template FSP / CSDL từng lớp), nhận cột (mã học sinh, mã định danh,
   họ tên, lớp, ngày sinh, TX1…, GK, CK…), ghép học sinh theo khoá giáo viên chọn, điền điểm vào template
   (ghi thẳng vào XML – giữ nguyên định dạng, công thức) và so sánh hai bảng điểm. Mọi xử lí chạy trên máy. */
(function () {
  const L360 = window.L360;
  const u = L360.u;

  const strip = (s) =>
    String(s == null ? "" : s)
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D");
  const norm = (s) => strip(s).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  // Họ tên: bỏ khoảng trắng thừa, không phân biệt hoa thường, gộp hai cách bỏ dấu (Thuỳ/Thùy, Hoà/Hòa).
  const TONES = "̣̀́̉̃";
  const canonTone = (w) => {
    let d = w.normalize("NFD");
    for (const [a, b] of [["o", "a"], ["o", "e"], ["u", "y"]]) for (const t of TONES) if (d.endsWith(a + t + b) && !(a === "u" && /q.{2}$/i.test(d.slice(0, -1)))) d = d.slice(0, -3) + a + b + t;
    return d.normalize("NFC");
  };
  const normName = (s) =>
    String(s == null ? "" : s)
      .normalize("NFC")
      .toLowerCase()
      .replace(/\s+/g, " ")
      .trim()
      .split(" ")
      .map(canonTone)
      .join(" ");
  const normId = (s) => String(s == null ? "" : s).replace(/^'/, "").replace(/\s+/g, "").toUpperCase();
  const normLop = (s) =>
    strip(s)
      .toUpperCase()
      .replace(/^LOP\s*/, "")
      .replace(/[\s._-]+/g, "");
  const colLetter = (i) => {
    let s = "";
    i++;
    while (i) {
      const m = (i - 1) % 26;
      s = String.fromCharCode(65 + m) + s;
      i = Math.floor((i - 1) / 26);
    }
    return s;
  };

  /* ---------------- Nhận cột ---------------- */
  // Tên chuẩn của cột điểm: TX1…TXn, GK, CK; trả về null nếu không phải cột điểm cần chép.
  function scoreKey(top, sub) {
    const t = norm(top), s = norm(sub);
    if (!t && !s) return null;
    if (/\b(tbm|tb|trung binh|xep loai|hanh kiem|nhan xet|ghi chu|stt|ngay sinh|lop)\b/.test(t)) return null;
    const both = (t + " " + s).trim();
    let m;
    if (/\b(ddg ?tx|ddgtx\d*|tx\d*|thuong xuyen|kttx|kiem tra thuong xuyen|diem tx)\b/.test(t) || /^(ddg ?)?tx ?\d+$/.test(s)) {
      const n = (m = /(\d+)\s*$/.exec(s)) ? m[1] : (m = /tx\s*(\d+)/.exec(t)) ? m[1] : (m = /(\d+)\s*$/.exec(t)) ? m[1] : null;
      return n ? "TX" + Number(n) : "TX?";
    }
    if (/\b(ddg ?gk|ddggk|gk|gki|gkii|giua ky|giua ki|giua hoc ky|giua hoc ki|giua hk|ktgk|kiem tra giua)/.test(both)) return "GK";
    if (/\b(ddg ?ck|ddgck|ck|cki|ckii|cuoi ky|cuoi ki|cuoi hoc ky|cuoi hoc ki|cuoi hk|ktck|kiem tra cuoi)/.test(both)) return "CK";
    return null;
  }
  const KEYCOL = [
    ["name", /^(ho va ten|ho ten|ho va ten hoc sinh|ten hoc sinh|hoc sinh|ho ten hoc sinh)$/],
    ["hs", /^(ma hoc sinh|ma hs|ma so hoc sinh|ma sinh vien|ma hoc vien|ma hv|mhs)$/],
    ["dd", /^(ma dinh danh( bo gd ?& ?dt| bo gd dt| bo gddt)?|ma dinh danh hoc sinh|ma so gd|ma so gd dt|ma bo gd|ma sgd|ma dinh danh ca nhan|ma csdl|ma moet)$/],
    ["lop", /^(lop|lop hoc|ten lop|ma lop)$/],
    ["dob", /^(ngay sinh|ngay thang nam sinh)$/],
    ["stt", /^stt$/]
  ];
  // Một trang tính → bảng: dòng tiêu đề, các cột khoá, các cột điểm, các dòng học sinh.
  function readSheet(X, sh, sheetName, fileName) {
    if (!sh || !sh["!ref"]) return null;
    const rg = X.utils.decode_range(sh["!ref"]);
    const val = (r, c) => {
      const cell = sh[X.utils.encode_cell({ r, c })];
      return cell == null ? null : cell.v;
    };
    const txt = (r, c) => {
      const v = val(r, c);
      return v == null ? "" : String(v).trim();
    };
    // Dòng tiêu đề: dòng có cột họ tên (hoặc mã học sinh) trong 20 dòng đầu.
    let hr = -1;
    for (let r = rg.s.r; r <= Math.min(rg.e.r, rg.s.r + 25) && hr < 0; r++)
      for (let c = rg.s.c; c <= rg.e.c; c++) {
        const t = norm(txt(r, c));
        if (KEYCOL[0][1].test(t) || KEYCOL[1][1].test(t) || KEYCOL[2][1].test(t)) {
          hr = r;
          break;
        }
      }
    if (hr < 0) return null;
    // Ô gộp ở dòng tiêu đề (ĐĐG TX gộp E:H) → mỗi cột con nhận tên nhóm.
    const top = {};
    for (let c = rg.s.c; c <= rg.e.c; c++) top[c] = txt(hr, c);
    (sh["!merges"] || []).forEach((m) => {
      if (m.s.r <= hr && m.e.r >= hr) for (let c = m.s.c; c <= m.e.c; c++) if (!top[c]) top[c] = txt(m.s.r, m.s.c);
    });
    // Dòng phụ ngay dưới (số thứ tự cột TX 1, 2, 3…) nếu có.
    let nameC = null;
    for (let c = rg.s.c; c <= rg.e.c && nameC == null; c++) if (KEYCOL[0][1].test(norm(top[c]))) nameC = c;
    let subRow = -1;
    if (hr + 1 <= rg.e.r && (nameC == null || !txt(hr + 1, nameC)))
      for (let c = rg.s.c; c <= rg.e.c; c++) if (/^\d{1,2}$/.test(txt(hr + 1, c)) && /tx|thuong xuyen|kttx/.test(norm(top[c]))) subRow = hr + 1;
    const cols = { key: {}, score: {}, order: [] };
    const txCount = {};
    for (let c = rg.s.c; c <= rg.e.c; c++) {
      const t = norm(top[c]);
      const kc = KEYCOL.find(([, re]) => re.test(t));
      if (kc && cols.key[kc[0]] == null) {
        cols.key[kc[0]] = c;
        continue;
      }
      let k = scoreKey(top[c], subRow >= 0 ? txt(subRow, c) : "");
      if (k === "TX?") k = "TX" + (txCount[norm(top[c])] = (txCount[norm(top[c])] || 0) + 1);
      if (k && cols.score[k] == null) {
        cols.score[k] = { c, letter: colLetter(c), head: [top[c], subRow >= 0 ? txt(subRow, c) : ""].filter(Boolean).join(" ").replace(/\s+/g, " ") };
        cols.order.push(k);
      }
    }
    if (cols.key.name == null && cols.key.hs == null && cols.key.dd == null) return null;
    // Lớp ghi ở phần đầu trang (“Lớp: 10A1”), tên trang hoặc tên tệp.
    let lopHead = "";
    for (let r = rg.s.r; r < hr && !lopHead; r++)
      for (let c = rg.s.c; c <= Math.min(rg.e.c, rg.s.c + 12) && !lopHead; c++) {
        const t = txt(r, c);
        let m = /^\s*l[ớo]p\s*(?:h[ọo]c)?\s*:?\s*([0-9]{1,2}\s*[A-Za-zĐđ][0-9A-Za-z]{0,4})\s*$/i.exec(t);
        if (m) lopHead = m[1];
        else if (/^\s*l[ớo]p\s*:?\s*$/i.test(t)) {
          const nx = txt(r, c + 1);
          if (/^[0-9]{1,2}\s*[A-Za-z][0-9A-Za-z]{0,4}$/.test(nx)) lopHead = nx;
        } else if ((m = /\bl[ớo]p\s*:?\s*([0-9]{1,2}[A-Za-z][0-9A-Za-z]{0,4})\b/i.exec(t))) lopHead = m[1];
      }
    const fromName = (s) => ((s || "").match(/(?:^|[^0-9A-Za-z])((?:1[0-2]|[6-9])[A-Za-z]\d{0,2})(?![0-9A-Za-z])/) || [])[1] || "";
    const lopDefault = lopHead || fromName(sheetName) || fromName(fileName);
    // “Các cột điểm bắt buộc: DDGTX1, DDGTX2, DDGGK, DDGCK” (template FSP).
    let required = null;
    for (let r = rg.s.r; r < hr && !required; r++)
      for (let c = rg.s.c; c <= rg.e.c && !required; c++)
        if (/cot diem bat buoc/.test(norm(txt(r, c)))) {
          const list = (txt(r, c).split(":")[1] || "").trim() || txt(r, c + 1);
          required = list
            .split(/[,;]/)
            .map((x) => norm(x).replace(/\s+/g, ""))
            .filter(Boolean)
            .map((x) => (/tx(\d+)$/.exec(x) ? "TX" + Number(/tx(\d+)$/.exec(x)[1]) : /gk/.test(x) ? "GK" : /ck/.test(x) ? "CK" : null))
            .filter(Boolean);
        }
    // Kiểu ô ở cột điểm (văn bản hay số) – để ghi lại đúng kiểu.
    const first = (subRow >= 0 ? subRow : hr) + 1;
    const rows = [];
    for (let r = first; r <= rg.e.r; r++) {
      const g = (k) => (cols.key[k] == null ? "" : txt(r, cols.key[k]));
      const name = g("name"), hs = g("hs"), dd = g("dd");
      if (!name && !hs && !dd) continue;
      if (/^(tong|cong|ghi chu|nguoi lap|giao vien)/.test(norm(name))) continue;
      const scores = {};
      cols.order.forEach((k) => {
        const c = cols.score[k].c;
        const cell = sh[X.utils.encode_cell({ r, c })];
        scores[k] = cell == null || cell.v === "" || cell.v == null ? null : { v: cell.v, t: cell.t, f: !!cell.f };
      });
      rows.push({ r: r + 1, name, hs, dd, lop: g("lop") || lopDefault, dob: g("dob"), scores });
    }
    // Điểm lưu dạng chữ (template CSDL ghi mọi ô là chữ, kể cả STT) hay dạng số (FSP).
    const vals = rows.flatMap((o) => cols.order.map((k) => o.scores[k]).filter(Boolean));
    let textScores = vals.some((x) => x.t === "n") ? false : vals.some((x) => x.t === "s") ? true : null;
    if (textScores == null && cols.key.stt != null) {
      const sv = rows.map((o) => sh[X.utils.encode_cell({ r: o.r - 1, c: cols.key.stt })]).filter(Boolean);
      textScores = sv.length > 0 && sv.every((x) => x.t === "s");
    }
    return { file: fileName, sheet: sheetName, hr: hr + 1, first: first + 1, cols, rows, lop: lopDefault, required, textScores: !!textScores, lops: [...new Set(rows.map((o) => normLop(o.lop)).filter(Boolean))] };
  }
  async function readFile(file) {
    await u.loadScript("js/vendor/xlsx.full.min.js");
    const X = window.XLSX;
    const buf = await file.arrayBuffer();
    let wb;
    try {
      wb = X.read(buf, { type: "array", cellFormula: true, cellNF: false });
    } catch (e) {
      throw new Error("Không đọc được tệp " + file.name + " (cần Excel .xlsx, .xls hoặc .csv).");
    }
    const tables = [];
    wb.SheetNames.forEach((n) => {
      if (/^(chu_?y|huong_?dan|dm_|danh muc|hdsd)/i.test(strip(n))) return;
      const t = readSheet(X, wb.Sheets[n], n, file.name);
      if (t && t.rows.length) tables.push(t);
    });
    if (!tables.length) throw new Error(`Không thấy bảng điểm trong ${file.name} (cần dòng tiêu đề có “Họ và tên” hoặc “Mã học sinh”).`);
    return { file, name: file.name, buf, tables, xls: !/\.xlsx$/i.test(file.name) };
  }

  /* ---------------- Ghép học sinh ---------------- */
  // Khoá giáo viên chọn: ma (mã học sinh – gồm cả mã định danh / mã Sở GD), name (họ tên), lop (lớp).
  function keysOf(o) {
    return { hs: normId(o.hs), dd: normId(o.dd), name: normName(o.name), lop: normLop(o.lop) };
  }
  function makeIndex(tables) {
    const all = [];
    tables.forEach((t) => t.rows.forEach((o) => all.push({ o, t, k: keysOf(o) })));
    const by = { hs: new Map(), dd: new Map(), name: new Map() };
    all.forEach((x) => ["hs", "dd", "name"].forEach((f) => x.k[f] && (by[f].has(x.k[f]) ? by[f].get(x.k[f]).push(x) : by[f].set(x.k[f], [x]))));
    const has = { hs: all.some((x) => x.k.hs), dd: all.some((x) => x.k.dd), name: all.some((x) => x.k.name), lop: all.some((x) => x.k.lop) };
    return { all, by, has };
  }
  const LABEL = { hs: "Mã học sinh", dd: "Mã định danh", name: "Họ và tên", lop: "Lớp" };
  const who = (o) => [o.hs || o.dd, o.name, o.lop].filter(Boolean).join(" · ");
  // Các trường thật sự dùng để đối chiếu một dòng (cả hai phía đều có dữ liệu).
  function fieldsFor(idx, k, use) {
    const f = [];
    if (use.ma) ["hs", "dd"].forEach((x) => k[x] && idx.has[x] && f.push(x));
    if (use.name && k.name && idx.has.name) f.push("name");
    if (use.lop && k.lop && idx.has.lop) f.push("lop");
    return f;
  }
  // Tìm dòng của học sinh trong file gốc: mọi khoá dùng được phải trùng khớp và chỉ ra đúng một dòng.
  function findRow(idx, row, use) {
    const k = keysOf(row);
    const fields = fieldsFor(idx, k, use);
    const ids = fields.filter((f) => f !== "lop");
    if (!ids.length)
      return { st: "nokey", msg: use.ma && !use.name ? "Dòng này không có mã học sinh / mã định danh để đối chiếu (hoặc file gốc không có cột mã)." : "Không có khoá chung để đối chiếu – chọn thêm khoá (mã học sinh hoặc họ tên)." };
    const cand = (idx.by[ids[0]].get(k[ids[0]]) || []).filter((x) => fields.every((f) => x.k[f] === k[f]));
    if (!cand.length) {
      const hint = [];
      ids.forEach((f) => {
        const same = idx.by[f].get(k[f]) || [];
        if (!same.length) return;
        const diff = fields.filter((g) => g !== f && same.some((x) => x.k[g] !== k[g]));
        if (diff.length) hint.push(`trùng ${LABEL[f].toLowerCase()} nhưng khác ${diff.map((g) => LABEL[g].toLowerCase()).join(", ")} – file gốc: ${same.map((x) => who(x.o)).join("; ")}`);
      });
      return { st: "miss", msg: hint.length ? "Không khớp: " + hint.join(" | ") : "Không tìm thấy học sinh này trong file gốc." };
    }
    if (cand.length > 1) return { st: "dup", msg: `File gốc có ${cand.length} dòng cùng ${fields.map((f) => LABEL[f].toLowerCase()).join(" + ")} (${cand.map((x) => who(x.o)).join("; ")}) – chọn thêm khoá đối chiếu.`, cand };
    const x = cand[0];
    // Thông tin không dùng làm khoá nhưng hai bên cùng có mà khác nhau → cảnh báo để giáo viên xem lại.
    const show = (o, f) => (f === "name" ? o.name : f === "lop" ? o.lop : o[f]);
    const warn = ["hs", "dd", "name", "lop"].filter((f) => !fields.includes(f) && k[f] && x.k[f] && k[f] !== x.k[f]).map((f) => `${LABEL[f]} khác nhau: “${show(x.o, f)}” (file gốc) – “${show(row, f)}” (tệp này)`);
    return { st: "ok", x, warn, fields };
  }
  // Giá trị điểm: số (chấp nhận dấu phẩy thập phân), mức đánh giá bằng chữ (Đ, CĐ, Đạt, Chưa đạt) hoặc chữ lạ.
  const GRADE_TXT = /^(đ|cđ|đạt|chưa đạt|cd|d)$/i;
  function scoreVal(s) {
    if (!s || s.v == null) return { empty: true };
    if (typeof s.v === "number") return { n: s.v };
    const t = String(s.v).trim();
    if (t === "") return { empty: true };
    const t2 = t.replace(",", ".");
    if (/^-?\d+(\.\d+)?$/.test(t2)) return { n: Number(t2) };
    if (GRADE_TXT.test(t)) return { g: t.normalize("NFC") };
    return { s: t };
  }
  const fmtN = (n) => String(Number(Number(n).toPrecision(12)));
  const show = (v) => (v.empty ? "(trống)" : v.n != null ? fmtN(v.n) : v.g != null ? v.g : v.s);
  const eqVal = (a, b) => (a.empty && b.empty) || (a.n != null && b.n != null && Math.abs(a.n - b.n) < 1e-9) || (a.g != null && b.g != null && a.g.toUpperCase() === b.g.toUpperCase()) || (a.s != null && b.s != null && a.s === b.s);
  const decimals = (n) => ((fmtN(n).split(".")[1] || "").length);

  /* ---------------- Điền điểm vào template ---------------- */
  function plan(src, tpl, use) {
    const idx = makeIndex(src.flatMap((f) => f.tables));
    const srcCols = new Set(src.flatMap((f) => f.tables.flatMap((t) => t.cols.order)));
    const out = [];
    tpl.forEach((f) =>
      f.tables.forEach((t) => {
        const res = { file: f, t, lop: t.lop, rows: [], writes: [], issues: [], stats: { hs: t.rows.length, ok: 0, cells: 0, changed: 0, miss: 0, err: 0 } };
        const need = t.cols.order;
        const noSrc = need.filter((k) => !srcCols.has(k));
        if (!need.length) res.issues.push({ lv: "err", msg: "Không nhận ra cột điểm nào trong template (cần tiêu đề kiểu ĐĐG TX 1, 2…, GK, CK hoặc TX1, Giữa kỳ, Cuối kỳ)." });
        if (noSrc.length) res.issues.push({ lv: (t.required || []).some((k) => noSrc.includes(k)) ? "err" : "warn", msg: `File gốc không có cột ${noSrc.join(", ")} – các cột này trong template giữ nguyên.` });
        const issue = (lv, row, msg) => {
          res.issues.push({ lv, who: row, msg });
          if (lv === "err") res.stats.err++;
        };
        t.rows.forEach((row) => {
          const m = findRow(idx, row, use);
          const line = { row, m, cells: {} };
          res.rows.push(line);
          if (m.st !== "ok") {
            res.stats.miss++;
            return issue("err", row, m.msg);
          }
          res.stats.ok++;
          m.warn.forEach((w) => issue("warn", row, w));
          need.forEach((k) => {
            const col = t.cols.score[k];
            const cur = scoreVal(row.scores[k]);
            if (!m.x.t.cols.score[k]) return (line.cells[k] = { st: "nocol", cur });
            const v = scoreVal(m.x.o.scores[k]);
            line.cells[k] = { cur, v };
            if (v.empty) {
              line.cells[k].st = cur.empty ? "empty" : "keep";
              if (!cur.empty) issue("warn", row, `${k}: file gốc để trống, template đang có ${show(cur)} – giữ nguyên, thầy cô kiểm tra lại.`);
              else if ((t.required || []).includes(k)) issue("warn", row, `${k} là cột bắt buộc nhưng file gốc chưa có điểm.`);
              return;
            }
            if (v.s != null) {
              line.cells[k].st = "bad";
              return issue("err", row, `${k}: “${v.s}” ở file gốc không phải điểm hợp lệ – chưa điền.`);
            }
            if (v.n != null && (v.n < 0 || v.n > 10)) {
              line.cells[k].st = "bad";
              return issue("err", row, `${k}: điểm ${fmtN(v.n)} ngoài thang 0–10 – chưa điền.`);
            }
            if (v.n != null && decimals(v.n) > 1) issue("warn", row, `${k}: điểm ${fmtN(v.n)} có ${decimals(v.n)} chữ số thập phân – hệ thống nhập điểm thường yêu cầu làm tròn 1 chữ số.`);
            const same = eqVal(cur, v);
            line.cells[k].st = same ? "same" : cur.empty ? "fill" : "change";
            if (same) return;
            res.writes.push({ ref: col.letter + row.r, v, text: t.textScores || v.g != null });
            res.stats.cells++;
            if (!cur.empty) {
              res.stats.changed++;
              issue("info", row, `${k}: template đang có ${show(cur)} → thay bằng ${show(v)} theo file gốc.`);
            }
          });
        });
        // Một dòng gốc ghép cho hai học sinh trong template → lỗi.
        const used = new Map();
        res.rows.forEach((l) => l.m.st === "ok" && (used.has(l.m.x) ? used.get(l.m.x).push(l.row) : used.set(l.m.x, [l.row])));
        used.forEach((rs, x) => {
          if (rs.length < 2) return;
          res.issues.push({ lv: "err", msg: `${rs.length} dòng trong template (${rs.map((r) => "dòng " + r.r).join(", ")}) cùng khớp một học sinh ở file gốc: ${who(x.o)} – chọn thêm khoá đối chiếu.` });
          res.stats.err++;
          rs.forEach((r) => res.writes = res.writes.filter((w) => w.ref.replace(/\D/g, "") !== String(r.r)));
        });
        // Học sinh cùng lớp có trong file gốc mà template không có.
        const lk = normLop(t.lop);
        if (lk) {
          const inTpl = new Set([...used.keys()]);
          idx.all.filter((x) => x.k.lop === lk && !inTpl.has(x)).forEach((x) => res.issues.push({ lv: "warn", msg: `File gốc có ${who(x.o)} nhưng template lớp ${t.lop} không có học sinh này.` }));
        }
        res.ready = need.length > 0;
        out.push(res);
      })
    );
    return out;
  }

  // Mở trang tính trong tệp xlsx (XML), trả về các hàm thao tác ô.
  async function openSheet(buf, sheetName) {
    await u.loadScript("js/vendor/jszip.min.js");
    const zip = await window.JSZip.loadAsync(buf);
    const P = new DOMParser();
    const read = async (p) => (zip.file(p) ? P.parseFromString((await zip.file(p).async("string")).replace(/^\uFEFF/, ""), "application/xml") : null);
    const wbx = await read("xl/workbook.xml");
    const rels = await read("xl/_rels/workbook.xml.rels");
    if (!wbx || !rels) throw new Error("Tệp không phải Excel .xlsx hợp lệ.");
    const RNS = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
    const sheets = [...wbx.getElementsByTagNameNS("*", "sheet")];
    const se = sheets.find((x) => x.getAttribute("name") === sheetName) || sheets[0];
    const rid = se.getAttributeNS(RNS, "id") || se.getAttribute("r:id");
    const rel = [...rels.getElementsByTagNameNS("*", "Relationship")].find((x) => x.getAttribute("Id") === rid);
    const target = rel ? rel.getAttribute("Target") : "worksheets/sheet1.xml";
    const path = target.startsWith("/") ? target.slice(1) : ("xl/" + target).replace(/\/\.\//g, "/");
    const doc = await read(path);
    if (!doc || doc.getElementsByTagName("parsererror").length) throw new Error("Không đọc được trang tính.");
    return { zip, read, doc, path };
  }
  // Ghi các ô vào bản sao của template, giữ nguyên định dạng, khoá trang, công thức, kiểm tra dữ liệu.
  async function writeTemplate(f, t, writes) {
    if (f.xls) throw new Error("Template dạng .xls cũ – mở bằng Excel, lưu thành .xlsx rồi tải lại.");
    const { zip, read, doc, path } = await openSheet(f.buf, t.sheet);
    const root = doc.documentElement, NS = root.namespaceURI, pre = root.prefix;
    const mk = (d, tag) => d.createElementNS(d.documentElement.namespaceURI, d.documentElement.prefix ? `${d.documentElement.prefix}:${tag}` : tag);
    const sd = root.getElementsByTagNameNS(NS, "sheetData")[0];
    const colNum = (ref) => ref.replace(/\d+/g, "").split("").reduce((a, c) => a * 26 + c.charCodeAt(0) - 64, 0);
    const rowsBy = {};
    [...sd.getElementsByTagNameNS(NS, "row")].forEach((r) => (rowsBy[r.getAttribute("r")] = r));
    // Chuỗi dùng chung: template CSDL lưu điểm dạng chữ trong sharedStrings – ghi đúng kiểu đó.
    const sst = await read("xl/sharedStrings.xml");
    let sstMap = null;
    const sstIndex = (text) => {
      const sr = sst.documentElement, SNS = sr.namespaceURI;
      if (!sstMap) {
        sstMap = new Map();
        [...sr.getElementsByTagNameNS(SNS, "si")].forEach((si, i) => {
          if (si.getElementsByTagNameNS(SNS, "r").length) return;
          const tt = si.getElementsByTagNameNS(SNS, "t")[0];
          if (tt && !sstMap.has(tt.textContent)) sstMap.set(tt.textContent, i);
        });
      }
      if (sstMap.has(text)) return sstMap.get(text);
      const si = mk(sst, "si"), tt = mk(sst, "t");
      tt.textContent = text;
      si.appendChild(tt);
      sr.appendChild(si);
      const i = sr.getElementsByTagNameNS(SNS, "si").length - 1;
      sstMap.set(text, i);
      return i;
    };
    let sstRefs = 0;
    for (const w of writes) {
      const rn = w.ref.replace(/\D/g, "");
      let row = rowsBy[rn];
      if (!row) {
        row = mk(doc, "row");
        row.setAttribute("r", rn);
        const after = Object.keys(rowsBy).map(Number).filter((x) => x > Number(rn)).sort((a, b) => a - b)[0];
        sd.insertBefore(row, after ? rowsBy[after] : null);
        rowsBy[rn] = row;
      }
      const cells = [...row.getElementsByTagNameNS(NS, "c")];
      let c = cells.find((x) => x.getAttribute("r") === w.ref);
      if (!c) {
        c = mk(doc, "c");
        c.setAttribute("r", w.ref);
        const nx = cells.find((x) => colNum(x.getAttribute("r") || "A") > colNum(w.ref));
        const st0 = cells.filter((x) => colNum(x.getAttribute("r") || "A") < colNum(w.ref) && x.getAttribute("s")).pop();
        if (st0) c.setAttribute("s", st0.getAttribute("s"));
        row.insertBefore(c, nx || null);
      }
      while (c.firstChild) c.removeChild(c.firstChild);
      c.removeAttribute("t");
      const text = w.v.g != null ? w.v.g : fmtN(w.v.n);
      if (w.text) {
        if (sst) {
          c.setAttribute("t", "s");
          const v = mk(doc, "v");
          v.textContent = String(sstIndex(text));
          c.appendChild(v);
          sstRefs++;
        } else {
          c.setAttribute("t", "inlineStr");
          const is = mk(doc, "is"), tt = mk(doc, "t");
          tt.textContent = text;
          is.appendChild(tt);
          c.appendChild(is);
        }
      } else {
        const v = mk(doc, "v");
        v.textContent = text;
        c.appendChild(v);
      }
    }
    const ser = (d) => {
      const x = new XMLSerializer().serializeToString(d);
      return /^<\?xml/.test(x) ? x : '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' + x;
    };
    zip.file(path, ser(doc));
    if (sst && sstRefs) {
      const sr = sst.documentElement;
      const n = sr.getElementsByTagNameNS(sr.namespaceURI, "si").length;
      sr.setAttribute("uniqueCount", String(n));
      if (sr.hasAttribute("count")) sr.setAttribute("count", String(Number(sr.getAttribute("count") || 0) + sstRefs));
      zip.file("xl/sharedStrings.xml", ser(sst));
    }
    // Công thức (TBM…) tính lại khi mở tệp.
    let wbs = await zip.file("xl/workbook.xml").async("string");
    if (/<(\w+:)?calcPr\b/.test(wbs)) wbs = wbs.replace(/<((?:\w+:)?calcPr)\b([^>]*?)(\/?)>/, (m0, tag, a, sl) => `<${tag}${a.replace(/\s*fullCalcOnLoad="[^"]*"/, "")} fullCalcOnLoad="1"${sl}>`);
    else wbs = wbs.replace(/<\/((?:\w+:)?)workbook>/, (m0, p1) => `<${p1}calcPr fullCalcOnLoad="1"/></${p1}workbook>`);
    zip.file("xl/workbook.xml", wbs);
    if (zip.file("xl/calcChain.xml")) {
      zip.remove("xl/calcChain.xml");
      const ct = await zip.file("[Content_Types].xml").async("string");
      zip.file("[Content_Types].xml", ct.replace(/<Override[^>]*PartName="\/xl\/calcChain\.xml"[^>]*\/>/, ""));
      const wr = await zip.file("xl/_rels/workbook.xml.rels").async("string");
      zip.file("xl/_rels/workbook.xml.rels", wr.replace(/<Relationship[^>]*calcChain[^>]*\/>/, ""));
    }
    return zip.generateAsync({ type: "blob", mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", compression: "DEFLATE" });
  }
  // Kiểm tra lại tệp vừa tạo: đọc như một tệp mới, ghép lại từng học sinh với file gốc và so mọi ô điểm.
  async function verify(blob, f, res, src, use) {
    const name = f.name;
    const again = await readFile(new File([blob], name));
    const t2 = again.tables.find((x) => x.sheet === res.t.sheet) || again.tables[0];
    const bad = [];
    const idx = makeIndex(src.flatMap((x) => x.tables));
    const skip = new Set(res.issues.filter((i) => i.lv === "err" && i.who).map((i) => i.who.r));
    t2.rows.forEach((row) => {
      const line = res.rows.find((l) => l.row.r === row.r);
      if (!line || line.m.st !== "ok" || skip.has(row.r)) return;
      const m = findRow(idx, row, use);
      if (m.st !== "ok" || m.x.o !== line.m.x.o) return bad.push(`dòng ${row.r}: ghép lại không ra cùng học sinh`);
      t2.cols.order.forEach((k) => {
        const c = line.cells[k];
        if (!c || c.st === "nocol" || c.st === "bad") return;
        const want = c.st === "keep" ? c.cur : c.v;
        const got = scoreVal(row.scores[k]);
        if (!eqVal(want, got)) bad.push(`${res.t.cols.score[k].letter}${row.r} (${k}): cần ${show(want)}, tệp có ${show(got)}`);
      });
      // Các ô không phải điểm (mã, họ tên) phải giữ nguyên.
      if (row.name !== line.row.name || row.hs !== line.row.hs || row.dd !== line.row.dd) bad.push(`dòng ${row.r}: thông tin học sinh bị thay đổi`);
    });
    if (t2.rows.length !== res.t.rows.length) bad.push(`số học sinh thay đổi (${res.t.rows.length} → ${t2.rows.length})`);
    return bad;
  }

  /* ---------------- So sánh hai bảng điểm ---------------- */
  function compare(src, chk, use) {
    const idx = makeIndex(src.flatMap((f) => f.tables));
    const sCols = new Set(src.flatMap((x) => x.tables.flatMap((y) => y.cols.order)));
    const out = { diffs: [], extra: [], miss: [], warn: [], ok: 0, rows: 0, cells: 0, cols: [], lops: [], dup: [] };
    const seen = new Map();
    const cmpCols = new Set();
    chk.forEach((f) =>
      f.tables.forEach((t) => {
        t.cols.order.filter((k) => !sCols.has(k)).forEach((k) => out.warn.push({ t, msg: `Cột ${k} chỉ có trong file cần kiểm tra (${f.name}) – không so được.` }));
        t.rows.forEach((row) => {
          out.rows++;
          const m = findRow(idx, row, use);
          if (m.st !== "ok") return out.extra.push({ row, t, msg: m.msg });
          if (seen.has(m.x)) out.dup.push({ row, t, other: seen.get(m.x), src: m.x.o });
          seen.set(m.x, row);
          m.warn.forEach((w) => out.warn.push({ row, t, msg: w }));
          let allOk = true;
          t.cols.order.forEach((k) => {
            if (!m.x.t.cols.score[k]) return;
            cmpCols.add(k);
            const a = scoreVal(m.x.o.scores[k]), b = scoreVal(row.scores[k]);
            out.cells++;
            if (eqVal(a, b)) return;
            allOk = false;
            out.diffs.push({ row, src: m.x.o, t, k, a: show(a), b: show(b), ref: t.cols.score[k].letter + row.r, sref: m.x.t.cols.score[k].letter + m.x.o.r, sfile: m.x.t.file + " › " + m.x.t.sheet, kind: a.empty ? "thừa" : b.empty ? "thiếu" : "lệch" });
          });
          if (allOk) out.ok++;
        });
      })
    );
    // Học sinh có trong file gốc (cùng lớp với file kiểm tra) mà file kiểm tra không có.
    const lops = new Set(chk.flatMap((f) => f.tables.flatMap((t) => t.lops)));
    idx.all.forEach((x) => {
      if (seen.has(x)) return;
      if (lops.size && x.k.lop && !lops.has(x.k.lop)) return;
      out.miss.push({ row: x.o, t: x.t });
    });
    const order = (k) => (k[0] === "T" ? Number(k.slice(2)) : k === "GK" ? 100 : 200);
    out.cols = [...cmpCols].sort((a, b) => order(a) - order(b));
    out.lops = [...lops];
    return out;
  }

  // Báo cáo so sánh ra Excel.
  async function reportXlsx(res) {
    await u.loadScript("js/vendor/xlsx.full.min.js");
    const X = window.XLSX;
    const wb = X.utils.book_new();
    const d = [["Lớp", "Mã học sinh", "Mã định danh", "Họ và tên", "Cột điểm", "Điểm file gốc", "Điểm file kiểm tra", "Loại", "Ô file kiểm tra", "Ô file gốc"]].concat(
      res.diffs.map((x) => [x.row.lop || x.src.lop, x.row.hs || x.src.hs, x.row.dd || x.src.dd, x.row.name || x.src.name, x.k, x.a, x.b, x.kind === "lệch" ? "Lệch điểm" : x.kind === "thiếu" ? "File kiểm tra thiếu điểm" : "File gốc không có điểm này", x.ref, x.sref])
    );
    const ws1 = X.utils.aoa_to_sheet(d);
    ws1["!cols"] = [8, 14, 14, 26, 9, 12, 14, 26, 14, 12].map((w) => ({ wch: w }));
    X.utils.book_append_sheet(wb, ws1, "Điểm lệch");
    const m = [["Lớp", "Mã học sinh", "Mã định danh", "Họ và tên", "Ghi chú"]].concat(
      res.miss.map((x) => [x.row.lop, x.row.hs, x.row.dd, x.row.name, "Có trong file gốc, file kiểm tra không có"]),
      res.extra.map((x) => [x.row.lop, x.row.hs, x.row.dd, x.row.name, x.msg]),
      res.dup.map((x) => [x.row.lop, x.row.hs, x.row.dd, x.row.name, `Trùng học sinh với dòng ${x.other.r} trong file kiểm tra`])
    );
    const ws2 = X.utils.aoa_to_sheet(m);
    ws2["!cols"] = [8, 14, 14, 26, 70].map((w) => ({ wch: w }));
    X.utils.book_append_sheet(wb, ws2, "Học sinh chưa khớp");
    const out = X.write(wb, { type: "array", bookType: "xlsx" });
    return new Blob([out], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  }

  L360.Diem = { readFile, plan, writeTemplate, verify, compare, reportXlsx, LABEL, show, _: { readSheet, scoreKey, normName, normLop, normId, findRow, makeIndex, scoreVal } };
})();
