/* 360° Arena – tủ đồ của học sinh: ví xu, kho đồ, cửa hàng, đổi nhân vật. Chỉ tài khoản Google mới lưu và mua được. */
(function () {
  const L360 = window.L360;
  const u = L360.u;
  const S = () => L360.store;
  const NV = L360.NV;
  const TD = { c: 0, own: {}, look: "", cl: {} };
  const KEY = "l360:ar-nv";
  TD.member = () => !!(S().auth.user && !S().auth.user.anonymous);
  const uid = () => S().auth.user.uid;
  TD.has = (s, i) => NV.price(s, i) === 0 || !!TD.own[NV.item(s, i)];
  // Bỏ món chưa sở hữu khỏi nhân vật
  TD.allow = (code) => NV.code(NV.parse(code).map((v, s) => (TD.has(s, v) ? v : 0)));
  TD.load = async () => {
    let local = "";
    try {
      local = localStorage.getItem(KEY) || "";
    } catch (e) {}
    Object.assign(TD, { c: 0, own: {}, cl: {}, look: "" });
    if (TD.member()) {
      const g = (p) => S().get(`arena/${p}/${uid()}`).catch(() => null);
      const [w, o, c, l] = await Promise.all(["w", "own", "cl", "look"].map(g));
      Object.assign(TD, { c: (w || {}).c || 0, own: o || {}, cl: c || {}, look: l || "" });
    }
    TD.look = TD.allow(TD.look || local || NV.rand());
    try {
      localStorage.setItem(KEY, TD.look);
    } catch (e) {}
    return TD;
  };
  // Huy hiệu: gom từ các phiên đã nhận xu (máy chủ xác nhận), nhớ lại trên máy để lần sau không phải hỏi
  TD.badges = async () => {
    const A = L360.Arena, n = {}, K = "l360:ar-bd:" + uid();
    let m = {};
    try {
      m = JSON.parse(localStorage.getItem(K) || "{}");
    } catch (e) {}
    const need = Object.keys(TD.cl).filter((c) => m[c] == null).slice(-60);
    await Promise.all(need.map(async (c) => {
      const v = await S().get(`arena/s/${c}/ctl/${uid()}/bd`).catch(() => undefined);
      if (v !== undefined) m[c] = v || "";
    }));
    try {
      localStorage.setItem(K, JSON.stringify(m));
    } catch (e) {}
    Object.values(m).forEach((v) => String(v).split(",").forEach((b) => A.BD[b] && (n[b] = (n[b] || 0) + 1)));
    const x = { phien: Object.keys(TD.cl).length, do: Object.keys(TD.own).length };
    Object.keys(A.BD).forEach((b) => A.BD[b].t && A.BD[b].t(x) && (n[b] = 1));
    return n;
  };
  TD.save = async (code) => {
    TD.look = TD.allow(code);
    try {
      localStorage.setItem(KEY, TD.look);
    } catch (e) {}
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
    } catch (e) {
      console.warn(e);
      return 0;
    }
  };
  TD.buy = async (s, i) => {
    const it = NV.item(s, i), p = NV.price(s, i);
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
  const xu = (n) => `<span class="xu"><i aria-label="xu"></i>${Number(n).toLocaleString("vi-VN")}</span>`;
  TD.xu = xu;
  const MAT = ["loai", "da", "toc", "mautoc", "mat", "mieng", "mu", "kinh"]; // món nằm trên đầu: ảnh chụp cận mặt cho dễ chọn
  const SW = { da: 1, mautoc: 1, mauao: 1 };
  const COL = NV.MAU;
  // Độ hiếm theo bậc giá
  const HIEM = { 0: ["Cơ bản", "#8E83B8"], a: ["Thường", "#3D8BF2"], b: ["Đẹp", "#16A97A"], c: ["Hiếm", "#E0408F"], d: ["Sử thi", "#8B3FF0"], e: ["Huyền thoại", "#F08A10"] };
  const bac = (s, i) => NV.SLOTS[s][2][i][1];
  // Bộ sưu tập: mỗi bộ là vài món phối sẵn, bấm vào là mặc thử
  const BO = [
    ["Sắc màu dân tộc", "Trang phục của các dân tộc anh em", [["H'Mông", { ao: 23, mu: 24, toc: 17 }], ["Thái", { ao: 24, mu: 23, toc: 16 }], ["Dao đỏ", { ao: 25, mu: 25, toc: 3 }], ["Tày", { ao: 26, toc: 14, lung: 0 }], ["Chăm", { ao: 27, toc: 7, mu: 21 }], ["Khmer", { ao: 28, toc: 9 }]]],
    ["Cổ phục Việt", "Áo dài, áo tấc, Nhật bình, giao lĩnh", [["Áo dài, mấn", { ao: 4, mu: 6, mauao: 5, toc: 7 }], ["Áo tấc", { ao: 8, mu: 5, mauao: 2, toc: 0 }], ["Nhật bình", { ao: 29, mu: 6, toc: 9 }], ["Giao lĩnh", { ao: 30, toc: 14, lung: 3 }], ["Tứ thân", { ao: 13, mu: 12, toc: 14 }], ["Bà ba", { ao: 14, mu: 4, toc: 3 }]]],
    ["Theo dòng lịch sử", "Từ Văn Lang tới các vị tướng", [["Lạc Việt", { ao: 17, mu: 14, lung: 8, toc: 0 }], ["Tướng quân", { ao: 16, mu: 15, lung: 14, toc: 12 }], ["Nữ tướng", { ao: 16, mu: 0, lung: 4, toc: 19 }], ["Miền Tây", { ao: 21, mu: 19, toc: 1 }], ["Cờ đỏ sao vàng", { ao: 12, lung: 10, toc: 0 }], ["Hoàng gia", { ao: 11, mu: 10, toc: 18 }]]],
    ["Phong cách đường phố", "Đồ hiện đại, năng động", [["Hoodie", { ao: 2, mu: 18, lung: 19, mauao: 1 }], ["Techwear", { ao: 32, toc: 8, kinh: 2 }], ["Bóng chày", { ao: 18, mu: 27, mauao: 2 }], ["Khoác gió", { ao: 22, mu: 1, lung: 1, mauao: 0 }], ["Yếm bò", { ao: 33, mu: 19, mauao: 4 }], ["Sân khấu", { ao: 31, toc: 18, lung: 17 }]]],
    ["Mùa đông", "Ấm áp và lấp lánh", [["Ông già Noel", { ao: 7, mu: 7 }], ["Tuần lộc", { ao: 19, mu: 9, mauao: 3 }], ["Áo phao", { ao: 35, mu: 3, mauao: 5 }], ["Len cổ lọ", { ao: 19, mu: 26, kinh: 1, mauao: 9 }]]],
    ["Ước mơ nghề nghiệp", "Em muốn làm gì sau này", [["Nhà khoa học", { ao: 20, kinh: 6 }], ["Phi hành gia", { ao: 10, mu: 11, lung: 6 }], ["Doanh nhân", { ao: 6, toc: 12, mauao: 1 }], ["Võ sĩ", { ao: 5, mu: 20 }], ["Cầu thủ", { ao: 3, mu: 20, mauao: 3 }], ["Siêu nhân", { ao: 9, lung: 4, mauao: 6 }]]]
  ];
  const HOP = [["a", "Hộp Thường", 0], ["b", "Hộp Đẹp", 120], ["c", "Hộp Hiếm", 285], ["d", "Hộp Sử thi", 235]];
  const V = (p) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const IC = {
    loai: V('<path d="M4 5l4 3h8l4-3v9a8 7 0 0 1-16 0z"/><path d="M9 13h.01M15 13h.01M11 16.500h2"/>'), da: V('<path d="M12 3c4 5 6 7.500 6 11a6 6 0 0 1-12 0c0-3.500 2-6 6-11z"/>'), toc: V('<path d="M5 20V11a7 7 0 0 1 14 0v9M5 12c4 0 7-2 8-5 1 3 3 4 6 5"/>'), mautoc: V('<circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18"/>'), mat: V('<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="3"/>'), mieng: V('<path d="M3 11c3-3 6-4 9-2 3-2 6-1 9 2-3 5-6 7-9 7s-6-2-9-7zM3 11h18"/>'),
    ao: V('<path d="M8 3L3 6.500 5 11l2-1v11h10V10l2 1 2-4.500L16 3c-.500 2-2 3-4 3S8.500 5 8 3z"/>'), mauao: V('<path d="M4 13l8-9 8 9a5 5 0 0 1-5 7H9a5 5 0 0 1-5-7z"/><path d="M5 14h14"/>'), mu: V('<path d="M4 17a8 8 0 0 1 16 0M2 17h20c0 2-2 3-4 3H6c-2 0-4-1-4-3z"/>'), kinh: V('<circle cx="7" cy="13" r="4"/><circle cx="17" cy="13" r="4"/><path d="M11 13h2M3 12l2-5M21 12l-2-5"/>'), lung: V('<path d="M6 9a6 6 0 0 1 12 0v11H6zM9 20v-5h6v5M9.500 4V3h5v1"/>'), thu: V('<circle cx="7" cy="9" r="1.800"/><circle cx="12" cy="6.500" r="1.800"/><circle cx="17" cy="9" r="1.800"/><path d="M12 12c3 0 5 3 5 5s-2 3-5 2c-3 1-5 0-5-2s2-5 5-5z"/>'), hieu: V('<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM19 16v4M17 18h4"/>'), xx: V('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.500 8.500h.01M15.500 15.500h.01M15.500 8.500h.01M8.500 15.500h.01M12 12h.01"/>'), luu: V('<path d="M6 3h12v18l-6-4-6 4z"/>'), anh: V('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.500"/>'), lai: V('<path d="M4 12a8 8 0 1 0 2.500-5.800M4 4v4h4"/>')
  };
  const KBO = "l360:ar-bo";
  const boLuu = () => { try { return JSON.parse(localStorage.getItem(KBO) || "[]").filter((x) => typeof x === "string").slice(0, 8); } catch (e) { return []; } };
  const ghiBo = (l) => { try { localStorage.setItem(KBO, JSON.stringify(l)); } catch (e) {} };
  // Mở tủ đồ. onDone(code) khi bấm Lưu; onLogin() sau khi đăng nhập Google.
  TD.open = async ({ onDone, onLogin } = {}) => {
    let cfg = NV.parse(TD.look), trang = "do", tab = 6, live = null, xep = "moi";
    const goc = cfg.slice(), el = document.createElement("div");
    el.className = "td arena-dark";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", "Tủ đồ nhân vật");
    document.body.append(el);
    document.documentElement.style.overflow = "hidden";
    const lack = () => cfg.map((v, s) => (TD.has(s, v) ? null : [s, v])).filter(Boolean);
    const TR = [["bo", "Bộ sưu tập"], ["do", "Trang phục"], ["hop", "Hộp bí ẩn"], ["hh", "Huy hiệu"]];
    el.innerHTML = `<header class="td-h"><button class="td-x" id="tdX" aria-label="Đóng">‹</button><nav class="td-p" id="tdP" role="tablist"></nav><span class="grow"></span><span id="tdC"></span></header><div class="td-m"><section class="td-r"><div class="td-i"><nav class="td-t" id="tdT" aria-label="Loại đồ"></nav><div class="td-k"><div class="td-f" id="tdF"></div><div class="td-g" id="tdG"></div></div></div></section><section class="td-l"><div class="td-3d" id="td3"></div><div class="td-u"><button id="tdR" title="Phối ngẫu nhiên">${IC.xx}</button><button id="tdB2" title="Lưu bộ đồ này">${IC.luu}</button><button id="tdA" title="Tải ảnh nhân vật">${IC.anh}</button><button id="tdZ" title="Trả lại như lúc đầu">${IC.lai}</button></div><div class="td-bs" id="tdBs"></div><div class="td-b"><div id="tdN"></div><button class="ac-btn" id="tdS">Dùng nhân vật này</button></div></section></div>`;
    const q = (s) => u.$(s, el);
    const mac = (o, act = "nhay") => {
      cfg = Array.isArray(o) ? o.slice() : cfg.map((v, s) => { const k = NV.SLOTS[s][0]; return o[k] != null ? o[k] : v; });
      live && (live.set(NV.code(cfg)), act && live.act(act));
      draw();
    };
    const vui = () => {
      L360.sound && L360.sound.award && L360.sound.award();
      L360.CD && L360.CD.burst(60);
      live && live.act("nhay");
    };
    const head = () => {
      q("#tdP").innerHTML = TR.map(([k, t]) => `<button role="tab" data-p="${k}" class="${trang === k ? "on" : ""}">${t}</button>`).join("");
      u.$$("[data-p]", el).forEach((b) => (b.onclick = () => ((trang = b.dataset.p), draw(), (q("#tdG").scrollTop = 0))));
      q("#tdC").innerHTML = TD.member() ? xu(TD.c) : `<button class="td-gg" id="tdL"><img src="assets/img/google-g.svg" alt="" width="18" height="18"> Đăng nhập Google để lưu xu, mua đồ</button>`;
      if (q("#tdL")) q("#tdL").onclick = async () => (await TD.login()) && (draw(), onLogin && onLogin());
      const l = lack(), t = l.reduce((a, [s, i]) => a + NV.price(s, i), 0);
      q("#tdN").innerHTML = l.length ? `${TD.member() ? `<button class="ac-btn mua" id="tdB" ${t > TD.c ? "disabled" : ""}>Mua ${l.length > 1 ? `${l.length} món ` : ""}${xu(t)}</button>${t > TD.c ? `<p class="td-n">Còn thiếu ${t - TD.c} xu</p>` : ""}` : `<p class="td-n">Đang mặc thử. Đăng nhập Google để mua.</p>`}` : "";
      q("#tdS").hidden = TD.member() && l.length > 0 && t <= TD.c;
      if (q("#tdB"))
        q("#tdB").onclick = async (e) => {
          e.currentTarget.disabled = true;
          try {
            for (const [s, i] of l) await TD.buy(s, i);
            await TD.save(NV.code(cfg));
            vui();
          } catch (err) {
            console.warn(err);
            u.toast(/thiếu/.test(err.message) ? err.message : "Chưa mua được. Em kiểm tra mạng rồi thử lại.", "bad", 3500);
          }
          draw();
        };
      const b = boLuu();
      q("#tdBs").innerHTML = b.map((c, i) => `<span><button data-bo="${i}" title="Mặc bộ đã lưu">${NV.html(c, 60, "dau")}</button><button data-xb="${i}" aria-label="Bỏ bộ này">✕</button></span>`).join("");
      u.$$("[data-bo]", el).forEach((x) => (x.onclick = () => mac(NV.parse(b[x.dataset.bo]))));
      u.$$("[data-xb]", el).forEach((x) => (x.onclick = () => (b.splice(Number(x.dataset.xb), 1), ghiBo(b), head())));
    };
    const huyHieu = () => {
      const A = L360.Arena, g = q("#tdG"), show = (n) => (g.innerHTML = `${TD.member() ? "" : `<p class="td-n td-w">Đăng nhập Google để giữ huy hiệu.</p>`}${Object.keys(A.BD).map((b) => `<div class="td-bd ${n[b] ? "" : "off"}" style="--bd:${A.BD[b].mau}">${A.badge(b, 84, !n[b])}<b>${A.BD[b].ten}${n[b] > 1 ? ` ×${n[b]}` : ""}</b><small>${A.BD[b].mo}</small><u>${n[b] ? "Đã đạt" : "Chưa đạt"}</u></div>`).join("")}`);
      show({});
      if (TD.member()) TD.badges().then((n) => trang === "hh" && show(n));
    };
    const suuTap = () => {
      const ma = (o) => NV.code(cfg.map((v, s) => { const k = NV.SLOTS[s][0]; return o[k] != null ? o[k] : ["mu", "kinh", "lung", "hieu", "thu"].includes(k) ? 0 : v; }));
      q("#tdG").innerHTML = BO.map(([t, d, l], a) => `<div class="td-w td-st"><h3>${t}</h3><p>${d}</p></div>${l.map(([n, o], b) => { const gia = u.entries(o).reduce((x, [k, i]) => { const s = NV.ID[k]; return x + (TD.has(s, i) ? 0 : NV.price(s, i)); }, 0); return `<button data-st="${a},${b}" class="bo">${NV.html(ma(o), 150, "gan")}<span>${u.esc(n)}</span>${gia ? xu(gia) : `<small>Đã có đủ</small>`}</button>`; }).join("")}`).join("");
      u.$$("[data-st]", el).forEach((b) => (b.onclick = () => { const [x, y] = b.dataset.st.split(","); mac(NV.parse(ma(BO[x][2][y][1])), "xoay"); }));
    };
    const conLai = (k) => NV.SLOTS.flatMap((s, si) => s[2].map((x, i) => [si, i]).filter(([a, i]) => bac(a, i) === k && !TD.has(a, i)));
    const hopQua = () => {
      q("#tdG").innerHTML = `<p class="td-w td-hd">Mỗi hộp có một món em chưa có, đúng bằng giá của bậc đó. Không trúng trùng.</p>${HOP.map(([k, t, h]) => { const n = conLai(k).length; return `<div class="td-hop" style="--h:${h}deg;--m:${HIEM[k][1]}"><img src="assets/arena/do-ruong.webp" alt=""><b>${t}</b><small>${n ? `Còn ${n} món` : "Em đã có đủ"}</small><button class="ac-btn sm" data-hop="${k}" ${!n || (TD.member() && TD.c < NV.PRICE[k]) ? "disabled" : ""}>Mở ${xu(NV.PRICE[k])}</button></div>`; }).join("")}`;
      u.$$("[data-hop]", el).forEach((b) => (b.onclick = () => moHop(b.dataset.hop, b)));
    };
    const moHop = async (k, b) => {
      if (!TD.member()) return u.toast("Em đăng nhập Google để mở hộp nhé.", "", 3000);
      const l = conLai(k), [s, i] = l[Math.floor(Math.random() * l.length)] || [];
      if (s == null) return;
      b.disabled = true;
      const o = u.html(`<div class="td-mo" style="--m:${HIEM[k][1]}"><i class="tia"></i><div class="hop"><img src="assets/arena/do-ruong.webp" alt=""></div><div class="mon"></div></div>`);
      el.append(o);
      try {
        await Promise.all([TD.buy(s, i), new Promise((r) => setTimeout(r, 1350))]);
      } catch (e) {
        console.warn(e);
        o.remove();
        u.toast(/thiếu/.test(e.message) ? e.message : "Chưa mở được hộp. Em kiểm tra mạng rồi thử lại, xu chưa bị trừ.", "bad", 3500);
        return draw();
      }
      const ma = NV.code(cfg.map((v, x) => (x === s ? i : v))), n0 = NV.SLOTS[s][0];
      o.classList.add("ra");
      u.$(".hop img", o).src = "assets/arena/do-ruongmo.webp";
      u.$(".mon", o).innerHTML = `<div class="mon-a">${SW[n0] ? `<i class="td-sw" style="background:${COL[n0][i]}"></i>` : NV.html(ma, 250, MAT.includes(n0) ? "dau" : "gan")}</div><em>${HIEM[k][0]}</em><h2>${u.esc(NV.SLOTS[s][2][i][0])}</h2><p>${NV.SLOTS[s][1]}</p><div><button class="ac-btn" data-m="1">Mặc ngay</button><button class="ac-btn ghost" data-m="0">Để sau</button></div>`;
      vui();
      u.$$("[data-m]", o).forEach((x) => (x.onclick = async () => {
        o.remove();
        if (x.dataset.m === "1") (mac({ [n0]: i }, "xoay"), await TD.save(NV.code(cfg)));
        draw();
      }));
    };
    const draw = () => {
      head();
      el.dataset.trang = trang;
      q("#tdF").innerHTML = "";
      if (trang === "hh") return huyHieu();
      if (trang === "bo") return suuTap();
      if (trang === "hop") return hopQua();
      q("#tdT").innerHTML = NV.SLOTS.map((s, i) => `<button data-t="${i}" class="${i === tab ? "on" : ""}" title="${s[1]}">${IC[s[0]] || ""}<span>${s[1].split(",")[0]}</span></button>`).join("");
      const s = NV.SLOTS[tab], mua = s[2].some((x) => x[1] !== "0");
      q("#tdF").innerHTML = `<h2>${s[1]}</h2>${mua ? `<div class="td-xs">${[["moi", "Mặc định"], ["xu", "Giá thấp trước"], ["hiem", "Hiếm trước"], ["co", "Đã có"]].map(([k, t]) => `<button data-xs="${k}" class="${xep === k ? "on" : ""}">${t}</button>`).join("")}</div>` : ""}`;
      u.$$("[data-xs]", el).forEach((b) => (b.onclick = () => ((xep = b.dataset.xs), draw())));
      let ds = s[2].map((x, i) => i);
      if (mua && xep === "co") ds = ds.filter((i) => TD.has(tab, i));
      if (mua && xep === "xu") ds.sort((a, b) => NV.price(tab, a) - NV.price(tab, b) || a - b);
      if (mua && xep === "hiem") ds.sort((a, b) => NV.price(tab, b) - NV.price(tab, a) || a - b);
      q("#tdG").innerHTML = ds
        .map((i) => {
          const h = TD.has(tab, i), on = cfg[tab] === i, k = bac(tab, i);
          const pic = SW[s[0]] ? `<i class="td-sw" style="background:${COL[s[0]][i]}"></i>` : NV.html(NV.code(cfg.map((v, x) => (x === tab ? i : v))), 150, MAT.includes(s[0]) ? "dau" : "gan");
          return `<button data-i="${i}" class="${on ? "on" : ""} ${h ? "" : "lk"}">${k === "0" ? "" : `<em style="--m:${HIEM[k][1]}">${HIEM[k][0]}</em>`}${pic}<span>${u.esc(s[2][i][0])}</span>${h ? (k === "0" ? "" : `<small>Đã có</small>`) : xu(NV.price(tab, i))}</button>`;
        })
        .join("");
      u.$$("[data-t]", el).forEach((b) => (b.onclick = () => ((tab = Number(b.dataset.t)), draw(), (q("#tdG").scrollTop = 0))));
      u.$$("[data-i]", el).forEach((b) => (b.onclick = () => {
        const y = q("#tdG").scrollTop;
        cfg[tab] = Number(b.dataset.i);
        live && live.set(NV.code(cfg));
        if (live && !MAT.includes(s[0])) live.act("xoay", 0.9);
        draw();
        q("#tdG").scrollTop = y;
      }));
      const a = q("#tdT .on");
      a && a.scrollIntoView({ inline: "center", block: "nearest" });
    };
    const close = () => {
      live && live.stop();
      el.remove();
      document.documentElement.style.overflow = "";
    };
    q("#tdX").onclick = close;
    q("#tdS").onclick = async () => {
      const c = await TD.save(NV.code(cfg));
      close();
      onDone && onDone(c);
    };
    q("#tdR").onclick = () => mac(NV.parse(NV.rand()).map((v, s) => { const o = NV.SLOTS[s][2].map((_, i) => i).filter((i) => TD.has(s, i)); return s < 2 ? v : o[Math.floor(Math.random() * o.length)]; }));
    q("#tdZ").onclick = () => mac(goc, "vay");
    q("#tdB2").onclick = () => {
      const c = NV.code(cfg), b = boLuu();
      if (lack().length) return u.toast("Bộ này còn món chưa mua nên chưa lưu được.", "", 2800);
      if (!b.includes(c)) ghiBo([c, ...b].slice(0, 8));
      head();
      u.toast("Đã lưu bộ đồ.", "ok", 1800);
    };
    q("#tdA").onclick = async () => {
      const c = q("#td3 canvas");
      if (!c) return u.toast("Máy này chưa tải được ảnh nhân vật.", "", 2500);
      c.toBlob((b) => b && u.downloadBlob("nhan-vat-360-arena.png", b), "image/png");
    };
    draw();
    try {
      live = await NV.live(q("#td3"), NV.code(cfg), { zoom: 1.12, y: 0.42 });
    } catch (e) {
      console.warn(e);
    }
  };
  L360.TD = TD;
})();
