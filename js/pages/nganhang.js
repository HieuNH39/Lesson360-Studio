/* Trang Ngân hàng câu hỏi (lớp 6–12): lọc, tìm, xem, chọn nhiều, kiểm duyệt, soạn câu, bộ sưu tập, đưa vào đề / phiếu, xuất. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const ic = L360.icon;
  const NH = L360.NH;
  const app = u.$("#app");
  const LSK = "l360:nh:bank";
  const PAGE = 30;
  let teacher = null, me = null, T = null, IDX = null;
  const pick = new URLSearchParams(location.search).get("pick"); // chọn câu rồi quay về Tạo đề / Phiếu
  const st = Object.assign(
    { lop: 10, mon: "lich-su", f: { cd: [], bai: [], md: [], dang: [], dk: [], st: [], nguon: [], scope: [], text: "", sort: "cd", hk: "0", tl: false }, shown: PAGE },
    (() => {
      try {
        return JSON.parse(localStorage.getItem(LSK) || "{}");
      } catch (e) {
        return {};
      }
    })()
  );
  st.shown = PAGE;
  let sh = null, list = [];
  const sel = new Map(); // id → {id, sh}
  const save = () => {
    try {
      localStorage.setItem(LSK, JSON.stringify({ lop: st.lop, mon: st.mon, f: Object.assign({}, st.f, { text: "" }) }));
    } catch (e) {}
  };
  const qp = new URLSearchParams(location.search);
  if (qp.get("lop")) st.lop = Number(qp.get("lop"));
  if (qp.get("mon")) st.mon = qp.get("mon");
  if (qp.get("cd")) st.f.cd = [qp.get("cd")];

  async function init() {
    teacher = await L360.Auth.requireTeacher(app, { title: "Đăng nhập để dùng Ngân hàng câu hỏi" });
    app.innerHTML = L360.shell.topbar(`${L360.shell.modeBadge()}${L360.shell.userMenu(teacher)}`, { sub: "Ngân hàng câu hỏi", nav: "nganhang" }) + `<main class="wrap"><p class="muted">Đang tải ngân hàng câu hỏi…</p></main>`;
    T = await NH.tax();
    me = await NH.me(teacher);
    IDX = await NH.index();
    if (!NH.okGrade(st.lop)) st.lop = 10;
    if (!localStorage.getItem(LSK) && me.subjects.length) {
      const m = me.subjects.find((s) => T.by.subj[s]);
      if (m) st.mon = m;
    }
    if (!NH.subjectsFor(st.lop).some((s) => s.id === st.mon)) st.mon = NH.subjectsFor(st.lop)[0].id;
    await load();
  }
  async function load(force) {
    sh = await NH.loadShard(st.mon, st.lop, { force });
    const valid = new Set((sh.cd || []).map((c) => c.id));
    st.f.cd = st.f.cd.filter((x) => valid.has(x));
    st.f.bai = st.f.bai.filter((b) => (sh.cd || []).some((c) => c.bai.some((x) => x.id === b)));
    render();
  }
  const cdOrder = () => Object.fromEntries((sh.cd || []).map((c, i) => [c.id, i]));
  const hkOf = (q) => ((sh.cd || []).find((c) => c.id === q.cd) || {}).hk || 0;
  const filtered = () => NH.filter(sh.q, Object.assign({}, st.f, { cdOrder: cdOrder(), hkOf }));
  const count = (key, val) => sh.q.filter((q) => (key === "scope" ? (val === "to" ? String(q._scope).startsWith("to:") : q._scope === val) : key === "nguon" ? (q.nguon || {}).loai === val : key === "st" ? q._st === val : String(q[key]) === String(val))).length;
  const chips = (key, items) =>
    `<div class="nh-chips">${items
      .map(([v, label]) => {
        const c = count(key, v);
        return `<button class="nh-chip ${st.f[key].map(String).includes(String(v)) ? "on" : ""}" data-f="${key}" data-v="${u.esc(v)}">${u.esc(label)}<span class="c">${c}</span></button>`;
      })
      .join("")}</div>`;

  function sidebar() {
    const lvl = NH.capOf(st.lop);
    const subj = NH.subjectsFor(st.lop);
    const tcount = (id) => sh.q.filter((q) => q.cd === id).length;
    const bcount = (id) => sh.q.filter((q) => q.bai === id).length;
    return `<aside class="card nh-side" id="side">
      <div class="row nh-side-h" style="justify-content:space-between"><b>Bộ lọc</b><button class="btn ghost sm" id="fClear">Xoá lọc</button></div>
      <h3>Cấp học, lớp</h3>
      <div class="seg" id="fCap">${T.levels.map((l) => `<button data-cap="${l.id}" class="${lvl === l.id ? "on" : ""}">${l.name}</button>`).join("")}</div>
      <div class="nh-chips" style="margin-top:6px">${T.levels.find((l) => l.id === lvl).grades.map((g) => `<button class="nh-chip ${g === st.lop ? "on" : ""}" data-lop="${g}">Lớp ${g}</button>`).join("")}</div>
      <h3>Môn học</h3>
      <select id="fMon">${subj.map((s) => {
        const k = IDX.shards[NH.shardKey(s.id, st.lop)];
        return `<option value="${s.id}" ${s.id === st.mon ? "selected" : ""}>${u.esc(NH.subjName(s.id, st.lop))}${k ? ` (${k.n})` : " (0)"}</option>`;
      }).join("")}</select>
      <h3>Học kì</h3>
      <div class="seg" id="fHk">${[["0", "Cả năm"], ["1", "HK I"], ["2", "HK II"]].map(([v, t]) => `<button data-hk="${v}" class="${st.f.hk === v ? "on" : ""}">${t}</button>`).join("")}</div>
      <h3>Chủ đề, chương, bài</h3>
      <div class="nh-topics">${(sh.cd || []).length ? (sh.cd || []).map((c) => `<label><input type="checkbox" data-cd="${u.esc(c.id)}" ${st.f.cd.includes(c.id) ? "checked" : ""}><span>${u.esc(c.ten)}</span><span class="n">${tcount(c.id)}</span></label>${st.f.cd.includes(c.id) ? c.bai.map((b) => `<label class="sub"><input type="checkbox" data-bai="${u.esc(b.id)}" ${st.f.bai.includes(b.id) ? "checked" : ""}><span>${u.esc(b.ten)}</span><span class="n">${bcount(b.id)}</span></label>`).join("") : ""}`).join("") : `<p class="tiny muted" style="padding:6px">Chưa có danh mục chủ đề cho môn – lớp này.</p>`}</div>
      <h3>Mức độ nhận thức</h3>${chips("md", T.md.map((m) => [m.id, m.name]))}
      <h3>Dạng câu hỏi</h3>${chips("dang", T.dang.map((d) => [d.id, d.short]))}
      <h3>Độ khó</h3>${chips("dk", [1, 2, 3, 4, 5].map((k) => [k, "Mức " + k]))}
      <h3>Trạng thái kiểm duyệt</h3>${chips("st", T.status.map((s) => [s.id, s.name]))}
      <h3>Nguồn dữ liệu</h3>${chips("nguon", T.nguon.map((s) => [s.id, s.name.replace(/^(Do |Từ |Có |Chỉ |Hạn chế )/, (m) => m)]))}
      <h3>Kho</h3>${chips("scope", [["chung", "Kho chung"], ["truong", "Kho trường"], ["to", "Kho tổ"], ["mine", "Của tôi"]])}
      <label class="row nowrap small" style="margin-top:10px;gap:6px"><input type="checkbox" id="fTl" ${st.f.tl ? "checked" : ""}> Chỉ câu có tư liệu (bảng, biểu đồ, đoạn văn)</label>
      <h3>Bộ sách</h3>
      <select id="fBs"><option value="all">Mọi bộ sách</option>${T.series.map((s) => `<option value="${s.id}" ${st.f.bs === s.id ? "selected" : ""}>${u.esc(s.name)}</option>`).join("")}</select>
      <p class="tiny muted" style="margin-top:6px">${u.esc((T.by.series.kntt || {}).note || "")}</p>
    </aside>`;
  }
  function card(q) {
    const on = sel.has(q.id);
    const tl = q.tl && sh.tl[q.tl];
    return `<div class="nh-card ${on ? "sel" : ""}" data-q="${u.esc(q.id)}">
      <input type="checkbox" data-sel="${u.esc(q.id)}" ${on ? "checked" : ""} aria-label="Chọn câu">
      <div><div class="stem">${tl ? `<span class="pill brand" style="margin-right:4px">${u.esc(NH.name("tuLieu", tl.loai))}</span>` : ""}${NH.fmt(q.de)}</div>
        <div class="tags"><span>${u.esc(NH.name("dang", q.dang))}</span><span>${u.esc(NH.name("md", q.md))}</span><span>Độ khó ${q.dk}</span><span>${String(q.diem).replace(".", ",")} đ</span><span title="${u.esc(NH.topicName(sh, q.cd))}">${u.esc((NH.topicName(sh, q.cd) || "Chưa gắn chủ đề").slice(0, 48))}</span>${q.bai ? `<span>${u.esc(NH.lessonName(sh, q.cd, q.bai).split(".")[0])}</span>` : ""}</div></div>
      <div class="side">${NH.stBadge(q._st)}${NH.srcBadge(q.nguon)}<span class="tiny muted">${u.esc(NH.scopeName(q._scope))}</span></div>
    </div>`;
  }
  function render() {
    list = filtered();
    const total = IDX.n;
    const nShard = Object.keys(IDX.shards).length;
    const k = IDX.shards[NH.shardKey(st.mon, st.lop)];
    const dyn = sh.q.length - sh.seedN;
    app.innerHTML =
      L360.shell.topbar(`${L360.shell.modeBadge()}${L360.shell.userMenu(teacher)}`, { sub: "Ngân hàng câu hỏi", nav: "nganhang" }) +
      `<main class="wrap nh" style="max-width:1320px">
        <div class="row" style="justify-content:space-between;align-items:flex-end;margin-bottom:10px">
          <div><h1 style="margin-bottom:2px">Ngân hàng câu hỏi${pick ? ` <span class="pill accent">Chọn câu cho ${pick === "phieu" ? "phiếu" : "đề"}</span>` : ""}</h1>
          <p class="muted small" style="margin:0">Lớp 6–12 · Kho chung hiện có <b>${total}</b> câu thực tế ở ${nShard} môn – lớp (do AI soạn, chờ kiểm duyệt). ${u.esc(NH.subjName(st.mon, st.lop))} ${st.lop}: <b>${sh.seedN}</b> câu kho chung${dyn ? `, <b>${dyn}</b> câu kho trường/tổ/của tôi` : ""}${k ? ` · ${k.cdCo}/${k.nCd} chủ đề có câu hỏi` : ""}.</p></div>
          <div class="row" style="gap:6px"><button class="btn" id="bCols">${ic("folder")} Bộ sưu tập</button>${!me.ro ? `<button class="btn" id="bAi">${ic("spark")} AI soạn câu</button><button class="btn primary" id="bNew">${ic("plus")} Thêm câu hỏi</button>` : ""}</div>
        </div>
        <div class="nh-layout">${sidebar()}
          <section>
            <div class="nh-bar"><button class="btn sm nh-filter-toggle" id="fTog">${ic("layers")} Bộ lọc</button><input type="search" id="fText" placeholder="Tìm theo từ khoá trong câu hỏi, đáp án, lời giải… (không cần gõ dấu)" value="${u.esc(st.f.text)}">
              <select id="fSort" title="Sắp xếp">${[["cd", "Theo chủ đề, mức độ"], ["fit", "Phù hợp từ khoá"], ["new", "Mới tạo trước"], ["dkUp", "Dễ → khó"], ["dkDown", "Khó → dễ"]].map(([v, t]) => `<option value="${v}" ${st.f.sort === v ? "selected" : ""}>${t}</option>`).join("")}</select></div>
            <div class="row" style="justify-content:space-between;margin-bottom:8px"><span class="nh-count">Tìm thấy <b>${list.length}</b> câu${list.length !== sh.q.length ? ` / ${sh.q.length}` : ""}</span>
              <span class="row" style="gap:6px">${list.length ? `<button class="btn sm" id="selAll">Chọn tất cả ${list.length} câu theo bộ lọc</button>` : ""}${st.f.cd.length === 1 ? `<button class="btn sm ghost" id="selTopic">Chọn cả chủ đề</button>` : ""}</span></div>
            <div class="nh-list" id="list">${list.length ? list.slice(0, st.shown).map(card).join("") : emptyHtml()}</div>
            ${list.length > st.shown ? `<div class="nh-more"><button class="btn" id="more">Tải thêm (${list.length - st.shown} câu)</button></div>` : ""}
            <div id="tray"></div>
          </section>
        </div>
      </main>` +
      L360.shell.footer();
    L360.shell.bindUserMenu(teacher);
    bind();
    drawTray();
  }
  const emptyHtml = () =>
    sh.q.length
      ? `<div class="nh-empty">Không có câu nào khớp bộ lọc. <button class="btn sm ghost" id="fClear2">Xoá lọc</button></div>`
      : `<div class="nh-empty"><b>Chưa có câu hỏi cho ${u.esc(NH.subjName(st.mon, st.lop))} lớp ${st.lop}.</b><br>Thầy cô có thể thêm câu, nhập từ Word/Excel ở trang Quản trị dữ liệu, hoặc nhờ AI soạn.</div>`;

  function drawTray() {
    const el = u.$("#tray");
    if (!el) return;
    if (!sel.size) return (el.innerHTML = "");
    el.innerHTML = `<div class="nh-tray"><span>Đã chọn <b>${sel.size}</b> câu</span>
      ${pick ? `<button class="btn primary sm" id="tBack">${ic("check")} Đưa ${sel.size} câu về ${pick === "phieu" ? "Phiếu bài tập" : "Tạo đề"}</button>` : `<button class="btn primary sm" id="tExam">${ic("doc")} Đưa vào đề</button><button class="btn sm" id="tWs">${ic("note")} Tạo phiếu</button>`}
      <button class="btn sm" id="tView">Xem trước</button><button class="btn sm" id="tCol">${ic("folder")} Lưu vào bộ sưu tập</button><button class="btn sm" id="tExp">${ic("download")} Xuất</button>
      ${NH.can("review", { mon: st.mon, _scope: "chung" }) ? `<button class="btn sm" id="tRev">Kiểm duyệt</button>` : ""}<button class="btn ghost sm" id="tClr">Bỏ chọn</button></div>`;
    const $ = (s) => u.$(s, el);
    const refs = () => [...sel.values()];
    if ($("#tBack")) $("#tBack").onclick = () => (NH.handoff("pick:" + pick, refs()), (location.href = (pick === "phieu" ? "phieu.html" : "taode.html") + "?from=pick" + (location.search.includes("che-do=dien-tap") ? "&che-do=dien-tap" : "")));
    if ($("#tExam")) $("#tExam").onclick = () => (NH.handoff("taode-qs", { refs: refs(), mon: st.mon, lop: st.lop }), (location.href = "taode.html?from=nganhang" + dt()));
    if ($("#tWs")) $("#tWs").onclick = () => (NH.handoff("phieu-qs", { refs: refs(), mon: st.mon, lop: st.lop }), (location.href = "phieu.html?from=nganhang" + dt()));
    $("#tView").onclick = previewSel;
    $("#tCol").onclick = () => saveCol(refs());
    $("#tExp").onclick = () => exportDlg(refs());
    if ($("#tRev")) $("#tRev").onclick = bulkReview;
    $("#tClr").onclick = () => (sel.clear(), render());
  }
  const dt = () => (/che-do=dien-tap/.test(location.search) ? "&che-do=dien-tap" : "");

  function bind() {
    const $ = (s) => u.$(s);
    u.$$("[data-cap]").forEach((b) => (b.onclick = () => ((st.lop = b.dataset.cap === "thcs" ? 6 : 10), ensureMon(), resetTopics(), save(), load())));
    u.$$("[data-lop]").forEach((b) => (b.onclick = () => ((st.lop = Number(b.dataset.lop)), ensureMon(), resetTopics(), save(), load())));
    $("#fMon").onchange = (e) => ((st.mon = e.target.value), resetTopics(), save(), load());
    u.$$("[data-hk]").forEach((b) => (b.onclick = () => ((st.f.hk = b.dataset.hk), (st.shown = PAGE), save(), render())));
    u.$$("[data-cd]").forEach((c) => (c.onchange = () => (toggle(st.f.cd, c.dataset.cd), !c.checked && (st.f.bai = st.f.bai.filter((b) => !(sh.cd.find((x) => x.id === c.dataset.cd) || { bai: [] }).bai.some((x) => x.id === b))), (st.shown = PAGE), save(), render())));
    u.$$("[data-bai]").forEach((c) => (c.onchange = () => (toggle(st.f.bai, c.dataset.bai), (st.shown = PAGE), save(), render())));
    u.$$("[data-f]").forEach((b) => (b.onclick = () => (toggle(st.f[b.dataset.f], b.dataset.f === "dk" ? Number(b.dataset.v) : b.dataset.v), (st.shown = PAGE), save(), render())));
    $("#fTl").onchange = (e) => ((st.f.tl = e.target.checked), save(), render());
    $("#fBs").onchange = (e) => ((st.f.bs = e.target.value), save(), render());
    [$("#fClear"), $("#fClear2")].forEach((b) => b && (b.onclick = () => (Object.assign(st.f, { cd: [], bai: [], md: [], dang: [], dk: [], st: [], nguon: [], scope: [], text: "", hk: "0", tl: false, bs: "all" }), save(), render())));
    const ft = $("#fText");
    ft.oninput = u.debounce(() => {
      st.f.text = ft.value;
      st.shown = PAGE;
      const pos = ft.selectionStart;
      render();
      const f2 = u.$("#fText");
      f2.focus();
      f2.setSelectionRange(pos, pos);
    }, 280);
    $("#fSort").onchange = (e) => ((st.f.sort = e.target.value), save(), render());
    $("#fTog").onclick = () => $("#side").classList.toggle("collapsed");
    if (window.innerWidth <= 980 && !$("#side").dataset.init) $("#side").classList.add("collapsed");
    u.$$("[data-sel]").forEach((c) => (c.onclick = (e) => (e.stopPropagation(), toggleSel(c.dataset.sel))));
    u.$$(".nh-card").forEach((c) => (c.onclick = () => detail(sh.q.find((q) => q.id === c.dataset.q))));
    if ($("#more")) $("#more").onclick = () => ((st.shown += PAGE), render());
    if ($("#selAll")) $("#selAll").onclick = () => (list.forEach((q) => sel.set(q.id, { id: q.id, sh: NH.shardKey(q.mon, q.lop), sc: q._scope })), render());
    if ($("#selTopic")) $("#selTopic").onclick = () => (sh.q.filter((q) => q.cd === st.f.cd[0] && q._st !== "tuchoi" && q._st !== "ngung").forEach((q) => sel.set(q.id, { id: q.id, sh: NH.shardKey(q.mon, q.lop), sc: q._scope })), render());
    if ($("#bNew")) $("#bNew").onclick = () => L360.NHEdit.open({ lop: st.lop, mon: st.mon, cd: st.f.cd[0] || "", bai: st.f.bai[0] || "" }, { onSaved: () => load(true) });
    if ($("#bAi")) $("#bAi").onclick = aiGen;
    $("#bCols").onclick = colsDlg;
  }
  const toggle = (arr, v) => {
    const i = arr.map(String).indexOf(String(v));
    i >= 0 ? arr.splice(i, 1) : arr.push(v);
  };
  const ensureMon = () => {
    if (!NH.subjectsFor(st.lop).some((s) => s.id === st.mon)) st.mon = NH.subjectsFor(st.lop)[0].id;
  };
  const resetTopics = () => ((st.f.cd = []), (st.f.bai = []), (st.shown = PAGE));
  function toggleSel(id) {
    const q = sh.q.find((x) => x.id === id);
    if (sel.has(id)) sel.delete(id);
    else if (q) sel.set(id, { id, sh: NH.shardKey(q.mon, q.lop), sc: q._scope });
    const cardEl = u.$(`.nh-card[data-q="${CSS.escape(id)}"]`);
    if (cardEl) {
      cardEl.classList.toggle("sel", sel.has(id));
      cardEl.querySelector("input").checked = sel.has(id);
    }
    drawTray();
  }

  /* ---------- Chi tiết một câu ---------- */
  async function detail(q) {
    if (!q) return;
    const nguon = q.nguon || {};
    const iss = NH.validateQ(q);
    const canRev = NH.can("review", q);
    const canEdit = NH.can("edit", q);
    const stRec = q._scope !== "mine" ? (await NH.statusMap())[q.id] : null;
    const m = u.modal(
      `<div class="nh-detail"><div class="row" style="justify-content:space-between;margin-right:30px"><h2 style="margin:0">Câu hỏi · ${u.esc(NH.subjName(q.mon, q.lop))} ${q.lop}</h2><span class="row" style="gap:6px">${NH.stBadge(q._st)}${NH.srcBadge(nguon)}</span></div>
      <div class="nh-paper" style="margin-top:12px">${NH.qHtml(q, { ans: true, sol: true, sh })}</div>
      <dl class="kv">
        <dt>Chủ đề</dt><dd>${u.esc(NH.topicName(sh, q.cd) || "—")}</dd>
        <dt>Bài</dt><dd>${u.esc(NH.lessonName(sh, q.cd, q.bai) || "—")}</dd>
        <dt>Yêu cầu cần đạt</dt><dd>${u.esc(q.yc || "—")}</dd>
        <dt>Dạng · mức độ</dt><dd>${u.esc(NH.name("dang", q.dang))}${q.tl2 ? " (" + u.esc(NH.name("tuLuan", q.tl2)) + ")" : ""} · ${u.esc(NH.name("md", q.md))} (${u.esc(NH.mdName(q.md, "3m"))} theo CV 7991)</dd>
        <dt>Độ khó · điểm · thời gian</dt><dd>${q.dk}/5 · ${String(q.diem).replace(".", ",")} điểm · khoảng ${Math.round((q.tg || 0) / 6) / 10} phút</dd>
        ${q.nl && q.nl.length ? `<dt>Năng lực</dt><dd>${u.esc(q.nl.join("; "))}</dd>` : ""}
        <dt>Kho</dt><dd>${u.esc(NH.scopeName(q._scope))}${q.byName ? " · người tạo: " + u.esc(q.byName) : ""}</dd>
        <dt>Nguồn</dt><dd>${u.esc(NH.name("nguon", nguon.loai))}: ${u.esc(nguon.ten || "—")}${nguon.url ? ` · <a href="${u.esc(nguon.url)}" target="_blank" rel="noopener">mở nguồn</a>` : ""}${nguon.tacGia ? "<br>Tác giả / đơn vị: " + u.esc(nguon.tacGia) : ""}${nguon.luc ? "<br>Thời gian thu thập / tạo: " + u.esc(nguon.luc) : ""}</dd>
        <dt>Quyền sử dụng</dt><dd>${u.esc(NH.name("phep", nguon.phep) || "—")} · ${u.esc((nguon.pham || []).map((p) => NH.name("pham", p)).join(", ") || "—")} · ${u.esc(NH.name("xm", nguon.xm) || "—")}${nguon.ghiChu ? `<br><span class="tiny muted">${u.esc(nguon.ghiChu)}</span>` : ""}</dd>
        <dt>Kiểm duyệt</dt><dd>${stRec ? `${u.esc(NH.name("status", stRec.s))} – ${u.esc(stRec.name || "")} ${stRec.at ? u.fmtDateTime(stRec.at) : ""}${stRec.note ? "<br>Ghi chú: " + u.esc(stRec.note) : ""}` : "Chưa có người kiểm duyệt"} <button class="btn ghost sm" id="dHist">Lịch sử</button></dd>
        <dt>Mã câu</dt><dd class="tiny">${u.esc(q.id)}</dd>
      </dl>
      <div class="nh-issues">${iss.map((x) => `<div class="nh-issue ${x.lv}">${x.lv === "err" ? "Lỗi" : "Lưu ý"}: ${u.esc(x.msg)}</div>`).join("") || `<div class="nh-issue ok">Câu hỏi đủ thông tin bắt buộc.</div>`}</div>
      <div id="dRev"></div>
      <div class="row" style="justify-content:flex-end;gap:8px;margin-top:12px;flex-wrap:wrap">
        <button class="btn" id="dSel">${sel.has(q.id) ? "Bỏ chọn" : "Chọn câu này"}</button>
        ${!me.ro && q._scope !== "mine" ? `<button class="btn" id="dCopy">Sao chép về kho của tôi</button>` : ""}
        ${canEdit ? `<button class="btn" id="dDel">Xoá</button><button class="btn primary" id="dEdit">Sửa</button>` : ""}
      </div></div>`,
      { wide: true }
    );
    const $ = (s) => u.$(s, m.el);
    if (canRev) {
      $("#dRev").innerHTML = `<div class="nh-pick"><b class="small">Kiểm duyệt</b><div class="row" style="gap:6px;margin-top:6px"><input id="dNote" class="grow" placeholder="Ghi chú cho người soạn (tuỳ chọn)">${["duyet", "sua", "tuchoi", "ngung", "cxm"].map((s) => `<button class="btn sm ${s === "duyet" ? "ok" : ""}" data-rs="${s}">${u.esc(NH.name("status", s))}</button>`).join("")}</div></div>`;
      u.$$("[data-rs]", m.el).forEach(
        (b) =>
          (b.onclick = async () => {
            try {
              await NH.setStatus(q, b.dataset.rs, $("#dNote").value);
              u.toast(`Đã chuyển sang “${NH.name("status", b.dataset.rs)}”.`, "ok");
              m.close();
              render();
            } catch (e) {
              u.toast(e.message, "bad", 5000);
            }
          })
      );
    }
    $("#dHist").onclick = async () => {
      const h = await NH.history(q.id);
      u.modal(`<h2>Lịch sử kiểm duyệt</h2>${h.length ? `<table class="nh-tbl" style="width:100%">${[["Thời gian", "Người", "Trạng thái", "Ghi chú"]].concat(h.map((x) => [u.fmtDateTime(x.at), x.name || "", NH.name("status", x.s), x.note || ""])).map((r, i) => `<tr>${r.map((c) => (i ? `<td>${u.esc(c)}</td>` : `<th>${u.esc(c)}</th>`)).join("")}</tr>`).join("")}</table>` : `<p class="muted">Chưa có lượt kiểm duyệt nào.</p>`}`);
    };
    $("#dSel").onclick = () => (toggleSel(q.id), m.close());
    if ($("#dCopy"))
      $("#dCopy").onclick = async () => {
        try {
          await NH.copyToMine(q);
          u.toast("Đã sao chép về kho của tôi (trạng thái Chưa xác minh).", "ok");
          m.close();
          load(true);
        } catch (e) {
          u.toast(e.message, "bad", 5000);
        }
      };
    if ($("#dEdit")) $("#dEdit").onclick = () => (m.close(), L360.NHEdit.open(q, { onSaved: () => load(true) }));
    if ($("#dDel"))
      $("#dDel").onclick = async () => {
        if (!(await u.confirm("Xoá hẳn câu hỏi này khỏi " + NH.scopeName(q._scope) + "? Không hoàn tác được.", "Xoá"))) return;
        try {
          await NH.removeQ(q);
          sel.delete(q.id);
          m.close();
          load(true);
        } catch (e) {
          u.toast(e.message, "bad");
        }
      };
  }

  /* ---------- Xem trước, bộ sưu tập, xuất, duyệt hàng loạt ---------- */
  async function resolved(refs) {
    return (await NH.resolve(refs)).map(({ q, sh: s }) => ({ q, sh: s, tl: q.tl ? Object.assign({ _key: NH.shardKey(q.mon, q.lop) + ":" + q.tl }, s.tl[q.tl]) : null, topic: NH.topicName(s, q.cd) }));
  }
  async function previewSel() {
    const items = await resolved([...sel.values()]);
    const m = u.modal(`<h2>Xem trước ${items.length} câu</h2><label class="row nowrap small" style="gap:6px"><input type="checkbox" id="pAns"> Hiện đáp án và lời giải</label><div class="nh-paper" id="pv" style="margin-top:10px"></div>`, { wide: true });
    const draw = () => {
      const ans = u.$("#pAns", m.el).checked;
      const tlDone = new Set();
      u.$("#pv", m.el).innerHTML = items
        .map((it, i) => {
          const showTl = it.tl && !tlDone.has(it.tl._key);
          if (showTl) tlDone.add(it.tl._key);
          return `<div style="margin-bottom:14px">${NH.qHtml(it.q, { ans, sol: ans, num: i + 1, tl: showTl ? it.tl : null })}</div>`;
        })
        .join("");
    };
    u.$("#pAns", m.el).onchange = draw;
    draw();
  }
  async function saveCol(refs) {
    const cols = await NH.cols();
    const m = u.modal(`<h2>Lưu ${refs.length} câu vào bộ sưu tập</h2>
      <label class="small"><b>Chọn bộ sưu tập</b><select id="cSel" style="width:100%"><option value="">+ Tạo bộ sưu tập mới</option>${cols.map((c) => `<option value="${c.id}">${u.esc(c.ten)} (${Object.keys(c.q || {}).length} câu)</option>`).join("")}</select></label>
      <label class="small" style="display:block;margin-top:8px"><b>Tên bộ sưu tập</b><input id="cName" style="width:100%" placeholder="VD: Ôn tập giữa kì I – Lịch sử 10"></label>
      <div class="row" style="justify-content:flex-end;margin-top:14px"><button class="btn" data-close>Huỷ</button><button class="btn primary" id="cOk">Lưu</button></div>`);
    u.$("#cSel", m.el).onchange = (e) => (u.$("#cName", m.el).value = e.target.value ? cols.find((c) => c.id === e.target.value).ten : "");
    u.$("#cOk", m.el).onclick = async () => {
      const id = u.$("#cSel", m.el).value;
      const name = u.$("#cName", m.el).value.trim() || (id ? "" : "Bộ sưu tập " + u.fmtDate(Date.now()));
      try {
        await NH.addToCol(id, name, refs.map((r) => Object.assign({ kind: "q" }, r)));
        u.toast("Đã lưu vào bộ sưu tập.", "ok");
        m.close();
      } catch (e) {
        u.toast(e.message, "bad");
      }
    };
  }
  async function colsDlg() {
    const cols = await NH.cols();
    const m = u.modal(`<h2>Bộ sưu tập của tôi</h2>${cols.length ? `<div class="nh-list">${cols.map((c) => `<div class="nh-pick"><div class="h"><b>${u.esc(c.ten)}</b><span class="tiny muted">${Object.keys(c.q || {}).length} câu · ${Object.keys(c.hl || {}).length} học liệu · cập nhật ${u.fmtDate(c.up || c.at)}</span></div><div class="row" style="gap:6px"><button class="btn sm primary" data-open="${c.id}">Chọn các câu này</button><button class="btn sm ghost" data-del="${c.id}">Xoá bộ sưu tập</button></div></div>`).join("")}</div>` : `<p class="muted">Chưa có bộ sưu tập nào. Chọn câu hỏi rồi bấm “Lưu vào bộ sưu tập”.</p>`}`, { wide: true });
    u.$$("[data-open]", m.el).forEach(
      (b) =>
        (b.onclick = () => {
          const c = cols.find((x) => x.id === b.dataset.open);
          Object.entries(c.q || {}).forEach(([id, v]) => sel.set(id, { id, sh: v.sh, sc: v.sc }));
          m.close();
          drawTray();
          u.toast(`Đã chọn ${Object.keys(c.q || {}).length} câu của “${c.ten}”. Bấm Xem trước / Đưa vào đề / Tạo phiếu.`, "ok", 4000);
        })
    );
    u.$$("[data-del]", m.el).forEach(
      (b) =>
        (b.onclick = async () => {
          if (!(await u.confirm("Xoá bộ sưu tập này? Câu hỏi trong ngân hàng không bị xoá."))) return;
          await NH.removeCol(b.dataset.del);
          m.close();
          colsDlg();
        })
    );
  }
  async function exportDlg(refs) {
    const m = u.modal(`<h2>Xuất ${refs.length} câu hỏi</h2>
      <div class="nh-form">
        <label>Định dạng<select id="xF"><option value="docx">Word (.docx)</option><option value="pdf">PDF</option><option value="xlsx">Excel (.xlsx)</option><option value="json">Dữ liệu có cấu trúc (.json – nhập lại được)</option></select></label>
        <label>Dành cho<select id="xFor"><option value="hs">Học sinh (không đáp án)</option><option value="gv" selected>Giáo viên</option></select></label>
        <label class="w2">Tiêu đề<input id="xT" value="Câu hỏi ${u.esc(NH.subjName(st.mon, st.lop))} ${st.lop}"></label>
        <label class="row nowrap small w2" style="gap:6px;flex-direction:row"><input type="checkbox" id="xA" checked> Kèm đáp án</label>
        <label class="row nowrap small w2" style="gap:6px;flex-direction:row"><input type="checkbox" id="xS" checked> Kèm lời giải, hướng dẫn chấm</label>
        <label class="row nowrap small w2" style="gap:6px;flex-direction:row"><input type="checkbox" id="xM"> Kèm mức độ, dạng, chủ đề, YCCĐ</label>
        <label class="row nowrap small w2" style="gap:6px;flex-direction:row"><input type="checkbox" id="xN"> Kèm nguồn tham khảo</label>
        <label>Phông chữ<select id="xFont"><option>Times New Roman</option><option>Arial</option><option>Calibri</option></select></label>
        <label>Cỡ chữ<select id="xSize">${[11, 12, 13, 14].map((s) => `<option ${s === 12 ? "selected" : ""}>${s}</option>`).join("")}</select></label>
      </div>
      <p class="tiny muted" id="xNote"></p>
      <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" data-close>Huỷ</button><button class="btn primary" id="xGo">${ic("download")} Xuất tệp</button></div>`);
    const $ = (s) => u.$(s, m.el);
    const sync = () => {
      const hs = $("#xFor").value === "hs";
      ["#xA", "#xS", "#xM", "#xN"].forEach((s) => ($(s).disabled = hs));
      if (hs) ["#xA", "#xS", "#xM"].forEach((s) => ($(s).checked = false));
    };
    $("#xFor").onchange = sync;
    $("#xGo").onclick = async () => {
      const btn = $("#xGo");
      btn.disabled = true;
      btn.textContent = "Đang tạo tệp…";
      try {
        let items = await resolved(refs);
        const hs = $("#xFor").value === "hs";
        const blocked = items.filter((it) => it.q.nguon && ((it.q.nguon.pham && !it.q.nguon.pham.includes("phan-phoi") && hs) || it.q.nguon.loai === "han-che" || it.q.nguon.xm === "khong-dat"));
        if (blocked.length) {
          items = items.filter((it) => !blocked.includes(it));
          u.toast(`Đã bỏ ${blocked.length} câu không được phép phát cho học sinh / hạn chế phân phối.`, "warn", 5000);
        }
        const f = $("#xF").value;
        const name = $("#xT").value.trim() || "Cau_hoi";
        const fname = u.slug(name) || "cau-hoi";
        let blob;
        if (f === "xlsx") blob = await L360.NHX.questionsXlsx(items);
        else if (f === "json") blob = L360.NHX.questionsJson(items);
        else {
          const o = { title: name, subtitle: `${NH.subjName(st.mon, st.lop)} – lớp ${st.lop}`, answers: $("#xA").checked, solutions: $("#xS").checked, meta: $("#xM").checked, source: $("#xN").checked, keyTable: $("#xA").checked, answerLines: hs, font: $("#xFont").value, size: Number($("#xSize").value) };
          blob = await L360.NHX.questionsDocx(items, o);
          if (f === "pdf") blob = await L360.NHX.toPdf(blob, name);
        }
        u.downloadBlob(`${fname}.${f}`, blob);
        NH.log("q.export", `${items.length} câu`, f);
        m.close();
      } catch (e) {
        console.warn(e);
        u.toast("Chưa xuất được: " + (e.message || e), "bad", 6000);
        btn.disabled = false;
        btn.textContent = "Xuất tệp";
      }
    };
  }
  async function bulkReview() {
    const items = (await NH.resolve([...sel.values()])).map((x) => x.q).filter((q) => NH.can("review", q));
    if (!items.length) return u.toast("Không có câu nào trong phạm vi thầy cô được duyệt.", "warn");
    const m = u.modal(`<h2>Kiểm duyệt ${items.length} câu đã chọn</h2><p class="small muted">Câu thiếu đáp án, thiếu hướng dẫn chấm hoặc nguồn hạn chế sẽ không chuyển được sang “Đã kiểm duyệt”.</p>
      <input id="bNote" style="width:100%" placeholder="Ghi chú (tuỳ chọn)"><div class="row" style="gap:6px;margin-top:10px">${["duyet", "sua", "tuchoi", "ngung", "cxm"].map((s) => `<button class="btn sm ${s === "duyet" ? "ok" : ""}" data-bs="${s}">${u.esc(NH.name("status", s))}</button>`).join("")}</div><p class="small" id="bMsg"></p>`);
    u.$$("[data-bs]", m.el).forEach(
      (b) =>
        (b.onclick = async () => {
          let ok = 0;
          const fails = [];
          for (const q of items) {
            try {
              await NH.setStatus(q, b.dataset.bs, u.$("#bNote", m.el).value);
              ok++;
            } catch (e) {
              fails.push(e.message);
            }
          }
          u.$("#bMsg", m.el).innerHTML = `Đã cập nhật ${ok}/${items.length} câu.${fails.length ? `<br><span style="color:var(--bad)">${fails.length} câu chưa đổi được: ${u.esc(fails.slice(0, 3).join("; "))}</span>` : ""}`;
          render();
        })
    );
  }

  /* ---------- AI soạn câu hỏi ---------- */
  function aiGen() {
    const counts = {};
    const m = u.modal(`<h2>AI soạn câu hỏi – ${u.esc(NH.subjName(st.mon, st.lop))} ${st.lop}</h2>
      <div class="nh-form"><label class="w4">Chủ đề<select id="aCd" multiple size="5">${(sh.cd || []).map((c) => `<option value="${c.id}" ${st.f.cd.includes(c.id) ? "selected" : ""}>${u.esc(c.ten)}</option>`).join("")}</select></label></div>
      <div class="nh-mx" style="margin-top:8px"><table><tr><th>Dạng \\ mức</th>${T.md.map((x) => `<th>${x.name}</th>`).join("")}</tr>${T.dang.map((d) => `<tr><td class="l">${d.name}</td>${T.md.map((x) => `<td><input class="n" type="number" min="0" max="20" data-c="${d.id}|${x.id}" value="${d.id === "mcq" && x.id !== "VDC" ? 2 : d.id === "tf" && x.id === "TH" ? 1 : d.id === "essay" && x.id === "VD" ? 1 : 0}"></td>`).join("")}</tr>`).join("")}</table></div>
      <label class="small" style="display:block;margin-top:8px"><b>Yêu cầu thêm</b><input id="aEx" style="width:100%" placeholder="VD: có 1 câu khai thác bảng số liệu; gắn với thực tiễn địa phương Bắc Ninh"></label>
      <label class="small" style="display:block;margin-top:8px"><b>Lưu kết quả vào</b><select id="aSc">${NH.writableScopes().map((s) => `<option value="${s.id}">${u.esc(s.name)}</option>`).join("")}</select></label>
      <div id="aiBox" style="margin-top:10px"></div><div id="aRes"></div>`, { wide: true });
    const read = () => {
      u.$$("[data-c]", m.el).forEach((i) => (counts[i.dataset.c] = Number(i.value) || 0));
      return { cds: [...u.$("#aCd", m.el).selectedOptions].map((o) => o.value), extra: u.$("#aEx", m.el).value };
    };
    L360.NHAI.panel(u.$("#aiBox", m.el), {
      title: "Lời nhắc cho công cụ AI",
      prompt: () => {
        const r = read();
        return L360.NHAI.promptGen({ sh, cds: r.cds, counts, extra: r.extra });
      },
      onResult: async (data) => {
        const items = (data.items || data || []).map((raw) => L360.NHAI.normQ(raw, { mon: st.mon, lop: st.lop, sh }));
        const tls = {};
        (data.tl || []).map(L360.NHAI.normTl).filter(Boolean).forEach((t) => (tls[t.id] = t));
        if (!items.length) throw new Error("Không có câu hỏi nào trong kết quả.");
        const res = u.$("#aRes", m.el);
        const issues = items.map((q) => NH.validateQ(q).filter((x) => x.lv === "err"));
        res.innerHTML = `<h3 style="margin:12px 0 6px">Kết quả: ${items.length} câu (${issues.filter((x) => !x.length).length} câu hợp lệ)</h3>${items.map((q, i) => `<div class="nh-pick"><label class="row nowrap small" style="gap:6px"><input type="checkbox" data-take="${i}" ${issues[i].length ? "" : "checked"}> Lấy câu ${i + 1} ${NH.stBadge("ai")} ${q._flags.includes("cd") ? '<span class="pill warn">chưa rõ chủ đề</span>' : ""}</label>${NH.qHtml(q, { ans: true, sol: true, tl: q.tl ? tls[q.tl] : null })}${issues[i].map((x) => `<div class="nh-issue err">${u.esc(x.msg)}</div>`).join("")}</div>`).join("")}<div class="row" style="justify-content:flex-end"><button class="btn primary" id="aSave">Lưu các câu đã chọn</button></div>`;
        u.$("#aSave", m.el).onclick = async () => {
          const scope = u.$("#aSc", m.el).value;
          let ok = 0;
          for (const i of u.$$("[data-take]:checked", m.el).map((x) => +x.dataset.take)) {
            const q = Object.assign({}, items[i], { st: "ai", nguon: L360.NHAI.aiSource() });
            delete q._flags;
            if (q.tl && tls[q.tl]) q._tl = { [q.tl]: tls[q.tl] };
            try {
              await NH.saveQ(q, scope);
              ok++;
            } catch (e) {
              u.toast(`Câu ${i + 1}: ${e.message}`, "bad", 5000);
            }
          }
          u.toast(`Đã lưu ${ok} câu ở trạng thái AI đề xuất.`, "ok");
          m.close();
          load(true);
        };
        return `Đã đọc ${items.length} câu.`;
      }
    });
  }

  init().catch((e) => {
    console.error(e);
    app.innerHTML = `<main class="wrap"><div class="card"><h2>Chưa mở được Ngân hàng câu hỏi</h2><p>${u.esc(e.message || e)}</p></div></main>`;
  });
})();
