/* Studio soạn bài (v2): tạo tiết học theo bài SGK bằng trợ lý AI (chọn 15 hoạt động → lời nhắc),
   trình soạn trực quan (trang bài giảng, khối hình ảnh, câu hỏi nhiều dạng), giáo án Word theo CV 5512 có năng lực số,
   bài giảng PowerPoint 20–40 trang, in phiếu học tập. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const C = L360.Curr;
  const Pack = L360.Pack;
  const Lib = L360.Lib;
  const A = L360.Architect;
  const app = u.$("#app");
  const dt = /che-do=dien-tap/.test(location.search) ? "&che-do=dien-tap" : "";
  // Từ 28/12/2026 việc soạn bắt đầu ở trang Soạn bài (giaoan.html); trang này là bước "Xem và sửa". Đường dẫn cũ tự chuyển.
  if (!u.qs("sua") && !u.qs("id") && u.qs("cu") !== "1" && (!u.qs("tab") || u.qs("tab") === "tao")) {
    const q = new URLSearchParams(location.search);
    q.delete("tab");
    location.replace("giaoan.html" + (q.toString() ? "?" + q : ""));
    return;
  }
  let teacher = null;
  let tab = u.qs("tab") || (u.qs("sua") ? "soan" : u.qs("bai") || u.qs("mon") ? "tao" : "cua-toi");
  let cur = null;
  let dirty = false;
  const TABS = [
    ["soan", "Xem và sửa", "edit"],
    ["giaoan", "Giáo án Word", "doc"],
    ["ppt", "PowerPoint", "slides"],
    ["in", "In phiếu", "print"],
    ["cua-toi", "Bài của tôi", "grid"]
  ];
  // Quay về trang Soạn bài, đúng bài đang mở.
  const veSoanBai = () => "giaoan.html" + (cur && cur.meta && cur.meta.gaId ? `?ga=${encodeURIComponent(cur.meta.gaId)}${dt}` : dt ? "?" + dt.slice(1) : "");
  const AI_LINKS = [
    ["Claude", "https://claude.ai/new"],
    ["ChatGPT", "https://chatgpt.com/"],
    ["Gemini", "https://gemini.google.com/app"]
  ];
  const PH_COL = { "khoi-dong": "var(--ph-kd)", "hinh-thanh": "var(--ph-ht)", "luyen-tap": "var(--ph-lt)", "van-dung": "var(--ph-vd)" };
  const icon = (n) => (L360.icon ? L360.icon(n) : "");

  /* ================= Khung trang ================= */
  function frame() {
    app.innerHTML =
      L360.shell.topbar(`${L360.shell.modeBadge()}${L360.shell.userMenu(teacher)}`, { sub: "Xem và sửa bài", nav: "giaoan" }) +
      `<main class="wrap"><div class="tabs no-print st-tabs"><button class="btn sm ghost st-back" id="stBack" title="Về trang Soạn bài">‹ Soạn bài</button>${TABS.map(([k, l, ic]) => `<button class="tab ${tab === k ? "on" : ""}" data-tab="${k}">${icon(ic)}${l}</button>`).join("")}
        <span class="spacer"></span><span id="curLbl" class="small muted ellipsis" style="max-width:380px"></span></div><div id="pane"></div></main>` +
      L360.shell.footer();
    L360.shell.bindUserMenu(teacher);
    u.$$("[data-tab]").forEach((b) => (b.onclick = () => go(b.dataset.tab)));
    u.$("#stBack").onclick = async () => {
      if (dirty) await saveDraft(true);
      location.href = veSoanBai();
    };
    render();
  }
  // Lịch sử điều hướng trong Studio: mỗi lần đổi thẻ/bước là một mục, nút Quay lại (và nút ← trình duyệt) trở về mục trước.
  let navDepth = 0;
  window.addEventListener("popstate", (e) => {
    const st0 = e.state || {};
    navDepth = Math.max(0, st0.d || 0);
    if (st0.tab) go(st0.tab, { pop: true, wiz: st0.wiz });
  });
  async function go(t, o = {}) {
    if (tab === "soan" && t !== "soan" && dirty) await saveDraft(true);
    const changedTab = t !== tab;
    tab = t;
    const q = new URLSearchParams();
    q.set("tab", t);
    if (cur) q.set("sua", cur.id);
    if (dt) q.set("che-do", "dien-tap");
    if (o.wiz) {
      try {
        const w = JSON.parse(localStorage.getItem(WKEY) || "{}");
        w.step = o.wiz;
        localStorage.setItem(WKEY, JSON.stringify(w));
      } catch (e) {}
    }
    if (!o.pop && changedTab) history.pushState({ tab: t, d: ++navDepth }, "", "?" + q.toString());
    else if (!o.pop) history.replaceState({ tab: t, d: navDepth }, "", "?" + q.toString());
    u.$$("[data-tab]").forEach((b) => b.classList.toggle("on", b.dataset.tab === t));
    render();
  }
  function render() {
    const pane = u.$("#pane");
    const lbl = u.$("#curLbl");
    if (lbl) lbl.innerHTML = cur ? `Đang mở: <b>${u.esc(Pack.label(cur) || "")}</b> ${u.esc(cur.title)}` : "";
    window.scrollTo(0, 0);
    if (tab === "cua-toi") return mine(pane);
    if (tab === "tao") return wizard(pane);
    if (tab === "soan") return editor(pane);
    if (tab === "giaoan") return khbdPane(pane);
    if (tab === "ppt") return pptPane(pane);
    if (tab === "in") return printPane(pane);
  }
  const needPack = (pane, what) => {
    pane.innerHTML = `<div class="card center" style="padding:40px"><h2>Chưa mở tiết học nào</h2><p class="muted">${what}</p>
      <div class="row" style="justify-content:center"><button class="btn primary" id="n1">${icon("spark")} Soạn bài mới</button><button class="btn" id="n2">Bài của tôi</button></div></div>`;
    u.$("#n1").onclick = () => (location.href = "giaoan.html" + (dt ? "?" + dt.slice(1) : ""));
    u.$("#n2").onclick = () => go("cua-toi");
  };

  /* ================= Tiết của tôi ================= */
  async function mine(pane) {
    pane.innerHTML = `<div class="empty">Đang tải…</div>`;
    const list = (await Lib.drafts.list(teacher)).map((p) => Pack.normalize(p));
    list.sort((a, b) => ((b.meta && b.meta.savedAt) || 0) - ((a.meta && a.meta.savedAt) || 0));
    pane.innerHTML = `<div class="row" style="margin:6px 0 16px"><div class="grow"><h1 style="margin:0">Bài của tôi</h1><p class="muted" style="margin:4px 0 0">Bản nháp riêng của thầy cô. Khi hoàn thiện, bấm <b>Đăng lên thư viện</b> để mọi giáo viên trong trường cùng dùng.</p></div>
      <a class="btn primary" id="nw" href="giaoan.html${dt ? "?" + dt.slice(1) : ""}">${icon("spark")} Soạn bài mới</a><a class="btn" href="thuvien.html${dt ? "?" + dt.slice(1) : ""}">${icon("grid")} Thư viện trường</a>
      <label class="btn">${icon("upload")} Nhập tệp .json<input type="file" accept=".json,application/json" id="imp" hidden></label></div>
      ${
        list.length
          ? `<div class="grid g3">${list
              .map((p) => {
                const ph = Pack.phaseCount(p);
                return `<article class="card st-card"><div class="row nowrap" style="align-items:flex-start">${L360.Design.preview(p.design.style, p.design.palette, Pack.label(p) || "Tiết học")}</div>
                <div class="small muted" style="margin-top:8px">${u.esc(C.subjectName(p.subjectId, p.grade) || p.subject || "")}${p.grade ? " · Lớp " + u.esc(p.grade) : ""}</div>
                <h3 class="clamp2" style="margin:2px 0 6px">${u.esc(p.title)}</h3>
                <div class="row" style="gap:4px">${L360.PHASES.map((x) => `<span class="ph-dot ${ph[x.id] || (x.id === "hinh-thanh" && p.steps.some((s) => s.phase === x.id)) ? "on" : ""}" style="--c:${PH_COL[x.id]}" title="${x.name}">${x.short}</span>`).join("")}
                  <span class="small muted">${p.steps.length} bước · ${p.steps.reduce((a, s) => a + (s.minutes || 0), 0)} phút</span>${p.meta && p.meta.publishedAt ? `<span class="pill ok">Đã đăng</span>` : ""}</div>
                <div class="row" style="margin-top:auto;padding-top:10px;gap:6px"><button class="btn sm primary" data-open="${u.esc(p.id)}">${icon("edit")} Soạn</button>
                  <a class="btn sm" href="giaovien.html?pack=${encodeURIComponent(p.id)}${dt}">${icon("play")} Dạy</a>
                  <button class="btn sm" data-go="${u.esc(p.id)}" data-t="giaoan">Giáo án</button><button class="btn sm" data-go="${u.esc(p.id)}" data-t="ppt">PPT</button>
                  <button class="btn sm ghost" data-del="${u.esc(p.id)}" title="Xoá bản nháp">✕</button></div></article>`;
              })
              .join("")}</div>`
          : `<div class="card center" style="padding:40px"><h2>Chưa có tiết học nào</h2><p class="muted">Bấm “Soạn bài mới”, chọn bài rồi nhờ trợ lý AI soạn.</p></div>`
      }`;
    u.$$("[data-open]").forEach((b) => (b.onclick = () => openPack(list.find((p) => p.id === b.dataset.open), "soan")));
    u.$$("[data-go]").forEach((b) => (b.onclick = () => openPack(list.find((p) => p.id === b.dataset.go), b.dataset.t)));
    u.$$("[data-del]").forEach(
      (b) =>
        (b.onclick = async () => {
          if (!(await u.confirm("Xoá bản nháp này? (Bản đã đăng trên thư viện trường không bị ảnh hưởng.)", "Xoá"))) return;
          await Lib.drafts.remove(b.dataset.del, teacher);
          if (cur && cur.id === b.dataset.del) cur = null;
          mine(pane);
        })
    );
    u.$("#imp").onchange = async (e) => {
      const f = e.target.files[0];
      if (!f) return;
      try {
        const v = Pack.validate(Pack.parse(await f.text()));
        if (v.errors.length) return u.toast("Tệp còn lỗi: " + v.errors[0], "bad", 5000);
        await Lib.drafts.save(v.pack, teacher);
        u.toast("Đã nhập vào tiết của tôi.", "ok");
        mine(pane);
      } catch (err) {
        u.toast("Không đọc được tệp JSON.", "bad");
      }
    };
  }
  function openPack(p, t) {
    if (!p) return;
    cur = Pack.normalize(p);
    dirty = false;
    go(t || "soan");
  }

  /* ================= Tạo tiết mới (4 bước) ================= */
  const WKEY = "l360:wiz2";
  function wizState() {
    let w = {};
    try {
      w = JSON.parse(localStorage.getItem(WKEY) || "{}");
    } catch (e) {}
    w = Object.assign({ level: "thpt", subject: (teacher.subjects || [])[0] || "lich-su", grade: 10, book: "", bai: "", so: 1, tong: 1, duration: 45, groups: 4, size: 30, acts: ["bai-giang", "o-chu", "trac-nghiem", "phieu-thoat"], qkinds: ["mcq", "tf"], style: "", palette: "", content: "", step: 1 }, w);
    const qb = u.qs("bai");
    const pm = qb && qb.match(/^ppct:((cd-)?([a-z-]+?)-(\d+)):(.+)$/);
    if (pm) Object.assign(w, { bai: qb, subject: pm[3], grade: Number(pm[4]), book: "", level: Number(pm[4]) <= 9 ? "thcs" : "thpt", src: "ppct", step: 1, so: 1 });
    else if (qb && C.lesson(qb)) {
      const l = C.lesson(qb);
      Object.assign(w, { bai: qb, subject: l.subject, grade: Number(l.grade), book: l.bookId + (l.part || ""), level: Number(l.grade) <= 9 ? "thcs" : "thpt", src: "ppct", step: 1, so: 1 });
    } else if (u.qs("mon")) Object.assign(w, { subject: u.qs("mon"), grade: Number(u.qs("lop")) || w.grade, bai: "", step: 1 });
    if (u.qs("tiet")) w.so = Math.max(1, Number(u.qs("tiet")) || 1);
    return w;
  }
  function wizard(pane) {
    const w = wizState();
    const save = () => localStorage.setItem(WKEY, JSON.stringify(Object.assign({}, w, { _pb: undefined })));
    const PP = L360.Ppct;
    let pdoc = null, pkey = "";
    // Bài trong PPCT đang chọn (theo khoá SGK hoặc khoá riêng của PPCT).
    const ppBai = () => (pdoc && w.bai ? pdoc.bai.find((b) => PP.baiKey(pdoc, b) === w.bai || (b.key && b.key === w.bai)) : null);
    const loadPpct = () => {
      const k = `${w.subject}|${w.grade}|${w.book && /^cd/.test(w.book) ? "cd" : ""}`;
      if (k === pkey) return;
      pkey = k;
      PP.forSubject(w.subject, w.grade, { cd: /^cd/.test(w.book || "") }).then((d) => {
        if (pkey !== k) return;
        pdoc = d;
        const b = ppBai();
        if (b) w.tong = b.tiet.length;
        draw();
      });
    };
    const draw = () => {
      save();
      const subj = C.subject(w.subject) || C.subjects[0];
      const grades = C.gradesFor(subj.id);
      if (!grades.includes(Number(w.grade))) w.grade = grades[0];
      w.level = Number(w.grade) <= 9 ? "thcs" : "thpt";
      loadPpct();
      if (!w.src) w.src = "ppct";
      const books = C.lessons(subj.id, w.grade);
      if (!books.find((x) => x.book.id + (x.book.part || "") === w.book)) w.book = books.length ? books[0].book.id + (books[0].book.part || "") : "";
      const bk = books.find((x) => x.book.id + (x.book.part || "") === w.book);
      const les = bk ? bk.lessons : [];
      const usePp = !!(pdoc && w.src === "ppct");
      if (w.bai && !usePp && !les.find((l) => l.key === w.bai)) {
        const other = books.find((x) => x.lessons.some((l) => l.key === w.bai));
        if (!other && !/^ppct:/.test(w.bai)) w.bai = "";
      }
      const pb = ppBai();
      if (pb) {
        w.tong = pb.tiet.length;
        if (w.so > w.tong) w.so = 1;
      }
      const lesson = w.bai && !/^ppct:/.test(w.bai) ? C.lesson(w.bai) : null;
      const caBai = w.pham !== "tiet" || w.tong <= 1; // mặc định soạn cả bài trong một lần
      const allowed = A.allowedPhases(caBai ? { so: 1, tong: 1 } : { so: w.so, tong: w.tong });
      if (!w.style) Object.assign(w, L360.Design.suggest(subj.id === "lich-su" && Number(w.grade) <= 9 ? "lsdl-ls" : subj.id));
      const stepper = [
        [1, "Bài học"],
        [2, "Hoạt động"],
        [3, "Phong cách"],
        [4, "Trợ lý AI"]
      ]
        .map(([n, l]) => `<button class="wz-s ${w.step === n ? "on" : ""} ${w.step > n ? "done" : ""}" data-step="${n}"><span>${w.step > n ? "✓" : n}</span>${l}</button>`)
        .join("");
      let body = "";
      if (w.step === 1) {
        let ch = "";
        const ppOpts = usePp
          ? pdoc.bai
              .map((b) => {
                const g = (b.chuong || "") !== ch ? `${ch !== "" ? "</optgroup>" : ""}<optgroup label="${u.esc(b.chuong || "Bài học")}">` : "";
                ch = b.chuong || "";
                const v = PP.baiKey(pdoc, b);
                return `${g}<option value="${u.esc(v)}" ${v === w.bai || (b.key && b.key === w.bai) ? "selected" : ""}>${u.esc(b.ten)} · ${b.tiet.length} tiết</option>`;
              })
              .join("") + (ch !== "" ? "</optgroup>" : "")
          : "";
        ch = "";
        const opts = les
          .map((l) => {
            const g = l.chuong !== ch ? `${ch ? "</optgroup>" : ""}<optgroup label="${u.esc(l.chuong || "Bài học")}">` : "";
            ch = l.chuong;
            return `${g}<option value="${u.esc(l.key)}" ${l.key === w.bai ? "selected" : ""}>${u.esc(l.label)}</option>`;
          })
          .join("");
        body = `<div class="grid" style="grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:18px">
          <section class="card"><h2>${pdoc && w.src === "ppct" ? "Chọn bài theo Phụ lục 1" : "Chọn bài trong SGK"}</h2>
            <div class="row" style="margin:6px 0 12px"><div class="seg">${C.levels.map((lv) => `<button class="${w.level === lv.id ? "on" : ""}" data-lv="${lv.id}">${u.esc(lv.name)}</button>`).join("")}</div></div>
            <div class="chips">${C.subjects
              .filter((s) => s.levels.includes(w.level))
              .map((s) => `<button class="chip ${s.id === subj.id ? "sel" : ""}" data-sj="${s.id}">${icon(s.icon)} ${u.esc(C.subjectName(s.id, w.level === "thcs" ? 6 : 10))}</button>`)
              .join("")}</div>
            <div class="row" style="margin:12px 0"><div class="seg">${grades.map((g) => `<button class="${Number(w.grade) === g ? "on" : ""}" data-gr="${g}">Lớp ${g}</button>`).join("")}</div>
              ${books.length > 4 ? `<select id="bkSel" aria-label="Chọn sách" style="max-width:340px">${books.map((b) => `<option value="${b.book.id + (b.book.part || "")}" ${b.book.id + (b.book.part || "") === w.book ? "selected" : ""}>${u.esc(C.bookShort(b.book))}</option>`).join("")}</select>` : books.length > 1 ? `<div class="seg">${books.map((b) => `<button class="${b.book.id + (b.book.part || "") === w.book ? "on" : ""}" data-bk="${b.book.id + (b.book.part || "")}">${u.esc(C.bookShort(b.book))}</button>`).join("")}</div>` : ""}</div>
            ${
              pdoc
                ? `<div class="row small" style="margin:-2px 0 8px;gap:8px"><span class="muted">Danh sách bài theo:</span><div class="seg sm"><button class="${usePp ? "on" : ""}" data-src="ppct">Phụ lục 1 (${u.esc(PP.yearLabel(pdoc.nam))})</button><button class="${usePp ? "" : "on"}" data-src="sgk">Mục lục SGK</button></div><a class="small" href="ppct.html?nam=${u.esc(pdoc.nam)}&bang=${u.esc(pdoc.id)}${dt ? "&che-do=dien-tap" : ""}" target="_blank">Xem Phụ lục 1 ↗</a></div>`
                : `<p class="small muted" style="margin:-2px 0 8px">Môn – lớp này chưa có Phụ lục 1 của tổ: chọn theo mục lục SGK. <a href="ppct.html${dt ? "?che-do=dien-tap" : ""}" target="_blank">Trang Phụ lục 1 ↗</a></p>`
            }
            ${
              usePp
                ? `<label class="field">Bài (theo Phụ lục 1)<select id="bai"><option value="">– Chọn bài –</option>${ppOpts}</select></label>`
                : les.length
                ? `<label class="field">Bài<select id="bai"><option value="">– Chọn bài –</option>${opts}${ch ? "</optgroup>" : ""}</select></label>`
                : `<p class="muted">Sách này chưa có mục lục trong dữ liệu – thầy cô vẫn có thể soạn bằng cách nhập tên bài.</p><label class="field">Tên bài<input type="text" id="baiTen" value="${u.esc(w.baiTen || "")}"></label>`
            }
            ${pb && !lesson ? `<div class="card flat st-lesson"><div class="small muted">Bài riêng trong Phụ lục 1 của tổ${pb.chuong ? " · " + u.esc(pb.chuong) : ""}</div><b>${u.esc(pb.ten)}</b></div>` : ""}
            ${lesson ? `<div class="card flat st-lesson"><div class="small muted">${u.esc(lesson.bookTitle || "")}${lesson.chuong ? " · " + u.esc(lesson.chuong) : ""}</div><b>${u.esc(lesson.label)}</b>
              <div class="row small" style="margin-top:6px">${lesson.trang ? `<span>Trang ${lesson.trang}</span>` : ""}${C.lessonUrl(lesson) ? `<a href="${u.esc(C.lessonUrl(lesson))}" target="_blank" rel="noopener">${icon("sgk")} Mở SGK đúng trang ↗</a>` : ""}${
                C.eduVideos(lesson).length ? `<span class="pill accent">${C.eduVideos(lesson).length} video EduHistory</span>` : ""
              }</div></div>` : ""}</section>
          <section class="card"><h2>Tiết học</h2>
            ${w.tong > 1 ? `<div class="seg" style="margin-bottom:10px"><button data-pham="bai" class="${caBai ? "on" : ""}">Soạn cả bài (${w.tong} tiết)</button><button data-pham="tiet" class="${caBai ? "" : "on"}">Chỉ một tiết</button></div>` : ""}
            ${
              pb
                ? `<p class="small muted" style="margin:0 0 8px">Theo Phụ lục 1 (${u.esc(PP.yearLabel(pdoc.nam))}): bài dạy <b>${PP.tietText(pb)}</b>.${caBai ? "" : " Chọn tiết cần soạn:"}</p>
              <div class="st-tiets">${pb.tiet
                .map((t, i) => `<button class="st-tiet ${caBai || w.so === i + 1 ? "on" : ""}" data-thu="${i + 1}"><b>Tiết ${i + 1}/${pb.tiet.length}</b><span>Tiết ${t.so} theo PPCT${t.tuan ? ` · tuần ${t.tuan}` : ""}</span></button>`)
                .join("")}</div>
              ${(() => {
                const t = pb.tiet[w.so - 1] || pb.tiet[0];
                return `<div class="card flat st-ppct">${t.ten ? `<b>${u.esc(t.ten)}</b><br>` : ""}${t.noiDung ? `<span class="small"><b>Gợi ý nội dung tiết (Phụ lục 1):</b> ${u.esc(t.noiDung)}</span>` : `<span class="small muted">Phụ lục 1 không ghi nội dung riêng cho tiết này.</span>`}
                  <div class="tiny muted" style="margin-top:4px">Năng lực số, năng lực AI và thiết bị dạy học sẽ được xây dựng theo chính giáo án soạn ra (đúng khung TT 02/2025 và QĐ 2422).</div></div>`;
              })()}
              <div class="grid g2" style="margin-top:10px"><label class="field">Thời lượng (phút)<input type="number" id="dur" value="${w.duration}"></label><label class="field">Số nhóm<input type="number" min="2" max="6" id="grp" value="${w.groups}"></label></div>`
                : `<div class="grid g2"><label class="field">Tiết thứ<input type="number" min="1" id="so" value="${w.so}"></label><label class="field">Bài có tổng số tiết<input type="number" min="1" id="tong" value="${w.tong}"></label>
              <label class="field">Thời lượng (phút)<input type="number" id="dur" value="${w.duration}"></label><label class="field">Số nhóm<input type="number" min="2" max="6" id="grp" value="${w.groups}"></label></div>`
            }
            <p class="small st-rule">Mỗi bài chỉ có <b>1 khởi động</b> (ở tiết đầu), <b>1 luyện tập</b> và <b>1 vận dụng</b> (ở tiết cuối). ${caBai ? "Trợ lý AI tự chia các pha vào từng tiết." : `Tiết ${w.so}/${w.tong} dùng các pha: <b>${allowed.map((x) => L360.phase(x).name).join(" · ")}</b>.`}</p>
            <label class="field">${pb ? "Ghi chú thêm cho tiết này (không bắt buộc)" : "Nội dung tiết này (không bắt buộc)"}<textarea id="ct" rows="3" placeholder="${pb ? "Nội dung tiết đã lấy theo Phụ lục 1; ghi thêm trọng tâm, tư liệu muốn dùng…" : "Ví dụ: mục 1 và 2 của bài; trọng tâm…"}">${u.esc(w.content || "")}</textarea></label></section></div>`;
      } else if (w.step === 2) {
        body = `<section class="card"><div class="row"><h2 class="grow" style="margin:0">Tích chọn hoạt động ${caBai ? "cho cả bài" : `cho tiết ${w.so}/${w.tong}`}</h2><span class="small muted">Đã chọn ${w.acts.filter((id) => (A.ACTS.find((a) => a.id === id) || {}).phase && allowed.includes(A.ACTS.find((a) => a.id === id).phase)).length + (w.acts.includes("bai-giang") ? 0 : 1)} hoạt động</span></div>
          <p class="small muted">Trợ lý AI dựng đúng các hoạt động được chọn. Khởi động, luyện tập, vận dụng: chọn <b>1</b> hoạt động mỗi pha (nhiều câu hỏi gộp trong một hoạt động).</p>
          <div class="st-acts">${L360.PHASES.map((ph) => {
            const ok = allowed.includes(ph.id);
            const list = A.ACTS.filter((a) => a.phase === ph.id);
            return `<div class="st-ph ${ok ? "" : "off"}" style="--c:${PH_COL[ph.id]}"><div class="st-ph-h"><span>${ph.short}</span>${ph.name}${ok ? "" : `<em>không thuộc tiết này</em>`}</div>${list
              .map((a) => {
                const on = a.always || w.acts.includes(a.id);
                return `<label class="st-act ${on ? "on" : ""} ${!ok ? "dis" : ""}"><input type="${ph.id === "hinh-thanh" ? "checkbox" : "radio"}" name="act-${ph.id}" data-act="${a.id}" ${on ? "checked" : ""} ${a.always || !ok ? "disabled" : ""}>
                  <span><b>${u.esc(a.label)}</b><small>${u.esc(a.hint)}</small></span></label>`;
              })
              .join("")}${ph.id !== "hinh-thanh" && ok ? `<button class="btn sm ghost" data-none="${ph.id}">Bỏ chọn</button>` : ""}</div>`;
          }).join("")}</div>
          ${w.acts.includes("trac-nghiem") && allowed.includes("luyen-tap") ? `<div class="row" style="margin-top:12px"><b class="small">Dạng câu hỏi trắc nghiệm:</b>${A.QKINDS.map(([k, l]) => `<label class="chip ${w.qkinds.includes(k) ? "sel" : ""}"><input type="checkbox" data-qk="${k}" ${w.qkinds.includes(k) ? "checked" : ""} hidden>${u.esc(l)}</label>`).join("")}</div>` : ""}</section>`;
      } else if (w.step === 3) {
        const sug = L360.Design.suggest(subj.id === "lich-su" && Number(w.grade) <= 9 ? "lsdl-ls" : subj.id);
        body = `<section class="card"><div class="row"><h2 class="grow" style="margin:0">Phong cách trình bày</h2><button class="btn sm" id="sug">Gợi ý cho môn ${u.esc(subj.name)}</button></div>
          <p class="small muted">Áp dụng cho màn chiếu, máy học sinh, bài giảng PowerPoint. Đổi lại bất cứ lúc nào trong trình soạn.</p>
          <div class="grid g4 st-styles">${L360.Design.styles
            .map((s) => `<button class="st-style ${s.id === w.style ? "on" : ""}" data-style="${s.id}">${L360.Design.preview(s.id, s.id === w.style ? w.palette : s.palette, s.name)}<b>${u.esc(s.name)}${s.id === sug.style ? ` <span class="pill accent">gợi ý</span>` : ""}</b><small>${u.esc(s.hint)}</small></button>`)
            .join("")}</div>
          <h3 style="margin-top:18px">Bảng màu</h3><div class="st-pals">${L360.Design.palettes
            .map((p) => `<button class="st-pal ${p.id === w.palette ? "on" : ""}" data-pal="${p.id}" title="${u.esc(p.hint)}"><span class="sw"><i style="background:${p.accent}"></i><i style="background:${p.soft}"></i><i style="background:${p.bg}"></i></span><span class="tx"><b>${u.esc(p.name)}</b><small>${u.esc(p.hint)}</small></span></button>`)
            .join("")}</div></section>`;
      } else {
        body = `<div class="grid" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:18px">
          <section class="card"><h2>1. Gửi cho trợ lý AI</h2>
            <div class="ml-ra"><div><b>${icon("doc")} Giáo án Word</b><span>đúng mẫu CV 5512</span></div><div><b>${icon("slides")} PowerPoint</b><span>có hiệu ứng, dạy offline</span></div><div><b>${icon("play")} Tiết học tương tác</b><span>học sinh làm trên máy</span></div></div>
            <p class="small muted" style="margin:8px 0">Một lời nhắc, một câu trả lời: ra cả ba, khớp nhau từng hoạt động. Lời nhắc đã có đặc thù môn <b>${u.esc(C.subjectName(subj.id, w.grade))}</b>.</p>
            <ol class="small st-ol"><li>Bấm <b>Sao chép lời nhắc</b>.</li><li>Dán vào Claude, ChatGPT hoặc Gemini rồi gửi. Nên đính kèm SGK của bài (PDF, ảnh) hoặc giáo án cũ; không có thì cứ gửi.</li><li>Sao chép toàn bộ câu trả lời, dán vào ô bên phải.</li></ol>
            <div class="row"><button class="btn primary" id="copyP">${icon("copy")} Sao chép lời nhắc</button>${AI_LINKS.map(([n, l]) => `<a class="btn sm" href="${l}" target="_blank" rel="noopener">${n} ↗</a>`).join("")}</div>
            <label class="field" style="margin-top:12px">Yêu cầu thêm <span class="hint">không bắt buộc</span><textarea id="yc" rows="2" placeholder="Ví dụ: tăng trò chơi, dùng tư liệu địa phương Bắc Ninh, học sinh yếu môn này…">${u.esc(w.yc || "")}</textarea></label>
            <details style="margin-top:6px"><summary class="small">Xem lời nhắc</summary><pre id="pv" class="st-pre"></pre></details>
            <hr><button class="btn" id="blank">Không dùng AI – tạo khung từ các hoạt động đã chọn</button></section>
          <section class="card"><h2>2. Dán kết quả</h2><textarea id="res" rows="12" placeholder="Dán câu trả lời của trợ lý AI (có khối \`\`\`json … \`\`\`) vào đây…"></textarea>
            <div class="row" style="margin-top:10px"><button class="btn primary" id="check">Dựng giáo án, PowerPoint, tiết học</button><span class="small muted" id="timer"></span></div><div id="out" style="margin-top:12px"></div></section></div>`;
      }
      pane.innerHTML = `<div class="wz">${stepper}</div>${body}<div class="row" style="margin-top:16px">${w.step > 1 ? `<button class="btn" id="prev">‹ Quay lại</button>` : ""}<span class="spacer"></span>${
        w.step < 4 ? `<button class="btn primary lg" id="next">Tiếp tục ›</button>` : ""
      }</div>`;
      bind();
    };
    const opts = () => {
      const subj = C.subject(w.subject);
      const lesson = w.bai && !/^ppct:/.test(w.bai) ? C.lesson(w.bai) : null;
      const pb = ppBai();
      const pinfo = pb ? PP.infoFor(pdoc, pb, Number(w.so) || 1) : null;
      w._pb = pb || null;
      return {
        subjectId: w.subject,
        subject: C.subjectName(w.subject, w.grade),
        grade: String(w.grade),
        book: lesson ? lesson.bookTitle : "",
        bai: lesson
          ? { key: lesson.key, so: lesson.so, ten: lesson.ten, trang: lesson.trang, chuong: lesson.chuong }
          : pb
          ? { key: PP.baiKey(pdoc, pb), so: ((pb.ten.match(/^Bài\s*(\d+)/i) || [])[1] || ""), ten: pb.ten.replace(/^Bài\s*\d+\s*[.:]\s*/i, ""), chuong: pb.chuong }
          : { key: "", so: "", ten: w.baiTen || "" },
        tiet: { so: Number(w.so) || 1, tong: pb ? pb.tiet.length : Math.max(Number(w.so) || 1, Number(w.tong) || 1) },
        ppct: pinfo,
        duration: Number(w.duration) || 45,
        groups: Number(w.groups) || 4,
        size: Number(w.size) || 30,
        acts: w.acts,
        qkinds: w.qkinds,
        design: { style: w.style, palette: w.palette },
        videos: lesson ? C.eduVideos(lesson) : [],
        content: [pinfo && pinfo.noiDung ? pinfo.noiDung : "", w.content || ""].filter(Boolean).join(" – "),
        // Bài đầu tiên của một chủ đề/chương → tiết 1 có thêm trang mở đầu chủ đề.
        firstOfTopic: (() => {
          try {
            if (lesson && lesson.chuong) {
              const all = C.lessons(w.subject, w.grade).flatMap((x) => x.lessons);
              const f = all.find((l) => l.chuong === lesson.chuong);
              return f && f.key === lesson.key ? lesson.chuong : "";
            }
            if (pb && pb.chuong) {
              const i = pdoc.bai.indexOf(pb);
              return i === 0 || (pdoc.bai[i - 1] || {}).chuong !== pb.chuong ? pb.chuong : "";
            }
          } catch (e) {}
          return "";
        })(),
        _subj: subj
      };
    };
    const bind = () => {
      u.$$("[data-step]").forEach((b) => (b.onclick = () => ((w.step = Number(b.dataset.step)), history.pushState({ tab: "tao", wiz: w.step, d: ++navDepth }, "", location.search), draw())));
      const nx = u.$("#next");
      if (nx)
        nx.onclick = () => {
          if (w.step === 1 && !w.bai && !w.baiTen) return u.toast("Hãy chọn bài.", "bad");
          w.step++;
          history.pushState({ tab: "tao", wiz: w.step, d: ++navDepth }, "", location.search);
          draw();
        };
      const pv = u.$("#prev");
      if (pv) pv.onclick = () => (navDepth > 0 && history.state && history.state.wiz ? history.back() : (w.step--, draw()));
      u.$$("[data-lv]").forEach((b) => (b.onclick = () => ((w.level = b.dataset.lv), (w.grade = b.dataset.lv === "thcs" ? 6 : 10), (w.bai = ""), (w.style = ""), draw())));
      u.$$("[data-sj]").forEach((b) => (b.onclick = () => ((w.subject = b.dataset.sj), (w.bai = ""), (w.book = ""), (w.style = ""), draw())));
      u.$$("#pane [data-gr]").forEach((b) => (b.onclick = () => ((w.grade = Number(b.dataset.gr)), (w.bai = ""), (w.book = ""), draw())));
      if (u.$("#bkSel")) u.$("#bkSel").onchange = (e) => ((w.book = e.target.value), (w.bai = ""), draw());
      u.$$("[data-bk]").forEach((b) => (b.onclick = () => ((w.book = b.dataset.bk), (w.bai = ""), draw())));
      const sel = u.$("#bai");
      if (sel) sel.onchange = () => ((w.bai = sel.value), (w.so = 1), draw());
      u.$$("[data-src]").forEach((b) => (b.onclick = () => ((w.src = b.dataset.src), draw())));
      u.$$("[data-thu]").forEach((b) => (b.onclick = () => ((w.so = Number(b.dataset.thu)), (w.pham = "tiet"), draw())));
      u.$$("[data-pham]").forEach((b) => (b.onclick = () => ((w.pham = b.dataset.pham), draw())));
      const bt = u.$("#baiTen");
      if (bt) bt.oninput = () => ((w.baiTen = bt.value), save());
      [
        ["#so", "so"],
        ["#tong", "tong"],
        ["#dur", "duration"],
        ["#grp", "groups"]
      ].forEach(([id, k]) => {
        const el = u.$(id);
        if (el)
          el.onchange = () => {
            w[k] = Math.max(1, Number(el.value) || 1);
            if (k === "so" && w.so > w.tong) w.tong = w.so;
            draw();
          };
      });
      const ct = u.$("#ct");
      if (ct) ct.oninput = () => ((w.content = ct.value), save());
      u.$$("[data-act]").forEach(
        (el) =>
          (el.onchange = () => {
            const a = A.ACTS.find((x) => x.id === el.dataset.act);
            if (a.phase !== "hinh-thanh") w.acts = w.acts.filter((id) => (A.ACTS.find((x) => x.id === id) || {}).phase !== a.phase);
            if (el.checked) w.acts.push(a.id);
            else w.acts = w.acts.filter((id) => id !== a.id);
            w.acts = [...new Set(w.acts)];
            draw();
          })
      );
      u.$$("[data-none]").forEach((b) => (b.onclick = () => ((w.acts = w.acts.filter((id) => (A.ACTS.find((x) => x.id === id) || {}).phase !== b.dataset.none)), draw())));
      u.$$("[data-qk]").forEach(
        (el) =>
          (el.onchange = () => {
            w.qkinds = el.checked ? [...new Set(w.qkinds.concat(el.dataset.qk))] : w.qkinds.filter((k) => k !== el.dataset.qk);
            if (!w.qkinds.length) w.qkinds = ["mcq"];
            draw();
          })
      );
      u.$$("[data-style]").forEach((b) => (b.onclick = () => ((w.style = b.dataset.style), (w.palette = L360.Design.style(w.style).palette), draw())));
      u.$$("[data-pal]").forEach((b) => (b.onclick = () => ((w.palette = b.dataset.pal), draw())));
      const sg = u.$("#sug");
      if (sg) sg.onclick = () => ((w.style = ""), draw());
      if (w.step === 4) {
        const o = opts();
        const text = () => loiNhac(o, w);
        u.$("#pv").textContent = text();
        u.$("#yc").oninput = (e) => ((w.yc = e.target.value), save(), (u.$("#pv").textContent = text()));
        u.$("#copyP").onclick = async () => {
          const ok = await u.copy(text());
          localStorage.setItem("l360:aiStart", String(Date.now()));
          u.toast(ok ? "Đã sao chép. Dán vào trợ lý AI (kèm SGK hoặc giáo án cũ nếu có)." : "Không sao chép được – mở “Xem lời nhắc” để chép tay.", ok ? "ok" : "bad");
        };
        u.$("#blank").onclick = () => startPack(skeleton(o), Object.assign(o, w.pham !== "tiet" && o.tiet.tong > 1 ? { tiet: { so: 1, tong: o.tiet.tong } } : {}), false);
        u.$("#check").onclick = () => nhanKetQua(o, w);
      }
    };
    draw();
  }
  // Khung tiết học không cần AI: lấy mẫu của các hoạt động đã chọn.
  function skeleton(o) {
    const allowed = A.allowedPhases(o.tiet);
    const steps = [];
    A.ACTS.filter((a) => (a.always || o.acts.includes(a.id)) && allowed.includes(a.phase)).forEach((a) => {
      const types = a.id === "nhom" ? ["groupwork", "expo"] : [a.type];
      types.forEach((t) => {
        const s = L360.types[t].template();
        s.id = "s" + u.uid(4);
        s.phase = a.phase;
        if (a.mode) (s.mode = a.mode), (s.title = a.label);
        if (a.id === "bai-giang") s.title = "Tìm hiểu kiến thức mới";
        steps.push(s);
      });
    });
    const order = { "khoi-dong": 0, "hinh-thanh": 1, "luyen-tap": 2, "van-dung": 3 };
    steps.sort((a, b) => order[a.phase] - order[b.phase]);
    return { title: o.bai.ten || "Tiết học mới", steps };
  }
  /* ---------- Một lời nhắc → giáo án Word + PowerPoint + tiết học tương tác ---------- */
  function loiNhac(o, w) {
    const K = L360.Khbd;
    const mot = w.pham === "tiet" && o.tiet.tong > 1;
    const allowed = A.allowedPhases(mot ? o.tiet : { so: 1, tong: 1 });
    const acts = A.ACTS.filter((a) => !a.always && (o.acts || []).includes(a.id) && allowed.includes(a.phase));
    const co = new Set(["crossword", "match", "order", "flash", "wheel", "stance", "kwl", "poll2", "quiz"]); // đã có mẫu trong quy tắc chung
    const them = [...new Set(acts.flatMap((a) => (a.id === "nhom" ? ["groupwork", "expo"] : a.id === "ghep-sap" ? [] : [a.type])))].filter((t) => !co.has(t));
    const kinds = (o.qkinds || []).map((k) => (A.QKINDS.find((x) => x[0] === k) || [k, k])[1]);
    const pd = o.ppct;
    const noiDung = [mot ? "" : arrT(w._pb).filter(Boolean).join("; "), o.content].filter(Boolean).join(" – ");
    return K.prompt({
      slides: true,
      subject: o.subject,
      subjectId: o.subjectId,
      grade: o.grade,
      book: o.book,
      bai: o.bai,
      tong: o.tiet.tong,
      tiet: o.tiet,
      motTiet: mot,
      duration: o.duration,
      groups: o.groups,
      size: o.size,
      ppct: pd ? (mot ? String(pd.so) : (pd.cacTiet || []).join(", ")) : "",
      tuan: pd && pd.tuan ? String(pd.tuan) : "",
      giaoVien: teacher.name || "",
      noiDung,
      extra: [w.yc, o.firstOfTopic ? `Đây là bài mở đầu "${o.firstOfTopic}".` : "", (o.videos || []).length ? `Video EduHistory có sẵn của bài (dùng khối {"kind":"video","edu":"mã"}): ${o.videos.map((v) => `${v.ma} – ${v.ten}`).join("; ")}.` : ""].filter(Boolean).join(" "),
      hoatDong:
        acts.map((a) => `- ${L360.phase(a.phase).name}: ${a.ask}${a.kinds && kinds.length ? ` gồm các dạng: ${kinds.join(", ")}` : ""}.`).join("\n") +
        (them.length ? `\nMẫu dữ liệu của các hoạt động trên (đặt trong "tuongTac", không cần "id"):\n${A.catalog(them)}` : "")
    });
  }
  const arrT = (pb) => (pb && pb.tiet ? pb.tiet.map((t, i) => (t.noiDung ? `tiết ${i + 1}: ${t.noiDung}` : "")) : []);
  let kqPacks = null;
  function nhanKetQua(o, w) {
    const K = L360.Khbd;
    const out = u.$("#out");
    let r;
    try {
      r = L360.DocAI.read(u.$("#res").value);
    } catch (e) {
      out.innerHTML = `<p class="pill bad" style="white-space:normal">${u.esc(e.message || "Không đọc được.")} Hãy sao chép cả khối \`\`\`json … \`\`\`.</p>`;
      return;
    }
    const loai = L360.DocAI.loai(r.value);
    const nut = (id, t) => `<button class="btn sm primary" id="${id}">${icon("copy")} ${t}</button>`;
    const catGiua = r.cut ? `<div class="card flat" style="border-color:var(--bad)"><b style="color:var(--bad)">Câu trả lời bị cắt giữa chừng</b><p class="small" style="margin:4px 0 8px">Gửi câu “viết tiếp” cho AI, rồi dán phần trả lời mới xuống dưới nội dung đang có trong ô và bấm dựng lại.</p>${nut("tiep", "Sao chép câu viết tiếp")}</div>` : "";
    const ganTiep = () => u.$("#tiep") && (u.$("#tiep").onclick = async () => (await u.copy(L360.DocAI.vietTiep(r.tail))) && u.toast("Đã sao chép – dán tiếp vào cuộc trò chuyện với AI.", "ok"));
    if (loai === "pack") {
      const v = Pack.validate(r.value);
      if (!v.errors.length && !r.cut) return startPack(r.value, o, true);
      out.innerHTML = `${catGiua}${v.errors.length ? `<div class="card flat" style="border-color:var(--bad)"><b style="color:var(--bad)">${v.errors.length} lỗi cần sửa</b><ul class="small">${v.errors.map((e) => `<li>${u.esc(e)}</li>`).join("")}</ul><div class="row">${nut("fix", "Sao chép lời nhắc sửa lỗi")}<button class="btn sm" id="force">Vẫn mở để tự sửa</button></div></div>` : ""}`;
      ganTiep();
      if (u.$("#fix")) u.$("#fix").onclick = async () => (await u.copy(A.fixPrompt(v.errors, v.warnings))) && u.toast("Đã sao chép – dán tiếp vào cuộc trò chuyện với trợ lý AI.", "ok");
      if (u.$("#force")) u.$("#force").onclick = () => startPack(r.value, o, true);
      return;
    }
    if (loai !== "khbd") {
      out.innerHTML = `${catGiua}<p class="pill bad" style="white-space:normal">Đọc được JSON nhưng không phải giáo án của Lesson 360°. Hãy dùng đúng lời nhắc ở bên trái.</p>`;
      return ganTiep();
    }
    // Bị cắt: chưa dựng, chưa lưu gì – chờ phần viết tiếp (hoặc thầy cô chọn dùng tạm phần đã nhận).
    if (r.cut && !o.dungTam) {
      out.innerHTML = catGiua + `<button class="btn sm ghost" id="tam">Vẫn dựng từ phần đã nhận</button>`;
      u.$("#tam").onclick = () => nhanKetQua(Object.assign({}, o, { dungTam: true }), w);
      return ganTiep();
    }
    const v = K.validate(r.value);
    const mot = w.pham === "tiet" && o.tiet.tong > 1;
    let built;
    try {
      built = K.toPacks(r.value, { subjectId: o.subjectId, subject: o.subject, grade: o.grade, bai: { key: o.bai.key || "", so: o.bai.so || "", ten: o.bai.ten || "" }, chude: o.firstOfTopic || "", ppct: o.ppct ? (mot ? [o.ppct.so] : o.ppct.cacTiet || []) : [], tuan: o.ppct && o.ppct.tuan ? [o.ppct.tuan] : [] });
    } catch (e) {
      out.innerHTML = `${catGiua}<p class="pill bad" style="white-space:normal">Không dựng được: ${u.esc(e.message || e)}</p>`;
      return ganTiep();
    }
    const t0 = Number(localStorage.getItem("l360:aiStart"));
    built.packs = built.packs.map((p, i) => {
      if (mot) p.tiet = { so: o.tiet.so, tong: o.tiet.tong };
      if (o.ppct && o.ppct.nam) p.ppct = Object.assign({}, o.ppct, { khac: undefined, so: mot ? o.ppct.so : (o.ppct.cacTiet || [])[i] });
      if (p.ppct) delete p.ppct.khac;
      p.duration = o.duration;
      p.design = Object.assign({}, o.design);
      p.meta = Object.assign({}, p.meta, { madeWithAI: true, authorUid: teacher.uid, authorName: teacher.name || "" }, t0 ? { prepMinutes: Math.max(1, Math.round((Date.now() - t0) / 60000)) } : {});
      return p;
    });
    kqPacks = built.packs;
    const rp = K.report(built.k, built.packs);
    const slides = L360.Pptx.plan(built.packs).slides.length;
    const loi = v.errors.concat(rp.filter((x) => x.ok === false).map((x) => x.t));
    out.innerHTML = `${catGiua}<div class="ml-kq"><div class="ml-h">${icon("check")}<div><b>${u.esc(built.k.tenBai || o.bai.ten)}</b><span>${built.packs.length} tiết · ${slides} trang chiếu · ${built.packs.reduce((a, p) => a + p.steps.length, 0)} hoạt động</span></div></div>
      <div class="ml-n"><button class="btn primary" id="mlW">${icon("download")} Giáo án Word</button><button class="btn primary" id="mlP" disabled>${icon("slides")} PowerPoint</button></div>
      <div class="ml-t">${built.packs.map((p, i) => `<button class="btn" data-mo="${i}">${icon("play")} Mở tiết ${p.tiet.so}${p.tiet.tong > 1 ? "/" + p.tiet.tong : ""}: sửa, dạy tương tác</button>`).join("")}</div>
      <div class="small muted" id="mlS">Đang lưu vào “Bài của tôi”…</div>
      <div class="ga-rp">${rp.map((x) => `<div class="${x.ok ? "ok" : x.ok === false ? "bad" : "warn"}">${x.ok ? "✓" : x.ok === false ? "✕" : "!"} ${u.esc(x.t)}</div>`).join("")}${v.errors.map((e) => `<div class="bad">✕ ${u.esc(e)}</div>`).join("")}${L360.DocAI.daSua(r.fixes) ? `<div class="ok">✓ Đã tự sửa lỗi định dạng của AI: ${u.esc(L360.DocAI.daSua(r.fixes))}</div>` : ""}</div>
      ${loi.length ? `<div class="row">${nut("fix", "Sao chép lời nhắc sửa lỗi")}</div>` : ""}</div>`;
    ganTiep();
    if (u.$("#fix")) u.$("#fix").onclick = async () => (await u.copy(K.fixPrompt(loi))) && u.toast("Đã sao chép – dán tiếp vào cuộc trò chuyện với AI.", "ok");
    const packs = kqPacks;
    const moRoi = new Set(); // tiết đã mở trong trình soạn: không ghi đè
    const tt = (t) => u.$("#mlS") && kqPacks === packs && (u.$("#mlS").textContent = t);
    const luu = (async () => {
      for (const p of packs) {
        const s = await Lib.drafts.save(p, teacher);
        p.id = s.id;
      }
    })().catch((e) => tt("Chưa lưu được vào “Bài của tôi”: " + (e.message || e)));
    const anh = luu.then(async () => {
      let tim = 0, thieu = 0;
      for (const p of packs) {
        const k = await L360.Images.autoFill(p, (i, n) => tt(`Đang kiểm tra và tìm ảnh minh hoạ, tiết ${p.tiet.so}: ${i}/${n}…`)).catch(() => null);
        if (k) (tim += (k.verified || 0) + (k.found || 0)), (thieu += k.missing || 0);
        if (!moRoi.has(p.id)) await Lib.drafts.save(p, teacher).catch(() => null);
      }
      tt(`Đã lưu vào “Bài của tôi”. ${tim} ảnh minh hoạ${thieu ? `, còn ${thieu} chỗ chưa có ảnh (chọn ảnh trong trình soạn)` : ""}.`);
      if (u.$("#mlP")) u.$("#mlP").disabled = false;
    });
    const ten = (loai2) => {
      const p0 = packs[0];
      const t = K.edocName({ lop: p0.grade, mon: p0.subjectId, monTen: p0.subject, tuan: o.ppct && o.ppct.tuan ? String(o.ppct.tuan) : "", tiet: packs.map((p) => p.meta && p.meta.ppct).filter(Boolean).join(", "), tenBai: o.bai.ten || built.k.tenBai, gv: built.k.giaoVien || teacher.name || "", v: 1 });
      return loai2 === "ppt" ? t.replace(/_KHBD_/, "_BaiGiang_") + ".pptx" : t + ".docx";
    };
    const ban = async (b, f) => {
      b.disabled = true;
      try {
        await f();
      } catch (e) {
        u.toast(e.message || String(e), "bad", 6000);
      }
      b.disabled = false;
    };
    u.$("#mlW").onclick = (e) => ban(e.currentTarget, () => K.download(built.k, ten("w")));
    u.$("#mlP").onclick = (e) => ban(e.currentTarget, async () => (await anh, tt("Đang dựng PowerPoint…"), await L360.Pptx.download(packs, { fileName: ten("ppt") }), tt("Đã tải PowerPoint.")));
    u.$$("[data-mo]", out).forEach((b) => (b.onclick = async () => {
      const p = packs[Number(b.dataset.mo)];
      await luu;
      moRoi.add(p.id);
      openPack(p, "soan");
      // Ảnh tìm xong sau khi đã mở trình soạn: chỉ điền vào chỗ còn trống, không đụng phần thầy cô đang sửa.
      anh.then(() => {
        if (!cur || cur.id !== p.id) return;
        const co = L360.Images.slots(p).map((x) => x.block).filter((x) => x.src);
        let n = 0;
        L360.Images.slots(cur).forEach(({ block }) => {
          const m = !block.src || !block.verified ? co.find((x) => (x.query || x.caption) === (block.query || block.caption) && (x.caption || "") === (block.caption || "")) : null;
          if (m && m.src !== block.src) Object.assign(block, { src: m.src, credit: m.credit, page: m.page, verified: m.verified, auto: m.auto }), n++;
        });
        if (n) changed(), tab === "soan" && drawSteps();
      });
    }));
    localStorage.removeItem("l360:aiStart");
  }
  async function startPack(raw, o, ai) {
    const p = Object.assign({}, raw);
    p.subjectId = o.subjectId;
    p.subject = o.subject;
    p.grade = o.grade;
    p.bai = Object.assign({}, o.bai, { trang: undefined, chuong: undefined });
    delete p.bai.trang;
    delete p.bai.chuong;
    p.tiet = o.tiet;
    if (o.ppct) {
      p.ppct = Object.assign({}, o.ppct);
      delete p.ppct.khac;
    }
    p.duration = o.duration;
    p.design = Object.assign({}, o.design, raw.design && raw.design.style ? {} : {});
    p.meta = Object.assign({}, p.meta, { madeWithAI: !!ai, authorUid: teacher.uid, authorName: teacher.name || "" });
    const t0 = Number(localStorage.getItem("l360:aiStart"));
    if (ai && t0) p.meta.prepMinutes = Math.max(1, Math.round((Date.now() - t0) / 60000));
    p.id = "";
    cur = Pack.normalize(p);
    cur.id = u.slug(`${cur.subjectId}-${cur.grade}-bai${cur.bai.so || ""}-tiet${cur.tiet.so}`).slice(0, 50) + "-" + u.uid(4).toLowerCase();
    await saveDraft(true);
    dirty = false;
    u.toast(ai ? "Đã nhận tiết học từ trợ lý AI. Đang tìm ảnh minh hoạ…" : "Đã tạo khung tiết học.", "ok");
    go("soan");
    if (ai) autoImages(true);
  }

  /* ================= Trình soạn ================= */
  let openStep = 0;
  let openPage = 0;
  function editor(pane) {
    if (!cur) return needPack(pane, "Mở một tiết trong “Bài của tôi”, nhân bản từ Thư viện trường, hoặc soạn bài mới.");
    const p = cur;
    const subjOpts = C.subjects.map((s) => `<option value="${s.id}" ${s.id === p.subjectId ? "selected" : ""}>${u.esc(s.name)}</option>`).join("");
    pane.innerHTML = `<div class="st-ed">
      <div class="col" style="min-width:0">
        <section class="card"><div class="row"><span class="grow">${p.bai.key ? `<span class="pill accent">${u.esc(Pack.label(p))}</span>` : `<b>Tiết học</b>`}</span><button class="btn sm" id="undo" title="Hoàn tác (Ctrl/⌘ + Z)">↶ Hoàn tác</button><button class="btn sm" id="redo" title="Làm lại (Ctrl/⌘ + Shift + Z)">↷ Làm lại</button></div>
          <label class="field" style="margin-top:8px">Tên tiết học<input class="st-title" data-pk="title" value="${u.esc(p.title)}"></label>
          <details class="st-more" id="info" ${infoOpen ? "open" : ""}><summary><b>Thông tin chung</b> <span class="small muted">môn, lớp, bài, thời lượng, nhóm, mục tiêu</span></summary>
          <div class="grid g2" style="margin-top:10px">
            <label class="field">Môn<select data-pk="subjectId">${subjOpts}</select></label><label class="field">Lớp<input data-pk="grade" value="${u.esc(p.grade)}"></label>
            <label class="field">Bài số<input data-pk="bai.so" value="${u.esc(p.bai.so || "")}"></label><label class="field">Tên bài<input data-pk="bai.ten" value="${u.esc(p.bai.ten || "")}"></label>
            <label class="field">Tiết thứ<input type="number" min="1" data-pk="tiet.so" value="${p.tiet.so}"></label><label class="field">Tổng số tiết của bài<input type="number" min="1" data-pk="tiet.tong" value="${p.tiet.tong}"></label>
            <label class="field">Thời lượng (phút)<input type="number" data-pk="duration" value="${p.duration}"></label>
            <label class="field">Tên nhóm (cách nhau dấu phẩy)<input data-pk="groups" value="${u.esc((p.groups || []).map((g) => g.name).join(", "))}" placeholder="Nhóm 1, Nhóm 2…"></label></div>
          <label class="field" style="margin-top:8px">Mục tiêu (mỗi dòng một mục tiêu)<textarea data-pk="objectives" rows="3">${u.esc(p.objectives.join("\n"))}</textarea></label></details>
          <details class="st-more" id="look" ${lookOpen ? "open" : ""}><summary><b>Phong cách & màu</b> <span class="small muted">${u.esc(L360.Design.style(p.design.style).name)} · ${u.esc(L360.Design.palette(p.design.palette).name)}</span></summary>
            <div class="grid g4 st-styles sm" style="margin-top:10px">${L360.Design.styles
              .map((s) => `<button class="st-style ${s.id === p.design.style ? "on" : ""}" data-dstyle="${s.id}">${L360.Design.preview(s.id, s.id === p.design.style ? p.design.palette : s.palette, s.name)}<b>${u.esc(s.name)}</b></button>`)
              .join("")}</div>
            <div class="st-pals sm" style="margin-top:10px">${L360.Design.palettes
              .map((x) => `<button class="st-pal ${x.id === p.design.palette ? "on" : ""}" data-dpal="${x.id}" title="${u.esc(x.hint)}"><span class="sw"><i style="background:${x.accent}"></i><i style="background:${x.soft}"></i><i style="background:${x.bg}"></i></span><span class="tx"><b>${u.esc(x.name)}</b></span></button>`)
              .join("")}</div></details></section>
        <div id="stepsEd" class="col"></div>
        <details class="card st-addbox"><summary><b>+ Thêm hoạt động</b> <span class="small muted">trò chơi, câu hỏi, nhóm, video…</span></summary><div class="grid g3" style="margin-top:12px">${L360.typeOrder
          .map((t) => {
            const T = L360.types[t];
            return `<button class="opt st-add" data-add="${t}"><b>${T.icon || ""} ${u.esc(T.label)}</b><span class="small muted">${u.esc(T.desc || "")}</span></button>`;
          })
          .join("")}</div></details></div>
      <aside class="st-side"><section class="card xem-card" id="xemCard"><div class="row nowrap xem-bar"><b class="grow ellipsis" id="xemT">Xem trước</b><button class="btn sm" id="xemP" title="Trang trước (←)">‹</button><span class="small xem-n" id="xemN"></span><button class="btn sm" id="xemX" title="Trang sau (→)">›</button><button class="btn sm primary" id="xemF" title="Xem lần lượt cả bài, cỡ lớn">Xem cả bài</button></div>
          <div class="xem-w" id="xemW"><iframe id="prev" title="Màn chiếu xem trước" src="manchieu.html?xem=1"></iframe></div>
          <p class="tiny muted xem-tip">Đúng như trên màn chiếu. Bấm vào chữ hoặc ảnh để sửa ngay chỗ đó.</p></section>
        <section class="card"><div class="row" style="gap:8px"><button class="btn primary grow" id="saveB">${icon("save")} Lưu nháp</button><a class="btn grow" id="teach" href="#">${icon("play")} Dạy thử</a></div>
          <div class="row" style="gap:8px;margin-top:8px"><button class="btn sm grow" data-goto="giaoan">Giáo án Word</button><button class="btn sm grow" data-goto="ppt">PowerPoint</button><button class="btn sm grow" id="pub">${icon("upload")} Đăng thư viện</button></div>
          <div id="val" style="margin-top:12px"></div>
          <details class="st-more"><summary class="small"><b>Công cụ khác</b></summary><div class="col" style="margin-top:8px;gap:8px"><button class="btn" id="imgs">${icon("image")} Tìm ảnh cho khối còn thiếu</button>
          <button class="btn" id="hds" title="Trang tên bài (tiết 1) và trang tên mục trước mỗi nội dung, để học sinh ghi đề mục vào vở">${icon("ghiBai")} Thêm trang đề mục</button>
          <button class="btn sm ghost" id="dl">Tải tệp .json</button></div></details></section></aside></div>`;
    xemReady = false;
    u.$("#info", pane).ontoggle = (e) => (infoOpen = e.target.open);
    u.$("#look", pane).ontoggle = (e) => (lookOpen = e.target.open);
    u.$("#xemP", pane).onclick = () => xemGo(-1);
    u.$("#xemX", pane).onclick = () => xemGo(1);
    u.$("#xemF", pane).onclick = () => xemFull(!u.$("#xemCard").classList.contains("full"));
    if (!hist.stack.length || JSON.parse(hist.stack[hist.i] || "{}").id !== cur.id) histReset();
    u.$("#undo", pane).onclick = () => histGo(-1);
    u.$("#redo", pane).onclick = () => histGo(1);
    undoBtns();
    drawSteps();
    validate();
    u.$$("[data-pk]", pane).forEach((el) =>
      el.addEventListener(el.tagName === "SELECT" ? "change" : "input", () => {
        const k = el.dataset.pk;
        let v = el.value;
        if (k === "objectives") v = v.split("\n").map((x) => x.trim()).filter(Boolean);
        else if (k === "groups") {
          const names = v.split(",").map((x) => x.trim()).filter(Boolean).slice(0, 6);
          v = names.length ? names.map((n, i) => Object.assign({}, (p.groups || [])[i] || {}, { name: n })) : null;
        } else if (["duration", "tiet.so", "tiet.tong"].includes(k)) v = Math.max(1, Number(v) || 1);
        setP(p, k, v);
        if (k === "groups" && v == null) p.groups = null;
        if (k === "subjectId") p.subject = C.subjectName(v, p.grade);
        changed();
      })
    );
    u.$$("[data-dstyle]", pane).forEach((b) => (b.onclick = () => ((p.design.style = b.dataset.dstyle), (p.design.palette = L360.Design.style(p.design.style).palette), changed(), editor(pane))));
    u.$$("[data-dpal]", pane).forEach((b) => (b.onclick = () => ((p.design.palette = b.dataset.dpal), changed(), editor(pane))));
    u.$$("[data-add]", pane).forEach(
      (b) =>
        (b.onclick = () => {
          const s = L360.types[b.dataset.add].template();
          s.id = "s" + u.uid(4);
          if (!s.phase) s.phase = "hinh-thanh";
          p.steps.push(s);
          changed();
          drawSteps(p.steps.length - 1);
          setTimeout(() => u.$(`[data-step="${p.steps.length - 1}"]`).scrollIntoView({ behavior: "smooth", block: "center" }), 50);
        })
    );
    u.$$("[data-goto]", pane).forEach((b) => (b.onclick = () => go(b.dataset.goto)));
    u.$("#imgs").onclick = () => autoImages(false);
    u.$("#hds").onclick = () => {
      const lesson = cur.bai && cur.bai.key && C.lesson(cur.bai.key);
      let chude = "";
      try {
        if (lesson && lesson.chuong) {
          const all = C.lessons(cur.subjectId, cur.grade).flatMap((x) => x.lessons);
          const f = all.find((l) => l.chuong === lesson.chuong);
          if (f && f.key === lesson.key) chude = lesson.chuong;
        }
      } catch (e) {}
      const n = Pack.addHeadings(cur, { chude });
      if (!n) return u.toast("Bài đã có đủ trang đề mục.", "", 2500);
      changed();
      drawSteps();
      u.toast(`Đã thêm ${n} trang đề mục.`, "ok", 2500);
    };
    u.$("#saveB").onclick = () => saveDraft(false);
    u.$("#pub").onclick = publish;
    u.$("#teach").onclick = async (e) => {
      e.preventDefault();
      await saveDraft(true);
      location.href = `giaovien.html?pack=${encodeURIComponent(cur.id)}${dt}`;
    };
    u.$("#dl").onclick = () => u.download(`${cur.id}.l360.json`, JSON.stringify(cur, null, 2), "application/json");
  }
  const getP = (o, path) => path.split(".").reduce((a, k) => (a == null ? undefined : a[k]), o);
  const setP = (o, path, v) => {
    const ks = path.split(".");
    let c = o;
    ks.slice(0, -1).forEach((k) => (c = c[k] = c[k] && typeof c[k] === "object" ? c[k] : {}));
    if (v === "" || v == null) delete c[ks[ks.length - 1]];
    else c[ks[ks.length - 1]] = v;
  };

  let infoOpen = false;
  let lookOpen = false;
  let xemReady = false;
  let moreOpen = false;
  const openBlk = new Set(); // các khối đang mở để sửa

  /* ----- Danh sách bước, nhóm theo pha ----- */
  function drawSteps(focus) {
    if (focus != null) {
      openStep = focus;
      openPage = 0;
    }
    const p = cur;
    const box = u.$("#stepsEd");
    let last = "";
    box.innerHTML = p.steps
      .map((s, i) => {
        const T = L360.types[s.type] || { label: s.type, fields: [] };
        const open = i === openStep;
        const head = s.phase !== last ? `<div class="st-phase" style="--c:${PH_COL[s.phase]}"><span>${L360.phase(s.phase).short}</span>${u.esc(L360.phase(s.phase).name)}</div>` : "";
        last = s.phase;
        const ghi = (s.pages || []).some((pg) => L360.blocks.hasNote(pg)) || s.ghiBai;
        return `${head}<section class="card st-step ${open ? "open" : ""}" data-step="${i}" style="--c:${PH_COL[s.phase]}"><div class="row nowrap"><span class="pill">${i + 1}</span><b class="grow ellipsis" style="cursor:pointer" data-toggle="${i}">${T.icon || ""} ${u.esc(s.title)} <span class="small muted">· ${u.esc(
          T.label
        )} · ${s.minutes || 0}′</span>${ghi ? ` <span class="ghi-badge sm" title="Có nội dung ghi vở">${icon("ghiBai")}</span>` : ""}</b>
          <button class="btn sm ghost" data-mv="${i}" data-d="-1" ${i === 0 ? "disabled" : ""} title="Lên">▲</button><button class="btn sm ghost" data-mv="${i}" data-d="1" ${i === p.steps.length - 1 ? "disabled" : ""} title="Xuống">▼</button>
          <button class="btn sm ghost" data-dup="${i}" title="Nhân bản">⧉</button><button class="btn sm ghost" data-rm="${i}" title="Xoá">✕</button></div>
          ${open ? stepBody(s, i, T) : ""}</section>`;
      })
      .join("");
    bindSteps(box);
    preview();
  }
  function stepBody(s, i, T) {
    const allowed = A.allowedPhases(cur.tiet);
    return `<div class="col" style="margin-top:12px">
      <div class="st-top"><label class="field">Tên hoạt động<input data-si="${i}" data-k="title" value="${u.esc(s.title)}"></label>
        <label class="field">Số phút<input type="number" data-si="${i}" data-k="minutes" data-kind="number" value="${s.minutes || ""}"></label></div>
      ${s.type === "slide" ? pagesEd(s, i) : ""}
      ${s.type === "quiz" || s.type === "video" ? questionsEd(s, i) : ""}
      ${s.type === "crossword" ? cwEd(s, i) : ""}
      ${s.type === "video" ? videoEd(s, i) : ""}
      ${s.type === "web" ? webEd(s, i) : ""}
      ${(T.fields || [])
        .filter((f) => !["pages", "questions", "cwrows", "video"].includes(f.kind) && !["rows", "source"].includes(f.key) && !(s.type === "crossword" && ["keyword", "keyClue"].includes(f.key)) && !(s.type === "slide" && f.key.startsWith("media.")))
        .map((f) => fieldHtml(s, f, i))
        .join("")}
      ${s.type !== "slide" ? `<label class="field">${icon("ghiBai")} Nội dung học sinh ghi vở sau hoạt động (không bắt buộc)<textarea data-si="${i}" data-k="ghiBai" rows="2" placeholder="- Ý chính cần ghi">${u.esc(s.ghiBai || "")}</textarea></label>` : ""}
      <details class="st-more" ${moreOpen ? "open" : ""} data-more><summary><b>Lời dẫn, nhiệm vụ, pha</b> <span class="small muted">${u.esc((s.script || s.instructions || "chưa có").slice(0, 70))}</span></summary><div class="col" style="margin-top:10px">
      <div class="grid g3"><label class="field">Pha<select data-si="${i}" data-k="phase" data-kind="select">${L360.PHASES.map((ph) => `<option value="${ph.id}" ${s.phase === ph.id ? "selected" : ""} ${allowed.includes(ph.id) ? "" : "disabled"}>${ph.name}</option>`).join("")}</select></label>
        <label class="field" style="grid-column:span 2">Nhiệm vụ cho học sinh (1 câu)<input data-si="${i}" data-k="instructions" value="${u.esc(s.instructions || "")}"></label></div>
      <label class="field">Lời dẫn cho giáo viên<textarea data-si="${i}" data-k="script" rows="3">${u.esc(s.script || "")}</textarea></label>
      <details><summary class="small muted">JSON nâng cao của bước này</summary><textarea class="mono" data-raw="${i}" rows="8">${u.esc(JSON.stringify(s, null, 1))}</textarea><button class="btn sm" data-rawapply="${i}">Áp dụng JSON</button></details></div></details></div>`;
  }

  /* ----- Trang bài giảng & khối ----- */
  const LINES = {
    // Chuyển khối có cấu trúc ↔ các dòng "a | b | c" để sửa nhanh.
    timeline: [(b) => (b.items || []).map((x) => [x.time || x.year || "", x.label || "", x.desc || ""].join(" | ")).join("\n"), (t, b) => (b.items = rows(t).map((r) => ({ time: r[0], label: r[1] || "", desc: r[2] || "" }))), "Mốc | Sự kiện | Mô tả ngắn"],
    mindmap: [(b) => (b.branches || []).map((x) => `${x.label}: ${(x.items || []).join("; ")}`).join("\n"), (t, b) => (b.branches = lines(t).map((l) => ({ label: l.split(":")[0].trim(), items: (l.split(":").slice(1).join(":") || "").split(";").map((x) => x.trim()).filter(Boolean) }))), "Nhánh: ý 1; ý 2"],
    compare: [(b) => [b.columns || []].concat(b.rows || []).map((r) => r.join(" | ")).join("\n"), (t, b) => {
      const r = rows(t);
      b.columns = r[0] || [];
      b.rows = r.slice(1);
    }, "Dòng đầu là tiêu đề cột: Tiêu chí | A | B"],
    flow: [(b) => (b.steps || []).map((x) => (typeof x === "string" ? x : [x.label, x.desc || ""].filter(Boolean).join(" | "))).join("\n"), (t, b) => (b.steps = rows(t).map((r) => ({ label: r[0], desc: r[1] || "" }))), "Bước | Mô tả ngắn"],
    cycle: [(b) => (b.items || []).map((x) => (typeof x === "string" ? x : x.label)).join("\n"), (t, b) => (b.items = lines(t)), "Mỗi dòng một khâu"],
    venn: [
      (b) => [`${b.left || "A"} | ${(b.leftItems || []).join("; ")}`, `${b.right || "B"} | ${(b.rightItems || []).join("; ")}`, `${b.bothLabel || "Giống nhau"} | ${(b.both || []).join("; ")}`].join("\n"),
      (t, b) => {
        const r = rows(t);
        const sp = (x) => String(x || "").split(";").map((y) => y.trim()).filter(Boolean);
        b.left = (r[0] || [])[0] || "A";
        b.leftItems = sp((r[0] || [])[1]);
        b.right = (r[1] || [])[0] || "B";
        b.rightItems = sp((r[1] || [])[1]);
        b.bothLabel = (r[2] || [])[0] || "Giống nhau";
        b.both = sp((r[2] || [])[1]);
      },
      "3 dòng: Tên A | ý; ý — Tên B | ý; ý — Giống nhau | ý; ý"
    ],
    pyramid: [(b) => (b.items || []).map((x) => (typeof x === "string" ? x : [x.label, x.desc || ""].filter(Boolean).join(" | "))).join("\n"), (t, b) => (b.items = rows(t).map((r) => ({ label: r[0], desc: r[1] || "" }))), "Từ tầng trên cùng xuống: Tầng | mô tả"],
    stats: [(b) => (b.items || []).map((x) => [x.value, x.label].join(" | ")).join("\n"), (t, b) => (b.items = rows(t).map((r) => ({ value: r[0], label: r[1] || "" }))), "Số liệu | Ý nghĩa (chỉ số liệu có trong SGK)"],
    keyterms: [(b) => (b.items || []).map((x) => [x.term, x.def].join(" | ")).join("\n"), (t, b) => (b.items = rows(t).map((r) => ({ term: r[0], def: r[1] || "" }))), "Thuật ngữ | Giải thích"],
    list: [(b) => (b.items || []).map((x) => (typeof x === "string" ? x : x.text)).join("\n"), (t, b) => (b.items = lines(t)), "Mỗi dòng một ý"],
    formula: [(b) => [].concat(b.tex || b.text || []).join("\n"), (t, b) => (b.tex = lines(t)), "Mỗi dòng một công thức (kiểu LaTeX): \\frac{a}{b}, x^2, \\sqrt{x}, \\ce{2H2 + O2 -> 2H2O}"],
    steps: [(b) => (b.items || []).map((x) => L360.blocks.str(x)).join("\n"), (t, b) => (b.items = lines(t)), "Mỗi dòng một bước giải; công thức đặt trong $…$"],
    chart: [
      (b) => { const c = L360.blocks.CHART(b); return [["Nhãn"].concat(c.series.map((x) => x.name)).join(" | ")].concat(c.labels.map((l, i) => [l].concat(c.series.map((x) => x.values[i])).join(" | "))).join("\n"); },
      (t, b) => { const r = rows(t); const h = r[0] || []; b.labels = r.slice(1).map((x) => x[0]); b.series = h.slice(1).map((n, k) => ({ name: n, values: r.slice(1).map((x) => L360.blocks.num(x[k + 1])) })); },
      "Dòng đầu: Nhãn | tên cột 1 | tên cột 2; mỗi dòng sau: năm/đối tượng | số | số"
    ],
    dialogue: [(b) => (b.lines || []).map((x) => `${x.who || ""}: ${x.text || ""}`).join("\n"), (t, b) => (b.lines = lines(t).map((l) => ({ who: l.split(":")[0].trim(), text: l.split(":").slice(1).join(":").trim() }))), "Người nói: lời thoại"],
    vocab: [(b) => (b.items || []).map((x) => [x.word, x.ipa, x.pos, x.mean, x.ex].map((y) => y || "").join(" | ")).join("\n"), (t, b) => (b.items = rows(t).map((r) => ({ word: r[0], ipa: r[1] || "", pos: r[2] || "", mean: r[3] || "", ex: r[4] || "" }))), "Từ | phiên âm | loại từ | nghĩa | ví dụ"],
    experiment: [(b) => `${(b.tools || []).map(L360.blocks.str).join("; ")}\n${(b.steps || []).map(L360.blocks.str).join("\n")}`, (t, b) => { const l = String(t || "").split("\n"); b.tools = (l[0] || "").split(";").map((x) => x.trim()).filter(Boolean); b.steps = lines(l.slice(1).join("\n")); }, "Dòng đầu: dụng cụ; hoá chất (cách nhau dấu ;) – các dòng sau: mỗi dòng một bước"],
    map: [(b) => (b.pins || []).map((x) => [x.x, x.y, x.label].join(" | ")).join("\n"), (t, b) => (b.pins = rows(t).map((r) => ({ x: Number(r[0]) || 0, y: Number(r[1]) || 0, label: r[2] || "" }))), "Ghim: x% | y% | tên địa danh"]
  };
  // Khối mới: các ô chữ hay sửa; phần dữ liệu hình sửa ở "Dữ liệu của khối".
  const hoiLines = [(b) => (Array.isArray(b.hoi) ? b.hoi : b.hoi ? [{ q: b.hoi, dap: b.dap }] : []).map((h) => [h.q || "", h.dap || ""].join(" | ")).join("\n"), (t, b) => { b.hoi = rows(t).map((r) => ({ q: r[0], dap: r.slice(1).join(" | ") })); delete b.dap; }, "Câu hỏi | đáp án (đáp án hiện khi bấm)"];
  const SUA = {
    loigiai: { o: [["de", "Đề bài", 2]], l: { cach: [(b) => (b.cach || []).map((c, i) => `# ${c.ten || "Cách " + (i + 1)}${c.kq ? " = " + c.kq : ""}\n` + (c.buoc || []).map((x) => [x.lam || x, x.vi || ""].join(" | ")).join("\n")).join("\n"), (t, b) => { const out = []; lines(t).forEach((l) => { const m = l.match(/^#\s*(.*?)(?:\s=\s(.*))?$/); if (m) out.push({ ten: m[1], buoc: [], kq: m[2] || "" }); else { if (!out.length) out.push({ ten: "", buoc: [], kq: "" }); const r = l.split("|"); out[out.length - 1].buoc.push({ lam: r[0].trim(), vi: r.slice(1).join("|").trim() }); } }); b.cach = out; }, "Lời giải: mỗi dòng “bước | căn cứ”; dòng “# Cách 1 = đáp số” mở một cách giải", 6] } },
    tulieu: { o: [["text", "Tư liệu", 3], ["nguon", "Nguồn"]], l: { hoi: hoiLines, giaiNghia: [(b) => (b.giaiNghia || []).map((x) => (Array.isArray(x) ? x : [x.tu, x.nghia]).join(" | ")).join("\n"), (t, b) => (b.giaiNghia = rows(t).map((r) => [r[0], r[1] || ""])), "Từ khó | nghĩa", 2] } },
    docvan: { o: [["tacgia", "Tác giả"], ["nguon", "Nguồn"]], l: { danhDau: [(b) => (b.danhDau || []).map((x) => [x.chu, x.giai].join(" | ")).join("\n"), (t, b) => (b.danhDau = rows(t).map((r, i) => Object.assign({}, (b.danhDau || [])[i], { chu: r[0], giai: r[1] || "" }))), "Từ ngữ đánh dấu | tác dụng", 3], hoi: hoiLines } },
    bangsolieu: { o: [["nguon", "Nguồn"]], l: { dong: [(b) => [(b.cot || []).map((c) => (c && typeof c === "object" ? c.ten + (c.donvi ? ` (${c.donvi})` : "") : c))].concat(b.dong || []).map((r) => (r || []).map((v) => (v == null ? "" : String(v).replace(".", ","))).join(" | ")).join("\n"), (t, b) => { const r = rows(t); b.cot = (r[0] || []).map((h, i) => { const m = h.match(/^(.*?)\s*\(([^)]*)\)$/); return Object.assign({}, typeof (b.cot || [])[i] === "object" ? b.cot[i] : {}, m ? { ten: m[1], donvi: m[2] } : { ten: h, donvi: undefined }); }); b.dong = r.slice(1).map((x) => x.map((v) => (v === "" ? null : /^-?\d+([.,]\d+)?$/.test(v) ? Number(v.replace(",", ".")) : v))); }, "Dòng đầu: tên cột (đơn vị); các dòng sau là số liệu, cách nhau dấu |", 5], yeuCau: [(b) => (b.yeuCau || []).join("\n"), (t, b) => (b.yeuCau = lines(t)), "Yêu cầu, mỗi dòng một ý", 2], dap: [(b) => [].concat(b.dap || []).join("\n"), (t, b) => (b.dap = lines(t)), "Đáp án, mỗi dòng một ý", 2] } },
    dieuluat: { o: [["trich", "Trích điều luật", 3], ["vanBan", "Tên văn bản"], ["dieu", "Điều, khoản"], ["nam", "Năm"]] },
    cards: { l: { items: [(b) => (b.items || []).map((x) => (typeof x === "string" ? x : [x.title, x.text].filter(Boolean).join(" | "))).join("\n"), (t, b) => (b.items = rows(t).map((r) => ({ title: r[0], text: r[1] || "" }))), "Tên thẻ | nội dung", 4] } },
    khungnoi: { l: { mau: [(b) => (b.mau || []).join("\n"), (t, b) => (b.mau = lines(t)), "Mỗi dòng một mẫu câu", 3], tu: [(b) => (b.tu || []).join("; "), (t, b) => (b.tu = String(t).split(/[;\n]/).map((x) => x.trim()).filter(Boolean)), "Từ gợi ý, cách nhau dấu ;", 1] } },
    nghe: { o: [["tep", "Tệp âm thanh (đường dẫn .mp3)"]], l: { loi: [(b) => (b.loi || []).map((x) => `${x.who || ""}: ${x.text || ""}`).join("\n"), (t, b) => (b.loi = lines(t).map((l) => ({ who: l.split(":")[0].trim(), text: l.split(":").slice(1).join(":").trim() }))), "Lời thoại, mỗi dòng “Người nói: lời”", 4], hoi: hoiLines } },
    lienket: { l: { items: [(b) => (b.items || []).map((x) => [x.ten, x.url, x.mota].filter(Boolean).join(" | ")).join("\n"), (t, b) => (b.items = rows(t).map((r) => ({ ten: r[0], url: r[1] || "", mota: r[2] || "" }))), "Tên trang | đường dẫn | mô tả", 3] } },
    chaytungbuoc: { o: [["text", "Mã lệnh", 5], ["out", "Kết quả chạy", 1]] },
    cochet: { o: [["noi", "Nơi diễn ra"]], l: { giaidoan: [(b) => (b.giaidoan || []).map((x) => [x.ten, x.dienbien, x.thaydoi, x.giunguyen].map((v) => v || "").join(" | ")).join("\n"), (t, b) => (b.giaidoan = rows(t).map((r) => ({ ten: r[0], dienbien: r[1] || "", thaydoi: r[2] || "", giunguyen: r[3] || "" }))), "Giai đoạn | diễn biến | thay đổi | giữ nguyên", 4] } },
    dongtac: { o: [["ten", "Tên động tác"]], l: { buoc: [(b) => (b.buoc || []).map((x) => [x.nhip, x.tt].join(" | ")).join("\n"), (t, b) => (b.buoc = rows(t).map((r) => ({ nhip: r[0], tt: r[1] || "" }))), "Nhịp | cách thực hiện", 4], sai: [(b) => (b.sai || []).map((x) => [x.loi, x.sua].join(" | ")).join("\n"), (t, b) => (b.sai = rows(t).map((r) => ({ loi: r[0], sua: r[1] || "" }))), "Lỗi hay mắc | cách sửa", 2] } }
  };
  ["hinhve", "dothi", "luocdo", "hatvimo", "mach", "luudo", "latcat", "sodolai", "hinhchuthich", "santap", "tiettau", "khuongnhac"].forEach((x) => (SUA[x] = { l: { hoi: hoiLines }, hinh: true }));
  const MAU_KHOI = { loigiai: { de: "", cach: [{ ten: "Cách 1", buoc: [{ lam: "", vi: "" }], kq: "" }] }, tulieu: { text: "", nguon: "", hoi: [{ q: "", dap: "" }] }, docvan: { dong: [""], danhDau: [], hoi: [] }, bangsolieu: { cot: [{ ten: "Năm" }, { ten: "Giá trị", donvi: "" }], dong: [["", null]] }, hinhve: { khung: [0, 0, 10, 7], diem: { A: [5, 6], B: [1, 1], C: [9, 1] }, doan: [["A", "B"], ["B", "C"], ["A", "C"]] }, dothi: { x: { ten: "x" }, y: { ten: "y" }, ham: [{ bt: "x^2", ten: "$y=x^2$", tu: -3, den: 3 }] }, luocdo: { nen: "viet-nam", diem: [{ ten: "Hà Nội", kieu: "diadanh" }], mui: [] }, cards: { items: [{ title: "", text: "" }] }, luudo: { nut: [{ id: "a", loai: "batdau", chu: "Bắt đầu" }, { id: "b", loai: "ketthuc", chu: "Kết thúc" }], noi: [["a", "b"]] }, mach: { nguon: { loai: "pin", tri: "6 V" }, noi: ["K", "Đ"], linhkien: { K: { loai: "khoa", dong: true }, Đ: { loai: "den" } } }, hatvimo: { trangthai: [{ ten: "Ban đầu", hat: { H2: 2, O2: 1 } }, { ten: "Sau", hat: { H2O: 2 } }] }, dieuluat: { vanBan: "", nam: "", dieu: "", trich: "" } };
  // Khối dạng hàng: hiện thành các ô nhập, không phải gõ dấu "|".
  const COLS = {
    timeline: ["Mốc thời gian", "Sự kiện", "Mô tả ngắn"],
    flow: ["Bước", "Mô tả ngắn"],
    pyramid: ["Tầng (từ trên xuống)", "Mô tả"],
    stats: ["Số liệu", "Ý nghĩa"],
    keyterms: ["Thuật ngữ", "Giải thích"],
    mindmap: ["Tên nhánh", "Các ý (cách nhau dấu ;)"]
  };
  const gridRows = (b) => {
    if (b.kind === "mindmap") return (b.branches || []).map((x) => [x.label || "", (x.items || []).join("; ")]);
    if (b.kind === "compare") return [b.columns || []].concat(b.rows || []).map((r) => r.slice());
    return (b.kind === "flow" ? b.steps : b.items || []).map((x) => {
      if (typeof x === "string") return [x, ""];
      if (b.kind === "timeline") return [x.time || x.year || "", x.label || x.title || "", x.desc || ""];
      if (b.kind === "stats") return [x.value || "", x.label || ""];
      if (b.kind === "keyterms") return [x.term || "", x.def || ""];
      return [x.label || x.title || "", x.desc || ""];
    });
  };
  // Ghi đúng một ô, giữ nguyên các thông tin khác của hàng (biểu tượng, ghi chú…).
  const gridSet = (b, r, c, v) => {
    if (b.kind === "compare") {
      if (r === 0) (b.columns = b.columns || [])[c] = v;
      else (b.rows[r - 1] = b.rows[r - 1] || [])[c] = v;
      return;
    }
    const list = b.kind === "mindmap" ? b.branches : b.kind === "flow" ? b.steps : b.items;
    if (typeof list[r] === "string") list[r] = { label: list[r] };
    const x = list[r];
    if (b.kind === "mindmap") c === 0 ? (x.label = v) : (x.items = v.split(";").map((y) => y.trim()).filter(Boolean));
    else if (b.kind === "timeline") x[["time", "label", "desc"][c]] = v;
    else if (b.kind === "stats") x[["value", "label"][c]] = v;
    else if (b.kind === "keyterms") x[["term", "def"][c]] = v;
    else x[["label", "desc"][c]] = v;
  };
  const gridAdd = (b) => {
    if (b.kind === "compare") (b.rows = b.rows || []).push((b.columns || []).map(() => ""));
    else if (b.kind === "mindmap") (b.branches = b.branches || []).push({ label: "", items: [] });
    else if (b.kind === "flow") (b.steps = b.steps || []).push({ label: "", desc: "" });
    else (b.items = b.items || []).push(b.kind === "stats" ? { value: "", label: "" } : b.kind === "keyterms" ? { term: "", def: "" } : b.kind === "timeline" ? { time: "", label: "", desc: "" } : { label: "", desc: "" });
  };
  const gridDel = (b, r) => (b.kind === "compare" ? b.rows.splice(r - 1, 1) : (b.kind === "mindmap" ? b.branches : b.kind === "flow" ? b.steps : b.items).splice(r, 1));
  function gridEd(b, path, i) {
    const rs = gridRows(b);
    const cmp = b.kind === "compare";
    const n = cmp ? Math.max(1, (b.columns || []).length) : COLS[b.kind].length;
    const d = `data-si="${i}" data-gp="${path}"`;
    const tpl = `grid-template-columns:${cmp ? `repeat(${n},minmax(0,1fr))` : n === 3 ? "minmax(0,.8fr) minmax(0,1fr) minmax(0,1.5fr)" : "minmax(0,1fr) minmax(0,1.7fr)"} 34px`;
    return `<div class="gr-ed">${cmp ? "" : `<div class="gr-r gr-h" style="${tpl}">${COLS[b.kind].map((x) => `<span>${x}</span>`).join("")}<span></span></div>`}${rs
      .map(
        (row, ri) =>
          `<div class="gr-r ${cmp && ri === 0 ? "gr-head" : ""}" style="${tpl}">${Array.from({ length: n }, (_, c) => `<textarea rows="1" ${d} data-gr="${ri}" data-gc="${c}" ${cmp && ri === 0 ? `aria-label="Tiêu đề cột ${c + 1}"` : ""}>${u.esc(row[c] || "")}</textarea>`).join("")}${
            cmp && ri === 0 ? "<span></span>" : `<button class="btn sm ghost" ${d} data-gdel="${ri}" title="Xoá hàng">✕</button>`
          }</div>`
      )
      .join("")}<button class="btn sm" ${d} data-gadd>+ Thêm hàng</button></div>`;
  }
  // Tóm tắt khối trên một dòng khi đang gập.
  const blkSum = (b) => {
    const t = ["image", "map"].includes(b.kind) ? b.caption || (b.src ? "" : "chưa có ảnh") : b.kind === "gallery" ? `${(b.images || []).length} ảnh` : b.ten || L360.blocks.plain(b) || b.text || "";
    return String(t || "").replace(/\*\*/g, "").replace(/\s+/g, " ").trim().slice(0, 90);
  };
  const lines = (t) => String(t || "").split("\n").map((x) => x.trim()).filter(Boolean);
  const rows = (t) => lines(t).map((l) => l.split("|").map((x) => x.trim()));
  const KIND_NAME = Object.fromEntries(L360.blocks.kinds);
  function imgEd(im, path, i) {
    const badge = !im.src
      ? `<span class="pill bad tiny">Chưa có ảnh</span>`
      : im.verified
      ? `<span class="pill ok tiny" title="Ảnh có thật trên Wikimedia/nguồn mở, đủ nét">✓ Đã xác minh</span>`
      : im.auto
      ? `<span class="pill warn tiny" title="Ảnh tìm tự động theo mô tả – thầy cô xem lại có đúng nội dung không">Cần kiểm tra</span>`
      : "";
    return `<div class="st-img"><div class="st-thumb">${im.src ? `<img src="${u.esc(im.src)}" alt="">` : `<span>${icon("image")}</span>`}</div><div class="col grow" style="gap:6px;min-width:0">
      ${im.alt || badge ? `<div class="row tiny" style="gap:6px">${badge}${im.alt ? `<span class="muted ellipsis" title="${u.esc(im.alt)}">Yêu cầu ảnh: ${u.esc(im.alt)}</span>` : ""}${im.page ? `<a href="${u.esc(im.page)}" target="_blank" rel="noopener">Trang ảnh ↗</a>` : ""}</div>` : ""}
      <div class="row nowrap"><button class="btn sm primary" data-pick="${path}" data-si="${i}">${im.src ? "Đổi ảnh" : "Chọn ảnh"}</button>${im.src ? `<button class="btn sm ghost" data-unimg="${path}" data-si="${i}" title="Bỏ ảnh">✕</button>` : ""}</div>
      <input data-si="${i}" data-bp="${path}.caption" value="${u.esc(im.caption || "")}" placeholder="Chú thích dưới ảnh"><details><summary class="tiny muted">Từ khoá tìm, nguồn ảnh</summary><input style="margin-top:6px" data-si="${i}" data-bp="${path}.query" value="${u.esc(im.query || "")}" placeholder="Từ khoá tìm ảnh"><input style="margin-top:6px" data-si="${i}" data-bp="${path}.credit" value="${u.esc(im.credit || "")}" placeholder="Nguồn ảnh (tác giả, giấy phép)"></details></div></div>`;
  }
  function blockEd(b, path, i) {
    const k = b.kind;
    const f = (key, label, ta, rowsN) =>
      ta ? `<label class="field">${label}<textarea data-si="${i}" data-bp="${path}.${key}" rows="${rowsN || 3}">${u.esc(b[key] || "")}</textarea></label>` : `<label class="field">${label}<input data-si="${i}" data-bp="${path}.${key}" value="${u.esc(b[key] || "")}"></label>`;
    let body = "";
    if (k === "image") body = imgEd(b, path, i);
    else if (k === "gallery")
      body = (b.images || []).map((im, j) => imgEd(im, `${path}.images.${j}`, i)).join("") + `<button class="btn sm" data-galadd="${path}" data-si="${i}">+ Ảnh</button>`;
    else if (k === "map") body = imgEd(b, path, i) + `<label class="field">${LINES.map[2]}<textarea data-si="${i}" data-bl="${path}" data-lk="map" rows="3">${u.esc(LINES.map[0](b))}</textarea></label>`;
    else if (k === "video") {
      const vids = cur.bai && cur.bai.key && C.lesson(cur.bai.key) ? C.eduVideos(C.lesson(cur.bai.key)) : [];
      body = `${vids.length ? `<label class="field">Video EduHistory của bài<select data-si="${i}" data-bp="${path}.edu"><option value="">–</option>${vids.map((v) => `<option value="${v.ma}" ${b.edu === v.ma ? "selected" : ""}>${u.esc(v.ma + " – " + v.ten)}</option>`).join("")}</select></label>` : ""}${f("edu", "Mã video EduHistory")}${f("url", "Hoặc đường dẫn YouTube/mp4")}${f("caption", "Tiêu đề")}`;
    } else if (COLS[k] || k === "compare") body = `${k === "mindmap" ? f("center", "Ở giữa sơ đồ") : ""}${gridEd(b, path, i)}`;
    else if (LINES[k]) body = `${k === "mindmap" || k === "cycle" ? f("center", "Ở giữa") : ""}<label class="field">${LINES[k][2]}<textarea data-si="${i}" data-bl="${path}" data-lk="${k}" rows="4">${u.esc(LINES[k][0](b))}</textarea></label>${
        k === "formula" ? f("note", "Chú thích (điều kiện, đơn vị…)") : k === "steps" ? f("de", "Đề bài", true, 2) + f("kq", "Kết luận / đáp số") : k === "chart" ? `<label class="field">Loại biểu đồ<select data-si="${i}" data-bp="${path}.type">${[["bar", "Cột"], ["line", "Đường"], ["pie", "Tròn"]].map(([v, l]) => `<option value="${v}" ${b.type === v ? "selected" : ""}>${l}</option>`).join("")}</select></label>${f("unit", "Đơn vị")}${f("source", "Nguồn số liệu")}` : k === "experiment" ? f("observe", "Quan sát, trả lời", true, 2) + f("safety", "Lưu ý an toàn", true, 2) : ""
      }`;
    else if (SUA[k]) {
      const x = SUA[k];
      body = (x.o || []).map(([key, l, r]) => f(key, l, !!r, r)).join("") + Object.entries(x.l || {}).map(([key, v]) => `<label class="field">${v[2]}<textarea data-si="${i}" data-bsua="${path}" data-lk="${k}.${key}" rows="${v[3] || 3}">${u.esc(v[0](b))}</textarea></label>`).join("") + `<details class="st-more" ${x.hinh ? "open" : ""}><summary class="small muted">Dữ liệu của khối${x.hinh ? " (ứng dụng vẽ theo dữ liệu này)" : ""}</summary><textarea class="mono" data-si="${i}" data-bjson="${path}" rows="${x.hinh ? 10 : 6}" spellcheck="false">${u.esc(JSON.stringify(b, null, 1))}</textarea></details>`;
    } else if (k === "passage") body = f("text", "Ngữ liệu", true, 6) + f("source", "Nguồn");
    else if (k === "code") body = f("lang", "Ngôn ngữ (Python, C++…)") + f("text", "Mã lệnh", true, 6) + f("out", "Kết quả chạy", true, 2);
    else if (k === "quote") body = f("text", "Tư liệu", true) + f("source", "Nguồn");
    else if (k === "text") body = f("md", "Nội dung (dòng bắt đầu bằng - là gạch đầu dòng; **đậm**)", true, 4);
    else if (k === "chude") body = `<div class="grid g2">${f("so", "Số chủ đề (ví dụ: Chủ đề 2)")}${f("ten", "Tên chủ đề")}</div>${f("mota", "Câu dẫn ngắn")}`;
    else if (k === "tenbai") body = `<div class="grid g2">${f("so", "Số bài (ví dụ: Bài 4)")}${f("ten", "Tên bài (đúng SGK)")}</div>${f("chude", "Thuộc chủ đề/chương")}`;
    else if (k === "muc") body = `<div class="grid g2">${f("so", "Số mục (1, 2, 3…)")}${f("ten", "Tên mục (đúng SGK)")}</div>`;
    else if (k === "question") body = f("text", "Câu hỏi", true) + f("dap", "Đáp án (hiện khi giáo viên bấm)", true, 2);
    else body = f("text", k === "note" ? `${icon("ghiBai")} Nội dung học sinh ghi vở` : k === "question" ? "Câu hỏi" : "Nội dung", true);
    const titled = !["image", "note", "conclusion", "question", "chude", "tenbai", "muc", "dieuluat"].includes(k);
    const mmHint = k === "mindmap" ? `<p class="tiny muted" style="margin:4px 0 0">Quy ước sơ đồ tư duy: ở giữa là tên bài/mục (≤ 6 chữ); 3–6 nhánh, tên nhánh ≤ 5 chữ, xếp theo logic nội dung; mỗi nhánh ≤ 3 ý từ khoá ≤ 8 chữ. Màn chiếu tự tô màu và đánh số nhánh theo chiều kim đồng hồ.</p>` : "";
    const on = openBlk.has(i + ":" + path);
    return `<div class="st-blk ${on ? "on" : ""}" data-kind="${k}" data-blk="${path}"><div class="row nowrap"><button class="st-blk-t grow" data-btog="${path}" data-si="${i}" aria-expanded="${on}"><i>${on ? "▾" : "▸"}</i><b>${u.esc(KIND_NAME[k] || k)}</b><span class="ellipsis">${on ? "" : u.esc(blkSum(b))}</span></button>
      <button class="btn sm ghost" data-bmv="${path}" data-d="-1" data-si="${i}">▲</button><button class="btn sm ghost" data-bmv="${path}" data-d="1" data-si="${i}">▼</button><button class="btn sm ghost" data-brm="${path}" data-si="${i}" title="Xoá khối">✕</button></div>${on ? `${titled ? `<label class="field">Tiêu đề khối (không bắt buộc)<input data-si="${i}" data-bp="${path}.title" value="${u.esc(b.title || "")}"></label>` : ""}${body}${mmHint}` : ""}</div>`;
  }
  function pagesEd(s, i) {
    const pages = s.pages || [];
    const pi = Math.min(openPage, pages.length - 1);
    const pg = pages[pi] || { blocks: [] };
    if (typeof pg.loi !== "object" || !pg.loi) pg.loi = pg.loi ? { giang: String(pg.loi) } : {};
    const LOI = [["giang", "Lời giảng"], ["hoi", "Câu hỏi gợi mở"], ["chot", "Chốt kiến thức, đáp án"], ["chuyenY", "Chuyển ý"], ["thaoTac", "Thao tác (bấm gì, lúc nào)"]];
    return `<div class="st-pages"><div class="row"><b>Trang</b>${pages
      .map((x, j) => `<button class="btn sm ${j === pi ? "primary" : ""}" data-pg="${j}" data-si="${i}">${j + 1}${L360.blocks.hasNote(x) ? " ✎" : ""}</button>`)
      .join("")}<button class="btn sm" data-pgadd data-si="${i}">+ Trang</button><span class="spacer"></span>${pages.length > 1 ? `<button class="btn sm ghost" data-pgrm="${pi}" data-si="${i}">Xoá trang ${pi + 1}</button>` : ""}</div>
      <div class="grid g2" style="margin-top:8px"><label class="field">Tiêu đề trang<input data-si="${i}" data-bp="pages.${pi}.title" value="${u.esc(pg.title || "")}"></label>
        <label class="field">Bố cục<select data-si="${i}" data-bp="pages.${pi}.layout"><option value="">Tự động</option><option value="split" ${pg.layout === "split" ? "selected" : ""}>Ảnh bên trái – chữ bên phải</option><option value="stack" ${pg.layout === "stack" ? "selected" : ""}>Xếp dọc</option></select></label></div>
      ${(pg.blocks || []).map((b, j) => blockEd(b, `pages.${pi}.blocks.${j}`, i)).join("")}
      <div class="row" style="margin-top:8px"><select id="newBlk" aria-label="Loại khối" data-si="${i}">${L360.blocks.kinds.map(([k, l]) => `<option value="${k}">${u.esc(l)}</option>`).join("")}</select><button class="btn sm" data-blkadd="${pi}" data-si="${i}">+ Thêm khối</button>
        <span class="small muted">Gợi ý: mỗi trang có 1 hình ảnh/sơ đồ + khung Kết luận hoặc Ghi vở.</span></div>
      <details class="st-more" ${Object.values(pg.loi).some(Boolean) ? "open" : ""}><summary><b>Lời giảng của trang ${pi + 1}</b> <span class="small muted">chỉ giáo viên thấy; vào ghi chú PowerPoint</span></summary>${LOI.map(([f, l]) => `<label class="field">${l}<textarea rows="2" data-si="${i}" data-bp="pages.${pi}.loi.${f}">${u.esc(Array.isArray(pg.loi[f]) ? pg.loi[f].join("\n") : pg.loi[f] || "")}</textarea></label>`).join("")}${(pg.canKiemTra || []).length ? `<p class="tiny" style="color:var(--c-warn)">Cần soát: ${u.esc(pg.canKiemTra.join("; "))}</p>` : ""}</details></div>`;
  }
  const BLANK = {
    text: { md: "" },
    list: { items: ["", ""] },
    image: { query: "", src: "", caption: "", credit: "" },
    gallery: { images: [{ query: "", src: "" }, { query: "", src: "" }] },
    timeline: { items: [{ time: "", label: "" }, { time: "", label: "" }, { time: "", label: "" }] },
    mindmap: { center: "", branches: [{ label: "", items: [] }, { label: "", items: [] }, { label: "", items: [] }] },
    compare: { columns: ["Tiêu chí", "A", "B"], rows: [["", "", ""]] },
    flow: { steps: [{ label: "" }, { label: "" }, { label: "" }] },
    cycle: { center: "", items: ["", "", ""] },
    stats: { items: [{ value: "", label: "" }] },
    quote: { text: "", source: "" },
    map: { query: "", src: "", pins: [] },
    keyterms: { items: [{ term: "", def: "" }] },
    question: { text: "" },
    conclusion: { text: "" },
    note: { text: "- " },
    video: { edu: "", url: "" },
    chude: { so: "Chủ đề 1", ten: "", mota: "" },
    tenbai: { so: "Bài 1", ten: "", chude: "" },
    muc: { so: "1", ten: "" }
  };

  /* ----- Câu hỏi ----- */
  function questionsEd(s, i) {
    const qs = s.questions || [];
    return `<div class="field"><b>Câu hỏi</b>${qs
      .map((q, qi) => {
        const kind = q.kind || "mcq";
        let body = "";
        if (kind === "tf")
          body = (q.statements || [])
            .map((st, j) => `<div class="row nowrap" style="margin-top:6px"><b>${"abcd"[j]})</b><input data-si="${i}" data-q="${qi}" data-st="${j}" value="${u.esc(st.text)}"><label class="chip ${st.answer ? "sel" : ""}"><input type="checkbox" data-si="${i}" data-q="${qi}" data-sta="${j}" ${st.answer ? "checked" : ""} hidden>${st.answer ? "Đúng" : "Sai"}</label></div>`)
            .join("");
        else if (kind === "fill")
          body = `<label class="small" style="display:block;margin-top:6px">Đoạn văn – đặt đáp án trong [[ ]] (ví dụ: Năm [[938]], [[Ngô Quyền]] đánh tan quân Nam Hán)<textarea rows="3" data-si="${i}" data-q="${qi}" data-qf="text">${u.esc(q.text || "")}</textarea></label>
            <input style="margin-top:6px" data-si="${i}" data-q="${qi}" data-qf="bank" value="${u.esc((q.bank || []).join("; "))}" placeholder="Từ nhiễu thêm vào ô gợi ý (cách nhau dấu ;)">
            <p class="tiny muted" style="margin:4px 0 0">${(L360.fillParse(q.text).blanks.length || 0)} chỗ trống · học sinh kéo thả hoặc chạm để điền.</p>`;
        else if (kind === "sort")
          body = `<div class="grid g2" style="margin-top:6px"><label class="small">Các nhóm (mỗi dòng 1 nhóm, 2–4 nhóm)<textarea rows="4" data-si="${i}" data-q="${qi}" data-qf="groups">${u.esc((q.groups || []).join("\n"))}</textarea></label>
            <label class="small">Các mục: mỗi dòng "nội dung | số nhóm" (1, 2…)<textarea rows="4" data-si="${i}" data-q="${qi}" data-qf="items">${u.esc((q.items || []).map((x) => `${x.text} | ${(Number(x.group) || 0) + 1}`).join("\n"))}</textarea></label></div>`;
        else if (kind === "short")
          body = `<div class="grid g2" style="margin-top:6px"><input data-si="${i}" data-q="${qi}" data-qf="answer" value="${u.esc(q.answer == null ? "" : q.answer)}" placeholder="Đáp án"><input data-si="${i}" data-q="${qi}" data-qf="accept" value="${u.esc((q.accept || []).join(", "))}" placeholder="Cách viết khác được chấp nhận (cách nhau dấu phẩy)"></div>`;
        else
          body =
            (q.options || [])
              .map(
                (o, oi) => `<div class="row nowrap" style="margin-top:6px"><input type="radio" name="q-${i}-${qi}" data-si="${i}" data-q="${qi}" data-qans="${oi}" ${Number(q.answer) === oi ? "checked" : ""} title="Đáp án đúng"><b>${u.letter(oi)}</b>
            <input data-si="${i}" data-q="${qi}" data-qopt="${oi}" value="${u.esc(o)}"></div>`
              )
              .join("") + `<button class="btn sm ghost" data-qoptadd="${qi}" data-si="${i}">+ Phương án</button>`;
        return `<div class="card flat st-q"><div class="row nowrap"><b>Câu ${qi + 1}</b><select data-si="${i}" data-q="${qi}" data-qkind>${A.QKINDS.map(([k, l]) => `<option value="${k}" ${kind === k ? "selected" : ""}>${l}</option>`).join("")}</select>
            ${s.type === "video" ? `<label class="small row nowrap">Dừng ở giây<input type="number" style="width:90px" data-si="${i}" data-q="${qi}" data-qf="t" value="${q.t || 0}"></label>` : ""}<span class="spacer"></span>
            <button class="btn sm ghost" data-qmv="${qi}" data-d="-1" data-si="${i}">▲</button><button class="btn sm ghost" data-qdel="${qi}" data-si="${i}">✕</button></div>
          <textarea rows="2" data-si="${i}" data-q="${qi}" data-qf="q" placeholder="Nội dung câu hỏi / đoạn tư liệu">${u.esc(q.q || "")}</textarea>${body}
          <input style="margin-top:6px" placeholder="Giải thích đáp án" data-si="${i}" data-q="${qi}" data-qf="explain" value="${u.esc(q.explain || "")}"></div>`;
      })
      .join("")}<div class="row"><button class="btn sm" data-qadd="mcq" data-si="${i}">+ Câu 4 lựa chọn</button><button class="btn sm" data-qadd="tf" data-si="${i}">+ Câu Đúng/Sai</button><button class="btn sm" data-qadd="short" data-si="${i}">+ Câu trả lời ngắn</button><button class="btn sm" data-qadd="fill" data-si="${i}">+ Điền khuyết</button>${
        s.type === "quiz" ? `<button class="btn sm" data-qadd="sort" data-si="${i}">+ Kéo thả phân loại</button>` : ""
      }</div></div>`;
  }
  function cwEd(s, i) {
    return `<div class="grid g2"><label class="field">Từ khoá hàng dọc (viết liền, không dấu)<input data-si="${i}" data-k="keyword" value="${u.esc(s.keyword || "")}"></label><label class="field">Gợi ý từ khoá<input data-si="${i}" data-k="keyClue" value="${u.esc(s.keyClue || "")}"></label></div>
      <label class="field">Hàng ngang – mỗi dòng: ĐÁP ÁN | gợi ý (hàng thứ i chứa chữ thứ i của từ khoá)<textarea data-si="${i}" data-cw rows="${Math.max(4, (s.rows || []).length + 1)}">${u.esc((s.rows || []).map((r) => `${r.answer} | ${r.clue}`).join("\n"))}</textarea></label>`;
  }
  function videoEd(s, i) {
    const src = s.source || {};
    const vids = cur.bai && cur.bai.key && C.lesson(cur.bai.key) ? C.eduVideos(C.lesson(cur.bai.key)) : [];
    return `<div class="grid g2">${vids.length ? `<label class="field">Video EduHistory của bài<select data-si="${i}" data-k="source.edu"><option value="">–</option>${vids.map((v) => `<option value="${v.ma}" ${src.edu === v.ma ? "selected" : ""}>${u.esc(v.ma + " – " + v.ten)}</option>`).join("")}</select></label>` : `<label class="field">Mã video EduHistory<input data-si="${i}" data-k="source.edu" value="${u.esc(src.edu || "")}"></label>`}
      <label class="field">Hoặc đường dẫn YouTube / mp4<input data-si="${i}" data-k="source.url" value="${u.esc(src.url || "")}"></label></div>`;
  }

  // Trò chơi web: mở trang tạo trò chơi của công cụ, sao chép nội dung AI đã soạn, kiểm tra đường dẫn nhúng.
  function webEd(s, i) {
    const t = (L360.WEB_TOOLS || []).find((x) => x[0] === s.tool) || [];
    const e = L360.webEmbed ? L360.webEmbed(s.url) : { url: "", embed: "" };
    return `<div class="card flat st-web"><div class="row" style="gap:8px">${t[2] ? `<a class="btn sm primary" href="${u.esc(t[2])}" target="_blank" rel="noopener">1. Mở ${u.esc(t[1])} để tạo ↗</a>` : ""}<button class="btn sm" data-webcopy="${i}">${icon("copy")} 2. Sao chép nội dung trò chơi</button><span class="small muted">3. Dán đường dẫn / mã nhúng vào ô bên dưới.</span></div>
      <p class="tiny muted" style="margin:6px 0 0">${u.esc(t[3] || "")}. ${
        e.url ? (e.embed ? "✓ Trò chơi sẽ hiện ngay trên màn chiếu và máy học sinh." : "Đường dẫn này mở bằng mã QR/nút bấm; muốn hiện ngay trong màn chiếu hãy dán mã nhúng (Chia sẻ → Nhúng/Embed).") : "Chưa có đường dẫn."
      }</p></div>`;
  }

  /* ----- Trường chung của các loại hoạt động khác ----- */
  function fieldHtml(s, f, si) {
    const val = getP(s, f.key);
    const lab = `${u.esc(f.label)}${f.hint ? `<span class="hint">${u.esc(f.hint)}</span>` : ""}`;
    const d = `data-si="${si}" data-k="${f.key}" data-kind="${f.kind}"`;
    switch (f.kind) {
      case "textarea":
        return `<label class="field">${lab}<textarea ${d} rows="3">${u.esc(val || "")}</textarea></label>`;
      case "number":
        return `<label class="field">${lab}<input type="number" ${d} value="${val == null ? "" : u.esc(val)}"></label>`;
      case "bool":
        return `<label class="row small"><input type="checkbox" ${d} ${val ? "checked" : ""}> ${u.esc(f.label)}</label>`;
      case "select":
        return `<label class="field">${lab}<select ${d}>${f.options.map(([v, l]) => `<option value="${v}" ${val === v ? "selected" : ""}>${u.esc(l)}</option>`).join("")}</select></label>`;
      case "list":
        return `<label class="field">${lab}<span class="hint">Mỗi dòng một mục</span><textarea ${d} rows="4">${u.esc((val || []).map((x) => (typeof x === "string" ? x : x.text || x.title || "")).join("\n"))}</textarea></label>`;
      case "pair":
        return `<label class="field">${lab}<div class="row nowrap"><input type="number" ${d} data-i="0" value="${(val || [])[0] || ""}"><input type="number" ${d} data-i="1" value="${(val || [])[1] || ""}"></div></label>`;
      case "site":
        return `<label class="field">${lab}<select ${d}><option value="">–</option>${(L360.heritage ? L360.heritage.SITES : []).map((x) => `<option value="${x.id}" ${val === x.id ? "selected" : ""}>${u.esc(x.name)}</option>`).join("")}</select></label>`;
      case "options":
        return `<div class="field"><span>${lab}<span class="hint">Chọn nút tròn ở phương án đúng</span></span>${(val || [])
          .map(
            (o, i) => `<div class="row nowrap" style="margin-bottom:6px"><input type="radio" name="o-${si}" data-si="${si}" data-ans="${i}" ${s.answer === i ? "checked" : ""}><b>${u.letter(i)}</b>
            <input data-si="${si}" data-opt="${i}" value="${u.esc(o)}"><button class="btn sm ghost" data-optdel="${i}" data-si="${si}">✕</button></div>`
          )
          .join("")}<div class="row"><button class="btn sm" data-optadd data-si="${si}">+ Phương án</button>${
          s.type === "poll2" ? `<label class="row small"><input type="radio" name="o-${si}" data-si="${si}" data-ans="-1" ${s.answer == null ? "checked" : ""}> Câu hỏi ý kiến (không có đáp án)</label>` : ""
        }</div></div>`;
      case "pairs":
        return `<div class="field"><span>${lab}</span>${(val || [])
          .map(
            (p, pi) => `<div class="row nowrap" style="margin-bottom:6px"><input data-si="${si}" data-pair="${pi}" data-side="left" value="${u.esc(p.left)}"><span>↔</span>
            <input data-si="${si}" data-pair="${pi}" data-side="right" value="${u.esc(p.right)}"><button class="btn sm ghost" data-pdel="${pi}" data-si="${si}">✕</button></div>`
          )
          .join("")}<button class="btn sm" data-padd data-si="${si}">+ Cặp</button></div>`;
      case "fieldsList":
        return `<label class="field">${lab}<span class="hint">Mỗi dòng: Mã | Tên mục | Gợi ý</span><textarea data-si="${si}" data-k="${f.key}" data-kind="fieldsList" rows="5">${u.esc(
          (val || []).map((x) => [x.key, x.label, x.hint || ""].join(" | ")).join("\n")
        )}</textarea></label>`;
      case "json":
        return `<label class="field">${lab}<textarea class="mono" data-si="${si}" data-k="${f.key}" data-kind="json" rows="6">${u.esc(JSON.stringify(val || [], null, 1))}</textarea></label>`;
      case "image":
        return `<label class="field">${lab}<input ${d} value="${u.esc(val || "")}"></label>`;
      default:
        return `<label class="field">${lab}<input ${d} value="${u.esc(val || "")}"></label>`;
    }
  }

  function bindSteps(box) {
    const p = cur;
    const S0 = (el) => p.steps[Number(el.dataset.si)];
    u.$$("[data-webcopy]", box).forEach(
      (b) =>
        (b.onclick = async () => {
          const st = p.steps[Number(b.dataset.webcopy)];
          const ok = await u.copy(st.content || "");
          u.toast(ok ? "Đã sao chép nội dung – dán vào ô nhập của công cụ (mỗi dòng một mục)." : "Không sao chép được.", ok ? "ok" : "bad");
        })
    );
    const redraw = () => drawSteps();
    const on = (sel, ev, fn) => u.$$(sel, box).forEach((el) => el.addEventListener(ev, () => fn(el)));
    u.$$("[data-toggle]", box).forEach((b) => (b.onclick = () => drawSteps(openStep === Number(b.dataset.toggle) ? -1 : Number(b.dataset.toggle))));
    u.$$("[data-mv]", box).forEach(
      (b) =>
        (b.onclick = () => {
          const i = Number(b.dataset.mv);
          const j = i + Number(b.dataset.d);
          [p.steps[i], p.steps[j]] = [p.steps[j], p.steps[i]];
          openBlk.clear();
          changed();
          drawSteps(j);
        })
    );
    u.$$("[data-dup]", box).forEach(
      (b) =>
        (b.onclick = () => {
          const i = Number(b.dataset.dup);
          const c = u.clone(p.steps[i]);
          c.id = "s" + u.uid(4);
          p.steps.splice(i + 1, 0, c);
          changed();
          drawSteps(i + 1);
        })
    );
    u.$$("[data-rm]", box).forEach(
      (b) =>
        (b.onclick = async () => {
          if (!(await u.confirm("Xoá hoạt động này?", "Xoá"))) return;
          p.steps.splice(Number(b.dataset.rm), 1);
          openBlk.clear();
          changed();
          drawSteps(-1);
        })
    );
    // Trường chung
    u.$$("[data-k]", box).forEach((el) =>
      el.addEventListener(el.type === "checkbox" || el.tagName === "SELECT" ? "change" : "input", () => {
        const s = S0(el);
        const k = el.dataset.k;
        const kind = el.dataset.kind;
        let v = el.value;
        if (kind === "number") v = v === "" ? null : Number(v);
        if (kind === "bool") v = el.checked;
        if (kind === "list") v = lines(v);
        if (kind === "pair") {
          const a = Array.isArray(s[k]) ? s[k].slice() : [0, 0];
          a[Number(el.dataset.i)] = Number(v) || 0;
          v = a;
        }
        if (kind === "fieldsList") v = rows(v).filter((a) => a[0] || a[1]).map((a, i) => ({ key: a[0] || u.letter(i), label: a[1] || "", hint: a[2] || "" }));
        if (kind === "json") {
          try {
            v = JSON.parse(v);
            el.style.borderColor = "";
          } catch (e) {
            el.style.borderColor = "var(--bad)";
            return;
          }
        }
        setP(s, k, v);
        if (k === "script") delete s.loi; // lời dẫn đã sửa tay thay cho bản nhiều phần
        if (k === "keyword" && s.type === "crossword") s.keyword = L360.upWord ? L360.upWord(v || "") : v;
        if (k === "phase") return changed(), drawSteps();
        changed();
        preview();
      })
    );
    // Khối & trang
    u.$$("[data-more]", box).forEach((d) => (d.ontoggle = (e) => e.target === d && (moreOpen = d.open)));
    u.$$("[data-btog]", box).forEach(
      (b) =>
        (b.onclick = () => {
          const k = b.dataset.si + ":" + b.dataset.btog;
          openBlk.has(k) ? openBlk.delete(k) : openBlk.add(k);
          redraw();
        })
    );
    const grow = (t) => ((t.style.height = "auto"), (t.style.height = t.scrollHeight + 2 + "px"));
    u.$$("textarea[data-gr]", box).forEach((el) => {
      grow(el);
      el.addEventListener("input", () => {
        grow(el);
        gridSet(getP(S0(el), el.dataset.gp), Number(el.dataset.gr), Number(el.dataset.gc), el.value.replace(/\n/g, " "));
        changed();
        preview();
      });
    });
    u.$$("[data-gadd]", box).forEach((b) => (b.onclick = () => (gridAdd(getP(S0(b), b.dataset.gp)), changed(), redraw())));
    u.$$("[data-gdel]", box).forEach((b) => (b.onclick = () => (gridDel(getP(S0(b), b.dataset.gp), Number(b.dataset.gdel)), changed(), redraw())));
    on("[data-bp]", "input", (el) => {
      setP(S0(el), el.dataset.bp, el.value);
      changed();
      preview();
    });
    on("select[data-bp]", "change", (el) => {
      setP(S0(el), el.dataset.bp, el.value);
      changed();
      preview();
    });
    on("[data-bsua]", "input", (el) => {
      const [kd, key] = el.dataset.lk.split(".");
      SUA[kd].l[key][1](el.value, getP(S0(el), el.dataset.bsua));
      changed();
      preview();
    });
    on("[data-bjson]", "change", (el) => {
      try {
        const v = JSON.parse(el.value);
        if (!v || typeof v !== "object" || Array.isArray(v)) throw 0;
        const b = getP(S0(el), el.dataset.bjson);
        Object.keys(b).forEach((x) => delete b[x]);
        Object.assign(b, v, { kind: v.kind || el.closest("[data-kind]").dataset.kind });
        el.style.borderColor = "";
        changed();
        redraw();
      } catch (e) {
        el.style.borderColor = "var(--bad)";
        u.toast("Dữ liệu của khối chưa đúng: kiểm tra dấu phẩy, dấu ngoặc.", "bad", 4000);
      }
    });
    on("[data-bl]", "input", (el) => {
      const b = getP(S0(el), el.dataset.bl);
      LINES[el.dataset.lk][1](el.value, b);
      changed();
      preview();
    });
    u.$$("[data-pg]", box).forEach((b) => (b.onclick = () => ((openPage = Number(b.dataset.pg)), redraw())));
    u.$$("[data-pgadd]", box).forEach(
      (b) =>
        (b.onclick = () => {
          const s = S0(b);
          s.pages.push({ title: "", blocks: [Object.assign({ kind: "image" }, u.clone(BLANK.image)), { kind: "list", items: [""] }] });
          openPage = s.pages.length - 1;
          changed();
          redraw();
        })
    );
    u.$$("[data-pgrm]", box).forEach(
      (b) =>
        (b.onclick = async () => {
          if (!(await u.confirm("Xoá trang này?", "Xoá"))) return;
          S0(b).pages.splice(Number(b.dataset.pgrm), 1);
          openPage = 0;
          changed();
          redraw();
        })
    );
    u.$$("[data-blkadd]", box).forEach(
      (b) =>
        (b.onclick = () => {
          const k = u.$("#newBlk", box).value;
          S0(b).pages[Number(b.dataset.blkadd)].blocks.push(Object.assign({ kind: k }, u.clone(BLANK[k] || MAU_KHOI[k] || {})));
          openBlk.add(`${b.dataset.si}:pages.${b.dataset.blkadd}.blocks.${S0(b).pages[Number(b.dataset.blkadd)].blocks.length - 1}`);
          changed();
          redraw();
        })
    );
    const parentOf = (s, path) => {
      const ks = path.split(".");
      const idx = Number(ks.pop());
      return [getP(s, ks.join(".")), idx];
    };
    u.$$("[data-bmv]", box).forEach(
      (b) =>
        (b.onclick = () => {
          const [list, i] = parentOf(S0(b), b.dataset.bmv);
          const j = i + Number(b.dataset.d);
          if (j < 0 || j >= list.length) return;
          [list[i], list[j]] = [list[j], list[i]];
          openBlk.clear();
          changed();
          redraw();
        })
    );
    u.$$("[data-brm]", box).forEach(
      (b) =>
        (b.onclick = () => {
          const [list, i] = parentOf(S0(b), b.dataset.brm);
          list.splice(i, 1);
          openBlk.clear();
          changed();
          redraw();
        })
    );
    u.$$("[data-galadd]", box).forEach((b) => (b.onclick = () => (getP(S0(b), b.dataset.galadd).images.push({ query: "", src: "" }), changed(), redraw())));
    u.$$("[data-pick]", box).forEach(
      (b) =>
        (b.onclick = async () => {
          const target = getP(S0(b), b.dataset.pick);
          const r = await L360.Images.pick({ query: target.query || target.caption || "", alt: target.alt || "", kind: target.kind || "" });
          if (!r) return;
          target.src = r.src;
          target.credit = r.credit || target.credit || "";
          target.verified = true;
          target.auto = false;
          target.page = r.page || "";
          if (!target.caption && r.caption) target.caption = r.caption;
          changed();
          redraw();
        })
    );
    u.$$("[data-unimg]", box).forEach((b) => (b.onclick = () => ((getP(S0(b), b.dataset.unimg).src = ""), changed(), redraw())));
    // Câu hỏi
    const Q = (el) => S0(el).questions[Number(el.dataset.q)];
    on("[data-qf]", "input", (el) => {
      const q = Q(el);
      const f = el.dataset.qf;
      if (f === "bank") q.bank = el.value.split(";").map((x) => x.trim()).filter(Boolean);
      else if (f === "groups") q.groups = el.value.split("\n").map((x) => x.trim()).filter(Boolean).slice(0, 4);
      else if (f === "items")
        q.items = el.value
          .split("\n")
          .map((ln) => ln.trim())
          .filter(Boolean)
          .map((ln) => {
            const m = ln.match(/^(.*?)\s*\|\s*(\d+)\s*$/);
            return m ? { text: m[1].trim(), group: Math.max(0, Number(m[2]) - 1) } : { text: ln, group: 0 };
          });
      else q[f] = f === "accept" ? el.value.split(",").map((x) => x.trim()).filter(Boolean) : f === "t" ? Number(el.value) || 0 : el.value;
      changed();
    });
    on("[data-qopt]", "input", (el) => ((Q(el).options[Number(el.dataset.qopt)] = el.value), changed()));
    on("[data-qans]", "change", (el) => ((Q(el).answer = Number(el.dataset.qans)), changed()));
    on("[data-st]", "input", (el) => ((Q(el).statements[Number(el.dataset.st)].text = el.value), changed()));
    on("[data-sta]", "change", (el) => ((Q(el).statements[Number(el.dataset.sta)].answer = el.checked), changed(), redraw()));
    on("[data-qkind]", "change", (el) => {
      const q = Q(el);
      q.kind = el.value;
      if (q.kind === "mcq" && !(q.options || []).length) Object.assign(q, { options: ["", "", "", ""], answer: 0 });
      if (q.kind === "tf" && (q.statements || []).length !== 4) q.statements = [0, 1, 2, 3].map((j) => ({ text: "", answer: j % 2 === 0 }));
      if (q.kind === "short" && q.answer == null) q.answer = "";
      if (q.kind === "fill" && q.text == null) Object.assign(q, { text: "", bank: [] });
      if (q.kind === "sort" && !Array.isArray(q.groups)) Object.assign(q, { groups: ["Nhóm 1", "Nhóm 2"], items: [] });
      changed();
      redraw();
    });
    u.$$("[data-qoptadd]", box).forEach((b) => (b.onclick = () => (Q({ dataset: { si: b.dataset.si, q: b.dataset.qoptadd } }).options.push(""), changed(), redraw())));
    u.$$("[data-qadd]", box).forEach(
      (b) =>
        (b.onclick = () => {
          const k = b.dataset.qadd;
          const s = S0(b);
          s.questions = s.questions || [];
          s.questions.push(
            k === "tf"
              ? { kind: "tf", q: "", statements: [0, 1, 2, 3].map((j) => ({ text: "", answer: j % 2 === 0 })), explain: "" }
              : k === "short"
              ? { kind: "short", q: "", answer: "", accept: [], explain: "" }
              : k === "fill"
              ? { kind: "fill", q: "Chọn từ thích hợp điền vào chỗ trống.", text: "", bank: [], explain: "" }
              : k === "sort"
              ? { kind: "sort", q: "Kéo mỗi ý vào đúng nhóm.", groups: ["Nhóm 1", "Nhóm 2"], items: [], explain: "" }
              : { kind: "mcq", q: "", options: ["", "", "", ""], answer: 0, explain: "" }
          );
          changed();
          redraw();
        })
    );
    u.$$("[data-qdel]", box).forEach((b) => (b.onclick = () => (S0(b).questions.splice(Number(b.dataset.qdel), 1), changed(), redraw())));
    u.$$("[data-qmv]", box).forEach(
      (b) =>
        (b.onclick = () => {
          const qs = S0(b).questions;
          const i = Number(b.dataset.qmv);
          if (i < 1) return;
          [qs[i - 1], qs[i]] = [qs[i], qs[i - 1]];
          changed();
          redraw();
        })
    );
    // Ô chữ
    on("[data-cw]", "input", (el) => {
      const s = S0(el);
      s.rows = rows(el.value).map((r) => ({ answer: L360.upWord ? L360.upWord(r[0]) : r[0], clue: r[1] || "" }));
      changed();
    });
    // Phương án (poll2, explore…)
    on("[data-opt]", "input", (el) => ((S0(el).options[Number(el.dataset.opt)] = el.value), changed()));
    on("[data-ans]", "change", (el) => ((S0(el).answer = Number(el.dataset.ans) < 0 ? null : Number(el.dataset.ans)), changed()));
    u.$$("[data-optadd]", box).forEach((b) => (b.onclick = () => ((S0(b).options = (S0(b).options || []).concat("")), changed(), redraw())));
    u.$$("[data-optdel]", box).forEach(
      (b) =>
        (b.onclick = () => {
          const s = S0(b);
          const i = Number(b.dataset.optdel);
          s.options.splice(i, 1);
          if (s.answer === i) s.answer = 0;
          else if (s.answer > i) s.answer--;
          changed();
          redraw();
        })
    );
    on("[data-pair]", "input", (el) => ((S0(el).pairs[Number(el.dataset.pair)][el.dataset.side] = el.value), changed()));
    u.$$("[data-padd]", box).forEach((b) => (b.onclick = () => ((S0(b).pairs = (S0(b).pairs || []).concat({ left: "", right: "" })), changed(), redraw())));
    u.$$("[data-pdel]", box).forEach((b) => (b.onclick = () => (S0(b).pairs.splice(Number(b.dataset.pdel), 1), changed(), redraw())));
    u.$$("[data-rawapply]", box).forEach(
      (b) =>
        (b.onclick = () => {
          const i = Number(b.dataset.rawapply);
          try {
            p.steps[i] = JSON.parse(u.$(`[data-raw="${i}"]`, box).value);
            changed();
            drawSteps(i);
          } catch (e) {
            u.toast("JSON chưa hợp lệ.", "bad");
          }
        })
    );
  }

  // Xem trước bước đang mở (trang bài giảng hoặc màn chiếu của hoạt động).
  // Khung xem trước là chính trang màn chiếu (chế độ xem=1) thu nhỏ nên hiện đủ toàn bộ nội dung như khi dạy.
  const preview = u.debounce(() => {
    const el = u.$("#prev");
    if (!el || !cur || !xemReady) return;
    const n = cur.steps.length;
    const i = Math.max(0, Math.min(openStep < 0 ? xemStep : openStep, n - 1));
    xemStep = i;
    const s = cur.steps[i];
    if (!s) return;
    const np = Math.max(1, (s.pages || []).length);
    const pg = Math.min(openPage, np - 1);
    try {
      el.contentWindow.postMessage({ type: "l360-xem", pack: u.clone(cur), step: i, page: pg }, location.origin);
    } catch (e) {
      console.warn("Xem trước:", e);
    }
    u.$("#xemT").textContent = `${i + 1}. ${s.title || ""}`;
    u.$("#xemN").textContent = s.type === "slide" && np > 1 ? `Trang ${pg + 1}/${np}` : `${i + 1}/${n}`;
    u.$("#xemP").disabled = i === 0 && pg === 0;
    u.$("#xemX").disabled = i === n - 1 && pg === np - 1;
  }, 160);
  let xemStep = 0;
  // Sang trang trước/sau, hết trang thì sang hoạt động kế.
  function xemGo(d) {
    if (!cur) return;
    const i = openStep < 0 ? xemStep : openStep;
    const np = Math.max(1, ((cur.steps[i] || {}).pages || []).length);
    const pg = Math.min(openPage, np - 1) + d;
    if (pg >= 0 && pg < np) {
      openPage = pg;
      return drawSteps();
    }
    const j = i + d;
    if (j < 0 || j >= cur.steps.length) return;
    drawSteps(j);
    if (d < 0) {
      openPage = Math.max(0, (cur.steps[j].pages || []).length - 1);
      drawSteps();
    }
  }
  function xemFull(on) {
    const c = u.$("#xemCard");
    if (!c) return;
    c.classList.toggle("full", on);
    document.documentElement.classList.toggle("xem-mo", on);
    u.$("#xemF").textContent = on ? "Đóng ✕" : "Xem cả bài";
    xemFit();
  }
  // Khung luôn vẽ ở cỡ 1600 × 900 rồi thu vừa ô.
  function xemFit() {
    const w = u.$("#xemW");
    if (!w) return;
    const f = u.$("#prev");
    f.style.transform = `scale(${w.clientWidth / 1600})`;
  }
  window.addEventListener("resize", xemFit);
  document.addEventListener("keydown", (e) => {
    const c = u.$("#xemCard");
    if (!c || !c.classList.contains("full")) return;
    if (e.key === "Escape") xemFull(false);
    else if (e.key === "ArrowRight" || e.key === " ") xemGo(1);
    else if (e.key === "ArrowLeft") xemGo(-1);
    else return;
    e.preventDefault();
  });
  window.addEventListener("message", (e) => {
    const f = u.$("#prev");
    if (!f || e.origin !== location.origin || e.source !== f.contentWindow) return;
    const m = e.data || {};
    if (m.type === "l360-xem-san-sang") {
      xemReady = true;
      xemFit();
      preview();
    } else if (m.type === "l360-xem-bam") xemPick(m);
  });
  // Bấm vào nội dung trên khung xem trước → mở và chọn đúng ô nhập.
  function xemPick(m) {
    const i = openStep < 0 ? xemStep : openStep;
    const s = cur && cur.steps[i];
    if (!s) return;
    const norm = (t) => String(t == null ? "" : t).replace(/\*\*|\[\[|\]\]|^\s*[-•]\s+/gm, "").replace(/\s+/g, " ").trim().toLowerCase();
    const want = norm(m.text);
    if (!want && !m.img) return;
    if (u.$("#xemCard").classList.contains("full")) xemFull(false);
    if (openStep !== i) openStep = i;
    if (s.type === "slide") {
      const pi = Math.min(openPage, (s.pages || []).length - 1);
      const bl = ((s.pages || [])[pi] || {}).blocks || [];
      const hit = (b) => {
        let ok = false;
        const walk = (x) => {
          if (ok || x == null) return;
          if (typeof x === "object") return Object.values(x).forEach(walk);
          const t = norm(x);
          if (m.img ? String(x) === m.img : t.length > 1 && (t === want || t.includes(want) || (t.length > 3 && want.includes(t)))) ok = true;
        };
        walk(Object.assign({}, b, { kind: null }));
        return ok;
      };
      const j = bl.findIndex(hit);
      if (j >= 0) openBlk.add(i + ":" + `pages.${pi}.blocks.${j}`);
    }
    drawSteps();
    const box = u.$(`#stepsEd [data-step="${i}"]`);
    if (!box) return;
    let best = null;
    if (m.img) best = u.$$(".st-thumb img", box).find((x) => x.getAttribute("src") === m.img);
    else {
      const ins = u.$$("input:not([type=checkbox]):not([type=radio]):not([type=number]),textarea:not(.mono)", box);
      best = ins.find((x) => norm(x.value) === want) || ins.find((x) => want.length > 1 && norm(x.value).includes(want)) || ins.find((x) => norm(x.value).length > 3 && want.includes(norm(x.value)));
    }
    if (!best) return box.scrollIntoView({ behavior: "smooth", block: "start" });
    const d = best.closest("details");
    if (d) d.open = true;
    const mark = best.tagName === "IMG" ? best.closest(".st-img") : best;
    mark.scrollIntoView({ behavior: "smooth", block: "center" });
    if (best.focus) best.focus({ preventScroll: true });
    mark.classList.add("st-flash");
    setTimeout(() => mark.classList.remove("st-flash"), 1600);
  }

  const validate = u.debounce(() => {
    const el = u.$("#val");
    if (!el || !cur) return;
    const v = Pack.validate(cur);
    const n = Pack.normalize(cur);
    const mins = n.steps.reduce((a, s) => a + (s.minutes || 0), 0);
    const c = Pack.phaseCount(n);
    const missing = L360.Images.slots(n).filter((x) => !x.block.src).length;
    el.innerHTML = `<div class="row" style="gap:6px">${L360.PHASES.map((x) => `<span class="ph-dot ${n.steps.some((s) => s.phase === x.id) ? "on" : ""}" style="--c:${PH_COL[x.id]}" title="${x.name}: ${c[x.id] || 0} hoạt động">${x.short}</span>`).join("")}<span class="small"><b>${mins}</b>/${n.duration} phút</span></div>
      ${missing ? `<p class="small" style="color:var(--warn);margin:8px 0 0">${missing} khối ảnh chưa có ảnh.</p>` : ""}
      ${v.errors.length ? `<p class="pill bad" style="margin-top:8px">${v.errors.length} lỗi</p><ul class="small" style="color:var(--bad)">${v.errors.map((e) => `<li>${u.esc(e)}</li>`).join("")}</ul>` : `<p class="pill ok" style="margin-top:8px">✓ Chạy được</p>`}
      ${v.warnings.length ? `<details><summary class="small">${v.warnings.length} gợi ý</summary><ul class="small" style="color:var(--warn)">${v.warnings.map((e) => `<li>${u.esc(e)}</li>`).join("")}</ul></details>` : ""}${dirty ? `<p class="small muted">Có thay đổi chưa lưu.</p>` : ""}`;
  }, 250);
  const autosave = u.debounce(() => dirty && saveDraft(true), 4000);
  // Hoàn tác / làm lại trong trình soạn (tối đa 40 bước).
  const hist = { stack: [], i: -1, lock: false };
  const snap = u.debounce(() => {
    if (!cur || hist.lock) return;
    const j = JSON.stringify(cur);
    if (hist.stack[hist.i] === j) return;
    hist.stack = hist.stack.slice(0, hist.i + 1).concat(j).slice(-40);
    hist.i = hist.stack.length - 1;
    undoBtns();
  }, 500);
  function histReset() {
    hist.stack = cur ? [JSON.stringify(cur)] : [];
    hist.i = hist.stack.length - 1;
    undoBtns();
  }
  function undoBtns() {
    const a = u.$("#undo"), b = u.$("#redo");
    if (a) a.disabled = hist.i <= 0;
    if (b) b.disabled = hist.i >= hist.stack.length - 1;
  }
  function histGo(d) {
    const k = hist.i + d;
    if (k < 0 || k >= hist.stack.length) return;
    hist.i = k;
    hist.lock = true;
    cur = JSON.parse(hist.stack[k]);
    dirty = true;
    autosave();
    if (tab === "soan") render();
    hist.lock = false;
    undoBtns();
    u.toast(d < 0 ? "Đã hoàn tác." : "Đã làm lại.", "", 1200);
  }
  document.addEventListener("keydown", (e) => {
    if (tab !== "soan" || !(e.ctrlKey || e.metaKey) || (e.key || "").toLowerCase() !== "z") return;
    if (e.target && e.target.closest && e.target.closest("input,textarea")) return; // để ô nhập tự hoàn tác chữ
    e.preventDefault();
    histGo(e.shiftKey ? 1 : -1);
  });
  function changed() {
    dirty = true;
    validate();
    autosave();
    snap();
  }
  async function saveDraft(quiet) {
    if (!cur) return;
    cur.meta = Object.assign({}, cur.meta, { savedAt: Date.now() });
    const saved = await Lib.drafts.save(Pack.normalize(cur), teacher);
    cur.id = saved.id;
    dirty = false;
    validate();
    if (!quiet) u.toast("Đã lưu nháp.", "ok");
  }
  async function publish() {
    const v = Pack.validate(cur);
    if (v.errors.length) return u.toast("Còn lỗi – xem khung Kiểm tra trước khi đăng.", "bad");
    if (L360.isLocal) return u.toast("Chế độ Diễn tập chỉ lưu trên máy này. Đăng nhập trực tuyến để đăng lên thư viện trường.", "bad", 4500);
    if (!(await u.confirm(`Đăng “${cur.title}” lên thư viện trường? Mọi giáo viên sẽ thấy và dùng được, kèm tên **${teacher.name || teacher.email}**.`, "Đăng"))) return;
    await saveDraft(true);
    const p = await Lib.publish(cur, teacher);
    cur.meta = Object.assign({}, cur.meta, { publishedAt: Date.now(), publishedId: p.id });
    await saveDraft(true);
    u.toast("Đã đăng lên thư viện trường.", "ok");
  }
  async function autoImages(fromAi) {
    if (!cur) return;
    const n = Pack.normalize(cur);
    const hasYt = n.steps.some((s) => (s.type === "video" && s.source && s.source.url) || (s.pages || []).some((pg) => (pg.blocks || []).some((b) => b.kind === "video" && (b.url || b.src))));
    const need = L360.Images.slots(n).filter((x) => (!x.block.src && (x.block.query || x.block.caption || x.block.alt)) || (x.block.src && !x.block.verified && !/^data:|^assets\//.test(x.block.src))).length;
    if (!need && !hasYt) return fromAi ? null : u.toast("Không có khối ảnh nào cần tìm.", "ok");
    u.toast(`Đang tìm ${need} ảnh từ Wikipedia/Wikimedia Commons…`, "", 3000);
    const r = await L360.Images.autoFill(cur, (i, t) => {
      const el = u.$("#imgs");
      if (el) el.textContent = `Đang tìm ảnh ${i}/${t}…`;
    });
    const el = u.$("#imgs");
    if (el) el.innerHTML = `${icon("image")} Tìm ảnh cho khối còn thiếu`;
    // Video YouTube do AI đưa: kiểm tra có thật (ảnh xem trước của video phải tồn tại).
    const vids = [];
    cur.steps.forEach((s) => {
      if (s.type === "video" && s.source) vids.push(s.source);
      (s.pages || []).forEach((pg) => (pg.blocks || []).forEach((b) => b.kind === "video" && vids.push(b)));
    });
    let bad = 0;
    for (const v of vids) {
      const m = String(v.url || v.src || "").match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([A-Za-z0-9_-]{11})/);
      if (!m) continue;
      const d = await L360.Images.probe(`https://i.ytimg.com/vi/${m[1]}/mqdefault.jpg`);
      v.broken = !(d && d.w > 120);
      if (v.broken) bad++;
    }
    if (bad) u.toast(`${bad} video YouTube không mở được – xem cảnh báo trong trình soạn và thay video khác.`, "bad", 7000);
    changed();
    if (tab === "soan") drawSteps();
    u.toast(
      `Ảnh: ${r.verified} ảnh AI chọn đã xác minh có thật và đủ nét; ${r.found} ảnh tìm tự động theo mô tả${r.replaced ? ` (thay ${r.replaced} ảnh AI ghi sai)` : ""}.${r.missing ? ` Còn ${r.missing} khối cần chọn tay.` : ""} Ảnh tìm tự động có nhãn “Cần kiểm tra”.`,
      "ok",
      7000
    );
  }

  /* ================= Các tiết cùng bài (cho giáo án & PPT) ================= */
  async function siblings() {
    const all = (await Lib.drafts.list(teacher)).map((p) => Pack.normalize(p));
    const key = cur.bai && cur.bai.key;
    const same = key ? all.filter((p) => p.bai && p.bai.key === key) : [cur];
    if (!same.find((p) => p.id === cur.id)) same.push(Pack.normalize(cur));
    return same.map((p) => (p.id === cur.id ? Pack.normalize(cur) : p)).sort((a, b) => a.tiet.so - b.tiet.so);
  }
  function packPicker(list, sel) {
    return `<div class="col" style="gap:6px">${list
      .map((p) => `<label class="row small st-pk"><input type="checkbox" data-pk2="${u.esc(p.id)}" ${sel.includes(p.id) ? "checked" : ""}><b>Tiết ${p.tiet.so}${p.tiet.tong > 1 ? "/" + p.tiet.tong : ""}</b><span class="ellipsis">${u.esc(p.title)}</span>${p.id === cur.id ? `<span class="pill accent">đang mở</span>` : ""}</label>`)
      .join("")}</div>`;
  }

  /* ================= Giáo án Word ================= */
  async function khbdPane(pane) {
    if (!cur) return needPack(pane, "Giáo án được dựng từ tiết học (hoặc các tiết của cùng một bài).");
    if (dirty) await saveDraft(true);
    const list = await siblings();
    // Phần vừa sửa ở trang chiếu, câu hỏi được đưa vào giáo án theo mã nhiệm vụ.
    const st = { sel: list.map((p) => p.id), k: cur.khbd ? L360.Khbd.dongBo(cur.khbd, list).k : null, ppct: (cur.meta && cur.meta.ppct) || (cur.ppct && cur.ppct.cacTiet ? cur.ppct.cacTiet.join(", ") : ""), tuan: (cur.meta && cur.meta.tuan) || (cur.ppct && cur.ppct.tuanBai ? cur.ppct.tuanBai.join(", ") : ""), extra: "" };
    const chosen = () => list.filter((p) => st.sel.includes(p.id));
    st.v = Number((cur.meta && cur.meta.khbdV) || 1);
    // Tên tệp Edoc: lấy môn, lớp, tuần, tiết theo Phụ lục 1, tên bài theo SGK, tên giáo viên.
    const edoc = () => {
      const p0 = chosen()[0] || cur;
      const l = p0.bai && p0.bai.key ? C.lesson(p0.bai.key) : null;
      const cd = !!((l && /^cd/.test(l.bookId)) || (p0.ppct && /^cd-/.test(p0.ppct.doc || "")));
      return L360.Khbd.edocName({ lop: p0.grade, mon: p0.subjectId, monTen: p0.subject, cd, tuan: st.tuan, tiet: st.ppct, tenBai: (l && l.ten) || (p0.bai && p0.bai.ten) || p0.title, gv: (st.k && st.k.giaoVien) || teacher.name || "", v: st.v });
    };
    const draw = () => {
      const v = st.k ? L360.Khbd.validate(st.k) : null;
      pane.innerHTML = `<div class="st-kh"><aside class="col" style="gap:14px">
        <section class="card"><h3>1. Các tiết đưa vào giáo án</h3>${packPicker(list, st.sel)}
          <div class="grid g2" style="margin-top:10px"><label class="field">Tiết theo PPCT<input id="ppct" value="${u.esc(st.ppct)}" placeholder="44, 45, 46"></label><label class="field">Tuần<input id="tuan" value="${u.esc(st.tuan)}" placeholder="33, 34"></label></div></section>
        <section class="card"><h3>2. Soạn giáo án</h3>
          <button class="btn block" id="skel">${icon("doc")} Tạo khung ngay từ tiết học (không cần AI)</button>
          <p class="small muted" style="margin:8px 0">Khung có đủ tiến trình, 4 bước của từng nhiệm vụ, nội dung trình chiếu, câu hỏi, đáp án khớp bài giảng PowerPoint. Phần mục tiêu, năng lực số đánh dấu […] để thầy cô điền.</p>
          <hr><b class="small">Giáo án đầy đủ bằng trợ lý AI</b>
          <label class="field">Yêu cầu thêm (không bắt buộc)<input id="extra" value="${u.esc(st.extra)}" placeholder="Ví dụ: liên hệ địa phương Bắc Ninh"></label>
          <div class="row"><button class="btn primary" id="kp">${icon("copy")} Sao chép lời nhắc</button>${AI_LINKS.map(([n, l]) => `<a class="btn sm" href="${l}" target="_blank" rel="noopener">${n} ↗</a>`).join("")}</div>
          <p class="small muted" style="margin-top:6px">Lời nhắc đã gồm toàn bộ hoạt động, câu hỏi; kèm khung năng lực số TT 02/2025 và năng lực AI QĐ 2422. Có thể đính kèm giáo án cũ để AI giữ văn phong.</p>
          <textarea id="kres" rows="5" placeholder="Dán câu trả lời của trợ lý AI (khối \`\`\`json\`\`\`)…"></textarea><button class="btn" id="kread" style="margin-top:6px">Đọc giáo án</button></section>
        ${
          st.k
            ? `<section class="card"><h3>3. Tải về</h3>${v.errors.length ? `<ul class="small" style="color:var(--bad)">${v.errors.map((e) => `<li>${u.esc(e)}</li>`).join("")}</ul>` : ""}${
                v.warnings.length ? `<ul class="small" style="color:var(--warn)">${v.warnings.map((e) => `<li>${u.esc(e)}</li>`).join("")}</ul>` : ""
              }<label class="field">Tên tệp nộp Edoc<span class="hint">Cấp học_Khối_Tổ-Môn_KHBD_Tuần-Tiết_Tên bài_Tên giáo viên_v#</span><input id="kname" value="${u.esc(edoc())}" style="font-size:.82rem"></label>
              <div class="row nowrap" style="gap:8px;margin:-4px 0 10px"><label class="small row nowrap" style="gap:6px">Phiên bản v<input id="kv" type="number" min="1" value="${st.v}" style="width:64px"></label><button class="btn sm ghost" id="kcp">${icon("copy")} Sao chép tên</button></div>
              <div class="col" style="gap:8px"><button class="btn primary" id="kdoc">${icon("download")} Tải Word (.docx)</button><button class="btn" id="kpdf">${icon("print")} Tải PDF (in / lưu PDF)</button><button class="btn" id="ksave">${icon("save")} Lưu giáo án vào tiết học</button><button class="btn sm ghost" id="kjson">Tải JSON giáo án</button></div>
              <p class="tiny muted" style="margin-top:8px">Đúng mẫu của tổ: A4, Times New Roman 13, lề 2–2–2–2,5 cm, chân trang 04.07-BM//ĐT/HDCV/FE-FSC; cuối giáo án có bảng ký “Xác nhận của Tổ chuyên môn – Người soạn”; phụ lục có phiếu học tập trước, trong và sau giờ học. Mã năng lực số tô đỏ, năng lực AI tô xanh.</p></section>`
            : ""
        }</aside>
        <section class="card st-kh-prev">${st.k ? L360.Khbd.html(st.k) : `<div class="empty" style="padding:60px 20px">${icon("doc")}<br>Xem trước giáo án hiện ở đây.</div>`}</section></div>`;
      u.$$("[data-pk2]").forEach((el) => (el.onchange = () => ((st.sel = el.checked ? st.sel.concat(el.dataset.pk2) : st.sel.filter((x) => x !== el.dataset.pk2)), draw())));
      u.$("#ppct").oninput = (e) => (st.ppct = e.target.value);
      u.$("#tuan").oninput = (e) => (st.tuan = e.target.value);
      u.$("#extra").oninput = (e) => (st.extra = e.target.value);
      u.$("#skel").onclick = () => {
        if (!chosen().length) return u.toast("Chọn ít nhất 1 tiết.", "bad");
        st.k = applyPpct(L360.Khbd.fromPacks(chosen()));
        draw();
      };
      u.$("#kp").onclick = async () => {
        if (!chosen().length) return u.toast("Chọn ít nhất 1 tiết.", "bad");
        const p0 = chosen()[0];
        const l = p0.bai.key ? C.lesson(p0.bai.key) : null;
        const ok = await u.copy(
          L360.Khbd.prompt({ packs: chosen(), subject: C.subjectName(p0.subjectId, p0.grade), book: l ? l.bookTitle : "", bai: Object.assign({}, p0.bai, l ? { trang: l.trang } : {}), giaoVien: teacher.name || "", ppct: st.ppct, tuan: st.tuan, extra: st.extra })
        );
        u.toast(ok ? "Đã sao chép lời nhắc soạn giáo án." : "Không sao chép được.", ok ? "ok" : "bad");
      };
      u.$("#kread").onclick = () => {
        try {
          const raw = L360.Khbd.parse(u.$("#kres").value);
          st.k = L360.Khbd.normalize(raw);
          if (!st.k.giaoVien) st.k.giaoVien = teacher.name || "";
          draw();
        } catch (e) {
          u.toast("Không tìm thấy JSON giáo án hợp lệ.", "bad");
        }
      };
      if (st.k) {
        u.$("#kdoc").onclick = async () => {
          const b = u.$("#kdoc");
          b.disabled = true;
          b.textContent = "Đang tạo tệp Word…";
          try {
            await L360.Khbd.download(st.k, (u.$("#kname").value.trim() || edoc()) + ".docx");
          } catch (e) {
            u.toast("Không tạo được tệp Word: " + e.message, "bad");
          }
          b.disabled = false;
          b.innerHTML = `${icon("download")} Tải Word (.docx)`;
        };
        u.$("#kpdf").onclick = () => {
          try {
            L360.Khbd.pdf(st.k, u.$("#kname").value.trim() || edoc());
          } catch (e) {
            u.toast(e.message, "bad", 5000);
          }
        };
        u.$("#kv").onchange = (e) => {
          st.v = Math.max(1, Number(e.target.value) || 1);
          cur.meta = Object.assign({}, cur.meta, { khbdV: st.v });
          u.$("#kname").value = edoc();
        };
        u.$("#kcp").onclick = async () => (await u.copy(u.$("#kname").value)) && u.toast("Đã sao chép tên tệp.", "ok");
        u.$("#ksave").onclick = async () => {
          cur.khbd = st.k;
          cur.meta = Object.assign({}, cur.meta, { ppct: st.ppct, tuan: st.tuan, khbdV: st.v });
          await saveDraft(false);
        };
        u.$("#kjson").onclick = () => u.download(`khbd-${cur.id}.json`, JSON.stringify(st.k, null, 2), "application/json");
      }
    };
    function applyPpct(k) {
      const nums = String(st.ppct || "").split(/[,;\s]+/).filter(Boolean);
      if (nums.length) {
        k.tiet.forEach((t, i) => nums[i] && (t.ten = t.ten.replace("[…]", nums[i])));
        k.thoiGian = `${(cur.ppct && cur.ppct.tong) || Math.max(k.tiet.length, nums.length)} tiết (Tiết ${nums.join(", ")} theo PPCT${st.tuan ? " – Tuần " + st.tuan : ""})`;
      } else if (st.tuan) k.thoiGian = k.thoiGian.replace("Tuần […]", "Tuần " + st.tuan);
      if (!k.giaoVien) k.giaoVien = teacher.name || "";
      return k;
    }
    draw();
  }

  /* ================= PowerPoint ================= */
  async function pptPane(pane) {
    if (!cur) return needPack(pane, "Bài giảng PowerPoint được dựng từ tiết học đã soạn.");
    if (dirty) await saveDraft(true);
    const list = await siblings();
    const st = { sel: [cur.id], font: localStorage.getItem("l360:pptFont") || "Arial" };
    const draw = () => {
      const chosen = list.filter((p) => st.sel.includes(p.id));
      const pl = chosen.length ? L360.Pptx.plan(chosen) : { slides: [] };
      const NAMES = { title: "Trang bìa", goals: "Mục tiêu", phase: "Chuyển pha", page: "Bài giảng", video: "Video", q: "Câu hỏi", qans: "Đáp án", cw: "Ô chữ", match: "Ghép nối", order: "Sắp xếp", group: "Nhiệm vụ nhóm", sheet: "Phiếu học tập", cards: "Chọn thẻ", auction: "Đấu giá", task: "Nhiệm vụ", recap: "Ghi nhớ", end: "Kết thúc" };
      const per = chosen.length ? Math.round(pl.slides.length / chosen.length) : 0;
      pane.innerHTML = `<div class="st-kh"><aside class="col" style="gap:14px"><section class="card"><h3>Các tiết</h3>${packPicker(list, st.sel)}
          <label class="field" style="margin-top:10px">Phông chữ<select id="font">${["Arial", "Calibri", "Times New Roman", "Be Vietnam Pro"].map((f) => `<option ${f === st.font ? "selected" : ""}>${f}</option>`).join("")}</select><span class="hint">Arial có sẵn trên mọi máy (Windows, Mac, iPad, Google Trang trình bày) nên trình chiếu offline không lỗi phông; Calibri cần máy có cài Office. Be Vietnam Pro chỉ đúng khi máy chiếu đã cài phông này.</span></label>
          <div class="note small" style="margin-top:10px">${L360.icon("info")} Tệp dùng được <b>không cần mạng</b>: ảnh đã nhúng sẵn, có hiệu ứng bấm để hiện (từng ý, đáp án đúng, giải thích, ô chữ lật từng hàng, ghép nối, sơ đồ hiện từng nhánh) và <b>thanh đếm giờ</b> ở trang hoạt động: bấm để chạy, hết giờ hiện “Hết giờ!”. Video cần mạng khi chiếu.</div>
          <button class="btn primary block lg" id="mk" style="margin-top:10px">${icon("download")} Tải PowerPoint (.pptx)</button><p class="small muted" id="mkmsg" style="margin-top:8px"></p></section>
        <section class="card small"><b>Có gì trong tệp?</b><ul><li>Trang bìa, mục tiêu, trang chuyển pha theo màu Khởi động – Hình thành – Luyện tập – Vận dụng.</li><li>Bài giảng trực quan: ảnh, dòng thời gian, sơ đồ tư duy, bảng so sánh, quy trình, số liệu, khung <b>✎ Ghi vào vở</b>.</li><li>Câu hỏi 4 lựa chọn, Đúng/Sai, trả lời ngắn kèm trang đáp án; ô chữ có trang đáp án.</li><li>Lời dẫn và đáp án nằm trong phần <b>Ghi chú</b> của từng trang.</li></ul></section></aside>
        <section class="card"><div class="row"><h2 class="grow" style="margin:0">${pl.slides.length} trang chiếu</h2><span class="pill ${per >= 20 && per <= 40 ? "ok" : "warn"}">${per} trang/tiết · chuẩn 20–40</span></div>
          ${per && per < 20 ? `<p class="small" style="color:var(--warn)">Ít hơn 20 trang/tiết: thêm trang bài giảng hoặc câu hỏi trong trình soạn để bài giảng đầy đủ hơn.</p>` : ""}
          <table class="t st-plan"><tr><th>#</th><th>Loại</th><th>Nội dung</th></tr>${pl.slides
            .map((d, i) => {
              const ph = d.s ? d.s.phase : d.phase;
              const t = d.k === "page" ? d.pg.title || d.s.title : d.k === "q" ? `${d.s.title} – câu ${d.i + 1}: ${d.q.q || ""}` : d.k === "phase" ? L360.phase(d.phase).name : d.k === "title" ? d.p.title : d.s ? d.s.title : "";
              return `<tr><td class="num">${i + 1}</td><td><span class="ph-bar" style="--c:${PH_COL[ph] || "var(--muted)"}"></span>${NAMES[d.k] || d.k}${d.reveal ? " (đáp án)" : ""}</td><td class="ellipsis" style="max-width:520px">${u.esc(String(t).slice(0, 120))}</td></tr>`;
            })
            .join("")}</table></section></div>`;
      u.$$("[data-pk2]").forEach((el) => (el.onchange = () => ((st.sel = el.checked ? st.sel.concat(el.dataset.pk2) : st.sel.filter((x) => x !== el.dataset.pk2)), draw())));
      u.$("#font").onchange = (e) => ((st.font = e.target.value), localStorage.setItem("l360:pptFont", st.font));
      u.$("#mk").onclick = async () => {
        if (!chosen.length) return u.toast("Chọn ít nhất 1 tiết.", "bad");
        const b = u.$("#mk");
        const msg = u.$("#mkmsg");
        b.disabled = true;
        msg.textContent = "Đang dựng bài giảng…";
        try {
          const n = await L360.Pptx.download(chosen, { font: st.font, author: teacher.name || "", onProgress: (t) => (msg.textContent = t) });
          msg.textContent = `Đã tạo ${n} trang chiếu. Mở bằng PowerPoint, Keynote hoặc Google Trang trình bày.`;
        } catch (e) {
          msg.textContent = "Không tạo được tệp: " + e.message;
        }
        b.disabled = false;
      };
    };
    draw();
  }

  /* ================= In phiếu học tập & kịch bản ================= */
  const dots = (n) => `<div style="border-bottom:1px dotted #999;height:26px"></div>`.repeat(n);
  function sheetFor(s, i, p) {
    const head = `<h3 style="margin:14px 0 6px">Hoạt động ${i + 1}. ${u.esc(s.title)}</h3>${s.instructions ? `<p class="small"><i>${u.esc(s.instructions)}</i></p>` : ""}`;
    const opts = (o) => `<ol type="A" style="margin:4px 0 8px 18px">${(o || []).map((x) => `<li>${u.esc(x)}</li>`).join("")}</ol>`;
    const qHtml = (q, k) =>
      q.kind === "tf"
        ? `<p><b>Câu ${k + 1}.</b> ${u.esc(q.q)}</p><table class="t">${(q.statements || []).map((x, j) => `<tr><td>${"abcd"[j]}) ${u.esc(x.text)}</td><td style="width:60px">Đ ☐</td><td style="width:60px">S ☐</td></tr>`).join("")}</table>`
        : q.kind === "short"
        ? `<p><b>Câu ${k + 1}.</b> ${u.esc(q.q)}</p><p>Trả lời: ____________________</p>`
        : q.kind === "fill"
        ? (() => {
            const f = L360.fillParse(q.text);
            const words = f.blanks.map((b) => b.answer).concat(q.bank || []).sort((a, b) => a.localeCompare(b, "vi"));
            return `<p><b>Câu ${k + 1}.</b> ${u.esc(q.q)}</p><p style="line-height:2">${f.parts.map((t, j) => u.esc(t) + (j < f.blanks.length ? ` (${j + 1}) ……………… ` : "")).join("")}</p><p class="small"><i>Từ gợi ý: ${u.esc(words.join(" · "))}</i></p>`;
          })()
        : q.kind === "sort"
        ? `<p><b>Câu ${k + 1}.</b> ${u.esc(q.q)}</p><p class="small">${(q.items || []).map((x, j) => `${j + 1}. ${u.esc(x.text)}`).join("; ")}</p><table class="t"><tr>${(q.groups || []).map((g) => `<th>${u.esc(g)}</th>`).join("")}</tr><tr>${(q.groups || []).map(() => `<td style="height:60px"></td>`).join("")}</tr></table>`
        : `<p><b>Câu ${k + 1}.</b> ${u.esc(q.q)}</p>${opts(q.options)}`;
    switch (s.type) {
      case "slide": {
        const notes = (s.pages || []).flatMap((pg) => L360.blocks.notes(pg).filter((n) => n.kind === "note"));
        return notes.length ? head + `<p class="small"><b>Ghi vào vở:</b></p>${dots(Math.min(6, notes.length * 2 + 1))}` : "";
      }
      case "quiz":
      case "video":
        return head + (s.questions || []).map(qHtml).join("");
      case "crossword":
        return head + `<p>${(s.rows || []).map((r, k) => `${k + 1}. ${u.esc(r.clue)} (${r.answer.length} chữ cái)`).join("<br>")}</p><p>Từ khoá: ${u.esc(s.keyClue || "")} ____________</p>`;
      case "poll2":
        return head + `<p>${u.esc(s.question)}</p>${opts(s.options)}<p>Vòng 1: _____ &nbsp;&nbsp; Vòng 2: _____ &nbsp;&nbsp; Lí do đổi/giữ: ____________________</p>`;
      case "cards":
        return head + `<p>${u.esc(s.question)} (chọn tối đa ${s.maxPick})</p><p>${(s.cards || []).map((c) => `☐ ${u.esc(c)}`).join(" &nbsp; ")}</p>${s.textPrompt ? `<p>${u.esc(s.textPrompt)}:</p>${dots(2)}` : ""}`;
      case "text":
        return head + `<p>${u.esc(s.question)}</p>${s.source ? `<blockquote class="small">${u.esc(s.source)}</blockquote>` : ""}${dots(3)}${s.selfAssess ? `<p>Tự đánh giá: ☐ 1 &nbsp; ☐ 2 &nbsp; ☐ 3</p>` : ""}`;
      case "match": {
        const t = L360.types.match.publicPayload(s);
        return (
          head +
          `<p>${u.esc(s.question)}</p><table class="t"><tr><td style="width:50%">${t.lefts.map((l, k) => `${k + 1}. ${u.esc(l)}`).join("<br>")}</td><td>${t.rights
            .map((r, k) => `${u.letter(k)}. ${u.esc(r)}`)
            .join("<br>")}</td></tr></table><p>Ghép: ${t.lefts.map((_, k) => `${k + 1} → ___`).join("  ")}</p>`
        );
      }
      case "order": {
        const t = L360.types.order.publicPayload(s);
        return head + `<p>${u.esc(s.question)}</p><p>${t.items.map((x, k) => `${u.letter(k)}. ${u.esc(x)}`).join("<br>")}</p><p>Thứ tự đúng: ${t.items.map(() => "___").join(" → ")}</p>`;
      }
      case "groupwork":
        return head + `<p>${u.esc(s.task || "")}</p><table class="t">${(s.fields || []).map((f) => `<tr><td style="width:32%"><b>${f.key}. ${u.esc(f.label)}</b></td><td style="height:58px"></td></tr>`).join("")}</table>`;
      case "expo": {
        const gs = Pack.groups(p, (p.groups || []).length || 4);
        return head + `<table class="t"><tr><th>Nhóm</th>${(s.criteria || []).map((c) => `<th>${u.esc(c)} (1–5)</th>`).join("")}<th>Câu hỏi</th></tr>${gs.map((g) => `<tr><td>${u.esc(g.name)}</td>${(s.criteria || []).map(() => "<td></td>").join("")}<td style="width:30%"></td></tr>`).join("")}</table>`;
      }
      case "auction":
        return head + `<p>${u.esc(s.question)}</p><p>${(s.items || []).map((x, k) => `${k + 1}. ${u.esc(x.title)}`).join(" · ")}</p><p>Nhóm chọn: ______ Giá: ____ Lí do: ______________________</p>`;
      case "explore": {
        const t = L360.types.explore.publicPayload(s);
        return head + `<div class="row nowrap" style="align-items:flex-start"><div style="width:110px">${u.qr(t.url, 3)}</div><div><p><b>${u.esc(t.siteName)}</b></p><p>${u.esc(t.mission)}</p>${t.answerType === "choice" ? opts(t.options) : dots(3)}</div></div>`;
      }
      default:
        return head;
    }
  }
  function answersFor(s) {
    if (s.type === "quiz" || s.type === "video") return (s.questions || []).map((q, k) => L360.Khbd.qLine(q, k)).join("\n");
    if (s.type === "crossword") return (s.rows || []).map((r, k) => `${k + 1}) ${r.answer}`).join(" · ") + ` · Từ khoá: ${s.keyword}`;
    if (s.type === "poll2") return s.answer == null ? "Câu hỏi ý kiến" : u.letter(s.answer) + (s.explain ? ` – ${s.explain}` : "");
    if (s.type === "match") return (s.pairs || []).map((x) => `${x.left} – ${x.right}`).join("; ");
    if (s.type === "order") return (s.items || []).map((x) => (typeof x === "string" ? x : x.text)).join(" → ");
    if (s.type === "cards") return s.conclusion || "";
    if (s.type === "text") return s.sample || "";
    if (s.type === "explore") return s.answerType === "choice" ? u.letter(s.answer) + (s.explain ? ` – ${s.explain}` : "") : s.explain || "";
    return "";
  }
  async function printPane(pane) {
    if (!cur) return needPack(pane, "In phiếu học tập và kịch bản cho tiết đang mở.");
    const pk = Pack.normalize(cur);
    pane.innerHTML = `<div class="row no-print" style="margin-bottom:14px"><b class="grow">${u.esc(Pack.label(pk))} · ${u.esc(pk.title)}</b>
      <label class="row small"><input type="checkbox" id="c1" checked> Phiếu học tập</label><label class="row small"><input type="checkbox" id="c2" checked> Kịch bản giáo viên + đáp án</label>
      <label class="row small"><input type="checkbox" id="c3"> Thẻ A/B/C/D dự phòng mất mạng</label><button class="btn primary" onclick="print()">In / Lưu PDF</button></div><div id="sheet"></div>`;
    const draw = () => {
      const head = `<div class="row"><img src="assets/img/logo-l360.svg" style="height:30px"><span class="spacer"></span><span class="small">${u.esc(L360.cfg.school)}</span></div>`;
      let h = "";
      if (u.$("#c1").checked)
        h += `<section class="card page-break">${head}<h2 style="margin-top:10px">PHIẾU HỌC TẬP – ${u.esc(pk.title)}</h2><p class="small">${u.esc(Pack.label(pk))} · ${u.esc(C.subjectName(pk.subjectId, pk.grade) || pk.subject)} ${pk.grade ? "– Lớp " + u.esc(pk.grade) : ""}</p><p>Họ tên: ____________________ Lớp: ______ Nhóm: ______</p>${pk.steps
          .map((s, i) => sheetFor(s, i, pk))
          .join("")}</section>`;
      if (u.$("#c2").checked)
        h += `<section class="card page-break">${head}<h2 style="margin-top:10px">KỊCH BẢN GIÁO VIÊN – ${u.esc(pk.title)}</h2><p class="small">${u.esc(Pack.label(pk))} · ${pk.duration} phút</p>${pk.objectives.length ? `<p><b>Mục tiêu:</b></p><ul>${pk.objectives.map((o) => `<li>${u.esc(o)}</li>`).join("")}</ul>` : ""}
          <table class="t"><tr><th>#</th><th>Hoạt động</th><th class="num">Phút</th><th>Lời dẫn và nhiệm vụ</th><th>Đáp án / kết luận</th></tr>${pk.steps
            .map(
              (s, i) => `<tr><td>${i + 1}</td><td><b>${u.esc(s.title)}</b><br><span class="small muted">${u.esc(L360.phase(s.phase).name)} · ${u.esc((L360.types[s.type] || {}).label || s.type)}</span></td><td class="num">${s.minutes || ""}</td>
            <td class="small">${u.esc(s.script || "")}${s.instructions ? `<br><i>HS: ${u.esc(s.instructions)}</i>` : ""}</td><td class="small" style="white-space:pre-line">${u.esc(answersFor(s))}${s.ghiBai ? `\nGhi vở: ${u.esc(s.ghiBai)}` : ""}</td></tr>`
            )
            .join("")}</table></section>`;
      if (u.$("#c3").checked)
        h += `<section class="page-break"><div class="grid g2">${["A", "B", "C", "D"].map((k) => `<div class="card center" style="height:240px;display:grid;place-items:center;font-size:150px;font-weight:800">${k}</div>`).join("")}</div></section>`;
      u.$("#sheet").innerHTML = h;
    };
    u.$$("#c1,#c2,#c3").forEach((el) => (el.onchange = draw));
    draw();
  }

  window.addEventListener("beforeunload", () => {
    if (dirty && cur) {
      try {
        L360.Local.save(Pack.normalize(cur));
      } catch (e) {}
    }
  });

  (async function init() {
    await L360.store.ready;
    teacher = await L360.Auth.requireTeacher(app, { title: "Đăng nhập để xem và sửa bài" });
    const id = u.qs("sua") || u.qs("id");
    if (id) {
      const f = (await Lib.drafts.get(id, teacher)) || (await Lib.getPack(id));
      if (f) cur = Pack.normalize(f);
      const b = cur && u.qs("buoc") ? cur.steps.findIndex((x) => x.id === u.qs("buoc")) : -1;
      if (b >= 0) openStep = b;
    }
    if (!cur && ["soan", "giaoan", "ppt", "in"].includes(tab)) {
      const d = await Lib.drafts.list(teacher);
      if (d.length) cur = Pack.normalize(d.sort((a, b) => ((b.meta && b.meta.savedAt) || 0) - ((a.meta && a.meta.savedAt) || 0))[0]);
    }
    frame();
  })();
})();
