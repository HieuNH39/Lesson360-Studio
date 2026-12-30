/* Trang học sinh (iPad, laptop, điện thoại): vào lớp bằng mã phòng + mã học sinh – không cần tài khoản;
   làm nhiệm vụ theo bước giáo viên điều khiển; tự có "Vở ghi" gom các nội dung cần ghi bài.
   - Bài đang làm dở được giữ trên máy; hết giờ hoặc thầy cô khoá bài thì máy tự nộp phần đã làm.
   - Tiết kiệm mạng: chỉ hỏi định kì một nhánh nhỏ (state); phần nội dung chỉ tải khi trạng thái đổi. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const ui = L360.ui;
  const S = L360.store;
  const Room = L360.Room;
  const B = L360.blocks;
  const NL = L360.NhanLop;
  const HS = L360.HS;
  const app = u.$("#app");
  document.body.classList.add("lesson", "hs");

  let R = (u.qs("phong") || u.qs("room") || "").toUpperCase().trim();
  let code = null;
  let meta = null;
  let pubMeta = null;
  let state = null;
  let roster = {};
  let nhan = null;
  const live = {};
  const watches = {};
  let mine = {};
  let pts = {};
  let nb = []; // vở ghi: [{k, t, x}]
  let nhap = {}; // bài đang làm dở: {khoá: giá trị}
  let tin = {}; // tín hiệu hiểu bài đã bấm: {khoá trang: 1|2|3}
  let lastKey = "";
  let connected = true;
  let lanDoi = Date.now();
  const cham = matchMedia && matchMedia("(pointer: coarse)").matches;

  const doc = (k, d) => {
    try {
      return JSON.parse(localStorage.getItem(`l360:${k}:${R}`) || "null") || d;
    } catch (e) {
      return d;
    }
  };
  const ghi = (k, v) => {
    try {
      localStorage.setItem(`l360:${k}:${R}`, JSON.stringify(v));
    } catch (e) {}
  };
  const loadLocal = () => {
    mine = doc("mine", {});
    pts = doc("pts", {});
    nb = doc("nb", []);
    nhap = doc("nhap", {});
    tin = doc("tin", {});
  };
  const saveLocal = () => (ghi("mine", mine), ghi("pts", pts), ghi("nb", nb));
  // Dữ liệu trên máy thuộc đúng phiên học và đúng mã học sinh: phòng mở lại, hoặc bạn khác dùng chung máy, thì bắt đầu mới
  function dungPhien() {
    const nay = `${(meta && meta.createdAt) || ""}|${code}`;
    const cu = doc("phien", "");
    if (cu && cu !== nay) {
      mine = {};
      pts = {};
      nb = [];
      nhap = {};
      tin = {};
      saveLocal();
      ghi("nhap", nhap);
      ghi("tin", tin);
    }
    ghi("phien", nay);
  }
  // Máy có bài mà máy chủ chưa có (tải lại trang lúc mạng yếu): gửi lại giúp em
  const guiLai = {};
  function guiSot(k) {
    if (mine[k] == null || guiLai[k] || !state || state.phase !== "open") return;
    guiLai[k] = 1;
    setTimeout(() => {
      delete guiLai[k];
      if (live.sub || k !== lastKey || mine[k] == null || !state || state.phase !== "open") return;
      Room.Student.submit(R, k, code, mine[k]).catch(() => {
        delete mine[k];
        saveLocal();
        lastRender = "";
        render();
      });
    }, 1500);
  }

  // Nút mở SGK đúng trang của bài (không tính là rời bài khi đang ở chế độ tự học).
  function sgkBtn() {
    const b = (pubMeta && pubMeta.bai) || {};
    const C = L360.Curr;
    const l = b.key && C ? C.lesson(b.key) : null;
    const url = l ? C.lessonUrl(l) : "";
    return url ? `<a class="hs-nut" href="${u.esc(url)}" target="_blank" rel="noopener" data-allow-leave title="Mở SGK trang ${u.esc(l.trang || "")}">${L360.icon("sgk")}<span>SGK${l.trang ? " tr." + u.esc(l.trang) : ""}</span></a>` : "";
  }
  // Góp ý nhanh cuối tiết (2 chạm, không bắt buộc) – minh chứng mức hứng thú và mức hiểu bài của học sinh.
  const fbSel = {};
  function fbCard() {
    if (!code) return "";
    if (fbSel.vui && fbSel.hieu) return `<div class="hx-b" id="fbCard"><div>Cảm ơn em đã góp ý!</div></div>`;
    const q = (k, title, opts) => `<p class="hq-l">${title}</p><div class="ho-m">${opts.map(([v, t]) => `<button class="${fbSel[k] === v ? "on" : ""}" data-fbq="${k}" data-v="${v}">${t}</button>`).join("")}</div>`;
    return `<div class="hx-b" id="fbCard"><small>Góp ý nhanh, không bắt buộc</small>${q("vui", "Em thấy tiết học hôm nay thế nào?", [[4, "Rất thích"], [3, "Thích"], [2, "Bình thường"], [1, "Chưa thích"]])}${q("hieu", "Em hiểu bài ở mức nào?", [[3, "Hiểu hết"], [2, "Hiểu phần lớn"], [1, "Còn chưa hiểu"]])}</div>`;
  }
  function addNote(k, t, x, de) {
    if (!x) return;
    const i = nb.findIndex((n) => n.k === k);
    if (i >= 0) {
      if (!de || nb[i].x === x) return;
      nb[i] = { k, t, x };
      saveLocal();
      return nbButton();
    }
    nb.push({ k, t, x });
    saveLocal();
    nbButton(true);
  }

  // every: nhịp hỏi máy chủ khi máy ở chế độ tiết kiệm kết nối (không giữ kết nối thường trực); không khai = chỉ tải khi có thay đổi
  function watch(name, path, fn, every) {
    if (watches[name] && watches[name].path === path) return;
    unwatch(name);
    watches[name] = { path, off: S.on(path, fn, every) };
  }
  function unwatch(name) {
    if (watches[name]) {
      watches[name].off();
      delete watches[name];
    }
  }

  /* ---------- Vào lớp ---------- */
  function joinView(msg) {
    if (!meta) NL.gan({}); // chưa có phòng (mở thẳng trang, gõ sai mã): vẫn phải đủ màu cho ô nhập và nút “Tiếp tục”
    const groups = (meta && meta.groups) || [];
    const codes = meta ? Room.codes(meta.classSize) : [];
    const saved = (R && Room.Student.saved(R)) || {};
    app.innerHTML = `<div class="hs-dai"></div><main class="hj">
      <div class="hj-l"><img src="assets/img/logo-l360.svg" alt="Lesson 360°"><img src="assets/img/logo-hsh-muc.png" alt="Học Sử Hữu Hiệu"></div>
      <div class="hj-c"><h1>${meta ? u.rich(meta.title) : "Vào lớp học"}</h1>
      <p class="hj-p">${meta ? [meta.label, meta.className ? "Lớp " + meta.className : "", meta.teacherName ? "Thầy cô: " + meta.teacherName : ""].filter(Boolean).map(u.esc).join(" · ") : "Em nhập mã phòng đang hiện trên màn chiếu."}</p>
      ${msg ? `<p class="hk hk-sai"><b>${u.esc(msg)}</b></p>` : ""}
      <label class="hq-ng"><span>Mã phòng</span><input id="room" type="text" autocomplete="off" autocapitalize="characters" value="${u.esc(R)}" placeholder="VD: K7Q2M" class="hj-m"></label>
      ${
        meta
          ? `<p class="hq-l">${meta.classId ? "Chọn tên của em" : "Chọn số thứ tự của em"}</p>
        <div class="hj-ds ${meta.classId ? "ten" : ""}" id="codes">${codes
          .map((c) => {
            const r = roster[c];
            const taken = r && r.uid && r.uid !== (S.auth.user && S.auth.user.uid);
            return `<button class="${saved.code === c ? "on" : ""}" data-code="${c}" ${taken ? "disabled title='Đã có bạn dùng'" : ""}><b>${Number(c.slice(1))}</b>${meta.classId ? `<span class="nm">${u.esc((r && r.name) || "")}</span>` : ""}</button>`;
          })
          .join("")}</div>
        ${meta.classId ? "" : `<label class="hq-ng"><span>Tên gọi (không bắt buộc)</span><input id="nm" type="text" maxlength="20" value="${u.esc(saved.name || "")}"></label>`}
        ${groups.length ? `<p class="hq-l">Nhóm của em</p><div class="hj-g" id="grp">${groups.map((g) => `<button class="${saved.group === g.id ? "on" : ""}" data-g="${u.esc(g.id)}" style="--g:${u.esc(g.color)}">${u.esc(g.name)}</button>`).join("")}</div>` : ""}
        <button class="btn primary lg block hj-v" id="go">Vào lớp</button>`
          : `<button class="btn primary lg block hj-v" id="find">Tiếp tục</button>`
      }</div>
      <p class="hj-f">${u.esc(L360.cfg.school)} · Em chỉ dùng mã số, không cần tài khoản.</p></main>`;
    let pick = saved.code || null;
    let grp = saved.group || null;
    const roomInput = u.$("#room");
    roomInput.addEventListener("change", () => openRoom(roomInput.value.toUpperCase().trim()));
    if (u.$("#find")) u.$("#find").onclick = () => openRoom(roomInput.value.toUpperCase().trim());
    u.$$("[data-code]").forEach((b) => (b.onclick = () => {
      pick = b.dataset.code;
      u.$$("[data-code]").forEach((x) => x.classList.toggle("on", x === b));
    }));
    u.$$("#grp [data-g]").forEach((b) => (b.onclick = () => {
      grp = b.dataset.g;
      u.$$("#grp [data-g]").forEach((x) => x.classList.toggle("on", x === b));
    }));
    if (u.$("#go"))
      u.$("#go").onclick = async () => {
        if (!pick) return u.toast(meta.classId ? "Em chọn tên của mình nhé." : "Em chọn số thứ tự của mình nhé.", "bad");
        if (groups.length && !grp) return u.toast("Em chọn nhóm của mình nhé.", "bad");
        u.$("#go").disabled = true;
        try {
          await Room.Student.join(R, pick, u.$("#nm") ? u.$("#nm").value.trim() : "", grp);
          code = pick;
          startClass();
        } catch (e) {
          if (u.$("#go")) u.$("#go").disabled = false;
          u.toast(e.message || "Không vào được lớp.", "bad", 4500);
        }
      };
  }

  async function openRoom(r) {
    if (!r) return;
    if (/^\d{6}$/.test(r)) return void (location.href = L360.giuThu(`arenachoi.html?ma=${r}`)); // mã phòng 360° Arena
    r = r.replace(/[^A-Z0-9]/g, "").slice(0, 12);
    if (!r) return joinView("Mã phòng chỉ gồm chữ và số.");
    R = r;
    history.replaceState(null, "", `?phong=${encodeURIComponent(R)}${/che-do=dien-tap/.test(location.search) ? "&che-do=dien-tap" : ""}`);
    loadLocal();
    try {
      await S.auth.signInStudent();
    } catch (e) {
      if (!e.dong) throw e;
      if (!(await u.confirm("Đang có rất nhiều máy mới vào cùng lúc nên máy chủ tạm giữ lại. Em đăng nhập Google để vào ngay, hoặc thử lại sau ít phút.", "Đăng nhập Google"))) return joinView("Chưa vào được phòng. Em thử lại sau ít phút.");
      await S.auth.signInGoogle();
    }
    meta = await S.get(`rooms/${R}/meta`);
    if (!meta) return joinView(`Không tìm thấy phòng ${R}.`);
    nhan = NL.gan(meta);
    // Phòng đặt "kết nối tức thời": thử giữ kết nối thường trực; máy chủ hết suất thì vẫn dùng chế độ tiết kiệm
    if (meta.live && S.live) await S.live();
    // Danh sách lớp: lúc chọn tên thì cập nhật liên tục; vào lớp rồi chỉ tải lại khi cần (hoạt động nhóm)
    theoLop();
    const saved = Room.Student.saved(R);
    const uid = S.auth.user && S.auth.user.uid;
    const cur = saved && Room.laMa(saved.code) && (await S.get(`rooms/${R}/roster/${saved.code}`));
    if (saved && cur && cur.uid === uid && meta.status !== "ended") {
      code = saved.code;
      return startClass();
    }
    joinView();
  }
  function theoLop() {
    watch("roster", `rooms/${R}/roster`, (v) => {
      roster = Room.sach({ roster: v || {} }).roster || {};
      if (!code) refreshCodes();
      else render();
    }, () => (code ? 0 : 4000));
  }
  function refreshCodes() {
    if (!u.$("#codes")) return joinView();
    const uid = S.auth.user && S.auth.user.uid;
    u.$$("[data-code]").forEach((b) => {
      const r = roster[b.dataset.code];
      b.disabled = !!(r && r.uid && r.uid !== uid);
      const nm = b.querySelector(".nm");
      if (nm && r && nm.textContent !== (r.name || "")) nm.textContent = r.name || "";
    });
  }

  /* ---------- Vở ghi ---------- */
  function nbButton(bump) {
    const b = u.$("#nbb");
    if (!b) return;
    b.innerHTML = `${L360.icon("ghiBai")}<span>Vở ghi</span> <b>${nb.length}</b>`;
    if (bump) {
      if (b.animate) b.animate([{ transform: "scale(1)" }, { transform: "scale(1.15)" }, { transform: "scale(1)" }], { duration: 450 });
      // Báo ngay trên nút Vở ghi, không hiện bảng nổi đè lên bài
      b.classList.remove("vua");
      void b.offsetWidth;
      b.classList.add("vua");
    }
  }
  function openNotebook() {
    const d = document.createElement("div");
    d.className = "modal-bg";
    d.innerHTML = `<div class="nb-drawer"><div class="nb-head">${L360.icon("ghiBai")}<b class="grow">Vở ghi – ${u.esc((pubMeta && pubMeta.title) || "")}</b><button class="btn sm" id="nbp">${L360.icon("print")} In</button><button class="btn sm" id="nbx">Đóng</button></div>
      <div class="nb-body">${nb.length ? nb.map((n) => `<div class="nb-item"><div class="t">${u.esc(n.t)}</div><div class="md">${ui.md(n.x)}</div></div>`).join("") : `<p class="muted">Chưa có nội dung. Phần cần ghi bài sẽ tự vào đây khi thầy cô chiếu.</p>`}</div></div>`;
    document.body.appendChild(d);
    const close = () => d.remove();
    d.onclick = (e) => e.target === d && close();
    u.$("#nbx", d).onclick = close;
    u.$("#nbp", d).onclick = () => {
      const w = window.open("", "_blank");
      if (!w) return u.toast("Trình duyệt đang chặn cửa sổ in.", "bad");
      w.document.write(`<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Vở ghi</title><link rel="stylesheet" href="${location.href.replace(/hocsinh\.html.*$/, "")}assets/css/l360.css"></head><body style="background:#fff"><main class="wrap" style="max-width:760px"><h1>Vở ghi</h1><p class="muted">${u.esc(
        [(pubMeta || {}).subject, (pubMeta || {}).label, (pubMeta || {}).title].filter(Boolean).join(" · ")
      )} · ${u.esc(code || "")}</p>${nb.map((n) => `<h3>${u.esc(n.t)}</h3><div class="md">${ui.md(n.x)}</div>`).join("")}<p class="no-print"><button class="btn primary" id="in">In / Lưu PDF</button></p></main></body></html>`);
      w.document.close();
      const i = w.document.getElementById("in");
      if (i) i.onclick = () => w.print();
    };
  }

  /* ---------- Trong giờ học ---------- */
  // Nhịp hỏi trạng thái: dày lúc sắp có thay đổi, thưa dần khi lớp làm việc lâu hoặc đang nghe giảng
  const nhip = () => {
    if (!state || state.step < 0) return 3500;
    if (pubMeta && state.step >= pubMeta.steps.length) return 20000;
    const st = curStep() || {};
    const con = Room.remaining(state);
    if (con != null && con < 1.5) return 1200;
    let t = state.phase === "locked" ? 1500 : state.phase === "open" && st.type !== "slide" ? (live.sub ? 2200 : 2800) : 2000;
    const im = Date.now() - lanDoi;
    if (im > 60000) t = Math.max(t, 2800);
    if (im > 180000) t = Math.max(t, 4200);
    return t;
  };
  function startClass() {
    dungPhien();
    S.presence(`rooms/${R}/presence/${code}`, { on: true });
    // Chế độ tự học (giáo viên có thể tắt khi mở phòng).
    if (L360.Lock && !(meta && meta.lock === false)) L360.Lock.enable({ report: (v) => S.set(`rooms/${R}/focus/${code}`, v).catch(() => {}) });
    if (S.onConnection) S.onConnection((c) => ((connected = c), setConn()));
    watch("pubmeta", `rooms/${R}/pub/meta`, async (v) => {
      pubMeta = v ? await Room.ghepAnh(v, layAnh) : v;
      if (v) nhan = NL.gan(v);
      render();
    });
    watch("meta", `rooms/${R}/meta`, (v) => ((meta = v || meta), render()));
    // Dòng của chính em trong danh sách lớp: đổi nhóm, giải phóng mã
    if (S.light) watch("me", `rooms/${R}/roster/${code}`, (v) => {
      const o = roster[code] || {};
      const m = Room.sach({ roster: { [code]: v || {} } }).roster[code] || {};
      if (JSON.stringify(o) === JSON.stringify(m)) return;
      roster = Object.assign({}, roster, { [code]: m });
      rewire();
      render();
    });
    watch("awards", `rooms/${R}/pub/awards`, (v) => ((live.awards = v || {}), render()));
    watch("truong", `rooms/${R}/pub/truong`, (v) => ((live.truong = v || {}), render()));
    watch("homework", `rooms/${R}/pub/homework`, (v) => ((live.homework = v || null), lastRender === "end" && ((lastRender = ""), render())));
    watch("notes", `rooms/${R}/pub/notes`, (v) => u.entries(v).forEach(([k, n]) => n && addNote("n:" + k, n.t || "Ghi nhớ", n.x || "")));
    watch("state", `rooms/${R}/state`, doiTrangThai, nhip);
    app.innerHTML = `<div class="hs-dai"></div><header class="hs-dau"><span class="hs-so" id="soHS"></span><div class="hs-ten"><b id="tenHS"></b><span id="who"></span></div><span id="conn"></span><span id="sgk"></span><button class="hs-nut" id="nbb"></button><span id="gio"></span></header>
      <main class="hs-than"><div id="stepHead" hidden></div><div id="main"></div></main>`;
    u.$("#nbb").onclick = openNotebook;
    nbButton(false);
    const m = u.$("#main");
    // Giữ bài đang làm dở sau mỗi lần gõ, chạm
    const luu = u.debounce(giuNhap, 250);
    m.addEventListener("input", luu);
    m.addEventListener("click", () => setTimeout(giuNhap, 0));
    m.addEventListener("click", (e) => {
      const i = e.target.closest && e.target.closest(".anh-to,[data-xem]");
      if (!i) return;
      const im = i.matches("img") ? i : i.parentElement.querySelector("img");
      if (im) L360.xemTo(im.src, im.alt);
    });
    window.addEventListener("pagehide", giuNhap);
  }
  const layAnh = (h) => S.get(`rooms/${R}/pub/anh/${h}`);

  function doiTrangThai(v) {
    const o = state;
    const moi = v || { step: -1 };
    // Câu đang mở vừa bị khoá hoặc chuyển đi: nộp ngay phần đang làm dở (máy chủ còn nhận thêm vài giây)
    if (o && o.k && o.phase === "open" && (moi.k !== o.k || moi.phase !== "open")) tuNop(o.k);
    state = moi;
    ui.timerState = state;
    if (!o || o.v !== state.v) lanDoi = Date.now();
    const doiCau = !o || L360_k(o) !== L360_k(state);
    rewire();
    render();
    if (!S.light || !o || o.v === state.v) return;
    // Chỉ tải lại đúng nhánh vừa đổi; sang câu mới thì nhánh nội dung đã tự tải ở rewire()
    const re = [];
    if (!doiCau) {
      if (o.hien !== state.hien || o.phase !== state.phase) re.push("/pub/items/");
      if (state.phase === "revealed" || o.phase === "revealed") re.push("/pub/answers/", "/subs/");
      if (o.hien === state.hien && o.phase === state.phase) re.push("/pub/featured/", "/pub/awards", "/pub/truong", "/pub/expo/", "/gsubs/");
    } else re.push("/pub/awards", "/pub/truong");
    if (o.step !== state.step || state.phase === "revealed") re.push("/pub/notes");
    if (o.rv !== state.rv) re.push(`/roster/${code}$`);
    if (pubMeta && state.step >= pubMeta.steps.length) re.push("/pub/homework", "/meta$");
    const st = curStep();
    if (st && st.type === "bangkiem" && o.step !== state.step) re.push("/roster$");
    if (st && st.groupMode) {
      if (o.step !== state.step) re.push("/roster$");
      if (o.phase !== state.phase) re.push("/gsubs/", "/gwork/", "/pub/awards", "/pub/truong");
    }
    if (re.length) S.pull(new RegExp(re.join("|")));
  }
  const L360_k = (s) => (s ? s.k || `${s.step}|${s.page || 0}|${s.q || 0}|${s.round || 1}` : "");

  /* ---------- Bài đang làm dở và tự nộp ---------- */
  let giu = null; // {k, lay, nhom}
  let tuDong = {}; // khoá đã tự nộp khi hết giờ
  const giong = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  function giuNhap() {
    if (!giu) return;
    let v = null;
    try {
      v = giu.lay();
    } catch (e) {}
    if (v == null || giong(nhap[giu.k], v)) return;
    nhap[giu.k] = v;
    ghi("nhap", nhap);
  }
  function tuNop(k) {
    giuNhap();
    const g = giu && giu.k === k ? giu : null;
    const v = nhap[k];
    giu = null;
    if (v == null || tuDong[k] || giong(v, mine[k])) return;
    if (g && g.nhom) {
      tuDong[k] = 1;
      return void g.nhom(v);
    }
    if (mine[k] != null && !g) return;
    tuDong[k] = 1;
    const cu = mine[k];
    mine[k] = v;
    saveLocal();
    Room.Student.submit(R, k, code, v, true)
      .then(() => (k === lastKey || (state && state.kc === k)) && u.toast("Hết giờ. Máy đã nộp phần em đang làm.", "ok", 3200))
      .catch(() => {
        if (cu == null) delete mine[k];
        else mine[k] = cu;
        saveLocal();
        lastRender = "";
        render();
      });
    lastRender = "";
    render();
  }
  // Hết giờ theo đồng hồ của máy (đã chỉnh theo máy chủ): nộp ngay, không chờ lệnh khoá
  setInterval(() => {
    if (!state || state.phase !== "open" || !giu) return;
    const c = Room.remaining(state);
    if (c != null && c <= 0.3) tuNop(giu.k);
  }, 200);

  function setConn() {
    const el = u.$("#conn");
    if (el) el.innerHTML = connected ? "" : `<span class="hs-mat">Mất mạng, bài sẽ tự gửi lại</span>`;
  }
  const curStep = () => (pubMeta && state && state.step >= 0 ? pubMeta.steps[state.step] : null);
  const myGroup = () => {
    const g = roster[code] && roster[code].group;
    return ((meta && meta.groups) || []).find((x) => x.id === g) || null;
  };
  let dem = 0;
  function rewire() {
    const step = curStep();
    if (!step) {
      ["item", "answer", "sub", "feat", "gsub", "gwork", "expo"].forEach(unwatch);
      return;
    }
    const key = L360.subKey(step, state);
    if (key !== lastKey) {
      live.item = live.answer = live.sub = live.featured = null;
      giu = null;
      lastKey = key;
    }
    const g = myGroup();
    watch("item", `rooms/${R}/pub/items/${key}`, async (v) => {
      const n = ++dem;
      const x = v ? await Room.ghepAnh(v, layAnh) : v;
      if (n !== dem || key !== lastKey) return;
      live.item = x;
      render();
    });
    watch("answer", `rooms/${R}/pub/answers/${key}`, (v) => {
      live.answer = v;
      if (v && mine[key] != null && L360.pointsFromAnswer) {
        pts[key] = L360.pointsFromAnswer(step.type, v, mine[key]);
        saveLocal();
      }
      render();
    });
    watch("sub", `rooms/${R}/subs/${key}/${code}`, (v) => {
      live.sub = v;
      if (v) {
        mine[key] = v.v;
        saveLocal();
      } else guiSot(key);
      render();
    });
    watch("feat", `rooms/${R}/pub/featured/${key}/${code}`, (v) => ((live.featured = v), render()));
    if (step.groupMode && g) {
      // Làm việc nhóm: hỏi dày hơn khi cả nhóm đang soạn, thưa khi đã nộp
      watch("gsub", `rooms/${R}/gsubs/${key}/${g.id}`, (v) => ((live.gsub = v), render()), () => (state && state.phase === "open" && !live.gsub ? 6000 : 0));
      watch("gwork", `rooms/${R}/gwork/${step.id}/${g.id}`, (v) => ((live.gwork = Room.nhomSach(v)), render()), () => (state && state.phase === "open" ? (live.gsub ? 9000 : 3200) : 0));
    } else {
      unwatch("gsub");
      unwatch("gwork");
      live.gsub = null;
      live.gwork = null;
    }
    if (step.type === "expo") watch("expo", `rooms/${R}/pub/expo/${step.id}`, (v) => ((live.expo = v), render()));
    else unwatch("expo");
  }
  const myScore = () => Object.values(pts).reduce((a, b) => a + (Number(b) || 0), 0);
  const nameOf = (c) => (roster[c] && roster[c].name ? roster[c].name : c);

  let lastRender = "";
  let imLang = false; // vừa gửi việc nhỏ: không vẽ lại khung em đang thao tác
  const renderNow = () => {
    if (!code || !u.$("#main")) return;
    const g = myGroup();
    const step = curStep();
    const main = u.$("#main");
    const datT = (id, h) => {
      const e = u.$(id);
      if (e && e._h !== h) e.innerHTML = e._h = h;
    };
    datT("#soHS", String(Number(String(code).slice(1))));
    datT("#tenHS", u.esc((roster[code] && roster[code].name) || `Học sinh số ${Number(String(code).slice(1))}`));
    const cau = step && step.count > 1 && ["quiz", "video", "crossword"].includes(step.type) ? ` · Câu ${Math.min(step.count, (state.q || 0) + 1)}/${step.count}` : step && step.type === "slide" && step.pages > 1 ? ` · Trang ${(state.page || 0) + 1}/${step.pages}` : "";
    datT("#who", `${g ? `<i style="--g:${u.esc(g.color)}">${u.esc(g.name)}</i>` : ""}<span class="hs-bt">${u.rich(step ? step.title : (meta && meta.title) || "")}${cau}</span>`);
    datT("#sgk", sgkBtn());
    datT("#gio", state && state.phase === "open" && state.dur ? NL.vong("hs-gio") : "");
    if (roster[code] && roster[code].uid && S.auth.user && roster[code].uid !== S.auth.user.uid) return void (main.innerHTML = HS.cho("Mã của em đang dùng trên máy khác", "Em báo thầy cô nhé."));
    if (roster[code] && !roster[code].uid) {
      code = null;
      ["me", "state", "item", "answer", "sub", "feat", "gsub", "gwork", "expo", "roster"].forEach(unwatch);
      theoLop();
      return joinView("Thầy cô đã giải phóng mã của em. Em chọn lại để vào lớp.");
    }
    if (!state || !pubMeta || state.step < 0) {
      if (lastRender !== "lobby") main.innerHTML = HS.cho("Em đã vào lớp", "Chờ thầy cô bắt đầu. Em nhìn lên màn chiếu nhé.", { nhan, sang: true });
      lastRender = "lobby";
      return;
    }
    if (state.step >= pubMeta.steps.length) return ketThuc(main);
    const T = L360.types[step.type] || {};
    const key = L360.subKey(step, state);
    ghiVo(step, key);
    const hetHan = tuDong[key] && state.phase === "open" && (Room.remaining(state) || 0) > 2;
    if (hetHan) delete tuDong[key]; // thầy cô vừa cộng giờ: cho làm tiếp
    const ctx = {
      code,
      me: roster[code],
      group: g,
      groups: (meta && meta.groups) || [],
      step,
      state,
      key,
      nhan,
      cham,
      khongDiem: !!((meta && meta.khongDiem) || pubMeta.khongDiem || step.khongDiem),
      item: live.item,
      answer: live.answer,
      sub: live.sub || (mine[key] != null ? { v: mine[key], pending: true } : null),
      nhap: nhap[key] != null ? nhap[key] : null,
      giu: (lay) => (giu = { k: key, lay }),
      giuNhom: (lay, nhom) => (giu = { k: key, lay, nhom }),
      mine,
      imLang,
      tin: tin[key] || 0,
      guiTin: (s) => {
        tin[key] = tin[key] === s ? 0 : s;
        ghi("tin", tin);
        render();
        Room.Student.tinHieu(R, code, key, tin[key]).catch(() => u.toast("Chưa gửi được, em thử lại nhé.", "bad"));
      },
      featured: live.featured,
      awards: live.awards,
      truong: live.truong || {},
      gsub: live.gsub,
      gwork: live.gwork,
      expo: live.expo,
      myScore: myScore(),
      nameOf,
      // Bạn cùng nhóm (đánh giá chéo) và ghi thêm vào Vở ghi (kế hoạch của em)
      trongNhom: g ? u.entries(roster).filter(([, r]) => r && r.uid && r.group === g.id).map(([c, r]) => ({ code: c, name: r.name || c })) : [],
      ghiVo: (t, x) => addNote(`b:${key}`, t, x, true),
      submit: (v, o = {}) => {
        const cu = mine[key];
        mine[key] = v;
        nhap[key] = v;
        ghi("nhap", nhap);
        saveLocal();
        imLang = !!o.im;
        if (!o.im) (lastRender = ""), (giu = null), render();
        return Room.Student.submit(R, key, code, v).catch(() => {
          if (cu == null) delete mine[key];
          else mine[key] = cu;
          saveLocal();
          imLang = false;
          lastRender = "";
          render();
          u.toast("Chưa gửi được, có thể đã hết giờ nộp bài.", "bad");
        });
      },
      gsubmit: (v, tu) => (g ? Room.Student.gsubmit(R, key, g.id, code, v, tu).then(() => true).catch(() => (u.toast("Chưa gửi được.", "bad"), false)) : null),
      gworkSet: (p, v) => S.set(`rooms/${R}/gwork/${step.id}/${g.id}/${p}`, v).catch(() => u.toast("Nhiệm vụ đã khoá.", "bad")),
      gworkPush: (p, v) => S.push(`rooms/${R}/gwork/${step.id}/${g.id}/${p}`, v).catch(() => u.toast("Nhiệm vụ đã khoá.", "bad"))
    };
    const rk = JSON.stringify([key, state.phase, state.round, !!ctx.sub && !imLang, !!live.answer, live.item, !!live.featured, g && g.id, step.type === "expo" ? !!live.expo : 0, step.type === "wheel" ? state.wheel || 0 : 0, step.type === "slide" ? [tin[key] || 0, imLang] : 0, step.type === "auction" ? [live.truong && g && live.truong[g.id], live.awards] : 0, hetHan ? 1 : 0]);
    // Công bố đáp án: máy học sinh phát tiếng đúng/sai (một lần cho mỗi câu).
    if (live.answer && ctx.sub && !ctx.sub.pending && L360.sound && playedKey !== key && !ctx.khongDiem) {
      playedKey = key;
      const a = live.answer;
      const v = ctx.sub.v;
      const ok = step.type === "quiz" || step.type === "video" ? (a.answer === null ? null : L360.quizPoints(a, v) === 100) : step.type === "poll2" && a.answer != null ? Number(v) === Number(a.answer) : null;
      if (ok === true) L360.sound.correct();
      else if (ok === false) L360.sound.wrong();
    }
    if (rk === lastRender && T.student && T.student.update) return ctx.item ? T.student.update(main, ctx) : undefined;
    if (rk === lastRender) return;
    const doiCau = main.dataset.k !== key + state.phase;
    lastRender = rk;
    main._editing = false;
    if (doiCau) {
      main.dataset.k = key + state.phase;
      if (step.type !== "slide" && window.scrollY > 40) window.scrollTo({ top: 0 });
    }
    if (step.type !== "slide" && main.dataset.trang) delete main.dataset.trang;
    if (step.groupMode && !g) return void (main.innerHTML = HS.cho("Em chưa có nhóm", "Em báo thầy cô xếp nhóm cho em nhé.", ctx));
    if (T.student && T.student.render) {
      if (!ctx.item && step.type !== "expo") return void (step.type === "slide" ? 0 : (main.innerHTML = HS.cho("Quan sát và lắng nghe", step.instructions || "Thầy cô sắp giao nhiệm vụ.", ctx)));
      return T.student.render(main, ctx);
    }
    if (!ctx.item || state.phase === "observe") return void (main.innerHTML = HS.cho("Quan sát và lắng nghe", step.instructions || "Thầy cô sắp mở câu hỏi.", ctx));
    if (state.phase === "open" && (!ctx.sub || hetHan)) return T.student.input(main, ctx);
    if (state.phase === "open" && ctx.sub) {
      const sua = !["quiz", "poll2", "crossword"].includes(step.type);
      main.innerHTML = HS.xong(ctx, { bai: T.student.bai ? T.student.bai(ctx) : "", sua, chi: T.student.loiCho ? T.student.loiCho(ctx) : "" });
      if (sua) u.$("#edit").onclick = () => T.student.input(main, ctx);
      return;
    }
    T.student.result(main, ctx);
  };
  let playedKey = null;

  // Bài giảng: nội dung ghi vở của phần đã hiện tự vào Vở ghi; chỗ trống em đã điền được ghép vào
  function ghiVo(step, key) {
    if (step.type !== "slide" || !live.item) return;
    const pg = live.item.trang || (live.item.pages || [])[state.page || 0];
    if (!pg) return;
    const v = live.item.viec;
    B.notes(Object.assign({}, pg, { blocks: (pg.blocks || []).filter((b) => !b._an) }))
      .filter((n) => n.kind === "note" && (n.heading || n.text))
      .forEach((n, i) => {
        if (n.heading) return addNote(`${key}#${i}`, n.heading === "chude" ? "Chủ đề" : n.heading === "tenbai" ? "Tên bài" : "Đề mục", n.title);
        let x = n.text;
        const e = v && v.kieu === "dien" && Array.isArray(mine[key]) ? mine[key] : null;
        if (e) {
          let j = 0;
          x = x.replace(new RegExp(L360.Viec.TRONG.source, "g"), (m) => (e[j++] ? `**${String(e[j - 1]).replace(/\*/g, "")}**` : m));
        }
        addNote(`${key}#${i}`, `${step.title}${pg.title ? " – " + pg.title : ""}`, x, !!e);
      });
  }

  function ketThuc(main) {
    if (lastRender === "end") return;
    lastRender = "end";
    // Hết tiết: tắt chế độ tự học (không còn tính rời bài).
    if (L360.Lock && L360.Lock.active) L360.Lock.disable();
    const hw = live.homework;
    const kd = (meta && meta.khongDiem) || (pubMeta && pubMeta.khongDiem);
    main.innerHTML = `<div class="hq hq-x"><div class="hx">${nhan ? NL.veVat(nhan, true, "to") : ""}<div><h2>Cảm ơn em!</h2><p>Tiết học đã kết thúc.${!kd && Number(myScore()) > 0 ? ` Điểm của em: <b>${myScore()}</b>.` : ""}</p>${nb.length ? `<button class="btn primary" id="onb">${L360.icon("ghiBai")} Xem lại Vở ghi (${nb.length})</button>` : ""}</div></div>
      ${hw && (hw.tasks || []).length ? `<div class="hx-b"><small>Nhiệm vụ về nhà</small><ol>${hw.tasks.map((t) => `<li>${u.rich(t)}</li>`).join("")}</ol>${hw.prepare ? `<p><b>Chuẩn bị cho tiết sau.</b> ${u.rich(hw.prepare)}</p>` : ""}</div>` : ""}${fbCard()}</div>`;
    if (u.$("#onb")) u.$("#onb").onclick = openNotebook;
    u.$$("[data-fbq]").forEach((b) => (b.onclick = async () => {
      fbSel[b.dataset.fbq] = Number(b.dataset.v);
      u.$$(`[data-fbq="${b.dataset.fbq}"]`).forEach((x) => x.classList.toggle("on", x === b));
      try {
        await S.update(`rooms/${R}/fb/${code}`, Object.assign({}, fbSel, { t: S.TS }));
      } catch (e) {}
      if (fbSel.vui && fbSel.hieu) {
        const c = u.$("#fbCard");
        if (c) c.innerHTML = `<div>Cảm ơn em đã góp ý!</div>`;
      }
    }));
  }

  document.addEventListener("pointerdown", () => L360.sound && L360.sound.unlock(), { once: true });
  const render = u.throttleRaf(() => {
    renderNow();
    ui.tick();
  });

  (async function init() {
    await S.ready;
    if (R) openRoom(R);
    else joinView();
  })();
})();
