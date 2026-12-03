/* Trang Quản trị dữ liệu – Ngân hàng & đề (lớp 6–12): tổng quan và độ phủ, nhập hàng loạt, kiểm duyệt, nguồn và bản quyền,
   phân quyền, nhật ký, sao lưu – phục hồi. Mọi số liệu đếm trực tiếp từ dữ liệu thật (kho chung + Firebase). */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const ic = L360.icon;
  const NH = L360.NH;
  const S = () => L360.store;
  const app = u.$("#app");
  let teacher = null, me = null, T = null, IDX = null;
  const TABS = [
    ["tong", "Tổng quan & độ phủ"],
    ["nhap", "Nhập dữ liệu"],
    ["duyet", "Kiểm duyệt"],
    ["nguon", "Nguồn & bản quyền"],
    ["quyen", "Phân quyền"],
    ["log", "Nhật ký"],
    ["backup", "Sao lưu"]
  ];
  const st = { tab: new URLSearchParams(location.search).get("tab") || "tong", imp: null, rv: { lop: 10, mon: "lich-su", st: ["ai", "cho", "sua"] } };

  async function init() {
    teacher = await L360.Auth.requireTeacher(app, { title: "Đăng nhập để quản trị dữ liệu" });
    T = await NH.tax();
    me = await NH.me(teacher);
    IDX = await NH.index();
    if (me.subjects.length && T.by.subj[me.subjects[0]]) st.rv.mon = me.subjects[0];
    render();
  }
  function shell(inner) {
    app.innerHTML =
      L360.shell.topbar(`${L360.shell.modeBadge()}${L360.shell.userMenu(teacher)}`, { sub: "Quản trị dữ liệu", nav: "quantridl" }) +
      `<main class="wrap nh" style="max-width:1320px">
        <div class="row" style="justify-content:space-between;align-items:flex-end"><div><h1 style="margin-bottom:2px">Quản trị dữ liệu</h1><p class="muted small" style="margin:0">Ngân hàng câu hỏi, kho đề, học liệu lớp 6–12 · vai trò của thầy cô: <b>${u.esc(me.roleName)}</b>${me.to ? " · " + u.esc(NH.name("to", me.to)) : !L360.isLocal && !me.isQtdl ? ` · <span style="color:var(--c-warn)">chưa được gán tổ – nhờ quản trị dữ liệu gán ở mục Phân quyền để đóng góp vào kho tổ</span>` : ""}</p></div></div>
        <div class="seg" style="margin:14px 0;flex-wrap:wrap">${TABS.map(([k, t]) => `<button data-tab="${k}" class="${st.tab === k ? "on" : ""}">${t}</button>`).join("")}</div>
        <div id="tab">${inner}</div>
      </main>` +
      L360.shell.footer();
    L360.shell.bindUserMenu(teacher);
    u.$$("[data-tab]").forEach((b) => (b.onclick = () => ((st.tab = b.dataset.tab), history.replaceState(null, "", "?tab=" + st.tab + (location.search.includes("che-do=dien-tap") ? "&che-do=dien-tap" : "")), render())));
  }
  function render() {
    const fn = { tong: tabTong, nhap: tabNhap, duyet: tabDuyet, nguon: tabNguon, quyen: tabQuyen, log: tabLog, backup: tabBackup }[st.tab] || tabTong;
    shell(`<div class="card"><p class="muted">Đang tải…</p></div>`);
    fn().catch((e) => {
      console.error(e);
      u.$("#tab").innerHTML = `<div class="card"><p style="color:var(--bad)">${u.esc(e.message || e)}</p></div>`;
    });
  }
  const tabEl = () => u.$("#tab");
  const noPerm = (what) => `<div class="card"><h2>Chưa có quyền</h2><p>${what} dành cho quản trị viên, quản trị dữ liệu hoặc tổ trưởng chuyên môn. Thầy cô vẫn có thể nhập câu hỏi vào kho cá nhân ở mục “Nhập dữ liệu”.</p></div>`;

  /* ---------- Dữ liệu động (kho trường, tổ) ---------- */
  async function dynAll() {
    const scopes = NH.readScopes().filter((s) => s !== "mine");
    const res = await Promise.all(scopes.map((sc) => S().get(NH.base("q", sc)).catch(() => null)));
    const mine = await S().get(NH.base("q", "mine")).catch(() => null);
    const out = [];
    res.concat([mine]).forEach((tree, i) => Object.values(tree || {}).forEach((shd) => Object.values(shd || {}).forEach((q) => q && q.id && out.push(Object.assign(q, { _scope: i < scopes.length ? scopes[i] : "mine" })))));
    return out;
  }

  /* ---------- Tổng quan ---------- */
  async function tabTong() {
    const [dyn, stmap, des, hls, wss] = await Promise.all([dynAll(), NH.statusMap(true), NH.listDocs("de").catch(() => []), NH.listDocs("hl").catch(() => []), NH.listDocs("ws").catch(() => [])]);
    const seedHl = await fetch("data/nh/hoclieu.json").then((r) => r.json()).catch(() => ({ items: [] }));
    // Trạng thái kho chung: mặc định “AI đề xuất”, trừ câu đã có bản ghi kiểm duyệt.
    const byStatus = {};
    const seedIds = [];
    for (const k of Object.keys(IDX.shards)) {
      const p = NH.parseShard(k);
      const sd = await NH.seedShard(p.mon, p.lop);
      (sd ? sd.q : []).forEach((q) => seedIds.push(q.id));
    }
    seedIds.forEach((id) => {
      const s = (stmap[id] && stmap[id].s) || "ai";
      byStatus[s] = (byStatus[s] || 0) + 1;
    });
    dyn.forEach((q) => {
      const s = NH.effStatus(q, stmap);
      byStatus[s] = (byStatus[s] || 0) + 1;
    });
    const dynBy = {};
    dyn.forEach((q) => {
      const k = NH.shardKey(q.mon, q.lop);
      dynBy[k] = (dynBy[k] || 0) + 1;
    });
    const total = IDX.n + dyn.length;
    const subjRows = T.subjects.map((s) => {
      const cells = NH.GRADES.map((g) => {
        if (!s.levels.includes(NH.capOf(g))) return null;
        const k = NH.shardKey(s.id, g);
        const x = IDX.shards[k];
        return { n: (x ? x.n : 0) + (dynBy[k] || 0), cov: x ? `${x.cdCo}/${x.nCd} chủ đề` : "chưa có danh mục", k };
      });
      return { s, cells, tot: cells.filter(Boolean).reduce((a, c) => a + c.n, 0) };
    });
    const nPairs = subjRows.reduce((a, r) => a + r.cells.filter(Boolean).length, 0);
    const nPairsHas = subjRows.reduce((a, r) => a + r.cells.filter((c) => c && c.n).length, 0);
    const topicsTot = Object.values(IDX.shards).reduce((a, x) => a + x.nCd, 0);
    const topicsCov = Object.values(IDX.shards).reduce((a, x) => a + x.cdCo, 0);
    const kpi = (v, t) => `<div class="nh-kpi"><b>${v}</b><span>${t}</span></div>`;
    tabEl().innerHTML = `<div class="card">
        <h2>Số liệu thực tế</h2>
        <div class="nh-kpis">${kpi(total, "câu hỏi (kho chung " + IDX.n + " + kho trường/tổ/cá nhân " + dyn.length + ")")}${kpi(byStatus.duyet || 0, "câu đã kiểm duyệt")}${kpi(byStatus.ai || 0, "câu AI đề xuất (chờ kiểm tra)")}${kpi((byStatus.cho || 0) + (byStatus.sua || 0), "câu chờ duyệt / cần sửa")}${kpi((byStatus.tuchoi || 0) + (byStatus.ngung || 0), "câu bị loại / ngừng dùng")}${kpi(byStatus.cxm || 0, "câu chưa xác minh")}${kpi(des.length, "đề trong kho đề (trường, tổ, của tôi)")}${kpi(seedHl.items.length + hls.length, "học liệu")}${kpi(wss.length, "phiếu bài tập đã lưu")}${kpi(`${nPairsHas}/${nPairs}`, "môn – lớp đã có câu hỏi")}${kpi(topicsTot ? Math.round((topicsCov / topicsTot) * 100) + "%" : "–", `chủ đề có câu hỏi (${topicsCov}/${topicsTot}, kho chung)`)}</div>
        <p class="tiny muted" style="margin-top:8px">Kho chung dựng lúc ${u.esc(IDX.built)}. Số liệu kho trường, tổ chỉ gồm các kho thầy cô được quyền đọc.</p>
      </div>
      <div class="card" style="margin-top:14px"><h2>Độ phủ theo môn và lớp</h2>
        <div style="overflow:auto"><table class="nh-heat"><tr><th style="text-align:left">Môn</th>${NH.GRADES.map((g) => `<th>Lớp ${g}</th>`).join("")}<th>Tổng</th></tr>
        ${subjRows.map((r) => `<tr><td class="l">${u.esc(r.s.name)}</td>${r.cells.map((c) => (c ? `<td class="${c.n ? "" : "z"}" title="${u.esc(c.cov)}"><a href="nganhang.html?lop=${c.k.split("-").pop()}&mon=${r.s.id}${dt()}">${c.n}</a><div class="tiny muted">${u.esc(c.cov.replace(" chủ đề", ""))}</div></td>` : `<td class="muted">–</td>`)).join("")}<td><b>${r.tot}</b></td></tr>`).join("")}</table></div>
        <p class="tiny muted">Ô đỏ: chưa có câu hỏi. Số nhỏ: chủ đề có câu / tổng chủ đề trong danh mục (kho chung). Bấm số để mở ngân hàng.</p>
      </div>
      <div class="card" style="margin-top:14px"><h2>Theo trạng thái kiểm duyệt</h2><div class="nh-chips">${T.status.map((s) => `<span class="nh-st ${s.tone}">${u.esc(s.name)}: ${byStatus[s.id] || 0}</span>`).join("")}</div>
        <p class="small muted" style="margin-top:8px">Toàn bộ câu kho chung do AI soạn mới theo yêu cầu cần đạt, đang ở trạng thái “AI đề xuất”. Đề và phiếu chính thức mặc định chỉ dùng câu “Đã kiểm duyệt”; muốn dùng câu AI đề xuất phải bật tuỳ chọn và đề sẽ ghi rõ là bản nháp.</p></div>`;
  }
  const dt = () => (/che-do=dien-tap/.test(location.search) ? "&che-do=dien-tap" : "");

  /* ---------- Nhập dữ liệu ---------- */
  async function tabNhap() {
    const imp = st.imp;
    const scopes = NH.writableScopes();
    tabEl().innerHTML = `<div class="card">
      <h2>1. Chọn tệp hoặc dán văn bản</h2>
      <p class="small muted">Nhận Word (.docx – đề có tô đỏ đáp án như Trộn đề), Excel (.xlsx, .csv theo mẫu), PDF (có chữ hoặc ảnh quét – hệ thống đọc chữ trên máy), JSON (định dạng l360-nh/1 hoặc kết quả AI), văn bản (.txt). Tối đa 20 MB mỗi tệp, ${L360.NHImport.MAX_ITEMS} câu mỗi lần nhập. Chỉ nhận lớp 6–12.</p>
      <div class="row" style="gap:8px;flex-wrap:wrap"><label class="btn primary">${ic("upload")} Chọn tệp<input type="file" id="iFile" hidden multiple accept=".docx,.xlsx,.xls,.csv,.pdf,.json,.txt"></label><button class="btn" id="iTpl">${ic("download")} Tải mẫu nhập Excel</button><button class="btn" id="iPaste">Dán văn bản</button>
        <span class="row nowrap small" style="gap:6px">Mặc định lớp <select id="iLop"><option value="">tự nhận</option>${NH.GRADES.map((g) => `<option ${imp && imp.lop === g ? "selected" : ""}>${g}</option>`).join("")}</select> môn <select id="iMon"><option value="">tự nhận</option>${T.subjects.map((s) => `<option value="${s.id}" ${imp && imp.mon === s.id ? "selected" : ""}>${u.esc(s.name)}</option>`).join("")}</select></span></div>
      <p class="small" id="iProg"></p>
    </div>
    <div id="iStage"></div>
    <div class="card" style="margin-top:14px"><h2>Lượt nhập trước</h2><div id="iHist" class="small muted">Đang tải…</div></div>`;
    u.$("#iTpl").onclick = async () => u.downloadBlob("Mau_nhap_cau_hoi_Lesson360.xlsx", await L360.NHX.templateXlsx());
    u.$("#iPaste").onclick = () => {
      const m = u.modal(`<h2>Dán câu hỏi</h2><p class="small muted">Mỗi câu bắt đầu “Câu 1.”; phương án “A. …”; đánh dấu đáp án bằng dấu * trước chữ cái hoặc dòng “Đáp án: B”. Đúng – sai: “a) … (Đ)”. Tự luận: dòng “HDC:” rồi các ý chấm.</p><textarea id="pT" rows="14" style="width:100%"></textarea><div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn primary" id="pOk">Đọc câu hỏi</button></div>`, { wide: true });
      u.$("#pOk", m.el).onclick = () => {
        const r = L360.NHImport.text(u.$("#pT", m.el).value);
        m.close();
        stage(r, "Văn bản dán");
      };
    };
    u.$("#iFile").onchange = async (e) => {
      const files = [...e.target.files];
      const all = { items: [], notes: [], errs: [], tl: [] };
      for (const f of files) {
        try {
          u.$("#iProg").textContent = `Đang đọc ${f.name}…`;
          const r = await L360.NHImport.read(f, (msg) => (u.$("#iProg").textContent = msg));
          all.items.push(...r.items);
          all.notes.push(...(r.notes || []).map((x) => `${f.name}: ${x}`));
          all.errs.push(...(r.errs || []).map((x) => `${f.name}: ${x}`));
          if (r.tl) all.tl.push(...r.tl);
        } catch (err) {
          console.warn(err);
          all.errs.push(`${f.name}: ${err.message || err}`);
        }
      }
      u.$("#iProg").textContent = "";
      stage(all, files.map((f) => f.name).join(", "));
    };
    if (imp) drawStage();
    loadHist();
  }
  async function loadHist() {
    const el = u.$("#iHist");
    if (!el) return;
    const [mine, shared] = await Promise.all([S().get(`mine/${me.uid}/nh/imp`).catch(() => null), NH.can("import-shared") ? S().get("nh/imp").catch(() => null) : null]);
    const arr = Object.values(mine || {}).concat(Object.values(shared || {})).filter((x) => x && x.id).sort((a, b) => b.at - a.at).slice(0, 30);
    el.innerHTML = arr.length
      ? `<table class="nh-tbl" style="width:100%">${[["Thời gian", "Người nhập", "Tệp", "Kho đích", "Đã nhập", "Trạng thái"]].concat(arr.map((x) => [u.fmtDateTime(x.at), x.byName || "", x.ten || "", NH.scopeName(x.scope), `${x.done || 0}/${x.n || 0}`, x.done >= x.n ? "Hoàn tất" : "Chưa xong"])).map((r, i) => `<tr>${r.map((c) => (i ? `<td>${u.esc(c)}</td>` : `<th>${u.esc(c)}</th>`)).join("")}${i && arr[i - 1].done < arr[i - 1].n ? `<td><button class="btn sm" data-resume="${arr[i - 1].id}">Tiếp tục</button></td>` : i ? "<td></td>" : "<th></th>"}</tr>`).join("")}</table>`
      : "Chưa có lượt nhập nào.";
    u.$$("[data-resume]", el).forEach(
      (b) =>
        (b.onclick = async () => {
          const rec = arr.find((x) => x.id === b.dataset.resume);
          const items = Object.values(rec.items || {}).sort((a, b) => a._i - b._i);
          st.imp = { items: items.map((q) => Object.assign(q, { _take: !rec.ok || !rec.ok[q._i] })), notes: [`Tiếp tục lượt nhập “${rec.ten}”: còn ${items.length - (rec.done || 0)} câu.`], errs: [], name: rec.ten, batch: rec };
          drawStage();
        })
    );
  }
  async function stage(r, name) {
    const lop = Number(u.$("#iLop").value) || null;
    const mon = u.$("#iMon").value || null;
    r.items.forEach((q, i) => {
      q._i = i;
      q._take = true;
      if (!NH.okGrade(q.lop) && lop) q.lop = lop;
      if (!q.mon && mon) q.mon = mon;
      if (!NH.okGrade(q.lop)) {
        const g = NH.guessGrade(q._file || "") || null;
        if (g) q.lop = g;
      }
      if (!q.mon) q.mon = NH.guessSubject(q._file || "") || null;
      q._flags = (q._flags || []).filter((f) => !(f === "lop" && NH.okGrade(q.lop)) && !(f === "mon" && q.mon));
    });
    st.imp = Object.assign({ name, lop, mon }, r);
    await enrich();
    drawStage();
  }
  // Gắn chủ đề theo tên, kiểm tra hợp lệ, trùng lặp với ngân hàng, chính tả.
  async function enrich() {
    const imp = st.imp;
    const groups = {};
    imp.items.forEach((q) => {
      if (!NH.okGrade(q.lop) || !q.mon) return;
      (groups[NH.shardKey(q.mon, q.lop)] = groups[NH.shardKey(q.mon, q.lop)] || []).push(q);
    });
    for (const k of Object.keys(groups)) {
      const p = NH.parseShard(k);
      const sh = await NH.loadShard(p.mon, p.lop);
      groups[k].forEach((q) => L360.NHImport.mapTopic(q, sh));
      const d = NH.dupes(groups[k], sh.q.concat(groups[k]));
      d.forEach((x, i) => (groups[k][i]._dup = x ? { kind: x.kind, s: Math.round(x.s * 100), with: x.p.de && NH.plain(x.p.de).slice(0, 80), inBank: sh.q.includes(x.p) } : null));
    }
    for (const q of imp.items) {
      q._iss = NH.validateQ(q).filter((x) => !(!q.nguon && /thông tin nguồn/.test(x.msg)));
      if (!q.nguon) q._iss.push({ lv: "warn", msg: "chưa có nguồn – sẽ ghi theo nguồn chung của lượt nhập" });
      const bad = await NH.spell([q.de, ...(q.pa || []).flat(), q.lg, q.hdc].join(" "));
      if (bad.length) q._iss.push({ lv: "warn", msg: "có thể sai chính tả: " + bad.slice(0, 6).join(", ") });
      if (/^(?:\s*)(©|copyright|bản quyền thuộc|nguồn: (vietjack|loigiaihay|hoc247|tuyensinh247|hocmai))/im.test(NH.textOf(q))) q._iss.push({ lv: "err", msg: "có dấu hiệu sao chép tài liệu có bản quyền – kiểm tra quyền sử dụng" });
    }
  }
  function drawStage() {
    const imp = st.imp;
    const el = u.$("#iStage");
    if (!el || !imp) return;
    const items = imp.items;
    const nOk = items.filter((q) => q._take && !(q._iss || []).some((x) => x.lv === "err")).length;
    const nErr = items.filter((q) => (q._iss || []).some((x) => x.lv === "err")).length;
    const nDup = items.filter((q) => q._dup).length;
    const nFlag = items.filter((q) => (q._flags || []).length).length;
    const scopes = NH.writableScopes();
    const subjOpts = (q) => `<option value="">— môn —</option>${T.subjects.filter((s) => !NH.okGrade(q.lop) || s.levels.includes(NH.capOf(q.lop))).map((s) => `<option value="${s.id}" ${q.mon === s.id ? "selected" : ""}>${u.esc(s.name)}</option>`).join("")}`;
    el.innerHTML = `<div class="card" style="margin-top:14px">
      <h2>2. Kiểm tra trước khi nhập – ${u.esc(imp.name || "")}</h2>
      ${(imp.errs || []).map((x) => `<div class="nh-issue err">${u.esc(x)}</div>`).join("")}${(imp.notes || []).slice(0, 8).map((x) => `<div class="nh-issue warn">${u.esc(x)}</div>`).join("")}
      <div class="nh-kpis" style="margin:10px 0"><div class="nh-kpi"><b>${items.length}</b><span>câu đọc được</span></div><div class="nh-kpi"><b>${nOk}</b><span>câu sẵn sàng (đã chọn, không lỗi)</span></div><div class="nh-kpi"><b>${nErr}</b><span>câu có lỗi</span></div><div class="nh-kpi"><b>${nDup}</b><span>câu trùng / tương tự</span></div><div class="nh-kpi"><b>${nFlag}</b><span>câu có trường chưa chắc chắn</span></div></div>
      <div class="nh-pick"><b class="small">Áp dụng cho các câu đã chọn</b><div class="row" style="gap:6px;margin-top:6px">
        <select id="bLop"><option value="">Lớp…</option>${NH.GRADES.map((g) => `<option>${g}</option>`).join("")}</select>
        <select id="bMon"><option value="">Môn…</option>${T.subjects.map((s) => `<option value="${s.id}">${u.esc(s.name)}</option>`).join("")}</select>
        <select id="bMd"><option value="">Mức độ…</option>${T.md.map((m) => `<option value="${m.id}">${m.name}</option>`).join("")}</select>
        <button class="btn sm" id="bApply">Áp dụng</button><button class="btn sm" id="bAi">${ic("spark")} AI phân loại</button><button class="btn sm ghost" id="bOnlyOk">Chỉ chọn câu không lỗi</button><button class="btn sm ghost" id="bNoDup">Bỏ chọn câu trùng</button></div></div>
      <div id="aiCls"></div>
      <div class="nh-list" style="margin-top:8px">${items
        .map((q, i) => {
          const errs = (q._iss || []).filter((x) => x.lv === "err"), warns = (q._iss || []).filter((x) => x.lv === "warn");
          return `<div class="nh-pick" style="${errs.length ? "border-color:var(--bad)" : ""}"><div class="h"><label class="row nowrap small" style="gap:6px"><input type="checkbox" data-take="${i}" ${q._take ? "checked" : ""}><b>#${i + 1}</b><span class="muted">${u.esc(q._src || "")}</span></label>
            <span class="row" style="gap:4px"><select data-f="lop" data-i="${i}" class="${(q._flags || []).includes("lop") ? "warn" : ""}"><option value="">Lớp</option>${NH.GRADES.map((g) => `<option ${g === Number(q.lop) ? "selected" : ""}>${g}</option>`).join("")}</select><select data-f="mon" data-i="${i}">${subjOpts(q)}</select><select data-f="md" data-i="${i}"><option value="">Mức</option>${T.md.map((m) => `<option value="${m.id}" ${q.md === m.id ? "selected" : ""}>${m.short}</option>`).join("")}</select><select data-f="dang" data-i="${i}">${T.dang.map((d) => `<option value="${d.id}" ${q.dang === d.id ? "selected" : ""}>${d.short}</option>`).join("")}</select><button class="btn sm ghost" data-ed="${i}">Sửa</button></span></div>
            <div class="small">${NH.fmt(NH.plain(q.de).slice(0, 220))}</div>
            <div class="row" style="gap:4px;margin-top:4px">${(q._flags || []).length ? `<span class="pill warn">chưa chắc: ${u.esc(q._flags.map((f) => ({ cd: "chủ đề", md: "mức độ", dang: "dạng", lop: "lớp", mon: "môn" })[f] || f).join(", "))}</span>` : ""}${q._dup ? `<span class="pill ${q._dup.kind === "trùng" ? "bad" : "warn"}" title="${u.esc(q._dup.with || "")}">${q._dup.kind} ${q._dup.s}% ${q._dup.inBank ? "với ngân hàng" : "trong tệp"}</span>` : ""}${q.cd ? `<span class="pill brand">đã gắn chủ đề</span>` : ""}</div>
            ${errs.concat(warns).map((x) => `<div class="nh-issue ${x.lv}">${u.esc(x.msg)}</div>`).join("")}${(q._notes || []).slice(0, 2).map((x) => `<div class="nh-issue">${u.esc(x)}</div>`).join("")}</div>`;
        })
        .join("")}</div>
      <div class="nh-pick" style="margin-top:10px"><b>3. Nhập vào kho</b>
        <div class="nh-form" style="margin-top:8px">
          <label>Kho đích<select id="cSc">${scopes.map((s) => `<option value="${s.id}">${u.esc(s.name)}</option>`).join("")}</select></label>
          <label>Trạng thái sau khi nhập<select id="cSt">${["cho", "cxm", "ai"].concat(NH.can("admin") ? ["duyet"] : []).map((s) => `<option value="${s}">${u.esc(NH.name("status", s))}</option>`).join("")}</select></label>
          <label>Loại nguồn<select id="cNgL">${T.nguon.map((n) => `<option value="${n.id}" ${n.id === "gv" ? "selected" : ""}>${u.esc(n.name)}</option>`).join("")}</select></label>
          <label>Giấy phép<select id="cNgP">${T.phep.map((n) => `<option value="${n.id}" ${n.id === "noi-bo" ? "selected" : ""}>${u.esc(n.name)}</option>`).join("")}</select></label>
          <label class="w2">Tên nguồn (cho câu chưa có nguồn)<input id="cNgT" value="${u.esc(imp.name || "")}"></label>
          <label>Tác giả / đơn vị<input id="cNgA" value="${u.esc(me.name)}"></label>
          <label>Đường dẫn nguồn<input id="cNgU" placeholder="https://… (nếu có)"></label>
        </div>
        <p class="tiny muted">Câu có lỗi không được nhập. Trạng thái “Đã kiểm duyệt” chỉ dành cho quản trị dữ liệu và chỉ áp cho câu đủ đáp án, hướng dẫn chấm. Nội dung có bản quyền chưa được phép không được nhập vào kho dùng chung.</p>
        <div class="row" style="justify-content:flex-end;gap:8px"><button class="btn ghost" id="cCancel">Huỷ lượt nhập</button><button class="btn primary" id="cGo">${ic("save")} Nhập ${nOk} câu</button></div><div id="cProg" class="small"></div></div>
    </div>`;
    const $ = (s) => u.$(s, el);
    u.$$("[data-take]", el).forEach((c) => (c.onchange = () => ((items[+c.dataset.take]._take = c.checked), drawStageSoon())));
    u.$$("[data-f]", el).forEach(
      (s) =>
        (s.onchange = async () => {
          const q = items[+s.dataset.i];
          q[s.dataset.f] = s.dataset.f === "lop" ? Number(s.value) || null : s.value || null;
          q._flags = (q._flags || []).filter((f) => f !== s.dataset.f);
          if (s.dataset.f === "lop" || s.dataset.f === "mon") q.cd = "";
          await enrich();
          drawStage();
        })
    );
    u.$$("[data-ed]", el).forEach(
      (b) =>
        (b.onclick = () => {
          const q = items[+b.dataset.ed];
          if (!NH.okGrade(q.lop) || !q.mon) return u.toast("Chọn lớp (6–12) và môn trước khi sửa chi tiết.", "warn");
          L360.NHEdit.open(q, {
            noSave: { allowInvalid: true },
            title: "Sửa câu nhập #" + (+b.dataset.ed + 1),
            onSaved: async (nq) => {
              const keep = { _i: q._i, _take: q._take, _src: q._src, _file: q._file };
              const t = nq._tlObj;
              Object.keys(q).forEach((k) => delete q[k]);
              Object.assign(q, nq, keep, { _flags: [] });
              if (t && nq.tl) q._tl = { [t.id]: t };
              await enrich();
              drawStage();
            }
          });
        })
    );
    $("#bApply").onclick = async () => {
      const lop = Number($("#bLop").value) || null, mon = $("#bMon").value, md = $("#bMd").value;
      items.filter((q) => q._take).forEach((q) => {
        if (lop) (q.lop = lop), (q.cd = "");
        if (mon) (q.mon = mon), (q.cd = "");
        if (md) q.md = md;
        q._flags = (q._flags || []).filter((f) => !(lop && f === "lop") && !(mon && f === "mon") && !(md && f === "md"));
      });
      await enrich();
      drawStage();
    };
    $("#bOnlyOk").onclick = () => (items.forEach((q) => (q._take = !(q._iss || []).some((x) => x.lv === "err"))), drawStage());
    $("#bNoDup").onclick = () => (items.forEach((q) => q._dup && (q._take = false)), drawStage());
    $("#bAi").onclick = () => aiClassify();
    $("#cCancel").onclick = () => ((st.imp = null), render());
    $("#cGo").onclick = commit;
  }
  const drawStageSoon = u.debounce(drawStage, 50);
  async function aiClassify() {
    const imp = st.imp;
    const take = imp.items.filter((q) => q._take);
    const box = u.$("#aiCls");
    const groupKey = take.length && take.every((q) => q.mon === take[0].mon && q.lop === take[0].lop) && take[0].mon && NH.okGrade(take[0].lop) ? NH.shardKey(take[0].mon, take[0].lop) : null;
    const sh = groupKey ? await NH.loadShard(take[0].mon, take[0].lop) : null;
    const items = take.slice(0, 60).map((q) => Object.assign({}, q, { id: "q" + q._i }));
    L360.NHAI.panel(box, {
      title: `AI phân loại ${items.length} câu${take.length > 60 ? " (mỗi lượt tối đa 60 câu)" : ""}`,
      hint: groupKey ? "Các câu cùng môn – lớp: AI gắn chủ đề, bài theo danh mục." : "Các câu khác môn/lớp: AI xác định môn, lớp; sau đó chọn lại để gắn chủ đề.",
      prompt: () => L360.NHAI.promptClassify({ items, sh, mon: take[0] && take[0].mon, lop: take[0] && take[0].lop }),
      onResult: async (data) => {
        let n = 0;
        (data.items || []).forEach((r) => {
          const i = Number(String(r.id || "").replace(/^q/, ""));
          const q = imp.items.find((x) => x._i === i);
          if (!q) return;
          if (r.lop && NH.okGrade(Number(r.lop))) q.lop = Number(r.lop);
          if (r.mon && T.by.subj[r.mon]) q.mon = r.mon;
          if (r.md && L360.NHAI.normMd(r.md)) q.md = L360.NHAI.normMd(r.md);
          if (r.dang && L360.NHAI.normDang(r.dang)) q.dang = L360.NHAI.normDang(r.dang);
          if (r.cd && sh && sh.cd.some((c) => c.id === r.cd)) q.cd = r.cd;
          if (r.bai && sh && q.cd && sh.cd.find((c) => c.id === q.cd).bai.some((b) => b.id === r.bai)) q.bai = r.bai;
          if (r.yc) q.yc = String(r.yc);
          if (r.dk) q.dk = Math.min(5, Math.max(1, Number(r.dk) || q.dk));
          const chac = Number(r.chac);
          q._flags = chac >= 0.7 ? [] : ["md", "cd"].filter((f) => !q[f] || chac < 0.7);
          q._aiCls = true;
          if (r.ghiChu) (q._notes = q._notes || []).unshift("AI lưu ý: " + r.ghiChu);
          n++;
        });
        await enrich();
        drawStage();
        return `Đã áp dụng phân loại cho ${n} câu (các trường AI chưa chắc được đánh dấu để kiểm tra).`;
      }
    });
  }
  async function commit() {
    const imp = st.imp;
    const $ = (s) => u.$(s);
    const scope = $("#cSc").value;
    let status = $("#cSt").value;
    if (scope !== "mine" && status === "cxm") status = "cxm";
    const src = { loai: $("#cNgL").value, ten: $("#cNgT").value.trim() || imp.name || "Nhập hàng loạt", tacGia: $("#cNgA").value.trim(), url: $("#cNgU").value.trim(), phep: $("#cNgP").value, xm: "chua", luc: u.isoDay(Date.now()), pham: ["day-hoc"] };
    if (scope !== "mine" && (src.phep === "chua-ro" || src.loai === "han-che")) {
      if (!(await u.confirm("Nguồn chưa rõ giấy phép hoặc thuộc loại hạn chế phân phối. Vẫn nhập vào kho dùng chung? (Câu sẽ ở trạng thái chưa xác minh bản quyền)", "Vẫn nhập"))) return;
    }
    const todo = imp.items.filter((q) => q._take && !(q._iss || []).some((x) => x.lv === "err"));
    if (!todo.length) return u.toast("Không có câu nào sẵn sàng để nhập.", "warn");
    // Ghi lượt nhập để khôi phục khi gián đoạn.
    const base = scope === "mine" ? `mine/${me.uid}/nh/imp` : "nh/imp";
    const batch = imp.batch || { id: "imp_" + u.uid(9).toLowerCase(), at: Date.now(), by: me.uid, byName: me.name, ten: imp.name || "", scope, n: todo.length, done: 0, ok: {} };
    if (!imp.batch) {
      const itemsObj = {};
      todo.forEach((q) => (itemsObj["i" + q._i] = JSON.parse(JSON.stringify(Object.fromEntries(Object.entries(q).filter(([k]) => !["_iss", "_dup", "_g", "_fold"].includes(k)))))));
      await S().set(`${base}/${batch.id}`, Object.assign({}, batch, { items: itemsObj })).catch((e) => console.warn("Không lưu được lượt nhập", e));
      imp.batch = batch;
    }
    const prog = $("#cProg");
    const btn = $("#cGo");
    btn.disabled = true;
    let ok = 0;
    const fails = [];
    for (let k = 0; k < todo.length; k++) {
      const q = todo[k];
      if (batch.ok && batch.ok[q._i]) continue;
      prog.textContent = `Đang nhập ${k + 1}/${todo.length}…`;
      const clean = Object.assign({}, q);
      ["_iss", "_dup", "_flags", "_notes", "_src", "_file", "_take", "_i", "_cdText", "_baiText", "_aiCls", "_origSt", "_g", "_fold"].forEach((x) => delete clean[x]);
      clean.st = q._aiCls && status === "duyet" ? "ai" : status;
      if (!clean.nguon) clean.nguon = Object.assign({}, src);
      clean.id = "";
      clean._scope = "";
      try {
        await NH.saveQ(clean, scope);
        ok++;
        batch.ok = batch.ok || {};
        batch.ok[q._i] = true;
        batch.done = Object.keys(batch.ok).length;
        if (k % 10 === 9 || k === todo.length - 1) await S().update(`${base}/${batch.id}`, { done: batch.done, ok: batch.ok }).catch(() => {});
      } catch (e) {
        fails.push(`#${q._i + 1}: ${e.message}`);
      }
    }
    NH.log("import", batch.id, `${ok}/${todo.length} câu → ${NH.scopeName(scope)} (${imp.name || ""})`);
    NH.forget();
    prog.innerHTML = `<span style="color:var(--ok)">Đã nhập ${ok}/${todo.length} câu vào ${u.esc(NH.scopeName(scope))}.</span>${fails.length ? `<br><span style="color:var(--bad)">${fails.length} câu lỗi: ${u.esc(fails.slice(0, 5).join("; "))} – bấm “Tiếp tục” ở Lượt nhập trước để thử lại.</span>` : ""}`;
    btn.disabled = false;
    if (!fails.length) {
      st.imp = null;
      u.toast(`Đã nhập ${ok} câu.`, "ok", 4000);
      setTimeout(render, 1200);
    }
  }

  /* ---------- Kiểm duyệt ---------- */
  async function tabDuyet() {
    const rv = st.rv;
    if (!NH.okGrade(rv.lop)) rv.lop = 10;
    if (!NH.subjectsFor(rv.lop).some((s) => s.id === rv.mon)) rv.mon = NH.subjectsFor(rv.lop)[0].id;
    const sh = await NH.loadShard(rv.mon, rv.lop, { force: true });
    const canAny = sh.q.some((q) => NH.can("review", q));
    const list = sh.q.filter((q) => rv.st.includes(q._st));
    tabEl().innerHTML = `<div class="card">
      <div class="row" style="justify-content:space-between"><h2 style="margin:0">Hàng chờ kiểm duyệt</h2>
      <span class="row" style="gap:6px"><select id="rLop">${NH.GRADES.map((g) => `<option ${g === rv.lop ? "selected" : ""}>${g}</option>`).join("")}</select><select id="rMon">${NH.subjectsFor(rv.lop).map((s) => `<option value="${s.id}" ${s.id === rv.mon ? "selected" : ""}>${u.esc(NH.subjName(s.id, rv.lop))}</option>`).join("")}</select></span></div>
      <div class="nh-chips" style="margin:10px 0">${T.status.map((s) => `<button class="nh-chip ${rv.st.includes(s.id) ? "on" : ""}" data-rst="${s.id}">${u.esc(s.name)} <span class="c">${sh.q.filter((q) => q._st === s.id).length}</span></button>`).join("")}</div>
      ${canAny ? "" : `<p class="small muted">Thầy cô chỉ xem được hàng chờ; quyền kiểm duyệt môn này thuộc tổ trưởng ${u.esc(NH.name("to", NH.toOfSubject(rv.mon)))} hoặc quản trị dữ liệu.</p>`}
      <div class="row" style="gap:6px;margin-bottom:8px">${canAny ? `<button class="btn sm" id="rAll">Chọn tất cả (${list.length})</button><input id="rNote" placeholder="Ghi chú duyệt (tuỳ chọn)" style="flex:1 1 220px">${["duyet", "sua", "tuchoi", "ngung"].map((s) => `<button class="btn sm ${s === "duyet" ? "ok" : ""}" data-rb="${s}">${u.esc(NH.name("status", s))}</button>`).join("")}<button class="btn sm" id="rAiChk">${ic("spark")} AI rà soát đáp án</button>` : ""}</div>
      <div id="rAi"></div>
      <div class="nh-list">${list.slice(0, 200).map((q) => `<div class="nh-pick"><div class="h"><label class="row nowrap small" style="gap:6px">${canAny ? `<input type="checkbox" data-rq="${u.esc(q.id)}">` : ""}${NH.stBadge(q._st)} ${NH.srcBadge(q.nguon)} <span class="muted">${u.esc(NH.topicName(sh, q.cd) || "chưa gắn chủ đề")} · ${u.esc(NH.name("dang", q.dang))} · ${u.esc(NH.name("md", q.md))} · ${u.esc(NH.scopeName(q._scope))}</span></label><span class="tiny muted" data-aichk="${u.esc(q.id)}"></span></div>${NH.qHtml(q, { ans: true, sol: true, sh })}${NH.validateQ(q).filter((x) => x.lv === "err").map((x) => `<div class="nh-issue err">${u.esc(x.msg)}</div>`).join("")}</div>`).join("") || `<div class="nh-empty">Không có câu nào ở các trạng thái đã chọn.</div>`}</div>
      ${list.length > 200 ? `<p class="small muted">Hiện 200/${list.length} câu – thu hẹp bằng trang Ngân hàng câu hỏi.</p>` : ""}
    </div>`;
    u.$("#rLop").onchange = (e) => ((rv.lop = Number(e.target.value)), render());
    u.$("#rMon").onchange = (e) => ((rv.mon = e.target.value), render());
    u.$$("[data-rst]").forEach((b) => (b.onclick = () => (rv.st.includes(b.dataset.rst) ? rv.st.splice(rv.st.indexOf(b.dataset.rst), 1) : rv.st.push(b.dataset.rst), render())));
    if (!canAny) return;
    u.$("#rAll").onclick = () => u.$$("[data-rq]").forEach((c) => (c.checked = true));
    const picked = () => u.$$("[data-rq]:checked").map((c) => sh.q.find((q) => q.id === c.dataset.rq)).filter(Boolean);
    u.$$("[data-rb]").forEach(
      (b) =>
        (b.onclick = async () => {
          const qs = picked();
          if (!qs.length) return u.toast("Chọn ít nhất một câu.", "warn");
          let ok = 0;
          const fails = [];
          for (const q of qs) {
            try {
              await NH.setStatus(q, b.dataset.rb, u.$("#rNote").value);
              ok++;
            } catch (e) {
              fails.push(e.message);
            }
          }
          u.toast(`Đã cập nhật ${ok}/${qs.length} câu.${fails.length ? " " + fails[0] : ""}`, fails.length ? "warn" : "ok", 5000);
          NH.forget(rv.mon, rv.lop);
          render();
        })
    );
    u.$("#rAiChk").onclick = () => {
      const qs = picked().length ? picked() : list.slice(0, 30);
      L360.NHAI.panel(u.$("#rAi"), {
        title: `AI rà soát ${qs.slice(0, 30).length} câu`,
        hint: "Kết quả rà soát chỉ để tham khảo – người duyệt quyết định cuối cùng.",
        prompt: () => L360.NHAI.promptCheck({ items: qs.slice(0, 30) }),
        onResult: async (data) => {
          let n = 0;
          (data.items || []).forEach((r) => {
            const el = u.$(`[data-aichk="${CSS.escape(String(r.id))}"]`);
            if (!el) return;
            n++;
            el.innerHTML = r.dung === false || r.vanDe ? `<span class="pill ${r.dung === false ? "bad" : "warn"}">AI: ${u.esc(r.vanDe || "có vấn đề")}${r.goiY ? " – gợi ý: " + u.esc(r.goiY) : ""}</span>` : `<span class="pill ok">AI: không thấy vấn đề</span>`;
          });
          return `Đã gắn kết quả rà soát cho ${n} câu.`;
        }
      });
    };
  }

  /* ---------- Nguồn và bản quyền ---------- */
  async function tabNguon() {
    const srcs = await S().get("nh/src/truong").then((v) => Object.values(v || {})).catch(() => []);
    const dyn = await dynAll();
    const byType = {}, byXm = {};
    dyn.forEach((q) => {
      const n = q.nguon || {};
      byType[n.loai || "?"] = (byType[n.loai || "?"] || 0) + 1;
      byXm[n.xm || "chua"] = (byXm[n.xm || "chua"] || 0) + 1;
    });
    const can = NH.can("admin");
    tabEl().innerHTML = `<div class="card"><h2>Quy định về nguồn</h2>
      <p class="small">Mỗi câu hỏi, đề, học liệu đều lưu: tên nguồn, đường dẫn, tác giả/đơn vị, thời gian thu thập, loại giấy phép, phạm vi được khai thác, trạng thái xác minh bản quyền. Hệ thống phân biệt: ${T.nguon.map((n) => `<b>${u.esc(n.name.toLowerCase())}</b>`).join(", ")}.</p>
      <ul class="small"><li>Không sao chép hàng loạt nội dung có bản quyền từ SGK, sách tham khảo, đề thi thương mại, website khác.</li><li>Nội dung AI tạo mới được gắn nhãn “AI tạo”, tách biệt với tài liệu chính thức và không được ghi là đề của Bộ GD&ĐT.</li><li>Dữ liệu “chỉ tham khảo” hoặc “hạn chế phân phối” không xuất được bản phát cho học sinh; nguồn “không đạt” không được dùng trong đề.</li><li>Văn bản quy phạm pháp luật, văn bản hành chính (VD công văn hướng dẫn, quyết định cấu trúc đề) không thuộc đối tượng bảo hộ quyền tác giả (Điều 15 Luật Sở hữu trí tuệ).</li></ul>
      <div class="nh-kpis"><div class="nh-kpi"><b>${IDX.n}</b><span>câu kho chung – nguồn: AI tạo mới (chưa xác minh chuyên môn)</span></div>${Object.entries(byType).map(([k, v]) => `<div class="nh-kpi"><b>${v}</b><span>câu kho trường/tổ/cá nhân – ${u.esc(NH.name("nguon", k) || "chưa ghi nguồn")}</span></div>`).join("")}${Object.entries(byXm).map(([k, v]) => `<div class="nh-kpi"><b>${v}</b><span>${u.esc(NH.name("xm", k))}</span></div>`).join("")}</div></div>
      <div class="card" style="margin-top:14px"><div class="row" style="justify-content:space-between"><h2 style="margin:0">Danh mục nguồn của trường</h2>${can ? `<button class="btn sm primary" id="sAdd">${ic("plus")} Thêm nguồn</button>` : ""}</div>
      ${srcs.length ? `<table class="nh-tbl" style="width:100%;margin-top:10px">${[["Tên nguồn", "Loại", "Tác giả / đơn vị", "Thu thập", "Giấy phép", "Phạm vi", "Xác minh", ""]].concat(srcs.map((s) => [s.ten, NH.name("nguon", s.loai), s.tacGia || "", s.luc || "", NH.name("phep", s.phep), (s.pham || []).map((p) => NH.name("pham", p)).join(", "), NH.name("xm", s.xm), s.id])).map((r, i) => `<tr>${r.map((c, j) => (i ? (j === 7 ? `<td>${can ? `<button class="btn sm ghost" data-sed="${u.esc(c)}">Sửa</button>` : ""}</td>` : `<td>${j === 0 && srcs[i - 1].url ? `<a href="${u.esc(srcs[i - 1].url)}" target="_blank" rel="noopener">${u.esc(c)}</a>` : u.esc(c)}</td>`) : `<th>${u.esc(c)}</th>`)).join("")}</tr>`).join("")}</table>` : `<p class="small muted" style="margin-top:8px">Chưa có nguồn nào trong danh mục. Khi nhập tài liệu từ một nguồn được phép (đề công khai của Sở, tài liệu có giấy phép…), quản trị dữ liệu ghi nguồn vào đây để dùng lại.</p>`}</div>`;
    const edit = (s0) => {
      const s = Object.assign({ loai: "cong-khai", phep: "chua-ro", xm: "chua", pham: ["day-hoc"], luc: u.isoDay(Date.now()) }, s0 || {});
      const m = u.modal(`<h2>${s0 ? "Sửa" : "Thêm"} nguồn</h2><div class="nh-form">
        <label class="w2">Tên nguồn<input id="nT" value="${u.esc(s.ten || "")}"></label><label class="w2">Đường dẫn<input id="nU" value="${u.esc(s.url || "")}"></label>
        <label>Loại<select id="nL">${T.nguon.map((x) => `<option value="${x.id}" ${x.id === s.loai ? "selected" : ""}>${u.esc(x.name)}</option>`).join("")}</select></label>
        <label>Tác giả / đơn vị<input id="nA" value="${u.esc(s.tacGia || "")}"></label><label>Thời gian thu thập<input id="nD" type="date" value="${u.esc(s.luc)}"></label>
        <label>Giấy phép<select id="nP">${T.phep.map((x) => `<option value="${x.id}" ${x.id === s.phep ? "selected" : ""}>${u.esc(x.name)}</option>`).join("")}</select></label>
        <label class="w2">Phạm vi được khai thác<select id="nR" multiple size="4">${T.phamViDung.map((x) => `<option value="${x.id}" ${(s.pham || []).includes(x.id) ? "selected" : ""}>${u.esc(x.name)}</option>`).join("")}</select></label>
        <label>Xác minh bản quyền<select id="nX">${T.xacMinh.map((x) => `<option value="${x.id}" ${x.id === s.xm ? "selected" : ""}>${u.esc(x.name)}</option>`).join("")}</select></label>
        <label class="w4">Ghi chú<input id="nG" value="${u.esc(s.ghiChu || "")}"></label></div>
        <div class="row" style="justify-content:flex-end;margin-top:12px">${s0 ? `<button class="btn ghost" id="nDel">Xoá</button>` : ""}<button class="btn primary" id="nOk">Lưu</button></div>`);
      const $ = (x) => u.$(x, m.el);
      $("#nOk").onclick = async () => {
        const o = Object.assign({}, s, { ten: $("#nT").value.trim(), url: $("#nU").value.trim(), loai: $("#nL").value, tacGia: $("#nA").value.trim(), luc: $("#nD").value, phep: $("#nP").value, pham: [...$("#nR").selectedOptions].map((o2) => o2.value), xm: $("#nX").value, ghiChu: $("#nG").value.trim() });
        if (!o.ten) return u.toast("Nhập tên nguồn.", "warn");
        try {
          await NH.saveDoc("src", o, "truong");
          m.close();
          render();
        } catch (e) {
          u.toast(e.message, "bad");
        }
      };
      if ($("#nDel")) $("#nDel").onclick = async () => (await NH.removeDoc("src", Object.assign({ _scope: "truong" }, s)), m.close(), render());
    };
    if (u.$("#sAdd")) u.$("#sAdd").onclick = () => edit(null);
    u.$$("[data-sed]").forEach((b) => (b.onclick = () => edit(srcs.find((s) => s.id === b.dataset.sed))));
  }

  /* ---------- Phân quyền ---------- */
  const toOf = (t) => (t.subjects || []).map((m) => (T.by.subj[m] || {}).to).find(Boolean) || "";
  async function tabQuyen() {
    if (!NH.can("roles") && !me.isQtdl) return (tabEl().innerHTML = noPerm("Phân quyền"));
    const [teachers, leaders, admins, qtdl, ro, sup, tos, cfg] = await Promise.all(["teachers", "leaders", "admins", "nh/role/qtdl", "nh/role/ro", "nh/role/super", "nh/to", "nh/cfg"].map((p) => S().get(p).then((v) => v || {}).catch(() => ({}))));
    const rows = Object.entries(teachers).map(([uid, t]) => ({ uid, t }));
    const canEdit = NH.can("roles");
    const canTo = me.isQtdl;
    tabEl().innerHTML = `<div class="card"><h2>Vai trò trong phân hệ Ngân hàng & đề</h2>
      <ul class="small"><li><b>Super Admin</b>: quản trị viên được đánh dấu – quản lí toàn bộ, kể cả phân quyền.</li><li><b>Admin</b>: quản trị viên hệ thống (trang Tài khoản).</li><li><b>Quản trị dữ liệu</b>: nhập, duyệt, phân phối dữ liệu ở mọi kho, quản lí nguồn.</li><li><b>Tổ trưởng chuyên môn</b>: kiểm duyệt câu hỏi các môn thuộc tổ mình; ghi vào kho trường.</li><li><b>Giáo viên</b>: dùng ngân hàng, tạo nội dung riêng, đóng góp vào kho tổ (chờ duyệt).</li><li><b>Chỉ xem, khai thác</b>: tìm, xem, xuất, lưu bộ sưu tập; không ghi vào kho dùng chung.</li></ul>
      <p class="small muted">Phân quyền được kiểm tra ở máy chủ Firebase theo luật bảo mật đi kèm (firebase/database.rules.json) – chỉ ẩn nút ở giao diện thì không đủ.</p>
      ${canEdit ? `<div class="nh-pick"><b class="small">Cấu hình môn → tổ (dùng cho quyền kiểm duyệt của tổ trưởng)</b> ${cfg.monTo ? `<span class="pill ok">đã có</span>` : `<span class="pill warn">chưa khởi tạo</span>`} <button class="btn sm" id="qCfg">${cfg.monTo ? "Cập nhật" : "Khởi tạo"} theo danh mục</button></div>` : ""}</div>
      <div class="card" style="margin-top:14px"><div class="row" style="justify-content:space-between"><h2 style="margin:0">Giáo viên (${rows.length})</h2>${canTo ? `<button class="btn sm" id="qToAll">Gán tổ theo môn dạy cho giáo viên chưa có tổ (${rows.filter((r) => !tos[r.uid] && toOf(r.t)).length})</button>` : ""}</div>
      <div style="overflow:auto"><table class="nh-tbl" style="width:100%"><tr><th>Giáo viên</th><th>Môn</th><th>Vai trò hệ thống</th><th>Tổ</th><th>Quản trị dữ liệu</th><th>Chỉ xem</th><th>Super Admin</th></tr>
      ${rows.map(({ uid, t }) => `<tr><td>${u.esc(t.name || t.acc || uid)}<div class="tiny muted">${u.esc(t.acc || "")}</div></td><td class="small">${u.esc((t.subjects || []).map((m) => NH.subjShort(m)).join(", "))}</td><td class="small">${admins[uid] ? "Admin" : leaders[uid] ? "Tổ trưởng" : "Giáo viên"}</td>
        <td><select data-to="${uid}" ${canTo ? "" : "disabled"}><option value="">—</option>${T.to.map((x) => `<option value="${x.id}" ${tos[uid] === x.id ? "selected" : ""}>${u.esc(x.name)}</option>`).join("")}</select></td>
        <td><input type="checkbox" data-r="qtdl" data-u="${uid}" ${qtdl[uid] ? "checked" : ""} ${canEdit ? "" : "disabled"}></td><td><input type="checkbox" data-r="ro" data-u="${uid}" ${ro[uid] ? "checked" : ""} ${canEdit && !admins[uid] ? "" : "disabled"}></td><td><input type="checkbox" data-r="super" data-u="${uid}" ${sup[uid] ? "checked" : ""} ${canEdit && admins[uid] && me.isSuper ? "" : "disabled"}></td></tr>`).join("")}</table></div></div>`;
    if (u.$("#qToAll"))
      u.$("#qToAll").onclick = async () => {
        const todo = rows.filter((r) => !tos[r.uid] && toOf(r.t));
        for (const r of todo) await S().set(`nh/to/${r.uid}`, toOf(r.t));
        NH.log("role.to", "nhiều giáo viên", `gán tổ theo môn dạy cho ${todo.length} giáo viên`);
        u.toast(`Đã gán tổ cho ${todo.length} giáo viên.`, "ok");
        render();
      };
    u.$$("[data-to]").forEach(
      (s) =>
        (s.onchange = async () => {
          await S().set(`nh/to/${s.dataset.to}`, s.value || null);
          NH.log("role.to", s.dataset.to, s.value);
          u.toast("Đã lưu tổ.", "ok");
        })
    );
    if (!canEdit) return;
    if (u.$("#qCfg"))
      u.$("#qCfg").onclick = async () => {
        await S().set("nh/cfg/monTo", Object.fromEntries(T.subjects.map((s) => [s.id, s.to])));
        NH.log("cfg.monTo", "nh/cfg/monTo", "khởi tạo theo danh mục");
        u.toast("Đã lưu cấu hình môn → tổ.", "ok");
        render();
      };
    u.$$("[data-r]").forEach(
      (c) =>
        (c.onchange = async () => {
          try {
            await S().set(`nh/role/${c.dataset.r}/${c.dataset.u}`, c.checked ? true : null);
            NH.log("role." + c.dataset.r, c.dataset.u, c.checked ? "bật" : "tắt");
            u.toast("Đã lưu vai trò.", "ok");
          } catch (e) {
            c.checked = !c.checked;
            u.toast("Không lưu được: " + e.message, "bad");
          }
        })
    );
  }

  /* ---------- Nhật ký ---------- */
  async function tabLog() {
    if (!me.isQtdl && !me.isLeader) return (tabEl().innerHTML = noPerm("Nhật ký thao tác"));
    const v = await S().get("nh/log").catch(() => null);
    const arr = Object.values(v || {}).sort((a, b) => (b.at || 0) - (a.at || 0)).slice(0, 400);
    const A = { "q.create": "Tạo câu hỏi", "q.edit": "Sửa câu hỏi", "q.delete": "Xoá câu hỏi", "q.status": "Đổi trạng thái", "q.export": "Xuất câu hỏi", import: "Nhập hàng loạt", "de.save": "Lưu đề", "de.delete": "Xoá đề", "ws.save": "Lưu phiếu", "ws.delete": "Xoá phiếu", "mt.save": "Lưu ma trận", "mt.delete": "Xoá ma trận", "hl.save": "Lưu học liệu", "hl.delete": "Xoá học liệu", "src.save": "Lưu nguồn", "src.delete": "Xoá nguồn", "role.qtdl": "Vai trò quản trị dữ liệu", "role.ro": "Vai trò chỉ xem", "role.super": "Super Admin", "role.to": "Gán tổ", "cfg.monTo": "Cấu hình môn → tổ", restore: "Phục hồi dữ liệu" };
    tabEl().innerHTML = `<div class="card"><h2>Nhật ký thao tác quan trọng (${arr.length} gần nhất)</h2><input id="lF" placeholder="Lọc theo người, thao tác, mã…" style="width:100%;margin-bottom:8px"><div style="overflow:auto"><table class="nh-tbl" style="width:100%" id="lT"></table></div></div>`;
    const draw = () => {
      const f = NH.fold(u.$("#lF").value);
      const rows = arr.filter((x) => !f || NH.fold([x.name, A[x.a] || x.a, x.t, x.d].join(" ")).includes(f));
      u.$("#lT").innerHTML = `<tr><th>Thời gian</th><th>Người</th><th>Thao tác</th><th>Đối tượng</th><th>Chi tiết</th></tr>` + rows.map((x) => `<tr><td class="small">${x.at ? u.fmtDateTime(x.at) : ""}</td><td class="small">${u.esc(x.name || "")}</td><td class="small">${u.esc(A[x.a] || x.a)}</td><td class="tiny">${u.esc(x.t || "")}</td><td class="small">${u.esc(x.d || "")}</td></tr>`).join("");
    };
    u.$("#lF").oninput = u.debounce(draw, 200);
    draw();
  }

  /* ---------- Sao lưu, phục hồi ---------- */
  async function tabBackup() {
    const can = NH.can("admin");
    tabEl().innerHTML = `<div class="card"><h2>Sao lưu</h2>
      <p class="small">Tải về toàn bộ dữ liệu phân hệ trên Firebase mà thầy cô được đọc (kho trường, kho tổ, trạng thái kiểm duyệt, ma trận, đề, phiếu, học liệu, nguồn) và dữ liệu cá nhân. Kho chung hệ thống nằm trong mã nguồn nên không cần sao lưu ở đây.</p>
      <div class="row" style="gap:8px"><button class="btn primary" id="bkGo">${ic("download")} Tải bản sao lưu (.json)</button></div></div>
      <div class="card" style="margin-top:14px"><h2>Phục hồi</h2>${can ? `<p class="small">Chọn tệp sao lưu của Lesson 360°. Hệ thống hiện số bản ghi trước khi ghi; dữ liệu được <b>gộp</b> (ghi đè bản ghi cùng mã, không xoá bản ghi khác).</p><label class="btn">${ic("upload")} Chọn tệp sao lưu<input type="file" id="bkFile" hidden accept=".json"></label><div id="bkPrev" class="small" style="margin-top:8px"></div>` : `<p class="small muted">Chỉ quản trị dữ liệu được phục hồi dữ liệu dùng chung.</p>`}</div>`;
    u.$("#bkGo").onclick = async () => {
      const parts = {};
      const paths = ["nh/q/truong", "nh/st", "nh/rv", "nh/mt/truong", "nh/de/truong", "nh/ws/truong", "nh/hl/truong", "nh/src/truong", "nh/cfg"].concat(NH.readScopes().filter((s) => s.startsWith("to:")).flatMap((s) => ["q", "mt", "de", "ws", "hl"].map((k) => NH.base(k, s))));
      for (const p of paths) parts[p] = await S().get(p).catch(() => null);
      parts[`mine/${me.uid}/nh`] = await S().get(`mine/${me.uid}/nh`).catch(() => null);
      const blob = new Blob([JSON.stringify({ format: "l360-nh-backup/1", at: new Date().toISOString(), by: me.name, parts }, null, 1)], { type: "application/json" });
      u.downloadBlob(`SaoLuu_NganHang_${u.isoDay(Date.now())}.json`, blob);
      NH.log("backup", "", `${Object.keys(parts).length} nhánh`);
    };
    const f = u.$("#bkFile");
    if (f)
      f.onchange = async () => {
        try {
          const data = JSON.parse(await f.files[0].text());
          if (data.format !== "l360-nh-backup/1") throw new Error("Không phải tệp sao lưu của phân hệ Ngân hàng & đề.");
          const cnt = (v) => (v && typeof v === "object" ? Object.keys(v).length : 0);
          const keys = Object.keys(data.parts).filter((p) => data.parts[p] && !p.startsWith("mine/"));
          u.$("#bkPrev").innerHTML = `<p>Sao lưu lúc ${u.esc(data.at)} bởi ${u.esc(data.by || "")}:</p><ul>${keys.map((p) => `<li>${u.esc(p)}: ${cnt(data.parts[p])} mục</li>`).join("")}</ul><button class="btn primary" id="bkOk">Phục hồi (gộp)</button>`;
          u.$("#bkOk").onclick = async () => {
            if (!(await u.confirm("Ghi dữ liệu sao lưu vào Firebase (gộp, ghi đè bản ghi cùng mã)?", "Phục hồi"))) return;
            for (const p of keys) await S().update(p, data.parts[p]);
            NH.log("restore", "", keys.join(", "));
            NH.forget();
            u.toast("Đã phục hồi dữ liệu.", "ok");
          };
        } catch (e) {
          u.toast(e.message, "bad", 5000);
        }
      };
  }

  init().catch((e) => {
    console.error(e);
    app.innerHTML = `<main class="wrap"><div class="card"><h2>Chưa mở được trang Quản trị dữ liệu</h2><p>${u.esc(e.message || e)}</p></div></main>`;
  });
})();
