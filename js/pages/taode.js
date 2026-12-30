/* Trang Tạo đề (lớp 6–12): thông tin đề → ma trận → bản đặc tả → chọn câu → kiểm tra chất lượng → mã đề, xuất, lưu kho đề. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const ic = L360.icon;
  const NH = L360.NH;
  const DE = () => L360.NHDE;
  const X = () => L360.NHX;
  const app = u.$("#app");
  const LSK = "l360:nh:taode";
  let teacher = null, me = null, T = null, sh = null;
  const STEPS = ["Thông tin đề", "Ma trận", "Bản đặc tả", "Chọn câu hỏi", "Kiểm tra chất lượng", "Mã đề, xuất, lưu"];
  const blank = () => ({
    step: 0,
    info: { lop: 10, mon: "lich-su", loai: "gk", hk: 1, nam: "2026-2027", tg: 45, tongDiem: 10, ten: "", truong: "TRƯỜNG TH, THCS & THPT FPT BẮC GIANG", so: "SỞ GIÁO DỤC VÀ ĐÀO TẠO BẮC NINH" },
    tpl: "cv7991",
    mt: null,
    picks: {},
    extra: [],
    draft: true,
    ver: { n: 2, start: 101, mode: "shuffle", shuffleQ: true, shuffleOpt: true },
    xo: { font: "Times New Roman", size: 12, numStyle: "Câu", landscape: false },
    checks: null,
    savedId: null
  });
  let st = (() => {
    try {
      const v = JSON.parse(localStorage.getItem(LSK) || "null");
      return v && v.info ? Object.assign(blank(), v) : blank();
    } catch (e) {
      return blank();
    }
  })();
  const persist = () => {
    try {
      localStorage.setItem(LSK, JSON.stringify(Object.assign({}, st, { checks: null })));
    } catch (e) {}
  };

  async function init() {
    teacher = await L360.Auth.requireTeacher(app, { title: "Đăng nhập để tạo đề" });
    T = await NH.tax();
    me = await NH.me(teacher);
    if (!NH.okGrade(st.info.lop)) st.info.lop = 10;
    // Dữ liệu chuyển từ trang khác.
    const fromBank = NH.takeHandoff("taode-qs");
    const fromPick = NH.takeHandoff("pick:taode");
    const fromKho = NH.takeHandoff("taode-de");
    if (fromBank && fromBank.refs && fromBank.refs.length) {
      st = blank();
      st.info.lop = fromBank.lop;
      st.info.mon = fromBank.mon;
      await loadShard();
      await fromRefs(fromBank.refs);
      u.toast(`Đã đưa ${fromBank.refs.length} câu vào đề – ma trận được dựng từ các câu đã chọn.`, "ok", 4500);
    } else if (fromKho && fromKho.exam) {
      st = blank();
      const ex = fromKho.exam;
      Object.assign(st.info, { lop: ex.lop, mon: ex.mon, loai: ex.loai || "on", hk: ex.hk || 1, tg: ex.tg || 45, tongDiem: ex.tongDiem || 10, ten: (ex.ten || "") + " (bản mới)" });
      await loadShard();
      if (ex.mt) {
        st.mt = JSON.parse(JSON.stringify(ex.mt));
        st.picks = DE().autoPick(sh, st.mt, ex.picks || {}, { draft: st.draft, seed: Date.now() % 1000 });
        st.step = 1;
      } else {
        const refs = (ex.versions && ex.versions[0] ? ex.versions[0].parts : []).flatMap((p) => p.items.map((it) => ({ id: it.q.id, sh: NH.shardKey(it.q.mon, it.q.lop) })));
        await fromRefs(refs);
      }
    } else await loadShard();
    if (fromPick && fromPick.length) {
      const res = await NH.resolve(fromPick);
      res.forEach(({ q, sh: s }) => !st.extra.some((x) => x.id === q.id) && st.extra.push({ id: q.id, sh: NH.shardKey(q.mon, q.lop) }));
      st.step = 3;
      u.toast(`Đã thêm ${res.length} câu từ ngân hàng.`, "ok");
    }
    persist();
    render();
  }
  async function loadShard(force) {
    sh = await NH.loadShard(st.info.mon, st.info.lop, { force });
  }
  // Ma trận dựng từ danh sách câu đã chọn ở ngân hàng.
  async function fromRefs(refs) {
    const res = await NH.resolve(refs);
    const exLike = { parts: [{ items: res.map(({ q }) => ({ q })) }], mon: st.info.mon, lop: st.info.lop, tongDiem: 10 };
    const mt = DE().matrixFromExam(exLike, sh);
    mt.ten = "Ma trận từ câu đã chọn";
    // điểm mỗi câu: giữ điểm của câu; tổng điểm = tổng các câu
    mt.tongDiem = Math.round(res.reduce((a, { q }) => a + Number(q.diem || 0), 0) * 100) / 100;
    st.info.tongDiem = mt.tongDiem;
    st.mt = mt;
    st.picks = {};
    res.forEach(({ q }) => {
      const ri = mt.rows.findIndex((r) => r.cd === (q.cd || "?"));
      const pi = mt.parts.findIndex((p) => p.dang === q.dang && p.diemCau === Number(q.diem));
      const k = DE().cellKey(ri, pi, NH.mdGroup(q.md, mt.scheme));
      (st.picks[k] = st.picks[k] || []).push(q.id);
    });
    st.tpl = "";
    st.step = 3;
  }

  /* ---------- Khung ---------- */
  function render() {
    persist();
    app.innerHTML =
      L360.shell.topbar(`${L360.shell.modeBadge()}${L360.shell.userMenu(teacher)}`, { sub: "Tạo đề", nav: "taode" }) +
      `<main class="wrap nh" style="max-width:1320px">
        <div class="row" style="justify-content:space-between;align-items:flex-end"><div><h1 style="margin-bottom:2px">Tạo đề kiểm tra</h1><p class="muted small" style="margin:0">${u.esc(NH.subjName(st.info.mon, st.info.lop))} lớp ${st.info.lop} · ${u.esc(NH.name("loaiDe", st.info.loai))} · ${st.info.tg} phút · ${X().fmtPts(st.info.tongDiem)} điểm</p></div>
          <div class="row" style="gap:6px"><button class="btn" id="tOpen">${ic("folder")} Mở ma trận đã lưu</button><button class="btn ghost" id="tNew">${ic("repeat")} Đề mới</button></div></div>
        <div class="nh-steps" style="margin-top:12px">${STEPS.map((s, i) => `<button data-step="${i}" class="${st.step === i ? "on" : ""} ${i < st.step ? "done" : ""}"><i>${i < st.step ? "✓" : i + 1}</i>${s}</button>`).join("")}</div>
        <div id="body"></div>
      </main>` +
      L360.shell.footer();
    L360.shell.bindUserMenu(teacher);
    u.$$("[data-step]").forEach((b) => (b.onclick = () => go(Number(b.dataset.step))));
    u.$("#tNew").onclick = async () => {
      if (!(await u.confirm("Bắt đầu đề mới? Ma trận và các câu đã chọn hiện tại sẽ được xoá khỏi trang này (ma trận đã lưu vẫn còn).", "Đề mới"))) return;
      st = blank();
      await loadShard();
      render();
    };
    u.$("#tOpen").onclick = openSaved;
    [step0, step1, step2, step3, step4, step5][st.step]();
  }
  function go(i) {
    if (i > 0 && !st.mt) {
      u.toast("Chọn mẫu ma trận và chủ đề ở bước Ma trận trước.", "warn");
      i = st.step === 0 ? 1 : st.step;
      if (st.step === 0) return next0();
    }
    st.step = i;
    render();
  }
  const body = () => u.$("#body");
  const nav = (prev, next, nextLabel) => `<div class="row" style="justify-content:space-between;margin-top:14px">${prev != null ? `<button class="btn" data-go="${prev}">← ${STEPS[prev]}</button>` : "<span></span>"}${next != null ? `<button class="btn primary" data-go="${next}">${nextLabel || STEPS[next]} →</button>` : ""}</div>`;
  const bindNav = () => u.$$("[data-go]").forEach((b) => (b.onclick = () => go(Number(b.dataset.go))));

  /* ---------- Bước 1: thông tin ---------- */
  function step0() {
    const i = st.info;
    const subj = NH.subjectsFor(i.lop);
    if (!subj.some((s) => s.id === i.mon)) i.mon = subj[0].id;
    const tpls = T.matrixTemplates.filter((t) => (!t.chiThpt || i.lop >= 10) && (!t.mon || t.mon.includes(i.mon)));
    body().innerHTML = `<div class="card"><h2>Thông tin đề</h2>
      <div class="nh-form">
        <label>Lớp<select id="iLop">${NH.GRADES.map((g) => `<option ${g === i.lop ? "selected" : ""}>${g}</option>`).join("")}</select></label>
        <label class="w2">Môn<select id="iMon">${subj.map((s) => `<option value="${s.id}" ${s.id === i.mon ? "selected" : ""}>${u.esc(NH.subjName(s.id, i.lop))}</option>`).join("")}</select></label>
        <label>Loại đề<select id="iLoai">${T.loaiDe.map((x) => `<option value="${x.id}" ${x.id === i.loai ? "selected" : ""}>${u.esc(x.name)}</option>`).join("")}</select></label>
        <label>Học kì<select id="iHk"><option value="1" ${i.hk == 1 ? "selected" : ""}>Học kì I</option><option value="2" ${i.hk == 2 ? "selected" : ""}>Học kì II</option><option value="0" ${i.hk == 0 ? "selected" : ""}>Cả năm</option></select></label>
        <label>Năm học<select id="iNam">${T.years.map((y) => `<option ${y === i.nam ? "selected" : ""}>${y}</option>`).join("")}</select></label>
        <label>Thời gian (phút)<input id="iTg" type="number" min="5" max="180" value="${i.tg}"></label>
        <label>Tổng điểm<input id="iTd" type="number" min="1" max="100" step="0.5" value="${i.tongDiem}"></label>
        <label class="w4">Tên đề<input id="iTen" value="${u.esc(i.ten)}" placeholder="VD: Đề kiểm tra giữa học kì I – Lịch sử 10"></label>
        <label class="w2">Sở / đơn vị chủ quản<input id="iSo" value="${u.esc(i.so)}"></label>
        <label class="w2">Trường<input id="iTr" value="${u.esc(i.truong)}"></label>
      </div><div id="duCau" style="margin-top:12px"></div></div>
      <div class="card" style="margin-top:14px"><h2>Chọn mẫu ma trận</h2>
        <p class="small muted">Mẫu được ghi rõ căn cứ: <b>hướng dẫn chuyên môn của Bộ</b> (CV 7991), <b>cấu trúc đề tham khảo của kì thi</b> (QĐ 764 – chỉ dùng cho đề thi thử, không bắt buộc cho kiểm tra định kì) hay <b>cấu hình của trường/tổ</b>. Mọi tỉ lệ, số câu, điểm đều sửa được ở bước sau.</p>
        <div class="nh-list">${tpls.map((t) => `<label class="nh-pick" style="cursor:pointer;display:flex;gap:10px;align-items:flex-start"><input type="radio" name="tpl" value="${t.id}" ${st.tpl === t.id ? "checked" : ""}><span class="grow"><b>${u.esc(t.name)}</b><br><span class="tiny muted">${u.esc((T.loaiCanCu.find((x) => x.id === t.loai) || {}).name || "")}${t.canCu ? " · " + u.esc((T.by.canCu[t.canCu] || {}).name || "") : ""}${t.apDung ? " · " + u.esc(t.apDung) : ""}</span><br><span class="tiny">${t.parts.map((p) => `${u.esc(p.ten)}: ${p.soCau ? p.soCau + " câu, " : ""}${X().fmtPts(p.diem)} điểm`).join(" · ") || "Tự thiết lập"}${t.mucTieu ? " · mức độ " + Object.entries(t.mucTieu).map(([k, v]) => `${k} ${v}%`).join("/") : ""}</span></span></label>`).join("")}</div>
        ${st.mt ? `<p class="small" style="margin-top:8px">Đang có ma trận “${u.esc(st.mt.ten || "chưa đặt tên")}” với ${st.mt.rows.length} chủ đề. Chọn mẫu khác sẽ dựng lại ma trận.</p>` : ""}
      </div>${nav(null, 1)}`;
    const $ = (s) => u.$(s);
    const read = () => Object.assign(i, { lop: Number($("#iLop").value), mon: $("#iMon").value, loai: $("#iLoai").value, hk: Number($("#iHk").value), nam: $("#iNam").value, tg: Number($("#iTg").value) || 45, tongDiem: Number(String($("#iTd").value).replace(",", ".")) || 10, ten: $("#iTen").value.trim(), so: $("#iSo").value.trim(), truong: $("#iTr").value.trim() });
    $("#iLop").onchange = async () => (read(), (st.mt = null), (st.picks = {}), await loadShard(), step0());
    $("#iMon").onchange = async () => (read(), (st.mt = null), (st.picks = {}), await loadShard(), step0());
    $("#iHk").onchange = () => (read(), (st.mt = null), (st.picks = {}), persist(), baoDuCau());
    ["#iLoai", "#iNam", "#iTg", "#iTd", "#iTen", "#iSo", "#iTr"].forEach((s) => ($(s).onchange = () => (read(), persist())));
    u.$$("[name=tpl]").forEach((r) => (r.onchange = () => ((st.tpl = r.value), (st.mt = null), (st.picks = {}), persist(), baoDuCau())));
    u.$$("[data-go]").forEach((b) => (b.onclick = () => (read(), next0())));
    baoDuCau();
  }
  // Ma trận mặc định của mẫu, môn – lớp và học kì đang chọn.
  function maTran() {
    const tpl = T.by.tpl[st.tpl] || T.by.tpl.cv7991;
    const hk = Number(st.info.hk);
    const main = (sh.cd || []).filter((c) => !/^(CĐ|Chuyên đề)/.test(c.ten));
    let cds = main.filter((c) => !hk || c.hk === hk).map((c) => c.id);
    if (!cds.length) cds = main.slice(0, hk === 2 ? main.length : Math.max(1, Math.ceil(main.length / 2))).map((c) => c.id).slice(hk === 2 ? Math.floor(main.length / 2) : 0);
    // Quá nhiều chủ đề: giữ những chủ đề có câu trong ngân hàng trước, vẫn theo thứ tự của sách
    if (cds.length > 8) {
      const co = (id) => sh.q.filter((q) => q.cd === id).length;
      const giu = new Set(cds.slice().sort((a, b) => co(b) - co(a)).slice(0, 8));
      cds = cds.filter((id) => giu.has(id));
    }
    const mt = DE().fromTemplate(tpl, sh, cds);
    mt.tg = st.info.tg;
    if (tpl.tongDiem && st.info.tongDiem !== tpl.tongDiem) mt.tongDiem = st.info.tongDiem;
    return DE().autoDistribute(mt, DE().availability(sh, mt, { draft: st.draft }));
  }
  // Ma trận cần bao nhiêu câu, ngân hàng đáp ứng được bao nhiêu, thiếu ở dạng và mức nào.
  function demDu(mt, picks) {
    const r = { can: 0, co: 0, thieu: {} };
    mt.rows.forEach((w, ri) =>
      mt.parts.forEach((p, pi) =>
        DE().levels(mt.scheme).forEach((l) => {
          const n = Number(w.cells[`${pi}|${l.id}`] || 0), c = Math.min(n, (picks[DE().cellKey(ri, pi, l.id)] || []).length);
          r.can += n;
          r.co += c;
          if (c < n) {
            const k = `${NH.name("dang", p.dang)}, mức ${l.name.toLowerCase()}`;
            r.thieu[k] = (r.thieu[k] || 0) + n - c;
          }
        })
      )
    );
    return r;
  }
  // Báo ngay ở bước chọn môn: ngân hàng có đủ câu cho mẫu đang chọn không.
  function baoDuCau() {
    const box = u.$("#duCau");
    if (!box) return;
    const mt = st.mt || maTran();
    if (!mt.parts.length) return (box.innerHTML = "");
    const d = demDu(mt, DE().autoPick(sh, mt, st.mt ? st.picks : {}, { draft: st.draft }));
    const hk = { 1: "học kì I", 2: "học kì II", 0: "cả năm" }[Number(st.info.hk)];
    box.innerHTML =
      d.co >= d.can
        ? `<p class="pill ok" style="white-space:normal;margin:0">Ngân hàng đủ câu cho mẫu đang chọn, ${hk}: ${d.can} câu.</p>`
        : `<div class="td-note" role="status"><b>Ngân hàng mới có ${d.co} trên ${d.can} câu cho mẫu đang chọn, ${hk}.</b>
            <div class="small" style="margin-top:4px">Còn thiếu: ${Object.entries(d.thieu).map(([k, n]) => `${n} câu ${u.esc(k.charAt(0).toLowerCase() + k.slice(1))}`).join("; ")}.</div>
            <div class="small">Thầy cô có thể chọn “Cả năm”, đổi mẫu ma trận, thêm câu vào ngân hàng, hoặc nhờ AI soạn câu còn thiếu ở bước Chọn câu.</div>
            <div class="row" style="margin-top:8px;gap:8px">${Number(st.info.hk) ? `<button class="btn sm" id="dcCaNam">Chọn cả năm</button>` : ""}<a class="btn sm" href="nganhang.html?lop=${st.info.lop}&mon=${st.info.mon}">Thêm câu vào ngân hàng</a></div></div>`;
    if (u.$("#dcCaNam")) u.$("#dcCaNam").onclick = () => ((u.$("#iHk").value = "0"), (st.info.hk = 0), (st.mt = null), (st.picks = {}), persist(), baoDuCau());
  }
  function next0() {
    if (!st.mt) {
      st.mt = maTran();
      st.mt.ten = st.info.ten ? "Ma trận – " + st.info.ten : `Ma trận ${NH.name("loaiDe", st.info.loai).toLowerCase()} ${NH.subjShort(st.info.mon)} ${st.info.lop}`;
    }
    st.mt.tongDiem = st.info.tongDiem;
    st.mt.tg = st.info.tg;
    if (!st.info.ten) st.info.ten = `${NH.name("loaiDe", st.info.loai)} – ${NH.subjName(st.info.mon, st.info.lop)} ${st.info.lop}`;
    st.step = 1;
    render();
  }

  /* ---------- Bước 2: ma trận ---------- */
  function step1() {
    const mt = st.mt;
    const lvs = DE().levels(mt.scheme);
    const avail = DE().availability(sh, mt, { draft: st.draft });
    const t = X().matrixTotals(mt);
    const iss = DE().checkMatrix(mt, avail);
    const inRows = new Set(mt.rows.map((r) => r.cd));
    const qCount = (cd) => sh.q.filter((q) => q.cd === cd && (q._st === "duyet" || (st.draft && q._st !== "tuchoi" && q._st !== "ngung"))).length;
    body().innerHTML = `<div class="card">
      <div class="row" style="justify-content:space-between"><h2 style="margin:0">Ma trận đề</h2>
        <span class="row" style="gap:6px"><span class="pill">${u.esc((T.loaiCanCu.find((x) => x.id === mt.loai) || {}).name || "")}</span><select id="mSch">${T.mdSchemes.map((s) => `<option value="${s.id}" ${s.id === mt.scheme ? "selected" : ""}>${u.esc(s.name)}</option>`).join("")}</select></span></div>
      <div class="nh-form" style="margin-top:10px"><label class="w2">Tên ma trận<input id="mTen" value="${u.esc(mt.ten || "")}"></label><label class="row nowrap small w2" style="flex-direction:row;gap:6px;align-self:end"><input type="checkbox" id="mDraft" ${st.draft ? "checked" : ""}> Dùng cả câu chưa kiểm duyệt (AI đề xuất, chờ duyệt) – đề sẽ ghi là bản nháp</label></div>
      <h3 style="margin:14px 0 6px">Các phần của đề</h3>
      <div class="nh-mx"><table><tr><th>Phần</th><th>Dạng câu</th><th>Điểm / câu</th><th>Điểm mẫu</th><th>Số câu mẫu</th><th>Hiện có</th><th></th></tr>
      ${mt.parts.map((p, pi) => `<tr><td class="l"><input data-pten="${pi}" value="${u.esc(p.ten)}" style="width:100%"></td><td><select data-pdang="${pi}">${T.dang.map((d) => `<option value="${d.id}" ${d.id === p.dang ? "selected" : ""}>${u.esc(d.short)}</option>`).join("")}</select></td><td><input class="n" style="width:62px" data-pd="${pi}" type="number" step="0.05" min="0" value="${p.diemCau}"></td><td><input class="n" style="width:62px" data-ptd="${pi}" type="number" step="0.25" min="0" value="${p.diem != null ? p.diem : ""}"></td><td><input class="n" data-psc="${pi}" type="number" min="0" value="${p.soCau || ""}"></td><td>${t.byPart[pi] || 0} câu · ${X().fmtPts(t.byPartPts[pi] || 0)} đ</td><td><button class="btn ghost sm" data-prm="${pi}">✕</button></td></tr>`).join("")}</table></div>
      <button class="btn sm ghost" id="mAddP" style="margin-top:6px">+ Thêm phần</button>
      <h3 style="margin:14px 0 6px">Chủ đề trong phạm vi kiểm tra</h3>
      <div class="nh-topics" style="max-height:200px">${(sh.cd || []).map((c) => `<label><input type="checkbox" data-mcd="${u.esc(c.id)}" ${inRows.has(c.id) ? "checked" : ""}><span>${u.esc(c.ten)}${c.hk ? ` <span class="tiny muted">(HK ${c.hk === 1 ? "I" : "II"})</span>` : ""}</span><span class="n">${qCount(c.id)} câu</span></label>`).join("") || `<p class="tiny muted">Chưa có danh mục chủ đề.</p>`}</div>
      <h3 style="margin:14px 0 6px">Số câu theo chủ đề × phần × mức độ <span class="tiny muted">(số nhỏ: câu hiện có trong ngân hàng)</span></h3>
      <div class="nh-mx"><table>
        <tr><th rowspan="2">Chủ đề</th><th rowspan="2">Nội dung / đơn vị kiến thức</th>${mt.parts.map((p) => `<th colspan="${lvs.length}">${u.esc(p.ten.replace(/^Phần [IVX]+\.\s*/, ""))}</th>`).join("")}<th rowspan="2">Số câu</th><th rowspan="2">Điểm</th></tr>
        <tr>${mt.parts.map(() => lvs.map((l) => `<th>${u.esc(l.name)}</th>`).join("")).join("")}</tr>
        ${mt.rows.map((r, ri) => `<tr><td class="l">${u.esc(r.ten)}</td><td class="l"><input data-nd="${ri}" value="${u.esc(r.nd || "")}" placeholder="(tuỳ chọn)" style="width:100%"></td>${mt.parts.map((p, pi) => lvs.map((l) => {
          const k = `${pi}|${l.id}`;
          const need = Number(r.cells[k] || 0);
          const av = avail[DE().cellKey(ri, pi, l.id)] || 0;
          return `<td class="${need && !av ? "none" : need > av ? "lack" : ""}"><input class="n" type="number" min="0" data-cell="${ri}|${k}" value="${need || ""}"><div class="tiny muted">${av}</div></td>`;
        }).join("")).join("")}<td>${(t.byRow[ri] || {}).n || 0}</td><td>${X().fmtPts((t.byRow[ri] || {}).pts || 0)}</td></tr>`).join("")}
        <tr class="tot"><td class="l" colspan="2">Tổng</td>${mt.parts.map((p, pi) => lvs.map((l) => `<td>${t.byCell[`${pi}|${l.id}`] || ""}</td>`).join("")).join("")}<td>${t.n}</td><td>${X().fmtPts(t.pts)}</td></tr>
        <tr class="tot"><td class="l" colspan="2">Tỉ lệ % điểm theo mức độ</td><td colspan="${mt.parts.length * lvs.length}">${lvs.map((l) => `${u.esc(l.name)}: <b>${t.byLvPct[l.id] || 0}%</b>${mt.mucTieu && mt.mucTieu[l.id] != null ? ` (mục tiêu ${mt.mucTieu[l.id]}%)` : ""}`).join(" · ")}</td><td colspan="2"></td></tr>
      </table></div>
      <div class="row" style="gap:6px;margin-top:10px"><button class="btn" id="mAuto">${ic("spark")} Phân bổ tự động</button><button class="btn" id="mAi">${ic("spark")} AI gợi ý ma trận</button><button class="btn" id="mSave">${ic("save")} Lưu ma trận</button><button class="btn" id="mDocx">${ic("download")} Tải ma trận (Word)</button></div>
      <div id="mAiBox" style="margin-top:8px"></div>
      <div class="nh-issues">${iss.length ? iss.map((x) => `<div class="nh-issue ${x.lv}">${u.esc(x.msg)}</div>`).join("") : `<div class="nh-issue ok">Ma trận hợp lệ: tổng điểm, số câu theo phần, tỉ lệ mức độ đều khớp; ngân hàng đủ câu cho mọi ô.</div>`}</div>
    </div>${nav(0, 2)}`;
    const $ = (s) => u.$(s);
    const redraw = () => (persist(), step1());
    $("#mTen").onchange = (e) => ((mt.ten = e.target.value), persist());
    $("#mSch").onchange = (e) => {
      mt.scheme = e.target.value;
      mt.mucTieu = mt.scheme === "3m" ? (T.by.tpl[mt.tpl] || {}).mucTieu || { B: 40, H: 30, V: 30 } : null;
      DE().autoDistribute(mt, DE().availability(sh, mt, { draft: st.draft }));
      st.picks = {};
      redraw();
    };
    $("#mDraft").onchange = (e) => ((st.draft = e.target.checked), redraw());
    u.$$("[data-pten]").forEach((x) => (x.onchange = () => ((mt.parts[+x.dataset.pten].ten = x.value), persist())));
    u.$$("[data-pdang]").forEach((x) => (x.onchange = () => ((mt.parts[+x.dataset.pdang].dang = x.value), (st.picks = {}), redraw())));
    u.$$("[data-pd]").forEach((x) => (x.onchange = () => ((mt.parts[+x.dataset.pd].diemCau = Number(x.value) || 0), redraw())));
    u.$$("[data-ptd]").forEach((x) => (x.onchange = () => ((mt.parts[+x.dataset.ptd].diem = x.value === "" ? null : Number(x.value)), redraw())));
    u.$$("[data-psc]").forEach((x) => (x.onchange = () => ((mt.parts[+x.dataset.psc].soCau = Number(x.value) || 0), redraw())));
    u.$$("[data-prm]").forEach((b) => (b.onclick = () => {
      const pi = +b.dataset.prm;
      mt.parts.splice(pi, 1);
      mt.rows.forEach((r) => {
        const nc = {};
        Object.entries(r.cells).forEach(([k, v]) => {
          const [p, l] = k.split("|");
          if (+p < pi) nc[k] = v;
          else if (+p > pi) nc[`${+p - 1}|${l}`] = v;
        });
        r.cells = nc;
      });
      st.picks = {};
      redraw();
    }));
    $("#mAddP").onclick = () => (mt.parts.push({ dang: "essay", ten: `Phần ${["I", "II", "III", "IV", "V", "VI"][mt.parts.length] || mt.parts.length + 1}. Tự luận`, diemCau: 1, diem: null, soCau: 0 }), redraw());
    u.$$("[data-mcd]").forEach((c) => (c.onchange = () => {
      const id = c.dataset.mcd;
      if (c.checked) {
        const cc = sh.cd.find((x) => x.id === id);
        mt.rows.push({ cd: id, ten: cc.ten, nd: "", cells: {}, yc: (cc.yc || []).map((y) => y.t), nl: "", ghiChu: "" });
        const order = Object.fromEntries(sh.cd.map((x, i) => [x.id, i]));
        mt.rows.sort((a, b) => (order[a.cd] ?? 99) - (order[b.cd] ?? 99));
      } else mt.rows = mt.rows.filter((r) => r.cd !== id);
      st.picks = {};
      redraw();
    }));
    u.$$("[data-nd]").forEach((x) => (x.onchange = () => ((mt.rows[+x.dataset.nd].nd = x.value), persist())));
    u.$$("[data-cell]").forEach((x) => (x.onchange = () => {
      const [ri, pi, lv] = x.dataset.cell.split("|");
      const v = Math.max(0, Number(x.value) || 0);
      if (v) mt.rows[+ri].cells[`${pi}|${lv}`] = v;
      else delete mt.rows[+ri].cells[`${pi}|${lv}`];
      redraw();
    }));
    $("#mAuto").onclick = () => (DE().autoDistribute(mt, DE().availability(sh, mt, { draft: st.draft })), (st.picks = {}), redraw());
    $("#mAi").onclick = () =>
      L360.NHAI.panel($("#mAiBox"), {
        title: "AI gợi ý phân bổ ma trận",
        hint: "Gợi ý của AI được điền vào bảng để thầy cô chỉnh sửa trước khi lưu.",
        prompt: () => L360.NHAI.promptMatrix({ sh, tpl: mt, rows: mt.rows.map((r) => r.cd), tg: st.info.tg }),
        onResult: async (data) => {
          const rows = data.rows || [];
          let n = 0;
          rows.forEach((r) => {
            const row = mt.rows.find((x) => x.cd === r.cd);
            if (!row) return;
            row.cells = {};
            Object.entries(r.cells || {}).forEach(([k, v]) => {
              const [pi, lv] = k.split("|");
              if (mt.parts[+pi] && DE().levels(mt.scheme).some((l) => l.id === lv) && Number(v) > 0) row.cells[`${+pi}|${lv}`] = Number(v);
            });
            if (r.nd) row.nd = String(r.nd);
            if (r.ghiChu) row.ghiChu = String(r.ghiChu);
            n++;
          });
          st.picks = {};
          setTimeout(redraw, 50);
          return `Đã điền gợi ý cho ${n} chủ đề – kiểm tra lại trước khi lưu.`;
        }
      });
    $("#mSave").onclick = () => saveMatrix();
    $("#mDocx").onclick = async () => u.downloadBlob(`Ma_tran_${u.slug(mt.ten || "de")}.docx`, await X().matrixDocx(mt, st.xo));
    bindNav();
  }
  async function saveMatrix() {
    const scopes = NH.writableScopes();
    const m = u.modal(`<h2>Lưu ma trận và bản đặc tả</h2><label class="small"><b>Lưu vào</b><select id="sSc" style="width:100%">${scopes.map((s) => `<option value="${s.id}" ${st.mt._scope === s.id ? "selected" : ""}>${u.esc(s.name)}</option>`).join("")}</select></label>
      <label class="row nowrap small" style="gap:6px;margin-top:8px"><input type="checkbox" id="sTpl"> Dùng làm mẫu ma trận của ${u.esc(scopes.length > 1 ? "tổ/trường" : "tôi")} (cấu hình do nhà trường / tổ chuyên môn thiết lập)</label>
      <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" data-close>Huỷ</button><button class="btn primary" id="sOk">Lưu</button></div>`);
    u.$("#sOk", m.el).onclick = async () => {
      try {
        const scope = u.$("#sSc", m.el).value;
        const doc = Object.assign({}, st.mt, { mauTruong: u.$("#sTpl", m.el).checked || undefined, loai: u.$("#sTpl", m.el).checked ? "truong" : st.mt.loai });
        const saved = await NH.saveDoc("mt", doc, scope);
        st.mt.id = saved.id;
        st.mt._scope = scope;
        persist();
        u.toast("Đã lưu ma trận.", "ok");
        m.close();
      } catch (e) {
        u.toast(e.message, "bad", 5000);
      }
    };
  }
  async function openSaved() {
    const docs = await NH.listDocs("mt");
    const m = u.modal(`<h2>Ma trận đã lưu</h2>${docs.length ? `<div class="nh-list">${docs.map((d) => `<div class="nh-pick"><div class="h"><b>${u.esc(d.ten || "Ma trận")}</b><span class="tiny muted">${u.esc(NH.subjName(d.mon, d.lop))} ${d.lop} · ${u.esc(NH.scopeName(d._scope))} · ${u.esc(d.byName || "")} · ${u.fmtDate(d.up || d.at)}${d.mauTruong ? " · mẫu của tổ/trường" : ""}</span></div><div class="row" style="gap:6px"><button class="btn sm primary" data-open="${d.id}">Mở</button>${NH.can("write-scope", d._scope) ? `<button class="btn sm ghost" data-del="${d.id}">Xoá</button>` : ""}</div></div>`).join("")}</div>` : `<p class="muted">Chưa có ma trận nào được lưu.</p>`}`, { wide: true });
    u.$$("[data-open]", m.el).forEach((b) => (b.onclick = async () => {
      const d = docs.find((x) => x.id === b.dataset.open);
      st.mt = JSON.parse(JSON.stringify(d));
      st.mt._scope = d._scope;
      Object.assign(st.info, { lop: d.lop, mon: d.mon, tg: d.tg || st.info.tg, tongDiem: d.tongDiem || 10 });
      await loadShard();
      st.picks = {};
      st.step = 1;
      m.close();
      render();
    }));
    u.$$("[data-del]", m.el).forEach((b) => (b.onclick = async () => {
      if (!(await u.confirm("Xoá ma trận này?"))) return;
      await NH.removeDoc("mt", docs.find((x) => x.id === b.dataset.del));
      m.close();
      openSaved();
    }));
  }

  /* ---------- Bước 3: bản đặc tả ---------- */
  function step2() {
    const mt = st.mt;
    const lvs = DE().levels(mt.scheme);
    body().innerHTML = `<div class="card"><div class="row" style="justify-content:space-between"><h2 style="margin:0">Bản đặc tả</h2><span class="row" style="gap:6px"><button class="btn sm" id="sYc">Điền yêu cầu cần đạt từ danh mục chủ đề</button><button class="btn sm" id="sDocx">${ic("download")} Tải bản đặc tả (Word)</button></span></div>
      <p class="small muted">Yêu cầu cần đạt lấy từ danh mục chủ đề (tóm lược theo Chương trình GDPT 2018 – tổ chuyên môn đối chiếu văn bản chương trình). Số câu lấy theo ma trận.</p>
      <div class="nh-mx"><table><tr><th>Chủ đề</th><th>Nội dung / đơn vị kiến thức</th><th style="min-width:300px">Yêu cầu cần đạt (mỗi dòng một yêu cầu)</th><th>Năng lực</th>${mt.parts.map((p) => `<th>${u.esc(p.ten.replace(/^Phần [IVX]+\.\s*/, ""))}<div class="tiny">${lvs.map((l) => l.name).join(" / ")}</div></th>`).join("")}<th>Ghi chú</th></tr>
      ${mt.rows.map((r, ri) => `<tr><td class="l">${u.esc(r.ten)}</td><td class="l"><textarea data-snd="${ri}" rows="2" style="width:100%">${u.esc(r.nd || "")}</textarea></td><td class="l"><textarea data-syc="${ri}" rows="3" style="width:100%">${u.esc((r.yc || []).join("\n"))}</textarea></td><td><textarea data-snl="${ri}" rows="2" style="width:120px">${u.esc(r.nl || "")}</textarea></td>${mt.parts.map((p, pi) => `<td>${lvs.map((l) => r.cells[`${pi}|${l.id}`] || 0).join(" / ")}</td>`).join("")}<td><textarea data-sgc="${ri}" rows="2" style="width:120px">${u.esc(r.ghiChu || "")}</textarea></td></tr>`).join("")}</table></div>
      <div class="row" style="gap:6px;margin-top:10px"><button class="btn" id="sSave">${ic("save")} Lưu ma trận + đặc tả</button></div>
    </div>${nav(1, 3)}`;
    const bindTa = (attr, key, split) => u.$$(`[${attr}]`).forEach((x) => (x.onchange = () => ((mt.rows[+x.getAttribute(attr)][key] = split ? x.value.split("\n").map((s) => s.trim()).filter(Boolean) : x.value), persist())));
    bindTa("data-snd", "nd");
    bindTa("data-syc", "yc", true);
    bindTa("data-snl", "nl");
    bindTa("data-sgc", "ghiChu");
    u.$("#sYc").onclick = () => {
      mt.rows.forEach((r) => {
        const c = (sh.cd || []).find((x) => x.id === r.cd);
        if (c && c.yc.length && !(r.yc || []).length) r.yc = c.yc.map((y) => y.t);
      });
      step2();
    };
    u.$("#sDocx").onclick = async () => u.downloadBlob(`Ban_dac_ta_${u.slug(mt.ten || "de")}.docx`, await X().specDocx(mt, st.xo));
    u.$("#sSave").onclick = saveMatrix;
    bindNav();
  }

  // Bấm thẳng tới bước 5, 6 mà chưa qua bước Chọn câu: chọn tự động theo ma trận, không để ra đề trống
  const duCau = () => !Object.keys(st.picks).length && (st.picks = DE().autoPick(sh, st.mt, {}, { draft: st.draft }));
  const soCau = (versions) => versions[0].parts.reduce((a, p) => a + p.items.length, 0);

  /* ---------- Bước 4: chọn câu ---------- */
  function step3() {
    const mt = st.mt;
    const lvs = DE().levels(mt.scheme);
    duCau();
    const cells = [];
    mt.rows.forEach((r, ri) => mt.parts.forEach((p, pi) => lvs.forEach((l) => {
      const need = Number(r.cells[`${pi}|${l.id}`] || 0);
      if (need) cells.push({ ri, pi, lv: l.id, need, k: DE().cellKey(ri, pi, l.id), r, p, l });
    })));
    const missing = cells.reduce((a, c) => a + Math.max(0, c.need - (st.picks[c.k] || []).length), 0);
    const qOf = (id) => sh.q.find((q) => q.id === id);
    body().innerHTML = `<div class="card"><div class="row" style="justify-content:space-between"><h2 style="margin:0">Chọn câu hỏi theo ma trận</h2>
      <span class="row" style="gap:6px"><button class="btn sm" id="pAuto">${ic("repeat")} Chọn lại tự động</button><a class="btn sm" href="nganhang.html?pick=taode&lop=${st.info.lop}&mon=${st.info.mon}${dt()}">${ic("plus")} Thêm câu từ ngân hàng</a>${missing ? `<button class="btn sm primary" id="pAi">${ic("spark")} AI đề xuất ${missing} câu còn thiếu</button>` : ""}</span></div>
      <p class="small ${missing ? "" : "muted"}" style="${missing ? "color:var(--c-warn)" : ""}">${missing ? `Còn thiếu ${missing} câu cho các ô ma trận – thêm câu vào ngân hàng, bật “Dùng cả câu chưa kiểm duyệt” ở bước Ma trận, hoặc nhờ AI đề xuất.` : "Đã đủ câu cho mọi ô ma trận."} ${st.draft ? "Đang dùng cả câu chưa kiểm duyệt." : "Chỉ dùng câu đã kiểm duyệt."}</p>
      <div id="pAiBox"></div>
      ${cells.map((c) => {
        const ids = st.picks[c.k] || [];
        const cand = DE().candidates(sh, mt, c.ri, c.pi, c.lv, { draft: st.draft });
        return `<div class="nh-pick"><div class="h"><b class="small">${u.esc(c.r.ten)} · ${u.esc(c.p.ten.replace(/^Phần [IVX]+\.\s*/, ""))} · ${u.esc(c.l.name)}</b><span class="tiny ${ids.length < c.need ? "" : "muted"}" style="${ids.length < c.need ? "color:var(--bad)" : ""}">${ids.length}/${c.need} câu · ${cand.length} câu phù hợp trong ngân hàng</span></div>
        ${ids.map((id, j) => {
          const q = qOf(id);
          return q ? `<div class="row nowrap" style="align-items:flex-start;gap:8px;border-top:1px solid var(--line);padding-top:6px;margin-top:6px"><div class="grow small">${NH.fmt(NH.plain(q.de).slice(0, 260))}<div class="row" style="gap:4px;margin-top:3px">${NH.stBadge(q._st)}<span class="tiny muted">Độ khó ${q.dk}</span></div></div><button class="btn sm ghost" data-swap="${c.k}|${j}" ${cand.length > ids.length ? "" : "disabled"}>Đổi câu</button><button class="btn sm ghost" data-pick="${c.k}|${j}">Chọn câu khác…</button><button class="btn sm ghost" data-rm="${c.k}|${j}">✕</button></div>` : "";
        }).join("")}
        ${ids.length < c.need && cand.length > ids.length ? `<button class="btn sm ghost" data-add="${c.k}">+ Thêm câu cho ô này</button>` : ""}</div>`;
      }).join("") || `<div class="nh-empty">Ma trận chưa có ô nào cần câu hỏi.</div>`}
      ${st.extra.length ? `<h3 style="margin:14px 0 6px">Câu bổ sung (ngoài ma trận)</h3><div id="exList" class="small muted">Đang tải…</div>` : ""}
    </div>${nav(2, 4)}`;
    const $ = (s) => u.$(s);
    $("#pAuto").onclick = () => ((st.picks = DE().autoPick(sh, mt, {}, { draft: st.draft, seed: Date.now() % 997 })), persist(), step3());
    const used = () => new Set(Object.values(st.picks).flat());
    u.$$("[data-swap]").forEach((b) => (b.onclick = () => {
      const [ri, pi, lv, j] = b.dataset.swap.split("|");
      const k = `${ri}|${pi}|${lv}`;
      const cand = DE().candidates(sh, mt, +ri, +pi, lv, { draft: st.draft }).filter((q) => !used().has(q.id));
      if (!cand.length) return u.toast("Không còn câu khác phù hợp ô này.", "warn");
      st.picks[k][+j] = u.shuffle(cand, Date.now())[0].id;
      persist();
      step3();
    }));
    u.$$("[data-rm]").forEach((b) => (b.onclick = () => {
      const [ri, pi, lv, j] = b.dataset.rm.split("|");
      st.picks[`${ri}|${pi}|${lv}`].splice(+j, 1);
      persist();
      step3();
    }));
    const chooser = (k, j) => {
      const [ri, pi, lv] = k.split("|");
      const cand = DE().candidates(sh, mt, +ri, +pi, lv, { draft: st.draft });
      const u0 = used();
      const m = u.modal(`<h2>Chọn câu cho ô ma trận</h2><div class="nh-list">${cand.map((q) => `<div class="nh-pick"><div class="h">${NH.stBadge(q._st)}<span class="tiny muted">Độ khó ${q.dk}${u0.has(q.id) ? " · đang dùng trong đề" : ""}</span><button class="btn sm primary" data-use="${u.esc(q.id)}" ${u0.has(q.id) ? "disabled" : ""}>Dùng câu này</button></div>${NH.qHtml(q, { ans: true, sh })}</div>`).join("")}</div>`, { wide: true });
      u.$$("[data-use]", m.el).forEach((b) => (b.onclick = () => {
        st.picks[k] = st.picks[k] || [];
        if (j == null) st.picks[k].push(b.dataset.use);
        else st.picks[k][j] = b.dataset.use;
        persist();
        m.close();
        step3();
      }));
    };
    u.$$("[data-pick]").forEach((b) => (b.onclick = () => {
      const p = b.dataset.pick.split("|");
      chooser(p.slice(0, 3).join("|"), +p[3]);
    }));
    u.$$("[data-add]").forEach((b) => (b.onclick = () => chooser(b.dataset.add, null)));
    if ($("#pAi")) $("#pAi").onclick = () => aiFill(cells);
    if (st.extra.length) drawExtra();
    bindNav();
  }
  async function drawExtra() {
    const res = await NH.resolve(st.extra);
    const el = u.$("#exList");
    if (!el) return;
    el.innerHTML = res.map(({ q }, j) => `<div class="row nowrap" style="gap:8px;margin-top:6px"><div class="grow">${NH.fmt(NH.plain(q.de).slice(0, 200))}</div><button class="btn sm ghost" data-xrm="${j}">✕</button></div>`).join("");
    u.$$("[data-xrm]", el).forEach((b) => (b.onclick = () => (st.extra.splice(+b.dataset.xrm, 1), persist(), step3())));
  }
  function aiFill(cells) {
    const counts = {};
    const cds = new Set();
    cells.forEach((c) => {
      const miss = c.need - (st.picks[c.k] || []).length;
      if (miss <= 0) return;
      const md = NH.T.by.scheme[st.mt.scheme].items.find((l) => l.id === c.lv).of[0];
      counts[`${c.p.dang}|${md}`] = (counts[`${c.p.dang}|${md}`] || 0) + miss;
      cds.add(c.r.cd);
    });
    L360.NHAI.panel(u.$("#pAiBox"), {
      title: "AI đề xuất câu cho ô còn thiếu",
      hint: "Câu AI tạo được lưu vào kho của tôi ở trạng thái “AI đề xuất”; đề có câu chưa duyệt sẽ ghi là bản nháp.",
      prompt: () => L360.NHAI.promptGen({ sh, cds: [...cds], counts, extra: "Câu hỏi dùng cho đề kiểm tra; mỗi câu gắn đúng mã chủ đề." }),
      onResult: async (data) => {
        const tls = {};
        (data.tl || []).map(L360.NHAI.normTl).filter(Boolean).forEach((t) => (tls[t.id] = t));
        let ok = 0;
        for (const raw of data.items || []) {
          const q = L360.NHAI.normQ(raw, { mon: st.info.mon, lop: st.info.lop, sh });
          delete q._flags;
          q.st = "ai";
          q.nguon = L360.NHAI.aiSource();
          if (q.tl && tls[q.tl]) q._tl = { [q.tl]: tls[q.tl] };
          try {
            await NH.saveQ(q, "mine");
            ok++;
          } catch (e) {
            console.warn(e);
          }
        }
        st.draft = true;
        await loadShard(true);
        st.picks = DE().autoPick(sh, st.mt, st.picks, { draft: true });
        persist();
        setTimeout(step3, 50);
        return `Đã lưu ${ok} câu AI đề xuất vào kho của tôi và chọn lại câu cho đề.`;
      }
    });
  }

  /* ---------- Bước 5: kiểm tra ---------- */
  async function buildAll() {
    const extra = (await NH.resolve(st.extra)).map(({ q, sh: s }) => ({ q, tl: q.tl ? Object.assign({ _key: s.mon + s.lop + q.tl }, s.tl[q.tl]) : null }));
    const base = DE().baseExam(sh, st.mt, st.picks, extra);
    const versions = DE().versions(sh, st.mt, st.picks, base, Object.assign({}, st.ver, { draft: st.draft }));
    return { base, versions };
  }
  async function step4() {
    body().innerHTML = `<div class="card"><p class="muted">Đang kiểm tra đề…</p></div>`;
    duCau();
    const { versions } = await buildAll();
    const checks = await DE().checkExam(null, versions, st.mt, st.info, { draft: st.draft });
    st.checks = checks;
    const nErr = checks.filter((x) => x.lv === "err").length, nWarn = checks.filter((x) => x.lv === "warn").length;
    body().innerHTML = `<div class="card"><h2>Kiểm tra chất lượng đề</h2>
      <div class="nh-issue ${nErr ? "err" : nWarn ? "warn" : "ok"}" style="font-size:14px;padding:8px 12px">${nErr ? `Còn ${nErr} lỗi cần sửa trước khi dùng đề.` : nWarn ? `Không có lỗi; còn ${nWarn} điểm cần lưu ý.` : "Đề đạt mọi tiêu chí kiểm tra tự động."} Kết quả này không thay thế thẩm định chuyên môn.</div>
      <div class="nh-issues">${checks.map((x) => `<div class="nh-issue ${x.lv === "info" ? "" : x.lv}">${x.lv === "ok" ? "✓ " : x.lv === "err" ? "✕ " : x.lv === "warn" ? "! " : ""}${u.esc(x.msg)}</div>`).join("")}</div>
      <div class="row" style="gap:6px;margin-top:8px"><button class="btn" id="cAi">${ic("spark")} AI rà soát đáp án, hướng dẫn chấm</button></div><div id="cAiBox" style="margin-top:8px"></div>
      <h3 style="margin:16px 0 6px">Xem trước đề (mã ${versions[0].code})</h3><div class="nh-paper" id="cPrev"></div>
    </div>${nav(3, 5)}`;
    u.$("#cPrev").innerHTML = paperHtml(versions[0], false);
    u.$("#cAi").onclick = () => {
      const items = versions[0].parts.flatMap((p) => p.items.map((it) => it.q));
      L360.NHAI.panel(u.$("#cAiBox"), {
        title: "AI rà soát chuyên môn",
        hint: "AI chỉ hỗ trợ phát hiện lỗi – không tự khẳng định đề đạt chất lượng.",
        prompt: () => L360.NHAI.promptCheck({ items }),
        onResult: async (data) => {
          const bad = (data.items || []).filter((r) => r.dung === false || r.vanDe);
          u.$("#cAiBox").insertAdjacentHTML("beforeend", `<div class="nh-issues">${bad.length ? bad.map((r) => `<div class="nh-issue warn">AI lưu ý câu ${u.esc(r.id)}: ${u.esc(r.vanDe || "có thể sai")}${r.goiY ? " – gợi ý: " + u.esc(r.goiY) : ""}</div>`).join("") : `<div class="nh-issue ok">AI không thấy vấn đề (vẫn cần người duyệt kiểm tra).</div>`}</div>`);
          return `AI nêu ${bad.length} câu cần xem lại.`;
        }
      });
    };
    bindNav();
  }
  // Bản xem trước dạng giấy.
  function paperHtml(v, ans) {
    const i = st.info;
    let n = 0;
    const tlDone = new Set();
    return `<div style="display:grid;grid-template-columns:42% 58%;text-align:center;gap:8px;font-size:14px"><div>${u.esc(i.so || "")}<br><b>${u.esc(i.truong || "")}</b></div><div><b>${u.esc(NH.name("loaiDe", i.loai).toUpperCase())}${i.hk ? " – HỌC KÌ " + (i.hk === 2 ? "II" : "I") : ""}</b><br>NĂM HỌC ${u.esc(i.nam)}<br>Môn: ${u.esc(NH.subjName(i.mon, i.lop))} – Lớp ${i.lop}<br><i>Thời gian làm bài: ${i.tg} phút</i></div></div>
      <p style="margin:10px 0">Họ, tên học sinh: …………………………… Lớp: …… <b style="float:right;border:1px solid #000;padding:0 8px">Mã đề ${u.esc(v.code)}</b></p>
      ${v.parts.filter((p) => p.items.length).map((p) => `<p><b>${u.esc(p.ten)} (${X().fmtPts(p.items.reduce((a, it) => a + Number(it.q.diem || 0), 0))} điểm)</b></p>${p.items.map((it) => {
        n++;
        const showTl = it.tl && !tlDone.has(it.tl._key);
        if (showTl) tlDone.add(it.tl._key);
        const q = Object.assign({}, it.q);
        if (it.perm && q.pa && (q.dang === "mcq" || q.dang === "multi")) {
          q.pa = it.perm.map((k) => it.q.pa[k]);
          const L = "ABCDEFGH";
          q.da = q.dang === "mcq" ? L[it.perm.indexOf(L.indexOf(it.q.da))] : (it.q.da || []).map((l) => L[it.perm.indexOf(L.indexOf(l))]);
        }
        return `<div style="margin-bottom:10px">${NH.qHtml(q, { ans, sol: ans, num: n, tl: showTl ? it.tl : null })}</div>`;
      }).join("")}`).join("")}<p style="text-align:center"><b>------------- HẾT -------------</b></p>`;
  }

  /* ---------- Bước 6: mã đề, xuất, lưu ---------- */
  async function step5() {
    duCau();
    const { versions } = await buildAll();
    const rep = DE().equivReport(versions, st.mt.scheme);
    const lvs = DE().levels(st.mt.scheme);
    const scopes = NH.writableScopes();
    const v = st.ver, xo = st.xo;
    body().innerHTML = `<div class="card"><h2>Mã đề</h2>
      <div class="nh-form"><label>Số mã đề<input id="vN" type="number" min="1" max="24" value="${v.n}"></label><label>Mã bắt đầu<input id="vS" type="number" min="1" value="${v.start}"></label>
        <label class="w2">Cách tạo<select id="vM"><option value="shuffle" ${v.mode === "shuffle" ? "selected" : ""}>Đảo thứ tự câu và phương án (cùng bộ câu)</option><option value="equiv" ${v.mode === "equiv" ? "selected" : ""}>Đề tương đương: thay câu khác cùng ô ma trận khi ngân hàng đủ</option></select></label>
        <label class="row nowrap small w2" style="flex-direction:row;gap:6px"><input type="checkbox" id="vQ" ${v.shuffleQ ? "checked" : ""}> Đảo thứ tự câu trong từng phần (câu cùng tư liệu giữ liền nhau)</label>
        <label class="row nowrap small w2" style="flex-direction:row;gap:6px"><input type="checkbox" id="vO" ${v.shuffleOpt ? "checked" : ""}> Đảo phương án A–D (trừ câu có phương án “Cả A và B…”)</label></div>
      <div class="nh-mx" style="margin-top:10px"><table><tr><th>Mã đề</th><th>Số câu</th><th>Tổng điểm</th>${lvs.map((l) => `<th>${u.esc(l.name)}</th>`).join("")}<th>Độ khó TB</th><th>Trùng câu với mã ${u.esc(rep[0].code)}</th><th>Câu dùng lại</th></tr>${rep.map((r) => `<tr><td><b>${u.esc(r.code)}</b></td><td>${r.n}</td><td>${X().fmtPts(r.pts)}</td>${lvs.map((l) => `<td>${r.byLv[l.id] || 0}</td>`).join("")}<td>${r.dk}</td><td>${r.overlap}%</td><td>${r.reused || ""}</td></tr>`).join("")}</table></div>
      ${v.mode === "equiv" && rep.some((r) => r.reused) ? `<p class="small" style="color:var(--c-warn)">Ngân hàng chưa đủ câu tương đương cho mọi ô – các mã đề dùng lại một số câu (đã đảo thứ tự). Thêm câu vào ngân hàng để các mã đề khác nhau hơn.</p>` : ""}
    </div>
    <div class="card" style="margin-top:14px"><h2>Xuất tệp</h2>
      <div class="nh-form"><label>Định dạng<select id="xF"><option value="docx">Word (.docx)</option><option value="pdf">PDF</option></select></label><label>Phông chữ<select id="xFont">${["Times New Roman", "Arial", "Calibri"].map((f) => `<option ${f === xo.font ? "selected" : ""}>${f}</option>`).join("")}</select></label><label>Cỡ chữ<select id="xSize">${[11, 12, 13, 14].map((s) => `<option ${s === xo.size ? "selected" : ""}>${s}</option>`).join("")}</select></label><label>Đánh số<select id="xNum"><option value="Câu" ${xo.numStyle === "Câu" ? "selected" : ""}>Câu 1.</option><option value="số" ${xo.numStyle === "số" ? "selected" : ""}>1.</option></select></label>
        <label>Lề trái (cm)<input id="xML" type="number" step="0.25" value="${(xo.margin && xo.margin.left) || 2}"></label><label>Lề phải (cm)<input id="xMR" type="number" step="0.25" value="${(xo.margin && xo.margin.right) || 1.5}"></label><label>Lề trên/dưới (cm)<input id="xMT" type="number" step="0.25" value="${(xo.margin && xo.margin.top) || 2}"></label><label>Khổ giấy<select id="xOr"><option value="0">A4 dọc</option><option value="1" ${xo.landscape ? "selected" : ""}>A4 ngang</option></select></label></div>
      <div class="row" style="gap:14px;flex-wrap:wrap;margin-top:8px">${[["fHs", "Đề cho học sinh (mỗi mã một tệp)", true], ["fGv", "Đề cho giáo viên (có đáp án, lời giải)", false], ["fKey", "Đáp án và hướng dẫn chấm (mọi mã)", true], ["fMt", "Ma trận", true], ["fSpec", "Bản đặc tả", true]].map(([id, t, on]) => `<label class="row nowrap small" style="gap:6px"><input type="checkbox" id="${id}" ${on ? "checked" : ""}> ${t}</label>`).join("")}</div>
      <div class="row" style="gap:6px;margin-top:10px"><button class="btn primary" id="xGo">${ic("download")} Tải bộ đề (.zip)</button><span class="small" id="xMsg"></span></div>
    </div>
    <div class="card" style="margin-top:14px"><h2>Lưu vào Kho đề</h2>
      <div class="nh-form"><label class="w2">Kho<select id="kSc">${scopes.map((s) => `<option value="${s.id}">${u.esc(s.name)}</option>`).join("")}</select></label><label class="w2">Trạng thái<select id="kSt"><option value="nhap">Bản nháp</option><option value="cho">Gửi tổ chuyên môn duyệt</option>${me.isQtdl || me.isLeader ? `<option value="duyet">Đã duyệt</option>` : ""}</select></label></div>
      ${st.checks && st.checks.some((x) => x.lv === "err") ? `<p class="small" style="color:var(--bad)">Đề còn lỗi ở bước Kiểm tra chất lượng – chỉ lưu được dạng bản nháp.</p>` : ""}
      <div class="row" style="gap:6px;margin-top:8px"><button class="btn primary" id="kGo">${ic("save")} Lưu đề</button>${st.savedId ? `<a class="btn" href="khode.html${dt(1)}">Mở Kho đề</a>` : ""}</div></div>
    <div class="card" style="margin-top:14px"><div class="row" style="justify-content:space-between"><h2 style="margin:0">Xem trước</h2><span class="row" style="gap:6px"><select id="pvV">${versions.map((x, i) => `<option value="${i}">Mã ${u.esc(x.code)}</option>`).join("")}</select><label class="row nowrap small" style="gap:6px"><input type="checkbox" id="pvA"> Hiện đáp án</label></span></div><div class="nh-paper" id="pv" style="margin-top:10px"></div></div>
    ${nav(4, null)}`;
    const $ = (s) => u.$(s);
    const readV = () => Object.assign(v, { n: Math.min(24, Math.max(1, Number($("#vN").value) || 1)), start: Number($("#vS").value) || 101, mode: $("#vM").value, shuffleQ: $("#vQ").checked, shuffleOpt: $("#vO").checked });
    ["#vN", "#vS", "#vM", "#vQ", "#vO"].forEach((s) => ($(s).onchange = () => (readV(), persist(), step5())));
    const readX = () => Object.assign(xo, { font: $("#xFont").value, size: Number($("#xSize").value), numStyle: $("#xNum").value, landscape: $("#xOr").value === "1", margin: { left: Number($("#xML").value) || 2, right: Number($("#xMR").value) || 1.5, top: Number($("#xMT").value) || 2, bottom: Number($("#xMT").value) || 2 }, school: st.info.truong, so: st.info.so });
    ["#xFont", "#xSize", "#xNum", "#xOr", "#xML", "#xMR", "#xMT"].forEach((s) => ($(s).onchange = () => (readX(), persist())));
    const pv = () => ($("#pv").innerHTML = paperHtml(versions[Number($("#pvV").value)], $("#pvA").checked));
    $("#pvV").onchange = pv;
    $("#pvA").onchange = pv;
    pv();
    $("#xGo").onclick = async () => {
      if (!soCau(versions)) return u.toast("Đề chưa có câu hỏi nào. Thầy cô xem lại bước Ma trận và Chọn câu hỏi rồi tải.", "bad", 5000);
      readX();
      const d = demDu(st.mt, st.picks);
      if (d.co < d.can && !(await u.confirm(`Đề mới có **${d.co} trên ${d.can} câu** theo ma trận. Vẫn tải bộ đề?`, "Vẫn tải"))) return;
      const btn = $("#xGo"), msg = $("#xMsg");
      btn.disabled = true;
      try {
        await u.loadScript("js/vendor/jszip.min.js");
        const zip = new window.JSZip();
        const ex = examMeta();
        const pdf = $("#xF").value === "pdf";
        const add = async (name, blobP) => {
          let b = await blobP;
          if (pdf) {
            msg.textContent = `Đang chuyển PDF: ${name}…`;
            b = await X().toPdf(b, name);
          }
          zip.file(`${name}.${pdf ? "pdf" : "docx"}`, b);
        };
        for (const ver of versions) {
          msg.textContent = `Đang tạo mã ${ver.code}…`;
          if ($("#fHs").checked) await add(`De_${u.slug(NH.subjShort(ex.mon))}_${ex.lop}_Ma${ver.code}`, X().examDocx(ex, ver, xo));
          if ($("#fGv").checked) await add(`De_GV_${u.slug(NH.subjShort(ex.mon))}_${ex.lop}_Ma${ver.code}`, X().examDocx(ex, ver, Object.assign({}, xo, { teacher: true })));
        }
        if ($("#fKey").checked) await add(`Dap_an_HDC_${u.slug(NH.subjShort(ex.mon))}_${ex.lop}`, X().keyDocx(ex, versions, xo));
        if ($("#fMt").checked) await add(`Ma_tran_${u.slug(NH.subjShort(ex.mon))}_${ex.lop}`, X().matrixDocx(st.mt, xo));
        if ($("#fSpec").checked) await add(`Ban_dac_ta_${u.slug(NH.subjShort(ex.mon))}_${ex.lop}`, X().specDocx(st.mt, xo));
        msg.textContent = "Đang nén…";
        u.downloadBlob(`Bo_de_${u.slug(ex.ten || "de")}.zip`, await zip.generateAsync({ type: "blob" }));
        msg.textContent = `Đã tạo ${Object.keys(zip.files).length} tệp.`;
        NH.log("de.export", ex.ten, `${versions.length} mã đề · ${pdf ? "PDF" : "Word"}`);
      } catch (e) {
        console.warn(e);
        msg.textContent = "Chưa tạo được: " + (e.message || e);
        msg.style.color = "var(--bad)";
      }
      btn.disabled = false;
    };
    $("#kGo").onclick = async () => {
      if (!soCau(versions)) return u.toast("Đề chưa có câu hỏi nào. Thầy cô xem lại bước Ma trận và Chọn câu hỏi rồi lưu.", "bad", 5000);
      const hasErr = st.checks && st.checks.some((x) => x.lv === "err");
      let stt = $("#kSt").value;
      if (hasErr && stt !== "nhap") {
        stt = "nhap";
        u.toast("Đề còn lỗi kiểm tra – đã lưu dạng bản nháp.", "warn", 4000);
      }
      try {
        const ex = examMeta();
        const qs = {}, tls = {};
        versions.forEach((ver) => ver.parts.forEach((p) => p.items.forEach((it) => {
          qs[it.q.id] = Object.fromEntries(Object.entries(it.q).filter(([k]) => k[0] !== "_" || k === "_st"));
          if (it.tl) tls[it.tl._key] = Object.fromEntries(Object.entries(it.tl).filter(([k]) => k[0] !== "_" || k === "_key"));
        })));
        const doc = Object.assign({}, ex, {
          id: st.savedId && st.savedScope === $("#kSc").value ? st.savedId : "",
          _scope: st.savedScope,
          st: stt,
          src: "bank",
          draft: versions[0].parts.some((p) => p.items.some((it) => it.q._st !== "duyet")),
          mt: JSON.parse(JSON.stringify(Object.assign({}, st.mt, { _scope: undefined }))),
          picks: st.picks,
          qs,
          tls,
          versions: versions.map((ver) => ({ code: ver.code, parts: ver.parts.map((p) => ({ ten: p.ten, dang: p.dang, items: p.items.map((it) => ({ id: it.q.id, perm: it.perm || null, tl: it.tl ? it.tl._key : null, cell: it.cell || null })) })) })),
          nguon: { loai: "gv", ten: `Đề do ${me.name} tạo bằng Lesson 360° (ghép từ ngân hàng câu hỏi)`, tacGia: me.name, luc: u.isoDay(Date.now()), phep: "noi-bo", pham: ["day-hoc", "tai-xuong", "phan-phoi"], xm: "da" },
          checks: (st.checks || []).filter((x) => x.lv !== "ok").map((x) => x.msg).slice(0, 20)
        });
        const saved = await NH.saveDoc("de", doc, $("#kSc").value);
        st.savedId = saved.id;
        st.savedScope = $("#kSc").value;
        persist();
        u.toast("Đã lưu đề vào " + NH.scopeName(st.savedScope) + ".", "ok");
        step5();
      } catch (e) {
        u.toast(e.message, "bad", 6000);
      }
    };
    bindNav();
  }
  const examMeta = () => Object.assign({}, st.info, { ten: st.info.ten || st.mt.ten, soTrang: null });
  const dt = (first) => (/che-do=dien-tap/.test(location.search) ? (first ? "?" : "&") + "che-do=dien-tap" : "");

  init().catch((e) => {
    console.error(e);
    app.innerHTML = `<main class="wrap"><div class="card"><h2>Chưa mở được trang Tạo đề</h2><p>${u.esc(e.message || e)}</p></div></main>`;
  });
})();
