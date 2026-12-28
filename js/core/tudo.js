/* 360° Arena – tủ đồ của học sinh: ví xu, kho đồ, cửa hàng, đổi Tò He. Chỉ tài khoản Google mới lưu và mua được.
   Danh mục đồ, giá, mã món lấy từ L360.TH (js/core/tohe.js); cách ghi xu, mua đồ giữ nguyên theo luật Firebase (arena/w, own, cl, look). */
(function () {
  const L360 = window.L360, u = L360.u, S = () => L360.store, TH = L360.TH;
  const TD = { c: 0, own: {}, look: "", cl: {}, moi: false };
  const KEY = "l360:ar-nv", K = () => TH.SLOTS || [];
  const so = (ma) => { const o = TH.doc(ma); return K().map((s) => o[s[0]] || 0); }; // mã → mảng số theo thứ tự khe
  const maCua = (l) => TH.ma(Object.fromEntries(K().map((s, i) => [s[0], l[i] || 0])));
  const nho = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; };
  TD.member = () => !!(S().auth.user && !S().auth.user.anonymous);
  const uid = () => S().auth.user.uid;
  TD.has = (s, i) => TH.gia(s, i) === 0 || !!TD.own[TH.mon(s, i)];
  // Bỏ món chưa sở hữu khỏi nhân vật
  TD.allow = (ma) => (K().length ? maCua(so(ma).map((v, s) => (TD.has(s, v) ? v : 0))) : TH.doc(ma).ma);
  TD.load = async () => {
    const may = nho(KEY) || "";
    Object.assign(TD, { c: 0, own: {}, cl: {}, look: "" });
    if (TD.member()) {
      const [w, o, c, l] = await Promise.all(["w", "own", "cl", "look"].map((p) => S().get(`arena/${p}/${uid()}`).catch(() => null)));
      Object.assign(TD, { c: (w || {}).c || 0, own: o || {}, cl: c || {}, look: l || "" });
    }
    TD.moi = !TD.look && !may; // lần đầu chơi trên máy này
    TD.look = TD.allow(TD.look || may || TH.rand());
    nho(KEY, TD.look);
    return TD;
  };
  // Huy hiệu: gom từ các phiên đã nhận xu (máy chủ xác nhận), nhớ lại trên máy để lần sau khỏi hỏi
  TD.badges = async () => {
    const A = L360.Arena, n = {}, k = "l360:ar-bd:" + uid();
    let m = {};
    try { m = JSON.parse(nho(k) || "{}"); } catch (e) {}
    await Promise.all(Object.keys(TD.cl).filter((c) => m[c] == null).slice(-60).map(async (c) => {
      const v = await S().get(`arena/s/${c}/ctl/${uid()}/bd`).catch(() => undefined);
      if (v !== undefined) m[c] = v || "";
    }));
    nho(k, JSON.stringify(m));
    Object.values(m).forEach((v) => String(v).split(",").forEach((b) => A.BD[b] && (n[b] = (n[b] || 0) + 1)));
    const x = { phien: Object.keys(TD.cl).length, do: Object.keys(TD.own).length };
    Object.keys(A.BD).forEach((b) => A.BD[b].t && A.BD[b].t(x) && (n[b] = 1));
    return n;
  };
  TD.save = async (ma) => {
    TD.look = TD.allow(ma);
    TD.moi = false;
    nho(KEY, TD.look);
    if (TD.member()) await S().set(`arena/look/${uid()}`, TD.look).catch((e) => console.warn(e));
    return TD.look;
  };
  // Nhận xu của một phiên (giáo viên thưởng ở s/mã/aw); trả về số xu nhận được
  TD.claim = async (ma, n) => {
    if (!TD.member() || TD.cl[ma] || !(n > 0)) return 0;
    try {
      await S().update("arena", { [`w/${uid()}`]: { c: TD.c + n, last: String(ma) }, [`cl/${uid()}/${ma}`]: true });
      TD.c += n;
      TD.cl[ma] = true;
      return n;
    } catch (e) { console.warn(e); return 0; }
  };
  TD.buy = async (s, i) => {
    const it = TH.mon(s, i), p = TH.gia(s, i);
    if (TD.c < p) throw new Error(`Còn thiếu ${p - TD.c} xu.`);
    await S().update("arena", { [`w/${uid()}`]: { c: TD.c - p, last: it }, [`own/${uid()}/${it}`]: true });
    TD.c -= p;
    TD.own[it] = true;
  };
  TD.login = async () => {
    try {
      await S().auth.signInGoogle();
      await TD.load();
      return true;
    } catch (e) {
      console.warn(e);
      if (!/popup-closed|cancelled/.test(String(e && e.code))) u.toast(/popup-blocked/.test(String(e.code)) ? "Trình duyệt chặn cửa sổ đăng nhập. Em cho phép cửa sổ bật lên rồi thử lại." : "Chưa đăng nhập được. Em thử lại nhé.", "bad", 4000);
      return false;
    }
  };
  const xu = (TD.xu = (n) => `<span class="xu"><i role="img" aria-label="xu"></i>${Number(n).toLocaleString("vi-VN")}</span>`);

  /* ================= Giao diện ================= */
  const DAU = ["loai", "toc", "mautoc", "mat", "mieng", "mu", "kinh"], SW = { da: 1, mautoc: 1, mauao: 1 }; // món nằm trên đầu: chụp cận mặt; màu: hiện ô màu
  const HIEM = { 0: "Có sẵn", a: "Thường", b: "Đẹp", c: "Hiếm", d: "Sử thi", e: "Huyền thoại" };
  const bac = (s, i) => K()[s][2][i][1];
  // Bộ sưu tập: mỗi bộ là vài món phối sẵn, bấm vào là mặc thử
  const BO = [
    ["Phong cách đường phố", "Đồ hiện đại, đi học đi chơi đều hợp", [["Hoodie", { ao: 2, mu: 18, lung: 19, mauao: 1 }], ["Bóng chày", { ao: 18, mu: 27, mauao: 2 }], ["Techwear", { ao: 32, kinh: 2 }], ["Bóng rổ", { ao: 3, mu: 20, mauao: 3 }], ["Khoác gió", { ao: 22, mu: 1, lung: 1, mauao: 0 }], ["Yếm bò", { ao: 33, mu: 19, mauao: 4 }], ["Sân khấu", { ao: 31, lung: 17 }]]],
    ["Cổ phục Việt", "Áo dài, áo tấc, Nhật bình, giao lĩnh", [["Áo dài, mấn", { ao: 4, mu: 6, mauao: 5 }], ["Áo tấc", { ao: 8, mu: 5, mauao: 2 }], ["Nhật bình", { ao: 29, mu: 6 }], ["Giao lĩnh", { ao: 30, lung: 3 }], ["Tứ thân", { ao: 13, mu: 12 }], ["Bà ba", { ao: 14, mu: 4 }]]],
    ["Sắc màu dân tộc", "Trang phục của các dân tộc anh em", [["H'Mông", { ao: 23, mu: 24 }], ["Thái", { ao: 24, mu: 23 }], ["Dao đỏ", { ao: 25, mu: 25 }], ["Tày", { ao: 26 }], ["Chăm", { ao: 27, mu: 21 }], ["Khmer", { ao: 28 }]]],
    ["Theo dòng lịch sử", "Từ Văn Lang tới các vị tướng", [["Lạc Việt", { ao: 17, mu: 14, lung: 8 }], ["Tướng quân", { ao: 16, mu: 15, lung: 14 }], ["Miền Tây", { ao: 21, mu: 19 }], ["Cờ đỏ sao vàng", { ao: 12, lung: 10 }], ["Hoàng gia", { ao: 11, mu: 10 }]]],
    ["Ước mơ nghề nghiệp", "Em muốn làm gì sau này", [["Nhà khoa học", { ao: 20, kinh: 6 }], ["Phi hành gia", { ao: 10, mu: 11, lung: 6 }], ["Doanh nhân", { ao: 6, mauao: 1 }], ["Võ sĩ", { ao: 5, mu: 20 }], ["Siêu nhân", { ao: 9, lung: 4, mauao: 6 }]]],
    ["Mùa đông", "Ấm áp và lấp lánh", [["Giáng sinh", { ao: 7, mu: 7 }], ["Tuần lộc", { ao: 19, mu: 9, mauao: 3 }], ["Áo phao", { ao: 35, mu: 3, mauao: 5 }], ["Len cổ lọ", { ao: 19, mu: 26, kinh: 1, mauao: 9 }]]]
  ];
  const V = (p) => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const IC = {
    da: V('<path d="M12 3c4 5 6 7.500 6 11a6 6 0 0 1-12 0c0-3.500 2-6 6-11z"/>'), loai: V('<rect x="4" y="6" width="16" height="13" rx="6"/><path d="M8 7l3 4M12 6l3 4M16 7l2 3"/>'), toc: V('<path d="M12 20c-4 0-6-2-6-5 0-4 5-4 5-8 0-2-1-3-2-4 5 1 8 4 8 8 0 1-.4 2-1 3 1 0 2-.6 2.500-1.500.6 4-2 7.500-6.500 7.500z"/>'), mautoc: V('<path d="M4 8c5-5 11 5 16 0M4 16c5-5 11 5 16 0"/>'), mat: V('<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="3"/>'), mieng: V('<path d="M4 10c4 7 12 7 16 0M4 10c4 2 12 2 16 0"/>'),
    ao: V('<path d="M8 3L3 6.500 5 11l2-1v11h10V10l2 1 2-4.500L16 3c-.500 2-2 3-4 3S8.500 5 8 3z"/>'), mauao: V('<path d="M4 13l8-9 8 9a5 5 0 0 1-5 7H9a5 5 0 0 1-5-7z"/><path d="M5 14h14"/>'), mu: V('<path d="M4 17a8 8 0 0 1 16 0M2 17h20c0 2-2 3-4 3H6c-2 0-4-1-4-3z"/>'), kinh: V('<circle cx="7" cy="13" r="4"/><circle cx="17" cy="13" r="4"/><path d="M11 13h2M3 12l2-5M21 12l-2-5"/>'), lung: V('<path d="M6 9a6 6 0 0 1 12 0v11H6zM9 20v-5h6v5M9.500 4V3h5v1"/>'), thu: V('<circle cx="7" cy="9" r="1.800"/><circle cx="12" cy="6.500" r="1.800"/><circle cx="17" cy="9" r="1.800"/><path d="M12 12c3 0 5 3 5 5s-2 3-5 2c-3 1-5 0-5-2s2-5 5-5z"/>'), hieu: V('<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM19 16v4M17 18h4"/>')
  };
  const HOP = V('<path d="M4 9h16v10.500H4zM3 5.500h18V9H3zM12 5.500v14M12 5.500C9 5.500 7.500 4.500 7.500 3.200 7.500 1.800 9 1.600 10 2.300c1.200.8 2 3.200 2 3.200s.8-2.400 2-3.200c1-.7 2.500-.5 2.500.9 0 1.300-1.500 2.300-4.500 2.300z"/>');
  const KBO = "l360:ar-bo", boLuu = () => { try { return JSON.parse(nho(KBO) || "[]").filter((x) => typeof x === "string").slice(0, 8); } catch (e) { return []; } };
  // Ảnh món: vẽ một lần ra canvas nhỏ, có bộ nhớ đệm của TH nên lướt cửa hàng khỏi giật
  const io = window.IntersectionObserver ? new IntersectionObserver((l) => l.forEach((x) => x.isIntersecting && (io.unobserve(x.target), veAnh(x.target))), { rootMargin: "300px" }) : null;
  const veAnh = (e) => L360.TH.canvas(e.dataset.ma, { khung: e.dataset.kh || "than", co: 220, tt: "thuong" }).then((c) => { const k = document.createElement("canvas"); k.width = c.width; k.height = c.height; k.getContext("2d").drawImage(c, 0, 0); e.replaceChildren(k); }).catch((x) => console.warn(x));
  const anh = (ma, kh) => `<span class="td-a" data-ma="${ma}" data-kh="${kh}"></span>`;

  // Mở tủ đồ. onDone(mã) khi bấm dùng; onLogin() sau khi đăng nhập Google
  TD.open = ({ onDone, onLogin } = {}) => {
    const HS = L360.HS, S0 = K();
    if (!S0.length) return u.toast("Tủ đồ đang được sắp lại, em quay lại sau nhé.", "", 2600);
    const goc = so(TD.look), el = document.createElement("div");
    let cfg = goc.slice(), trang = "do", tab = TH.ID.ao, xep = "moi";
    el.className = "td";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.setAttribute("aria-label", "Tủ đồ");
    const TR = [["do", "Trang phục"], ["bo", "Phối sẵn"], ["hop", "Hộp bí ẩn"], ["hh", "Huy hiệu"]];
    el.innerHTML = `<header><button type="button" class="tron" data-dong aria-label="Đóng tủ đồ">${HS.ic("lui")}</button><nav class="vien" role="tablist">${TR.map(([k, t]) => `<button type="button" role="tab" data-p="${k}">${t}</button>`).join("")}</nav><div class="td-vi"></div></header>
      <section class="td-n"><i class="vong"></i><div class="td-nv"></div><div class="td-u"><button type="button" class="tron" data-u="xx" title="Phối ngẫu nhiên" aria-label="Phối ngẫu nhiên">${HS.ic("xucxac")}</button><button type="button" class="tron" data-u="luu" title="Lưu bộ này" aria-label="Lưu bộ này">${HS.ic("dau")}</button><button type="button" class="tron" data-u="anh" title="Tải ảnh Tò He" aria-label="Tải ảnh Tò He">${HS.ic("tai")}</button><button type="button" class="tron" data-u="lai" title="Trả lại như lúc đầu" aria-label="Trả lại như lúc đầu">${HS.ic("lap")}</button></div><div class="td-bl"></div><div class="td-m"></div></section>
      <section class="td-k"><nav class="td-t" aria-label="Loại đồ"></nav><div class="td-f"></div><div class="td-g"></div></section>`;
    document.body.append(el);
    const q = (s) => u.$(s, el), nv = TH.song(q(".td-nv"), maCua(cfg), { tt: "vui" }), g = q(".td-g");
    const phim = (e) => { if (e.key === "Escape" && !u.$(".hop-n")) (e.stopPropagation(), dong()); };
    const dong = () => { document.removeEventListener("keydown", phim, true); nv.huy(); el.remove(); };
    document.addEventListener("keydown", phim, true);
    q("[data-dong]").onclick = dong;
    const thieu = () => cfg.map((v, s) => (TD.has(s, v) ? null : [s, v])).filter(Boolean);
    const mac = (o, tt = "reo") => { cfg = Array.isArray(o) ? o.slice() : cfg.map((v, s) => (o[S0[s][0]] != null ? o[S0[s][0]] : v)); nv.dat(maCua(cfg)); nv.doi(tt, { giu: 1000 }); ve(); };
    const dau = () => {
      u.$$("[data-p]", el).forEach((b) => { b.classList.toggle("on", b.dataset.p === trang); b.setAttribute("aria-selected", b.dataset.p === trang); });
      q(".td-vi").innerHTML = TD.member() ? xu(TD.c) : `<button type="button" class="nut phu gg" data-gg><img src="assets/img/google-g.svg" alt="" width="20" height="20"><span>Đăng nhập để giữ xu</span></button>`;
      if (q("[data-gg]")) q("[data-gg]").onclick = async () => (await TD.login()) && (ve(), onLogin && onLogin());
      const l = thieu(), t = l.reduce((a, [s, i]) => a + TH.gia(s, i), 0), m = q(".td-m");
      m.innerHTML = !l.length ? HS.nut("", "Dùng Tò He này", "chinh", "", "data-dung") : !TD.member() ? `<p class="nho">Em đang mặc thử ${l.length} món. Đăng nhập Google để mua.</p>${HS.nut("", "Dùng những món đã có", "phu", "", "data-dung")}` : `${HS.nut("", `Mua ${l.length > 1 ? `${l.length} món` : ""} ${xu(t)}`, "chinh", "", `data-mua ${t > TD.c ? "disabled" : ""}`)}${t > TD.c ? `<p class="nho">Còn thiếu ${(t - TD.c).toLocaleString("vi-VN")} xu</p>` : ""}`;
      if (u.$("[data-dung]", m)) u.$("[data-dung]", m).onclick = async () => { const c = await TD.save(maCua(cfg)); dong(); onDone && onDone(c); };
      if (u.$("[data-mua]", m)) u.$("[data-mua]", m).onclick = async (e) => {
        e.currentTarget.disabled = true;
        try {
          for (const [s, i] of l) await TD.buy(s, i);
          await TD.save(maCua(cfg));
          vui();
        } catch (er) { console.warn(er); u.toast(/thiếu/.test(er.message) ? er.message : "Chưa mua được. Em kiểm tra mạng rồi thử lại.", "bad", 3500); }
        ve();
      };
      const b = boLuu();
      q(".td-bl").innerHTML = b.map((c, i) => `<span><button type="button" data-bo="${i}" aria-label="Mặc bộ đã lưu ${i + 1}">${TH.svg(c, { khung: "dau" })}</button><button type="button" class="x" data-xb="${i}" aria-label="Bỏ bộ ${i + 1}">${HS.ic("sai")}</button></span>`).join("");
      u.$$("[data-bo]", el).forEach((x) => (x.onclick = () => mac(so(b[x.dataset.bo]))));
      u.$$("[data-xb]", el).forEach((x) => (x.onclick = () => { b.splice(Number(x.dataset.xb), 1); nho(KBO, JSON.stringify(b)); dau(); }));
    };
    const vui = () => { HS.am("nhan"); nv.doi("reo", { giu: 1400 }); const r = q(".td-nv").getBoundingClientRect(); HS.no(r.left + r.width / 2, r.top + r.height * 0.4, 50); };
    const anhHet = () => u.$$(".td-a", g).forEach((e) => (io ? io.observe(e) : veAnh(e)));

    /* ----- Bốn trang ----- */
    const T = {
      do() {
        const s = S0[tab], mua = s[2].some((x) => x[1] !== "0");
        q(".td-t").innerHTML = S0.map((x, i) => `<button type="button" data-t="${i}" class="${i === tab ? "on" : ""}" aria-pressed="${i === tab}">${IC[x[0]] || ""}<span>${x[1].split(",")[0]}</span></button>`).join("");
        q(".td-f").innerHTML = mua ? `<h2>${s[1]}</h2><div class="vien">${[["moi", "Mặc định"], ["xu", "Giá thấp"], ["hiem", "Hiếm trước"], ["co", "Đã có"]].map(([k, t]) => `<button type="button" data-xs="${k}" class="${xep === k ? "on" : ""}">${t}</button>`).join("")}</div>` : `<h2>${s[1]}</h2>`;
        let ds = s[2].map((_, i) => i);
        if (mua && xep === "co") ds = ds.filter((i) => TD.has(tab, i));
        if (mua && xep === "xu") ds.sort((a, b) => TH.gia(tab, a) - TH.gia(tab, b) || a - b);
        if (mua && xep === "hiem") ds.sort((a, b) => TH.gia(tab, b) - TH.gia(tab, a) || a - b);
        g.className = "td-g" + (SW[s[0]] ? " mau" : "");
        g.innerHTML = ds.map((i) => { const h = TD.has(tab, i), k = bac(tab, i); return `<button type="button" data-i="${i}" class="b-${k} ${cfg[tab] === i ? "on" : ""}" aria-pressed="${cfg[tab] === i}">${SW[s[0]] ? `<i style="background:${(TH.MAU[s[0]] || [])[i] || "#888"}"></i>` : anh(maCua(cfg.map((v, x) => (x === tab ? i : v))), DAU.includes(s[0]) ? "dau" : "than")}<b>${u.esc(s[2][i][0])}</b>${k === "0" ? "" : `<small>${h ? `${HS.ic("dung")} Đã có` : `${xu(TH.gia(tab, i))}<em>${HIEM[k]}</em>`}</small>`}</button>`; }).join("");
        u.$$("[data-t]", el).forEach((b) => (b.onclick = () => { tab = Number(b.dataset.t); HS.am("bam"); ve(); g.scrollTop = 0; }));
        u.$$("[data-xs]", el).forEach((b) => (b.onclick = () => { xep = b.dataset.xs; ve(); }));
        u.$$("[data-i]", g).forEach((b) => (b.onclick = () => {
          cfg[tab] = Number(b.dataset.i);
          nv.dat(maCua(cfg));
          nv.doi("vui", { giu: 700 });
          HS.am("chon");
          u.$$("[data-i]", g).forEach((x) => (x.classList.toggle("on", x === b), x.setAttribute("aria-pressed", x === b)));
          dau();
        }));
        const a = q(".td-t .on");
        a && a.scrollIntoView({ inline: "center", block: "nearest" });
      },
      bo() {
        const ma = (o) => maCua(cfg.map((v, s) => { const k = S0[s][0]; return o[k] != null ? o[k] : ["mu", "kinh", "lung", "hieu", "thu"].includes(k) ? 0 : v; }));
        g.innerHTML = BO.map(([t, d, l], a) => `<div class="td-w"><h2>${t}</h2><p>${d}</p></div>${l.map(([n, o], b) => { const gia = u.entries(o).reduce((x, [k, i]) => x + (TD.has(TH.ID[k], i) ? 0 : TH.gia(k, i)), 0); return `<button type="button" data-st="${a},${b}">${anh(ma(o), "than")}<b>${u.esc(n)}</b><small>${gia ? xu(gia) : `${HS.ic("dung")} Đã có đủ`}</small></button>`; }).join("")}`).join("");
        u.$$("[data-st]", g).forEach((b) => (b.onclick = () => { const [x, y] = b.dataset.st.split(","); HS.am("chon"); mac(so(ma(BO[x][2][y][1]))); }));
      },
      hop() {
        g.innerHTML = `<div class="td-w"><h2>Hộp bí ẩn</h2><p>Mỗi hộp có một món em chưa có, giá đúng bằng bậc đó và chắc chắn không trùng.</p></div>${["a", "b", "c", "d"].map((k) => { const n = conLai(k).length; return `<button type="button" class="hop-b b-${k}" data-hop="${k}" ${!n || (TD.member() && TD.c < TH.GIA[k]) ? "disabled" : ""}><span class="hop-i">${HOP}</span><b>Hộp ${HIEM[k]}</b><small>${n ? xu(TH.GIA[k]) : "Em đã có đủ"}</small></button>`; }).join("")}`;
        u.$$("[data-hop]", g).forEach((b) => (b.onclick = () => moHop(b.dataset.hop, b)));
      },
      hh() {
        const A = L360.Arena, hien = (n) => (g.innerHTML = `${TD.member() ? "" : `<div class="td-w"><p>Đăng nhập Google để giữ huy hiệu.</p></div>`}${Object.keys(A.BD).map((b) => `<div class="td-hh ${n[b] ? "" : "off"}">${A.badge(b, 84, !n[b])}<b>${A.BD[b].ten}${n[b] > 1 ? ` ×${n[b]}` : ""}</b><small>${A.BD[b].mo}</small></div>`).join("")}`);
        hien({});
        if (TD.member()) TD.badges().then((n) => trang === "hh" && el.isConnected && hien(n));
      }
    };
    const conLai = (k) => S0.flatMap((s, si) => s[2].map((_, i) => [si, i]).filter(([a, i]) => bac(a, i) === k && !TD.has(a, i)));
    async function moHop(k, b) {
      if (!TD.member()) return u.toast("Em đăng nhập Google để mở hộp nhé.", "", 3000);
      const l = conLai(k), [s, i] = l[Math.floor(Math.random() * l.length)] || [];
      if (s == null) return;
      b.disabled = true;
      const o = u.html(`<div class="td-mo b-${k}"><div class="hop-i rung">${HOP}</div></div>`);
      el.append(o);
      HS.am("quay");
      try {
        await Promise.all([TD.buy(s, i), HS.nghi(1250)]);
      } catch (e) {
        console.warn(e);
        o.remove();
        u.toast(/thiếu/.test(e.message) ? e.message : "Chưa mở được hộp. Em kiểm tra mạng rồi thử lại, xu vẫn còn nguyên.", "bad", 3500);
        return ve();
      }
      const n0 = S0[s][0], ma = maCua(cfg.map((v, x) => (x === s ? i : v)));
      o.innerHTML = `<div class="mon"><i class="vong"></i>${SW[n0] ? `<i class="o-mau" style="background:${TH.MAU[n0][i]}"></i>` : `<div class="mon-a">${TH.svg(ma, { khung: DAU.includes(n0) ? "dau" : "than", tt: "reo" })}</div>`}<p class="nhan">${HIEM[k]} · ${S0[s][1]}</p><h2>${u.esc(S0[s][2][i][0])}</h2><div class="hop-nut">${HS.nut("", "Để sau", "phu", "", "data-m=0")}${HS.nut("", "Mặc ngay", "chinh", "", "data-m=1")}</div></div>`;
      HS.am("dich");
      HS.no(innerWidth / 2, innerHeight * 0.42, 80);
      u.$$("[data-m]", o).forEach((x) => (x.onclick = async () => { o.remove(); if (x.dataset.m === "1") (mac({ [n0]: i }), thieu().length || (await TD.save(maCua(cfg)))); ve(); }));
    }
    const ve = () => { const y = g.scrollTop; dau(); el.dataset.trang = trang; q(".td-t").innerHTML = q(".td-f").innerHTML = ""; g.className = "td-g"; T[trang](); g.scrollTop = y; anhHet(); };
    u.$$("[data-p]", el).forEach((b) => (b.onclick = () => { trang = b.dataset.p; HS.am("bam"); ve(); g.scrollTop = 0; }));
    const VIEC = {
      xx: () => { const m = so(TH.rand()), n = m.map((v, s) => { const o = S0[s][2].map((_, i) => i).filter((i) => TD.has(s, i)); return ["mu", "kinh", "lung", "thu", "hieu", "ao", "loai"].includes(S0[s][0]) ? (o.length > 1 && Math.random() < 0.6 ? o[Math.floor(Math.random() * o.length)] : 0) : TD.has(s, v) ? v : 0; }); HS.am("nhan"); mac(n); },
      lai: () => mac(goc, "vui"),
      luu: () => { const c = maCua(cfg), b = boLuu(); if (thieu().length) return u.toast("Bộ này còn món chưa mua nên chưa lưu được.", "", 2800); if (!b.includes(c)) nho(KBO, JSON.stringify([c, ...b].slice(0, 8))); dau(); u.toast("Đã lưu bộ đồ.", "ok", 1800); },
      anh: async () => { try { const c = await TH.canvas(maCua(cfg), { khung: "than", tt: "vui", co: 1000 }), b = await new Promise((r) => c.toBlob(r, "image/png")); u.downloadBlob("to-he-360-arena.png", b); } catch (e) { console.warn(e); u.toast("Chưa tạo được ảnh. Em thử lại nhé.", "", 2500); } }
    };
    u.$$("[data-u]", el).forEach((b) => (b.onclick = () => VIEC[b.dataset.u]()));
    ve();
  };
  L360.TD = TD;
})();
