/* Xuất dữ liệu phân hệ Ngân hàng & đề: Word (docx), PDF (chuyển từ Word bằng bộ chuyển đổi có sẵn), Excel, JSON.
   Dùng cho câu hỏi, đề (nhiều mã đề, đáp án, hướng dẫn chấm, ma trận, bản đặc tả) và phiếu bài tập. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const NH = () => L360.NH;
  const X = {};
  const CM = 567; // twips / cm
  const LET = "ABCDEFGH";
  const lo = "abcdefgh";
  const DEF = { font: "Times New Roman", size: 12, margin: { top: 2, bottom: 2, left: 2, right: 1.5 }, landscape: false, spacing: 1.15, numStyle: "Câu", school: "", so: "" };

  async function lib() {
    await u.loadScript("js/vendor/docx.umd.js");
    if (window.docx && window.docx.renderAsync && L360._docxGen) return L360._docxGen;
    if (window.docx && window.docx.Document) L360._docxGen = window.docx;
    return L360._docxGen || window.docx;
  }
  // SVG → PNG (để đưa biểu đồ vào Word).
  X.svgPng = (svg, scale = 2) =>
    new Promise((res, rej) => {
      const m = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svg);
      const w = m ? +m[1] : 560, h = m ? +m[2] : 300;
      const img = new Image();
      img.onload = () => {
        const c = document.createElement("canvas");
        c.width = w * scale;
        c.height = h * scale;
        const g = c.getContext("2d");
        g.fillStyle = "#fff";
        g.fillRect(0, 0, c.width, c.height);
        g.drawImage(img, 0, 0, c.width, c.height);
        c.toBlob(async (b) => (b ? res({ data: new Uint8Array(await b.arrayBuffer()), w, h }) : rej(new Error("Không vẽ được biểu đồ"))), "image/png");
      };
      img.onerror = () => rej(new Error("Không vẽ được biểu đồ"));
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    });
  const dataUrlBytes = async (src) => {
    const r = await fetch(src);
    const b = new Uint8Array(await r.arrayBuffer());
    const img = await new Promise((res) => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = () => res(null);
      i.src = src;
    });
    return { data: b, w: img ? img.naturalWidth : 400, h: img ? img.naturalHeight : 300, type: /png/.test(src.slice(0, 30)) ? "png" : /gif/.test(src.slice(0, 30)) ? "gif" : "jpg" };
  };

  /* ---------- Khối nội dung → docx ---------- */
  // Chữ có định dạng gọn (**đậm**, ^{mũ}, _{chỉ số}, ___ chỗ trống) → các TextRun.
  function runs(D, text, base = {}) {
    const out = [];
    const s = u.sachChu(text);
    const re = /\*\*(.+?)\*\*|\^\{([^}]*)\}|_\{([^}]*)\}|(_{3,})|\n/g;
    let last = 0, m;
    const push = (t, o = {}) => t && out.push(new D.TextRun(Object.assign({ text: t }, base, o)));
    while ((m = re.exec(s))) {
      push(s.slice(last, m.index));
      if (m[1] != null) push(m[1], { bold: true });
      else if (m[2] != null) push(m[2], { superScript: true });
      else if (m[3] != null) push(m[3], { subScript: true });
      else if (m[4]) push("……………", {});
      else out.push(new D.TextRun(Object.assign({ break: 1 }, base)));
      last = re.lastIndex;
    }
    push(s.slice(last));
    return out.length ? out : [new D.TextRun(Object.assign({ text: "" }, base))];
  }
  X.runs = runs;
  const P = (D, children, o = {}) => new D.Paragraph(Object.assign({ children, spacing: { before: 0, after: o.after != null ? o.after : 60, line: o.line || 276 } }, o));
  const tblNoBorder = (D) => ({ top: { style: D.BorderStyle.NONE, size: 0, color: "FFFFFF" }, bottom: { style: D.BorderStyle.NONE, size: 0, color: "FFFFFF" }, left: { style: D.BorderStyle.NONE, size: 0, color: "FFFFFF" }, right: { style: D.BorderStyle.NONE, size: 0, color: "FFFFFF" }, insideHorizontal: { style: D.BorderStyle.NONE, size: 0, color: "FFFFFF" }, insideVertical: { style: D.BorderStyle.NONE, size: 0, color: "FFFFFF" } });
  function table(D, rows, { widths, header = true, size, center = false, noBorder = false, bold0 = false } = {}) {
    const ncol = Math.max(...rows.map((r) => r.length));
    const W = widths || Array(ncol).fill(Math.floor((16.5 * CM) / ncol));
    return new D.Table({
      width: { size: W.reduce((a, b) => a + b, 0), type: D.WidthType.DXA },
      columnWidths: W,
      borders: noBorder ? tblNoBorder(D) : undefined,
      rows: rows.map(
        (r, i) =>
          new D.TableRow({
            tableHeader: header && i === 0,
            children: Array.from({ length: ncol }, (_, j) => {
              const c = r[j] == null ? "" : r[j];
              const cell = typeof c === "object" && !Array.isArray(c) ? c : { text: c };
              return new D.TableCell({
                width: { size: W[j], type: D.WidthType.DXA },
                columnSpan: cell.span,
                shading: header && i === 0 && !noBorder ? { type: D.ShadingType.CLEAR, color: "auto", fill: "E8EEF6" } : undefined,
                margins: { top: 40, bottom: 40, left: 80, right: 80 },
                children: u.sachChu(cell.text)
                  .split("\n")
                  .map((line) => P(D, runs(D, line, { bold: (header && i === 0) || cell.bold || (bold0 && j === 0), size: size ? size * 2 : undefined }), { alignment: center || cell.center ? D.AlignmentType.CENTER : D.AlignmentType.LEFT, after: 0 }))
              });
            })
          })
      )
    });
  }
  X.table = table;
  async function imgPara(D, png, maxW = 15) {
    const wcm = Math.min(maxW, (png.w / 96) * 2.54);
    const k = wcm / ((png.w / 96) * 2.54);
    return P(D, [new D.ImageRun({ type: png.type || "png", data: png.data, transformation: { width: Math.round(png.w * k), height: Math.round(png.h * k) } })], { alignment: D.AlignmentType.CENTER });
  }
  // Tư liệu dùng chung (văn bản, bảng, biểu đồ, ảnh).
  async function tlBlocks(D, t, o) {
    const out = [];
    if (!t) return out;
    out.push(P(D, runs(D, `${t.ten}`, { bold: true, italics: false }), { alignment: D.AlignmentType.CENTER }));
    for (const b of t.nd || []) {
      if (b.t === "table") out.push(table(D, b.rows, { size: o.size - 1 }), P(D, [], { after: 40 }));
      else if (b.t === "chart") out.push(await imgPara(D, await X.svgPng(NH().chartSvg(b))));
      else if (b.t === "img" && b.src) out.push(await imgPara(D, await dataUrlBytes(b.src)));
      else out.push(P(D, runs(D, b.text, { italics: false }), { alignment: D.AlignmentType.JUSTIFIED, indent: { firstLine: 0.75 * CM } }));
    }
    if (t.nguon) out.push(P(D, runs(D, `(${t.nguon})`, { italics: true, size: (o.size - 1) * 2 }), { alignment: D.AlignmentType.RIGHT }));
    return out;
  }
  // Một câu hỏi → các đoạn Word.
  async function qBlocks(D, q, n, o, ctx = {}) {
    const out = [];
    const W = (21 - (o.landscape ? 0 : 0) - o.margin.left - o.margin.right) * CM;
    const label = o.numStyle === "số" ? `${n}. ` : `${o.numStyle || "Câu"} ${n}${q.dang === "essay" && o.showPoints !== false ? ` (${fmtPts(q.diem)} điểm)` : ""}. `;
    out.push(P(D, [new D.TextRun({ text: label, bold: true })].concat(runs(D, q.de)), { alignment: D.AlignmentType.JUSTIFIED, keepNext: true }));
    for (const m of q.media || []) {
      if (m.type === "chart") out.push(await imgPara(D, await X.svgPng(NH().chartSvg(m))));
      else if (m.type === "table") out.push(table(D, m.rows || [], { size: o.size - 1 }));
      else if (m.src && /^data:image/.test(m.src)) out.push(await imgPara(D, await dataUrlBytes(m.src)));
    }
    const pa = q.pa || [];
    const ans = o.answers;
    if (q.dang === "mcq" || q.dang === "multi") {
      const perm = ctx.perm || pa.map((_, i) => i);
      const da = q.dang === "mcq" ? [q.da] : q.da || [];
      const items = perm.map((k, j) => ({ lab: LET[j], text: pa[k], ok: da.includes(LET[k]) }));
      const maxLen = Math.max(...items.map((x) => NH().plain(x.text).length));
      const per = maxLen <= 18 && items.length <= 4 ? 4 : maxLen <= 40 ? 2 : 1;
      for (let i = 0; i < items.length; i += per) {
        const chunk = items.slice(i, i + per);
        const ch = [];
        chunk.forEach((it, j) => {
          if (j) ch.push(new D.TextRun({ text: "\t" }));
          ch.push(new D.TextRun({ text: it.lab + ". ", bold: true, underline: ans && it.ok ? {} : undefined, color: ans && it.ok ? "C00000" : undefined }));
          ch.push(...runs(D, it.text, ans && it.ok ? { color: "C00000" } : {}));
        });
        out.push(P(D, ch, { indent: { left: 0.4 * CM }, tabStops: per > 1 ? [...Array(per - 1).keys()].map((k) => ({ type: D.TabStopType.LEFT, position: Math.round(((W - 0.4 * CM) / per) * (k + 1)) })) : [] }));
      }
    } else if (q.dang === "tf") {
      pa.forEach((p, i) => {
        const r = [new D.TextRun({ text: `${lo[i]}) `, bold: true })].concat(runs(D, p));
        if (ans) r.push(new D.TextRun({ text: `  (${q.da[i] ? "Đúng" : "Sai"})`, bold: true, color: "C00000" }));
        out.push(P(D, r, { indent: { left: 0.4 * CM }, alignment: D.AlignmentType.JUSTIFIED }));
      });
    } else if (q.dang === "match") {
      const perm = NH().permOf(q, pa.length);
      const rows = [["Cột A", "Cột B"]].concat(pa.map((p, i) => [`${i + 1}. ${p[0]}`, `${lo[i]}. ${pa[perm[i]][1]}`]));
      out.push(table(D, rows, { widths: [Math.round(W / 2), Math.round(W / 2)] }));
      if (ans) out.push(P(D, [new D.TextRun({ text: "Đáp án: " + pa.map((p, i) => `${i + 1}–${lo[perm.indexOf(i)]}`).join(", "), bold: true, color: "C00000" })]));
    } else if (q.dang === "order") {
      const perm = NH().permOf(q, pa.length);
      perm.forEach((k, j) => out.push(P(D, [new D.TextRun({ text: `(${j + 1}) `, bold: true })].concat(runs(D, pa[k])), { indent: { left: 0.4 * CM } })));
      if (ans) out.push(P(D, [new D.TextRun({ text: "Thứ tự đúng: " + pa.map((p, i) => `(${perm.indexOf(i) + 1})`).join(" → "), bold: true, color: "C00000" })]));
    } else if ((q.dang === "short" || q.dang === "fill") && ans) {
      out.push(P(D, [new D.TextRun({ text: "Đáp án: ", bold: true, color: "C00000" })].concat(runs(D, Array.isArray(q.da) ? q.da.join("; ") : q.da, { color: "C00000" }))));
    }
    if (o.answerLines && !ans && (q.dang === "essay" || q.dang === "short")) {
      const n2 = q.dang === "short" ? 1 : Math.max(3, Math.round((q.diem || 1) * 3));
      for (let i = 0; i < n2; i++) out.push(P(D, [new D.TextRun({ text: "…".repeat(o.landscape ? 150 : 100), color: "888888" })], { after: 40 }));
    }
    if (o.solutions && (q.lg || q.hdc)) {
      if (q.lg) out.push(P(D, [new D.TextRun({ text: "Lời giải: ", bold: true, italics: true })].concat(runs(D, q.lg, { italics: true })), { indent: { left: 0.4 * CM } }));
      if (q.hdc) out.push(P(D, [new D.TextRun({ text: "Hướng dẫn chấm: ", bold: true, italics: true })].concat(runs(D, q.hdc, { italics: true })), { indent: { left: 0.4 * CM } }));
    }
    if (o.meta) {
      const n0 = NH();
      const parts = [n0.subjName(q.mon, q.lop) + " " + q.lop, n0.name("dang", q.dang), n0.mdName(q.md), "Độ khó " + q.dk + "/5", fmtPts(q.diem) + " điểm"];
      if (ctx.topic) parts.push(ctx.topic);
      if (q.yc) parts.push("YCCĐ: " + q.yc);
      out.push(P(D, [new D.TextRun({ text: "[" + parts.join(" · ") + "]", size: (o.size - 2) * 2, color: "555555", italics: true })]));
    }
    if (o.source && q.nguon) out.push(P(D, [new D.TextRun({ text: `Nguồn: ${q.nguon.ten || ""}${q.nguon.url ? " – " + q.nguon.url : ""}${q.nguon.loai === "ai" ? " (AI tạo – " + (n => n)(NH().name("status", q._st || q.st || "ai")) + ")" : ""}`, size: (o.size - 2) * 2, color: "555555", italics: true })]));
    return out;
  }
  const fmtPts = (x) => String(Math.round(Number(x || 0) * 100) / 100).replace(".", ",");
  X.fmtPts = fmtPts;

  async function pack(D, children, o, title) {
    const doc = new D.Document({
      creator: "Lesson 360° Studio",
      title: title || "Lesson 360°",
      styles: { default: { document: { run: { font: o.font, size: o.size * 2 }, paragraph: { spacing: { line: Math.round(240 * (o.spacing || 1.15)) } } } } },
      sections: [
        {
          properties: {
            page: {
              size: o.landscape ? { width: 11906, height: 16838, orientation: D.PageOrientation.LANDSCAPE } : { width: 11906, height: 16838 },
              margin: { top: o.margin.top * CM, bottom: o.margin.bottom * CM, left: o.margin.left * CM, right: o.margin.right * CM }
            }
          },
          footers: o.pageNum !== false ? { default: new D.Footer({ children: [P(D, [new D.TextRun({ children: ["Trang ", D.PageNumber.CURRENT, "/", D.PageNumber.TOTAL_PAGES], size: 20 })], { alignment: D.AlignmentType.CENTER })] }) } : undefined,
          children
        }
      ]
    });
    return u.sachDocx(await D.Packer.toBlob(doc));
  }
  X.opts = (o) => Object.assign({}, DEF, o || {}, { margin: Object.assign({}, DEF.margin, (o || {}).margin || {}) });

  /* ---------- Đề kiểm tra ---------- */
  // exam: { ten, loai, mon, lop, tg, tongDiem, ki, nam, truong, so, parts:[{ten, dang, items:[{q, tl}]}] }, version: {code, parts (đã xáo)}
  function headerBlocks(D, ex, o, code) {
    const W = (o.landscape ? 29.7 : 21) - o.margin.left - o.margin.right;
    const left = [(ex.so || o.so || "SỞ GIÁO DỤC VÀ ĐÀO TẠO").toUpperCase(), { text: (ex.truong || o.school || "TRƯỜNG ……………………").toUpperCase(), bold: true }, ex.soTrang ? `(Đề có ${ex.soTrang} trang)` : "(Đề kiểm tra)"];
    const right = [{ text: (NH().name("loaiDe", ex.loai) || "ĐỀ KIỂM TRA").toUpperCase() + (ex.hk ? ` – HỌC KÌ ${ex.hk === 2 ? "II" : "I"}` : ""), bold: true }, ex.nam ? `NĂM HỌC ${ex.nam}` : "", `Môn: ${NH().subjName(ex.mon, ex.lop)} – Lớp ${ex.lop}`, `Thời gian làm bài: ${ex.tg || 45} phút, không kể thời gian phát đề`].filter(Boolean);
    const cellP = (arr) => arr.map((x) => P(D, [new D.TextRun({ text: typeof x === "string" ? x : x.text, bold: typeof x === "object" && x.bold })], { alignment: D.AlignmentType.CENTER, after: 0 }));
    const w1 = Math.round(W * 0.42 * CM), w2 = Math.round(W * 0.58 * CM);
    const t = new D.Table({
      width: { size: w1 + w2, type: D.WidthType.DXA },
      columnWidths: [w1, w2],
      borders: tblNoBorder(D),
      rows: [new D.TableRow({ children: [new D.TableCell({ width: { size: w1, type: D.WidthType.DXA }, children: cellP(left) }), new D.TableCell({ width: { size: w2, type: D.WidthType.DXA }, children: cellP(right) })] })]
    });
    const out = [t, P(D, [], { after: 60 })];
    if (o.studentInfo !== false) out.push(P(D, [new D.TextRun({ text: "Họ, tên học sinh: ……………………………………………… Lớp: ………… Số báo danh: …………" })]));
    if (code) out.push(P(D, [new D.TextRun({ text: `Mã đề ${code}`, bold: true, size: (o.size + 1) * 2 })], { alignment: D.AlignmentType.RIGHT, border: { top: { style: D.BorderStyle.SINGLE, size: 6, color: "000000" }, bottom: { style: D.BorderStyle.SINGLE, size: 6, color: "000000" }, left: { style: D.BorderStyle.SINGLE, size: 6, color: "000000" }, right: { style: D.BorderStyle.SINGLE, size: 6, color: "000000" } } }));
    return out;
  }
  async function examBody(D, ex, v, o) {
    const out = [];
    let n = 0;
    const tlDone = new Set();
    for (const part of v.parts) {
      if (!part.items.length) continue;
      const pts = part.items.reduce((a, it) => a + Number(it.q.diem || 0), 0);
      out.push(P(D, [new D.TextRun({ text: `${part.ten}${o.partPoints !== false ? ` (${fmtPts(pts)} điểm)` : ""}`, bold: true })], { spacing: { before: 120, after: 60 }, keepNext: true }));
      if (part.huongDan) out.push(P(D, runs(D, part.huongDan, { italics: true })));
      for (const it of part.items) {
        n++;
        const tk = it.tl && (it.tl._key || it.tl.id);
        if (it.tl && !tlDone.has(tk)) {
          tlDone.add(tk);
          out.push(...(await tlBlocks(D, it.tl, o)));
        }
        out.push(...(await qBlocks(D, it.q, n, o, { perm: it.perm })));
      }
    }
    out.push(P(D, [new D.TextRun({ text: "------------- HẾT -------------", bold: true })], { alignment: D.AlignmentType.CENTER, spacing: { before: 200 } }));
    if (o.footNote !== false) out.push(P(D, [new D.TextRun({ text: "Học sinh không được sử dụng tài liệu. Giáo viên coi kiểm tra không giải thích gì thêm.", italics: true, size: (o.size - 1) * 2 })], { alignment: D.AlignmentType.CENTER }));
    return out;
  }
  X.examDocx = async (ex, v, opt) => {
    const D = await lib();
    const o = X.opts(opt);
    const kids = headerBlocks(D, ex, o, v.code).concat(await examBody(D, ex, v, Object.assign({}, o, { answers: !!o.teacher, solutions: !!o.teacher })));
    return pack(D, kids, o, `${ex.ten || "Đề kiểm tra"} – Mã ${v.code || ""}`);
  };
  // Bảng đáp án mọi mã đề + hướng dẫn chấm tự luận.
  X.keyDocx = async (ex, versions, opt) => {
    const D = await lib();
    const o = X.opts(opt);
    const kids = [P(D, [new D.TextRun({ text: "ĐÁP ÁN VÀ HƯỚNG DẪN CHẤM", bold: true, size: (o.size + 2) * 2 })], { alignment: D.AlignmentType.CENTER }), P(D, [new D.TextRun({ text: `${ex.ten || ""} – ${NH().subjName(ex.mon, ex.lop)} ${ex.lop}${ex.nam ? " – năm học " + ex.nam : ""}`, italics: true })], { alignment: D.AlignmentType.CENTER })];
    const tfs = NH().T.tfScore || {};
    const W = (21 - o.margin.left - o.margin.right) * CM;
    for (const v of versions) {
      kids.push(P(D, [new D.TextRun({ text: `Mã đề ${v.code}`, bold: true })], { spacing: { before: 160, after: 60 } }));
      let n = 0;
      for (const part of v.parts) {
        if (!part.items.length) continue;
        const pts = part.items.reduce((a, it) => a + Number(it.q.diem || 0), 0);
        kids.push(P(D, [new D.TextRun({ text: `${part.ten} (${fmtPts(pts)} điểm)`, bold: true, italics: true })]));
        const objective = part.items.filter((it) => it.q.dang !== "essay");
        if (objective.length) {
          const cols = 10;
          for (let i = 0; i < objective.length; i += cols) {
            const chunk = objective.slice(i, i + cols);
            const head = ["Câu"].concat(chunk.map((_, j) => String(n + i + j + 1)));
            const row = ["Đáp án"].concat(chunk.map((it) => X.keyOf(it)));
            kids.push(table(D, [head, row], { center: true, widths: [1.6 * CM].concat(chunk.map(() => Math.round((W - 1.6 * CM) / cols))), size: o.size - 1 }));
          }
          if (objective.some((it) => it.q.dang === "tf")) kids.push(P(D, [new D.TextRun({ text: `Câu đúng – sai: đúng 1 ý được ${fmtPts(tfs["1"])} điểm; 2 ý: ${fmtPts(tfs["2"])}; 3 ý: ${fmtPts(tfs["3"])}; 4 ý: ${fmtPts(tfs["4"])} điểm (cách tính theo QĐ 764/QĐ-BGDĐT – tổ chuyên môn có thể điều chỉnh).`, italics: true, size: (o.size - 1) * 2 })]));
        }
        part.items.forEach((it, j) => {
          const k = n + j + 1;
          if (it.q.dang === "essay") {
            kids.push(P(D, [new D.TextRun({ text: `Câu ${k} (${fmtPts(it.q.diem)} điểm)`, bold: true })]));
            kids.push(...String(it.q.hdc || "").split("\n").map((line) => P(D, runs(D, line), { indent: { left: 0.4 * CM } })));
            if (it.q.da) kids.push(P(D, [new D.TextRun({ text: "Đáp án: ", bold: true })].concat(runs(D, it.q.da))));
          }
        });
        n += part.items.length;
      }
      if (o.allCodesOnePage === false) kids.push(new D.Paragraph({ children: [new D.PageBreak()] }));
    }
    return pack(D, kids, o, `Đáp án – ${ex.ten || ""}`);
  };
  X.keyOf = (it) => {
    const q = it.q;
    if (q.dang === "mcq") return LET[(it.perm || [0, 1, 2, 3, 4, 5, 6, 7]).indexOf(LET.indexOf(q.da))] || q.da;
    if (q.dang === "multi") return (q.da || []).map((l) => LET[(it.perm || [...Array(8).keys()]).indexOf(LET.indexOf(l))]).sort().join("");
    if (q.dang === "tf") return q.da.map((b, i) => `${lo[i]}${b ? "Đ" : "S"}`).join(" ");
    if (q.dang === "match") {
      const perm = NH().permOf(q, q.pa.length);
      return q.pa.map((p, i) => `${i + 1}${lo[perm.indexOf(i)]}`).join(" ");
    }
    if (q.dang === "order") {
      const perm = NH().permOf(q, q.pa.length);
      return q.pa.map((p, i) => perm.indexOf(i) + 1).join("-");
    }
    return Array.isArray(q.da) ? q.da.join("; ") : String(q.da || "");
  };

  /* ---------- Ma trận, bản đặc tả ---------- */
  // mt: { ten, mon, lop, scheme, parts:[{dang, ten, diemCau}], rows:[{cd, ten, nd, cells:{"dang|lv": số câu}, yc, nl, ghiChu}] }
  X.matrixRows = (mt) => {
    const sc = NH().T.by.scheme[mt.scheme || "3m"];
    const lvs = sc.items;
    const parts = mt.parts || [];
    const head1 = ["TT", "Chủ đề / Chương", "Nội dung / đơn vị kiến thức"].concat(parts.flatMap((p) => lvs.map((l, i) => (i === 0 ? { text: p.ten.replace(/^Phần [IVX]+\.\s*/, ""), span: lvs.length, center: true } : null)))).concat(["Tổng số câu", "Tổng điểm", "Tỉ lệ %"]);
    const head2 = ["", "", ""].concat(parts.flatMap(() => lvs.map((l) => ({ text: l.name, center: true })))).concat(["", "", ""]);
    const body = (mt.rows || []).map((r, i) => {
      let nq = 0, pts = 0;
      const cells = parts.flatMap((p, pi) =>
        lvs.map((l) => {
          const v = Number((r.cells || {})[`${pi}|${l.id}`] || 0);
          nq += v;
          pts += v * Number(p.diemCau || 0);
          return { text: v ? String(v) : "", center: true };
        })
      );
      return [String(i + 1), r.ten || "", r.nd || ""].concat(cells).concat([{ text: String(nq), center: true }, { text: fmtPts(pts), center: true }, { text: fmtPts(((pts / (mt.tongDiem || 10)) * 100) || 0), center: true }]);
    });
    const t = X.matrixTotals(mt);
    const nCells = parts.length * lvs.length;
    const lab = (text) => ({ text, bold: true, span: 3 });
    const sumRow = [lab("Tổng số câu")].concat(parts.flatMap((p, pi) => lvs.map((l) => ({ text: String(t.byCell[`${pi}|${l.id}`] || ""), center: true })))).concat([{ text: String(t.n), center: true, bold: true }, { text: fmtPts(t.pts), center: true, bold: true }, { text: "100", center: true }]);
    const ptsRow = [lab("Tổng điểm")].concat(parts.flatMap((p, pi) => lvs.map((l) => ({ text: t.byCell[`${pi}|${l.id}`] ? fmtPts(t.byCell[`${pi}|${l.id}`] * p.diemCau) : "", center: true })))).concat(["", { text: fmtPts(t.pts), center: true, bold: true }, ""]);
    const partRow = [lab("Tỉ lệ % điểm theo dạng câu")].concat(parts.map((p, pi) => ({ text: fmtPts(t.pts ? ((t.byPartPts[pi] || 0) / (mt.tongDiem || 10)) * 100 : 0) + "%", span: lvs.length, center: true }))).concat([{ text: "", span: 3 }]);
    const lvRow = [lab("Tỉ lệ % điểm theo mức độ")].concat([{ text: lvs.map((l) => `${l.name}: ${fmtPts(t.byLvPct[l.id] || 0)}%${mt.mucTieu && mt.mucTieu[l.id] != null ? ` (mục tiêu ${mt.mucTieu[l.id]}%)` : ""}`).join("   ·   "), span: nCells, center: true }]).concat([{ text: "", span: 3 }]);
    return { head1, head2, body, sumRow, ptsRow, partRow, lvRow, lvs, parts };
  };
  X.matrixTotals = (mt) => {
    const sc = NH().T.by.scheme[mt.scheme || "3m"];
    const out = { n: 0, pts: 0, byCell: {}, byPart: {}, byPartPts: {}, byLv: {}, byLvPct: {}, byRow: [] };
    (mt.rows || []).forEach((r) => {
      let rn = 0, rp = 0;
      (mt.parts || []).forEach((p, pi) =>
        sc.items.forEach((l) => {
          const v = Number((r.cells || {})[`${pi}|${l.id}`] || 0);
          if (!v) return;
          const k = `${pi}|${l.id}`;
          out.byCell[k] = (out.byCell[k] || 0) + v;
          out.byPart[pi] = (out.byPart[pi] || 0) + v;
          out.byPartPts[pi] = (out.byPartPts[pi] || 0) + v * Number(p.diemCau || 0);
          out.byLv[l.id] = (out.byLv[l.id] || 0) + v * Number(p.diemCau || 0);
          out.n += v;
          out.pts += v * Number(p.diemCau || 0);
          rn += v;
          rp += v * Number(p.diemCau || 0);
        })
      );
      out.byRow.push({ n: rn, pts: rp });
    });
    sc.items.forEach((l) => (out.byLvPct[l.id] = out.pts ? Math.round(((out.byLv[l.id] || 0) / out.pts) * 1000) / 10 : 0));
    out.pts = Math.round(out.pts * 1000) / 1000;
    return out;
  };
  X.matrixDocx = async (mt, opt) => {
    const D = await lib();
    const o = X.opts(Object.assign({ landscape: true, size: 11 }, opt));
    const m = X.matrixRows(mt);
    const W = (29.7 - o.margin.left - o.margin.right) * CM;
    const ncol = m.head1.length;
    const fixed = [0.9 * CM, 3.6 * CM, 4 * CM];
    const tail = [1.6 * CM, 1.5 * CM, 1.4 * CM];
    const rest = W - fixed.concat(tail).reduce((a, b) => a + b, 0);
    const widths = fixed.concat(Array(ncol - 6).fill(Math.floor(rest / Math.max(1, ncol - 6)))).concat(tail);
    const fixHead = (r) => {
      const out = [];
      const skip = [];
      r.forEach((c, j) => (c === null ? skip.push(j) : out.push(c)));
      return out;
    };
    const rows = [fixHead(m.head1), m.head2].concat(m.body, [m.sumRow, m.ptsRow, m.partRow, m.lvRow]);
    const kids = [
      P(D, [new D.TextRun({ text: "MA TRẬN ĐỀ KIỂM TRA", bold: true, size: (o.size + 3) * 2 })], { alignment: D.AlignmentType.CENTER }),
      P(D, [new D.TextRun({ text: `${mt.ten || ""} – ${NH().subjName(mt.mon, mt.lop)} ${mt.lop}${mt.tg ? ` – thời gian ${mt.tg} phút` : ""}`, italics: true })], { alignment: D.AlignmentType.CENTER })
    ];
    kids.push(matrixTable(D, rows, widths, m));
    if (mt.canCu) kids.push(P(D, [new D.TextRun({ text: "Căn cứ: " + (NH().T.by.canCu[mt.canCu] || {}).name, italics: true, size: (o.size - 1) * 2 })], { spacing: { before: 80 } }));
    return pack(D, kids, o, "Ma trận – " + (mt.ten || ""));
  };
  function matrixTable(D, rows, widths, m) {
    // Hàng tiêu đề 1 có ô gộp theo dạng câu: dựng trực tiếp.
    const lvN = m.lvs.length;
    const mk = (r, header) => {
      let ci = 0;
      return new D.TableRow({
        tableHeader: header,
        children: r.map((c) => {
          const cell = typeof c === "object" && c ? c : { text: c == null ? "" : String(c) };
          const sp = cell.span || 1;
          const w = widths.slice(ci, ci + sp).reduce((a, b) => a + b, 0) || widths[widths.length - 1];
          ci += sp;
          return new D.TableCell({
            columnSpan: cell.span,
            width: { size: w, type: D.WidthType.DXA },
            shading: header ? { type: D.ShadingType.CLEAR, color: "auto", fill: "E8EEF6" } : undefined,
            verticalAlign: D.VerticalAlign.CENTER,
            margins: { top: 30, bottom: 30, left: 60, right: 60 },
            children: String(cell.text).split("\n").map((line) => P(D, runs(D, line, { bold: header || cell.bold, size: 20 }), { alignment: cell.center || header ? D.AlignmentType.CENTER : D.AlignmentType.LEFT, after: 0 }))
          });
        })
      });
    };
    // Hàng 1: bỏ các ô null (đã gộp).
    const r1 = rows[0];
    void lvN;
    const total = widths.reduce((a, b) => a + b, 0);
    return new D.Table({ width: { size: total, type: D.WidthType.DXA }, columnWidths: widths, rows: [mk(r1, true), mk(rows[1], true)].concat(rows.slice(2).map((r) => mk(r, false))) });
  }
  X.specDocx = async (mt, opt) => {
    const D = await lib();
    const o = X.opts(Object.assign({ landscape: true, size: 11 }, opt));
    const sc = NH().T.by.scheme[mt.scheme || "3m"];
    const parts = mt.parts || [];
    const W = (29.7 - o.margin.left - o.margin.right) * CM;
    const head1 = ["TT", "Chủ đề / Chương", "Nội dung / đơn vị kiến thức", "Yêu cầu cần đạt", "Năng lực"].concat(parts.map((p) => ({ text: p.ten.replace(/^Phần [IVX]+\.\s*/, ""), span: sc.items.length, center: true }))).concat(["Ghi chú"]);
    const head2 = ["", "", "", "", ""].concat(parts.flatMap(() => sc.items.map((l) => ({ text: l.name, center: true })))).concat([""]);
    const body = (mt.rows || []).map((r, i) => [String(i + 1), r.ten || "", r.nd || "", (r.yc || []).map((y) => "- " + y).join("\n"), r.nl || ""].concat(parts.flatMap((p, pi) => sc.items.map((l) => ({ text: String((r.cells || {})[`${pi}|${l.id}`] || ""), center: true })))).concat([r.ghiChu || ""]));
    const n = parts.length * sc.items.length;
    const fixed = [0.8 * CM, 3 * CM, 3 * CM, 7.5 * CM, 2.6 * CM];
    const tail = [2.4 * CM];
    const rest = W - fixed.concat(tail).reduce((a, b) => a + b, 0);
    const widths = fixed.concat(Array(n).fill(Math.floor(rest / Math.max(1, n)))).concat(tail);
    const kids = [
      P(D, [new D.TextRun({ text: "BẢN ĐẶC TẢ ĐỀ KIỂM TRA", bold: true, size: (o.size + 3) * 2 })], { alignment: D.AlignmentType.CENTER }),
      P(D, [new D.TextRun({ text: `${mt.ten || ""} – ${NH().subjName(mt.mon, mt.lop)} ${mt.lop}`, italics: true })], { alignment: D.AlignmentType.CENTER }),
      matrixTable(D, [head1, head2].concat(body), widths, { lvs: sc.items })
    ];
    return pack(D, kids, o, "Bản đặc tả – " + (mt.ten || ""));
  };

  /* ---------- Danh sách câu hỏi (từ ngân hàng) ---------- */
  // o: { mode: "hs"|"gv", answers, solutions, meta, source }
  X.questionsDocx = async (items, opt) => {
    const D = await lib();
    const o = X.opts(opt);
    const kids = [P(D, [new D.TextRun({ text: (o.title || "CÂU HỎI TỪ NGÂN HÀNG").toUpperCase(), bold: true, size: (o.size + 2) * 2 })], { alignment: D.AlignmentType.CENTER })];
    if (o.subtitle) kids.push(P(D, [new D.TextRun({ text: o.subtitle, italics: true })], { alignment: D.AlignmentType.CENTER }));
    const tlDone = new Set();
    let n = 0;
    for (const it of items) {
      n++;
      if (it.tl && !tlDone.has(it.tl._key || it.tl.id)) {
        tlDone.add(it.tl._key || it.tl.id);
        kids.push(...(await tlBlocks(D, it.tl, o)));
      }
      kids.push(...(await qBlocks(D, it.q, n, o, { topic: it.topic })));
    }
    if (o.answers && o.keyTable) {
      kids.push(P(D, [new D.TextRun({ text: "ĐÁP ÁN", bold: true })], { spacing: { before: 200 } }));
      kids.push(table(D, [["Câu", "Đáp án"]].concat(items.map((it, i) => [String(i + 1), X.keyOf(it)])), { widths: [1.5 * CM, 10 * CM] }));
    }
    return pack(D, kids, o, o.title || "Câu hỏi");
  };

  /* ---------- Phiếu bài tập ---------- */
  // ws: { ten, loai, mon, lop, cd, sections:[{t:"info"|"muc-tieu"|"kien-thuc"|"cau-hoi"|"bang"|"tu-lieu"|"van-ban"|"khoang-trong"|"tu-danh-gia"|"nhan-xet", ...}] }
  X.worksheetDocx = async (ws, opt) => {
    const D = await lib();
    const o = X.opts(opt);
    const kids = [];
    const W = ((o.landscape ? 29.7 : 21) - o.margin.left - o.margin.right) * CM;
    kids.push(P(D, [new D.TextRun({ text: (ws.ten || NH().name("loaiPhieu", ws.loai) || "PHIẾU BÀI TẬP").toUpperCase(), bold: true, size: (o.size + 3) * 2 })], { alignment: D.AlignmentType.CENTER }));
    kids.push(P(D, [new D.TextRun({ text: `Môn: ${NH().subjName(ws.mon, ws.lop)} – Lớp ${ws.lop}${ws.chuDe ? " – " + ws.chuDe : ""}${ws.phienBan ? " – " + ws.phienBan : ""}`, italics: true })], { alignment: D.AlignmentType.CENTER }));
    let n = 0;
    for (const s of ws.sections || []) {
      const head = (t) => kids.push(P(D, [new D.TextRun({ text: t, bold: true })], { spacing: { before: 120, after: 60 }, keepNext: true }));
      if (s.t === "info") {
        if (o.studentInfo === false) continue;
        kids.push(P(D, [new D.TextRun({ text: "Họ và tên: ………………………………………………  Lớp: …………  Nhóm: ………" })]));
      } else if (s.t === "huong-dan") {
        if (o.guide === false) continue;
        head(s.ten || "Hướng dẫn");
        kids.push(P(D, runs(D, s.text || "", { italics: true })));
      } else if (s.t === "muc-tieu" || s.t === "kien-thuc" || s.t === "van-ban") {
        head(s.ten || (s.t === "muc-tieu" ? "Mục tiêu" : s.t === "kien-thuc" ? "Kiến thức trọng tâm" : ""));
        String(s.text || "")
          .split("\n")
          .forEach((line) => kids.push(P(D, runs(D, line), { alignment: D.AlignmentType.JUSTIFIED })));
      } else if (s.t === "cau-hoi") {
        if (s.ten) head(s.ten);
        const tlDone = new Set();
        for (const it of s.items || []) {
          n++;
          if (it.tl && !tlDone.has(it.tl._key || it.tl.id)) {
            tlDone.add(it.tl._key || it.tl.id);
            kids.push(...(await tlBlocks(D, it.tl, o)));
          }
          kids.push(...(await qBlocks(D, it.q, n, Object.assign({}, o, { answerLines: !o.teacher && o.answerLines !== false, answers: !!o.teacher, solutions: !!o.teacher }))));
        }
      } else if (s.t === "bang") {
        if (s.ten) head(s.ten);
        kids.push(table(D, s.rows || [["", ""]], { widths: undefined }));
      } else if (s.t === "tu-lieu" && s.tl) {
        kids.push(...(await tlBlocks(D, s.tl, o)));
      } else if (s.t === "hinh" && s.src) {
        if (s.ten) head(s.ten);
        kids.push(await imgPara(D, await dataUrlBytes(s.src)));
      } else if (s.t === "khoang-trong") {
        if (s.ten) head(s.ten);
        for (let i = 0; i < (s.lines || 5); i++) kids.push(P(D, [new D.TextRun({ text: "…".repeat(o.landscape ? 150 : 100), color: "888888" })], { after: 40 }));
      } else if (s.t === "tu-danh-gia") {
        head(s.ten || "Tự đánh giá");
        const crit = (s.items && s.items.length ? s.items : ["Em hiểu kiến thức trọng tâm của bài", "Em làm được các bài tập vận dụng", "Em hợp tác tốt khi làm việc nhóm"]).map((c) => [c, "", "", ""]);
        kids.push(table(D, [["Tiêu chí", "Tốt", "Đạt", "Cần cố gắng"]].concat(crit), { widths: [Math.round(W * 0.55), Math.round(W * 0.15), Math.round(W * 0.15), Math.round(W * 0.15)] }));
      } else if (s.t === "nhan-xet") {
        head(s.ten || "Nhận xét của giáo viên");
        for (let i = 0; i < 3; i++) kids.push(P(D, [new D.TextRun({ text: "…".repeat(o.landscape ? 150 : 100), color: "888888" })], { after: 40 }));
      }
    }
    if (o.teacher && o.keyTable !== false) {
      const all = (ws.sections || []).filter((s) => s.t === "cau-hoi").flatMap((s) => s.items || []);
      if (all.length) {
        kids.push(P(D, [new D.TextRun({ text: "ĐÁP ÁN (dành cho giáo viên)", bold: true })], { spacing: { before: 200 } }));
        kids.push(table(D, [["Câu", "Đáp án"]].concat(all.map((it, i) => [String(i + 1), it.q.dang === "essay" ? "Xem hướng dẫn chấm" : X.keyOf(it)])), { widths: [1.5 * CM, Math.round(W - 1.5 * CM)] }));
      }
    }
    return pack(D, kids, o, ws.ten || "Phiếu bài tập");
  };

  /* ---------- Xem trước tệp Word ngay trên trang (docx-preview) ---------- */
  X.previewDocx = async (blob, el) => {
    if (!L360._docxPreview) {
      const prev = window.docx;
      await u.loadScript("js/vendor/jszip.min.js");
      await u.loadScript("js/vendor/docx-preview.min.js");
      if (window.docx && window.docx.renderAsync) L360._docxPreview = window.docx;
      if (prev && prev !== window.docx && !prev.renderAsync) window.docx = prev;
    }
    el.innerHTML = "";
    await L360._docxPreview.renderAsync(await blob.arrayBuffer(), el, null, { inWrapper: true, ignoreLastRenderedPageBreak: false, experimental: false });
  };

  /* ---------- PDF (từ Word) ---------- */
  X.toPdf = async (docxBlob, title) => {
    await u.loadScript("js/core/word2pdf.js").catch(() => {});
    if (!L360.Word2Pdf) throw new Error("Chưa tải được bộ chuyển PDF.");
    const r = await L360.Word2Pdf.convert(docxBlob, { title });
    return new Blob([r.bytes], { type: "application/pdf" });
  };

  /* ---------- Excel, JSON ---------- */
  X.XLSX_COLS = ["Mã câu", "Lớp", "Môn", "Chủ đề", "Bài", "Yêu cầu cần đạt", "Mức độ", "Dạng", "Độ khó (1-5)", "Thời gian (giây)", "Điểm", "Nội dung câu hỏi", "A / ý a / cặp 1", "B / ý b / cặp 2", "C / ý c / cặp 3", "D / ý d / cặp 4", "E / cặp 5", "F / cặp 6", "Đáp án", "Lời giải", "Hướng dẫn chấm", "Tư liệu", "Trạng thái", "Nguồn", "Đường dẫn nguồn", "Tác giả / đơn vị", "Giấy phép", "Năng lực"];
  X.qRow = (q, sh) => {
    const pa = q.pa || [];
    const cell = (i) => (q.dang === "match" ? (pa[i] ? `${pa[i][0]} => ${pa[i][1]}` : "") : pa[i] != null ? String(pa[i]) : "");
    const da = q.dang === "tf" ? q.da.map((b, i) => `${lo[i]}${b ? "Đ" : "S"}`).join(" ") : q.dang === "match" ? "theo cặp" : q.dang === "order" ? "theo thứ tự" : Array.isArray(q.da) ? q.da.join(q.dang === "multi" ? "" : "; ") : q.da || "";
    const n = NH();
    return [q.id || "", q.lop, n.subjShort(q.mon), sh ? n.topicName(sh, q.cd) : q.cd || "", sh ? n.lessonName(sh, q.cd, q.bai) : q.bai || "", q.yc || "", n.name("md", q.md), n.name("dang", q.dang), q.dk, q.tg, q.diem, q.de].concat([0, 1, 2, 3, 4, 5].map(cell)).concat([da, q.lg || "", q.hdc || "", q.tl && sh && sh.tl[q.tl] ? sh.tl[q.tl].ten : "", n.name("status", q._st || q.st), (q.nguon || {}).ten || "", (q.nguon || {}).url || "", (q.nguon || {}).tacGia || "", n.name("phep", (q.nguon || {}).phep), (q.nl || []).join ? (q.nl || []).join("; ") : q.nl || ""]);
  };
  X.questionsXlsx = async (items) => {
    await u.loadScript("js/vendor/xlsx.full.min.js");
    const XL = window.XLSX;
    const ws = XL.utils.aoa_to_sheet([X.XLSX_COLS].concat(items.map((it) => X.qRow(it.q, it.sh))));
    ws["!cols"] = X.XLSX_COLS.map((c, i) => ({ wch: [12, 5, 14, 22, 22, 30, 10, 16, 6, 8, 6, 50].concat(Array(6).fill(22)).concat([12, 30, 30, 16, 12, 30, 24, 18, 16, 16])[i] || 14 }));
    const wb = XL.utils.book_new();
    XL.utils.book_append_sheet(wb, ws, "Câu hỏi");
    return new Blob([XL.write(wb, { type: "array", bookType: "xlsx" })], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  };
  X.templateXlsx = async () => {
    await u.loadScript("js/vendor/xlsx.full.min.js");
    const XL = window.XLSX;
    const ex = [
      ["", 10, "Lịch sử", "Chủ đề 3. Một số nền văn minh thế giới thời cổ – trung đại", "Bài 4", "Nêu được thành tựu cơ bản của văn minh Ai Cập", "Nhận biết", "Trắc nghiệm nhiều lựa chọn", 1, 45, 0.25, "Chữ viết của người Ai Cập cổ đại là", "chữ tượng hình.", "chữ Phạn.", "chữ giáp cốt.", "chữ cái La-tinh.", "", "", "A", "Người Ai Cập dùng chữ tượng hình.", "", "", "Chưa xác minh", "Giáo viên tự soạn", "", "Nguyễn Văn A", "Dùng nội bộ nhà trường", ""],
      ["", 10, "Lịch sử", "Chủ đề 6", "Bài 10", "", "Thông hiểu", "Trắc nghiệm đúng/sai", 2, 240, 1, "Xét tính đúng – sai của các nhận định về văn minh Đại Việt:", "Văn Miếu được dựng năm 1070.", "Quốc Tử Giám được lập trước Văn Miếu.", "Khoa thi đầu tiên tổ chức năm 1075.", "Thời Lê sơ khoa cử bị bãi bỏ.", "", "", "aĐ bS cĐ dS", "", "", "", "", "Giáo viên tự soạn", "", "", "Dùng nội bộ nhà trường", ""],
      ["", 10, "Lịch sử", "Chủ đề 6", "", "", "Vận dụng", "Tự luận", 3, 600, 2, "Phân tích ý nghĩa của văn minh Đại Việt.", "", "", "", "", "", "", "", "", "- Ý 1 (0,5 điểm)\n- Ý 2 (0,5 điểm)\n- Ý 3 (1 điểm)", "", "", "Giáo viên tự soạn", "", "", "Dùng nội bộ nhà trường", ""]
    ];
    const ws = XL.utils.aoa_to_sheet([X.XLSX_COLS].concat(ex));
    ws["!cols"] = X.XLSX_COLS.map(() => ({ wch: 18 }));
    const guide = XL.utils.aoa_to_sheet([
      ["Hướng dẫn nhập câu hỏi (Lesson 360° – Ngân hàng & đề, lớp 6–12)"],
      ["Mỗi dòng một câu. Các cột Lớp, Môn, Mức độ, Dạng, Nội dung, Đáp án là bắt buộc; cột khác có thể để trống – hệ thống tự gợi ý và đánh dấu để kiểm tra."],
      ["Lớp: chỉ nhận 6 đến 12."],
      ["Mức độ: Nhận biết | Thông hiểu | Vận dụng | Vận dụng cao (hoặc Biết | Hiểu | Vận dụng)."],
      ["Dạng: Trắc nghiệm nhiều lựa chọn | Trắc nghiệm đúng/sai | Trả lời ngắn | Chọn nhiều đáp án đúng | Ghép đôi | Điền khuyết | Sắp xếp trình tự | Tự luận."],
      ["Đáp án: nhiều lựa chọn ghi A/B/C/D; chọn nhiều ghi AC; đúng/sai ghi aĐ bS cĐ dS; điền khuyết ghi các đáp án cách nhau dấu chấm phẩy; ghép đôi ghi mỗi cặp ‘vế trái => vế phải’ vào các cột A–F; sắp xếp ghi các mục theo thứ tự đúng vào cột A–F."],
      ["Câu tự luận cần cột Hướng dẫn chấm. Chỗ trống của câu điền khuyết ghi bằng ba dấu gạch dưới ___ ."],
      ["Định dạng gọn: **chữ đậm**, x^{2} (mũ), H_{2}O (chỉ số dưới)."],
      ["Nguồn và giấy phép: ghi rõ nếu lấy từ tài liệu khác; tài liệu có bản quyền chưa được phép thì không nhập."]
    ]);
    guide["!cols"] = [{ wch: 140 }];
    const wb = XL.utils.book_new();
    XL.utils.book_append_sheet(wb, ws, "Câu hỏi");
    XL.utils.book_append_sheet(wb, guide, "Hướng dẫn");
    return new Blob([XL.write(wb, { type: "array", bookType: "xlsx" })], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  };
  X.questionsJson = (items) => {
    const tl = {};
    const qs = items.map((it) => {
      const q = Object.assign({}, it.q);
      Object.keys(q).forEach((k) => k[0] === "_" && delete q[k]);
      if (it.tl) tl[`${q.mon}-${q.lop}:${it.tl.id}`] = Object.fromEntries(Object.entries(it.tl).filter(([k]) => k[0] !== "_"));
      return q;
    });
    return new Blob([JSON.stringify({ format: "l360-nh/1", xuat: new Date().toISOString(), phamVi: "lớp 6–12", items: qs, tl }, null, 1)], { type: "application/json" });
  };

  L360.NHX = X;
})();
