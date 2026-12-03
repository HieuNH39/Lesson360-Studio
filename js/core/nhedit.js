/* Biểu mẫu soạn / sửa câu hỏi (dùng ở Ngân hàng câu hỏi, Quản trị dữ liệu, Tạo đề, Phiếu bài tập). */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const NH = () => L360.NH;
  const E = {};
  const LET = "ABCDEFGH";
  const opt = (arr, cur, label = (x) => x.name) => arr.map((x) => `<option value="${u.esc(x.id)}" ${String(x.id) === String(cur) ? "selected" : ""}>${u.esc(label(x))}</option>`).join("");

  // Nội dung tư liệu nhập tay: dòng “| a | b |” là hàng bảng, còn lại là đoạn văn.
  E.parseTlText = (txt) => {
    const out = [];
    let rows = [], para = [];
    const flush = () => {
      if (rows.length) out.push({ t: "table", rows }), (rows = []);
      if (para.length) out.push({ t: "p", text: para.join("\n") }), (para = []);
    };
    String(txt || "")
      .split("\n")
      .forEach((ln) => {
        if (/^\s*\|/.test(ln)) {
          if (para.length) flush();
          rows.push(ln.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim()));
        } else if (!ln.trim()) flush();
        else {
          if (rows.length) flush();
          para.push(ln);
        }
      });
    flush();
    return out;
  };
  E.tlText = (t) => (t && t.nd ? t.nd.map((b) => (b.t === "table" ? b.rows.map((r) => "| " + r.join(" | ") + " |").join("\n") : b.t === "p" ? b.text : "")).join("\n\n") : "");

  // Thu nhỏ ảnh tải lên (≤ 1200 px, JPEG) để lưu cùng câu hỏi.
  E.shrinkImage = (file, max = 1200) =>
    new Promise((res, rej) => {
      if (!/^image\//.test(file.type)) return rej(new Error("Chỉ nhận tệp ảnh."));
      const img = new Image();
      img.onload = () => {
        const k = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * k);
        c.height = Math.round(img.height * k);
        const g = c.getContext("2d");
        g.fillStyle = "#fff";
        g.fillRect(0, 0, c.width, c.height);
        g.drawImage(img, 0, 0, c.width, c.height);
        const url = c.toDataURL("image/jpeg", 0.82);
        if (url.length > 600000) return rej(new Error("Ảnh quá lớn sau khi nén (> 450 KB) – hãy cắt nhỏ ảnh."));
        res(url);
      };
      img.onerror = () => rej(new Error("Không đọc được ảnh."));
      img.src = URL.createObjectURL(file);
    });

  /* Mở biểu mẫu. q: câu hỏi (mới thì {lop, mon}); onSaved(q). */
  E.open = async (q0, { onSaved, scope, title, noSave } = {}) => {
    const n = NH();
    const T = n.T;
    const q = JSON.parse(JSON.stringify(Object.assign({ lop: 10, mon: "lich-su", dang: "mcq", md: "NB", dk: 1, diem: 0.25, tg: 45, pa: ["", "", "", ""], da: "A", bs: "chung" }, q0 || {})));
    Object.keys(q0 || {}).forEach((k) => k[0] === "_" && (q[k] = q0[k]));
    const editing = !noSave && !!(q0 && q0.id && n.can("edit", q0));
    const scopes = n.writableScopes();
    let sc = scope || (editing ? q0._scope : scopes[0].id);
    let sh = await n.loadShard(q.mon, q.lop);
    let tlLocal = q._tl ? Object.values(q._tl)[0] : q.tl && sh.tl[q.tl] ? sh.tl[q.tl] : null;
    const m = u.modal(`<div class="nh-detail"><h2 style="margin:0 30px 8px 0">${u.esc(title || (editing ? "Sửa câu hỏi" : "Thêm câu hỏi"))}</h2><div id="ed"></div></div>`, { wide: true });
    const box = m.el.querySelector("#ed");
    const draw = () => {
      const subj = n.subjectsFor(q.lop);
      if (!subj.some((s) => s.id === q.mon)) q.mon = subj[0].id;
      const cd = (sh.cd || []).find((c) => c.id === q.cd);
      const isMine = sc === "mine";
      box.innerHTML = `<div class="nh-form">
        ${noSave ? "" : `<label>Lưu vào kho<select id="eSc" ${editing ? "disabled" : ""}>${opt(scopes, sc)}</select></label>`}
        <label>Lớp<select id="eLop">${n.GRADES.map((g) => `<option ${g === Number(q.lop) ? "selected" : ""}>${g}</option>`).join("")}</select></label>
        <label class="w2">Môn<select id="eMon">${opt(subj, q.mon, (s) => n.subjName(s.id, q.lop))}</select></label>
        <label class="w2">Chủ đề<select id="eCd"><option value="">— chọn chủ đề —</option>${opt(sh.cd || [], q.cd, (c) => c.ten)}</select></label>
        <label class="w2">Bài<select id="eBai"><option value="">— không gắn bài —</option>${cd ? opt(cd.bai, q.bai, (b) => b.ten) : ""}</select></label>
        <label class="w4">Yêu cầu cần đạt<input id="eYc" list="eYcL" value="${u.esc(q.yc || "")}" placeholder="Chọn hoặc nhập yêu cầu cần đạt mà câu hỏi đánh giá"><datalist id="eYcL">${cd ? cd.yc.map((y) => `<option value="${u.esc(y.t)}">`).join("") : ""}</datalist></label>
        <label>Dạng câu hỏi<select id="eDang">${opt(T.dang, q.dang)}</select></label>
        <label>Mức độ<select id="eMd">${opt(T.md, q.md)}</select></label>
        <label>Độ khó (1–5)<select id="eDk">${[1, 2, 3, 4, 5].map((k) => `<option ${k === Number(q.dk) ? "selected" : ""}>${k}</option>`).join("")}</select></label>
        <label>Điểm<input id="eDiem" type="number" step="0.05" min="0" value="${q.diem}"></label>
        <label>Thời gian (phút)<input id="eTg" type="number" step="0.5" min="0" value="${Math.round((q.tg || 60) / 6) / 10}"></label>
        <label>Bộ sách<select id="eBs">${opt(T.series, q.bs || "chung")}</select></label>
        <label class="w2">Năng lực / phẩm chất (tuỳ chọn)<input id="eNl" value="${u.esc((q.nl || []).join("; "))}" placeholder="VD: Tìm hiểu lịch sử; Vận dụng kiến thức"></label>
        ${q.dang === "essay" ? `<label class="w2">Kiểu tự luận<select id="eTl2"><option value="">—</option>${opt(T.tuLuan, q.tl2)}</select></label>` : `<label class="w2">Khai thác tư liệu (tuỳ chọn)<select id="eKt"><option value="">— không —</option>${opt(T.tuLieu, q.kt)}</select></label>`}
        <label class="w4">Nội dung câu hỏi <span class="tiny muted">(**đậm**, x^{2}, H_{2}O; chỗ trống điền khuyết: ___ )</span><textarea id="eDe" rows="3">${u.esc(q.de || "")}</textarea></label>
        <div class="w4" id="ePa"></div>
        <label class="w4">${q.dang === "essay" ? "Hướng dẫn chấm (mỗi ý một dòng, ghi điểm)" : "Lời giải / giải thích"}<textarea id="eLg" rows="3">${u.esc(q.dang === "essay" ? q.hdc || "" : q.lg || "")}</textarea></label>
        <details class="w4"><summary class="small"><b>Tư liệu dùng chung, hình ảnh</b> ${tlLocal ? "· có tư liệu" : ""}${(q.media || []).length ? " · có ảnh" : ""}</summary>
          <div class="nh-form" style="margin-top:8px">
            <label class="w2">Tư liệu có sẵn của môn – lớp<select id="eTlSel"><option value="">— không dùng —</option>${Object.values(sh.tl || {}).map((t) => `<option value="${u.esc(t.id)}" ${tlLocal && tlLocal.id === t.id ? "selected" : ""}>${u.esc(t.ten)}</option>`).join("")}<option value="__new" ${tlLocal && !sh.tl[tlLocal.id] ? "selected" : ""}>+ Tư liệu mới…</option></select></label>
            <label>Loại tư liệu<select id="eTlLoai">${opt(T.tuLieu, (tlLocal && tlLocal.loai) || "nguon")}</select></label>
            <label>Tiêu đề<input id="eTlTen" value="${u.esc((tlLocal && tlLocal.ten) || "")}"></label>
            <label class="w4">Nội dung tư liệu <span class="tiny muted">(dòng bắt đầu bằng | là hàng bảng)</span><textarea id="eTlNd" rows="3">${u.esc(E.tlText(tlLocal))}</textarea></label>
            <label class="w2">Nguồn tư liệu<input id="eTlNg" value="${u.esc((tlLocal && tlLocal.nguon) || "")}" placeholder="VD: Tổng cục Thống kê, Niên giám 2023 / số liệu giả định"></label>
            <label class="w2">Hình ảnh, bản đồ, sơ đồ (≤ 450 KB sau nén)<input id="eImg" type="file" accept="image/*"></label>
            <div class="w4 row" id="eImgs">${(q.media || []).map((mm, i) => (mm.src ? `<span class="pill">Ảnh ${i + 1}<button class="btn ghost sm" data-rmimg="${i}">✕</button></span>` : "")).join("")}</div>
          </div></details>
        <details class="w4"><summary class="small"><b>Nguồn và quyền sử dụng</b> · ${u.esc(n.name("nguon", (q.nguon || {}).loai) || "giáo viên tự soạn")}</summary>
          <div class="nh-form" style="margin-top:8px">
            <label>Loại nguồn<select id="eNgL">${opt(T.nguon, (q.nguon || {}).loai || "gv")}</select></label>
            <label class="w2">Tên nguồn<input id="eNgT" value="${u.esc((q.nguon || {}).ten || "")}" placeholder="VD: Giáo viên tự soạn / tên tài liệu"></label>
            <label>Tác giả / đơn vị<input id="eNgA" value="${u.esc((q.nguon || {}).tacGia || "")}"></label>
            <label class="w2">Đường dẫn nguồn<input id="eNgU" value="${u.esc((q.nguon || {}).url || "")}" placeholder="https://…"></label>
            <label>Giấy phép<select id="eNgP">${opt(T.phep, (q.nguon || {}).phep || "noi-bo")}</select></label>
            <label>Xác minh bản quyền<select id="eNgX">${opt(T.xacMinh, (q.nguon || {}).xm || "chua")}</select></label>
          </div></details>
        ${isMine || n.can("admin") ? `<label class="w2">Trạng thái<select id="eSt">${opt(T.status.filter((s) => isMine ? s.id !== "duyet" && s.id !== "cho" : true), q._st || q.st || (isMine ? "cxm" : "cho"))}</select></label>` : `<div class="w2 small muted" style="align-self:end">Câu mới gửi vào kho dùng chung ở trạng thái <b>Chờ duyệt</b>; tổ trưởng hoặc quản trị dữ liệu kiểm duyệt.</div>`}
      </div>
      <div class="nh-issues" id="eIss"></div>
      <h3 style="margin:12px 0 6px">Xem trước</h3><div class="nh-paper" id="ePrev"></div>
      <div class="row" style="justify-content:flex-end;margin-top:14px;gap:8px"><button class="btn" data-close>Huỷ</button><button class="btn primary" id="eSave">${noSave ? "Cập nhật" : editing ? "Lưu thay đổi" : "Lưu câu hỏi"}</button></div>`;
      drawPa();
      bind();
      preview();
    };
    function drawPa() {
      const el = box.querySelector("#ePa");
      const pa = q.pa || [];
      if (q.dang === "mcq" || q.dang === "multi") {
        const da = q.dang === "mcq" ? [q.da] : q.da || [];
        el.innerHTML = `<div class="small" style="font-weight:600;margin-bottom:4px">Phương án (${q.dang === "mcq" ? "chọn 1 đáp án đúng" : "đánh dấu mọi đáp án đúng"})</div><div class="nh-pa">${pa.map((p, i) => `<div class="r"><label class="row nowrap" style="gap:4px"><input type="${q.dang === "mcq" ? "radio" : "checkbox"}" name="eDa" value="${LET[i]}" ${da.includes(LET[i]) ? "checked" : ""}> <b>${LET[i]}.</b></label><input data-pa="${i}" value="${u.esc(p)}"><button class="btn ghost sm" data-rmpa="${i}" title="Bỏ phương án">✕</button></div>`).join("")}</div>${pa.length < 8 ? `<button class="btn sm ghost" id="eAddPa">+ Thêm phương án</button>` : ""}`;
      } else if (q.dang === "tf") {
        const da = Array.isArray(q.da) ? q.da : [];
        el.innerHTML = `<div class="small" style="font-weight:600;margin-bottom:4px">Các ý (nhận định) – ghi Đúng / Sai</div><div class="nh-pa">${pa.map((p, i) => `<div class="r"><b>${"abcdefgh"[i]})</b><input data-pa="${i}" value="${u.esc(p)}"><select data-tf="${i}"><option value="1" ${da[i] ? "selected" : ""}>Đúng</option><option value="0" ${da[i] === false ? "selected" : ""}>Sai</option></select></div>`).join("")}</div>${pa.length < 6 ? `<button class="btn sm ghost" id="eAddPa">+ Thêm ý</button>` : ""}`;
      } else if (q.dang === "match") {
        el.innerHTML = `<div class="small" style="font-weight:600;margin-bottom:4px">Các cặp ghép đúng (khi hiển thị, cột phải được xáo)</div><div class="nh-pa">${pa.map((p, i) => `<div class="r" style="grid-template-columns:minmax(0,1fr) auto minmax(0,1fr) auto"><input data-ml="${i}" value="${u.esc((p || [])[0] || "")}"><span>⇄</span><input data-mr="${i}" value="${u.esc((p || [])[1] || "")}"><button class="btn ghost sm" data-rmpa="${i}">✕</button></div>`).join("")}</div><button class="btn sm ghost" id="eAddPa">+ Thêm cặp</button>`;
      } else if (q.dang === "order") {
        el.innerHTML = `<div class="small" style="font-weight:600;margin-bottom:4px">Các mục theo THỨ TỰ ĐÚNG (khi hiển thị sẽ được xáo)</div><div class="nh-pa">${pa.map((p, i) => `<div class="r"><b>${i + 1}.</b><input data-pa="${i}" value="${u.esc(p)}"><button class="btn ghost sm" data-rmpa="${i}">✕</button></div>`).join("")}</div><button class="btn sm ghost" id="eAddPa">+ Thêm mục</button>`;
      } else if (q.dang === "short") {
        el.innerHTML = `<label class="small" style="font-weight:600">Đáp án<input id="eDa" value="${u.esc(q.da || "")}" placeholder="Số hoặc cụm từ ngắn"></label>`;
      } else if (q.dang === "fill") {
        el.innerHTML = `<label class="small" style="font-weight:600">Đáp án các chỗ trống, theo thứ tự, cách nhau dấu ;<input id="eDa" value="${u.esc(Array.isArray(q.da) ? q.da.join("; ") : q.da || "")}"></label>`;
      } else if (q.dang === "essay") {
        el.innerHTML = `<label class="small" style="font-weight:600">Đáp án / gợi ý trả lời (tuỳ chọn)<textarea id="eDa" rows="2">${u.esc(q.da || "")}</textarea></label>`;
      }
    }
    function readForm() {
      const v = (id) => (box.querySelector("#" + id) || {}).value;
      q.lop = Number(v("eLop"));
      q.mon = v("eMon");
      q.cd = v("eCd") || "";
      q.bai = v("eBai") || "";
      q.yc = (v("eYc") || "").trim();
      q.md = v("eMd");
      q.dk = Number(v("eDk"));
      q.diem = Number(String(v("eDiem")).replace(",", ".")) || 0;
      q.tg = Math.round((Number(String(v("eTg")).replace(",", ".")) || 0) * 60);
      q.bs = v("eBs");
      q.nl = (v("eNl") || "").split(";").map((x) => x.trim()).filter(Boolean);
      q.de = v("eDe") || "";
      if (box.querySelector("#eTl2")) q.tl2 = v("eTl2") || "";
      if (box.querySelector("#eKt")) q.kt = v("eKt") || "";
      if (q.dang === "essay") q.hdc = v("eLg") || "";
      else q.lg = v("eLg") || "";
      box.querySelectorAll("[data-pa]").forEach((i) => (q.pa[+i.dataset.pa] = i.value));
      box.querySelectorAll("[data-ml]").forEach((i) => (q.pa[+i.dataset.ml] = [i.value, (q.pa[+i.dataset.ml] || [])[1] || ""]));
      box.querySelectorAll("[data-mr]").forEach((i) => (q.pa[+i.dataset.mr] = [(q.pa[+i.dataset.mr] || [])[0] || "", i.value]));
      if (q.dang === "mcq") q.da = (box.querySelector("input[name=eDa]:checked") || {}).value || "";
      if (q.dang === "multi") q.da = [...box.querySelectorAll("input[name=eDa]:checked")].map((x) => x.value);
      if (q.dang === "tf") q.da = [...box.querySelectorAll("[data-tf]")].map((s) => s.value === "1");
      if (q.dang === "short") q.da = v("eDa") || "";
      if (q.dang === "fill") q.da = String(v("eDa") || "").split(";").map((x) => x.trim()).filter(Boolean);
      if (q.dang === "essay") q.da = v("eDa") || "";
      // Tư liệu
      const sel = v("eTlSel");
      if (sel && sel !== "__new" && sh.tl[sel]) {
        q.tl = sel;
        tlLocal = sh.tl[sel];
        if (tlLocal._scope !== "chung" || sc !== "chung") q._tl = sh.tl[sel]._scope === "chung" ? undefined : { [sel]: Object.fromEntries(Object.entries(sh.tl[sel]).filter(([k]) => k[0] !== "_")) };
      } else if (sel === "__new" || (!sel && (v("eTlNd") || "").trim())) {
        const id = tlLocal && !sh.tl[tlLocal.id] ? tlLocal.id : "t" + u.uid(5).toLowerCase();
        tlLocal = { id, loai: v("eTlLoai"), ten: (v("eTlTen") || "Tư liệu").trim(), nd: E.parseTlText(v("eTlNd")), nguon: (v("eTlNg") || "").trim() };
        q.tl = id;
        q._tl = { [id]: tlLocal };
      } else {
        q.tl = "";
        delete q._tl;
        tlLocal = null;
      }
      if (q.tl && !q.kt) q.kt = (tlLocal && tlLocal.loai) || "";
      q.nguon = { loai: v("eNgL"), ten: (v("eNgT") || "").trim(), tacGia: (v("eNgA") || "").trim(), url: (v("eNgU") || "").trim(), phep: v("eNgP"), xm: v("eNgX"), luc: (q.nguon && q.nguon.luc) || u.isoDay(Date.now()), pham: (q.nguon && q.nguon.pham) || ["day-hoc"] };
      if (!q.nguon.ten) q.nguon.ten = q.nguon.loai === "gv" ? `Giáo viên ${n.ME.name} tự soạn` : "";
      if (box.querySelector("#eSt")) q.st = v("eSt");
    }
    async function preview() {
      readForm();
      box.querySelector("#ePrev").innerHTML = n.qHtml(q, { ans: true, sol: true, meta: true, num: 1, tl: tlLocal });
      const iss = n.validateQ(q);
      const bad = await n.spell([q.de, ...(q.pa || []).flat(), q.lg, q.hdc].join(" "));
      if (bad.length) iss.push({ lv: "warn", msg: "Có thể sai chính tả: " + bad.slice(0, 8).join(", ") });
      box.querySelector("#eIss").innerHTML = iss.length ? iss.map((x) => `<div class="nh-issue ${x.lv}">${x.lv === "err" ? "Lỗi" : "Lưu ý"}: ${u.esc(x.msg)}</div>`).join("") : `<div class="nh-issue ok">Câu hỏi đủ thông tin.</div>`;
    }
    const prevD = u.debounce(preview, 250);
    function bind() {
      const $ = (s) => box.querySelector(s);
      if ($("#eSc")) $("#eSc").onchange = (e) => ((sc = e.target.value), readForm(), draw());
      $("#eLop").onchange = async () => {
        readForm();
        sh = await n.loadShard(q.mon, q.lop).catch(() => ({ cd: [], tl: {} }));
        if (!n.subjectsFor(q.lop).some((s) => s.id === q.mon)) {
          q.mon = n.subjectsFor(q.lop)[0].id;
          sh = await n.loadShard(q.mon, q.lop);
        }
        q.cd = "";
        draw();
      };
      $("#eMon").onchange = async () => {
        readForm();
        sh = await n.loadShard(q.mon, q.lop);
        q.cd = "";
        draw();
      };
      $("#eCd").onchange = () => (readForm(), (q.bai = ""), draw());
      $("#eDang").onchange = (e) => {
        readForm();
        const d = e.target.value;
        q.dang = d;
        const dd = T.by.dang[d];
        q.diem = dd.diem;
        q.tg = dd.tg;
        if (d === "mcq") (q.pa = [0, 1, 2, 3].map((i) => (typeof q.pa[i] === "string" ? q.pa[i] : ""))), (q.da = "A");
        if (d === "multi") (q.pa = [0, 1, 2, 3].map((i) => (typeof q.pa[i] === "string" ? q.pa[i] : ""))), (q.da = ["A", "B"]);
        if (d === "tf") (q.pa = [0, 1, 2, 3].map((i) => (typeof q.pa[i] === "string" ? q.pa[i] : ""))), (q.da = [true, false, true, false]);
        if (d === "match") (q.pa = [["", ""], ["", ""], ["", ""]]), delete q.da;
        if (d === "order") (q.pa = ["", "", ""]), delete q.da;
        if (["short", "fill", "essay"].includes(d)) (q.pa = []), (q.da = d === "fill" ? [] : "");
        draw();
      };
      box.querySelectorAll("input,textarea,select").forEach((el) => !el.onchange && (el.oninput = prevD));
      ["#eMd", "#eDk", "#eBs", "#eBai", "#eTlSel", "#eTlLoai", "#eNgL", "#eNgP", "#eNgX", "#eSt", "#eTl2", "#eKt"].forEach((s) => $(s) && ($(s).onchange = () => (s === "#eTlSel" ? (readForm(), draw()) : preview())));
      box.querySelectorAll("[name=eDa],[data-tf]").forEach((el) => (el.onchange = preview));
      box.querySelectorAll("[data-rmpa]").forEach((b) => (b.onclick = () => (readForm(), q.pa.splice(+b.dataset.rmpa, 1), q.dang === "tf" && q.da.splice(+b.dataset.rmpa, 1), drawPa(), bind(), preview())));
      const add = $("#eAddPa");
      if (add) add.onclick = () => (readForm(), q.pa.push(q.dang === "match" ? ["", ""] : ""), q.dang === "tf" && q.da.push(true), drawPa(), bind(), preview());
      const img = $("#eImg");
      img.onchange = async () => {
        try {
          const url = await E.shrinkImage(img.files[0]);
          readForm();
          q.media = (q.media || []).concat([{ type: "img", src: url }]);
          draw();
        } catch (e) {
          u.toast(e.message, "bad");
        }
      };
      box.querySelectorAll("[data-rmimg]").forEach((b) => (b.onclick = (e) => (e.preventDefault(), readForm(), q.media.splice(+b.dataset.rmimg, 1), draw())));
      $("#eSave").onclick = async () => {
        readForm();
        const btn = $("#eSave");
        btn.disabled = true;
        try {
          if (noSave) {
            const iss = n.validateQ(q).filter((x) => x.lv === "err");
            if (iss.length && !noSave.allowInvalid) throw new Error("Câu hỏi chưa hợp lệ: " + iss.map((x) => x.msg).join("; "));
            m.close();
            onSaved && onSaved(Object.assign({}, q, { _tlObj: tlLocal }));
            return;
          }
          const target = editing ? q0._scope : sc;
          const saved = await n.saveQ(Object.assign({}, q, editing ? { id: q0.id, _scope: q0._scope, by: q0.by, byName: q0.byName, at: q0.at } : { id: "", _scope: "" }), target);
          u.toast(editing ? "Đã lưu thay đổi." : `Đã lưu vào ${n.scopeName(target)}.`, "ok");
          m.close();
          onSaved && onSaved(saved);
        } catch (e) {
          u.toast(e.message || String(e), "bad", 5000);
          btn.disabled = false;
        }
      };
    }
    draw();
    return m;
  };

  L360.NHEdit = E;
})();
