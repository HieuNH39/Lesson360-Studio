/* Trang Báo giảng CSDL: giáo viên tải template báo giảng tuần (xuất từ CSDL, đã có thời khoá biểu)
   → hệ thống điền cột "Tiết theo PPCT" theo Syllabus của trường → tải lại Excel giữ nguyên mẫu để nộp.
   Quản trị viên: tải Syllabus CSDL/HĐTN-HN cho năm học, khai báo lịch nghỉ của trường. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const BG = L360.BaoGiang;
  const app = u.$("#app");
  const ic = L360.icon;
  let teacher = null;
  const st = { nam: BG.yearOf(), tpl: null, syl: {}, last: {}, src: {}, roles: {}, th: {}, off: {}, fix: {}, res: null, cal: [], prog: {}, idx: [], done: "", ledger: {}, loc: {}, gap: {}, redo: false, chiu: false, queue: [] };
  const THU = { 2: "Thứ Hai", 3: "Thứ Ba", 4: "Thứ Tư", 5: "Thứ Năm", 6: "Thứ Sáu", 7: "Thứ Bảy", 8: "Chủ nhật", CN: "Chủ nhật" };
  const fmtD = (d) => (d ? `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}` : "");
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

  // Tên tệp tải về: "Tuan19_HieuNH39" – số tuần đọc trong template, tên là tài khoản giáo viên trên Lesson 360°.
  const plainName = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D");
  function outName() {
    const t = st.tpl;
    const m = String(t.name || "").match(/tuan\s*_?(\d+)/i);
    const tuan = t.tuan || (m ? Number(m[1]) : 0);
    const who = String((teacher && teacher.acc) || plainName(t.gv).replace(/\s+/g, "") || "GiaoVien").replace(/[\\/:*?"<>|\s]+/g, "");
    return `${tuan ? "Tuan" + tuan : "Tuan"}_${who}.xlsx`;
  }
  function shell(inner) {
    app.innerHTML =
      L360.shell.topbar(`${L360.shell.modeBadge()}${L360.shell.userMenu(teacher)}`, { sub: "Báo giảng CSDL", nav: "baogiang" }) +
      `<main class="wrap" style="max-width:1280px">${inner}</main>` +
      L360.shell.footer();
    L360.shell.bindUserMenu(teacher);
  }
  const drop = (id, label, hint, multi) =>
    `<label class="bg-drop" id="${id}"><input type="file" accept=".xlsx,.xls" ${multi ? "multiple" : ""} hidden>${ic("upload")}<b>${label}</b><span class="small muted">${hint}</span></label>`;
  function bindDrop(id, fn) {
    const el = u.$("#" + id);
    if (!el) return;
    const inp = el.querySelector("input");
    inp.onchange = () => inp.files.length && fn([...inp.files]);
    el.ondragover = (e) => (e.preventDefault(), el.classList.add("over"));
    el.ondragleave = () => el.classList.remove("over");
    el.ondrop = (e) => {
      e.preventDefault();
      el.classList.remove("over");
      if (e.dataTransfer.files.length) fn([...e.dataTransfer.files]);
    };
  }

  /* ---------- Tính toán ---------- */
  async function loadSyl() {
    const ks = [...new Set(st.tpl.rows.map((r) => BG.khoiOf(r.lop)).filter(Boolean))];
    for (const k of ks) st.syl[k] = await BG.syllabus(st.nam, k);
  }
  // Các lớp – môn trong template và điểm xuất phát của từng lớp.
  function keys() {
    const out = {};
    st.tpl.rows.forEach((r) => {
      if (!r.mon || !r.lop) return;
      const k = BG.khoiOf(r.lop);
      const ml = BG.monList(st.syl[k], r.mon);
      const key = BG.keyOf(k, ml ? ml.name : r.mon, r.lop);
      out[key] = out[key] || { key, khoi: k, mon: ml ? ml.name : r.mon, lop: r.lop, rows: ml ? ml.rows : null, n: 0 };
      out[key].n++;
    });
    return Object.values(out).sort((a, b) => a.mon.localeCompare(b.mon, "vi") || a.lop.localeCompare(b.lop, "vi", { numeric: true }));
  }
  function autoOff() {
    if (!st.tpl || !st.tpl.from) return;
    [2, 3, 4, 5, 6, 7].forEach((t) => {
      const d = BG.dayOf(st.tpl, t);
      const hit = st.cal.find((c) => c.from <= iso(d) && iso(d) <= (c.to || c.from));
      if (hit && st.off[t] == null) st.off[t] = hit.note || "Nghỉ lễ";
    });
  }
  // Tệp đã điền sẵn thì tính thêm một lượt độc lập để soi chỗ lệch
  function compute() {
    const o = { syl: st.syl, ledger: st.ledger, prev: st.prog, last: st.last, roles: st.roles, th: st.th, off: st.off, fix: st.fix, gap: st.gap, cal: st.cal, khac: st.queue };
    st.res = BG.fill(st.tpl, Object.assign({}, o, { redo: st.redo }));
    st.pre = st.tpl.rows.filter((r) => r.mon && r.ppct).length;
    if (st.pre && !st.redo) {
      const a = BG.fill(st.tpl, Object.assign({}, o, { redo: true }));
      st.res.rows.forEach((x, i) => !st.fix[x.r] && x.ppct && a.rows[i].auto && a.rows[i].out !== x.out && ((x.alt = a.rows[i].out), (x.altTen = a.rows[i].ten)));
    }
  }
  const lech = () => (st.res ? st.res.rows.filter((o) => o.alt && !o.goi) : []);
  // Những việc phải xử lí xong mới được tải tệp
  function vuong() {
    if (!st.res) return [];
    const v = st.res.gaps.filter((w) => !st.gap[w]).map((w) => ({ t: `Tuần ${w} chưa có trong sổ: nạp tệp tuần ${w} hoặc xác nhận ở mục 3`, to: "#gap" }));
    st.res.rows.filter((o) => o.mon && o.lv === "bad").forEach((o) => v.push({ t: `Thứ ${o.thu} ${String(o.buoi).toLowerCase()} tiết ${o.tkb}, ${o.mon} ${o.lop}: ${o.flag}`, to: `#r${o.r}`, r: 1 }));
    lech().forEach((o) => v.push({ t: `Thứ ${o.thu} ${String(o.buoi).toLowerCase()} tiết ${o.tkb}, ${o.mon} ${o.lop}: tệp ghi ${o.out}, hệ thống tính ra ${o.alt}`, to: `#r${o.r}`, r: 1 }));
    return v;
  }
  function soat() {
    const a = BG.audit(st.syl, st.ledger, st.tpl.tuan);
    if (!a.length) return "";
    const by = {};
    a.forEach((x) => (by[x.w] = by[x.w] || []).push(x));
    return `<div class="bg-note bad"><b>Soát sổ thấy ${a.length} tiết đã báo chưa đúng ở các tuần khác:</b><ul>${Object.entries(by).map(([w, l]) => `<li><b>Tuần ${w}</b>: ${l.map((x) => `${u.esc(x.mon)} ${u.esc(x.lop)} ghi ${u.esc(x.code)}, ${u.esc(x.vi)}`).join("; ")}</li>`).join("")}</ul><span class="small">Mở lại tệp của các tuần này trên trang Báo giảng, bấm “Sửa chỗ lệch” rồi nộp lại CSDL. Kết quả tuần đang làm không bị ảnh hưởng.</span></div>`;
  }
  // Dải tuần: tuần nào đã có trong sổ, tuần nào thiếu, tuần đang làm
  function strip() {
    const cur = st.tpl.tuan, R = st.res, w0 = Math.max(1, Math.min(cur, ...R.weeks.concat(R.gaps, cur)));
    const from = Math.min(w0, Math.max(1, cur - 6)), to = Math.max(cur, ...R.after);
    return `<div class="bg-wk">${Array.from({ length: to - from + 1 }, (_, i) => from + i).map((w) => {
      const x = st.ledger[w], k = w === cur ? "cur" : R.gaps.includes(w) ? "gap" : x ? "ok" : Object.values(st.prog).some((p) => p && Number(p.tuan) === w) ? "ok" : "no";
      return `<span class="${k}" title="${k === "cur" ? "Đang làm" : k === "gap" ? "Chưa có trong sổ" : k === "ok" ? (x && x.src === "tep" ? "Đọc từ tệp đã nạp" : "Làm trên hệ thống") : "Trước khi dùng sổ"}"><b>${w}</b>${{ cur: "đang làm", gap: "thiếu", ok: x && x.src === "tep" ? "từ tệp" : "đã báo", no: "–" }[k]}</span>`;
    }).join("")}</div>`;
  }
  function gapBox() {
    const R = st.res;
    if (!R.gaps.length) return "";
    return `<div class="bg-note warn" id="gap"><b>Thiếu báo giảng ${R.gaps.map((w) => "tuần " + w).join(", ")} trong sổ.</b> Nếu tuần đó đã báo trên CSDL, tốt nhất là nạp tệp của tuần đó ở ô bên dưới. Chưa có tệp thì chọn:
      ${R.gaps.map((w) => `<div class="row" style="gap:8px;margin-top:8px"><span class="pill">Tuần ${w}</span><label class="row nowrap small" style="gap:6px"><input type="radio" name="gap${w}" data-gap="${w}" value="du" ${st.gap[w] === "du" ? "checked" : ""}> Đã báo đủ theo thời khoá biểu (tính bù, không báo lại)</label><label class="row nowrap small" style="gap:6px"><input type="radio" name="gap${w}" data-gap="${w}" value="bo" ${st.gap[w] === "bo" ? "checked" : ""}> Không dạy, không báo tiết nào</label></div>`).join("")}</div>`;
  }

  /* ---------- Giao diện ---------- */
  function render() {
    const t = st.tpl;
    const ks = t ? keys() : [];
    const days = t ? [...new Set(t.rows.map((r) => r.thu).filter(Boolean))] : [];
    const flagged = st.res ? st.res.rows.filter((o) => o.mon && (o.lv === "bad" || o.lv === "warn")) : [];
    const lk = lech();
    const filled = st.res ? st.res.rows.filter((o) => o.mon && o.out).length : 0;
    shell(`<div class="row" style="align-items:flex-end;margin-bottom:14px;gap:12px"><div class="grow"><h1 style="margin:0">Báo giảng CSDL</h1>
        <p class="muted" style="margin:4px 0 0">Tải template báo giảng tuần (đã có thời khoá biểu) → hệ thống điền "Tiết theo PPCT" theo Syllabus của trường → tải lại tệp Excel giữ nguyên mẫu để nộp lên CSDL.</p></div>
        <span class="pill">Năm học ${u.esc(st.nam.replace("-", "–"))}</span>${t ? `<button class="btn ${st.done ? "primary" : ""}" id="newWeek" title="Xoá báo giảng vừa làm để chuyển sang tuần mới">↺ Báo giảng tuần mới</button>` : ""}</div>
      <div class="bg-grid">
      <div class="col" style="gap:16px;min-width:0">
        <section class="card"><h2>1. Template báo giảng tuần</h2>
          ${
            t
              ? `<div class="row" style="gap:10px;align-items:center"><span class="bg-file">${ic("doc")} ${u.esc(t.name)}</span><span class="pill accent">Tuần ${t.tuan || `<input id="tuanIn" type="number" min="1" max="35" placeholder="số" style="width:70px;padding:2px 6px">`}${t.from ? ` · ${fmtD(t.from)}–${fmtD(t.to)}` : ""}</span>${
                  t.gv ? `<span class="pill">${u.esc(t.gv)}${t.maGv ? " · " + u.esc(t.maGv) : ""}</span>` : ""
                }<span class="spacer"></span><button class="btn sm ghost" id="newTpl">Đổi template</button></div>${st.queue.length ? `<p class="small muted" style="margin:8px 0 0">Còn chờ: ${st.queue.map((x) => "tuần " + (x.tuan || "?")).join(", ")}.</p>` : ""}${st.ledger[t.tuan] ? `<p class="small muted" style="margin:8px 0 0">Tuần ${t.tuan} đã có trong sổ. Bản tải lần này sẽ thay bản cũ và không cộng dồn tiết.</p>` : ""}${
                  st.pre
                    ? `<div class="bg-note ${lk.length ? "warn" : ""}"><b>Tệp này đã điền sẵn ${st.pre} tiết.</b> ${st.redo ? "Đang tính lại toàn bộ." : lk.length ? `Hệ thống tính ra khác ở ${lk.length} tiết (xem bảng kết quả).` : "Hệ thống tính ra không có chỗ nào lệch."}<div class="row" style="gap:8px;margin-top:8px">${lk.length && !st.redo ? `<button class="btn sm primary" id="fixAll">Sửa ${lk.length} chỗ lệch</button>` : ""}<label class="row nowrap small" style="gap:6px"><input type="checkbox" id="redo" ${st.redo ? "checked" : ""}> Bỏ các tiết điền sẵn, tính lại từ đầu</label></div></div>`
                    : ""
                }`
              : drop("tplDrop", "Kéo thả hoặc bấm để chọn template báo giảng tuần (.xlsx)", "Tải từ CSDL. Chọn nhiều tuần cùng lúc cũng được, hệ thống làm lần lượt. Tệp đã điền sẵn thì được soi lại từng tiết.", true)
          }
        </section>
        ${
          t
            ? `<section class="card"><h2>2. Ngày nghỉ trong tuần</h2><p class="small muted" style="margin-top:-4px">Ngày đánh dấu nghỉ: các tiết ghi “Nghỉ lễ”, không báo tiết PPCT${st.cal.length ? "; lịch nghỉ của trường đã được áp dụng sẵn" : ""}.</p>
              <div class="bg-days">${days
                .map((d) => {
                  const on = st.off[d] != null;
                  const dd = BG.dayOf(t, d);
                  return `<div class="bg-day ${on ? "on" : ""}"><label class="row nowrap" style="gap:8px"><input type="checkbox" data-off="${u.esc(d)}" ${on ? "checked" : ""}><b>${THU[d] || "Thứ " + d}</b><span class="small muted">${fmtD(dd)}</span></label>${
                    on ? `<input class="sm" data-offn="${u.esc(d)}" value="${u.esc(st.off[d] || "")}" placeholder="Lí do, ví dụ: Nghỉ lễ 20/11">` : ""
                  }</div>`;
                })
                .join("")}</div></section>
            <section class="card"><h2>3. Sổ báo giảng và tiết đã báo</h2>
              <p class="small muted" style="margin-top:-4px">Mỗi tuần làm trên hệ thống hoặc nạp từ tệp được ghi vào sổ. Tiết đã có trong sổ sẽ không bị báo lại.${st.la && st.la.length ? ` Tuần ${st.la.join(", ")} trong tài khoản này là tệp của giáo viên khác nên không tính vào sổ của ${u.esc(st.tpl.gv || "thầy cô")}.` : ""}</p>
              ${strip()}${gapBox()}${soat()}
              ${drop("prevDrop", "Nạp báo giảng các tuần trước (chọn được nhiều tệp)", "Dùng tệp đã điền: tệp tải từ hệ thống hoặc tệp “Lịch báo giảng” xuất từ CSDL.", true)}
              <div class="tbl-wrap" style="margin-top:10px"><table class="t bg-tbl"><tr><th>Môn</th><th>Lớp</th><th>Số tiết tuần này</th><th>Đã báo đến tiết</th><th>Tuỳ chọn</th></tr>${ks
                .map((k) => {
                  const hd = BG.isHDTN(k.mon);
                  const sty = hd ? BG.stylesOf(k.rows || []) : [];
                  const kinds = [...new Set(sty.map((x) => x.s).filter(Boolean))];
                  const opts = (k.rows || []).map((r, i) => `<option value="${u.esc(r[0])}" ${st.last[k.key] === r[0] ? "selected" : ""}>${u.esc(r[0])}${sty[i] && sty[i].s ? " · " + u.esc(sty[i].s) : ""} – ${u.esc(String(r[1]).slice(0, 60))}</option>`).join("");
                  const inf = st.res.info[k.key] || {}, es = st.res.est[k.key], so = st.res.sot[k.key], cu = inf.cu || [];
                  const role = st.roles[k.key] || "auto";
                  const hasTH = (k.rows || []).some(BG.isTH);
                  return `<tr><td>${u.esc(k.mon)}</td><td><b>${u.esc(k.lop)}</b></td><td class="num">${k.n}</td><td>${
                    k.rows ? (hd && role !== "all" && t.tuan
                      ? `<span class="small">Tính theo tuần: tuần ${t.tuan} gồm tiết ${((w) => (w ? `<b>${u.esc(k.rows[w.cn][0])}</b> (GVCN), ${w.bm.map((i) => u.esc(k.rows[i][0])).join(", ")} (GVBM)` : "?"))(BG.hdtnWeek(k.rows, t.tuan))}</span>`
                      : `<select data-last="${u.esc(k.key)}" style="max-width:340px"><option value="~" ${st.last[k.key] == null ? "selected" : ""}>${inf.need ? "Chưa biết: chọn tiết đã báo gần nhất" : cu.length || inf.tuan ? `Theo sổ: ${cu.length ? "tiết " + u.esc(cu[cu.length - 1]) : "đã lưu"} (tuần ${inf.tuan})` : "Theo sổ: chưa báo tiết nào"}</option><option value="" ${st.last[k.key] === "" ? "selected" : ""}>Bắt đầu từ tiết đầu</option>${opts}</select>${es ? `<div class="tiny bg-am">Tính bù ${st.res.gaps.map((w) => "tuần " + w).join(", ")}: tiết ${es.map(u.esc).join(", ")}</div>` : ""}${so ? `<div class="tiny bg-am">Bỏ sót trong sổ: tiết ${so.slice(0, 8).map(u.esc).join(", ")}${so.length > 8 ? "…" : ""}</div>` : ""}`) : `<span class="pill bad">Chưa có Syllabus</span>`
                  }</td><td class="small">${
                    hd
                      ? `<select data-role="${u.esc(k.key)}" title="Kiểu tiết HĐTN cần báo"><option value="auto" ${role === "auto" ? "selected" : ""}>Tự động: tiết 1 thứ Hai là GVCN</option>${kinds
                          .map((x) => `<option value="${u.esc(x)}" ${role === x ? "selected" : ""}>Chỉ tiết ${u.esc(x)}</option>`)
                          .join("")}<option value="all" ${role === "all" ? "selected" : ""}>Tất cả các tiết</option></select>${kinds.length ? "" : `<div class="tiny muted">Syllabus chưa có kiểu tiết GVCN/GVBM</div>`}${inf.home ? `<div class="tiny muted">Thầy cô là chủ nhiệm lớp này</div>` : ""}`
                      : ""
                  }${hasTH ? `<label class="row nowrap small" style="gap:6px"><input type="checkbox" data-th="${u.esc(k.key)}" ${st.th[k.key] ? "checked" : ""}> Báo cả tiết TH (tăng cường)</label>` : ""}${BG.skipKT(k.mon) ? `<span class="tiny muted">Không báo tiết kiểm tra chung</span>` : ""}</td></tr>`;
                })
                .join("")}</table></div></section>
            <section class="card"><div class="row"><h2 class="grow" style="margin:0">4. Kết quả</h2><span class="pill ok">${filled} tiết đã điền</span>${flagged.length ? `<span class="pill warn">${flagged.length} dòng cần xem</span>` : ""}</div>
              <div class="tbl-wrap" style="margin-top:10px"><table class="t bg-tbl"><tr><th>Thứ</th><th>Buổi</th><th>Tiết</th><th>Kiểu</th><th>Môn</th><th>Lớp</th><th>Tiết theo PPCT</th><th>Tên bài dạy</th></tr>${st.res.rows
                .filter((o) => o.mon || o.kieu)
                .map((o) => {
                  const k = keys().find((x) => x.key === o.key);
                  const sel = k && k.rows ? `<select data-fix="${o.r}" class="${o.auto ? "auto" : o.fixed ? "fixed" : ""}"><option value="">${o.auto ? u.esc(o.out) + " (tự động)" : "– để trống –"}</option>${k.rows.map((r) => `<option value="${u.esc(r[0])}" ${st.fix[o.r] === r[0] || (o.fixed && o.out === r[0]) ? "selected" : ""}>${u.esc(r[0])}</option>`).join("")}</select>` : `<b>${u.esc(o.out || "")}</b>`;
                  return `<tr class="${o.lv === "off" ? "off" : o.lv === "bad" ? "bad" : o.lv === "warn" || o.alt ? "warn" : ""}" id="r${o.r}"><td>${u.esc(o.thu)}</td><td>${u.esc(o.buoi)}</td><td>${u.esc(o.tkb)}</td><td>${u.esc(o.kieuOut || "")}</td><td>${u.esc(o.mon)}</td><td><b>${u.esc(o.lop)}</b></td><td>${sel}</td><td class="small">${o.kieuTiet ? `<span class="pill" style="font-size:11px;padding:1px 7px;margin-right:6px">${u.esc(o.kieuTiet)}</span>` : ""}${u.esc(o.ten || "")}${o.alt ? `<div class="bg-flag">${o.goi ? "Gợi ý theo phân phối 35 tuần:" : "Hệ thống tính ra"} <b>${u.esc(o.alt)}</b> – ${u.esc(o.altTen || "")} <button class="btn sm" data-alt="${o.r}">Dùng ${u.esc(o.alt)}</button></div>` : ""}${o.flag ? `<div class="bg-flag ${o.lv === "info" ? "info" : ""}">${u.esc(o.flag)}${o.noteOut && o.flag === "Ngày nghỉ" ? ": " + u.esc(o.noteOut) : ""}</div>` : ""}</td></tr>`;
                })
                .join("")}</table></div>
              ${((v) => (v.length ? `<div class="bg-note bad" id="vuong"><b>Còn ${v.length} việc cần xử lí trước khi tải tệp:</b><ul>${v.slice(0, 8).map((x) => `<li><a href="${x.to}">${u.esc(x.t)}</a></li>`).join("")}${v.length > 8 ? `<li>và ${v.length - 8} dòng khác</li>` : ""}</ul>${v.every((x) => x.r) ? `<label class="row nowrap small" style="gap:7px"><input type="checkbox" id="chiu" ${st.chiu ? "checked" : ""}> Tôi đã đối chiếu từng dòng ở trên và vẫn muốn tải như vậy</label>` : ""}</div>` : ""))(vuong())}
              <div class="row" style="margin-top:14px;gap:10px"><button class="btn primary lg" id="dlx" ${((v) => v.length && !(st.chiu && v.every((x) => x.r)))(vuong()) ? "disabled" : ""}>${ic("download")} Tải tệp Excel báo giảng</button><span class="small muted">Tệp <b>${u.esc(outName())}</b> giữ nguyên mẫu của CSDL (chỉ ghi các ô cần điền) – tải thẳng lên hệ thống. Sau khi tải, hệ thống nhớ tiết đã báo cho tuần sau.</span></div>${
                st.done
                  ? `<div class="bg-done"><span>${ic("check")}<span>Đã tải <b>${u.esc(st.done)}</b>. Làm tiếp tuần ${st.queue.length ? st.queue[0].tuan : "sau"}?</span></span><button class="btn primary" id="newWeek2">${st.queue.length ? `Làm tuần ${st.queue[0].tuan} ›` : "↺ Báo giảng tuần mới"}</button></div>`
                  : ""
              }</section>`
            : ""
        }
      </div>
      <aside class="col" style="gap:16px;min-width:0">
        <section class="card bg-rules"><h3>Quy tắc điền</h3><ul class="small">
          <li>Báo lần lượt theo từng tuần; mỗi tiết của một lớp chỉ báo một lần. Thiếu tuần ở giữa thì hệ thống báo ngay và không báo lại tiết của tuần đó.</li>
          <li>Ngữ văn, Lịch sử, Địa lí, LS&amp;ĐL, GDCD, GDKT&amp;PL (kiểm tra chung toàn trường): <b>không</b> báo tiết kiểm tra. Hôm nào kiểm tra tại lớp thì chọn tay mã tiết (KTGHK…) ở dòng đó.</li>
          <li>GDĐP, HĐTN (kiểm tra, đánh giá tại lớp): báo tiết kiểm tra như tiết thường.</li>
          <li>HĐTN: mỗi tuần 3 tiết của Syllabus. <b>Tiết đầu tiên của tuần là của GVCN</b> (thứ tự 1, 4, 7, 10…), hai tiết sau là của GVBM. Ai có HĐTN ở <b>tiết 1 sáng thứ Hai</b> thì mặc định là GVCN lớp đó. Tính theo số tuần nên thiếu tuần nào cũng không bị lệch.</li>
          <li>Tiết “TH…” (luồng tăng cường) không báo, trừ khi chọn “Báo cả tiết TH”.</li>
          <li>Dạy thay, lấp giờ: thầy cô tự chọn mã tiết của lớp đó.</li></ul></section>
        <section class="card"><h3>Syllabus năm học ${u.esc(st.nam.replace("-", "–"))}</h3><div class="small">${
          st.idx.length ? st.idx.map((x) => `<div class="row nowrap" style="gap:6px;margin:3px 0"><b>Khối ${x.khoi}</b><span class="muted grow">${x.mon.length} môn · ${x.rows} tiết</span><span class="tiny muted">${u.esc(x.nguon || "")}</span></div>`).join("") : `<p class="muted">Chưa có Syllabus.</p>`
        }</div>${
          teacher.isAdmin
            ? `<div style="margin-top:10px">${drop("sylDrop", "Quản trị: tải Syllabus năm học", "Tệp Syllabus_CSDL_K*.xlsx và Syllabus_HDTNHN_K*.xlsx (chọn nhiều tệp cùng lúc).", true)}</div>`
            : `<p class="tiny muted" style="margin-top:8px">Quản trị viên cập nhật Syllabus mỗi năm học.</p>`
        }</section>
        <section class="card"><h3>Lịch nghỉ của trường</h3><div class="small">${
          st.cal.length ? st.cal.map((c, i) => `<div class="row nowrap" style="gap:6px;margin:3px 0"><span>${u.esc(c.from.split("-").reverse().join("/"))}${c.to && c.to !== c.from ? "–" + u.esc(c.to.split("-").reverse().join("/")) : ""}</span><span class="grow muted">${u.esc(c.note || "")}</span>${teacher.isAdmin || teacher.isLeader ? `<button class="btn sm ghost" data-caldel="${i}">✕</button>` : ""}</div>`).join("") : `<p class="muted">Chưa khai báo.</p>`
        }</div>${
          teacher.isAdmin || teacher.isLeader
            ? `<div class="grid g2" style="margin-top:8px;gap:6px"><input type="date" id="calF"><input type="date" id="calT"></div><div class="row nowrap" style="gap:6px;margin-top:6px"><input id="calN" placeholder="Ví dụ: Nghỉ Tết Dương lịch" class="grow"><button class="btn sm" id="calAdd">Thêm</button></div>`
            : ""
        }</section>
      </aside></div>`);
    bind();
  }

  async function openTpl(t) {
    Object.assign(st, { tpl: t, nam: t.nam, done: "", fix: {}, off: {}, last: {}, gap: {}, redo: false, chiu: false });
    await loadSyl();
    st.cal = await BG.loadCalendar(st.nam);
    st.idx = await BG.syllabusIndex(st.nam);
    st.prog = await BG.loadProgress(teacher.uid, st.nam);
    // Sổ trên máy chủ là chính; phần vừa nạp mà chưa lưu được thì giữ lại trong phiên này
    // Đổi sang tệp của giáo viên khác thì mở sổ của người đó, không trộn hai sổ
    const ai = `${st.nam}|${t.maGv || BG.norm(t.gv || "")}`;
    if (st.ledgerAi !== ai) Object.assign(st, { loc: {}, ledger: {}, roles: {}, th: {} });
    const L = await BG.loadLedger(teacher.uid, st.nam, t);
    st.la = L.la;
    st.ledger = Object.assign({}, st.ledger, L.so, st.loc);
    // Tiến độ kiểu cũ: chỉ giữ các lớp – môn của giáo viên này
    const cap = new Set([...BG.cap(t.rows), ...Object.values(st.ledger).flatMap((x) => [...BG.cap(x.rows)])]);
    Object.keys(st.prog).forEach((k) => { const [, m, l] = k.split("|"); if (!cap.has(`${BG.norm(m)}|${l}`)) delete st.prog[k]; });
    for (const x of Object.values(st.ledger)) for (const r of x.rows) { const k = BG.khoiOf(r.lop); if (k && st.syl[k] === undefined) st.syl[k] = await BG.syllabus(st.nam, k); }
    st.ledgerAi = ai;
    const op = await BG.loadOpts(teacher.uid, st.nam);
    st.chu = BG.laChu(t, teacher);
    st.roles = Object.assign({}, op.roles, st.roles);
    st.th = Object.assign({}, op.th, st.th);
    keys().forEach((k) => BG.isHDTN(k.mon) && !st.roles[k.key] && (st.roles[k.key] = "auto"));
    autoOff();
    compute();
    render();
    const miss = keys().filter((k) => !k.rows);
    if (miss.length) u.toast(`Chưa có Syllabus cho: ${miss.map((k) => k.mon + " " + k.lop).join(", ")}.`, "bad", 5000);
  }
  function bind() {
    bindDrop("tplDrop", async (fs) => {
      try {
        const q = [];
        for (const f of fs) q.push(await BG.readTemplate(f));
        q.sort((x, y) => (x.tuan || 0) - (y.tuan || 0));
        st.queue = q.slice(1);
        await openTpl(q[0]);
      } catch (e) {
        u.toast(e.message || "Không đọc được tệp.", "bad", 5000);
      }
    });
    bindDrop("prevDrop", async (fs) => {
      try {
        const ok = [], msg = [], cur = st.tpl;
        for (const f of fs) {
          const t = await BG.readTemplate(f), n = t.rows.filter((r) => r.mon && r.ppct).length, ten = t.tuan ? "tuần " + t.tuan : t.name;
          if (t.gv && cur.gv && BG.norm(t.gv) !== BG.norm(cur.gv)) msg.push(`Tệp ${ten} là của ${t.gv}, không phải ${cur.gv}: bỏ qua.`);
          else if (t.nam !== cur.nam) msg.push(`Tệp ${ten} thuộc năm học ${t.nam}: bỏ qua.`);
          else if (!t.tuan) msg.push(`Tệp ${t.name} không ghi số tuần: bỏ qua.`);
          else if (t.tuan === cur.tuan) msg.push(`Tệp tuần ${t.tuan} là tuần đang làm: bỏ qua.`);
          else if (!n) msg.push(`Tệp tuần ${t.tuan} chưa điền tiết nào: bỏ qua. Cần tệp đã có cột “Tiết theo PPCT”.`);
          else {
            st.ledger[t.tuan] = st.loc[t.tuan] = BG.toLedger(t);
            delete st.gap[t.tuan];
            ok.push(t.tuan);
          }
        }
        // Tệp cũ có thể gồm khối chưa có trong template tuần này
        for (const w of ok) for (const r of st.ledger[w].rows) { const k = BG.khoiOf(r.lop); if (k && st.syl[k] === undefined) st.syl[k] = await BG.syllabus(st.nam, k); }
        st.last = {};
        compute();
        render();
        if (ok.length) u.toast(`Đã ghi vào sổ: ${ok.sort((x, y) => x - y).map((w) => "tuần " + w).join(", ")}.`, "ok", 3500);
        if (msg.length) u.toast(msg.join(" "), "bad", 7000);
        for (const w of ok) await BG.saveLedger(teacher.uid, st.nam, w, st.ledger[w], st.chu, st.tpl).then(() => delete st.loc[w], (e) => console.warn("Chưa lưu được sổ tuần", w, e));
      } catch (e) {
        u.toast(e.message || "Không đọc được tệp.", "bad", 5000);
      }
    });
    if (u.$("#redo")) u.$("#redo").onchange = (e) => ((st.redo = e.target.checked), (st.fix = {}), compute(), render());
    if (u.$("#fixAll")) u.$("#fixAll").onclick = () => (lech().forEach((o) => (st.fix[o.r] = o.alt)), compute(), render());
    u.$$("[data-alt]").forEach((b) => (b.onclick = () => ((st.fix[b.dataset.alt] = (st.res.rows.find((o) => String(o.r) === b.dataset.alt) || {}).alt), compute(), render())));
    u.$$("[data-gap]").forEach((b) => (b.onchange = () => ((st.gap[b.dataset.gap] = b.value), compute(), render())));
    bindDrop("sylDrop", async (fs) => {
      try {
        const parsed = [];
        for (const f of fs) parsed.push(await BG.parseSyllabus(f));
        const styles = {};
        parsed.filter((p) => p.kind === "hdtn").forEach((p) => Object.entries(p.styles).forEach(([k, v]) => (styles[k] = Object.assign(styles[k] || {}, v))));
        let n = 0;
        for (const p of parsed.filter((x) => x.kind === "csdl")) {
          for (const [k, mons] of Object.entries(p.docs)) {
            const doc = BG.mergeStyles({ v: 1, khoi: Number(k), nguon: p.name, up: Date.now(), mon: mons }, styles[k] || {});
            await BG.saveSyllabus(st.nam, k, doc);
            n++;
          }
        }
        if (!n && Object.keys(styles).length) {
          // Chỉ tải tệp HĐTN-HN: ghép vào Syllabus đang dùng.
          for (const [k, v] of Object.entries(styles)) {
            const doc = await BG.syllabus(st.nam, k);
            if (doc) await BG.saveSyllabus(st.nam, k, BG.mergeStyles(Object.assign({}, doc, { up: Date.now() }), v)), n++;
          }
        }
        st.idx = await BG.syllabusIndex(st.nam);
        if (st.tpl) (st.syl = {}), await loadSyl(), compute();
        render();
        u.toast(n ? `Đã cập nhật Syllabus ${n} khối cho năm học ${st.nam}.` : "Không thấy dữ liệu Syllabus trong tệp.", n ? "ok" : "bad", 4000);
      } catch (e) {
        u.toast(e.message || "Không đọc được tệp Syllabus.", "bad", 5000);
      }
    });
    const nw = async () => {
      if (!st.done && !(await u.confirm("Báo giảng tuần này **chưa tải về**. Vẫn xoá để làm báo giảng tuần mới?", "Làm tuần mới"))) return;
      // Giữ lựa chọn GVCN/GVBM, tiết TH của từng lớp; tiết đã báo đọc lại từ sổ khi nạp template tuần mới.
      const nx = st.queue.shift();
      Object.assign(st, { tpl: null, res: null, last: {}, src: {}, off: {}, fix: {}, prog: {}, done: "", gap: {}, redo: false, chiu: false });
      if (nx) return window.scrollTo(0, 0), openTpl(nx);
      render();
      window.scrollTo(0, 0);
      u.toast("Đã làm mới – tải template báo giảng của tuần mới.", "ok");
    };
    [u.$("#newWeek"), u.$("#newWeek2")].forEach((b) => b && (b.onclick = nw));
    const nt = u.$("#newTpl");
    if (nt) nt.onclick = () => ((st.tpl = null), (st.res = null), (st.queue = []), render());
    u.$$("[data-off]").forEach(
      (b) =>
        (b.onchange = () => {
          if (b.checked) st.off[b.dataset.off] = "Nghỉ lễ";
          else delete st.off[b.dataset.off];
          compute();
          render();
        })
    );
    u.$$("[data-offn]").forEach((b) => (b.onchange = () => ((st.off[b.dataset.offn] = b.value.trim() || "Nghỉ lễ"), compute(), render())));
    u.$$("[data-last]").forEach(
      (b) =>
        (b.onchange = () => {
          const k = b.dataset.last;
          if (b.value === "~") delete st.last[k];
          else st.last[k] = b.value;
          compute();
          render();
        })
    );
    const keepOpts = () => BG.saveOpts(teacher.uid, st.nam, st.roles, st.th).catch(() => {});
    u.$$("[data-role]").forEach((b) => (b.onchange = () => ((st.roles[b.dataset.role] = b.value), keepOpts(), compute(), render())));
    u.$$("[data-th]").forEach((b) => (b.onchange = () => ((st.th[b.dataset.th] = b.checked), keepOpts(), compute(), render())));
    u.$$("[data-fix]").forEach(
      (b) =>
        (b.onchange = () => {
          if (b.value) st.fix[b.dataset.fix] = b.value;
          else delete st.fix[b.dataset.fix];
          compute();
          render();
        })
    );
    if (u.$("#chiu")) u.$("#chiu").onchange = (e) => ((st.chiu = e.target.checked), render());
    // Bấm vào một việc thì cuộn tới đúng dòng (không đổi địa chỉ trang)
    u.$$("#vuong a").forEach((a) => (a.onclick = (e) => {
      e.preventDefault();
      const x = u.$(a.getAttribute("href"));
      if (x) (x.scrollIntoView({ block: "center", behavior: "smooth" }), x.classList.add("nhay"), setTimeout(() => x.classList.remove("nhay"), 1600));
    }));
    if (u.$("#tuanIn")) u.$("#tuanIn").onchange = (e) => ((st.tpl.tuan = Math.min(35, Math.max(0, Number(e.target.value) || 0))), compute(), render());
    const dl = u.$("#dlx");
    if (dl)
      dl.onclick = async () => {
        dl.disabled = true;
        try {
          BG.lastFallback = false;
          const blob = await BG.exportXlsx(st.tpl, st.res.rows);
          const fname = outName();
          u.downloadBlob(fname, blob);
          st.done = fname;
          if (BG.lastFallback) u.toast("Đã ghi tệp bằng phương án dự phòng (dữ liệu đủ, định dạng có thể khác mẫu một chút). Thầy cô gửi template cho quản trị để kiểm tra.", "", 6000);
          let kept = true;
          st.ledger[st.tpl.tuan] = st.loc[st.tpl.tuan] = { tuan: st.tpl.tuan, src: "web", rows: st.res.rows.filter((o) => o.mon && o.lop).map((o) => ({ thu: o.thu, buoi: o.buoi, tkb: o.tkb, mon: o.mon, lop: o.lop, ppct: o.out || "", kieu: o.kieuOut || "" })) };
          try {
            await BG.saveProgress(teacher.uid, st.nam, st.tpl.tuan, st.res.last, st.res.rows, st.chu, st.tpl);
            await BG.saveOpts(teacher.uid, st.nam, st.roles, st.th);
            delete st.loc[st.tpl.tuan];
          } catch (e) {
            kept = false;
          }
          render();
          if (kept) u.toast(`Đã tải ${fname}. Hệ thống đã nhớ tiết đã báo để điền tuần sau.`, "ok", 4000);
          else
            u.modal(`<h2>Đã tải tệp, nhưng chưa lưu được tiến độ</h2><p>Tệp báo giảng vẫn đúng và dùng được. Tuy nhiên máy chủ chưa cho lưu tiết đã báo của tuần này, nên tuần sau hệ thống chưa tự biết tiết gần nhất.</p>
              <p class="small muted">Cách khắc phục: báo quản trị viên cập nhật luật bảo mật Firebase (tệp firebase/database.rules.json) rồi tải lại trang. Trong lúc chờ, tuần sau thầy cô nạp lại các tệp báo giảng đã làm ở mục 3 để hệ thống đọc tiết gần nhất.</p><div class="row" style="justify-content:flex-end"><button class="btn primary" data-close>Đã hiểu</button></div>`);
        } catch (e) {
          u.toast("Không tạo được tệp: " + (e.message || e), "bad", 5000);
        }
        if (dl.isConnected) dl.disabled = false;
      };
    const ca = u.$("#calAdd");
    if (ca)
      ca.onclick = async () => {
        const f = u.$("#calF").value, t = u.$("#calT").value || f, n = u.$("#calN").value.trim();
        if (!f) return u.toast("Chọn ngày bắt đầu nghỉ.", "bad");
        await L360.store.push(`baogiang/lich/${st.nam}`, { from: f, to: t < f ? f : t, note: n || "Nghỉ lễ" });
        st.cal = await BG.loadCalendar(st.nam);
        if (st.tpl) autoOff(), compute();
        render();
      };
    u.$$("[data-caldel]").forEach(
      (b) =>
        (b.onclick = async () => {
          const all = (await L360.store.get(`baogiang/lich/${st.nam}`)) || {};
          const c = st.cal[Number(b.dataset.caldel)];
          const k = Object.keys(all).find((x) => all[x] && all[x].from === c.from && all[x].note === c.note);
          if (k) await L360.store.set(`baogiang/lich/${st.nam}/${k}`, null);
          st.cal = await BG.loadCalendar(st.nam);
          render();
        })
    );
  }

  (async function init() {
    teacher = await L360.Auth.requireTeacher(app, { title: "Đăng nhập để làm báo giảng" });
    st.idx = await BG.syllabusIndex(st.nam);
    st.cal = await BG.loadCalendar(st.nam);
    render();
  })();
})();
