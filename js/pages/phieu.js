/* Trang Phiếu bài tập, phiếu ôn tập (lớp 6–12): tạo từ ngân hàng câu hỏi, bằng AI từ yêu cầu, từ tài liệu Word/PDF;
   sửa các thành phần (thêm, xoá, di chuyển), phân hoá Cơ bản – Khá – Nâng cao, xem trước, xuất Word/PDF, lưu phiên bản. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const ic = L360.icon;
  const NH = L360.NH;
  const X = () => L360.NHX;
  const app = u.$("#app");
  const LSK = "l360:nh:phieu";
  let teacher = null, me = null, T = null, sh = null;
  const SECT = [
    ["info", "Thông tin học sinh"],
    ["huong-dan", "Hướng dẫn"],
    ["muc-tieu", "Mục tiêu"],
    ["kien-thuc", "Kiến thức trọng tâm"],
    ["cau-hoi", "Hệ thống câu hỏi / bài tập"],
    ["tu-lieu", "Tư liệu"],
    ["bang", "Bảng biểu"],
    ["hinh", "Hình ảnh, sơ đồ, bản đồ"],
    ["van-ban", "Đoạn văn bản"],
    ["khoang-trong", "Không gian trả lời"],
    ["tu-danh-gia", "Phần tự đánh giá"],
    ["nhan-xet", "Nhận xét của giáo viên"]
  ];
  const VNAME = { "co-ban": "Cơ bản", kha: "Khá", "nang-cao": "Nâng cao" };
  const blankWs = (lop = 10, mon = "lich-su") => ({ ten: "", loai: "on-tap", lop, mon, cd: "", chuDe: "", sections: [{ t: "info" }, { t: "huong-dan", ten: "Hướng dẫn", text: "Đọc kĩ yêu cầu từng câu; câu trắc nghiệm khoanh tròn chữ cái đứng trước đáp án đúng." }, { t: "cau-hoi", ten: "I. Câu hỏi, bài tập", items: [] }, { t: "tu-danh-gia" }, { t: "nhan-xet" }] });
  let st = (() => {
    try {
      const v = JSON.parse(localStorage.getItem(LSK) || "null");
      if (v && v.ws) return v;
    } catch (e) {}
    return { ws: blankWs(), vers: null, cur: "", mode: "bank", xo: { landscape: false, teacher: false, studentInfo: true, guide: true, font: "Times New Roman", size: 13, spacing: 1.15, margin: { left: 2, right: 1.5, top: 1.5, bottom: 1.5 } } };
  })();
  const ws = () => (st.vers && st.cur ? st.vers[st.cur] : st.ws);
  const persist = () => {
    try {
      localStorage.setItem(LSK, JSON.stringify(st));
    } catch (e) {
      u.toast("Phiếu lớn (nhiều ảnh) – không lưu tạm được trên trình duyệt; hãy bấm Lưu phiếu.", "warn", 4000);
    }
  };

  async function init() {
    teacher = await L360.Auth.requireTeacher(app, { title: "Đăng nhập để tạo phiếu bài tập" });
    T = await NH.tax();
    me = await NH.me(teacher);
    const w = ws();
    if (!NH.okGrade(w.lop)) w.lop = 10;
    const fromBank = NH.takeHandoff("phieu-qs");
    const fromPick = NH.takeHandoff("pick:phieu");
    const refs = fromBank ? fromBank.refs : fromPick;
    if (fromBank) Object.assign(st, { ws: blankWs(fromBank.lop, fromBank.mon), vers: null, cur: "" });
    await loadShard();
    if (refs && refs.length) {
      const res = await NH.resolve(refs);
      const sec = ws().sections.find((s) => s.t === "cau-hoi") || (ws().sections.push({ t: "cau-hoi", ten: "Câu hỏi", items: [] }), ws().sections[ws().sections.length - 1]);
      res.forEach(({ q, sh: s }) => !sec.items.some((it) => it.q.id === q.id) && sec.items.push(itemOf(q, s)));
      u.toast(`Đã đưa ${res.length} câu từ ngân hàng vào phiếu.`, "ok");
    }
    persist();
    render();
  }
  async function loadShard() {
    sh = await NH.loadShard(ws().mon, ws().lop).catch(() => ({ cd: [], tl: {}, q: [] }));
  }
  const strip = (o) => Object.fromEntries(Object.entries(o).filter(([k]) => k[0] !== "_" || k === "_st"));
  const itemOf = (q, s) => ({ q: strip(q), tl: q.tl && s && s.tl[q.tl] ? Object.assign({ _key: NH.shardKey(q.mon, q.lop) + ":" + q.tl }, strip(s.tl[q.tl])) : null });

  /* ---------- Khung ---------- */
  function render() {
    persist();
    const w = ws();
    const subj = NH.subjectsFor(w.lop);
    if (!subj.some((s) => s.id === w.mon)) w.mon = subj[0].id;
    app.innerHTML =
      L360.shell.topbar(`${L360.shell.modeBadge()}${L360.shell.userMenu(teacher)}`, { sub: "Phiếu bài tập", nav: "phieu" }) +
      `<main class="wrap nh" style="max-width:1320px">
        <div class="row" style="justify-content:space-between;align-items:flex-end"><div><h1 style="margin-bottom:2px">Phiếu bài tập, phiếu ôn tập</h1><p class="muted small" style="margin:0">Tạo từ ngân hàng câu hỏi, bằng AI từ yêu cầu, hoặc từ tài liệu Word/PDF · sửa mọi thành phần · phân hoá · xem trước rồi xuất Word/PDF.</p></div>
          <div class="row" style="gap:6px"><button class="btn" id="wOpen">${ic("folder")} Phiếu đã lưu</button><button class="btn ghost" id="wNew">${ic("repeat")} Phiếu mới</button></div></div>
        <div class="card" style="margin-top:12px"><div class="nh-form">
          <label class="w2">Tên phiếu<input id="hTen" value="${u.esc(w.ten)}" placeholder="VD: Phiếu ôn tập Chủ đề 3 – Văn minh cổ đại"></label>
          <label>Loại phiếu<select id="hLoai">${T.loaiPhieu.map((x) => `<option value="${x.id}" ${x.id === w.loai ? "selected" : ""}>${u.esc(x.name)}</option>`).join("")}</select></label>
          <label>Lớp<select id="hLop">${NH.GRADES.map((g) => `<option ${g === w.lop ? "selected" : ""}>${g}</option>`).join("")}</select></label>
          <label class="w2">Môn<select id="hMon">${subj.map((s) => `<option value="${s.id}" ${s.id === w.mon ? "selected" : ""}>${u.esc(NH.subjName(s.id, w.lop))}</option>`).join("")}</select></label>
          <label class="w2">Chủ đề<select id="hCd"><option value="">— tự ghi / nhiều chủ đề —</option>${(sh.cd || []).map((c) => `<option value="${c.id}" ${c.id === w.cd ? "selected" : ""}>${u.esc(c.ten)}</option>`).join("")}</select></label>
        </div>
        ${st.vers ? `<div class="row" style="gap:6px;margin-top:10px"><span class="small"><b>Phiên bản phân hoá:</b></span><div class="seg">${Object.keys(st.vers).map((k) => `<button data-ver="${k}" class="${st.cur === k ? "on" : ""}">${VNAME[k] || k}</button>`).join("")}</div><button class="btn sm ghost" id="vOff">Bỏ phân hoá (giữ phiên bản đang xem)</button></div>` : ""}</div>
        <div class="seg" style="margin:14px 0">${[["bank", "Từ ngân hàng câu hỏi"], ["ai", "Bằng AI từ yêu cầu"], ["doc", "Từ tài liệu Word / PDF"], ["diff", "Phân hoá 3 mức"]].map(([k, t]) => `<button data-mode="${k}" class="${st.mode === k ? "on" : ""}">${t}</button>`).join("")}</div>
        <div id="mode"></div>
        <div class="grid" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px;margin-top:14px" id="split">
          <section class="card"><div class="row" style="justify-content:space-between"><h2 style="margin:0">Các thành phần của phiếu</h2><span class="row" style="gap:6px"><select id="addT">${SECT.map(([k, t]) => `<option value="${k}">${t}</option>`).join("")}</select><button class="btn sm" id="addS">+ Thêm</button></span></div><div id="sects" style="margin-top:10px"></div></section>
          <section class="card"><div class="row" style="justify-content:space-between"><h2 style="margin:0">Xem trước</h2><span class="row" style="gap:6px"><label class="row nowrap small" style="gap:6px"><input type="checkbox" id="pvGv" ${st.xo.teacher ? "checked" : ""}> Bản giáo viên (có đáp án)</label><button class="btn sm" id="pvWord">Xem bản Word</button></span></div><div class="nh-paper" id="pv" style="margin-top:10px;max-height:78vh;overflow:auto"></div></section>
        </div>
        <div class="card" style="margin-top:14px"><h2>Xuất và lưu</h2>
          <div class="nh-form"><label>Định dạng<select id="xF"><option value="docx">Word (.docx)</option><option value="pdf">PDF</option></select></label><label>Khổ giấy<select id="xOr"><option value="0">A4 dọc</option><option value="1" ${st.xo.landscape ? "selected" : ""}>A4 ngang</option></select></label><label>Phông chữ<select id="xFont">${["Times New Roman", "Arial", "Calibri"].map((x) => `<option ${x === st.xo.font ? "selected" : ""}>${x}</option>`).join("")}</select></label><label>Cỡ chữ<select id="xSize">${[11, 12, 13, 14].map((x) => `<option ${x === st.xo.size ? "selected" : ""}>${x}</option>`).join("")}</select></label>
            <label>Giãn dòng<select id="xSp">${[1, 1.15, 1.3, 1.5].map((x) => `<option ${x === st.xo.spacing ? "selected" : ""}>${x}</option>`).join("")}</select></label><label>Lề trái (cm)<input id="xML" type="number" step="0.25" value="${st.xo.margin.left}"></label><label>Lề phải (cm)<input id="xMR" type="number" step="0.25" value="${st.xo.margin.right}"></label><label>Lề trên/dưới (cm)<input id="xMT" type="number" step="0.25" value="${st.xo.margin.top}"></label></div>
          <div class="row" style="gap:14px;margin-top:8px;flex-wrap:wrap"><label class="row nowrap small" style="gap:6px"><input type="checkbox" id="xSi" ${st.xo.studentInfo ? "checked" : ""}> Phần thông tin học sinh</label><label class="row nowrap small" style="gap:6px"><input type="checkbox" id="xGd" ${st.xo.guide ? "checked" : ""}> Phần hướng dẫn</label><label class="row nowrap small" style="gap:6px"><input type="checkbox" id="xBoth"> Tải cả bản học sinh và bản giáo viên${st.vers ? " của cả 3 phiên bản" : ""}</label></div>
          <div class="row" style="gap:6px;margin-top:10px"><button class="btn primary" id="xGo">${ic("download")} Tải phiếu</button><button class="btn" id="wSave">${ic("save")} Lưu phiếu</button><span class="small" id="xMsg"></span></div></div>
      </main>` +
      L360.shell.footer();
    L360.shell.bindUserMenu(teacher);
    bindHead();
    drawMode();
    drawSects();
    drawPreview();
  }
  function bindHead() {
    const $ = (s) => u.$(s);
    const w = ws();
    $("#hTen").onchange = (e) => ((w.ten = e.target.value), persist(), drawPreview());
    $("#hLoai").onchange = (e) => ((w.loai = e.target.value), persist(), drawPreview());
    $("#hLop").onchange = async (e) => ((w.lop = Number(e.target.value)), (w.cd = ""), await loadShard(), render());
    $("#hMon").onchange = async (e) => ((w.mon = e.target.value), (w.cd = ""), await loadShard(), render());
    $("#hCd").onchange = (e) => ((w.cd = e.target.value), (w.chuDe = w.cd ? NH.topicName(sh, w.cd) : ""), persist(), drawPreview());
    u.$$("[data-mode]").forEach((b) => (b.onclick = () => ((st.mode = b.dataset.mode), render())));
    u.$$("[data-ver]").forEach((b) => (b.onclick = () => ((st.cur = b.dataset.ver), render())));
    if ($("#vOff")) $("#vOff").onclick = () => ((st.ws = ws()), (st.vers = null), (st.cur = ""), render());
    $("#addS").onclick = () => {
      const t = $("#addT").value;
      const s = { t, ten: (SECT.find((x) => x[0] === t) || [])[1] };
      if (t === "cau-hoi") s.items = [];
      if (t === "bang") s.rows = [["Nội dung", "Ghi chép"], ["", ""], ["", ""]];
      if (t === "khoang-trong") s.lines = 6;
      w.sections.push(s);
      persist();
      drawSects();
      drawPreview();
    };
    $("#pvGv").onchange = (e) => ((st.xo.teacher = e.target.checked), persist(), drawPreview());
    $("#pvWord").onclick = async () => {
      const m = u.modal(`<h2>Xem trước bản Word</h2><div id="wp" style="background:#eef1f5;padding:10px;border-radius:10px;max-height:78vh;overflow:auto"><p class="muted">Đang dựng tệp…</p></div>`, { wide: true });
      try {
        const blob = await X().worksheetDocx(Object.assign({}, ws(), { phienBan: st.cur ? "Phiên bản " + VNAME[st.cur] : "" }), xopts());
        await X().previewDocx(blob, u.$("#wp", m.el));
      } catch (e) {
        u.$("#wp", m.el).innerHTML = `<p style="color:var(--bad)">${u.esc(e.message || e)}</p>`;
      }
    };
    const readX = () => Object.assign(st.xo, { landscape: $("#xOr").value === "1", font: $("#xFont").value, size: Number($("#xSize").value), spacing: Number($("#xSp").value), margin: { left: Number($("#xML").value) || 2, right: Number($("#xMR").value) || 1.5, top: Number($("#xMT").value) || 1.5, bottom: Number($("#xMT").value) || 1.5 }, studentInfo: $("#xSi").checked, guide: $("#xGd").checked });
    ["#xOr", "#xFont", "#xSize", "#xSp", "#xML", "#xMR", "#xMT", "#xSi", "#xGd"].forEach((s) => ($(s).onchange = () => (readX(), persist(), drawPreview())));
    $("#xGo").onclick = exportWs;
    $("#wSave").onclick = saveWs;
    $("#wNew").onclick = async () => {
      if (!(await u.confirm("Tạo phiếu mới? Phiếu đang soạn chưa lưu sẽ bị xoá khỏi trang này.", "Phiếu mới"))) return;
      st.ws = blankWs(w.lop, w.mon);
      st.vers = null;
      st.cur = "";
      render();
    };
    $("#wOpen").onclick = openSaved;
  }
  const xopts = (teacherOverride) => Object.assign({}, st.xo, { teacher: teacherOverride != null ? teacherOverride : st.xo.teacher });

  /* ---------- Các cách tạo ---------- */
  function drawMode() {
    const el = u.$("#mode");
    const w = ws();
    if (st.mode === "bank") {
      el.innerHTML = `<div class="card"><div class="row" style="justify-content:space-between"><h2 style="margin:0">Lấy câu hỏi từ ngân hàng</h2><a class="btn sm" href="nganhang.html?pick=phieu&lop=${w.lop}&mon=${w.mon}${w.cd ? "&cd=" + w.cd : ""}${dt()}">Mở ngân hàng để chọn câu…</a></div>
        <div class="row" style="gap:6px;margin-top:10px;flex-wrap:wrap"><span class="small">Lấy nhanh</span><input id="bN" type="number" min="1" max="40" value="10" style="width:70px"><span class="small">câu của chủ đề đang chọn, mức độ</span>${T.md.map((m) => `<label class="row nowrap small" style="gap:4px"><input type="checkbox" data-bmd="${m.id}" ${m.id !== "VDC" ? "checked" : ""}> ${m.name}</label>`).join("")}<label class="row nowrap small" style="gap:4px"><input type="checkbox" id="bDraft" checked> gồm cả câu chưa kiểm duyệt</label><button class="btn sm primary" id="bGo">Thêm vào phiếu</button></div>
        <p class="tiny muted">Câu được đưa vào phần “Hệ thống câu hỏi” đầu tiên; câu chưa kiểm duyệt vẫn ghi rõ trạng thái trong bản giáo viên.</p></div>`;
      u.$("#bGo").onclick = () => {
        const mds = u.$$("[data-bmd]:checked").map((x) => x.dataset.bmd);
        const draft = u.$("#bDraft").checked;
        const sec = firstQ();
        const have = new Set(sec.items.map((it) => it.q.id));
        const pool = sh.q.filter((q) => (!w.cd || q.cd === w.cd) && mds.includes(q.md) && !have.has(q.id) && (q._st === "duyet" || (draft && !["tuchoi", "ngung"].includes(q._st))));
        const n = Number(u.$("#bN").value) || 10;
        const pick = u.shuffle(pool, Date.now()).slice(0, n).sort((a, b) => "NB TH VD VDC".indexOf(a.md) - "NB TH VD VDC".indexOf(b.md));
        pick.forEach((q) => sec.items.push(itemOf(q, sh)));
        u.toast(pick.length ? `Đã thêm ${pick.length} câu.` : "Không còn câu phù hợp trong ngân hàng.", pick.length ? "ok" : "warn");
        persist();
        drawSects();
        drawPreview();
      };
    } else if (st.mode === "ai" || st.mode === "doc") {
      el.innerHTML = `<div class="card"><h2>${st.mode === "ai" ? "Tạo phiếu bằng AI từ yêu cầu" : "Tạo phiếu từ tài liệu Word / PDF"}</h2>
        ${st.mode === "doc" ? `<div class="row" style="gap:8px"><label class="btn">${ic("upload")} Chọn tài liệu (.docx, .pdf, .txt)<input type="file" id="dF" hidden accept=".docx,.pdf,.txt"></label><span class="small" id="dInfo">Hệ thống đọc chữ trong tài liệu ngay trên máy (tối đa khoảng 12.000 kí tự đưa vào lời nhắc).</span></div>` : ""}
        <label class="small" style="display:block;margin-top:8px"><b>Yêu cầu</b><textarea id="aReq" rows="3" style="width:100%" placeholder="VD: Tạo phiếu ôn tập Lịch sử 10, chủ đề văn minh cổ đại, 10 câu nhiều dạng, phân hoá từ nhận biết đến vận dụng, có một phần khai thác tư liệu.">${st.mode === "ai" ? `Tạo ${NH.name("loaiPhieu", w.loai).toLowerCase()} môn ${NH.subjName(w.mon, w.lop)} lớp ${w.lop}${w.cd ? ", " + NH.topicName(sh, w.cd) : ""}, gồm 10 câu hỏi với nhiều dạng khác nhau, phân hoá từ nhận biết đến vận dụng, có một phần khai thác tư liệu.` : `Từ tài liệu, đề xuất kiến thức trọng tâm, câu hỏi ôn tập, bài tập vận dụng, câu tự luận và trắc nghiệm cho ${NH.subjName(w.mon, w.lop)} lớp ${w.lop}.`}</textarea></label>
        <label class="row nowrap small" style="gap:6px;margin-top:6px"><input type="checkbox" id="aLv"> Soạn luôn 3 phiên bản phân hoá (Cơ bản – Khá – Nâng cao)</label>
        <div id="aBox" style="margin-top:8px"></div></div>`;
      let docText = "";
      if (st.mode === "doc")
        u.$("#dF").onchange = async (e) => {
          const f = e.target.files[0];
          if (!f) return;
          u.$("#dInfo").textContent = "Đang đọc " + f.name + "…";
          try {
            docText = await readDocText(f);
            u.$("#dInfo").textContent = `Đã đọc ${f.name}: ${docText.length.toLocaleString("vi")} kí tự${docText.length > 12000 ? " (lấy 12.000 kí tự đầu)" : ""}.`;
            docText = docText.slice(0, 12000);
          } catch (err) {
            u.$("#dInfo").textContent = err.message || String(err);
          }
        };
      L360.NHAI.panel(u.$("#aBox"), {
        title: "Lời nhắc cho công cụ AI",
        hint: "Nội dung AI tạo được đưa vào phiếu để thầy cô chỉnh sửa toàn bộ trước khi xuất; câu hỏi mang trạng thái “AI đề xuất”.",
        prompt: () => {
          if (st.mode === "doc" && !docText) throw new Error("Chọn tài liệu trước.");
          return L360.NHAI.promptWorksheet({ mon: w.mon, lop: w.lop, sh, loai: w.loai, request: u.$("#aReq").value, docText: st.mode === "doc" ? docText : "", levels: u.$("#aLv").checked });
        },
        onResult: async (data) => applyAi(data)
      });
    } else if (st.mode === "diff") {
      el.innerHTML = `<div class="card"><h2>Phân hoá: 3 phiên bản Cơ bản – Khá – Nâng cao</h2>
        <p class="small muted">Cùng chủ đề, cùng số câu; thay đổi độ khó, yêu cầu tư duy, mức vận dụng – vẫn bám yêu cầu cần đạt. Cơ bản: nhận biết, thông hiểu (độ khó 1–2); Khá: thông hiểu, vận dụng (2–3); Nâng cao: vận dụng, vận dụng cao (3–5).</p>
        <div class="row" style="gap:6px"><span class="small">Số câu mỗi phiên bản</span><input id="fN" type="number" min="3" max="30" value="8" style="width:70px"><label class="row nowrap small" style="gap:4px"><input type="checkbox" id="fDraft" checked> gồm cả câu chưa kiểm duyệt</label><button class="btn primary sm" id="fGo">Tạo 3 phiên bản từ ngân hàng</button><span class="small muted">hoặc dùng mục “Bằng AI từ yêu cầu” và đánh dấu “Soạn luôn 3 phiên bản”.</span></div><p class="small" id="fMsg"></p></div>`;
      u.$("#fGo").onclick = () => {
        const n = Number(u.$("#fN").value) || 8;
        const draft = u.$("#fDraft").checked;
        const base = ws();
        const ok = (q) => (!base.cd || q.cd === base.cd) && (q._st === "duyet" || (draft && !["tuchoi", "ngung"].includes(q._st)));
        const rule = { "co-ban": (q) => ["NB", "TH"].includes(q.md) && q.dk <= 2, kha: (q) => ["TH", "VD"].includes(q.md) && q.dk >= 2 && q.dk <= 3, "nang-cao": (q) => ["VD", "VDC"].includes(q.md) && q.dk >= 3 };
        const vers = {};
        const lack = [];
        Object.keys(rule).forEach((k) => {
          const pool = u.shuffle(sh.q.filter((q) => ok(q) && rule[k](q)), Date.now() + k);
          const w2 = JSON.parse(JSON.stringify(base));
          const sec = w2.sections.find((s) => s.t === "cau-hoi") || (w2.sections.push({ t: "cau-hoi", ten: "Câu hỏi", items: [] }), w2.sections[w2.sections.length - 1]);
          sec.items = pool.slice(0, n).map((q) => itemOf(q, sh));
          if (sec.items.length < n) lack.push(`${VNAME[k]}: ${sec.items.length}/${n}`);
          w2.ten = (base.ten || NH.name("loaiPhieu", base.loai)) ;
          w2.phienBan = "Phiên bản " + VNAME[k];
          vers[k] = w2;
        });
        st.vers = vers;
        st.cur = "co-ban";
        persist();
        render();
        if (lack.length) u.toast("Ngân hàng chưa đủ câu cho: " + lack.join("; ") + " – có thể nhờ AI soạn thêm.", "warn", 6000);
      };
    }
  }
  const dt = () => (/che-do=dien-tap/.test(location.search) ? "&che-do=dien-tap" : "");
  const firstQ = () => {
    const w = ws();
    let s = w.sections.find((x) => x.t === "cau-hoi");
    if (!s) w.sections.push((s = { t: "cau-hoi", ten: "Câu hỏi", items: [] }));
    return s;
  };
  // Đọc chữ của tài liệu (Word: document.xml; PDF: lớp chữ, ảnh quét thì đọc bằng nhận dạng chữ; TXT).
  async function readDocText(f) {
    if (f.size > 20 * 1024 * 1024) throw new Error("Tài liệu lớn hơn 20 MB.");
    const ext = f.name.split(".").pop().toLowerCase();
    if (ext === "txt") return (await f.text()).trim();
    if (ext === "docx") {
      await u.loadScript("js/vendor/jszip.min.js");
      const zip = await window.JSZip.loadAsync(await f.arrayBuffer());
      const xml = await zip.file("word/document.xml").async("string");
      return xml.replace(/<w:p[ >][\s\S]*?<\/w:p>/g, (p) => p.replace(/<w:tab\/>/g, " ").replace(/<[^>]+>/g, "") + "\n").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/\n{3,}/g, "\n\n").trim();
    }
    if (ext === "pdf") {
      await u.loadScript("js/core/anhword.js");
      const pages = await L360.AnhWord.pagesOf(f, (i, n) => (u.$("#dInfo").textContent = `Đang mở trang ${i}/${n}…`));
      const out = [];
      for (let i = 0; i < pages.length && out.join("\n").length < 14000; i++) {
        if (pages[i].raw) out.push(pages[i].raw.words.map((w) => w.t).join(" "));
        else {
          u.$("#dInfo").textContent = `Đang nhận dạng chữ trang ${i + 1}/${pages.length} (ảnh quét)…`;
          const r = await L360.AnhWord._.ocrPage(pages[i].canvas);
          out.push((r.tlines || [r.words]).map((ws) => ws.map((w) => w.t).join(" ")).join("\n"));
        }
      }
      return out.join("\n").trim();
    }
    throw new Error("Chỉ nhận .docx, .pdf, .txt");
  }
  async function applyAi(data) {
    const w = ws();
    const tls = {};
    (data.tl || []).map(L360.NHAI.normTl).filter(Boolean).forEach((t) => (tls[t.id] = t));
    const toItems = (arr) =>
      (arr || []).map((raw, i) => {
        const q = L360.NHAI.normQ(raw, { mon: w.mon, lop: w.lop, sh });
        delete q._flags;
        q.id = `ai_${Date.now().toString(36)}_${i}_${u.uid(3).toLowerCase()}`;
        q.st = "ai";
        q._st = "ai";
        q.nguon = L360.NHAI.aiSource();
        const t = q.tl && tls[q.tl];
        return { q, tl: t ? Object.assign({ _key: "ai:" + t.id }, t) : null };
      });
    const build = (items) => {
      const w2 = JSON.parse(JSON.stringify(w));
      if (data.ten) w2.ten = String(data.ten);
      const secs = [{ t: "info" }];
      if (data.huongDan) secs.push({ t: "huong-dan", ten: "Hướng dẫn", text: String(data.huongDan) });
      if (data.mucTieu) secs.push({ t: "muc-tieu", ten: "Mục tiêu", text: String(data.mucTieu) });
      if (data.kienThuc) secs.push({ t: "kien-thuc", ten: "Kiến thức trọng tâm", text: String(data.kienThuc) });
      secs.push({ t: "cau-hoi", ten: "Câu hỏi, bài tập", items });
      secs.push({ t: "tu-danh-gia" }, { t: "nhan-xet" });
      w2.sections = secs;
      return w2;
    };
    if (data.versions) {
      const vers = {};
      Object.keys(VNAME).forEach((k) => {
        const v = data.versions[k] || data.versions[VNAME[k]];
        if (v) vers[k] = Object.assign(build(toItems(v.items)), { phienBan: "Phiên bản " + VNAME[k] });
      });
      if (!Object.keys(vers).length) throw new Error("Không thấy 3 phiên bản trong kết quả.");
      st.vers = vers;
      st.cur = Object.keys(vers)[0];
    } else {
      const items = toItems(data.items);
      if (!items.length) throw new Error("Không có câu hỏi nào trong kết quả.");
      const nw = build(items);
      if (st.vers && st.cur) st.vers[st.cur] = nw;
      else st.ws = nw;
    }
    persist();
    setTimeout(render, 30);
    return "Đã đưa nội dung vào phiếu – kiểm tra và chỉnh sửa trước khi xuất.";
  }

  /* ---------- Các thành phần ---------- */
  function drawSects() {
    const w = ws();
    const el = u.$("#sects");
    el.innerHTML = w.sections
      .map((s, i) => {
        const name = (SECT.find((x) => x[0] === s.t) || [, s.t])[1];
        let inner = "";
        if (["huong-dan", "muc-tieu", "kien-thuc", "van-ban"].includes(s.t)) inner = `<textarea data-txt="${i}" rows="3" style="width:100%">${u.esc(s.text || "")}</textarea>`;
        else if (s.t === "cau-hoi")
          inner = `${(s.items || []).map((it, j) => `<div class="row nowrap" style="gap:6px;align-items:flex-start;border-top:1px solid var(--line);padding-top:5px;margin-top:5px"><b class="small">${j + 1}.</b><div class="grow small">${NH.fmt(NH.plain(it.q.de).slice(0, 180))}<div class="row" style="gap:4px;margin-top:2px"><span class="tiny muted">${u.esc(NH.name("dang", it.q.dang))} · ${u.esc(NH.name("md", it.q.md))}</span>${it.q._st && it.q._st !== "duyet" ? NH.stBadge(it.q._st) : ""}</div></div><button class="btn sm ghost" data-qup="${i}|${j}" title="Lên">↑</button><button class="btn sm ghost" data-qdn="${i}|${j}" title="Xuống">↓</button><button class="btn sm ghost" data-qed="${i}|${j}">Sửa</button><button class="btn sm ghost" data-qrm="${i}|${j}">✕</button></div>`).join("") || `<p class="tiny muted">Chưa có câu hỏi – lấy từ ngân hàng hoặc nhờ AI.</p>`}
            <div class="row" style="gap:6px;margin-top:6px"><button class="btn sm ghost" data-qnew="${i}">+ Soạn câu mới</button><button class="btn sm ghost" data-qbank="${i}">+ Chọn từ ngân hàng</button></div>`;
        else if (s.t === "bang") inner = `<textarea data-tbl="${i}" rows="4" style="width:100%;font-family:monospace">${u.esc((s.rows || []).map((r) => "| " + r.join(" | ") + " |").join("\n"))}</textarea><div class="tiny muted">Mỗi dòng một hàng, các ô cách nhau dấu |; hàng đầu là tiêu đề.</div>`;
        else if (s.t === "khoang-trong") inner = `<label class="small">Số dòng trả lời <input data-lines="${i}" type="number" min="1" max="40" value="${s.lines || 5}" style="width:70px"></label>`;
        else if (s.t === "tu-lieu") inner = `<select data-tlsel="${i}" style="width:100%"><option value="">— chọn tư liệu của môn – lớp —</option>${Object.values(sh.tl || {}).map((t) => `<option value="${u.esc(t.id)}" ${s.tl && s.tl.id === t.id ? "selected" : ""}>${u.esc(t.ten)}</option>`).join("")}</select><div class="tiny muted">Hoặc mở trang Học liệu → “Đưa vào phiếu”.</div>`;
        else if (s.t === "hinh") inner = `${s.src ? `<img src="${u.esc(s.src)}" style="max-width:100%;max-height:160px;border-radius:8px">` : ""}<input type="file" data-img="${i}" accept="image/*">`;
        else if (s.t === "tu-danh-gia") inner = `<textarea data-crit="${i}" rows="3" style="width:100%" placeholder="Mỗi dòng một tiêu chí tự đánh giá (để trống dùng tiêu chí mặc định)">${u.esc((s.items || []).join("\n"))}</textarea>`;
        else inner = `<p class="tiny muted">${s.t === "info" ? "Họ và tên, lớp, nhóm (bật/tắt khi xuất)." : "Dòng kẻ để giáo viên ghi nhận xét."}</p>`;
        return `<div class="nh-sect"><div class="h"><b>${u.esc(name)}</b>${["info", "tu-danh-gia", "nhan-xet"].includes(s.t) ? "" : `<input data-ten="${i}" value="${u.esc(s.ten || "")}" placeholder="Tiêu đề phần" style="flex:1 1 160px">`}<button class="btn sm ghost" data-up="${i}">↑</button><button class="btn sm ghost" data-dn="${i}">↓</button><button class="btn sm ghost" data-rm="${i}">✕</button></div>${inner}</div>`;
      })
      .join("");
    const S = () => ws().sections;
    const upd = () => (persist(), drawPreview());
    u.$$("[data-ten]", el).forEach((x) => (x.onchange = () => ((S()[+x.dataset.ten].ten = x.value), upd())));
    u.$$("[data-txt]", el).forEach((x) => (x.onchange = () => ((S()[+x.dataset.txt].text = x.value), upd())));
    u.$$("[data-tbl]", el).forEach((x) => (x.onchange = () => ((S()[+x.dataset.tbl].rows = x.value.split("\n").filter((l) => l.trim()).map((l) => l.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim()))), upd())));
    u.$$("[data-lines]", el).forEach((x) => (x.onchange = () => ((S()[+x.dataset.lines].lines = Number(x.value) || 5), upd())));
    u.$$("[data-crit]", el).forEach((x) => (x.onchange = () => ((S()[+x.dataset.crit].items = x.value.split("\n").map((l) => l.trim()).filter(Boolean)), upd())));
    u.$$("[data-tlsel]", el).forEach((x) => (x.onchange = () => {
      const t = sh.tl[x.value];
      S()[+x.dataset.tlsel].tl = t ? Object.assign({ _key: "ws:" + t.id }, strip(t)) : null;
      upd();
    }));
    u.$$("[data-img]", el).forEach((x) => (x.onchange = async () => {
      try {
        S()[+x.dataset.img].src = await L360.NHEdit.shrinkImage(x.files[0], 1000);
        persist();
        drawSects();
        drawPreview();
      } catch (e) {
        u.toast(e.message, "bad");
      }
    }));
    const move = (arr, i, d) => {
      const j = i + d;
      if (j < 0 || j >= arr.length) return;
      [arr[i], arr[j]] = [arr[j], arr[i]];
    };
    u.$$("[data-up]", el).forEach((b) => (b.onclick = () => (move(S(), +b.dataset.up, -1), persist(), drawSects(), drawPreview())));
    u.$$("[data-dn]", el).forEach((b) => (b.onclick = () => (move(S(), +b.dataset.dn, 1), persist(), drawSects(), drawPreview())));
    u.$$("[data-rm]", el).forEach((b) => (b.onclick = () => (S().splice(+b.dataset.rm, 1), persist(), drawSects(), drawPreview())));
    const qref = (v) => v.split("|").map(Number);
    u.$$("[data-qup]", el).forEach((b) => (b.onclick = () => {
      const [i, j] = qref(b.dataset.qup);
      move(S()[i].items, j, -1);
      persist();
      drawSects();
      drawPreview();
    }));
    u.$$("[data-qdn]", el).forEach((b) => (b.onclick = () => {
      const [i, j] = qref(b.dataset.qdn);
      move(S()[i].items, j, 1);
      persist();
      drawSects();
      drawPreview();
    }));
    u.$$("[data-qrm]", el).forEach((b) => (b.onclick = () => {
      const [i, j] = qref(b.dataset.qrm);
      S()[i].items.splice(j, 1);
      persist();
      drawSects();
      drawPreview();
    }));
    u.$$("[data-qed]", el).forEach((b) => (b.onclick = () => {
      const [i, j] = qref(b.dataset.qed);
      const it = S()[i].items[j];
      L360.NHEdit.open(Object.assign({}, it.q, it.tl ? { _tl: { [it.q.tl || it.tl.id]: it.tl } } : {}), {
        noSave: { allowInvalid: true },
        title: "Sửa câu trong phiếu (không đổi câu gốc trong ngân hàng)",
        onSaved: (nq) => {
          const t = nq._tlObj;
          delete nq._tlObj;
          S()[i].items[j] = { q: strip(Object.assign({}, nq, { _st: it.q._st })), tl: t ? Object.assign({ _key: "ws:" + t.id }, t) : null };
          persist();
          drawSects();
          drawPreview();
        }
      });
    }));
    u.$$("[data-qnew]", el).forEach((b) => (b.onclick = () => {
      const w = ws();
      L360.NHEdit.open({ lop: w.lop, mon: w.mon, cd: w.cd }, {
        noSave: {},
        title: "Soạn câu mới cho phiếu",
        onSaved: async (nq) => {
          const t = nq._tlObj;
          delete nq._tlObj;
          nq.id = "ws_" + u.uid(8).toLowerCase();
          if (await u.confirm("Lưu câu này vào kho của tôi để dùng lại?", "Lưu vào kho")) {
            try {
              const saved = await NH.saveQ(Object.assign({}, nq, { id: "", _scope: "", _tl: t ? { [t.id]: t } : undefined }), "mine");
              nq.id = saved.id;
            } catch (e) {
              u.toast(e.message, "warn");
            }
          }
          S()[+b.dataset.qnew].items.push({ q: strip(nq), tl: t ? Object.assign({ _key: "ws:" + t.id }, t) : null });
          persist();
          drawSects();
          drawPreview();
        }
      });
    }));
    u.$$("[data-qbank]", el).forEach((b) => (b.onclick = () => bankPicker(+b.dataset.qbank)));
  }
  function bankPicker(si) {
    const w = ws();
    const sec = w.sections[si];
    const have = new Set(sec.items.map((it) => it.q.id));
    let text = "", cd = w.cd;
    const m = u.modal(`<h2>Chọn câu từ ngân hàng – ${u.esc(NH.subjName(w.mon, w.lop))} ${w.lop}</h2><div class="row" style="gap:6px"><input type="search" id="kT" placeholder="Tìm…" style="flex:1"><select id="kC"><option value="">Mọi chủ đề</option>${(sh.cd || []).map((c) => `<option value="${c.id}" ${c.id === cd ? "selected" : ""}>${u.esc(c.ten)}</option>`).join("")}</select></div><div class="nh-list" id="kL" style="margin-top:10px"></div>`, { wide: true });
    const draw = () => {
      const list = NH.filter(sh.q, { text, cd: cd ? [cd] : [] }).slice(0, 80);
      u.$("#kL", m.el).innerHTML = list.map((q) => `<div class="nh-pick"><div class="h"><span class="row" style="gap:4px">${NH.stBadge(q._st)}<span class="tiny muted">${u.esc(NH.name("dang", q.dang))} · ${u.esc(NH.name("md", q.md))}</span></span><button class="btn sm ${have.has(q.id) ? "" : "primary"}" data-add="${u.esc(q.id)}" ${have.has(q.id) ? "disabled" : ""}>${have.has(q.id) ? "Đã có" : "Thêm"}</button></div>${NH.qHtml(q, { sh })}</div>`).join("") || `<div class="nh-empty">Không có câu phù hợp.</div>`;
      u.$$("[data-add]", m.el).forEach((bt) => (bt.onclick = () => {
        const q = sh.q.find((x) => x.id === bt.dataset.add);
        sec.items.push(itemOf(q, sh));
        have.add(q.id);
        persist();
        drawSects();
        drawPreview();
        draw();
      }));
    };
    u.$("#kT", m.el).oninput = u.debounce((e) => ((text = e.target.value), draw()), 200);
    u.$("#kC", m.el).onchange = (e) => ((cd = e.target.value), draw());
    draw();
  }

  /* ---------- Xem trước ---------- */
  function drawPreview() {
    const w = ws();
    const o = st.xo;
    const teacherV = o.teacher;
    let n = 0;
    const tlDone = new Set();
    const lines = (k) => Array.from({ length: k }, () => `<div style="border-bottom:1px dotted #999;height:24px"></div>`).join("");
    const html = `<div style="text-align:center"><b style="font-size:1.15em">${u.esc((w.ten || NH.name("loaiPhieu", w.loai)).toUpperCase())}</b><br><i>Môn: ${u.esc(NH.subjName(w.mon, w.lop))} – Lớp ${w.lop}${w.chuDe ? " – " + u.esc(w.chuDe) : ""}${w.phienBan ? " – " + u.esc(w.phienBan) : ""}</i></div>` +
      (w.sections || [])
        .map((s) => {
          const head = (t) => (t ? `<p style="margin:10px 0 4px"><b>${u.esc(t)}</b></p>` : "");
          if (s.t === "info") return o.studentInfo ? `<p>Họ và tên: ……………………………………… Lớp: ………… Nhóm: ………</p>` : "";
          if (s.t === "huong-dan") return o.guide ? head(s.ten || "Hướng dẫn") + `<p><i>${NH.fmt(s.text || "")}</i></p>` : "";
          if (["muc-tieu", "kien-thuc", "van-ban"].includes(s.t)) return head(s.ten) + `<p>${NH.fmt(s.text || "")}</p>`;
          if (s.t === "cau-hoi")
            return head(s.ten) + (s.items || []).map((it) => {
              n++;
              const showTl = it.tl && !tlDone.has(it.tl._key);
              if (showTl) tlDone.add(it.tl._key);
              return `<div style="margin-bottom:10px">${NH.qHtml(it.q, { ans: teacherV, sol: teacherV, num: n, tl: showTl ? it.tl : null })}${!teacherV && (it.q.dang === "essay" || it.q.dang === "short") ? lines(it.q.dang === "short" ? 1 : Math.max(3, Math.round((it.q.diem || 1) * 3))) : ""}</div>`;
            }).join("");
          if (s.t === "bang") return head(s.ten) + NH.tableHtml(s.rows || []);
          if (s.t === "tu-lieu") return s.tl ? NH.tlHtml(s.tl) : "";
          if (s.t === "hinh") return head(s.ten) + (s.src ? `<img src="${u.esc(s.src)}" style="max-width:100%">` : "");
          if (s.t === "khoang-trong") return head(s.ten) + lines(s.lines || 5);
          if (s.t === "tu-danh-gia") return head(s.ten || "Tự đánh giá") + NH.tableHtml([["Tiêu chí", "Tốt", "Đạt", "Cần cố gắng"]].concat((s.items && s.items.length ? s.items : ["Em hiểu kiến thức trọng tâm của bài", "Em làm được các bài tập vận dụng", "Em hợp tác tốt khi làm việc nhóm"]).map((c) => [c, "", "", ""])));
          if (s.t === "nhan-xet") return head(s.ten || "Nhận xét của giáo viên") + lines(3);
          return "";
        })
        .join("");
    const el = u.$("#pv");
    if (el) {
      el.innerHTML = html;
      el.style.fontFamily = `"${o.font}", serif`;
      el.style.fontSize = o.size + 2.5 + "px";
      el.style.lineHeight = o.spacing * 1.3;
    }
  }

  /* ---------- Xuất, lưu, mở ---------- */
  async function exportWs() {
    const msg = u.$("#xMsg"), btn = u.$("#xGo");
    btn.disabled = true;
    try {
      const pdf = u.$("#xF").value === "pdf";
      const both = u.$("#xBoth").checked;
      const list = st.vers && both ? Object.entries(st.vers) : [[st.cur, ws()]];
      const files = [];
      for (const [k, w] of list) {
        for (const gv of both ? [false, true] : [st.xo.teacher]) {
          msg.textContent = `Đang tạo ${k ? VNAME[k] + " – " : ""}${gv ? "bản giáo viên" : "bản học sinh"}…`;
          let b = await X().worksheetDocx(Object.assign({}, w, { phienBan: k ? "Phiên bản " + VNAME[k] : w.phienBan }), xopts(gv));
          const name = `${u.slug(w.ten || NH.name("loaiPhieu", w.loai))}${k ? "_" + k : ""}${gv ? "_GV" : "_HS"}`;
          if (pdf) b = await X().toPdf(b, name);
          files.push([`${name}.${pdf ? "pdf" : "docx"}`, b]);
        }
      }
      if (files.length === 1) u.downloadBlob(files[0][0], files[0][1]);
      else {
        await u.loadScript("js/vendor/jszip.min.js");
        const z = new window.JSZip();
        files.forEach(([n, b]) => z.file(n, b));
        u.downloadBlob(`Phieu_${u.slug(ws().ten || "bai-tap")}.zip`, await z.generateAsync({ type: "blob" }));
      }
      msg.textContent = `Đã tạo ${files.length} tệp.`;
      NH.log("ws.export", ws().ten || "", `${files.length} tệp`);
    } catch (e) {
      console.warn(e);
      msg.textContent = "Chưa tạo được: " + (e.message || e);
    }
    btn.disabled = false;
  }
  async function saveWs() {
    const scopes = NH.writableScopes();
    const m = u.modal(`<h2>Lưu phiếu</h2><label class="small"><b>Lưu vào</b><select id="sSc" style="width:100%">${scopes.map((s) => `<option value="${s.id}" ${st._scope === s.id ? "selected" : ""}>${u.esc(s.name)}</option>`).join("")}</select></label><p class="tiny muted">Mỗi lần lưu tạo một phiên bản mới (lưu lại 10 phiên bản gần nhất).</p><div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" data-close>Huỷ</button><button class="btn primary" id="sOk">Lưu</button></div>`);
    u.$("#sOk", m.el).onclick = async () => {
      const scope = u.$("#sSc", m.el).value;
      const w = ws();
      try {
        const prevHist = st._hist || [];
        const snapshot = { at: Date.now(), by: me.name, ws: st.vers ? null : st.ws, vers: st.vers };
        const doc = { id: st._scope === scope ? st._id : "", _scope: st._scope, ten: w.ten || NH.name("loaiPhieu", w.loai), loai: w.loai, lop: w.lop, mon: w.mon, cd: w.cd, ws: st.vers ? null : st.ws, vers: st.vers, hist: prevHist.concat([{ at: snapshot.at, by: snapshot.by }]).slice(-10), nguon: { loai: "gv", ten: `Phiếu do ${me.name} soạn bằng Lesson 360°`, tacGia: me.name, luc: u.isoDay(Date.now()), phep: "noi-bo", pham: ["day-hoc", "phan-phoi"], xm: "da" } };
        const saved = await NH.saveDoc("ws", doc, scope);
        st._id = saved.id;
        st._scope = scope;
        st._hist = doc.hist;
        persist();
        u.toast("Đã lưu phiếu vào " + NH.scopeName(scope) + ".", "ok");
        m.close();
      } catch (e) {
        u.toast(e.message, "bad", 5000);
      }
    };
  }
  async function openSaved() {
    const docs = await NH.listDocs("ws");
    const m = u.modal(`<h2>Phiếu đã lưu</h2>${docs.length ? `<div class="nh-list">${docs.map((d) => `<div class="nh-pick"><div class="h"><b>${u.esc(d.ten)}</b><span class="tiny muted">${u.esc(NH.subjName(d.mon, d.lop))} ${d.lop} · ${u.esc(NH.name("loaiPhieu", d.loai))} · ${u.esc(NH.scopeName(d._scope))} · ${u.esc(d.byName || "")} · ${u.fmtDate(d.up || d.at)}${d.vers ? " · 3 phiên bản phân hoá" : ""}${(d.hist || []).length > 1 ? ` · ${d.hist.length} lần lưu` : ""}</span></div><div class="row" style="gap:6px"><button class="btn sm primary" data-open="${d.id}">Mở</button>${NH.can("write-scope", d._scope) ? `<button class="btn sm ghost" data-del="${d.id}">Xoá</button>` : ""}</div></div>`).join("")}</div>` : `<p class="muted">Chưa có phiếu nào được lưu.</p>`}`, { wide: true });
    u.$$("[data-open]", m.el).forEach((b) => (b.onclick = async () => {
      const d = docs.find((x) => x.id === b.dataset.open);
      Object.assign(st, { ws: d.ws || Object.values(d.vers || {})[0], vers: d.vers || null, cur: d.vers ? Object.keys(d.vers)[0] : "", _id: d.id, _scope: d._scope, _hist: d.hist || [] });
      await loadShard();
      m.close();
      render();
    }));
    u.$$("[data-del]", m.el).forEach((b) => (b.onclick = async () => {
      if (!(await u.confirm("Xoá phiếu này?"))) return;
      await NH.removeDoc("ws", docs.find((x) => x.id === b.dataset.del));
      m.close();
      openSaved();
    }));
  }

  init().catch((e) => {
    console.error(e);
    app.innerHTML = `<main class="wrap"><div class="card"><h2>Chưa mở được trang Phiếu bài tập</h2><p>${u.esc(e.message || e)}</p></div></main>`;
  });
})();
