/* Trang Kho đề (lớp 6–12): tìm, lọc, xem trước, tải đề / đáp án / hướng dẫn chấm / ma trận / bản đặc tả, sao chép, dùng làm mẫu,
   trích câu hỏi vào ngân hàng, phân tích ma trận, tải đề có sẵn lên (ghi rõ nguồn và quyền sử dụng), kiểm duyệt đề. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const ic = L360.icon;
  const NH = L360.NH;
  const DE = () => L360.NHDE;
  const X = () => L360.NHX;
  const app = u.$("#app");
  let teacher = null, me = null, T = null;
  let docs = [];
  const f = { text: "", cap: "", lop: "", mon: "", loai: "", nam: "", hk: "", st: "", scope: "" };
  const ST = { nhap: ["Bản nháp", "muted"], cho: ["Chờ duyệt", "warn"], duyet: ["Đã duyệt", "ok"], tuchoi: ["Không duyệt", "bad"] };

  async function init() {
    teacher = await L360.Auth.requireTeacher(app, { title: "Đăng nhập để dùng Kho đề" });
    T = await NH.tax();
    me = await NH.me(teacher);
    await load();
  }
  async function load() {
    const seed = await fetch("data/nh/de.json", { cache: "no-cache" }).then((r) => (r.ok ? r.json() : { items: [] })).catch(() => ({ items: [] }));
    const dyn = await NH.listDocs("de").catch(() => []);
    docs = seed.items.map((d) => Object.assign(d, { _scope: "chung" })).concat(dyn);
    render();
  }
  const stBadge = (s) => `<span class="nh-st ${(ST[s] || ["", "muted"])[1]}">${u.esc((ST[s] || [s || "Bản nháp"])[0])}</span>`;
  const canDownload = (d) => {
    const n = d.nguon || {};
    if (d._scope === "mine" || d.by === me.uid || me.isQtdl) return true;
    if (n.xm === "khong-dat" || n.loai === "han-che") return false;
    if (n.phep === "chua-ro" || n.xm === "chua") return n.loai === "gv" || n.loai === "ai" || n.loai === "he-thong";
    return !(n.pham && n.pham.length && !n.pham.includes("tai-xuong") && !n.pham.includes("day-hoc"));
  };
  function filtered() {
    const words = NH.fold(f.text).split(/\s+/).filter(Boolean);
    return docs.filter((d) => {
      if (f.cap && NH.capOf(d.lop) !== f.cap) return false;
      if (f.lop && Number(d.lop) !== Number(f.lop)) return false;
      if (f.mon && d.mon !== f.mon) return false;
      if (f.loai && d.loai !== f.loai) return false;
      if (f.nam && d.nam !== f.nam) return false;
      if (f.hk && String(d.hk) !== f.hk) return false;
      if (f.st && (d.st || "nhap") !== f.st) return false;
      if (f.scope && !(f.scope === "to" ? String(d._scope).startsWith("to:") : d._scope === f.scope)) return false;
      if (words.length) {
        const t = NH.fold([d.ten, NH.subjShort(d.mon), d.lop, NH.name("loaiDe", d.loai), d.byName, (d.nguon || {}).ten].join(" "));
        if (!words.every((w) => t.includes(w))) return false;
      }
      return true;
    });
  }
  function render() {
    const list = filtered();
    const subj = f.lop ? NH.subjectsFor(Number(f.lop)) : T.subjects;
    app.innerHTML =
      L360.shell.topbar(`${L360.shell.modeBadge()}${L360.shell.userMenu(teacher)}`, { sub: "Kho đề", nav: "khode" }) +
      `<main class="wrap nh" style="max-width:1320px">
        <div class="row" style="justify-content:space-between;align-items:flex-end"><div><h1 style="margin-bottom:2px">Kho đề</h1><p class="muted small" style="margin:0">Lớp 6–12 · ${docs.length} đề thực tế (${docs.filter((d) => d._scope === "chung").length} đề tham khảo của kho chung, ${docs.filter((d) => d._scope !== "chung").length} đề của trường, tổ, cá nhân). Đề tải lên phải ghi rõ nguồn và quyền sử dụng.</p></div>
          <div class="row" style="gap:6px">${!me.ro ? `<button class="btn" id="kUp">${ic("upload")} Tải đề có sẵn lên</button>` : ""}<a class="btn primary" href="taode.html${dt(1)}">${ic("plus")} Tạo đề mới</a></div></div>
        <div class="card" style="margin-top:12px;padding:12px"><div class="row" style="gap:6px;flex-wrap:wrap">
          <input type="search" id="fT" placeholder="Tìm theo tên đề, môn, người tạo…" value="${u.esc(f.text)}" style="flex:1 1 240px">
          <select id="fCap"><option value="">Cấp học</option>${T.levels.map((l) => `<option value="${l.id}" ${f.cap === l.id ? "selected" : ""}>${l.name}</option>`).join("")}</select>
          <select id="fLop"><option value="">Lớp</option>${NH.GRADES.filter((g) => !f.cap || NH.capOf(g) === f.cap).map((g) => `<option ${String(g) === String(f.lop) ? "selected" : ""}>${g}</option>`).join("")}</select>
          <select id="fMon"><option value="">Môn</option>${subj.map((s) => `<option value="${s.id}" ${f.mon === s.id ? "selected" : ""}>${u.esc(s.name)}</option>`).join("")}</select>
          <select id="fLoai"><option value="">Loại đề</option>${T.loaiDe.map((x) => `<option value="${x.id}" ${f.loai === x.id ? "selected" : ""}>${u.esc(x.name)}</option>`).join("")}</select>
          <select id="fNam"><option value="">Năm học</option>${T.years.map((y) => `<option ${f.nam === y ? "selected" : ""}>${y}</option>`).join("")}</select>
          <select id="fHk"><option value="">Học kì</option><option value="1" ${f.hk === "1" ? "selected" : ""}>HK I</option><option value="2" ${f.hk === "2" ? "selected" : ""}>HK II</option></select>
          <select id="fSt"><option value="">Trạng thái</option>${Object.entries(ST).map(([k, v]) => `<option value="${k}" ${f.st === k ? "selected" : ""}>${v[0]}</option>`).join("")}</select>
          <select id="fSc"><option value="">Mọi kho</option>${[["chung", "Kho chung"], ["truong", "Kho trường"], ["to", "Kho tổ"], ["mine", "Của tôi"]].map(([k, t]) => `<option value="${k}" ${f.scope === k ? "selected" : ""}>${t}</option>`).join("")}</select>
        </div></div>
        <p class="nh-count" style="margin:10px 0">Tìm thấy <b>${list.length}</b> đề</p>
        <div class="nh-list">${list.map(card).join("") || `<div class="nh-empty">Chưa có đề nào khớp bộ lọc. Tạo đề từ ma trận ở trang Tạo đề, hoặc tải đề có sẵn lên.</div>`}</div>
      </main>` +
      L360.shell.footer();
    L360.shell.bindUserMenu(teacher);
    const $ = (s) => u.$(s);
    $("#fT").oninput = u.debounce(() => {
      f.text = $("#fT").value;
      const pos = $("#fT").selectionStart;
      render();
      $("#fT").focus();
      $("#fT").setSelectionRange(pos, pos);
    }, 250);
    [["#fCap", "cap"], ["#fLop", "lop"], ["#fMon", "mon"], ["#fLoai", "loai"], ["#fNam", "nam"], ["#fHk", "hk"], ["#fSt", "st"], ["#fSc", "scope"]].forEach(([s, k]) => ($(s).onchange = (e) => ((f[k] = e.target.value), k === "cap" && (f.lop = ""), render())));
    if ($("#kUp")) $("#kUp").onclick = upload;
    u.$$("[data-de]").forEach((c) => (c.onclick = () => detail(docs.find((d) => d.id === c.dataset.de && d._scope === c.dataset.sc))));
  }
  function card(d) {
    const nV = (d.versions || []).length;
    const nQ = d.versions && d.versions[0] ? d.versions[0].parts.reduce((a, p) => a + p.items.length, 0) : 0;
    return `<div class="nh-card" data-de="${u.esc(d.id)}" data-sc="${u.esc(d._scope)}" style="grid-template-columns:minmax(0,1fr) auto"><div><div class="stem"><b>${u.esc(d.ten || "Đề kiểm tra")}</b></div>
      <div class="tags"><span>${u.esc(NH.subjName(d.mon, d.lop))} ${d.lop}</span><span>${u.esc(NH.name("loaiDe", d.loai))}</span>${d.nam ? `<span>${u.esc(d.nam)}</span>` : ""}${d.hk ? `<span>HK ${d.hk === 2 ? "II" : "I"}</span>` : ""}<span>${d.tg || "?"} phút</span><span>${X().fmtPts(d.tongDiem || 10)} điểm</span><span>${nQ} câu</span><span>${nV} mã đề</span>${d.mt ? "<span>có ma trận, đặc tả</span>" : ""}</div></div>
      <div class="side">${stBadge(d.st)}${d.draft ? `<span class="nh-st ai" title="Đề có câu chưa kiểm duyệt">Có câu chưa duyệt</span>` : ""}${NH.srcBadge(d.nguon)}<span class="tiny muted">${u.esc(NH.scopeName(d._scope))}${d.byName ? " · " + u.esc(d.byName) : ""}</span></div></div>`;
  }
  const dt = (first) => (/che-do=dien-tap/.test(location.search) ? (first ? "?" : "&") + "che-do=dien-tap" : "");
  // Dựng lại các mã đề từ bản lưu.
  const hydrate = (d) =>
    (d.versions || []).map((v) => ({
      code: v.code,
      parts: v.parts.map((p) => ({ ten: p.ten, dang: p.dang, items: p.items.map((it) => ({ q: Object.assign({}, d.qs[it.id]), perm: it.perm, tl: it.tl ? Object.assign({ _key: it.tl }, (d.tls || {})[it.tl]) : null, cell: it.cell })).filter((it) => it.q && it.q.de) }))
    }));

  /* ---------- Chi tiết ---------- */
  function detail(d) {
    if (!d) return;
    const vers = hydrate(d);
    const n = d.nguon || {};
    const canDl = canDownload(d);
    const canEdit = d._scope !== "chung" && (d.by === me.uid || me.isQtdl || (d._scope === "mine"));
    const canRev = d._scope !== "chung" && d._scope !== "mine" && (me.isQtdl || (me.isLeader && NH.toOfSubject(d.mon) === me.to));
    const m = u.modal(`<div class="nh-detail"><div class="row" style="justify-content:space-between;margin-right:30px"><h2 style="margin:0">${u.esc(d.ten || "Đề kiểm tra")}</h2><span class="row" style="gap:6px">${stBadge(d.st)}${NH.srcBadge(n)}</span></div>
      <dl class="kv"><dt>Môn, lớp</dt><dd>${u.esc(NH.subjName(d.mon, d.lop))} – lớp ${d.lop} (${d.lop <= 9 ? "THCS" : "THPT"})</dd><dt>Loại đề</dt><dd>${u.esc(NH.name("loaiDe", d.loai))}${d.nam ? " · năm học " + u.esc(d.nam) : ""}${d.hk ? " · học kì " + (d.hk === 2 ? "II" : "I") : ""}</dd>
        <dt>Thời lượng, điểm</dt><dd>${d.tg || "?"} phút · ${X().fmtPts(d.tongDiem || 10)} điểm · ${vers.length} mã đề</dd>
        <dt>Nguồn</dt><dd>${u.esc(NH.name("nguon", n.loai))}: ${u.esc(n.ten || "—")}${n.url ? ` · <a href="${u.esc(n.url)}" target="_blank" rel="noopener">mở nguồn</a>` : ""}${n.tacGia ? "<br>Tác giả / đơn vị: " + u.esc(n.tacGia) : ""}${n.luc ? "<br>Thời gian: " + u.esc(n.luc) : ""}</dd>
        <dt>Quyền sử dụng</dt><dd>${u.esc(NH.name("phep", n.phep) || "—")} · ${u.esc((n.pham || []).map((p) => NH.name("pham", p)).join(", ") || "—")} · ${u.esc(NH.name("xm", n.xm) || "—")}${canDl ? "" : `<br><b style="color:var(--bad)">Chưa được phép tải xuống</b> – chờ quản trị dữ liệu xác minh bản quyền.`}</dd>
        ${d.draft ? `<dt>Lưu ý</dt><dd style="color:var(--c-warn)">Đề có câu hỏi chưa kiểm duyệt (AI đề xuất / chờ duyệt) – chỉ là bản nháp.</dd>` : ""}
        ${(d.checks || []).length ? `<dt>Kiểm tra lúc lưu</dt><dd class="small">${d.checks.map((x) => u.esc(x)).join("<br>")}</dd>` : ""}
        ${d.rv ? `<dt>Duyệt</dt><dd>${u.esc(d.rv.name || "")} – ${u.esc((ST[d.rv.s] || [d.rv.s])[0])}${d.rv.note ? ": " + u.esc(d.rv.note) : ""}</dd>` : ""}</dl>
      <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px">
        <select id="dV">${vers.map((v, i) => `<option value="${i}">Mã ${u.esc(v.code)}</option>`).join("")}</select><label class="row nowrap small" style="gap:6px"><input type="checkbox" id="dA"> Hiện đáp án</label>
        <select id="dF"><option value="docx">Word</option><option value="pdf">PDF</option></select>
        <button class="btn sm" id="dDe" ${canDl ? "" : "disabled"}>${ic("download")} Tải đề</button><button class="btn sm" id="dKey" ${canDl ? "" : "disabled"}>Đáp án + HDC</button>${d.mt ? `<button class="btn sm" id="dMt" ${canDl ? "" : "disabled"}>Ma trận</button><button class="btn sm" id="dSp" ${canDl ? "" : "disabled"}>Bản đặc tả</button>` : `<button class="btn sm" id="dAna">Phân tích ma trận</button>`}
      </div>
      <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px">${!me.ro ? `<button class="btn sm" id="dTpl">Dùng làm mẫu tạo đề mới</button>${d._scope !== "mine" && canDl ? `<button class="btn sm" id="dCopy">Sao chép về kho của tôi</button>` : ""}${d.src !== "bank" ? `<button class="btn sm" id="dEx">Trích câu hỏi vào ngân hàng</button>` : ""}` : ""}${canRev ? `<input id="dNote" placeholder="Ghi chú duyệt" style="flex:1 1 160px"><button class="btn sm ok" data-rv="duyet">Duyệt đề</button><button class="btn sm" data-rv="tuchoi">Không duyệt</button>` : ""}${canEdit ? `<button class="btn sm ghost" id="dDel">Xoá đề</button>` : ""}</div>
      <div id="dX"></div>
      <div class="nh-paper" id="dPv" style="margin-top:12px"></div></div>`, { wide: true });
    const $ = (s) => u.$(s, m.el);
    const pv = () => {
      const v = vers[Number($("#dV").value)] || vers[0];
      if (!v) return ($("#dPv").innerHTML = `<p class="muted">Đề không có câu hỏi.</p>`);
      let k = 0;
      const tlDone = new Set();
      const ans = $("#dA").checked;
      $("#dPv").innerHTML = v.parts.filter((p) => p.items.length).map((p) => `<p><b>${u.esc(p.ten)}</b></p>${p.items.map((it) => {
        k++;
        const q = Object.assign({}, it.q);
        if (it.perm && (q.dang === "mcq" || q.dang === "multi")) {
          const L = "ABCDEFGH";
          q.pa = it.perm.map((i) => it.q.pa[i]);
          q.da = q.dang === "mcq" ? L[it.perm.indexOf(L.indexOf(it.q.da))] : (it.q.da || []).map((l) => L[it.perm.indexOf(L.indexOf(l))]);
        }
        const showTl = it.tl && !tlDone.has(it.tl._key);
        if (showTl) tlDone.add(it.tl._key);
        return `<div style="margin-bottom:10px">${NH.qHtml(q, { ans, sol: ans, num: k, tl: showTl ? it.tl : null })}</div>`;
      }).join("")}`).join("");
    };
    $("#dV").onchange = pv;
    $("#dA").onchange = pv;
    pv();
    const xo = { school: d.truong, so: d.so };
    const out = async (name, blobP) => {
      let b = await blobP;
      const pdf = $("#dF").value === "pdf";
      if (pdf) b = await X().toPdf(b, name);
      u.downloadBlob(`${name}.${pdf ? "pdf" : "docx"}`, b);
      NH.log("de.download", d.id, name);
    };
    const run = (fn) => async (e) => {
      const b = e.currentTarget;
      b.disabled = true;
      try {
        await fn();
      } catch (err) {
        console.warn(err);
        u.toast("Chưa tạo được tệp: " + (err.message || err), "bad", 5000);
      }
      b.disabled = false;
    };
    $("#dDe").onclick = run(() => out(`De_${u.slug(d.ten || "de")}_Ma${vers[Number($("#dV").value)].code}`, X().examDocx(d, vers[Number($("#dV").value)], xo)));
    $("#dKey").onclick = run(() => out(`Dap_an_${u.slug(d.ten || "de")}`, X().keyDocx(d, vers, xo)));
    if ($("#dMt")) $("#dMt").onclick = run(() => out(`Ma_tran_${u.slug(d.ten || "de")}`, X().matrixDocx(d.mt, xo)));
    if ($("#dSp")) $("#dSp").onclick = run(() => out(`Ban_dac_ta_${u.slug(d.ten || "de")}`, X().specDocx(d.mt, xo)));
    if ($("#dAna"))
      $("#dAna").onclick = async () => {
        const sh = await NH.loadShard(d.mon, d.lop).catch(() => null);
        const mt = DE().matrixFromExam({ versions: vers, mon: d.mon, lop: d.lop, ten: d.ten, tg: d.tg, tongDiem: d.tongDiem }, sh);
        const missing = vers[0].parts.flatMap((p) => p.items).filter((it) => !it.q.cd || !it.q.md).length;
        const mr = X().matrixRows(mt);
        $("#dX").innerHTML = `<div class="nh-pick" style="margin-top:10px"><b>Ma trận phân tích từ đề</b>${missing ? `<p class="small" style="color:var(--c-warn)">${missing} câu chưa gắn chủ đề hoặc mức độ – ma trận chưa đầy đủ; hãy trích câu hỏi vào ngân hàng và phân loại trước.</p>` : ""}
          <div class="nh-mx"><table><tr><th>Chủ đề</th>${mr.parts.map((p) => `<th colspan="${mr.lvs.length}">${u.esc(p.ten)}</th>`).join("")}</tr><tr><th></th>${mr.parts.map(() => mr.lvs.map((l) => `<th>${u.esc(l.name)}</th>`).join("")).join("")}</tr>${mt.rows.map((r) => `<tr><td class="l">${u.esc(r.ten)}</td>${mr.parts.map((p, pi) => mr.lvs.map((l) => `<td>${r.cells[`${pi}|${l.id}`] || ""}</td>`).join("")).join("")}</tr>`).join("")}</table></div>
          ${!me.ro ? `<button class="btn sm" id="dMtSave" style="margin-top:6px">Lưu ma trận này</button>` : ""}</div>`;
        if (u.$("#dMtSave", m.el)) u.$("#dMtSave", m.el).onclick = async () => (await NH.saveDoc("mt", mt, "mine"), u.toast("Đã lưu ma trận vào kho của tôi.", "ok"));
      };
    if ($("#dTpl")) $("#dTpl").onclick = () => (NH.handoff("taode-de", { exam: Object.assign({}, d, { versions: vers.map((v) => ({ code: v.code, parts: v.parts.map((p) => ({ ten: p.ten, dang: p.dang, items: p.items.map((it) => ({ q: { id: it.q.id, mon: it.q.mon, lop: it.q.lop } })) })) })) }) }), (location.href = "taode.html?from=khode" + dt()));
    if ($("#dCopy"))
      $("#dCopy").onclick = async () => {
        try {
          await NH.saveDoc("de", Object.assign({}, d, { id: "", _scope: "", st: "nhap", from: d.id }), "mine");
          u.toast("Đã sao chép đề về kho của tôi.", "ok");
          m.close();
          load();
        } catch (e) {
          u.toast(e.message, "bad");
        }
      };
    if ($("#dEx")) $("#dEx").onclick = () => extract(d, vers, m);
    u.$$("[data-rv]", m.el).forEach((b) => (b.onclick = async () => {
      try {
        await NH.saveDoc("de", Object.assign({}, d, { st: b.dataset.rv, rv: { s: b.dataset.rv, by: me.uid, name: me.name, at: Date.now(), note: $("#dNote").value } }), d._scope);
        NH.log("de.review", d.id, b.dataset.rv);
        u.toast("Đã cập nhật trạng thái đề.", "ok");
        m.close();
        load();
      } catch (e) {
        u.toast(e.message, "bad", 5000);
      }
    }));
    if ($("#dDel"))
      $("#dDel").onclick = async () => {
        if (!(await u.confirm("Xoá đề này khỏi " + NH.scopeName(d._scope) + "?", "Xoá"))) return;
        await NH.removeDoc("de", d);
        m.close();
        load();
      };
  }
  // Trích câu hỏi của đề vào ngân hàng (trạng thái Chờ duyệt / Chưa xác minh – cần kiểm duyệt).
  async function extract(d, vers, m) {
    const items = vers[0].parts.flatMap((p) => p.items);
    const scopes = NH.writableScopes();
    const box = u.$("#dX", m.el);
    box.innerHTML = `<div class="nh-pick" style="margin-top:10px"><b>Trích ${items.length} câu vào ngân hàng</b><p class="small muted">Câu được ghi kèm nguồn của đề; vào kho dùng chung ở trạng thái “Chờ duyệt”, vào kho cá nhân ở trạng thái “Chưa xác minh”. Câu chưa có mức độ hoặc chủ đề cần phân loại ở trang Quản trị dữ liệu → Kiểm duyệt.</p>
      <div class="row" style="gap:6px"><select id="eSc">${scopes.map((s) => `<option value="${s.id}">${u.esc(s.name)}</option>`).join("")}</select><select id="eMd"><option value="">Mức độ mặc định cho câu chưa có…</option>${T.md.map((x) => `<option value="${x.id}">${x.name}</option>`).join("")}</select><button class="btn sm primary" id="eGo">Trích câu hỏi</button></div><p class="small" id="eMsg"></p></div>`;
    u.$("#eGo", box).onclick = async () => {
      const scope = u.$("#eSc", box).value, md = u.$("#eMd", box).value;
      const n0 = d.nguon || {};
      if (scope !== "mine" && (n0.phep === "chua-ro" || n0.xm === "chua") && n0.loai !== "gv" && n0.loai !== "ai" && n0.loai !== "he-thong") {
        if (!(await u.confirm("Nguồn đề chưa xác minh bản quyền. Vẫn đưa câu hỏi vào kho dùng chung (trạng thái chờ duyệt)?", "Vẫn trích"))) return;
      }
      let ok = 0;
      const fails = [];
      for (const it of items) {
        const q = Object.assign({}, it.q, { id: "", _scope: "", st: scope === "mine" ? "cxm" : "cho", nguon: Object.assign({}, n0, { ghiChu: `Trích từ đề “${d.ten || ""}”` }) });
        if (!q.md && md) q.md = md;
        if (it.tl) q._tl = { [it.tl.id || "t1"]: Object.fromEntries(Object.entries(it.tl).filter(([k]) => k[0] !== "_")) };
        try {
          await NH.saveQ(q, scope);
          ok++;
        } catch (e) {
          fails.push(e.message);
        }
      }
      u.$("#eMsg", box).innerHTML = `Đã trích ${ok}/${items.length} câu.${fails.length ? `<br><span style="color:var(--bad)">${fails.length} câu chưa trích được (thường do thiếu mức độ/đáp án): ${u.esc(fails[0])}</span>` : ""}`;
      NH.log("de.extract", d.id, `${ok} câu → ${NH.scopeName(scope)}`);
    };
  }

  /* ---------- Tải đề có sẵn lên ---------- */
  function upload() {
    const m = u.modal(`<h2>Tải đề có sẵn lên Kho đề</h2>
      <p class="small muted">Nhận đề Word (.docx, đáp án tô đỏ như Trộn đề) hoặc PDF. <b>Không mặc định mọi đề tìm thấy trên Internet đều được phép sao chép, lưu trữ, phân phối</b> – hãy ghi đúng nguồn và quyền sử dụng; đề chưa xác minh bản quyền chỉ người tải lên và quản trị dữ liệu được tải về.</p>
      <div class="nh-form">
        <label class="w4">Tệp đề<input type="file" id="uF" accept=".docx,.pdf"></label>
        <label class="w2">Tên đề<input id="uT"></label><label>Lớp<select id="uL">${NH.GRADES.map((g) => `<option ${g === 10 ? "selected" : ""}>${g}</option>`).join("")}</select></label><label>Môn<select id="uM">${T.subjects.map((s) => `<option value="${s.id}">${u.esc(s.name)}</option>`).join("")}</select></label>
        <label>Loại đề<select id="uLo">${T.loaiDe.map((x) => `<option value="${x.id}">${u.esc(x.name)}</option>`).join("")}</select></label><label>Năm học<select id="uN">${T.years.map((y) => `<option>${y}</option>`).join("")}</select></label><label>Học kì<select id="uH"><option value="1">HK I</option><option value="2">HK II</option><option value="0">Cả năm</option></select></label><label>Thời gian (phút)<input id="uTg" type="number" value="45"></label>
        <label>Loại nguồn<select id="uNL">${T.nguon.map((x) => `<option value="${x.id}" ${x.id === "gv" ? "selected" : ""}>${u.esc(x.name)}</option>`).join("")}</select></label><label class="w2">Tên nguồn<input id="uNT" placeholder="VD: Đề kiểm tra của tổ / Đề công khai của Sở GD&ĐT…"></label><label>Tác giả / đơn vị<input id="uNA" value="${u.esc(me.name)}"></label>
        <label class="w2">Đường dẫn nguồn<input id="uNU" placeholder="https://…"></label><label>Giấy phép<select id="uNP">${T.phep.map((x) => `<option value="${x.id}" ${x.id === "noi-bo" ? "selected" : ""}>${u.esc(x.name)}</option>`).join("")}</select></label><label>Kho<select id="uSc">${NH.writableScopes().map((s) => `<option value="${s.id}">${u.esc(s.name)}</option>`).join("")}</select></label>
      </div><p class="small" id="uMsg"></p>
      <div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn" data-close>Huỷ</button><button class="btn primary" id="uGo">Đọc đề và lưu</button></div>`, { wide: true });
    const $ = (s) => u.$(s, m.el);
    $("#uF").onchange = () => {
      const file = $("#uF").files[0];
      if (!file) return;
      if (!$("#uT").value) $("#uT").value = file.name.replace(/\.(docx|pdf)$/i, "");
      const g = NH.guessGrade(file.name), s = NH.guessSubject(file.name);
      if (g) $("#uL").value = g;
      if (s) $("#uM").value = s;
    };
    $("#uGo").onclick = async () => {
      const file = $("#uF").files[0];
      if (!file) return u.toast("Chọn tệp đề.", "warn");
      const btn = $("#uGo");
      btn.disabled = true;
      try {
        const r = await L360.NHImport.read(file, (msg) => ($("#uMsg").textContent = msg));
        if (!r.items.length) throw new Error("Không đọc được câu hỏi nào trong tệp. " + (r.errs || []).concat(r.notes || []).slice(0, 2).join(" "));
        const lop = Number($("#uL").value), mon = $("#uM").value;
        const qs = {};
        const parts = [];
        r.items.forEach((q, i) => {
          const id = `up_${i}_${u.uid(4).toLowerCase()}`;
          const dd = Object.assign({}, q, { id, lop, mon });
          ["_flags", "_notes", "_src", "_file", "_cdText", "_baiText"].forEach((k) => delete dd[k]);
          qs[id] = dd;
          let p = parts.find((x) => x.dang === q.dang);
          if (!p) parts.push((p = { ten: `Phần ${["I", "II", "III", "IV", "V"][parts.length] || parts.length + 1}. ${NH.name("dang", q.dang)}`, dang: q.dang, items: [] }));
          p.items.push({ id, perm: null, tl: null, cell: null });
        });
        const tong = Object.values(qs).reduce((a, q) => a + Number(q.diem || 0), 0);
        const nguon = { loai: $("#uNL").value, ten: $("#uNT").value.trim() || file.name, tacGia: $("#uNA").value.trim(), url: $("#uNU").value.trim(), phep: $("#uNP").value, luc: u.isoDay(Date.now()), pham: $("#uNP").value === "chua-ro" ? ["chi-xem"] : ["day-hoc", "tai-xuong"], xm: $("#uNL").value === "gv" ? "da" : "chua" };
        const doc = { ten: $("#uT").value.trim() || file.name, lop, mon, loai: $("#uLo").value, nam: $("#uN").value, hk: Number($("#uH").value), tg: Number($("#uTg").value) || 45, tongDiem: Math.round(tong * 100) / 100, st: "nhap", src: "upload", draft: true, qs, tls: {}, versions: [{ code: "Gốc", parts }], nguon, checks: (r.errs || []).concat(r.notes || []).slice(0, 12) };
        await NH.saveDoc("de", doc, $("#uSc").value);
        u.toast(`Đã lưu đề (${r.items.length} câu). Có thể trích câu hỏi vào ngân hàng từ trang chi tiết đề.`, "ok", 5000);
        m.close();
        load();
      } catch (e) {
        console.warn(e);
        $("#uMsg").textContent = e.message || String(e);
        $("#uMsg").style.color = "var(--bad)";
        btn.disabled = false;
      }
    };
  }

  init().catch((e) => {
    console.error(e);
    app.innerHTML = `<main class="wrap"><div class="card"><h2>Chưa mở được Kho đề</h2><p>${u.esc(e.message || e)}</p></div></main>`;
  });
})();
