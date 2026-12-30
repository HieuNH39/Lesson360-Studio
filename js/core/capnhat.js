/* Thông báo khi ứng dụng có bản cập nhật.
   - Mỗi trang mang mã bản đang chạy (thẻ meta l360-ban, do tools/build_pages.py ghi). Trang mở lâu thì định kì so với
     phienban.json trên máy chủ; khác mã và mới hơn thì mời thầy cô cập nhật.
   - Trang vừa mở đã là bản mới thì báo một lần những thay đổi thầy cô chưa xem.
   - Nội dung các lần cập nhật viết ở data/capnhat.json. Máy học sinh, màn chiếu và lúc đang dạy không hiện thông báo. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const root = document.documentElement;
  const meta = document.querySelector('meta[name="l360-ban"]');
  const [MA, BAN, LUC] = ((meta && meta.content) || "||").split("|");
  const PHUT = 60000, HOI = 10 * PHUT, DE_SAU = 2 * 60 * PHUT;
  const X = { may: null, luc: 0, hen: 0, dangHoi: null, dangLam: false, loai: "", nhin: 0, dongTay: 0, doDang: false, chay: false };

  const LS = (k, v) => {
    try {
      if (v === undefined) return localStorage.getItem(k) || "";
      localStorage.setItem(k, v);
    } catch (e) {}
    return "";
  };
  const daXem = () => LS("l360:banxem");
  const danhDau = (id) => {
    if (id && id > daXem()) LS("l360:banxem", id);
    cham();
  };
  const dt = () => (/che-do=dien-tap/.test(location.search) ? "?che-do=dien-tap" : "");
  const ngay = (id) => String(id || "").slice(0, 10).split("-").reverse().join("/");
  // Máy chủ có bản mới hơn bản đang chạy trên trang này?
  const coMoi = () => !!(X.may && MA && X.may.ma !== MA && Number(X.may.luc) > Number(LUC));
  const dsMoi = () => (X.may ? X.may.ban.filter((b) => b.id > BAN) : []);
  // Đang dạy trực tiếp, trình chiếu hoặc điều khiển trận Arena: không chen ngang.
  const dangBan = () =>
    !!u.$("#scr") || root.classList.contains("present") || root.classList.contains("sb-live") || /^#\/(phien|quet)\//.test(location.hash) || !!document.fullscreenElement;
  // Chấm báo ở mục “Có gì mới” trên menu.
  // Bản dùng thử một máy: người mở lần đầu chưa từng thấy bản cũ, không báo “vừa được cập nhật”.
  const chuaXem = () => !!BAN && !L360.isLocal && daXem() < BAN;
  const cham = () => root.classList.toggle("cn-cham", coMoi() || chuaXem());

  function hoi(ep) {
    if (X.dangHoi) return X.dangHoi;
    if (!ep && Date.now() - X.luc < PHUT) return Promise.resolve(X.may);
    X.dangHoi = fetch("phienban.json?t=" + Math.floor(Date.now() / PHUT), { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("HTTP " + r.status))))
      .then((j) => {
        if (j && j.ma && Array.isArray(j.ban)) X.may = j;
        X.luc = Date.now();
        return X.may;
      })
      .catch((e) => {
        X.luc = Date.now() - HOI + 2 * PHUT; // lỗi mạng: hai phút nữa hỏi lại
        throw e;
      })
      .finally(() => (X.dangHoi = null));
    return X.dangHoi;
  }

  /* ---------- Thẻ thông báo ---------- */
  function go() {
    const c = u.$("#cnThe");
    if (c) c.remove();
    X.loai = "";
    if (root.classList.contains("cn-hien")) root.classList.remove("cn-hien"); // lớp của trang đang được theo dõi: không ghi lại khi không đổi
    root.style.removeProperty("--cn-h");
  }
  const dong = (ds, n) => {
    const m = ds.flatMap((b) => b.muc);
    return `<ul>${m.slice(0, n).map((x) => `<li>${u.esc(x)}</li>`).join("")}</ul>`;
  };
  function ve() {
    cham();
    if (X.dangLam) return;
    const chua = chuaXem();
    const loai = !X.may || dangBan() ? "" : coMoi() ? (Date.now() >= X.hen ? "moi" : "") : chua ? "vua" : "";
    const khoa = loai && loai + X.may.ma + (loai === "moi" && X.doDang ? "*" : "");
    if (!loai) return go();
    if (X.loai === khoa) return;
    const moi = loai === "moi";
    const ds = moi ? dsMoi() : X.may.ban.filter((b) => b.id === BAN);
    const so = ds.flatMap((b) => b.muc).length;
    let c = u.$("#cnThe");
    if (!c) {
      c = document.createElement("section");
      c.id = "cnThe";
      c.className = "cn-the no-print";
      c.setAttribute("role", "status");
      c.setAttribute("aria-live", "polite");
      document.body.appendChild(c);
    }
    // Một dòng gọn ở góc dưới để không che chỗ đang làm; nội dung đầy đủ nằm ở hộp “Có gì mới”
    c.innerHTML = `<img src="assets/img/logo-l360.svg" alt="">
      <div class="cn-nd"><b>${moi ? "Đã có bản cập nhật" : "Ứng dụng vừa được cập nhật"}</b>
      <small>${moi && X.doDang ? "Lưu việc đang làm dở trước khi cập nhật." : ds.length ? u.esc(ds[0].ten) : "Bản chỉnh sửa nhỏ, cách dùng không đổi."}</small></div>
      <div class="cn-nut">${moi ? `<button class="btn sm primary" data-cn="lam">Cập nhật</button>` : ""}${ds.length && so ? `<button class="btn sm" data-cn="xem">Xem</button>` : ""}</div>
      <button class="cn-x" data-cn="${moi ? "sau" : "roi"}" title="${moi ? "Để sau" : "Đóng"}" aria-label="${moi ? "Để sau" : "Đóng"}">×</button>`;
    X.loai = khoa;
    X.nhin = 0;
    root.classList.add("cn-hien");
    root.style.setProperty("--cn-h", c.offsetHeight + 12 + "px");
    u.$$("[data-cn]", c).forEach(
      (b) =>
        (b.onclick = () => {
          const v = b.dataset.cn;
          if (v === "lam") return lam(b);
          if (v === "xem") return xem();
          if (v === "sau") X.hen = Date.now() + DE_SAU;
          danhDau(moi && X.may.ban[0] ? X.may.ban[0].id : BAN);
          ve();
        })
    );
  }

  // Hỏi máy chủ ngay lúc này: trang đang mở có phải bản cũ không (quá 3 giây chưa trả lời thì cho làm tiếp)
  const banCu = () => Promise.race([hoi(true).then(coMoi, () => false), new Promise((r) => setTimeout(r, 3000, false))]);

  // Tải lại trang để dùng bản mới. Xin lại chính trang này trước để trình duyệt không lấy bản cũ trong bộ nhớ đệm.
  async function lam(nut) {
    if (X.dangLam) return;
    X.dangLam = true;
    const chu = nut && nut.textContent;
    if (nut) (nut.disabled = true), (nut.textContent = "Đang cập nhật…");
    try {
      sessionStorage.setItem("l360:cn", X.may.ma);
    } catch (e) {}
    await Promise.race([fetch(location.href.split("#")[0], { cache: "reload" }).catch(() => {}), new Promise((r) => setTimeout(r, 4000))]);
    location.reload();
    // Trang có việc chưa lưu thì trình duyệt hỏi lại; thầy cô chọn ở lại thì trả nút về như cũ.
    setTimeout(() => {
      X.dangLam = false;
      if (nut && nut.isConnected) (nut.disabled = false), (nut.textContent = chu);
    }, 3000);
  }

  /* ---------- Có gì mới ---------- */
  function xem() {
    const m = u.modal(`<h2 class="cn-h">Có gì mới</h2><div class="cn-ds"><p class="small muted">Đang tải…</p></div>`);
    const box = u.$(".cn-ds", m.el);
    const dung = (ep) =>
      hoi(ep)
        .then(() => {
          if (!m.el.isConnected || !X.may) return;
          const moi = coMoi();
          box.innerHTML = `<div class="cn-tt ${moi ? "co" : ""}">${L360.icon(moi ? "download" : "check")}<span class="grow"><b>${moi ? "Đã có bản cập nhật" : "Thầy cô đang dùng bản mới nhất"}</b><small>Bản đang chạy: ${ngay(BAN)} (${MA})</small></span>${moi ? `<button class="btn primary" data-m="lam">Cập nhật ngay</button>` : `<button class="btn sm" data-m="hoi">Kiểm tra lại</button>`}</div>
            ${X.may.ban
              .map((b) => `<article><time>${ngay(b.id)}</time><div><h3>${u.esc(b.ten)}${b.id > BAN ? `<span class="pill">Bản mới</span>` : ""}</h3>${dong([b], 20)}${b.trang && b.id <= BAN ? `<a href="${u.esc(b.trang[0])}${dt()}">${u.esc(b.trang[1])}</a>` : ""}</div></article>`)
              .join("")}`;
          const l = u.$('[data-m="lam"]', box), k = u.$('[data-m="hoi"]', box);
          if (l) l.onclick = () => lam(l);
          if (k)
            k.onclick = () => {
              k.disabled = true;
              k.textContent = "Đang kiểm tra…";
              dung(true).then(() => !coMoi() && u.toast("Đang dùng bản mới nhất.", "ok"));
            };
          danhDau(BAN);
          ve();
        })
        .catch(() => {
          if (m.el.isConnected) box.innerHTML = `<p>Chưa tải được danh sách. Thầy cô kiểm tra mạng rồi mở lại mục này.</p>`;
        });
    dung(true);
  }

  /* ---------- Chạy trên trang của giáo viên (gọi từ L360.shell.bindUserMenu) ---------- */
  function start() {
    if (X.chay || !MA || window.top !== window) return;
    X.chay = true;
    let cho = "";
    try {
      cho = sessionStorage.getItem("l360:cn") || "";
      sessionStorage.removeItem("l360:cn");
    } catch (e) {}
    if (cho && cho === MA) {
      danhDau(BAN);
      u.toast("Đã cập nhật xong. Thầy cô đang dùng bản mới nhất.", "ok", 4000);
    } else if (cho) X.hen = Date.now() + HOI; // máy chủ chưa kịp trả bản mới: lát nữa mới mời lại
    cham();
    const thu = (ep) => hoi(ep).then(ve, () => {});
    setTimeout(() => thu(true), daXem() < BAN ? 1500 : 15000);
    setInterval(() => {
      if (document.hidden) return;
      // Thẻ “vừa được cập nhật” tự đóng sau khoảng một phút thầy cô có thao tác trên trang; rời máy thì không tính.
      if (X.loai.startsWith("vua") && Date.now() - X.dongTay < 10000 && ++X.nhin >= 6) danhDau(BAN);
      if (Date.now() - X.luc >= HOI) thu(true);
      else ve();
    }, 10000);
    document.addEventListener("visibilitychange", () => !document.hidden && thu());
    addEventListener("online", () => thu());
    addEventListener("hashchange", ve);
    document.addEventListener("fullscreenchange", ve);
    new MutationObserver(ve).observe(root, { attributes: true, attributeFilter: ["class"] });
    // Có gõ, chọn hoặc kéo tệp vào trang: khi mời cập nhật thì nhắc lưu trước.
    const nhap = (e) => {
      if (X.doDang || !e.isTrusted || (e.target && e.target.type === "search")) return;
      X.doDang = true;
      ve();
    };
    ["input", "change", "drop"].forEach((k) => document.addEventListener(k, nhap, true));
    ["pointermove", "pointerdown", "keydown", "wheel"].forEach((k) => addEventListener(k, () => (X.dongTay = Date.now()), { passive: true }));
  }

  L360.CapNhat = { start, xem, lam, banCu, ma: MA, ban: BAN, _x: X };
})();
