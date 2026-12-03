/* Trợ lí AI cho phân hệ Ngân hàng & đề.
   Lesson 360° không giữ khoá API nào trên trình duyệt: hệ thống soạn lời nhắc đầy đủ (môn, lớp, chủ đề, yêu cầu cần đạt,
   định dạng JSON), giáo viên dán vào công cụ AI của mình (ChatGPT, Gemini, Claude…) rồi dán kết quả về. Kết quả được kiểm tra
   định dạng, chuẩn hoá và luôn gắn trạng thái “AI đề xuất” – cần người có chuyên môn kiểm duyệt trước khi dùng chính thức. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const NH = () => L360.NH;
  const A = {};
  const TOOLS = [
    ["ChatGPT", "https://chatgpt.com/"],
    ["Gemini", "https://gemini.google.com/app"],
    ["Claude", "https://claude.ai/new"]
  ];
  const SCHEMA_Q = `Mỗi câu là một đối tượng JSON:
{"dang": "mcq|tf|short|multi|match|fill|order|essay", "md": "NB|TH|VD|VDC", "cd": "<mã chủ đề>", "bai": "<mã bài, nếu có>",
 "de": "nội dung câu hỏi", "pa": [các phương án / các ý], "da": đáp án, "lg": "lời giải ngắn", "hdc": "hướng dẫn chấm (bắt buộc với tự luận)",
 "dk": 1-5, "diem": số điểm, "tg": số giây dự kiến, "yc": "yêu cầu cần đạt mà câu hỏi đánh giá", "tl": "<mã tư liệu nếu dùng>"}
Quy ước đáp án:
- mcq: "pa" có đúng 4 phương án (không ghi chữ A., B. ở đầu), "da" là "A"|"B"|"C"|"D".
- multi: "pa" 4–6 phương án, "da" là mảng chữ cái đúng, ví dụ ["A","C"].
- tf: "pa" có đúng 4 ý (nhận định), "da" là mảng 4 giá trị true/false.
- short: "da" là đáp án ngắn (số hoặc cụm từ ≤ 4 từ).
- fill: trong "de" đánh dấu chỗ trống bằng ___ ; "da" là mảng đáp án theo thứ tự chỗ trống.
- match: "pa" là mảng cặp đúng [["vế trái","vế phải"], …] (3–6 cặp); "da" bỏ trống.
- order: "pa" là các mục theo đúng thứ tự (3–6 mục); "da" bỏ trống.
- essay: "hdc" ghi từng ý chấm, mỗi ý một dòng bắt đầu bằng "- " và có điểm, ví dụ "- Nêu được … (0,5 điểm)".
Định dạng chữ: **đậm**, x^{2} (số mũ), H_{2}O (chỉ số dưới). Không dùng LaTeX, không dùng HTML.`;
  const SCHEMA_TL = `Nếu cần tư liệu dùng chung cho nhiều câu (đoạn văn, bảng số liệu, biểu đồ), khai báo trong "tl":
[{"id": "t1", "loai": "doc-hieu|doan-trich|bang|bieu-do|nguon|thuc-tien|so-do", "ten": "tiêu đề", "nd": [{"t":"p","text":"…"} | {"t":"table","rows":[["tiêu đề cột",…],[…]]} | {"t":"chart","kind":"bar|line|pie","axis":"Năm","labels":["2020","2021"],"series":[{"name":"…","unit":"…","values":[1,2]}]}], "nguon": "ghi rõ nếu là số liệu thật; số liệu tự đặt thì ghi “số liệu giả định”"}]`;
  const RULES = `Yêu cầu chung:
- Chỉ dành cho học sinh lớp 6–12 theo Chương trình GDPT 2018; đúng phạm vi môn, lớp, chủ đề đã cho.
- Nội dung chính xác về chuyên môn; mỗi câu có đúng một đáp án đúng (trừ dạng chọn nhiều); phương án nhiễu hợp lí, không mẹo chữ.
- Tự soạn mới, KHÔNG chép nguyên văn sách giáo khoa, sách tham khảo, đề thi có bản quyền. Văn bản đọc hiểu: dùng văn bản thuộc phạm vi công cộng (văn học dân gian, tác phẩm trung đại…) hoặc tự viết.
- Không gắn nhãn đề thi chính thức hay tài liệu của Bộ GD&ĐT.
- Chỉ trả về MỘT khối JSON hợp lệ, không giải thích thêm bên ngoài.`;

  const topicsText = (sh, ids) =>
    (sh.cd || [])
      .filter((c) => !ids || !ids.length || ids.includes(c.id))
      .map((c) => `- ${c.id}: ${c.ten}${c.bai && c.bai.length ? "\n  Bài: " + c.bai.map((b) => `${b.id} = ${b.ten}`).join("; ") : ""}${c.yc && c.yc.length ? "\n  Yêu cầu cần đạt: " + c.yc.map((y) => y.t).join(" | ") : ""}`)
      .join("\n");

  /* ---------- Lời nhắc ---------- */
  A.promptGen = ({ sh, cds, counts, extra, scheme }) => {
    const n = NH();
    const want = Object.entries(counts || {})
      .filter(([, v]) => v > 0)
      .map(([k, v]) => {
        const [dang, md] = k.split("|");
        return `${v} câu ${n.name("dang", dang)} – mức ${n.name("md", md)}`;
      })
      .join("; ");
    return `Bạn là giáo viên ${n.subjName(sh.mon, sh.lop)} lớp ${sh.lop} giàu kinh nghiệm ra đề theo Chương trình GDPT 2018.
Hãy soạn câu hỏi mới cho ngân hàng câu hỏi của nhà trường.

Môn: ${n.subjName(sh.mon, sh.lop)} – Lớp ${sh.lop} (${sh.lop <= 9 ? "THCS" : "THPT"}).
Các chủ đề (dùng đúng mã chủ đề, mã bài):
${topicsText(sh, cds)}

Số lượng cần soạn: ${want || "10 câu đa dạng dạng câu và mức độ"}.
${extra ? "Yêu cầu thêm của giáo viên: " + extra + "\n" : ""}${sh.mon === "tieng-anh" ? "Câu hỏi môn Tiếng Anh viết bằng tiếng Anh; lời giải viết bằng tiếng Việt.\n" : ""}
${SCHEMA_Q}
${SCHEMA_TL}
${RULES}
Trả về đúng dạng: {"items":[…], "tl":[…]}`;
  };
  A.promptClassify = ({ items, sh, mon, lop }) => {
    const n = NH();
    return `Bạn là chuyên gia khảo thí. Hãy phân loại các câu hỏi dưới đây cho ngân hàng câu hỏi lớp 6–12 (Chương trình GDPT 2018).
${sh ? `Môn: ${n.subjName(mon, lop)} – Lớp ${lop}. Danh sách chủ đề (dùng đúng mã):\n${topicsText(sh)}` : "Môn, lớp: hãy xác định từ nội dung (chỉ lớp 6–12)."}

Với mỗi câu, trả về: {"id": "<giữ nguyên mã>", "lop": 6-12, "mon": "<mã môn: ${n.T.subjects.map((s) => s.id).join(", ")}>", "cd": "<mã chủ đề>", "bai": "<mã bài hoặc rỗng>", "md": "NB|TH|VD|VDC", "dang": "mcq|tf|short|multi|match|fill|order|essay", "yc": "yêu cầu cần đạt tương ứng", "dk": 1-5, "chac": 0-1 (mức chắc chắn), "ghiChu": "nêu nếu đáp án có vẻ sai, câu tối nghĩa, có dấu hiệu chép tài liệu có bản quyền…"}
Nếu không chắc, ghi "chac" thấp – người quản trị sẽ kiểm tra lại.

Các câu hỏi:
${items.map((q) => `[${q.id}] ${n.plain(q.de)}${q.pa && q.pa.length ? "\n  " + q.pa.map((p, i) => (Array.isArray(p) ? p.join(" => ") : `${"ABCDEFGH"[i]}. ${n.plain(p)}`)).join("\n  ") : ""}${q.da ? "\n  Đáp án: " + (Array.isArray(q.da) ? q.da.join(", ") : q.da) : ""}`).join("\n\n")}

Chỉ trả về một khối JSON: {"items":[…]}`;
  };
  A.promptCheck = ({ items }) => {
    const n = NH();
    return `Bạn là tổ trưởng chuyên môn. Hãy rà soát chuyên môn các câu hỏi sau (lớp 6–12, CT GDPT 2018): đáp án có đúng không, câu có tối nghĩa, có nhiều đáp án đúng, có phù hợp yêu cầu cần đạt và mức độ đã gắn không, có lỗi chính tả không.
Trả về {"items":[{"id":"…","dung": true|false, "vanDe": "mô tả ngắn, rỗng nếu ổn", "goiY": "cách sửa"}]}. Chỉ trả về JSON.

${items.map((q) => `[${q.id}] (${n.name("dang", q.dang)}, ${n.name("md", q.md)}${q.yc ? ", YCCĐ: " + q.yc : ""}) ${n.plain(q.de)}${q.pa && q.pa.length ? "\n  " + q.pa.map((p, i) => (Array.isArray(p) ? p.join(" => ") : `${q.dang === "tf" ? "abcdefgh"[i] + ")" : "ABCDEFGH"[i] + "."} ${n.plain(p)}`)).join("\n  ") : ""}\n  Đáp án: ${q.dang === "tf" ? q.da.map((b) => (b ? "Đ" : "S")).join(" ") : Array.isArray(q.da) ? q.da.join(", ") : q.da || "(tự luận)"}${q.hdc ? "\n  HDC: " + n.plain(q.hdc) : ""}`).join("\n\n")}`;
  };
  A.promptMatrix = ({ sh, tpl, rows, tg, extra }) => {
    const n = NH();
    const sc = n.T.by.scheme[tpl.scheme || "3m"];
    return `Bạn là tổ trưởng chuyên môn. Hãy gợi ý ma trận đề kiểm tra môn ${n.subjName(sh.mon, sh.lop)} lớp ${sh.lop}, thời gian ${tg || tpl.tg} phút, tổng ${tpl.tongDiem || 10} điểm.
Cấu trúc phần (giữ nguyên, chỉ phân bổ số câu):
${(tpl.parts || []).map((p, i) => `- phần ${i}: ${p.ten} – dạng ${n.name("dang", p.dang)} – ${p.diemCau} điểm/câu – tổng ${p.diem} điểm`).join("\n")}
Mức độ: ${sc.items.map((l) => `${l.id} = ${l.name}`).join(", ")}${tpl.mucTieu ? `; tỉ lệ mục tiêu ${Object.entries(tpl.mucTieu).map(([k, v]) => `${k} ${v}%`).join(", ")}` : ""}.
Các chủ đề trong phạm vi kiểm tra:
${topicsText(sh, rows)}
${extra ? "Yêu cầu thêm: " + extra : ""}
Trả về {"rows":[{"cd":"<mã chủ đề>","nd":"nội dung/đơn vị kiến thức","cells":{"<số phần>|<mã mức>": số câu},"ghiChu":"…"}]} sao cho tổng điểm mỗi phần đúng như cấu trúc. Chỉ trả về JSON.`;
  };
  A.promptWorksheet = ({ mon, lop, sh, loai, request, docText, levels }) => {
    const n = NH();
    return `Bạn là giáo viên ${n.subjName(mon, lop)} lớp ${lop}. Hãy soạn ${n.name("loaiPhieu", loai) || "phiếu bài tập"} cho học sinh theo Chương trình GDPT 2018.
${request ? "Yêu cầu của giáo viên: " + request : ""}
${docText ? `Dựa trên tài liệu sau (giáo viên tải lên; chỉ dùng để rút kiến thức trọng tâm, không chép nguyên văn dài):\n"""\n${docText}\n"""` : ""}
${sh ? "Các chủ đề của môn (gắn mã chủ đề cho từng câu nếu phù hợp):\n" + topicsText(sh) : ""}
${levels ? "Soạn 3 phiên bản phân hoá cùng chủ đề: co-ban (Cơ bản), kha (Khá), nang-cao (Nâng cao) – thay đổi độ khó, yêu cầu tư duy, mức vận dụng nhưng vẫn bám yêu cầu cần đạt, không nâng độ khó tuỳ tiện." : ""}

Trả về JSON:
{"ten":"tên phiếu","mucTieu":"mục tiêu (mỗi ý một dòng)","kienThuc":"kiến thức trọng tâm (mỗi ý một dòng)","huongDan":"hướng dẫn làm phiếu",
 ${levels ? '"versions":{"co-ban":{"items":[…]},"kha":{"items":[…]},"nang-cao":{"items":[…]}}' : '"items":[…]'}, "tl":[…]}
${SCHEMA_Q}
${SCHEMA_TL}
${RULES}`;
  };

  /* ---------- Đọc kết quả dán về ---------- */
  A.extractJson = (text) => {
    let t = String(text || "").trim();
    const fence = /```(?:json)?\s*([\s\S]*?)```/i.exec(t);
    if (fence) t = fence[1].trim();
    const i = t.search(/[[{]/);
    if (i < 0) throw new Error("Không thấy dữ liệu JSON trong kết quả dán vào.");
    const open = t[i], close = open === "{" ? "}" : "]";
    const j = t.lastIndexOf(close);
    if (j < i) throw new Error("Kết quả bị cắt cụt – hãy nhờ AI trả lại đầy đủ.");
    let s = t.slice(i, j + 1);
    try {
      return JSON.parse(s);
    } catch (e) {
      // Sửa lỗi thường gặp: dấu phẩy thừa, nháy cong.
      s = s.replace(/,\s*([}\]])/g, "$1").replace(/[“”]/g, '"');
      try {
        return JSON.parse(s);
      } catch (e2) {
        throw new Error("Kết quả chưa đúng định dạng JSON (" + e2.message.slice(0, 80) + "). Hãy yêu cầu AI chỉ trả về JSON.");
      }
    }
  };
  const DANG_ALIAS = [
    ["mcq", /^(mcq|nhieu lua chon|trac nghiem nhieu lua chon|trac nghiem|tn|multiple choice|single)$/],
    ["tf", /^(tf|dung sai|dung\/sai|trac nghiem dung sai|dung - sai|true false|d\/s)$/],
    ["short", /^(short|tra loi ngan|trac nghiem tra loi ngan|tln)$/],
    ["multi", /^(multi|chon nhieu|chon nhieu dap an dung|nhieu dap an)$/],
    ["match", /^(match|ghep doi|ghep noi|noi cot)$/],
    ["fill", /^(fill|dien khuyet|dien vao cho trong|dien tu)$/],
    ["order", /^(order|sap xep|sap xep trinh tu|sap xep thu tu)$/],
    ["essay", /^(essay|tu luan|tl)$/]
  ];
  const MD_ALIAS = [
    ["NB", /^(nb|nhan biet|biet|b|recognition|1)$/],
    ["TH", /^(th|thong hieu|hieu|h|2)$/],
    ["VD", /^(vd|van dung|v|3)$/],
    ["VDC", /^(vdc|van dung cao|4)$/]
  ];
  A.normDang = (v) => {
    const f = NH().fold(v).replace(/\s+/g, " ").trim();
    const h = DANG_ALIAS.find(([, re]) => re.test(f));
    return h ? h[0] : NH().T.by.dang[v] ? v : null;
  };
  A.normMd = (v) => {
    const f = NH().fold(v).trim();
    const h = MD_ALIAS.find(([, re]) => re.test(f));
    return h ? h[0] : null;
  };
  const toBool = (x) => (typeof x === "boolean" ? x : /^(true|đ|d|đúng|dung|t|1)$/i.test(String(x).trim()));
  const stripLabel = (s) => String(s == null ? "" : s).replace(/^\s*(?:[A-H][.)]|[a-h]\))\s+/, "").trim();
  // Chuẩn hoá một câu do AI hoặc tệp nhập trả về (mọi trường chưa chắc đều được đánh dấu trong _flags).
  A.normQ = (raw, ctx = {}) => {
    const n = NH();
    const q = { _flags: [] };
    // AI đôi khi đặt tên trường khác: chấp nhận các tên tương đương.
    raw = Object.assign({}, raw);
    if (!raw.pa) raw.pa = raw.opts || raw.options || raw.phuongAn || raw.choices;
    if (raw.da == null) raw.da = raw.answer != null ? raw.answer : raw.dapAn;
    if (!raw.de) raw.de = raw.question || raw.noiDung || raw.stem;
    q.mon = raw.mon && n.T.by.subj[raw.mon] ? raw.mon : ctx.mon || n.guessSubject(raw.mon || "") || null;
    q.lop = Number(raw.lop) || ctx.lop || null;
    q.dang = A.normDang(raw.dang || ctx.dang || "") || (raw.pa && raw.pa.length >= 2 ? "mcq" : raw.hdc ? "essay" : null);
    q.md = A.normMd(raw.md || "") || null;
    if (!q.md) q._flags.push("md");
    if (!raw.dang) q._flags.push("dang");
    q.de = String(raw.de || raw.cauHoi || raw.question || "").trim();
    let pa = Array.isArray(raw.pa) ? raw.pa : Array.isArray(raw.options) ? raw.options : [];
    let da = raw.da != null ? raw.da : raw.dapAn != null ? raw.dapAn : raw.answer;
    if (q.dang === "mcq" || q.dang === "multi") {
      pa = pa.map(stripLabel);
      if (q.dang === "mcq") {
        let L = String(da == null ? "" : da).trim().toUpperCase().replace(/[^A-H]/g, "").slice(0, 1);
        if (!L && typeof da === "number") L = "ABCDEFGH"[da];
        if (!L && da != null) {
          const k = pa.findIndex((p) => n.fold(p) === n.fold(da));
          if (k >= 0) L = "ABCDEFGH"[k];
        }
        q.da = L;
      } else q.da = (Array.isArray(da) ? da : String(da || "").split(/[^A-Ha-h]+|(?=[A-H])/)).map((x) => String(x).trim().toUpperCase()).filter((x) => /^[A-H]$/.test(x));
      q.pa = pa;
    } else if (q.dang === "tf") {
      q.pa = pa.map(stripLabel);
      if (Array.isArray(da)) q.da = da.map(toBool);
      else {
        const m = String(da || "").match(/[a-h]\s*[):]?\s*(Đ|S|đúng|sai|D|T|F)/gi);
        q.da = m ? m.map((x) => /(Đ|đúng|^.\s*D|T)$/i.test(x.trim()) || /Đ|đúng/i.test(x)) : [];
      }
    } else if (q.dang === "match") {
      q.pa = pa.map((p) => (Array.isArray(p) ? p.map(String) : String(p).split(/\s*=>\s*|\s*[-–]>\s*/)).slice(0, 2));
    } else if (q.dang === "order") q.pa = pa.map(stripLabel);
    else if (q.dang === "fill") q.da = Array.isArray(da) ? da.map(String) : String(da || "").split(";").map((x) => x.trim()).filter(Boolean);
    else if (q.dang === "short") q.da = String(da == null ? "" : da).trim();
    else if (q.dang === "essay" && da) q.da = String(da);
    if (raw.lg || raw.loiGiai || raw.explain) q.lg = String(raw.lg || raw.loiGiai || raw.explain);
    if (raw.hdc || raw.huongDanCham) q.hdc = String(raw.hdc || raw.huongDanCham);
    const dDef = n.T.by.dang[q.dang] || {};
    q.diem = Number(String(raw.diem || "").replace(",", ".")) || dDef.diem || 1;
    q.tg = Number(raw.tg) || dDef.tg || 60;
    q.dk = Math.min(5, Math.max(1, Number(raw.dk) || { NB: 1, TH: 2, VD: 3, VDC: 4 }[q.md] || 2));
    if (raw.yc) q.yc = String(raw.yc);
    if (raw.cd) q.cd = String(raw.cd);
    else q._flags.push("cd");
    if (raw.bai) q.bai = String(raw.bai);
    if (raw.tl) q.tl = String(raw.tl);
    if (raw.nl) q.nl = Array.isArray(raw.nl) ? raw.nl : [String(raw.nl)];
    if (ctx.sh && q.cd && !(ctx.sh.cd || []).some((c) => c.id === q.cd)) {
      // AI hay ghi tên chủ đề thay vì mã: tìm theo tên.
      const hit = (ctx.sh.cd || []).find((c) => n.fold(c.ten).includes(n.fold(q.cd)) || n.fold(q.cd).includes(n.fold(c.ten)));
      q.cd = hit ? hit.id : "";
      if (!hit) q._flags.push("cd");
    }
    if (ctx.sh && q.bai && q.cd) {
      const c = ctx.sh.cd.find((x) => x.id === q.cd);
      if (!c || !c.bai.some((b) => b.id === q.bai)) delete q.bai;
    }
    if (!n.okGrade(q.lop)) q._flags.push("lop");
    if (!q.mon) q._flags.push("mon");
    return q;
  };
  // Tư liệu dùng chung do AI trả về → đối tượng tư liệu của hệ thống.
  A.normTl = (t) => {
    if (!t || !t.id) return null;
    const nd = (Array.isArray(t.nd) ? t.nd : [{ t: "p", text: String(t.nd || t.text || "") }]).map((b) => (typeof b === "string" ? { t: "p", text: b } : b)).filter((b) => b && (b.text || b.rows || b.series));
    return { id: String(t.id).replace(/[^\w-]/g, "").slice(0, 20) || "t" + u.uid(4), loai: NH().T.by.tuLieu[t.loai] ? t.loai : "nguon", ten: String(t.ten || "Tư liệu"), nd, nguon: t.nguon ? String(t.nguon) : "" };
  };
  A.aiSource = (tool) => ({ loai: "ai", ten: `AI tạo theo lời nhắc của giáo viên ${NH().ME ? NH().ME.name : ""}${tool ? " – " + tool : ""}`.trim(), tacGia: "AI (giáo viên dán kết quả)", luc: u.isoDay(Date.now()), phep: "noi-bo", pham: ["day-hoc"], xm: "chua", ghiChu: "Nội dung AI tạo mới – cần kiểm duyệt chuyên môn" });

  /* ---------- Khung giao diện: sao chép lời nhắc → dán kết quả ---------- */
  A.panel = (el, { title, prompt, hint, onResult, button = "Đọc kết quả" }) => {
    const id = "ai" + u.uid(5);
    el.innerHTML = `<div class="nh-ai">
      <div class="nh-ai-h"><b>${u.esc(title || "Trợ lí AI")}</b><span class="tiny muted">AI chạy bằng tài khoản AI của thầy cô; Lesson 360° không lưu khoá AI nào trên trình duyệt. Kết quả luôn ở trạng thái <b>AI đề xuất</b> cho tới khi được kiểm duyệt.</span></div>
      <div class="nh-ai-step"><span class="nh-ai-n">1</span><div class="grow"><div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn sm primary" data-copy>Sao chép lời nhắc</button>${TOOLS.map(([nm, url]) => `<a class="btn sm ghost" href="${url}" target="_blank" rel="noopener">Mở ${nm}</a>`).join("")}<button class="btn sm ghost" data-show>Xem lời nhắc</button></div>
        <textarea class="nh-ai-prompt hidden" readonly rows="8"></textarea>${hint ? `<div class="tiny muted" style="margin-top:4px">${hint}</div>` : ""}</div></div>
      <div class="nh-ai-step"><span class="nh-ai-n">2</span><div class="grow"><textarea id="${id}" rows="5" placeholder="Dán toàn bộ câu trả lời của AI vào đây (khối JSON)…"></textarea>
        <div class="row" style="gap:8px;margin-top:6px"><button class="btn sm" data-read>${u.esc(button)}</button><span class="tiny" data-msg></span></div></div></div>
    </div>`;
    const ta = el.querySelector(".nh-ai-prompt");
    const getPrompt = () => (typeof prompt === "function" ? prompt() : prompt);
    el.querySelector("[data-copy]").onclick = async () => {
      const p = getPrompt();
      ta.value = p;
      await u.copy(p);
      u.toast("Đã sao chép lời nhắc – dán vào công cụ AI.", "ok");
    };
    el.querySelector("[data-show]").onclick = () => {
      ta.value = getPrompt();
      ta.classList.toggle("hidden");
    };
    el.querySelector("[data-read]").onclick = async () => {
      const msg = el.querySelector("[data-msg]");
      try {
        const data = A.extractJson(el.querySelector("#" + id).value);
        const r = await onResult(data);
        msg.textContent = r || "Đã đọc kết quả.";
        msg.style.color = "var(--ok)";
      } catch (e) {
        msg.textContent = e.message || String(e);
        msg.style.color = "var(--bad)";
      }
    };
  };

  L360.NHAI = A;
})();
