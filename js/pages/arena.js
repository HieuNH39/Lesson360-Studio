/* 360° Arena – trang giáo viên: bộ câu hỏi (soạn tay, nhập Word/PDF/Excel, rà soát), tạo phiên, bảng điều khiển, báo cáo. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const S = L360.store;
  const A = L360.Arena;
  const ic = L360.icon;
  const app = u.$("#app");
  let me = null, uid = "", off = [], tick = 0;
  const root = () => u.$("#ar");
  const setP = (x) => `arena/sets/${uid}/${x}`;
  const esc = u.esc;
  const go = (h) => (location.hash === h ? route() : (location.hash = h));
  const n1 = (x) => String(x).replace(".", ",");
  const dur = (ms) => (ms < 60000 ? Math.round(ms / 1000) + " giây" : `${Math.floor(ms / 60000)} phút ${Math.round((ms % 60000) / 1000)} giây`);
  const hm = (t) => (t ? new Date(t).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", second: "2-digit" }) : "");
  const listen = (p, cb) => off.push(S.on(p, cb));
  const fail = (e, m = "Chưa lưu được. Thầy cô kiểm tra mạng rồi thử lại.") => {
    console.warn(e);
    const denied = /permission|denied/i.test(String((e && (e.code || e.message)) || ""));
    u.toast(denied ? "Máy chủ chưa cho phép ghi dữ liệu Arena: quản trị viên cần xuất bản luật bảo mật mới trong Firebase." : (e && !e.code && e.message) || m, "bad", 7000);
  };

  function shell() {
    app.innerHTML = L360.shell.topbar(`${L360.shell.modeBadge()}${L360.shell.userMenu(me)}`, { sub: "360° Arena", nav: "arena" }) + `<main class="wrap ar" id="ar"></main>` + L360.shell.footer();
    L360.shell.bindUserMenu(me);
  }
  async function route() {
    off.forEach((f) => f());
    off = [];
    clearInterval(tick);
    await saveNow();
    const [, v, id] = (location.hash || "#/").split("/");
    window.scrollTo(0, 0);
    if (v === "soan" && id) return editor(id);
    if (v === "phien" && id) return control(id);
    if (v === "baocao" && id) return report(id);
    home();
  }

  /* ================= DANH SÁCH ================= */
  let tab = "bo";
  function home() {
    root().innerHTML = `<section class="ar-hero"><div><h1>360° Arena</h1><p>Biến bộ câu hỏi thành trò chơi hoặc bài thi: học sinh vào bằng mã, thầy cô xem kết quả ngay.</p></div>
      <div class="ar-hero-b"><button class="btn primary lg" id="imp">${ic("upload")} Nhập từ Word, PDF, Excel</button><button class="btn lg" id="new">${ic("edit")} Soạn thủ công</button></div></section>
      <div class="tabs" role="tablist"><button data-t="bo" class="${tab === "bo" ? "on" : ""}">Bộ câu hỏi</button><button data-t="ph" class="${tab === "ph" ? "on" : ""}">Phiên đã tạo</button></div><div id="ls"><p class="muted">Đang tải…</p></div>`;
    u.$$("[data-t]").forEach((b) => (b.onclick = () => ((tab = b.dataset.t), home())));
    u.$("#imp").onclick = importDlg;
    u.$("#new").onclick = () => newSet({ title: "Bộ câu hỏi mới" }, [A.blank()]);
    tab === "bo" ? sets() : sessions();
  }
  async function newSet(info, qs) {
    const id = u.uid(10);
    try {
      await S.update(`arena/sets/${uid}`, { [`l/${id}`]: Object.assign({ title: "Bộ câu hỏi", n: qs.length, at: S.TS }, info), [`q/${id}`]: pack(qs) });
      go(`#/soan/${id}`);
    } catch (e) {
      fail(e);
    }
  }
  const pack = (qs) =>
    JSON.parse(JSON.stringify(qs.map((q) => {
      const o = Object.assign({}, q);
      delete o.warn;
      delete o.src;
      delete o.dup;
      delete o.imgs;
      return o;
    })));
  async function sets() {
    const v = await S.get(setP("l")).catch((e) => (fail(e, "Chưa tải được danh sách."), null));
    const ls = u.entries(v).sort((a, b) => (b[1].at || 0) - (a[1].at || 0));
    const el = u.$("#ls");
    if (!el || tab !== "bo") return;
    el.innerHTML = ls.length
      ? `<div class="ar-sets">${ls.map(([id, s]) => `<article class="card"><h3>${esc(s.title)}</h3><p class="small muted">${s.n || 0} câu${s.mon ? " · " + esc(s.mon) : ""}${s.lop ? " · lớp " + esc(s.lop) : ""} · ${u.fmtDate(s.at)}</p><div class="row"><button class="btn primary" data-play="${id}">${ic("play")} Tổ chức chơi</button><a class="btn" href="#/soan/${id}">${ic("edit")} Sửa</a><button class="btn ghost" data-dup="${id}" title="Nhân bản">⧉</button><button class="btn ghost" data-rm="${id}" title="Xoá">✕</button></div></article>`).join("")}</div>`
      : `<div class="card ar-empty"><h2>Chưa có bộ câu hỏi nào</h2><p>Tải tệp Word có tô đỏ đáp án đúng, hệ thống tự tách câu và nhận đáp án. Thầy cô rà lại rồi cho học sinh chơi.</p></div>`;
    const info = (id) => Object.assign({ id }, v[id]);
    u.$$("[data-play]", el).forEach((b) => (b.onclick = async () => createDlg(info(b.dataset.play), u.vals(await S.get(setP(`q/${b.dataset.play}`))).map(A.norm))));
    u.$$("[data-dup]", el).forEach((b) => (b.onclick = async () => newSet({ title: v[b.dataset.dup].title + " (bản sao)", mon: v[b.dataset.dup].mon || "", lop: v[b.dataset.dup].lop || "" }, u.vals(await S.get(setP(`q/${b.dataset.dup}`))).map(A.norm))));
    u.$$("[data-rm]", el).forEach((b) => (b.onclick = async () => {
      if (!(await u.confirm(`Xoá bộ câu hỏi **${v[b.dataset.rm].title}**? Các phiên đã tạo và báo cáo vẫn còn.`, "Xoá"))) return;
      await S.update(`arena/sets/${uid}`, { [`l/${b.dataset.rm}`]: null, [`q/${b.dataset.rm}`]: null }).catch(fail);
      sets();
    }));
  }
  async function sessions() {
    const v = await S.get(`arena/idx/${uid}`).catch((e) => (fail(e, "Chưa tải được danh sách."), null));
    const ls = u.entries(v).sort((a, b) => (b[1].at || 0) - (a[1].at || 0));
    const el = u.$("#ls");
    if (!el || tab !== "ph") return;
    el.innerHTML = ls.length
      ? `<div class="card ar-tbw"><table class="ar-tb"><thead><tr><th>Phiên</th><th>Chế độ</th><th>Lớp</th><th>Tạo lúc</th><th>Hạn</th><th></th></tr></thead><tbody>${ls.map(([c, s]) => `<tr><td><b>${esc(s.title)}</b><br><span class="ar-num small">${c}</span> · ${s.n} câu</td><td>${A.MODES[s.mode].icon} ${A.MODES[s.mode].ten}<br><span class="small muted">${s.kind === "home" ? "Về nhà" : "Trực tiếp"}</span></td><td>${esc(s.cls || "–")}</td><td>${u.fmtDateTime(s.at)}</td><td>${s.end ? u.fmtDateTime(s.end) : "–"}</td><td class="row nowrap"><a class="btn sm" href="#/phien/${c}">Điều khiển</a><a class="btn sm primary" href="#/baocao/${c}">Báo cáo</a><button class="btn sm ghost" data-del="${c}" title="Xoá phiên">✕</button></td></tr>`).join("")}</tbody></table></div>`
      : `<div class="card ar-empty"><h2>Chưa có phiên nào</h2><p>Mở một bộ câu hỏi và bấm “Tổ chức chơi”.</p></div>`;
    u.$$("[data-del]", el).forEach((b) => (b.onclick = async () => {
      if (!(await u.confirm("Xoá phiên này cùng **toàn bộ bài làm và báo cáo**? Không khôi phục được.", "Xoá phiên"))) return;
      try {
        await S.remove(A.p(b.dataset.del));
        await S.remove(`arena/idx/${uid}/${b.dataset.del}`);
      } catch (e) {
        fail(e);
      }
      sessions();
    }));
  }

  /* ================= NHẬP TỆP ================= */
  function importDlg() {
    const m = u.modal(`<h2>Nhập câu hỏi từ tệp</h2><label class="ar-drop" id="dz"><input type="file" id="fi" accept=".docx,.doc,.pdf,.xlsx,.xls,.csv" hidden>${ic("upload")}<b>Chọn hoặc kéo thả tệp</b><span class="small muted">Word (.docx), PDF có lớp chữ, hoặc Excel theo mẫu</span></label><p id="ip" class="small" role="status"></p>
      <ul class="small muted ar-tips"><li>Tô <b class="ar-red">đỏ</b> đáp án đúng: chữ cái, nội dung, hoặc cả hai đều được.</li><li>Câu Đúng/Sai: ghi chữ ĐÚNG hoặc SAI màu đỏ sau mỗi ý, hoặc tô đỏ các ý đúng.</li><li>Tệp được đọc ngay trên máy của thầy cô.</li></ul>
      <div class="row"><button class="btn sm" id="tw">${ic("download")} Word mẫu</button><button class="btn sm" id="tx">${ic("download")} Excel mẫu</button></div>`);
    const p = u.$("#ip", m.el), dz = u.$("#dz", m.el);
    const run = async (f) => {
      if (!f) return;
      p.className = "small";
      p.textContent = "Đang đọc tệp…";
      try {
        const qs = (await L360.ArenaImport.read(f, (t) => (p.textContent = t))).map(A.norm);
        m.close();
        for (const q of qs) if (/^data:/.test(q.img) && q.img.length > 150000) q.img = await A.shrink(q.img).catch(() => q.img);
        reviewImport(f.name, qs);
      } catch (e) {
        console.warn(e);
        p.className = "small ar-bad";
        p.textContent = e.message || "Không đọc được tệp này.";
      }
    };
    u.$("#fi", m.el).onchange = (e) => run(e.target.files[0]);
    dz.ondragover = (e) => (e.preventDefault(), dz.classList.add("over"));
    dz.ondragleave = () => dz.classList.remove("over");
    dz.ondrop = (e) => (e.preventDefault(), dz.classList.remove("over"), run(e.dataTransfer.files[0]));
    u.$("#tw", m.el).onclick = () => wordTpl().catch(fail);
    u.$("#tx", m.el).onclick = () => xlsTpl().catch(fail);
  }
  async function wordTpl() {
    if (!window.docx) await u.loadScript("js/vendor/docx.umd.js");
    const D = window.docx;
    const R = (t, red, o = {}) => new D.TextRun(Object.assign({ text: t, font: "Times New Roman", size: 26, color: red ? "C00000" : undefined }, o));
    const P = (...r) => new D.Paragraph({ children: r, spacing: { after: 80 } });
    const doc = new D.Document({ sections: [{ children: [
      P(R("TỆP MẪU NHẬP CÂU HỎI – 360° ARENA", 0, { bold: true })), P(R("Tô đỏ đáp án đúng. Xoá các câu ví dụ và thay bằng câu của thầy cô.", 0, { italics: true })),
      P(R("PHẦN I. TRẮC NGHIỆM", 0, { bold: true })), P(R("Bài 1. Ví dụ tên bài", 0, { bold: true })),
      P(R("Câu 1. ", 0, { bold: true }), R("Quốc gia nào sau đây "), R("không", 0, { bold: true }), R(" thuộc Đông Nam Á? [NB]")), P(R("A. Lào.\t"), R("B. Ấn Độ.", 1), R("\tC. Thái Lan.\tD. Việt Nam.")),
      P(R("Câu 2. ", 0, { bold: true }), R("Những thành phố nào sau đây là thủ đô? (nhiều đáp án) [TH]")), P(R("A. Hà Nội.", 1)), P(R("B. Đà Nẵng.")), P(R("C. Băng Cốc.", 1)), P(R("D. Huế.")),
      P(R("PHẦN II. TRẮC NGHIỆM ĐÚNG – SAI", 0, { bold: true })),
      P(R("Câu 1. ", 0, { bold: true }), R("Cho đoạn tư liệu sau đây:")), P(R("“Đoạn tư liệu dẫn đặt ở đây, có thể trong khung.” (Nguồn: …)", 0, { italics: true })),
      P(R("a) Nhận định thứ nhất."), R(" → ĐÚNG", 1)), P(R("b) Nhận định thứ hai."), R(" → SAI", 1)), P(R("c) Nhận định thứ ba."), R(" → SAI", 1)), P(R("d) Nhận định thứ tư."), R(" → ĐÚNG", 1)),
      P(R("PHẦN III. TỰ LUẬN", 0, { bold: true })), P(R("Câu 1. ", 0, { bold: true }), R("Trình bày ý nghĩa của sự kiện.")), P(R("Hướng dẫn chấm: nêu đủ hai ý, mỗi ý 0,5 điểm.", 1))
    ] }] });
    u.downloadBlob("Mau_nhap_cau_hoi_Arena.docx", await D.Packer.toBlob(doc));
  }
  async function xlsTpl() {
    if (!window.XLSX) await u.loadScript("js/vendor/xlsx.full.min.js");
    const X = window.XLSX;
    const ws = X.utils.aoa_to_sheet([["Câu hỏi", "Dạng", "Phương án 1", "Phương án 2", "Phương án 3", "Phương án 4", "Phương án 5", "Đáp án", "Thời gian (giây)", "Mức độ", "Giải thích"], ["Thủ đô của Việt Nam là", "1 đáp án", "Huế", "Hà Nội", "Đà Nẵng", "Cần Thơ", "", "B", 20, "Biết", "Hà Nội là thủ đô."], ["Những nước nào giáp Việt Nam?", "Nhiều đáp án", "Lào", "Thái Lan", "Cam-pu-chia", "Mi-an-ma", "", "A, C", 30, "Hiểu", ""], ["Xét các nhận định sau:", "Đúng/Sai", "Nhận định a", "Nhận định b", "Nhận định c", "Nhận định d", "", "Đ, S, S, Đ", 90, "Vận dụng", ""], ["Nêu ý nghĩa của sự kiện.", "Tự luận", "", "", "", "", "", "Hướng dẫn chấm ghi ở đây", 300, "Vận dụng", ""]]);
    ws["!cols"] = [44, 14, 22, 22, 22, 22, 14, 14, 16, 12, 34].map((w) => ({ wch: w }));
    const wb = X.utils.book_new();
    X.utils.book_append_sheet(wb, ws, "Câu hỏi");
    X.writeFile(wb, "Mau_nhap_cau_hoi_Arena.xlsx");
  }

  /* ================= SOẠN / RÀ SOÁT ================= */
  let E = null; // { id, info, qs, open:Set, f:{loai,warn,tag,find}, review }
  let saveT = 0, dirty = false;
  async function saveNow() {
    clearTimeout(saveT);
    if (!dirty || !E || E.review) return;
    dirty = false;
    const s = u.$("#svd");
    try {
      await S.update(`arena/sets/${uid}`, { [`l/${E.id}`]: Object.assign({}, E.info, { n: E.qs.length, at: S.TS }), [`q/${E.id}`]: pack(E.qs) });
      if (s) s.textContent = "Đã lưu";
    } catch (e) {
      dirty = true;
      if (s) s.textContent = "Chưa lưu được";
      fail(e);
    }
  }
  const changed = () => {
    if (E.review) return stats();
    dirty = true;
    const s = u.$("#svd");
    if (s) s.textContent = "Đang lưu…";
    clearTimeout(saveT);
    saveT = setTimeout(saveNow, 1200);
    stats();
  };
  window.addEventListener("beforeunload", (e) => {
    if (dirty || (E && E.review)) (saveNow(), e.preventDefault());
  });
  async function editor(id) {
    root().innerHTML = `<p class="muted">Đang tải bộ câu hỏi…</p>`;
    const [info, qs] = await Promise.all([S.get(setP(`l/${id}`)), S.get(setP(`q/${id}`))]).catch((e) => (fail(e, "Chưa tải được bộ câu hỏi."), [null, null]));
    if (!info) return (root().innerHTML = `<div class="card ar-empty"><h2>Không tìm thấy bộ câu hỏi</h2><a class="btn" href="#/">Về danh sách</a></div>`);
    E = { id, info, qs: u.vals(qs).map(A.norm), open: new Set(), f: {}, review: false };
    if (E.qs.length === 1 && !A.plain(E.qs[0].q)) E.open.add(E.qs[0].id);
    drawEd();
  }
  function reviewImport(name, qs) {
    E = { id: null, info: { title: name.replace(/\.[^.]+$/, "").replace(/_/g, " "), mon: "", lop: "" }, qs, open: new Set(), f: {}, review: true };
    qs.forEach((q) => (q.warn0 = q.warn.slice()));
    drawEd();
  }
  const warnOf = (q) => {
    const p = A.problem(q);
    const w = (q.warn || []).filter((x) => x !== "khong-do" || p);
    return p && !w.includes("khong-do") ? w.concat("loi") : w;
  };
  const wText = (q, w) => (w === "loi" ? A.problem(q) : L360.ArenaImport.WARN[w] + (w === "trung" && q.dup ? ` (câu thứ ${q.dup})` : ""));
  const vis = () => E.qs.filter((q) => (!E.f.type || q.type === E.f.type) && (!E.f.warn || warnOf(q).length) && (!E.f.tag || q.tag === E.f.tag) && (!E.f.find || u.fold(A.plain(q.q + " " + q.mat + " " + q.opts.join(" "))).includes(u.fold(E.f.find))));
  function drawEd() {
    const tags = [...new Set(E.qs.map((q) => q.tag).filter(Boolean))];
    root().innerHTML = `<div class="ar-edh"><a class="btn ghost" href="#/" id="bk">‹ ${E.review ? "Bỏ, quay lại" : "Danh sách"}</a><input class="ar-title" id="ti" value="${esc(E.info.title)}" aria-label="Tên bộ câu hỏi" placeholder="Tên bộ câu hỏi"><input id="mon" value="${esc(E.info.mon || "")}" placeholder="Môn" aria-label="Môn" list="monL"><datalist id="monL">${L360.Curr.subjects.map((s) => `<option value="${esc(s.name)}">`).join("")}</datalist><input id="lop" value="${esc(E.info.lop || "")}" placeholder="Khối" aria-label="Khối" class="w60">${E.review ? `<button class="btn primary" id="sv">${ic("save")} Lưu bộ câu hỏi</button>` : `<span class="small muted" id="svd">Đã lưu</span><button class="btn primary" id="pl">${ic("play")} Tổ chức chơi</button>`}</div>
      ${E.review ? `<div class="ar-steps"><span class="on">1. Nhập tệp</span><span class="on">2. Rà soát</span><span>3. Tổ chức chơi</span></div>` : ""}<div class="card ar-stat" id="st"></div>
      <div class="ar-filter"><input id="find" placeholder="Tìm trong câu hỏi…" value="${esc(E.f.find || "")}" aria-label="Tìm câu hỏi">${tags.length > 1 ? `<select id="ftag" aria-label="Lọc theo phần, bài"><option value="">Tất cả phần, bài</option>${tags.map((t) => `<option ${E.f.tag === t ? "selected" : ""}>${esc(t)}</option>`).join("")}</select>` : ""}</div>
      <div id="qs"></div><div class="row ar-add"><button class="btn" data-add="mcq">+ Trắc nghiệm</button><button class="btn" data-add="multi">+ Nhiều đáp án</button><button class="btn" data-add="tf">+ Đúng/Sai 4 ý</button><button class="btn" data-add="essay">+ Tự luận</button></div>`;
    const bi = (id, k) => (u.$(id).oninput = (e) => ((E.info[k] = e.target.value), changed()));
    bi("#ti", "title");
    bi("#mon", "mon");
    bi("#lop", "lop");
    u.$("#bk").onclick = async (e) => {
      if (!E.review) return;
      e.preventDefault();
      if (!(await u.confirm("Bỏ kết quả nhận diện này? Các câu chưa được lưu.", "Bỏ"))) return;
      E = null;
      home();
    };
    if (u.$("#sv"))
      u.$("#sv").onclick = async () => {
        const bad = E.qs.filter(A.problem).length;
        if (bad && !(await u.confirm(`Còn **${bad} câu** chưa đủ đáp án hoặc nội dung. Vẫn lưu để sửa sau? Các câu này sẽ không được đưa vào phiên chơi.`, "Lưu"))) return;
        const { info, qs } = E;
        E.review = false;
        E = null;
        newSet(info, qs);
      };
    if (u.$("#pl")) u.$("#pl").onclick = async () => (await saveNow(), createDlg(Object.assign({ id: E.id }, E.info), E.qs));
    u.$("#find").oninput = u.debounce((e) => ((E.f.find = e.target.value), drawQs()), 250);
    if (u.$("#ftag")) u.$("#ftag").onchange = (e) => ((E.f.tag = e.target.value), drawQs());
    u.$$("[data-add]").forEach((b) => (b.onclick = () => {
      const q = A.blank(b.dataset.add);
      q.tag = E.f.tag || (E.qs.length ? E.qs[E.qs.length - 1].tag : "");
      E.qs.push(q);
      E.f = { tag: E.f.tag };
      E.open.add(q.id);
      changed();
      drawQs();
      const c = u.$(`[data-q="${q.id}"]`);
      c && c.scrollIntoView({ block: "center" });
      const r = c && u.$(".rt", c);
      r && r.focus();
    }));
    stats();
    drawQs();
  }
  function stats() {
    const el = u.$("#st");
    if (!el) return;
    const c = {};
    E.qs.forEach((q) => (c[q.type] = (c[q.type] || 0) + 1));
    const w = E.qs.filter((q) => warnOf(q).length).length;
    el.innerHTML = `<button data-ft="" class="${!E.f.type && !E.f.warn ? "on" : ""}"><b>${E.qs.length}</b> câu</button>${Object.keys(A.TYPES).filter((t) => c[t]).map((t) => `<button data-ft="${t}" class="${E.f.type === t ? "on" : ""}"><b>${c[t]}</b> ${A.TYPES[t]}</button>`).join("")}<button data-fw class="${w ? "warn" : "ok"} ${E.f.warn ? "on" : ""}">${w ? `<b>${w}</b> câu cần xem lại` : "✓ Không có cảnh báo"}</button>`;
    u.$$("[data-ft]", el).forEach((b) => (b.onclick = () => ((E.f.type = b.dataset.ft), (E.f.warn = false), stats(), drawQs())));
    u.$("[data-fw]", el).onclick = () => ((E.f.warn = !E.f.warn && !!w), stats(), drawQs());
  }
  const srcHtml = (q) => (q.src || []).map((l) => `<p>${[...l.t].reduce((a, ch, i) => {
    const r = l.r[i] === "1";
    const last = a[a.length - 1];
    last && last[0] === r ? (last[1] += ch) : a.push([r, ch]);
    return a;
  }, []).map(([r, t]) => (r ? `<span class="ar-red">${esc(t)}</span>` : esc(t))).join("").replace(/\t/g, " &nbsp; ")}</p>`).join("");
  let lim = 40;
  function drawQs(keep) {
    if (!keep) lim = 40;
    const el = u.$("#qs"), ls = vis();
    el.innerHTML = ls.slice(0, lim).map(card).join("") + (ls.length > lim ? `<button class="btn block" id="more">Hiện thêm ${ls.length - lim} câu</button>` : "") + (ls.length ? "" : `<p class="card muted">Không có câu nào khớp bộ lọc.</p>`);
    if (u.$("#more")) u.$("#more").onclick = () => ((lim += 60), drawQs(true));
    u.$$("[data-q]", el).forEach(bindCard);
  }
  const rt = (k, h, ph, i = "") => `<div class="rt" contenteditable="true" data-k="${k}" ${i !== "" ? `data-i="${i}"` : ""} data-ph="${ph}" role="textbox" aria-label="${ph}">${A.clean(h)}</div>`;
  function card(q) {
    const no = E.qs.indexOf(q) + 1, w = warnOf(q), op = E.open.has(q.id);
    const top = `<header><span class="ar-grip" draggable="true" title="Kéo để đổi thứ tự">⠿</span><b>Câu ${no}</b><span class="pill">${A.TYPES[q.type]}</span>${q.lv ? `<span class="pill">${A.LV[q.lv]}</span>` : ""}${w.map((x) => `<span class="pill warn">${esc(wText(q, x))}</span>`).join("")}<span class="grow"></span>${w.length && !A.problem(q) ? `<button class="btn sm" data-a="ok">Đã xem, đúng rồi</button>` : ""}<button class="btn sm" data-a="edit">${op ? "Xong" : "Sửa"}</button><button class="btn sm ghost" data-a="dup" title="Nhân bản">⧉</button><button class="btn sm ghost" data-a="rm" title="Xoá câu">✕</button></header>`;
    const body = op ? form(q) : view(q);
    return `<article class="card ar-qc ${w.length ? "w" : ""} ${op ? "op" : ""}" data-q="${q.id}">${top}${E.review && q.src ? `<div class="ar-two"><div class="ar-src"><p class="ar-cap">Trong tệp gốc</p>${srcHtml(q)}</div><div>${body}</div></div>` : body}</article>`;
  }
  // Bản xem gọn: bấm thẳng vào phương án để đổi đáp án
  function view(q) {
    const ks = String(q.key).split(",");
    return `${A.plain(q.mat) ? `<details class="ar-mat"><summary>Tư liệu</summary><div>${A.clean(q.mat)}</div></details>` : ""}${q.img ? `<img class="ar-img sm" src="${esc(q.img)}" alt="">` : ""}<div class="ar-vq">${A.clean(q.q) || "<i>Chưa có nội dung</i>"}</div>${
      q.type === "tf"
        ? `<div class="ar-vt">${q.opts.map((o, i) => `<div><span>${"abcdefgh"[i]}) ${A.clean(o)}</span><span class="seg"><button data-tk="${i}" data-x="1" class="${q.key[i] === "1" ? "on y" : ""}">Đúng</button><button data-tk="${i}" data-x="0" class="${q.key[i] === "0" ? "on n" : ""}">Sai</button></span></div>`).join("")}</div>`
        : q.type === "essay"
          ? q.guide ? `<details class="ar-mat"><summary>Hướng dẫn chấm</summary><div>${A.clean(q.guide)}</div></details>` : ""
          : `<div class="ar-vo">${q.opts.map((o, i) => `<button data-mk="${i}" class="${ks.includes(String(i)) ? "on" : ""}" title="Bấm để chọn làm đáp án đúng"><b>${u.letter(i)}</b> ${A.clean(o)}</button>`).join("")}</div>`
    }${A.plain(q.exp) ? `<p class="small muted">Giải thích: ${A.clean(q.exp)}</p>` : ""}`;
  }
  function form(q) {
    const ks = String(q.key).split(",");
    const tf = q.type === "tf";
    return `<div class="ar-form"><div class="ar-tools"><select data-f="type" aria-label="Dạng câu">${Object.keys(A.TYPES).map((t) => `<option value="${t}" ${q.type === t ? "selected" : ""}>${A.TYPES[t]}</option>`).join("")}</select><span class="ar-fmt"><button data-c="bold" title="Đậm"><b>B</b></button><button data-c="italic" title="Nghiêng"><i>I</i></button><button data-c="underline" title="Gạch chân"><u>U</u></button></span><label class="btn sm">${ic("image")} ${q.img ? "Đổi ảnh" : "Ảnh"}<input type="file" accept="image/*" data-img hidden></label>${q.img ? `<button class="btn sm ghost" data-noimg>Bỏ ảnh</button>` : ""}</div>
      ${q.img ? `<img class="ar-img sm" src="${esc(q.img)}" alt="">` : ""}${rt("mat", q.mat, "Đoạn tư liệu dẫn (không bắt buộc)")}${rt("q", q.q, "Nội dung câu hỏi")}
      ${q.type === "essay" ? rt("guide", q.guide || "", "Hướng dẫn chấm") : `<div class="ar-fo">${q.opts.map((o, i) => `<div>${tf ? `<b>${"abcdefgh"[i]})</b>` : `<button class="mk ${ks.includes(String(i)) ? "on" : ""}" data-mk="${i}" title="Đáp án đúng" aria-label="Đánh dấu ${u.letter(i)} là đáp án đúng">${ks.includes(String(i)) ? "✓" : u.letter(i)}</button>`}${rt("opt", o, tf ? "Nhận định" : "Phương án", i)}${tf ? `<span class="seg"><button data-tk="${i}" data-x="1" class="${q.key[i] === "1" ? "on y" : ""}">Đúng</button><button data-tk="${i}" data-x="0" class="${q.key[i] === "0" ? "on n" : ""}">Sai</button></span>` : ""}<button class="btn sm ghost" data-xo="${i}" title="Xoá">✕</button></div>`).join("")}${q.opts.length < (tf ? 8 : 6) ? `<button class="btn sm" data-ao>+ Thêm ${tf ? "ý" : "phương án"}</button>` : ""}</div>`}
      ${rt("exp", q.exp, "Giải thích đáp án (không bắt buộc)")}
      <div class="ar-meta"><label>Điểm<input type="number" min="0" step="0.25" data-f="pt" value="${q.pt}"></label><label>Thời gian (giây)<input type="number" min="0" step="5" data-f="time" value="${q.time || ""}" placeholder="theo phiên"></label><label>Mức độ<select data-f="lv"><option value="">–</option>${Object.keys(A.LV).map((l) => `<option value="${l}" ${q.lv === l ? "selected" : ""}>${A.LV[l]}</option>`).join("")}</select></label><label class="g2x">Nhãn chủ đề<input data-f="tag" value="${esc(q.tag)}"></label><label class="g2x">Link âm thanh, video<input data-f="media" value="${esc(q.media || "")}" placeholder="YouTube, .mp3, .mp4 (https)"></label></div></div>`;
  }
  function bindCard(el) {
    const q = E.qs.find((x) => x.id === el.dataset.q);
    const re = () => {
      const t = document.createElement("div");
      t.innerHTML = card(q);
      const n = t.firstElementChild;
      el.replaceWith(n);
      bindCard(n);
      el = n;
    };
    const setKey = () => {
      q.warn = (q.warn || []).filter((x) => !["khong-do", "nhieu-do", "mau-thuan", "tat-ca-do", "tu-bang"].includes(x));
      changed();
      re();
    };
    const act = {
      edit: () => (E.open.has(q.id) ? E.open.delete(q.id) : E.open.add(q.id), re()),
      ok: () => ((q.warn = []), changed(), re()),
      dup: () => {
        const c = Object.assign(u.clone(q), { id: u.uid(8), warn: [] });
        E.qs.splice(E.qs.indexOf(q) + 1, 0, c);
        changed();
        drawQs(true);
      },
      rm: () => {
        const i = E.qs.indexOf(q);
        E.qs.splice(i, 1);
        changed();
        drawQs(true);
        u.toast("Đã xoá câu. Tải lại trang trước khi lưu nếu xoá nhầm.", "", 2200);
      }
    };
    u.$$("[data-a]", el).forEach((b) => (b.onclick = act[b.dataset.a]));
    u.$$("[data-mk]", el).forEach((b) => (b.onclick = () => {
      const i = b.dataset.mk;
      if (q.type === "multi") {
        const s = new Set(q.key.split(",").filter((x) => x !== ""));
        s.has(i) ? s.delete(i) : s.add(i);
        q.key = [...s].map(Number).sort((a, c) => a - c).join(",");
      } else q.key = i;
      setKey();
    }));
    u.$$("[data-tk]", el).forEach((b) => (b.onclick = () => {
      const a = [...(q.key + "????????").slice(0, q.opts.length)];
      a[b.dataset.tk] = b.dataset.x;
      q.key = a.join("");
      setKey();
    }));
    u.$$(".rt", el).forEach((r) => {
      r.oninput = () => {
        const h = A.clean(r.innerHTML);
        r.dataset.k === "opt" ? (q.opts[r.dataset.i] = h) : (q[r.dataset.k] = h);
        changed();
      };
      r.onpaste = (e) => {
        e.preventDefault();
        const d = e.clipboardData;
        document.execCommand("insertHTML", false, A.clean(d.getData("text/html") || esc(d.getData("text/plain")).replace(/\n/g, "<br>")));
      };
    });
    u.$$("[data-c]", el).forEach((b) => ((b.onmousedown = (e) => e.preventDefault()), (b.onclick = () => document.execCommand(b.dataset.c))));
    u.$$("[data-f]", el).forEach((x) => (x.onchange = () => {
      const k = x.dataset.f;
      if (k === "type") {
        const t = x.value, was = q.type;
        q.type = t;
        if (t === "tf") (q.key = was === "tf" ? q.key : q.opts.map((_, i) => (String(q.key).split(",").includes(String(i)) ? "1" : "?")).join("")), q.opts.length || ((q.opts = ["", "", "", ""]), (q.key = "????"));
        else if (t === "essay") q.key = "";
        else {
          if (!q.opts.length) q.opts = ["", "", "", ""];
          if (was === "tf") q.key = [...q.key].map((c, i) => (c === "1" ? i : -1)).filter((i) => i >= 0).join(",");
          if (t === "mcq") q.key = q.key.split(",")[0] || "";
        }
        q.warn = [];
      } else q[k] = k === "pt" || k === "time" ? Math.max(0, Number(x.value) || 0) : x.value;
      changed();
      if (k === "type" || k === "lv") re();
    }));
    const im = u.$("[data-img]", el);
    if (im) im.onchange = async () => {
      try {
        q.img = await A.shrink(im.files[0]);
        changed();
        re();
      } catch (e) {
        fail(e);
      }
    };
    if (u.$("[data-noimg]", el)) u.$("[data-noimg]", el).onclick = () => ((q.img = ""), changed(), re());
    if (u.$("[data-ao]", el)) u.$("[data-ao]", el).onclick = () => (q.opts.push(""), q.type === "tf" && (q.key += "?"), changed(), re());
    u.$$("[data-xo]", el).forEach((b) => (b.onclick = () => {
      const i = Number(b.dataset.xo);
      q.opts.splice(i, 1);
      if (q.exps) q.exps.splice(i, 1);
      q.key = q.type === "tf" ? q.key.slice(0, i) + q.key.slice(i + 1) : q.key.split(",").filter((x) => x !== "" && Number(x) !== i).map((x) => (x > i ? x - 1 : x)).join(",");
      changed();
      re();
    }));
    const g = u.$(".ar-grip", el);
    g.ondragstart = (e) => (e.dataTransfer.setData("text/plain", q.id), e.dataTransfer.setDragImage(el, 20, 20), el.classList.add("drag"));
    g.ondragend = () => el.classList.remove("drag");
    el.ondragover = (e) => (e.preventDefault(), el.classList.add("over"));
    el.ondragleave = () => el.classList.remove("over");
    el.ondrop = (e) => {
      const from = E.qs.findIndex((x) => x.id === e.dataTransfer.getData("text/plain"));
      el.classList.remove("over");
      if (from < 0) return;
      e.preventDefault();
      const [m] = E.qs.splice(from, 1);
      E.qs.splice(E.qs.indexOf(q) + (from <= E.qs.indexOf(q) ? 1 : 0), 0, m);
      changed();
      drawQs(true);
    };
  }

  /* ================= TẠO PHIÊN ================= */
  const DEF = {
    toc: { time: 30, show: 2, review: 2, shufQ: true, shufO: true, lockQ: true, skip: true, guard: false, nv: 3, act: "bao", anon: false, calm: false, lb: true, exp: true, tf: "bo", total: 0, tries: 1 },
    thi: { time: 0, show: 0, review: 0, shufQ: true, shufO: true, lockQ: false, skip: false, guard: true, nv: 3, act: "bao", anon: false, calm: true, lb: false, exp: true, tf: "bo", total: 45, tries: 1 }
  };
  async function createDlg(set, all, preset) {
    const qs0 = all.filter((q) => !A.problem(q)), bad = all.length - qs0.length;
    if (!qs0.length) return u.toast("Bộ này chưa có câu nào đủ nội dung và đáp án.", "bad", 4500);
    const PP = L360.Ppct;
    const nam = await PP.activeYear().catch(() => PP.yearNow());
    const lops = await L360.Lop.list(nam).catch(() => []);
    const tpls = u.entries(await S.get(`arena/tpl/${uid}`).catch(() => null));
    const tags = [...new Set(qs0.map((q) => q.tag || ""))];
    const o = Object.assign({ mode: "toc", kind: "live", pace: "gv", cls: "", tags: new Set(tags), n: 0, title: set.title }, preset);
    let c = Object.assign({}, DEF[o.mode]);
    const m = u.modal(`<div id="cd"></div>`, { wide: true });
    const el = u.$("#cd", m.el);
    const pool = () => qs0.filter((q) => o.tags.has(q.tag || ""));
    const iso = (t) => {
      const d = new Date(t - new Date().getTimezoneOffset() * 60000);
      return d.toISOString().slice(0, 16);
    };
    o.start = "";
    o.end = iso(Date.now() + 3 * 864e5);
    const ck = (k, lb, d = "") => `<label class="ar-ck"><input type="checkbox" data-c="${k}" ${c[k] ? "checked" : ""}><span>${lb}${d ? `<small>${d}</small>` : ""}</span></label>`;
    const sel = (k, lb, opts) => `<label class="field">${lb}<select data-c="${k}">${opts.map(([v, t]) => `<option value="${v}" ${String(c[k]) === String(v) ? "selected" : ""}>${t}</option>`).join("")}</select></label>`;
    const seg = (k, opts) => `<div class="ar-pick">${opts.map(([v, t, d]) => `<button data-o="${k}" data-v="${v}" class="${o[k] === v ? "on" : ""}"><b>${t}</b><span>${d}</span></button>`).join("")}</div>`;
    const draw = () => {
      const N = pool().length, thi = o.mode === "thi", home = o.kind === "home";
      el.innerHTML = `<h2>Tổ chức chơi</h2>${bad ? `<p class="small ar-bad">${bad} câu chưa đủ nội dung hoặc đáp án nên không đưa vào phiên.</p>` : ""}
        <label class="field">Tên phiên<input id="tt" value="${esc(o.title)}"></label>
        <h3>Chế độ</h3>${seg("mode", Object.keys(A.MODES).map((k) => [k, A.MODES[k].icon + " " + A.MODES[k].ten, A.MODES[k].mo]))}
        <h3>Cách tổ chức</h3>${seg("kind", [["live", "Trực tiếp trên lớp", "Chờ thầy cô bấm bắt đầu."], ["home", "Giao về nhà", "Làm trong khoảng thời gian đặt trước."]])}
        ${!home && !thi ? seg("pace", [["gv", "GV dẫn nhịp", "Cả lớp cùng một câu, xem biểu đồ rồi giảng."], ["hs", "HS tự nhịp", "Mỗi em làm theo tốc độ riêng."]]) : ""}
        ${home ? `<div class="grid g3"><label class="field">Bắt đầu<input type="datetime-local" id="ds" value="${o.start}"></label><label class="field">Hạn nộp<input type="datetime-local" id="de" value="${o.end}"></label>${sel("tries", "Số lần làm", [[1, "1 lần"], [2, "2 lần"], [3, "3 lần"], [0, "Không giới hạn"]])}</div>${ck("late", "Cho phép nộp muộn")}` : ""}
        <div class="grid g2"><label class="field">Lớp<select id="cl"><option value="">Vào tự do bằng tên</option>${lops.map((l) => `<option value="${l.id}" ${o.cls === l.id ? "selected" : ""}>${esc(l.ten)} (${l.hs.length} học sinh)</option>`).join("")}</select></label><label class="field">Số câu<input type="number" id="nq" min="1" max="${N}" value="${o.n || N}"><small class="muted">Lấy ngẫu nhiên nếu ít hơn ${N}</small></label></div>
        ${tags.length > 1 ? `<details class="ar-dt"><summary>Phạm vi: ${o.tags.size}/${tags.length} phần, bài · ${N} câu</summary><div class="ar-tags">${tags.map((t, i) => `<label class="ar-ck"><input type="checkbox" data-tag="${i}" ${o.tags.has(t) ? "checked" : ""}><span>${esc(t || "Chưa gắn nhãn")} <small>${qs0.filter((q) => (q.tag || "") === t).length} câu</small></span></label>`).join("")}</div></details>` : ""}
        <details class="ar-dt" id="adv" ${o.adv ? "open" : ""}><summary>Tuỳ chỉnh</summary>
          <div class="grid g3">${thi ? `<label class="field">Thời gian làm bài (phút)<input type="number" min="0" data-c="total" value="${c.total}"></label>` : `<label class="field">Giây mỗi câu (0 = không hẹn giờ)<input type="number" min="0" step="5" data-c="time" value="${c.time}"></label>`}${sel("tf", "Điểm câu Đúng/Sai 4 ý", [["bo", "Theo Bộ GD&ĐT (0,1 – 0,25 – 0,5 – 1)"], ["deu", "Mỗi ý bằng nhau"]])}${thi ? "" : sel("show", "Sau mỗi câu", [[2, "Hiện đáp án"], [1, "Chỉ báo đúng – sai"], [0, "Không báo"]])}${sel("review", "Sau khi kết thúc phiên", [[2, "Cho xem đề và đáp án"], [1, "Chỉ cho xem đề"], [0, "Không cho xem"]])}</div>
          <div class="grid g2">${o.pace === "gv" && !home && !thi ? "" : ck("shufQ", "Đảo thứ tự câu")}${ck("shufO", "Đảo thứ tự phương án")}${thi ? "" : ck("lockQ", "Hết giờ thì khoá câu")}${thi || o.pace === "gv" && !home ? "" : ck("skip", "Cho để câu lại làm sau")}${ck("exp", "Hiện giải thích đáp án")}${thi ? "" : ck("lb", "Bảng xếp hạng")}${ck("anon", "Tên ẩn danh trên bảng xếp hạng")}${thi ? "" : ck("calm", "Giao diện nghiêm túc", "Tắt hiệu ứng và âm thanh")}</div></details>
        <details class="ar-dt" ${c.guard ? "open" : ""}><summary>Chống gian lận: ${c.guard ? "đang bật" : "đang tắt"}</summary>${ck("guard", "Toàn màn hình và cảnh báo khi rời màn hình")}${c.guard ? `<div class="grid g2"><label class="field">Ngưỡng số lần rời<input type="number" min="1" max="20" data-c="nv" value="${c.nv}"></label>${sel("act", "Khi đủ ngưỡng", [["bao", "Chỉ báo cho giáo viên"], ["khoa", "Khoá bài, chờ giáo viên mở"], ["nop", "Tự nộp bài"]])}</div>` : ""}</details>
        ${tpls.length ? `<p class="row small">Mẫu cài đặt: ${tpls.map(([k, t]) => `<button class="btn sm" data-tpl="${k}">${esc(t.ten)}</button>`).join("")}</p>` : ""}
        <div class="row ar-cf"><button class="btn ghost" id="stpl">Lưu cài đặt thành mẫu</button><span class="grow"></span><button class="btn primary lg" id="ok">${home ? "Giao bài" : "Tạo phòng"}</button></div>`;
      const st = m.el.scrollTop;
      u.$$("[data-o]", el).forEach((b) => (b.onclick = () => {
        if (b.dataset.o === "mode" && o.mode !== b.dataset.v) c = Object.assign({}, DEF[b.dataset.v]);
        o[b.dataset.o] = b.dataset.v;
        re();
      }));
      const re = () => (draw(), (m.el.scrollTop = st));
      u.$$("[data-c]", el).forEach((x) => (x.onchange = () => {
        const k = x.dataset.c;
        c[k] = x.type === "checkbox" ? x.checked : ["act", "tf"].includes(k) ? x.value : Math.max(0, Number(x.value) || 0);
        o.adv = u.$("#adv", el).open;
        if (k === "guard") re();
      }));
      u.$$("[data-tag]", el).forEach((x) => (x.onchange = () => {
        const t = tags[x.dataset.tag];
        x.checked ? o.tags.add(t) : o.tags.delete(t);
        o.n = 0;
        const n = pool().length;
        u.$("#nq", el).value = n;
        u.$("#nq", el).max = n;
      }));
      u.$("#tt", el).oninput = (e) => (o.title = e.target.value);
      u.$("#cl", el).onchange = (e) => (o.cls = e.target.value);
      u.$("#nq", el).oninput = (e) => (o.n = Number(e.target.value) || 0);
      if (home) ((u.$("#ds", el).onchange = (e) => (o.start = e.target.value)), (u.$("#de", el).onchange = (e) => (o.end = e.target.value)));
      u.$$("[data-tpl]", el).forEach((b) => (b.onclick = () => {
        const t = tpls.find(([k]) => k === b.dataset.tpl)[1];
        Object.assign(o, { mode: t.mode, kind: t.kind, pace: t.pace });
        c = Object.assign({}, DEF[t.mode], t.c);
        re();
      }));
      u.$("#stpl", el).onclick = async () => {
        const ten = (window.prompt("Tên mẫu cài đặt:", A.MODES[o.mode].ten) || "").trim();
        if (!ten) return;
        await S.push(`arena/tpl/${uid}`, { ten: ten.slice(0, 40), mode: o.mode, kind: o.kind, pace: o.pace, c }).then(() => u.toast("Đã lưu mẫu.", "ok")).catch(fail);
      };
      u.$("#ok", el).onclick = async (ev) => {
        let qs = pool();
        if (!qs.length) return u.toast("Chưa chọn phần nào.", "bad");
        const n = Math.min(o.n || qs.length, qs.length);
        if (n < qs.length) {
          const s = new Set(u.shuffle(qs, Date.now()).slice(0, n));
          qs = qs.filter((q) => s.has(q));
        }
        if (qs.length > 300) return u.toast("Mỗi phiên tối đa 300 câu. Thầy cô chọn bớt phần hoặc giảm số câu.", "bad", 5000);
        const ts = (x) => (x ? new Date(x).getTime() : null);
        if (home && (!ts(o.end) || ts(o.end) <= Math.max(Date.now(), ts(o.start) || 0))) return u.toast("Hạn nộp phải sau thời điểm bắt đầu và sau hiện tại.", "bad", 4500);
        const l = lops.find((x) => x.id === o.cls);
        const meta = { mode: o.mode, kind: o.kind, title: o.title.trim() || set.title, pace: !home && !thi ? o.pace : "hs", status: home ? "run" : "wait", show: thi ? 0 : c.show, review: c.review, edit: thi, tries: home ? c.tries : 1, cfg: Object.assign({}, c, { tries: null, show: null, review: null, late: null }) };
        if (home) Object.assign(meta, { start: ts(o.start), end: ts(o.end), late: !!c.late });
        if (l) Object.assign(meta, { cls: l.ten, classId: `${nam}/${l.id}`, ls: Object.fromEntries(L360.Lop.roster(l).map((x) => [x.code, x.name])) });
        ev.target.disabled = true;
        ev.target.textContent = "Đang tạo…";
        try {
          const code = await A.create(uid, set, qs, JSON.parse(JSON.stringify(meta)));
          m.close();
          go(`#/phien/${code}`);
        } catch (e) {
          fail(e, "Chưa tạo được phòng.");
          re();
        }
      };
    };
    draw();
  }

  /* ================= BẢNG ĐIỀU KHIỂN ================= */
  let D = null, seenV = null, lbSig = "";
  const missing = () => (root().innerHTML = `<div class="card ar-empty"><h2>Không tìm thấy phiên này</h2><p>Phiên đã bị xoá hoặc thuộc tài khoản khác.</p><a class="btn" href="#/">Về danh sách</a></div>`);
  function control(ma) {
    D = null;
    seenV = null;
    lbSig = "";
    root().innerHTML = `<p class="muted">Đang mở phòng…</p>`;
    let first = true;
    const paint = u.debounce(() => D && D.meta && drawCt(ma), 120);
    listen(A.p(ma), (v) => {
      D = v;
      if (!v || !v.meta) return missing();
      if (first) ((first = false), frameCt(ma));
      alerts(ma);
      paint();
    });
    tick = setInterval(() => D && D.meta && tickCt(ma), 1000);
  }
  const upd = (ma, o) => S.update(A.p(ma), o).catch(fail);
  function frameCt(ma) {
    const m = D.meta, link = A.link(ma);
    root().innerHTML = `<div class="ct-h"><a class="btn ghost" href="#/">‹ Danh sách</a><div class="grow"><h1>${esc(m.title)}</h1><p class="small muted">${A.MODES[m.mode].icon} ${A.MODES[m.mode].ten} · ${m.kind === "home" ? "giao về nhà" : m.pace === "gv" ? "GV dẫn nhịp" : "HS tự nhịp"} · ${m.n} câu${m.cls ? " · lớp " + esc(m.cls) : ""}${m.end ? " · hạn " + u.fmtDateTime(m.end) : ""}</p></div><a class="btn" target="_blank" href="arenachieu.html${A.qs(ma)}">${ic("play")} Mở màn chiếu</a><a class="btn" href="#/baocao/${ma}">${ic("chart")} Báo cáo</a></div>
      <div class="ct"><section class="card ct-code"><div><p class="ar-cap">Mã phòng</p><p class="ar-num ct-num">${ma.slice(0, 3)} ${ma.slice(3)}</p><p class="small ellipsis">${esc(link)}</p><div class="row"><button class="btn sm" id="cpl">Sao chép link</button><button class="btn sm" id="cpm">Sao chép mã</button></div></div><div class="ct-qr">${u.qr(link, 4)}</div></section><section class="card ct-ctl" id="ctl"></section></div>
      <div class="ct2"><section class="card"><div class="row"><h2 class="grow" id="hsT">Học sinh</h2><span id="hsN" class="small muted"></span></div><div id="hs" class="ct-hs"></div></section><aside><section class="card ct-log"><h2>Nhật kí vi phạm</h2><div id="log" role="log"></div></section><section class="card"><h2>Từng câu</h2><div id="tq"></div></section></aside></div>`;
    u.$("#cpl").onclick = () => u.copy(link).then(() => u.toast("Đã sao chép link.", "ok"));
    u.$("#cpm").onclick = () => u.copy(ma).then(() => u.toast("Đã sao chép mã.", "ok"));
  }
  const VI = { tab: "chuyển tab, thu nhỏ", blur: "rời cửa sổ", fs: "thoát toàn màn hình", size: "chia đôi, thu nhỏ cửa sổ" };
  const online = (r) => (L360.isLocal ? S.now() - r.on < 20000 : !!r.on);
  function alerts(ma) {
    const all = u.entries(D.viol).flatMap(([id, v]) => Object.keys(v || {}).map((k) => id + k));
    if (seenV) {
      const nw = all.filter((x) => !seenV.has(x));
      if (nw.length) {
        L360.sound && L360.sound.wrong && L360.sound.wrong();
        setTimeout(() => L360.sound && L360.sound.wrong && L360.sound.wrong(), 260);
      }
    }
    seenV = new Set(all);
    const c = D.meta.cfg || {};
    // Khoá ở máy chủ khi đủ ngưỡng (máy học sinh tự khoá ngay, đây là chốt thứ hai)
    if (c.guard && c.act === "khoa" && D.meta.status !== "end")
      u.entries(D.viol).forEach(([id, v]) => {
        const k = (D.ctl || {})[id] || {};
        if (Object.keys(v || {}).length - (k.free || 0) >= (c.nv || 3) && !k.lock) upd(ma, { [`ctl/${id}/lock`]: true });
      });
  }
  function pushLb(ma, rows) {
    const c = D.meta.cfg || {};
    if (D.meta.mode !== "toc" || !c.lb || !rows.length) return;
    const lb = rows.map((r, i) => ({ u: r.uid, n: r.show, a: r.p.av || "robot", s: r.game, c: r.ok, h: i + 1, k: r.streak }));
    const s = JSON.stringify(lb);
    if (s === lbSig) return;
    lbSig = s;
    S.set(A.p(ma, "lb"), lb).catch((e) => console.warn(e));
  }
  function drawCt(ma) {
    if (!u.$("#ctl")) return;
    const m = D.meta, rows = A.board(D), st = D.state || {}, cf = m.cfg || {};
    pushLb(ma, rows);
    // --- Điều khiển
    const i = st.i || 0, op = (st.open || {})[i], end = A.isOver(m);
    const act = rows.filter((r) => !r.fin);
    const cur = D.q && D.q[i] ? A.norm(D.q[i]) : null;
    let h = "";
    if (end) h = `<p><b>Phiên đã kết thúc.</b></p><label class="field">Học sinh xem lại<select id="rv">${[[2, "Xem đề và đáp án"], [1, "Chỉ xem đề"], [0, "Không cho xem"]].map(([v, t]) => `<option value="${v}" ${m.review === v ? "selected" : ""}>${t}</option>`).join("")}</select></label><a class="btn primary lg" href="#/baocao/${ma}">Xem báo cáo</a>`;
    else if (m.status === "wait") h = `<p class="ct-wait"><b>${rows.length}</b> học sinh trong phòng chờ</p><button class="btn primary lg" id="start" ${rows.length ? "" : "disabled"}>${ic("play")} Bắt đầu</button>${rows.length ? "" : `<p class="small muted">Chờ học sinh vào phòng.</p>`}`;
    else if (m.pace === "gv" && cur) {
      const c = A.byQuestion(D, rows)[i];
      h = `<div class="row"><b class="grow">Câu ${i + 1}/${m.n}</b><span id="gvt" class="ar-num"></span><span class="pill ${c.n >= rows.length ? "ok" : ""}">${c.n}/${rows.length} đã trả lời</span></div><div class="ct-q">${A.clean(cur.q)}</div>${cur.type === "essay" ? "" : cur.type === "tf" ? `<div class="ct-bars">${cur.opts.map((o, k) => `<div class="${op === 2 ? "ok" : ""}"><span>${"abcdefgh"[k]}) ${op === 2 ? (c.key[k] === "1" ? "Đúng" : "Sai") : ""}</span><i style="--p:${u.pct(c.cnt[k], c.n)}%"></i><b>${c.cnt[k]} chọn Đúng</b></div>`).join("")}</div>` : `<div class="ct-bars">${cur.opts.map((o, k) => `<div class="${op === 2 && c.key.split(",").includes(String(k)) ? "ok" : ""}"><span>${u.letter(k)}. ${A.clean(o)}</span><i style="--p:${u.pct(c.cnt[k], c.n)}%"></i><b>${c.cnt[k]}</b></div>`).join("")}</div>`}
        <div class="row">${op === 2 ? (i + 1 < m.n ? `<button class="btn primary lg" id="nx">Câu tiếp theo ›</button>` : `<button class="btn primary lg" id="fin">Kết thúc phiên</button>`) : `<button class="btn primary lg" id="rvl">Công bố đáp án</button>${A.limitOf(cur, cf) ? `<button class="btn" id="m15">+15 giây</button>` : ""}`}</div>`;
    } else {
      const dn = rows.filter((r) => r.fin).length;
      h = `<p class="ct-wait"><b>${dn}/${rows.length}</b> học sinh đã nộp bài</p>${m.kind === "home" ? `<p class="small muted">Học sinh tự làm đến hạn nộp. Trang này không cần mở.</p>` : ""}`;
    }
    if (!end && m.status !== "wait") h += `<div class="row ct-more">${m.kind === "live" ? `<button class="btn" id="pz">${m.status === "pause" ? "▶ Tiếp tục" : "⏸ Tạm dừng"}</button>` : ""}${m.mode === "thi" && cf.total ? `<button class="btn" id="m5">+5 phút cho cả lớp</button>` : ""}<button class="btn" id="end">Kết thúc phiên</button></div>`;
    const box = u.$("#ctl");
    if (box._h !== h) {
      box._h = h;
      box.innerHTML = h;
      const on = (id, f) => u.$(id, box) && (u.$(id, box).onclick = f);
      on("#start", () => upd(ma, Object.assign({ "meta/status": "run", "state/t0": S.TS }, m.pace === "gv" ? { "state/i": 0, "state/open/0": 1, "state/at/0": S.TS } : {})));
      on("#rvl", () => upd(ma, { [`state/open/${i}`]: 2 }));
      on("#nx", () => upd(ma, { "state/i": i + 1, [`state/open/${i + 1}`]: 1, [`state/at/${i + 1}`]: S.TS }));
      on("#m15", () => upd(ma, { [`state/more/${i}`]: (Number((st.more || {})[i]) || 0) + 15 }));
      on("#m5", () => (upd(ma, { "state/moreAll": (Number(st.moreAll) || 0) + 300 }), u.toast("Đã thêm 5 phút.", "ok")));
      on("#pz", () => {
        if (m.status === "pause") {
          const k = Object.keys(st.pz || {}).find((x) => !st.pz[x].b);
          return upd(ma, Object.assign({ "meta/status": "run" }, k ? { [`state/pz/${k}/b`]: S.TS } : {}));
        }
        upd(ma, { "meta/status": "pause", [`state/pz/${u.uid(6)}`]: { a: S.TS } });
      });
      const fin = async () => {
        if (act.length && m.pace !== "gv" && !(await u.confirm(`Còn **${act.length} học sinh** chưa nộp. Kết thúc phiên cho cả lớp? Các câu đã trả lời vẫn được tính.`, "Kết thúc"))) return;
        upd(ma, { "meta/status": "end" });
      };
      on("#end", fin);
      on("#fin", fin);
      if (u.$("#rv", box)) u.$("#rv", box).onchange = (e) => upd(ma, { "meta/review": Number(e.target.value), "meta/status": "end" });
    }
    // --- Lưới học sinh
    u.$("#hsN").textContent = `${rows.length}${m.ls ? "/" + Object.keys(m.ls).length : ""} em · ${rows.filter(online).length} đang trực tuyến`;
    const g = u.$("#hs");
    g.innerHTML = rows.length
      ? rows.map((r, k) => {
          const hot = r.viol.length && S.now() - r.viol[r.viol.length - 1].t < 12000;
          return `<article class="hs ${hot ? "hot" : ""} ${r.viol.length ? "vi" : ""} ${r.ctl.lock ? "lk" : ""} ${online(r) ? "" : "offl"}"><header>${A.av(r.p.av, 34)}<b class="ellipsis" title="${esc(r.name)}">${esc(r.name)}</b><i class="dot" title="${online(r) ? "Trực tuyến" : "Mất kết nối"}"></i></header><div class="hs-p"><i style="width:${u.pct(r.ok, m.n)}%" class="g"></i><i style="width:${u.pct(r.wrong, m.n)}%" class="r"></i><i style="width:${u.pct(r.wait, m.n)}%" class="y"></i></div><p>${r.done}/${m.n} câu · đúng ${r.ok}${m.mode === "toc" ? ` · <b>${r.game.toLocaleString("vi-VN")}</b>` : ` · <b>${n1(r.d10)}</b>`}${r.fin ? " · đã nộp" : ""}</p>${r.viol.length ? `<p class="hs-v">⚠ Rời màn hình ${r.viol.length} lần</p>` : ""}<footer>${r.ctl.lock ? `<button class="btn sm primary" data-ul="${r.uid}">Mở khoá</button>` : ""}<button class="btn sm ghost" data-m="${r.uid}" aria-label="Thao tác với ${esc(r.name)}">⋯</button></footer></article>`;
        }).join("")
      : `<p class="muted">Chưa có học sinh nào vào phòng.</p>`;
    u.$$("[data-ul]", g).forEach((b) => (b.onclick = () => upd(ma, { [`ctl/${b.dataset.ul}/lock`]: null, [`ctl/${b.dataset.ul}/free`]: Object.keys((D.viol || {})[b.dataset.ul] || {}).length })));
    u.$$("[data-m]", g).forEach((b) => (b.onclick = () => hsMenu(ma, rows.find((r) => r.uid === b.dataset.m))));
    // --- Nhật kí
    const lg = rows.flatMap((r) => r.viol.map((v) => [r, v])).sort((a, b) => b[1].t - a[1].t);
    u.$("#log").innerHTML = lg.length ? lg.slice(0, 60).map(([r, v]) => `<p><span class="ar-num">${hm(v.t)}</span> <b>${esc(r.name)}</b> ${VI[v.k] || v.k}${v.back ? `, rời ${dur(v.back - v.t)}` : r.fin || end ? "" : `, <b class="ar-bad">chưa quay lại</b>`}</p>`).join("") : `<p class="muted small">${cf.guard ? "Chưa có vi phạm nào." : "Phiên này không bật giám sát rời màn hình."}</p>`;
    // --- Từng câu
    u.$("#tq").innerHTML = `<div class="tq">${A.byQuestion(D, rows).map((c) => `<div title="Câu ${c.i + 1}: ${c.n} em trả lời"><span>${c.i + 1}</span><i style="--p:${c.n ? u.pct(c.sum, c.n) : 0}%"></i><b>${c.n ? u.pct(c.sum, c.n) + "%" : "–"}</b></div>`).join("")}</div>`;
    tickCt(ma);
  }
  let autoR = "";
  function tickCt(ma) {
    const m = D.meta, st = D.state || {};
    const e = u.$("#gvt");
    if (e && m.pace === "gv") {
      const i = st.i || 0, q = (D.q || {})[i] || {};
      const lim = A.limitOf(q, m.cfg) + (Number((st.more || {})[i]) || 0);
      const on = (st.open || {})[i] === 1 && A.limitOf(q, m.cfg) && m.status === "run";
      const left = lim - (S.now() - ((st.at || {})[i] || S.now())) / 1000;
      e.textContent = on ? Math.max(0, Math.ceil(left)) + "s" : "";
      // Hết giờ (có khoá câu) thì tự công bố đáp án
      if (on && left < -2 && (m.cfg || {}).lockQ && autoR !== ma + i) ((autoR = ma + i), upd(ma, { [`state/open/${i}`]: 2 }));
    }
  }
  function hsMenu(ma, r) {
    if (!r) return;
    const m = u.modal(`<h2>${esc(r.name)}</h2><p class="small muted">${esc(r.p.dev || "")} · vào lúc ${hm(r.p.at)}${(D.meta.cfg || {}).anon ? " · hiện là " + esc(r.show) : ""}</p><div class="col" style="gap:8px"><button class="btn" data-x="more">Thêm 5 phút cho em này</button><button class="btn" data-x="lock">${r.ctl.lock ? "Mở khoá bài" : "Khoá bài"}</button><button class="btn" data-x="sub">Nộp bài thay em này</button><button class="btn" data-x="kick">Mời ra khỏi phòng${D.meta.ls ? " (trả lại tên để vào bằng máy khác)" : ""}</button></div>`);
    u.$$("[data-x]", m.el).forEach((b) => (b.onclick = async () => {
      const x = b.dataset.x, id = r.uid;
      m.close();
      if (x === "more") upd(ma, { [`ctl/${id}/more`]: (Number(r.ctl.more) || 0) + 300 });
      if (x === "lock") upd(ma, r.ctl.lock ? { [`ctl/${id}/lock`]: null, [`ctl/${id}/free`]: r.viol.length } : { [`ctl/${id}/lock`]: true });
      if (x === "sub") upd(ma, { [`done/${id}/${r.p.try || 1}`]: S.TS });
      if (x === "kick" && (await u.confirm(`Mời **${r.name}** ra khỏi phòng? Bài làm của em trong phiên này bị xoá.`, "Mời ra"))) upd(ma, Object.assign({ [`p/${id}`]: null, [`ans/${id}`]: null, [`st/${id}`]: null, [`done/${id}`]: null }, D.meta.ls && r.p.sid ? { [`claims/${r.p.sid}`]: null } : { [`ctl/${id}/kick`]: true }));
    }));
  }

  /* ================= BÁO CÁO ================= */
  let rtab = "hs";
  async function report(ma) {
    root().innerHTML = `<p class="muted">Đang tổng hợp…</p>`;
    D = await S.get(A.p(ma)).catch((e) => (fail(e, "Chưa tải được báo cáo."), null));
    if (!D || !D.meta) return missing();
    const m = D.meta;
    const full = m.classId ? await L360.Lop.get(...m.classId.split("/")).catch(() => null) : null;
    const fn = (r) => (full && r.p.sid ? full.hs[Number(r.p.sid.slice(1)) - 1] || r.name : r.name);
    const draw = () => {
      const rows = A.board(D), qs = A.byQuestion(D, rows), es = qs.filter((c) => c.q.type === "essay"), wait = rows.reduce((s, r) => s + r.wait, 0);
      const abs = m.ls ? u.entries(m.ls).filter(([k]) => !rows.some((r) => r.p.sid === k)).map(([k, n]) => (full ? full.hs[Number(k.slice(1)) - 1] || n : n)) : [];
      const avg = rows.length ? rows.reduce((s, r) => s + r.d10, 0) / rows.length : 0;
      const T = { hs: "Học sinh", cau: "Câu hỏi", ...(es.length ? { cham: `Chấm tự luận${wait ? ` (${wait})` : ""}` } : {}), vi: "Vi phạm" };
      if (!T[rtab]) rtab = "hs";
      const tb = {
        hs: () => `<div class="card ar-tbw"><table class="ar-tb"><thead><tr><th>#</th><th>Học sinh</th><th>Điểm /10</th>${m.mode === "toc" ? "<th>Điểm trò chơi</th>" : ""}<th>Đúng</th><th>Sai, một phần</th><th>Đã làm</th><th>Thời gian</th>${m.kind === "home" ? "<th>Số lượt</th>" : ""}<th>Vi phạm</th><th>Nộp bài</th></tr></thead><tbody>${rows.map((r, i) => `<tr data-row="${r.uid}"><td>${i + 1}</td><td><b>${esc(fn(r))}</b></td><td><b>${n1(r.d10)}</b>${r.wait ? ` <span class="pill warn">chờ chấm</span>` : ""}</td>${m.mode === "toc" ? `<td>${r.game.toLocaleString("vi-VN")}</td>` : ""}<td>${r.ok}</td><td>${r.wrong}</td><td>${r.done}/${m.n}</td><td>${dur(r.ms)}</td>${m.kind === "home" ? `<td>${r.runs.length}</td>` : ""}<td>${r.viol.length || "–"}</td><td>${r.fin ? u.fmtDateTime(r.fin) + (m.end && r.fin > m.end ? ` <span class="pill warn">muộn</span>` : "") : "Chưa nộp"}</td></tr>`).join("")}</tbody></table></div><p class="small muted no-print">Bấm vào một học sinh để xem từng câu.${abs.length ? ` <b>Chưa tham gia (${abs.length}):</b> ${esc(abs.join(", "))}.` : ""}</p>`,
        cau: () => qs.map((c) => {
          const d = A.distractor(c);
          return `<article class="card ar-rq"><header><b>Câu ${c.i + 1}</b><span class="pill">${A.TYPES[c.q.type]}</span><span class="grow"></span><span class="ar-rate ${c.n && c.sum / c.n < 0.5 ? "lo" : ""}">${c.n ? u.pct(c.sum, c.n) + "% đúng" : "chưa có bài"}</span><span class="small muted">${c.n ? "trung bình " + dur(c.ms / c.n) : ""}</span></header><div class="ar-vq">${A.clean(c.q.q)}</div>${c.q.type === "essay" ? "" : `<div class="ct-bars">${c.q.opts.map((o, k) => {
            const ok = c.q.type === "tf" ? c.key[k] === "1" : c.key.split(",").includes(String(k));
            return `<div class="${ok ? "ok" : k === d ? "bad" : ""}"><span>${c.q.type === "tf" ? "abcdefgh"[k] + ")" : u.letter(k) + "."} ${A.clean(o)}${c.q.type === "tf" ? ` <em>(${ok ? "Đúng" : "Sai"})</em>` : ""}</span><i style="--p:${u.pct(c.cnt[k], c.n)}%"></i><b>${c.cnt[k]}${c.q.type === "tf" ? " chọn Đúng" : ""}</b></div>`;
          }).join("")}</div>${d >= 0 ? `<p class="small muted">Phương án nhiễu bị chọn nhiều nhất: <b>${u.letter(d)}</b> (${c.cnt[d]} em).</p>` : ""}`}</article>`;
        }).join(""),
        cham: () => es.map((c) => {
          const g = (D.key[c.i] || {}).g;
          return `<article class="card"><h3>Câu ${c.i + 1}</h3><div class="ar-vq">${A.clean(c.q.q)}</div>${A.plain(g) ? `<details class="ar-mat"><summary>Hướng dẫn chấm</summary><div>${A.clean(g)}</div></details>` : ""}${rows.filter((r) => r.items[c.i].v != null).map((r) => {
            const pt = Number(c.q.pt) || 1, v = u.get(D, `gr/${r.uid}/${r.tr}/${c.i}`);
            return `<div class="ar-ch"><div><b>${esc(fn(r))}</b><p>${esc(r.items[c.i].v).replace(/\n/g, "<br>") || "<i>Bỏ trống</i>"}</p></div><label>Điểm<input type="number" min="0" max="${pt}" step="0.25" value="${v != null ? u.round1(v * pt * 100) / 100 : ""}" data-gr="${r.uid}/${r.tr}/${c.i}" data-pt="${pt}"><small>/ ${n1(pt)}</small></label></div>`;
          }).join("") || `<p class="muted">Chưa có bài trả lời câu này.</p>`}</article>`;
        }).join(""),
        vi: () => {
          const l = rows.flatMap((r) => r.viol.map((v) => [r, v])).sort((a, b) => a[1].t - b[1].t);
          return `<div class="card ar-tbw">${l.length ? `<table class="ar-tb"><thead><tr><th>Thời điểm</th><th>Học sinh</th><th>Loại</th><th>Thời gian rời</th><th>Thiết bị</th></tr></thead><tbody>${l.map(([r, v]) => `<tr><td>${u.fmtDateTime(v.t)}</td><td><b>${esc(fn(r))}</b></td><td>${VI[v.k] || esc(v.k)}</td><td>${v.back ? dur(v.back - v.t) : "không quay lại"}</td><td>${esc(r.p.dev || "")}</td></tr>`).join("")}</tbody></table>` : `<p class="muted">Không ghi nhận vi phạm nào.</p>`}</div>`;
        }
      };
      root().innerHTML = `<div class="ct-h"><a class="btn ghost no-print" href="#/phien/${ma}">‹ Điều khiển</a><div class="grow"><h1>${esc(m.title)}</h1><p class="small muted">${A.MODES[m.mode].ten} · ${m.cls ? "lớp " + esc(m.cls) + " · " : ""}${u.fmtDateTime(m.at)} · mã ${ma}</p></div><button class="btn no-print" id="xl">${ic("table")} Excel</button><button class="btn no-print" id="pr">${ic("print")} In, lưu PDF</button><button class="btn primary no-print" id="re">Giao lại câu sai</button></div>
        <div class="ar-kpi"><div class="card"><b>${rows.length}${m.ls ? "/" + Object.keys(m.ls).length : ""}</b><span>học sinh tham gia</span></div><div class="card"><b>${n1(u.round1(avg) || 0)}</b><span>điểm trung bình /10</span></div><div class="card"><b>${rows.length ? u.pct(rows.filter((r) => r.d10 >= 5).length, rows.length) : 0}%</b><span>đạt từ 5 điểm</span></div><div class="card"><b>${rows.reduce((s, r) => s + r.viol.length, 0)}</b><span>lần rời màn hình</span></div></div>
        <div class="tabs no-print">${Object.keys(T).map((k) => `<button data-rt="${k}" class="${rtab === k ? "on" : ""}">${T[k]}</button>`).join("")}</div><div id="rb">${rows.length ? tb[rtab]() : `<div class="card ar-empty"><h2>Chưa có bài làm nào</h2></div>`}</div>`;
      u.$$("[data-rt]").forEach((b) => (b.onclick = () => ((rtab = b.dataset.rt), draw())));
      u.$$("[data-row]").forEach((x) => (x.onclick = () => detail(rows.find((r) => r.uid === x.dataset.row), fn)));
      u.$$("[data-gr]").forEach((x) => (x.onchange = async () => {
        const pt = Number(x.dataset.pt), v = x.value === "" ? null : Math.min(pt, Math.max(0, Number(x.value))) / pt;
        if (v != null) x.value = v * pt;
        try {
          await S.set(A.p(ma, `gr/${x.dataset.gr}`), v);
          const [a, b, c] = x.dataset.gr.split("/");
          ((D.gr = D.gr || {})[a] = D.gr[a] || {})[b] = Object.assign({}, D.gr[a][b], { [c]: v });
          u.toast("Đã lưu điểm.", "ok", 1200);
        } catch (e) {
          fail(e);
        }
      }));
      u.$("#pr").onclick = () => window.print();
      u.$("#xl").onclick = () => xlsx(ma, rows, qs, fn, abs).catch(fail);
      u.$("#re").onclick = () => again(rows, qs, fn);
    };
    draw();
  }
  function detail(r, fn) {
    u.modal(`<h2>${esc(fn(r))}</h2><p class="muted">${n1(r.d10)}/10 điểm · đúng ${r.ok}/${D.meta.n} câu${r.runs.length > 1 ? ` · lượt tốt nhất: ${r.tr}/${r.runs.length}` : ""}</p>${r.items.map((it) => {
      const q = A.norm(D.q[it.i]), k = (D.key[it.i] || {}).k;
      return `<div class="ar-dl ${it.v == null ? "" : it.r === 1 ? "ok" : it.r == null ? "wt" : "no"}"><b>Câu ${it.i + 1}</b><div>${A.clean(q.q)}<p class="small">Trả lời: <b>${esc(A.vText(q, it.v))}</b>${q.type !== "essay" ? ` · Đáp án: <b>${esc(A.vText(q, k))}</b>` : ""}${it.v != null ? ` · ${dur(it.ms)}` : ""}</p></div></div>`;
    }).join("")}`, { wide: true });
  }
  async function xlsx(ma, rows, qs, fn, abs) {
    if (!window.XLSX) await u.loadScript("js/vendor/xlsx.full.min.js");
    const X = window.XLSX, m = D.meta, wb = X.utils.book_new();
    const add = (n, a, w) => {
      const ws = X.utils.aoa_to_sheet(a);
      ws["!cols"] = w.map((x) => ({ wch: x }));
      X.utils.book_append_sheet(wb, ws, n);
    };
    add("Kết quả", [[m.title], [`${A.MODES[m.mode].ten} · ${m.cls ? "Lớp " + m.cls + " · " : ""}${u.fmtDateTime(m.at)} · mã ${ma}`], [], ["STT", "Học sinh", "Điểm /10", "Điểm trò chơi", "Số câu đúng", "Số câu sai, đúng một phần", "Đã làm", "Tổng số câu", "Thời gian (giây)", "Số lượt", "Lần rời màn hình", "Nộp bài"], ...rows.map((r, i) => [i + 1, fn(r), r.d10, m.mode === "toc" ? r.game : "", r.ok, r.wrong, r.done, m.n, Math.round(r.ms / 1000), r.runs.length, r.viol.length, r.fin ? u.fmtDateTime(r.fin) : "Chưa nộp"]), ...abs.map((n, i) => [rows.length + i + 1, n, "", "", "", "", "", "", "", "", "", "Không tham gia"])], [6, 28, 10, 14, 12, 22, 9, 12, 16, 9, 16, 20]);
    add("Từng câu", [["Câu", "Dạng", "Nội dung", "Đáp án", "Số em trả lời", "Tỉ lệ đúng (%)", "Thời gian TB (giây)", "Nhiễu bị chọn nhiều", "Mức độ", "Chủ đề"], ...qs.map((c) => [c.i + 1, A.TYPES[c.q.type], A.plain(c.q.q), c.q.type === "essay" ? "" : A.vText(c.q, c.key), c.n, c.n ? u.pct(c.sum, c.n) : "", c.n ? Math.round(c.ms / c.n / 1000) : "", A.distractor(c) >= 0 ? u.letter(A.distractor(c)) : "", A.LV[(D.key[c.i] || {}).lv] || "", (D.key[c.i] || {}).tag || ""])], [6, 22, 60, 12, 14, 14, 18, 18, 10, 40]);
    add("Bài làm", [["Học sinh", ...qs.map((c) => `Câu ${c.i + 1}`)], ["Đáp án", ...qs.map((c) => (c.q.type === "essay" ? "" : A.vText(c.q, c.key)))], ...rows.map((r) => [fn(r), ...r.items.map((it) => (it.v == null ? "" : A.vText(qs[it.i].q, it.v)))])], [28, ...qs.map(() => 9)]);
    add("Vi phạm", [["Thời điểm", "Học sinh", "Loại", "Thời gian rời (giây)", "Thiết bị"], ...rows.flatMap((r) => r.viol.map((v) => [u.fmtDateTime(v.t), fn(r), VI[v.k] || v.k, v.back ? Math.round((v.back - v.t) / 1000) : "không quay lại", r.p.dev || ""]))], [20, 28, 26, 20, 20]);
    X.writeFile(wb, `Bao_cao_${u.slug(m.title).slice(0, 50) || "arena"}_${ma}.xlsx`);
  }
  function again(rows, qs, fn) {
    const w = qs.filter((c) => c.q.type !== "essay" && c.n && c.sum / c.n < 0.7);
    if (!w.length) return u.toast("Không có câu nào dưới 70% đúng.", "ok", 3500);
    const low = rows.filter((r) => r.d10 < 6.5).map(fn);
    const list = w.map((c) => A.norm(Object.assign({}, c.q, { id: u.uid(8), key: c.key, exp: (D.key[c.i] || {}).e, exps: (D.key[c.i] || {}).es, tag: (D.key[c.i] || {}).tag || "", lv: (D.key[c.i] || {}).lv || "" })));
    createDlg({ title: `Ôn lại: ${D.meta.title}`, id: "" }, list, { kind: "home", pace: "hs", mode: "toc", cls: D.meta.classId ? D.meta.classId.split("/")[1] : "" });
    if (low.length) u.toast(`Lấy ${w.length} câu dưới 70% đúng. Gửi mã cho ${low.length} em dưới 6,5 điểm: ${low.join(", ")}.`, "", 9000);
  }

  (async function init() {
    me = await L360.Auth.requireTeacher(app, { title: "Đăng nhập để dùng 360° Arena" });
    uid = S.auth.user.uid;
    shell();
    window.addEventListener("hashchange", route);
    route();
  })();
})();
