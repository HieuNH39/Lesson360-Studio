/* 360° Arena – trang giáo viên: bộ câu hỏi (soạn tay, nhập Word/PDF/Excel, rà soát), tạo phiên, bảng điều khiển, báo cáo. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const S = L360.store;
  const A = L360.Arena;
  const Ed = L360.ArenaEdit;
  const H = L360.AHost;
  const ic = L360.icon;
  const app = u.$("#app");
  let me = null, uid = "", off = [], tick = 0;
  const root = () => u.$("#ar");
  const setP = (x) => `arena/sets/${uid}/${x}`;
  const esc = u.esc;
  const go = (h) => (location.hash === h ? route() : (location.hash = h));
  const n1 = (x) => String(x).replace(".", ",");
  const dur = (ms) => (ms < 60000 ? Math.round(ms / 1000) + " giây" : `${Math.floor(ms / 60000)} phút${Math.round((ms % 60000) / 1000) ? ` ${Math.round((ms % 60000) / 1000)} giây` : ""}`);
  const hm = (t) => (t ? new Date(t).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", second: "2-digit" }) : "");
  const listen = (p, cb) => off.push(S.onSlow(p, cb));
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
    H.close();
    await saveNow();
    const [, v, id] = (location.hash || "#/").split("/");
    window.scrollTo(0, 0);
    if (v === "soan" && id) return editor(id);
    if (v === "phien" && id) return control(id);
    if (v === "baocao" && id) return report(id);
    if (v === "quet" && id) return L360.Quet.scan(id, root(), { listen, upd, tick: (h) => (tick = h) });
    if (v === "the") return L360.Quet.cards(root(), id ? decodeURIComponent(id) : "");
    home();
  }

  /* ================= DANH SÁCH ================= */
  let tab = "bo", askKind = false;
  function home() {
    root().innerHTML = `<section class="ar-hero"><div><h1>360° Arena</h1><p>Biến bộ câu hỏi thành trò chơi hoặc bài thi: học sinh vào bằng mã, thầy cô xem kết quả ngay.</p></div>
      <div class="ar-hero-b"><button class="btn primary lg" id="imp">${ic("upload")} Nhập từ Word, PDF, Excel</button><button class="btn lg" id="new">${ic("edit")} Soạn thủ công</button></div></section>
      <div class="tabs" role="tablist"><button data-t="bo" class="${tab === "bo" ? "on" : ""}">Thư viện của tôi</button><button data-t="kho" class="${tab === "kho" ? "on" : ""}">Kho của trường</button><button data-t="ph" class="${tab === "ph" ? "on" : ""}">Phiên đã tạo, báo cáo</button></div><div id="ls"><p class="muted">Đang tải…</p></div>`;
    u.$$("[data-t]").forEach((b) => (b.onclick = () => ((tab = b.dataset.t), home())));
    u.$("#imp").onclick = () => importDlg();
    u.$("#new").onclick = () => ((askKind = true), newSet({ title: "Bộ câu hỏi mới" }, []));
    sweep();
    tab === "bo" ? sets() : tab === "kho" ? school() : sessions();
  }
  // Bài về nhà: cộng xu cho học sinh đã nộp mỗi khi giáo viên mở Arena
  let swept = false;
  async function sweep() {
    if (swept) return;
    swept = true;
    const ix = u.entries(await S.get(`arena/idx/${uid}`).catch(() => null)).filter(([, x]) => x.kind === "home" && x.mode === "toc" && x.at > Date.now() - 21 * 864e5).sort((a, b) => b[1].at - a[1].at).slice(0, 10);
    for (const [ma] of ix) {
      const d = await S.get(A.p(ma)).catch(() => null);
      if (d && d.meta) H.award(null, A.hyd(Object.assign(d, { code: ma })), ma);
    }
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
  /* ---------- Thư viện: tìm, lọc, thư mục, yêu thích, chia sẻ ---------- */
  const LF = { q: "", mon: "", lop: "", fd: "", st: "at" };
  const cover = (x, id) => L360.CD.thumb(x.th || L360.CD.LS[u.hash(id) % L360.CD.LS.length].id);
  const qOf = async (p) => u.vals(await S.get(p)).map(A.norm);
  const filt = (ls) =>
    ls
      .filter(([, x]) => (!LF.q || u.fold(`${x.title} ${x.mon || ""} ${x.by || ""}`).includes(u.fold(LF.q))) && (!LF.mon || x.mon === LF.mon) && (!LF.lop || String(x.lop) === LF.lop) && (tab !== "bo" || !LF.fd || (LF.fd === "*" ? x.fav : x.fd === LF.fd)))
      .sort((a, b) => (LF.st === "ten" ? a[1].title.localeCompare(b[1].title, "vi") : (b[1].at || 0) - (a[1].at || 0)));
  const bar = (ls) => {
    const mon = [...new Set(ls.map(([, x]) => x.mon).filter(Boolean))].sort((a, b) => a.localeCompare(b, "vi")), lop = [...new Set(ls.map(([, x]) => String(x.lop || "")).filter(Boolean))].sort((a, b) => a - b);
    return `<div class="ar-filter"><input type="text" id="lq" placeholder="Tìm bộ câu hỏi…" value="${esc(LF.q)}" aria-label="Tìm bộ câu hỏi"><select id="lm" aria-label="Lọc môn"><option value="">Tất cả môn</option>${mon.map((m) => `<option ${LF.mon === m ? "selected" : ""}>${esc(m)}</option>`).join("")}</select><select id="ll" aria-label="Lọc khối"><option value="">Mọi khối</option>${lop.map((m) => `<option value="${m}" ${LF.lop === m ? "selected" : ""}>Khối ${esc(m)}</option>`).join("")}</select><select id="ls2" aria-label="Sắp xếp"><option value="at">Mới nhất</option><option value="ten" ${LF.st === "ten" ? "selected" : ""}>Tên A–Z</option></select></div>`;
  };
  const bindBar = (paint) => {
    u.$("#lq").oninput = u.debounce((e) => ((LF.q = e.target.value), paint()), 200);
    [["#lm", "mon"], ["#ll", "lop"], ["#ls2", "st"]].forEach(([i, k]) => (u.$(i).onchange = (e) => ((LF[k] = e.target.value), paint())));
  };
  const meta1 = (x) => `${x.n || 0} câu${x.mon ? " · " + esc(x.mon) : ""}${x.lop ? " · lớp " + esc(x.lop) : ""}`;
  function peek(title, qs, foot, on) {
    const m = u.modal(`<h2>${esc(title)}</h2><p class="muted">${qs.length} câu</p><div class="ar-pk">${qs.map((q, i) => `<article><b>Câu ${i + 1}</b> <span class="pill">${A.TYPES[q.type]}</span>${view(q)}</article>`).join("")}</div><div class="row ar-cf">${foot}</div>`, { wide: true });
    u.$$(".ar-pk button", m.el).forEach((b) => (b.disabled = true));
    on(m);
  }
  async function sets() {
    const v = (await S.get(setP("l")).catch((e) => (fail(e, "Chưa tải được danh sách."), null))) || {};
    const el = u.$("#ls");
    if (!el || tab !== "bo") return;
    const all = u.entries(v);
    if (!all.length) {
      el.innerHTML = `<div class="card ar-empty"><h2>Chưa có bộ câu hỏi nào</h2><p>Tải tệp Word có tô đỏ đáp án đúng, hệ thống tự tách câu và nhận đáp án. Thầy cô rà lại rồi cho học sinh chơi.</p></div>`;
      return;
    }
    const patch = async (id, o) => {
      try {
        await S.update(`arena/sets/${uid}/l/${id}`, o);
        Object.assign(v[id], o);
      } catch (e) {
        fail(e);
      }
      draw();
    };
    const fds = () => [...new Set(all.map(([, x]) => x.fd).filter(Boolean))].sort((a, b) => a.localeCompare(b, "vi"));
    const info = (id) => Object.assign({ id }, v[id]);
    const draw = () => {
      if (LF.fd && LF.fd !== "*" && !fds().includes(LF.fd)) LF.fd = "";
      el.innerHTML = `${bar(all)}<div class="ar-fds"><button data-fd="" class="${LF.fd ? "" : "on"}">Tất cả (${all.length})</button><button data-fd="*" class="${LF.fd === "*" ? "on" : ""}">★ Yêu thích</button>${fds().map((f) => `<button data-fd="${esc(f)}" class="${LF.fd === f ? "on" : ""}">📁 ${esc(f)} (${all.filter(([, x]) => x.fd === f).length})</button>`).join("")}</div><div class="ar-sets" id="sg"></div>`;
      bindBar(paint);
      u.$$("[data-fd]", el).forEach((b) => (b.onclick = () => ((LF.fd = b.dataset.fd), draw())));
      paint();
    };
    const paint = () => {
      const ls = filt(all.filter(([id]) => v[id])), g = u.$("#sg");
      g.innerHTML = ls.length ? ls.map(([id, x]) => `<article class="card ar-sc"><a class="cv" href="#/soan/${id}" tabindex="-1" aria-hidden="true"><img src="${cover(x, id)}" alt="" loading="lazy"><span>${x.n || 0} câu</span></a><button class="fv ${x.fav ? "on" : ""}" data-fav="${id}" title="Yêu thích" aria-label="Yêu thích" aria-pressed="${!!x.fav}">★</button><h3>${esc(x.title)}</h3><p class="small muted">${[x.mon && esc(x.mon), x.lop && "lớp " + esc(x.lop), u.fmtDate(x.at)].filter(Boolean).join(" · ")}${x.fd ? `<br>📁 ${esc(x.fd)}` : ""}${x.sh ? `<br>Đã chia sẻ vào kho trường` : ""}</p><div class="row"><button class="btn primary" data-play="${id}">${ic("play")} Chơi</button><a class="btn" href="#/soan/${id}">${ic("edit")} Sửa</a><button class="btn ghost" data-more="${id}" aria-label="Thao tác khác">⋯</button></div></article>`).join("") : `<p class="muted">Không có bộ nào khớp.</p>`;
      u.$$("[data-play]", g).forEach((b) => (b.onclick = async () => createDlg(info(b.dataset.play), await qOf(setP(`q/${b.dataset.play}`)))));
      u.$$("[data-fav]", g).forEach((b) => (b.onclick = () => patch(b.dataset.fav, { fav: v[b.dataset.fav].fav ? null : 1 })));
      u.$$("[data-more]", g).forEach((b) => (b.onclick = () => more(b.dataset.more)));
    };
    function more(id) {
      const x = v[id];
      const m = u.modal(`<h2>${esc(x.title)}</h2><div class="col" style="gap:8px"><button class="btn" data-x="xem">${ic("eye")} Xem trước</button><button class="btn" data-x="dup">${ic("copy")} Nhân bản</button><button class="btn" data-x="sh">${ic("users")} ${x.sh ? "Cập nhật bản trong kho trường" : "Chia sẻ vào kho của trường"}</button>${x.sh ? `<button class="btn" data-x="un">Gỡ khỏi kho trường</button>` : ""}<label class="field">Thư mục<input type="text" id="mf" list="mfl" maxlength="40" value="${esc(x.fd || "")}" placeholder="Ví dụ: Ôn giữa kì"></label><datalist id="mfl">${fds().map((f) => `<option value="${esc(f)}">`).join("")}</datalist><p class="field">Ảnh bìa</p><div class="ar-ths sm">${L360.CD.LS.map((t) => `<button data-cv="${t.id}" class="${x.th === t.id ? "on" : ""}" title="${t.ten}"><img src="${L360.CD.thumb(t.id)}" alt="${t.ten}"></button>`).join("")}</div><button class="btn ghost ar-bad" data-x="rm">${ic("trash")} Xoá bộ câu hỏi</button></div>`);
      u.$("#mf", m.el).onchange = (e) => patch(id, { fd: e.target.value.trim() || null });
      u.$$("[data-cv]", m.el).forEach((b) => (b.onclick = () => (m.close(), patch(id, { th: b.dataset.cv }))));
      u.$$("[data-x]", m.el).forEach((b) => (b.onclick = async () => {
        const k = b.dataset.x;
        m.close();
        if (k === "xem") peek(x.title, await qOf(setP(`q/${id}`)), `<span class="grow"></span><a class="btn primary" href="#/soan/${id}">Mở để sửa</a>`, (p) => (u.$("a.btn", p.el).onclick = () => p.close()));
        if (k === "dup") newSet({ title: x.title + " (bản sao)", mon: x.mon || "", lop: x.lop || "", fd: x.fd || null, th: x.th || null }, await qOf(setP(`q/${id}`)));
        if (k === "sh") share(id, x);
        if (k === "un") {
          try {
            await S.update("arena", { [`lib/${x.sh}`]: null, [`libq/${x.sh}`]: null });
            u.toast("Đã gỡ khỏi kho trường.", "ok");
          } catch (e) {
            return fail(e);
          }
          patch(id, { sh: null });
        }
        if (k === "rm") {
          if (!(await u.confirm(`Xoá bộ câu hỏi **${x.title}**? Các phiên đã tạo và báo cáo vẫn còn.`, "Xoá"))) return;
          await S.update(`arena/sets/${uid}`, { [`l/${id}`]: null, [`q/${id}`]: null }).catch(fail);
          sets();
        }
      }));
    }
    async function share(id, x) {
      const qs = (await qOf(setP(`q/${id}`))).filter((q) => !A.problem(q));
      if (!qs.length) return u.toast("Bộ này chưa có câu nào hoàn chỉnh để chia sẻ.", "bad");
      if (!(await u.confirm(`Chia sẻ **${qs.length} câu** của bộ **${x.title}** (kèm đáp án) cho mọi giáo viên trong hệ thống?`, "Chia sẻ"))) return;
      const k = x.sh || u.uid(10);
      try {
        await S.update("arena", { [`lib/${k}`]: { uid, by: me.name || me.acc || "Giáo viên", title: x.title, mon: x.mon || "", lop: x.lop || "", th: x.th || "", n: qs.length, at: S.TS }, [`libq/${k}`]: pack(qs) });
        u.toast("Đã chia sẻ vào kho trường.", "ok");
        patch(id, { sh: k });
      } catch (e) {
        fail(e);
      }
    }
    draw();
  }
  async function school() {
    const v = (await S.get("arena/lib").catch((e) => (fail(e, "Chưa tải được kho trường."), null))) || {};
    const el = u.$("#ls");
    if (!el || tab !== "kho") return;
    const all = u.entries(v);
    if (!all.length) return void (el.innerHTML = `<div class="card ar-empty"><h2>Kho trường chưa có bộ nào</h2><p>Trong Thư viện của tôi, bấm ⋯ ở một bộ rồi chọn “Chia sẻ vào kho của trường”.</p></div>`);
    el.innerHTML = `${bar(all)}<div class="ar-sets" id="sg"></div>`;
    const paint = () => {
      const g = u.$("#sg"), ls = filt(all);
      g.innerHTML = ls.length ? ls.map(([id, x]) => `<article class="card ar-sc"><span class="cv"><img src="${cover(x, id)}" alt="" loading="lazy"><span>${x.n || 0} câu</span></span><h3>${esc(x.title)}</h3><p class="small muted">${meta1(x)}<br>${esc(x.by || "")} · ${u.fmtDate(x.at)}</p><div class="row"><button class="btn primary" data-see="${id}">${ic("eye")} Xem, sử dụng</button></div></article>`).join("") : `<p class="muted">Không có bộ nào khớp.</p>`;
      u.$$("[data-see]", g).forEach((b) => (b.onclick = async () => {
        const id = b.dataset.see, x = v[id], qs = await qOf(`arena/libq/${id}`).catch((e) => (fail(e), []));
        peek(x.title, qs, `${me.isAdmin && x.uid !== uid ? `<button class="btn ghost" data-k="rm">Gỡ bộ này</button>` : ""}<span class="grow"></span><button class="btn" data-k="sv">${ic("save")} Lưu về thư viện của tôi</button><button class="btn primary" data-k="pl">${ic("play")} Chơi ngay</button>`, (m) => u.$$("[data-k]", m.el).forEach((z) => (z.onclick = async () => {
          m.close();
          if (z.dataset.k === "sv") newSet({ title: x.title, mon: x.mon || "", lop: x.lop || "", th: x.th || null }, qs.map((q) => Object.assign({}, q, { id: u.uid(8) })));
          if (z.dataset.k === "pl") createDlg({ id: "", title: x.title }, qs);
          if (z.dataset.k === "rm" && (await u.confirm(`Gỡ **${x.title}** của ${x.by} khỏi kho trường?`, "Gỡ"))) (await S.update("arena", { [`lib/${id}`]: null, [`libq/${id}`]: null }).catch(fail), school());
        })));
      }));
    };
    bindBar(paint);
    paint();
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
  function importDlg(into) {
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
        reviewImport(f.name, qs, into);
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
    drawEd();
    if (askKind && !E.qs.length) addQ(0);
    askKind = false;
  }
  function reviewImport(name, qs, into) {
    E = { id: null, into, info: into ? Object.assign({}, into.info) : { title: name.replace(/\.[^.]+$/, "").replace(/_/g, " "), mon: "", lop: "" }, qs, open: new Set(), f: {}, review: true };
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
  const blank = (q) => !A.plain(q.q + q.mat + q.exp + (q.guide || "")) && !q.img && !q.media && (q.fix || !q.opts.concat(q.rs || []).some((x) => x));
  // Mở khung soạn; đóng lại thì bỏ câu còn trống hoàn toàn
  const edit = (q) =>
    Ed.open(q, {
      list: () => E.qs,
      onChange: changed,
      onAdd: (n, after) => (E.qs.splice(E.qs.indexOf(after) + 1, 0, n), changed()),
      onClose: (last) => {
        const n = E.qs.length;
        E.qs = E.qs.filter((x) => !blank(x));
        if (E.qs.length !== n) changed();
        drawQs(true);
        const c = u.$(`[data-q="${last.id}"]`);
        c && c.scrollIntoView({ block: "center" });
      }
    });
  function addQ(at) {
    const m = Ed.pick(
      (q) => {
        const near = E.qs[at - 1] || E.qs[at];
        if (near) Object.assign(q, { tag: near.tag, time: near.time, pt: near.pt });
        E.f = {};
        E.qs.splice(at, 0, q);
        changed();
        edit(q);
      },
      E.review ? "" : `<div class="row" style="margin-top:14px"><button class="btn" id="qkI">${ic("upload")} Nhập từ Word, PDF, Excel</button><button class="btn" id="qkB">${ic("copy")} Lấy từ bộ khác</button></div>`
    );
    if (E.review) return;
    u.$("#qkI", m.el).onclick = () => (m.close(), importInto());
    u.$("#qkB", m.el).onclick = () => (m.close(), fromSet());
  }
  const importInto = async () => (await saveNow(), importDlg({ id: E.id, info: E.info }));
  // Lấy câu từ bộ câu hỏi khác của mình
  async function fromSet() {
    const L = await S.get(setP("l")).catch((e) => (fail(e, "Chưa tải được danh sách."), null));
    const ls = u.entries(L).filter(([k, x]) => k !== E.id && x.n).sort((a, b) => (b[1].at || 0) - (a[1].at || 0));
    if (!ls.length) return u.toast("Thầy cô chưa có bộ câu hỏi nào khác.", "", 3000);
    const m = u.modal(`<h2>Lấy câu từ bộ khác</h2><label class="field">Bộ câu hỏi<select id="fs">${ls.map(([k, x]) => `<option value="${k}">${esc(x.title)} (${x.n} câu)</option>`).join("")}</select></label><div class="row small" style="margin:8px 0"><button class="btn sm" id="fa">Chọn tất cả</button><span id="fn" class="muted"></span></div><div class="ar-tags fsl" id="fl"></div><div class="row ar-cf"><span class="grow"></span><button class="btn primary" id="fo">Thêm vào bộ này</button></div>`, { wide: true });
    let qs = [];
    const cnt = () => (u.$("#fn", m.el).textContent = `Đã chọn ${u.$$("#fl input:checked", m.el).length} câu`);
    const load = async () => {
      qs = u.vals(await S.get(setP(`q/${u.$("#fs", m.el).value}`)).catch(() => null)).map(A.norm);
      u.$("#fl", m.el).innerHTML = qs.map((q, i) => `<label class="ar-ck"><input type="checkbox" value="${i}"><span>${esc(A.plain(q.q) || A.plain(q.mat) || "(câu có ảnh)")} <small>${A.TYPES[q.type]}</small></span></label>`).join("");
      u.$("#fl", m.el).onchange = cnt;
      cnt();
    };
    u.$("#fs", m.el).onchange = load;
    u.$("#fa", m.el).onclick = () => {
      const c = u.$$("#fl input", m.el), all = c.every((x) => x.checked);
      c.forEach((x) => (x.checked = !all));
      cnt();
    };
    u.$("#fo", m.el).onclick = () => {
      const p = u.$$("#fl input:checked", m.el).map((x) => Object.assign(u.clone(qs[x.value]), { id: u.uid(8), warn: [] }));
      if (!p.length) return u.toast("Chưa chọn câu nào.", "bad");
      E.qs.push(...p);
      changed();
      drawQs(true);
      m.close();
      u.toast(`Đã thêm ${p.length} câu.`, "ok");
    };
    load();
  }
  function drawEd() {
    const tags = [...new Set(E.qs.map((q) => q.tag).filter(Boolean))];
    root().innerHTML = `<div class="ar-edh"><a class="btn ghost" href="#/" id="bk">‹ ${E.review ? "Bỏ, quay lại" : "Danh sách"}</a><input class="ar-title" id="ti" value="${esc(E.info.title)}" aria-label="Tên bộ câu hỏi" placeholder="Tên bộ câu hỏi" ${E.into ? "disabled" : ""}>${E.review ? `<button class="btn primary" id="sv">${ic("save")} ${E.into ? "Thêm vào bộ câu hỏi" : "Lưu bộ câu hỏi"}</button>` : `<span class="small muted" id="svd">Đã lưu</span><button class="btn primary" id="pl">${ic("play")} Tổ chức chơi</button>`}</div>
      ${E.review ? `<div class="ar-steps"><span class="on">1. Nhập tệp</span><span class="on">2. Rà soát</span><span>3. Tổ chức chơi</span></div>` : ""}
      <div class="ar-ed"><div class="ar-main"><div class="card ar-stat" id="st"></div>
      <div class="ar-filter"><input type="text" id="find" placeholder="Tìm trong câu hỏi…" value="${esc(E.f.find || "")}" aria-label="Tìm câu hỏi">${tags.length > 1 ? `<select id="ftag" aria-label="Lọc theo phần, bài"><option value="">Tất cả phần, bài</option>${tags.map((t) => `<option ${E.f.tag === t ? "selected" : ""}>${esc(t)}</option>`).join("")}</select>` : ""}</div>
      <div id="qs"></div></div>
      <aside class="ar-side"><section class="card"><button class="btn primary block lg" id="add">+ Thêm câu hỏi</button>${E.review ? "" : `<button class="btn block" id="s1">${ic("upload")} Nhập từ tệp</button><button class="btn block" id="s2">${ic("copy")} Lấy từ bộ khác</button>`}</section>
      ${E.into ? "" : `<section class="card"><h3>Thông tin</h3><label class="field">Môn<input type="text" id="mon" value="${esc(E.info.mon || "")}" list="monL"></label><datalist id="monL">${L360.Curr.subjects.map((x) => `<option value="${esc(x.name)}">`).join("")}</datalist><label class="field">Khối<select id="lop"><option value="">–</option>${[6, 7, 8, 9, 10, 11, 12].map((g) => `<option ${String(E.info.lop) === String(g) ? "selected" : ""}>${g}</option>`).join("")}</select></label></section>`}
      <section class="card"><h3>Đặt cho mọi câu</h3><label class="field">Thời gian<select id="bt"><option value="">Chọn…</option>${Ed.TIMES.map(([t, l]) => `<option value="${t}">${l}</option>`).join("")}</select></label><label class="field">Điểm<select id="bp"><option value="">Chọn…</option>${Ed.PTS.map((p) => `<option value="${p}">${n1(p)} điểm</option>`).join("")}</select></label><p class="small muted" id="sum"></p></section></aside></div>`;
    const bi = (id, k) => u.$(id) && (u.$(id).oninput = (e) => ((E.info[k] = e.target.value), changed()));
    bi("#ti", "title");
    bi("#mon", "mon");
    bi("#lop", "lop");
    const bulk = (id, k, t) => (u.$(id).onchange = (e) => {
      if (e.target.value === "") return;
      const ls = vis();
      ls.forEach((q) => (q[k] = Number(e.target.value)));
      e.target.value = "";
      changed();
      drawQs(true);
      u.toast(`Đã đặt ${t} cho ${ls.length} câu${ls.length < E.qs.length ? " đang lọc" : ""}.`, "ok", 2200);
    });
    bulk("#bt", "time", "thời gian");
    bulk("#bp", "pt", "điểm");
    u.$("#add").onclick = () => addQ(E.qs.length);
    if (u.$("#s1")) ((u.$("#s1").onclick = importInto), (u.$("#s2").onclick = fromSet));
    u.$("#bk").onclick = async (e) => {
      if (!E.review) return;
      e.preventDefault();
      if (!(await u.confirm("Bỏ kết quả nhận diện này? Các câu chưa được lưu.", "Bỏ"))) return;
      const t = E.into;
      E = null;
      t ? editor(t.id) : home();
    };
    if (u.$("#sv"))
      u.$("#sv").onclick = async () => {
        const bad = E.qs.filter(A.problem).length;
        if (bad && !(await u.confirm(`Còn **${bad} câu** chưa đủ đáp án hoặc nội dung. Vẫn lưu để sửa sau? Các câu này sẽ không được đưa vào phiên chơi.`, "Lưu"))) return;
        const { info, qs, into } = E;
        if (into) {
          try {
            const old = u.vals(await S.get(setP(`q/${into.id}`))).map(A.norm);
            await S.update(`arena/sets/${uid}`, { [`l/${into.id}`]: Object.assign({}, into.info, { n: old.length + qs.length, at: S.TS }), [`q/${into.id}`]: pack(old.concat(qs)) });
          } catch (e) {
            return fail(e);
          }
          E = null;
          u.toast(`Đã thêm ${qs.length} câu.`, "ok");
          return editor(into.id);
        }
        E = null;
        newSet(info, qs);
      };
    if (u.$("#pl")) u.$("#pl").onclick = async () => (await saveNow(), createDlg(Object.assign({ id: E.id }, E.info), E.qs));
    u.$("#find").oninput = u.debounce((e) => ((E.f.find = e.target.value), drawQs()), 250);
    if (u.$("#ftag")) u.$("#ftag").onchange = (e) => ((E.f.tag = e.target.value), drawQs());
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
    const sm = u.$("#sum"), fx = E.qs.reduce((a, q) => a + (Number(q.time) || 0), 0), nt = E.qs.filter((q) => !Number(q.time)).length;
    if (sm) sm.textContent = `Tổng ${n1(Math.round(E.qs.reduce((a, q) => a + (Number(q.pt) || 0), 0) * 100) / 100)} điểm${fx ? ` · ${dur(fx * 1000)}` : ""}${nt && E.qs.length ? ` · ${nt} câu theo thời gian của phiên` : ""}`;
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
    el.innerHTML = ls.slice(0, lim).map(card).join("") + (ls.length > lim ? `<button class="btn block" id="more">Hiện thêm ${ls.length - lim} câu</button>` : "") + (ls.length ? `<button class="ar-last" id="ad2">+ Thêm câu hỏi</button>` : E.qs.length ? `<p class="card muted">Không có câu nào khớp bộ lọc.</p>` : `<div class="card ar-empty"><h2>Bộ này chưa có câu nào</h2><p>Bấm “Thêm câu hỏi” để chọn dạng câu và soạn, hoặc nhập từ tệp Word.</p></div>`);
    if (u.$("#more")) u.$("#more").onclick = () => ((lim += 60), drawQs(true));
    if (u.$("#ad2")) u.$("#ad2").onclick = () => addQ(E.qs.length);
    u.$$("[data-q]", el).forEach(bindCard);
  }
  function card(q) {
    const no = E.qs.indexOf(q) + 1, w = warnOf(q);
    const top = `<header><span class="ar-grip" draggable="true" title="Kéo để đổi thứ tự">⠿</span><b>Câu ${no}</b><span class="pill">${q.fix ? "Đúng/Sai" : q.type === "mcq" ? "Trắc nghiệm" : q.type === "multi" ? "Nhiều đáp án" : A.TYPES[q.type]}</span><select data-f="time" aria-label="Thời gian">${Ed.timeOpts(q.time)}</select><select data-f="pt" aria-label="Điểm">${Ed.ptOpts(q.pt)}</select><select data-f="lv" aria-label="Mức độ">${Ed.lvOpts(q.lv)}</select><span class="grow"></span><span class="nowrap"><button class="btn sm primary" data-a="edit">${ic("edit")} Sửa</button><button class="btn sm ghost" data-a="dup" title="Nhân bản" aria-label="Nhân bản">${ic("copy")}</button><button class="btn sm ghost" data-a="rm" title="Xoá câu" aria-label="Xoá câu">${ic("trash")}</button></span></header>${w.length ? `<p class="ar-w">${w.map((x) => `<span class="pill warn">${esc(wText(q, x))}</span>`).join("")}${A.problem(q) ? "" : `<button class="btn sm" data-a="ok">Đã xem, đúng rồi</button>`}</p>` : ""}`;
    return `<article class="card ar-qc ${w.length ? "w" : ""}" data-q="${q.id}"><button class="ar-ins" data-a="ins" title="Chèn câu vào đây" aria-label="Chèn câu trước câu ${no}">+</button>${top}${E.review && q.src ? `<div class="ar-two"><div class="ar-src"><p class="ar-cap">Trong tệp gốc</p>${srcHtml(q)}</div><div>${view(q)}</div></div>` : view(q)}</article>`;
  }
  // Bản xem gọn: bấm thẳng vào phương án để đổi đáp án
  function view(q) {
    const ks = String(q.key).split(",");
    return `${A.plain(q.mat) ? `<details class="ar-mat"><summary>Tư liệu</summary><div>${A.clean(q.mat)}</div></details>` : ""}${q.img ? `<img class="ar-img sm" src="${esc(q.img)}" alt="">` : ""}<div class="ar-vq">${A.clean(q.q) || "<i>Chưa có nội dung</i>"}</div>${
      q.type === "tf"
        ? `<div class="ar-vt">${q.opts.map((o, i) => `<div><span>${"abcdefgh"[i]}) ${A.clean(o)}</span><span class="seg"><button data-tk="${i}" data-x="1" class="${q.key[i] === "1" ? "on y" : ""}">Đúng</button><button data-tk="${i}" data-x="0" class="${q.key[i] === "0" ? "on n" : ""}">Sai</button></span></div>`).join("")}</div>`
        : q.type === "dien"
          ? `<div class="ar-vk"><b>Đáp án</b> ${q.opts.map((o) => `<span class="ok">${A.clean(o)}</span>`).join(" hoặc ")}</div>`
        : q.type === "ghep"
          ? `<div class="ar-vk col">${q.opts.map((o, i) => `<div><span>${A.clean(o)}</span> ↔ <span class="ok">${A.clean(q.rs[i])}</span></div>`).join("")}</div>`
        : q.type === "sapxep"
          ? `<ol class="ar-vk col">${q.opts.map((o) => `<li>${A.clean(o)}</li>`).join("")}</ol>`
        : q.type === "essay"
          ? q.guide ? `<details class="ar-mat"><summary>Hướng dẫn chấm</summary><div>${A.clean(q.guide)}</div></details>` : ""
          : `<div class="ar-vo">${q.opts.map((o, i) => `<button data-mk="${i}" class="${ks.includes(String(i)) ? "on" : ""}" title="Bấm để chọn làm đáp án đúng"><b>${u.letter(i)}</b> ${A.clean(o)}</button>`).join("")}</div>`
    }${A.plain(q.exp) ? `<p class="small muted">Giải thích: ${A.clean(q.exp)}</p>` : ""}`;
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
      edit: () => edit(q),
      ins: () => addQ(E.qs.indexOf(q)),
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
        const t = E;
        const b = u.html(`<div class="ar-undo" role="status">Đã xoá 1 câu <button class="btn sm">Hoàn tác</button></div>`);
        u.$$(".ar-undo").forEach((x) => x.remove());
        document.body.appendChild(b);
        setTimeout(() => b.remove(), 7000);
        u.$("button", b).onclick = () => {
          b.remove();
          if (E !== t) return;
          E.qs.splice(i, 0, q);
          changed();
          drawQs(true);
        };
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
    u.$$("[data-f]", el).forEach((x) => (x.onchange = () => ((q[x.dataset.f] = x.dataset.f === "lv" ? x.value : Number(x.value) || 0), changed())));
    u.$(".ar-vq", el).ondblclick = () => edit(q);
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
    toc: { time: 30, show: 2, review: 2, shufQ: true, shufO: true, tg: "nhanh", lockQ: false, skip: true, guard: false, nv: 3, act: "bao", anon: false, calm: false, lb: true, exp: true, tf: "bo", total: 0, tries: 0, kc: "dua", va: 0, goal: 80, kho: "vua", manh: 20, team: 0, teamBy: "tong", pw: true, game: true, em: true, mh: false },
    thi: { time: 0, show: 0, review: 0, shufQ: true, shufO: true, lockQ: false, skip: false, guard: true, nv: 3, act: "bao", anon: false, calm: true, lb: false, exp: true, tf: "bo", total: 45, tries: 1 }
  };
  // Chọn nhanh theo mục đích trong tiến trình bài dạy; thầy cô vẫn chỉnh được mọi mục sau khi chọn
  const MUC = {
    khoi: ["Khởi động", "5 câu ngẫu nhiên, cả lớp cùng nhịp, khoảng 5 phút.", { mode: "toc", kind: "live", pace: "gv", n: 5 }, { kc: "dua", time: 20 }],
    kt: ["Hình thành kiến thức", "Từng câu một, xem biểu đồ rồi giảng, không tính nhanh chậm.", { mode: "toc", kind: "live", pace: "gv", n: 0 }, { kc: "trum", tg: "khong", pw: false }],
    ot: ["Luyện tập, ôn tập", "Mỗi em một nhịp, làm lại câu sai đến khi cả lớp đạt mục tiêu.", { mode: "toc", kind: "live", pace: "hs", n: 0 }, { kc: "dinh", va: 99, show: 1, tg: "khong" }],
    doi: ["Thi đua đội", "4 đội giành ô trên bản đồ, câu đúng nào cũng có ích.", { mode: "toc", kind: "live", pace: "hs", n: 0 }, { kc: "dat", team: 4 }],
    kiem: ["Kiểm tra", "Phòng Thi: giám sát màn hình, rà soát trước khi nộp.", { mode: "thi", kind: "live", pace: "hs", n: 0 }, {}],
    nha: ["Về nhà", "Đặt hạn nộp, làm lại câu sai đến khi đúng hết.", { mode: "toc", kind: "home", pace: "hs", n: 0 }, { va: 99, show: 1, tg: "khong" }]
  };
  // Mỗi kiểu chơi kéo theo vài cài đặt cho hợp luật
  const hopLuat = (o, c) => {
    const home = o.kind === "home", qr = o.kind === "qr";
    if (o.mode !== "toc") return;
    if (qr && c.kc === "dinh") c.kc = "dua";
    if (!home && c.kc === "dat" && !(Number(c.team) >= 2)) c.team = 4;
    if (!home && ["trum", "dinh", "tranh"].includes(c.kc)) c.team = 0;
    if (!home && c.kc === "dinh") ((o.pace = "hs"), (c.tg = "khong"), (c.va = c.va || 99));
    if (!home && o.pace === "gv") c.va = 0;
    if (Number(c.va) && Number(c.show) === 0) c.show = 1;
  };
  async function createDlg(set, all, preset) {
    const qs0 = all.filter((q) => !A.problem(q)), bad = all.length - qs0.length;
    if (!qs0.length) return u.toast("Bộ này chưa có câu nào đủ nội dung và đáp án.", "bad", 4500);
    const PP = L360.Ppct;
    const nam = await PP.activeYear().catch(() => PP.yearNow());
    const lops = await L360.Lop.list(nam).catch(() => []);
    const tpls = u.entries(await S.get(`arena/tpl/${uid}`).catch(() => null));
    const tags = [...new Set(qs0.map((q) => q.tag || ""))];
    const o = Object.assign({ mode: "toc", kind: "live", pace: "hs", cls: "", tags: new Set(tags), n: 0, title: set.title }, preset);
    let c = Object.assign({}, DEF[o.mode], o.kind === "home" && o.mode === "toc" ? MUC.nha[3] : {});
    try {
      o.th = o.th || localStorage.getItem("l360:ar-th") || "vutru";
    } catch (e) {}
    o.th = o.th || "vutru";
    const m = u.modal(`<div id="cd"></div>`, { wide: true, onClose: () => L360.CD.stop() });
    const el = u.$("#cd", m.el);
    // Thẻ QR chỉ có 4 cạnh A–D nên chỉ dùng câu 1 đáp án, tối đa 4 phương án
    const qrOk = (q) => q.type === "mcq" && q.opts.length <= 4;
    const pool = () => qs0.filter((q) => o.tags.has(q.tag || "") && (o.kind !== "qr" || qrOk(q)));
    o.the = 35;
    const iso = (t) => {
      const d = new Date(t - new Date().getTimezoneOffset() * 60000);
      return d.toISOString().slice(0, 16);
    };
    o.start = "";
    o.end = iso(Date.now() + 3 * 864e5);
    const ck = (k, lb, d = "") => `<label class="ar-ck"><input type="checkbox" data-c="${k}" ${c[k] ? "checked" : ""}><span>${lb}${d ? `<small>${d}</small>` : ""}</span></label>`;
    const sel = (k, lb, opts) => `<label class="field">${lb}<select data-c="${k}">${opts.map(([v, t]) => `<option value="${v}" ${String(c[k]) === String(v) ? "selected" : ""}>${t}</option>`).join("")}</select></label>`;
    const seg = (k, opts) => `<div class="ar-pick n${opts.length}">${opts.map(([v, t, d]) => `<button data-o="${k}" data-v="${v}" class="${o[k] === v ? "on" : ""}"><b>${t}</b><span>${d}</span></button>`).join("")}</div>`;
    const draw = () => {
      hopLuat(o, c);
      const N = pool().length, home = o.kind === "home", qr = o.kind === "qr";
      if (qr && o.mode !== "toc") ((o.mode = "toc"), (c = Object.assign({}, DEF.toc)));
      const thi = o.mode === "thi";
      const selVa = sel("va", "Làm lại câu sai", [[0, "Không"], [1, "Một vòng, được nửa điểm"], [99, "Đến khi đúng hết"]]);
      el.innerHTML = `<h2>Tổ chức chơi</h2>${bad ? `<p class="small ar-bad">${bad} câu chưa đủ nội dung hoặc đáp án nên không đưa vào phiên.</p>` : ""}
        <label class="field">Tên phiên<input id="tt" value="${esc(o.title)}"></label>
        <h3>Chọn nhanh theo mục đích</h3><div class="ar-muc">${Object.keys(MUC).map((k) => `<button data-muc="${k}" class="${o.muc === k ? "on" : ""}"><b>${MUC[k][0]}</b><span>${MUC[k][1]}</span></button>`).join("")}</div>
        <h3>Chế độ</h3>${seg("mode", Object.keys(A.MODES).map((k) => [k, A.MODES[k].icon + " " + A.MODES[k].ten, A.MODES[k].mo]))}
        <h3>Cách tổ chức</h3>${seg("kind", [["live", "Trực tiếp trên lớp", "Chờ thầy cô bấm bắt đầu."], ["home", "Giao về nhà", "Làm trong khoảng thời gian đặt trước."], ["qr", "Thẻ QR", "Học sinh không cần máy: giơ thẻ, thầy cô quét bằng điện thoại."]])}
        ${qr ? `<p class="ar-note">Dùng được <b>${N}</b>/${qs0.length} câu (chỉ câu 1 đáp án đúng, tối đa 4 phương án). <a href="#/the${o.cls ? "/" + o.cls : ""}" target="_blank">In bộ thẻ</a></p>` : ""}
        ${!thi && !home ? `<h3>Kiểu chơi</h3><div class="ar-kcs">${Object.keys(A.KC).filter((k) => !(qr && k === "dinh")).map((k) => `<button data-kc="${k}" class="${c.kc === k ? "on" : ""}"><img src="assets/arena/kc-${k}.webp" alt="" loading="lazy"><b>${A.KC[k].ten}</b><span>${A.KC[k].mo}</span></button>`).join("")}</div>
          ${c.kc === "trum" ? `<div class="grid g2">${sel("kho", `Độ khó của trùm (${A.TRUM[o.th] || ""})`, [["de", "Dễ: hạ được khi lớp đúng khoảng 45%"], ["vua", "Vừa: khoảng 60%"], ["kho", "Khó: khoảng 75%"]])}</div>` : ""}
          ${c.kc === "dinh" ? `<div class="grid g2">${sel("goal", "Mục tiêu cả lớp nắm vững", [60, 70, 80, 90, 100].map((x) => [x, `${x}% nội dung`]))}</div>` : ""}
          ${c.kc === "tranh" ? `<div class="ar-anh"><label class="btn">${o.img ? "Đổi ảnh" : "Chọn ảnh bí ẩn"}<input type="file" id="anh" accept="image/*" hidden></label>${o.img ? `<img src="${o.img}" alt="Ảnh bí ẩn">` : `<p class="small muted">Chưa chọn thì dùng một cảnh 3D có sẵn. Học sinh không xem trước được ảnh này.</p>`}<label class="field">Đáp án của bức tranh<input id="kw" maxlength="60" placeholder="VD: Kim tự tháp Khê-ốp" value="${esc(o.kw || "")}"></label>${sel("manh", "Số mảnh", [[12, "12 mảnh"], [20, "20 mảnh"], [30, "30 mảnh"]])}</div>` : ""}` : ""}
        ${!home && !thi && !qr && c.kc !== "dinh" ? seg("pace", [["hs", "Học sinh tự nhịp", "Mỗi em làm theo tốc độ riêng, trả lời xong là sang câu tiếp."], ["gv", "Giáo viên dẫn nhịp", "Cả lớp cùng một câu, xem biểu đồ rồi giảng."]]) : ""}
        ${home ? `<div class="grid g3"><label class="field">Bắt đầu<input type="datetime-local" id="ds" value="${o.start}"></label><label class="field">Hạn nộp<input type="datetime-local" id="de" value="${o.end}"></label>${thi ? "" : selVa}${Number(c.va) && !thi ? "" : sel("tries", "Số lần làm cả bài", [[1, "1 lần"], [2, "2 lần"], [3, "3 lần"], [0, "Không giới hạn"]])}</div>${ck("late", "Cho phép nộp muộn")}` : !thi && !qr && o.pace === "hs" ? `<div class="grid g3">${selVa}${Number(c.va) ? "" : sel("tries", "Làm lại cả bài trong phiên", [[0, "Được, không giới hạn"], [2, "Thêm 1 lần"], [3, "Thêm 2 lần"], [1, "Không"]])}<label class="field">Tự kết thúc sau (phút, 0 = không)<input type="number" min="0" max="120" data-c="total" value="${c.total}"></label></div>` : ""}
        ${thi || home || ["trum", "dinh", "tranh"].includes(c.kc) ? "" : `<div class="grid g2">${sel("team", "Chơi theo đội", [...(c.kc === "dat" ? [] : [[0, "Không, chơi cá nhân"]]), ...[2, 3, 4, 5, 6].map((n) => [n, `${n} đội`])])}${c.team && c.kc !== "dat" ? sel("teamBy", "Cách tính điểm đội", [["tong", "Cộng điểm các thành viên"], ["tb", "Trung bình (khi các đội lệch người)"]]) : ""}</div>`}
        <div class="grid g2"><label class="field">Lớp<select id="cl"><option value="">${qr ? "Không chọn lớp, ghi theo số thẻ" : "Vào tự do bằng tên"}</option>${lops.map((l) => `<option value="${l.id}" ${o.cls === l.id ? "selected" : ""}>${esc(l.ten)} (${l.hs.length} học sinh)</option>`).join("")}</select></label><label class="field">Số câu<input type="number" id="nq" min="1" max="${N}" value="${o.n || N}"><small class="muted">Lấy ngẫu nhiên nếu ít hơn ${N}</small></label>${qr && !o.cls ? `<label class="field">Số thẻ dùng<input type="number" id="the" min="1" max="60" value="${o.the}"></label>` : ""}</div>
        ${thi || c.calm ? "" : `<h3>Chủ đề</h3><div class="ar-ths">${L360.CD.LS.map((t) => `<button data-th="${t.id}" class="${o.th === t.id ? "on" : ""}"><img src="${L360.CD.thumb(t.id)}" alt="" loading="lazy"><b>${t.ten}</b><i data-nhac="${t.id}" role="button" tabindex="0" title="Nghe thử nhạc" aria-label="Nghe thử nhạc ${t.ten}">${L360.CD.playing === t.id ? "⏸" : "♪"}</i></button>`).join("")}</div>`}
        ${tags.length > 1 ? `<details class="ar-dt"><summary>Phạm vi: ${o.tags.size}/${tags.length} phần, bài · ${N} câu</summary><div class="ar-tags">${tags.map((t, i) => `<label class="ar-ck"><input type="checkbox" data-tag="${i}" ${o.tags.has(t) ? "checked" : ""}><span>${esc(t || "Chưa gắn nhãn")} <small>${qs0.filter((q) => (q.tag || "") === t).length} câu</small></span></label>`).join("")}</div></details>` : ""}
        ${qr ? `<details class="ar-dt" id="adv" ${o.adv ? "open" : ""}><summary>Tuỳ chỉnh</summary><div class="grid g2">${ck("exp", "Hiện giải thích đáp án")}${ck("lb", "Bảng xếp hạng")}${ck("calm", "Giao diện nghiêm túc", "Tắt hiệu ứng và âm thanh")}</div></details>` : `<details class="ar-dt" id="adv" ${o.adv ? "open" : ""}><summary>Tuỳ chỉnh</summary>
          <div class="grid g3">${thi ? `<label class="field">Thời gian làm bài (phút)<input type="number" min="0" data-c="total" value="${c.total}"></label>` : `<label class="field">Giây mỗi câu (0 = không hẹn giờ)<input type="number" min="0" step="5" data-c="time" value="${c.time}"></label>`}${thi ? "" : sel("tg", "Quy tắc thời gian", [["nhanh", "Nhanh thì nhiều điểm; hết giờ vẫn làm, điểm thấp hơn"], ["khong", "Không tính giờ, chỉ tính đúng"], ["khoa", "Hết giờ thì khoá câu"]])}${sel("tf", "Điểm câu Đúng/Sai 4 ý", [["bo", "Theo Bộ GD&ĐT (0,1 – 0,25 – 0,5 – 1)"], ["deu", "Mỗi ý bằng nhau"]])}${thi ? "" : sel("show", "Sau mỗi câu", [[2, "Hiện đáp án"], [1, "Chỉ báo đúng – sai"], [0, "Không báo"]])}${sel("review", "Sau khi kết thúc phiên", [[2, "Cho xem đề và đáp án"], [1, "Chỉ cho xem đề"], [0, "Không cho xem"]])}</div>
          <div class="grid g2">${o.pace === "gv" && !home && !thi ? "" : ck("shufQ", "Đảo thứ tự câu")}${o.pace === "gv" && !home && !thi ? "" : ck("shufO", "Đảo thứ tự phương án")}${thi || o.pace === "gv" && !home ? "" : ck("skip", "Cho để câu lại làm sau")}${ck("exp", "Hiện giải thích đáp án")}${thi || (o.pace === "gv" && !home) ? "" : ck("pw", "Vật phẩm trong trận", "Đúng 2 câu được 1 món: 50:50, sai được chọn lại, nhân đôi, cộng 300 điểm. Cần bật báo đúng – sai sau mỗi câu")}${thi ? "" : ck("game", "Trò chơi nhỏ trong lúc chờ", "Lật hình, Chim Lạc vượt tre… mở khi học sinh đã nộp bài")}${thi || home ? "" : ck("em", "Cho thả icon lên màn chiếu")}${thi || home ? "" : ck("mh", "Phát nhạc cả trên máy học sinh", "Mặc định nhạc chỉ phát ở màn chiếu")}${thi ? "" : ck("lb", "Bảng xếp hạng")}${ck("anon", "Tên ẩn danh trên bảng xếp hạng")}${thi ? "" : ck("calm", "Giao diện nghiêm túc", "Tắt hiệu ứng và âm thanh")}</div></details>
        <details class="ar-dt" ${c.guard ? "open" : ""}><summary>Chống gian lận: ${c.guard ? "đang bật" : "đang tắt"}</summary>${ck("guard", "Toàn màn hình và cảnh báo khi rời màn hình")}${c.guard ? `<div class="grid g2"><label class="field">Ngưỡng số lần rời<input type="number" min="1" max="20" data-c="nv" value="${c.nv}"></label>${sel("act", "Khi đủ ngưỡng", [["bao", "Chỉ báo cho giáo viên"], ["khoa", "Khoá bài, chờ giáo viên mở"], ["nop", "Tự nộp bài"]])}</div>` : ""}</details>`}
        ${tpls.length ? `<p class="row small">Mẫu cài đặt: ${tpls.map(([k, t]) => `<button class="btn sm" data-tpl="${k}">${esc(t.ten)}</button>`).join("")}</p>` : ""}
        <div class="row ar-cf"><button class="btn ghost" id="stpl">Lưu cài đặt thành mẫu</button><span class="grow"></span><button class="btn primary lg" id="ok">${home ? "Giao bài" : "Tạo phòng"}</button></div>`;
      const st = m.el.scrollTop;
      u.$$("[data-th]", el).forEach((b) => (b.onclick = (e) => {
        const n = e.target.closest("[data-nhac]");
        if (n) (L360.CD.playing === n.dataset.nhac ? L360.CD.stop() : L360.CD.music(n.dataset.nhac, 0.4));
        else {
          o.th = c.th = b.dataset.th;
          try {
            localStorage.setItem("l360:ar-th", o.th);
          } catch (er) {}
        }
        u.$$("[data-th]", el).forEach((x) => (x.classList.toggle("on", x.dataset.th === o.th), (u.$("[data-nhac]", x).textContent = L360.CD.playing === x.dataset.th ? "⏸" : "♪")));
      }));
      u.$$("[data-o]", el).forEach((b) => (b.onclick = () => {
        if (b.dataset.o === "mode" && o.mode !== b.dataset.v) c = Object.assign({}, DEF[b.dataset.v]);
        o[b.dataset.o] = b.dataset.v;
        o.muc = "";
        re();
      }));
      const re = () => (draw(), (m.el.scrollTop = m.el.scrollTop || st));
      u.$$("[data-muc]", el).forEach((b) => (b.onclick = () => {
        const [, , a, d] = MUC[b.dataset.muc];
        Object.assign(o, a, { muc: b.dataset.muc });
        c = Object.assign({}, DEF[o.mode], { th: o.th }, d);
        re();
      }));
      u.$$("[data-kc]", el).forEach((b) => (b.onclick = () => ((c.kc = b.dataset.kc), (o.muc = ""), re())));
      if (u.$("#anh", el)) u.$("#anh", el).onchange = async (e) => {
        try {
          o.img = await A.shrink(e.target.files[0], 1280);
        } catch (er) {
          return fail(er, "Không đọc được ảnh này.");
        }
        re();
      };
      if (u.$("#kw", el)) u.$("#kw", el).oninput = (e) => (o.kw = e.target.value);
      u.$$("[data-c]", el).forEach((x) => (x.onchange = () => {
        const k = x.dataset.c;
        c[k] = x.type === "checkbox" ? x.checked : ["act", "tf", "tg", "teamBy", "kho"].includes(k) ? x.value : Math.max(0, Number(x.value) || 0);
        o.adv = u.$("#adv", el).open;
        if (["guard", "team", "va"].includes(k)) re();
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
      u.$("#cl", el).onchange = (e) => ((o.cls = e.target.value), qr && re());
      if (u.$("#the", el)) u.$("#the", el).oninput = (e) => (o.the = Math.min(60, Math.max(1, Number(e.target.value) || 1)));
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
        L360.CD.stop();
        c.th = o.th;
        c.lockQ = !thi && c.tg === "khoa";
        const l = lops.find((x) => x.id === o.cls);
        if (qr && l && l.hs.length > 60) return u.toast("Bộ thẻ có 60 số, lớp này đông hơn.", "bad", 4500);
        const meta = { mode: o.mode, kind: o.kind, title: o.title.trim() || set.title, pace: !home && !thi ? o.pace : "hs", status: home ? "run" : "wait", show: thi ? 0 : c.show, review: c.review, edit: thi, tries: !thi && Number(c.va) && (home || o.pace === "hs") ? (Number(c.va) === 1 ? 2 : 0) : home || (!thi && o.pace === "hs") ? c.tries : 1, cfg: Object.assign({}, c, { tries: null, show: null, review: null, late: null }) };
        if (home || thi) Object.assign(meta.cfg, { kc: "dua", team: 0 });
        meta.cfg.pw = !thi && c.pw && Number(meta.show) >= 1 ? 2 : false;
        if (home || (!thi && o.pace === "gv")) meta.cfg.total = 0;
        if (home) Object.assign(meta, { start: ts(o.start), end: ts(o.end), late: !!c.late });
        if (qr) {
          Object.assign(meta, { kind: "live", pace: "gv", tries: 1, show: 2 });
          Object.assign(meta.cfg, { paper: 1, time: 0, tg: "khong", pw: false, em: false, mh: false, game: false, guard: false, lockQ: false, anon: false });
          if (l) Object.assign(meta, { cls: l.ten, classId: `${nam}/${l.id}` });
        } else if (l) Object.assign(meta, { cls: l.ten, classId: `${nam}/${l.id}`, ls: Object.fromEntries(L360.Lop.roster(l).map((x) => [x.code, x.name])) });
        ev.target.disabled = true;
        ev.target.textContent = "Đang tạo…";
        try {
          const code = await A.create(uid, set, qs, JSON.parse(JSON.stringify(meta)));
          if (!home && !thi && c.kc === "tranh" && (o.img || o.kw)) await S.set(A.p(code, "gr/_tranh"), { img: o.img || "", kw: (o.kw || "").trim().slice(0, 60) });
          if (qr) {
            const ds = l ? L360.Lop.roster(l) : Array.from({ length: o.the }, (_, i) => ({ name: `Thẻ ${i + 1}` }));
            await S.update(A.p(code), Object.fromEntries(ds.map((x, i) => [`p/qr${u.pad(i + 1)}`, Object.assign({ name: x.name.slice(0, 24), av: L360.NV.rand(), try: 1, at: S.TS }, x.code ? { sid: x.code } : {})])));
          }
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
  // Câu điền khuyết: các câu trả lời nhiều nhất
  const txBars = (c) => (c.tx ? `<div class="ct-bars">${u.entries(c.tx).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([t, n]) => `<div class="${A.ratio("dien", c.key, t) ? "ok" : ""}"><span>${esc(t)}</span><i style="--p:${u.pct(n, c.n)}%"></i><b>${n}</b></div>`).join("")}</div>` : "");
  let D = null, seenV = null;
  const missing = () => (root().innerHTML = `<div class="card ar-empty"><h2>Không tìm thấy phiên này</h2><p>Phiên đã bị xoá hoặc thuộc tài khoản khác.</p><a class="btn" href="#/">Về danh sách</a></div>`);
  let nth = 0;
  function control(ma) {
    D = null;
    seenV = null;
    H.open(ma, { control: true });
    root().innerHTML = `<p class="muted">Đang mở phòng…</p>`;
    let first = true;
    const paint = A.every(() => D && D.meta && drawCt(ma), 150), paintBig = A.every(() => D && D.meta && drawCt(ma), 1200);
    listen(A.p(ma), (v) => {
      D = v;
      if (!v || !v.meta) return missing();
      D.code = ma;
      D.__n = ++nth;
      A.hyd(D);
      H.data(D);
      if (first) ((first = false), frameCt(ma));
      alerts(ma);
      Object.keys(D.p || {}).length > 60 ? paintBig() : paint();
    });
    tick = setInterval(() => D && D.meta && tickCt(ma), 1000);
  }
  // Việc ghi dữ liệu của trận nằm ở js/core/arenahost.js, dùng chung với màn chiếu
  const upd = (ma, o) => (H.code() === ma ? H.upd(o) : S.update(A.p(ma), o).catch(fail));
  function frameCt(ma) {
    const m = D.meta, link = A.link(ma);
    root().innerHTML = `<div class="ct-h"><a class="btn ghost" href="#/">‹ Danh sách</a><div class="grow"><h1>${esc(m.title)}</h1><p class="small muted">${A.kc(m) && m.kind === "live" ? `${A.KC[A.kc(m)].icon} ${A.KC[A.kc(m)].ten}` : `${A.MODES[m.mode].icon} ${A.MODES[m.mode].ten}`} · ${m.kind === "home" ? "giao về nhà" : m.pace === "gv" ? "GV dẫn nhịp" : "HS tự nhịp"} · ${m.n} câu${m.cls ? " · lớp " + esc(m.cls) : ""}${m.end ? " · hạn " + u.fmtDateTime(m.end) : ""}</p></div>${(m.cfg || {}).paper ? `<a class="btn" target="_blank" href="#/the${m.classId ? "/" + m.classId.split("/")[1] : ""}">${ic("print")} In thẻ</a>` : ""}<a class="btn ${m.kind === "live" && !A.isOver(m) ? "primary" : ""}" target="_blank" href="arenachieu.html${A.qs(ma)}">${ic("play")} Mở màn chiếu</a><a class="btn" href="#/baocao/${ma}">${ic("chart")} Báo cáo</a></div>
      <div class="ct">${(m.cfg || {}).paper ? L360.Quet.box(ma) : `<section class="card ct-code" style="--anh:url(${new URL(L360.CD.thumb((m.cfg || {}).th || "vutru").replace("-nho", ""), location.href)})"><div><p class="ar-cap">Mã phòng</p><p class="ar-num ct-num">${ma.slice(0, 3)} ${ma.slice(3)}</p><p class="small ellipsis">${esc(link)}</p><div class="row"><button class="btn sm" id="cpl">Sao chép link</button><button class="btn sm" id="cpm">Sao chép mã</button></div></div><div class="ct-qr">${u.qr(link, 4)}</div></section>`}<section class="card ct-ctl" id="ctl"></section></div>
      <div class="ct2"><section class="card"><div class="row"><h2 class="grow" id="hsT">Học sinh</h2><span id="hsN" class="small muted"></span></div><div id="doi" class="ct-doi"></div><div id="hs" class="ct-hs"></div></section><aside><section class="card ct-log"><h2>Nhật kí vi phạm</h2><div id="log" role="log"></div></section><section class="card"><h2>Từng câu</h2><div id="tq"></div></section></aside></div>`;
    if ((m.cfg || {}).paper) return;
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
  // Một dòng tình hình trận theo kiểu chơi
  const tinh = (m, rows, st) => {
    const k = A.kc(m);
    if (k === "trum") { const b = A.boss(rows, m); return `<p class="ct-kc">⚔️ ${A.TRUM[(m.cfg || {}).th] || "Trùm"}: ${b.dead ? "<b>đã bị hạ</b>" : `còn <b>${Math.max(1, Math.round(b.left * 100))}%</b> máu`}</p>`; }
    if (k === "dinh") { const c = A.climb(rows, m); return `<p class="ct-kc">⛰️ Cả lớp nắm vững <b>${Math.round(c.cls * 100)}%</b>, mục tiêu ${Math.round(c.goal * 100)}% · ${c.top}/${rows.length} em đã vượt mốc</p>`; }
    if (k === "tranh") { const p = A.puzzle(rows, m, D.code); return `<p class="ct-kc">🧩 Đã lật <b>${p.k}/${p.N}</b> mảnh${st.tr ? ", đã mở cả bức tranh" : ""}${(u.get(D, "gr/_tranh") || {}).kw ? ` · đáp án: ${esc(D.gr._tranh.kw)}` : ""}</p>`; }
    return "";
  };
  // Sau trận: chiếu lại các câu lớp sai nhiều để chữa
  const chua = (st) => {
    const l = H.hard();
    if (!l.length) return "";
    const qs = A.byQuestion(D, H.rows());
    return `<div class="ct-chua"><p><b>Chữa bài trên màn chiếu</b> <span class="small muted">câu lớp sai nhiều đứng trước</span></p><div>${l.slice(0, 12).map((i, k) => `<button class="btn sm ${st.rv === k ? "primary" : ""}" data-cb="${i}">Câu ${i + 1} · ${u.pct(qs[i].sum, qs[i].n)}%</button>`).join("")}${st.rv != null ? `<button class="btn sm" data-cb="">Về bảng vinh danh</button>` : ""}</div></div>`;
  };
  function drawCt(ma) {
    if (!u.$("#ctl")) return;
    const m = D.meta, rows = H.rows(), st = D.state || {}, cf = m.cfg || {};
    H.work(rows);
    // --- Điều khiển
    const i = st.i || 0, op = (st.open || {})[i], end = A.isOver(m);
    const cur = D.q && D.q[i] ? A.norm(D.q[i]) : null;
    let h = "";
    if (end) h = `<p><b>Phiên đã kết thúc.</b></p><label class="field">Học sinh xem lại<select id="rv">${[[2, "Xem đề và đáp án"], [1, "Chỉ xem đề"], [0, "Không cho xem"]].map(([v, t]) => `<option value="${v}" ${m.review === v ? "selected" : ""}>${t}</option>`).join("")}</select></label>${m.mode === "toc" && m.kind === "live" && rows.length ? chua(st) : ""}<a class="btn primary lg" href="#/baocao/${ma}">Xem báo cáo</a>`;
    else if (m.status === "wait") h = `<p class="ct-wait"><b>${rows.length}</b> học sinh trong phòng chờ</p><button class="btn primary lg" id="start" ${rows.length ? "" : "disabled"}>${ic("play")} Bắt đầu</button>${rows.length ? "" : `<p class="small muted">Chờ học sinh vào phòng.</p>`}`;
    else if (m.pace === "gv" && cur) {
      const c = A.byQuestion(D, rows)[i];
      h = `<div class="row"><b class="grow">Câu ${i + 1}/${m.n}</b><span id="gvt" class="ar-num"></span><span class="pill ${c.n >= rows.length ? "ok" : ""}">${c.n}/${rows.length} đã trả lời</span></div><div class="ct-q">${A.clean(cur.q)}</div>${cur.type === "essay" ? "" : !A.choice(cur.type) && cur.type !== "tf" ? `${op === 2 ? `<p>Đáp án: <b>${esc(A.vText(cur, c.key))}</b></p>` : ""}${txBars(c)}` : cur.type === "tf" ? `<div class="ct-bars">${cur.opts.map((o, k) => `<div class="${op === 2 ? "ok" : ""}"><span>${"abcdefgh"[k]}) ${op === 2 ? (c.key[k] === "1" ? "Đúng" : "Sai") : ""}</span><i style="--p:${u.pct(c.cnt[k], c.n)}%"></i><b>${c.cnt[k]} chọn Đúng</b></div>`).join("")}</div>` : `<div class="ct-bars">${cur.opts.map((o, k) => `<div class="${op === 2 && c.key.split(",").includes(String(k)) ? "ok" : ""}"><span>${u.letter(k)}. ${A.clean(o)}</span><i style="--p:${u.pct(c.cnt[k], c.n)}%"></i><b>${c.cnt[k]}</b></div>`).join("")}</div>`}
        <div class="row"><button class="btn primary lg" id="buoc">${H.nextStep().ten}</button>${op === 2 ? (H.nextStep().k === "scene" ? `<button class="btn" id="nx">${i + 1 < m.n ? "Bỏ qua, sang câu tiếp" : "Trao giải luôn"}</button>` : "") : A.limitOf(cur, cf) ? `<button class="btn" id="m15">+15 giây</button>` : ""}</div>`;
    } else {
      const dn = rows.filter((r) => r.fin).length;
      h = `<p class="ct-wait"><b>${dn}/${rows.length}</b> học sinh đã nộp bài</p>${rows.length && dn === rows.length && m.kind === "live" ? `<p class="ar-note">Cả lớp đã làm xong. Thầy cô bấm kết thúc để trao giải.</p>` : ""}${m.kind === "home" ? `<p class="small muted">Học sinh tự làm đến hạn nộp. Trang này không cần mở.</p>` : ""}`;
    }
    if (m.kind === "live" && m.mode === "toc" && m.status !== "wait") h += tinh(m, rows, st);
    if (m.kind === "live" && m.mode === "toc" && rows.length) h += `<div class="row ct-more"><button class="btn" id="goi">🎯 Gọi một bạn</button>${!end && m.pace === "gv" && !cf.paper ? `<button class="btn ${st.auto ? "on" : ""}" id="tuc" aria-pressed="${!!st.auto}">⏩ Tự chạy: ${st.auto ? "đang bật" : "tắt"}</button>` : ""}${A.kc(m) === "tranh" && !st.tr && m.status !== "wait" ? `<button class="btn" id="mot">🖼️ Mở cả bức tranh</button>` : ""}</div>`;
    if (!end && m.status !== "wait") h += `<div class="row ct-more">${m.kind === "live" ? `<button class="btn" id="pz">${m.status === "pause" ? "▶ Tiếp tục" : "⏸ Tạm dừng"}</button>` : ""}${m.mode === "thi" && cf.total ? `<button class="btn" id="m5">+5 phút cho cả lớp</button>` : ""}<button class="btn" id="end">Kết thúc phiên</button></div>`;
    const box = u.$("#ctl");
    if (box._h !== h) {
      box._h = h;
      box.innerHTML = h;
      const on = (id, f) => u.$(id, box) && (u.$(id, box).onclick = f);
      on("#start", H.start);
      on("#buoc", H.step);
      on("#nx", H.nextQ);
      on("#m15", () => H.more(15));
      on("#m5", () => (upd(ma, { "state/moreAll": (Number(st.moreAll) || 0) + 300 }), u.toast("Đã thêm 5 phút.", "ok")));
      on("#pz", H.pause);
      on("#goi", H.pick);
      on("#tuc", () => H.setAuto(!st.auto));
      on("#mot", () => S.update(A.p(ma), { "state/tr": 1 }).catch(fail));
      on("#end", async () => {
        const c = H.rows().filter((r) => !r.fin).length;
        if (c && m.pace !== "gv" && !(await u.confirm(`Còn **${c} học sinh** chưa nộp. Kết thúc phiên cho cả lớp? Các câu đã trả lời vẫn được tính.`, "Kết thúc"))) return;
        H.end();
      });
      u.$$("[data-cb]", box).forEach((b) => (b.onclick = () => H.reviewAt(b.dataset.cb === "" ? null : Number(b.dataset.cb))));
      if (u.$("#rv", box)) u.$("#rv", box).onchange = (e) => upd(ma, { "meta/review": Number(e.target.value), "meta/status": "end" });
    }
    // --- Đội
    const tb = A.teams(rows, m), te = u.$("#doi");
    if (te) {
      te.innerHTML = tb.length ? `${tb.map((t) => `<div class="ct-tm" style="--tm:${t.mau}"><b>${t.icon} ${t.ten}</b><span>${t.n} em</span><em class="ar-num">${t.s.toLocaleString("vi-VN")}</em></div>`).join("")}${m.status === "wait" ? `<button class="btn sm" id="chia">Chia lại ngẫu nhiên</button>` : ""}` : "";
      if (u.$("#chia")) u.$("#chia").onclick = () => S.update(A.p(ma), Object.fromEntries(u.entries(A.teamFill(rows, tb.length, true)).map(([id, k]) => [`ctl/${id}/tm`, k]))).catch(fail);
    }
    // --- Lưới học sinh
    u.$("#hsN").textContent = `${rows.length}${m.ls ? "/" + Object.keys(m.ls).length : ""} em${cf.paper ? " dùng thẻ" : ` · ${rows.filter(online).length} đang trực tuyến`}`;
    const g = u.$("#hs");
    const gh = rows.length
      ? rows.map((r, k) => {
          const hot = r.viol.length && S.now() - r.viol[r.viol.length - 1].t < 12000;
          return `<article data-k="${r.uid}" class="hs ${hot ? "hot" : ""} ${r.viol.length ? "vi" : ""} ${r.ctl.lock ? "lk" : ""} ${online(r) ? "" : "offl"}"><header>${A.av(r.p.av, 34)}<b class="ellipsis" title="${esc(r.name)}">${esc(r.name)}${A.star(r.again)}</b><i class="dot" title="${online(r) ? "Trực tuyến" : "Mất kết nối"}"></i></header>${A.team(r.ctl.tm)}<div class="hs-p"><i style="width:${u.pct(r.ok, m.n)}%" class="g"></i><i style="width:${u.pct(r.wrong, m.n)}%" class="r"></i><i style="width:${u.pct(r.wait, m.n)}%" class="y"></i></div><p>${r.done}/${m.n} câu · đúng ${r.ok}${m.mode === "toc" ? ` · <b>${r.game.toLocaleString("vi-VN")}</b>` : ` · <b>${n1(r.d10)}</b>`}${r.ctl.x ? ` · thời gian ×${n1(r.ctl.x)}` : ""}${r.first && (r.p.try || 1) > 1 && !r.fin ? ` · đang làm lại câu sai` : r.again && !r.cur.fin ? ` · đang làm lại ${r.cur.done}/${m.n}` : r.fin ? " · đã nộp" : ""}</p>${r.viol.length ? `<p class="hs-v">⚠ Rời màn hình ${r.viol.length} lần</p>` : ""}<footer>${r.ctl.lock ? `<button class="btn sm primary" data-ul="${r.uid}">Mở khoá</button>` : ""}<button class="btn sm ghost" data-m="${r.uid}" aria-label="Thao tác với ${esc(r.name)}">⋯</button></footer></article>`;
        }).join("")
      : `<p class="muted">Chưa có học sinh nào vào phòng.</p>`;
    if (g._h !== gh) {
      g._h = gh;
      const t = document.createElement("div");
      t.innerHTML = gh;
      u.morph(g, t);
    }
    u.$$("[data-ul]", g).forEach((b) => (b.onclick = () => upd(ma, { [`ctl/${b.dataset.ul}/lock`]: null, [`ctl/${b.dataset.ul}/free`]: Object.keys((D.viol || {})[b.dataset.ul] || {}).length })));
    u.$$("[data-m]", g).forEach((b) => (b.onclick = () => hsMenu(ma, rows.find((r) => r.uid === b.dataset.m))));
    // --- Nhật kí
    const lg = rows.flatMap((r) => r.viol.map((v) => [r, v])).sort((a, b) => b[1].t - a[1].t);
    u.$("#log").innerHTML = lg.length ? lg.slice(0, 60).map(([r, v]) => `<p><span class="ar-num">${hm(v.t)}</span> <b>${esc(r.name)}</b> ${VI[v.k] || v.k}${v.back ? `, rời ${dur(v.back - v.t)}` : r.fin || end ? "" : `, <b class="ar-bad">chưa quay lại</b>`}</p>`).join("") : `<p class="muted small">${cf.paper ? "Phiên dùng thẻ, không giám sát màn hình." : cf.guard ? "Chưa có vi phạm nào." : "Phiên này không bật giám sát rời màn hình."}</p>`;
    // --- Từng câu
    u.$("#tq").innerHTML = `<div class="tq">${A.byQuestion(D, rows).map((c) => `<div title="Câu ${c.i + 1}: ${c.n} em trả lời"><span>${c.i + 1}</span><i style="--p:${c.n ? u.pct(c.sum, c.n) : 0}%"></i><b>${c.n ? u.pct(c.sum, c.n) + "%" : "–"}</b></div>`).join("")}</div>`;
    tickCt(ma);
  }
  function tickCt(ma) {
    const m = D.meta, st = D.state || {};
    const e = u.$("#gvt");
    if (e && m.pace === "gv") {
      const i = st.i || 0, q = (D.q || {})[i] || {};
      const lim = A.limitOf(q, m.cfg) + (Number((st.more || {})[i]) || 0);
      const on = (st.open || {})[i] === 1 && A.limitOf(q, m.cfg) && m.status === "run";
      const left = lim - (S.now() - ((st.at || {})[i] || S.now())) / 1000;
      e.textContent = on ? Math.max(0, Math.ceil(left)) + "s" : "";
    }
  }
  function hsMenu(ma, r) {
    if (!r) return;
    const m = u.modal(`<h2>${esc(r.name)}</h2><p class="small muted">${esc(r.p.dev || "")} · vào lúc ${hm(r.p.at)}${(D.meta.cfg || {}).anon ? " · hiện là " + esc(r.show) : ""}</p><div class="col" style="gap:8px">${D.meta.mode === "thi" ? `<button class="btn" data-x="more">Thêm 5 phút cho em này</button>` : A.limitOf({}, D.meta.cfg) && !(D.meta.cfg || {}).paper ? `<p class="small muted" style="margin:0">Thời gian mỗi câu dành riêng cho em này (các bạn khác không biết)</p><div class="row">${[[1, "Như cả lớp"], [1.5, "Gấp rưỡi"], [2, "Gấp đôi"]].map(([x, t]) => `<button class="btn sm ${(Number(r.ctl.x) || 1) === x ? "primary" : ""}" data-tx="${x}">${t}</button>`).join("")}</div>` : ""}<button class="btn" data-x="lock">${r.ctl.lock ? "Mở khoá bài" : "Khoá bài"}</button><button class="btn" data-x="sub">Nộp bài thay em này</button>${Number((D.meta.cfg || {}).team) ? `<div class="ct-mv"><span>Chuyển sang đội</span>${A.TEAMS.slice(0, D.meta.cfg.team).map((t, i) => `<button class="btn sm" data-tm="${i}" ${r.ctl.tm === i ? "disabled" : ""}>${t[2]} ${t[0]}</button>`).join("")}</div>` : ""}<button class="btn" data-x="kick">Mời ra khỏi phòng${D.meta.ls ? " (trả lại tên để vào bằng máy khác)" : ""}</button></div>`);
    u.$$("[data-tm]", m.el).forEach((b) => (b.onclick = () => (m.close(), S.update(A.p(ma), { [`ctl/${r.uid}/tm`]: Number(b.dataset.tm) }).catch(fail))));
    u.$$("[data-tx]", m.el).forEach((b) => (b.onclick = () => (m.close(), S.update(A.p(ma), { [`ctl/${r.uid}/x`]: Number(b.dataset.tx) === 1 ? null : Number(b.dataset.tx) }).then(() => u.toast("Đã đặt thời gian riêng.", "ok")).catch(fail))));
    u.$$("[data-x]", m.el).forEach((b) => (b.onclick = async () => {
      const x = b.dataset.x, id = r.uid;
      m.close();
      if (x === "more") upd(ma, { [`ctl/${id}/more`]: (Number(r.ctl.more) || 0) + 300 });
      if (x === "lock") upd(ma, r.ctl.lock ? { [`ctl/${id}/lock`]: null, [`ctl/${id}/free`]: r.viol.length } : { [`ctl/${id}/lock`]: true });
      if (x === "sub") upd(ma, { [`done/${id}/${r.p.try || 1}`]: S.TS, [`ctl/${id}/v`]: Date.now().toString(36) });
      if (x === "kick" && (await u.confirm(`Mời **${r.name}** ra khỏi phòng? Bài làm của em trong phiên này bị xoá.`, "Mời ra"))) upd(ma, Object.assign({ [`ctl/${id}/v`]: "k", [`p/${id}`]: null, [`ans/${id}`]: null, [`st/${id}`]: null, [`done/${id}`]: null }, D.meta.ls && r.p.sid ? { [`claims/${r.p.sid}`]: null } : { [`ctl/${id}/kick`]: true }));
    }));
  }

  /* ================= BÁO CÁO ================= */
  let rtab = "hs";
  async function report(ma) {
    root().innerHTML = `<p class="muted">Đang tổng hợp…</p>`;
    D = await S.get(A.p(ma)).catch((e) => (fail(e, "Chưa tải được báo cáo."), null));
    if (!D || !D.meta) return missing();
    D.code = ma;
    A.hyd(D);
    const m = D.meta, nTm = Number((m.cfg || {}).team) || 0;
    H.award(null, D, ma);
    const va = A.va(m);
    const full = m.classId ? await L360.Lop.get(...m.classId.split("/")).catch(() => null) : null;
    const fn = (r) => (full && r.p.sid ? full.hs[Number(r.p.sid.slice(1)) - 1] || r.name : r.name);
    const draw = () => {
      const rows = A.board(D), qs = A.byQuestion(D, rows), es = qs.filter((c) => c.q.type === "essay"), wait = rows.reduce((s, r) => s + r.wait, 0);
      const abs = m.ls ? u.entries(m.ls).filter(([k]) => !rows.some((r) => r.p.sid === k)).map(([k, n]) => (full ? full.hs[Number(k.slice(1)) - 1] || n : n)) : [];
      const avg = rows.length ? rows.reduce((s, r) => s + r.d10, 0) / rows.length : 0;
      const T = { hs: "Học sinh", cau: "Câu hỏi", ...(es.length ? { cham: `Chấm tự luận${wait ? ` (${wait})` : ""}` } : {}), vi: "Vi phạm" };
      if (!T[rtab]) rtab = "hs";
      const tb = {
        hs: () => `<div class="card ar-tbw"><table class="ar-tb"><thead><tr><th>#</th><th>Học sinh</th>${nTm ? "<th>Đội</th>" : ""}${va ? "<th>Lần đầu /10</th><th>Sau khi sửa /10</th><th>Sửa đúng</th>" : "<th>Điểm /10</th>"}${m.mode === "toc" ? "<th>Điểm trò chơi</th>" : ""}<th>Đúng</th><th>Sai, một phần</th><th>Đã làm</th><th>Thời gian</th>${m.kind === "home" ? "<th>Số lượt</th>" : ""}<th>Vi phạm</th><th>Nộp bài</th></tr></thead><tbody>${rows.map((r, i) => `<tr data-row="${r.uid}"><td>${i + 1}</td><td><b>${esc(fn(r))}</b>${A.star(r.again)}</td>${nTm ? `<td>${A.team(r.ctl.tm)}</td>` : ""}${va ? `<td>${n1(r.first.d10)}</td>` : ""}<td><b>${n1(r.d10)}</b>${r.wait ? ` <span class="pill warn">chờ chấm</span>` : ""}</td>${va ? `<td>${r.fix || "–"}</td>` : ""}${m.mode === "toc" ? `<td>${r.game.toLocaleString("vi-VN")}</td>` : ""}<td>${r.ok}</td><td>${r.wrong}</td><td>${r.done}/${m.n}</td><td>${dur(r.ms)}</td>${m.kind === "home" ? `<td>${r.runs.length}</td>` : ""}<td>${r.viol.length || "–"}</td><td>${r.fin ? u.fmtDateTime(r.fin) + (m.end && r.fin > m.end ? ` <span class="pill warn">muộn</span>` : "") : "Chưa nộp"}</td></tr>`).join("")}</tbody></table></div><p class="small muted no-print">Bấm vào một học sinh để xem từng câu.${abs.length ? ` <b>Chưa tham gia (${abs.length}):</b> ${esc(abs.join(", "))}.` : ""}</p>`,
        cau: () => qs.map((c) => {
          const d = A.distractor(c);
          return `<article class="card ar-rq"><header><b>Câu ${c.i + 1}</b><span class="pill">${A.TYPES[c.q.type]}</span><span class="grow"></span><span class="ar-rate ${c.n && c.sum / c.n < 0.5 ? "lo" : ""}">${c.n ? u.pct(c.sum, c.n) + (va ? `% đúng lần đầu, ${u.pct(c.sum2, c.n)}% sau khi sửa` : "% đúng") : "chưa có bài"}</span><span class="small muted">${c.n ? "trung bình " + dur(c.ms / c.n) : ""}</span></header><div class="ar-vq">${A.clean(c.q.q)}</div>${c.q.type === "essay" ? "" : !A.choice(c.q.type) && c.q.type !== "tf" ? `<p>Đáp án: <b>${esc(A.vText(c.q, c.key))}</b></p>${txBars(c)}` : `<div class="ct-bars">${c.q.opts.map((o, k) => {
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
        <div class="ar-kpi"><div class="card"><b>${rows.length}${m.ls ? "/" + Object.keys(m.ls).length : ""}</b><span>học sinh tham gia</span></div><div class="card"><b>${n1(u.round1(avg) || 0)}</b><span>điểm trung bình /10${va && rows.length ? `, lần đầu ${n1(u.round1(rows.reduce((s, r) => s + r.first.d10, 0) / rows.length) || 0)}` : ""}</span></div><div class="card"><b>${rows.length ? u.pct(rows.filter((r) => r.d10 >= 5).length, rows.length) : 0}%</b><span>đạt từ 5 điểm</span></div><div class="card"><b>${rows.reduce((s, r) => s + r.viol.length, 0)}</b><span>lần rời màn hình</span></div></div>
        ${nTm ? `<div class="ct-doi">${A.teams(rows, m).map((t, i) => `<div class="ct-tm" style="--tm:${t.mau}"><b>${i + 1}. ${t.icon} ${t.ten}</b><span>${t.n} em</span><em class="ar-num">${t.s.toLocaleString("vi-VN")}</em></div>`).join("")}</div>` : ""}<div class="tabs no-print">${Object.keys(T).map((k) => `<button data-rt="${k}" class="${rtab === k ? "on" : ""}">${T[k]}</button>`).join("")}</div><div id="rb">${rows.length ? tb[rtab]() : `<div class="card ar-empty"><h2>Chưa có bài làm nào</h2></div>`}</div>`;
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
    const X = window.XLSX, m = D.meta, va = A.va(m), wb = X.utils.book_new();
    const add = (n, a, w) => {
      const ws = X.utils.aoa_to_sheet(a);
      ws["!cols"] = w.map((x) => ({ wch: x }));
      X.utils.book_append_sheet(wb, ws, n);
    };
    add("Kết quả", [[m.title], [`${A.MODES[m.mode].ten} · ${m.cls ? "Lớp " + m.cls + " · " : ""}${u.fmtDateTime(m.at)} · mã ${ma}`], [], ["STT", "Học sinh", "Điểm /10", "Điểm trò chơi", "Số câu đúng", "Số câu sai, đúng một phần", "Đã làm", "Tổng số câu", "Thời gian (giây)", "Số lượt", "Lần rời màn hình", "Nộp bài", "Đội", ...(va ? ["Điểm lần đầu /10", "Số câu sửa đúng"] : [])], ...rows.map((r, i) => [i + 1, fn(r), r.d10, m.mode === "toc" ? r.game : "", r.ok, r.wrong, r.done, m.n, Math.round(r.ms / 1000), r.runs.length, r.viol.length, r.fin ? u.fmtDateTime(r.fin) : "Chưa nộp", (A.TEAMS[r.ctl.tm] || [""])[0], ...(va ? [r.first.d10, r.fix || 0] : [])]), ...abs.map((n, i) => [rows.length + i + 1, n, "", "", "", "", "", "", "", "", "", "Không tham gia"])], [6, 28, 10, 14, 12, 22, 9, 12, 16, 9, 16, 20]);
    add("Từng câu", [["Câu", "Dạng", "Nội dung", "Đáp án", "Số em trả lời", "Tỉ lệ đúng (%)", "Thời gian TB (giây)", "Nhiễu bị chọn nhiều", "Mức độ", "Chủ đề"], ...qs.map((c) => [c.i + 1, A.TYPES[c.q.type], A.plain(c.q.q), c.q.type === "essay" ? "" : A.vText(c.q, c.key), c.n, c.n ? u.pct(c.sum, c.n) : "", c.n ? Math.round(c.ms / c.n / 1000) : "", A.distractor(c) >= 0 ? u.letter(A.distractor(c)) : "", A.LV[(D.key[c.i] || {}).lv] || "", (D.key[c.i] || {}).tag || ""])], [6, 22, 60, 12, 14, 14, 18, 18, 10, 40]);
    add("Bài làm", [["Học sinh", ...qs.map((c) => `Câu ${c.i + 1}`)], ["Đáp án", ...qs.map((c) => (c.q.type === "essay" ? "" : A.vText(c.q, c.key)))], ...rows.map((r) => [fn(r), ...r.items.map((it) => (it.v == null ? "" : A.vText(qs[it.i].q, it.v)))])], [28, ...qs.map(() => 9)]);
    add("Vi phạm", [["Thời điểm", "Học sinh", "Loại", "Thời gian rời (giây)", "Thiết bị"], ...rows.flatMap((r) => r.viol.map((v) => [u.fmtDateTime(v.t), fn(r), VI[v.k] || v.k, v.back ? Math.round((v.back - v.t) / 1000) : "không quay lại", r.p.dev || ""]))], [20, 28, 26, 20, 20]);
    X.writeFile(wb, `Bao_cao_${u.slug(m.title).slice(0, 50) || "arena"}_${ma}.xlsx`);
  }
  function again(rows, qs, fn) {
    const w = qs.filter((c) => c.q.type !== "essay" && c.n && c.sum / c.n < 0.7);
    if (!w.length) return u.toast("Không có câu nào dưới 70% đúng.", "ok", 3500);
    const low = rows.filter((r) => r.d10 < 6.5).map(fn);
    const list = w.map((c) => Object.assign(A.fromPub(c.q, c.key), { id: u.uid(8), exp: (D.key[c.i] || {}).e, exps: u.vals((D.key[c.i] || {}).es), tag: (D.key[c.i] || {}).tag || "", lv: (D.key[c.i] || {}).lv || "" }));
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
