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
  const st = { nam: BG.yearOf(), tpl: null, syl: {}, last: {}, lastTH: {}, cq: {}, theoKH: {}, cuMa: {}, lo: null, xongLo: null, src: {}, roles: {}, th: {}, kt: {}, sotiet: null, mo: "", off: {}, fix: {}, res: null, cal: [], prog: {}, idx: [], done: "", ledger: {}, loc: {}, gap: {}, redo: false, chiu: false, queue: [] };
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
    const o = { syl: st.syl, sotiet: st.sotiet, ledger: st.ledger, prev: st.prog, last: st.last, lastTH: st.lastTH, cq: st.cq, theoKH: st.theoKH, roles: st.roles, th: st.th, kt: st.kt, off: st.off, fix: st.fix, gap: st.gap, cal: st.cal, khac: st.queue };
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
    const thieu = st.res.chan.filter((w) => !st.gap[w]);
    const v = thieu.length ? [{ t: `${thieu.length > 1 ? `Tuần ${thieu[0]} đến ${thieu[thieu.length - 1]}` : `Tuần ${thieu[0]}`} chưa có trong sổ: nạp tệp tuần ${thieu[thieu.length - 1]} hoặc chọn cách tính ở mục 3`, to: "#gap" }] : [];
    const chua = st.res.need.length, cb = (o) => st.res.need.includes(o.key) && !o.out;
    if (chua) v.push({ t: `${chua} lớp chưa biết đã báo đến tiết nào: xem mục 3`, to: "#chuaBiet" });
    nhomTH().forEach((l) => v.push({ t: `${l[0].mon} ${l.map((k) => k.lop).join(", ")} chưa biết đã báo TH đến số mấy: chọn ở mục 3`, to: "#moTH" }));
    st.res.rows.filter((o) => o.mon && o.lv === "bad" && !cb(o)).forEach((o) => v.push({ t: `Thứ ${o.thu} ${String(o.buoi).toLowerCase()} tiết ${o.tkb}, ${o.mon} ${o.lop}: ${o.flag}`, to: `#r${o.r}`, r: 1 }));
    lech().forEach((o) => v.push({ t: `Thứ ${o.thu} ${String(o.buoi).toLowerCase()} tiết ${o.tkb}, ${o.mon} ${o.lop}: tệp ghi ${o.out}, hệ thống tính ra ${o.alt}`, to: `#r${o.r}`, r: 1 }));
    return v;
  }
  function soat() {
    const cho = st.queue.map((x) => x.tuan), a = BG.audit(st.syl, st.ledger, st.tpl.tuan).filter((x) => !cho.includes(x.w)); // tuần đang chờ sẽ được tính lại
    if (!a.length) return "";
    const by = {};
    a.forEach((x) => (by[x.w] = by[x.w] || []).push(x));
    return `<div class="bg-note bad"><b>Soát sổ thấy ${a.length} tiết đã báo chưa đúng ở các tuần khác:</b><ul>${Object.entries(by).map(([w, l]) => `<li><b>Tuần ${w}</b>: ${l.map((x) => `${u.esc(x.mon)} ${u.esc(x.lop)} ghi ${u.esc(x.code)}, ${u.esc(x.vi)}`).join("; ")}</li>`).join("")}</ul><span class="small">Bấm “Đổi template”, chọn một lượt tệp của các tuần này và tuần đang làm, bấm nút làm một lượt, xong thì nộp lại CSDL. Kết quả tuần đang làm không bị ảnh hưởng.</span></div>`;
  }
  const noiTuan = (ds) => (ds.length < 3 ? ds.join(", ") : ds[ds.length - 1] - ds[0] === ds.length - 1 ? `${ds[0]}–${ds[ds.length - 1]}` : ds.join(", "));
  // Tuần thiếu nằm sát tuần đang làm: phải nạp tệp hoặc chọn cách tính. Tuần thiếu ở giữa thì chỉ báo cho biết.
  function gapBox() {
    const R = st.res, C = R.chan;
    if (!C.length) return "";
    const cuoi = C[C.length - 1], v = st.gap[cuoi], chung = C.every((w) => st.gap[w] === v) ? v : "";
    return `<div class="bg-note warn" id="gap"><b>Sổ chưa có tuần ${noiTuan(C)}.</b> Chắc nhất là nạp tệp đã báo của <b>tuần ${cuoi}</b> ở ô bên trên (chỉ cần tuần gần nhất). Chưa có tệp thì chọn:
      <label class="row nowrap" style="gap:8px;margin-top:8px"><input type="radio" name="gap" value="du" ${chung === "du" ? "checked" : ""}><span>${st.sotiet ? "Đã dạy đủ theo <b>bảng phân chia số tiết</b> của trường" : "Đã dạy đủ theo thời khoá biểu"}: hệ thống tính bù các tuần này</span></label>
      <label class="row nowrap" style="gap:8px;margin-top:4px"><input type="radio" name="gap" value="bo" ${chung === "bo" ? "checked" : ""}><span>${C.length > 1 ? "Các tuần này" : "Tuần này"} không dạy, không báo tiết nào</span></label></div>`;
  }
  // Lớp chưa có trong sổ: lấy điểm xuất phát theo bảng số tiết cho cả loạt
  function needBox() {
    const R = st.res, ds = keys().filter((k) => R.need.includes(k.key)), co = ds.filter((k) => (R.info[k.key] || {}).khoach);
    if (!ds.length) return "";
    return `<div class="bg-note warn" id="chuaBiet"><b>${ds.length === 1 ? `${u.esc(ds[0].mon)} ${u.esc(ds[0].lop)} chưa` : `${ds.length} lớp chưa`} biết đã báo đến tiết nào.</b> Chắc nhất là nạp tệp đã báo của tuần ${st.tpl.tuan - 1} ở ô bên trên.
      ${co.length ? `<div class="row" style="gap:10px;margin-top:8px"><button class="btn sm primary" id="theoKH">Dùng tiến độ theo bảng số tiết${co.length < ds.length ? ` cho ${co.length} lớp` : ""}</button><span class="small">Hết tuần ${st.tpl.tuan - 1}: ${co.slice(0, 4).map((k) => `${u.esc(k.mon)} ${u.esc(k.lop)} tiết <b>${u.esc(R.info[k.key].khoach.c)}</b>`).join(" · ")}${co.length > 4 ? " …" : ""}</span></div>` : ""}</div>`;
  }
  // Lớp tuần này có TH mà sổ không cho biết các tuần trước đã báo TH đến số mấy; gộp các lớp cùng môn, cùng khối để chọn một lần
  function nhomTH() {
    const g = {};
    keys().forEach((k) => {
      const f = st.res.info[k.key] || {};
      if (f.moTH && f.n > f.soC) (g[k.mon + k.khoi] = g[k.mon + k.khoi] || []).push(k);
    });
    return Object.values(g);
  }
  function thBox() {
    const g = nhomTH(), t = st.tpl.tuan - 1;
    if (!g.length) return "";
    return `<div class="bg-note warn" id="moTH"><b>Đến hết tuần ${t} đã báo TH đến số mấy?</b> Sổ không có tiết TH nào của các lớp này. Chọn đúng số TH cuối cùng đã báo trên CSDL để tuần ${t + 1} báo tiếp, không trùng số. Lớp nào khác các lớp còn lại thì sửa riêng ở cột “Đã báo đến”.
      <div class="bg-hoi">${g.map((l) => {
        const kh = ((st.res.info[l[0].key] || {}).khoach || {}).th;
        return `<label class="field">${u.esc(l[0].mon)} ${l.map((k) => u.esc(k.lop)).join(", ")}<select data-nhomth="${u.esc(l.map((k) => k.key).join("~"))}"><option value="~" selected disabled>Chọn số TH</option><option value="">Chưa báo TH lần nào, bắt đầu từ TH1</option>${l[0].rows.filter(BG.isTH).map((r) => `<option value="${u.esc(r[0])}">Đến ${u.esc(r[0])}</option>`).join("")}</select>${kh ? `<span class="tiny muted">Tuần nào cũng báo TH thì khoảng ${u.esc(kh)}</span>` : ""}</label>`;
      }).join("")}</div></div>`;
  }
  // Chọn nhiều tuần cùng lúc: làm lần lượt, hoặc để hệ thống tính cả loạt rồi gộp vào một tệp .zip
  function hangCho() {
    const lo = st.lo, xong = lo ? lo.ds.map((x) => x.tuan) : [], ds = [st.tpl.tuan || "?", ...st.queue.map((x) => x.tuan || "?")], v = vuong();
    if (!st.queue.length && !xong.length) return "";
    return `<div class="bg-note ${xong.length && v.length ? "warn" : ""}" id="hangCho"><b>${xong.length ? `Đã xong tuần ${noiTuan(xong)}, còn tuần ${noiTuan(ds)}.` : `Đã chọn ${ds.length} tuần: ${noiTuan(ds)}.`}</b>
      ${xong.length && v.length ? `Tuần ${st.tpl.tuan} có ${v.length} việc cần thầy cô xem ở mục ${v[0].r ? 4 : 3}. Xử lí xong thì bấm làm tiếp.` : `Bấm nút dưới đây, hệ thống tính lần lượt từng tuần (mã đã điền sẵn trong tệp được tính lại) rồi gộp vào một tệp .zip. Trước khi bấm, xem cột “Đã báo đến” ở mục 3 đã đúng chưa.`}
      <div class="row" style="gap:10px;margin-top:10px;flex-wrap:wrap"><button class="btn sm primary" id="caLo">${xong.length ? `Làm tiếp ${ds.length} tuần còn lại` : `Làm cả ${ds.length} tuần một lượt`}</button><span class="small">Hoặc làm từng tuần như bình thường.</span></div></div>`;
  }
  // Kết quả của cả loạt vừa làm: tuần nào đổi mã thì phải nộp lại
  function xongLo() {
    const x = st.xongLo;
    if (!x) return "";
    const doi = x.tuan.filter((w) => Object.keys(st.cuMa).some((id) => id.startsWith(w + "|") && st.cuMa[id].join() !== (w === st.tpl.tuan ? st.res.rows.filter((o) => id === w + "|" + o.key && o.out && !/^(dạy thay|lấp giờ)$/i.test(o.kieu || "")).map((o) => o.out) : maTuan(w, id.slice(id.indexOf("|") + 1))).join()));
    return `<div class="bg-note" id="xongLo"><b>Đã làm xong tuần ${noiTuan(x.tuan)}</b> và tải về tệp <b>${u.esc(x.ten)}</b>. ${doi.length ? `Tuần ${noiTuan(doi)} có đổi mã so với tệp cũ: thầy cô nộp lại các tuần đó lên CSDL. Trong bảng dưới đây, mã gạch ngang là mã cũ.` : "Không tuần nào đổi mã so với tệp cũ."}
      <div class="row" style="margin-top:10px"><button class="btn sm" id="taiLo">${ic("download")} Tải lại tệp .zip</button></div></div>`;
  }
  // Các tuần trước báo theo cách cũ (tiết nào cũng là chính khoá, chưa có TH): nói rõ tuần nào, lớp nào và cách sửa
  function chuaTach(ks) {
    if (st.queue.length || st.lo) return "";
    const cur = st.tpl.tuan, sai = BG.tuanThieuTH(st.syl, st.sotiet, st.ledger, st.th), nhom = {};
    ks.forEach((k) => (sai[k.key] || []).filter((w) => w < cur).forEach((w) => {
      const g = (nhom[k.mon] = nhom[k.mon] || { lop: new Set(), tuan: new Set() });
      g.lop.add(k.lop);
      g.tuan.add(w);
    }));
    const ds = Object.entries(nhom);
    if (!ds.length) return "";
    const dau = Math.min(...ds.flatMap(([, g]) => [...g.tuan]));
    return `<div class="bg-note warn" id="chuaTach">${ds.map(([m, g]) => `<div><b>${u.esc(m)} ${[...g.lop].map(u.esc).join(", ")}: tuần ${noiTuan([...g.tuan].sort((a, b) => a - b))} báo mọi tiết là chính khoá, chưa có tiết TH.</b></div>`).join("")}Quy tắc của trường là mỗi tuần báo đủ chính khoá trước, các tiết còn lại là TH. Cần làm lại từ tuần ${dau}: bấm “Đổi template”, chọn một lượt tệp từ tuần ${dau} đến tuần ${cur}, rồi bấm nút làm một lượt.</div>`;
  }
  // Mã đã báo của một lớp trong một tuần của sổ
  const maTuan = (w, key) => u.vals((st.ledger[w] || {}).rows || {}).filter((o) => BG.keyFor(st.syl, o) === key && !/^(dạy thay|lấp giờ)$/i.test(o.kieu || "")).flatMap((o) => String(o.ppct || "").split(/[,;]/).map(BG.maOf).filter(Boolean));
  const vietMa = (ds) => ds.map((c) => (/^TH\d/i.test(c) ? `<i>${u.esc(c)}</i>` : u.esc(c))).join(", ");
  // Các tuần cũ đã báo, tuần này báo mấy tiết: mỗi lớp một hàng, bấm vào ô để sửa
  function bangLop(ks) {
    // Bốn tuần gần nhất, bắt đầu từ tuần đầu tiên có trong sổ; bấm "Xem các tuần trước" thì hiện hết
    const R = st.res, cur = st.tpl.tuan || 0, co1 = Math.min(cur - 1, ...R.weeks), dau = st.rong === true ? 1 : st.rong ? Math.min(st.rong, cur - 1) : Math.max(1, cur - (innerWidth < 720 ? 1 : 4), Math.min(co1, cur - 1)), ws = cur > 1 ? Array.from({ length: cur - dau }, (_, i) => dau + i) : [];
    const oTuan = (k, w) => {
      const ds = maTuan(w, k.key), co = st.ledger[w], id = w + "|" + k.key, bu = !ds.length && R.chan.includes(w) ? st.gap[w] : "";
      if (st.mo === id) return `<td class="bg-o"><input class="sm" data-osua="${u.esc(id)}" value="${u.esc(ds.join(", "))}" placeholder="20, 21" aria-label="Mã tiết tuần ${w}"></td>`;
      const uoc = !ds.length && !co ? (R.estTuan[k.key] || {})[w] || [] : [], hd = BG.isHDTN(k.mon);
      const cu = st.cuMa[id], doi = cu && cu.join() !== ds.join() ? `<s>${vietMa(cu)}</s>` : "";
      const t = ds.length ? doi + vietMa(ds) : bu === "bo" ? "không dạy" : uoc.length ? vietMa(uoc) : co || hd ? "–" : "?";
      return `<td class="bg-o"><button type="button" data-o="${u.esc(id)}" class="${ds.length ? (doi ? "doi" : "") : uoc.length ? "uoc" : co || hd ? "trong" : "thieu"}" title="Tuần ${w}: ${uoc.length ? "tính bù theo bảng số tiết, bấm để sửa" : doi ? "mã vừa tính lại, gạch ngang là mã cũ trong tệp" : ds.length ? "bấm để sửa mã đã báo" : "bấm để điền mã đã báo"}">${t}</button></td>`;
    };
    const chon = (k, th) => {
      const inf = R.info[k.key] || {}, v = (th ? st.lastTH : st.last)[k.key], cu = (th ? inf.cuTH : inf.cu) || [], ds = k.rows.filter((r) => BG.isTH(r) === th), es = (R.est[k.key] || []).filter((c) => /^TH\d/i.test(c) === th);
      const goi = th ? (cu.length ? `Đến ${u.esc(cu[cu.length - 1])}` : es.length ? "Tính bù" : inf.moTH ? "Chưa rõ số TH" : "Chưa báo TH") : inf.need ? "Chưa biết" : inf.theoKH ? `Theo bảng số tiết: ${u.esc((inf.khoach || {}).c || "")}` : inf.tuTep != null ? (inf.tuTep ? `Đến tiết ${u.esc(inf.tuTep)}` : "Chưa báo tiết nào") : cu.length ? `Đến tiết ${u.esc(es.length ? es[es.length - 1] : cu[cu.length - 1])}` : inf.tuan ? "Theo tiến độ đã lưu" : "Chưa báo tiết nào";
      return `<select data-${th ? "lastth" : "last"}="${u.esc(k.key)}" class="${v != null ? "fixed" : ""}" aria-label="${th ? "TH đã báo đến" : "Đã báo đến tiết"}"><option value="~" ${v == null ? "selected" : ""}>${goi}</option><option value="" ${v === "" ? "selected" : ""}>Bắt đầu từ ${th ? "TH1" : "tiết đầu"}</option>${ds.map((r) => `<option value="${u.esc(r[0])}" ${v === r[0] ? "selected" : ""}>${u.esc(r[0])} – ${u.esc(String(r[1]).slice(0, 60))}</option>`).join("")}</select>`;
    };
    st.chonMa = chon;
    return `<div class="tbl-wrap" style="margin-top:10px"><table class="t bg-tbl bg-lop"><tr><th>Lớp</th>${ws.map((w) => `<th class="num">Tuần ${w}</th>`).join("")}<th>Đã báo đến</th><th>${cur ? `Tuần ${cur}` : "Tuần này"}</th></tr>${ks.map((k) => {
      const hd = BG.isHDTN(k.mon), inf = R.info[k.key] || {}, role = st.roles[k.key] || "auto", sty = hd ? BG.stylesOf(k.rows || []) : [], kinds = [...new Set(sty.map((x) => x.s).filter(Boolean))], so = R.sot[k.key];
      const dau0 = `<td class="bg-ten"><b>${u.esc(k.lop)}</b><span>${u.esc(k.mon)}</span></td>`;
      if (!k.rows) return `<tr class="bad">${dau0}${ws.map(() => "<td></td>").join("")}<td><span class="pill bad">Chưa có Syllabus</span></td><td>${k.n} tiết</td></tr>`;
      if (hd) {
        const W = cur ? BG.hdtnWeek(k.rows, cur) : null, m = (i) => u.esc(k.rows[i][0]);
        return `<tr>${dau0}${ws.map((w) => oTuan(k, w)).join("")}<td>${role === "all" ? chon(k, false) : W ? `<span class="tiny">Tuần ${cur}: <b>${m(W.cn)}</b> GVCN<br>${W.bm.map(m).join(", ")} GVBM</span>` : "?"}</td><td><select data-role="${u.esc(k.key)}" title="Kiểu tiết HĐTN cần báo"><option value="auto" ${role === "auto" ? "selected" : ""}>Tự động</option>${kinds.map((x) => `<option value="${u.esc(x)}" ${role === x ? "selected" : ""}>Chỉ tiết ${u.esc(x)}</option>`).join("")}<option value="all" ${role === "all" ? "selected" : ""}>Tất cả các tiết</option></select>${inf.home ? `<div class="tiny muted">Chủ nhiệm lớp này</div>` : ""}</td></tr>`;
      }
      const kh = inf.khoach, lech = kh && !inf.need && !inf.theoKH ? kh.lech : 0, th = inf.cuTH || [], dTH = st.lastTH[k.key], nTH = (inf.n || 0) - inf.soC;
      const nay = inf.tach
        ? `<label class="bg-cq"><input type="number" class="sm" min="0" max="${inf.n}" value="${inf.soC}" data-cq="${u.esc(k.key)}"> chính khoá</label><div class="tiny">${`<b>${Math.max(0, nTH)}</b> tiết TH`}</div>${inf.them ? `<div class="tiny bg-am">Thêm ${inf.them} tiết để kịp xong chính khoá ${cur <= BG.HK1 ? "học kì I" : "năm học"}</div>` : inf.n && !nTH && inf.conC == null && st.cq[k.key] == null ? `<div class="tiny">Tuần này lớp chỉ có ${inf.n} tiết</div>` : ""}${inf.conC != null ? `<div class="tiny">${inf.conC ? `Còn ${inf.conC} tiết chính khoá` : "Đã xong chính khoá"}${cur <= BG.HK1 ? " của học kì I" : ""}</div>` : ""}`
        : `<b>${inf.n || k.n}</b> tiết${inf.coTH && !inf.need ? `<div class="tiny bg-am">${st.th[k.key] === "khong" ? "Đang chọn không báo TH" : "Theo bảng số tiết, tuần này không có TH"}</div>` : ""}`;
      return `<tr class="${inf.need ? "warn" : ""}">${dau0}${ws.map((w) => oTuan(k, w)).join("")}<td>${chon(k, false)}${inf.tach ? `<div class="tiny muted">${th.length && dTH == null ? `TH đến ${u.esc(th[th.length - 1])}` : cur > 1 ? chon(k, true) : ""}</div>` : ""}${so ? `<div class="tiny bg-am">Bỏ sót trong sổ: ${so.slice(0, 6).map(u.esc).join(", ")}${so.length > 6 ? "…" : ""}</div>` : ""}${Math.abs(lech) > 2 ? `<div class="tiny muted">${lech > 0 ? "Nhanh" : "Chậm"} ${Math.abs(lech)} tiết so với bảng số tiết (tuần ${cur - 1}: tiết ${u.esc(kh.c)})</div>` : ""}</td><td>${nay}<button type="button" class="bg-tc" data-tc="${u.esc(k.key)}">Tuỳ chọn</button></td></tr>`;
    }).join("")}</table></div>${dau > 1 || st.rong ? `<button type="button" class="btn sm ghost" id="rong" style="margin-top:6px">${st.rong === true ? "Thu gọn, chỉ xem các tuần gần đây" : "Xem các tuần trước"}</button>` : ""}`;
  }
  // Tuỳ chọn riêng của một lớp – môn: có báo TH, có báo tiết kiểm tra không
  function hopTuyChon(key) {
    const k = keys().find((x) => x.key === key), inf = st.res.info[key] || {}, md = BG.skipKT(k.mon), kt = st.kt[key] || "", th = st.th[key] === "khong";
    const m = u.modal(`<h2 style="margin-top:0">${u.esc(k.mon)} ${u.esc(k.lop)}</h2>
      ${inf.coTH ? `<h3>Tiết TH (tự học, tăng cường)</h3><label class="row nowrap" style="gap:8px"><input type="radio" name="tcTh" value="" ${th ? "" : "checked"}><span>Báo đủ tiết chính khoá trước, còn lại là TH${st.sotiet ? " (theo bảng số tiết)" : ""}</span></label><label class="row nowrap" style="gap:8px;margin-top:6px"><input type="radio" name="tcTh" value="khong" ${th ? "checked" : ""}><span>Không báo TH, mọi tiết đều là chính khoá</span></label>${inf.tach ? `<label class="field" style="margin-top:12px">TH đã báo đến${st.chonMa(k, true)}</label>` : ""}` : ""}
      <h3 style="margin-top:16px">Tiết kiểm tra (KTGHK, KTCHK)</h3><label class="row nowrap" style="gap:8px"><input type="radio" name="tcKt" value="" ${kt ? "" : "checked"}><span>Theo môn: ${md ? "không báo, vì kiểm tra tập trung" : "có báo như tiết thường, vì kiểm tra tại lớp"}</span></label><label class="row nowrap" style="gap:8px;margin-top:6px"><input type="radio" name="tcKt" value="${md ? "co" : "khong"}" ${kt ? "checked" : ""}><span>${md ? "Có báo tiết kiểm tra của lớp này" : "Không báo tiết kiểm tra của lớp này"}</span></label>
      <div class="row" style="justify-content:flex-end;margin-top:18px"><button class="btn primary" id="tcOk">Xong</button></div>`);
    u.$("#tcOk", m.el).onclick = () => {
      const a = u.$("[name=tcTh]:checked", m.el), b = u.$("[name=tcKt]:checked", m.el);
      if (a) a.value ? (st.th[key] = a.value) : delete st.th[key];
      if (b) b.value ? (st.kt[key] = b.value) : delete st.kt[key];
      const c = u.$("[data-lastth]", m.el);
      if (c) c.value === "~" ? delete st.lastTH[key] : (st.lastTH[key] = c.value);
      delete st.cq[key];
      BG.saveOpts(teacher.uid, st.nam, st.roles, st.th, st.kt).catch(() => {});
      m.close();
      compute();
      render();
    };
  }
  // Ghi lại mã đã báo của một lớp trong tuần cũ
  async function suaO(id, chu) {
    const i = id.indexOf("|"), w = Number(id.slice(0, i)), key = id.slice(i + 1), k = keys().find((x) => x.key === key);
    st.mo = "";
    const ds = String(chu || "").split(/[,;\s]+/).map(BG.maOf).filter(Boolean), la = ds.filter((c) => !k.rows.some((r) => BG.maOf(r[0]) === c));
    if (la.length) u.toast(`Syllabus ${k.mon} khối ${k.khoi} không có mã ${la.join(", ")}.`, "bad", 5000);
    else if (ds.join() !== maTuan(w, key).join()) {
      st.ledger[w] = st.loc[w] = BG.suaSo(st.ledger[w], w, k, ds, st.syl);
      delete st.last[key];
      delete st.lastTH[key];
      delete st.theoKH[key];
      if (st.xongLo && st.xongLo.tuan.includes(w)) u.toast(`Đã sửa trong sổ. Tệp Excel tuần ${w} vừa tải chưa đổi theo: muốn đổi cả tệp thì mở lại tệp tuần ${w}.`, "", 7000);
      BG.saveLedger(teacher.uid, st.nam, w, st.ledger[w], st.chu, st.tpl).then(() => delete st.loc[w], () => u.toast("Chưa lưu được lên máy chủ, sẽ giữ trong lần làm này.", "bad", 5000));
    }
    compute();
    render();
  }

  /* ---------- Bảng phân chia số tiết ---------- */
  const namSau = (n) => n.split("-").map((x) => Number(x) + 1).join("-");
  function hopSoTiet(doc, moi) {
    const nam = moi && moi.nam ? moi.nam : st.nam, sua = teacher.isAdmin;
    let D = doc, khoi = Object.keys(D.khoi).map(Number).sort((a, b) => a - b).filter((k) => k > 5), cur = khoi.includes(st.kx) ? st.kx : khoi[0];
    const m = u.modal("", { wide: true }), lechDs = (moi && moi.lech) || [];
    const ve = () => {
      const o = D.khoi[cur] || {}, rieng = Object.keys(D.lop || {}).filter((l) => BG.khoiOf(l) === cur), ten = Object.keys(o).sort((a, b) => (o[b].th || []).length - (o[a].th || []).length || a.localeCompare(b, "vi"));
      const cell = (mon, t) => (sua ? `<input class="sm" data-st="${u.esc(mon)}|${t}" value="${u.esc(BG.vietKhoang(o[mon][t]))}" style="width:100%">` : u.esc(BG.vietKhoang(o[mon][t])));
      m.el.innerHTML = `<button class="modal-x" data-close title="Đóng (Esc)" aria-label="Đóng">×</button><h2 style="margin-top:0">Phân chia số tiết năm học ${u.esc(nam.replace("-", "–"))}</h2>
        <p class="small muted" style="margin-top:-6px">Số tiết mỗi tuần của từng môn. TH là tiết tự học, tăng cường. Số thay đổi theo tuần thì ghi “1–18: 1, 19–35: 2”. Nguồn: ${u.esc(D.nguon || "")}</p>
        ${moi ? `<div class="bg-note small ${lechDs.some((x) => !x.ki1) ? "warn" : ""}"><b>Đọc được ${Object.keys(D.khoi).length} khối.</b> ${lechDs.length ? "" : "Tổng số tiết cả năm khớp với Syllabus."}${(() => {
          // Môn mà Syllabus mới có đủ học kì I tách riêng với môn lệch thật
          const ten = (x) => `${u.esc(x.mon)}${x.loai === "th" ? " (TH)" : ""}`, gom = (ds) => Object.entries(ds.reduce((a, x) => ((a[ten(x)] = a[ten(x)] || []).push(x.khoi), a), {})).map(([t, k]) => `${t} ${k.join(", ")}`).join("; ");
          const ki1 = lechDs.filter((x) => x.ki1), that = lechDs.filter((x) => !x.ki1);
          return `${ki1.length ? `<br>Syllabus mới có học kì I, cần tải thêm học kì II: ${gom(ki1)}.` : ""}${that.length ? `<br>Tổng số tiết cả năm lệch với Syllabus: ${that.map((x) => `${ten(x)} ${x.khoi} (bảng ${x.bang}, Syllabus ${x.syl})`).join("; ")}.` : ""}`;
        })()}</div>` : ""}
        <div class="row" style="gap:6px;margin:8px 0;flex-wrap:wrap">${khoi.map((k) => `<button class="btn sm ${k === cur ? "primary" : ""}" data-kx="${k}">Khối ${k}</button>`).join("")}</div>
        <div class="tbl-wrap" style="max-height:46vh;overflow:auto"><table class="t bg-st"><tr><th>Môn</th><th>Chính khoá mỗi tuần</th><th>TH mỗi tuần</th></tr>${ten.map((mon) => `<tr><td>${u.esc(mon)}</td><td>${cell(mon, "c")}</td><td>${cell(mon, "th")}</td></tr>`).join("")}</table></div>
        ${rieng.length ? `<p class="small muted">Riêng lớp ${rieng.map((l) => `${u.esc(l)}…`).join(", ")} (năng khiếu Tiếng Anh): ${rieng.map((l) => Object.entries(D.lop[l]).map(([mon, x]) => `${u.esc(mon)} ${[x.c && `${BG.vietKhoang(x.c)} tiết`, x.th && !x.th.length && (!x.c || (D.khoi[cur][mon] || { th: [] }).th.length) ? "không có TH" : ""].filter(Boolean).join(", ")}`).join(", ")).join("; ")}.</p>` : ""}
        <div class="row" style="gap:8px;margin-top:14px;flex-wrap:wrap"><button class="btn" id="stTai">${ic("download")} Tải bảng này (Excel)</button><span class="spacer"></span>${sua ? `<button class="btn primary" id="stLuu">${moi ? `Lưu cho năm học ${u.esc(nam.replace("-", "–"))}` : "Lưu thay đổi"}</button>` : ""}</div>`;
      u.$("[data-close]", m.el).onclick = m.close;
      u.$$("[data-kx]", m.el).forEach((b) => (b.onclick = () => ((cur = st.kx = Number(b.dataset.kx)), ve())));
      u.$$("[data-st]", m.el).forEach((b) => (b.onchange = () => {
        const i = b.dataset.st.lastIndexOf("|"), mon = b.dataset.st.slice(0, i), t = b.dataset.st.slice(i + 1);
        try {
          const v = BG.docKhoang(b.value);
          D = JSON.parse(JSON.stringify(D));
          D.khoi[cur][mon][t] = v;
          b.classList.remove("sai");
        } catch (e) {
          b.classList.add("sai");
          u.toast(e.message, "bad", 5000);
        }
      }));
      u.$("#stTai", m.el).onclick = () => BG.xuatSoTiet(D, nam);
      if (sua) u.$("#stLuu", m.el).onclick = async (e) => {
        if (u.$(".sai", m.el)) return u.toast("Còn ô ghi chưa đúng.", "bad");
        e.target.disabled = true;
        try {
          const d = await BG.saveSoTiet(nam, Object.assign({}, D, { by: teacher.name || "" }));
          if (nam === st.nam) st.sotiet = d;
          m.close();
          if (st.tpl) compute();
          render();
          u.toast(`Đã lưu bảng số tiết năm học ${nam.replace("-", "–")}.`, "ok");
        } catch (x) {
          e.target.disabled = false;
          u.toast("Chưa lưu được: " + (x.message || x), "bad", 5000);
        }
      };
    };
    ve();
  }

  // Quản trị chuẩn bị trước cho năm học sau: chọn năm trước khi tải tệp
  const chonNam = () => `<label class="row nowrap small" style="gap:6px;margin-top:8px">Áp dụng cho năm học<select class="sm" data-namqt>${[st.nam, namSau(st.nam)].map((n) => `<option value="${n}" ${(st.namQT || st.nam) === n ? "selected" : ""}>${n.replace("-", "–")}</option>`).join("")}</select></label>`;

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
                }<span class="spacer"></span><button class="btn sm ghost" id="newTpl">Đổi template</button></div>${hangCho()}${st.ledger[t.tuan] && !st.lo && !st.queue.length ? `<p class="small muted" style="margin:8px 0 0">Tuần ${t.tuan} đã có trong sổ. Bản tải lần này sẽ thay bản cũ và không cộng dồn tiết.</p>` : ""}${
                  st.pre
                    ? `<div class="bg-note ${lk.length ? "warn" : ""}"><b>Tệp này đã điền sẵn ${st.pre} tiết.</b> ${st.redo ? "Đang tính lại toàn bộ." : lk.length ? `Hệ thống tính ra khác ở ${lk.length} tiết (xem bảng kết quả).` : "Hệ thống tính ra không có chỗ nào lệch."}<div class="row" style="gap:8px;margin-top:8px">${lk.length && !st.redo ? `<button class="btn sm primary" id="fixAll">Sửa ${lk.length} chỗ lệch</button>` : ""}<label class="row nowrap small" style="gap:6px"><input type="checkbox" id="redo" ${st.redo ? "checked" : ""}> Bỏ các tiết điền sẵn, tính lại từ đầu</label></div></div>`
                    : ""
                }`
              : drop("tplDrop", "Kéo thả hoặc bấm để chọn template báo giảng tuần (.xlsx)", "Tải từ CSDL. Muốn làm lại các tuần cũ thì chọn nhiều tệp cùng lúc, cả tệp đã điền sẵn.", true)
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
            <section class="card"><h2>3. Các tuần đã báo</h2>
              <p class="small muted" style="margin-top:-4px">Mỗi tuần làm trên hệ thống hoặc nạp từ tệp được ghi vào sổ, tuần sau báo tiếp từ đó.${st.la && st.la.length ? ` Tuần ${st.la.join(", ")} trong tài khoản này là tệp của giáo viên khác nên không tính vào sổ của ${u.esc(st.tpl.gv || "thầy cô")}.` : ""}</p>
              ${drop("prevDrop", "Nạp báo giảng các tuần trước (chọn được nhiều tệp)", "Dùng tệp đã điền: tệp tải từ hệ thống hoặc tệp “Lịch báo giảng” xuất từ CSDL.", true)}
              ${xongLo()}${gapBox()}${needBox()}${chuaTach(ks)}${thBox()}${soat()}${bangLop(ks)}
              <p class="tiny muted" style="margin:8px 0 0">Bấm vào ô của tuần cũ để sửa đúng như đã báo trên CSDL. Ô viền đứt là tuần tính bù, chưa có trong sổ.</p></section>
            <section class="card"><div class="row"><h2 class="grow" style="margin:0">4. Kết quả</h2><span class="pill ok">${filled} tiết đã điền</span>${flagged.length ? `<span class="pill warn">${flagged.length} dòng cần xem</span>` : ""}</div>
              <div class="tbl-wrap" style="margin-top:10px"><table class="t bg-tbl bg-kq"><tr><th>Thứ</th><th>Buổi</th><th>Tiết</th><th>Kiểu</th><th>Môn</th><th>Lớp</th><th>Tiết theo PPCT</th><th>Tên bài dạy</th></tr>${st.res.rows
                .filter((o) => o.mon || o.kieu)
                .map((o) => {
                  const k = keys().find((x) => x.key === o.key);
                  const sel = k && k.rows ? `<select data-fix="${o.r}" class="${o.auto ? "auto" : o.fixed ? "fixed" : ""}" title="${o.auto ? "Hệ thống tự điền, bấm để chọn mã khác" : "Chọn mã tiết"}"><option value="">${o.auto ? u.esc(o.out) : "– để trống –"}</option>${k.rows.map((r) => `<option value="${u.esc(r[0])}" ${st.fix[o.r] === r[0] || (o.fixed && o.out === r[0]) ? "selected" : ""}>${u.esc(r[0])}</option>`).join("")}</select>` : `<b>${u.esc(o.out || "")}</b>`;
                  return `<tr class="${o.lv === "off" ? "off" : o.lv === "bad" ? "bad" : o.lv === "warn" || o.alt ? "warn" : ""}" id="r${o.r}"><td>${u.esc(o.thu)}</td><td>${u.esc(o.buoi)}</td><td>${u.esc(o.tkb)}</td><td>${u.esc(o.kieuOut || "")}</td><td>${u.esc(o.mon)}</td><td><b>${u.esc(o.lop)}</b></td><td>${sel}</td><td class="small">${o.loai === "th" ? `<span class="pill bg-pth">TH</span>` : ""}${o.kieuTiet ? `<span class="pill" style="font-size:11px;padding:1px 7px;margin-right:6px">${u.esc(o.kieuTiet)}</span>` : ""}${u.esc(o.ten || "")}${o.alt ? `<div class="bg-flag">${o.goi ? "Gợi ý theo bảng số tiết:" : "Hệ thống tính ra"} <b>${u.esc(o.alt)}</b> – ${u.esc(o.altTen || "")} <button class="btn sm" data-alt="${o.r}">Dùng ${u.esc(o.alt)}</button></div>` : ""}${o.flag ? `<div class="bg-flag ${o.lv === "info" ? "info" : ""}">${u.esc(o.flag)}${o.noteOut && o.flag === "Ngày nghỉ" ? ": " + u.esc(o.noteOut) : ""}</div>` : ""}</td></tr>`;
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
        <section class="card bg-rules"><h3>Quy tắc điền</h3>${L360.CapNhat && L360.CapNhat.ban ? `<p class="tiny muted" style="margin:-4px 0 8px">Bản cập nhật ${L360.CapNhat.ban.slice(0, 10).split("-").reverse().join("/")}</p>` : ""}<ul class="small">
          <li>Báo lần lượt theo từng tuần; mỗi tiết của một lớp chỉ báo một lần.</li>
          <li><b>Môn có tiết TH</b> (Toán, Ngữ văn, môn tự chọn lớp 12): mỗi tuần báo đủ số tiết chính khoá trước, các tiết còn lại lần lượt là TH. Ví dụ Ngữ văn 10 có 5 tiết: 3 tiết chính khoá rồi TH1, TH2. Tuần chỉ còn 4 tiết thì TH2 sang tuần sau. Tuần mất cả tiết chính khoá thì số thứ tự lùi sang tuần sau, tuần sau vẫn 3 tiết chính khoá.</li>
          <li>Thiếu tuần trong sổ thì tính bù theo bảng phân chia số tiết của trường, kể cả môn đổi số tiết giữa kì như Lịch sử, Địa lí THCS.</li>
          <li>Hết tiết chính khoá của học kì I mà vẫn còn tuần thì các tiết còn lại là TH. Tuần 19 mới sang tiết của học kì II.</li>
          <li><b>Kiểm tra tại lớp</b> (GDĐP, HĐTN-HN, Mĩ thuật, Âm nhạc, Thể chất, Tin học): báo tiết kiểm tra như tiết thường.</li>
          <li><b>Các môn còn lại kiểm tra tập trung</b>: <b>không</b> báo tiết kiểm tra giữa kì, cuối kì. Hôm nào kiểm tra tại lớp thì chọn tay mã tiết (KTGHK…) ở dòng đó.</li>
          <li>HĐTN: mỗi tuần 3 tiết của Syllabus. <b>Tiết đầu tiên của tuần là của GVCN</b> (thứ tự 1, 4, 7, 10…), hai tiết sau là của GVBM. Ai có HĐTN ở <b>tiết 1 sáng thứ Hai</b> thì mặc định là GVCN lớp đó. Tính theo số tuần nên thiếu tuần nào cũng không bị lệch.</li>
          <li>Dạy thay, lấp giờ: thầy cô tự chọn mã tiết của lớp đó.</li></ul></section>
        <section class="card"><h3>Syllabus năm học ${u.esc(st.nam.replace("-", "–"))}</h3><div class="small">${
          st.idx.length ? st.idx.map((x) => `<div class="row nowrap" style="gap:6px;margin:3px 0"><b>Khối ${x.khoi}</b><span class="muted grow">${x.mon.length} môn · ${x.rows} tiết</span><span class="tiny muted">${u.esc(x.nguon || "")}</span></div>`).join("") : `<p class="muted">Chưa có Syllabus.</p>`
        }</div>${
          teacher.isAdmin
            ? `<div style="margin-top:10px">${drop("sylDrop", "Quản trị: tải Syllabus năm học", "Tệp Syllabus_CSDL_K*.xlsx và Syllabus_HDTNHN_K*.xlsx (chọn nhiều tệp cùng lúc).", true)}</div>${chonNam()}`
            : `<p class="tiny muted" style="margin-top:8px">Quản trị viên cập nhật Syllabus mỗi năm học.</p>`
        }</section>
        <section class="card"><h3>Phân chia số tiết</h3><p class="small muted" style="margin-top:-4px">${st.sotiet ? `Số tiết chính khoá, TH mỗi tuần của từng môn. ${u.esc(st.sotiet.nguon || "")}${st.sotiet.up ? `, cập nhật ${fmtD(new Date(st.sotiet.up))}` : ""}.` : "Năm học này chưa có bảng số tiết: hệ thống chia đều cho 35 tuần."}</p>
          ${st.sotiet ? `<button class="btn sm" id="xemST">Xem bảng số tiết</button>` : ""}${teacher.isAdmin ? `<div style="margin-top:10px">${drop("stDrop", "Quản trị: tải bảng phân chia số tiết", "Tệp phân công chuyên môn có trang Kế hoạch giáo dục, hoặc bảng Excel tải từ đây.")}</div>${chonNam()}` : ""}</section>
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

  const chuaLuu = () =>
    u.modal(`<h2>Đã tải tệp, nhưng chưa lưu được tiến độ</h2><p>Tệp báo giảng vẫn đúng và dùng được. Tuy nhiên máy chủ chưa cho lưu tiết đã báo của tuần này, nên tuần sau hệ thống chưa tự biết tiết gần nhất.</p>
              <p class="small muted">Cách khắc phục: báo quản trị viên cập nhật luật bảo mật Firebase (tệp firebase/database.rules.json) rồi tải lại trang. Trong lúc chờ, tuần sau thầy cô nạp lại các tệp báo giảng đã làm ở mục 3 để hệ thống đọc tiết gần nhất.</p><div class="row" style="justify-content:flex-end"><button class="btn primary" data-close>Đã hiểu</button></div>`);
  // Xoá phần vừa làm để sang tuần khác; giữ lựa chọn GVCN/GVBM, tiết TH của từng lớp. Tiết đã báo đọc lại từ sổ khi nạp template tuần mới
  const lamMoi = () => Object.assign(st, { tpl: null, res: null, last: {}, lastTH: {}, cq: {}, theoKH: {}, mo: "", src: {}, off: {}, fix: {}, prog: {}, done: "", gap: {}, redo: false, chiu: false });
  // Ghi tệp Excel của tuần đang làm và lưu tiết đã báo vào sổ
  async function xuat(tai) {
    BG.lastFallback = false;
    const t = st.tpl, blob = await BG.exportXlsx(t, st.res.rows), f = { tuan: t.tuan, fname: outName(), blob, kept: true, tam: BG.lastFallback };
    if (tai) u.downloadBlob(f.fname, blob);
    st.ledger[t.tuan] = st.loc[t.tuan] = { tuan: t.tuan, src: "web", ban: (L360.CapNhat && L360.CapNhat.ma) || "", rows: st.res.rows.filter((o) => o.mon && o.lop).map((o) => ({ thu: o.thu, buoi: o.buoi, tkb: o.tkb, mon: o.mon, lop: o.lop, ppct: o.out || "", kieu: o.kieuOut || "" })) };
    try {
      await BG.saveProgress(teacher.uid, st.nam, t.tuan, st.res.last, st.res.rows, st.chu, t, st.res.lastTH);
      await BG.saveOpts(teacher.uid, st.nam, st.roles, st.th, st.kt);
      delete st.loc[t.tuan];
    } catch (e) {
      f.kept = false;
    }
    return f;
  }
  // Làm cả loạt tuần: tuần nào còn việc phải xem thì dừng ở tuần đó, thầy cô xử lí xong bấm làm tiếp
  async function lamCaLo() {
    if (st.dang) return;
    st.dang = true;
    const lo = (st.lo = st.lo || { ds: [], tong: st.queue.length + 1 });
    // Một hộp báo tiến độ duy nhất, tự đóng khi xong hoặc khi phải dừng
    const hop = u.modal(`<h2 style="margin-top:0">Đang làm cả loạt</h2><p id="loChu" class="muted" style="margin:0 0 12px"></p><div class="bg-tien"><i></i></div>`);
    try {
      for (;;) {
        const t = st.tpl;
        if (st.pre && !st.redo) (st.redo = true), compute();
        const v = vuong();
        if (v.length && !(st.chiu && v.every((x) => x.r))) {
          hop.close();
          render();
          const x = u.$(v[0].to) || u.$("#vuong");
          if (x) x.scrollIntoView({ block: "center", behavior: "smooth" });
          return u.toast(`Tuần ${t.tuan} có ${v.length} việc cần xem trước khi làm tiếp.`, "", 5000);
        }
        const da = Math.min(lo.tong, lo.ds.length + 1);
        if (u.$("#loChu", hop.el)) (u.$("#loChu", hop.el).textContent = `Tuần ${t.tuan} (${da}/${lo.tong})`), (u.$(".bg-tien i", hop.el).style.width = Math.round((da / lo.tong) * 100) + "%");
        keys().forEach((k) => {
          const cu = t.rows.filter((r) => r.ppct && !/^(dạy thay|lấp giờ)$/i.test(r.kieu || "") && BG.keyFor(st.syl, r) === k.key).flatMap((r) => String(r.ppct).split(/[,;]/).map(BG.maOf).filter(Boolean));
          if (cu.length) st.cuMa[t.tuan + "|" + k.key] = cu;
        });
        lo.ds.push(await xuat());
        const nx = st.queue.shift();
        if (!nx) break;
        lamMoi();
        await openTpl(nx);
      }
      const z = new window.JSZip(), ds = lo.ds, who = ds[0].fname.replace(/^Tuan\d*_|\.xlsx$/g, "");
      ds.forEach((f) => z.file(f.fname, f.blob));
      const ten = `BaoGiang_Tuan${ds[0].tuan}-${ds[ds.length - 1].tuan}_${who}.zip`;
      const tep = await z.generateAsync({ type: "blob" });
      u.downloadBlob(ten, tep);
      Object.assign(st, { done: ten, lo: null, rong: ds[0].tuan, xongLo: { ten, tep, tuan: ds.map((f) => f.tuan) } });
      hop.close();
      render();
      const b = u.$("#xongLo");
      if (b) window.scrollTo({ top: b.getBoundingClientRect().top + scrollY - 96, behavior: "smooth" });
      if (ds.some((f) => !f.kept)) chuaLuu();
    } catch (e) {
      u.toast("Chưa làm được: " + (e.message || e), "bad", 6000);
      if (st.tpl) render();
    } finally {
      hop.close();
      st.dang = false;
    }
  }

  async function openTpl(t) {
    Object.assign(st, { tpl: t, nam: t.nam, done: "", fix: {}, off: {}, last: {}, lastTH: {}, cq: {}, theoKH: {}, mo: "", gap: {}, redo: false, chiu: false });
    await loadSyl();
    st.sotiet = await BG.soTietDoc(st.nam);
    st.cal = await BG.loadCalendar(st.nam);
    st.idx = await BG.syllabusIndex(st.nam);
    st.prog = await BG.loadProgress(teacher.uid, st.nam);
    // Sổ trên máy chủ là chính; phần vừa nạp mà chưa lưu được thì giữ lại trong phiên này
    // Đổi sang tệp của giáo viên khác thì mở sổ của người đó, không trộn hai sổ
    const ai = `${st.nam}|${t.maGv || BG.norm(t.gv || "")}`;
    if (st.ledgerAi !== ai) Object.assign(st, { loc: {}, ledger: {}, roles: {}, th: {}, kt: {} });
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
    st.kt = Object.assign({}, op.kt, st.kt);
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
        // Trang mở từ hôm trước vẫn chạy quy tắc cũ: hỏi máy chủ trước khi tính, có bản mới thì mời tải lại
        if (L360.CapNhat && (await L360.CapNhat.banCu())) {
          const m = u.modal(`<h2 style="margin-top:0">Báo giảng đã có bản mới</h2><p>Trang đang mở là bản cũ, tính theo quy tắc cũ. Thầy cô tải lại trang rồi chọn lại tệp.</p><div class="row" style="justify-content:flex-end;margin-top:16px"><button class="btn primary" id="taiBan">Tải lại trang</button></div>`);
          u.$("#taiBan", m.el).onclick = (e) => L360.CapNhat.lam(e.currentTarget);
          return;
        }
        const doc = [], q = [], bo = [];
        for (const f of fs) doc.push(Object.assign(await BG.readTemplate(f), { luc: f.lastModified || 0 }));
        // Hai tệp cùng một tuần thì dùng tệp mới hơn
        doc.sort((x, y) => (x.tuan || 0) - (y.tuan || 0) || x.luc - y.luc).forEach((t) => {
          const c = q[q.length - 1];
          c && t.tuan && c.tuan === t.tuan && BG.norm(c.gv) === BG.norm(t.gv) ? (bo.push(c), (q[q.length - 1] = t)) : q.push(t);
        });
        Object.assign(st, { queue: q.slice(1), lo: null, xongLo: null, cuMa: {}, rong: false });
        await openTpl(q[0]);
        if (bo.length) u.toast(`Có hai tệp cùng tuần ${[...new Set(bo.map((t) => t.tuan))].join(", ")}: dùng tệp lưu sau, bỏ qua ${bo.map((t) => t.name).join(", ")}.`, "", 7000);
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
        Object.assign(st, { last: {}, lastTH: {}, theoKH: {} });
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
    u.$$("[name=gap]").forEach((b) => (b.onchange = () => (st.res.chan.forEach((w) => (st.gap[w] = b.value)), compute(), render())));
    if (u.$("#theoKH")) u.$("#theoKH").onclick = () => (st.res.need.forEach((k) => (st.res.info[k] || {}).khoach && (st.theoKH[k] = 1)), compute(), render());
    u.$$("[data-o]").forEach((b) => (b.onclick = () => {
      st.mo = b.dataset.o;
      render();
      const i = u.$("[data-osua]");
      if (i) (i.focus(), i.select());
    }));
    const os = u.$("[data-osua]");
    if (os) {
      let xong = false;
      const ghi = (luu) => xong || ((xong = true), luu ? suaO(os.dataset.osua, os.value) : ((st.mo = ""), render()));
      os.onkeydown = (e) => (e.key === "Enter" ? ghi(true) : e.key === "Escape" ? ghi(false) : 0);
      os.onblur = () => ghi(true);
    }
    u.$$("[data-cq]").forEach((b) => (b.onchange = () => (b.value === "" ? delete st.cq[b.dataset.cq] : (st.cq[b.dataset.cq] = Math.max(0, Number(b.value) || 0)), compute(), render())));
    u.$$("[data-tc]").forEach((b) => (b.onclick = () => hopTuyChon(b.dataset.tc)));
    if (u.$("#rong")) u.$("#rong").onclick = () => ((st.rong = st.rong !== true), render());
    u.$$("[data-namqt]").forEach((b) => (b.onchange = () => ((st.namQT = b.value), u.$$("[data-namqt]").forEach((x) => (x.value = b.value)))));
    if (u.$("#xemST")) u.$("#xemST").onclick = () => hopSoTiet(st.sotiet);
    bindDrop("stDrop", async (fs) => {
      try {
        const nam = st.namQT || st.nam, doc = await BG.parseSoTiet(fs[0]), syls = {};
        for (const k of Object.keys(doc.khoi)) if (Number(k) > 5) syls[k] = await BG.syllabus(nam, k);
        hopSoTiet(doc, { nam, lech: BG.soiSoTiet(doc, syls) });
      } catch (e) {
        u.toast(e.message || "Không đọc được tệp.", "bad", 6000);
      }
    });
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
            await BG.saveSyllabus(st.namQT || st.nam, k, doc);
            n++;
          }
        }
        if (!n && Object.keys(styles).length) {
          // Chỉ tải tệp HĐTN-HN: ghép vào Syllabus đang dùng.
          for (const [k, v] of Object.entries(styles)) {
            const doc = await BG.syllabus(st.namQT || st.nam, k);
            if (doc) await BG.saveSyllabus(st.namQT || st.nam, k, BG.mergeStyles(Object.assign({}, doc, { up: Date.now() }), v)), n++;
          }
        }
        st.idx = await BG.syllabusIndex(st.nam);
        if (st.tpl) (st.syl = {}), await loadSyl(), compute();
        render();
        u.toast(n ? `Đã cập nhật Syllabus ${n} khối cho năm học ${(st.namQT || st.nam).replace("-", "–")}.` : "Không thấy dữ liệu Syllabus trong tệp.", n ? "ok" : "bad", 4000);
      } catch (e) {
        u.toast(e.message || "Không đọc được tệp Syllabus.", "bad", 5000);
      }
    });
    if (u.$("#caLo")) u.$("#caLo").onclick = lamCaLo;
    if (u.$("#taiLo")) u.$("#taiLo").onclick = () => u.downloadBlob(st.xongLo.ten, st.xongLo.tep);
    const nw = async () => {
      if (!st.done && !(await u.confirm("Báo giảng tuần này **chưa tải về**. Vẫn xoá để làm báo giảng tuần mới?", "Làm tuần mới"))) return;
      // Giữ lựa chọn GVCN/GVBM, tiết TH của từng lớp; tiết đã báo đọc lại từ sổ khi nạp template tuần mới.
      const nx = st.queue.shift();
      lamMoi();
      if (!nx) Object.assign(st, { lo: null, xongLo: null, cuMa: {} });
      if (nx) return window.scrollTo(0, 0), openTpl(nx);
      render();
      window.scrollTo(0, 0);
      u.toast("Đã làm mới – tải template báo giảng của tuần mới.", "ok");
    };
    [u.$("#newWeek"), u.$("#newWeek2")].forEach((b) => b && (b.onclick = nw));
    const nt = u.$("#newTpl");
    if (nt) nt.onclick = () => (Object.assign(st, { tpl: null, res: null, queue: [], lo: null, xongLo: null, cuMa: {} }), render());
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
    u.$$("select[data-nhomth]").forEach((b) => (b.onchange = () => {
      b.dataset.nhomth.split("~").forEach((k) => (st.lastTH[k] = b.value));
      compute();
      render();
      const x = st.queue.length && !vuong().length && u.$("#hangCho");
      if (x) x.scrollIntoView({ block: "center", behavior: "smooth" });
    }));
    u.$$("select[data-lastth]").forEach((b) => (b.onchange = () => (b.value === "~" ? delete st.lastTH[b.dataset.lastth] : (st.lastTH[b.dataset.lastth] = b.value), compute(), render())));
    u.$$("[data-last]").forEach(
      (b) =>
        (b.onchange = () => {
          const k = b.dataset.last;
          delete st.theoKH[k];
          if (b.value === "~") delete st.last[k];
          else st.last[k] = b.value;
          compute();
          render();
        })
    );
    const keepOpts = () => BG.saveOpts(teacher.uid, st.nam, st.roles, st.th, st.kt).catch(() => {});
    u.$$("[data-role]").forEach((b) => (b.onchange = () => ((st.roles[b.dataset.role] = b.value), keepOpts(), compute(), render())));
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
          const f = await xuat(true);
          st.done = f.fname;
          if (f.tam) u.toast("Đã ghi tệp bằng phương án dự phòng (dữ liệu đủ, định dạng có thể khác mẫu một chút). Thầy cô gửi template cho quản trị để kiểm tra.", "", 6000);
          render();
          if (f.kept) u.toast(`Đã tải ${f.fname}. Hệ thống đã nhớ tiết đã báo để điền tuần sau.`, "ok", 4000);
          else chuaLuu();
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
    st.sotiet = await BG.soTietDoc(st.nam);
    st.cal = await BG.loadCalendar(st.nam);
    render();
  })();
})();
