/* Nhập câu hỏi hàng loạt cho Ngân hàng & đề: Word (đề có tô đỏ đáp án), Excel (mẫu nhập), PDF (có chữ hoặc ảnh quét),
   JSON (định dạng l360-nh/1 hoặc kết quả AI), văn bản dán vào. Kết quả là danh sách câu chờ kiểm tra – chưa ghi vào kho. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const NH = () => L360.NH;
  const I = {};
  I.MAX_FILE = 20 * 1024 * 1024;
  I.MAX_ITEMS = 2000;

  const pcsText = (pcs) =>
    (pcs || [])
      .map((x) => (x.k === "t" ? x.text : x.k === "tab" ? " " : x.k === "node" ? (x.text === "\n" ? " " : ((x.node && x.node.textContent) || "").trim()) : ""))
      .join("")
      .replace(/\s+/g, " ")
      .trim();
  const tblRows = (el) => {
    if (!el || !el.getElementsByTagNameNS) return null;
    const rows = [...el.getElementsByTagNameNS("*", "tr")].map((tr) => [...tr.getElementsByTagNameNS("*", "tc")].map((tc) => tc.textContent.replace(/\s+/g, " ").trim()));
    return rows.length ? rows : null;
  };
  // Một câu của bộ đọc đề Word (Trộn đề) → câu hỏi của ngân hàng.
  function fromTronDe(res, part) {
    const stemParts = [], tables = [];
    res.stem.forEach((s) => {
      if (s.tbl) {
        const r = tblRows(s.el);
        if (r) tables.push(r);
      } else if (!s.blank) stemParts.push(pcsText(s.pcs));
    });
    const raw = { de: stemParts.join("\n").trim() };
    if (res.kind === "mcq") Object.assign(raw, { dang: "mcq", pa: res.opts.map((o) => pcsText(o.pcs.concat(...o.extra.filter((x) => x.pcs).map((x) => x.pcs)))), da: res.key });
    else if (res.kind === "tf") Object.assign(raw, { dang: "tf", pa: res.opts.map((o) => pcsText(o.pcs.concat(...o.extra.filter((x) => x.pcs).map((x) => x.pcs)))), da: String(res.key || "").split("").map((c) => c === "Đ") });
    else if (res.key) Object.assign(raw, { dang: "short", da: res.key });
    else Object.assign(raw, { dang: "essay" });
    const q = L360.NHAI.normQ(raw, {});
    if (tables.length) q.media = tables.map((rows) => ({ type: "table", rows }));
    q._src = `Câu ${res.no}${part ? " – " + part : ""}`;
    q._notes = (res.errs || []).concat(res.notes || []);
    if (raw.dang === "essay") q._flags.push("dang");
    return q;
  }
  I.word = async (file) => {
    await u.loadScript("js/core/tronde.js").catch(() => {});
    const r = await L360.TronDe.load(file);
    const out = [];
    r.parts.forEach((p) => p.qs.forEach((q) => out.push(fromTronDe(q, p.tag))));
    return { items: out, notes: r.notes.slice(0, 20), errs: r.errs.slice(0, 20) };
  };
  // PDF: dùng bộ đọc Ảnh/PDF → Word (giữ màu đỏ đáp án) rồi đọc như đề Word.
  I.pdf = async (file, onProg) => {
    await u.loadScript("js/core/anhword.js");
    const AW = L360.AnhWord;
    const pages = await AW.pagesOf(file, (i, n) => onProg && onProg(`Đang mở trang ${i}/${n}…`));
    const done = [];
    for (let i = 0; i < pages.length; i++) {
      onProg && onProg(`Đang đọc trang ${i + 1}/${pages.length}…`);
      done.push(await AW.analyzePage(pages[i].canvas, pages[i].raw));
    }
    const doc = AW.buildDoc(done, { mode: "de" });
    const blob = await AW.docx(doc, { keepMarks: true, key: false });
    const r = await I.word(new File([blob], file.name.replace(/\.pdf$/i, ".docx")));
    r.notes.unshift(`PDF ${pages.length} trang được đọc ${done.some((p) => p.ocr) ? "bằng nhận dạng chữ (có thể sai chữ – cần rà lại)" : "trực tiếp từ lớp chữ"}.`);
    return r;
  };
  // Excel theo mẫu nhập (hoặc bảng tương tự): nhận cột theo tên.
  const COLS = [
    ["id", /^ma cau|^id$/],
    ["lop", /^lop\b|^khoi\b/],
    ["mon", /^mon\b/],
    ["cd", /^chu de|^chuong/],
    ["bai", /^bai\b/],
    ["yc", /yeu cau can dat|^yccd/],
    ["md", /^muc do|^cap do/],
    ["dang", /^dang\b|^loai cau/],
    ["dk", /^do kho/],
    ["tg", /^thoi gian/],
    ["diem", /^diem\b/],
    ["de", /^noi dung|^cau hoi$|^de bai/],
    ["pa0", /^a\b|^phuong an a|^y a\b/],
    ["pa1", /^b\b|^phuong an b|^y b\b/],
    ["pa2", /^c\b|^phuong an c|^y c\b/],
    ["pa3", /^d\b|^phuong an d|^y d\b/],
    ["pa4", /^e\b|^phuong an e/],
    ["pa5", /^f\b|^phuong an f/],
    ["da", /^dap an/],
    ["lg", /^loi giai|^giai thich/],
    ["hdc", /^huong dan cham/],
    ["tl", /^tu lieu/],
    ["st", /^trang thai/],
    ["ngT", /^nguon\b/],
    ["ngU", /^duong dan/],
    ["ngA", /^tac gia/],
    ["ngP", /^giay phep/],
    ["nl", /^nang luc/]
  ];
  I.excel = async (file) => {
    await u.loadScript("js/vendor/xlsx.full.min.js");
    const XL = window.XLSX;
    const wb = XL.read(await file.arrayBuffer(), { type: "array" });
    const out = [], notes = [];
    for (const name of wb.SheetNames) {
      if (/huong ?dan/i.test(NH().fold(name))) continue;
      const rows = XL.utils.sheet_to_json(wb.Sheets[name], { header: 1, defval: "" });
      const hi = rows.findIndex((r) => r.some((c) => /noi dung|cau hoi/.test(NH().fold(c))));
      if (hi < 0) continue;
      const map = {};
      rows[hi].forEach((h, j) => {
        const f = NH().fold(h).trim();
        const hit = COLS.find(([k, re]) => re.test(f) && map[k] == null);
        if (hit) map[hit[0]] = j;
      });
      for (let r = hi + 1; r < rows.length; r++) {
        const row = rows[r];
        const g = (k) => (map[k] == null ? "" : String(row[map[k]] == null ? "" : row[map[k]]).trim());
        if (!g("de")) continue;
        const dang = L360.NHAI.normDang(g("dang"));
        const pa = [0, 1, 2, 3, 4, 5].map((i) => g("pa" + i)).filter((x) => x !== "");
        const raw = { lop: g("lop"), mon: NH().guessSubject(g("mon")) || g("mon"), md: g("md"), dang: dang || g("dang"), dk: g("dk"), tg: g("tg"), diem: g("diem"), de: g("de"), lg: g("lg"), hdc: g("hdc"), yc: g("yc"), nl: g("nl") ? g("nl").split(";").map((x) => x.trim()) : undefined };
        if (dang === "match") raw.pa = pa.map((x) => x.split(/\s*=>\s*/));
        else raw.pa = pa;
        raw.da = g("da");
        if (dang === "tf" && raw.da) raw.da = raw.da;
        const q = L360.NHAI.normQ(raw, {});
        q._cdText = g("cd");
        q._baiText = g("bai");
        if (g("ngT")) q.nguon = { loai: "gv", ten: g("ngT"), url: g("ngU"), tacGia: g("ngA"), phep: matchPhep(g("ngP")), xm: "chua", luc: u.isoDay(Date.now()), pham: ["day-hoc"] };
        q._src = `${name} – dòng ${r + 1}`;
        out.push(q);
      }
    }
    if (!out.length) notes.push("Không thấy dòng tiêu đề có cột “Nội dung câu hỏi”. Hãy dùng mẫu nhập Excel của hệ thống.");
    return { items: out, notes, errs: [] };
  };
  const matchPhep = (s) => {
    const f = NH().fold(s);
    const hit = NH().T.phep.find((p) => f && NH().fold(p.name).includes(f));
    return hit ? hit.id : /noi bo/.test(f) ? "noi-bo" : "chua-ro";
  };
  I.json = async (file) => {
    const data = L360.NHAI.extractJson(await file.text());
    const items = (data.items || (Array.isArray(data) ? data : [])).map((raw) => {
      const q = L360.NHAI.normQ(raw, {});
      if (raw.nguon && typeof raw.nguon === "object") q.nguon = raw.nguon;
      if (raw.st) q._origSt = raw.st;
      return q;
    });
    const tl = data.tl || {};
    const tlArr = Array.isArray(tl) ? tl : Object.entries(tl).map(([k, v]) => Object.assign({ _k: k }, v));
    return { items, tl: tlArr, notes: data.format ? [`Định dạng ${data.format}${data.xuat ? ", xuất lúc " + data.xuat : ""}.`] : [], errs: [] };
  };
  // Văn bản dán vào: “Câu 1.” … “A. …” … “Đáp án: B”.
  I.text = (text) => {
    const blocks = String(text || "")
      .replace(/\r/g, "")
      .split(/\n(?=\s*(?:Câu|Question|Bài)\s*\d+\s*[.:)])/i)
      .map((b) => b.trim())
      .filter((b) => /^(Câu|Question|Bài)\s*\d+/i.test(b));
    const items = blocks.map((b, k) => {
      let lines = b.split("\n");
      lines[0] = lines[0].replace(/^(Câu|Question|Bài)\s*\d+\s*[.:)]\s*/i, "");
      // tách phương án nằm chung một dòng “A. x  B. y  C. z  D. t”
      lines = lines.flatMap((ln) => (/^\s*\*?A[.)]\s/.test(ln) && /\s\*?B[.)]\s/.test(ln) ? ln.split(/\s+(?=\*?[B-H][.)]\s)/) : [ln]));
      const stem = [], opts = [], tfs = [], lg = [], hdc = [];
      let da = "", mode = "stem";
      lines.forEach((ln) => {
        const s = ln.trim();
        let m;
        if ((m = /^(Đáp\s*án|ĐA|Answer)\s*[:：]\s*(.*)$/i.exec(s))) (da = m[2].trim()), (mode = "da");
        else if ((m = /^(Lời\s*giải|Giải\s*thích|Hướng\s*dẫn\s*giải)\s*[:：]\s*(.*)$/i.exec(s))) (lg.push(m[2]), (mode = "lg"));
        else if ((m = /^(HDC|Hướng\s*dẫn\s*chấm)\s*[:：]?\s*(.*)$/i.exec(s))) (m[2] && hdc.push(m[2]), (mode = "hdc"));
        else if (mode === "lg") lg.push(s);
        else if (mode === "hdc") hdc.push(s);
        else if ((m = /^(\*)?([A-H])[.)]\s+(.*)$/.exec(s))) opts.push({ ok: !!m[1], t: m[3] }), (mode = "opt");
        else if ((m = /^([a-h])\)\s+(.*?)(?:\s*[|(]\s*(Đ|S|Đúng|Sai)\s*\)?)?$/.exec(s))) tfs.push({ t: m[2], v: m[3] }), (mode = "opt");
        else if (s) stem.push(s);
      });
      const raw = { de: stem.join("\n"), lg: lg.join("\n"), hdc: hdc.join("\n") };
      if (opts.length >= 2) {
        const marked = opts.filter((o) => o.ok).length;
        const letters = (da.match(/[A-H]/g) || []).filter((x) => x);
        Object.assign(raw, { pa: opts.map((o) => o.t), dang: marked > 1 || letters.length > 1 ? "multi" : "mcq", da: marked ? opts.map((o, i) => (o.ok ? "ABCDEFGH"[i] : "")).join("") : da });
        if (raw.dang === "mcq") raw.da = String(raw.da).slice(0, 1);
      } else if (tfs.length >= 2) Object.assign(raw, { dang: "tf", pa: tfs.map((x) => x.t), da: tfs.every((x) => x.v) ? tfs.map((x) => /^Đ/i.test(x.v)) : da });
      else if (hdc.length) raw.dang = "essay";
      else if (da) Object.assign(raw, { dang: /_{3,}/.test(raw.de) ? "fill" : "short", da });
      else raw.dang = "essay";
      const q = L360.NHAI.normQ(raw, {});
      q._src = `Câu ${k + 1} (văn bản dán)`;
      return q;
    });
    return { items, notes: items.length ? [] : ["Không thấy câu nào – mỗi câu cần bắt đầu bằng “Câu 1.”"], errs: [] };
  };
  I.read = async (file, onProg) => {
    if (file.size > I.MAX_FILE) throw new Error(`Tệp ${file.name} lớn hơn 20 MB – hãy tách nhỏ.`);
    const ext = (file.name.split(".").pop() || "").toLowerCase();
    let r;
    if (ext === "docx") r = await I.word(file);
    else if (ext === "xlsx" || ext === "xls" || ext === "csv") r = await I.excel(file);
    else if (ext === "pdf") r = await I.pdf(file, onProg);
    else if (ext === "json") r = await I.json(file);
    else if (ext === "txt") r = I.text(await file.text());
    else throw new Error("Chưa hỗ trợ định dạng ." + ext + " (nhận .docx, .xlsx, .csv, .pdf, .json, .txt).");
    if (r.items.length > I.MAX_ITEMS) {
      r.notes.unshift(`Tệp có ${r.items.length} câu – mỗi lần nhập tối đa ${I.MAX_ITEMS} câu; đã lấy ${I.MAX_ITEMS} câu đầu.`);
      r.items = r.items.slice(0, I.MAX_ITEMS);
    }
    r.items.forEach((q) => (q._file = file.name));
    return r;
  };
  // Gắn chủ đề, bài theo tên ghi trong tệp.
  I.mapTopic = (q, sh) => {
    if (!sh || !sh.cd) return;
    const f = NH().fold;
    if (q._cdText && !q.cd) {
      const t = f(q._cdText);
      const hit = sh.cd.find((c) => f(c.ten) === t) || sh.cd.find((c) => f(c.ten).includes(t) || t.includes(f(c.ten))) || sh.cd.find((c) => (/(\d+)/.exec(t) || [])[1] && new RegExp("(^|\\D)" + /(\d+)/.exec(t)[1] + "\\.").test(f(c.ten)));
      if (hit) q.cd = hit.id;
    }
    if (q._baiText && q.cd) {
      const c = sh.cd.find((x) => x.id === q.cd);
      const num = (/(\d+)/.exec(q._baiText) || [])[1];
      const hit = c && (c.bai.find((b) => num && new RegExp("^Bài " + num + "\\.").test(b.ten)) || c.bai.find((b) => f(b.ten).includes(f(q._baiText))));
      if (hit) q.bai = hit.id;
    }
    if (q.cd) q._flags = (q._flags || []).filter((x) => x !== "cd");
    if (!q.yc && q.cd) {
      const c = sh.cd.find((x) => x.id === q.cd);
      if (c && c.yc.length === 1) q.yc = c.yc[0].t;
    }
  };

  L360.NHImport = I;
})();
