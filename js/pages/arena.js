/* 360° Arena – trang giáo viên: bộ câu hỏi (soạn tay, nhập Word/PDF/Excel, rà soát), tạo phiên, bảng điều khiển, báo cáo. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const S = L360.store;
  const A = L360.Arena;
  const Ed = L360.ArenaEdit;
  const H = L360.AHost;
  const Tao = L360.ArenaTao;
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

  // Arena có khung riêng, không dùng menu của Lesson 360°. nhung=1: mở trong ngăn “Quản lí lớp” của màn chiếu, chỉ còn nội dung.
  const nhung = u.qs("nhung") === "1", dt = /che-do=dien-tap/.test(location.search) ? "?che-do=dien-tap&dev=1" : "";
  const MENU = [["bo", "#/", "folder", "Thư viện"], ["ph", "#/lichsu", "chart", "Phiên và báo cáo"], ["kho", "#/kho", "globe", "Kho của trường"], ["the", "#/the", "grid", "Thẻ QR"], ["vao", "#/vao", "pin", "Cách vào phòng"]];
  function shell() {
    document.documentElement.classList.add("gvien");
    document.documentElement.classList.toggle("nhung", nhung);
    app.innerHTML = nhung ? `<main class="ar" id="ar"></main>` : `<div class="gv"><aside class="gv-r no-print"><a class="gv-l" href="#/" aria-label="360° Arena"><img class="ls" src="assets/img/logo-arena-sang.svg" alt="360° Arena"><img class="lt" src="assets/img/logo-arena-toi.svg" alt=""></a><nav>${MENU.map(([k, h, i, t]) => `<a href="${h}" data-nav="${k}">${ic(i)}<span>${t}</span></a>`).join("")}</nav><div class="gv-c"><a class="gv-ve" href="index.html${dt}">${ic("home")}<span>Về Lesson 360°</span></a>${L360.shell.modeBadge()}${L360.shell.userMenu(me)}</div></aside><main class="ar" id="ar"></main></div>`;
    L360.shell.bindUserMenu(me);
  }
  const danhDau = (k) => {
    u.$$("[data-nav]").forEach((a) => (a.classList.toggle("on", a.dataset.nav === k), a.dataset.nav === k ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
    document.documentElement.classList.toggle("gv-tran", !k);
  };
  async function route() {
    off.forEach((f) => f());
    off = [];
    clearInterval(tick);
    H.close();
    L360.CD.stop();
    await saveNow();
    const [, v, id, buoc] = (location.hash || "#/").split("/");
    window.scrollTo(0, 0);
    danhDau({ soan: "bo", baocao: "ph", the: "the", kho: "kho", lichsu: "ph", vao: "vao" }[v] || (v ? "" : "bo"));
    if (v === "tochuc" && id) return L360.ArenaTao.trang(id, buoc);
    if (v === "giao" && id) return L360.ArenaTao.giao(id);
    if (v === "soan" && id) return editor(id);
    if (v === "phien" && id) return control(id);
    if (v === "baocao" && id) return report(id, buoc);
    if (v === "quet" && id) return L360.Quet.scan(id, root(), { listen, upd, tick: (h) => (tick = h) });
    if (v === "the") return L360.Quet.cards(root(), id ? decodeURIComponent(id) : "");
    if (v === "vao") return vao();
    home(v === "kho" ? "kho" : v === "lichsu" ? "ph" : "bo");
  }

  /* ================= DANH SÁCH ================= */
  let tab = "bo", askKind = false;
  const DAU = { bo: ["Thư viện của tôi", "Chọn một bộ câu hỏi để chơi trên lớp hoặc giao về nhà."], kho: ["Kho của trường", "Bộ câu hỏi đồng nghiệp đã chia sẻ, dùng ngay hoặc lưu về để sửa."], ph: ["Phiên và báo cáo", "Các trận, bài thi và bài về nhà đã tạo."] };
  // Ba lối bắt đầu ở đầu thư viện: thẻ phẳng, mỗi thẻ một hình vẽ gọn đúng việc nó làm
  const BA = [
    ["imp", "Tải tệp lên", "Word, PDF, Excel. Tự tách câu và nhận đáp án.", "tim", `<rect x="26" y="10" width="78" height="98" rx="12" fill="#fff"/><path d="M40 32h50M40 46h36M40 74h50M40 88h28" stroke="#C9C2E6" stroke-width="6" stroke-linecap="round"/><path d="M40 60h42" stroke="#E5325A" stroke-width="6" stroke-linecap="round"/><circle cx="106" cy="86" r="23" fill="#5B34E6"/><path d="M106 97V76m-9 8.500 9-9 9 9" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`],
    ["new", "Soạn từng câu", "Mười hai dạng câu, nhìn đúng như trên máy học sinh.", "cam", `<rect x="10" y="12" width="118" height="42" rx="12" fill="#fff"/><path d="M28 28h82M28 40h50" stroke="#E3CDBB" stroke-width="6" stroke-linecap="round"/><rect x="10" y="62" width="55" height="21" rx="8" fill="#2F7BFF"/><rect x="73" y="62" width="55" height="21" rx="8" fill="#1FAE58"/><rect x="10" y="90" width="55" height="21" rx="8" fill="#F9760F"/><rect x="73" y="90" width="55" height="21" rx="8" fill="#8A3DF0"/><path d="m93 72.500 5 5 10-11" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`],
    ["khotr", "Kho của trường", "Bộ câu hỏi đồng nghiệp đã chia sẻ, lấy về dùng ngay.", "lam2", `<rect x="34" y="10" width="72" height="46" rx="10" fill="#8CC3F5"/><rect x="24" y="22" width="92" height="50" rx="10" fill="#fff"/><path d="M38 38h44M38 50h28" stroke="#BBD6EE" stroke-width="6" stroke-linecap="round"/><path d="M12 54a10 10 0 0 1 10-10h24l10 11h62a10 10 0 0 1 10 10v35a10 10 0 0 1-10 10H22a10 10 0 0 1-10-10z" fill="#1F7FE0"/><path d="M58 83h24m-9-9 9 9-9 9" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`]
  ];
  function home(t) {
    tab = t || tab;
    root().innerHTML = `<header class="gv-h"><div class="grow"><h1>${DAU[tab][0]}</h1><p>${DAU[tab][1]}</p></div></header>${tab === "bo" ? `<div class="ba">${BA.map(([id, t, d, c, h]) => `<button id="${id}" class="${c}"><span><b>${t}</b><small>${d}</small></span><svg viewBox="0 0 138 118" aria-hidden="true">${h}</svg></button>`).join("")}</div>` : ""}<div id="ls"><div class="cho-tai" aria-hidden="true"><i></i><i></i><i></i><i></i></div></div>`;
    if (tab === "bo") {
      u.$("#imp").onclick = () => importDlg();
      u.$("#new").onclick = () => ((askKind = true), newSet({ title: "Bộ câu hỏi mới" }, []));
      u.$("#khotr").onclick = () => go("#/kho");
    }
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
      if (d && d.meta) (H.award(null, A.hyd(Object.assign(d, { code: ma })), ma), H.ghi(null, d, ma));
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
      el.innerHTML = `${bar(all)}<div class="ar-fds"><button data-fd="" class="${LF.fd ? "" : "on"}">Tất cả (${all.length})</button><button data-fd="*" class="${LF.fd === "*" ? "on" : ""}">★ Yêu thích</button>${fds().map((f) => `<button data-fd="${esc(f)}" class="${LF.fd === f ? "on" : ""}">${ic("folder")} ${esc(f)} (${all.filter(([, x]) => x.fd === f).length})</button>`).join("")}</div><div class="bos" id="sg"></div>`;
      bindBar(paint);
      u.$$("[data-fd]", el).forEach((b) => (b.onclick = () => ((LF.fd = b.dataset.fd), draw())));
      paint();
    };
    const paint = () => {
      const ls = filt(all.filter(([id]) => v[id])), g = u.$("#sg");
      g.innerHTML = ls.length ? ls.map(([id, x]) => `<article class="bo"><a class="bo-a" href="#/soan/${id}" tabindex="-1" aria-hidden="true"><img src="${cover(x, id)}" alt="" loading="lazy"></a><div class="bo-t"><h2><a href="#/soan/${id}">${esc(x.title)}</a></h2><p>${[`<b>${x.n || 0} câu</b>`, x.mon && esc(x.mon), x.lop && "Lớp " + esc(x.lop), "Sửa " + u.fmtDate(x.at)].filter(Boolean).join("<i></i>")}</p>${x.fd || x.sh ? `<p class="bo-n">${x.fd ? `<span>${ic("folder")} ${esc(x.fd)}</span>` : ""}${x.sh ? `<span>${ic("globe")} Đã chia sẻ</span>` : ""}</p>` : ""}</div><div class="bo-b"><button class="btn" data-giao="${id}">${ic("home")} Giao bài</button><button class="btn primary" data-play="${id}">${ic("play")} Bắt đầu</button><button class="gv-ic ${x.fav ? "on" : ""}" data-fav="${id}" title="Yêu thích" aria-label="Yêu thích" aria-pressed="${!!x.fav}">${ic("star")}</button><button class="gv-ic" data-more="${id}" title="Thêm" aria-label="Việc khác">${ic("more")}</button></div></article>`).join("") : `<p class="muted">Không có bộ nào khớp.</p>`;
      u.$$("[data-play]", g).forEach((b) => (b.onclick = async () => Tao.hop(info(b.dataset.play), await qOf(setP(`q/${b.dataset.play}`)))));
      u.$$("[data-giao]", g).forEach((b) => (b.onclick = async () => (await Tao.prep(info(b.dataset.giao), await qOf(setP(`q/${b.dataset.giao}`)), { kind: "home" })) && go(`#/giao/${b.dataset.giao}`)));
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
    if (!all.length) return void (el.innerHTML = `<div class="card ar-empty"><h2>Kho trường chưa có bộ nào</h2><p>Trong Thư viện của tôi, bấm ⋯ ở một bộ rồi chọn “Chia sẻ vào kho của trường”.</p><a class="btn primary" href="#/">Mở Thư viện</a></div>`);
    el.innerHTML = `${bar(all)}<div class="bos" id="sg"></div>`;
    const paint = () => {
      const g = u.$("#sg"), ls = filt(all);
      g.innerHTML = ls.length ? ls.map(([id, x]) => `<article class="bo"><span class="bo-a"><img src="${cover(x, id)}" alt="" loading="lazy"></span><div class="bo-t"><h2>${esc(x.title)}</h2><p>${[`<b>${x.n || 0} câu</b>`, x.mon && esc(x.mon), x.lop && "Lớp " + esc(x.lop), esc(x.by || ""), u.fmtDate(x.at)].filter(Boolean).join("<i></i>")}</p></div><div class="bo-b"><button class="btn primary" data-see="${id}">${ic("eye")} Xem, sử dụng</button></div></article>`).join("") : `<p class="muted">Không có bộ nào khớp.</p>`;
      u.$$("[data-see]", g).forEach((b) => (b.onclick = async () => {
        const id = b.dataset.see, x = v[id], qs = await qOf(`arena/libq/${id}`).catch((e) => (fail(e), []));
        peek(x.title, qs, `${me.isAdmin && x.uid !== uid ? `<button class="btn ghost" data-k="rm">Gỡ bộ này</button>` : ""}<span class="grow"></span><button class="btn" data-k="sv">${ic("save")} Lưu về thư viện của tôi</button><button class="btn primary" data-k="pl">${ic("play")} Chơi ngay</button>`, (m) => u.$$("[data-k]", m.el).forEach((z) => (z.onclick = async () => {
          m.close();
          if (z.dataset.k === "sv") newSet({ title: x.title, mon: x.mon || "", lop: x.lop || "", th: x.th || null }, qs.map((q) => Object.assign({}, q, { id: u.uid(8) })));
          if (z.dataset.k === "pl") Tao.hop({ id: "", title: x.title }, qs);
          if (z.dataset.k === "rm" && (await u.confirm(`Gỡ **${x.title}** của ${x.by} khỏi kho trường?`, "Gỡ"))) (await S.update("arena", { [`lib/${id}`]: null, [`libq/${id}`]: null }).catch(fail), school());
        })));
      }));
    };
    bindBar(paint);
    paint();
  }
  /* ---------- Phiên và báo cáo ---------- */
  const PF = { t: "", q: "" };
  const PT = [["", "Tất cả"], ["chay", "Đang mở"], ["hen", "Đã hẹn"], ["xong", "Đã kết thúc"]];
  const loaiP = (x) => (x.mode === "thi" ? "Kiểm tra" : x.kind === "home" ? "Bài về nhà" : x.pace === "gv" ? "Giáo viên dẫn" : x.kc && x.gm !== 0 && A.KC[x.kc] ? A.KC[x.kc].ten : "Trực tiếp");
  async function sessions() {
    const v = (await S.get(`arena/idx/${uid}`).catch((e) => (fail(e, "Chưa tải được danh sách."), null))) || {};
    const all = u.entries(v).sort((a, b) => (b[1].at || 0) - (a[1].at || 0));
    const el = u.$("#ls");
    if (!el || tab !== "ph") return;
    if (!all.length) return void (el.innerHTML = `<div class="card ar-empty"><h2>Chưa có phiên nào</h2><p>Mở một bộ câu hỏi trong Thư viện và bấm “Bắt đầu ngay” hoặc “Giao bài”.</p><a class="btn primary" href="#/">Mở Thư viện</a></div>`);
    const nay = S.now(), tt = (x) => (x.st === "end" || (x.end && nay > x.end) ? "xong" : x.start && x.start > nay ? "hen" : "chay");
    el.innerHTML = `<div class="phi-t"><div class="tabs" role="tablist"></div><input type="text" id="pq" placeholder="Tìm theo tên, lớp, mã phòng" value="${esc(PF.q)}" aria-label="Tìm phiên">${all.some(([, x]) => x.at < nay - 90 * 864e5) ? `<button class="btn" id="pdon">${ic("trash")} Dọn phiên cũ</button>` : ""}</div><div class="phs"></div>`;
    const lui = (k) => (k === "chay" ? "on" : k === "hen" ? "hen" : "");
    const draw = () => {
      const dem = { "": all.filter(([c]) => v[c]).length };
      all.forEach(([c, x]) => v[c] && (dem[tt(x)] = (dem[tt(x)] || 0) + 1));
      u.$(".phi-t .tabs", el).innerHTML = PT.map(([k, t]) => `<button role="tab" data-pt="${k}" class="${PF.t === k ? "on" : ""}">${t}${dem[k] ? ` <small>${dem[k]}</small>` : ""}</button>`).join("");
      u.$$("[data-pt]", el).forEach((b) => (b.onclick = () => ((PF.t = b.dataset.pt), draw())));
      const ls = all.filter(([c, x]) => v[c] && (!PF.t || tt(x) === PF.t) && (!PF.q || u.fold(`${x.title} ${x.cls || ""} ${c}`).includes(u.fold(PF.q)))).slice(0, 200), g = u.$(".phs", el);
      g.innerHTML = ls.length ? ls.map(([c, x]) => { const k = tt(x), di = k === "xong" ? `#/baocao/${c}` : `#/phien/${c}`; return `<article class="phi"><a class="phi-a" href="${di}" tabindex="-1" aria-hidden="true"><img src="${cover(x, x.setId || c)}" alt="" loading="lazy"></a><div class="phi-n"><h2><a href="${di}">${esc(x.title)}</a></h2><p><span class="bc-s ${lui(k)}">${PT.find((z) => z[0] === k)[1]}</span>${loaiP(x)}<i></i>${x.n} câu${x.cls ? `<i></i>Lớp ${esc(x.cls)}` : ""}</p></div>
        <div class="phi-d"><b>${u.fmtDateTime(x.at)}</b><small>${k === "hen" ? "Mở " + u.fmtDateTime(x.start) : x.end ? "Hạn " + u.fmtDateTime(x.end) : `Mã <span class="ar-num">${c.slice(0, 3)} ${c.slice(3)}</span>`}</small></div>
        <div class="phi-s"><b class="ar-num">${x.hs == null ? "–" : x.hs}</b><small>học sinh</small></div><div class="phi-x">${x.ac == null ? `<b>–</b>` : `<b class="ar-num">${x.ac}%</b><i><u class="${x.ac >= 70 ? "tot" : x.ac >= 40 ? "vua" : "kem"}" style="transform:scaleX(${x.ac / 100})"></u></i>`}<small>trả lời đúng</small></div>
        <div class="phi-b">${k === "xong" ? `<a class="btn primary" href="#/baocao/${c}">${ic("chart")} Báo cáo</a>` : `<a class="btn primary" href="#/phien/${c}">${ic("play")} ${x.kind === "home" ? "Theo dõi" : "Điều khiển"}</a>`}${x.setId ? `<button class="btn" data-gn="${x.setId}">${ic("home")} Giao về nhà</button>` : ""}<button class="gv-ic" data-pm="${c}" aria-label="Thêm lựa chọn cho phiên">⋯</button></div></article>`; }).join("") : `<div class="card ar-empty"><h2>Không có phiên nào ở mục này</h2></div>`;
      u.$$("[data-gn]", g).forEach((b) => (b.onclick = () => go(`#/giao/${b.dataset.gn}`)));
      u.$$("[data-pm]", g).forEach((b) => (b.onclick = () => them(b.dataset.pm)));
    };
    const them = (c) => {
      const x = v[c], k = tt(x);
      const m = u.modal(`<h2>${esc(x.title)}</h2><p class="muted">Mã phòng ${c}</p><div class="col" style="gap:8px">${x.setId ? `<button class="btn" data-x="bo">${ic("eye")} Xem bộ câu hỏi</button>` : ""}<button class="btn" data-x="ten">${ic("edit")} Đổi tên phiên</button><button class="btn" data-x="xl">${ic("table")} Tải Excel kết quả</button>${x.kind !== "home" ? `<button class="btn" data-x="mc">${ic("panel")} ${k === "xong" ? "Mở lại màn tổng kết" : "Mở màn chiếu"}</button>` : ""}${k === "xong" ? `<button class="btn" data-x="dk">${ic("gear")} Trang điều khiển</button>` : `<button class="btn" data-x="bc">${ic("chart")} Báo cáo tạm thời</button>`}<button class="btn ghost" data-x="rm">${ic("trash")} Xoá phiên</button></div>`);
      u.$$("[data-x]", m.el).forEach((b) => (b.onclick = async () => {
        const w = b.dataset.x;
        m.close();
        if (w === "bo") go(`#/soan/${x.setId}`);
        if (w === "xl") go(`#/baocao/${c}/excel`);
        if (w === "bc") go(`#/baocao/${c}`);
        if (w === "dk") go(`#/phien/${c}`);
        if (w === "mc") window.open(`arenachieu.html${A.qs(c)}`, "_blank");
        if (w === "ten") {
          const f = u.modal(`<h2>Đổi tên phiên</h2><form class="col" style="gap:12px"><input type="text" maxlength="120" value="${esc(x.title)}" aria-label="Tên phiên"><button class="btn primary">Lưu</button></form>`), i = u.$("input", f.el);
          i.focus();
          u.$("form", f.el).onsubmit = async (e) => {
            e.preventDefault();
            const t = i.value.trim();
            if (!t) return;
            f.close();
            await S.update("arena", { [`idx/${uid}/${c}/title`]: t, [`s/${c}/meta/title`]: t }).then(() => ((x.title = t), draw())).catch(fail);
          };
        }
        if (w === "rm" && (await u.confirm(`Xoá phiên **${x.title}** cùng toàn bộ bài làm và báo cáo? Không khôi phục được.`, "Xoá phiên"))) {
          try {
            await S.remove(A.p(c));
            await S.remove(`arena/idx/${uid}/${c}`);
            delete v[c];
          } catch (e) {
            fail(e);
          }
          draw();
        }
      }));
    };
    // Dọn phiên cũ: giữ cho kho dữ liệu miễn phí (1 GB) không đầy sau nhiều năm
    if (u.$("#pdon", el)) u.$("#pdon", el).onclick = () => {
      const cu = (th) => all.filter(([c, x]) => v[c] && tt(x) === "xong" && x.at < nay - th * 30 * 864e5);
      const m = u.modal(`<h2>Dọn phiên cũ</h2><p>Đang lưu ${all.filter(([c]) => v[c]).length} phiên. Xoá phiên là xoá cả bài làm và báo cáo của phiên đó; bộ câu hỏi trong Thư viện vẫn còn.</p><div class="col" style="gap:8px">${[3, 6, 12].map((t) => `<button class="btn" data-th="${t}" ${cu(t).length ? "" : "disabled"}>Phiên đã xong hơn ${t} tháng trước <b>(${cu(t).length})</b></button>`).join("")}</div>`);
      u.$$("[data-th]", m.el).forEach((b) => (b.onclick = async () => {
        const l = cu(Number(b.dataset.th));
        m.close();
        if (!(await u.confirm(`Xoá **${l.length} phiên** đã xong hơn ${b.dataset.th} tháng trước? Không khôi phục được. Phiên nào cần giữ kết quả, thầy cô tải Excel trước.`, `Xoá ${l.length} phiên`))) return;
        let n = 0;
        for (const [c] of l) {
          try {
            await S.remove(A.p(c));
            await S.remove(`arena/idx/${uid}/${c}`);
            delete v[c];
            n++;
          } catch (e) {
            fail(e);
            break;
          }
        }
        u.toast(`Đã xoá ${n} phiên cũ.`, "ok");
        draw();
      }));
    };
    u.$("#pq", el).oninput = u.debounce((e) => ((PF.q = e.target.value.trim()), draw()), 200);
    draw();
    // Phiên tạo từ bản cũ chưa ghi trạng thái: hỏi lại một lần rồi ghi nhớ
    const cu = all.filter(([, x]) => x.kind !== "home" && !x.st && x.at < nay - 36e5).slice(0, 25);
    if (!cu.length) return;
    const o = {};
    await Promise.all(cu.map(async ([c, x]) => {
      const t = await S.get(A.p(c, "meta/status")).catch(() => 0);
      if (t === "end" || t === null || (t && x.at < nay - 864e5)) (x.st = "end"), (o[`${c}/st`] = "end");
    }));
    if (Object.keys(o).length) S.update(`arena/idx/${uid}`, o).catch(() => {});
    if (tab === "ph" && u.$(".phs")) draw();
  }

  /* ---------- Cách vào phòng: địa chỉ ngắn, tờ dán lớp có mã QR cố định, lời nhắn cho lớp ---------- */
  function vao() {
    const dc = A.diaChi(), lk = A.linkVao(), qr = u.qr(lk, 8), loi = `Để vào 360° Arena, các em mở ${dc} rồi nhập mã 6 chữ số trên màn chiếu. Mở được rồi thì bấm “Thêm biểu tượng 360° Arena vào máy” để lần sau vào nhanh.`;
    root().innerHTML = `<header class="gv-h no-print"><div class="grow"><h1>Cách vào phòng</h1><p>Học sinh tự tới trang nhập mã, không cần thầy cô gửi link.</p></div></header>
      <div class="vp no-print"><section class="vp-o"><h2>Gõ địa chỉ</h2><p class="vp-d">${esc(dc)}</p><p>Mở trình duyệt, gõ địa chỉ này rồi nhập mã phòng. Ở trang chủ Lesson 360° cũng có ô nhập mã.</p><button class="btn" data-v="dc">${ic("copy")} Sao chép</button></section>
        <section class="vp-o"><h2>Quét mã dán ở lớp</h2><div class="vp-q">${qr}</div><p>Mã này dùng mãi, không đổi theo phiên. In một lần, dán ở bảng hoặc trên bàn.</p><div class="row"><button class="btn primary" data-v="to">${ic("print")} In tờ A4</button><button class="btn" data-v="nhan">${ic("print")} In 8 nhãn nhỏ</button></div></section>
        <section class="vp-o"><h2>Bấm biểu tượng trên máy</h2><img src="assets/img/arena-192.png" alt="" width="96" height="96"><p>Ở trang nhập mã, học sinh bấm “Thêm biểu tượng 360° Arena vào máy”. Lần sau bấm biểu tượng là tới thẳng ô nhập mã.</p><button class="btn" data-v="loi">${ic("copy")} Sao chép lời nhắn cho lớp</button></section></div>
      <div class="vp-in"><article class="vp-a"><img class="vp-l" src="assets/arena/lg-arena.webp" alt="360 Arena"><h2>Vào phòng chơi, ôn tập</h2><div class="vp-m">${qr}</div><p class="vp-u">hoặc gõ <b>${esc(dc)}</b></p><ol><li><b>1</b>Quét mã hoặc gõ địa chỉ</li><li><b>2</b>Nhập mã 6 chữ số trên màn chiếu</li><li><b>3</b>Ghi họ tên rồi vào phòng</li></ol><img class="vp-n" src="assets/arena/nhom.webp" alt=""></article>
        <div class="vp-s">${Array(8).fill(`<div><span>${qr}</span><p><b>360° Arena</b>Quét mã, nhập mã phòng trên màn chiếu<em>${esc(dc)}</em></p></div>`).join("")}</div></div>`;
    const chep = (t, m) => u.copy(t).then(() => u.toast(m, "ok"));
    u.$$("[data-v]").forEach((b) => (b.onclick = () => {
      const k = b.dataset.v;
      if (k === "dc") return chep(lk, "Đã sao chép địa chỉ.");
      if (k === "loi") return chep(loi, "Đã sao chép lời nhắn, dán vào nhóm lớp.");
      u.$(".vp-in").dataset.in = k;
      window.print();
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
        for (const q of qs) if (/^data:/.test(q.img) && q.img.length > 90000) q.img = await A.shrink(q.img).catch(() => q.img);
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
    const ws = X.utils.aoa_to_sheet([["Câu hỏi", "Dạng", "Phương án 1", "Phương án 2", "Phương án 3", "Phương án 4", "Phương án 5", "Đáp án", "Thời gian (giây)", "Mức độ", "Giải thích"], ["Thủ đô của Việt Nam là", "1 đáp án", "Huế", "Hà Nội", "Đà Nẵng", "Cần Thơ", "", "B", 20, "Biết", "Hà Nội là thủ đô."], ["Những nước nào giáp Việt Nam?", "Nhiều đáp án", "Lào", "Thái Lan", "Cam-pu-chia", "Mi-an-ma", "", "A, C", 30, "Hiểu", ""], ["Xét các nhận định sau:", "Đúng/Sai", "Nhận định a", "Nhận định b", "Nhận định c", "Nhận định d", "", "Đ, S, S, Đ", 90, "Vận dụng", ""], ["Nêu ý nghĩa của sự kiện.", "Tự luận", "", "", "", "", "", "Hướng dẫn chấm ghi ở đây", 300, "Vận dụng", ""], ["Em thích học theo cách nào nhất?", "Khảo sát", "Đóng vai nhân vật", "Làm việc nhóm", "Xem phim tư liệu", "Làm sản phẩm", "", "", 30, "", ""], ["Một từ em nghĩ đến khi nhắc tới Ai Cập cổ đại", "Đám mây từ", "", "", "", "", "", "", 40, "", ""]]);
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
      th: E.info.th || "",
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
    const thong = E.into ? "" : `<input type="text" id="mon" value="${esc(E.info.mon || "")}" list="monL" placeholder="Môn" aria-label="Môn"><datalist id="monL">${L360.Curr.subjects.map((x) => `<option value="${esc(x.name)}">`).join("")}</datalist><select id="lop" aria-label="Khối"><option value="">Khối</option>${[6, 7, 8, 9, 10, 11, 12].map((g) => `<option value="${g}" ${String(E.info.lop) === String(g) ? "selected" : ""}>Khối ${g}</option>`).join("")}</select>`;
    root().innerHTML = `<div class="ar-edh"><section class="bh" style="--nen:url(${cover(E.info, E.id || "x").replace("-nho", "").replace("assets/", "../")})"><a class="bh-v" href="#/" id="bk">‹ ${E.review ? "Bỏ, quay lại" : "Thư viện"}</a><input class="ar-title" id="ti" value="${esc(E.info.title)}" aria-label="Tên bộ câu hỏi" placeholder="Tên bộ câu hỏi" ${E.into ? "disabled" : ""}><div class="bh-d">${thong}${E.review ? "" : `<span class="small" id="svd">Đã lưu</span>`}</div><div class="bh-n">${E.review ? `<button class="nut" id="sv">${E.into ? "Thêm vào bộ câu hỏi" : "Lưu bộ câu hỏi"}</button>` : `<button class="btn" id="xt">${ic("eye")} Xem trước</button><button class="btn" id="gb">${ic("home")} Giao bài</button><button class="nut" id="pl">Bắt đầu ngay</button>`}</div></section></div>
      ${E.review ? `<div class="ar-steps"><span class="on">1. Nhập tệp</span><span class="on">2. Rà soát</span><span>3. Tổ chức chơi</span></div>` : ""}
      <div class="ar-ed"><div class="ar-main"><div class="card ar-stat" id="st"></div>
      <div class="ar-filter"><input type="text" id="find" placeholder="Tìm trong câu hỏi…" value="${esc(E.f.find || "")}" aria-label="Tìm câu hỏi">${tags.length > 1 ? `<select id="ftag" aria-label="Lọc theo phần, bài"><option value="">Tất cả phần, bài</option>${tags.map((t) => `<option ${E.f.tag === t ? "selected" : ""}>${esc(t)}</option>`).join("")}</select>` : ""}</div>
      <div id="qs"></div></div>
      <aside class="ar-side"><section class="card"><button class="btn primary block lg" id="add">+ Thêm câu hỏi</button>${E.review ? "" : `<button class="btn block" id="s1">${ic("upload")} Nhập từ tệp</button><button class="btn block" id="s2">${ic("copy")} Lấy từ bộ khác</button>`}</section>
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
    if (u.$("#xt")) u.$("#xt").onclick = () => (E.qs.length ? L360.ArenaEdit.xem(E.qs, { title: E.info.title, th: E.info.th }) : u.toast("Bộ này chưa có câu nào."));
    if (u.$("#gb")) u.$("#gb").onclick = async () => (await saveNow(), (await Tao.prep(Object.assign({ id: E.id }, E.info), E.qs, { kind: "home" })) && go(`#/giao/${E.id}`));
    if (u.$("#pl")) u.$("#pl").onclick = async () => (await saveNow(), Tao.hop(Object.assign({ id: E.id }, E.info), E.qs));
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
    el.innerHTML = `<button data-ft="" class="${!E.f.type && !E.f.warn ? "on" : ""}"><b>${E.qs.length}</b> câu</button>${Object.keys(A.TYPES).filter((t) => c[t]).map((t) => `<button data-ft="${t}" class="${E.f.type === t ? "on" : ""}"><b>${c[t]}</b> ${A.TYPES[t]}</button>`).join("")}<button data-fw class="${w ? "warn" : "ok"} ${E.f.warn ? "on" : ""}">${w ? `<b>${w}</b> câu cần xem lại` : "✓ Không có cảnh báo"}</button><label class="da-g">Hiện đáp án <button type="button" class="gat" role="switch" aria-checked="${!anDa}" id="hda" aria-label="Hiện đáp án"><i></i></button></label>`;
    u.$("#hda", el).onclick = () => ((anDa = !anDa), u.$("#hda", el).setAttribute("aria-checked", !anDa), u.$("#qs").classList.toggle("giau", anDa));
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
  let lim = 40, anDa = false;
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
    const top = `<header><span class="ar-grip" draggable="true" title="Kéo để đổi thứ tự">⠿</span><b class="so">Câu ${no}</b><span class="loai">${q.fix ? "Đúng/Sai" : q.type === "mcq" ? "Trắc nghiệm" : q.type === "multi" ? "Nhiều đáp án" : q.type === "chotrong" ? "Kéo từ" : A.TYPES[q.type]}</span><select data-f="time" aria-label="Thời gian">${Ed.timeOpts(q.time)}</select><select data-f="pt" aria-label="Điểm">${Ed.ptOpts(q.pt)}</select><select data-f="lv" aria-label="Mức độ">${Ed.lvOpts(q.lv)}</select><span class="grow"></span><span class="nowrap"><button class="btn sm primary" data-a="edit">${ic("edit")} Sửa</button><button class="btn sm ghost" data-a="dup" title="Nhân bản" aria-label="Nhân bản">${ic("copy")}</button><button class="btn sm ghost" data-a="rm" title="Xoá câu" aria-label="Xoá câu">${ic("trash")}</button></span></header>${w.length ? `<p class="ar-w">${w.map((x) => `<span class="pill warn">${esc(wText(q, x))}</span>`).join("")}${A.problem(q) ? "" : `<button class="btn sm" data-a="ok">Đã xem, đúng rồi</button>`}</p>` : ""}`;
    return `<article class="card ar-qc ${w.length ? "w" : ""}" data-q="${q.id}"><button class="ar-ins" data-a="ins" title="Chèn câu vào đây" aria-label="Chèn câu trước câu ${no}">+</button>${top}${E.review && q.src ? `<div class="ar-two"><div class="ar-src"><p class="ar-cap">Trong tệp gốc</p>${srcHtml(q)}</div><div>${view(q)}</div></div>` : view(q)}</article>`;
  }
  // Bản xem gọn: bấm thẳng vào phương án để đổi đáp án
  function view(q) {
    const ks = String(q.key).split(",");
    return `${A.plain(q.mat) ? `<details class="ar-mat"><summary>Tư liệu</summary><div>${A.clean(q.mat)}</div></details>` : ""}${q.img ? `<img class="ar-img sm" src="${esc(q.img)}" alt="">` : ""}<div class="ar-vq">${(q.type === "chotrong" ? A.clean(q.q).replace(A.LO, '<span class="ok">$1</span>') : A.clean(q.q)) || "<i>Chưa có nội dung</i>"}</div>${
      q.type === "tf"
        ? `<div class="ar-vt">${q.opts.map((o, i) => `<div><span>${"abcdefgh"[i]}) ${A.clean(o)}</span><span class="seg"><button data-tk="${i}" data-x="1" class="${q.key[i] === "1" ? "on y" : ""}">Đúng</button><button data-tk="${i}" data-x="0" class="${q.key[i] === "0" ? "on n" : ""}">Sai</button></span></div>`).join("")}</div>`
        : q.type === "dien"
          ? `<div class="ar-vk"><b>Đáp án</b> ${q.opts.map((o) => `<span class="ok">${A.clean(o)}</span>`).join(" hoặc ")}</div>`
        : q.type === "ghep"
          ? `<div class="ar-vk col">${q.opts.map((o, i) => `<div><span>${A.clean(o)}</span> ↔ <span class="ok">${A.clean(q.rs[i])}</span></div>`).join("")}</div>`
        : q.type === "sapxep"
          ? `<ol class="ar-vk col">${q.opts.map((o) => `<li>${A.clean(o)}</li>`).join("")}</ol>`
        : q.type === "phanloai"
          ? `<div class="ar-vk col">${q.rs.map((g, j) => `<div><b>${A.clean(g) || "(chưa đặt tên)"}</b> ${q.opts.map((o, i) => (String(q.key).split(",")[i] === String(j) ? `<span class="ok">${A.clean(o)}</span>` : "")).join(" ")}</div>`).join("")}</div>`
        : q.type === "chotrong"
          ? q.opts.length ? `<div class="ar-vk"><b>Từ gây nhiễu</b> ${q.opts.map((o) => `<span>${A.clean(o)}</span>`).join(" ")}</div>` : ""
        : q.type === "maytu"
          ? `<p class="small muted">Học sinh gõ tối đa ba từ hoặc cụm từ. Không tính điểm.</p>`
        : q.type === "khaosat"
          ? `<div class="ar-vk">${q.opts.map((o, i) => `<span><b>${u.letter(i)}</b> ${A.clean(o)}</span>`).join(" ")}</div>`
        : q.type === "essay"
          ? q.guide ? `<details class="ar-mat"><summary>Hướng dẫn chấm</summary><div>${A.clean(q.guide)}</div></details>` : ""
          : `<div class="ar-vo">${q.opts.map((o, i) => `<button data-mk="${i}" class="${ks.includes(String(i)) ? "on" : ""}" title="Bấm để chọn làm đáp án đúng"><b>${u.letter(i)}</b> ${A.clean(o)}</button>`).join("")}</div>`
    }${A.plain(q.exp) ? `<p class="small muted">Giải thích: ${A.clean(q.exp)}</p>` : ""}`;
  }
  // Câu khảo sát: số em chọn từng phương án; đám mây từ: các từ cả lớp đã gõ
  const yKien = (c) => (c.q.type === "maytu" ? A.may(c.goc) : `<div class="ct-bars">${c.q.opts.map((o, k) => `<div><span>${u.letter(k)}. ${A.clean(o)}</span><i style="--p:${u.pct(c.cnt[k], c.tl)}%"></i><b>${c.cnt[k]}</b></div>`).join("")}</div>`);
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
    const kc = A.kc(m) && m.kind === "live" ? A.KC[A.kc(m)].ten : A.MODES[m.mode].ten, chay = m.kind === "live" && !A.isOver(m);
    root().innerHTML = `<header class="bh bc dk" style="--nen:url(../arena/${(m.cfg || {}).th || "vutru"}.webp)"><a class="bh-v" href="#/lichsu">‹ Phiên và báo cáo</a><h1>${esc(m.title)}</h1><p><span class="bc-s ${A.isOver(m) ? "" : "on"}">${A.isOver(m) ? "Đã kết thúc" : "Đang diễn ra"}</span>${kc} · ${m.kind === "home" ? "giao về nhà" : m.pace === "gv" ? "giáo viên dẫn nhịp" : "học sinh tự nhịp"} · ${m.n} câu${m.cls ? " · lớp " + esc(m.cls) : ""}${m.end ? " · hạn " + u.fmtDateTime(m.end) : ""}</p><div class="bh-n">${(m.cfg || {}).paper ? `<a class="btn" target="_blank" href="#/the${m.classId ? "/" + m.classId.split("/")[1] : ""}">${ic("print")} In thẻ</a>` : ""}<a class="btn" href="#/baocao/${ma}">${ic("chart")} Báo cáo</a><a class="${chay ? "nut" : "btn"}" target="_blank" href="arenachieu.html${A.qs(ma)}">${ic("play")} Mở màn chiếu</a></div></header>
      <div class="ct">${(m.cfg || {}).paper ? L360.Quet.box(ma) : `<section class="card ct-code"><div><p class="ar-cap">Mã phòng</p><p class="ar-num ct-num">${ma.slice(0, 3)} ${ma.slice(3)}</p><p class="small ellipsis">${esc(link)}</p><div class="row"><button class="btn sm" id="cpl">Sao chép link</button><button class="btn sm" id="cpm">Sao chép mã</button></div></div><div class="ct-qr">${u.qr(link, 4)}</div></section>`}<section class="card ct-ctl" id="ctl"></section></div>
      <div class="ct2"><section class="card"><div class="row"><h2 class="grow" id="hsT">Học sinh</h2><span id="hsN" class="small muted"></span></div><div id="doi" class="ct-doi"></div><div id="hs" class="ct-hs"></div></section><aside><section class="card ct-log" ${(m.cfg || {}).guard ? "" : "hidden"}><h2>Nhật kí vi phạm</h2><div id="log" role="log"></div></section><section class="card"><h2>Từng câu</h2><div id="tq"></div></section></aside></div>`;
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
    if (k === "trum") { const b = A.boss(rows, m); return `<p class="ct-kc">${A.TRUM[(m.cfg || {}).th] || "Trùm"}: ${b.dead ? "<b>đã bị hạ</b>" : `còn <b>${Math.max(1, Math.round(b.left * 100))}%</b> máu`}</p>`; }
    if (k === "dinh") { const c = A.climb(rows, m); return `<p class="ct-kc">Cả lớp nắm vững <b>${Math.round(c.cls * 100)}%</b>, mục tiêu ${Math.round(c.goal * 100)}% · ${c.top}/${rows.length} em đã vượt mốc</p>`; }
    if (k === "tranh") { const p = A.puzzle(rows, m, D.code); return `<p class="ct-kc">Đã lật <b>${p.k}/${p.N}</b> mảnh${st.tr ? ", đã mở cả bức tranh" : ""}${(u.get(D, "gr/_tranh") || {}).kw ? ` · đáp án: ${esc(D.gr._tranh.kw)}` : ""}</p>`; }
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
      h = `<div class="row"><b class="grow">Câu ${i + 1}/${m.n}</b><span id="gvt" class="ar-num"></span><span class="pill ${c.tl >= rows.length ? "ok" : ""}">${c.tl}/${rows.length} đã trả lời</span></div><div class="ct-q">${A.clean(cur.q)}</div>${cur.type === "essay" ? "" : c.ks ? yKien(c) : !A.choice(cur.type) && cur.type !== "tf" ? `${op === 2 ? `<p>Đáp án: <b>${esc(A.vText(cur, c.key))}</b></p>` : ""}${txBars(c)}` : cur.type === "tf" ? `<div class="ct-bars">${cur.opts.map((o, k) => `<div class="${op === 2 ? "ok" : ""}"><span>${"abcdefgh"[k]}) ${op === 2 ? (c.key[k] === "1" ? "Đúng" : "Sai") : ""}</span><i style="--p:${u.pct(c.cnt[k], c.n)}%"></i><b>${c.cnt[k]} chọn Đúng</b></div>`).join("")}</div>` : `<div class="ct-bars">${cur.opts.map((o, k) => `<div class="${op === 2 && c.key.split(",").includes(String(k)) ? "ok" : ""}"><span>${u.letter(k)}. ${A.clean(o)}</span><i style="--p:${u.pct(c.cnt[k], c.n)}%"></i><b>${c.cnt[k]}</b></div>`).join("")}</div>`}
        <div class="row"><button class="btn primary lg" id="buoc">${H.nextStep().ten}</button>${op === 2 ? (H.nextStep().k === "scene" ? `<button class="btn" id="nx">${i + 1 < m.n ? "Bỏ qua, sang câu tiếp" : "Trao giải luôn"}</button>` : "") : A.limitOf(cur, cf) ? `<button class="btn" id="m15">+15 giây</button>` : ""}</div>`;
    } else {
      const dn = rows.filter((r) => r.fin).length;
      h = `<p class="ct-wait"><b>${dn}/${rows.length}</b> học sinh đã nộp bài</p>${rows.length && dn === rows.length && m.kind === "live" ? `<p class="ar-note">Cả lớp đã làm xong. Thầy cô bấm kết thúc để trao giải.</p>` : ""}${m.kind === "home" ? `<p class="small muted">Học sinh tự làm đến hạn nộp. Trang này không cần mở.</p>` : ""}`;
    }
    if (m.kind === "live" && m.mode === "toc" && m.status !== "wait") h += tinh(m, rows, st);
    if (m.kind === "live" && m.mode === "toc" && rows.length) h += `<div class="row ct-more"><button class="btn" id="goi">${ic("nham")} Gọi một bạn</button>${!end && m.pace === "gv" && !cf.paper ? `<button class="btn ${st.auto ? "on" : ""}" id="tuc" aria-pressed="${!!st.auto}">${ic("tua")} Tự chạy: ${st.auto ? "đang bật" : "tắt"}</button>` : ""}${A.kc(m) === "tranh" && !st.tr && m.status !== "wait" ? `<button class="btn" id="mot">${ic("image")} Mở cả bức tranh</button>` : ""}</div>`;
    if (!end && m.status !== "wait") h += `<div class="row ct-more">${m.kind === "live" ? `<button class="btn" id="pz">${m.status === "pause" ? `${ic("play")} Tiếp tục` : `${ic("dung")} Tạm dừng`}</button>` : ""}${m.mode === "thi" && cf.total ? `<button class="btn" id="m5">+5 phút cho cả lớp</button>` : ""}<button class="btn" id="end">Kết thúc phiên</button></div>`;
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
    u.$("#tq").innerHTML = `<div class="tq">${A.byQuestion(D, rows).map((c) => `<div title="Câu ${c.i + 1}: ${c.tl} em trả lời"><span>${c.i + 1}</span><i style="--p:${c.n ? u.pct(c.sum, c.n) : 0}%"></i><b>${c.n ? u.pct(c.sum, c.n) + "%" : "–"}</b></div>`).join("")}</div>`;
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
  let rtab = "tq";
  async function report(ma, viec) {
    root().innerHTML = `<p class="muted">Đang tổng hợp…</p>`;
    D = await S.get(A.p(ma)).catch((e) => (fail(e, "Chưa tải được báo cáo."), null));
    if (!D || !D.meta) return missing();
    D.code = ma;
    A.hyd(D);
    const m = D.meta, nTm = Number((m.cfg || {}).team) || 0;
    H.award(null, D, ma);
    H.ghi(null, D, ma);
    const va = A.va(m);
    const full = m.classId ? await L360.Lop.get(...m.classId.split("/")).catch(() => null) : null;
    const fn = (r) => (full && r.p.sid ? full.hs[Number(r.p.sid.slice(1)) - 1] || r.name : r.name);
    const draw = () => {
      const rows = A.board(D), qs = A.byQuestion(D, rows), es = qs.filter((c) => c.q.type === "essay"), wait = rows.reduce((s, r) => s + r.wait, 0);
      const abs = m.ls ? u.entries(m.ls).filter(([k]) => !rows.some((r) => r.p.sid === k)).map(([k, n]) => (full ? full.hs[Number(k.slice(1)) - 1] || n : n)) : [];
      const avg = rows.length ? rows.reduce((s, r) => s + r.d10, 0) / rows.length : 0;
      const T = { tq: "Tổng quan", hs: "Học sinh", cau: "Câu hỏi", ...(es.length ? { cham: `Chấm tự luận${wait ? ` (${wait})` : ""}` } : {}), vi: "Vi phạm" };
      if (!T[rtab]) rtab = "tq";
      const o = (x) => (x.v == null ? "" : x.r === 1 ? "d" : x.r > 0 ? "m" : x.r === 0 ? "s" : "c"), kyh = { d: "✓", m: "~", s: "✕", c: "…" };
      const mau = (p) => (p == null ? "" : p >= 70 ? "tot" : p >= 40 ? "vua" : "kem"), xep = rows.slice().sort((a, b) => b.d10 - a.d10 || b.ok - a.ok || a.ms - b.ms);
      const tb = {
        // Ma trận học sinh × câu: nhìn cột biết câu khó, nhìn hàng biết em nào cần giúp
        tq: () => `<div class="card mt-w"><table class="mt"><thead><tr><th class="mt-t">Học sinh</th><th>Điểm</th>${qs.map((c) => { const p = c.n ? u.pct(c.sum, c.n) : null; return `<th class="mt-c ${mau(p)}" title="Câu ${c.i + 1}: ${esc(A.plain(c.q.q).slice(0, 140))}"><b>${c.i + 1}</b><small>${p == null ? "–" : p + "%"}</small></th>`; }).join("")}</tr></thead><tbody>${xep.map((r) => `<tr data-row="${r.uid}"><td class="mt-t">${A.av(r.p.av, 34)}<b class="ellipsis">${esc(fn(r))}</b></td><td><b>${n1(r.d10)}</b></td>${r.items.map((x) => `<td><i class="mo ${o(x)}">${kyh[o(x)] || ""}</i></td>`).join("")}</tr>`).join("")}</tbody></table></div><p class="mt-g no-print"><span><i class="mo d">✓</i> đúng</span><span><i class="mo m">~</i> đúng một phần</span><span><i class="mo s">✕</i> sai</span><span><i class="mo"></i> chưa làm</span>${abs.length ? `<span>Chưa tham gia (${abs.length}): <b>${esc(abs.join(", "))}</b></span>` : ""}</p>`,
        hs: () => `<div class="card ar-tbw"><table class="ar-tb"><thead><tr><th>#</th><th>Học sinh</th><th class="no-print">Từng câu</th>${nTm ? "<th>Đội</th>" : ""}${va ? "<th>Lần đầu /10</th><th>Sau khi sửa /10</th><th>Sửa đúng</th>" : "<th>Điểm /10</th>"}${m.mode === "toc" ? "<th>Điểm trò chơi</th>" : ""}<th>Đúng</th><th>Sai, một phần</th><th>Đã làm</th><th>Thời gian</th>${m.kind === "home" ? "<th>Số lượt</th>" : ""}<th>Vi phạm</th><th>Nộp bài</th></tr></thead><tbody>${rows.map((r, i) => `<tr data-row="${r.uid}"><td>${i + 1}</td><td class="hs-t">${A.av(r.p.av, 36)}<b>${esc(fn(r))}</b>${A.star(r.again)}</td><td class="no-print"><div class="dsb">${r.items.map((x) => `<i class="${o(x)}"></i>`).join("")}</div></td>${nTm ? `<td>${A.team(r.ctl.tm)}</td>` : ""}${va ? `<td>${n1(r.first.d10)}</td>` : ""}<td><b>${n1(r.d10)}</b>${r.wait ? ` <span class="pill warn">chờ chấm</span>` : ""}</td>${va ? `<td>${r.fix || "–"}</td>` : ""}${m.mode === "toc" ? `<td>${r.game.toLocaleString("vi-VN")}</td>` : ""}<td>${r.ok}</td><td>${r.wrong}</td><td>${r.done}/${m.n}</td><td>${dur(r.ms)}</td>${m.kind === "home" ? `<td>${r.runs.length}</td>` : ""}<td>${r.viol.length || "–"}</td><td>${r.fin ? u.fmtDateTime(r.fin) + (m.end && r.fin > m.end ? ` <span class="pill warn">muộn</span>` : "") : "Chưa nộp"}</td></tr>`).join("")}</tbody></table></div><p class="small muted no-print">Bấm vào một học sinh để xem từng câu.${abs.length ? ` <b>Chưa tham gia (${abs.length}):</b> ${esc(abs.join(", "))}.` : ""}</p>`,
        cau: () => qs.map((c) => {
          const d = A.distractor(c);
          return `<article class="card ar-rq"><header><b>Câu ${c.i + 1}</b><span class="pill">${A.TYPES[c.q.type]}</span><span class="grow"></span><span class="ar-rate ${c.n && c.sum / c.n < 0.5 ? "lo" : ""}">${c.ks ? `${c.tl} em trả lời` : c.n ? u.pct(c.sum, c.n) + (va ? `% đúng lần đầu, ${u.pct(c.sum2, c.n)}% sau khi sửa` : "% đúng") : "chưa có bài"}</span><span class="small muted">${c.n ? "trung bình " + dur(c.ms / c.n) : ""}</span></header><div class="ar-vq">${A.dien(A.clean(c.q.q))}</div>${c.q.type === "essay" ? "" : c.ks ? yKien(c) : !A.choice(c.q.type) && c.q.type !== "tf" ? `<p>Đáp án: <b>${esc(A.vText(c.q, c.key))}</b></p>${txBars(c)}` : `<div class="ct-bars">${c.q.opts.map((o, k) => {
            const ok = c.q.type === "tf" ? c.key[k] === "1" : c.key.split(",").includes(String(k));
            return `<div class="${ok ? "ok" : k === d ? "bad" : ""}"><span>${c.q.type === "tf" ? "abcdefgh"[k] + ")" : u.letter(k) + "."} ${A.clean(o)}${c.q.type === "tf" ? ` <em>(${ok ? "Đúng" : "Sai"})</em>` : ""}</span><i style="--p:${u.pct(c.cnt[k], c.n)}%"></i><b>${c.cnt[k]}${c.q.type === "tf" ? " chọn Đúng" : ""}</b></div>`;
          }).join("")}</div>${d >= 0 ? `<p class="small muted">Phương án nhiễu bị chọn nhiều nhất: <b>${u.letter(d)}</b> (${c.cnt[d]} em).</p>` : ""}`}</article>`;
        }).join(""),
        cham: () => es.map((c) => {
          const g = (D.key[c.i] || {}).g;
          return `<article class="card"><h3>Câu ${c.i + 1}</h3><div class="ar-vq">${A.dien(A.clean(c.q.q))}</div>${A.plain(g) ? `<details class="ar-mat"><summary>Hướng dẫn chấm</summary><div>${A.clean(g)}</div></details>` : ""}${rows.filter((r) => r.items[c.i].v != null).map((r) => {
            const pt = Number(c.q.pt) || 1, v = u.get(D, `gr/${r.uid}/${r.tr}/${c.i}`);
            return `<div class="ar-ch"><div><b>${esc(fn(r))}</b><p>${esc(r.items[c.i].v).replace(/\n/g, "<br>") || "<i>Bỏ trống</i>"}</p></div><label>Điểm<input type="number" min="0" max="${pt}" step="0.25" value="${v != null ? u.round1(v * pt * 100) / 100 : ""}" data-gr="${r.uid}/${r.tr}/${c.i}" data-pt="${pt}"><small>/ ${n1(pt)}</small></label></div>`;
          }).join("") || `<p class="muted">Chưa có bài trả lời câu này.</p>`}</article>`;
        }).join(""),
        vi: () => {
          const l = rows.flatMap((r) => r.viol.map((v) => [r, v])).sort((a, b) => a[1].t - b[1].t);
          return `<div class="card ar-tbw">${l.length ? `<table class="ar-tb"><thead><tr><th>Thời điểm</th><th>Học sinh</th><th>Loại</th><th>Thời gian rời</th><th>Thiết bị</th></tr></thead><tbody>${l.map(([r, v]) => `<tr><td>${u.fmtDateTime(v.t)}</td><td><b>${esc(fn(r))}</b></td><td>${VI[v.k] || esc(v.k)}</td><td>${v.back ? dur(v.back - v.t) : "không quay lại"}</td><td>${esc(r.p.dev || "")}</td></tr>`).join("")}</tbody></table>` : `<p class="muted">Không ghi nhận vi phạm nào.</p>`}</div>`;
        }
      };
      const cp = rows.map((r) => r.acc).filter((x, i) => rows[i].done), lop = qs.reduce((x, c) => x + (va ? c.sum2 || c.sum : c.sum), 0), nn = qs.reduce((x, c) => x + c.n, 0), pL = nn ? Math.round((lop / nn) * 100) : 0;
      const can = rows.filter((r) => r.done && r.d10 < 5).sort((x, y) => x.d10 - y.d10), kho = qs.filter((c) => c.n && c.sum / c.n < 0.5).sort((x, y) => x.sum / x.n - y.sum / y.n), xong = rows.filter((r) => r.fin).length;
      root().innerHTML = `<header class="bh bc no-prt" style="--nen:url(../arena/${(m.cfg || {}).th || "vutru"}.webp)"><a class="bh-v no-print" href="${A.isOver(m) ? "#/lichsu" : "#/phien/" + ma}">‹ ${A.isOver(m) ? "Phiên và báo cáo" : "Điều khiển"}</a><h1>${esc(m.title)}</h1><p><span class="bc-s ${A.isOver(m) ? "" : "on"}">${A.isOver(m) ? "Đã kết thúc" : "Đang diễn ra"}</span>${m.mode === "thi" ? "Phòng Thi" : m.kind === "home" ? "Bài về nhà" : m.pace === "gv" ? "Giáo viên dẫn nhịp" : A.KC[A.kc(m)].ten} · ${m.cls ? "lớp " + esc(m.cls) + " · " : ""}${u.fmtDateTime(m.at)} · mã ${ma}</p><div class="bh-n no-print"><button class="btn" id="xl">${ic("table")} Excel</button><button class="btn" id="pr">${ic("print")} In, lưu PDF</button><button class="nut" id="re">Giao lại câu sai</button></div></header>
        <div class="bc-k"><section class="card bc-a"><div class="bc-v" style="--p:${pL}"><b class="ar-num">${pL}%</b></div><div><h3>Độ chính xác của lớp</h3><p>Cao nhất <b>${cp.length ? Math.max(...cp) : 0}%</b>, thấp nhất <b>${cp.length ? Math.min(...cp) : 0}%</b></p><p>Điểm trung bình <b>${n1(u.round1(avg) || 0)}</b>/10${va && rows.length ? `, lần đầu ${n1(u.round1(rows.reduce((x, r) => x + r.first.d10, 0) / rows.length) || 0)}` : ""}</p></div></section>
          <section class="card bc-c"><h3>${can.length ? `${can.length} em cần giúp thêm` : "Không em nào dưới 5 điểm"}</h3>${can.length ? `<div class="bc-e">${can.slice(0, 6).map((r) => `<button data-row="${r.uid}" title="${esc(fn(r))}">${A.av(r.p.av, 44)}<span class="ellipsis">${esc(A.short(fn(r)))}</span><b>${n1(r.d10)}</b></button>`).join("")}${can.length > 6 ? `<em>+${can.length - 6}</em>` : ""}</div>` : `<p>Cả lớp đã đạt mức cơ bản.</p>`}</section>
          <section class="card bc-c"><h3>${kho.length ? `${kho.length} câu dưới 50% đúng` : "Không câu nào dưới 50%"}</h3>${kho.length ? `<div class="bc-q">${kho.slice(0, 8).map((c) => `<button data-cau="${c.i}" title="${esc(A.plain(c.q.q).slice(0, 160))}">Câu ${c.i + 1}<b>${u.pct(c.sum, c.n)}%</b></button>`).join("")}</div>` : `<p>Lớp nắm khá đều các câu.</p>`}</section>
          <section class="bc-3"><div class="card"><b>${rows.length}${m.ls ? "/" + Object.keys(m.ls).length : ""}</b><span>học sinh</span></div><div class="card"><b>${rows.length ? u.pct(xong, rows.length) : 0}%</b><span>đã nộp bài</span></div><div class="card"><b>${m.n}</b><span>câu hỏi</span></div><div class="card"><b>${rows.reduce((x, r) => x + r.viol.length, 0)}</b><span>lần rời màn hình</span></div></section></div>
        ${nTm ? `<div class="ct-doi">${A.teams(rows, m).map((t, i) => `<div class="ct-tm" style="--tm:${t.mau}"><b>${i + 1}. ${t.icon} ${t.ten}</b><span>${t.n} em</span><em class="ar-num">${t.s.toLocaleString("vi-VN")}</em></div>`).join("")}</div>` : ""}<div class="tabs no-print">${Object.keys(T).map((k) => `<button data-rt="${k}" class="${rtab === k ? "on" : ""}">${T[k]}</button>`).join("")}</div><div id="rb">${rows.length ? tb[rtab]() : `<div class="card ar-empty"><h2>Chưa có bài làm nào</h2></div>`}</div>`;
      u.$$("[data-rt]").forEach((b) => (b.onclick = () => ((rtab = b.dataset.rt), draw())));
      u.$$("[data-row]").forEach((x) => (x.onclick = () => detail(rows.find((r) => r.uid === x.dataset.row), fn)));
      u.$$("[data-cau]").forEach((x) => (x.onclick = () => { rtab = "cau"; draw(); const c = u.$$(".ar-rq")[Number(x.dataset.cau)]; c && c.scrollIntoView({ behavior: "smooth", block: "center" }); }));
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
      // Từ màn tổng kết bấm “Giao luyện tập”: lấy luôn các câu lớp sai nhiều
      if (viec === "sai") (viec = ""), history.replaceState(null, "", `#/baocao/${ma}`), again(rows, qs, fn);
      if (viec === "excel") (viec = ""), history.replaceState(null, "", `#/baocao/${ma}`), xlsx(ma, rows, qs, fn, abs).catch(fail);
    };
    draw();
  }
  function detail(r, fn) {
    u.modal(`<h2>${esc(fn(r))}</h2><p class="muted">${n1(r.d10)}/10 điểm · đúng ${r.ok}/${D.meta.n} câu${r.runs.length > 1 ? ` · lượt tốt nhất: ${r.tr}/${r.runs.length}` : ""}</p>${r.items.map((it) => {
      const q = A.norm(D.q[it.i]), k = (D.key[it.i] || {}).k;
      return `<div class="ar-dl ${it.v == null ? "" : it.r === 1 ? "ok" : it.r == null ? "wt" : "no"}"><b>Câu ${it.i + 1}</b><div>${A.dien(A.clean(q.q))}<p class="small">Trả lời: <b>${esc(A.vText(q, it.v))}</b>${q.type !== "essay" && !A.ks(q.type) ? ` · Đáp án: <b>${esc(A.vText(q, k))}</b>` : ""}${it.v != null ? ` · ${dur(it.ms)}` : ""}</p></div></div>`;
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
    add("Từng câu", [["Câu", "Dạng", "Nội dung", "Đáp án", "Số em trả lời", "Tỉ lệ đúng (%)", "Thời gian TB (giây)", "Nhiễu bị chọn nhiều", "Mức độ", "Chủ đề"], ...qs.map((c) => [c.i + 1, A.TYPES[c.q.type], A.plain(c.q.q), c.q.type === "essay" || c.ks ? "" : A.vText(c.q, c.key), c.tl, c.n ? u.pct(c.sum, c.n) : "", c.n ? Math.round(c.ms / c.n / 1000) : "", A.distractor(c) >= 0 ? u.letter(A.distractor(c)) : "", A.LV[(D.key[c.i] || {}).lv] || "", (D.key[c.i] || {}).tag || ""])], [6, 22, 60, 12, 14, 14, 18, 18, 10, 40]);
    add("Bài làm", [["Học sinh", ...qs.map((c) => `Câu ${c.i + 1}`)], ["Đáp án", ...qs.map((c) => (c.q.type === "essay" || c.ks ? "" : A.vText(c.q, c.key)))], ...rows.map((r) => [fn(r), ...r.items.map((it) => (it.v == null ? "" : A.vText(qs[it.i].q, it.v)))])], [28, ...qs.map(() => 9)]);
    add("Vi phạm", [["Thời điểm", "Học sinh", "Loại", "Thời gian rời (giây)", "Thiết bị"], ...rows.flatMap((r) => r.viol.map((v) => [u.fmtDateTime(v.t), fn(r), VI[v.k] || v.k, v.back ? Math.round((v.back - v.t) / 1000) : "không quay lại", r.p.dev || ""]))], [20, 28, 26, 20, 20]);
    X.writeFile(wb, `Bao_cao_${u.slug(m.title).slice(0, 50) || "arena"}_${ma}.xlsx`);
  }
  function again(rows, qs, fn) {
    const w = qs.filter((c) => c.q.type !== "essay" && !c.ks && c.n && c.sum / c.n < 0.7);
    if (!w.length) return u.toast("Không có câu nào dưới 70% đúng.", "ok", 3500);
    const low = rows.filter((r) => r.d10 < 6.5).map(fn);
    const list = w.map((c) => Object.assign(A.fromPub(c.q, c.key), { id: u.uid(8), exp: (D.key[c.i] || {}).e, exps: u.vals((D.key[c.i] || {}).es), tag: (D.key[c.i] || {}).tag || "", lv: (D.key[c.i] || {}).lv || "" }));
    Tao.prep({ title: `Ôn lại: ${D.meta.title}`, id: "" }, list, { kind: "home", pace: "hs", mode: "toc", cls: D.meta.classId ? D.meta.classId.split("/")[1] : "" }).then((ok) => ok && go("#/giao/tam"));
    if (low.length) u.toast(`Lấy ${w.length} câu dưới 70% đúng. Gửi mã cho ${low.length} em dưới 6,5 điểm: ${low.join(", ")}.`, "", 9000);
  }

  (async function init() {
    me = await L360.Auth.requireTeacher(app, { title: "Đăng nhập để dùng 360° Arena" });
    uid = S.auth.user.uid;
    Tao.init({ me, uid, root, go, fail });
    shell();
    window.addEventListener("hashchange", route);
    route();
  })();
})();
