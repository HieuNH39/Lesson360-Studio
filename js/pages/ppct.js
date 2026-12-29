/* Trang Phân phối chương trình: xem PPCT theo năm học; tổ trưởng/quản trị nạp Phụ lục I (Word/Excel/bảng dán),
   duyệt kết quả đọc, khớp SGK, áp dụng cho năm học, tạo năm học mới từ năm trước. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const S = L360.store;
  const C = L360.Curr;
  const P = L360.Ppct;
  const app = u.$("#app");
  const dt = /che-do=dien-tap/.test(location.search) ? "che-do=dien-tap" : "";
  let teacher = null;
  const st = { nam: u.qs("nam") || P.yearNow(), id: u.qs("bang") || "", years: [], list: [], doc: null, q: "", open: 0, hk: 0 };
  const ORDER = ["lich-su", "dia-li", "ngu-van", "gdcd", "gdktpl", "toan", "khtn", "vat-li", "hoa-hoc", "sinh-hoc", "tin-hoc", "cong-nghe", "tieng-anh", "gdqp", "gdtc", "am-nhac", "mi-thuat", "hdtn", "gddp"];
  const oi = (m) => (ORDER.indexOf(m) < 0 ? 99 : ORDER.indexOf(m));
  const LV = { err: ["Cần sửa", "bad"], warn: ["Xem lại", "warn"], info: ["Lưu ý", ""] };
  const needOf = (x) => Number(x.canKiem) || (x.canhBao && x.canhBao.length ? 1 : 0);
  const MON = () => C.subjects.map((s) => [s.id, s.name]);
  const monName = (id, lop) => C.subjectName(id, lop) || id;
  const docName = (x) => `${x.cd ? "Chuyên đề học tập " : ""}${monName(x.mon, x.lop)} ${x.lop}`;
  const SHORT = { "ngu-van": "Ngữ văn", "lich-su": "Lịch sử", "dia-li": "Địa lí", gdcd: "Giáo dục công dân", gdktpl: "GD Kinh tế và Pháp luật", gddp: "Giáo dục địa phương", khtn: "Khoa học tự nhiên", hdtn: "HĐTN, hướng nghiệp", gdqp: "GD Quốc phòng và An ninh" };
  const shortName = (x) => `${x.cd ? "Chuyên đề " : ""}${SHORT[x.mon] || monName(x.mon, x.lop)}${x.lop <= 9 && (x.mon === "lich-su" || x.mon === "dia-li") ? " (LS&ĐL)" : ""}`;
  const canEdit = () => teacher && teacher.isLeader;

  const setUrl = () => {
    const q = new URLSearchParams();
    q.set("nam", st.nam);
    if (st.id) q.set("bang", st.id);
    if (dt) q.set("che-do", "dien-tap");
    const url = "?" + q.toString();
    if (st.push && url !== location.search) history.pushState({ pp: 1 }, "", url);
    else history.replaceState({ pp: 1 }, "", url);
    st.push = false;
  };
  window.addEventListener("popstate", () => {
    st.nam = u.qs("nam") || st.nam;
    st.id = u.qs("bang") || "";
    render();
  });

  function shell(inner) {
    app.innerHTML =
      L360.shell.topbar(`${L360.shell.modeBadge()}${L360.shell.userMenu(teacher)}`, { sub: "Phụ lục 1 – Kế hoạch dạy học môn", nav: "ppct" }) +
      `<main class="wrap" style="max-width:1360px">${inner}</main>` +
      L360.shell.footer();
    L360.shell.bindUserMenu(teacher);
  }

  async function render() {
    st.list = await P.list(st.nam);
    if (st.id && !st.list.some((x) => x.id === st.id)) st.id = "";
    st.doc = st.id ? await P.get(st.id, st.nam) : null;
    if (st.doc && !st.open) st.open = st.doc.lop;
    setUrl();
    const groups = {};
    st.list
      .slice()
      .sort((a, b) => a.lop - b.lop || oi(a.mon) - oi(b.mon) || (a.cd ? 1 : 0) - (b.cd ? 1 : 0))
      .forEach((x) => (groups[x.lop] = groups[x.lop] || []).push(x));
    const lops = Object.keys(groups).map(Number).sort((a, b) => a - b);
    const yearOpts = [...new Set([...st.years, st.nam])].sort().reverse();
    const item = (x) => `<button class="pp-item ${x.id === st.id ? "on" : ""}" data-id="${u.esc(x.id)}"><span class="grow"><b>${u.esc(shortName(x))}</b><span class="tiny muted">${x.tongTiet} tiết · ${x.soBai} bài</span></span>${
      needOf(x) ? `<i class="pp-dot warn" title="Có chỗ cần xem lại"></i>` : ""
    }</button>`;
    const q = P.norm(st.q || "");
    const side = q
      ? (() => {
          const hit = st.list.filter((x) => P.norm(`${docName(x)} lớp ${x.lop}`).includes(q));
          return hit.length ? hit.map((x) => item(x).replace("</b>", ` ${x.lop}</b>`)).join("") : `<p class="small muted" style="padding:8px 4px">Không có môn, lớp phù hợp.</p>`;
        })()
      : lops
          .map((lop) => {
            const xs = groups[lop];
            const open = st.open === lop;
            const need = xs.filter(needOf).length;
            return `<button class="pp-g ${open ? "open" : ""} ${st.doc && st.doc.lop === lop ? "cur" : ""}" data-lop="${lop}" aria-expanded="${open}"><span class="grow"><b>Lớp ${lop}</b><span class="tiny muted">${xs.length} môn${
              need ? ` · <span class="pp-warnt">${need} cần xem lại</span>` : ""
            }</span></span>${L360.icon("chev", "pp-chev")}</button>${open ? `<div class="pp-gi">${xs.map(item).join("")}</div>` : ""}`;
          })
          .join("");
    shell(`<div class="row" style="align-items:flex-end;margin-bottom:14px;gap:12px">
        <div class="grow"><h1 style="margin:0">Phụ lục 1 – Kế hoạch dạy học môn</h1>
        <p class="muted" style="margin:4px 0 0">Kế hoạch dạy học môn của tổ: bài nào, dạy mấy tiết, thứ tự các tiết. Studio, giáo án (Phụ lục 4) và màn mở tiết bám theo bảng này.</p></div>
        <label class="field" style="min-width:170px;margin:0">Năm học<select id="nam">${yearOpts.map((y) => `<option value="${y}" ${y === st.nam ? "selected" : ""}>${P.yearLabel(y)}${y === P.yearNow() ? " (hiện hành)" : ""}</option>`).join("")}</select></label>
        ${
          canEdit()
            ? `<button class="btn primary" id="nap">${L360.icon("upload")} Nạp Phụ lục 1</button><button class="btn" id="namMoi">${L360.icon("plus")} Năm học mới</button>`
            : `<span class="pill" title="Chỉ tổ trưởng và quản trị được nạp hoặc sửa Phụ lục 1">${L360.icon("info")} Chỉ xem</span>`
        }</div>
      ${
        st.list.length
          ? `<div class="pp-grid"><aside class="card pp-side"><input id="q" class="pp-q" type="search" placeholder="Tìm môn, lớp…" value="${u.esc(st.q)}"><div class="pp-sh">CHỌN LỚP → MÔN</div>${side}</aside><section id="docv">${
              st.doc ? docView(st.doc) : overview(lops, groups)
            }</section></div>`
          : `<div class="card center" style="padding:42px"><h2>Năm học ${P.yearLabel(st.nam)} chưa có Phụ lục 1</h2><p class="muted">${
              canEdit() ? "Nạp các tệp Phụ lục 1 của tổ (Word hoặc Excel), hoặc chép Phụ lục 1 của năm trước rồi sửa những chỗ thay đổi." : "Tổ trưởng chuyên môn sẽ nạp Phụ lục 1 của năm học này."
            }</p>${canEdit() ? `<div class="row" style="justify-content:center"><button class="btn primary" id="nap2">${L360.icon("upload")} Nạp Phụ lục 1</button><button class="btn" id="namMoi2">${L360.icon("copy")} Chép từ năm trước</button></div>` : ""}</div>`
      }`);
    u.$("#nam").onchange = (e) => {
      st.nam = e.target.value;
      st.id = "";
      st.open = 0;
      render();
    };
    const qi = u.$("#q");
    if (qi)
      qi.oninput = u.debounce(() => {
        st.q = qi.value;
        const pos = qi.selectionStart;
        render().then(() => {
          const q2 = u.$("#q");
          q2.focus();
          q2.setSelectionRange(pos, pos);
        });
      }, 250);
    u.$$("[data-lop]").forEach((b) => (b.onclick = () => ((st.open = st.open === Number(b.dataset.lop) ? 0 : Number(b.dataset.lop)), render())));
    u.$$("[data-id]").forEach(
      (b) =>
        (b.onclick = async () => {
          st.id = b.dataset.id;
          st.hk = 0;
          st.push = true;
          await render();
          const dv = u.$("#docv");
          if (dv && window.innerWidth < 900) dv.scrollIntoView({ behavior: "smooth", block: "start" });
        })
    );
    ["#nap", "#nap2"].forEach((s) => u.$(s) && (u.$(s).onclick = () => importer()));
    ["#namMoi", "#namMoi2"].forEach((s) => u.$(s) && (u.$(s).onclick = () => newYear()));
    if (st.doc) bindDoc(st.doc);
    else canTT();
  }
  // Trang tổng quan khi chưa chọn môn: các lớp, mỗi lớp các môn đã có Phụ lục 1.
  function overview(lops, groups) {
    const all = st.list.length;
    const need = st.list.filter(needOf).length;
    return `<div class="card"><h2 style="margin:0">Tổng quan năm học ${P.yearLabel(st.nam)}</h2>
      <p class="small muted" style="margin:6px 0 14px">${all} bảng Phụ lục 1 · ${lops.length} khối lớp${need ? ` · <span class="pp-warnt">${need} bảng cần xem lại</span>` : ""}. Chọn lớp ở cột trái rồi chọn môn, hoặc bấm vào môn bên dưới.</p>
      ${need && canEdit() ? `<div id="canTT"></div>` : ""}
      <div class="pp-ov">${lops
        .map(
          (lop) => `<div class="pp-ovc"><div class="pp-ovh"><b>Lớp ${lop}</b><span class="tiny muted">${groups[lop].length} môn</span></div>${groups[lop]
            .map((x) => `<button class="pp-ovi" data-id="${u.esc(x.id)}"><span class="grow">${u.esc(shortName(x))}</span><span class="tiny muted">${x.tongTiet} tiết</span>${needOf(x) ? `<i class="pp-dot warn" title="Có chỗ cần xem lại"></i>` : ""}</button>`)
            .join("")}</div>`
        )
        .join("")}</div></div>`;
  }

  // Tổ trưởng, quản trị thấy ngay bảng nào cần đối chiếu với bản gốc và vì sao; số liệu giữ nguyên, chỉ báo.
  async function canTT() {
    const box = u.$("#canTT");
    if (!box) return;
    const ds = [];
    for (const x of st.list.filter(needOf)) {
      const d = await P.get(x.id, st.nam).catch(() => null);
      const is = d ? P.check(d).filter((i) => i.lv !== "info") : [];
      if (is.length) ds.push({ x, is });
    }
    if (!box.isConnected || !ds.length) return;
    box.innerHTML = `<details class="pp-issues warn" open><summary>${L360.icon("info")} <b>Tổ trưởng cần đối chiếu ${ds.length} bảng với bản gốc</b> <span class="small muted">sửa trong tệp gốc rồi nạp lại; phần mềm không tự sửa số tiết</span></summary><ul>${ds
      .map(
        ({ x, is }) =>
          `<li><span class="grow"><b>${u.esc(shortName(x))} ${x.lop}</b><br><span class="small">${is
            .slice(0, 2)
            .map((i) => u.esc(i.msg))
            .join("<br>")}${is.length > 2 ? `<br>và ${is.length - 2} chỗ khác` : ""}</span></span><button class="btn sm" data-mo="${u.esc(x.id)}">Mở bảng</button></li>`
      )
      .join("")}</ul></details>`;
    u.$$("[data-mo]", box).forEach((b) => (b.onclick = () => ((st.id = b.dataset.mo), (st.hk = 0), (st.push = true), render())));
  }

  /* ---------- Xem một bảng PPCT ---------- */
  function rowsOf(doc) {
    const out = [];
    const kt = [...(doc.kt || [])];
    let lastTuan = 0;
    doc.bai.forEach((b) => {
      const t0 = P.tuanOf(b) || lastTuan;
      while (kt.length && kt[0].tuan && t0 && kt[0].tuan < t0) out.push({ kt: kt.shift() });
      out.push({ bai: b });
      b.tiet.forEach((t) => (lastTuan = t.tuan || lastTuan));
    });
    kt.forEach((k) => out.push({ kt: k }));
    return out;
  }
  function docView(doc) {
    const L = C.lessons(doc.mon, doc.lop).filter((x) => !!x.book.cd === !!doc.cd).flatMap((x) => x.lessons);
    const khop = doc.bai.filter((b) => b.key).length;
    const khopTong = doc.bai.filter((b) => !P.isExtra(b)).length;
    const src = doc.nguon || {};
    const issues = P.check(doc);
    const nErr = issues.filter((i) => i.lv === "err").length;
    const nWarn = issues.filter((i) => i.lv === "warn").length;
    const hk1 = Number(doc.hk1Den) || 0;
    const tuanOfSo = (so) => {
      for (const b of doc.bai) for (const t of b.tiet) if (t.so === so) return t.tuan || 0;
      return 0;
    };
    const hk1Tuan = hk1 ? tuanOfSo(hk1) : 0;
    const inHk = (so) => !st.hk || !hk1 || (st.hk === 1 ? so <= hk1 : so > hk1);
    const ktIn = (k) => !st.hk || !hk1 || !hk1Tuan || !k.tuan || (st.hk === 1 ? k.tuan <= hk1Tuan : k.tuan > hk1Tuan);
    const stat = (v, l, cls = "") => `<div class="pp-st ${cls}"><b>${v}</b><span>${l}</span></div>`;
    const srcText = src.kieu === "nap-san" ? "Nạp sẵn từ " + (src.tep || "tệp của tổ") : src.kieu === "chep-nam" ? "Chép từ năm học " + (src.tu || "") : src.tep ? "Nạp từ tệp " + src.tep : "Nạp trên web";
    let hkShown = 0;
    const rows = rowsOf(doc)
      .map((r) => {
        if (r.kt) {
          if (!ktIn(r.kt)) return "";
          return `<tr class="pp-kt"><td>${u.esc(r.kt.ma || "")}</td><td>${r.kt.tuan || ""}</td><td colspan="3">${L360.icon("check")} <b>${u.esc(r.kt.ten)}</b>${r.kt.noiDung ? ` <span class="small">– ${u.esc(r.kt.noiDung.slice(0, 160))}</span>` : ""}</td></tr>`;
        }
        const b = r.bai;
        const ts = b.tiet.filter((t) => inHk(t.so));
        if (!ts.length) return "";
        const l = b.key && C.lesson(b.key);
        const first = b.tiet[0].so;
        const last = b.tiet[b.tiet.length - 1].so;
        let div = "";
        if (hk1 && !st.hk && !hkShown && ts[0].so > hk1) {
          hkShown = 1;
          div = `<tr class="pp-hk"><td colspan="5">HỌC KÌ II · từ tiết ${hk1 + 1}</td></tr>`;
        }
        const sgk = l
          ? `<span class="pp-sgk ok" title="${u.esc(l.label)}">${L360.icon("check")} Khớp SGK</span>`
          : P.isExtra(b)
          ? `<span class="pp-sgk">Tiết của tổ</span>`
          : `<span class="pp-sgk warn">Chưa khớp SGK</span>`;
        const head = `${div}<tr class="pp-bai" id="pp-b-${u.esc(b.id)}"><td colspan="5"><div class="pp-bh"><div class="grow"><b>${u.esc(b.ten)}</b>${b.chuong ? `<span class="tiny muted pp-ch">${u.esc(b.chuong)}</span>` : ""}</div>
          <span class="tiny muted nowrap">Tiết ${first}${last !== first ? "–" + last : ""} · ${b.tiet.length} tiết</span>${sgk}${
            canEdit()
              ? `<button class="btn sm ghost pp-ek" data-ek="${u.esc(b.id)}" title="Gắn với bài trong SGK">${L360.icon("edit")}</button><select class="pp-key" data-bai="${u.esc(b.id)}" hidden><option value="">— Không gắn bài SGK —</option>${L.map(
                  (x) => `<option value="${u.esc(x.key)}" ${x.key === b.key ? "selected" : ""}>${u.esc(x.label.slice(0, 70))}</option>`
                ).join("")}</select>`
              : ""
          }</div></td></tr>`;
        return (
          head +
          ts
            .map(
              (t) => `<tr data-so="${t.so}"><td><b>${t.so}</b>${b.tiet.length > 1 ? `<span class="tiny muted">${b.tiet.indexOf(t) + 1}/${b.tiet.length}</span>` : ""}</td><td>${t.tuan || "–"}</td><td>${t.ten ? `<b class="small">${u.esc(t.ten)}</b><br>` : ""}${
                t.noiDung ? `<span class="small">${u.esc(t.noiDung)}</span>` : t.ten ? "" : `<span class="tiny muted">—</span>`
              }</td><td class="pp-tb tiny">${u.esc((t.thietBi || "").replace(/^thiết bị\s*:?\s*/i, "").slice(0, 200))}</td><td>${(t.nls || []).map((c) => `<span class="pp-code">${u.esc(c)}</span>`).join("")}${
                t.ai && t.ai.length ? t.ai.map((c) => `<span class="pp-code ai">AI ${u.esc(c)}</span>`).join("") : ""
              }</td></tr>`
            )
            .join("")
        );
      })
      .join("");
    const TH = `<th style="width:62px">Tiết</th><th style="width:56px">Tuần</th><th>Nội dung tiết dạy</th><th class="pp-tb" style="width:26%">Thiết bị dạy học</th><th style="width:120px">Năng lực số</th>`;
    return `<div class="card pp-doc"><div class="pp-stuckmark" aria-hidden="true"></div><div class="pp-dochead">
      <div class="row pp-titlerow" style="align-items:flex-start;gap:12px"><div class="grow" style="min-width:0"><div class="pp-eye">PHỤ LỤC 1 · NĂM HỌC ${P.yearLabel(doc.nam)}${doc.cd ? " · CHUYÊN ĐỀ HỌC TẬP" : ""}</div>
        <h2 style="margin:2px 0 0">${u.esc(`${doc.cd ? "Chuyên đề " : ""}${SHORT[doc.mon] || monName(doc.mon, doc.lop)} ${doc.lop}`)}</h2>
        <p class="small muted pp-src" style="margin:4px 0 0"><span>${u.esc(doc.tieuDe || docName(doc))}</span><span>${u.esc(srcText)}${src.luc ? " · cập nhật " + u.fmtDate(src.luc) : ""}</span></p></div>
        <div class="row" style="gap:6px;flex-wrap:wrap;justify-content:flex-end">${
          canEdit() ? `<button class="btn sm" id="napLai">${L360.icon("upload")} Nạp lại bảng này</button>` : ""
        }<button class="btn sm ghost" id="taiJson" title="Tải bảng ở dạng dữ liệu (để lưu trữ)">${L360.icon("download")} Tải dữ liệu</button>${canEdit() ? `<button class="btn sm ghost pp-del" id="xoa">Xoá</button>` : ""}</div></div>
      <div class="pp-stats">${stat(doc.tongTiet, "tiết cả năm")}${stat(doc.bai.length, "bài / chủ đề")}${
        hk1 ? stat(`${hk1} · ${Math.max(0, doc.tongTiet - hk1)}`, "tiết HK I · HK II") : ""
      }${stat((doc.kt || []).length, "ôn tập – kiểm tra")}${stat(`${khop}/${khopTong}`, "bài khớp SGK", khop >= khopTong ? "ok" : "warn")}</div>
      ${
        issues.length
          ? `<details class="pp-issues ${nErr ? "err" : nWarn ? "warn" : ""}" ${nErr || nWarn ? "open" : ""}><summary>${L360.icon("info")} <b>${nErr || nWarn ? "Cần kiểm tra" : "Lưu ý"}</b> <span class="small muted">${[
              nErr && `${nErr} chỗ cần sửa`,
              nWarn && `${nWarn} chỗ cần xem lại`,
              issues.length - nErr - nWarn && `${issues.length - nErr - nWarn} lưu ý`
            ]
              .filter(Boolean)
              .join(" · ")}${canEdit() && (nErr || nWarn) ? " – sửa trong tệp gốc rồi bấm “Nạp lại bảng này”" : ""}</span></summary><ul>${issues
              .map(
                (i) => `<li><span class="pill sm ${LV[i.lv][1]}">${LV[i.lv][0]}</span><span class="grow">${u.esc(i.msg)}</span>${
                  i.bai || i.so ? `<button class="btn sm ghost" data-goto="${u.esc(i.bai || "")}" data-goso="${i.so || ""}">Xem dòng</button>` : ""
                }</li>`
              )
              .join("")}</ul></details>`
          : ""
      }
      <div class="row pp-tools">${
        hk1
          ? `<div class="seg sm">${[
              [0, "Cả năm"],
              [1, `Học kì I (tiết 1–${hk1})`],
              [2, `Học kì II (tiết ${hk1 + 1}–${doc.tongTiet})`]
            ]
              .map(([v, t]) => `<button class="${st.hk === v ? "on" : ""}" data-hk="${v}">${t}</button>`)
              .join("")}</div>`
          : ""
      }<span class="spacer"></span><span class="tiny muted">${L360.icon("check")} dòng vàng: tiết ôn tập – kiểm tra</span></div>
      <div class="pp-hwrap" aria-hidden="true"><table class="t pp-tbl pp-htbl"><thead><tr>${TH}</tr></thead></table></div></div>
      <div class="pp-wrap"><table class="t pp-tbl pp-btbl"><thead><tr>${TH}</tr></thead><tbody>
      ${hk1 && !st.hk ? `<tr class="pp-hk"><td colspan="5">HỌC KÌ I · tiết 1–${hk1}</td></tr>` : ""}${rows}</tbody></table></div></div>`;
  }
  // Phần đầu bảng (tên bảng, số liệu, lọc học kì, hàng Tiết – Tuần – Nội dung…) đứng yên khi kéo xuống.
  // Hàng tiêu đề cột nằm trong phần đầu đứng yên (một khối duy nhất – ổn định trên Safari); độ rộng cột lấy theo bảng chính.
  let colObs = null, stuckObs = null;
  function stickyHead() {
    const card = u.$(".pp-doc"), mark = u.$(".pp-stuckmark"), ht = u.$(".pp-htbl"), bt = u.$(".pp-btbl");
    if (colObs) colObs.disconnect();
    if (stuckObs) stuckObs.disconnect();
    if (!card) return;
    const sync = () => {
      if (!ht || !bt) return;
      const bw = u.$$("thead th", bt), hw = u.$$("thead th", ht);
      ht.style.width = bt.getBoundingClientRect().width + "px";
      bw.forEach((th, i) => hw[i] && (hw[i].style.width = th.getBoundingClientRect().width + "px"));
    };
    sync();
    if (window.ResizeObserver && bt) (colObs = new ResizeObserver(() => requestAnimationFrame(sync))).observe(bt);
    if (mark && window.IntersectionObserver) {
      const top = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--topbar-h")) || 76;
      stuckObs = new IntersectionObserver(([e]) => !card.dataset.lock && card.classList.toggle("stuck", !e.isIntersecting && e.boundingClientRect.top < top + 1), { rootMargin: `-${top + 1}px 0px 0px 0px`, threshold: 0 });
      stuckObs.observe(mark);
    }
  }
  // Cuộn tới một dòng mà không bị phần đầu bảng đang đứng yên che mất.
  function scrollToRow(el) {
    const head = u.$(".pp-dochead");
    const fixed = head && getComputedStyle(head).position === "sticky";
    if (!fixed) return el.scrollIntoView({ behavior: "smooth", block: "center" });
    const top = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--topbar-h")) || 76;
    // Thu gọn phần đầu trước rồi mới cuộn (Safari dừng cuộn mượt nếu bố cục đổi giữa chừng); mở khoá sau khi cuộn xong.
    const card = u.$(".pp-doc"), mark = u.$(".pp-stuckmark");
    card.dataset.lock = "1";
    card.classList.add("stuck");
    clearTimeout(scrollToRow.t);
    requestAnimationFrame(() => {
      const y = el.getBoundingClientRect().top + window.scrollY - top - head.offsetHeight - 14;
      window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
      scrollToRow.t = setTimeout(() => {
        delete card.dataset.lock;
        if (mark) card.classList.toggle("stuck", mark.getBoundingClientRect().top < top + 1);
      }, 1200);
    });
  }
  function bindDoc(doc) {
    stickyHead();
    u.$("#taiJson").onclick = () => u.download(`Phu luc 1 ${docName(doc)} ${doc.nam}.json`, JSON.stringify(doc, null, 1), "application/json");
    u.$$("[data-hk]").forEach((b) => (b.onclick = () => ((st.hk = Number(b.dataset.hk)), (u.$("#docv").innerHTML = docView(doc)), bindDoc(doc))));
    u.$$("[data-goto]").forEach(
      (b) =>
        (b.onclick = () => {
          const find = () => (b.dataset.goso && u.$(`tr[data-so="${b.dataset.goso}"]`)) || (b.dataset.goto && document.getElementById("pp-b-" + b.dataset.goto));
          if (!find() && st.hk) {
            st.hk = 0;
            u.$("#docv").innerHTML = docView(doc);
            bindDoc(doc);
          }
          const el = find();
          if (!el) return u.toast("Dòng này không có trong bảng (có thể là số tiết bị thiếu).", "", 3000);
          scrollToRow(el);
          el.classList.add("pp-flash");
          setTimeout(() => el.classList.remove("pp-flash"), 2200);
        })
    );
    if (!canEdit()) return;
    u.$$("[data-ek]").forEach(
      (b) =>
        (b.onclick = () => {
          const sel = u.$(`.pp-key[data-bai="${b.dataset.ek}"]`);
          sel.hidden = !sel.hidden;
          if (!sel.hidden) sel.focus();
        })
    );
    u.$("#napLai").onclick = () => importer({ replace: doc });
    u.$("#xoa").onclick = async () => {
      if (!(await u.confirm(`Xoá bảng **${docName(doc)}** của năm học ${P.yearLabel(doc.nam)}? Giáo án và tiết học đã soạn không bị xoá.`, "Xoá bảng"))) return;
      await P.remove(doc.id, doc.nam);
      u.toast("Đã xoá bảng.");
      st.id = "";
      render();
    };
    u.$$(".pp-key").forEach(
      (s) =>
        (s.onchange = async () => {
          const b = doc.bai.find((x) => x.id === s.dataset.bai);
          b.key = s.value || null;
          b.keyFixed = true;
          doc.khop = { co: doc.bai.filter((x) => x.key).length, tong: doc.bai.filter((x) => !P.isExtra(x)).length };
          try {
            await P.save(doc, teacher.uid);
            u.toast("Đã lưu liên kết bài SGK.", "ok");
            u.$("#docv").innerHTML = docView(doc);
            bindDoc(doc);
          } catch (e) {
            u.toast("Không lưu được: " + (e.message || e), "err", 5000);
          }
        })
    );
  }

  /* ---------- Nạp Phụ lục 1 ---------- */
  function importer(opt) {
    opt = opt || {};
    const found = [];
    const m = u.modal(
      `<div class="row"><h2 class="grow" style="margin:0">${L360.icon("upload")} Nạp Phụ lục 1${opt.replace ? ` – thay ${u.esc(docName(opt.replace))}` : ""}</h2><button class="btn sm ghost" data-close>Đóng</button></div>
      <p class="small muted">Chọn một hoặc nhiều tệp kế hoạch dạy học (Word .docx, PDF hoặc Excel .xlsx/.xls). PDF cần là bản xuất từ Word (có chữ và đường kẻ bảng), không phải bản scan. Hệ thống lấy tên bài, số tiết của bài và thứ tự các tiết (cột “Bài học/chủ đề – Tiết dạy theo PPCT”), khớp với SGK, rồi cho thầy cô duyệt trước khi áp dụng.</p>
      <label class="drop" id="drop"><input type="file" id="f" multiple accept=".docx,.xlsx,.xls,.xlsm,.pdf,.doc" hidden>${L360.icon("upload")} <b>Kéo thả tệp vào đây</b> hoặc bấm để chọn tệp</label>
      <details style="margin-top:8px"><summary class="small">Hoặc dán bảng copy từ Word/Excel</summary><div id="paste" class="paste" contenteditable="true" data-ph="Bấm vào đây rồi dán (Ctrl+V / ⌘V) bảng kế hoạch dạy học…"></div></details>
      <div id="res" style="margin-top:12px"></div>
      <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" data-close>Huỷ</button><button class="btn primary" id="ap" disabled>Áp dụng</button></div>`,
      { wide: true }
    );
    const res = u.$("#res", m.el);
    const ap = u.$("#ap", m.el);
    const add = (src, err) => {
      if (err) {
        found.push({ file: src, err });
        return show();
      }
      const r = P.parse(src);
      r.docs.forEach((d) => {
        if (!d.bai.length) return;
        if (opt.replace) Object.assign(d, { mon: opt.replace.mon, lop: opt.replace.lop, cd: opt.replace.cd, id: opt.replace.id });
        d.nam = opt.replace ? opt.replace.nam : d.nam;
        P.match(d);
        d.nguon = { kieu: "nap-web", tep: src.file };
        found.push({ file: src.file, doc: d, warn: r.warn.filter((w) => !/trùng|đánh số|không ghi số tiết/.test(w)), on: true });
      });
      if (!r.docs.some((d) => d.bai.length)) found.push({ file: src.file, err: r.warn.join(" ") || "Không đọc được bảng kế hoạch dạy học." });
      show();
    };
    async function files(list) {
      for (const f of list) {
        res.insertAdjacentHTML("beforeend", `<p class="small muted" data-load>Đang đọc ${u.esc(f.name)}…</p>`);
        try {
          add(await P.readFile(f));
        } catch (e) {
          add(f.name, e.message || String(e));
        }
        u.$$("[data-load]", res).forEach((x) => x.remove());
      }
    }
    function show() {
      res.innerHTML = found
        .map((x, i) => {
          if (x.err) return `<div class="note warn small"><b>${u.esc(x.file)}</b>: ${u.esc(x.err)}</div>`;
          const d = x.doc;
          d.id = P.docId(d.mon, d.lop, d.cd);
          const exists = st.list.some((y) => y.id === d.id) && d.nam === st.nam;
          return `<div class="card pp-found" style="margin-bottom:10px;padding:12px 14px"><div class="row" style="gap:8px;align-items:center">
            <input type="checkbox" data-on="${i}" ${x.on ? "checked" : ""} title="Áp dụng bảng này">
            <b class="grow">${u.esc(x.file)}</b>
            <select data-mon="${i}">${MON().map(([id, n]) => `<option value="${id}" ${id === d.mon ? "selected" : ""}>${u.esc(n)}</option>`).join("")}</select>
            <select data-lop="${i}">${[6, 7, 8, 9, 10, 11, 12].map((g) => `<option ${g === d.lop ? "selected" : ""}>${g}</option>`).join("")}</select>
            <select data-cd="${i}"><option value="0" ${!d.cd ? "selected" : ""}>Cốt lõi</option><option value="1" ${d.cd ? "selected" : ""}>Chuyên đề</option></select>
            <input data-nam="${i}" value="${u.esc(d.nam)}" style="width:110px" title="Năm học"></div>
            <p class="small" style="margin:8px 0 0">${d.bai.length} bài/chủ đề · ${d.tongTiet} tiết · ${(d.kt || []).length} tiết ôn tập – kiểm tra · khớp SGK ${d.khop ? d.khop.co : 0}/${d.khop ? d.khop.tong : d.bai.length}${exists ? ` · <b style="color:var(--warn)">sẽ thay bảng đang có</b>` : ""}</p>
            ${(() => {
              const is = x.warn.map((w) => ({ lv: /^Chưa nhận ra|^Không tìm thấy/.test(w) ? "err" : "warn", msg: w })).concat(P.check(d));
              const seen = new Set();
              const list = is.filter((i) => !seen.has(i.msg) && seen.add(i.msg));
              const ne = list.filter((i) => i.lv === "err").length;
              const nw = list.filter((i) => i.lv === "warn").length;
              return list.length
                ? `<div class="pp-chk ${ne ? "err" : nw ? "warn" : "ok"}"><b>${ne ? `Phát hiện ${ne} lỗi cần sửa` : nw ? "Đọc được, có chỗ cần xem lại" : "Đọc được – chỉ có lưu ý"}</b>${
                    ne || nw ? `<span class="tiny muted"> · nên sửa trong tệp gốc rồi nạp lại; vẫn áp dụng được nếu chấp nhận</span>` : ""
                  }<ul>${list.map((i) => `<li><span class="pill sm ${LV[i.lv][1]}">${LV[i.lv][0]}</span> ${u.esc(i.msg)}</li>`).join("")}</ul></div>`
                : `<div class="pp-chk ok"><b>${L360.icon("check")} Không phát hiện lỗi</b> <span class="tiny muted">– số tiết liên tục, không trùng, các bài đều khớp SGK.</span></div>`;
            })()}
            <details style="margin-top:6px"><summary class="tiny">Xem trước ${d.bai.length} bài</summary><ol class="small" style="margin:6px 0 0;padding-left:20px;max-height:240px;overflow:auto">${d.bai
              .map((b) => `<li>${u.esc(b.ten)} <span class="muted">– ${P.tietText(b)}</span>${b.key ? ` <span class="pill ok tiny">SGK</span>` : ""}</li>`)
              .join("")}</ol></details></div>`;
        })
        .join("");
      const n = found.filter((x) => x.doc && x.on).length;
      ap.disabled = !n;
      ap.textContent = n ? `Áp dụng ${n} bảng` : "Áp dụng";
      const upd = (sel, fn) =>
        u.$$(sel, res).forEach(
          (el) =>
            (el.onchange = () => {
              const x = found[+Object.values(el.dataset)[0]];
              fn(x, el);
              if (el.dataset.mon != null || el.dataset.lop != null || el.dataset.cd != null) P.match(x.doc);
              show();
            })
        );
      upd("[data-on]", (x, el) => (x.on = el.checked));
      upd("[data-mon]", (x, el) => (x.doc.mon = el.value));
      upd("[data-lop]", (x, el) => (x.doc.lop = +el.value));
      upd("[data-cd]", (x, el) => (x.doc.cd = el.value === "1"));
      upd("[data-nam]", (x, el) => (x.doc.nam = el.value.trim().replace(/\s*[–—]\s*/, "-")));
    }
    const fi = u.$("#f", m.el);
    fi.onchange = () => files([...fi.files]);
    const drop = u.$("#drop", m.el);
    drop.ondragover = (e) => {
      e.preventDefault();
      drop.classList.add("on");
    };
    drop.ondragleave = () => drop.classList.remove("on");
    drop.ondrop = (e) => {
      e.preventDefault();
      drop.classList.remove("on");
      files([...e.dataTransfer.files]);
    };
    const paste = u.$("#paste", m.el);
    paste.onpaste = (e) => {
      e.preventDefault();
      const html = e.clipboardData.getData("text/html");
      const text = e.clipboardData.getData("text/plain");
      const src = P.readPaste(html, text);
      paste.textContent = "Đã nhận bảng dán.";
      add(src);
    };
    ap.onclick = async () => {
      const go = found.filter((x) => x.doc && x.on);
      ap.disabled = true;
      let ok = 0;
      for (const x of go) {
        try {
          x.doc.id = P.docId(x.doc.mon, x.doc.lop, x.doc.cd);
          if (!/^\d{4}-\d{4}$/.test(x.doc.nam)) throw new Error("Năm học phải có dạng 2026-2027.");
          await P.save(x.doc, teacher.uid);
          ok++;
        } catch (e) {
          u.toast(`${x.file}: ${e.message || e}`, "err", 6000);
        }
      }
      if (ok) {
        u.toast(`Đã áp dụng ${ok} bảng Phụ lục 1.`, "ok");
        m.close();
        st.nam = go[0].doc.nam;
        st.id = go[0].doc.id;
        st.years = await P.years();
        render();
      } else ap.disabled = false;
    };
  }

  /* ---------- Năm học mới ---------- */
  function newYear() {
    const cur = st.nam;
    const [a] = cur.split("-").map(Number);
    const next = `${a + 1}-${a + 2}`;
    const m = u.modal(`<h2>${L360.icon("plus")} Tạo năm học mới</h2>
      <p class="muted small">Chép toàn bộ Phụ lục 1 của năm học đang xem sang năm học mới. Sau đó nạp tệp Phụ lục 1 mới cho môn nào thay đổi, hoặc sửa liên kết từng bài. Phụ lục 1 năm cũ vẫn được giữ để tra cứu giáo án cũ.</p>
      <div class="grid g2"><label class="field">Chép từ năm học<select id="tu">${st.years.map((y) => `<option ${y === cur ? "selected" : ""}>${y}</option>`).join("")}</select></label>
      <label class="field">Sang năm học<input id="den" value="${next}"></label></div>
      <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" data-close>Huỷ</button><button class="btn primary" id="go">Tạo năm học</button></div>`);
    u.$("#go", m.el).onclick = async () => {
      const tu = u.$("#tu", m.el).value;
      const den = u.$("#den", m.el).value.trim();
      if (!/^\d{4}-\d{4}$/.test(den)) return u.toast("Năm học phải có dạng 2027-2028.", "err");
      const b = u.$("#go", m.el);
      b.disabled = true;
      try {
        const n = await P.copyYear(tu, den, teacher.uid, (i, t) => (b.textContent = `Đang chép ${i}/${t}…`));
        u.toast(`Đã tạo năm học ${P.yearLabel(den)} với ${n} bảng.`, "ok");
        m.close();
        st.nam = den;
        st.id = "";
        st.years = await P.years();
        render();
      } catch (e) {
        b.disabled = false;
        b.textContent = "Tạo năm học";
        u.toast("Không tạo được: " + (e.message || e), "err", 6000);
      }
    };
  }

  (async function init() {
    await S.ready;
    teacher = await L360.Auth.requireTeacher(app, { title: "Đăng nhập để xem phân phối chương trình" });
    st.years = await P.years();
    if (!st.years.includes(st.nam)) st.nam = st.years[0] || P.yearNow();
    // Năm học hiện hành chưa có bảng nào thì mở năm gần nhất có dữ liệu.
    if (!u.qs("nam")) {
      for (const y of st.years) {
        if ((await P.list(y)).length) {
          st.nam = y;
          break;
        }
      }
    }
    render();
  })();
})();
