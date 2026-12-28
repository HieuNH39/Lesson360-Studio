/* Khung trang dùng chung: thanh tiêu đề (logo, điều hướng, tài khoản), nhãn chế độ, chân trang. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const cfg = L360.cfg;
  const NAV = [
    ["thuvien", "thuvien.html", "Thư viện", "grid"],
    ["studio", "studio.html", "Soạn bài", "spark"],
    ["day", "giaovien.html", "Dạy học", "play"],
    ["arena", "arena.html", "360° Arena", "trophy"],
    ["giaoan", "giaoan.html", "Giáo án", "doc"],
    ["tronde", "tronde.html", "Trộn đề", "dice"],
    ["pdf", "pdf.html", "Word → PDF", "print"],
    ["anhword", "anhword.html", "Ảnh → Word", "image"],
    ["checkdiem", "checkdiem.html", "Check điểm", "table"],
    ["nganhang", "nganhang.html", "Ngân hàng câu hỏi", "list"],
    ["taode", "taode.html", "Tạo đề", "olist"],
    ["khode", "khode.html", "Kho đề", "book"],
    ["phieu", "phieu.html", "Phiếu bài tập", "edit"],
    ["hoclieu", "hoclieu.html", "Học liệu", "sgk"],
    ["quantridl", "quantridl.html", "Quản trị dữ liệu", "gear"],
    ["ppct", "ppct.html", "Phụ lục 1", "layers"],
    ["baogiang", "baogiang.html", "Báo giảng", "clock"],
    ["lich", "lich.html", "Lịch & ghi chú", "cal"],
    ["ghichep", "ghichep.html", "Ghi chép họp", "note"],
    ["bieumau", "bieumau.html", "Kho biểu mẫu", "folder"],
    ["dulieu", "insight.html", "Dữ liệu", "chart"],
    ["tiendo", "tiendo.html", "Tiến độ", "trophy"]
  ];
  const dt = () => (/che-do=dien-tap/.test(location.search) ? "?che-do=dien-tap" : "");
  // Nhóm mục cho menu dọc, mỗi nhóm một màu (ngôn ngữ thiết kế Homeroom: lavender, ngọc, bạc hà, đào, mật ong, hồng; mặc định xanh trời).
  NAV.push(["lophoc", "lophoc.html", "Danh sách lớp", "users"], ["taikhoan", "taikhoan.html", "Tài khoản", "user"]);
  const GROUPS = [
    ["Bài học", ["thuvien", "studio", "day", "arena", "giaoan"], "lavender"],
    ["Ngân hàng & đề", ["nganhang", "taode", "khode", "phieu", "hoclieu", "quantridl"], "dao"],
    ["Kiểm tra & hồ sơ", ["tronde", "pdf", "anhword", "checkdiem", "ppct", "baogiang"], "mat-ong"],
    ["Công việc", ["lich", "ghichep", "bieumau"], "bacha"],
    ["Theo dõi", ["dulieu", "tiendo"], "troi"],
    ["Cài đặt", ["lophoc", "taikhoan"], "hong"]
  ];
  // Màu nhóm của trang đang mở: theo mục menu, hoặc theo tên tệp với trang không có mục (tài khoản, danh sách lớp).
  const PAGE_NAV = { "insight.html": "dulieu", "giaovien.html": "day", "lophoc.html": "lophoc", "taikhoan.html": "taikhoan" };
  const groupOf = (id) => GROUPS.find((g) => g[1].includes(id));
  const navOfPage = (nav) => nav || PAGE_NAV[(location.pathname.split("/").pop() || "index.html").toLowerCase()] || "";
  // Giao diện sáng / tối (xanh than) / theo máy – lưu trên máy.
  const THEMES = ["light", "dark", "auto"];
  const themePref = () => (THEMES.includes(LS("l360:theme")) ? LS("l360:theme") : "auto");
  const mq = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  const applyTheme = () => {
    const p = themePref();
    const dark = p === "dark" || (p === "auto" && mq && mq.matches);
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    const m = document.querySelector('meta[name="theme-color"]');
    if (m) m.content = dark ? "#0F1722" : "#F4F7FA";
  };
  // Menu dọc là mặc định (26/11/2026); ?giaodien=ngang dùng lại menu ngang trên máy đó, ?giaodien=doc quay về mặc định.
  const LS = (k, v) => {
    try {
      if (v === undefined) return localStorage.getItem(k);
      if (v === null) localStorage.removeItem(k);
      else localStorage.setItem(k, v);
    } catch (e) {}
    return null;
  };
  const vertical = () => {
    const m = location.search.match(/giaodien=(doc|ngang)/);
    if (m) LS("l360:menu", m[1] === "ngang" ? "ngang" : null);
    return (m ? m[1] : LS("l360:menu")) !== "ngang";
  };
  const themeBtn = () => {
    const p = themePref();
    const lab = { light: "Giao diện sáng", dark: "Giao diện tối", auto: "Theo máy" }[p];
    return `<button class="sb-tog sb-theme" id="sbTheme" title="${lab} – bấm để đổi">${L360.icon(p === "light" ? "sun" : p === "dark" ? "moon" : "auto")}<span class="nl">${lab}</span></button>`;
  };
  function sidebar(right, { sub, nav } = {}) {
    const live = /id="scr"/.test(right);
    const mini = live || LS("l360:sbmini") === "1";
    const root = document.documentElement;
    root.classList.add("sb", "app");
    root.classList.toggle("sb-mini", mini);
    root.classList.toggle("sb-live", live);
    const cur = navOfPage(nav);
    const isHome = !cur && /index\.html$|\/$/.test(location.pathname);
    const g = groupOf(cur);
    root.dataset.tone = live ? "ngoc" : g ? g[2] : "troi";
    root.dataset.page = live ? "live" : cur || (isHome ? "home" : "");
    watchKeyFrame();
    keepShell();
    const item = ([id, href, label, ic], on) => `<a href="${href}${dt()}" class="${on ? "on" : ""}" title="${label}"${on ? ' aria-current="page"' : ""}><span class="sb-ic">${L360.icon(ic)}</span><span class="nl">${label}</span></a>`;
    // 360° Arena mang logo riêng, nổi hơn các mục khác
    const arena = `<a href="arena.html${dt()}" class="sb-arena" title="360° Arena" aria-label="360° Arena"><span class="sb-ic"><img src="assets/img/logo-arena.svg" alt=""></span><span class="nl"><img src="assets/img/logo-arena-toi.svg" alt=""></span></a>`;
    const byId = Object.fromEntries(NAV.map((n) => [n[0], n]));
    return `<header class="topbar sb-top no-print">
        <button class="sb-menu" id="sbMenu" title="Mở menu" aria-label="Mở menu">${L360.icon("menu")}</button>
        <a class="sb-brand" href="index.html${dt()}" title="Trang chủ Lesson 360° Studio"><img src="assets/img/logo-l360.svg" alt=""><span><b>Lesson 360°</b><em>Studio</em></span></a>
        <div class="sb-title"><small class="ellipsis">${u.esc(g ? g[0] : isHome ? "Trang chủ" : "Lesson 360° Studio")}</small><b class="sb-sub ellipsis">${u.esc(sub || (isHome ? "Tổng quan" : ""))}</b></div>
        <span class="spacer"></span>${right}<button class="btn ghost icon tb-help" type="button" title="Trợ lý hướng dẫn sử dụng" aria-label="Trợ lý hướng dẫn" onclick="L360.Help&&L360.Help.open()">?</button><img class="hsh" src="assets/img/logo-hsh-muc.png" alt="Học Sử Hữu Hiệu">
      </header>
      <aside class="sidenav no-print" aria-label="Menu chính">
        <nav class="sb-nav">${item(["home", "index.html", "Trang chủ", "home"], isHome)}
          ${GROUPS.map(([gn, ids, col]) => `<div class="sb-grp" data-tone="${col}"><div class="sb-g"><i></i><span>${u.esc(gn)}</span></div>${ids.map((id) => (id === "arena" ? arena : item(byId[id], cur === id))).join("")}</div>`).join("")}</nav>
        <div class="sb-foot"><a class="sb-tog sb-guide${/huongdan\.html$/.test(location.pathname) ? " on" : ""}" href="huongdan.html${dt()}" title="Hướng dẫn sử dụng">${L360.icon("book")}<span class="nl">Hướng dẫn sử dụng</span></a>${L360.CapNhat ? `<button class="sb-tog" id="sbMoi" title="Có gì mới">${L360.icon("spark")}<span class="nl">Có gì mới</span></button>` : ""}${themeBtn()}
        <button class="sb-tog" id="sbTog" title="${mini ? "Mở rộng menu" : "Thu gọn menu"}">${L360.icon("panel")}<span class="nl">${mini ? "Mở rộng menu" : "Thu gọn menu"}</span></button></div>
      </aside><div class="sb-scrim no-print" id="sbScrim"></div>`;
  }
  applyTheme();
  if (mq && mq.addEventListener) mq.addEventListener("change", applyTheme);
  // Viền ánh kim chỉ ở khung quan trọng nhất của mỗi màn (phần tử đầu tiên khớp bộ chọn của trang).
  const KEYFRAME = {
    home: ".pt-join", studio: "#pane .grid > .card:first-child", day: ".host-setup > .card:first-child", giaoan: "#app .card", tronde: "#app .card",
    pdf: "#app .card", ppct: "#docv", baogiang: "#app .card", lich: "#lcQa", ghichep: ".gc-main > .card, .gc-paper, .gc-empty", dulieu: "#app .card.no-print",
    tiendo: ".td-pilot", lophoc: "#app .card", taikhoan: "#app .card", thuvien: ".lib-side", bieumau: ".bm-list, #app .card"
  };
  let kfObs = null;
  function watchKeyFrame() {
    if (kfObs) return;
    const app = document.getElementById("app");
    if (!app || !window.MutationObserver) return;
    const mark = () => {
      const sel = KEYFRAME[document.documentElement.dataset.page];
      if (!sel) return;
      const el = document.querySelector(sel);
      if (el && !el.classList.contains("kf")) {
        document.querySelectorAll("#app .kf").forEach((x) => x !== el && x.classList.remove("kf"));
        el.classList.add("kf");
      }
    };
    kfObs = new MutationObserver(() => requestAnimationFrame(mark));
    kfObs.observe(app, { childList: true, subtree: true });
    requestAnimationFrame(mark);
  }
  // Giữ nguyên thanh trên và menu dọc khi trang dựng lại nội dung (lọc, chọn, lưu…): trang vẫn gán app.innerHTML cả khung,
  // nhưng phần khung giống hệt lần trước thì giữ phần tử cũ – không nháy, không mất vị trí cuộn của menu, không dựng lại lớp kính.
  const SHELL = ["header.topbar.sb-top", "aside.sidenav", "div.sb-scrim"];
  const kindOf = (el) => (el && el.nodeType === 1 ? SHELL.findIndex((q) => el.matches(q)) : -1);
  let shellLast = null;
  function keepShell() {
    const app = document.getElementById("app");
    const d = Object.getOwnPropertyDescriptor(Element.prototype, "innerHTML");
    if (!app || app.__l360keep || !d || !d.set || !d.get || !window.HTMLTemplateElement) return;
    app.__l360keep = 1;
    const head = (parent) => [...parent.children].slice(0, 3);
    // Vị trí cuộn của menu dọc ở trang trước: giữ nguyên khi sang trang mới (menu không nhảy về đầu).
    let navSt = null;
    try {
      navSt = (JSON.parse(sessionStorage.getItem("l360:shell") || "null") || {}).st;
    } catch (e) {}
    let first = true;
    const full = (el, html) => {
      // Lần dựng đầu dùng vị trí đã lưu (không đọc scrollTop để khỏi buộc trình duyệt dàn trang giữa chừng).
      const nav0 = first ? null : el.querySelector(":scope > aside.sidenav .sb-nav");
      const st = first ? navSt : nav0 ? nav0.scrollTop : 0;
      first = false;
      d.set.call(el, html);
      const h = head(el);
      shellLast = h.length === 3 && h.every((x, i) => kindOf(x) === i) ? h.map((x) => x.outerHTML) : null;
      const nav = shellLast && h[1].querySelector(".sb-nav");
      // Đặt lại vị trí cuộn ngay trước khung hình kế tiếp (một lần dàn trang, không nháy).
      if (nav)
        requestAnimationFrame(() => {
          if (st) nav.scrollTop = st;
          const on = nav.querySelector("a.on");
          if (!on) return;
          const r = on.getBoundingClientRect(), n = nav.getBoundingClientRect();
          if (r.top < n.top || r.bottom > n.bottom) nav.scrollTop += r.top < n.top ? r.top - n.top - 8 : r.bottom - n.bottom + 8;
        });
      booted();
    };
    Object.defineProperty(app, "innerHTML", {
      configurable: true,
      get() {
        return d.get.call(this);
      },
      set(v) {
        const html = String(v);
        const live = head(this);
        if (!shellLast || html.indexOf("sb-top") < 0 || live.length !== 3 || !live.every((x, i) => kindOf(x) === i)) return full(this, html);
        const tpl = document.createElement("template");
        d.set.call(tpl, html);
        const f = tpl.content;
        const neu = head(f);
        if (neu.length !== 3 || !neu.every((x, i) => kindOf(x) === i)) return full(this, html);
        const strs = neu.map((x) => x.outerHTML);
        neu.forEach((x, i) => {
          if (strs[i] === shellLast[i]) x.remove();
          else {
            live[i].replaceWith(x);
            live[i] = x;
          }
        });
        shellLast = strs;
        [...this.childNodes].forEach((n) => !live.includes(n) && n.remove());
        this.appendChild(f);
        booted();
      }
    });
    // Lưu ảnh khung trang khi rời trang: trang kế tiếp hiện ngay khung này trong lúc tải (xem tools/build_pages.py).
    const snap = () => {
      try {
        const h = head(app);
        if (L360.noShellSnap || h.length !== 3 || !h.every((x, i) => kindOf(x) === i) || document.documentElement.classList.contains("sb-live")) return;
        const nav = h[1].querySelector(".sb-nav");
        sessionStorage.setItem("l360:shell", JSON.stringify({ v: 1, h: h[0].outerHTML, a: h[1].outerHTML, st: nav ? nav.scrollTop : 0 }));
      } catch (e) {}
    };
    addEventListener("pagehide", snap);
    document.addEventListener("visibilitychange", () => document.hidden && snap());
  }
  // Lần dựng đầu tiên của trang: nội dung hiện dần (lớp l360-boot do đoạn mã đầu trang đặt), sau đó bỏ lớp để các lần lọc sau không chạy hiệu ứng.
  const resyncAside = () => {
    const a = document.querySelector("#app > aside.sidenav");
    if (shellLast && a) shellLast[1] = a.outerHTML;
  };
  let bootDone = false;
  function booted() {
    if (bootDone || !document.documentElement.classList.contains("l360-boot")) return;
    const m = document.querySelector("#app > main");
    if (!m || m.classList.contains("l360-wait")) return;
    bootDone = true;
    m.classList.add("l360-in");
  }
  // Nội dung trượt theo menu khi thu gọn/mở rộng: đổi lề một lần rồi trượt bằng transform (không tính lại bố cục mỗi khung hình – hết giật).
  let slideT = 0;
  function slideContent(app, pad0) {
    const pad1 = parseFloat(getComputedStyle(app).paddingLeft) || 0;
    const dx = pad0 - pad1;
    if (!dx || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) return;
    const els = [...app.children].filter((el) => !el.matches("header.topbar, aside.sidenav, .sb-scrim") && getComputedStyle(el).position !== "fixed");
    // Có khung cố định (thanh chọn câu, hộp nổi…) nằm trong nội dung thì để nguyên, tránh khung đó nhảy chỗ trong lúc trượt.
    const hasFixed = els.some((el) => {
      const all = el.getElementsByTagName("*");
      if (all.length > 4000) return true;
      for (let i = 0; i < all.length; i++) if (getComputedStyle(all[i]).position === "fixed" && all[i].getClientRects().length) return true;
      return false;
    });
    if (hasFixed) return;
    clearTimeout(slideT);
    els.forEach((el) => {
      el.style.transition = "none";
      el.style.transform = `translateX(${dx}px)`;
    });
    void app.offsetWidth;
    els.forEach((el) => {
      el.style.transition = "transform var(--sb-dur) var(--sb-ease)";
      el.style.transform = "";
    });
    slideT = setTimeout(() => els.forEach((el) => (el.style.transition = "")), 400);
  }
  // Nút thu gọn/mở rộng menu dọc, đổi giao diện sáng/tối, mở menu trên điện thoại (gắn một lần cho cả trang).
  document.addEventListener("click", (e) => {
    const t = e.target.closest ? e.target : null;
    if (!t) return;
    const root = document.documentElement;
    if (t.closest("#sbTog")) {
      const b = t.closest("#sbTog");
      const mini = !root.classList.contains("sb-mini");
      const app = document.getElementById("app");
      const pad0 = app ? parseFloat(getComputedStyle(app).paddingLeft) || 0 : 0;
      root.classList.toggle("sb-mini", mini);
      LS("l360:sbmini", mini ? "1" : null);
      b.title = mini ? "Mở rộng menu" : "Thu gọn menu";
      const nl = b.querySelector(".nl");
      if (nl) nl.textContent = mini ? "Mở rộng menu" : "Thu gọn menu";
      resyncAside();
      if (app) slideContent(app, pad0);
      return;
    }
    if (t.closest("#sbMoi")) return root.classList.remove("sb-open"), L360.CapNhat && L360.CapNhat.xem();
    if (t.closest("#sbTheme")) {
      const nx = THEMES[(THEMES.indexOf(themePref()) + 1) % THEMES.length];
      LS("l360:theme", nx === "auto" ? null : nx);
      applyTheme();
      t.closest("#sbTheme").outerHTML = themeBtn();
      resyncAside();
      return;
    }
    if (t.closest("#sbMenu")) return root.classList.toggle("sb-open");
    if (t.closest("#sbScrim") || (root.classList.contains("sb-open") && t.closest(".sb-nav a"))) root.classList.remove("sb-open");
  });
  L360.shell = {
    applyTheme,
    topbar(right = "", { sub, nav } = {}) {
      if (vertical()) return sidebar(right, { sub, nav });
      document.documentElement.classList.add("app");
      const g = groupOf(navOfPage(nav));
      document.documentElement.dataset.tone = g ? g[2] : "troi";
      return `<header class="topbar no-print">
        <a class="brand" href="index.html${dt()}" title="Trang chủ Lesson 360° Studio">
          <img class="mark" src="assets/img/logo-l360.svg" alt="">
          <span class="brand-name">Lesson 360° <em>Studio</em><small class="ellipsis" style="max-width:340px">${u.esc(sub || cfg.tagline || "")}</small></span>
        </a>
        <nav class="nav">${NAV.map(([id, href, label, ic]) => `<a href="${href}${dt()}" class="${nav === id ? "on" : ""}" title="${label}">${L360.icon(ic)}<span class="nl">${label}</span></a>`).join("")}</nav>
        <span class="spacer"></span>${right}
        <img class="hsh" src="assets/img/logo-hsh-muc.png" alt="Học Sử Hữu Hiệu">
      </header>`;
    },
    theme(t) {
      const r = document.documentElement.style;
      if (t && t.accent) {
        r.setProperty("--accent", t.accent);
        r.setProperty("--accent-2", t.accent2 || t.accent);
      }
    },
    modeBadge() {
      if (!L360.isLocal) return "";
      return `<span class="pill ${L360.isLocal ? "warn" : "ok"}" title="${
        L360.isLocal ? "Chế độ Diễn tập: chỉ đồng bộ giữa các tab trên cùng máy." : "Đồng bộ thời gian thực qua Firebase."
      }"><span class="dot"></span>${u.esc(L360.modeLabel)}</span>`;
    },
    // Nút tài khoản: tên, vai trò, đăng xuất.
    userMenu(t) {
      if (!t) return "";
      const role = t.role === "admin" ? "Quản trị" : t.role === "tt" ? "Tổ trưởng" : "Giáo viên";
      const acc = t.acc || t.name || t.email || "";
      const mon = (t.subjects || []).map((s) => L360.Curr.subjectName(s)).join(", ");
      return `<button class="btn sm ghost umenu" id="umenu" title="${u.esc(t.name || "")} – Tài khoản & quản trị">${L360.shell.avatar(t, 28)}<span class="um-n"><b class="ellipsis">${u.esc(acc)}</b>${mon ? `<small class="ellipsis">${u.esc(mon)}</small>` : ""}</span><span class="pill">${role}</span></button>`;
    },
    // Ảnh đại diện: ảnh tải lên, biểu tượng chọn sẵn, hoặc chữ cái đầu của tên.
    avatar(t, size = 32) {
      const a = (t && t.avatar) || "";
      const st = `width:${size}px;height:${size}px;font-size:${Math.round(size * 0.42)}px`;
      if (/^data:image\//.test(a)) return `<img class="avt" src="${a}" alt="" style="${st}">`;
      const m = a.match(/^(\S+)\|(#[0-9a-f]{6})$/i);
      if (m) return `<span class="avt" style="${st};background:${m[2]};font-size:${Math.round(size * 0.55)}px">${u.esc(m[1])}</span>`;
      const ini = String((t && t.name) || "?").trim().split(/\s+/).slice(-1)[0].charAt(0).toUpperCase();
      return `<span class="avt" style="${st}">${u.esc(ini)}</span>`;
    },
    bindUserMenu(t) {
      if (t && L360.CapNhat) L360.CapNhat.start();
      const b = u.$("#umenu");
      if (!b) return;
      // Chuông nhắc việc (Lịch & ghi chú) trên mọi trang của giáo viên.
      if (L360.Nhac) L360.Nhac.start(t);
      // Quản trị viên, tổ trưởng: báo số giáo viên đang chờ duyệt.
      if ((t.isAdmin || t.isLeader) && !L360.isLocal && L360.store)
        L360.store
          .get("requests")
          .then((v) => {
            const n = Object.values(v || {}).filter((r) => r && r.status !== "rejected").length;
            if (!n || b.querySelector(".req-dot")) return;
            b.insertAdjacentHTML("beforeend", `<span class="req-dot" title="${n} giáo viên chờ duyệt">${n}</span>`);
            b.title = `${n} giáo viên đang chờ duyệt – bấm để xem`;
          })
          .catch(() => {});
      b.onclick = () => {
        const m = u.modal(`<div class="row" style="gap:12px">${L360.shell.avatar(t, 56)}<div><h2 style="margin:0">${u.esc(t.acc || t.name || "")}</h2><div class="small muted">${u.esc(t.acc && t.name ? t.name : "")}</div></div></div><p class="muted">${u.esc(t.email || "")}${t.subjects && t.subjects.length ? " · " + u.esc(t.subjects.map((s) => L360.Curr.subjectName(s)).join(", ")) : ""}</p>
          <div class="col"><a class="btn" href="lophoc.html${dt()}">${L360.icon("users")} Danh sách lớp</a><a class="btn" href="taikhoan.html${dt()}${b.querySelector(".req-dot") ? "#reqs" : ""}">${L360.icon("user")} Hồ sơ & quản trị${b.querySelector(".req-dot") ? ` <span class="req-dot">${b.querySelector(".req-dot").textContent}</span>` : ""}</a><a class="btn" href="insight.html${dt()}">${L360.icon("chart")} Dữ liệu của tôi</a>
          <button class="btn" id="lo">${L360.icon("logout")} Đăng xuất</button></div>`);
        u.$("#lo", m.el).onclick = () => L360.Auth.signOut();
      };
    },
    footer() {
      return `<footer class="wrap no-print small muted" style="padding-top:0">Lesson 360° Studio · Tác giả: ${u.esc(cfg.author)}</footer>`;
    }
  };
})();
