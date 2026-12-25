/* 360° Arena – máy học sinh: vào phòng bằng mã, chọn nhân vật, làm bài (Tốc Chiến / Phòng Thi, tự nhịp / GV dẫn nhịp, trực tiếp / về nhà).
   Trang này không bao giờ có đáp án của câu chưa trả lời. Điểm hiện trong lúc làm tính bằng đúng công thức của máy giáo viên (A.run);
   điểm chính thức vẫn do máy giáo viên tính. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const S = L360.store;
  const A = L360.Arena;
  const app = u.$("#app");
  const snd = L360.sound;
  const { CD, TD, NV } = L360;
  let PW = {}, pwOff = false, AW = null, got = 0, live = null;
  document.documentElement.classList.add("arena-dark", "ac-html");
  // iPhone, iPad: không tự phóng to trang khi chạm nhanh hai lần hoặc khi gõ tên (vẫn chụm hai ngón để phóng to được)
  if (/iPhone|iPad/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)) u.$('meta[name="viewport"]').content += ",maximum-scale=1";
  let uid = "", ma = (u.qs("ma") || "").replace(/\D/g, "").slice(0, 6);
  let M, ST = {}, P, C = {}, LB = null, DONE = 0, V = {}, GR = {};
  let choGo = 0, Q = {}, K = {}, ANS = {}, STT = {}, tr = 1, begun = false, cur = 0, pick = null, fb = null, busy = false, page = "", offs = [], loaded = false, qLoading = false, err = "";
  let flags = new Set(), late = {}, mute = false, reviewing = false, keyAll = false;
  try {
    mute = localStorage.getItem("l360:ar-mute") === "1";
  } catch (e) {}
  const cfg = () => (M && M.cfg) || {};
  const play = (n) => !mute && M && M.mode === "toc" && !cfg().calm && snd && snd[n] && snd[n]();
  const over = () => A.isOver(M) || M.status === "end";
  const fmt = (s) => `${Math.floor(Math.max(0, s) / 60)}:${u.pad(Math.floor(Math.max(0, s) % 60))}`;
  // Vòng làm lại: chỉ gồm câu còn sai mang sang từ vòng trước (máy khác mở lại thì làm đủ, máy thầy cô vẫn giữ câu đã đúng)
  // AN2: lần chọn thứ hai khi dùng vật phẩm "Sai được chọn lại"; G0: điểm mang sang từ các vòng trước (null: mở trên máy khác nên không biết)
  let WR = null, AA = {}, AN2 = {}, G0 = 0, nav = null, kTr = 0;
  const vaK = () => `l360:ar-va:${ma}:${uid}`;
  const order = () => {
    const a = Array.from({ length: M.n }, (_, i) => i).filter((i) => !WR || WR.includes(i));
    return cfg().shufQ && M.pace !== "gv" ? u.shuffle(a, `${uid}${ma}${tr}`) : a;
  };
  const optOrder = (i) => {
    const q = Q[i];
    const a = q.opts.map((_, k) => k);
    // Giáo viên dẫn nhịp: chữ A, B, C, D trên máy phải trùng với màn chiếu
    return cfg().shufO && !q.fix && !(M.pace === "gv" && M.kind === "live") && /^(mcq|multi)$/.test(q.type) ? u.shuffle(a, `${uid}${ma}${tr}o${i}`) : a;
  };

  /* ---------- Khung ---------- */
  const loa = () => `<svg viewBox="0 0 24 24" class="ic" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.6L12 18.5v-13L7.6 9.5z"/>${mute ? '<path d="M16.5 9.5l5 5M21.5 9.5l-5 5"/>' : '<path d="M15.8 9.2a4 4 0 0 1 0 5.6M18.4 6.8a7.4 7.4 0 0 1 0 10.4"/>'}</svg>`;
  const bar = (mid = "", right = "") =>
    `<header class="ac-top"><span class="ac-brand"><img class="to" src="assets/img/logo-arena-toi.svg" alt="360° Arena"><img class="nho" src="assets/img/logo-arena.svg" alt="360° Arena"></span><div class="ac-mid">${mid}</div>${right}${M && M.mode === "toc" ? `<button class="ac-ic" data-mute title="Bật/tắt âm thanh" aria-label="Bật/tắt âm thanh">${loa()}</button>` : ""}</header>`;
  // Nhạc trên máy học sinh: bài về nhà, hoặc khi thầy cô bật
  const music = () => {
    const on = !mute && M && M.mode === "toc" && !cfg().calm && begun && !over() && !DONE && (M.kind === "home" || cfg().mh);
    if (on && !CD.playing) CD.music(cfg().th || "vutru", 0.32);
    if (!on && CD.playing) CD.stop();
  };
  // Sân khấu 3D dùng lại khi vẽ lại màn hình; không tạo mới mỗi lần bảng xếp hạng đổi
  let stash = null, turn3 = 0;
  const drop3d = () => (stash && stash.l.stop(), (stash = null));
  const show3d = (code, act, opt) => {
    const e = u.$("#nv3");
    if (!e) return;
    if (stash && stash.e.className === e.className) {
      e.replaceWith(stash.e);
      live = stash.l;
      if (stash.code !== code) live.set(code);
      live.at = { e: stash.e, code };
      stash = null;
      act && live.act(act, 1.5);
      return;
    }
    drop3d();
    const l = live, k = ++turn3;
    live = null;
    l && l.stop();
    NV.live(e, code, opt).then((x) => {
      if (k !== turn3 || !e.isConnected) return x.stop();
      live = x;
      x.at = { e, code };
      act && x.act(act, 2.4);
    }).catch((er) => ((e.innerHTML = A.av(code, 150)), console.warn(er)));
  };
  const wrap = (cls, inner, top = bar()) => {
    page = cls;
    if (window.speechSynthesis && speechSynthesis.speaking) speechSynthesis.cancel();
    if (live) {
      if (live.at) (drop3d(), (stash = { e: live.at.e, code: live.at.code, l: live }), setTimeout(drop3d, 0));
      else live.stop();
      live = null;
    }
    turn3++;
    setTimeout(music, 0);
    app.innerHTML = `<div class="ac ${cls} ${M && M.mode === "thi" ? "calm" : cfg().calm ? "calm" : ""}">${top}<main class="ac-main">${inner}</main></div>`;
    const m = u.$("[data-mute]");
    if (m)
      m.onclick = () => {
        mute = !mute;
        try {
          localStorage.setItem("l360:ar-mute", mute ? "1" : "0");
        } catch (e) {}
        m.innerHTML = loa();
        music();
      };
  };
  const hinhB = (k) => `<img class="ac-hinh" src="assets/arena/tb-${k}.svg" alt="">`; // hình báo trạng thái (tools/canh2d/vatphang.js)
  const msg = (ic, t, d, btn = "") => {
    const h = `<section class="ac-card center">${hinhB(ic)}<h1>${t}</h1><p>${d}</p>${btn}</section>`;
    if (page === "msg" && app._m === h && u.$(".ac-hinh", app)) return; // đang hiện đúng thông báo này: không vẽ lại
    wrap("msg", h); app._m = h;
  };

  /* ---------- Vào phòng ---------- */
  /* Phòng em đã vào trên máy này: bài về nhà còn dở hiện lên trước, phòng cũ để xem lại */
  const KGAN = "l360:ar-gan";
  const gan = () => { try { return JSON.parse(localStorage.getItem(KGAN) || "[]").filter((x) => x && /^\d{6}$/.test(x.ma)); } catch (e) { return []; } };
  const nhoPhong = () => {
    if (!M || !P || L360.xem) return;
    const x = { ma, t: M.title, n: M.n, k: M.kind, e: M.end || 0, th: cfg().th || "vutru", d: Object.keys(ANS).length, x: DONE || over() ? 1 : 0, at: S.now() }, l = gan(), o = l.find((y) => y.ma === ma);
    if (o && o.d === x.d && o.x === x.x && o.t === x.t) return;
    try { localStorage.setItem(KGAN, JSON.stringify([x, ...l.filter((y) => y.ma !== ma)].slice(0, 12))); } catch (e) {}
  };
  // Cài thành biểu tượng trên máy: lần sau mở là tới thẳng ô nhập mã
  let caiDc = null;
  const daCai = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  window.addEventListener("beforeinstallprompt", (e) => (e.preventDefault(), (caiDc = e), page === "code" && u.$(".nm-cai") && (u.$(".nm-cai").hidden = false)));
  const iosCai = () => /iPhone|iPad/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  function codeForm(e = "") {
    const l = gan().filter((x) => S.now() - x.at < 60 * 864e5), con = (x) => x.k === "home" && !x.x && (!x.e || x.e > S.now()), giao = l.filter(con), cu = l.filter((x) => !con(x)).slice(0, 8);
    const the = (x) => `<a class="nm-t" href="arenachoi.html${A.qs(x.ma)}"><img src="${CD.thumb(CD.get(x.th).id)}" alt=""><b>${u.esc(x.t)}</b><span>${con(x) ? (x.e ? `Hạn ${u.fmtDateTime(x.e)}` : "Chưa nộp") : x.x ? "Xem lại kết quả" : `Mã ${x.ma.slice(0, 3)} ${x.ma.slice(3)}`}</span>${con(x) ? `<i><u style="transform:scaleX(${x.n ? x.d / x.n : 0})"></u></i><small>Còn ${Math.max(0, x.n - x.d)} câu</small>` : `<small>${x.n} câu</small>`}</a>`;
    wrap("code", `<section class="nm"><img class="nm-l" src="assets/arena/lg-arena.webp" alt="360 Arena"><form class="nm-o" id="f"><input id="ma" class="nm-i" inputmode="numeric" autocomplete="off" maxlength="7" placeholder="Nhập mã phòng" value="${u.esc(ma)}" aria-label="Mã phòng"><button class="ac-btn">Vào phòng</button></form><p class="ac-err" role="alert">${u.esc(e)}</p><p class="nm-g">Mã 6 chữ số ở trên màn chiếu hoặc do thầy cô gửi.</p></section>
      <aside class="nm-n"><div class="nv3" id="nv3"></div>${me()}</aside>
      ${giao.length ? `<section class="nm-d"><h2>Bài em đang làm dở</h2><div>${giao.map(the).join("")}</div></section>` : ""}${cu.length ? `<section class="nm-d"><h2>Phòng em đã vào</h2><div>${cu.map(the).join("")}</div></section>` : ""}
      ${daCai() ? "" : `<button class="nm-cai" ${caiDc || iosCai() ? "" : "hidden"}>${L360.icon("download")} Thêm biểu tượng 360° Arena vào máy, lần sau mở là nhập mã ngay</button>`}`);
    CD.apply("vutru");
    show3d(TD.look, "vay");
    bindMe(() => codeForm());
    const el = u.$("#ma");
    if (innerWidth > 700) el.focus();
    // Gõ đủ 6 số thì tự tách 3–3 cho dễ nhìn
    el.oninput = () => { const v = el.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6); el.value = /[A-Z]/.test(v) ? v.slice(0, 5) : v.length > 3 ? `${v.slice(0, 3)} ${v.slice(3)}` : v; };
    u.$("#f").onsubmit = (ev) => {
      ev.preventDefault();
      const v = el.value.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
      if (/^[A-Z0-9]{5}$/.test(v) && /[A-Z]/.test(v)) return void (location.href = `hocsinh.html?phong=${v}`); // mã lớp học của Lesson 360°
      ma = v.replace(/\D/g, "");
      if (ma.length !== 6) return codeForm("Mã phòng gồm đúng 6 chữ số.");
      history.replaceState(null, "", "arenachoi.html" + A.qs(ma));
      connect();
    };
    const c = u.$(".nm-cai");
    if (c)
      c.onclick = async () => {
        if (caiDc) return caiDc.prompt(), (caiDc = null), void (c.hidden = true);
        u.modal(`<h2>Thêm 360° Arena vào màn hình chính</h2><ol class="nm-ios"><li>Bấm nút <b>Chia sẻ</b> của Safari (ô vuông có mũi tên lên).</li><li>Chọn <b>Thêm vào Màn hình chính</b>.</li><li>Lần sau bấm biểu tượng 360° Arena là tới thẳng ô nhập mã.</li></ol>`);
      };
  }
  // Khối nhân vật: ví xu, đăng nhập, mở tủ đồ
  const me = () => `${TD.member() ? `<p class="ac-w">${TD.xu(TD.c)} <span>đã lưu vào tài khoản Google</span></p>` : `<p class="ac-sub">Đăng nhập Google để giữ xu và mua trang phục. Không đăng nhập vẫn chơi được, nhưng xu không được lưu.</p><button type="button" class="qe-bt td-gg" data-gg><img src="assets/img/google-g.svg" alt="" width="18" height="18"> Đăng nhập Google</button>`}<button type="button" class="ac-btn ghost sm" data-td>${L360.icon("user")} Đổi nhân vật, trang phục</button>`;
  const relog = async () => {
    uid = S.auth.user.uid;
    if (ma.length === 6 && M) await connect();
  };
  const bindMe = (re) => {
    const g = u.$("[data-gg]"), t = u.$("[data-td]");
    if (g) g.onclick = async () => (await TD.login()) && (M ? relog() : ((uid = S.auth.user.uid), re()));
    if (t) t.onclick = () => TD.open({ onDone: () => re(), onLogin: relog });
  };
  let nameV = "", sidV = "", claims = {};
  try {
    nameV = localStorage.getItem("l360:ar-name") || "";
  } catch (e) {}
  function joinForm(e = "") {
    const ls = M.ls && u.entries(M.ls).sort((a, b) => a[0].localeCompare(b[0]));
    wrap("join", `<section class="ac-card"><p class="ac-kick">${A.MODES[M.mode].ten}${M.cls ? " · Lớp " + u.esc(M.cls) : ""}</p><h1>${u.esc(M.title)}</h1>
      <form id="f">${ls ? `<p class="ac-lb">Chọn tên của em</p><div class="ac-names">${ls.map(([k, n]) => `<button type="button" data-sid="${k}" class="${sidV === k ? "on" : ""}" ${claims[k] && claims[k] !== uid ? "disabled" : ""}>${u.esc(n)}</button>`).join("")}</div>` : `<label class="ac-lb" for="nm">Tên của em</label><input id="nm" class="ac-in" maxlength="24" autocomplete="off" placeholder="Ví dụ: Minh Anh 10A2" value="${u.esc(nameV)}">`}
      <div class="ac-me"><div class="nv3" id="nv3"></div><div>${me()}</div></div>
      <p class="ac-err" role="alert">${u.esc(e)}</p><button class="ac-btn" ${ls && !sidV ? "disabled" : ""}>Vào phòng chờ</button></form></section>`);
    const nm = u.$("#nm");
    if (nm) nm.oninput = () => (nameV = nm.value);
    show3d(TD.look, "vay");
    bindMe(() => joinForm());
    u.$$("[data-sid]").forEach((b) => (b.onclick = () => ((sidV = b.dataset.sid), joinForm())));
    u.$("#f").onsubmit = async (ev) => {
      ev.preventDefault();
      const name = ls ? M.ls[sidV] : nameV.replace(/\s+/g, " ").trim().slice(0, 24);
      if (!name) return joinForm(ls ? "Em chọn tên của mình nhé." : "Em nhập tên của mình nhé.");
      if (!ls && A.badName(name)) return joinForm("Tên này không phù hợp. Em dùng tên thật để thầy cô nhận ra nhé.");
      try {
        if (!ls) localStorage.setItem("l360:ar-name", name);
      } catch (e2) {}
      try {
        if (ls) await S.set(A.p(ma, `claims/${sidV}`), uid);
        const v = { name, av: TD.look, try: 1, at: S.TS, dev: device() };
        if (ls) v.sid = sidV;
        await S.set(A.p(ma, `p/${uid}`), v);
        play("join");
      } catch (e3) {
        console.warn(e3);
        if (ls) claims = (await S.get(A.p(ma, "claims")).catch(() => null)) || {};
        joinForm(ls ? "Tên này đã có bạn chọn. Em chọn đúng tên của mình, hoặc báo thầy cô." : "Chưa vào được phòng. Em thử lại nhé.");
      }
    };
  }
  const device = () => {
    const a = navigator.userAgent;
    const ipad = /iPad/.test(a) || (/Macintosh/.test(a) && navigator.maxTouchPoints > 1);
    return ipad ? "iPad" : /iPhone/.test(a) ? "iPhone" : /Android/.test(a) ? (/Mobile/.test(a) ? "Điện thoại Android" : "Máy tính bảng Android") : /Windows/.test(a) ? "Windows" : /Mac/.test(a) ? "Mac" : /CrOS/.test(a) ? "Chromebook" : "Khác";
  };

  async function connect() {
    offs.forEach((f) => f());
    offs = [];
    loaded = false;
    wrap("msg", `<section class="ac-card center"><p>Đang kết nối…</p></section>`);
    const m0 = await S.get(A.p(ma, "meta")).catch(() => null);
    if (!m0) return codeForm("Không tìm thấy phòng này. Em kiểm tra lại mã nhé.");
    if ((m0.cfg || {}).paper) return codeForm("Phiên này trả lời bằng thẻ QR, em không cần vào bằng máy.");
    // Còn suất thì dùng kết nối thường trực (tức thời và nhẹ nhất), hết suất thì hỏi máy chủ định kì theo nhịp T bên dưới.
    if (S.live && !A.isOver(m0) && m0.kind !== "home") await S.live(m0.pace !== "gv");
    // Nhịp hỏi thay đổi theo lúc: chờ bắt đầu thì dày, đang làm bài thì thưa, xong rồi thì rất thưa. Đây là phần tốn dung lượng nhất của cả trận.
    let het = 0;
    const T = () => {
      if (!M || C.lock || M.status === "pause") return 2500;
      if (over()) return (het = het || Date.now()), Date.now() - het < 45000 ? 3000 : 90000;
      if (M.kind === "home") return 90000;
      if (M.status === "wait") return 2500;
      if (M.pace === "gv") return (ST.open || {})[ST.i] === 1 && !ANS[ST.i] ? 2600 : 1200;
      return DONE ? 7000 : 5000;
    };
    // Trạng thái chung thường tới qua dấu v; hai nhánh này chỉ hỏi lại thưa để phòng khi sót dấu
    const T2 = () => (M && M.kind === "home" ? 240000 : M && M.pace === "gv" ? 20000 : 75000);
    M = m0;
    CD.apply(cfg().th || "vutru", { calm: M.mode === "thi" || cfg().calm });
    if (M.ls) claims = (await S.get(A.p(ma, "claims")).catch(() => null)) || {};
    P = await S.get(A.p(ma, `p/${uid}`)).catch(() => null);
    if (P) await loadMine();
    try {
      flags = new Set(JSON.parse(localStorage.getItem(`l360:ar-f:${ma}`) || "[]"));
    } catch (e) {}
    const on = (sub, cb, every) => offs.push(S.on(A.p(ma, sub), cb, every));
    let vOld = null;
    on("meta", (v) => {
      const was = M && M.status;
      M = v;
      if (!v) return msg("vetinh", "Phòng đã đóng", "Thầy cô đã đóng phòng này.");
      if (was !== v.status && v.status === "run") play("start");
      tickView(true);
    }, T2);
    on("state", (v) => ((ST = v || {}), tickView()), T2);
    on(`ctl/${uid}`, (v) => {
      const o = C;
      C = v || {};
      // Dấu v đổi: trạng thái chung vừa đổi, tải lại các nhánh liên quan
      if (S.light && C.v !== vOld) {
        const a = String(vOld || "").split("."), b = String(C.v || "").split(".");
        vOld = C.v;
        // Dấu riêng cho một em (nộp hộ, mời ra) không có dấu chấm: tải lại tất cả
        S.pull(!b[1] ? /\/(meta|state)$|\/p\/|\/done\// : a[1] === b[1] ? /\/state$/ : /\/(meta|state)$/);
      }
      if (S.light && (C.bd != null) !== (o.bd != null)) S.pull(/\/aw\//);
      if (C.goi && C.goi !== o.goi && S.now() - C.goi < 25000) {
        u.toast("Thầy cô mời em trả lời!", "ok", 7000);
        play("award");
        navigator.vibrate && navigator.vibrate([200, 90, 200]);
      }
      // Dấu là giờ gửi: vào phòng sau hoặc tải lại trang thì bỏ qua biểu cảm đã cũ
      if (C.e && C.e !== o.e && S.now() - parseInt(C.e, 36) < 9000) nhanEm(C.e);
      // Chỉ có biểu cảm mới thì không cần vẽ lại màn hình
      if ((o.e !== C.e || o.d !== C.d) && JSON.stringify(Object.assign({}, o, { e: 0, d: 0 })) === JSON.stringify(Object.assign({}, C, { e: 0, d: 0 }))) return;
      const res = page === "res" && !C.kick && !C.lock === !o.lock;
      if (!res) tickView(true);
      else if (C.r !== o.r || C.bd !== o.bd) draw();
    }, T);
    on(`done/${uid}`, (v) => {
      const d = u.get(v || {}, String(tr)) || 0;
      if (d && !DONE && P) ((DONE = d), tickView(true));
    });
    if (M.mode === "toc") on(`aw/${uid}`, async (v) => {
      AW = v;
      if (v && !got) got = await TD.claim(ma, v);
      if (page === "res") draw();
    });
    on(`viol/${uid}`, (v) => ((V = v || {}), guard.sync()));
    on(`p/${uid}`, async (v) => {
      const nt = v && P && v.try !== P.try;
      const nw = v && !P;
      P = v;
      if (nw || nt) await loadMine();
      if (nw || nt || !v) tickView(true);
    });
    loaded = true;
    draw();
  }
  let presence = null;
  async function loadMine() {
    tr = P.try || 1;
    const [a, s, d, g, w] = await Promise.all([`ans/${uid}`, `st/${uid}`, `done/${uid}`, `gr/${uid}`, `pw/${uid}`].map((x) => S.get(A.p(ma, x)).catch(() => null)));
    const m = u.get(a || {}, String(tr)) || {};
    ANS = {};
    AN2 = {};
    u.entries(m).forEach(([i, x]) => (Number(i) >= A.L2 ? (AN2[i - A.L2] = x) : (ANS[i] = x)));
    AA = a || {};
    WR = null;
    G0 = 0;
    if (A.va(M) && tr > 1)
      try {
        G0 = null;
        const x = JSON.parse(localStorage.getItem(vaK()) || "null");
        if (x && x.tr === tr && x.w.length) (WR = x.w), (G0 = x.g == null ? null : x.g);
      } catch (e) {}
    STT = Object.assign({}, u.get(s || {}, String(tr)) || {});
    stCho = {};
    stMc = Object.fromEntries(Object.keys(STT).map((i) => [i, 1]));
    DONE = u.get(d || {}, String(tr)) || 0;
    GR = u.get(g || {}, String(tr)) || {};
    PW = Object.assign({}, u.get(w || {}, String(tr)) || {});
    K = {};
    keyAll = false;
    fb = null;
    nav = null;
    kTr = 0;
    diemCu = null;
    pick = null;
    gcTai();
    if (!presence && !over()) presence = S.presence(A.p(ma, `on/${uid}`), PR);
  }
  async function loadQ() {
    if (qLoading) return;
    qLoading = true;
    try {
      if (M.pace === "gv") {
        for (const i of Object.keys(ST.open || {})) if (!Q[i]) Q[i] = A.norm((await S.get(A.p(ma, `q/${i}`))) || {});
      } else if (!Object.keys(Q).length) {
        const v = (await S.get(A.p(ma, "q"))) || {};
        u.entries(v).forEach(([i, q]) => (Q[i] = A.norm(q)));
      }
      err = "";
    } catch (e) {
      console.warn(e);
      err = "Chưa tải được câu hỏi. Em kiểm tra mạng rồi thử lại.";
    }
    qLoading = false;
    draw();
  }

  /* ---------- Lượt chơi xen giữa các câu ----------
     Cứ trả lời vài câu, em được chơi một lượt; đúng nhiều thì có nhiều mạng (hoặc mìn phá đá, gợi ý ghép tranh). Điểm chơi cộng vào điểm trận, không tính vào điểm bài.
     GC: n – số câu đã làm ở lượt gần nhất, d – số câu đúng khi đó, s – thành tích (mét, khối…), p – điểm cộng, luu – chỗ đang chơi dở */
  const G00 = { n: 0, d: 0, s: 0, p: 0, lan: 0, luu: null };
  let GC = Object.assign({}, G00), gcDang = false;
  const PR = { d: 1 };
  const gcK = () => `l360:ar-gc:${ma}:${uid}`;
  const gcTai = () => { GC = Object.assign({}, G00); try { const x = JSON.parse(localStorage.getItem(gcK()) || "null"); if (x) GC = Object.assign(GC, x, x.tr === tr ? {} : { n: 0, d: 0 }); } catch (e) {} if (GC.lan) PR.g = { s: GC.s, p: GC.p }; };
  const gcTro = () => (L360.CHOI && L360.CHOI.TRO[A.kc(M)]) || null;
  let gcHong = false;
  const gcSo = () => Math.max(2, Number(cfg().gk) || 4);
  // Còn bao nhiêu giây của cả trận
  const conLai = () => { const t = Number(cfg().total) || 0, t0 = Math.max(ST.t0 || 0, ST.go || 0); return t && t0 && M.kind === "live" ? t * 60 + (Number(ST.moreAll) || 0) - (S.now() - t0) / 1000 : 9999; };
  const gcDen = (cuoi) => {
    if (cfg().gm === 0 || L360.cfg.gm === 0 || M.mode !== "toc" || M.pace === "gv" || cfg().calm || !biet() || !gcTro() || gcHong || conLai() < 14) return false;
    const n = order().filter((i) => xongCau(i)).length - GC.n;
    return n >= gcSo() || (cuoi && n >= 2);
  };
  let lbLuc = 0;
  const layLB = async () => { lbLuc = Date.now(); const v = A.lbMo(await S.get(A.p(ma, "lb")).catch(() => null), uid); return v && (LB = v); };
  async function choi() {
    gcDang = true;
    const n = order().filter((i) => xongCau(i)).length, d = tinh().dung, kc = A.kc(M);
    let kq = null;
    try {
      const ban = ((await layLB()) || []).filter((x) => x && x.u !== uid && x.g != null).map((x) => ({ u: x.u, n: x.n, a: x.a, s: Number(x.g) || 0, t: x.t }));
      const con = order().length - n;
      kq = await L360.CHOI.mo({ kc, av: P.av, ten: A.show(M, uid, P), uid, seed: ma, ma, dung: Math.max(0, d - GC.d), cau: n - GC.n, luu: GC.luu, ban, doi: C.tm, th: cfg().th, lan: GC.lan, het: conLai, tieng: !mute, tiep: con > 0 ? "Trả lời tiếp" : "Xem kết quả" });
    } catch (e) {
      console.warn(e);
      gcHong = true; // máy không dựng được trò chơi: từ câu sau chỉ trả lời, không mời chơi nữa
    }
    GC = Object.assign({}, GC, { tr, n, d, lan: GC.lan + 1 }, kq ? { s: kq.tong, luu: kq.luu || null, p: GC.p + Math.max(0, Math.min(1200, Math.round(kq.s * (gcTro().diem || 1)))) } : {});
    try {
      localStorage.setItem(gcK(), JSON.stringify(GC));
    } catch (e) {}
    PR.g = { s: GC.s, p: GC.p };
    S.set(A.p(ma, `on/${uid}/g`), PR.g).catch(() => {});
    gcDang = false;
    draw();
  }

  /* ---------- Vẽ theo trạng thái ---------- */
  let sigOld = "";
  // Chỉ vẽ lại khi trạng thái chung đổi, để không mất chữ học sinh đang gõ.
  function tickView(force) {
    if (!loaded) return;
    const s = JSON.stringify([M && M.status, M && M.review, ST.i, ST.open, ST.more, ST.moreAll, C.kick, C.lock, C.more, C.tm, !!P, DONE]);
    if (s === sigOld && !force) return;
    if (s === sigOld && /^(exam|play)/.test(page)) return;
    sigOld = s;
    draw();
  }
  function draw() {
    if (!loaded || !M) return;
    // Đang trong lượt chơi: hết trận, tạm dừng hoặc bị mời ra thì kết thúc lượt trước rồi mới vẽ màn mới
    if (gcDang) {
      if (over() || C.kick || M.status === "pause" || !P) L360.CHOI.dang && L360.CHOI.dang.dung();
      return;
    }
    if (C.kick) return msg("cua", "Em đã được mời ra khỏi phòng", "Em gặp thầy cô để được vào lại nhé.");
    nhoPhong();
    if (!P) return over() ? msg("co", "Phiên này đã kết thúc", "Mã phòng không còn hiệu lực.", `<a class="ac-btn" href="arenachoi.html">Nhập mã khác</a>`) : page === "join" && u.$(".ac.join form") ? undefined : joinForm(); // đang gõ tên thì không vẽ lại, tránh mất chữ và đóng bàn phím
    if (DONE || over()) {
      guard.stop();
      return result();
    }
    const wait = M.status === "wait" || (M.start && S.now() < M.start);
    if (wait) return lobby();
    // Đếm ngược cùng màn chiếu
    const go = M.kind === "live" && M.status === "run" && ST.go ? ST.go - S.now() : 0;
    if (!begun && go > 150 && go < 6000) { // đã vào câu hỏi thì không quay lại đếm ngược, kể cả khi đồng hồ được chỉnh lại
      const n = Math.ceil(go / 1000);
      demNguoc(n > 3 ? "Sẵn sàng" : n);
      return void setTimeout(draw, go - (n - 1) * 1000 + 30);
    }
    // Biết trận đã chạy nhưng giờ bắt đầu chưa kịp về máy: giữ màn chờ, đừng hiện câu hỏi rồi lại đếm ngược
    if (!begun && M.kind === "live" && M.mode === "toc" && !cfg().calm && !ST.t0 && Date.now() - (choGo || (choGo = Date.now())) < 5000) {
      demNguoc("Sẵn sàng");
      return void setTimeout(draw, 1200);
    }
    // Trận trực tiếp không giám sát màn hình thì vào thẳng câu hỏi, đỡ một lần bấm
    if (!begun && M.kind === "live" && M.mode === "toc" && !cfg().guard) begun = true;
    if (!begun) return ready();
    if (M.status === "pause") return msg("nghi", "Tạm dừng", "Cả lớp nhìn lên bảng nghe thầy cô nhé.");
    if (M.pace === "gv" ? Object.keys(ST.open || {}).some((i) => !Q[i]) : !Object.keys(Q).length) {
      if (err) return msg("song", "Chưa tải được", err, `<button class="ac-btn" onclick="location.reload()">Thử lại</button>`);
      wrap("msg", `<section class="ac-card center"><p>Đang tải câu hỏi…</p></section>`);
      return void loadQ();
    }
    // Mở lại giữa chừng: tải lại đáp án của những câu em đã trả lời để tính điểm, chuỗi đúng và vật phẩm
    if (biet() && kTr !== tr) {
      const t = tr, thieu = Object.keys(ANS).filter((i) => !K[i] && (M.pace !== "gv" || (ST.open || {})[i] === 2));
      kTr = tr;
      if (thieu.length) return void Promise.all(thieu.map(getKey)).then(() => t === tr && draw());
    }
    if (M.pace === "gv") return gvView();
    if (M.mode === "thi") return exam();
    return race();
  }
  // Thả biểu cảm: bay trên máy mình ngay, màn chiếu nhận rồi gửi tiếp tới máy các bạn (nhánh ctl/<em>/e)
  const emBar = () => (M.kind === "live" && cfg().em ? `<div class="ac-em" role="group" aria-label="Thả biểu cảm">${u.entries(A.EM).map(([k, e]) => `<button type="button" data-em="${k}">${e}</button>`).join("")}</div>` : "");
  let emT = 0, emN = 0;
  const bay = (k, ten, x, tre = 0) => {
    if (!A.EM[k] || emN > 40) return;
    emN++;
    const e = u.html(`<div class="ac-bay" style="left:${x == null ? 8 + Math.random() * 84 : x}vw;--d:${((Math.random() - 0.5) * 90).toFixed(0)}px;--c:${(46 + Math.random() * 30).toFixed(0)}vh;animation-delay:${tre}ms">${A.EM[k]}${ten ? `<span>${u.esc(ten)}</span>` : ""}</div>`);
    document.body.appendChild(e);
    setTimeout(() => (e.remove(), emN--), 3300 + tre);
  };
  // Nhận biểu cảm của các bạn: "dấu|loại~em~tên,…". Chỉ hiện ở phòng chờ và màn kết quả để không che câu hỏi.
  const nhanEm = (v) => {
    if (!cfg().em || document.hidden || !/^(lobby|res|msg)$/.test(page)) return;
    String(v).split("|")[1].split(",").forEach((x, i) => {
      const [k, id, ten] = x.split("~");
      if (id !== uid.slice(-6)) bay(k, ten, null, i * 160);
    });
  };
  const bindEm = () =>
    u.$$("[data-em]").forEach((b) => (b.onclick = () => {
      if (Date.now() - emT < 750) return;
      emT = Date.now();
      live && live.act({ tim: "nhay", vo: "nhay", lua: "xoay", sao: "xoay" }[b.dataset.em] || "vay");
      const r = b.getBoundingClientRect(), x = ((r.left + r.width / 2) / innerWidth) * 100;
      [0, 1, 2].forEach((i) => bay(b.dataset.em, "", Math.max(6, Math.min(94, x + (i - 1) * 5)), i * 110));
      navigator.vibrate && navigator.vibrate(12);
      S.set(A.p(ma, `em/${uid}`), { k: b.dataset.em, t: S.TS }).catch((er) => console.warn(er));
    }));
  // Tên lặp lại cho kín vòng tròn dưới chân nhân vật
  const tenVong = (n) => { const m = u.esc(n), k = Math.max(1, Math.floor(60 / (n.length + 3))); return Array(k).fill(m + " ✦ ").join(""); };
  function lobby() {
    const w = M.start && S.now() < M.start;
    const k = M.kind === "live" ? A.kc(M) : "", vp = cfg().pw === 2 && M.pace !== "gv" ? u.entries(A.PW) : [];
    wrap("lobby", `<div class="cho-t">${M.mode === "thi" || k ? `<img src="${k ? A.LGO(k) : "assets/arena/lg-thi.webp"}" alt="${k ? A.KC[k].ten : "Phòng Thi"}">` : ""}<p>${u.esc(M.title)}</p><span>${M.n} câu${M.cls ? ` · Lớp ${u.esc(M.cls)}` : ""}</span></div>
      <div class="cho-n"><img class="cho-b" src="assets/arena/do-be.svg" alt=""><div class="nv3 big" id="nv3"></div><div class="cho-v3" aria-hidden="true"><svg viewBox="-300 -300 600 600"><path id="vt" fill="none" d="M0 262A262 262 0 1 1 .1 262"/><text textLength="1630" lengthAdjust="spacing"><textPath href="#vt" textLength="1630">${tenVong(A.show(M, uid, P))}</textPath></text></svg></div></div>
      <div class="cho-g"><h1>${u.esc(A.show(M, uid, P))}</h1>${C.tm != null && cfg().team ? `<p class="ac-tm">${A.team(C.tm)}</p>` : ""}<p class="cho-w">${w ? `Bài mở lúc <b>${u.fmtDateTime(M.start)}</b>` : `Chờ thầy cô bắt đầu <span class="ac-dots"><i></i><i></i><i></i></span>`}</p>
      ${!begun && cfg().guard ? `<button class="ac-btn" id="go">Sẵn sàng</button><p class="ac-sub">Bấm để mở toàn màn hình trước khi bắt đầu.</p>` : ""}
      <div class="cho-d"><button class="ac-btn ghost sm" data-td>${L360.icon("user")} Trang phục</button>${k ? `<button class="ac-btn ghost sm" id="luat">${L360.icon("info")} Luật chơi</button>` : ""}</div>
      ${vp.length ? `<div class="cho-v"><p>Đúng ${A.PWN} câu, em nhận một món</p><div>${vp.map(([x, p]) => `<figure title="${p[1]}"><img src="assets/arena/vp-${x}.svg" alt=""><figcaption>${p[0]}</figcaption></figure>`).join("")}</div></div>` : ""}</div>${M.mode === "toc" ? emBar() : ""}`);
    show3d(P.av, "nhay");
    bindEm();
    const g = u.$("#go");
    if (g) g.onclick = begin;
    if (u.$("#luat")) u.$("#luat").onclick = () => u.modal(`<div class="ac-luat"><img src="${A.LGO(k)}" alt=""><h2>Luật chơi ${A.KC[k].ten}</h2><ol>${A.KC[k].luat.map((x) => `<li>${x}</li>`).join("")}${cfg().gm !== 0 && L360.cfg.gm !== 0 && M.mode === "toc" && M.pace !== "gv" && !cfg().calm && gcTro() ? `<li>Sau mỗi ${gcSo()} câu, em tự điều khiển nhân vật chơi một lượt để ghi thêm.</li>` : ""}</ol>${vp.length ? `<h3>Vật phẩm: đúng ${A.PWN} câu được một món</h3><div class="ac-lvp">${vp.map(([x, p]) => `<div><img src="assets/arena/vp-${x}.svg" alt=""><p><b>${p[0]}</b>${p[1]}</p></div>`).join("")}</div>` : ""}</div>`);
    const td = u.$("[data-td]");
    if (td) td.onclick = () => TD.open({ onDone: async (c) => { await S.set(A.p(ma, `p/${uid}/av`), c).catch(() => {}); P.av = c; draw(); }, onLogin: relog });
    if (w) setTimeout(() => page === "lobby" && draw(), Math.min(30000, M.start - S.now() + 500));
  }
  function ready() {
    const g = cfg().guard;
    wrap("ready", `<section class="ac-card center san"><div class="nv3" id="nv3"></div><h1>${u.esc(M.title)}</h1><p>${M.n} câu${cfg().total ? ` · ${cfg().total} phút` : ""}${WR ? ` · sửa ${WR.length} câu sai` : tr > 1 ? ` · lượt ${tr}` : ""}</p>
      ${g ? `<ul class="ac-rules"><li>Bài làm mở toàn màn hình.</li><li>Rời màn hình sẽ được ghi lại và báo ngay cho thầy cô.</li>${cfg().act === "nop" ? `<li>Rời ${cfg().nv || 3} lần: bài tự nộp.</li>` : cfg().act === "khoa" ? `<li>Rời ${cfg().nv || 3} lần: bài bị khoá chờ thầy cô mở.</li>` : ""}${guard.canFs() ? "" : `<li>Máy này không mở được toàn màn hình: em giữ nguyên trang, không chuyển ứng dụng.</li>`}</ul>` : ""}
      <button class="ac-btn" id="go">${Object.keys(ANS).length ? "Làm tiếp" : "Bắt đầu"}</button></section>`);
    show3d(P.av, "vay");
    u.$("#go").onclick = begin;
  }
  function begin() {
    begun = true;
    snd && snd.unlock && snd.unlock();
    if (cfg().guard) guard.start();
    draw();
  }

  /* ---------- Gửi câu trả lời ---------- */
  // stCho: lệnh ghi mốc bắt đầu còn đang gửi; stMc: mốc của câu này đã là giờ máy chủ
  let stCho = {}, stMc = {};
  const seen = (i) => {
    if (STT[i] || ANS[i] || M.pace === "gv") return;
    STT[i] = S.now();
    const t0 = tr;
    stCho[i] = S.set(A.p(ma, `st/${uid}/${tr}/${i}`), S.TS).then((t) => { if (typeof t === "number" && tr === t0) (STT[i] = t), (stMc[i] = 1); }).catch(() => {});
  };
  const ghi = (i, a) => (i >= A.L2 ? (AN2[i - A.L2] = a) : (ANS[i] = a));
  async function send(i, v) {
    busy = true;
    try {
      const r = await S.set(A.p(ma, `ans/${uid}/${tr}/${i}`), { v: String(v), t: S.TS });
      ghi(i, r && typeof r.t === "number" ? { v: String(v), t: r.t, mc: 1 } : { v: String(v), t: S.now() });
      busy = false;
      return true;
    } catch (e) {
      busy = false;
      // Mạng chập chờn: có thể máy chủ đã nhận mà máy không thấy phản hồi
      const a = S.light ? await S.get(A.p(ma, `ans/${uid}/${tr}/${i}`)).catch(() => null) : null;
      if (a && a.v === String(v)) return ghi(i, a), true;
      console.warn(e);
      u.toast(C.lock ? "Bài đang bị khoá, em chờ thầy cô mở nhé." : over() ? "Đã hết giờ làm bài." : "Chưa gửi được câu trả lời. Em kiểm tra mạng rồi bấm lại.", "bad", 3500);
      return false;
    }
  }
  const getKey = async (i) => K[i] || (K[i] = await S.get(A.p(ma, `key/${i}`)).catch(() => null));
  async function finish(why) {
    if (DONE) return;
    try {
      await S.set(A.p(ma, `done/${uid}/${tr}`), S.TS).catch(async (e) => {
        if (!S.light || !(await S.get(A.p(ma, `done/${uid}/${tr}`)).catch(() => 0))) throw e;
      });
      DONE = S.now();
      fb = null;
      if (why) u.toast(why, "", 4000);
      play("award");
      draw();
    } catch (e) {
      u.toast("Chưa nộp được bài. Em kiểm tra mạng rồi thử lại.", "bad", 4000);
    }
  }

  // Hết giờ mà không khoá câu: em vẫn làm tiếp, điểm thấp hơn
  const lateNote = () => {
    const b = u.$(".ac-qbox");
    if (b && !u.$(".ac-late")) b.insertAdjacentHTML("beforeend", `<p class="ac-late" role="status">Hết giờ tính điểm nhanh. Em vẫn trả lời được, điểm thấp hơn.</p>`);
  };
  // Đếm ngược: dải số ngang giữa màn, nhân vật nhảy chờ, một mẹo làm bài ở dưới
  const MEO = ["Đọc hết câu hỏi rồi mới chọn, đừng vội bấm theo từ đầu tiên em thấy.", "Loại dần phương án chắc chắn sai, phần còn lại sẽ dễ hơn.", "Để ý các chữ “không”, “chưa”, “duy nhất” trong câu hỏi.", "Đúng liên tiếp được cộng thêm điểm chuỗi.", "Trên máy tính, em bấm phím 1 đến 4 để chọn đáp án cho nhanh.", "Sai một câu không sao, đọc phần giải thích rồi làm tiếp."];
  const demNguoc = (n) => {
    wrap("msg dn", `<div class="dn-b"><b class="ar-num" data-k="${n}">${n}</b></div><div class="nv3 dn-n" id="nv3"></div><p class="dn-m"><b>Mẹo</b><span>${MEO[u.hash(ma + uid) % MEO.length]}</span></p>`);
    if (!cfg().calm && M.mode === "toc") show3d(P.av, "nhay");
  };
  // Cô bật tiếp sức cho cả lớp: thẻ nhân điểm ở góc trên cho tới khi hết giờ
  setInterval(() => {
    const b = M && M.status === "run" && /^play/.test(page) ? A.boostNow(ST, S.now()) : null;
    let e = u.$(".ac-bo");
    if (!b) return void (e && e.remove());
    if (!e) {
      e = u.html(`<div class="ac-bo" role="status"><b></b><span>cả lớp</span><em class="ar-num"></em></div>`);
      document.body.appendChild(e);
      play("award");
    }
    e.firstElementChild.textContent = `x${String(b.k).replace(".", ",")} điểm`;
    e.lastElementChild.textContent = Math.max(0, Math.ceil((b.t + b.d * 1000 - S.now()) / 1000));
  }, 400);

  /* ---------- Đồng hồ ---------- */
  let clk = 0;
  function clock(t0, lim, onEnd) {
    clearInterval(clk);
    const el = u.$("#clk"), br = u.$("#clkb");
    if (!lim || !el) return;
    let fired = false;
    const f = () => {
      if (!document.body.contains(el)) return clearInterval(clk);
      const left = lim - (S.now() - t0) / 1000;
      el.textContent = lim >= 100 ? fmt(left) : String(Math.max(0, Math.ceil(left)));
      if (br) br.style.width = Math.max(0, Math.min(100, (left / lim) * 100)) + "%";
      el.classList.toggle("low", left <= Math.min(10, lim * 0.2));
      if (left <= 0 && !fired) {
        fired = true;
        clearInterval(clk);
        onEnd && onEnd();
      }
    };
    f();
    clk = setInterval(f, 200);
  }
  // Gắn sự kiện chọn đáp án; onNow: gửi ngay khi chạm (trắc nghiệm 1 đáp án)
  function bindPick(q, onChange, single) {
    u.$$(".ar-opt").forEach((b) => {
      b.onclick = () => {
        const o = b.dataset.o;
        if (q.type === "multi") {
          const s = new Set(String(pick || "").split(",").filter((x) => x !== ""));
          s.has(o) ? s.delete(o) : s.add(o);
          pick = [...s].map(Number).sort((a, c) => a - c).join(",");
          b.classList.toggle("on", s.has(o));
        } else {
          pick = o;
          u.$$(".ar-opt").forEach((x) => x.classList.toggle("on", x === b));
        }
        onChange(single && (q.type === "mcq" || q.type === "khaosat"));
      };
    });
    u.$$("[data-tf]").forEach((b) => {
      b.onclick = () => {
        const a = (String(pick || "") + "????????").slice(0, q.opts.length).split("");
        a[b.dataset.tf] = b.dataset.x;
        pick = a.join("");
        u.$$(`[data-tf="${b.dataset.tf}"]`).forEach((x) => x.classList.toggle("on", x === b));
        onChange(false);
      };
    });
    // Đám mây từ: ba ô, ghép bằng dấu gạch đứng
    const tu = u.$$("[data-tu]");
    tu.forEach((e, k) => {
      e.oninput = () => ((pick = tu.map((x) => x.value.replace(/\|/g, " ").trim()).filter(Boolean).join("|")), onChange(false));
      e.onkeydown = (ev) => ev.key === "Enter" && (tu[k + 1] && !tu[k + 1].value && e.value.trim() && k < 2 ? tu[k + 1].focus() : u.$("#send") && !u.$("#send").disabled && u.$("#send").click());
    });
    if (tu[0] && single && !("ontouchstart" in window)) tu[0].focus({ preventScroll: true });
    const inp = u.$(".ar-in");
    if (inp) {
      inp.oninput = () => ((pick = inp.value), onChange(false));
      inp.onkeydown = (e) => e.key === "Enter" && u.$("#send") && !u.$("#send").disabled && u.$("#send").click();
      if (single && !("ontouchstart" in window)) inp.focus({ preventScroll: true });
    }
    // Sắp xếp, ghép cặp: vẽ lại riêng phần trả lời
    if (q.type === "sapxep" || q.type === "ghep") {
      const first = u.$(".ar-hint"), box = document.createElement("div");
      first.before(box);
      while (box.nextElementSibling && box.nextElementSibling.matches(".ar-hint,.ar-sx,.ar-gh,.ar-gr")) box.append(box.nextElementSibling);
      let gc = null;
      const re = (now) => {
        box.innerHTML = A.answers(q, { v: pick, cur: gc });
        on();
        now && onChange(false);
      };
      const on = () => {
        const cur0 = () => (pick ? String(pick).split(",") : q.type === "ghep" ? q.opts.map(() => "?") : q.opts.map((_, i) => String(i)));
        const move = (a, b) => {
          const l = cur0(), [x] = l.splice(a, 1);
          l.splice(b, 0, x);
          pick = l.join(",");
          re(true);
        };
        u.$$("[data-mv]", box).forEach((b) => (b.onclick = () => {
          const [p, d] = b.dataset.mv.split(",").map(Number);
          move(p, p + d);
        }));
        const li = u.$$(".ar-sx li", box);
        li.forEach((e, p) => (e.onpointerdown = (ev) => {
          if (ev.target.closest("button")) return;
          ev.preventDefault();
          const y0 = ev.clientY;
          let to = p;
          e.setPointerCapture(ev.pointerId);
          e.classList.add("drag");
          e.onpointermove = (m) => {
            e.style.transform = `translateY(${m.clientY - y0}px)`;
            const r = e.getBoundingClientRect(), c = r.top + r.height / 2;
            to = p;
            li.forEach((o, j) => {
              if (o === e) return;
              const z = o.getBoundingClientRect(), mid = z.top + z.height / 2;
              if (j < p && c < mid) to = Math.min(to, j);
              if (j > p && c > mid) to = Math.max(to, j);
            });
          };
          e.onpointerup = e.onpointercancel = () => ((e.onpointermove = null), to !== p ? move(p, to) : ((e.style.transform = ""), e.classList.remove("drag")));
        }));
        u.$$("[data-gl]", box).forEach((b) => (b.onclick = () => ((gc = Number(b.dataset.gl)), re(false))));
        u.$$("[data-gr2]", box).forEach((b) => (b.onclick = () => {
          const l = cur0(), j = b.dataset.gr2, at = gc != null ? gc : l.indexOf("?") < 0 ? 0 : l.indexOf("?");
          l.forEach((x, i) => x === j && (l[i] = "?"));
          l[at] = j;
          pick = l.join(",");
          gc = null;
          re(true);
        }));
      };
      on();
    }
    if (q.type === "phanloai" || q.type === "chotrong") keoTha(q, onChange);
    const t = u.$(".ar-essay");
    if (t) t.oninput = () => ((pick = t.value), onChange(false));
  }
  /* Kéo thả thẻ: phân loại vào nhóm, kéo từ vào chỗ trống. Chạm cũng được: chạm thẻ rồi chạm đích */
  function keoTha(q, onChange) {
    const pl = q.type === "phanloai", dau = u.$(pl ? ".pl" : ".ct-w"), box = document.createElement("div");
    if (!dau) return;
    const h = dau.previousElementSibling;
    box.className = "ktha";
    (h && h.matches(".ar-hint") ? h : dau).before(box);
    while (box.nextElementSibling && box.nextElementSibling.matches(".ar-hint,.pl,.ct-w")) box.append(box.nextElementSibling);
    const n = pl ? q.opts.length : (String(q.q).match(/\[\[\d+\]\]/g) || []).length;
    let gc = null; // thẻ hoặc chỗ trống đang chọn
    const cur0 = () => (pick ? String(pick).split(",") : Array(n).fill("?"));
    const dat = (l) => ((pick = l.every((x) => x === "?") ? "" : l.join(",")), (gc = null), ve(true));
    // i: thẻ, dich: nhóm hoặc chỗ trống ("?" là trả về)
    const tha = (i, dich) => {
      const l = cur0();
      if (pl) l[i] = String(dich);
      else {
        if (!q.dup) l.forEach((x, k) => x === String(i) && (l[k] = "?"));
        if (dich !== "?") l[dich] = String(i);
      }
      dat(l);
    };
    const ve = (now) => {
      box.innerHTML = A.answers(q, { v: pick || null, cur: gc });
      if (!pl) {
        const l = cur0(), nx = gc != null ? gc : l.indexOf("?");
        u.$$(".ar-q .lo").forEach((e, k) => {
          const j = l[k];
          e.className = `lo ${j !== "?" ? "co" : ""} ${k === nx ? "cur" : ""}`;
          e.innerHTML = j === "?" ? `<i>${k + 1}</i>` : A.clean(q.opts[j]);
          e.onclick = () => (j !== "?" ? ((l[k] = "?"), dat(l), (gc = k), ve(false)) : ((gc = k), ve(false)));
        });
      }
      gan();
      now && onChange(false);
    };
    const gan = () => {
      u.$$("[data-pl],[data-ct]", box).forEach((b) => {
        const i = Number(b.dataset.pl != null ? b.dataset.pl : b.dataset.ct);
        b.onpointerdown = (ev) => {
          if (ev.button || b.classList.contains("used")) return;
          const x0 = ev.clientX, y0 = ev.clientY, r = b.getBoundingClientRect();
          let ma = null, toi = null;
          const tim = (e) => { const d = document.elementFromPoint(e.clientX, e.clientY); return d && d.closest(pl ? "[data-nh]" : ".ar-q .lo"); };
          const di = (e) => {
            if (!ma && Math.hypot(e.clientX - x0, e.clientY - y0) < 7) return;
            if (!ma) {
              ma = b.cloneNode(true);
              ma.className += " bay";
              Object.assign(ma.style, { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px", font: getComputedStyle(b).font });
              document.body.appendChild(ma);
              b.classList.add("di");
            }
            ma.style.transform = `translate(${e.clientX - x0}px,${e.clientY - y0}px) rotate(3deg) scale(1.06)`;
            const t = tim(e);
            if (t !== toi) (toi && toi.classList.remove("vao"), (toi = t) && toi.classList.add("vao"));
          };
          const xong = (e) => {
            b.removeEventListener("pointermove", di);
            b.onpointerup = b.onpointercancel = null;
            if (!ma) return;
            ma.remove();
            b.classList.remove("di");
            toi && toi.classList.remove("vao");
            b.dataset.keo = 1;
            setTimeout(() => delete b.dataset.keo, 60);
            if (e.type === "pointerup" && toi) tha(i, pl ? toi.dataset.nh : Number(toi.dataset.lo));
          };
          b.setPointerCapture(ev.pointerId);
          b.addEventListener("pointermove", di);
          b.onpointerup = b.onpointercancel = xong;
        };
        b.onclick = (e) => {
          e.stopPropagation();
          if (b.dataset.keo) return;
          if (pl) return (gc = gc === i ? null : i), ve(false);
          const l = cur0(), at = gc != null ? gc : l.indexOf("?");
          if (at >= 0 && !b.classList.contains("used")) tha(i, at);
        };
      });
      if (pl) u.$$("[data-nh]", box).forEach((s) => (s.onclick = () => gc != null && tha(gc, s.dataset.nh)));
    };
    ve(false);
  }
  const full = (q) => (q.type === "tf" ? pick && !/\?/.test(pick) && pick.length === q.opts.length : q.type === "essay" || q.type === "dien" || q.type === "maytu" ? !!String(pick || "").trim() : /^(ghep|phanloai|chotrong)$/.test(q.type) ? !!pick && !/\?/.test(pick) : pick != null && pick !== "");

  /* ---------- Điểm đang có ---------- */
  const biet = () => M.show >= 1 && !M.edit && M.mode === "toc";
  const cauV = (i) => (AN2[i] || ANS[i] || {}).v;
  const cham = (i) => (K[i] && Q[i] && ANS[i] ? A.ratio(Q[i].type, K[i].k, cauV(i), cfg().tf) : null);
  const tinh = () => {
    const an = {};
    Object.keys(ANS).forEach((i) => {
      if (!K[i] && (Q[i] || {}).type !== "essay") return;
      an[i] = ANS[i];
      if (AN2[i]) an[A.L2 + Number(i)] = AN2[i];
    });
    const g = (x) => ({ [uid]: { [tr]: x } });
    return A.run({ code: ma, meta: M, q: Q, key: K, state: ST, ans: g(an), st: g(STT), gr: g(GR), pw: g(PW), ctl: { [uid]: C } }, uid, tr);
  };
  // Vòng sửa câu sai: câu sửa đúng được nửa số điểm, cộng vào điểm vòng trước
  const lamLai = () => A.va(M) && tr > 1;
  const diemCau = (r, i) => (r.items[i] ? (lamLai() ? Math.round(r.items[i].pts / 2) : r.items[i].pts) : 0);
  const tong = (r = tinh()) => (G0 || 0) + (GC.p || 0) + r.items.reduce((s, _, i) => s + diemCau(r, i), 0);
  let diemCu = null;
  // Thanh trên cùng: từng câu đúng sai, số câu, điểm tổng, đồng hồ
  const hd = (i, lim) => {
    const ord = M.pace === "gv" ? Array.from({ length: M.n }, (_, x) => x) : order(), r = biet() ? tinh() : null;
    const seg = ord.length <= 40
      ? `<div class="ac-seg" aria-hidden="true">${ord.map((x) => { const it = r && r.items[x]; return `<i class="${!ANS[x] ? "" : !it || it.r == null ? "da" : it.r === 1 ? "ok" : it.r > 0 ? "mid" : "no"}${x === i ? " cur" : ""}"></i>`; }).join("")}</div>`
      : `<div class="ac-prog"><span style="width:${u.pct(ord.filter((x) => ANS[x]).length, ord.length)}%"></span></div>`;
    const d = r ? tong(r) : 0;
    return bar(`${r ? `<span class="ac-diem" title="Điểm của em"><i aria-hidden="true">★</i><b id="diem" data-d="${d}" aria-label="${d} điểm">${(diemCu == null ? d : diemCu).toLocaleString("vi-VN")}</b></span>` : ""}${seg}`, lim ? `<span class="ac-clk" id="clk"></span>` : "");
  };
  const chayDiem = () => {
    const e = u.$("#diem");
    if (!e) return;
    const b = Number(e.dataset.d), a = diemCu == null ? b : diemCu;
    diemCu = b;
    const viet = (x) => (e.textContent = Math.round(x).toLocaleString("vi-VN"));
    if (a === b || cfg().calm) return viet(b);
    e.parentNode.classList.add("len");
    const t0 = performance.now();
    const f = (t) => {
      if (!e.isConnected) return;
      const k = Math.max(0, Math.min(1, (t - t0) / 650));
      viet(a + (b - a) * (1 - Math.pow(1 - k, 3)));
      k < 1 && requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  };

  /* ---------- Vật phẩm ---------- */
  const pwCo = () => cfg().pw && !pwOff && M.mode === "toc" && M.pace !== "gv" && (cfg().pw !== 2 || biet());
  const pwN = () => (cfg().pw === 2 ? tinh().dung : Object.keys(ANS).length);
  const co5 = () => u.vals(Q).some((q) => q.h != null);
  const pwInv = () => (pwCo() ? A.pwLeft(A.pwGrant(ma, uid, tr, pwN(), M, co5()), Object.values(PW)) : []);
  // Chìa mở 50:50 nằm trong đáp án của những câu em đã trả lời
  const chia = () => (u.vals(K).find((k) => k && k.x) || {}).x;
  const dung = (k, q) => q.type !== "essay" && !A.ks(q.type) && (k !== "bang" || cfg().pw !== 2 || (q.h != null && !!chia()));
  const bo5 = (i) => (cfg().pw === 2 && PW[i] === "bang" && Q[i].h != null && chia() ? A.mo5(Q[i], chia(), i) : []);
  // Đang được chọn lại: đã dùng vật phẩm, lần đầu chưa đúng, chưa chọn lần hai
  const chonLai = (i) => cfg().pw === 2 && PW[i] === "khien" && !!ANS[i] && !AN2[i] && !!K[i] && ANS[i].v !== "" && A.ratio(Q[i].type, K[i].k, ANS[i].v, cfg().tf) < 1;
  const xongCau = (i) => !!ANS[i] && !chonLai(i);
  const hinhVp = (k) => (cfg().pw === 2 ? `<img class="vpi" src="assets/arena/vp-${k}.svg" alt="">` : `<i class="v-${k}">${A.pwSet(M)[k][2]}</i>`);
  const pwBar = (i) => {
    if (!pwCo()) return "";
    const P5 = A.pwSet(M), inv = pwInv(), on = PW[i], b = cfg().pw === 2 ? A.PWN : 3;
    if (on) return `<div class="ac-pw"><span class="on">${hinhVp(on)}Đang dùng: ${P5[on][0]}</span></div>`;
    const ks = [...new Set(inv)];
    return `<div class="ac-pw">${ks.length ? ks.map((k) => { const n = inv.filter((x) => x === k).length; return `<button type="button" data-pw="${k}" ${dung(k, Q[i]) ? "" : "disabled"} title="${P5[k][1]}">${hinhVp(k)}<span>${P5[k][0]}<small>${dung(k, Q[i]) ? P5[k][1] : "Câu này không dùng được"}</small></span>${n > 1 ? `<em>${n}</em>` : ""}</button>`; }).join("") : `<span class="em">${cfg().pw === 2 ? `Đúng thêm <b>${b - (pwN() % b)}</b> câu: 1 vật phẩm` : `Thêm ${b - (pwN() % b)} câu nữa được 1 vật phẩm`}</span>`}</div>`;
  };
  const bindPw = (i) =>
    u.$$("[data-pw]").forEach((b) => (b.onclick = async () => {
      if (busy) return;
      u.$$("[data-pw]").forEach((x) => (x.disabled = true));
      try {
        await S.set(A.p(ma, `pw/${uid}/${tr}/${i}`), b.dataset.pw);
        PW[i] = b.dataset.pw;
        play("reveal");
      } catch (e) {
        console.warn(e);
        pwOff = true;
      }
      draw();
    }));

  /* ---------- Khung một câu: câu hỏi ở trên, đáp án phủ kín phần dưới, thanh việc ở đáy ---------- */
  const NHAN = ".ar-opt,[data-tf],.ar-essay,.ar-in,.ar-tu1,.ar-sx button,.ar-gh button,.ar-gr button,.pl-c,.ct-w button,#send,[data-pw]";
  const coChu = (n, a) => a.findIndex((x) => n <= x) + 1 || a.length + 1;
  const khung = (i, o) => {
    const q = Q[i], tr0 = A.choice(q.type);
    const dai = tr0 ? Math.max(...q.opts.map((x) => A.plain(x).length)) : 0, kem = !!(A.plain(q.mat) || q.img || q.media);
    const cls = `q${coChu(A.plain(q.q).length, [60, 130, 260])} ${kem ? "kem" : ""}`;
    const tl = `t-${q.type} ${tr0 ? `o${coChu(dai, [16, 40, 90])} ${q.opts.length <= 5 && dai <= 90 ? "cot" : ""}` : ""}`;
    const ord = M.pace === "gv" ? Array.from({ length: M.n }, (_, x) => x) : order(), nv = innerWidth >= 900 && M.mode === "toc" && !cfg().calm;
    wrap(`play ${o.cls || ""}`, `<div class="ac-tbar ${o.lim ? "" : "an"}"><span id="clkb"></span></div><div class="sc-q"><span class="sc-cau">Câu <b class="ac-cnt">${ord.indexOf(i) + 1}/${ord.length}</b></span><article class="ac-qbox ${cls}">${A.head(q)}</article></div><section class="ac-tl ${tl}">${o.tl}</section><footer class="ac-dock ${o.dcls || ""}">${nv ? `<div class="sc-nv"><div class="nv3" id="nv3"></div></div>` : ""}${o.dock || ""}</footer>`, hd(i, o.lim));
    if (nv) show3d(P.av, o.act, { zoom: 1 });
    doc(q);
    chayDiem();
  };
  const nut = (id, ic, ten, on) => `<button type="button" class="ac-nav" id="${id}" aria-label="${ten}" title="${ten}" ${on ? "" : "disabled"}>${ic}</button>`;

  /* ---------- Tốc Chiến, tự nhịp ---------- */
  // Câu sắp xếp: thứ tự đang hiện cũng là một câu trả lời, em gửi được ngay mà không phải kéo thử
  const dau = (q) => (q.type === "sapxep" ? q.opts.map((_, k) => k).join(",") : null);
  let raceI = -1, fbT = 0;
  // Câu chưa xong gần nhất, tính từ sau câu i rồi vòng lại đầu
  const tiep = (i) => {
    const ord = order(), p = ord.indexOf(i);
    return ord.slice(p + 1).concat(ord.slice(0, p + 1)).find((x) => !xongCau(x));
  };
  const toi = (i) => {
    clearTimeout(fbT);
    fb = null;
    nav = i;
    draw();
    window.scrollTo(0, 0);
  };
  /* ---------- Bảng xếp hạng hiện giữa các câu ---------- cứ ba câu một lần, hoặc khi em vừa vượt từ hai bạn; chạm để đi tiếp ngay */
  let bhN = 0, bhH = 0;
  const bhHang = () => {
    if (!LB || cfg().lb === false || cfg().calm || M.mode !== "toc" || M.kind !== "live" || M.pace === "gv" || A.coop(M) || !biet()) return null;
    const l = u.vals(LB).filter((x) => x && x.u).map((x) => ({ u: x.u, n: x.n, a: x.a, s: x.u === uid ? Math.max(Number(x.s) || 0, tong()) : Number(x.s) || 0, t: x.t }));
    if (!l.some((x) => x.u === uid)) l.push({ u: uid, n: A.show(M, uid, P), a: P.av, s: tong(), t: C.tm });
    l.sort((a, b) => b.s - a.s);
    return l.length < 3 ? null : l;
  };
  const bhDen = () => {
    const l = bhHang(), n = order().filter((i) => xongCau(i)).length, h = l ? l.findIndex((x) => x.u === uid) + 1 : 0;
    if (!l || n >= order().length) return null;
    if (!bhH) bhH = h;
    return n - bhN >= 3 || (bhH - h >= 2 && n - bhN >= 2) ? { l, n, h } : null;
  };
  function bangHang({ l, n, h }) {
    const cu = bhH, vuot = Math.max(0, cu - h);
    // Năm dòng quanh em: vẽ theo thứ tự cũ rồi trượt về thứ tự mới
    const d0 = Math.max(0, Math.min(l.length - 5, h - 3)), xem = l.slice(d0, d0 + 5), truoc = xem.filter((x) => x.u !== uid);
    truoc.splice(Math.max(0, Math.min(truoc.length, h - 1 - d0 + vuot)), 0, xem.find((x) => x.u === uid));
    const cao = 74, dong = (x) => { const i = l.indexOf(x), k = truoc.indexOf(x); return `<li class="${x.u === uid ? "em" : ""} ${i < 3 ? "h" + (i + 1) : ""}" data-y="${(i - d0) * cao}" style="transform:translateY(${k * cao}px)"><b class="ar-num">${i + 1}</b>${A.av(x.a || "robot", 54)}<span>${u.esc(x.u === uid ? "Em" : x.n)}</span><em class="ar-num">${Math.round(x.s).toLocaleString("vi-VN")}</em></li>`; };
    bhN = n; bhH = h;
    wrap("bh", `<div class="bh-k" id="bhk"><p>${vuot > 1 ? `Vượt ${vuot} bạn!` : vuot ? "Vượt một bạn!" : h === 1 ? "Em đang dẫn đầu!" : "Bảng xếp hạng"}</p><h1>Hạng <b class="ar-num" id="bhh">${cu}</b><small>/${l.length}</small></h1><ol style="height:${xem.length * cao}px">${xem.map(dong).join("")}</ol>${h > 1 ? `<p class="bh-c">Còn ${Math.max(1, Math.round(l[h - 2].s - l[h - 1].s)).toLocaleString("vi-VN")} điểm nữa để vượt ${u.esc(l[h - 2].n)}</p>` : `<p class="bh-c">Giữ vững nhé!</p>`}</div>`);
    play(vuot ? "award" : "reveal");
    const K0 = u.$("#bhk");
    setTimeout(() => { if (!K0.isConnected) return; u.$$("li", K0).forEach((e) => (e.style.transform = `translateY(${e.dataset.y}px)`)); u.$("#bhh").textContent = h; vuot && u.$("#bhh").classList.add("nay"); }, 520);
    let xong = 0;
    const di = () => { if (xong) return; xong = 1; clearTimeout(hen); if (page === "bh") { page = ""; draw(); } }, hen = setTimeout(di, vuot ? 3000 : 2500);
    // Đợi cú chạm vào nút “Câu tiếp” trôi qua rồi mới nhận chạm để bỏ qua
    setTimeout(() => (app.onclick = () => page === "bh" && di()), 350);
  }
  function race() {
    const ord = order();
    clearTimeout(fbT);
    if (fb) return feedback();
    const dang = ord.find((x) => chonLai(x));
    if (dang == null && nav == null && gcDen(tiep(cur) == null)) return (bhN = ord.filter((x) => xongCau(x)).length), void choi();
    if (page === "bh") return;
    const bh = dang == null && nav == null && begun === 2 ? bhDen() : null;
    if (bh) return bangHang(bh);
    if (dang != null) nav = dang;
    if (nav == null || !ord.includes(nav)) {
      const n = tiep(cur);
      if (n == null) return void finish();
      nav = ord.includes(cur) && !xongCau(cur) && begun === 2 ? cur : raceI < 0 ? ord.find((x) => !xongCau(x)) : n;
    }
    begun = 2;
    cur = nav;
    const p = ord.indexOf(cur);
    const pv = nut("pv", "‹", "Câu trước", p > 0 && dang == null), nx = nut("nx", "›", xongCau(cur) ? "Câu sau" : "Để làm sau", p + 1 < ord.length && dang == null && (xongCau(cur) || cfg().skip));
    const gan = () => {
      u.$("#pv").onclick = () => toi(ord[p - 1]);
      u.$("#nx").onclick = () => toi(ord[p + 1]);
    };
    if (xongCau(cur)) return xemLai(cur, pv, nx, gan);
    const q = Q[cur], i = cur, lai = chonLai(i);
    if (raceI !== i || (lai && !race.lai)) (raceI = i), (pick = lai && q.type !== "mcq" ? ANS[i].v : dau(q));
    race.lai = lai;
    seen(i);
    const lim = A.limitOf(q, cfg()) * (Number(C.x) || 1);
    khung(i, {
      lim, cls: lai ? "lai" : "",
      tl: `${lai ? `<p class="ac-lai" role="status"><b>Chưa đúng.</b> Em được chọn lại một lần.</p>` : ""}${A.answers(q, { order: optOrder(i), v: pick, bo: bo5(i), sai: lai && q.type === "mcq" ? Number(ANS[i].v) : null })}`,
      dock: `${pv}<div class="ac-giua">${pwBar(i)}</div>${q.type !== "mcq" && q.type !== "khaosat" ? `<button class="ac-btn" id="send" ${full(q) ? "" : "disabled"}>Gửi trả lời</button>` : ""}${nx}`
    });
    bindPw(i);
    gan();
    const go = async (v) => {
      if (busy || xongCau(i)) return;
      u.$$(NHAN).forEach((x) => (x.disabled = true));
      u.$(".ac-tl").classList.add("cho");
      const k0 = pwInv().length;
      if (!(await send(lai ? A.L2 + i : i, v))) return draw();
      if (biet()) {
        // Có tính giờ thì lấy đúng mốc giờ máy chủ, để điểm trên máy em khớp máy giáo viên
        const k2 = lai ? A.L2 + i : i, co = (lai ? AN2[i] : ANS[i]) || {};
        await Promise.all([getKey(i), stCho[i]].concat(!lim ? [] : [co.mc ? 0 : S.get(A.p(ma, `ans/${uid}/${tr}/${k2}`)).then((a) => a && ghi(k2, a)).catch(() => {}), stMc[i] ? 0 : S.get(A.p(ma, `st/${uid}/${tr}/${i}`)).then((t) => t && (STT[i] = t)).catch(() => {})]));
        if (chonLai(i)) return play("wrong"), draw();
        const n = pwInv();
        fb = { i, t0: Date.now(), moi: n.length > k0 ? n[n.length - 1] : "" };
        if (!K[i]) fb = null;
      }
      nav = null;
      // Chế độ tiết kiệm không giữ kết nối nên hỏi bảng xếp hạng một lần khi sắp hiện; lúc này em đang xem đáp án nên không phải chờ
      if (cfg().lb !== false && M.mode === "toc" && M.kind === "live" && order().filter((x) => xongCau(x)).length - bhN >= 2 && Date.now() - lbLuc > 20000) layLB();
      if (!fb) u.toast("Đã gửi câu trả lời.", "", 1200);
      draw();
    };
    bindPick(q, (now) => {
      const s = u.$("#send");
      if (s) s.disabled = !full(q);
      if (now) go(pick);
    }, true);
    if (u.$("#send")) u.$("#send").onclick = () => full(q) && go(pick);
    clock(STT[i] || S.now(), lim, () => (cfg().lockQ ? go(full(q) ? pick : "") : lateNote()));
  }
  // Phần đáp án khi đã trả lời. Trả về kết quả chấm; chỉ lộ đáp án đúng khi thầy cô cho
  const daLam = (i) => {
    const q = Q[i], k = K[i], v = cauV(i), r = k ? cham(i) : null;
    const all = !!k && (M.show === 2 || (lamLai() && M.show >= 1 && r !== 1));
    const ex = all && cfg().exp !== false && A.plain(k.e) ? k.e : "";
    let h = A.answers(q, { order: optOrder(i), v, key: all ? k.k : null, off: true, exps: all && cfg().exp !== false ? k.es : null });
    if (!all && r != null && q.type === "mcq") h = h.replace(/(class="ar-opt[^"]* )on /, `$1on ${r === 1 ? "ok" : "no"} `);
    return { r, all, h: h + (ex ? `<div class="ar-ex big"><b>Giải thích.</b> ${A.clean(ex)}</div>` : ""), ex };
  };
  function xemLai(i, pv, nx, gan) {
    const x = daLam(i), con = order().filter((k) => !xongCau(k)).length;
    khung(i, { cls: "xem", tl: x.h, dock: `${pv}<div class="ac-giua"><p class="ac-xem">${x.r == null ? "Em đã gửi câu này" : x.r === 1 ? `Em đã làm đúng · ${diemCau(tinh(), i).toLocaleString("vi-VN")} điểm` : x.r > 0 ? "Em làm đúng một phần" : "Em chưa làm đúng câu này"}</p></div>${con ? `<button class="ac-btn" id="ve">Làm tiếp</button>` : `<button class="ac-btn" id="ve">Xem kết quả</button>`}${nx}` });
    gan();
    u.$("#ve").onclick = () => toi(null);
  }
  function feedback() {
    const i = fb.i, q = Q[i], gv = M.pace === "gv", x = daLam(i), r = x.r, v = cauV(i);
    const R = tinh(), n = (R.items[i] || {}).st || 0, d = diemCau(R, i);
    if (!fb.snd && r === 1 && !cfg().calm) setTimeout(() => { const e = u.$(".sc-nv") || u.$(".ar-opt.ok"), b = e && e.getBoundingClientRect(); b && CD.no(b.left + b.width / 2, b.top + b.height * 0.2, n >= 5 ? 120 : n >= 3 ? 80 : 46); }, 60);
    if (!fb.snd) play(r === 1 ? "correct" : r === 0 ? "wrong" : "reveal");
    const nLeft = order().filter((k) => !xongCau(k)).length;
    const c = q.type === "tf" && K[i] ? [...K[i].k].filter((y, j) => y === v[j]).length : 0;
    const t = A.ks(q.type) ? ["wait", "Đã gửi ý kiến", "Câu này không tính điểm."] : r == null ? ["wait", "Đã gửi", "Thầy cô sẽ chấm câu này."] : r === 1 ? ["ok", ["Chính xác!", "Tuyệt vời!", "Xuất sắc!"][i % 3], [n > 1 ? `Chuỗi ${n} câu đúng` : "", gop(n)].filter(Boolean).join(" · ")] : q.type === "tf" ? ["mid", `Đúng ${c}/${q.opts.length} ý`, "Xem lại các ý chưa đúng nhé."] : r > 0 ? ["mid", "Đúng một phần", `Được ${Math.round(r * 100)}% số điểm của câu.`] : v === "" ? ["no", "Hết giờ", "Câu sau nhanh tay hơn nhé."] : ["no", "Chưa đúng", "Không sao, câu sau cố lên!"];
    if (A.va(M) && tr === 1 && r != null && r < 1 && !x.all) t[2] = "Em sẽ được sửa câu này ở vòng sau.";
    if (PW[i] && r === 1 && /^(x2|lua)$/.test(PW[i])) t[2] = [A.pwSet(M)[PW[i]][0], t[2]].filter(Boolean).join(" · ");
    const qua = fb.moi ? A.pwSet(M)[fb.moi] : null;
    khung(i, {
      cls: `fb ${t[0]}`, dcls: t[0], tl: x.h, act: fb.snd ? "" : r === 1 ? "nhay" : r === 0 ? "buon" : "vay",
      dock: `<div class="ac-kq" role="status"><b>${t[1]}${d ? ` <em>+${d.toLocaleString("vi-VN")}</em>` : ""}</b>${t[2] ? `<span>${t[2]}</span>` : ""}</div>${qua ? `<div class="ac-qua">${hinhVp(fb.moi)}<span>Vật phẩm mới<b>${qua[0]}</b></span></div>` : ""}${gv ? `<p class="ac-sub">Chờ thầy cô chuyển câu…</p>` : `${r != null && r < 1 || x.ex ? `<button class="ac-btn ghost" id="giu">Dừng lại xem</button>` : ""}<button class="ac-btn" id="next"><span>${nLeft ? "Câu tiếp" : "Xem kết quả"}</span></button>`}`
    });
    // Điểm bật lên từ ô đã chọn rồi bay vào ô điểm ở góc trên
    if (!fb.snd && d && !cfg().calm) {
      const a = (u.$(".ar-opt.on") || u.$(".ac-tl")).getBoundingClientRect(), b = (u.$("#diem") || app).getBoundingClientRect(), x0 = a.left + a.width / 2, y0 = a.top + a.height / 2;
      const e = u.html(`<span class="sc-diem" aria-hidden="true" style="left:${x0}px;top:${y0}px;--x:${b.left + b.width / 2 - x0}px;--y:${b.top + b.height / 2 - y0}px">+${d.toLocaleString("vi-VN")}</span>`);
      document.body.append(e);
      setTimeout(() => e.remove(), 1400);
    }
    fb.snd = 1;
    if (gv) return;
    const b = u.$("#next"), giu = u.$("#giu");
    b.onclick = () => toi(null);
    // Tự sang câu sau: đúng thì nhanh, sai thì đủ lâu để nhìn đáp án, có lời giải thì lâu hơn; em bấm Dừng lại xem khi cần
    if (fb.giu) return giu && giu.remove();
    const T = (r === 1 ? 1500 : r == null ? 1200 : x.ex ? 6500 : 2800) + (qua ? 900 : 0) + (r === 1 && x.ex ? 1500 : 0), qua0 = Date.now() - fb.t0;
    b.style.setProperty("--t", T + "ms");
    b.style.setProperty("--tre", -qua0 + "ms");
    b.classList.add("dem");
    fbT = setTimeout(() => fb && toi(null), Math.max(60, T - qua0));
    if (giu) giu.onclick = () => {
      clearTimeout(fbT);
      fb.giu = 1;
      b.classList.remove("dem");
      giu.remove();
      b.focus({ preventScroll: true });
    };
  }

  /* ---------- Bàn phím: 1–6 chọn A–F, ← → chuyển câu, Enter gửi hoặc sang câu ---------- */
  document.addEventListener("keydown", (e) => {
    if (e.defaultPrevented || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
    if (!M || !/^(play|exam)/.test(page) || u.$(".modal,.td,.ac-veil")) return;
    // Đang gõ chữ thì phím là của ô chữ; riêng ô còn trống thì mũi tên vẫn chuyển câu
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && !(/^Arrow(Left|Right)$/.test(e.key) && !e.target.value)) return;
    const bam = (s) => {
      const b = u.$(s);
      if (b && !b.disabled) (e.preventDefault(), b.click());
      return !!b;
    };
    const so = /^(?:Digit|Numpad)([1-6])$/.exec(e.code || "") || /^([1-6])$/.exec(e.key), chu = /^[a-f]$/i.test(e.key) ? "abcdef".indexOf(e.key.toLowerCase()) : -1, n = so && !e.shiftKey ? so[1] - 1 : chu;
    if (n >= 0) {
      const o = u.$$(".ar-opt"), h = u.$$(".ar-tf-r")[n];
      if (o.length) return void (o[n] && !o[n].disabled && (e.preventDefault(), o[n].click()));
      // Câu Đúng/Sai: bấm số của ý, lần đầu là Đúng, bấm lại là Sai
      if (h) (e.preventDefault(), u.$(u.$(".tf-1", h).classList.contains("on") ? ".tf-0" : ".tf-1", h).click());
      return;
    }
    if (e.key === "ArrowLeft") return void bam("#pv");
    if (e.key === "ArrowRight") return void (bam("#next") || bam("#nx"));
    if ((e.key === "Enter" || e.key === " ") && e.target.tagName !== "BUTTON" && e.target.tagName !== "SUMMARY") bam("#next") || bam("#send") || bam("#ve");
  });

  // Câu đúng góp gì cho trận, theo kiểu chơi
  const gop = (n) => ({ trum: n >= 3 ? "Đòn chí mạng, sát thương gấp rưỡi!" : "Trúng đòn, trùm mất máu!", dat: "Đội em tiến thêm một bước", dinh: "Em leo thêm một bậc", tranh: "Góp công lật mảnh ghép" })[A.kc(M)] || "";

  /* ---------- Trợ giúp đọc: chữ to, đọc câu hỏi ---------- */
  const CT = "l360:ar-chu";
  try {
    document.documentElement.classList.toggle("chu-to", localStorage.getItem(CT) === "1");
  } catch (e) {}
  const giong = (l) => {
    const v = window.speechSynthesis ? speechSynthesis.getVoices() : [];
    return v.find((x) => x.lang.replace("_", "-").toLowerCase().startsWith(l));
  };
  if (window.speechSynthesis) speechSynthesis.getVoices();
  function doc(q) {
    const box = u.$(".ac-qbox");
    if (!box || M.mode === "thi") return;
    const e = u.html(`<div class="ac-tro"><button type="button" data-to title="Chữ to" aria-label="Bật tắt chữ to">Aa</button><button type="button" data-doc title="Đọc câu hỏi" aria-label="Đọc câu hỏi">🔈</button></div>`);
    box.prepend(e);
    u.$("[data-to]", e).onclick = () => {
      const on = document.documentElement.classList.toggle("chu-to");
      try {
        localStorage.setItem(CT, on ? "1" : "0");
      } catch (er) {}
    };
    const txt = [A.plain(q.mat), A.plain(q.q), ...q.opts.map((o, i) => `${A.choice(q.type) ? u.letter(optOrder(Object.keys(Q).find((k) => Q[k] === q)).indexOf(i)) + ": " : ""}${A.plain(o)}`)].filter(Boolean).join(". ");
    // Câu tiếng Anh thì đọc bằng giọng Anh
    const en = !/[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/i.test(txt) && /\b(the|is|are|was|were|what|which|who|to|of|and|he|she|they|have|has)\b/i.test(txt), b = u.$("[data-doc]", e), v = giong(en ? "en" : "vi");
    if (!v) return b.remove();
    b.onclick = () => {
      if (speechSynthesis.speaking) return speechSynthesis.cancel();
      const s = new SpeechSynthesisUtterance(txt);
      s.voice = v;
      s.lang = v.lang;
      s.rate = 0.95;
      speechSynthesis.speak(s);
    };
  }

  /* ---------- GV dẫn nhịp ---------- */
  let gvI = -1;
  function gvView() {
    const i = ST.i;
    if (i == null || !Q[i]) return msg("vetinh", "Chuẩn bị", "Câu hỏi sắp hiện, em nhìn lên màn chiếu nhé.");
    const q = Q[i], op = (ST.open || {})[i];
    if (gvI !== i) (gvI = i), (pick = dau(q));
    if (op === 2) {
      if (!ANS[i]) return khung(i, { cls: "fb no", dcls: "no", tl: "", dock: `<div class="ac-kq" role="status"><b>Hết giờ</b><span>Em chưa trả lời câu này.</span></div><p class="ac-sub">Chờ thầy cô chuyển câu…</p>` });
      if (M.show >= 1 && !K[i]) return void Promise.all([getKey(i), ANS[i].mc ? 0 : S.get(A.p(ma, `ans/${uid}/${tr}/${i}`)).then((a) => a && ghi(i, a)).catch(() => {})]).then(([k]) => (k ? gvFb(i) : msg("xong", "Đã ghi nhận", "Em nhìn lên màn chiếu nhé.")));
      return M.show >= 1 ? gvFb(i) : msg("xong", "Đã ghi nhận", "Em nhìn lên màn chiếu nhé.");
    }
    if (ANS[i]) return khung(i, { cls: "xem", tl: A.answers(q, { order: optOrder(i), v: ANS[i].v, off: true }), dock: `<div class="ac-giua"><p class="ac-xem">Đã gửi. Chờ thầy cô công bố đáp án.</p></div>` });
    const lim0 = A.limitOf(q, cfg()) * (Number(C.x) || 1), lim = lim0 ? lim0 + (Number((ST.more || {})[i]) || 0) : 0;
    khung(i, { lim, tl: A.answers(q, { order: optOrder(i), v: pick }), dock: q.type !== "mcq" && q.type !== "khaosat" ? `<div class="ac-giua"></div><button class="ac-btn" id="send" ${full(q) ? "" : "disabled"}>Gửi trả lời</button>` : "" });
    const go = async (v) => {
      if (busy || ANS[i]) return;
      u.$$(NHAN).forEach((x) => (x.disabled = true));
      await send(i, v);
      draw();
    };
    bindPick(q, (now) => (u.$("#send") && (u.$("#send").disabled = !full(q)), now && go(pick)), true);
    if (u.$("#send")) u.$("#send").onclick = () => full(q) && go(pick);
    clock((ST.at || {})[i] || S.now(), lim, () => (cfg().lockQ ? go(full(q) ? pick : "") : lateNote()));
  }
  const gvDa = {};
  function gvFb(i) {
    fb = { i, t0: Date.now(), snd: gvDa[i] };
    gvDa[i] = 1;
    feedback();
    fb = null;
  }

  /* ---------- Phòng Thi ---------- */
  let exT = 0, saveT = 0, saving = null;
  const flush = async () => {
    clearTimeout(saveT);
    const s = saving;
    saving = null;
    if (s) await send(s.i, s.v);
  };
  function exam() {
    const ord = order();
    if (cur >= M.n || cur < 0) cur = 0;
    const i = ord[cur], q = Q[i];
    seen(i);
    pick = saving && saving.i === i ? saving.v : ANS[i] ? ANS[i].v : null;
    const nd = ord.filter((x) => ANS[x] && ANS[x].v.replace(/[?,]/g, "")).length;
    const t0 = Math.min(...u.vals(STT), S.now());
    wrap(
      "exam",
      `<div class="ex-l"><p class="ex-n">Câu ${cur + 1} <button class="ex-flag ${flags.has(i) ? "on" : ""}" id="flag" aria-pressed="${flags.has(i)}">⚑ ${flags.has(i) ? "Đã đánh dấu" : "Đánh dấu xem lại"}</button><span class="ex-sv" id="sv"></span></p><article class="ac-qbox">${A.head(q)}</article>${A.answers(q, { order: optOrder(i), v: pick })}
        <div class="ac-act"><button class="ac-btn ghost" id="pv" ${cur ? "" : "disabled"}>‹ Câu trước</button><button class="ac-btn" id="nx">${cur + 1 < M.n ? "Câu sau ›" : "Rà soát & nộp"}</button></div></div>
      <aside class="ex-r"><p><b>${nd}/${M.n}</b> câu đã làm</p><div class="ex-map">${ord.map((x, k) => `<button data-go="${k}" class="${k === cur ? "cur" : ""} ${ANS[x] && ANS[x].v.replace(/[?,]/g, "") ? "done" : ""} ${flags.has(x) ? "flag" : ""}" aria-label="Câu ${k + 1}">${k + 1}</button>`).join("")}</div><button class="ac-btn sm" id="sub">Rà soát & nộp bài</button></aside>`,
      bar(`<b class="ellipsis">${u.esc(M.title)}</b>`, `<span class="ac-clk" id="clk"></span>`)
    );
    const go = async (k) => {
      await flush();
      cur = k;
      draw();
      window.scrollTo(0, 0);
    };
    bindPick(q, () => {
      const sv = u.$("#sv");
      saving = { i, v: pick };
      if (sv) sv.textContent = "Đang lưu…";
      clearTimeout(saveT);
      saveT = setTimeout(async () => {
        const s = saving;
        saving = null;
        if (!s) return;
        const ok = await send(s.i, s.v);
        const e = u.$("#sv");
        if (e) e.textContent = ok ? "Đã lưu" : "Chưa lưu được";
        const b = u.$(`[data-go="${ord.indexOf(s.i)}"]`);
        if (b && ok) b.classList.add("done");
      }, q.type === "essay" || q.type === "dien" || q.type === "maytu" ? 900 : 150);
    }, false);
    u.$("#flag").onclick = () => {
      flags.has(i) ? flags.delete(i) : flags.add(i);
      try {
        localStorage.setItem(`l360:ar-f:${ma}`, JSON.stringify([...flags]));
      } catch (e) {}
      go(cur);
    };
    u.$("#pv").onclick = () => go(cur - 1);
    u.$("#nx").onclick = () => (cur + 1 < M.n ? go(cur + 1) : review());
    u.$("#sub").onclick = () => review();
    u.$$("[data-go]").forEach((b) => (b.onclick = () => go(Number(b.dataset.go))));
    exClock(t0);
  }
  function exClock(t0) {
    const tot = Number(cfg().total) || 0;
    const byEnd = M.end && !M.late ? (M.end - t0) / 1000 : Infinity;
    const lim = Math.min(tot ? tot * 60 + (Number(ST.moreAll) || 0) + (Number(C.more) || 0) : Infinity, byEnd);
    clock(t0, isFinite(lim) ? lim : 0, async () => (await flush(), finish("Hết giờ: bài đã được nộp tự động.")));
  }
  async function review() {
    await flush();
    const ord = order();
    const un = ord.filter((x) => !ANS[x] || !ANS[x].v.replace(/[?,]/g, "")), part = ord.filter((x) => ANS[x] && /^(tf|ghep|phanloai|chotrong)$/.test(Q[x].type) && /\?/.test(ANS[x].v) && ANS[x].v.replace(/[?,]/g, "")), fl = ord.filter((x) => flags.has(x));
    const ls = (a) => a.map((x) => `<button data-go="${ord.indexOf(x)}">${ord.indexOf(x) + 1}</button>`).join("");
    const box = u.modal(`<h2>Rà soát trước khi nộp</h2>${un.length ? `<p class="ac-err">Còn ${un.length} câu chưa làm:</p><div class="ex-map">${ls(un)}</div>` : `<p>Em đã làm đủ ${M.n} câu.</p>`}${part.length ? `<p>Câu chưa trả lời đủ ý:</p><div class="ex-map">${ls(part)}</div>` : ""}${fl.length ? `<p>Câu em đánh dấu xem lại:</p><div class="ex-map">${ls(fl)}</div>` : ""}<div class="row" style="margin-top:18px;justify-content:flex-end"><button class="ac-btn ghost" data-x>Làm tiếp</button><button class="ac-btn" data-ok>Nộp bài</button></div>`);
    const el = box.el, close = box.close;
    u.$("[data-x]", el).onclick = close;
    u.$("[data-ok]", el).onclick = () => (close(), finish());
    u.$$("[data-go]", el).forEach((b) => (b.onclick = () => (close(), (cur = Number(b.dataset.go)), draw())));
  }

  /* ---------- Kết quả ---------- */
  // Câu trả lời gần nhất của em qua các vòng
  const cuoi = (i) => {
    if (ANS[i]) return cauV(i);
    for (let t = tr - 1; t > 0; t--) { const x = u.get(AA, `${t}/${A.L2 + i}`) || u.get(AA, `${t}/${i}`); if (x) return x.v; }
  };
  /* Thẻ ghi nhớ: mặt trước là câu hỏi, lật ra đáp án. Câu chưa thuộc quay lại cuối chồng cho đến khi thuộc hết */
  function theNho(ds) {
    let q = ds.slice(), xong = 0, lat = false;
    const el = u.html(`<div class="tn" role="dialog" aria-modal="true" aria-label="Thẻ ghi nhớ"></div>`), sau = (i) => {
      const x = Q[i], k = K[i].k, ks = String(k).split(",").map(Number);
      return `${x.type === "tf" ? `<ul class="tn-tf">${x.opts.map((t, j) => `<li><b class="${String(k)[j] === "1" ? "d" : "s"}">${String(k)[j] === "1" ? "Đúng" : "Sai"}</b><span>${A.clean(t)}</span></li>`).join("")}</ul>` : A.choice(x.type) ? ks.map((j) => `<p class="tn-da">${A.clean(x.opts[j])}</p>`).join("") : `<p class="tn-da nho">${u.esc(A.vText(x, k))}</p>`}${A.plain(K[i].e) ? `<div class="tn-gt">${A.clean(K[i].e)}</div>` : ""}`;
    };
    const dong = () => (document.removeEventListener("keydown", phim), el.remove());
    const ke = (ok) => {
      if (!lat) return ((lat = true), ve());
      const i = q.shift();
      ok ? xong++ : q.push(i);
      lat = false;
      ve(ok ? "ok" : "no");
    };
    const phim = (e) => {
      if (e.key === "Escape") dong();
      else if (e.key === " " || e.key === "Enter") (e.preventDefault(), q.length ? ((lat = !lat), ve()) : dong());
      else if (e.key === "ArrowRight") ke(true);
      else if (e.key === "ArrowLeft") ke(false);
    };
    const ve = (vao = "") => {
      const cu = u.$(".tn-c", el);
      if (cu && !vao && q.length) return cu.classList.toggle("lat", lat), u.$(".tn-f", el).classList.toggle("lat", lat);
      el.innerHTML = `<header><b class="ar-num">${xong}/${ds.length} đã thuộc</b><i><u style="transform:scaleX(${xong / ds.length})"></u></i><button aria-label="Đóng">✕</button></header>${q.length ? `<div class="tn-c ${vao}" role="button" tabindex="0" aria-label="Lật thẻ"><div class="tn-m"><small>Câu ${Number(q[0]) + 1}</small>${A.head(Q[q[0]], { open: true })}${Q[q[0]].type === "tf" ? `<ul class="tn-tf">${Q[q[0]].opts.map((t, j) => `<li><b>${"abcdefgh"[j]}</b><span>${A.clean(t)}</span></li>`).join("")}</ul>` : ""}<em>Chạm để xem đáp án</em></div><div class="tn-m sau"><small>Đáp án câu ${Number(q[0]) + 1}</small>${sau(q[0])}</div></div><footer class="tn-f"><button class="ac-btn no">Chưa thuộc</button><button class="ac-btn ok">Đã thuộc</button></footer>` : `<div class="tn-x"><h2>Em đã thuộc cả ${ds.length} thẻ</h2><button class="ac-btn" data-l>Học lại từ đầu</button><button class="ac-btn ghost" data-d>Đóng</button></div>`}`;
      u.$("header button", el).onclick = dong;
      const c = u.$(".tn-c", el);
      if (c) ((c.onclick = () => ((lat = !lat), ve())), (u.$(".no", u.$(".tn-f", el)).onclick = () => ke(false)), (u.$(".ok", u.$(".tn-f", el)).onclick = () => ke(true)));
      else ((u.$("[data-l]", el).onclick = () => ((q = ds.slice()), (xong = 0), (lat = false), ve())), (u.$("[data-d]", el).onclick = dong), !cfg().calm && CD.burst(120));
    };
    document.addEventListener("keydown", phim);
    document.body.appendChild(el);
    ve();
  }
  async function result() {
    clearInterval(clk);
    const can = M.review === 2 && over();
    if (can && !keyAll) {
      keyAll = true;
      const k = await S.get(A.p(ma, "key")).catch(() => null);
      if (k) u.entries(k).forEach(([i, x]) => (K[i] = x));
      GR = u.get((await S.get(A.p(ma, `gr/${uid}`)).catch(() => null)) || {}, String(tr)) || {};
    }
    if (M.show >= 1 && !M.edit && M.pace !== "gv") for (const i of Object.keys(ANS)) if (!K[i]) await getKey(i);
    const vq = A.va(M);
    if (vq && !over() && !Object.keys(Q).length) await loadQ0();
    // Còn câu nào chưa đúng sau vòng này
    const sai = vq ? order().filter((i) => (Q[i] || {}).type !== "essay" && !A.ks((Q[i] || {}).type) && (!ANS[i] || (K[i] && Q[i] && cham(i) !== 1))) : [];
    const known = Object.keys(ANS).filter((i) => K[i] && Q[i] && !A.ks(Q[i].type)), nT = Math.max(1, M.n - u.vals(Q).filter((q) => q && A.ks(q.type)).length); // nT: số câu có tính điểm
    const rs = known.map((i) => (Q[i].type === "essay" ? (GR[i] != null ? Number(GR[i]) : null) : cham(i)));
    const ok = rs.filter((r) => r === 1).length, part = rs.filter((r) => r > 0 && r < 1).length;
    if (!C.r && !LB && M.mode === "toc" && DONE) await layLB();
    const cr = C.r ? String(C.r).split(",").map(Number) : null;
    const row = cr ? { h: cr[0], s: cr[1], c: cr[2], n: cr[4] || 0 } : LB && u.vals(LB).find((r) => r && r.u === uid);
    const tmR = cr && cr[3] && cfg().team ? cr[3] : 0, bds = String(C.bd || "").split(",").filter((x) => A.BD[x]);
    // Chỉ báo hạng cho nửa trên của lớp; các bạn còn lại thấy điểm và số câu đúng của mình
    const hang = row && row.h && (row.h <= 3 || !row.n || row.h <= row.n / 2);
    const vong = vq && !over() && sai.length && (M.tries === 0 || tr < (M.tries || 1));
    const nTry = !vq && !over() && M.mode === "toc" && M.pace !== "gv" && (M.tries === 0 || tr < (M.tries || 1));
    const showQ = M.review >= 1 && over();
    if (showQ && !Object.keys(Q).length) await loadQ0();
    // Thẻ ghi nhớ: chỉ khi thầy cô cho xem đáp án; câu sai xếp trước
    const thuoc = can ? Object.keys(Q).filter((i) => K[i] && Q[i].type !== "essay" && !A.ks(Q[i].type)).sort((a, b) => (ANS[a] ? cham(a) : 0) - (ANS[b] ? cham(b) : 0) || a - b) : [];
    const r0 = tinh(), lam = Object.keys(ANS).length, duong = known.length ? rs.reduce((x, r) => x + (r || 0), 0) / Math.max(1, rs.filter((r) => r != null).length) : null;
    const coDiem = known.length && (M.show >= 1 || can), dc = vq && DONE ? nT - sai.length : row && M.mode === "toc" ? row.c : ok;
    const pc = !coDiem && !(row && M.mode === "toc") ? null : vq && DONE ? Math.round((dc / nT) * 100) : row && M.mode === "toc" ? Math.round((row.c / nT) * 100) : Math.round((duong || 0) * 100);
    const diemS = row && M.mode === "toc" ? row.s : biet() && M.pace !== "gv" && coDiem ? tong() : null;
    const giay = lam && r0.ms ? Math.round(r0.ms / lam / 1000) : 0;
    const khen = pc == null ? (DONE ? "Em đã nộp bài." : "Phiên đã kết thúc.") : pc >= 90 ? "Xuất sắc! Em nắm rất chắc bài này." : pc >= 70 ? "Làm tốt lắm! Chỉ còn vài chỗ cần xem lại." : pc >= 40 ? "Khá ổn! Xem lại câu sai rồi thử lần nữa nhé." : "Đừng lo, xem giải thích từng câu rồi làm lại nhé.";
    const vienS = (x, t, c) => `<div class="${c}"><b>${x}</b><span>${t}</span></div>`;
    wrap("res", `<section class="kq"><div class="kq-n"><div class="nv3 big" id="nv3"></div></div><div class="kq-t"><p class="kq-ten">${u.esc(M.title)}</p><h1>${u.esc(A.show(M, uid, P))}${A.star(vq ? 0 : tr - 1)}</h1><p class="kq-k">${khen}</p>
      ${pc != null ? `<div class="kq-x"><i style="--p:${pc / 100}"></i><b style="--l:${Math.max(6, Math.min(94, pc))}%"><em class="ar-num">${pc}%</em></b><span>Độ chính xác</span></div>` : ""}
      <div class="kq-h">${hang ? `<div class="to v"><span>Hạng</span><b class="ar-num">${row.h}${row.n ? `<small>/${row.n}</small>` : ""}</b></div>` : ""}${diemS != null ? `<div class="to"><span>Điểm</span><b class="ar-num">${diemS.toLocaleString("vi-VN")}</b></div>` : ""}</div>
      ${coDiem ? `<div class="kq-s">${vienS(vq && DONE ? dc : ok, "Đúng", "d")}${part ? vienS(part, "Đúng một phần", "m") : ""}${vienS(vq && DONE ? sai.length : rs.filter((r) => r === 0).length, "Sai", "s")}${giay ? vienS(giay + "s", "Mỗi câu", "") : ""}${r0.best > 1 ? vienS(r0.best, "Chuỗi đúng", "l") : ""}${M.n - lam > 0 && !vq ? vienS(M.n - lam, "Chưa làm", "") : ""}</div>` : row && M.mode === "toc" ? "" : `<p class="ac-sub">Kết quả hiện khi thầy cô cho xem.</p>`}
      ${vong ? `<div class="ac-vong"><p>Còn <b>${sai.length}</b> câu chưa đúng. Sửa đúng câu nào, em được cộng nửa số điểm câu đó.</p><button class="ac-btn" id="again">Sửa ${sai.length} câu sai</button></div>` : vq && !over() && !sai.length ? `<p class="ac-vong"><b>Em đã nắm vững cả bài!</b></p>` : ""}
      ${C.tm != null && cfg().team ? `<p class="ac-tm">${A.team(C.tm)}${tmR ? (over() ? (tmR === 1 ? " về nhất!" : ` về thứ ${tmR}`) : ` đang thứ ${tmR}`) : ""}</p>` : ""}${bds.length ? `<div class="ac-bds"><p>Huy hiệu em đạt được</p><div>${bds.map((x) => `<figure>${A.badge(x, 74)}<figcaption>${A.BD[x].ten}</figcaption></figure>`).join("")}</div></div>` : ""}
      ${M.mode === "toc" && !L360.xem ? (AW ? `<p class="ac-aw">${got || TD.cl[ma] ? `Em nhận được ${TD.xu(AW)}` : TD.member() ? `${TD.xu(AW)}` : `Em được ${TD.xu(AW)} nhưng chưa đăng nhập Google nên xu không được lưu.`}</p>` : `<p class="ac-sub">${M.kind === "home" ? "Xu được cộng khi thầy cô xem kết quả." : "Xu được cộng khi thầy cô kết thúc phiên."}</p>`) : ""}
      <div class="kq-b">${nTry ? `<button class="ac-btn" id="again">Làm lại${tr > 1 || M.tries ? ` (lượt ${tr + 1}${M.tries ? "/" + M.tries : ""})` : ""}</button>` : ""}${M.mode === "toc" && !L360.xem ? `${cfg().game !== false && !cfg().calm ? `<button class="ac-btn ghost sm" id="mini">Trò chơi trong lúc chờ</button>` : ""}<button class="ac-btn ghost sm" data-td>${L360.icon("user")} Tủ đồ</button>` : ""}${thuoc.length ? `<button class="ac-btn ghost sm" id="tn">${L360.icon("layers")} Thẻ ghi nhớ</button>` : ""}${over() && !L360.xem ? `<a class="ac-btn ghost sm" href="arenachoi.html${/che-do=dien-tap/.test(location.search) ? "?che-do=dien-tap&dev=1" : ""}">${L360.icon("home")} Nhập mã khác</a>` : ""}</div>${M.mode === "toc" && !over() ? emBar() : ""}</div></section>
      ${showQ ? `<section class="ac-rev"><h2>Xem lại từng câu</h2>${Array.from({ length: M.n }, (_, i) => i).filter((i) => Q[i]).map((i) => `<article class="ac-card"><p class="ex-n">Câu ${i + 1}</p>${A.head(Q[i], { open: false })}${A.answers(Q[i], Object.assign({ v: cuoi(i), off: true }, can && K[i] ? { key: K[i].k, exps: K[i].es } : {}))}${can && K[i] && A.plain(K[i].e) ? `<div class="ar-ex big"><b>Giải thích.</b> ${A.clean(K[i].e)}</div>` : ""}${can && K[i] && Q[i].type === "essay" ? `<div class="ar-ex big">${GR[i] != null ? `<b>Điểm: ${u.round1(GR[i] * (Q[i].pt || 1))}/${Q[i].pt || 1}.</b> ` : ""}${A.clean(K[i].g)}</div>` : ""}</article>`).join("")}</section>` : ""}`);
    show3d(P.av, "nhay");
    if (row && row.h && row.h <= 3 && over() && !result.b) ((result.b = 1), CD.burst(120));
    const td = u.$("[data-td]");
    if (td) td.onclick = () => TD.open({ onDone: () => {} });
    if (u.$("#tn")) u.$("#tn").onclick = () => theNho(thuoc);
    if (u.$("#mini")) u.$("#mini").onclick = () => L360.TC.open(P.av, () => !M || (M.kind === "live" && over()));
    bindEm();
    const a = u.$("#again");
    if (a)
      a.onclick = async () => {
        a.disabled = true;
        begun = false;
        cur = 0;
        raceI = -1;
        nav = null;
        flags = new Set();
        if (vq)
          try {
            localStorage.setItem(vaK(), JSON.stringify({ tr: tr + 1, w: sai, g: G0 == null ? null : tong() }));
          } catch (e) {}
        await S.update(A.p(ma, `p/${uid}`), { try: tr + 1 }).catch(() => u.toast("Chưa mở được lượt mới.", "bad"));
      };
  }
  const loadQ0 = async () => u.entries((await S.get(A.p(ma, "q")).catch(() => null)) || {}).forEach(([i, q]) => (Q[i] = A.norm(q)));

  /* ---------- Chống gian lận ---------- */
  const guard = (() => {
    let on = false, away = null, veil = null, last = 0;
    const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
    const de = document.documentElement;
    const iOS = () => /iPhone|iPad/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
    const canFs = () => !iOS() && !!(de.requestFullscreen || de.webkitRequestFullscreen);
    const enter = () => {
      try {
        const p = de.requestFullscreen ? de.requestFullscreen({ navigationUI: "hide" }) : de.webkitRequestFullscreen();
        p && p.catch && p.catch(() => {});
      } catch (e) {}
    };
    const N = () => Number(cfg().nv) || 3;
    const cnt = () => Object.keys(V).length;
    const eff = () => cnt() - (Number(C.free) || 0);
    const locked = () => !!C.lock || (cfg().act === "khoa" && eff() >= N());
    const active = () => on && begun && P && !DONE && !over() && M.status === "run";
    const NAME = { tab: "chuyển tab hoặc thu nhỏ", blur: "rời cửa sổ làm bài", fs: "thoát toàn màn hình", size: "chia đôi hoặc thu nhỏ cửa sổ" };
    async function hit(k) {
      if (!active() || away) return;
      const cho = 1500 - (Date.now() - last);
      // Vừa quay lại đã rời ngay: đợi hết 1,5 giây rồi nhìn lại, vẫn chưa trở về thì mới tính
      if (cho > 0) return void setTimeout(() => !away && !visible() && hit(k), cho + 60);
      last = Date.now();
      away = { k, t: Date.now(), id: null, n: cnt() + 1 };
      show();
      const me = away;
      try {
        me.id = await S.push(A.p(ma, `viol/${uid}`), { k, t: S.TS });
        if (me.back) S.set(A.p(ma, `back/${uid}/${me.id}`), S.TS).catch(() => {});
      } catch (e) {
        console.warn(e);
      }
    }
    const visible = () => !document.hidden && (!canFs() || fsEl()) && !small();
    const small = () => !iOS() && !/Android/.test(navigator.userAgent) && window.innerWidth < (screen.availWidth || 0) * 0.7;
    function release() {
      if (away) {
        away.back = 1;
        if (away.id) S.set(A.p(ma, `back/${uid}/${away.id}`), S.TS).catch(() => {});
        away = null;
        last = Date.now();
      }
      if (veil && !locked()) (veil.remove(), (veil = null));
      else show();
    }
    function show() {
      if (!veil) {
        veil = document.createElement("div");
        veil.className = "ac-veil";
        document.body.appendChild(veil);
      }
      const n = Math.max(eff(), away ? away.n - (Number(C.free) || 0) : 0, 1);
      const lk = locked();
      veil.innerHTML = lk
        ? `<div class="ac-card center">${hinhB("khoa")}<h1>Bài làm đang bị khoá</h1><p>Em đã rời màn hình ${cnt()} lần. Em giơ tay báo thầy cô để được mở lại.</p></div>`
        : `<div class="ac-card center">${hinhB("canh")}<h1>Em vừa rời màn hình làm bài</h1><p class="ac-warnn">Lần ${n}${cfg().act === "bao" ? "" : "/" + N()}</p><p>${away ? `Hệ thống ghi nhận: ${NAME[away.k]}. ` : ""}Thầy cô đã được thông báo.</p><button class="ac-btn" id="vback">Quay lại bài làm</button></div>`;
      const b = veil.querySelector("#vback");
      if (b)
        b.onclick = () => {
          if (canFs() && !fsEl()) enter();
          setTimeout(() => (small() ? u.toast("Em mở rộng cửa sổ ra hết màn hình nhé.", "bad", 3000) : release()), 350);
        };
    }
    const stopEv = (e) => {
      if (!active() || (e.target.closest && e.target.closest("textarea,input") && e.type === "selectstart")) return;
      e.preventDefault();
    };
    function start() {
      if (canFs()) enter();
      if (on) return;
      on = true;
      ["copy", "cut", "paste", "contextmenu", "dragstart", "selectstart"].forEach((x) => document.addEventListener(x, stopEv, true));
      de.classList.add("ar-noselect");
      document.addEventListener("visibilitychange", () => document.hidden && hit("tab"));
      window.addEventListener("blur", () => setTimeout(() => !document.hasFocus() && !(document.activeElement && document.activeElement.tagName === "IFRAME") && hit(document.hidden ? "tab" : "blur"), 250));
      ["fullscreenchange", "webkitfullscreenchange"].forEach((x) => document.addEventListener(x, () => canFs() && !fsEl() && hit("fs")));
      let rz = 0;
      window.addEventListener("resize", () => (clearTimeout(rz), (rz = setTimeout(() => small() && hit("size"), 700))));
    }
    function stop() {
      if (veil) (veil.remove(), (veil = null));
      if (on && fsEl()) (document.exitFullscreen || document.webkitExitFullscreen || (() => {})).call(document);
      de.classList.remove("ar-noselect");
      on = false;
      away = null;
    }
    // Khi số lần vi phạm hoặc lệnh của giáo viên thay đổi
    function sync() {
      if (!P || DONE || !M) return;
      if (cfg().guard && cfg().act === "nop" && eff() >= N() && begun) return void flush().then(() => finish("Em đã rời màn hình quá số lần cho phép: bài được nộp tự động."));
      if (locked() && begun) show();
      else if (veil && !away) release();
      else if (veil) show();
    }
    return { start, stop, sync, canFs, visible };
  })();
  const tv0 = tickView;
  tickView = function (f) {
    tv0(f);
    guard.sync();
  };

  // Mạng trường vừa có quá nhiều máy mới: vào bằng Google là được ngay, không thì máy tự thử lại
  function dongVao(lai) {
    msg("vetinh", "Đang có rất nhiều máy mới vào", "Em bấm “Đăng nhập Google” để vào ngay. Nếu chưa có tài khoản, em giữ nguyên trang này, máy tự thử lại.", `<button class="ac-btn" id="dgg">Đăng nhập Google</button>`);
    const h = setTimeout(lai, 30000 + Math.random() * 15000);
    u.$("#dgg").onclick = async () => (await TD.login()) && (clearTimeout(h), lai());
  }
  (async function init() {
    await S.ready;
    try {
      await S.auth.signInStudent();
    } catch (e) {
      console.warn(e);
      CD.apply("vutru", {});
      if (e.dong) return dongVao(init);
      return msg("song", "Chưa kết nối được", "Em kiểm tra mạng rồi tải lại trang.", `<button class="ac-btn" onclick="location.reload()">Tải lại</button>`);
    }
    uid = S.auth.user.uid;
    await TD.load();
    if (L360.xem) return xemTruoc();
    ma.length === 6 ? connect() : codeForm();
  })();
  // Xem trước từ trang giáo viên: nhận câu hỏi của khung mẹ, dựng một bài trong bộ nhớ rồi làm như học sinh
  function xemTruoc() {
    document.documentElement.classList.add("xem-truoc");
    window.addEventListener("message", async (e) => {
      if (e.origin !== location.origin || !e.data || !e.data.xemTruoc || ma) return;
      const { qs, th, title } = e.data;
      ma = await A.create("xem", { title, id: "" }, qs, { mode: "toc", kind: "home", pace: "hs", title, status: "run", show: 2, review: 2, tries: 0, edit: false, cfg: { time: 0, th: th || "vutru", kc: "dua", gm: 0, gk: 0, tg: "khong", va: 0, exp: true, pw: qs.length > 1 ? 2 : false, em: false, game: false, team: 0, tf: "bo" } });
      await S.set(A.p(ma, `p/${uid}`), { name: "Xem trước", av: TD.look, try: 1, at: Date.now() });
      begun = true;
      connect();
    });
    window.parent.postMessage({ xemSan: 1 }, location.origin);
  }
})();
