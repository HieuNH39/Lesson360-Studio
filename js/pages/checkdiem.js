/* Trang “Check điểm”: (1) điền điểm từ file điểm gốc vào template từng lớp (FSP, CSDL…), (2) so sánh file điểm gốc với
   file điểm cần kiểm tra. Ghép học sinh theo mã học sinh / họ tên / lớp; báo rõ mọi chỗ chưa chắc chắn. Xử lí trên máy. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const ic = L360.icon;
  const D = L360.Diem;
  const app = u.$("#app");
  let teacher = null;
  const OPT_KEY = "l360:checkdiem:opt";
  const saved = (() => {
    try {
      return JSON.parse(localStorage.getItem(OPT_KEY) || "{}");
    } catch (e) {
      return {};
    }
  })();
  const fresh = () => ({ src: [], tpl: [], chk: [], res: null, cmp: null, outs: {}, busy: false, open: {} });
  const st = Object.assign(fresh(), {
    mode: saved.mode === "check" ? "check" : "fill",
    use: Object.assign({ ma: true, name: true, lop: true }, saved.use || {}),
    only: true
  });
  const saveOpt = () => {
    try {
      localStorage.setItem(OPT_KEY, JSON.stringify({ mode: st.mode, use: st.use }));
    } catch (e) {}
  };
  const esc = u.esc;
  const ORDER = (k) => (k[0] === "T" ? Number(k.slice(2)) : k === "GK" ? 100 : 200);
  const colName = (k) => (k[0] === "T" ? "TX" + k.slice(2) : k === "GK" ? "Giữa kỳ" : "Cuối kỳ");

  function render() {
    app.innerHTML =
      L360.shell.topbar(`${L360.shell.modeBadge()}${L360.shell.userMenu(teacher)}`, { sub: "Check điểm", nav: "checkdiem" }) +
      `<main class="wrap" style="max-width:1180px">
        <h1 style="margin-bottom:4px">Check điểm</h1>
        <p class="muted" style="margin:0 0 14px">Điền điểm từ file điểm gốc (cả khối, nhiều lớp) sang template nhập điểm từng lớp (FSP, CSDL ngành…), hoặc so sánh hai file điểm xem đã trùng khớp chưa. Học sinh được ghép theo mã học sinh, họ tên, lớp; chỗ nào chưa chắc chắn đều được báo lại. Tệp xử lí ngay trên máy, không tải lên mạng.</p>
        <div class="seg" id="cdMode" style="margin-bottom:14px"><button data-mode="fill" class="${st.mode === "fill" ? "on" : ""}">${ic("download")} Điền điểm vào template</button><button data-mode="check" class="${st.mode === "check" ? "on" : ""}">${ic("check")} Kiểm tra trùng khớp</button></div>
        <div class="grid cd-grid">
          <section class="card">
            <h2 style="margin-top:0">1. File điểm gốc</h2>
            ${drop("cdSrc", "Chọn hoặc kéo thả file điểm gốc", "Excel (.xlsx, .xls, .csv) – cả khối hoặc từng lớp, được chọn nhiều tệp. Cần có cột Họ và tên hoặc Mã học sinh, các cột điểm TX, GK, CK.")}
            <div id="cdSrcList">${listHtml(st.src, "src")}</div>
          </section>
          <section class="card">
            <h2 style="margin-top:0">2. ${st.mode === "fill" ? "Template nhập điểm từng lớp" : "File điểm cần kiểm tra"}</h2>
            ${
              st.mode === "fill"
                ? drop("cdTpl", "Chọn hoặc kéo thả các template", "Tải nguyên file mẫu tải về từ hệ thống (FSP, CSDL…), mỗi lớp một tệp. Hệ thống chỉ ghi vào các ô điểm, giữ nguyên định dạng, công thức, khoá trang.")
                : drop("cdChk", "Chọn hoặc kéo thả file cần kiểm tra", "Ví dụ: file đã nhập lên FSP hoặc CSDL tải về, file điểm của giáo viên bộ môn… được chọn nhiều tệp.")
            }
            <div id="cdTplList">${st.mode === "fill" ? listHtml(st.tpl, "tpl") : listHtml(st.chk, "chk")}</div>
          </section>
        </div>
        <section class="card" style="margin-top:16px">
          <div class="row" style="justify-content:space-between;align-items:flex-end;gap:14px;flex-wrap:wrap">
            <div><h2 style="margin:0 0 6px">3. Ghép học sinh theo</h2>
              <div class="row" style="gap:16px;flex-wrap:wrap" id="cdUse">
                ${[["ma", "Mã học sinh", "gồm mã định danh, mã Sở GD"], ["name", "Họ và tên", "không phân biệt hoa thường, khoảng trắng"], ["lop", "Lớp", "lấy ở cột Lớp hoặc dòng “Lớp:” đầu trang"]]
                  .map(([k, t, h]) => `<label class="row nowrap small" style="gap:8px" title="${esc(h)}"><input type="checkbox" data-use="${k}" ${st.use[k] ? "checked" : ""}> <b>${t}</b> <span class="tiny muted">${h}</span></label>`)
                  .join("")}
              </div>
              <p class="tiny muted" style="margin:6px 0 0">Mọi khoá được chọn đều phải trùng khớp; một học sinh phải khớp đúng một dòng ở file gốc mới được điền. Chọn càng nhiều khoá càng chắc chắn.</p></div>
            <div class="row" style="gap:8px">
              ${st.res || st.cmp ? `<button class="btn ghost" id="cdNew">${ic("repeat")} Tạo phiên mới</button>` : ""}
              <button class="btn primary lg" id="cdGo" ${ready() && !st.busy ? "" : "disabled"}>${st.mode === "fill" ? `${ic("download")} Điền điểm` : `${ic("check")} Kiểm tra`}</button>
            </div>
          </div>
        </section>
        <section class="card ${st.res || st.cmp ? "" : "hidden"}" id="cdRes" style="margin-top:16px">${st.mode === "fill" ? fillHtml() : cmpHtml()}</section>
      </main>` +
      L360.shell.footer();
    L360.shell.bindUserMenu(teacher);
    bind();
  }
  const ready = () => st.src.length && (st.mode === "fill" ? st.tpl.length : st.chk.length) && (st.use.ma || st.use.name);
  const drop = (id, title, hint) =>
    `<label class="bg-drop" id="${id}" style="margin-top:4px"><input type="file" accept=".xlsx,.xls,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel" multiple hidden>${ic("upload")}<b>${title}</b><span class="small muted">${hint}</span></label>`;
  function listHtml(arr, kind) {
    if (!arr.length) return `<p class="small muted" style="margin:10px 0 0">Chưa chọn tệp.</p>`;
    return `<div class="cd-files">${arr
      .map(
        (f, i) => `<div class="cd-file ${f.err ? "bad" : ""}"><div class="cd-fmeta"><b class="ellipsis" title="${esc(f.name)}">${ic("table")} ${esc(f.name)}</b>
        ${
          f.err
            ? `<span class="small" style="color:var(--bad)">${esc(f.err)}</span>`
            : f.tables
                .map((t) => {
                  const keys = ["hs", "dd", "name", "lop"].filter((k) => t.cols.key[k] != null || (k === "lop" && t.lop)).map((k) => D.LABEL[k] + (k === "lop" && t.cols.key.lop == null ? ` ${t.lop}` : ""));
                  const cols = t.cols.order.slice().sort((a, b) => ORDER(a) - ORDER(b));
                  const lops = t.lops.length > 4 ? `${t.lops.length} lớp` : t.lops.join(", ");
                  return `<span class="tiny muted">${f.tables.length > 1 ? `<b>${esc(t.sheet)}</b> · ` : ""}${t.rows.length} học sinh${lops ? " · " + esc(lops) : ""} · khoá: ${keys.join(", ") || "—"}</span>
                  <span class="cd-cols">${cols.map((k) => `<i class="${t.required && t.required.includes(k) ? "req" : ""}" title="${esc(t.cols.score[k].head)} – cột ${t.cols.score[k].letter}${t.required && t.required.includes(k) ? " (bắt buộc)" : ""}">${colName(k)}</i>`).join("") || `<span class="tiny" style="color:var(--bad)">Không nhận ra cột điểm</span>`}</span>`;
                })
                .join("")
        }</div><button class="btn ghost sm icon" data-rm="${kind}:${i}" title="Bỏ tệp này">✕</button></div>`
      )
      .join("")}</div>`;
  }

  /* ---------- Kết quả điền điểm ---------- */
  const lvIcon = { err: "✕", warn: "!", info: "i" };
  function fillHtml() {
    if (!st.res) return "";
    const tot = st.res.reduce((a, r) => ({ hs: a.hs + r.stats.hs, ok: a.ok + r.stats.ok, cells: a.cells + r.stats.cells, err: a.err + r.stats.err, changed: a.changed + r.stats.changed }), { hs: 0, ok: 0, cells: 0, err: 0, changed: 0 });
    const allOk = st.res.every((r) => st.outs[key(r)] && !st.outs[key(r)].bad.length);
    return `<div class="row" style="justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
        <h2 style="margin:0">Kết quả điền điểm</h2>
        <div class="row" style="gap:8px">${st.res.length > 1 ? `<button class="btn" id="cdZip" ${allOk ? "" : "disabled"}>${ic("download")} Tải tất cả (.zip)</button>` : ""}<button class="btn ghost" id="cdNew2">${ic("repeat")} Tạo phiên mới</button></div></div>
      <div class="cd-chips">
        <span class="chip ${tot.ok === tot.hs ? "ok" : "warn"}">${ic(tot.ok === tot.hs ? "check" : "info")} Ghép được ${tot.ok}/${tot.hs} học sinh</span>
        <span class="chip">${tot.cells} ô điểm được điền${tot.changed ? ` (${tot.changed} ô thay điểm cũ)` : ""}</span>
        <span class="chip ${tot.err ? "bad" : "ok"}">${tot.err ? `${tot.err} chỗ cần xử lí` : "Không có lỗi"}</span>
      </div>
      ${st.res.map((r, i) => tplCard(r, i)).join("")}`;
  }
  const key = (r) => r.file.name + "›" + r.t.sheet;
  function tplCard(r, i) {
    const o = st.outs[key(r)];
    const errs = r.issues.filter((x) => x.lv === "err"), warns = r.issues.filter((x) => x.lv === "warn"), infos = r.issues.filter((x) => x.lv === "info");
    const cols = r.t.cols.order.slice().sort((a, b) => ORDER(a) - ORDER(b));
    const status = !o ? `<span class="chip">Đang ghi…</span>` : o.err ? `<span class="chip bad">${ic("info")} ${esc(o.err)}</span>` : o.bad.length ? `<span class="chip bad">${ic("info")} Kiểm tra lại thấy ${o.bad.length} ô chưa đúng</span>` : `<span class="chip ok">${ic("check")} Đã đọc lại tệp, đối chiếu từng ô: khớp 100%</span>`;
    const open = st.open[i] != null ? st.open[i] : errs.length > 0 || st.res.length === 1;
    return `<div class="cd-tpl ${errs.length ? "has-err" : ""}">
      <div class="cd-tph"><div><b>${esc(r.file.name)}</b>${r.file.tables.length > 1 ? ` · ${esc(r.t.sheet)}` : ""}<div class="tiny muted">Lớp ${esc(r.lop || "?")} · ${r.stats.ok}/${r.stats.hs} học sinh khớp · ${r.stats.cells} ô được điền · cột: ${cols.map(colName).join(", ")}</div></div>
        <div class="row" style="gap:8px;flex-wrap:wrap;justify-content:flex-end">${status}<button class="btn primary sm" data-dl="${i}" ${o && o.blob ? "" : "disabled"}>${ic("download")} Tải template đã điền</button></div></div>
      ${
        errs.length || warns.length
          ? `<div class="cd-issues">${errs.map(issueHtml).join("")}${warns.map(issueHtml).join("")}</div>`
          : `<p class="small" style="margin:8px 0 0;color:var(--ok)">${ic("check")} Mọi học sinh đều khớp đúng một dòng ở file gốc, không có điểm bất thường.</p>`
      }
      ${o && o.bad.length ? `<div class="cd-issues">${o.bad.map((b) => `<div class="cd-iss err"><i>✕</i><span>${esc(b)}</span></div>`).join("")}</div>` : ""}
      <details class="cd-det" data-i="${i}" ${open ? "open" : ""}><summary>Xem bảng điểm sau khi điền${infos.length ? ` · ${infos.length} ô thay điểm cũ` : ""}</summary>
        <div class="cd-legend tiny"><span class="cd-c fill">8.5</span> điền mới <span class="cd-c change">8.5</span> thay điểm cũ <span class="cd-c same">8.5</span> đã đúng sẵn <span class="cd-c keep">8.5</span> giữ nguyên (gốc trống) <span class="cd-c bad">?</span> cần xử lí</div>
        <div class="cd-tblwrap"><table class="cd-tbl"><thead><tr><th>Dòng</th><th>Mã</th><th>Họ và tên</th>${cols.map((k) => `<th>${colName(k)}<span class="tiny muted"> ${r.t.cols.score[k].letter}</span></th>`).join("")}<th>Ghi chú</th></tr></thead><tbody>
        ${r.rows
          .map((l) => {
            const ok = l.m.st === "ok";
            return `<tr class="${ok ? "" : "miss"}"><td>${l.row.r}</td><td>${esc(l.row.hs || l.row.dd || "")}</td><td>${esc(l.row.name)}</td>${cols
              .map((k) => {
                const c = l.cells[k];
                if (!ok) return `<td class="cd-c">${esc(D.show(scoreValOf(l.row.scores[k])) === "(trống)" ? "" : D.show(scoreValOf(l.row.scores[k])))}</td>`;
                if (!c || c.st === "nocol") return `<td class="cd-c none" title="File gốc không có cột này">${c && !c.cur.empty ? esc(D.show(c.cur)) : ""}</td>`;
                const v = c.st === "keep" ? c.cur : c.v;
                const txt = c.st === "empty" ? "" : c.st === "bad" ? "?" : D.show(v);
                const tip = c.st === "change" ? `Cũ: ${D.show(c.cur)} → mới: ${D.show(c.v)}` : c.st === "bad" ? `File gốc: ${D.show(c.v)}` : c.st === "keep" ? "File gốc trống – giữ điểm đang có" : "";
                return `<td class="cd-c ${c.st}" title="${esc(tip)}">${esc(txt)}</td>`;
              })
              .join("")}<td class="tiny">${ok ? (l.m.warn.length ? `<span style="color:var(--warn)">${esc(l.m.warn.join("; "))}</span>` : "") : `<span style="color:var(--bad)">${esc(l.m.msg)}</span>`}</td></tr>`;
          })
          .join("")}</tbody></table></div></details>
    </div>`;
  }
  const scoreValOf = (s) => D._.scoreVal(s);
  const issueHtml = (x) => `<div class="cd-iss ${x.lv}"><i>${lvIcon[x.lv]}</i><span>${x.who ? `<b>Dòng ${x.who.r} – ${esc(x.who.name || x.who.hs || x.who.dd)}:</b> ` : ""}${esc(x.msg)}</span></div>`;

  /* ---------- Kết quả so sánh ---------- */
  function cmpHtml() {
    const r = st.cmp;
    if (!r) return "";
    const bad = r.diffs.length + r.extra.length + r.miss.length + r.dup.length;
    const shown = st.only ? r.diffs : r.diffs;
    const groups = {};
    shown.forEach((d) => {
      const g = (d.row.lop || d.src.lop || "") + "|" + d.row.r + "|" + d.t.file;
      (groups[g] = groups[g] || []).push(d);
    });
    return `<div class="row" style="justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
        <h2 style="margin:0">Kết quả kiểm tra</h2>
        <div class="row" style="gap:8px"><button class="btn" id="cdRep">${ic("download")} Tải báo cáo Excel</button><button class="btn ghost" id="cdNew2">${ic("repeat")} Tạo phiên mới</button></div></div>
      <div class="cd-verdict ${bad ? "bad" : "ok"}">${
        bad
          ? `${ic("info")} <b>Chưa trùng khớp.</b> ${[r.diffs.length ? `${r.diffs.length} ô điểm lệch` : "", r.extra.length ? `${r.extra.length} học sinh không tìm thấy ở file gốc` : "", r.miss.length ? `${r.miss.length} học sinh của file gốc bị thiếu` : "", r.dup.length ? `${r.dup.length} học sinh bị lặp` : ""].filter(Boolean).join(" · ")}`
          : `${ic("check")} <b>Trùng khớp hoàn toàn.</b> ${r.ok}/${r.rows} học sinh, ${r.cells} ô điểm (${r.cols.map(colName).join(", ")}) giống hệt file gốc.`
      }</div>
      <div class="cd-chips"><span class="chip">${r.rows} học sinh trong file kiểm tra</span><span class="chip ${r.ok === r.rows ? "ok" : "warn"}">${r.ok} học sinh khớp mọi điểm</span><span class="chip">${r.cells} ô đã so sánh</span>${r.lops.length ? `<span class="chip">Lớp ${esc(r.lops.join(", "))}</span>` : ""}</div>
      ${r.warn.length ? `<div class="cd-issues">${r.warn.map((w) => issueHtml({ lv: "warn", who: w.row, msg: w.msg })).join("")}</div>` : ""}
      ${
        r.diffs.length
          ? `<h3 style="margin:18px 0 6px">Ô điểm lệch (${r.diffs.length})</h3>
        <div class="cd-tblwrap"><table class="cd-tbl cmp"><thead><tr><th>Lớp</th><th>Mã</th><th>Họ và tên</th><th>Cột</th><th>File gốc</th><th>File kiểm tra</th><th>Vị trí</th></tr></thead><tbody>
        ${Object.values(groups)
          .map((ds) =>
            ds
              .map(
                (d, j) => `<tr>${j === 0 ? `<td rowspan="${ds.length}">${esc(d.row.lop || d.src.lop || "")}</td><td rowspan="${ds.length}">${esc(d.row.hs || d.row.dd || d.src.hs || d.src.dd || "")}</td><td rowspan="${ds.length}"><b>${esc(d.row.name || d.src.name)}</b></td>` : ""}
              <td>${colName(d.k)}</td><td class="cd-c src">${esc(d.a)}</td><td class="cd-c ${d.kind === "lệch" ? "bad" : "keep"}">${esc(d.b)}</td><td class="tiny muted">ô ${d.ref}${st.chk.length > 1 ? " · " + esc(d.t.file) : ""} <span title="Ô trong file gốc: ${esc(d.sfile)}">(gốc ${d.sref})</span></td></tr>`
              )
              .join("")
          )
          .join("")}</tbody></table></div>`
          : ""
      }
      ${
        r.extra.length || r.dup.length
          ? `<h3 style="margin:18px 0 6px">Học sinh trong file kiểm tra chưa ghép được (${r.extra.length + r.dup.length})</h3><div class="cd-issues">${r.extra.map((x) => issueHtml({ lv: "err", who: x.row, msg: x.msg })).join("")}${r.dup.map((x) => issueHtml({ lv: "err", who: x.row, msg: `trùng với dòng ${x.other.r} – cả hai cùng khớp một học sinh ở file gốc` })).join("")}</div>`
          : ""
      }
      ${
        r.miss.length
          ? `<h3 style="margin:18px 0 6px">Có trong file gốc nhưng file kiểm tra không có (${r.miss.length})</h3><div class="cd-issues">${r.miss.map((x) => `<div class="cd-iss warn"><i>!</i><span><b>${esc([x.row.hs || x.row.dd, x.row.name, x.row.lop].filter(Boolean).join(" · "))}</b> – ${esc(x.t.file)}, dòng ${x.row.r}</span></div>`).join("")}</div>`
          : ""
      }`;
  }

  /* ---------- Thao tác ---------- */
  async function addFiles(kind, files) {
    const arr = st[kind];
    for (const file of files) {
      if (arr.some((f) => f.name === file.name && f.file && f.file.size === file.size)) continue;
      try {
        arr.push(await D.readFile(file));
      } catch (e) {
        arr.push({ name: file.name, file, err: e.message || String(e), tables: [] });
      }
    }
    st.res = st.cmp = null;
    st.outs = {};
    render();
  }
  async function go() {
    if (!ready() || st.busy) return;
    st.busy = true;
    const btn = u.$("#cdGo");
    if (btn) btn.disabled = true;
    const src = st.src.filter((f) => !f.err);
    try {
      if (st.mode === "fill") {
        st.res = D.plan(src, st.tpl.filter((f) => !f.err), st.use);
        st.outs = {};
        st.open = {};
        render();
        for (const r of st.res) {
          const k = key(r);
          try {
            const blob = await D.writeTemplate(r.file, r.t, r.writes);
            const bad = await D.verify(blob, r.file, r, src, st.use);
            st.outs[k] = { blob, bad };
          } catch (e) {
            console.warn(e);
            st.outs[k] = { err: e.message || "Không ghi được tệp", bad: [] };
          }
        }
      } else {
        st.cmp = D.compare(src, st.chk.filter((f) => !f.err), st.use);
      }
    } catch (e) {
      console.warn(e);
      u.toast("Có lỗi khi xử lí: " + (e.message || e), "bad");
    }
    st.busy = false;
    render();
    const res = u.$("#cdRes");
    if (res) res.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  const outName = (r) => {
    const base = r.file.name.replace(/\.(xlsx|xls|csv)$/i, "");
    return (r.file.tables.length > 1 ? `${base} - ${r.t.sheet}` : base) + ".xlsx";
  };
  async function downloadOne(i) {
    const r = st.res[i];
    const o = st.outs[key(r)];
    if (!o || !o.blob) return;
    if (o.bad.length && !confirm("Kiểm tra lại thấy có ô chưa đúng. Vẫn tải tệp?")) return;
    u.downloadBlob(outName(r), o.blob);
  }
  async function downloadZip() {
    await u.loadScript("js/vendor/jszip.min.js");
    const z = new window.JSZip();
    const used = new Set();
    st.res.forEach((r) => {
      const o = st.outs[key(r)];
      if (!o || !o.blob) return;
      let n = outName(r);
      for (let j = 2; used.has(n); j++) n = outName(r).replace(/\.xlsx$/, ` (${j}).xlsx`);
      used.add(n);
      z.file(n, o.blob);
    });
    u.downloadBlob("Template_da_dien_diem.zip", await z.generateAsync({ type: "blob" }));
  }
  function newSession() {
    const keep = { mode: st.mode, use: st.use, only: st.only };
    Object.assign(st, fresh(), keep);
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function bindDrop(id, kind) {
    const el = u.$("#" + id);
    if (!el) return;
    const inp = el.querySelector("input");
    inp.onchange = () => inp.files.length && addFiles(kind, [...inp.files]);
    el.ondragover = (e) => {
      e.preventDefault();
      el.classList.add("over");
    };
    el.ondragleave = () => el.classList.remove("over");
    el.ondrop = (e) => {
      e.preventDefault();
      el.classList.remove("over");
      const fs = [...(e.dataTransfer.files || [])].filter((f) => /\.(xlsx|xls|csv)$/i.test(f.name));
      if (fs.length) addFiles(kind, fs);
      else u.toast("Chỉ nhận tệp Excel (.xlsx, .xls, .csv).", "bad");
    };
  }
  function bind() {
    u.$$("#cdMode button").forEach(
      (b) =>
        (b.onclick = () => {
          if (st.mode === b.dataset.mode) return;
          st.mode = b.dataset.mode;
          st.res = st.cmp = null;
          saveOpt();
          render();
        })
    );
    bindDrop("cdSrc", "src");
    bindDrop("cdTpl", "tpl");
    bindDrop("cdChk", "chk");
    u.$$("[data-rm]").forEach(
      (b) =>
        (b.onclick = (e) => {
          e.preventDefault();
          const [k, i] = b.dataset.rm.split(":");
          st[k].splice(Number(i), 1);
          st.res = st.cmp = null;
          render();
        })
    );
    u.$$("#cdUse input").forEach(
      (x) =>
        (x.onchange = () => {
          st.use[x.dataset.use] = x.checked;
          if (!st.use.ma && !st.use.name) u.toast("Cần chọn ít nhất Mã học sinh hoặc Họ và tên.", "bad");
          st.res = st.cmp = null;
          saveOpt();
          render();
        })
    );
    const g = u.$("#cdGo");
    if (g) g.onclick = go;
    ["#cdNew", "#cdNew2"].forEach((s) => u.$(s) && (u.$(s).onclick = newSession));
    u.$$("[data-dl]").forEach((b) => (b.onclick = () => downloadOne(Number(b.dataset.dl))));
    const z = u.$("#cdZip");
    if (z) z.onclick = downloadZip;
    u.$$(".cd-det").forEach((d) => d.addEventListener("toggle", () => (st.open[d.dataset.i] = d.open)));
    const rep = u.$("#cdRep");
    if (rep)
      rep.onclick = async () => {
        const blob = await D.reportXlsx(st.cmp);
        u.downloadBlob("Bao_cao_kiem_tra_diem.xlsx", blob);
      };
  }

  (async function init() {
    teacher = await L360.Auth.requireTeacher(app, { title: "Đăng nhập để dùng Check điểm" });
    render();
  })();
})();
